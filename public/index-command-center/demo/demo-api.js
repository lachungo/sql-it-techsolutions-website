/* Index Command Center - website demo server.
   Stands in for VMC_Page.ps1 + SQL Server: answers the console's /api/* calls from a recording of the lab
   (CHIEF_LUI\SQL01, 11 Dec 2026) and replays queued work. Nothing here connects to a server.
   - timestamps are shifted so the recording always looks recent
   - rebuilds wait for the database's maintenance window; reorganize and statistics start at once
   - progress is paced from the rates measured in the lab, replayed faster (at most about 45 s per item)
   - state (queue, windows, watched databases) is kept in this browser only, until Reset demo */
(function () {
  'use strict';
  const RECORDED_AT = new Date('2026-12-11T08:38:14').getTime();
  const SHIFT = Date.now() - RECORDED_AT;
  const USER = 'LAB\\dba';
  const KEY = 'icc-demo-v1';
  const realFetch = window.fetch.bind(window);
  const p2 = n => String(n).padStart(2, '0');
  const fmt = ms => { const d = new Date(ms); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
  const DT = /^\d{4}-\d\d-\d\d[ T]\d\d:\d\d(:\d\d)?(\.\d+)?$/;
  // shift every recorded date-time by the time since the recording
  function shift(v) {
    if (Array.isArray(v)) return v.map(shift);
    if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = shift(v[k]); return o; }
    if (typeof v === 'string' && DT.test(v)) { const t = new Date(v.replace(' ', 'T')).getTime(); if (!isNaN(t)) { const s = fmt(t + SHIFT); return v.length === 16 ? s.slice(0, 16) : s; } }
    return v;
  }
  const cache = {};
  async function data(file, fallback) {
    if (file in cache) return JSON.parse(JSON.stringify(cache[file]));
    try { const r = await realFetch('data/' + encodeURIComponent(file)); cache[file] = r.ok ? shift(await r.json()) : fallback; }
    catch (e) { cache[file] = fallback; }
    return JSON.parse(JSON.stringify(cache[file]));
  }

  /* ------------------------------------------------ demo state, in this browser */
  let S;
  function load() { try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
    if (!S || S.v !== 1) S = { v: 1, seq: 0, items: [], env: {}, watched: {}, win: {}, winDefs: {}, hist: [], cap: {} }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  load();
  window.iccDemoReset = () => { try { localStorage.removeItem(KEY); } catch (e) { } location.reload(); };

  const json = (o, status) => new Response(JSON.stringify(o), { status: status || 200, headers: { 'Content-Type': 'application/json' } });
  const fail = msg => json({ error: msg }, 500);

  /* ------------------------------------------------ instances, windows */
  async function instances() {
    const d = await data('instances.json', { home: '', defaultDays: 30, instances: [] });
    for (const i of d.instances) { if (S.env[i.name]) i.env = S.env[i.name]; i.addedBy = USER; }
    return d;
  }
  async function envOf(inst) { const d = await instances(); const i = d.instances.find(x => x.name === (inst || d.home)); return i ? i.env : null; }
  async function windowsAll() {
    const d = await data('windows.json', { rows: [], dbs: [] });
    for (const name in S.winDefs) { const w = S.winDefs[name], at = d.rows.findIndex(r => r.WindowName === name); if (at >= 0) d.rows[at] = w; else d.rows.push(w); }
    const map = {}; for (const x of d.dbs) map[x.DatabaseName] = x.WindowName;
    for (const db in S.win) map[db] = S.win[db];
    for (const db in S.watched) if (S.watched[db] && !map[db]) map[db] = 'Lab-Anytime';
    d.dbs = Object.keys(map).map(k => ({ DatabaseName: k, WindowName: map[k] }));
    for (const r of d.rows) { r.UsedBy = d.dbs.filter(x => x.WindowName === r.WindowName).map(x => x.DatabaseName).sort().join(', ') || null; r.Span = span(r); }
    return d;
  }
  const DAYN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  function span(w) {
    const days = w.DaysMask === 127 ? 'every day' : DAYN.filter((d, i) => w.DaysMask & (1 << i)).join(', ');
    return `${days}, ${String(w.StartTime).slice(0, 5)} to ${String(w.EndTime).slice(0, 5)}`;
  }
  const mins = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  const dayIdx = d => (d.getDay() + 6) % 7;            // 0 = Monday, as in VMC
  // minutes left in the window now (null = closed), and the next start
  function windowNow(w) {
    if (!w || !w.IsEnabled) return { left: null, next: null };
    const now = new Date(), m = now.getHours() * 60 + now.getMinutes(), s = mins(w.StartTime), e = mins(w.EndTime), di = dayIdx(now);
    const on = i => !!(w.DaysMask & (1 << ((i + 7) % 7)));
    let left = null;
    if (s < e) { if (on(di) && m >= s && m < e) left = e - m; }
    else { if (on(di) && m >= s) left = 1440 - m + e; else if (on(di - 1) && m < e) left = e - m; }
    let next = null;
    for (let k = 0; k < 8 && !next; k++) {
      const d = new Date(now); d.setDate(d.getDate() + k); d.setHours(Math.floor(s / 60), s % 60, 0, 0);
      if (d > now && on(dayIdx(d))) next = `${DAYN[dayIdx(d)]} ${p2(d.getDate())} ${d.toLocaleString('en-US', { month: 'short' })} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
    }
    return { left, next };
  }
  async function windowFor(db) {
    const all = await windowsAll(), wn = (all.dbs.find(x => x.DatabaseName === db) || {}).WindowName;
    const w = all.rows.find(r => r.WindowName === wn);
    return w ? { w, all } : { w: null, all };
  }

  /* ------------------------------------------------ the queue replay */
  const OPEN = ['Queued', 'Planned', 'Running', 'Paused'];
  async function rateFor(db, cat) {
    const d = await data(db + '.indexes.json', { rates: [] }), r = (d.rates || []).find(x => x.Category === cat);
    return r && r.Sec ? r.MB / r.Sec : (cat === 'Rebuild' ? 75 : 10);
  }
  // one item at a time: the oldest open item that may run now
  async function step() {
    const now = Date.now();
    let run = S.items.find(x => x.Status === 'Running');
    if (run) {
      run.lab = Math.min(run.dur, (now - run.realStart) / 1000 * run.speed);
      if (run.lab >= run.dur) { run.Status = 'Done'; run.endAt = now; run = null; }
    }
    for (const x of S.items) if (x.Status === 'Queued' && now - x.reqAt > 2000) x.Status = 'Planned';
    if (!run) {
      for (const x of S.items.filter(i => i.Status === 'Planned').sort((a, b) => a.id - b.id)) {
        if (x.Method !== 'Reorganize' && x.ItemType === 'Index') {
          const { w } = await windowFor(x.db), now2 = windowNow(w);
          if (!w || !w.AllowRebuild || now2.left == null) continue;
        }
        x.Status = 'Running'; x.realStart = now; x.lab = 0; break;
      }
    }
    save();
  }
  setInterval(() => { step(); }, 1000);

  function queueRow(x) {
    const now = Date.now(), labNow = x.Status === 'Running' ? x.lab : x.Status === 'Done' ? x.dur : 0;
    const startMs = x.Status === 'Running' ? now - labNow * 1000 : x.Status === 'Done' ? x.endAt - x.dur * 1000 : null;
    return {
      QueueItemId: x.id, ItemType: x.ItemType, TableName: x.schema + '.' + x.table, ObjectName: x.obj, PartitionNumber: null,
      Status: x.Status, Method: x.Status === 'Queued' ? null : x.Method, Resumable: x.Method === 'InPlace' ? 'Y' : 'N', TempdbSort: 'N',
      FromFilegroup: x.fg, ToFilegroup: x.fg, PredictedCopyGB: x.Method === 'InPlace' ? x.predGB : 0,
      RequestedBy: USER, RequestedAt: fmt(x.reqAt), RequestSource: 'Page', RequestedAction: x.act,
      StartedAt: startMs ? fmt(startMs) : null, EndedAt: x.Status === 'Done' ? fmt(x.endAt) : null, Ticket: x.ticket,
      WorkSec: x.Status === 'Done' ? Math.round(x.dur) : null, Why: x.why,
      PercentComplete: x.Status === 'Running' && x.ItemType === 'Index' ? Math.min(99.9, 100 * labNow / x.dur) : null,
      ProgressSource: x.Status === 'Running' && x.ItemType === 'Index' ? (x.Method === 'Reorganize' ? 'dm_exec_requests' : 'index_resumable_operations') : null,
      IsEstimate: 0, PhaseSec: x.Status === 'Running' ? Math.round(labNow) : null
    };
  }
  const jobNote = 'The VMC - Run queue job was started now: reorganize and statistics begin within seconds; a rebuild waits for the maintenance window.';

  /* ------------------------------------------------ per-database reads, with the replay applied */
  async function indexes(db) {
    const d = await data(db + '.indexes.json', { capture: null, thresholds: { ReorgFrag: 10, RebuildFrag: 30, RebuildDens: 70, MinPages: 1000 }, rates: [], rows: [] });
    const cap = S.cap[db];
    if (cap) { d.capture = { CaptureRunId: cap.id, EndedAt: fmt(cap.at), Stale: 0 }; }
    for (const r of d.rows) {
      const mine = S.items.filter(x => x.db === db && x.ItemType === 'Index' && x.schema === r.SchemaName && x.table === r.TableName && x.obj === r.IndexName);
      const open = mine.filter(x => OPEN.includes(x.Status)).sort((a, b) => b.id - a.id)[0];
      if (open) { r.IsQueued = 1; r.QueueStatus = open.Status; r.QueueAct = open.Method === 'Reorganize' || open.act === 'Reorganize' ? 'Reorganize' : 'Rebuild'; }
      for (const x of mine.filter(i => i.Status === 'Done').sort((a, b) => a.endAt - b.endAt)) {
        const at = fmt(x.endAt);
        if (x.Method === 'Reorganize') { r.LastReorgAt = at; r.LastReorgTicket = x.ticket; } else { r.LastRebuildAt = at; r.LastRebuildTicket = x.ticket; }
        r.AfterAt = at; r.AfterFrag = x.after.frag; r.AfterDens = x.after.dens; r.AfterSizeMB = x.after.mb;
        if (cap && cap.at > x.endAt) { r.AvgFragmentationPct = x.after.frag; r.AvgPageDensityPct = x.after.dens; r.SizeMB = x.after.mb; r.PageCount = Math.round(x.after.mb * 128); }
      }
    }
    return d;
  }
  async function stats(db) {
    const d = await data(db + '.stats.json', { thresholds: { MinMods: 1000, ModPct: 10, MaxAgeDays: 7, Sample: 0, RangeDays: 30 }, rows: [] });
    const cap = S.cap[db];
    for (const r of d.rows) {
      const mine = S.items.filter(x => x.db === db && x.ItemType === 'Statistics' && x.schema === r.SchemaName && x.table === r.TableName && x.obj === r.StatsName);
      const open = mine.find(x => OPEN.includes(x.Status));
      if (open) { r.IsQueued = 1; r.QueueStatus = open.Status; }
      const done = mine.filter(i => i.Status === 'Done').sort((a, b) => b.endAt - a.endAt)[0];
      if (done) { r.LastVmcUpdate = fmt(done.endAt); r.LastVmcTicket = done.ticket;
        if (cap && cap.at > done.endAt) { r.LastUpdated = fmt(done.endAt); r.AgeDays = 0; r.ModificationCounter = 0; r.ModificationPct = 0; r.SamplePct = r.SamplePct || 100; } }
    }
    return d;
  }
  async function queue(db, from, to) {
    const rec = await data(db + '.queue.json', []);
    for (const r of rec) r.RequestedBy = USER;
    const f = from ? new Date(from).getTime() : Date.now() - 90 * 864e5, t = to ? new Date(to).getTime() : Date.now();
    const keep = r => OPEN.includes(r.Status) || ((r.EndedAt ? new Date(r.EndedAt.replace(' ', 'T')).getTime() : Date.now()) >= f && new Date((r.StartedAt || r.RequestedAt).replace(' ', 'T')).getTime() <= t);
    return S.items.filter(x => x.db === db).map(queueRow).concat(rec).filter(keep).sort((a, b) => b.QueueItemId - a.QueueItemId);
  }
  // the report dialog's check: recorded work in a period (an item counts when it was waiting or running inside it)
  async function scope(db, from, to, inst) {
    const rec = await data(db + '.queue.json', []);
    const rows = S.items.filter(x => x.db === db).map(queueRow).concat(rec);
    const t = s => s ? new Date(String(s).replace(' ', 'T')).getTime() : null;
    const t0 = r => t(r.StartedAt || r.RequestedAt), t1 = r => r.EndedAt ? t(r.EndedAt) : Date.now();
    const f = t(from), to2 = t(to);
    if ((from && isNaN(f)) || (to && isNaN(to2))) return fail('From and To must be dates and times (yyyy-mm-dd hh:mm).');
    const inR = rows.filter(r => (f == null || t1(r) >= f) && (to2 == null || t0(r) <= to2));
    const cnt = (list, st) => list.filter(r => st.includes(r.Status)).length;
    const first = list => list.length ? fmt(Math.min(...list.map(t0))) : null, last = list => list.length ? fmt(Math.max(...list.map(t1))) : null;
    return json({ Instance: inst, Database: db, Items: inR.length, Done: cnt(inR, ['Done']), Skipped: cnt(inR, ['Skipped']), Failed: cnt(inR, ['Failed', 'Cancelled']),
      Open: cnt(inR, OPEN), FirstAt: first(inR), LastAt: last(inR), AllItems: rows.length, AllFirstAt: first(rows), AllLastAt: last(rows),
      Presets: [1, 7, 30, 90], DefaultDays: 30 });
  }
  async function nextId() {
    if (!S.seq) { let m = 0; for (const f of ['RetailLab', 'VLDBLab', 'AgSyncControl']) for (const r of await data(f + '.queue.json', [])) m = Math.max(m, r.QueueItemId); S.seq = m + 1; }
    return S.seq++;
  }

  /* ------------------------------------------------ requests that change things */
  async function request(body, inst) {
    const env = await envOf(inst), ticket = (body.ticket || '').trim();
    if (env === 'Prod' && !ticket) return fail('This is a production instance: a change ticket is required to queue work.');
    const db = body.db, d = await indexes(db), results = [];
    for (const it of body.items || []) {
      const obj = `${it.schema}.${it.table}.${it.index}`;
      const r = d.rows.find(x => x.SchemaName === it.schema && x.TableName === it.table && x.IndexName === it.index);
      const open = S.items.find(x => x.db === db && x.ItemType === 'Index' && x.schema === it.schema && x.table === it.table && x.obj === it.index && OPEN.includes(x.Status));
      if (open) { results.push({ object: obj, result: `already in the queue as item ${open.id}` }); continue; }
      if (!r) { results.push({ object: obj, result: 'not found in the latest capture' }); continue; }
      const th = d.thresholds, frag = r.AvgFragmentationPct || 0, dens = r.AvgPageDensityPct;
      let act = body.action || 'Auto';
      if (act === 'Auto') act = frag >= th.RebuildFrag || (dens != null && dens < th.RebuildDens) ? 'Rebuild' : 'Reorganize';
      const reorg = act === 'Reorganize', mb = r.SizeMB || 0, rate = await rateFor(db, reorg ? 'Reorganize' : 'Rebuild');
      const dur = Math.max(2, mb / rate), speed = Math.max(1, dur / 45);
      const measured = r.AfterFrag != null;   // the lab measured this index right after a real run
      const after = measured ? { frag: r.AfterFrag, dens: r.AfterDens, mb: r.AfterSizeMB }
        : reorg ? { frag: Math.min(frag, 1.0), dens: Math.max(dens || 0, 96.0), mb: mb * Math.min(1, (dens || 100) / 96) }
        : { frag: 0.1, dens: Math.max(dens || 0, 98.5), mb: r.PredictedRebuiltMB || mb };
      const id = await nextId(), gb = v => (v / 1024).toFixed(2);
      S.items.push({ id, db, ItemType: 'Index', schema: it.schema, table: it.table, obj: it.index, fg: r.Filegroup, act: body.action === 'Auto' ? null : act,
        Method: reorg ? 'Reorganize' : 'InPlace', predGB: +gb(r.PredictedRebuiltMB || mb), ticket: ticket || null, reqAt: Date.now(), Status: 'Queued', dur, speed, lab: 0, after,
        why: reorg ? `Measured (capture ${d.capture ? d.capture.CaptureRunId : '?'}): ${gb(mb)} GB used, ${(dens || 0).toFixed(2)}% page density, ${frag.toFixed(2)}% fragmentation. REORGANIZE requested on the page: compacts in place, in small transactions, no new copy. It does not update the index statistic.`
                   : `REBUILD requested on the page. Measured (capture ${d.capture ? d.capture.CaptureRunId : '?'}): ${gb(mb)} GB used, ${(dens || 0).toFixed(2)}% page density, ${frag.toFixed(2)}% fragmentation. New copy and sort fit in ${r.Filegroup}: rebuild in place, ONLINE, RESUMABLE.` });
      results.push({ object: obj, result: `queued as item ${id}, action ${act} (who: you, when: now)` });
    }
    save();
    return json({ results, job: results.some(x => /^queued/.test(x.result)) ? jobNote : null });
  }
  async function requestStats(body, inst) {
    const env = await envOf(inst), ticket = (body.ticket || '').trim();
    if (env === 'Prod' && !ticket) return fail('This is a production instance: a change ticket is required to queue work.');
    const db = body.db, results = [];
    for (const it of body.items || []) {
      const obj = `${it.schema}.${it.table}.${it.stat} (statistic)`;
      const open = S.items.find(x => x.db === db && x.ItemType === 'Statistics' && x.schema === it.schema && x.table === it.table && x.obj === it.stat && OPEN.includes(x.Status));
      if (open) { results.push({ object: obj, result: `already in the queue as item ${open.id}` }); continue; }
      const id = await nextId();
      S.items.push({ id, db, ItemType: 'Statistics', schema: it.schema, table: it.table, obj: it.stat, fg: null, act: null, Method: 'UpdateStatistics', predGB: 0,
        ticket: ticket || null, reqAt: Date.now(), Status: 'Queued', dur: 2, speed: 1, lab: 0, after: {}, why: 'Statistics update requested on the page (engine default sample).' });
      results.push({ object: obj, result: `queued as item ${id} (who: you, when: now)` });
    }
    save();
    return json({ results, job: results.some(x => /^queued/.test(x.result)) ? jobNote : null });
  }
  async function capture(db) {
    const d = await data(db + '.indexes.json', { capture: null, rows: [] }), s = await data(db + '.stats.json', { rows: [] });
    const id = Math.max(S.cap[db] ? S.cap[db].id : 0, d.capture ? d.capture.CaptureRunId : 0) + 1;
    S.cap[db] = { id, at: Date.now() }; save();
    return json({ CaptureRunId: id, IndexRows: d.rows.length, StatsRows: s.rows.length, Seconds: 1 });
  }
  function hist(db, detail) { S.hist.unshift({ db, EventAt: fmt(Date.now()).slice(0, 16), EventBy: USER, Action: 'WindowAssigned', ObjectName: db, Ticket: '', Detail: detail }); }
  async function windowChange(body) {
    const db = body.db, e = body.edit || {}, { w, all } = await windowFor(db);
    if (!w) return fail(`${db} is not watched by VMC: watch it first.`);
    if (!e.mask) return fail('Choose at least one day.');
    if (!/^\d\d:\d\d$/.test(e.start || '') || !/^\d\d:\d\d$/.test(e.end || '') || e.start === e.end) return fail('Start and end must be HH:MM and not the same time.');
    const shared = all.dbs.filter(x => x.WindowName === w.WindowName && x.DatabaseName !== db).length;
    const name = shared ? 'DB-' + db.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 47) : w.WindowName;
    const nw = { WindowName: name, IsEnabled: e.enabled === false ? 0 : 1, DaysMask: e.mask, StartTime: e.start, EndTime: e.end,
                 AllowRebuild: e.allowRebuild ? 1 : 0, AllowReorganize: e.allowReorg ? 1 : 0, AllowStatistics: e.allowStats ? 1 : 0 };
    S.winDefs[name] = nw; S.win[db] = name;
    hist(db, `Maintenance window of ${db} changed from ${span(w)} to ${span(nw)}${shared ? `. Its old window was shared with ${shared} other database(s), which keep it unchanged` : ''}.`);
    save();
    return json({ result: `${db} now uses: ${span(nw)}. Queued rebuilds follow it at the runner's next check.` });
  }
  async function watch(body) {
    const db = body.db; let wn = body.window;
    if (wn === '__new') { const n = body.newWindow || {}; wn = 'DB-' + db.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 47);
      S.winDefs[wn] = { WindowName: wn, IsEnabled: 1, DaysMask: n.mask || 127, StartTime: n.start || '22:00', EndTime: n.end || '04:00', AllowRebuild: 1, AllowReorganize: 1, AllowStatistics: 1 }; }
    S.watched[db] = 1; S.win[db] = wn;
    hist(db, `Watched from the landing page; maintenance window ${span((await windowsAll()).rows.find(r => r.WindowName === wn) || { DaysMask: 127, StartTime: '00:00', EndTime: '23:59' })}.`);
    save();
    return json({ result: `${db} is now watched. Open it and press Refresh capture to measure it; nothing runs until you queue work.` });
  }

  /* ------------------------------------------------ the router */
  async function handle(url, opt) {
    const u = new URL(url, location.href), p = u.pathname.replace(/^.*\/api\//, '/api/'), q = k => u.searchParams.get(k);
    const method = (opt && opt.method || 'GET').toUpperCase(), body = opt && opt.body ? JSON.parse(opt.body) : {};
    const inst = q('instance'), insts = await instances(), home = insts.home, isHome = !inst || inst === home;
    await step();
    const key = method + ' ' + p;
    switch (key) {
      case 'GET /api/instances': return json(insts);
      case 'POST /api/instances': return fail('Demo: adding instances is turned off. In the product you add any instance with its environment.');
      case 'POST /api/instances/remove': return fail('Demo: removing instances is turned off.');
      case 'POST /api/instances/env': S.env[body.name] = body.env; save(); return json({ result: `${body.name} is now marked ${body.env}.` });
      case 'GET /api/instance': { const i = insts.instances.find(x => x.name === (inst || home)) || {}; return json({ name: i.name || home, env: i.env || null }); }
      case 'GET /api/health': {
        // the lab's SQL02 holds only the system databases and VLDBMaint, with SQL Server Agent stopped (as recorded)
        if (!isHome) return json({ instance: inst, rows: [], agentXps: 0, found: ['master', 'tempdb', 'model', 'msdb'].map(n => ({ DatabaseName: n, State: 'ONLINE', Reason: 'system' }))
          .concat([{ DatabaseName: 'VLDBMaint', State: 'ONLINE', Reason: 'engine' }]) });
        const d = await data('health.json', { rows: [] });
        for (const r of d.rows) if (S.watched[r.DatabaseName]) r.IsWatched = 1;
        for (const r of d.rows) r.OpenQueueItems = (r.OpenQueueItems || 0) + S.items.filter(x => x.db === r.DatabaseName && OPEN.includes(x.Status)).length;
        return json(d);
      }
      case 'GET /api/databases': { const d = await data('databases.json', []); for (const r of d) if (S.watched[r.DatabaseName]) r.IsWatched = 1; return json(d); }
      case 'GET /api/windows': { if (!isHome) return json({ rows: [], dbs: [] }); return json(await windowsAll()); }
      case 'GET /api/window': {
        const db = q('db'), { w } = await windowFor(db);
        if (!w) return json({ WindowName: null });
        const base = await data(db + '.window.json', {}), n = windowNow(w);
        return json(Object.assign({ RunEveryMinutes: 5, ReorgNeedsWindow: 0, StatsNeedWindow: 0, StartJobOnRequest: 1, TicketPrefix: 'CHG-' }, base, {
          WindowName: w.WindowName, DaysMask: w.DaysMask, StartTime: String(w.StartTime).slice(0, 5) + ':00', EndTime: String(w.EndTime).slice(0, 5) + ':00',
          AllowRebuild: w.AllowRebuild, AllowReorganize: w.AllowReorganize, AllowStatistics: w.AllowStatistics, IsEnabled: w.IsEnabled, MinutesLeft: n.left, NextStart: n.next }));
      }
      case 'GET /api/window/history': {
        const db = q('db'), rec = await data(db + '.history.json', { rows: [] });
        for (const r of rec.rows) r.EventBy = USER;
        return json({ rows: S.hist.filter(h => h.db === db).concat(rec.rows).slice(0, 10) });
      }
      case 'POST /api/window/change': return windowChange(body);
      case 'POST /api/watch': return watch(body);
      case 'GET /api/indexes': return json(await indexes(q('db')));
      case 'GET /api/stats': return json(await stats(q('db')));
      case 'GET /api/queue': return json(await queue(q('db'), q('from'), q('to')));
      case 'GET /api/reportscope': return scope(q('db'), q('from'), q('to'), inst || home);
      case 'POST /api/request': return request(body, inst);
      case 'POST /api/requeststats': return requestStats(body, inst);
      case 'POST /api/capture': return capture(body.db);
      case 'POST /api/kick': return json({ job: 'running' });
      default: return json({ error: 'Not in the demo: ' + key }, 404);
    }
  }
  window.fetch = function (input, opt) {
    const url = typeof input === 'string' ? input : input.url;
    if (/\/api\//.test(url)) return handle(url, opt).catch(e => fail('Demo: ' + e.message));
    return realFetch(input, opt);
  };
})();
