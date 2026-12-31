/* SQL-IT-Tech Solutions site assistant.
   Answers only from the content of sql-it-techsolutions.com. No AI model, no server, nothing is sent anywhere.
   Anything it cannot answer goes to Louis through the contact page. */
(function () {
  'use strict';
  if (window.__sitChat) return; window.__sitChat = true;

  var L = {
    contact: '/contact/', hub: '/command-centers/', projects: '/projects/', home: '/',
    li: 'https://www.linkedin.com/in/louis-achungo/', gh: 'https://github.com/lachungo/',
    ix: '/index-command-center/', ixd: '/index-command-center/demo/', ixv: '/index-command-center/video/',
    rca: '/rca-command-center/', rcad: '/rca-command-center/demo/', rcav: '/rca-command-center/video/',
    ao: '/always-on-command-center/', aod: '/always-on-command-center/demo/', aov: '/always-on-command-center/video/',
    ur: '/upgrade-readiness-command-center/', urd: '/upgrade-readiness-command-center/demo/', urv: '/upgrade-readiness-command-center/video/'
  };
  function a(href, t) { return '<a href="' + href + '"' + (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '') + '>' + t + '</a>'; }

  // Each entry: keywords (any form of the word counts), the answer, and follow-up suggestions.
  var KB = [
    { id: 'hello', k: ['hi', 'hello', 'hey', 'morning', 'afternoon', 'evening', 'greetings'],
      a: 'Hello! I can tell you about Louis Achungo&rsquo;s SQL Server work, his four command centers, and how to hire him or book a consultation. What would you like to know?',
      f: ['Who is Louis?', 'What are the command centers?', 'Is he available for hire?'] },
    { id: 'who', k: ['louis', 'achungo', 'background', 'experience', 'resume', 'cv', 'career', 'profile', 'bio', 'years'],
      a: '<b>Louis Achungo</b> is a senior SQL Server DBA and architect with <b>25 years</b> of experience, based in Atlanta, GA. He works on-premises, on <b>Azure SQL</b> and on <b>AWS</b>: performance tuning, Always On and DR, VLDB maintenance and cloud migrations.<br><br>Experience includes The Archway Group, Park National Bank, Huntington Bank and Intel. The full timeline is behind the <i>SQL Server DBA &amp; Architect &middot; 25 years</i> badge on the ' + a(L.home, 'home page') + '.',
      f: ['Where has he worked?', 'Is he available for hire?', 'What are the command centers?'] },
    { id: 'jobs', k: ['worked', 'employer', 'employers', 'companies', 'company', 'archway', 'park', 'national', 'bank', 'banks', 'waystar', 'intel', 'huntington', 'history', 'timeline', 'jobs'],
      a: 'Recent roles, by start year:<ul><li><b>2026</b> Senior SQL Server DBA, The Archway Group (financial services), consulting through SQL-IT-Tech Solutions LLC</li><li><b>2026</b> Database Architect, Waystar</li><li><b>2022</b> Lead SQL Server DBA, Park National Bank</li><li><b>Alongside</b> consulting for Intel and Huntington Bank</li></ul>Earlier roles go back to 2000. Open the career panel from the badge on the ' + a(L.home, 'home page') + ' for the full list.',
      f: ['What skills does he have?', 'Is he available for hire?'] },
    { id: 'hire', k: ['hire', 'hiring', 'available', 'availability', 'job', 'role', 'position', 'opening', 'recruiter', 'recruit', 'fulltime', 'full', 'contract', 'contractor', 'c2c', 'corp', '1099', 'w2', 'remote', 'hybrid', 'onsite', 'relocate', 'relocation', 'interview', 'opportunity'],
      a: 'Yes. Louis is open to <b>full-time and contract</b> roles, <b>remote, hybrid or onsite</b>, based in Atlanta and open to relocation. Contracts can be <b>1099 or Corp-to-Corp</b> through his LLC, SQL-IT-Tech Solutions.<br><br>The quickest route is the ' + a(L.contact, 'contact page') + ' (pick the <i>Hiring</i> topic), email ' + a('mailto:achungolm@gmail.com', 'achungolm@gmail.com') + ', or ' + a(L.li, 'LinkedIn') + '.',
      f: ['What are his rates?', 'What skills does he have?', 'Book a consultation'] },
    { id: 'rates', k: ['rate', 'rates', 'price', 'pricing', 'cost', 'costs', 'fee', 'fees', 'salary', 'charge', 'hourly', 'budget', 'quote'],
      a: 'Rates depend on the work, so they aren&rsquo;t posted on the site. Describe the role or the problem on the ' + a(L.contact, 'contact page') + ' and Louis will reply with a quote.',
      f: ['Book a consultation', 'Is he available for hire?'] },
    { id: 'skills', k: ['skill', 'skills', 'expertise', 'speciality', 'specialty', 'services', 'service', 'offer', 'do', 'help', 'tuning', 'performance', 'ha', 'dr', 'disaster', 'recovery', 'automation', 'ai', 'agentic'],
      a: 'What Louis does:<ul><li><b>Performance tuning</b>: blocking, waits, Query Store and plan regressions, traced to a root cause and fixed.</li><li><b>High availability &amp; DR</b>: Always On, failover clustering, restore testing and RTO/RPO that has actually been measured.</li><li><b>VLDB maintenance</b>: index and statistics maintenance for multi-terabyte databases, inside the window.</li><li><b>Cloud migration</b>: SQL Server to Azure SQL Managed Instance, AWS RDS and Aurora, with validation and rollback plans.</li></ul>He also builds AI-driven database automation, starting with the ' + a(L.hub, 'command centers') + '.',
      f: ['Azure and AWS experience?', 'What are the command centers?', 'Book a consultation'] },
    { id: 'cloud', k: ['cloud', 'azure', 'aws', 'amazon', 'rds', 'aurora', 'managed', 'instance', 'mi', 'sqldb', 'gcp', 'google', 'migration', 'migrations', 'migrate', 'migrating', 'postgres', 'postgresql', 'cloud-native'],
      a: 'Louis works across <b>on-premises SQL Server, Azure SQL and AWS</b>. Migrations go from SQL Server to <b>Azure SQL Managed Instance</b>, <b>Amazon RDS</b> and <b>Aurora</b>, with validation and rollback plans. At The Archway Group he moved on-premises SQL Server to SQL Server 2022 on Azure VMs.<br><br>Have a migration in mind? ' + a(L.contact, 'Book a consultation') + '.',
      f: ['Book a consultation', 'Where has he worked?'] },
    { id: 'cc', k: ['command', 'centers', 'centre', 'centres', 'center', 'tools', 'tool', 'products', 'product', 'built', 'build', 'software'],
      a: 'Four command centers, one for each question DBAs are asked most:<ul><li><b>' + a(L.ao, 'Always On Monitor Command Center') + '</b>: is it safe to fail over right now?</li><li><b>' + a(L.rca, 'RCA Toolkit Command Center') + '</b>: why is the app slow?</li><li><b>' + a(L.ix, 'VLDB Index Command Center') + '</b>: can this index be fixed tonight?</li><li><b>' + a(L.ur, 'Upgrade Readiness Command Center') + '</b>: is it safe to patch or upgrade?</li></ul>Each one measures before it acts, shows its evidence and leaves the decision to a person. ' + a(L.hub, 'Compare them side by side') + '.',
      f: ['Tell me about Always On Monitor', 'Tell me about the RCA Toolkit', 'Tell me about VLDB Index', 'Tell me about Upgrade Readiness'] },
    { id: 'urcc', k: ['upgrade', 'upgrades', 'upgrading', 'patch', 'patches', 'patching', 'readiness', 'ready', 'cu', 'cumulative', 'rollback', 'runbook', 'cluster', 'clusters', 'fci', 'quorum', 'inventory', 'discovery', 'discover', 'validation', 'dma'],
      a: '<b>Upgrade Readiness Command Center</b> answers one question: is it safe to patch or upgrade, and how do we roll back?<ul><li><b>One server name in, the whole estate out</b>: cluster, nodes, instances, FCIs, AGs, replication, linked servers, SSIS, SSRS and SSAS.</li><li>A <b>verdict with reasons</b>; anything you choose not to fix is waived with a reason, a name and a time.</li><li>A <b>rolling plan, runbook and rollback</b> filled in for that environment.</li><li><b>Read-only</b>: nothing is changed on the servers.</li></ul>In the lab, SQL01 alone led to 2 nodes, 3 instances and <b>15 must-fix</b> issues, with a rolling CU planned at about <b>2 h 20 min</b> and about <b>3 min</b> of client outage. ' + a(L.urd, 'Open the demo') + ' &middot; ' + a(L.urv, 'watch the video') + ' &middot; ' + a(L.ur, 'full details') + '.',
      f: ['How is it different from other tools?', 'Tell me about Always On Monitor', 'Can I download the code?'] },
    { id: 'aocc', k: ['always', 'alwayson', 'ag', 'ags', 'availability', 'group', 'groups', 'replica', 'replicas', 'failover', 'fail', 'secondary', 'primary', 'monitor', 'lag', 'redo', 'sync', 'synchronized', 'delete', 'deleted', 'guard'],
      a: '<b>Always On Monitor Command Center</b> makes availability group health something you can act on:<ul><li>A <b>failover verdict per replica</b>: no data loss or not, and why.</li><li><b>Six transaction-log rules</b> on every replica, because a synchronized replica with a full log isn&rsquo;t ready.</li><li><b>Object Guard</b> catches drops and mass deletes with who, from where and the statement.</li><li>Every alert carries <b>Diagnose, Fix and Verify</b> scripts, and alerts close only on measured recovery.</li></ul>In the lab the HA path stayed at <b>0 s</b> while a suspended DR replica fell <b>71 s</b> behind, and a <b>270,000-row</b> delete was caught with the account and statement. ' + a(L.aod, 'Open the demo') + ' &middot; ' + a(L.aov, 'watch the video') + ' &middot; ' + a(L.ao, 'full details') + '.',
      f: ['How is it different from other tools?', 'Can I download the code?', 'Tell me about the RCA Toolkit'] },
    { id: 'rca', k: ['rca', 'toolkit', 'root', 'cause', 'slow', 'slowness', 'blocking', 'blocker', 'blocked', 'waits', 'wait', 'deadlock', 'deadlocks', 'query', 'store', 'incident', 'incidents', 'plan', 'plans', 'sniffing', 'kill'],
      a: '<b>RCA Toolkit Command Center</b> goes from &ldquo;the app is slow&rdquo; to a root cause you can defend:<ul><li>For one incident window it names the <b>root cause</b>, contributing domains and symptoms, scored across <b>seven domains</b>.</li><li>It writes a <b>ruled-out reason</b> for every domain it didn&rsquo;t choose.</li><li>Queries that only waited on a lock are <b>never sent for tuning</b>; the head blocker is.</li><li>Thin evidence gives <b>INCONCLUSIVE</b>, not a guess.</li><li><b>Read-only and deterministic</b>, with no AI model and nothing leaving the server. You can ask it questions in plain English.</li></ul>In the lab it named <b>Blocking / Wait chain, PRIMARY, HIGH</b>: 93.6% of wait time in the window. ' + a(L.rcad, 'Open the demo') + ' &middot; ' + a(L.rcav, 'watch the video') + ' &middot; ' + a(L.rca, 'full details') + '.',
      f: ['How is it different from other tools?', 'Tell me about VLDB Index', 'Can I download the code?'] },
    { id: 'ix', k: ['index', 'indexes', 'indices', 'vldb', 'rebuild', 'rebuilds', 'reorganize', 'reorg', 'fragmentation', 'statistics', 'stats', 'maintenance', 'window', 'resumable', 'terabyte', 'large'],
      a: '<b>VLDB Index Command Center</b> rebuilds only what was measured, chosen and approved:<ul><li>Fragmentation, page density and statistics are <b>measured first</b>, and a DBA picks what runs.</li><li><b>No change ticket, no production work</b>: the CHG number travels into the queue and the report.</li><li>Rebuilds run <b>online and resumable</b> inside each database&rsquo;s window, and pause and resume in the next window instead of overrunning.</li><li>Log use is <b>predicted and protected</b>, and it never shrinks a file or deletes a backup.</li></ul>In the lab: fragmentation <b>40.8% &rarr; 0.0%</b> and page density <b>78.4% &rarr; 98.1%</b> on a 7.59 GB clustered index. ' + a(L.ixd, 'Open the demo') + ' &middot; ' + a(L.ixv, 'watch the video') + ' &middot; ' + a(L.ix, 'full details') + '.',
      f: ['How is it different from other tools?', 'Tell me about Always On Monitor', 'Can I download the code?'] },
    { id: 'vs', k: ['different', 'difference', 'differ', 'compare', 'comparison', 'versus', 'vs', 'sentry', 'solarwinds', 'dpa', 'redgate', 'ola', 'hallengren', 'indexoptimize', 'whoisactive', 'competitor', 'competitors', 'better', 'why', 'unique', 'special'],
      a: 'In short:<ul><li><b>RCA Toolkit</b>: SQL Sentry, SolarWinds DPA, Redgate Monitor and sp_WhoIsActive are excellent at collecting and showing signals. This reasons over the signals and gives a verdict for the incident window, with what it ruled out.</li><li><b>VLDB Index</b>: Ola Hallengren&rsquo;s IndexOptimize and Maintenance Plans run on thresholds and a schedule. This does only measured, chosen and approved work, with a change ticket, and resumes across windows.</li><li><b>Always On Monitor</b>: the SSMS dashboard shows whether replicas are synchronized. This tells you whether a failover is safe right now, keeps logins and jobs in step, and catches mass deletes.</li><li><b>Upgrade Readiness</b>: Data Migration Assistant and the SQL Assessment API check one instance at a time. This covers what sits around it: the cluster, the replication partners and the linked servers.</li></ul>The ' + a(L.hub, 'Command Centers page') + ' explains why each point matters.',
      f: ['Open a demo', 'Can I download the code?'] },
    { id: 'demo', k: ['demo', 'demos', 'try', 'trial', 'live', 'play', 'click', 'see', 'show', 'screenshots', 'screenshot'],
      a: 'Each command center has an interactive demo that replays a real lab run in your browser. Nothing connects to a server, so click anything:<ul><li>' + a(L.aod, 'Always On Monitor demo') + '</li><li>' + a(L.rcad, 'RCA Toolkit demo') + '</li><li>' + a(L.ixd, 'VLDB Index demo') + '</li><li>' + a(L.urd, 'Upgrade Readiness demo') + '</li></ul>Short on time? Each product page has a screenshot gallery under &ldquo;The proof in screenshots&rdquo;.',
      f: ['Is there a video?', 'Can I download the code?'] },
    { id: 'video', k: ['video', 'videos', 'watch', 'walkthrough', 'recording', 'youtube'],
      a: 'Yes, each one has a walkthrough video:<ul><li>' + a(L.aov, 'Always On Monitor video') + ' (about 2.5 minutes)</li><li>' + a(L.rcav, 'RCA Toolkit video') + ' (about 3 minutes)</li><li>' + a(L.ixv, 'VLDB Index video') + ' (about 3 minutes)</li><li>' + a(L.urv, 'Upgrade Readiness video') + ' (about 7.5 minutes)</li></ul>',
      f: ['Open a demo', 'What are the command centers?'] },
    { id: 'code', k: ['code', 'source', 'github', 'repo', 'repository', 'repositories', 'download', 'install', 'open', 'license', 'licence', 'licensing', 'buy', 'purchase', 'commercial', 'free', 'use'],
      a: 'The command centers are <b>source available, not open source</b>. Each GitHub repository shows the console, schema, lab and documentation, so the engineering can be reviewed. The engines stay private.<br><br><b>Code walkthroughs and commercial licensing are available on request</b> through the ' + a(L.contact, 'contact page') + '. Other public projects are on the ' + a(L.projects, 'GitHub Projects') + ' page.',
      f: ['Book a consultation', 'Open a demo'] },
    { id: 'projects', k: ['projects', 'project', 'portfolio', 'replication', 'replmon', 'other', 'articles', 'linkedin', 'posts'],
      a: 'Beyond the command centers, Louis publishes SQL Server projects with full code and write-ups. The ' + a(L.projects, 'GitHub Projects') + ' page lists the public repositories with a short description of each. Case studies and articles are on his ' + a(L.li, 'LinkedIn') + '.',
      f: ['Can I download the code?', 'Who is Louis?'] },
    { id: 'safe', k: ['safe', 'safety', 'security', 'secure', 'production', 'prod', 'risk', 'risky', 'readonly', 'read', 'approve', 'approval', 'regulated', 'bank', 'hospital', 'data', 'privacy', 'compliance', 'audit', 'auditors'],
      a: 'The rules Always On Monitor, RCA Toolkit and VLDB Index keep:<ul><li>A person approves every change. Nothing acts on its own.</li><li>They never delete a backup or shrink a file, and stop only their own session, verified by session id.</li><li>Nothing is hard-coded: thresholds and windows live in a config table.</li><li>Only measured numbers are shown, and estimates are labelled.</li></ul>The RCA Toolkit is read-only, and none of the three sends data off the server. <b>Upgrade Readiness</b> is read-only too: it changes nothing on the servers and collects no passwords or business data. Each product page has a &ldquo;Rules it keeps&rdquo; section.',
      f: ['What are the command centers?', 'Book a consultation'] },
    { id: 'lab', k: ['lab', 'tested', 'test', 'proof', 'proven', 'results', 'numbers', 'measured', 'real', 'customers', 'clients'],
      a: 'Every result on the site is from the lab, on synthetic data, and labelled that way. The command centers haven&rsquo;t been measured on a production estate yet, and no figure is a prediction. Each product page has a &ldquo;Proven in the lab&rdquo; table with the drill and the measured result.',
      f: ['Open a demo', 'Is it safe for production?'] },
    { id: 'consult', k: ['consult', 'consultation', 'consulting', 'book', 'booking', 'call', 'meeting', 'meet', 'schedule', 'talk', 'chat', 'contact', 'reach', 'email', 'phone', 'number', 'message', 'touch'],
      a: 'Use the ' + a(L.contact, 'contact page') + ': say what is happening, pick the topics, and your email app opens with the message ready. Or reach Louis directly:<ul><li>Email ' + a('mailto:achungolm@gmail.com', 'achungolm@gmail.com') + '</li><li>Phone ' + a('tel:+16786294984', '678-629-4984') + '</li><li>' + a(L.li, 'LinkedIn') + '</li></ul>',
      f: ['What are his rates?', 'Is he available for hire?'] },
    { id: 'company', k: ['llc', 'sql-it-tech', 'business', 'firm', 'agency', 'team', 'location', 'located', 'where', 'atlanta', 'georgia'],
      a: 'SQL-IT-Tech Solutions LLC is Louis Achungo&rsquo;s consulting company, based in <b>Atlanta, GA</b>: senior SQL Server consulting and cloud modernization. Contract work can run through the LLC (1099 or Corp-to-Corp).',
      f: ['Is he available for hire?', 'What does he do?'] },
    { id: 'thanks', k: ['thanks', 'thank', 'thx', 'cheers', 'great', 'awesome', 'cool', 'nice', 'bye', 'goodbye'],
      a: 'You&rsquo;re welcome! If you have a question I couldn&rsquo;t answer, the ' + a(L.contact, 'contact page') + ' goes straight to Louis.',
      f: ['Book a consultation'] }
  ];
  // Suggestion chips that are worded differently from the keywords.
  var ALIAS = {
    'Book a consultation': 'consult', 'Open a demo': 'demo', 'Is there a video?': 'video', 'What does he do?': 'skills',
    'Azure and AWS experience?': 'cloud', 'Tell me about Always On Monitor': 'aocc', 'Tell me about the RCA Toolkit': 'rca',
    'Tell me about VLDB Index': 'ix', 'Tell me about Upgrade Readiness': 'urcc', 'Is it safe for production?': 'safe', 'Where has he worked?': 'jobs'
  };
  var START = ['Who is Louis?', 'What are the command centers?', 'Is he available for hire?', 'Open a demo'];
  var STOP = { 'the':1,'a':1,'an':1,'is':1,'are':1,'it':1,'of':1,'to':1,'and':1,'or':1,'for':1,'in':1,'on':1,'me':1,'tell':1,'what':1,'how':1,'can':1,'i':1,'you':1,'your':1,'he':1,'his':1,'does':1,'do':1,'this':1,'that':1,'with':1,'about':1,'there':1,'any':1,'have':1,'has':1 };

  function words(s) {
    return s.toLowerCase().replace(/always on/g, 'alwayson').replace(/sp_whoisactive/g, 'whoisactive').replace(/full[- ]time/g, 'fulltime')
      .replace(/read[- ]only/g, 'readonly').replace(/[^a-z0-9\-]+/g, ' ').split(' ').filter(function (w) { return w && !STOP[w]; });
  }
  function stem(w) { return w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, ''); }
  function find(q) {
    if (ALIAS[q]) return byId(ALIAS[q]);
    var ws = words(q), best = null, bestScore = 0;
    if (!ws.length) return null;
    KB.forEach(function (e) {
      var score = 0;
      ws.forEach(function (w) {
        if (e.k.indexOf(w) >= 0) { score += 2; return; }
        var sw = stem(w);
        for (var i = 0; i < e.k.length; i++) { if (e.k[i].length > 3 && stem(e.k[i]) === sw) { score += 1.5; return; } }
      });
      if (score > bestScore) { bestScore = score; best = e; } // strictly greater: earlier entries win ties
    });
    if (!best || bestScore < 1.5) return null;
    if (best.id === 'hello' && ws.length > 3) return null;
    return best;
  }
  function byId(id) { for (var i = 0; i < KB.length; i++) if (KB[i].id === id) return KB[i]; return null; }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- styles ----------
  var css = '' +
    '.sitc-btn{position:fixed;right:20px;bottom:20px;z-index:55;display:flex;align-items:center;gap:8px;height:52px;padding:0 18px 0 14px;border:0;border-radius:999px;cursor:pointer;font:600 15px Inter,system-ui,sans-serif;color:#04111f;background:linear-gradient(135deg,#22d3ee,#3b82f6);box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.08) inset}' +
    '.sitc-btn:hover{filter:brightness(1.08)}.sitc-btn:focus-visible{outline:3px solid #fff;outline-offset:3px}.sitc-btn svg{width:24px;height:24px;flex:none}' +
    '.sitc-btn.open{display:none}' +
    '.sitc{position:fixed;right:20px;bottom:20px;z-index:56;width:min(400px,calc(100vw - 24px));height:min(600px,calc(100vh - 40px));height:min(600px,calc(100dvh - 40px));display:none;flex-direction:column;background:#0b1626;border:1px solid #2f4f7a;border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.6);font-family:Inter,system-ui,sans-serif;color:#e2e8f0;overflow:hidden}' +
    '.sitc.on{display:flex}' +
    '.sitc-h{display:flex;align-items:center;gap:10px;padding:14px 14px 12px 16px;border-bottom:1px solid #1c2a40;background:linear-gradient(180deg,#0f2036,#0b1626)}' +
    '.sitc-av{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;flex:none;background:linear-gradient(135deg,#22d3ee,#3b82f6);color:#04111f;font:800 11px Inter,system-ui,sans-serif}' +
    '.sitc-h b{display:block;font-size:15px;color:#fff}.sitc-h small{display:block;font-size:12px;color:#8ea0bd;margin-top:1px}' +
    '.sitc-x{margin-left:auto;width:36px;height:36px;border:0;border-radius:10px;background:transparent;color:#cbd5e1;font-size:22px;line-height:1;cursor:pointer}.sitc-x:hover{background:#16263d;color:#fff}' +
    '.sitc-log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}' +
    '.sitc-m{max-width:88%;padding:10px 13px;border-radius:14px;font-size:14.5px;line-height:1.5}' +
    '.sitc-m.bot{align-self:flex-start;background:#13233a;border:1px solid #1f3352;border-top-left-radius:4px}' +
    '.sitc-m.me{align-self:flex-end;background:#1e3a5f;color:#fff;border-top-right-radius:4px}' +
    '.sitc-m ul{margin:6px 0 2px;padding-left:18px}.sitc-m li{margin:3px 0}.sitc-m a{color:#67e8f9;text-decoration:underline;text-underline-offset:2px}.sitc-m b{color:#fff}' +
    '.sitc-chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:100%}' +
    '.sitc-chips button{border:1px solid #2c4a72;background:#0d1d33;color:#bae6fd;border-radius:999px;padding:7px 12px;font:500 13px Inter,system-ui,sans-serif;cursor:pointer;min-height:34px}' +
    '.sitc-chips button:hover,.sitc-chips button:focus-visible{border-color:#22d3ee;color:#fff;outline:none;background:#12304d}' +
    '.sitc-ask{display:inline-block;margin-top:8px;padding:8px 12px;border-radius:10px;background:linear-gradient(135deg,#22d3ee,#3b82f6);color:#04111f!important;text-decoration:none!important;font-weight:700}' +
    '.sitc-f{display:flex;gap:8px;padding:12px;border-top:1px solid #1c2a40;background:#0a1422}' +
    '.sitc-f input{flex:1;min-width:0;height:44px;border:1px solid #2c3b5e;border-radius:12px;background:#07111f;color:#e2e8f0;font:15px Inter,system-ui,sans-serif;padding:0 12px}' +
    '.sitc-f input:focus{outline:2px solid #38bdf8;outline-offset:1px;border-color:transparent}.sitc-f input::placeholder{color:#5b6b88}' +
    '.sitc-f button{width:44px;height:44px;flex:none;border:0;border-radius:12px;cursor:pointer;background:linear-gradient(135deg,#22d3ee,#3b82f6);color:#04111f;display:grid;place-items:center}' +
    '.sitc-note{padding:0 14px 10px;background:#0a1422;font-size:11.5px;color:#6b7c99}' +
    '@media(max-width:560px){.sitc-btn{right:14px;bottom:14px;height:50px;padding:0 14px}.sitc-btn span{display:none}' +
    '.sitc{right:0;left:0;bottom:0;width:100vw;height:min(88vh,640px);height:min(88dvh,640px);border-radius:18px 18px 0 0;border-left:0;border-right:0;border-bottom:0}}' +
    '@media print{.sitc,.sitc-btn{display:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- markup ----------
  var btn = document.createElement('button');
  btn.className = 'sitc-btn'; btn.type = 'button'; btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="currentColor"/><circle cx="8.5" cy="9.6" r="1.2" fill="#22d3ee"/><circle cx="12" cy="9.6" r="1.2" fill="#22d3ee"/><circle cx="15.5" cy="9.6" r="1.2" fill="#22d3ee"/></svg><span>Ask a question</span>';
  var box = document.createElement('div');
  box.className = 'sitc'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Site assistant');
  box.innerHTML = '<div class="sitc-h"><div class="sitc-av" aria-hidden="true">SQL</div><div><b>Ask about Louis&rsquo;s work</b><small>Answers come from this site</small></div><button class="sitc-x" type="button" aria-label="Close">&times;</button></div>' +
    '<div class="sitc-log" role="log" aria-live="polite"></div>' +
    '<form class="sitc-f"><input type="text" maxlength="300" placeholder="Type a question&hellip;" aria-label="Your question" autocomplete="off"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" fill="currentColor"/></svg></button></form>' +
    '<div class="sitc-note">Not a live chat. For anything else, Louis replies by email.</div>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var log = box.querySelector('.sitc-log'), form = box.querySelector('form'), input = form.querySelector('input');

  // ---------- conversation (kept while the visitor moves between pages) ----------
  var KEY = 'sitc.v1', hist = [];
  try { hist = JSON.parse(sessionStorage.getItem(KEY) || '[]') || []; } catch (e) { hist = []; }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-40))); } catch (e) {} }

  function add(who, htmlText, chips, keep) {
    var m = document.createElement('div'); m.className = 'sitc-m ' + who; m.innerHTML = htmlText; log.appendChild(m);
    if (chips && chips.length) {
      var c = document.createElement('div'); c.className = 'sitc-chips';
      chips.forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', function () { ask(t); }); c.appendChild(b); });
      log.appendChild(c);
    }
    if (keep !== false) { hist.push([who, htmlText, chips || []]); save(); }
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function clearOldChips() { [].forEach.call(log.querySelectorAll('.sitc-chips'), function (c) { c.remove(); }); }

  function fallback(q) {
    var url = L.contact + '?msg=' + encodeURIComponent(q);
    return 'I don&rsquo;t have an answer to that on this site, and I&rsquo;d rather not guess. Louis can answer it himself:<br>' +
      '<a class="sitc-ask" href="' + url + '">Send this question to Louis</a>';
  }
  function ask(q) {
    q = (q || '').trim(); if (!q) return;
    clearOldChips(); hist.forEach(function (h) { h[2] = []; });
    var mine = add('me', esc(q));
    var e = find(q);
    if (e) add('bot', e.a, e.f);
    else add('bot', fallback(q), ['What are the command centers?', 'Is he available for hire?']);
    log.scrollTop = Math.max(0, mine.offsetTop - log.offsetTop - 8);
  }

  function greet() {
    add('bot', 'Hi! I can answer questions about Louis Achungo, his SQL Server work and his four command centers. Try one of these, or type your own.', START);
  }
  function restore() {
    if (!hist.length) { greet(); return; }
    var h = hist; hist = [];
    h.forEach(function (x) { add(x[0], x[1], x[2]); });
  }

  var built = false, lastFocus = null;
  function open() {
    if (!built) { restore(); built = true; }
    lastFocus = document.activeElement;
    box.classList.add('on'); btn.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    try { sessionStorage.setItem(KEY + '.open', '1'); } catch (e) {}
    log.scrollTop = log.scrollHeight;
    if (matchMedia('(pointer:fine)').matches) input.focus(); else box.querySelector('.sitc-x').focus();
  }
  function close() {
    box.classList.remove('on'); btn.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
    try { sessionStorage.removeItem(KEY + '.open'); } catch (e) {}
    (lastFocus && lastFocus.focus ? lastFocus : btn).focus();
  }
  btn.addEventListener('click', open);
  box.querySelector('.sitc-x').addEventListener('click', close);
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); var q = input.value; input.value = ''; ask(q); });

  // Reopen on the next page if it was open when the visitor followed a link (desktop only; on a phone it would cover the page).
  // Arriving on the contact page from "Send this question to Louis": leave the form clear.
  var handoff = /^\/contact\/?$/.test(location.pathname) && /[?&]msg=/.test(location.search);
  try {
    if (handoff) sessionStorage.removeItem(KEY + '.open');
    else if (sessionStorage.getItem(KEY + '.open') && matchMedia('(min-width:561px)').matches) open();
  } catch (e) {}
})();
