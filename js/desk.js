/* Lakbay Desk — staff workspace (contacts, deals, tickets, bookings, marketing, automation, reports).
 * Runs on the shared store in js/store.js (window.L). All data is SAMPLE data kept in this browser. */
(function () {
  'use strict';
  const S = () => L.state;
  const D = L.D;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const e = L.esc, peso = L.peso, DAY = L.DAY;
  const ago = (d) => L.ago(d).replace(/^1 days ago$/, '1 day ago').replace(/^in 1 days$/, 'in 1 day').replace(/^1 h ago$/, '1 hour ago');
  const app = document.getElementById('app');
  let charts = [];
  const killCharts = () => { charts.forEach((c) => { try { c.destroy(); } catch (x) { /* ignore */ } }); charts = []; };

  // ---------- icons ----------
  const P = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    users: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8',
    building: 'M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h3a1 1 0 0 1 1 1v11M2 21h20M8 7h4M8 11h4M8 15h4',
    pipe: 'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v6h-4z',
    check: 'M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11',
    chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z',
    ticket: 'M3 8a2 2 0 0 0 0 4v4a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-4a2 2 0 0 0 0-4V5a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1zM13 5v2M13 11v2M13 17v0',
    box: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8',
    tag: 'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h0',
    mail: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3 7l9 6 9-6',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h0M3 12h0M3 18h0',
    form: 'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 8h8M8 12h8M8 16h5',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 1.2 14H1a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 7a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 1.2V1a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 22.8 10H23a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-3.5 1z',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
    menu: 'M3 6h18M3 12h18M3 18h18',
    ext: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3',
    note: 'M4 4h16v12l-4 4H4zM16 20v-4h4',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
    plus: 'M12 5v14M5 12h14',
    dl: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    up: 'M12 19V5M5 12l7-7 7 7',
    x: 'M18 6L6 18M6 6l12 12'
  };
  const icon = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (P[n] || P.note) + '"/></svg>';
  const ACT_ICON = { booking: 'ticket', email: 'mail', ticket: 'chat', deal: 'pipe', workflow: 'bolt', form: 'form', note: 'note', call: 'phone', task: 'check', review: 'star', system: 'users' };

  // ---------- small helpers ----------
  const cname = (c) => c ? ((c.first + ' ' + c.last).trim() || c.email) : 'Unknown';
  const contact = (id) => S().contacts.find((c) => c.id === id);
  const company = (id) => S().companies.find((c) => c.id === id);
  const deal = (id) => S().deals.find((d) => d.id === id);
  const staffName = (id) => { const s = L.staff(id); return s ? s.short : (id === 'workflow' ? 'Automation' : id === 'customer' ? 'Customer' : id === 'system' ? 'System' : '—'); };
  const lcName = (k) => (D.LIFECYCLE.find((x) => x.key === k) || { name: k }).name;
  const stageName = (k) => (D.STAGES.find((x) => x.key === k) || { name: k }).name;
  const today = () => L.iso(Date.now());
  const pct = (a, b) => (b ? Math.round(a / b * 100) : 0) + '%';
  const opt = (v, label, sel) => '<option value="' + e(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + e(label) + '</option>';
  const LC_BADGE = { subscriber: '', lead: 'sun', mql: 'sun', opportunity: 'brand', customer: 'ok', repeat: 'ok' };
  function orderRevenue(o) { const refunds = o.items.filter((x) => x.status === 'cancelled').reduce((s, x) => s + (x.refund || x.total), 0); return Math.max(0, o.total - refunds); }
  function oStatus(o) { const st = o.items.map((x) => x.status); if (st.every((s) => s === 'cancelled')) return 'cancelled'; if (st.some((s) => s === 'pending')) return 'pending'; if (st.some((s) => s === 'confirmed')) return 'upcoming'; return 'completed'; }
  const O_LABEL = { cancelled: ['Cancelled', 'coral'], pending: ['Waiting for confirmation', 'warn'], upcoming: ['Upcoming', 'brand'], completed: ['Completed', 'ok'] };
  const statusBadge = (o) => { const s = O_LABEL[oStatus(o)]; return '<span class="badge ' + s[1] + '">' + s[0] + '</span>'; };
  const ITEM_LABEL = { confirmed: ['Confirmed', 'brand'], pending: ['Waiting for confirmation', 'warn'], used: ['Used', 'ok'], cancelled: ['Cancelled', 'coral'] };
  const IMAGES = ['airport', 'bali', 'banaue', 'bangkok', 'bohol', 'boracay', 'cebu', 'coron', 'diving', 'elnido', 'ferry', 'foodtour', 'fuji', 'hongkong', 'hotairballoon', 'jeepney', 'kayak', 'kyoto', 'manila', 'namsan', 'osaka', 'oslob', 'phiphi', 'seoul', 'siargao', 'sim', 'singapore', 'snorkel', 'spa', 'tagaytay', 'taipei', 'tokyo', 'vigan'];

  function csvCell(v) { const s = String(v == null ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function downloadCSV(name, rows) {
    const text = rows.map((r) => r.map(csvCell).join(',')).join('\n');
    const blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    L.toast('Downloaded ' + name, 'ok');
  }
  function parseCSV(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',' || ch === '\t') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((c) => c.trim()));
  }

  // ---------- modal ----------
  function modal(o) {
    const back = document.createElement('div'); back.className = 'modal-back';
    back.innerHTML = '<div class="modal ' + (o.wide ? 'wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + e(o.title) + '"><div class="modal-head"><h3>' + e(o.title) + '</h3><button class="icon-btn" data-close aria-label="Close">' + icon('x') + '</button></div><div class="modal-body">' + o.body + '</div>' + (o.foot ? '<div class="modal-foot">' + o.foot + '</div>' : '') + '</div>';
    document.body.appendChild(back);
    const prev = document.activeElement;
    const close = () => { back.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) try { prev.focus(); } catch (x) { /* ignore */ } };
    const onKey = (ev) => { if (ev.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    back.addEventListener('click', (ev) => { if (ev.target === back || ev.target.closest('[data-close]')) close(); });
    const m = back.querySelector('.modal');
    const first = m.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea'); if (first) setTimeout(() => first.focus(), 30);
    if (o.onMount) o.onMount(m, close);
    return { el: m, close };
  }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise((res) => {
      let done = false;
      const m = modal({ title, body: '<p>' + text + '</p>', foot: '<button class="btn" data-close>Cancel</button><button class="btn ' + (danger ? 'danger' : 'primary') + '" data-ok>' + e(okLabel || 'OK') + '</button>', onMount: (el, close) => { el.querySelector('[data-ok]').onclick = () => { done = true; close(); res(true); }; } });
      const obs = new MutationObserver(() => { if (!document.body.contains(m.el)) { obs.disconnect(); if (!done) res(false); } });
      obs.observe(document.body, { childList: true });
    });
  }
  function formData(el) { const o = {}; $$('[name]', el).forEach((i) => { if (i.type === 'checkbox') o[i.name] = i.checked; else if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; } else o[i.name] = i.value; }); return o; }

  // ---------- nav / roles ----------
  const NAV = [
    { g: '', items: [['home', 'Home', 'home']] },
    { g: 'CRM', items: [['contacts', 'Contacts', 'users'], ['companies', 'Companies', 'building'], ['deals', 'Deals', 'pipe'], ['tasks', 'Tasks', 'check']] },
    { g: 'Service', items: [['tickets', 'Tickets', 'chat']] },
    { g: 'Sales', items: [['bookings', 'Bookings', 'ticket'], ['products', 'Activities', 'box'], ['promos', 'Promo codes', 'tag']] },
    { g: 'Marketing', items: [['campaigns', 'Campaigns', 'mail'], ['lists', 'Lists', 'list'], ['forms', 'Forms', 'form']] },
    { g: 'Automation', items: [['workflows', 'Workflows', 'bolt']] },
    { g: 'Insights', items: [['reports', 'Reports', 'chart'], ['settings', 'Settings', 'gear']] }
  ];
  const ROLE = {
    Owner: null,
    Sales: ['home', 'contacts', 'companies', 'deals', 'tasks', 'bookings', 'products', 'promos'],
    Support: ['home', 'tickets', 'contacts', 'companies', 'bookings', 'tasks'],
    Marketing: ['home', 'campaigns', 'lists', 'forms', 'workflows', 'contacts', 'companies', 'reports', 'promos']
  };
  const ROLE_DESC = { Owner: 'Sees everything, including reports and settings.', Sales: 'Contacts, deals, tasks, bookings and activities.', Support: 'Tickets, contacts and bookings.', Marketing: 'Campaigns, lists, forms, workflows and reports.' };
  const allowed = (page) => { const me = L.staffMe(); if (!me) return false; const r = ROLE[me.role]; return !r || r.includes(page); };

  // ---------- login ----------
  function renderLogin() {
    killCharts(); document.body.classList.remove('nav-open');
    app.innerHTML = '<div class="login-wrap"><div class="login-art"><div><div class="eyebrow">Lakbay Desk</div></div><div><h1>Every guest, booking and message in one calm place.</h1><p style="max-width:440px;opacity:.85">Your team workspace for contacts, deals, support tickets, email campaigns and automatic follow-ups — connected to the Lakbay marketplace.</p></div><div class="small" style="opacity:.7">Demo with sample data · Photos: Wikimedia Commons</div></div>' +
      '<div class="login-form"><h2 style="font-size:28px">Sign in</h2><p class="muted">Pick a demo role to look around — each role sees a different menu.</p><div class="roles">' +
      S().staff.map((s) => '<button class="role-btn" data-role="' + s.id + '"><b>' + e(s.role) + '</b><small>' + e(s.email) + '</small><small>' + e(s.password) + '</small></button>').join('') +
      '</div><div class="divider">or sign in with email</div><form id="loginForm" class="stack" novalidate><label class="field"><span>Email</span><input class="input" name="email" type="email" autocomplete="username" required></label><label class="field"><span>Password</span><input class="input" name="pw" type="password" autocomplete="current-password" required></label><p class="small" id="loginErr" style="color:var(--coral);min-height:1em;margin:0"></p><button class="btn primary block" type="submit">Sign in</button></form><p class="small muted" style="margin-top:18px"><a href="index.html">← Back to the marketplace</a></p></div></div>';
    $$('.role-btn', app).forEach((b) => b.onclick = () => { const s = L.staff(b.dataset.role); L.staffLogin(s.email, s.password); afterLogin(); });
    $('#loginForm').onsubmit = (ev) => { ev.preventDefault(); const f = formData(ev.target); const r = L.staffLogin(f.email, f.pw); if (!r.ok) { $('#loginErr').textContent = r.msg; return; } afterLogin(); };
  }
  function afterLogin() { shellBuilt = false; if (!location.hash || location.hash === '#/' || !allowed(curPage())) location.hash = '#/home'; route(); L.toast('Welcome, ' + L.staffMe().short + '!', 'ok'); }

  // ---------- shell ----------
  let shellBuilt = false;
  function counts() {
    const me = L.staffMe(); const t = today();
    return {
      tickets: S().tickets.filter((x) => x.status === 'New' || x.status === 'Waiting on us').length,
      tasks: S().tasks.filter((x) => !x.done && x.due <= t && (me.role === 'Owner' || x.owner === me.id)).length
    };
  }
  function buildShell() {
    const me = L.staffMe();
    app.innerHTML = '<div class="desk-shell"><aside class="side" id="side" aria-label="Main menu"><div class="brand"><div class="logo">L</div><div><b>Lakbay</b><small>Desk</small></div></div><nav id="nav"></nav><div class="me"><span class="avatar">' + e(L.initials(me.name)) + '</span><div><b>' + e(me.short) + '</b><small>' + e(me.role) + '</small></div><button id="logout">Log out</button></div></aside><div class="drawer-back" id="drawerBack"></div>' +
      '<div class="main"><header class="top"><button class="icon-btn burger" id="burger" aria-label="Open menu">' + icon('menu') + '</button><div class="search">' + icon('search') + '<input id="gsearch" type="search" placeholder="Search contacts, deals, bookings, tickets…" aria-label="Search everything" autocomplete="off"><div class="dropdown hide" id="gresults"></div></div><span class="spacer"></span><span class="sample-pill">Sample data</span><a class="btn sm open-market" href="index.html" target="_blank" rel="noopener">' + icon('ext') + '<span>Open marketplace</span></a><div class="bell"><button class="icon-btn" id="bellBtn" aria-label="Notifications" aria-haspopup="true">' + icon('bell') + '</button><span id="bellDot"></span><div class="notif-panel hide" id="notifPanel"></div></div></header><main class="view" id="view" tabindex="-1"></main></div></div>';
    $('#logout').onclick = () => { L.staffLogout(); shellBuilt = false; location.hash = ''; renderLogin(); };
    $('#burger').onclick = () => document.body.classList.toggle('nav-open');
    $('#drawerBack').onclick = () => document.body.classList.remove('nav-open');
    setupSearch(); setupBell();
    shellBuilt = true;
  }
  function renderNav(page) {
    const c = counts();
    $('#nav').innerHTML = NAV.map((g) => { const items = g.items.filter((i) => allowed(i[0])); if (!items.length) return ''; return (g.g ? '<div class="grp">' + g.g + '</div>' : '') + items.map((i) => { const n = i[0] === 'tickets' ? c.tickets : i[0] === 'tasks' ? c.tasks : 0; return '<a class="nav' + (i[0] === page ? ' on' : '') + '" href="#/' + i[0] + '"' + (i[0] === page ? ' aria-current="page"' : '') + '>' + icon(i[2]) + i[1] + (n ? '<span class="count">' + n + '</span>' : '') + '</a>'; }).join(''); }).join('');
    $$('#nav a').forEach((a) => a.addEventListener('click', () => document.body.classList.remove('nav-open')));
    renderBell();
  }
  function setupSearch() {
    const inp = $('#gsearch'), box = $('#gresults');
    if (window.matchMedia('(max-width: 600px)').matches) inp.placeholder = 'Search…';
    const run = () => {
      const q = inp.value.trim().toLowerCase(); if (q.length < 2) { box.classList.add('hide'); return; }
      const has = (s) => String(s || '').toLowerCase().includes(q);
      const groups = [];
      if (allowed('contacts')) groups.push(['Contacts', S().contacts.filter((c) => has(cname(c)) || has(c.email) || has(c.phone)).slice(0, 5).map((c) => ['#/contacts/' + c.id, cname(c), c.email])]);
      if (allowed('companies')) groups.push(['Companies', S().companies.filter((c) => has(c.name) || has(c.domain)).slice(0, 4).map((c) => ['#/companies/' + c.id, c.name, c.city])]);
      if (allowed('deals')) groups.push(['Deals', S().deals.filter((d) => has(d.name)).slice(0, 4).map((d) => ['#/deals/' + d.id, d.name, peso(d.amount)])]);
      if (allowed('bookings')) groups.push(['Bookings', S().orders.filter((o) => has(o.ref) || has(o.guest.name) || has(o.guest.email)).slice(-5).reverse().map((o) => ['#/bookings/' + o.id, o.ref, o.guest.name])]);
      if (allowed('tickets')) groups.push(['Tickets', S().tickets.filter((t) => has(t.ref) || has(t.subject)).slice(0, 4).map((t) => ['#/tickets/' + t.id, t.ref + ' · ' + t.subject, t.status])]);
      const html = groups.filter((g) => g[1].length).map((g) => '<div class="dg">' + g[0] + '</div>' + g[1].map((r) => '<a href="' + r[0] + '">' + e(r[1]) + '<small>' + e(r[2] || '') + '</small></a>').join('')).join('');
      box.innerHTML = html || '<div class="empty small">Nothing found for “' + e(inp.value) + '”.</div>';
      box.classList.remove('hide');
    };
    inp.addEventListener('input', run); inp.addEventListener('focus', run);
    inp.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { box.classList.add('hide'); inp.blur(); } if (ev.key === 'Enter') { const a = $('a', box); if (a) { location.hash = a.getAttribute('href'); box.classList.add('hide'); inp.value = ''; } } });
    box.addEventListener('click', (ev) => { if (ev.target.closest('a')) { box.classList.add('hide'); inp.value = ''; } });
    document.addEventListener('click', (ev) => { if (!ev.target.closest('.search')) box.classList.add('hide'); });
  }
  function renderBell() {
    const n = S().notifications.filter((x) => !x.read).length;
    const dot = $('#bellDot'); if (dot) dot.innerHTML = n ? '<span class="dot">' + (n > 9 ? '9+' : n) + '</span>' : '';
    const p = $('#notifPanel'); if (!p) return;
    p.innerHTML = '<div class="nh"><b>Notifications</b><button class="btn sm ghost" id="markAll">Mark all read</button></div><ul>' + (S().notifications.slice(0, 25).map((x) => '<li class="' + (x.read ? '' : 'unread') + '"><a href="' + e(x.link || '#/home') + '" data-nid="' + x.id + '">' + e(x.text) + '<div class="tiny muted">' + ago(x.at) + '</div></a></li>').join('') || '<li class="empty small">No notifications yet.</li>') + '</ul>';
    $('#markAll').onclick = () => { S().notifications.forEach((x) => x.read = true); L.save(); renderBell(); };
    $$('[data-nid]', p).forEach((a) => a.onclick = () => { const x = S().notifications.find((y) => y.id === a.dataset.nid); if (x) x.read = true; L.save(); p.classList.add('hide'); renderBell(); });
  }
  function setupBell() {
    $('#bellBtn').onclick = (ev) => { ev.stopPropagation(); $('#notifPanel').classList.toggle('hide'); };
    document.addEventListener('click', (ev) => { if (!ev.target.closest('.bell')) { const p = $('#notifPanel'); if (p) p.classList.add('hide'); } });
  }

  // ---------- router ----------
  function curPage() { return (location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[0]) || 'home'; }
  function route() {
    const me = L.staffMe(); if (!me) { renderLogin(); return; }
    if (!shellBuilt || !$('#view')) buildShell();
    const parts = location.hash.replace(/^#\/?/, '').split('?')[0].split('/');
    const page = parts[0] || 'home'; const id = parts[1] ? decodeURIComponent(parts[1]) : null;
    renderNav(page);
    const view = $('#view');
    killCharts();
    view.onclick = view.onchange = view.oninput = view.onsubmit = null;
    if (!PAGES[page]) { view.innerHTML = '<div class="empty"><h2>Page not found</h2><p><a href="#/home">Go home</a></p></div>'; return; }
    if (!allowed(page)) { view.innerHTML = '<div class="empty"><h2>No access</h2><p>Your role (' + e(me.role) + ') can\'t open this page. ' + e(ROLE_DESC[me.role]) + '</p><p><a href="#/home">Go home</a></p></div>'; return; }
    PAGES[page](view, id);
    document.title = (page === 'home' ? 'Home' : page[0].toUpperCase() + page.slice(1)) + ' · Lakbay Desk';
  }
  let lastRoute = '';
  window.addEventListener('hashchange', () => { if (location.hash !== lastRoute) { lastRoute = location.hash; route(); const v = $('#view'); if (v) { window.scrollTo(0, 0); } } });

  // live refresh when the marketplace (another tab) changes data
  function softRefresh() {
    if (!L.staffMe()) { renderLogin(); return; }
    const view = $('#view'); if (!view) { route(); return; }
    const keep = {}; $$('input[id], textarea[id], select[id]', view).forEach((i) => { keep[i.id] = i.type === 'checkbox' ? i.checked : i.value; });
    const active = document.activeElement && document.activeElement.id;
    const scroll = window.scrollY; const msgs = $('.msgs'); const msgAtBottom = msgs ? (msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 40) : true;
    route();
    Object.keys(keep).forEach((k) => { const i = document.getElementById(k); if (i && i.closest('#view')) { if (i.type === 'checkbox') i.checked = keep[k]; else if (i.type !== 'file') i.value = keep[k]; } });
    if (active) { const a = document.getElementById(active); if (a) a.focus(); }
    window.scrollTo(0, scroll); const m2 = $('.msgs'); if (m2 && msgAtBottom) m2.scrollTop = m2.scrollHeight;
  }
  L.on('sync', softRefresh);
  L.on('reset', () => { shellBuilt = false; route(); });

  // =====================================================================
  // HOME
  // =====================================================================
  function homePage(view) {
    const me = L.staffMe(); const now = Date.now(); const t0 = new Date(); t0.setHours(0, 0, 0, 0);
    const orders = S().orders;
    const todayO = orders.filter((o) => o.createdAt >= t0.getTime());
    const weekO = orders.filter((o) => o.createdAt >= now - 7 * DAY);
    const m0 = new Date(t0.getFullYear(), t0.getMonth(), 1).getTime(); const pm0 = new Date(t0.getFullYear(), t0.getMonth() - 1, 1).getTime();
    const dayOfMonth = t0.getDate();
    const thisMonth = orders.filter((o) => o.createdAt >= m0).reduce((s, o) => s + orderRevenue(o), 0);
    const lastMonthSame = orders.filter((o) => o.createdAt >= pm0 && o.createdAt < pm0 + dayOfMonth * DAY && o.createdAt < m0).reduce((s, o) => s + orderRevenue(o), 0);
    const waiting = S().tickets.filter((t) => t.status !== 'Closed' && !t.firstReplyAt);
    const overdue = S().tasks.filter((t) => !t.done && t.due < today() && (me.role === 'Owner' || t.owner === me.id));
    const open = S().deals.filter((d) => !['won', 'lost'].includes(d.stage));
    const openVal = open.reduce((s, d) => s + d.amount, 0);
    const prodCount = {}; orders.filter((o) => o.createdAt >= now - 30 * DAY).forEach((o) => o.items.forEach((x) => { if (x.status !== 'cancelled') prodCount[x.productId] = (prodCount[x.productId] || 0) + 1; }));
    const top = Object.entries(prodCount).sort((a, b) => b[1] - a[1])[0];
    const topP = top ? L.product(top[0]) : null;
    const diff = lastMonthSame ? Math.round((thisMonth - lastMonthSame) / lastMonthSame * 100) : 0;
    const hr = new Date().getHours(); const greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    const lines = [];
    lines.push(todayO.length ? '<b>' + todayO.length + ' booking' + (todayO.length > 1 ? 's' : '') + '</b> came in today, and <b>' + weekO.length + '</b> this week.' : 'No bookings yet today — <b>' + weekO.length + '</b> came in this week.');
    if (allowed('reports') || me.role === 'Sales') lines.push('This month you have earned <b>' + peso(thisMonth) + '</b>, ' + (diff >= 0 ? '<b>' + diff + '% more</b>' : '<b>' + Math.abs(diff) + '% less</b>') + ' than the same days last month.');
    if (waiting.length) lines.push('<a href="#/tickets"><b>' + waiting.length + ' customer' + (waiting.length > 1 ? 's are' : ' is') + ' still waiting</b> for a first reply</a>' + (waiting.some((t) => now - t.createdAt > 4 * 3600000) ? ' — some have waited more than 4 hours.' : '.'));
    else lines.push('Every support ticket has a reply. Nice work.');
    if (overdue.length) lines.push('<a href="#/tasks"><b>' + overdue.length + ' task' + (overdue.length > 1 ? 's are' : ' is') + ' overdue</b></a>' + (me.role === 'Owner' ? ' across the team.' : ' on your list.'));
    if (allowed('deals')) lines.push('<b>' + open.length + ' group deals</b> worth <b>' + peso(openVal) + '</b> are still open in the pipeline.');
    if (topP) lines.push('Best seller this month: <b>' + e(topP.title) + '</b> (' + top[1] + ' bookings).');

    const rev30 = orders.filter((o) => o.createdAt >= now - 30 * DAY); const rev60 = orders.filter((o) => o.createdAt >= now - 60 * DAY && o.createdAt < now - 30 * DAY);
    const sum = (a) => a.reduce((s, o) => s + orderRevenue(o), 0);
    const newC = S().contacts.filter((c) => c.createdAt >= now - 30 * DAY).length; const newCp = S().contacts.filter((c) => c.createdAt >= now - 60 * DAY && c.createdAt < now - 30 * DAY).length;
    const delta = (a, b) => { if (!b) return ''; const d = Math.round((a - b) / b * 100); return '<div class="delta ' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '▲ ' : '▼ ') + Math.abs(d) + '% vs previous 30 days</div>'; };
    const kpis = [
      ['Earned (30 days)', peso(sum(rev30)), delta(sum(rev30), sum(rev60))],
      ['Bookings (30 days)', rev30.length, delta(rev30.length, rev60.length)],
      ['New contacts (30 days)', newC, delta(newC, newCp)],
      ['Open group deals', peso(openVal), '<div class="delta muted">' + open.length + ' deals</div>'],
      ['Open tickets', S().tickets.filter((t) => t.status !== 'Closed').length, '<div class="delta muted">' + waiting.length + ' need a first reply</div>']
    ];
    const myTasks = S().tasks.filter((t) => !t.done && (me.role === 'Owner' ? true : t.owner === me.id)).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 6);
    const acts = S().activities.slice().sort((a, b) => b.at - a.at).slice(0, 12);
    view.innerHTML = '<section class="briefing" aria-label="Your briefing"><div class="eyebrow">Your briefing · ' + new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' }) + '</div><h2>' + greet + ', ' + e(me.short) + '.</h2><ul>' + lines.slice(0, 5).map((l) => '<li><span>' + l + '</span></li>').join('') + '</ul></section>' +
      '<div class="kpis">' + kpis.map((k) => '<div class="kpi"><div class="lbl">' + k[0] + '</div><div class="val">' + k[1] + '</div>' + k[2] + '</div>').join('') + '</div>' +
      '<div class="grid-main"><div class="card"><div class="spread"><h3>Money earned, last 30 days</h3><span class="tiny muted">After refunds</span></div><div class="chart-box"><canvas id="revChart" aria-label="Daily money earned in the last 30 days"></canvas></div></div>' +
      '<div class="card"><div class="spread"><h3>' + (me.role === 'Owner' ? 'Open tasks' : 'My open tasks') + '</h3><a class="small" href="#/tasks">All tasks →</a></div>' + (myTasks.length ? '<ul class="mini-list">' + myTasks.map((t) => '<li><label class="check"><input type="checkbox" data-task="' + t.id + '"><span><b style="font-weight:600">' + e(t.title) + '</b><br><span class="tiny ' + (t.due < today() ? '' : 'muted') + '" style="' + (t.due < today() ? 'color:var(--coral)' : '') + '">' + (t.due < today() ? 'Overdue · ' : 'Due ') + L.date(t.due) + ' · ' + e(staffName(t.owner)) + (t.contactId && contact(t.contactId) ? ' · ' + e(cname(contact(t.contactId))) : '') + '</span></span></label></li>').join('') + '</ul>' : '<p class="muted">Nothing on your list. 🎉</p>') + '</div></div>' +
      '<div class="card" style="margin-top:18px"><div class="spread"><h3>Latest activity</h3>' + (allowed('reports') ? '<a class="small" href="#/reports">See reports →</a>' : '') + '</div><ul class="feed">' + acts.map(feedItem).join('') + '</ul></div>';
    view.onchange = (ev) => { const id = ev.target.dataset.task; if (id) { L.toggleTask(id); L.toast('Task done ✓', 'ok'); route(); } };
    // chart
    const labels = [], data = [];
    for (let i = 29; i >= 0; i--) { const d0 = new Date(t0.getTime() - i * DAY); const d1 = d0.getTime() + DAY; labels.push(d0.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })); data.push(orders.filter((o) => o.createdAt >= d0.getTime() && o.createdAt < d1).reduce((s, o) => s + orderRevenue(o), 0)); }
    barChart('revChart', labels, [{ label: 'Earned', data }], true);
  }
  function feedItem(a) {
    const c = contact(a.contactId);
    return '<li><span class="ic ' + e(a.type) + '">' + icon(ACT_ICON[a.type] || 'note') + '</span><div class="grow"><div>' + (c ? '<a href="#/contacts/' + c.id + '"><b>' + e(cname(c)) + '</b></a> · ' : '') + e(a.title) + '</div><div class="meta">' + ago(a.at) + ' · ' + e(staffName(a.by)) + '</div></div></li>';
  }

  // ---------- charts ----------
  const CH = { teal: '#0b7a75', gold: '#c8a96a', ink: '#10232a', coral: '#e2574c', sky: '#4f7fb8', plum: '#7d5ba6', sage: '#6f9a6a', sand: '#d8b98a' };
  const CAT_COLORS = [CH.teal, CH.gold, CH.sky, CH.coral, CH.plum, CH.sage, CH.ink, CH.sand];
  function chartDefaults() { if (!window.Chart) return false; Chart.defaults.font.family = getComputedStyle(document.body).fontFamily; Chart.defaults.color = '#6b7c82'; Chart.defaults.plugins.legend.labels.boxWidth = 12; return true; }
  const kfmt = (v) => '₱' + (v >= 1000 ? Math.round(v / 1000) + 'k' : v);
  function barChart(id, labels, datasets, money, horizontal) {
    const el = document.getElementById(id); if (!el || !chartDefaults()) { if (el) el.parentElement.innerHTML = '<p class="muted small">Chart could not load (offline).</p>'; return; }
    charts.push(new Chart(el, { type: 'bar', data: { labels, datasets: datasets.map((d, i) => Object.assign({ backgroundColor: i ? CH.gold : CH.teal, borderRadius: 5, maxBarThickness: 34 }, d)) }, options: { indexAxis: horizontal ? 'y' : 'x', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: datasets.length > 1 }, tooltip: { callbacks: { label: (c) => (c.dataset.label ? c.dataset.label + ': ' : '') + (money ? peso(c.parsed[horizontal ? 'x' : 'y']) : c.parsed[horizontal ? 'x' : 'y']) } } }, scales: { x: { grid: { display: !!horizontal, color: '#eee9df' }, ticks: Object.assign({ maxRotation: 0, autoSkip: true, autoSkipPadding: 12 }, horizontal && money ? { callback: kfmt } : {}) }, y: { grid: { display: !horizontal, color: '#eee9df' }, beginAtZero: true, ticks: !horizontal && money ? { callback: kfmt } : {} } } } }));
  }
  function doughnut(id, labels, data) {
    const el = document.getElementById(id); if (!el || !chartDefaults()) { if (el) el.parentElement.innerHTML = '<p class="muted small">Chart could not load (offline).</p>'; return; }
    charts.push(new Chart(el, { type: 'doughnut', data: { labels, datasets: [{ data, backgroundColor: CAT_COLORS, borderColor: '#fff', borderWidth: 2 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'right' } } } }));
  }

  // =====================================================================
  // CONTACTS
  // =====================================================================
  const cs = { q: '', lc: '', owner: '', tag: '', temp: '', sort: 'createdAt', dir: -1, page: 1, sel: new Set() };
  function allTags() { const t = new Set(); S().contacts.forEach((c) => (c.tags || []).forEach((x) => t.add(x))); return Array.from(t).sort(); }
  function contactsPage(view, id) {
    if (id) return contactRecord(view, id);
    const stats = {}; S().contacts.forEach((c) => { stats[c.id] = L.contactStats(c.id); });
    let list = S().contacts.filter((c) => {
      if (cs.q) { const q = cs.q.toLowerCase(); if (!(cname(c) + ' ' + c.email + ' ' + c.phone + ' ' + (company(c.companyId) || {}).name).toLowerCase().includes(q)) return false; }
      if (cs.lc && c.lifecycle !== cs.lc) return false;
      if (cs.owner && c.owner !== cs.owner) return false;
      if (cs.tag && !(c.tags || []).includes(cs.tag)) return false;
      if (cs.temp && stats[c.id].temp !== cs.temp) return false;
      return true;
    });
    const key = { name: (c) => cname(c).toLowerCase(), createdAt: (c) => c.createdAt, lastActivity: (c) => c.lastActivity, spent: (c) => stats[c.id].spent, orders: (c) => stats[c.id].orders, score: (c) => stats[c.id].score }[cs.sort] || ((c) => c.createdAt);
    list.sort((a, b) => { const x = key(a), y = key(b); return (x > y ? 1 : x < y ? -1 : 0) * cs.dir; });
    const per = 25, pages = Math.max(1, Math.ceil(list.length / per)); cs.page = Math.min(cs.page, pages);
    const rows = list.slice((cs.page - 1) * per, cs.page * per);
    const th = (k, label) => '<th><button class="btn ghost sm" data-sort="' + k + '" style="padding:0;font:inherit;text-transform:inherit;letter-spacing:inherit;color:inherit">' + label + (cs.sort === k ? (cs.dir > 0 ? ' ↑' : ' ↓') : '') + '</button></th>';
    view.innerHTML = '<div class="page-head"><div><h1>Contacts</h1><p>Everyone who has booked, asked a question or signed up — ' + S().contacts.length + ' people.</p></div><div class="row wrap"><button class="btn" data-act="import">' + icon('up') + 'Import</button><button class="btn" data-act="export">' + icon('dl') + 'Export</button><button class="btn primary" data-act="new">' + icon('plus') + 'New contact</button></div></div>' +
      '<div class="toolbar"><input class="input q" id="cq" type="search" placeholder="Search name, email, phone, company" value="' + e(cs.q) + '" aria-label="Search contacts">' +
      '<select class="input" id="clc" aria-label="Stage">' + opt('', 'All stages', cs.lc) + D.LIFECYCLE.map((l) => opt(l.key, l.name, cs.lc)).join('') + '</select>' +
      '<select class="input" id="cown" aria-label="Owner">' + opt('', 'Any owner', cs.owner) + S().staff.map((s) => opt(s.id, s.short, cs.owner)).join('') + '</select>' +
      '<select class="input" id="ctag" aria-label="Tag">' + opt('', 'Any tag', cs.tag) + allTags().map((t) => opt(t, t, cs.tag)).join('') + '</select>' +
      '<select class="input" id="ctemp" aria-label="Interest level">' + opt('', 'Any interest', cs.temp) + ['Hot', 'Warm', 'Cold'].map((t) => opt(t, t, cs.temp)).join('') + '</select>' +
      ((cs.q || cs.lc || cs.owner || cs.tag || cs.temp) ? '<button class="btn ghost sm" data-act="clear">Clear filters</button>' : '') + '</div>' +
      (cs.sel.size ? '<div class="bulkbar"><b>' + cs.sel.size + ' selected</b><button class="btn sm" data-act="btag">Add tag</button><button class="btn sm" data-act="bowner">Change owner</button><button class="btn sm" data-act="bexport">Export</button><button class="btn sm" data-act="bdel">Delete</button><button class="btn sm" data-act="bnone">Clear</button></div>' : '') +
      '<div class="table-wrap"><table class="t"><thead><tr><th style="width:36px"><input type="checkbox" id="selAll" aria-label="Select all on this page"' + (rows.length && rows.every((c) => cs.sel.has(c.id)) ? ' checked' : '') + '></th>' + th('name', 'Name') + '<th>Stage</th><th>Owner</th>' + th('score', 'Interest') + th('orders', 'Bookings') + th('spent', 'Spent') + '<th>Source</th>' + th('lastActivity', 'Last activity') + '</tr></thead><tbody>' +
      (rows.map((c) => { const st = stats[c.id]; return '<tr class="click" data-href="#/contacts/' + c.id + '"><td><input type="checkbox" data-sel="' + c.id + '" aria-label="Select ' + e(cname(c)) + '"' + (cs.sel.has(c.id) ? ' checked' : '') + '></td><td><div class="name-cell"><span class="avatar">' + e(L.initials(cname(c))) + '</span><div><b>' + e(cname(c)) + '</b><small>' + e(c.email) + '</small></div></div></td><td><span class="badge ' + (LC_BADGE[c.lifecycle] || '') + '">' + e(lcName(c.lifecycle)) + '</span></td><td>' + e(staffName(c.owner)) + '</td><td><span class="temp ' + st.temp + '">' + st.temp + '</span> <span class="tiny muted">' + st.score + '</span></td><td>' + st.orders + '</td><td>' + (st.spent ? peso(st.spent) : '—') + '</td><td class="small">' + e(c.source) + '</td><td class="small muted">' + ago(c.lastActivity) + '</td></tr>'; }).join('') || '<tr><td colspan="9" class="empty">No contacts match these filters.</td></tr>') +
      '</tbody></table></div><div class="pager"><span>Showing ' + (list.length ? (cs.page - 1) * per + 1 : 0) + '–' + Math.min(cs.page * per, list.length) + ' of ' + list.length + '</span><div class="row"><button class="btn sm" data-act="prev"' + (cs.page <= 1 ? ' disabled' : '') + '>← Prev</button><span>Page ' + cs.page + ' of ' + pages + '</span><button class="btn sm" data-act="next"' + (cs.page >= pages ? ' disabled' : '') + '>Next →</button></div></div>';
    const rerender = () => { const a = document.activeElement && document.activeElement.id; const pos = a === 'cq' ? $('#cq').selectionStart : null; contactsPage(view); if (a) { const el = document.getElementById(a); if (el) { el.focus(); if (pos != null) el.setSelectionRange(pos, pos); } } };
    view.oninput = (ev) => { if (ev.target.id === 'cq') { cs.q = ev.target.value; cs.page = 1; rerender(); } };
    view.onchange = (ev) => {
      const t = ev.target; const map = { clc: 'lc', cown: 'owner', ctag: 'tag', ctemp: 'temp' };
      if (map[t.id]) { cs[map[t.id]] = t.value; cs.page = 1; rerender(); return; }
      if (t.dataset.sel) { if (t.checked) cs.sel.add(t.dataset.sel); else cs.sel.delete(t.dataset.sel); rerender(); return; }
      if (t.id === 'selAll') { rows.forEach((c) => t.checked ? cs.sel.add(c.id) : cs.sel.delete(c.id)); rerender(); }
    };
    view.onclick = async (ev) => {
      const s = ev.target.closest('[data-sort]'); if (s) { const k = s.dataset.sort; if (cs.sort === k) cs.dir *= -1; else { cs.sort = k; cs.dir = k === 'name' ? 1 : -1; } rerender(); return; }
      const b = ev.target.closest('[data-act]');
      if (!b) { const tr = ev.target.closest('tr[data-href]'); if (tr && !ev.target.closest('input')) location.hash = tr.dataset.href; return; }
      const act = b.dataset.act;
      if (act === 'prev') { cs.page--; rerender(); }
      if (act === 'next') { cs.page++; rerender(); }
      if (act === 'clear') { Object.assign(cs, { q: '', lc: '', owner: '', tag: '', temp: '', page: 1 }); rerender(); }
      if (act === 'new') newContactModal();
      if (act === 'import') importModal();
      if (act === 'export') exportContacts(list);
      if (act === 'bexport') exportContacts(S().contacts.filter((c) => cs.sel.has(c.id)));
      if (act === 'bnone') { cs.sel.clear(); rerender(); }
      if (act === 'btag') modal({ title: 'Add a tag to ' + cs.sel.size + ' contacts', body: '<label class="field"><span>Tag</span><input class="input" name="tag" list="tagList" placeholder="e.g. VIP"><datalist id="tagList">' + allTags().map((t) => '<option value="' + e(t) + '">').join('') + '</datalist></label>', foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" data-ok>Add tag</button>', onMount: (m, close) => { m.querySelector('[data-ok]').onclick = () => { const tag = m.querySelector('[name=tag]').value.trim(); if (!tag) return; S().contacts.forEach((c) => { if (cs.sel.has(c.id) && !c.tags.includes(tag)) c.tags.push(tag); }); L.save(); close(); L.toast('Tagged ' + cs.sel.size + ' contacts', 'ok'); rerender(); }; } });
      if (act === 'bowner') modal({ title: 'Change owner', body: '<label class="field"><span>New owner</span><select class="input" name="o">' + S().staff.map((s) => opt(s.id, s.name + ' · ' + s.role)).join('') + '</select></label>', foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" data-ok>Save</button>', onMount: (m, close) => { m.querySelector('[data-ok]').onclick = () => { const o = m.querySelector('[name=o]').value; S().contacts.forEach((c) => { if (cs.sel.has(c.id)) c.owner = o; }); L.save(); close(); L.toast('Owner updated', 'ok'); rerender(); }; } });
      if (act === 'bdel') { if (await confirmBox('Delete ' + cs.sel.size + ' contacts?', 'Their notes and tasks are removed too. Their past bookings stay in Bookings.', 'Delete', true)) { deleteContacts(Array.from(cs.sel)); cs.sel.clear(); L.save(); L.toast('Deleted', 'ok'); rerender(); } }
    };
  }
  function deleteContacts(ids) {
    const set = new Set(ids);
    const st = S(); st.contacts = st.contacts.filter((c) => !set.has(c.id)); st.activities = st.activities.filter((a) => !set.has(a.contactId)); st.tasks = st.tasks.filter((t) => !set.has(t.contactId));
  }
  function exportContacts(list) {
    downloadCSV('lakbay-contacts.csv', [['First name', 'Last name', 'Email', 'Phone', 'Stage', 'Owner', 'Source', 'Tags', 'Bookings', 'Spent', 'Created']].concat(list.map((c) => { const st = L.contactStats(c.id); return [c.first, c.last, c.email, c.phone, lcName(c.lifecycle), staffName(c.owner), c.source, (c.tags || []).join('; '), st.orders, st.spent, L.iso(c.createdAt)]; })));
  }
  function newContactModal(after) {
    modal({ title: 'New contact', body: '<form class="stack" id="ncf"><div class="grid-2"><label class="field"><span>First name</span><input class="input" name="first" required></label><label class="field"><span>Last name</span><input class="input" name="last"></label></div><label class="field"><span>Email</span><input class="input" name="email" type="email" required></label><div class="grid-2"><label class="field"><span>Mobile</span><input class="input" name="phone"></label><label class="field"><span>Stage</span><select class="input" name="lifecycle">' + D.LIFECYCLE.map((l) => opt(l.key, l.name, 'lead')).join('') + '</select></label></div><div class="grid-2"><label class="field"><span>Company</span><select class="input" name="companyId">' + opt('', 'None') + S().companies.map((c) => opt(c.id, c.name)).join('') + '</select></label><label class="field"><span>Owner</span><select class="input" name="owner">' + S().staff.map((s) => opt(s.id, s.short, L.staffMe().id)).join('') + '</select></label></div><label class="check"><input type="checkbox" name="marketing"> They agreed to get promo emails</label><p class="small" id="ncErr" style="color:var(--coral);margin:0"></p></form>', foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" data-ok>Create contact</button>', onMount: (m, close) => {
      m.querySelector('[data-ok]').onclick = () => {
        const f = formData(m); const email = f.email.trim().toLowerCase();
        if (!f.first.trim() || !/^\S+@\S+\.\S+$/.test(email)) { m.querySelector('#ncErr').textContent = 'Please enter a first name and a valid email.'; return; }
        if (S().contacts.some((c) => c.email === email)) { m.querySelector('#ncErr').textContent = 'A contact with this email already exists.'; return; }
        const c = L.upsertContact({ email, first: f.first.trim(), last: f.last.trim(), phone: f.phone, source: 'Added by team', lifecycle: f.lifecycle, marketing: f.marketing });
        c.lifecycle = f.lifecycle; c.owner = f.owner; c.companyId = f.companyId || null;
        L.save(); close(); L.toast('Contact created', 'ok'); if (after) after(c); else location.hash = '#/contacts/' + c.id;
      };
    } });
  }
  function importModal() {
    modal({ title: 'Import contacts from a spreadsheet', wide: true, body: '<p class="muted">Save your sheet as CSV (Excel: File → Save As → CSV) and choose it, or paste the rows below. The first row should be the column names.</p><div class="row wrap" style="margin-bottom:10px"><input type="file" id="impFile" accept=".csv,.txt,text/csv"><button class="btn sm" id="impSample">Use a sample</button></div><textarea class="input" id="impText" placeholder="First name,Last name,Email,Mobile&#10;Maria,Santos,maria@example.com,0917 000 0000" style="min-height:120px;font-family:ui-monospace,monospace;font-size:13px"></textarea><div id="impMap" style="margin-top:14px"></div>', foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" data-ok disabled>Import</button>', onMount: (m, close) => {
      let rows = [];
      const ta = m.querySelector('#impText'), map = m.querySelector('#impMap'), ok = m.querySelector('[data-ok]');
      const guess = (hdr, keys) => { const i = hdr.findIndex((h) => keys.some((k) => h.toLowerCase().replace(/[^a-z]/g, '').includes(k))); return i; };
      const build = () => {
        rows = parseCSV(ta.value); if (rows.length < 2) { map.innerHTML = ''; ok.disabled = true; return; }
        const hdr = rows[0]; const sel = (name, keys) => { const g = guess(hdr, keys); return '<label class="field"><span>' + name + '</span><select class="input" data-map="' + name + '">' + opt(-1, '— skip —', g) + hdr.map((h, i) => opt(i, h, g)).join('') + '</select></label>'; };
        map.innerHTML = '<div class="grid-3">' + sel('First name', ['first', 'given', 'fname']) + sel('Last name', ['last', 'surname', 'family']) + sel('Email', ['email', 'mail']) + sel('Mobile', ['phone', 'mobile', 'cell', 'contact']) + '<label class="field"><span>Stage for new people</span><select class="input" id="impLc">' + D.LIFECYCLE.map((l) => opt(l.key, l.name, 'lead')).join('') + '</select></label></div><p class="small muted" id="impCount"></p>';
        const count = () => { const ei = +m.querySelector('[data-map=Email]').value; const valid = ei < 0 ? 0 : rows.slice(1).filter((r) => /^\S+@\S+\.\S+$/.test((r[ei] || '').trim())).length; m.querySelector('#impCount').textContent = valid + ' of ' + (rows.length - 1) + ' rows have a valid email and will be imported. Existing emails are updated, not duplicated.'; ok.disabled = !valid; };
        $$('select', map).forEach((s) => s.onchange = count); count();
      };
      ta.oninput = build;
      m.querySelector('#impSample').onclick = () => { ta.value = 'First name,Last name,Email,Mobile\nLiza,Soriano,liza.soriano@example.com,0918 222 1111\nPaul,Macaraeg,paul.m@example.com,0927 333 4444\nGrace,Ong,grace.ong@example.com,0995 101 2020'; build(); };
      m.querySelector('#impFile').onchange = (ev) => { const f = ev.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { ta.value = String(r.result); build(); }; r.readAsText(f); };
      ok.onclick = () => {
        const idx = (n) => +m.querySelector('[data-map="' + n + '"]').value; const lc = m.querySelector('#impLc').value;
        let n = 0; rows.slice(1).forEach((r) => { const g = (i) => (i >= 0 ? (r[i] || '').trim() : ''); const email = g(idx('Email')).toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(email)) return; L.upsertContact({ email, first: g(idx('First name')), last: g(idx('Last name')), phone: g(idx('Mobile')), source: 'Imported', lifecycle: lc }); n++; });
        L.save(); close(); L.toast(n + ' contacts imported', 'ok'); route();
      };
    } });
  }

  // contact record
  const cr = { filter: 'all', tab: 'note' };
  function timelineHTML(acts) {
    if (!acts.length) return '<p class="muted">Nothing here yet.</p>';
    return '<ul class="timeline">' + acts.map((a) => '<li><span class="ic">' + icon(ACT_ICON[a.type] || 'note') + '</span><div class="box"><div class="t">' + e(a.title) + (a.type === 'email' && a.opened ? ' <span class="badge ok">Opened</span>' : '') + '</div>' + (a.body ? '<div class="b">' + e(a.body) + '</div>' : '') + '<div class="m">' + L.dateTime(a.at) + ' · ' + e(staffName(a.by)) + (a.dealId && deal(a.dealId) ? ' · <a href="#/deals/' + a.dealId + '">' + e(deal(a.dealId).name) + '</a>' : '') + '</div></div></li>').join('') + '</ul>';
  }
  function composerHTML(withDeal) {
    const tabs = [['note', 'Note'], ['email', 'Email'], ['call', 'Log a call'], ['task', 'Task']];
    let body = '';
    if (cr.tab === 'note') body = '<textarea class="input" id="cNote" placeholder="Write a note for the team…"></textarea><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn primary sm" data-act="saveNote">Save note</button></div>';
    if (cr.tab === 'email') body = '<div class="grid-2"><label class="field"><span>Start from</span><select class="input" id="cTpl">' + opt('', 'Blank email') + Object.entries(D.EMAIL_TEMPLATES).map(([k, t]) => opt(k, t.name)).join('') + '</select></label><label class="field"><span>Subject</span><input class="input" id="cSubj"></label></div><label class="field" style="margin-top:8px"><span>Message</span><textarea class="input" id="cBody" placeholder="Hi {{first}}, …"></textarea></label><div class="spread" style="margin-top:8px"><span class="tiny muted">{{first}} becomes their first name. Demo: emails are logged, not really sent.</span><button class="btn primary sm" data-act="sendEmail">Send email</button></div>';
    if (cr.tab === 'call') body = '<div class="grid-2"><label class="field"><span>Outcome</span><select class="input" id="cOut">' + ['Talked', 'No answer', 'Left voicemail', 'Wrong number', 'Call back later'].map((x) => opt(x, x)).join('') + '</select></label><label class="field"><span>Length</span><select class="input" id="cLen">' + ['Under 5 min', '5–15 min', '15–30 min', '30+ min'].map((x) => opt(x, x)).join('') + '</select></label></div><textarea class="input" id="cCall" placeholder="What did you talk about?" style="margin-top:8px"></textarea><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn primary sm" data-act="saveCall">Log call</button></div>';
    if (cr.tab === 'task') body = '<label class="field"><span>Task</span><input class="input" id="cTask" placeholder="e.g. Send revised itinerary"></label><div class="grid-3" style="margin-top:8px"><label class="field"><span>Due</span><input class="input" type="date" id="cDue" value="' + L.iso(Date.now() + DAY) + '"></label><label class="field"><span>For</span><select class="input" id="cTOwner">' + S().staff.map((s) => opt(s.id, s.short, L.staffMe().id)).join('') + '</select></label><label class="field"><span>Priority</span><select class="input" id="cPri">' + ['High', 'Normal', 'Low'].map((x) => opt(x, x, 'Normal')).join('') + '</select></label></div><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn primary sm" data-act="saveTask">Add task</button></div>';
    return '<div class="card composer"><div class="tabs" role="tablist">' + tabs.map((t) => '<button role="tab" aria-selected="' + (cr.tab === t[0]) + '" class="' + (cr.tab === t[0] ? 'on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' + body + '</div>';
  }
  function composerHandler(ev, ctx, rerender) {
    const tab = ev.target.closest('[data-tab]'); if (tab) { cr.tab = tab.dataset.tab; rerender(); return true; }
    const b = ev.target.closest('[data-act]'); if (!b) return false;
    const me = L.staffMe(); const act = b.dataset.act;
    if (act === 'saveNote') { const v = $('#cNote').value.trim(); if (!v) { L.toast('Write something first', 'err'); return true; } L.logActivity({ contactId: ctx.contactId, dealId: ctx.dealId, type: 'note', title: 'Note', body: v, by: me.id }); L.save(); L.toast('Note saved', 'ok'); rerender(); return true; }
    if (act === 'sendEmail') { const s = $('#cSubj').value.trim(), body = $('#cBody').value.trim(); if (!s || !body) { L.toast('Add a subject and a message', 'err'); return true; } if (!ctx.contactId) { L.toast('This record has no contact to email', 'err'); return true; } L.sendEmail({ contactId: ctx.contactId, dealId: ctx.dealId, subject: s, body, by: me.id }); L.save(); L.toast('Email sent (logged)', 'ok'); rerender(); return true; }
    if (act === 'saveCall') { L.logActivity({ contactId: ctx.contactId, dealId: ctx.dealId, type: 'call', title: 'Call — ' + $('#cOut').value + ' (' + $('#cLen').value + ')', body: $('#cCall').value.trim(), by: me.id }); L.save(); L.toast('Call logged', 'ok'); rerender(); return true; }
    if (act === 'saveTask') { const t = $('#cTask').value.trim(); if (!t) { L.toast('Name the task first', 'err'); return true; } L.createTask({ title: t, due: $('#cDue').value || L.iso(Date.now() + DAY), owner: $('#cTOwner').value, priority: $('#cPri').value, contactId: ctx.contactId, dealId: ctx.dealId }); L.save(); L.toast('Task added', 'ok'); rerender(); return true; }
    return false;
  }
  function composerChange(ev) {
    if (ev.target.id === 'cTpl') { const t = D.EMAIL_TEMPLATES[ev.target.value]; $('#cSubj').value = t ? t.subject : ''; $('#cBody').value = t ? t.body : ''; return true; }
    return false;
  }
  function contactRecord(view, id) {
    const c = contact(id);
    if (!c) { view.innerHTML = '<div class="empty"><h2>Contact not found</h2><p><a href="#/contacts">Back to contacts</a></p></div>'; return; }
    const st = L.contactStats(c.id);
    const acts = S().activities.filter((a) => a.contactId === c.id).sort((a, b) => b.at - a.at);
    const types = [['all', 'All'], ['note', 'Notes'], ['email', 'Emails'], ['call', 'Calls'], ['booking', 'Bookings'], ['task', 'Tasks'], ['ticket', 'Tickets'], ['form', 'Forms'], ['workflow', 'Automation'], ['deal', 'Deals']];
    const shown = cr.filter === 'all' ? acts : acts.filter((a) => a.type === cr.filter);
    const orders = L.contactOrders(c.id).slice().sort((a, b) => b.createdAt - a.createdAt);
    const deals = S().deals.filter((d) => d.contactId === c.id);
    const tickets = S().tickets.filter((t) => t.contactId === c.id);
    const co = company(c.companyId);
    const user = S().users.find((u) => u.contactId === c.id);
    view.innerHTML = '<div class="crumb"><a href="#/contacts">Contacts</a> / ' + e(cname(c)) + '</div><div class="record">' +
      '<div class="props"><div class="card"><div class="rec-head"><span class="avatar">' + e(L.initials(cname(c))) + '</span><h2>' + e(cname(c)) + '</h2><div class="small muted">' + e(c.email) + '</div><div class="row" style="justify-content:center;margin-top:8px"><span class="badge ' + (LC_BADGE[c.lifecycle] || '') + '">' + e(lcName(c.lifecycle)) + '</span><span class="temp ' + st.temp + '" title="Interest score ' + st.score + ' of 100">' + st.temp + ' · ' + st.score + '</span></div>' + (user ? '<div class="tiny muted" style="margin-top:6px">Has a marketplace account</div>' : '') + '</div>' +
      '<form id="propForm"><div class="grid-2"><label class="field"><span>First name</span><input class="input" name="first" value="' + e(c.first) + '"></label><label class="field"><span>Last name</span><input class="input" name="last" value="' + e(c.last) + '"></label></div>' +
      '<label class="field"><span>Email</span><input class="input" name="email" type="email" value="' + e(c.email) + '"></label><label class="field"><span>Mobile</span><input class="input" name="phone" value="' + e(c.phone) + '"></label>' +
      '<label class="field"><span>Company</span><select class="input" name="companyId">' + opt('', 'None', c.companyId || '') + S().companies.map((x) => opt(x.id, x.name, c.companyId)).join('') + '</select></label>' +
      '<label class="field"><span>Stage</span><select class="input" name="lifecycle">' + D.LIFECYCLE.map((l) => opt(l.key, l.name, c.lifecycle)).join('') + '</select></label>' +
      '<label class="field"><span>Owner</span><select class="input" name="owner">' + S().staff.map((s) => opt(s.id, s.name, c.owner)).join('') + '</select></label>' +
      '<div class="grid-2"><label class="field"><span>City</span><input class="input" name="city" value="' + e(c.city || '') + '"></label><label class="field"><span>Country</span><input class="input" name="country" value="' + e(c.country || '') + '"></label></div>' +
      '<div class="field"><span class="small" style="font-weight:600;color:var(--ink-2)">Tags</span><div class="tags" style="margin:6px 0">' + ((c.tags || []).map((t) => '<span class="badge brand">' + e(t) + '<button type="button" data-untag="' + e(t) + '" aria-label="Remove tag ' + e(t) + '">×</button></span>').join('') || '<span class="tiny muted">No tags</span>') + '</div><div class="row"><input class="input" id="newTag" placeholder="Add a tag" list="tagList2"><datalist id="tagList2">' + allTags().map((t) => '<option value="' + e(t) + '">').join('') + '</datalist><button class="btn sm" type="button" data-act="addTag">Add</button></div></div>' +
      '<label class="check" style="margin:10px 0"><input type="checkbox" name="marketing"' + (c.marketing ? ' checked' : '') + '> Agreed to get promo emails</label>' +
      '<div class="row"><button class="btn primary sm" type="submit">Save changes</button><button class="btn danger sm" type="button" data-act="delContact">Delete</button></div></form>' +
      '<p class="tiny muted" style="margin-top:12px">Source: ' + e(c.source) + ' · Added ' + L.date(c.createdAt) + '</p></div></div>' +
      '<div>' + composerHTML() + '<div class="chips" role="group" aria-label="Filter activity">' + types.map((t) => { const n = t[0] === 'all' ? acts.length : acts.filter((a) => a.type === t[0]).length; return n || t[0] === 'all' ? '<button class="chip' + (cr.filter === t[0] ? ' on' : '') + '" data-filter="' + t[0] + '">' + t[1] + ' <span class="tiny">' + n + '</span></button>' : ''; }).join('') + '</div>' + timelineHTML(shown) + '</div>' +
      '<div class="rside"><div class="card"><h3>Lifetime value</h3><div class="ltv"><div><b>' + peso(st.spent) + '</b><small>Spent</small></div><div><b>' + st.orders + '</b><small>Bookings</small></div><div><b>' + (c.points || 0) + '</b><small>Points</small></div></div>' + (st.lastBooking ? '<p class="tiny muted" style="margin:10px 0 0">Last booking ' + ago(st.lastBooking) + '</p>' : '') + '</div>' +
      '<div class="card"><h3>Bookings (' + orders.length + ')</h3>' + (orders.length ? '<ul class="mini-list">' + orders.slice(0, 6).map((o) => '<li><a href="#/bookings/' + o.id + '">' + e(o.ref) + '</a> ' + statusBadge(o) + '<div class="tiny muted">' + e(o.items.map((x) => x.title).join(' + ')) + '</div><div class="tiny">' + peso(o.total) + ' · ' + L.date(o.createdAt) + '</div></li>').join('') + '</ul>' : '<p class="muted small">No bookings yet.</p>') + '</div>' +
      '<div class="card"><div class="spread"><h3>Deals (' + deals.length + ')</h3>' + (allowed('deals') ? '<button class="btn sm" data-act="newDeal">+ Deal</button>' : '') + '</div>' + (deals.length ? '<ul class="mini-list">' + deals.map((d) => '<li>' + (allowed('deals') ? '<a href="#/deals/' + d.id + '">' + e(d.name) + '</a>' : e(d.name)) + '<div class="tiny muted">' + peso(d.amount) + ' · ' + e(stageName(d.stage)) + '</div></li>').join('') + '</ul>' : '<p class="muted small">No deals.</p>') + '</div>' +
      '<div class="card"><h3>Tickets (' + tickets.length + ')</h3>' + (tickets.length ? '<ul class="mini-list">' + tickets.map((t) => '<li>' + (allowed('tickets') ? '<a href="#/tickets/' + t.id + '">' + e(t.subject) + '</a>' : e(t.subject)) + '<div class="tiny muted">' + e(t.ref) + ' · ' + e(t.status) + '</div></li>').join('') + '</ul>' : '<p class="muted small">No tickets.</p>') + '</div>' +
      (co ? '<div class="card"><h3>Company</h3><a href="#/companies/' + co.id + '"><b>' + e(co.name) + '</b></a><div class="tiny muted">' + e([co.industry, co.city, co.size].filter(Boolean).join(' · ')) + '</div></div>' : '') + '</div></div>';
    const rerender = () => contactRecord(view, id);
    $('#propForm').onsubmit = (ev) => {
      ev.preventDefault(); const f = formData(ev.target);
      const email = f.email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) { L.toast('Please enter a valid email', 'err'); return; }
      if (email !== c.email && S().contacts.some((x) => x.email === email)) { L.toast('Another contact already uses this email', 'err'); return; }
      const changes = [];
      ['first', 'last', 'phone', 'city', 'country', 'lifecycle', 'owner'].forEach((k) => { if (String(c[k] || '') !== f[k]) { changes.push(k === 'lifecycle' ? 'stage → ' + lcName(f[k]) : k === 'owner' ? 'owner → ' + staffName(f[k]) : k); c[k] = f[k]; } });
      if (email !== c.email) { c.email = email; changes.push('email'); }
      if ((c.companyId || '') !== f.companyId) { c.companyId = f.companyId || null; changes.push('company'); }
      if (!!c.marketing !== f.marketing) { c.marketing = f.marketing; changes.push(f.marketing ? 'opted in to emails' : 'opted out of emails'); }
      if (changes.length) L.logActivity({ contactId: c.id, type: 'system', title: 'Details updated', body: changes.join(', '), by: L.staffMe().id });
      L.save(); L.toast('Saved', 'ok'); rerender();
    };
    view.onchange = (ev) => { composerChange(ev); };
    view.onclick = async (ev) => {
      const f = ev.target.closest('[data-filter]'); if (f) { cr.filter = f.dataset.filter; rerender(); return; }
      const u = ev.target.closest('[data-untag]'); if (u) { c.tags = c.tags.filter((t) => t !== u.dataset.untag); L.save(); rerender(); return; }
      if (composerHandler(ev, { contactId: c.id }, rerender)) return;
      const b = ev.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'addTag') { const t = $('#newTag').value.trim(); if (t && !c.tags.includes(t)) { c.tags.push(t); L.save(); } rerender(); }
      if (b.dataset.act === 'newDeal') newDealModal({ contactId: c.id });
      if (b.dataset.act === 'delContact') { if (await confirmBox('Delete ' + cname(c) + '?', 'Notes and tasks are removed. Past bookings stay in Bookings.', 'Delete', true)) { deleteContacts([c.id]); L.save(); L.toast('Contact deleted', 'ok'); location.hash = '#/contacts'; } }
    };
    $('#newTag').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); $('[data-act=addTag]').click(); } });
  }

  // =====================================================================
  // COMPANIES
  // =====================================================================
  function companiesPage(view, id) {
    if (id) return companyRecord(view, id);
    const rows = S().companies.map((co) => { const cts = S().contacts.filter((c) => c.companyId === co.id); const ds = S().deals.filter((d) => d.companyId === co.id); return { co, cts: cts.length, open: ds.filter((d) => !['won', 'lost'].includes(d.stage)).reduce((s, d) => s + d.amount, 0), won: ds.filter((d) => d.stage === 'won').reduce((s, d) => s + d.amount, 0) }; });
    view.innerHTML = '<div class="page-head"><div><h1>Companies</h1><p>Businesses and groups that book trips with you.</p></div><button class="btn primary" data-act="new">' + icon('plus') + 'New company</button></div><div class="table-wrap"><table class="t"><thead><tr><th>Company</th><th>Industry</th><th>City</th><th>Size</th><th>People</th><th>Open deals</th><th>Won</th><th>Owner</th></tr></thead><tbody>' +
      rows.map((r) => '<tr class="click" data-href="#/companies/' + r.co.id + '"><td><div class="name-cell"><span class="avatar" style="border-radius:9px">' + e(L.initials(r.co.name)) + '</span><div><b>' + e(r.co.name) + '</b><small>' + e(r.co.domain) + '</small></div></div></td><td>' + e(r.co.industry) + '</td><td>' + e(r.co.city) + '</td><td>' + e(r.co.size) + '</td><td>' + r.cts + '</td><td>' + (r.open ? peso(r.open) : '—') + '</td><td>' + (r.won ? peso(r.won) : '—') + '</td><td>' + e(staffName(r.co.owner)) + '</td></tr>').join('') + '</tbody></table></div>';
    view.onclick = (ev) => { if (ev.target.closest('[data-act=new]')) return companyModal(); const tr = ev.target.closest('tr[data-href]'); if (tr) location.hash = tr.dataset.href; };
  }
  function companyModal(co) {
    const x = co || {};
    modal({ title: co ? 'Edit company' : 'New company', body: '<div class="stack"><label class="field"><span>Name</span><input class="input" name="name" value="' + e(x.name || '') + '"></label><div class="grid-2"><label class="field"><span>Website</span><input class="input" name="domain" value="' + e(x.domain || '') + '"></label><label class="field"><span>Industry</span><input class="input" name="industry" value="' + e(x.industry || '') + '"></label></div><div class="grid-2"><label class="field"><span>City</span><input class="input" name="city" value="' + e(x.city || '') + '"></label><label class="field"><span>Size</span><select class="input" name="size">' + ['', '1–10', '11–50', '51–200', '201–500', '500+'].map((s) => opt(s, s || '—', x.size)).join('') + '</select></label></div><label class="field"><span>Owner</span><select class="input" name="owner">' + S().staff.map((s) => opt(s.id, s.short, x.owner || L.staffMe().id)).join('') + '</select></label></div>', foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" data-ok>Save</button>', onMount: (m, close) => {
      m.querySelector('[data-ok]').onclick = () => { const f = formData(m); if (!f.name.trim()) { L.toast('Company name is required', 'err'); return; } let target = co; if (!target) { target = { id: L.uid('co'), createdAt: Date.now() }; S().companies.push(target); } Object.assign(target, { name: f.name.trim(), domain: f.domain.trim(), industry: f.industry.trim(), city: f.city.trim(), size: f.size, owner: f.owner }); L.save(); close(); L.toast('Saved', 'ok'); location.hash = '#/companies/' + target.id; route(); };
    } });
  }
  function companyRecord(view, id) {
    const co = company(id); if (!co) { view.innerHTML = '<div class="empty"><h2>Company not found</h2><a href="#/companies">Back</a></div>'; return; }
    const cts = S().contacts.filter((c) => c.companyId === co.id); const ds = S().deals.filter((d) => d.companyId === co.id || cts.some((c) => c.id === d.contactId));
    const ords = S().orders.filter((o) => cts.some((c) => c.id === o.contactId));
    const won = ds.filter((d) => d.stage === 'won').reduce((s, d) => s + d.amount, 0) + ords.reduce((s, o) => s + orderRevenue(o), 0);
    view.innerHTML = '<div class="crumb"><a href="#/companies">Companies</a> / ' + e(co.name) + '</div><div class="page-head"><div><h1>' + e(co.name) + '</h1><p>' + e([co.industry, co.city, co.size && co.size + ' people', co.domain].filter(Boolean).join(' · ')) + '</p></div><div class="row"><button class="btn" data-act="edit">Edit</button></div></div>' +
      '<div class="kpis"><div class="kpi"><div class="lbl">Total value (won deals + bookings)</div><div class="val">' + peso(won) + '</div></div><div class="kpi"><div class="lbl">People</div><div class="val">' + cts.length + '</div></div><div class="kpi"><div class="lbl">Open deals</div><div class="val">' + peso(ds.filter((d) => !['won', 'lost'].includes(d.stage)).reduce((s, d) => s + d.amount, 0)) + '</div></div><div class="kpi"><div class="lbl">Owner</div><div class="val" style="font-size:20px">' + e(staffName(co.owner)) + '</div></div></div>' +
      '<div class="split"><div class="card"><h3>People</h3>' + (cts.length ? '<ul class="mini-list">' + cts.map((c) => '<li><a href="#/contacts/' + c.id + '">' + e(cname(c)) + '</a> <span class="badge ' + (LC_BADGE[c.lifecycle] || '') + '">' + e(lcName(c.lifecycle)) + '</span><div class="tiny muted">' + e(c.email) + '</div></li>').join('') + '</ul>' : '<p class="muted">No people linked yet. Open a contact and choose this company.</p>') + '</div>' +
      '<div class="card"><h3>Deals</h3>' + (ds.length ? '<ul class="mini-list">' + ds.map((d) => '<li>' + (allowed('deals') ? '<a href="#/deals/' + d.id + '">' + e(d.name) + '</a>' : e(d.name)) + '<div class="tiny muted">' + peso(d.amount) + ' · ' + e(stageName(d.stage)) + ' · close ' + L.date(d.closeDate) + '</div></li>').join('') + '</ul>' : '<p class="muted">No deals yet.</p>') + '</div></div>';
    view.onclick = (ev) => { if (ev.target.closest('[data-act=edit]')) companyModal(co); };
  }

  // =====================================================================
  // DEALS
  // =====================================================================
  const ds = { mine: false };
  function dealsPage(view, id) {
    if (id) return dealRecord(view, id);
    const me = L.staffMe();
    const all = S().deals.filter((d) => !ds.mine || d.owner === me.id);
    const open = all.filter((d) => !['won', 'lost'].includes(d.stage));
    const weighted = open.reduce((s, d) => s + d.amount * (D.STAGES.find((x) => x.key === d.stage).prob / 100), 0);
    const m0 = new Date(); m0.setDate(1); m0.setHours(0, 0, 0, 0);
    const wonM = all.filter((d) => d.stage === 'won' && d.stageAt >= m0.getTime()).reduce((s, d) => s + d.amount, 0);
    const closed = all.filter((d) => ['won', 'lost'].includes(d.stage)); const winRate = closed.length ? Math.round(closed.filter((d) => d.stage === 'won').length / closed.length * 100) : 0;
    view.innerHTML = '<div class="page-head"><div><h1>Deals</h1><p>Group and company trips you are working on. Drag a card to move it.</p></div><div class="row wrap"><div class="tabs" style="margin:0;border:0"><button class="' + (!ds.mine ? 'on' : '') + '" data-mine="0">All deals</button><button class="' + (ds.mine ? 'on' : '') + '" data-mine="1">My deals</button></div><button class="btn primary" data-act="new">' + icon('plus') + 'New deal</button></div></div>' +
      '<div class="kpis"><div class="kpi"><div class="lbl">Open pipeline</div><div class="val">' + peso(open.reduce((s, d) => s + d.amount, 0)) + '</div><div class="delta muted">' + open.length + ' deals</div></div><div class="kpi"><div class="lbl">Expected (by chance of winning)</div><div class="val">' + peso(weighted) + '</div></div><div class="kpi"><div class="lbl">Won this month</div><div class="val">' + peso(wonM) + '</div></div><div class="kpi"><div class="lbl">Win rate</div><div class="val">' + winRate + '%</div><div class="delta muted">of closed deals</div></div></div>' +
      '<div class="board" id="board">' + D.STAGES.map((st) => { const items = all.filter((d) => d.stage === st.key).sort((a, b) => b.stageAt - a.stageAt); const tot = items.reduce((s, d) => s + d.amount, 0); return '<section class="col ' + st.key + '" data-stage="' + st.key + '" aria-label="' + e(st.name) + '"><div class="col-head"><div class="spread"><b>' + e(st.name) + '</b><span class="badge">' + items.length + '</span></div><div class="sum">' + peso(tot) + (st.key !== 'won' && st.key !== 'lost' ? ' · ' + st.prob + '% chance' : '') + '</div></div>' + items.map((d) => { const c = contact(d.contactId); return '<article class="dcard" draggable="true" data-deal="' + d.id + '"><a href="#/deals/' + d.id + '">' + e(d.name) + '</a><div class="amt">' + peso(d.amount) + '</div><div class="meta">' + e(c ? cname(c) : '—') + ' · ' + (d.pax || 0) + ' guests</div><div class="meta">Close ' + L.date(d.closeDate) + ' · ' + e(staffName(d.owner)) + '</div><select aria-label="Move ' + e(d.name) + ' to stage" data-move="' + d.id + '">' + D.STAGES.map((s2) => opt(s2.key, s2.name, d.stage)).join('') + '</select></article>'; }).join('') + '</section>'; }).join('') + '</div>';
    view.onclick = (ev) => { const m = ev.target.closest('[data-mine]'); if (m) { ds.mine = m.dataset.mine === '1'; dealsPage(view); return; } if (ev.target.closest('[data-act=new]')) newDealModal(); };
    view.onchange = (ev) => { const mv = ev.target.dataset.move; if (mv) changeStage(mv, ev.target.value, () => dealsPage(view)); };
    let dragId = null;
    $$('.dcard', view).forEach((card) => {
      card.addEventListener('dragstart', (ev) => { dragId = card.dataset.deal; card.classList.add('dragging'); ev.dataTransfer.effectAllowed = 'move'; try { ev.dataTransfer.setData('text/plain', dragId); } catch (x) { /* ignore */ } });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));
    });
    $$('.col', view).forEach((col) => {
      col.addEventListener('dragover', (ev) => { ev.preventDefault(); col.classList.add('over'); });
      col.addEventListener('dragleave', (ev) => { if (!col.contains(ev.relatedTarget)) col.classList.remove('over'); });
      col.addEventListener('drop', (ev) => { ev.preventDefault(); col.classList.remove('over'); const idd = dragId || ev.dataTransfer.getData('text/plain'); if (idd) changeStage(idd, col.dataset.stage, () => dealsPage(view)); dragId = null; });
    });
  }
  function changeStage(id, stage, after) {
    const d = deal(id); if (!d || d.stage === stage) { if (after) after(); return; }
    if (stage === 'lost') {
      modal({ title: 'Why was this deal lost?', body: '<p class="muted">This helps you see patterns in Reports.</p><div class="stack">' + ['Price too high', 'Chose another agency', 'Trip postponed', 'No reply', 'Other'].map((r, i) => '<label class="check"><input type="radio" name="r" value="' + r + '"' + (i === 0 ? ' checked' : '') + '> ' + r + '</label>').join('') + '<input class="input" name="other" placeholder="Details (optional)"></div>', foot: '<button class="btn" data-close>Cancel</button><button class="btn danger" data-ok>Mark as lost</button>', onMount: (m, close) => { m.querySelector('[data-ok]').onclick = () => { const f = formData(m); L.moveDeal(id, 'lost', { lostReason: f.r + (f.other ? ' — ' + f.other : '') }); close(); L.toast('Deal marked as lost', 'ok'); if (after) after(); }; } });
      const obs = setInterval(() => { if (!document.querySelector('.modal-back')) { clearInterval(obs); if (after) after(); } }, 300);
      return;
    }
    L.moveDeal(id, stage);
    L.toast(stage === 'won' ? '🎉 Deal won: ' + d.name : 'Moved to ' + stageName(stage), 'ok');
    if (after) after();
  }
  function newDealModal(pre) {
    pre = pre || {};
    const cts = S().contacts.slice().sort((a, b) => cname(a).localeCompare(cname(b)));
    modal({ title: 'New deal', body: '<div class="stack"><label class="field"><span>Deal name</span><input class="input" name="name" placeholder="e.g. Company outing — Boracay 3D2N"></label><label class="field"><span>Contact</span><select class="input" name="contactId">' + cts.map((c) => opt(c.id, cname(c) + ' · ' + c.email, pre.contactId)).join('') + '</select></label><div class="grid-3"><label class="field"><span>Amount (₱)</span><input class="input" name="amount" type="number" min="0" step="500" value="50000"></label><label class="field"><span>Guests</span><input class="input" name="pax" type="number" min="1" value="10"></label><label class="field"><span>Expected close</span><input class="input" name="closeDate" type="date" value="' + L.iso(Date.now() + 30 * DAY) + '"></label></div><div class="grid-2"><label class="field"><span>Stage</span><select class="input" name="stage">' + D.STAGES.filter((s) => s.key !== 'lost').map((s) => opt(s.key, s.name, 'new')).join('') + '</select></label><label class="field"><span>Owner</span><select class="input" name="owner">' + S().staff.map((s) => opt(s.id, s.short, L.staffMe().id)).join('') + '</select></label></div></div>', foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" data-ok>Create deal</button>', onMount: (m, close) => {
      m.querySelector('[data-ok]').onclick = () => { const f = formData(m); if (!f.name.trim()) { L.toast('Give the deal a name', 'err'); return; } const c = contact(f.contactId); const d = L.createDeal({ name: f.name.trim(), contactId: f.contactId, companyId: c ? c.companyId : null, amount: Number(f.amount) || 0, pax: Number(f.pax) || 0, closeDate: f.closeDate, stage: f.stage, owner: f.owner, source: 'Added by team' }); L.save(); close(); L.toast('Deal created', 'ok'); location.hash = '#/deals/' + d.id; };
    } });
  }
  function dealRecord(view, id) {
    const d = deal(id); if (!d) { view.innerHTML = '<div class="empty"><h2>Deal not found</h2><a href="#/deals">Back to deals</a></div>'; return; }
    const c = contact(d.contactId); const co = company(d.companyId);
    const acts = S().activities.filter((a) => a.dealId === d.id).sort((a, b) => b.at - a.at);
    const tasks = S().tasks.filter((t) => t.dealId === d.id);
    view.innerHTML = '<div class="crumb"><a href="#/deals">Deals</a> / ' + e(d.name) + '</div><div class="page-head"><div><h1>' + e(d.name) + '</h1><p>' + peso(d.amount) + ' · ' + (d.pax || 0) + ' guests · <span class="badge ' + (d.stage === 'won' ? 'ok' : d.stage === 'lost' ? 'coral' : 'brand') + '">' + e(stageName(d.stage)) + '</span>' + (d.lostReason && d.stage === 'lost' ? ' · Reason: ' + e(d.lostReason) : '') + '</p></div><div class="row wrap"><button class="btn sun" data-act="quote">Make quote</button>' + (d.stage !== 'won' ? '<button class="btn primary" data-act="won">Mark as won</button>' : '') + '</div></div>' +
      '<div class="record"><div class="props"><div class="card"><form id="dealForm"><label class="field"><span>Deal name</span><input class="input" name="name" value="' + e(d.name) + '"></label><div class="grid-2"><label class="field"><span>Amount (₱)</span><input class="input" name="amount" type="number" min="0" value="' + d.amount + '"></label><label class="field"><span>Guests</span><input class="input" name="pax" type="number" min="0" value="' + (d.pax || 0) + '"></label></div><label class="field"><span>Expected close</span><input class="input" name="closeDate" type="date" value="' + e(d.closeDate) + '"></label><label class="field"><span>Stage</span><select class="input" name="stage">' + D.STAGES.map((s) => opt(s.key, s.name, d.stage)).join('') + '</select></label><label class="field"><span>Owner</span><select class="input" name="owner">' + S().staff.map((s) => opt(s.id, s.name, d.owner)).join('') + '</select></label><div class="row"><button class="btn primary sm" type="submit">Save</button><button class="btn danger sm" type="button" data-act="del">Delete</button></div></form><p class="tiny muted" style="margin-top:10px">Created ' + L.date(d.createdAt) + ' · Source: ' + e(d.source || '—') + '</p></div></div>' +
      '<div>' + composerHTML() + '<h3 style="font-size:16px">Activity</h3>' + timelineHTML(acts) + '</div>' +
      '<div class="rside"><div class="card"><h3>Contact</h3>' + (c ? '<a href="#/contacts/' + c.id + '"><b>' + e(cname(c)) + '</b></a><div class="tiny muted">' + e(c.email) + '<br>' + e(c.phone) + '</div>' : '<p class="muted">No contact</p>') + '</div>' + (co ? '<div class="card"><h3>Company</h3><a href="#/companies/' + co.id + '"><b>' + e(co.name) + '</b></a></div>' : '') +
      '<div class="card"><h3>Tasks (' + tasks.length + ')</h3>' + (tasks.length ? '<ul class="mini-list">' + tasks.map((t) => '<li><label class="check"><input type="checkbox" data-task="' + t.id + '"' + (t.done ? ' checked' : '') + '><span' + (t.done ? ' style="text-decoration:line-through;color:var(--muted)"' : '') + '>' + e(t.title) + '<br><span class="tiny muted">Due ' + L.date(t.due) + ' · ' + e(staffName(t.owner)) + '</span></span></label></li>').join('') + '</ul>' : '<p class="muted small">No tasks.</p>') + '</div></div></div>';
    const rerender = () => dealRecord(view, id);
    $('#dealForm').onsubmit = (ev) => { ev.preventDefault(); const f = formData(ev.target); const stage = f.stage; Object.assign(d, { name: f.name.trim() || d.name, amount: Number(f.amount) || 0, pax: Number(f.pax) || 0, closeDate: f.closeDate, owner: f.owner }); if (stage !== d.stage) { changeStage(d.id, stage, rerender); } else { L.save(); rerender(); } L.toast('Saved', 'ok'); };
    view.onchange = (ev) => { if (composerChange(ev)) return; if (ev.target.dataset.task) { L.toggleTask(ev.target.dataset.task); rerender(); } };
    view.onclick = async (ev) => {
      if (composerHandler(ev, { contactId: d.contactId, dealId: d.id }, rerender)) return;
      const b = ev.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'won') changeStage(d.id, 'won', rerender);
      if (b.dataset.act === 'quote') quoteModal(d);
      if (b.dataset.act === 'del') { if (await confirmBox('Delete this deal?', 'The deal and its tasks are removed.', 'Delete', true)) { S().deals = S().deals.filter((x) => x.id !== d.id); S().tasks = S().tasks.filter((t) => t.dealId !== d.id); L.save(); location.hash = '#/deals'; } }
    };
  }
  function quoteModal(d) {
    const c = contact(d.contactId); const co = company(d.companyId);
    const pax = d.pax || 1;
    const lines = d.quoteLines || [
      { desc: 'Group package — ' + (d.name.split('— ')[1] || 'trip') + ' (per guest)', qty: pax, price: Math.round(d.amount * 0.88 / pax / 10) * 10 },
      { desc: 'Private transfers & tour guide', qty: 1, price: Math.round(d.amount * 0.07 / 10) * 10 },
      { desc: 'Travel insurance (per guest)', qty: pax, price: Math.round(d.amount * 0.05 / pax / 10) * 10 }
    ];
    const qref = 'Q-' + d.id.toUpperCase().replace(/[^A-Z0-9]/g, '') + '-' + new Date().getFullYear();
    const docHTML = (ls) => { const total = ls.reduce((s, l) => s + l.qty * l.price, 0); return '<div class="quote-doc"><div class="qh"><div><h2>Lakbay</h2><div class="small muted">Travel & tours · Sample quotation</div></div><div class="right"><b>Quotation ' + qref + '</b><div class="small">' + L.date(Date.now()) + '<br>Valid until ' + L.date(Date.now() + 14 * DAY) + '</div></div></div><p><b>For:</b> ' + e(c ? cname(c) : '') + (co ? ', ' + e(co.name) : '') + '<br><span class="small muted">' + e(c ? c.email : '') + '</span></p><table><thead><tr><th>Item</th><th class="right">Qty</th><th class="right">Unit price</th><th class="right">Amount</th></tr></thead><tbody>' + ls.map((l) => '<tr><td>' + e(l.desc) + '</td><td class="right">' + l.qty + '</td><td class="right">' + peso(l.price) + '</td><td class="right">' + peso(l.qty * l.price) + '</td></tr>').join('') + '<tr class="tot"><td colspan="3" class="right">Total</td><td class="right">' + peso(total) + '</td></tr></tbody></table><p class="small" style="margin-top:14px"><b>Payment:</b> 50% deposit to confirm, balance 14 days before the trip. <b>Cancellation:</b> free until 30 days before; 50% after.</p><p class="tiny muted">This is a demo quotation with sample prices.</p></div>'; };
    const editHTML = (ls) => '<table class="t" style="margin-bottom:12px"><thead><tr><th>Item</th><th style="width:80px">Qty</th><th style="width:130px">Unit price ₱</th><th style="width:40px"></th></tr></thead><tbody>' + ls.map((l, i) => '<tr class="qline"><td><input data-q="' + i + '" data-k="desc" value="' + e(l.desc) + '" aria-label="Item"></td><td><input data-q="' + i + '" data-k="qty" type="number" min="0" value="' + l.qty + '" aria-label="Quantity"></td><td><input data-q="' + i + '" data-k="price" type="number" min="0" value="' + l.price + '" aria-label="Unit price"></td><td><button class="btn ghost sm" data-rm="' + i + '" aria-label="Remove line">×</button></td></tr>').join('') + '</tbody></table><button class="btn sm" data-addline>+ Add line</button>';
    let ls = lines.map((l) => Object.assign({}, l));
    modal({ title: 'Quotation for ' + d.name, wide: true, body: '<div id="qEdit"></div><hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><div id="qDoc"></div>', foot: '<button class="btn" data-close>Close</button><button class="btn" data-print>Print / save as PDF</button><button class="btn primary" data-send>Email quote to contact</button>', onMount: (m, close) => {
      const draw = () => { m.querySelector('#qEdit').innerHTML = editHTML(ls); m.querySelector('#qDoc').innerHTML = docHTML(ls); };
      draw();
      m.addEventListener('input', (ev) => { const i = ev.target.dataset.q; if (i == null) return; const k = ev.target.dataset.k; ls[i][k] = k === 'desc' ? ev.target.value : Number(ev.target.value) || 0; m.querySelector('#qDoc').innerHTML = docHTML(ls); });
      m.addEventListener('click', (ev) => {
        if (ev.target.closest('[data-addline]')) { ls.push({ desc: 'New item', qty: 1, price: 0 }); draw(); }
        const rm = ev.target.closest('[data-rm]'); if (rm) { ls.splice(+rm.dataset.rm, 1); draw(); }
        if (ev.target.closest('[data-print]')) { d.quoteLines = ls; L.save(); const pa = $('#print-area'); pa.innerHTML = docHTML(ls); document.body.classList.add('printing'); setTimeout(() => { window.print(); document.body.classList.remove('printing'); }, 50); }
        if (ev.target.closest('[data-send]')) { if (!c) return; d.quoteLines = ls; const total = ls.reduce((s, l) => s + l.qty * l.price, 0); d.amount = total; L.sendEmail({ contactId: c.id, dealId: d.id, subject: 'Your Lakbay quotation ' + qref, body: 'Hi {{first}},\n\nAttached is your quotation for ' + d.name + ': ' + peso(total) + ' for ' + d.pax + ' guests. It is valid for 14 days.\n\nThank you!', by: L.staffMe().id }); if (d.stage === 'new') L.moveDeal(d.id, 'quoted'); L.save(); close(); L.toast('Quote emailed (logged) — deal moved to Quote sent', 'ok'); route(); }
      });
    } });
  }

  // =====================================================================
  // TASKS
  // =====================================================================
  const tsk = { tab: 'overdue', mine: true };
  function tasksPage(view) {
    const me = L.staffMe(); const t = today();
    const base = S().tasks.filter((x) => !tsk.mine || x.owner === me.id);
    const groups = { overdue: base.filter((x) => !x.done && x.due < t), today: base.filter((x) => !x.done && x.due === t), upcoming: base.filter((x) => !x.done && x.due > t), done: base.filter((x) => x.done) };
    if (tsk.tab === 'overdue' && !groups.overdue.length && groups.today.length) tsk.tab = 'today';
    const list = groups[tsk.tab].slice().sort((a, b) => tsk.tab === 'done' ? (b.doneAt || 0) - (a.doneAt || 0) : a.due.localeCompare(b.due));
    const labels = { overdue: 'Overdue', today: 'Today', upcoming: 'Upcoming', done: 'Done' };
    view.innerHTML = '<div class="page-head"><div><h1>Tasks</h1><p>Your to-do list. Tasks are also created automatically by workflows.</p></div><div class="row wrap"><label class="check"><input type="checkbox" id="tMine"' + (tsk.mine ? ' checked' : '') + '> Only my tasks</label><button class="btn primary" data-act="new">' + icon('plus') + 'New task</button></div></div>' +
      '<div class="tabs" role="tablist">' + Object.keys(labels).map((k) => '<button role="tab" aria-selected="' + (tsk.tab === k) + '" class="' + (tsk.tab === k ? 'on' : '') + '" data-tab="' + k + '">' + labels[k] + '<span class="n">' + groups[k].length + '</span></button>').join('') + '</div>' +
      '<div class="table-wrap"><table class="t"><thead><tr><th style="width:40px"></th><th>Task</th><th>Due</th><th>Priority</th><th>For</th><th>About</th></tr></thead><tbody>' +
      (list.map((x) => { const c = contact(x.contactId), d = deal(x.dealId); return '<tr><td><input type="checkbox" data-task="' + x.id + '"' + (x.done ? ' checked' : '') + ' aria-label="Mark ' + e(x.title) + ' done"></td><td' + (x.done ? ' style="text-decoration:line-through;color:var(--muted)"' : '') + '><b style="font-weight:600">' + e(x.title) + '</b></td><td class="small"' + (!x.done && x.due < t ? ' style="color:var(--coral);font-weight:600"' : '') + '>' + L.date(x.due) + '</td><td><span class="badge ' + (x.priority === 'High' ? 'coral' : x.priority === 'Low' ? '' : 'sun') + '">' + e(x.priority) + '</span></td><td>' + e(staffName(x.owner)) + '</td><td class="small">' + (c ? '<a href="#/contacts/' + c.id + '">' + e(cname(c)) + '</a>' : '') + (d && allowed('deals') ? (c ? ' · ' : '') + '<a href="#/deals/' + d.id + '">' + e(d.name) + '</a>' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="6" class="empty">' + (tsk.tab === 'done' ? 'No finished tasks yet.' : 'Nothing here. 🎉') + '</td></tr>') + '</tbody></table></div>';
    view.onclick = (ev) => { const tb = ev.target.closest('[data-tab]'); if (tb) { tsk.tab = tb.dataset.tab; tasksPage(view); return; } if (ev.target.closest('[data-act=new]')) newTaskModal(); };
    view.onchange = (ev) => { if (ev.target.id === 'tMine') { tsk.mine = ev.target.checked; tasksPage(view); return; } if (ev.target.dataset.task) { const x = L.toggleTask(ev.target.dataset.task); L.toast(x.done ? 'Task done ✓' : 'Task reopened', 'ok'); renderNav('tasks'); tasksPage(view); } };
  }
  function newTaskModal() {
    const cts = S().contacts.slice().sort((a, b) => cname(a).localeCompare(cname(b)));
    modal({ title: 'New task', body: '<div class="stack"><label class="field"><span>Task</span><input class="input" name="title" placeholder="e.g. Call back about group quote"></label><div class="grid-3"><label class="field"><span>Due</span><input class="input" type="date" name="due" value="' + L.iso(Date.now() + DAY) + '"></label><label class="field"><span>For</span><select class="input" name="owner">' + S().staff.map((s) => opt(s.id, s.short, L.staffMe().id)).join('') + '</select></label><label class="field"><span>Priority</span><select class="input" name="priority">' + ['High', 'Normal', 'Low'].map((x) => opt(x, x, 'Normal')).join('') + '</select></label></div><label class="field"><span>About contact (optional)</span><select class="input" name="contactId">' + opt('', '—') + cts.map((c) => opt(c.id, cname(c))).join('') + '</select></label></div>', foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" data-ok>Add task</button>', onMount: (m, close) => { m.querySelector('[data-ok]').onclick = () => { const f = formData(m); if (!f.title.trim()) { L.toast('Name the task first', 'err'); return; } L.createTask({ title: f.title.trim(), due: f.due, owner: f.owner, priority: f.priority, contactId: f.contactId || null }); L.save(); close(); L.toast('Task added', 'ok'); route(); }; } });
  }

  // =====================================================================
  // TICKETS
  // =====================================================================
  const tk = { tab: 'open', q: '' };
  const SNIPPETS = [
    ['Thanks, checking', 'Hi {{first}}! Thanks for reaching out — I\'m checking this with our partner now and will update you within the hour.'],
    ['Need booking ref', 'Hi {{first}}, could you send your booking reference (starts with LKB-) so I can pull up your trip?'],
    ['Date change OK', 'Good news, {{first}} — your date change is confirmed. Your updated voucher is in My Bookings.'],
    ['Refund on its way', 'Hi {{first}}, your refund has been processed. It usually reaches your account in 3–7 banking days.'],
    ['eSIM help', 'Hi {{first}}, please turn on Data Roaming for the eSIM line and restart your phone. If it still shows no signal, send us a screenshot of Settings → Mobile data.'],
    ['Anything else?', 'Glad we could help, {{first}}! Is there anything else you need before your trip?']
  ];
  function waitInfo(t) {
    if (t.status === 'Closed') return ['Closed ' + ago(t.updatedAt), ''];
    if (!t.firstReplyAt) { const h = (Date.now() - t.createdAt) / 3600000; return ['No reply yet · waiting ' + (h < 1 ? Math.max(1, Math.round(h * 60)) + ' min' : h < 48 ? Math.round(h) + ' h' : Math.round(h / 24) + ' days'), h > 4 ? 'late' : '']; }
    const last = t.messages[t.messages.length - 1];
    if (last.from === 'customer') { const h = (Date.now() - last.at) / 3600000; return ['Customer replied ' + ago(last.at), h > 4 ? 'late' : '']; }
    return ['Replied ' + ago(last.at), ''];
  }
  function ticketsPage(view, id) {
    const tabs = [['open', 'All open'], ['New', 'New'], ['Waiting on us', 'Waiting on us'], ['Waiting on customer', 'Waiting on customer'], ['Closed', 'Closed']];
    const byTab = (t, k) => k === 'open' ? t.status !== 'Closed' : t.status === k;
    let list = S().tickets.filter((t) => byTab(t, tk.tab));
    if (tk.q) { const q = tk.q.toLowerCase(); list = list.filter((t) => (t.subject + ' ' + t.ref + ' ' + cname(contact(t.contactId))).toLowerCase().includes(q)); }
    const prioRank = { Urgent: 0, High: 1, Normal: 2, Low: 3 };
    list.sort((a, b) => { const wa = !a.firstReplyAt && a.status !== 'Closed' ? 0 : 1, wb = !b.firstReplyAt && b.status !== 'Closed' ? 0 : 1; return wa - wb || (prioRank[a.priority] - prioRank[b.priority]) || b.updatedAt - a.updatedAt; });
    const sel = id ? S().tickets.find((t) => t.id === id) : (window.innerWidth > 900 && list.length ? list[0] : null);
    const replies = S().tickets.filter((t) => t.firstReplyAt); const avgFirst = replies.length ? replies.reduce((s, t) => s + (t.firstReplyAt - t.createdAt), 0) / replies.length / 3600000 : 0;
    const csat = S().tickets.filter((t) => t.csat); const avgCsat = csat.length ? (csat.reduce((s, t) => s + t.csat, 0) / csat.length).toFixed(1) : '—';
    view.innerHTML = '<div class="page-head"><div><h1>Tickets</h1><p>Customer questions from chat, email, Messenger and the contact form. Average first reply: <b>' + (avgFirst < 1 ? Math.round(avgFirst * 60) + ' min' : avgFirst.toFixed(1) + ' h') + '</b> · Satisfaction <b>' + avgCsat + ' / 5</b></p></div></div>' +
      '<div class="tabs" role="tablist">' + tabs.map((x) => '<button role="tab" aria-selected="' + (tk.tab === x[0]) + '" class="' + (tk.tab === x[0] ? 'on' : '') + '" data-ttab="' + x[0] + '">' + x[1] + '<span class="n">' + S().tickets.filter((t) => byTab(t, x[0])).length + '</span></button>').join('') + '</div>' +
      '<div class="inbox' + (sel ? ' has-sel' : '') + '"><div class="tlist"><div style="padding:10px;border-bottom:1px solid var(--line)"><input class="input" id="tkq" type="search" placeholder="Search tickets" value="' + e(tk.q) + '" aria-label="Search tickets"></div>' +
      (list.map((t) => { const c = contact(t.contactId); const w = waitInfo(t); const last = t.messages[t.messages.length - 1]; return '<a href="#/tickets/' + t.id + '" class="' + (sel && sel.id === t.id ? 'on' : '') + '"><div class="spread"><span class="subj">' + e(t.subject) + '</span><span class="badge ' + (t.priority === 'Urgent' ? 'coral' : t.priority === 'High' ? 'sun' : '') + '">' + e(t.priority) + '</span></div><div class="small">' + e(cname(c)) + ' · ' + e(t.channel) + '</div><div class="snip">' + e(last.text) + '</div><div class="wait ' + w[1] + '">' + e(w[0]) + '</div></a>'; }).join('') || '<div class="empty small">No tickets here.</div>') + '</div>' +
      (sel ? ticketConv(sel) : '<div class="conv"><div class="empty" style="margin:auto">Pick a ticket on the left to read and reply.</div></div><div class="tside"></div>') + '</div>';
    const ms = $('.msgs', view); if (ms) ms.scrollTop = ms.scrollHeight;
    const rerender = (keep) => ticketsPage(view, keep && sel ? sel.id : id);
    view.oninput = (ev) => { if (ev.target.id === 'tkq') { tk.q = ev.target.value; const pos = ev.target.selectionStart; rerender(); const i = $('#tkq'); i.focus(); i.setSelectionRange(pos, pos); } };
    view.onclick = (ev) => {
      const tb = ev.target.closest('[data-ttab]'); if (tb) { tk.tab = tb.dataset.ttab; rerender(); return; }
      if (!sel) return;
      const b = ev.target.closest('[data-act]'); if (!b) return;
      const me = L.staffMe(); const c = contact(sel.contactId);
      if (b.dataset.act === 'send' || b.dataset.act === 'sendClose') {
        const txt = $('#replyText').value.trim(); if (!txt) { L.toast('Write a reply first', 'err'); return; }
        L.replyTicket(sel.id, 'staff', txt.replace(/\{\{first\}\}/g, c ? c.first : ''), me.id);
        if (b.dataset.act === 'sendClose') { sel.status = 'Closed'; L.save(); }
        $('#replyText').value = '';
        L.toast(b.dataset.act === 'sendClose' ? 'Reply sent & ticket closed' : 'Reply sent', 'ok'); renderNav('tickets'); rerender(b.dataset.act === 'send');
      }
    };
    view.onchange = (ev) => {
      if (!sel) return; const t = ev.target;
      if (t.id === 'snip') { const s = SNIPPETS[+t.value]; if (s) { const c = contact(sel.contactId); const ta = $('#replyText'); ta.value = s[1].replace(/\{\{first\}\}/g, c ? c.first : ''); ta.focus(); } t.value = ''; return; }
      const field = { tStatus: 'status', tPrio: 'priority', tOwner: 'owner' }[t.id];
      if (field) { const before = sel[field]; sel[field] = t.value || null; sel.updatedAt = Date.now(); L.logActivity({ contactId: sel.contactId, type: 'ticket', title: 'Ticket ' + sel.ref + ': ' + field + ' ' + (before || '—') + ' → ' + (field === 'owner' ? staffName(t.value) : t.value), by: L.staffMe().id, ticketId: sel.id }); L.save(); L.toast('Updated', 'ok'); renderNav('tickets'); rerender(true); }
    };
  }
  function ticketConv(t) {
    const c = contact(t.contactId); const ords = c ? L.contactOrders(c.id).slice().sort((a, b) => b.createdAt - a.createdAt) : [];
    const other = S().tickets.filter((x) => x.contactId === t.contactId && x.id !== t.id);
    return '<div class="conv"><div class="conv-head"><a class="btn ghost sm back-link" href="#/tickets">← All tickets</a><div class="spread" style="flex-wrap:wrap"><div><b style="font-size:17px">' + e(t.subject) + '</b><div class="tiny muted">' + e(t.ref) + ' · via ' + e(t.channel) + ' · opened ' + L.dateTime(t.createdAt) + (t.orderRef ? ' · booking ' + e(t.orderRef) : '') + '</div></div></div><div class="row wrap" style="margin-top:10px"><select class="input" id="tStatus" aria-label="Status">' + D.TICKET_STATUS.map((s) => opt(s, s, t.status)).join('') + '</select><select class="input" id="tPrio" aria-label="Priority">' + ['Urgent', 'High', 'Normal', 'Low'].map((s) => opt(s, s, t.priority)).join('') + '</select><select class="input" id="tOwner" aria-label="Assigned to">' + opt('', 'Unassigned', t.owner || '') + S().staff.map((s) => opt(s.id, s.short, t.owner)).join('') + '</select></div></div>' +
      '<div class="msgs" aria-live="polite">' + t.messages.map((m) => '<div class="msg ' + m.from + '">' + e(m.text) + '<div class="m">' + (m.from === 'staff' ? e(staffName(m.by)) : e(c ? c.first : 'Customer')) + ' · ' + L.dateTime(m.at) + '</div></div>').join('') + (t.csat ? '<div class="tiny muted" style="text-align:center">Customer rated this help ' + t.csat + ' / 5</div>' : '') + '</div>' +
      '<div class="reply"><div class="row" style="margin-bottom:8px"><select class="input" id="snip" aria-label="Insert a saved reply" style="width:auto">' + opt('', 'Insert saved reply…') + SNIPPETS.map((s, i) => opt(i, s[0])).join('') + '</select></div><textarea class="input" id="replyText" placeholder="Write your reply to ' + e(c ? c.first : 'the customer') + '…" aria-label="Reply"></textarea><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn sm" data-act="sendClose">Send & close</button><button class="btn primary sm" data-act="send">Send reply</button></div></div></div>' +
      '<div class="tside">' + (c ? '<div class="rec-head" style="text-align:left"><b style="font-size:16px">' + (allowed('contacts') ? '<a href="#/contacts/' + c.id + '">' + e(cname(c)) + '</a>' : e(cname(c))) + '</b><div class="tiny muted">' + e(c.email) + '<br>' + e(c.phone || '') + '</div><div style="margin-top:6px"><span class="badge ' + (LC_BADGE[c.lifecycle] || '') + '">' + e(lcName(c.lifecycle)) + '</span></div></div>' : '') +
      '<h3 style="font-size:14px">Bookings</h3>' + (ords.length ? '<ul class="mini-list">' + ords.slice(0, 5).map((o) => '<li><a href="#/bookings/' + o.id + '">' + e(o.ref) + '</a> ' + statusBadge(o) + '<div class="tiny muted">' + e(o.items.map((x) => x.title + ' · ' + L.date(x.date)).join(' / ')) + '</div></li>').join('') + '</ul>' : '<p class="small muted">No bookings.</p>') +
      (other.length ? '<h3 style="font-size:14px;margin-top:14px">Other tickets</h3><ul class="mini-list">' + other.map((x) => '<li><a href="#/tickets/' + x.id + '">' + e(x.subject) + '</a><div class="tiny muted">' + e(x.status) + '</div></li>').join('') + '</ul>' : '') + '</div>';
  }

  // =====================================================================
  // BOOKINGS
  // =====================================================================
  const bk = { q: '', status: '', range: '90', product: '', page: 1 };
  function bookingsPage(view, id) {
    if (id) return bookingRecord(view, id);
    const now = Date.now();
    let list = S().orders.filter((o) => {
      if (bk.range && now - o.createdAt > Number(bk.range) * DAY) return false;
      if (bk.status && oStatus(o) !== bk.status) return false;
      if (bk.product && !o.items.some((x) => x.productId === bk.product)) return false;
      if (bk.q) { const q = bk.q.toLowerCase(); if (!(o.ref + ' ' + o.guest.name + ' ' + o.guest.email).toLowerCase().includes(q)) return false; }
      return true;
    }).sort((a, b) => b.createdAt - a.createdAt);
    const per = 25, pages = Math.max(1, Math.ceil(list.length / per)); bk.page = Math.min(bk.page, pages);
    const rows = list.slice((bk.page - 1) * per, bk.page * per);
    const totalRev = list.reduce((s, o) => s + orderRevenue(o), 0);
    view.innerHTML = '<div class="page-head"><div><h1>Bookings</h1><p>' + list.length + ' bookings · ' + peso(totalRev) + ' earned after refunds</p></div><button class="btn" data-act="export">' + icon('dl') + 'Export</button></div>' +
      '<div class="toolbar"><input class="input q" id="bq" type="search" placeholder="Search ref, guest name or email" value="' + e(bk.q) + '" aria-label="Search bookings"><select class="input" id="bstatus" aria-label="Status">' + opt('', 'Any status', bk.status) + Object.entries(O_LABEL).map(([k, v]) => opt(k, v[0], bk.status)).join('') + '</select><select class="input" id="brange" aria-label="Booked within">' + [['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['180', 'Last 6 months'], ['', 'All time']].map((r) => opt(r[0], r[1], bk.range)).join('') + '</select><select class="input" id="bprod" aria-label="Activity">' + opt('', 'Any activity', bk.product) + S().products.map((p) => opt(p.id, p.title.length > 40 ? p.title.slice(0, 40) + '…' : p.title, bk.product)).join('') + '</select></div>' +
      '<div class="table-wrap"><table class="t"><thead><tr><th>Ref</th><th>Guest</th><th>Activity</th><th>Activity date</th><th class="right">Total</th><th>Paid with</th><th>Status</th><th>Booked</th></tr></thead><tbody>' +
      (rows.map((o) => '<tr class="click" data-href="#/bookings/' + o.id + '"><td><b>' + e(o.ref) + '</b></td><td>' + e(o.guest.name) + '<div class="tiny muted">' + e(o.guest.email) + '</div></td><td class="small">' + e(o.items[0].title) + (o.items.length > 1 ? ' <span class="badge">+' + (o.items.length - 1) + '</span>' : '') + '</td><td class="small">' + L.date(o.items[0].date) + '</td><td class="right">' + peso(o.total) + '</td><td class="small">' + e(o.payment) + '</td><td>' + statusBadge(o) + '</td><td class="small muted">' + ago(o.createdAt) + '</td></tr>').join('') || '<tr><td colspan="8" class="empty">No bookings match.</td></tr>') + '</tbody></table></div>' +
      '<div class="pager"><span>Page ' + bk.page + ' of ' + pages + '</span><div class="row"><button class="btn sm" data-act="prev"' + (bk.page <= 1 ? ' disabled' : '') + '>← Prev</button><button class="btn sm" data-act="next"' + (bk.page >= pages ? ' disabled' : '') + '>Next →</button></div></div>';
    const rerender = () => { const a = document.activeElement && document.activeElement.id; bookingsPage(view); if (a) { const x = document.getElementById(a); if (x) x.focus(); } };
    view.oninput = (ev) => { if (ev.target.id === 'bq') { bk.q = ev.target.value; bk.page = 1; rerender(); } };
    view.onchange = (ev) => { const m = { bstatus: 'status', brange: 'range', bprod: 'product' }[ev.target.id]; if (m) { bk[m] = ev.target.value; bk.page = 1; rerender(); } };
    view.onclick = (ev) => {
      const b = ev.target.closest('[data-act]');
      if (b) { if (b.dataset.act === 'prev') { bk.page--; rerender(); } if (b.dataset.act === 'next') { bk.page++; rerender(); } if (b.dataset.act === 'export') downloadCSV('lakbay-bookings.csv', [['Ref', 'Booked', 'Guest', 'Email', 'Activities', 'Activity date', 'Subtotal', 'Discount', 'Promo', 'Points used', 'Total', 'Earned after refunds', 'Payment', 'Status']].concat(list.map((o) => [o.ref, L.iso(o.createdAt), o.guest.name, o.guest.email, o.items.map((x) => x.title).join(' + '), o.items[0].date, o.subtotal, o.discount, o.promo || '', o.pointsUsed || 0, o.total, orderRevenue(o), o.payment, O_LABEL[oStatus(o)][0]]))); return; }
      const tr = ev.target.closest('tr[data-href]'); if (tr) location.hash = tr.dataset.href;
    };
  }
  function bookingRecord(view, id) {
    const o = S().orders.find((x) => x.id === id); if (!o) { view.innerHTML = '<div class="empty"><h2>Booking not found</h2><a href="#/bookings">Back</a></div>'; return; }
    const c = contact(o.contactId);
    const acts = S().activities.filter((a) => a.ref === o.ref || (a.contactId === o.contactId && String(a.title + ' ' + a.body).includes(o.ref))).sort((a, b) => b.at - a.at);
    const refunds = o.items.reduce((s, x) => s + (x.status === 'cancelled' ? (x.refund || x.total) : 0), 0);
    view.innerHTML = '<div class="crumb"><a href="#/bookings">Bookings</a> / ' + e(o.ref) + '</div><div class="page-head"><div><h1>' + e(o.ref) + ' ' + statusBadge(o) + '</h1><p>Booked ' + L.dateTime(o.createdAt) + ' by ' + e(o.guest.name) + '</p></div><div class="row wrap"><button class="btn" data-act="resend">' + icon('mail') + 'Resend voucher email</button></div></div>' +
      '<div class="grid-main"><div><div class="table-wrap"><table class="t"><thead><tr><th>Activity</th><th>Date</th><th>Guests</th><th class="right">Amount</th><th>Status</th><th></th></tr></thead><tbody>' +
      o.items.map((x, i) => { const p = L.product(x.productId); const s = ITEM_LABEL[x.status] || [x.status, '']; return '<tr><td><div class="name-cell">' + (p ? '<img class="thumb" src="' + L.img(p.img) + '" alt="">' : '') + '<div><b>' + e(x.title) + '</b><small>' + e(x.optionName) + ' · voucher ' + e(x.voucher) + '</small></div></div></td><td class="small">' + L.date(x.date) + '</td><td class="small">' + x.adults + (p && p.unit === 'person' ? ' adult' + (x.adults > 1 ? 's' : '') + (x.children ? ', ' + x.children + ' child' + (x.children > 1 ? 'ren' : '') : '') : ' × ' + (p ? p.unit : '')) + '</td><td class="right">' + peso(x.total) + (x.status === 'cancelled' ? '<div class="tiny" style="color:var(--coral)">Refund ' + peso(x.refund || x.total) + '</div>' : '') + '</td><td><span class="badge ' + s[1] + '">' + s[0] + '</span>' + (x.reviewed ? ' <span class="badge sun">Reviewed</span>' : '') + '</td><td><div class="row wrap" style="justify-content:flex-end">' + (x.status === 'pending' ? '<button class="btn sm primary" data-confirm="' + i + '">Confirm</button>' : '') + (x.status === 'confirmed' ? '<button class="btn sm" data-used="' + i + '">Mark used</button>' : '') + (x.status !== 'cancelled' && x.status !== 'used' ? '<button class="btn sm danger" data-cancel="' + i + '">Cancel & refund</button>' : '') + '</div></td></tr>'; }).join('') + '</tbody></table></div>' +
      (o.special ? '<div class="card" style="margin-top:14px"><h3>Special request</h3><p>' + e(o.special) + '</p></div>' : '') +
      '<div class="card" style="margin-top:18px"><h3>History</h3>' + timelineHTML(acts) + '</div></div>' +
      '<div><div class="card"><h3>Guest</h3><b>' + (c && allowed('contacts') ? '<a href="#/contacts/' + c.id + '">' + e(o.guest.name) + '</a>' : e(o.guest.name)) + '</b><div class="small muted">' + e(o.guest.email) + '<br>' + e(o.guest.phone || '') + '</div>' + (c ? '<div style="margin-top:8px"><span class="badge ' + (LC_BADGE[c.lifecycle] || '') + '">' + e(lcName(c.lifecycle)) + '</span> <span class="tiny muted">' + (c.points || 0) + ' points</span></div>' : '') + '</div>' +
      '<div class="card" style="margin-top:14px"><h3>Payment</h3><table class="t" style="font-size:14px"><tbody><tr><td>Subtotal</td><td class="right">' + peso(o.subtotal) + '</td></tr>' + (o.discount ? '<tr><td>Promo ' + e(o.promo || '') + '</td><td class="right">−' + peso(o.discount) + '</td></tr>' : '') + (o.pointsUsed ? '<tr><td>Points used</td><td class="right">−' + peso(o.pointsUsed) + '</td></tr>' : '') + '<tr><td><b>Paid</b></td><td class="right"><b>' + peso(o.total) + '</b></td></tr>' + (refunds ? '<tr><td style="color:var(--coral)">Refunded</td><td class="right" style="color:var(--coral)">−' + peso(refunds) + '</td></tr>' : '') + '<tr><td>Method</td><td class="right">' + e(o.payment) + '</td></tr></tbody></table><p class="tiny muted" style="margin:8px 0 0">Demo — no real payment was taken.</p></div></div></div>';
    const rerender = () => bookingRecord(view, id);
    view.onclick = async (ev) => {
      const me = L.staffMe();
      const cn = ev.target.closest('[data-cancel]');
      if (cn) { const i = +cn.dataset.cancel; const x = o.items[i]; if (await confirmBox('Cancel ' + x.title + '?', 'The guest gets a refund of about ' + peso(x.total) + ' and a cancellation email (if that workflow is on). Staff can cancel even after the free-cancellation window.', 'Cancel & refund', true)) { const r = L.cancelItem(o.id, i, 'staff'); L.toast(r.ok ? 'Cancelled — refund ' + peso(r.refund) : (r.msg || 'Could not cancel'), r.ok ? 'ok' : 'err'); rerender(); } return; }
      const us = ev.target.closest('[data-used]'); if (us) { const x = o.items[+us.dataset.used]; x.status = 'used'; L.logActivity({ contactId: o.contactId, type: 'booking', title: 'Marked as used: ' + x.title, body: o.ref, by: me.id, ref: o.ref }); L.save(); L.toast('Marked as used', 'ok'); rerender(); return; }
      const cf = ev.target.closest('[data-confirm]'); if (cf) { const x = o.items[+cf.dataset.confirm]; x.status = 'confirmed'; L.logActivity({ contactId: o.contactId, type: 'booking', title: 'Booking confirmed: ' + x.title, body: o.ref, by: me.id, ref: o.ref }); L.sendEmail({ contactId: o.contactId, template: 'booking_confirm', ctx: { ref: o.ref }, by: me.id }); L.save(); L.toast('Confirmed — guest emailed', 'ok'); rerender(); return; }
      if (ev.target.closest('[data-act=resend]')) { if (!c) { L.toast('No contact on this booking', 'err'); return; } const a = L.sendEmail({ contactId: c.id, template: 'booking_confirm', ctx: { ref: o.ref }, by: me.id }); if (a) a.ref = o.ref; L.save(); L.toast('Voucher email sent again (logged)', 'ok'); rerender(); }
    };
  }

  // =====================================================================
  // PRODUCTS (activities)
  // =====================================================================
  const pr = { q: '', cat: '' };
  function productsPage(view) {
    let list = S().products.filter((p) => (!pr.cat || p.cat === pr.cat) && (!pr.q || (p.title + ' ' + (L.dest(p.dest) || {}).name).toLowerCase().includes(pr.q.toLowerCase())));
    list = list.slice().sort((a, b) => (a.status === b.status ? b.booked - a.booked : a.status === 'live' ? -1 : 1));
    view.innerHTML = '<div class="page-head"><div><h1>Activities</h1><p>What you sell on the marketplace. Changes show up there right away.</p></div><div class="row"><a class="btn" href="index.html" target="_blank" rel="noopener">' + icon('ext') + 'View marketplace</a><button class="btn primary" data-act="new">' + icon('plus') + 'New activity</button></div></div>' +
      '<div class="toolbar"><input class="input q" id="pq" type="search" placeholder="Search activities" value="' + e(pr.q) + '" aria-label="Search activities"><select class="input" id="pcat" aria-label="Category">' + opt('', 'All categories', pr.cat) + D.CATEGORIES.map((c) => opt(c.key, c.name, pr.cat)).join('') + '</select></div>' +
      '<div class="table-wrap"><table class="t"><thead><tr><th>Activity</th><th>Where</th><th>Category</th><th class="right">From</th><th>Rating</th><th>Booked</th><th>On sale</th><th></th></tr></thead><tbody>' +
      (list.map((p) => '<tr><td><div class="name-cell"><img class="thumb" src="' + L.img(p.img) + '" alt="" loading="lazy"><div><b>' + e(p.title) + '</b><small>' + e(p.options.map((o) => o.name).join(' · ')) + '</small></div></div></td><td class="small">' + e((L.dest(p.dest) || {}).name || p.dest) + '</td><td class="small">' + e((L.cat(p.cat) || {}).name || p.cat) + '</td><td class="right">' + peso(p.price) + (p.oldPrice ? '<div class="tiny muted" style="text-decoration:line-through">' + peso(p.oldPrice) + '</div>' : '') + '</td><td class="small">' + (p.reviewCount ? '★ ' + p.rating + ' <span class="muted">(' + p.reviewCount.toLocaleString() + ')</span>' : '<span class="muted">New</span>') + '</td><td class="small">' + p.booked.toLocaleString() + '</td><td><label class="switch" title="' + (p.status === 'live' ? 'On sale' : 'Hidden (draft)') + '"><input type="checkbox" data-live="' + p.id + '"' + (p.status === 'live' ? ' checked' : '') + ' aria-label="On sale: ' + e(p.title) + '"><span></span></label></td><td><button class="btn sm" data-edit="' + p.id + '">Edit</button></td></tr>').join('') || '<tr><td colspan="8" class="empty">No activities match.</td></tr>') + '</tbody></table></div>';
    const rerender = () => { const a = document.activeElement && document.activeElement.id; productsPage(view); if (a) { const x = document.getElementById(a); if (x) x.focus(); } };
    view.oninput = (ev) => { if (ev.target.id === 'pq') { pr.q = ev.target.value; rerender(); } };
    view.onchange = (ev) => { if (ev.target.id === 'pcat') { pr.cat = ev.target.value; rerender(); return; } const lv = ev.target.dataset.live; if (lv) { const p = L.product(lv); p.status = ev.target.checked ? 'live' : 'draft'; L.saveProduct(p); L.toast(ev.target.checked ? 'Now on sale' : 'Hidden from the marketplace', 'ok'); } };
    view.onclick = (ev) => { const ed = ev.target.closest('[data-edit]'); if (ed) productModal(L.product(ed.dataset.edit)); if (ev.target.closest('[data-act=new]')) productModal(null); };
  }
  function productModal(p) {
    const isNew = !p;
    const x = p ? JSON.parse(JSON.stringify(p)) : { title: '', summary: '', highlights: [], cat: 'tours', dest: 'manila', img: 'manila', oldPrice: null, duration: '4 hours', options: [{ id: 'shared', name: 'Join a group (shared)', price: 1500 }, { id: 'private', name: 'Private tour for your group', price: 2800 }], capacity: 20, freeCancelHours: 24, instant: true, status: 'live' };
    let opts = x.options.map((o) => Object.assign({}, o));
    const optsHTML = () => opts.map((o, i) => '<div class="opt-row"><input class="input" data-o="' + i + '" data-k="name" value="' + e(o.name) + '" aria-label="Option name"><input class="input" data-o="' + i + '" data-k="price" type="number" min="0" step="10" value="' + o.price + '" aria-label="Option price"><button class="btn ghost sm" type="button" data-rmopt="' + i + '"' + (opts.length < 2 ? ' disabled' : '') + ' aria-label="Remove option">×</button></div>').join('');
    modal({ title: isNew ? 'New activity' : 'Edit activity', wide: true, body: '<div class="stack"><label class="field"><span>Title</span><input class="input" name="title" value="' + e(x.title) + '" placeholder="e.g. Palawan Underground River Tour"></label><label class="field"><span>Short description</span><textarea class="input" name="summary">' + e(x.summary) + '</textarea></label><label class="field"><span>Highlights (one per line)</span><textarea class="input" name="highlights" style="min-height:80px">' + e((x.highlights || []).join('\n')) + '</textarea></label>' +
      '<div class="grid-3"><label class="field"><span>Category</span><select class="input" name="cat">' + D.CATEGORIES.map((c) => opt(c.key, c.name, x.cat)).join('') + '</select></label><label class="field"><span>Destination</span><select class="input" name="dest">' + D.DESTINATIONS.map((d) => opt(d.key, d.name + ', ' + d.country, x.dest)).join('') + '</select></label><label class="field"><span>Duration</span><input class="input" name="duration" value="' + e(x.duration) + '"></label></div>' +
      '<div class="field"><span class="small" style="font-weight:600;color:var(--ink-2)">Prices — options guests can choose (₱ per ' + (x.unit || 'person') + ')</span><div id="optList" style="margin-top:6px">' + optsHTML() + '</div><button class="btn sm" type="button" data-addopt>+ Add option</button></div>' +
      '<div class="grid-3"><label class="field"><span>Old price, shown crossed out (₱)</span><input class="input" name="oldPrice" type="number" min="0" value="' + (x.oldPrice || '') + '" placeholder="optional"></label><label class="field"><span>Spots per day</span><input class="input" name="capacity" type="number" min="1" value="' + x.capacity + '"></label><label class="field"><span>Free cancellation (hours before)</span><input class="input" name="freeCancelHours" type="number" min="0" value="' + x.freeCancelHours + '"></label></div>' +
      '<div class="row wrap"><label class="check"><input type="checkbox" name="instant"' + (x.instant ? ' checked' : '') + '> Confirm bookings instantly</label><label class="check"><input type="checkbox" name="live"' + (x.status === 'live' ? ' checked' : '') + '> On sale</label></div>' +
      '<div class="field"><span class="small" style="font-weight:600;color:var(--ink-2)">Main photo</span><div class="img-pick" style="margin-top:6px">' + IMAGES.map((k) => '<label title="' + k + '"><input type="radio" name="img" value="' + k + '"' + (k === x.img ? ' checked' : '') + ' aria-label="' + k + '"><img src="' + L.img(k) + '" alt="" loading="lazy"></label>').join('') + '</div></div></div>',
      foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" data-ok>' + (isNew ? 'Publish activity' : 'Save changes') + '</button>', onMount: (m, close) => {
        const list = m.querySelector('#optList');
        m.addEventListener('input', (ev) => { const i = ev.target.dataset.o; if (i != null) { const k = ev.target.dataset.k; opts[i][k] = k === 'price' ? Number(ev.target.value) || 0 : ev.target.value; } });
        m.addEventListener('click', (ev) => { if (ev.target.closest('[data-addopt]')) { opts.push({ id: 'opt' + Date.now().toString(36), name: 'New option', price: opts[0] ? opts[0].price : 1000 }); list.innerHTML = optsHTML(); } const rm = ev.target.closest('[data-rmopt]'); if (rm && opts.length > 1) { opts.splice(+rm.dataset.rmopt, 1); list.innerHTML = optsHTML(); } });
        m.querySelector('[data-ok]').onclick = () => {
          const f = formData(m);
          if (!f.title.trim()) { L.toast('Title is required', 'err'); return; }
          if (!opts.length || opts.some((o) => !o.name.trim() || !(o.price > 0))) { L.toast('Each option needs a name and a price above ₱0', 'err'); return; }
          const highlights = f.highlights.split('\n').map((s) => s.trim()).filter(Boolean);
          const minPrice = Math.min.apply(null, opts.map((o) => o.price));
          let out;
          if (isNew) {
            let slug = f.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'activity'; let base = slug, n = 2; while (L.product(slug)) slug = base + '-' + n++;
            const unit = f.cat === 'transport' ? 'vehicle' : (f.cat === 'connectivity' ? 'item' : 'person');
            out = { id: slug, title: '', dest: '', cat: '', img: '', gallery: [], price: 0, oldPrice: null, duration: '', summary: '', highlights: [], badge: 'New', unit, options: [], childRate: unit === 'person' ? 0.75 : null, rating: 0, reviewCount: 0, booked: 0, instant: true, freeCancelHours: 24, capacity: 20, includes: [], excludes: ['Personal expenses', 'Tips (optional)'], meet: 'Meeting point details are sent with your voucher', status: 'live', createdAt: Date.now() };
          } else out = p;
          Object.assign(out, { title: f.title.trim(), summary: f.summary.trim(), highlights, cat: f.cat, dest: f.dest, duration: f.duration.trim(), img: f.img || out.img || 'manila', options: opts.map((o, i) => ({ id: o.id || 'opt' + i, name: o.name.trim(), price: Math.round(o.price) })), price: minPrice, oldPrice: Number(f.oldPrice) > minPrice ? Number(f.oldPrice) : null, capacity: Number(f.capacity) || 20, freeCancelHours: Math.max(0, Number(f.freeCancelHours) || 0), instant: f.instant, status: f.live ? 'live' : 'draft' });
          if (!out.gallery || !out.gallery.length || isNew) out.gallery = [out.img]; else if (out.gallery[0] !== out.img) out.gallery = [out.img].concat(out.gallery.filter((g) => g !== out.img));
          if (isNew || !out.includes.length) out.includes = highlights.concat(['Mobile voucher']);
          L.saveProduct(out); close(); L.toast(isNew ? 'Published — it is now on the marketplace' : 'Saved — the marketplace is updated', 'ok'); route();
        };
      } });
  }

  // =====================================================================
  // PROMO CODES
  // =====================================================================
  function promosPage(view) {
    const ps = S().promos;
    const revBy = (code) => S().orders.filter((o) => o.promo === code).reduce((s, o) => s + orderRevenue(o), 0);
    view.innerHTML = '<div class="page-head"><div><h1>Promo codes</h1><p>Discount codes guests type at checkout.</p></div><button class="btn primary" data-act="new">' + icon('plus') + 'New code</button></div><div class="table-wrap"><table class="t"><thead><tr><th>Code</th><th>What it gives</th><th>Minimum spend</th><th>Rules</th><th>Times used</th><th class="right">Sales with code</th><th>Active</th><th></th></tr></thead><tbody>' +
      ps.map((p, i) => '<tr><td><b style="font-family:ui-monospace,monospace">' + e(p.code) + '</b></td><td>' + (p.type === 'pct' ? p.value + '% off' + (p.maxOff ? ' (max ' + peso(p.maxOff) + ')' : '') : peso(p.value) + ' off') + '<div class="tiny muted">' + e(p.label || '') + '</div></td><td>' + (p.minSpend ? peso(p.minSpend) : '—') + '</td><td class="small">' + ([p.firstOnly ? 'First booking only' : '', p.country ? p.country + ' activities only' : ''].filter(Boolean).join(' · ') || 'Anyone') + '</td><td>' + (p.uses || 0) + '</td><td class="right">' + peso(revBy(p.code)) + '</td><td><label class="switch"><input type="checkbox" data-active="' + i + '"' + (p.active ? ' checked' : '') + ' aria-label="Active: ' + e(p.code) + '"><span></span></label></td><td><div class="row"><button class="btn sm" data-edit="' + i + '">Edit</button><button class="btn sm danger" data-del="' + i + '">Delete</button></div></td></tr>').join('') + '</tbody></table></div>';
    view.onchange = (ev) => { const a = ev.target.dataset.active; if (a != null) { ps[+a].active = ev.target.checked; L.save(); L.toast(ev.target.checked ? 'Code turned on' : 'Code turned off', 'ok'); } };
    view.onclick = async (ev) => {
      if (ev.target.closest('[data-act=new]')) return promoModal(null);
      const ed = ev.target.closest('[data-edit]'); if (ed) return promoModal(+ed.dataset.edit);
      const dl = ev.target.closest('[data-del]'); if (dl) { const p = ps[+dl.dataset.del]; if (await confirmBox('Delete ' + p.code + '?', 'Guests will no longer be able to use this code.', 'Delete', true)) { ps.splice(+dl.dataset.del, 1); L.save(); route(); } }
    };
  }
  function promoModal(i) {
    const p = i != null ? S().promos[i] : { code: '', type: 'pct', value: 10, minSpend: 0, maxOff: null, firstOnly: false, country: '', active: true, uses: 0, label: '' };
    const countries = Array.from(new Set(D.DESTINATIONS.map((d) => d.country)));
    modal({ title: i != null ? 'Edit ' + p.code : 'New promo code', body: '<div class="stack"><label class="field"><span>Code</span><input class="input" name="code" value="' + e(p.code) + '" placeholder="e.g. SUMMER20" style="text-transform:uppercase"></label><div class="grid-3"><label class="field"><span>Type</span><select class="input" name="type">' + opt('pct', '% off', p.type) + opt('amt', '₱ off', p.type) + '</select></label><label class="field"><span>Value</span><input class="input" name="value" type="number" min="1" value="' + p.value + '"></label><label class="field"><span>Max discount ₱ (for %)</span><input class="input" name="maxOff" type="number" min="0" value="' + (p.maxOff || '') + '" placeholder="no limit"></label></div><div class="grid-2"><label class="field"><span>Minimum spend ₱</span><input class="input" name="minSpend" type="number" min="0" value="' + (p.minSpend || 0) + '"></label><label class="field"><span>Only for activities in</span><select class="input" name="country">' + opt('', 'Any country', p.country || '') + countries.map((c) => opt(c, c, p.country)).join('') + '</select></label></div><label class="field"><span>Description guests see</span><input class="input" name="label" value="' + e(p.label || '') + '" placeholder="Filled in automatically if empty"></label><label class="check"><input type="checkbox" name="firstOnly"' + (p.firstOnly ? ' checked' : '') + '> Only for a guest\'s first booking</label><label class="check"><input type="checkbox" name="active"' + (p.active ? ' checked' : '') + '> Active</label></div>', foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" data-ok>Save code</button>', onMount: (m, close) => {
      m.querySelector('[data-ok]').onclick = () => {
        const f = formData(m); const code = f.code.trim().toUpperCase().replace(/\s+/g, '');
        if (!/^[A-Z0-9]{3,20}$/.test(code)) { L.toast('Use 3–20 letters or numbers for the code', 'err'); return; }
        if (S().promos.some((x, j) => x.code === code && j !== i)) { L.toast('That code already exists', 'err'); return; }
        const value = Number(f.value); if (!(value > 0) || (f.type === 'pct' && value > 90)) { L.toast('Enter a value (max 90%)', 'err'); return; }
        const out = Object.assign(p, { code, type: f.type, value, maxOff: Number(f.maxOff) || null, minSpend: Number(f.minSpend) || 0, country: f.country || undefined, firstOnly: f.firstOnly, active: f.active });
        if (!out.country) delete out.country;
        out.label = f.label.trim() || ((f.type === 'pct' ? value + '% off' + (out.maxOff ? ' (up to ' + peso(out.maxOff) + ')' : '') : peso(value) + ' off') + (out.minSpend ? ' ' + peso(out.minSpend) + '+' : '') + (out.country ? ' on ' + out.country + ' activities' : '') + (out.firstOnly ? ' — first booking' : ''));
        if (i == null) S().promos.push(out);
        L.save(); close(); L.toast('Saved', 'ok'); route();
      };
    } });
  }

  // =====================================================================
  // CAMPAIGNS
  // =====================================================================
  function listOf(id) { return S().lists.find((l) => l.id === id); }
  function recipients(listId) { return L.listMembers(listOf(listId)).filter((c) => c.marketing !== false); }
  function campaignsPage(view, id) {
    if (id === 'new') { const cm = { id: L.uid('cm'), name: 'New campaign', subject: '', listId: S().lists[0] ? S().lists[0].id : '', body: 'Hi {{first}},\n\n', status: 'draft', by: L.staffMe().id, createdAt: Date.now() }; S().campaigns.unshift(cm); L.save(); location.replace('#/campaigns/' + cm.id); lastRoute = location.hash; return campaignEditor(view, cm); }
    if (id) { const cm = S().campaigns.find((x) => x.id === id); if (!cm) { view.innerHTML = '<div class="empty"><h2>Campaign not found</h2><a href="#/campaigns">Back</a></div>'; return; } return cm.status === 'sent' ? campaignReport(view, cm) : campaignEditor(view, cm); }
    const cms = S().campaigns.slice().sort((a, b) => (b.sentAt || b.scheduledFor || b.createdAt || 0) - (a.sentAt || a.scheduledFor || a.createdAt || 0));
    const sent = cms.filter((c) => c.status === 'sent' && c.stats);
    const tot = sent.reduce((s, c) => ({ sent: s.sent + c.stats.sent, opened: s.opened + c.stats.opened, clicked: s.clicked + c.stats.clicked, revenue: s.revenue + c.stats.revenue }), { sent: 0, opened: 0, clicked: 0, revenue: 0 });
    view.innerHTML = '<div class="page-head"><div><h1>Email campaigns</h1><p>Send promos and news to a list of contacts who agreed to get emails.</p></div><a class="btn primary" href="#/campaigns/new">' + icon('plus') + 'New campaign</a></div>' +
      '<div class="kpis"><div class="kpi"><div class="lbl">Emails sent</div><div class="val">' + tot.sent.toLocaleString() + '</div></div><div class="kpi"><div class="lbl">Opened</div><div class="val">' + pct(tot.opened, tot.sent) + '</div></div><div class="kpi"><div class="lbl">Clicked</div><div class="val">' + pct(tot.clicked, tot.sent) + '</div></div><div class="kpi"><div class="lbl">Sales from emails</div><div class="val">' + peso(tot.revenue) + '</div><div class="delta muted">sample / simulated</div></div></div>' +
      '<div class="table-wrap"><table class="t"><thead><tr><th>Campaign</th><th>Status</th><th>List</th><th>Sent to</th><th>Opened</th><th>Clicked</th><th>Bookings</th><th class="right">Sales</th></tr></thead><tbody>' +
      cms.map((c) => { const st = c.stats; const l = listOf(c.listId); return '<tr class="click" data-href="#/campaigns/' + c.id + '"><td><b>' + e(c.name) + '</b><div class="tiny muted">' + e(c.subject || '(no subject yet)') + '</div></td><td>' + (c.status === 'sent' ? '<span class="badge ok">Sent ' + L.date(c.sentAt) + '</span>' : c.status === 'scheduled' ? '<span class="badge sun">Scheduled ' + L.dateTime(c.scheduledFor) + '</span>' : '<span class="badge">Draft</span>') + '</td><td class="small">' + e(l ? l.name : '—') + '</td><td>' + (st ? st.sent : recipients(c.listId).length + ' <span class="tiny muted">(will get it)</span>') + '</td><td>' + (st ? pct(st.opened, st.sent) : '—') + '</td><td>' + (st ? pct(st.clicked, st.sent) : '—') + '</td><td>' + (st ? st.booked : '—') + '</td><td class="right">' + (st ? peso(st.revenue) : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    view.onclick = (ev) => { const tr = ev.target.closest('tr[data-href]'); if (tr) location.hash = tr.dataset.href; };
  }
  function campaignEditor(view, cm) {
    const draw = () => {
      const rc = recipients(cm.listId); const sample = rc[0] || S().contacts[0];
      const fill = (s) => String(s || '').replace(/\{\{first\}\}/g, sample ? sample.first : 'Juan').replace(/\{\{last\}\}/g, sample ? sample.last : '');
      $('#cmPrev').innerHTML = '<div class="eh"><div><b>From:</b> Lakbay &lt;hello@lakbay.demo&gt;</div><div><b>To:</b> ' + e(sample ? cname(sample) + ' <' + sample.email + '>' : '—') + '</div><div><b>Subject:</b> ' + e(fill(cm.subject) || '(no subject)') + '</div></div><div class="brandbar">Lakbay</div><div class="eb">' + e(fill(cm.body)) + '</div><div class="eh tiny">You get this because you agreed to Lakbay emails. Unsubscribe anytime.</div>';
      $('#cmCount').innerHTML = '<b>' + rc.length + '</b> contacts will get this (only people who agreed to promo emails).';
    };
    view.innerHTML = '<div class="crumb"><a href="#/campaigns">Campaigns</a> / ' + e(cm.name) + '</div><div class="page-head"><div><h1>' + (cm.status === 'scheduled' ? 'Scheduled campaign' : 'Write your email') + '</h1><p>' + (cm.status === 'scheduled' ? 'Goes out ' + L.dateTime(cm.scheduledFor) + '. You can still edit it or send it now.' : 'Your changes save automatically.') + '</p></div><div class="row wrap"><button class="btn danger" data-act="del">Delete</button><button class="btn" data-act="schedule">Schedule</button><button class="btn primary" data-act="send">Send now</button></div></div>' +
      '<div class="split"><div class="card stack"><label class="field"><span>Campaign name (only your team sees this)</span><input class="input" id="cmName" value="' + e(cm.name) + '"></label><label class="field"><span>Send to list</span><select class="input" id="cmList">' + S().lists.map((l) => opt(l.id, l.name + ' (' + recipients(l.id).length + ')', cm.listId)).join('') + '</select></label><p class="small" id="cmCount"></p><label class="field"><span>Subject line</span><input class="input" id="cmSubj" value="' + e(cm.subject) + '" placeholder="e.g. {{first}}, your summer getaway is 20% off"></label><label class="field"><span>Message</span><textarea class="input" id="cmBody" style="min-height:220px">' + e(cm.body) + '</textarea></label><div class="row wrap"><button class="btn sm" data-ins="{{first}}">Insert first name</button>' + S().promos.filter((p) => p.active).map((p) => '<button class="btn sm" data-ins="' + e(p.code) + '">Insert ' + e(p.code) + '</button>').join('') + '</div></div>' +
      '<div><div class="small muted" style="margin-bottom:6px">Preview — how it looks for one person on the list</div><div class="email-preview" id="cmPrev"></div></div></div>';
    draw();
    view.oninput = (ev) => { const m = { cmName: 'name', cmSubj: 'subject', cmBody: 'body' }[ev.target.id]; if (m) { cm[m] = ev.target.value; L.save(); draw(); } };
    view.onchange = (ev) => { if (ev.target.id === 'cmList') { cm.listId = ev.target.value; L.save(); draw(); } };
    view.onclick = async (ev) => {
      const ins = ev.target.closest('[data-ins]'); if (ins) { const ta = $('#cmBody'); const p = ta.selectionStart || ta.value.length; ta.value = ta.value.slice(0, p) + ins.dataset.ins + ta.value.slice(p); cm.body = ta.value; L.save(); draw(); ta.focus(); return; }
      const b = ev.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'send') {
        if (!cm.subject.trim()) { L.toast('Add a subject line first', 'err'); return; }
        const n = recipients(cm.listId).length; if (!n) { L.toast('This list has no one who agreed to emails', 'err'); return; }
        if (await confirmBox('Send to ' + n + ' contacts?', 'Demo: emails are logged on each contact\'s timeline and results are simulated — nothing is really emailed.', 'Send now')) { L.sendCampaign(cm.id); L.toast('Campaign sent to ' + n + ' contacts', 'ok'); route(); }
      }
      if (b.dataset.act === 'schedule') modal({ title: 'Schedule this campaign', body: '<label class="field"><span>Send on</span><input class="input" type="datetime-local" name="when" value="' + new Date(Date.now() + 2 * DAY - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) + '"></label>', foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" data-ok>Schedule</button>', onMount: (m, close) => { m.querySelector('[data-ok]').onclick = () => { const v = m.querySelector('[name=when]').value; const t = new Date(v).getTime(); if (!t || t < Date.now()) { L.toast('Pick a time in the future', 'err'); return; } cm.status = 'scheduled'; cm.scheduledFor = t; L.save(); close(); L.toast('Scheduled for ' + L.dateTime(t), 'ok'); location.hash = '#/campaigns'; }; } });
      if (b.dataset.act === 'del') { if (await confirmBox('Delete this campaign?', 'This can\'t be undone.', 'Delete', true)) { S().campaigns = S().campaigns.filter((x) => x.id !== cm.id); L.save(); location.hash = '#/campaigns'; } }
    };
  }
  function campaignReport(view, cm) {
    const st = cm.stats || { sent: 0, opened: 0, clicked: 0, booked: 0, revenue: 0, unsub: 0 };
    const l = listOf(cm.listId);
    const recips = S().activities.filter((a) => a.campaignId === cm.id);
    const bar = (lbl, n) => '<div class="fr"><span>' + lbl + '</span><div class="bar"><i style="width:' + (st.sent ? Math.max(2, n / st.sent * 100) : 0) + '%"></i></div><span class="right"><b>' + n.toLocaleString() + '</b> <span class="tiny muted">' + pct(n, st.sent) + '</span></span></div>';
    view.innerHTML = '<div class="crumb"><a href="#/campaigns">Campaigns</a> / ' + e(cm.name) + '</div><div class="page-head"><div><h1>' + e(cm.name) + '</h1><p>Sent ' + L.dateTime(cm.sentAt) + ' to “' + e(l ? l.name : '—') + '” · <span class="badge sun">' + (st.simulated ? 'Simulated results' : 'Sample results') + '</span></p></div><button class="btn" data-act="dup">Copy as new campaign</button></div>' +
      '<div class="kpis"><div class="kpi"><div class="lbl">Sent</div><div class="val">' + st.sent + '</div></div><div class="kpi"><div class="lbl">Opened</div><div class="val">' + pct(st.opened, st.sent) + '</div></div><div class="kpi"><div class="lbl">Clicked</div><div class="val">' + pct(st.clicked, st.sent) + '</div></div><div class="kpi"><div class="lbl">Bookings</div><div class="val">' + st.booked + '</div></div><div class="kpi"><div class="lbl">Sales</div><div class="val">' + peso(st.revenue) + '</div></div><div class="kpi"><div class="lbl">Unsubscribed</div><div class="val">' + (st.unsub || 0) + '</div></div></div>' +
      '<div class="split"><div class="card"><h3>From inbox to booking</h3><div class="funnel">' + bar('Sent', st.sent) + bar('Opened', st.opened) + bar('Clicked', st.clicked) + bar('Booked', st.booked) + '</div><p class="small muted" style="margin-top:14px">In plain words: out of every 100 people, about ' + Math.round(st.sent ? st.opened / st.sent * 100 : 0) + ' opened the email and ' + Math.round(st.sent ? st.clicked / st.sent * 100 : 0) + ' clicked through.</p></div>' +
      '<div class="card"><h3>The email</h3><div class="email-preview"><div class="eh"><b>Subject:</b> ' + e(cm.subject) + '</div><div class="eb">' + e(cm.body) + '</div></div></div></div>' +
      '<div class="card" style="margin-top:18px"><h3>Recipients</h3>' + (recips.length ? '<div class="table-wrap"><table class="t"><thead><tr><th>Contact</th><th>Opened</th><th>Sent</th></tr></thead><tbody>' + recips.slice(0, 100).map((a) => { const c = contact(a.contactId); return '<tr><td>' + (c ? '<a href="#/contacts/' + c.id + '">' + e(cname(c)) + '</a>' : '—') + '</td><td>' + (a.opened ? '<span class="badge ok">Opened</span>' : '<span class="badge">Not yet</span>') + '</td><td class="small muted">' + L.dateTime(a.at) + '</td></tr>'; }).join('') + '</tbody></table></div>' + (recips.length > 100 ? '<p class="tiny muted">Showing the first 100.</p>' : '') : '<p class="muted">This is an older sample campaign — the per-person list is not kept. Campaigns you send now show every recipient here.</p>') + '</div>';
    view.onclick = (ev) => { if (ev.target.closest('[data-act=dup]')) { const n = { id: L.uid('cm'), name: cm.name + ' (copy)', subject: cm.subject, listId: cm.listId, body: cm.body, status: 'draft', by: L.staffMe().id, createdAt: Date.now() }; S().campaigns.unshift(n); L.save(); location.hash = '#/campaigns/' + n.id; } };
  }

  // =====================================================================
  // LISTS
  // =====================================================================
  function ruleSummary(r) {
    const p = [];
    if (r.lifecycle && r.lifecycle.length) p.push('stage is ' + r.lifecycle.map(lcName).join(' or '));
    if (r.tag) p.push('tagged “' + r.tag + '”');
    if (r.country) p.push('lives in ' + r.country);
    if (r.hasCompany) p.push('works at a company');
    if (r.inactiveDays) p.push('no booking in ' + r.inactiveDays + '+ days');
    if (r.minSpend) p.push('spent ' + peso(r.minSpend) + '+');
    if (r.marketingOnly) p.push('agreed to emails');
    return p.length ? 'People who ' + p.join(', ') : 'Everyone';
  }
  function listsPage(view, id) {
    if (id) return listEditor(view, id);
    view.innerHTML = '<div class="page-head"><div><h1>Lists</h1><p>Groups of contacts that update themselves. Use them for campaigns.</p></div><a class="btn primary" href="#/lists/new">' + icon('plus') + 'New list</a></div><div class="table-wrap"><table class="t"><thead><tr><th>List</th><th>Who is in it</th><th>People</th><th>Used in campaigns</th><th>Created</th></tr></thead><tbody>' +
      S().lists.map((l) => '<tr class="click" data-href="#/lists/' + l.id + '"><td><b>' + e(l.name) + '</b></td><td class="small">' + e(ruleSummary(l.rules)) + '</td><td>' + L.listMembers(l).length + '</td><td>' + S().campaigns.filter((c) => c.listId === l.id).length + '</td><td class="small muted">' + L.date(l.createdAt) + '</td></tr>').join('') + '</tbody></table></div>';
    view.onclick = (ev) => { const tr = ev.target.closest('tr[data-href]'); if (tr) location.hash = tr.dataset.href; };
  }
  function listEditor(view, id) {
    const isNew = id === 'new';
    const l = isNew ? { id: L.uid('l'), name: '', rules: {}, createdAt: Date.now() } : listOf(id);
    if (!l) { view.innerHTML = '<div class="empty"><h2>List not found</h2><a href="#/lists">Back</a></div>'; return; }
    const r = JSON.parse(JSON.stringify(l.rules || {}));
    const countries = Array.from(new Set(S().contacts.map((c) => c.country).filter(Boolean))).sort();
    view.innerHTML = '<div class="crumb"><a href="#/lists">Lists</a> / ' + e(l.name || 'New list') + '</div><div class="page-head"><div><h1>' + (isNew ? 'New list' : e(l.name)) + '</h1><p>Pick who belongs in this list. It updates itself as contacts change.</p></div><div class="row">' + (isNew ? '' : '<button class="btn danger" data-act="del">Delete</button>') + '<button class="btn primary" data-act="save">Save list</button></div></div>' +
      '<div class="split"><div class="card stack"><label class="field"><span>List name</span><input class="input" id="lName" value="' + e(l.name) + '" placeholder="e.g. Families who booked Boracay"></label>' +
      '<div class="field"><span class="small" style="font-weight:600;color:var(--ink-2)">Stage (any of)</span><div class="row wrap" style="margin-top:6px">' + D.LIFECYCLE.map((x) => '<label class="check"><input type="checkbox" data-lc="' + x.key + '"' + ((r.lifecycle || []).includes(x.key) ? ' checked' : '') + '> ' + x.name + '</label>').join('') + '</div></div>' +
      '<div class="grid-2"><label class="field"><span>Has tag</span><select class="input" id="lTag">' + opt('', 'Any', r.tag || '') + allTags().map((t) => opt(t, t, r.tag)).join('') + '</select></label><label class="field"><span>Country</span><select class="input" id="lCountry">' + opt('', 'Any', r.country || '') + countries.map((c) => opt(c, c, r.country)).join('') + '</select></label></div>' +
      '<div class="grid-2"><label class="field"><span>No booking in at least (days)</span><input class="input" id="lInactive" type="number" min="0" value="' + (r.inactiveDays || '') + '" placeholder="e.g. 60"></label><label class="field"><span>Spent at least (₱)</span><input class="input" id="lSpend" type="number" min="0" value="' + (r.minSpend || '') + '" placeholder="e.g. 10000"></label></div>' +
      '<label class="check"><input type="checkbox" id="lCompany"' + (r.hasCompany ? ' checked' : '') + '> Works at a company</label><label class="check"><input type="checkbox" id="lMkt"' + (r.marketingOnly ? ' checked' : '') + '> Only people who agreed to promo emails</label></div>' +
      '<div class="card"><div class="sentence" id="lSum"></div><h3 id="lCount"></h3><div id="lPrev"></div></div></div>';
    const read = () => {
      r.lifecycle = $$('[data-lc]', view).filter((x) => x.checked).map((x) => x.dataset.lc); if (!r.lifecycle.length) delete r.lifecycle;
      r.tag = $('#lTag').value || undefined; r.country = $('#lCountry').value || undefined;
      r.inactiveDays = Number($('#lInactive').value) || undefined; r.minSpend = Number($('#lSpend').value) || undefined;
      r.hasCompany = $('#lCompany').checked || undefined; r.marketingOnly = $('#lMkt').checked || undefined;
      Object.keys(r).forEach((k) => r[k] === undefined && delete r[k]);
    };
    const draw = () => { read(); const m = L.listMembers({ rules: r }); $('#lSum').textContent = ruleSummary(r); $('#lCount').textContent = m.length + ' people in this list right now'; $('#lPrev').innerHTML = m.length ? '<div class="table-wrap"><table class="t"><thead><tr><th>Name</th><th>Stage</th><th>Emails OK</th></tr></thead><tbody>' + m.slice(0, 10).map((c) => '<tr><td><a href="#/contacts/' + c.id + '">' + e(cname(c)) + '</a><div class="tiny muted">' + e(c.email) + '</div></td><td><span class="badge ' + (LC_BADGE[c.lifecycle] || '') + '">' + e(lcName(c.lifecycle)) + '</span></td><td>' + (c.marketing ? 'Yes' : 'No') + '</td></tr>').join('') + '</tbody></table></div>' + (m.length > 10 ? '<p class="tiny muted">Showing 10 of ' + m.length + '.</p>' : '') : '<p class="muted">No one matches yet. Try fewer rules.</p>'; };
    draw();
    view.onchange = draw; view.oninput = (ev) => { if (ev.target.id !== 'lName') draw(); };
    view.onclick = async (ev) => {
      const b = ev.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'save') { const name = $('#lName').value.trim(); if (!name) { L.toast('Give the list a name', 'err'); return; } read(); l.name = name; l.rules = r; if (isNew) S().lists.push(l); L.save(); L.toast('List saved', 'ok'); location.hash = '#/lists'; }
      if (b.dataset.act === 'del') { const used = S().campaigns.filter((c) => c.listId === l.id && c.status !== 'sent').length; if (await confirmBox('Delete “' + l.name + '”?', used ? used + ' unsent campaign(s) use this list — pick another list for them after.' : 'Contacts are not deleted, only the list.', 'Delete', true)) { S().lists = S().lists.filter((x) => x.id !== l.id); L.save(); location.hash = '#/lists'; } }
    };
  }

  // =====================================================================
  // FORMS
  // =====================================================================
  const fm = { tab: 'subs' };
  function formsPage(view, id) {
    if (id) return formRecord(view, id);
    view.innerHTML = '<div class="page-head"><div><h1>Forms</h1><p>Forms on the marketplace. Every answer becomes (or updates) a contact.</p></div></div><div class="kpis">' +
      S().forms.map((f) => { const n = S().submissions.filter((s) => s.formId === f.id); const wk = n.filter((s) => Date.now() - s.at < 30 * DAY).length; return '<a class="kpi" href="#/forms/' + f.id + '" style="color:inherit;text-decoration:none"><div class="spread"><div class="lbl">' + e(f.where) + '</div><span class="badge ' + (f.active ? 'ok' : '') + '">' + (f.active ? 'Live' : 'Off') + '</span></div><div style="font-weight:700;font-size:17px;margin-top:6px">' + e(f.name) + '</div><div class="val">' + n.length + '</div><div class="delta muted">answers · ' + wk + ' in the last 30 days · ' + f.fields.length + ' fields</div></a>'; }).join('') + '</div>';
  }
  function formRecord(view, id) {
    const f = S().forms.find((x) => x.id === id); if (!f) { view.innerHTML = '<div class="empty"><h2>Form not found</h2><a href="#/forms">Back</a></div>'; return; }
    const subs = S().submissions.filter((s) => s.formId === f.id).sort((a, b) => b.at - a.at);
    let fields = f.fields.map((x) => Object.assign({}, x));
    const tabs = [['subs', 'Answers (' + subs.length + ')'], ['fields', 'Edit fields'], ['preview', 'Preview']];
    const fieldsHTML = () => fields.map((x, i) => '<div class="frow"><div><input class="input" data-f="' + i + '" data-k="label" value="' + e(x.label) + '" aria-label="Field label"><div class="key">' + e(x.k) + '</div></div><select class="input" data-f="' + i + '" data-k="type" aria-label="Field type"' + (x.k === 'email' ? ' disabled' : '') + '>' + [['text', 'Short text'], ['textarea', 'Long text'], ['email', 'Email'], ['tel', 'Phone'], ['number', 'Number'], ['date', 'Date']].map((t) => opt(t[0], t[1], x.type)).join('') + '</select><label class="check"><input type="checkbox" data-f="' + i + '" data-k="req"' + (x.req ? ' checked' : '') + (x.k === 'email' ? ' disabled' : '') + '> Required</label><div class="mini-btns"><button type="button" data-up="' + i + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="Move up">↑</button><button type="button" data-down="' + i + '"' + (i === fields.length - 1 ? ' disabled' : '') + ' aria-label="Move down">↓</button><button type="button" data-rmf="' + i + '"' + (x.k === 'email' ? ' disabled title="Email is needed to create the contact"' : '') + ' aria-label="Remove field">×</button></div></div>').join('');
    let body = '';
    if (fm.tab === 'subs') {
      const cols = f.fields.filter((x) => !['email'].includes(x.k)).slice(0, 6);
      body = subs.length ? '<div class="row" style="justify-content:flex-end;margin-bottom:10px"><button class="btn sm" data-act="exp">' + icon('dl') + 'Export answers</button></div><div class="table-wrap"><table class="t"><thead><tr><th>When</th><th>Contact</th>' + cols.map((x) => '<th>' + e(x.label) + '</th>').join('') + '</tr></thead><tbody>' + subs.map((s) => { const c = contact(s.contactId); return '<tr><td class="small muted">' + L.dateTime(s.at) + '</td><td>' + (c ? '<a href="#/contacts/' + c.id + '">' + e(cname(c)) + '</a>' : e(s.data.email || '—')) + '<div class="tiny muted">' + e(s.data.email || '') + '</div></td>' + cols.map((x) => '<td class="small">' + e(s.data[x.k] == null ? '' : s.data[x.k]) + '</td>').join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">No answers yet.</div>';
    }
    if (fm.tab === 'fields') body = '<div class="card"><p class="muted">These are the questions guests see on the marketplace. Email is always required — it\'s how we match the answer to a contact.</p><div class="fields-ed" id="fEd">' + fieldsHTML() + '</div><div class="row wrap" style="margin-top:8px"><button class="btn sm" data-act="addf">+ Add question</button><span class="spacer grow"></span><label class="field" style="min-width:200px"><span>New people become</span><select class="input" id="fLc">' + D.LIFECYCLE.map((l) => opt(l.key, l.name, f.lifecycle)).join('') + '</select></label><button class="btn primary" data-act="savef">Save fields</button></div></div>';
    if (fm.tab === 'preview') body = '<div class="card" style="max-width:560px"><h3>' + e(f.name) + '</h3><div class="stack">' + f.fields.map((x) => '<label class="field"><span>' + e(x.label) + (x.req ? ' *' : '') + '</span>' + (x.type === 'textarea' ? '<textarea class="input" disabled></textarea>' : '<input class="input" type="' + e(x.type) + '" disabled>') + '</label>').join('') + '<button class="btn primary" disabled>Send</button></div><p class="tiny muted" style="margin-top:12px">Preview only. Try the live form on the marketplace.</p></div>';
    view.innerHTML = '<div class="crumb"><a href="#/forms">Forms</a> / ' + e(f.name) + '</div><div class="page-head"><div><h1>' + e(f.name) + '</h1><p>Shown on: ' + e(f.where) + ' · new people become “' + e(lcName(f.lifecycle)) + '”</p></div><label class="check"><span class="switch"><input type="checkbox" id="fActive"' + (f.active ? ' checked' : '') + ' aria-label="Form is live"><span></span></span> Live on the marketplace</label></div><div class="tabs">' + tabs.map((t) => '<button class="' + (fm.tab === t[0] ? 'on' : '') + '" data-ftab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' + body;
    const redrawFields = () => { const ed = $('#fEd'); if (ed) ed.innerHTML = fieldsHTML(); };
    view.oninput = (ev) => { const i = ev.target.dataset.f; if (i != null && ev.target.dataset.k === 'label') fields[i].label = ev.target.value; };
    view.onchange = (ev) => {
      if (ev.target.id === 'fActive') { f.active = ev.target.checked; L.save(); L.toast(f.active ? 'Form is live' : 'Form turned off', 'ok'); return; }
      const i = ev.target.dataset.f; if (i == null) return; const k = ev.target.dataset.k;
      if (k === 'req') fields[i].req = ev.target.checked; if (k === 'type') fields[i].type = ev.target.value;
    };
    view.onclick = (ev) => {
      const t = ev.target.closest('[data-ftab]'); if (t) { fm.tab = t.dataset.ftab; formRecord(view, id); return; }
      const up = ev.target.closest('[data-up]'); if (up) { const i = +up.dataset.up; [fields[i - 1], fields[i]] = [fields[i], fields[i - 1]]; redrawFields(); return; }
      const dn = ev.target.closest('[data-down]'); if (dn) { const i = +dn.dataset.down; [fields[i + 1], fields[i]] = [fields[i], fields[i + 1]]; redrawFields(); return; }
      const rm = ev.target.closest('[data-rmf]'); if (rm) { fields.splice(+rm.dataset.rmf, 1); redrawFields(); return; }
      const b = ev.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'addf') { let k = 'q' + (fields.length + 1); while (fields.some((x) => x.k === k)) k += 'x'; fields.push({ k, label: 'New question', type: 'text', req: false }); redrawFields(); }
      if (b.dataset.act === 'savef') { if (fields.some((x) => !x.label.trim())) { L.toast('Every question needs a label', 'err'); return; } f.fields = fields.map((x) => ({ k: x.k, label: x.label.trim(), type: x.type, req: !!x.req })); f.lifecycle = $('#fLc').value; L.save(); L.toast('Saved — the marketplace form is updated', 'ok'); formRecord(view, id); }
      if (b.dataset.act === 'exp') downloadCSV('lakbay-' + f.id + '-answers.csv', [['Submitted'].concat(f.fields.map((x) => x.label))].concat(subs.map((s) => [L.dateTime(s.at)].concat(f.fields.map((x) => s.data[x.k] == null ? '' : s.data[x.k])))));
    };
  }

  // =====================================================================
  // WORKFLOWS
  // =====================================================================
  const TRIGGERS = [['booking.created', 'Someone books'], ['booking.cancelled', 'A booking is cancelled'], ['form.submitted', 'A form is sent'], ['ticket.created', 'A support ticket comes in'], ['review.created', 'A review is posted'], ['signup', 'Someone creates an account'], ['deal.won', 'A deal is won']];
  const COND_FIELDS = { 'booking.created': [['total', 'Booking total (₱)'], ['country', 'Country of the activity']], 'booking.cancelled': [['total', 'Refund amount (₱)']], 'form.submitted': [['formId', 'Which form']], 'ticket.created': [], 'review.created': [['rating', 'Star rating']], signup: [], 'deal.won': [['total', 'Deal amount (₱)']] };
  const ACTIONS = [['email', 'Send an email'], ['task', 'Create a task'], ['tag', 'Add a tag'], ['lifecycle', 'Change stage'], ['deal', 'Create a deal'], ['notify', 'Alert the team'], ['points', 'Give reward points'], ['owner', 'Assign an owner']];
  const OPS = [['>=', 'is at least'], ['<=', 'is at most'], ['=', 'is'], ['!=', 'is not']];
  function wfSentence(w) {
    const trig = { 'booking.created': 'When someone books', 'booking.cancelled': 'When a booking is cancelled', 'form.submitted': 'When a form is sent', 'ticket.created': 'When a support ticket comes in', 'review.created': 'When a review is posted', signup: 'When someone creates an account', 'deal.won': 'When a deal is won' }[w.trigger] || 'When something happens';
    const conds = (w.conditions || []).map((c) => { const f = (COND_FIELDS[w.trigger] || []).find((x) => x[0] === c.field); const val = c.field === 'formId' ? '“' + ((S().forms.find((x) => x.id === c.value) || {}).name || c.value) + '”' : c.field === 'total' ? peso(c.value) : c.field === 'rating' ? c.value + ' stars' : c.value; return (f ? f[1].replace(/ \(₱\)/, '').toLowerCase() : c.field) + ' ' + (OPS.find((o) => o[0] === c.op) || ['', c.op])[1] + ' ' + val; });
    const acts = (w.actions || []).map((a) => {
      if (a.type === 'email') return 'send the “' + ((D.EMAIL_TEMPLATES[a.template] || {}).name || 'email') + '” email';
      if (a.type === 'task') return 'create the task “' + (a.title || '…') + '” for ' + staffName(a.owner);
      if (a.type === 'tag') return 'tag them “' + (a.value || '…') + '”';
      if (a.type === 'lifecycle') return 'mark them as ' + lcName(a.value);
      if (a.type === 'deal') return 'open a deal in “' + stageName(a.stage || 'new') + '”';
      if (a.type === 'notify') return 'alert the team';
      if (a.type === 'points') return 'give ' + (a.value || 0) + ' points';
      if (a.type === 'owner') return 'assign them to ' + staffName(a.value);
      return a.type;
    });
    const join = (arr) => arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];
    return trig + (conds.length ? ' and ' + join(conds) : '') + ', ' + (acts.length ? join(acts) : 'do nothing yet') + '.';
  }
  function workflowsPage(view, id) {
    if (id) return workflowEditor(view, id);
    const runs = S().workflowRuns.slice(0, 15);
    view.innerHTML = '<div class="page-head"><div><h1>Workflows</h1><p>Automatic follow-ups that run by themselves when something happens.</p></div><a class="btn primary" href="#/workflows/new">' + icon('plus') + 'New workflow</a></div>' +
      '<div class="table-wrap"><table class="t"><thead><tr><th style="width:60px">On</th><th>Workflow</th><th>Times ran</th><th>Last ran</th><th></th></tr></thead><tbody>' +
      S().workflows.map((w) => '<tr><td><label class="switch"><input type="checkbox" data-wf="' + w.id + '"' + (w.enabled ? ' checked' : '') + ' aria-label="Turn on ' + e(w.name) + '"><span></span></label></td><td><b>' + e(w.name) + '</b><div class="small muted">' + e(wfSentence(w)) + '</div></td><td>' + (w.runs || 0).toLocaleString() + '</td><td class="small muted">' + (w.lastRun ? ago(w.lastRun) : '—') + '</td><td><a class="btn sm" href="#/workflows/' + w.id + '">Edit</a></td></tr>').join('') + '</tbody></table></div>' +
      '<div class="card" style="margin-top:18px"><h3>Recent runs</h3>' + (runs.length ? '<ul class="feed">' + runs.map((r) => { const c = contact(r.contactId); return '<li><span class="ic workflow">' + icon('bolt') + '</span><div class="grow"><div><b>' + e(r.name) + '</b>' + (c ? ' for <a href="#/contacts/' + c.id + '">' + e(cname(c)) + '</a>' : '') + '</div><div class="meta">' + e(r.steps.join(' · ') || 'No steps') + ' · ' + ago(r.at) + '</div></div></li>'; }).join('') + '</ul>' : '<p class="muted">No runs yet in this session. Make a booking or send a form on the marketplace and watch this list.</p>') + '</div>';
    view.onchange = (ev) => { const id2 = ev.target.dataset.wf; if (id2) { const w = S().workflows.find((x) => x.id === id2); w.enabled = ev.target.checked; L.save(); L.toast(w.enabled ? '“' + w.name + '” is on' : '“' + w.name + '” is off', 'ok'); } };
  }
  function workflowEditor(view, id) {
    const isNew = id === 'new';
    const orig = isNew ? null : S().workflows.find((x) => x.id === id);
    if (!isNew && !orig) { view.innerHTML = '<div class="empty"><h2>Workflow not found</h2><a href="#/workflows">Back</a></div>'; return; }
    const w = orig ? JSON.parse(JSON.stringify(orig)) : { id: L.uid('w'), name: '', trigger: 'booking.created', conditions: [], actions: [{ type: 'email', template: 'booking_confirm' }], enabled: true, runs: 0 };
    const actionCfg = (a, i) => {
      const k = (key, html) => '<label class="field"><span>' + key + '</span>' + html + '</label>';
      if (a.type === 'email') return k('Email', '<select class="input" data-a="' + i + '" data-k="template">' + Object.entries(D.EMAIL_TEMPLATES).map(([key, t]) => opt(key, t.name, a.template)).join('') + '</select>');
      if (a.type === 'task') return '<div class="grid-3">' + k('Task', '<input class="input" data-a="' + i + '" data-k="title" value="' + e(a.title || '') + '">') + k('For', '<select class="input" data-a="' + i + '" data-k="owner">' + S().staff.map((s) => opt(s.id, s.short, a.owner)).join('') + '</select>') + k('Due in (days)', '<input class="input" type="number" min="0" data-a="' + i + '" data-k="dueDays" value="' + (a.dueDays || 0) + '">') + '</div>';
      if (a.type === 'tag') return k('Tag', '<input class="input" data-a="' + i + '" data-k="value" value="' + e(a.value || '') + '">');
      if (a.type === 'lifecycle') return k('New stage', '<select class="input" data-a="' + i + '" data-k="value">' + D.LIFECYCLE.map((l) => opt(l.key, l.name, a.value)).join('') + '</select>');
      if (a.type === 'deal') return k('Start the deal in', '<select class="input" data-a="' + i + '" data-k="stage">' + D.STAGES.filter((s) => s.key !== 'lost' && s.key !== 'won').map((s) => opt(s.key, s.name, a.stage)).join('') + '</select>');
      if (a.type === 'notify') return k('Alert text', '<input class="input" data-a="' + i + '" data-k="text" value="' + e(a.text || '') + '">');
      if (a.type === 'points') return k('Points', '<input class="input" type="number" min="1" data-a="' + i + '" data-k="value" value="' + (a.value || 50) + '">');
      if (a.type === 'owner') return k('Owner', '<select class="input" data-a="' + i + '" data-k="value">' + S().staff.map((s) => opt(s.id, s.short, a.value)).join('') + '</select>');
      return '';
    };
    const condRow = (c, i) => { const fields = COND_FIELDS[w.trigger] || []; let valHTML; if (c.field === 'formId') valHTML = '<select class="input" data-c="' + i + '" data-k="value">' + S().forms.map((f) => opt(f.id, f.name, c.value)).join('') + '</select>'; else if (c.field === 'country') valHTML = '<select class="input" data-c="' + i + '" data-k="value">' + Array.from(new Set(D.DESTINATIONS.map((d) => d.country))).map((x) => opt(x, x, c.value)).join('') + '</select>'; else valHTML = '<input class="input" type="number" data-c="' + i + '" data-k="value" value="' + e(c.value) + '">'; return '<div class="row" style="margin-top:8px;flex-wrap:wrap"><select class="input" style="width:auto" data-c="' + i + '" data-k="field">' + fields.map((f) => opt(f[0], f[1], c.field)).join('') + '</select><select class="input" style="width:auto" data-c="' + i + '" data-k="op">' + OPS.filter((o) => c.field === 'formId' || c.field === 'country' ? ['=', '!='].includes(o[0]) : true).map((o) => opt(o[0], o[1], c.op)).join('') + '</select><div style="min-width:140px;flex:1">' + valHTML + '</div><button class="btn ghost sm" data-rmc="' + i + '" aria-label="Remove condition">×</button></div>'; };
    const draw = () => {
      const runs = S().workflowRuns.filter((r) => r.workflowId === w.id).slice(0, 10);
      view.innerHTML = '<div class="crumb"><a href="#/workflows">Workflows</a> / ' + e(w.name || 'New workflow') + '</div><div class="page-head"><div><h1>' + (isNew ? 'New workflow' : e(w.name)) + '</h1><p>Build it top to bottom: what starts it, then each step.</p></div><div class="row wrap">' + (isNew ? '' : '<button class="btn danger" data-act="del">Delete</button>') + '<label class="check"><span class="switch"><input type="checkbox" id="wOn"' + (w.enabled ? ' checked' : '') + ' aria-label="Workflow on"><span></span></span> On</label><button class="btn primary" data-act="save">Save workflow</button></div></div>' +
        '<div class="sentence">' + e(wfSentence(w)) + '</div>' +
        '<label class="field" style="max-width:640px;margin-bottom:16px"><span>Workflow name</span><input class="input" id="wName" value="' + e(w.name) + '" placeholder="e.g. Thank big spenders"></label>' +
        '<div class="flow"><div class="step trigger"><div class="lbl">Starts when</div><select class="input" id="wTrig">' + TRIGGERS.map((t) => opt(t[0], t[1], w.trigger)).join('') + '</select>' +
        ((COND_FIELDS[w.trigger] || []).length ? '<div style="margin-top:10px"><div class="small muted">Only if… (optional)</div>' + w.conditions.map(condRow).join('') + '<button class="btn sm" style="margin-top:8px" data-act="addc">+ Add a condition</button></div>' : '') + '</div>' +
        w.actions.map((a, i) => '<div class="arrow"></div><div class="step"><div class="lbl"><span>Step ' + (i + 1) + '</span><span class="mini-btns"><button type="button" data-aup="' + i + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="Move step up">↑</button><button type="button" data-adown="' + i + '"' + (i === w.actions.length - 1 ? ' disabled' : '') + ' aria-label="Move step down">↓</button><button type="button" data-arm="' + i + '" aria-label="Remove step">×</button></span></div><select class="input" data-a="' + i + '" data-k="type" style="margin-bottom:8px" aria-label="Step type">' + ACTIONS.map((x) => opt(x[0], x[1], a.type)).join('') + '</select>' + actionCfg(a, i) + '</div>').join('') +
        '<div class="arrow"></div><button class="btn" data-act="adda">+ Add a step</button></div>' +
        '<div class="card" style="margin-top:22px;max-width:640px"><h3>Run history</h3>' + (runs.length ? '<ul class="feed">' + runs.map((r) => { const c = contact(r.contactId); return '<li><span class="ic workflow">' + icon('bolt') + '</span><div class="grow"><div>' + (c ? '<a href="#/contacts/' + c.id + '">' + e(cname(c)) + '</a>' : 'Someone') + '</div><div class="meta">' + e(r.steps.join(' · ')) + ' · ' + ago(r.at) + '</div></div></li>'; }).join('') + '</ul>' : '<p class="muted">' + (w.runs ? 'Ran ' + w.runs.toLocaleString() + ' times before (sample history). New runs show up here.' : 'Hasn\'t run yet.') + '</p>') + '</div>';
    };
    draw();
    const sentence = () => { const s = $('.sentence', view); if (s) s.textContent = wfSentence(w); };
    view.oninput = (ev) => {
      if (ev.target.id === 'wName') { w.name = ev.target.value; return; }
      const ai = ev.target.dataset.a; if (ai != null && ev.target.dataset.k !== 'type' && ev.target.tagName === 'INPUT') { w.actions[ai][ev.target.dataset.k] = ev.target.type === 'number' ? Number(ev.target.value) : ev.target.value; sentence(); }
      const ci = ev.target.dataset.c; if (ci != null && ev.target.tagName === 'INPUT') { w.conditions[ci].value = ev.target.value; sentence(); }
    };
    view.onchange = (ev) => {
      const t = ev.target;
      if (t.id === 'wOn') { w.enabled = t.checked; return; }
      if (t.id === 'wTrig') { w.trigger = t.value; w.conditions = []; draw(); return; }
      const ai = t.dataset.a; if (ai != null) { if (t.dataset.k === 'type') { const defaults = { email: { template: 'welcome' }, task: { title: 'Follow up', owner: L.staffMe().id, dueDays: 1 }, tag: { value: 'VIP' }, lifecycle: { value: 'customer' }, deal: { stage: 'new' }, notify: { text: 'Heads up' }, points: { value: 50 }, owner: { value: 'u2' } }; w.actions[ai] = Object.assign({ type: t.value }, defaults[t.value]); draw(); } else if (t.tagName === 'SELECT') { w.actions[ai][t.dataset.k] = t.value; sentence(); } return; }
      const ci = t.dataset.c; if (ci != null && t.tagName === 'SELECT') { w.conditions[ci][t.dataset.k] = t.value; if (t.dataset.k === 'field') { w.conditions[ci].op = '='; w.conditions[ci].value = t.value === 'formId' ? S().forms[0].id : t.value === 'country' ? 'Japan' : 0; draw(); } else sentence(); }
    };
    view.onclick = async (ev) => {
      const g = (a) => ev.target.closest('[' + a + ']');
      let x;
      if ((x = g('data-aup'))) { const i = +x.dataset.aup; [w.actions[i - 1], w.actions[i]] = [w.actions[i], w.actions[i - 1]]; draw(); return; }
      if ((x = g('data-adown'))) { const i = +x.dataset.adown; [w.actions[i + 1], w.actions[i]] = [w.actions[i], w.actions[i + 1]]; draw(); return; }
      if ((x = g('data-arm'))) { w.actions.splice(+x.dataset.arm, 1); draw(); return; }
      if ((x = g('data-rmc'))) { w.conditions.splice(+x.dataset.rmc, 1); draw(); return; }
      const b = g('data-act'); if (!b) return;
      if (b.dataset.act === 'adda') { w.actions.push({ type: 'task', title: 'Follow up', owner: L.staffMe().id, dueDays: 1 }); draw(); }
      if (b.dataset.act === 'addc') { const f = COND_FIELDS[w.trigger][0]; w.conditions.push({ field: f[0], op: f[0] === 'formId' || f[0] === 'country' ? '=' : '>=', value: f[0] === 'formId' ? S().forms[0].id : f[0] === 'country' ? 'Japan' : f[0] === 'rating' ? 3 : 10000 }); draw(); }
      if (b.dataset.act === 'save') {
        w.name = ($('#wName').value || '').trim(); if (!w.name) { L.toast('Give the workflow a name', 'err'); $('#wName').focus(); return; }
        if (!w.actions.length) { L.toast('Add at least one step', 'err'); return; }
        if (w.actions.some((a) => a.type === 'task' && !String(a.title || '').trim())) { L.toast('Every task step needs a title', 'err'); return; }
        w.conditions = w.conditions.map((c) => Object.assign({}, c, { value: ['total', 'rating'].includes(c.field) ? Number(c.value) || 0 : c.value }));
        if (orig) Object.assign(orig, w); else S().workflows.push(w);
        L.save(); L.toast('Workflow saved', 'ok'); location.hash = '#/workflows';
      }
      if (b.dataset.act === 'del') { if (await confirmBox('Delete “' + w.name + '”?', 'It will stop running. Past runs stay in contact timelines.', 'Delete', true)) { S().workflows = S().workflows.filter((y) => y.id !== w.id); L.save(); location.hash = '#/workflows'; } }
    };
  }

  // =====================================================================
  // REPORTS
  // =====================================================================
  const rp = { days: 90 };
  function reportsPage(view) {
    const now = Date.now(); const from = now - rp.days * DAY;
    const orders = S().orders.filter((o) => o.createdAt >= from);
    const prev = S().orders.filter((o) => o.createdAt >= from - rp.days * DAY && o.createdAt < from);
    const rev = orders.reduce((s, o) => s + orderRevenue(o), 0), prevRev = prev.reduce((s, o) => s + orderRevenue(o), 0);
    const items = orders.flatMap((o) => o.items);
    const cancelled = items.filter((x) => x.status === 'cancelled').length;
    const newC = S().contacts.filter((c) => c.createdAt >= from);
    const delta = (a, b) => { if (!b) return ''; const d = Math.round((a - b) / b * 100); return '<div class="delta ' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '▲ ' : '▼ ') + Math.abs(d) + '% vs previous ' + rp.days + ' days</div>'; };
    // time buckets
    const buckets = []; const unit = rp.days <= 30 ? 'week' : 'month';
    if (unit === 'week') { for (let i = Math.ceil(rp.days / 7) - 1; i >= 0; i--) { const end = now - i * 7 * DAY, start = end - 7 * DAY; buckets.push([new Date(start + DAY).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }), start, end]); } }
    else { const d = new Date(from); d.setDate(1); d.setHours(0, 0, 0, 0); while (d.getTime() < now) { const s = d.getTime(); d.setMonth(d.getMonth() + 1); buckets.push([new Date(s).toLocaleDateString('en-PH', { month: 'short', year: '2-digit' }), Math.max(s, from), d.getTime()]); } }
    const revData = buckets.map((b) => orders.filter((o) => o.createdAt >= b[1] && o.createdAt < b[2]).reduce((s, o) => s + orderRevenue(o), 0));
    // by category / product / destination
    const byCat = {}, byProd = {}, byDest = {};
    items.filter((x) => x.status !== 'cancelled').forEach((x) => { const p = L.product(x.productId); if (!p) return; byCat[p.cat] = (byCat[p.cat] || 0) + 1; byProd[p.id] = byProd[p.id] || { n: 0, rev: 0 }; byProd[p.id].n++; byProd[p.id].rev += x.total; const dn = (L.dest(p.dest) || {}).name || p.dest; byDest[dn] = byDest[dn] || { n: 0, rev: 0 }; byDest[dn].n++; byDest[dn].rev += x.total; });
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    const topP = Object.entries(byProd).sort((a, b) => b[1].rev - a[1].rev).slice(0, 8);
    const topD = Object.entries(byDest).sort((a, b) => b[1].rev - a[1].rev).slice(0, 8);
    const maxD = topD.length ? topD[0][1].rev : 1;
    // sources
    const src = {}; newC.forEach((c) => { src[c.source] = src[c.source] || { n: 0, cust: 0 }; src[c.source].n++; if (['customer', 'repeat'].includes(c.lifecycle)) src[c.source].cust++; });
    const srcRows = Object.entries(src).sort((a, b) => b[1].n - a[1].n);
    // lifecycle funnel (all contacts)
    const lcCount = D.LIFECYCLE.map((l) => [l.name, S().contacts.filter((c) => c.lifecycle === l.key).length]);
    const maxLc = Math.max.apply(null, lcCount.map((x) => x[1]).concat([1]));
    // pipeline
    const pipe = D.STAGES.map((s) => { const dd = S().deals.filter((d) => d.stage === s.key); return [s.name, dd.length, dd.reduce((a, d) => a + d.amount, 0)]; });
    const maxPipe = Math.max.apply(null, pipe.map((x) => x[2]).concat([1]));
    const lostR = {}; S().deals.filter((d) => d.stage === 'lost' && d.lostReason).forEach((d) => { const k = d.lostReason.split(' — ')[0]; lostR[k] = (lostR[k] || 0) + 1; });
    // tickets
    const tks = S().tickets.filter((t) => t.createdAt >= from); const rep = tks.filter((t) => t.firstReplyAt); const avgFirst = rep.length ? rep.reduce((s, t) => s + (t.firstReplyAt - t.createdAt), 0) / rep.length / 3600000 : 0;
    const cs2 = tks.filter((t) => t.csat); const csat = cs2.length ? (cs2.reduce((s, t) => s + t.csat, 0) / cs2.length).toFixed(1) : '—';
    const cms = S().campaigns.filter((c) => c.status === 'sent' && c.stats && c.sentAt >= from);
    view.innerHTML = '<div class="page-head"><div><h1>Reports</h1><p>How the business is doing, in one page.</p></div><div class="row wrap"><select class="input" id="rDays" aria-label="Time range" style="width:auto">' + [[30, 'Last 30 days'], [90, 'Last 90 days'], [180, 'Last 6 months']].map((r) => opt(r[0], r[1], rp.days)).join('') + '</select><button class="btn" data-act="csv">' + icon('dl') + 'Export bookings</button></div></div>' +
      '<div class="kpis"><div class="kpi"><div class="lbl">Money earned</div><div class="val">' + peso(rev) + '</div>' + delta(rev, prevRev) + '</div><div class="kpi"><div class="lbl">Bookings</div><div class="val">' + orders.length + '</div>' + delta(orders.length, prev.length) + '</div><div class="kpi"><div class="lbl">Average booking</div><div class="val">' + peso(orders.length ? rev / orders.length : 0) + '</div></div><div class="kpi"><div class="lbl">New contacts</div><div class="val">' + newC.length + '</div></div><div class="kpi"><div class="lbl">Cancelled</div><div class="val">' + pct(cancelled, items.length) + '</div><div class="delta muted">of activities booked</div></div></div>' +
      '<div class="grid-main"><div class="card"><h3>Money earned by ' + unit + '</h3><div class="chart-box"><canvas id="rRev" aria-label="Money earned by ' + unit + '"></canvas></div></div><div class="card"><h3>Bookings by category</h3><div class="chart-box"><canvas id="rCat" aria-label="Bookings by category"></canvas></div></div></div>' +
      '<div class="split" style="margin-top:18px"><div class="card"><h3>Top activities</h3><div class="table-wrap"><table class="t"><thead><tr><th>Activity</th><th>Booked</th><th class="right">Earned</th></tr></thead><tbody>' + topP.map(([id, v]) => '<tr><td class="small">' + e((L.product(id) || {}).title || id) + '</td><td>' + v.n + '</td><td class="right">' + peso(v.rev) + '</td></tr>').join('') + '</tbody></table></div></div>' +
      '<div class="card"><h3>Top destinations</h3>' + topD.map(([n, v]) => '<div class="hbar"><span>' + e(n) + '</span><div class="bar"><i style="width:' + (v.rev / maxD * 100) + '%"></i></div><span class="right small">' + peso(v.rev) + '</span></div>').join('') + '</div></div>' +
      '<div class="split" style="margin-top:18px"><div class="card"><h3>Where new contacts came from</h3><div class="table-wrap"><table class="t"><thead><tr><th>Source</th><th>New contacts</th><th>Became customers</th></tr></thead><tbody>' + srcRows.map(([s, v]) => '<tr><td>' + e(s) + '</td><td>' + v.n + '</td><td>' + v.cust + ' <span class="tiny muted">(' + pct(v.cust, v.n) + ')</span></td></tr>').join('') + '</tbody></table></div></div>' +
      '<div class="card"><h3>Contacts by stage</h3>' + lcCount.map(([n, v]) => '<div class="hbar"><span>' + e(n) + '</span><div class="bar"><i style="width:' + (v / maxLc * 100) + '%;background:' + CH.gold + '"></i></div><span class="right small">' + v + '</span></div>').join('') + '</div></div>' +
      '<div class="split" style="margin-top:18px"><div class="card"><h3>Group deals by stage</h3>' + pipe.map(([n, c, v]) => '<div class="hbar"><span>' + e(n) + ' <span class="tiny muted">(' + c + ')</span></span><div class="bar"><i style="width:' + (v / maxPipe * 100) + '%;background:' + (n.startsWith('Lost') ? CH.coral : n.startsWith('Booked') ? '#1f8a4c' : CH.teal) + '"></i></div><span class="right small">' + peso(v) + '</span></div>').join('') + (Object.keys(lostR).length ? '<p class="small muted" style="margin-top:10px">Why deals were lost: ' + Object.entries(lostR).sort((a, b) => b[1] - a[1]).map(([k, v]) => e(k) + ' (' + v + ')').join(', ') + '</p>' : '') + '</div>' +
      '<div class="card"><h3>Customer support</h3><div class="ltv"><div><b>' + tks.length + '</b><small>Tickets</small></div><div><b>' + (avgFirst < 1 ? Math.round(avgFirst * 60) + 'm' : avgFirst.toFixed(1) + 'h') + '</b><small>Avg first reply</small></div><div><b>' + csat + '</b><small>Satisfaction / 5</small></div></div><p class="small muted" style="margin:12px 0 0">' + tks.filter((t) => t.status !== 'Closed').length + ' still open · ' + tks.filter((t) => !t.firstReplyAt && t.status !== 'Closed').length + ' waiting for a first reply.</p></div></div>' +
      '<div class="card" style="margin-top:18px"><h3>Email campaigns</h3>' + (cms.length ? '<div class="table-wrap"><table class="t"><thead><tr><th>Campaign</th><th>Sent</th><th>Opened</th><th>Clicked</th><th>Bookings</th><th class="right">Sales</th></tr></thead><tbody>' + cms.map((c) => '<tr><td>' + e(c.name) + '</td><td>' + c.stats.sent + '</td><td>' + pct(c.stats.opened, c.stats.sent) + '</td><td>' + pct(c.stats.clicked, c.stats.sent) + '</td><td>' + c.stats.booked + '</td><td class="right">' + peso(c.stats.revenue) + '</td></tr>').join('') + '</tbody></table></div><p class="tiny muted">Campaign results are sample / simulated.</p>' : '<p class="muted">No campaigns sent in this period.</p>') + '</div>';
    barChart('rRev', buckets.map((b) => b[0]), [{ label: 'Earned', data: revData }], true);
    doughnut('rCat', cats.map((c) => (L.cat(c[0]) || {}).name || c[0]), cats.map((c) => c[1]));
    view.onchange = (ev) => { if (ev.target.id === 'rDays') { rp.days = Number(ev.target.value); route(); } };
    view.onclick = (ev) => { if (ev.target.closest('[data-act=csv]')) downloadCSV('lakbay-report-' + rp.days + 'd.csv', [['Ref', 'Booked', 'Guest', 'Activities', 'Category', 'Destination', 'Total', 'Earned after refunds', 'Payment', 'Promo', 'Status']].concat(orders.map((o) => { const p = L.product(o.items[0].productId) || {}; return [o.ref, L.iso(o.createdAt), o.guest.name, o.items.map((x) => x.title).join(' + '), (L.cat(p.cat) || {}).name || '', (L.dest(p.dest) || {}).name || '', o.total, orderRevenue(o), o.payment, o.promo || '', O_LABEL[oStatus(o)][0]]; }))); };
  }

  // =====================================================================
  // SETTINGS
  // =====================================================================
  function settingsPage(view) {
    view.innerHTML = '<div class="page-head"><div><h1>Settings</h1><p>Your team and the demo data.</p></div></div>' +
      '<div class="card"><h3>Team & what each role can see</h3><div class="table-wrap"><table class="t"><thead><tr><th>Name</th><th>Role</th><th>Email</th><th>Can open</th></tr></thead><tbody>' + S().staff.map((s) => '<tr><td><div class="name-cell"><span class="avatar">' + e(L.initials(s.name)) + '</span><b>' + e(s.name) + '</b></div></td><td><span class="badge brand">' + e(s.role) + '</span></td><td class="small">' + e(s.email) + '</td><td class="small">' + e(ROLE_DESC[s.role]) + '</td></tr>').join('') + '</tbody></table></div></div>' +
      '<div class="split" style="margin-top:18px"><div class="card"><h3>About this demo</h3><p>Lakbay Desk and the Lakbay marketplace share one set of <b>sample data</b> saved in this browser only. Bookings, forms and chats made on the marketplace appear here right away — even in another tab.</p><p class="small muted">No real emails, payments or messages are sent. Photos are from Wikimedia Commons (credits on the marketplace).</p></div>' +
      '<div class="card"><h3>Start over</h3><p>Put back the original sample data. Everything you added or changed in this browser is removed.</p><button class="btn danger" data-act="reset">Reset demo data</button></div></div>';
    view.onclick = async (ev) => { if (ev.target.closest('[data-act=reset]')) { if (await confirmBox('Reset all demo data?', 'This removes every change made in this browser and loads fresh sample data. You will need to sign in again.', 'Reset', true)) { L.reset(); shellBuilt = false; renderLogin(); location.hash = ''; L.toast('Demo data reset', 'ok'); } } };
  }

  const PAGES = { home: homePage, contacts: contactsPage, companies: companiesPage, deals: dealsPage, tasks: tasksPage, tickets: ticketsPage, bookings: bookingsPage, products: productsPage, promos: promosPage, campaigns: campaignsPage, lists: listsPage, forms: formsPage, workflows: workflowsPage, reports: reportsPage, settings: settingsPage };

  lastRoute = location.hash;
  route();
})();
