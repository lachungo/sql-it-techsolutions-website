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
      delta = max ? Date.now() - 120000 - max : 0;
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
    return reply({ error: READONLY }, 403);
  };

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
      'Sign-in, Assess and Won\'t fix are disabled. <a href="../">About the product</a> &middot; <a href="https://github.com/lachungo/sql-server-upgrade-readiness-command-center" target="_blank" rel="noopener">GitHub</a>';
    document.body.prepend(b);
    const st = document.createElement('style');
    st.textContent = '#demobar{background:linear-gradient(90deg,#0e7490,#1d4ed8);color:#fff;font:13px/1.4 "Segoe UI",Arial,sans-serif;padding:7px 16px;text-align:center;position:relative;z-index:30}#demobar a{color:#e0f2fe;font-weight:600}' +
      '.top{top:0}.side{top:66px}';
    document.head.appendChild(st);
  })();
})();
