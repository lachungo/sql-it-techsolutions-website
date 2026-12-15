/* RCA Toolkit Command Center - website demo server.
   Stands in for dashboard.py + SQL Server: answers the console's /api/* calls from two recordings of the lab
   (CHIEF_LUI\SQL01, 15 Dec 2026, during a staged blocking + parameter-sniffing + deadlock incident).
   Nothing here connects to a server.
   - timestamps are shifted so the recording always looks recent
   - pages that refresh every few seconds step through the recorded snapshots in order, so live blocking moves
   - Ask answers the recorded questions; anything else gets a list of questions the demo can answer
   - the console is read-only by design; the few actions it has (test alert, add instance) are simulated */
(function () {
  'use strict';
  const RECORDED_AT = new Date('2026-12-15T14:24:57').getTime();
  const SHIFT = Date.now() - RECORDED_AT;
  const realFetch = window.fetch.bind(window);
  const p2 = n => String(n).padStart(2, '0');
  const fmt = ms => { const d = new Date(ms); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
  const DT = /^\d{4}-\d\d-\d\d[ T]\d\d:\d\d(:\d\d)?(\.\d+)?Z?$/;
  function shift(v) {
    if (Array.isArray(v)) return v.map(shift);
    if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = shift(v[k]); return o; }
    if (typeof v === 'string' && DT.test(v)) {
      const t = new Date(v.replace(' ', 'T').replace('Z', '')).getTime();
      if (!isNaN(t)) { const s = fmt(t + SHIFT); return v.length === 16 ? s.slice(0, 16) : (v.indexOf('T') === 10 ? s.replace(' ', 'T') : s); }
    }
    return v;
  }
  function unshiftParam(v) {          // a date the page sends back (incident windows) maps to the recorded date
    if (typeof v !== 'string' || !DT.test(v)) return v;
    const t = new Date(v.replace(' ', 'T')).getTime();
    return isNaN(t) ? v : fmt(t - SHIFT);
  }

  let MAN = null;
  async function manifest() {
    if (!MAN) { const r = await realFetch('data/manifest.json', { cache: 'no-store' }); MAN = await r.json(); }
    return MAN;
  }
  const bodyCache = {};
  async function bytes(file) {
    if (!(file in bodyCache)) { const r = await realFetch('data/' + file); bodyCache[file] = await r.arrayBuffer(); }
    return bodyCache[file];
  }
  const step = {};                     // per-request counter: polled pages walk through their snapshots

  function parse(url) {
    const u = new URL(url, location.href);
    const i = u.pathname.indexOf('/api/');
    const path = u.pathname.slice(i);
    const q = {}; u.searchParams.forEach((v, k) => { q[k] = unshiftParam(v); });
    return { path, q };
  }
  function score(e, q) {
    let s = 0;
    for (const k in q) { if (k === 'inst' || k === '_') continue; if (e.q[k] === q[k]) s += 3; else if (k in e.q) s -= 1; }
    for (const k in e.q) if (!(k in q) && k !== 'inst') s -= 1;
    return s;
  }
  function pick(cands, q, key) {
    let best = -1e9, set = [];
    for (const e of cands) { const s = score(e, q); if (s > best) { best = s; set = [e]; } else if (s === best) set.push(e); }
    const n = step[key] = (step[key] || 0) + 1;
    return set[(n - 1) % set.length];
  }
  async function reply(e) {
    const buf = await bytes(e.file);
    const type = e.type || 'application/json';
    if (/json/.test(type)) {
      const txt = new TextDecoder().decode(buf);
      let out = txt; try { out = JSON.stringify(shift(JSON.parse(txt))); } catch (x) { }
      return new Response(out, { status: e.status || 200, headers: { 'Content-Type': type } });
    }
    const h = { 'Content-Type': type }; if (e.disp) h['Content-Disposition'] = e.disp;
    return new Response(buf, { status: e.status || 200, headers: h });
  }
  const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'Content-Type': 'application/json' } });
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

  async function ask(body) {
    const m = await manifest();
    const asks = m.entries.filter(e => e.m === 'POST' && e.p === '/api/ask');
    const q = norm(body && body.q);
    let hit = asks.find(e => norm(e.ask) === q);
    if (!hit) hit = asks.find(e => q && (norm(e.ask).includes(q) || q.includes(norm(e.ask))));
    if (hit) return reply(hit);
    return json({
      engine: 'Built-in rules (no AI model, nothing leaves the server)', severity: 'INFO',
      headline: 'This is a recorded demo, so Ask can only answer the questions asked during the recording.',
      understood: 'Your question: "' + (body && body.q || '') + '"',
      lines: ['Try one of these:'].concat(asks.map(e => '\u2022 ' + e.ask)),
      next: [], checks: [], window: null, intent: 'demo',
      note: 'On a real server Ask answers any question about blocking, waits, CPU, memory, I/O, tempdb, log, deadlocks and incident windows.'
    });
  }

  async function handle(url, opt) {
    const m = await manifest();
    const method = ((opt && opt.method) || 'GET').toUpperCase();
    const { path, q } = parse(url);
    let body = null; try { body = opt && opt.body ? JSON.parse(opt.body) : null; } catch (x) { }
    if (method === 'POST' && path === '/api/ask') return ask(body);
    if (method === 'POST' && path === '/api/alerts/test')
      return json({ ok: true, subject: '[TEST] RCA Command Center alert test from CHIEF_LUI\\SQL01', result: 'demo: not sent (this is a recorded demo)' });
    if (method !== 'GET')
      return json({ ok: false, error: 'This is a recorded demo: changes are not saved. The real console runs this against your own SQL Server.' });
    let cands = m.entries.filter(e => e.m === method && e.p === path);
    if (!cands.length) {
      // same route, other id (for example another session's live plan): use any recording of that route
      const route = path.replace(/\/\d+(?=\/|$)/g, '/{n}');
      cands = m.entries.filter(e => e.m === method && e.p.replace(/\/\d+(?=\/|$)/g, '/{n}') === route);
    }
    if (!cands.length) return json({ error: 'Not in the demo: ' + path + '. This screen was not opened during the recording.' }, 404);
    return reply(pick(cands, q, method + ' ' + path));
  }

  window.fetch = function (input, opt) {
    const url = typeof input === 'string' ? input : input.url;
    if (/\/api\//.test(url)) return handle(url, opt).catch(e => json({ error: 'Demo: ' + e.message }, 500));
    return realFetch(input, opt);
  };

  /* links and frames that point at the server (downloads, alert preview, HTML report) */
  function toast(msg) {
    let t = document.getElementById('demotoast');
    if (!t) { t = document.createElement('div'); t.id = 'demotoast'; document.body.appendChild(t); }
    t.textContent = msg; t.className = 'on'; clearTimeout(t._h); t._h = setTimeout(() => { t.className = ''; }, 4500);
  }
  document.addEventListener('click', async ev => {
    const a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!/^\/(api|rca)\//.test(href)) return;
    ev.preventDefault();
    if (/^\/rca\//.test(href)) { toast('The certified HTML report opens on the real console. This demo shows the same analysis on screen.'); return; }
    const r = await handle(href, { method: 'GET' });
    if (!r.ok) { toast('Not in the demo: this file was not downloaded during the recording.'); return; }
    const blob = await r.blob();
    const cd = r.headers.get('Content-Disposition') || '';
    const name = (cd.match(/filename="?([^";]+)"?/) || [])[1];
    const u = URL.createObjectURL(blob);
    if (name) { const d = document.createElement('a'); d.href = u; d.download = name; document.body.appendChild(d); d.click(); d.remove(); }
    else window.open(u, '_blank');
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }, true);
  async function frame(f) {
    const src = f.getAttribute('src');
    if (!src || !/^\/api\//.test(src) || f.dataset.demo) return;
    f.dataset.demo = '1'; f.removeAttribute('src');
    try { const r = await handle(src, { method: 'GET' }); f.srcdoc = r.ok ? await r.text() : '<p style="font:14px system-ui">Not in the demo.</p>'; } catch (x) { }
  }
  new MutationObserver(ms => { for (const mu of ms) for (const n of mu.addedNodes) if (n.querySelectorAll) { if (n.tagName === 'IFRAME') frame(n); n.querySelectorAll('iframe').forEach(frame); } })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
