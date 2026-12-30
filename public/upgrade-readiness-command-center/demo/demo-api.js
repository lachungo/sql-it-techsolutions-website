/* Upgrade Readiness Command Center - website demo.
   Replays one real assessment of the author's Hyper-V lab (Windows cluster WSFC01: SQL Server 2017 FCI,
   AG2017 with listener, transactional + snapshot replication, SSIS, SSRS, SSAS), captured from the
   Command Center's own API on 17 Dec 2026. Timestamps are moved so the snapshot reads as "just assessed".
   Nothing connects to a server: everything that would change something is refused. */
(function () {
  'use strict';
  const realFetch = window.fetch.bind(window);
  const base = new URL('data/', document.currentScript.src).href;
  const READONLY = 'This is the web demo: it replays a real lab assessment and changes nothing. In the real Command Center this button runs it live.';
  let delta = null;

  // Move every /Date(ms)/ so the newest assessment looks about two minutes old.
  function shift(text) {
    if (delta === null) {
      let max = 0; text.replace(/\\?\/Date\((\d+)\)\\?\//g, (m, ms) => { max = Math.max(max, +ms); return m; });
      if (!max) return text; // me.json has no dates: wait for the first file that does
      delta = Date.now() - 120000 - max;
    }
    return text.replace(/(\\?\/Date\()(\d+)(\)\\?\/)/g, (m, a, ms, b) => a + (+ms + delta) + b);
  }
  const reply = (obj, status) => new Response(typeof obj === 'string' ? obj : JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json' } });
  async function file(name) { const r = await realFetch(base + name, { cache: 'no-store' }); if (!r.ok) return null; return shift(await r.text()); }

  window.fetch = async function (input, init) {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (!url.pathname.includes('/api/')) return realFetch(input, init);
    const path = url.pathname.slice(url.pathname.indexOf('/api/'));
    const method = ((init && init.method) || 'GET').toUpperCase();
    if (path === '/api/login' || path === '/api/me') return reply(await file('me.json') || '{}');
    if (path === '/api/logout') return reply({ signedOut: true });
    if (path === '/api/targets' && method === 'GET') {
      const t = JSON.parse(await file('targets.json'));
      t.ServerTime = new Date().toISOString().slice(0, 19);
      return reply(t);
    }
    if (path === '/api/target' && method === 'GET') {
      const name = (url.searchParams.get('name') || '').replace(/[^A-Za-z0-9_-]/g, '_');
      const txt = await file('target_' + name + '.json');
      return txt ? reply(txt) : reply({ error: 'Unknown server ' + name }, 404);
    }
    // Before/after validation snapshots: kept in this browser tab only (the real service keeps them on the server)
    if (path === '/api/baselines' || path === '/api/baseline' || path === '/api/compare/report') {
      const name = (url.searchParams.get('name') || '').replace(/[^A-Za-z0-9_-]/g, '_');
      const key = 'demo-bl:' + name;
      let list = []; try { list = JSON.parse(sessionStorage.getItem(key) || '[]'); } catch (e) { }
      if (path === '/api/baselines' && method === 'GET') return reply(list);
      if (path === '/api/baselines' && method === 'POST') {
        const label = url.searchParams.get('label') === 'After' ? 'After' : 'Before';
        const txt = await file('target_' + name + '.json');
        if (!txt) return reply({ error: 'Unknown server ' + name }, 404);
        const d = JSON.parse(txt), now = new Date(), p = n => String(n).padStart(2, '0');
        const id = `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}_${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}_${label}`;
        const meta = { Id: id, Label: label, TakenAt: now.toISOString().slice(0, 19) + 'Z', TakenBy: 'LAB\\assess.demo', AssessedAt: d.LastCollected,
          Builds: (d.Discovery.Instances || []).map(i => `${i.Instance} ${i.Build} ${i.Level}`).join('; '), High: d.Summary.High, Medium: d.Summary.Medium, Sha256: await sha(txt) };
        try { sessionStorage.setItem('demo-blv:' + name + ':' + id, txt); list = list.filter(x => x.Id !== id); list.unshift(meta); sessionStorage.setItem(key, JSON.stringify(list)); }
        catch (e) { return reply({ error: 'This browser tab is out of storage for demo snapshots. Reload the page to start again.' }, 507); }
        return reply(meta, 201);
      }
      if (path === '/api/baseline') {
        const txt = sessionStorage.getItem('demo-blv:' + name + ':' + (url.searchParams.get('id') || ''));
        return txt ? reply(txt) : reply({ error: 'Unknown snapshot.' }, 404);
      }
      if (path === '/api/compare/report' && method === 'POST') {
        const body = JSON.parse((init && init.body) || '{}').html || '';
        const fp = ['before', 'after'].map(w => { const id = url.searchParams.get(w), m = list.find(x => x.Id === id); return m ? `${m.Label} ${m.Id}: <code>${m.Sha256}</code>` : `${id}: current assessment, not saved as a snapshot`; });
        const hash = await sha(body), now = new Date();
        const html = `<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'><title>Before and after - ${name}</title><style>body{font:13.5px/1.5 'Segoe UI',Arial,sans-serif;color:#111;margin:28px}h1{font-size:22px;margin:0 0 6px}h2{font-size:16px;margin:22px 0 6px;color:#0e7490}.meta{color:#555;margin:2px 0}.verdict{font-weight:700;font-size:16px;margin:10px 0}.verdict.n{color:#b91c1c}.verdict.w{color:#b45309}.verdict.r{color:#15803d}table{border-collapse:collapse;width:100%;font-size:12.5px}th,td{border:1px solid #ccc;padding:5px 7px;text-align:left;vertical-align:top}th{background:#f1f4f9}.st{font-weight:700;white-space:nowrap}.st.worse,.st.missing{color:#b91c1c}.st.changed,.st.moved{color:#b45309}.st.updated,.st.better,.st.same{color:#15803d}.st.new{color:#1d4ed8}.same-list{color:#666;font-size:12px}.foot{margin-top:18px;font-size:12px;color:#555;border-top:1px solid #ddd;padding-top:8px}@media print{body{margin:12mm}tr{break-inside:avoid}}</style></head><body>` +
          `<p style="background:#fef3c7;border:1px solid #f59e0b;padding:6px 10px;border-radius:6px">Web demo: both snapshots come from the same recorded lab assessment, so nothing differs. On a real change the builds show Updated and anything that broke shows in red.</p>` + body +
          `<div class='foot'>Upgrade Readiness Command Center &middot; SQL IT Tech Solutions &middot; web demo report generated ${now.toLocaleString()}.<br>Snapshots compared (SHA-256 of each snapshot): ${fp.join(' &middot; ')}<br>Integrity fingerprint (SHA-256 of the report content): <code>${hash}</code><br>In the real Command Center a copy of this report and its fingerprint is kept on the server and in its log.</div></body></html>`;
        return reply({ file: `before-after_${name}_demo.html`, sha256: hash, html });
      }
    }
    return reply({ error: READONLY }, 403);
  };
  async function sha(text) {
    try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
    catch (e) { return '(not available in this browser)'; }
  }

  // Report and log links point at the live service: map the ones captured from the lab, explain the rest.
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="/api/"]');
    if (!a) return;
    e.preventDefault();
    const href = a.getAttribute('href');
    if (href.includes('/api/findings/report')) { window.open(base + 'findings_SQL01.html', '_blank', 'noopener'); return; }
    alert('In the real Command Center this opens the file collected from the server (cluster log, validation report or waiver report). It is not included in the web demo.');
  }, true);

  // Open on SQL01's summary the first time
  try { if (!sessionStorage.getItem('sel')) { sessionStorage.setItem('sel', 'SQL01'); sessionStorage.setItem('view', 'card'); } } catch (e) { }
  // Demo banner
  (function () {
    const b = document.createElement('div');
    b.id = 'demobar';
    b.innerHTML = '<b>Live demo</b> &middot; a real assessment of a SQL Server 2017 lab (Windows cluster, FCI, availability group, replication, SSIS, SSRS, SSAS), replayed read-only. ' +
      'Sign-in, Assess and Won\'t fix are disabled; before/after snapshots stay in your browser. <a href="../">About the product</a> &middot; <a href="https://github.com/lachungo/sql-server-upgrade-readiness-command-center" target="_blank" rel="noopener">GitHub</a>';
    document.body.prepend(b);
    const st = document.createElement('style');
    st.textContent = '#demobar{background:linear-gradient(90deg,#0e7490,#1d4ed8);color:#fff;font:13px/1.4 "Segoe UI",Arial,sans-serif;padding:7px 16px;text-align:center;position:relative;z-index:30}#demobar a{color:#e0f2fe;font-weight:600}' +
      '.top{top:0}.side{top:66px}';
    document.head.appendChild(st);
  })();
})();
