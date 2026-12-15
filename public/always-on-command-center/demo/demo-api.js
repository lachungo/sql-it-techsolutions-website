/* Always On Monitor Command Center - website demo.
   Replays the snapshots the dashboard read during a lab recording (Docker AG aglab_ag on agsql1-3):
   the page reads each one exactly as it reads data.js from the monitor. Times are moved to now, so
   "Updated 5 s ago" and "open 2 min" read as they did live. Nothing connects to a server; changes are disabled. */
(function () {
  'use strict';
  const realFetch = window.fetch.bind(window);
  let steps = [], idx = 0, playing = true, timer = null, url = null;
  const STEP_MS = 7000;
  try { if (!localStorage.getItem('aocc.ag')) { localStorage.setItem('aocc.view', '"ag"'); localStorage.setItem('aocc.ag', '"aglab_ag"'); } } catch (e) { }

  const ISO = /"(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z)"/g;
  function shifted(text, gen) {
    const delta = Date.now() - 8000 - Date.parse(gen);          // this snapshot was written 8 s ago
    return text.replace(ISO, (m, iso) => '"' + new Date(Date.parse(iso) + delta).toISOString() + '"');
  }
  async function show(i) {
    idx = Math.max(0, Math.min(steps.length - 1, i));
    const s = steps[idx];
    const txt = await (await realFetch('data/' + s.file)).text();
    const js = 'window.AOCC_DATA = ' + shifted(txt, s.gen) + ';';
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(new Blob([js], { type: 'text/javascript' }));
    draw();
    if (window.__demoLoad) window.__demoLoad(true);
  }
  window.__demoSrc = () => url || 'data:text/javascript,';

  function draw() {
    const s = steps[idx]; if (!s) return;
    const t = new Date(s.gen);
    const hh = t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
    document.getElementById('pl-pos').value = idx + 1;
    document.getElementById('pl-n').textContent = `Snapshot ${idx + 1} of ${steps.length} \u00b7 ${hh} ET in the lab`;
    document.getElementById('pl-lbl').innerHTML = '<b>What changed:</b> ' + s.label.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
    document.getElementById('pl-play').innerHTML = playing ? '&#10074;&#10074;' : '&#9654;&#xFE0E;';
    document.getElementById('pl-play').title = playing ? 'Pause' : 'Play';
  }
  function schedule() {
    clearTimeout(timer);
    if (playing) timer = setTimeout(() => { show(idx + 1 >= steps.length ? 0 : idx + 1).then(schedule); }, STEP_MS);
  }

  // The local service's API: status says read-only; everything that would change something is refused
  const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'Content-Type': 'application/json' } });
  function toast(msg) {
    let t = document.getElementById('demotoast');
    if (!t) { t = document.createElement('div'); t.id = 'demotoast'; document.body.appendChild(t); }
    t.textContent = msg; t.className = 'on'; clearTimeout(t._h); t._h = setTimeout(() => { t.className = ''; }, 5000);
  }
  window.fetch = function (input, opt) {
    const u = typeof input === 'string' ? input : input.url;
    if (/\/api\/status/.test(u)) return realFetch('data/status.json').then(r => r.json()).then(j => json(Object.assign(j, { keyOk: false })));
    if (/\/api\/check/.test(u)) return show(idx).then(() => json({ ok: true }));
    if (/\/api\//.test(u)) {
      toast('This is a recorded demo: the timeline, log-flow history and every change run on the real console, against your own servers.');
      return Promise.resolve(json({ error: 'Not available in the demo: this runs on the real console.' }, 400));
    }
    return realFetch(input, opt);
  };

  document.addEventListener('DOMContentLoaded', async () => {
    steps = (await (await realFetch('data/steps.json')).json()).steps;
    const pos = document.getElementById('pl-pos'); pos.max = steps.length;
    pos.addEventListener('input', () => { playing = false; show(pos.value - 1); schedule(); });
    document.getElementById('pl-prev').onclick = () => { playing = false; show(idx - 1); schedule(); };
    document.getElementById('pl-next').onclick = () => { playing = false; show(idx + 1); schedule(); };
    document.getElementById('pl-play').onclick = () => { playing = !playing; draw(); schedule(); };
    await show(0); schedule();
  });
})();
