/* Lakbay marketplace — customer side. Uses window.L (js/store.js). */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = L.esc, D = L.D;
  const app = $('#app');

  // ---------- small storage helpers (per-viewer conveniences) ----------
  function lsGet(k, def) { try { const v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }

  let cur = lsGet('lakbay.cur', 'PHP');
  const RATE = 58;
  function money(n) {
    n = Number(n) || 0;
    if (cur === 'USD') { const u = n / RATE; return '$' + (u < 100 ? u.toFixed(2) : Math.round(u).toLocaleString('en-US')); }
    return L.peso(n);
  }
  function shortMoney(n) {
    if (cur === 'USD') return '$' + Math.round(n / RATE);
    return n >= 1000 ? '₱' + (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace(/\.0$/, '') + 'k' : '₱' + n;
  }
  const kfmt = (n) => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'K+' : String(n);

  // ---------- icons ----------
  const sv = (p, extra) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + p + '</svg>';
  const I = {
    search: sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    heart: sv('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>'),
    cart: sv('<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/>'),
    user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    home: sv('<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/>'),
    ticket: sv('<path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 1 0-4V6H3z"/><path d="M14 6v12" stroke-dasharray="2 2"/>'),
    map: sv('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'),
    wave: sv('<path d="M2 12c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0"/><path d="M2 17c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0"/><path d="M12 3v5"/>'),
    food: sv('<path d="M4 3v8a3 3 0 0 0 6 0V3M7 3v18"/><path d="M17 3c-2 2-2 7 0 9v9"/>'),
    peak: sv('<path d="m3 20 6-10 4 6 3-4 5 8z"/>'),
    leaf: sv('<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>'),
    car: sv('<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="13" r=".8"/><circle cx="16.5" cy="13" r=".8"/>'),
    signal: sv('<path d="M4 20v-3M9 20v-7M14 20V9M19 20V4"/>'),
    check: sv('<path d="m5 12 5 5 9-10"/>'),
    x: sv('<path d="M6 6l12 12M18 6 6 18"/>'),
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="14" height="14"><path d="m12 2 3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z"/></svg>',
    bolt: sv('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
    shield: sv('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
    clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    pin: sv('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    chat: sv('<path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-5.6A8 8 0 1 1 21 12z"/>'),
    gift: sv('<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13M3 12h18"/><path d="M12 8S10 3 7.5 4 9 8 12 8zm0 0s2-5 4.5-4S15 8 12 8z"/>'),
    phone: sv('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>'),
    users: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14a5 5 0 0 1 6 6"/>'),
    help: sv('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>'),
    print: sv('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'),
    filter: sv('<path d="M3 5h18M6 12h12M10 19h4"/>'),
    chev: sv('<path d="m9 6 6 6-6 6"/>'),
    globe: sv('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
    logo: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 22c4-2.2 7-2.2 10 0s6 2.2 12 0" stroke="#f2a541" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="21" cy="11" r="4.5" fill="#f2a541"/></svg>'
  };
  const stars = (r) => { let s = ''; for (let i = 1; i <= 5; i++) s += '<span style="opacity:' + (i <= Math.round(r) ? 1 : .25) + '">' + I.star + '</span>'; return '<span class="stars" aria-label="' + r + ' out of 5 stars">' + s + '</span>'; };

  // ---------- routing ----------
  function parseHash() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean);
    const q = {}; new URLSearchParams(qs || '').forEach((v, k) => { q[k] = v; });
    return { path, parts, q };
  }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  window.addEventListener('hashchange', () => { menuOpen = false; renderHeader(); render(); window.scrollTo(0, 0); });

  // ---------- shared helpers ----------
  const user = () => L.me();
  const contactOf = (u) => u ? L.state.contacts.find((c) => c.id === u.contactId) : null;
  const destName = (k) => (L.dest(k) || {}).name || k;
  const recent = () => lsGet('lakbay.recent', []);
  function pushRecent(id) { const r = recent().filter((x) => x !== id); r.unshift(id); lsSet('lakbay.recent', r.slice(0, 10)); }
  const isWished = (pid) => { const u = user(); return !!(u && u.wishlist.includes(pid)); };
  const pct = (p) => p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  function card(p) {
    const d = L.dest(p.dest) || {};
    return '<a class="pcard reveal" href="#/p/' + p.id + '">' +
      '<div class="ph"><img loading="lazy" src="' + L.img(p.img) + '" alt="' + esc(p.title) + '">' +
      (p.badge ? '<span class="tag badge ' + (p.badge === 'Best seller' ? 'sun' : p.badge === 'New' ? 'brand' : 'coral') + '">' + esc(p.badge) + '</span>' : (pct(p) ? '<span class="tag badge coral">' + pct(p) + '% off</span>' : '')) +
      '</div>' +
      '<button class="heart' + (isWished(p.id) ? ' on' : '') + '" data-wish="' + p.id + '" aria-label="' + (isWished(p.id) ? 'Remove from' : 'Save to') + ' wishlist" aria-pressed="' + isWished(p.id) + '">' + I.heart + '</button>' +
      '<div class="body"><div class="loc">' + esc(d.name || '') + ' · ' + esc((L.cat(p.cat) || {}).name || '') + '</div>' +
      '<h3>' + esc(p.title) + '</h3>' +
      '<div class="meta"><span class="stars">' + I.star + '</span><b style="color:var(--ink)">' + p.rating.toFixed(1) + '</b> (' + p.reviewCount.toLocaleString() + ') · ' + kfmt(p.booked) + ' booked</div>' +
      '<div class="perks">' + (p.instant ? 'Instant confirmation' : 'Confirmed within 24h') + (p.freeCancelHours ? ' · Free cancellation' : '') + '</div>' +
      '<div class="price"><span class="small muted">From</span><b>' + money(p.price) + '</b>' + (p.oldPrice ? '<s>' + money(p.oldPrice) + '</s>' : '') + '</div>' +
      '</div></a>';
  }
  function section(title, sub, inner, link) {
    return '<section class="sec wrap reveal"><div class="sec-h"><div><h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (link ? '<a class="btn sm" href="' + link + '">See all</a>' : '') + '</div>' + inner + '</section>';
  }

  // ---------- modal ----------
  function modal(title, body, foot, opts) {
    closeModal();
    const back = document.createElement('div'); back.className = 'modal-back'; back.id = 'modal';
    back.innerHTML = '<div class="modal' + (opts && opts.wide ? ' wide' : '') + '" role="dialog" aria-modal="true" aria-labelledby="mtitle"><div class="modal-head"><h3 id="mtitle">' + title + '</h3><button class="icon-btn" data-close aria-label="Close">' + I.x + '</button></div><div class="modal-body">' + body + '</div>' + (foot ? '<div class="modal-foot">' + foot + '</div>' : '') + '</div>';
    back.addEventListener('click', (e) => { if (e.target === back || e.target.closest('[data-close]')) closeModal(); });
    document.body.appendChild(back);
    const f = back.querySelector('input,select,textarea,button.btn'); if (f) setTimeout(() => f.focus(), 30);
    return back;
  }
  function closeModal() { const m = $('#modal'); if (m) m.remove(); }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); closeLightbox(); closeFilters(); } });

  function confirmBox(title, text, okLabel, onOk, danger) {
    const m = modal(title, '<p>' + text + '</p>', '<button class="btn" data-close>Keep it</button><button class="btn ' + (danger ? 'danger' : 'primary') + '" id="cfm-ok">' + okLabel + '</button>');
    $('#cfm-ok', m).onclick = () => { closeModal(); onOk(); };
  }

  // ---------- auth modal ----------
  function authModal(mode, after) {
    mode = mode || 'login';
    const m = modal(mode === 'login' ? 'Log in to Lakbay' : 'Create your account',
      '<div class="tabs" role="tablist"><button role="tab" class="' + (mode === 'login' ? 'on' : '') + '" data-mode="login">Log in</button><button role="tab" class="' + (mode === 'signup' ? 'on' : '') + '" data-mode="signup">Sign up</button></div>' +
      (mode === 'login'
        ? '<form id="authf" class="stack" novalidate><label class="field"><span>Email</span><input class="input" type="email" name="email" autocomplete="email" required></label><label class="field"><span>Password</span><input class="input" type="password" name="password" autocomplete="current-password" required></label><div class="err" id="autherr" role="alert"></div><button class="btn primary block">Log in</button><button type="button" class="btn ghost block small" id="demo-fill">Use demo account (Juan)</button></form>'
        : '<form id="authf" class="stack" novalidate><label class="field"><span>Full name</span><input class="input" name="name" autocomplete="name" required></label><label class="field"><span>Email</span><input class="input" type="email" name="email" autocomplete="email" required></label><label class="field"><span>Mobile (optional)</span><input class="input" type="tel" name="phone" autocomplete="tel"></label><label class="field"><span>Password (6+ characters)</span><input class="input" type="password" name="password" autocomplete="new-password" required></label><label class="check"><input type="checkbox" name="marketing" checked> Send me deals and travel ideas (you can unsubscribe anytime)</label><div class="err" id="autherr" role="alert"></div><button class="btn primary block">Create account</button></form>'));
    $$('[data-mode]', m).forEach((b) => b.onclick = () => authModal(b.dataset.mode, after));
    const df = $('#demo-fill', m); if (df) df.onclick = () => { m.querySelector('[name=email]').value = 'juan@demo.lakbay'; m.querySelector('[name=password]').value = 'Juan2026!'; };
    $('#authf', m).onsubmit = (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      const r = mode === 'login' ? L.login(f.get('email'), f.get('password')) : L.signup({ name: f.get('name'), email: f.get('email'), phone: f.get('phone'), password: f.get('password'), marketing: !!f.get('marketing') });
      if (!r.ok) { $('#autherr', m).textContent = r.msg; return; }
      closeModal(); L.toast(mode === 'login' ? 'Welcome back, ' + r.user.name.split(' ')[0] + '!' : 'Account created. Welcome to Lakbay!', 'ok');
      renderHeader(); if (after) after(); else render();
    };
  }
  function needLogin(after) { if (user()) return false; authModal('login', after); return true; }

  // ---------- header / footer / tabbar ----------
  let menuOpen = false;
  function renderHeader() {
    const u = user(); const n = L.state.cart.length;
    $('#top').innerHTML = '<div class="wrap bar">' +
      '<a class="logo" href="#/" aria-label="Lakbay home"><span class="mark">' + I.logo + '</span>Lakbay</a>' +
      '<div class="hsearch" role="search">' + I.search + '<label class="sr-only" for="hq">Search destinations and activities</label><input id="hq" type="search" placeholder="Search Boracay, Fuji tour, eSIM…" autocomplete="off" aria-autocomplete="list" aria-controls="hq-sug"><div id="hq-sug"></div></div>' +
      '<nav class="hnav" aria-label="Account">' +
      '<label class="sr-only" for="curSel">Currency</label><select id="curSel" class="cur hide-m"><option value="PHP"' + (cur === 'PHP' ? ' selected' : '') + '>₱ PHP</option><option value="USD"' + (cur === 'USD' ? ' selected' : '') + '>$ USD</option></select>' +
      '<a class="lnk msearch" href="#/search" aria-label="Search activities">' + I.search + '</a>' +
      '<a class="lnk hide-m" href="#/help">' + I.help + '<span class="txt">Help</span></a>' +
      '<a class="lnk wishlnk" href="#/account/wishlist" aria-label="Wishlist">' + I.heart + '<span class="txt">Wishlist</span></a>' +
      '<a class="lnk" href="#/cart" aria-label="Cart, ' + n + ' items">' + I.cart + '<span class="txt">Cart</span>' + (n ? '<span class="count">' + n + '</span>' : '') + '</a>' +
      '<div class="acct">' + (u
        ? '<button class="lnk acct-btn" id="acctBtn" aria-haspopup="true" aria-expanded="' + menuOpen + '"><span class="avatar" style="width:28px;height:28px;font-size:11px">' + esc(L.initials(u.name)) + '</span><span class="txt">' + esc(u.name.split(' ')[0]) + '</span></button>' +
          (menuOpen ? '<div class="menu" role="menu"><div class="who"><b>' + esc(u.name) + '</b><div class="tiny muted">' + esc(u.email) + '</div></div><a href="#/account/bookings" role="menuitem">My bookings</a><a href="#/account/wishlist" role="menuitem">Wishlist</a><a href="#/account/points" role="menuitem">Lakbay points</a><a href="#/account/profile" role="menuitem">Profile</a><a href="#/help" role="menuitem">Support tickets</a><button id="logoutBtn" role="menuitem">Log out</button></div>' : '')
        : '<button class="btn sm primary acct-btn" id="loginBtn">Log in</button>') + '</div>' +
      '</nav></div>';
    const lb = $('#loginBtn'); if (lb) lb.onclick = () => authModal('login');
    const ab = $('#acctBtn'); if (ab) ab.onclick = (e) => { e.stopPropagation(); menuOpen = !menuOpen; renderHeader(); };
    const lo = $('#logoutBtn'); if (lo) lo.onclick = () => { menuOpen = false; L.logout(); L.toast('You are logged out.'); renderHeader(); render(); };
    $('#curSel').onchange = (e) => { cur = e.target.value; lsSet('lakbay.cur', cur); render(); };
    bindSearch($('#hq'), $('#hq-sug'));
    renderTabbar();
  }
  document.addEventListener('click', (e) => { if (menuOpen && !e.target.closest('.acct')) { menuOpen = false; renderHeader(); } });

  function renderTabbar() {
    const p = parseHash().parts; const a = p[0] || '';
    const t = [['#/', 'Home', I.home, a === ''], ['#/search', 'Explore', I.search, a === 'search' || a === 'dest' || a === 'p'], ['#/account/wishlist', 'Wishlist', I.heart, p[1] === 'wishlist'], ['#/account/bookings', 'Bookings', I.ticket, p[1] === 'bookings' || a === 'booked'], [user() ? '#/account/profile' : '#/login', user() ? 'Account' : 'Log in', I.user, p[1] === 'profile' || p[1] === 'points']];
    $('#tabbar').innerHTML = t.map((x) => '<a href="' + x[0] + '" class="' + (x[3] ? 'on' : '') + '"' + (x[3] ? ' aria-current="page"' : '') + '>' + x[2] + x[1] + '</a>').join('');
  }

  function renderFooter() {
    $('#foot').innerHTML = '<div class="wrap"><div class="cols">' +
      '<div><a class="logo" href="#/"><span class="mark">' + I.logo + '</span>Lakbay</a><p style="margin-top:12px;max-width:300px">Tours, island hopping, tickets and transfers across the Philippines and Asia — booked in minutes, with a mobile voucher.</p></div>' +
      '<div><h4>Explore</h4><a href="#/search?cat=water">Island hopping</a><a href="#/search?cat=tours">Day tours</a><a href="#/search?cat=connectivity">SIM & eSIM</a><a href="#/search?cat=transport">Airport transfers</a></div>' +
      '<div><h4>Lakbay</h4><a href="#/group-trips">Group & company trips</a><a href="#/account/points">Lakbay points</a><a href="#/help">Help center</a><a href="#/credits">Photo credits</a></div>' +
      '<div><h4>Pay with</h4><p>GCash · Maya · Visa / Mastercard</p><h4 style="margin-top:14px">For our team</h4><a class="staff" href="desk.html">Staff? Open Lakbay Desk →</a></div>' +
      '</div><div class="bot"><span>© ' + new Date().getFullYear() + ' Lakbay (demo). Sample data only — no real bookings or payments.</span><span>Photos: Wikimedia Commons contributors · <a href="#/credits" style="display:inline">credits</a></span></div></div>';
  }

  // ---------- search suggestions ----------
  function suggestHTML(q) {
    q = q.trim().toLowerCase(); if (!q) return '';
    const ds = D.DESTINATIONS.filter((d) => (d.name + ' ' + d.country).toLowerCase().includes(q)).slice(0, 4);
    const ps = L.products({ q }).slice(0, 5);
    if (!ds.length && !ps.length) return '<div class="suggest"><div class="lbl">No matches</div><a href="#/search?q=' + encodeURIComponent(q) + '">' + I.search + '<span class="t">Search for “' + esc(q) + '”</span></a></div>';
    return '<div class="suggest" role="listbox">' +
      (ds.length ? '<div class="lbl">Destinations</div>' + ds.map((d) => '<a role="option" href="#/dest/' + d.key + '"><img src="' + L.img(d.img) + '" alt=""><span><span class="t">' + esc(d.name) + '</span><br><span class="tiny muted">' + esc(d.country) + '</span></span></a>').join('') : '') +
      (ps.length ? '<div class="lbl">Activities</div>' + ps.map((p) => '<a role="option" href="#/p/' + p.id + '"><img src="' + L.img(p.img) + '" alt=""><span><span class="t">' + esc(p.title) + '</span><br><span class="tiny muted">From ' + money(p.price) + '</span></span></a>').join('') : '') +
      '<a href="#/search?q=' + encodeURIComponent(q) + '" style="font-weight:700;color:var(--brand)">See all results for “' + esc(q) + '” →</a></div>';
  }
  function bindSearch(input, box) {
    if (!input) return;
    let idx = -1;
    input.oninput = () => { box.innerHTML = suggestHTML(input.value); idx = -1; };
    input.onfocus = () => { if (input.value) box.innerHTML = suggestHTML(input.value); };
    input.onkeydown = (e) => {
      const opts = $$('a', box);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!opts.length) return; idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length; opts.forEach((o, i) => o.classList.toggle('act', i === idx)); opts[idx].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); box.innerHTML = ''; if (idx >= 0 && opts[idx]) location.hash = opts[idx].getAttribute('href'); else if (input.value.trim()) go('#/search?q=' + encodeURIComponent(input.value.trim())); else go('#/search'); input.blur(); }
      else if (e.key === 'Escape') { box.innerHTML = ''; }
    };
    input.onblur = () => setTimeout(() => { box.innerHTML = ''; }, 180);
  }

  // ---------- pages ----------
  function home() {
    const best = L.products({ sort: 'popular' }).slice(0, 8);
    const deals = L.products({}).filter((p) => p.oldPrice).sort((a, b) => pct(b) - pct(a)).slice(0, 8);
    const japan = L.products({ country: 'Japan' });
    const rec = recent().map(L.product).filter((p) => p && p.status === 'live');
    const destCounts = (k) => L.products({ dest: k }).length;
    const topDest = ['boracay', 'elnido', 'cebu', 'tokyo', 'seoul', 'bangkok'].map(L.dest);
    const promos = L.state.promos.filter((p) => p.active);
    const slides = [['elnido', 'El Nido, Palawan'], ['fuji', 'Lake Kawaguchiko, Japan'], ['cebu', 'Kawasan Falls, Cebu'], ['seoul', 'Gyeongbokgung, Seoul'], ['boracay', 'White Beach, Boracay']];
    const live = L.products({});
    const avg = (live.reduce((t, p) => t + p.rating, 0) / Math.max(1, live.length)).toFixed(1);
    return '<section class="hero"><div class="slides" aria-hidden="true">' + slides.map((x, i) => '<div class="bg' + (i === 0 ? ' on' : '') + '" style="background-image:url(' + L.img(x[0]) + ')"></div>').join('') + '</div><div class="wrap inner">' +
      '<span class="eyebrow">Tours · tickets · transfers · eSIMs</span>' +
      '<h1>Your next island, temple or food trip starts here.</h1><p class="lead">Book activities across the Philippines and Asia in minutes. Show your phone on the day — no printing, no lines.</p>' +
      '<form class="bigsearch" role="search" id="heroSearch"><label class="sr-only" for="hq2">Where to?</label>' + I.search + '<input id="hq2" type="search" placeholder="Where to? Try “Coron” or “Japan eSIM”" autocomplete="off"><button class="btn primary"><span class="txt">Search</span><span class="ico">' + I.search + '</span></button><div id="hq2-sug" style="position:absolute;left:0;right:0;top:100%"></div></form>' +
      '<div class="quick">' + ['Boracay', 'El Nido', 'Tokyo', 'Cebu', 'Seoul'].map((x) => '<a href="#/search?q=' + encodeURIComponent(x) + '">' + x + '</a>').join('') + '</div>' +
      '<div class="hstats"><div><b>' + live.length + '</b><span>activities</span></div><div><b>' + new Set(live.map((p) => p.dest)).size + '</b><span>destinations</span></div><div><b>' + avg + '★</b><span>average rating</span></div><div><b>24h</b><span>free cancellation</span></div></div>' +
      '</div><div class="slide-cap wrap"><span class="dots">' + slides.map((x, i) => '<button type="button" class="' + (i === 0 ? 'on' : '') + '" data-slide="' + i + '" aria-label="Show ' + esc(x[1]) + '"></button>').join('') + '</span><span class="where" id="slideWhere">' + I.pin + '<span>' + esc(slides[0][1]) + '</span></span></div></section>' +
      '<div class="wrap"><nav class="cats" aria-label="Categories">' + D.CATEGORIES.map((c) => '<a class="cat-chip" href="#/search?cat=' + c.key + '">' + (I[c.icon] || '') + esc(c.name) + '</a>').join('') + '</nav></div>' +
      (rec.length ? section('Recently viewed', 'Pick up where you left off', '<div class="rowscroll">' + rec.slice(0, 8).map(card).join('') + '</div>') : '') +
      section('Popular destinations', 'Where Filipino travellers are going this season', '<div class="dgrid">' + topDest.map((d) => '<a class="dcard reveal" href="#/dest/' + d.key + '"><img loading="lazy" src="' + L.img(d.img) + '" alt="' + esc(d.name) + '"><span class="lab"><b>' + esc(d.name) + '</b><span>' + destCounts(d.key) + ' activities · ' + esc(d.country) + '</span></span></a>').join('') + '</div>') +
      section('Best sellers', 'Most booked by Lakbay travellers', '<div class="rowscroll">' + best.map(card).join('') + '</div>', '#/search?sort=popular') +
      (promos.length ? section('Promo codes', 'Copy a code and use it at checkout', '<div class="promos">' + promos.map((p) => '<div class="promo"><div><code>' + esc(p.code) + '</code><p>' + esc(p.label) + '</p></div><button class="btn sm" data-copy="' + esc(p.code) + '">Copy</button></div>').join('') + '</div>') : '') +
      section('Deals this week', 'Lower prices on top activities', '<div class="rowscroll">' + deals.map(card).join('') + '</div>', '#/search?sort=price-asc') +
      section('Japan, made easy', 'Fuji day trips, food nights and eSIMs', '<div class="rowscroll">' + japan.map(card).join('') + '</div>', '#/search?q=Japan') +
      '<section class="sec wrap reveal"><div class="trust">' +
      [[I.bolt, 'Instant vouchers', 'Most bookings are confirmed right away.'], [I.shield, 'Free cancellation', 'On most activities, up to 24h before.'], [I.gift, 'Earn Lakbay points', '1 point for every ₱100 you spend.'], [I.chat, 'Real people to help', 'Chat with our team 7 days a week.']].map((t) => '<div class="it">' + t[0] + '<div><b>' + t[1] + '</b><span>' + t[2] + '</span></div></div>').join('') + '</div></section>' +
      '<section class="sec wrap reveal"><div class="cta-band"><div class="bg" style="background-image:url(' + L.img('boracay') + ')"></div><span class="badge sun" style="width:max-content">Groups of 8+</span><h2>Planning a company outing or barkada trip?</h2><p>Tell us where and how many. A travel adviser sends you a custom quote within 24 hours.</p><div><a class="btn sun" href="#/group-trips">Request a group quote</a></div></div></section>' +
      '<section class="sec wrap reveal"><div class="news"><div><h2 style="color:#fff">Get deals before everyone else</h2><p style="color:#c7d3d6;margin:0">One email a week. New tours, flash sales and promo codes.</p></div><form id="newsForm" novalidate><label class="sr-only" for="nf-first">First name</label><input class="input" id="nf-first" name="first" placeholder="First name"><label class="sr-only" for="nf-email">Email</label><input class="input" id="nf-email" name="email" type="email" placeholder="you@email.com" required><button class="btn sun">Subscribe</button><div class="err" id="nf-msg" role="status" style="width:100%"></div></form></div></section>';
  }
  let heroTimer = null;
  function afterHome() {
    bindSearch($('#hq2'), $('#hq2-sug'));
    const names = ['El Nido, Palawan', 'Lake Kawaguchiko, Japan', 'Kawasan Falls, Cebu', 'Gyeongbokgung, Seoul', 'White Beach, Boracay'];
    let cur = 0;
    const show = (n) => { const bgs = $$('.hero .bg'); if (!bgs.length) return; cur = (n + bgs.length) % bgs.length; bgs.forEach((x, i) => x.classList.toggle('on', i === cur)); $$('.hero .dots button').forEach((x, i) => x.classList.toggle('on', i === cur)); const w = $('#slideWhere span'); if (w) w.textContent = names[cur]; };
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const restart = () => { clearInterval(heroTimer); if (!reduce) heroTimer = setInterval(() => { if (!document.querySelector('.hero')) { clearInterval(heroTimer); return; } show(cur + 1); }, 6000); };
    $$('.hero .dots button').forEach((x) => x.onclick = () => { show(Number(x.dataset.slide)); restart(); });
    restart();
    $('#heroSearch').onsubmit = (e) => { e.preventDefault(); const v = $('#hq2').value.trim(); go('#/search' + (v ? '?q=' + encodeURIComponent(v) : '')); };
    $('#newsForm').onsubmit = (e) => {
      e.preventDefault(); const f = new FormData(e.target); const email = String(f.get('email') || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { $('#nf-msg').className = 'err'; $('#nf-msg').textContent = 'Please enter a valid email.'; return; }
      L.submitForm('f-news', { email, first: String(f.get('first') || '').trim() });
      e.target.reset(); $('#nf-msg').className = 'okmsg'; $('#nf-msg').style.color = '#9fe0c0'; $('#nf-msg').textContent = 'You\'re subscribed! Check your inbox for a welcome code.';
    };
  }

  // search
  let filtersOpen = false;
  function closeFilters() { if (filtersOpen) { filtersOpen = false; const f = $('.filters'); if (f) f.classList.remove('open'); const s = $('.scrim'); if (s) s.remove(); } }
  function searchPage(q, destKey) {
    const f = { q: q.q || '', dest: destKey || q.dest || '', cat: q.cat || '', sort: q.sort || 'popular', min: Number(q.min) || 0, max: Number(q.max) || 0, rating: Number(q.rating) || 0, instant: q.instant === '1', freeCancel: q.fc === '1' };
    const list = L.products(f);
    const base = destKey ? '#/dest/' + destKey : '#/search';
    const link = (patch) => { const n = Object.assign({}, q, patch); if (destKey) delete n.dest; Object.keys(n).forEach((k) => { if (n[k] === '' || n[k] == null || n[k] === 0) delete n[k]; }); const s = new URLSearchParams(n).toString(); return base + (s ? '?' + s : ''); };
    const d = destKey ? L.dest(destKey) : null;
    const title = d ? 'Things to do in ' + d.name : f.q ? 'Results for “' + esc(f.q) + '”' : f.cat ? esc((L.cat(f.cat) || {}).name) : 'All activities';
    const priceBands = [[0, 1000, 'Under ₱1,000'], [1000, 2500, '₱1,000 – ₱2,500'], [2500, 5000, '₱2,500 – ₱5,000'], [5000, 0, '₱5,000+']];
    const destOpts = D.DESTINATIONS.filter((x) => L.products({ dest: x.key }).length);
    const chip = (href, on, label) => '<a class="fchip' + (on ? ' on' : '') + '" href="' + href + '"' + (on ? ' aria-current="true"' : '') + '>' + label + '</a>';
    const countries = [...new Set(destOpts.map((x) => x.country))];
    const active = [];
    if (f.dest && !destKey) active.push([(L.dest(f.dest) || {}).name, link({ dest: '' })]);
    if (f.cat) active.push([(L.cat(f.cat) || {}).name, link({ cat: '' })]);
    if (f.min || f.max) active.push([(priceBands.find((x) => x[0] === f.min && x[1] === f.max) || [0, 0, 'Price'])[2], link({ min: '', max: '' })]);
    if (f.rating) active.push([f.rating + '★ and up', link({ rating: '' })]);
    if (f.instant) active.push(['Instant confirmation', link({ instant: '' })]);
    if (f.freeCancel) active.push(['Free cancellation', link({ fc: '' })]);
    const filters = '<aside class="filters" aria-label="Filters"><div class="head-m"><b>Filters</b><button class="icon-btn" id="fclose" aria-label="Close filters">' + I.x + '</button></div>' +
      (destKey ? '' : '<div class="fgrp"><h4>Destination</h4><label class="sr-only" for="fdest">Destination</label><select class="input" id="fdest"><option value="' + link({ dest: '' }) + '">Anywhere</option>' + countries.map((c) => '<optgroup label="' + esc(c) + '">' + destOpts.filter((x) => x.country === c).map((x) => '<option value="' + link({ dest: x.key }) + '"' + (f.dest === x.key ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') + '</optgroup>').join('') + '</select></div>') +
      '<div class="fgrp"><h4>Category</h4><div class="fchips">' + chip(link({ cat: '' }), !f.cat, 'All') + D.CATEGORIES.map((c) => chip(link({ cat: c.key }), f.cat === c.key, (I[c.icon] || '') + esc(c.name))).join('') + '</div></div>' +
      '<div class="fgrp"><h4>Price per person</h4><div class="fchips">' + chip(link({ min: '', max: '' }), !f.min && !f.max, 'Any') + priceBands.map((x) => chip(link({ min: x[0] || '', max: x[1] || '' }), f.min === x[0] && f.max === x[1] && (f.min || f.max), x[2])).join('') + '</div></div>' +
      '<div class="fgrp"><h4>Rating</h4><div class="fchips">' + [[0, 'Any'], [4.5, '4.5★ +'], [4.7, '4.7★ +']].map((r) => chip(link({ rating: r[0] || '' }), f.rating === r[0], r[1])).join('') + '</div></div>' +
      '<div class="fgrp"><h4>Booking</h4><div class="ftoggles">' +
      '<a class="ftog' + (f.instant ? ' on' : '') + '" href="' + link({ instant: f.instant ? '' : '1' }) + '" role="switch" aria-checked="' + f.instant + '"><span>' + I.bolt + 'Instant confirmation</span><i></i></a>' +
      '<a class="ftog' + (f.freeCancel ? ' on' : '') + '" href="' + link({ fc: f.freeCancel ? '' : '1' }) + '" role="switch" aria-checked="' + f.freeCancel + '"><span>' + I.shield + 'Free cancellation</span><i></i></a></div></div>' +
      '<a class="btn sm block" style="margin-top:6px" href="' + (destKey ? base : '#/search') + '">Clear all filters</a></aside>';
    const activeBar = active.length ? '<div class="factive">' + active.map((x) => '<a href="' + x[1] + '" aria-label="Remove filter ' + esc(x[0]) + '">' + esc(x[0]) + I.x + '</a>').join('') + '<a class="clear" href="' + (destKey ? base : '#/search') + '">Clear all</a></div>' : '';
    const sbox = '<form class="psearch" id="pSearch" role="search">' + I.search + '<label class="sr-only" for="pq">Search activities</label><input id="pq" type="search" value="' + esc(f.q) + '" placeholder="Search activities, places, eSIMs…" autocomplete="off"><button class="btn primary sm">Search</button><div id="pq-sug" style="position:absolute;left:0;right:0;top:100%"></div></form>';
    return (d ? '<div class="dhero"><img src="' + L.img(d.img) + '" alt="' + esc(d.name) + '"><div class="wrap"><div class="small" style="opacity:.9">' + esc(d.country) + '</div><h1>' + esc(d.name) + '</h1></div></div>' : '') +
      '<div class="wrap"><div class="crumbs"><a href="#/">Home</a> › ' + (d ? esc(d.country) + ' › ' + esc(d.name) : 'Search') + '</div>' +
      (d ? '' : '<h1 style="font-size:clamp(24px,3vw,34px);margin:4px 0 14px">' + title + '</h1>' + sbox) +
      '<div class="slayout">' + filters + '<div>' + activeBar + '<div class="sbar"><span><b>' + list.length + '</b> ' + (list.length === 1 ? 'activity' : 'activities') + (d ? ' in ' + esc(d.name) : '') + '</span><div class="row"><button class="btn sm fbtn" id="fopen">' + I.filter + 'Filters</button><label class="sr-only" for="sortSel">Sort by</label><select class="input" id="sortSel" style="width:auto;padding:7px 10px">' + [['popular', 'Most popular'], ['rating', 'Top rated'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['new', 'Newest']].map((s) => '<option value="' + s[0] + '"' + (f.sort === s[0] ? ' selected' : '') + '>' + s[1] + '</option>').join('') + '</select></div></div>' +
      (list.length ? '<div class="pgrid">' + list.map(card).join('') + '</div>' : '<div class="empty card"><h3>No activities match</h3><p>Try a different word or clear some filters.</p><a class="btn primary" href="#/search">See all activities</a></div>') +
      '</div></div></div>';
  }
  function afterSearch(q, destKey) {
    const fd = $('#fdest'); if (fd) fd.onchange = () => go(fd.value);
    const ps = $('#pSearch'); if (ps) { bindSearch($('#pq'), $('#pq-sug')); ps.onsubmit = (e) => { e.preventDefault(); const v = $('#pq').value.trim(); const n = Object.assign({}, q, { q: v }); if (!v) delete n.q; const st = new URLSearchParams(n).toString(); go('#/search' + (st ? '?' + st : '')); }; }
    $('#sortSel').onchange = (e) => { const n = Object.assign({}, q, { sort: e.target.value }); const s = new URLSearchParams(n).toString(); go((destKey ? '#/dest/' + destKey : '#/search') + '?' + s); };
    const fo = $('#fopen'); if (fo) fo.onclick = () => { filtersOpen = true; $('.filters').classList.add('open'); const s = document.createElement('div'); s.className = 'scrim'; s.onclick = closeFilters; document.body.appendChild(s); };
    const fc = $('#fclose'); if (fc) fc.onclick = closeFilters;
  }

  // product
  let bp = null;
  function initBP(p) {
    if (bp && bp.pid === p.id) return;
    const now = new Date();
    bp = { pid: p.id, optionId: p.options[0].id, y: now.getFullYear(), m: now.getMonth(), date: null, adults: p.unit === 'person' ? 2 : 1, children: 0, rvFilter: 0, rvShown: 4 };
  }
  function productPage(id) {
    const p = L.product(id);
    if (!p || p.status !== 'live') return notFound('This activity is not available right now.');
    initBP(p); pushRecent(p.id);
    const d = L.dest(p.dest) || {};
    const gal = (p.gallery && p.gallery.length ? p.gallery : [p.img]);
    const it = D.ITINERARY[p.cat] || D.ITINERARY.tours;
    const similar = L.products({ cat: p.cat }).filter((x) => x.id !== p.id).concat(L.products({ dest: p.dest }).filter((x) => x.id !== p.id && x.cat !== p.cat)).slice(0, 8);
    const cancelTxt = p.freeCancelHours ? 'Free cancellation up to ' + p.freeCancelHours + ' hours before the activity starts. You get a full refund to your original payment method.' : 'This item can\'t be cancelled or refunded once booked.';
    return '<div class="wrap"><div class="crumbs"><a href="#/">Home</a> › <a href="#/dest/' + p.dest + '">' + esc(d.name || '') + '</a> › ' + esc((L.cat(p.cat) || {}).name || '') + '</div>' +
      '<div class="pd-head"><h1>' + esc(p.title) + '</h1><div class="meta"><span class="row" style="gap:4px">' + stars(p.rating) + ' <b>' + p.rating.toFixed(1) + '</b> <a href="#reviews">(' + p.reviewCount.toLocaleString() + ' reviews)</a></span><span>·</span><span>' + kfmt(p.booked) + ' booked</span><span class="row" style="gap:4px">' + I.pin.replace('<svg', '<svg width="16" height="16"') + esc(d.name || '') + ', ' + esc(d.country || '') + '</span>' +
      '<button class="btn sm" data-wish="' + p.id + '" aria-pressed="' + isWished(p.id) + '" style="margin-left:auto">' + I.heart.replace('<svg', '<svg style="' + (isWished(p.id) ? 'color:var(--coral);fill:var(--coral)' : '') + '"') + (isWished(p.id) ? 'Saved' : 'Save') + '</button></div></div>' +
      '<div class="gallery' + (gal.length === 1 ? ' one' : gal.length === 2 ? ' two' : '') + '">' + gal.slice(0, 3).map((g, i) => '<button data-lb="' + i + '" aria-label="Open photo ' + (i + 1) + ' of ' + gal.length + '"><img src="' + L.img(g) + '" alt="' + esc(p.title) + ' photo ' + (i + 1) + '"' + (i ? ' loading="lazy"' : '') + '></button>').join('') + (gal.length > 1 ? '<button class="btn sm all" data-lb="0" style="cursor:pointer">View ' + gal.length + ' photos</button>' : '') + '</div>' +
      '<div class="pd-grid"><div class="pd-main">' +
      '<section><div class="perk-row">' + (p.instant ? '<span class="badge ok">' + I.bolt.replace('<svg', '<svg width="13" height="13"') + 'Instant confirmation</span>' : '<span class="badge warn">Confirmed within 24h</span>') + (p.freeCancelHours ? '<span class="badge ok">Free cancellation (' + p.freeCancelHours + 'h)</span>' : '<span class="badge">Non-refundable</span>') + '<span class="badge">' + I.clock.replace('<svg', '<svg width="13" height="13"') + esc(p.duration) + '</span><span class="badge">Mobile voucher</span>' + (p.badge ? '<span class="badge sun">' + esc(p.badge) + '</span>' : '') + '</div>' +
      '<p style="font-size:16.5px">' + esc(p.summary) + '</p><h2>Highlights</h2><ul class="hl">' + p.highlights.map((h) => '<li>' + I.check + esc(h) + '</li>').join('') + '</ul></section>' +
      '<section><h2>What to expect</h2><ol class="timeline">' + it.map((s) => '<li><b>' + esc(s[0]) + '</b><span class="muted">' + esc(s[1]) + '</span></li>').join('') + '</ol></section>' +
      '<section class="inex"><div><h2>What\'s included</h2><ul class="hl">' + p.includes.map((h) => '<li>' + I.check + esc(h) + '</li>').join('') + '</ul></div><div><h2>Not included</h2><ul class="hl x">' + p.excludes.map((h) => '<li>' + I.x + esc(h) + '</li>').join('') + '</ul></div></section>' +
      '<section><h2>Meeting point & how to use</h2><div class="stack"><div class="infobox">' + I.pin + '<div><b>Where to go</b><div class="muted">' + esc(p.meet) + '</div></div></div><div class="infobox">' + I.phone + '<div><b>Show your mobile voucher</b><div class="muted">After booking, your voucher with a QR code is in My Bookings and in your email. No need to print.</div></div></div></div></section>' +
      '<section><h2>Cancellation policy</h2><div class="infobox">' + I.shield + '<div>' + esc(cancelTxt) + '</div></div></section>' +
      '<section id="reviews">' + reviewsHTML(p) + '</section>' +
      '<section><h2>Questions travellers ask</h2>' + [['Can I book for today?', p.instant ? 'Yes, if there are slots left on the calendar. Your voucher arrives right away.' : 'This one needs the operator to confirm, so book at least 1 day ahead.'], ['Are children cheaper?', p.unit === 'person' ? 'Yes — children (3–11) pay ' + Math.round(p.childRate * 100) + '% of the adult price. Under 3 join free.' : 'Pricing is per ' + (p.unit === 'vehicle' ? 'vehicle' : 'item') + ', not per person.'], ['What if it rains?', 'If the operator cancels for weather or safety, you can move to another date or get a full refund.'], ['Do I need to print anything?', 'No. Just show the QR code on your phone.'], ['How do I pay?', 'GCash, Maya, or any Visa / Mastercard. You pay in Philippine pesos.']].map((x) => '<details class="faq"><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>').join('') + '</section>' +
      '</div><aside id="bpanel" aria-label="Book this activity">' + bpanelHTML(p) + '</aside></div>' +
      (similar.length ? '<section class="sec reveal" style="padding-top:0"><div class="sec-h"><h2>You might also like</h2></div><div class="rowscroll">' + similar.map(card).join('') + '</div></section>' : '') +
      '</div><div class="mbook" id="mbook"><div><div class="tiny muted">From</div><b style="font-size:19px">' + money(p.price) + '</b></div><button class="btn primary" id="mbookBtn">Select date & book</button></div>';
  }
  function reviewsHTML(p) {
    const all = L.reviewsFor(p.id); const bd = L.ratingBreakdown(p.id); const tot = all.length || 1;
    const shown = (bp.rvFilter ? all.filter((r) => r.rating === bp.rvFilter) : all);
    return '<h2>Reviews</h2><div class="rv-sum"><div class="rv-big"><b>' + p.rating.toFixed(1) + '</b>' + stars(p.rating) + '<div class="small muted">' + p.reviewCount.toLocaleString() + ' reviews</div></div><div class="bars">' +
      [5, 4, 3, 2, 1].map((s) => '<button data-rvf="' + s + '" class="' + (bp.rvFilter === s ? 'on' : '') + '" aria-pressed="' + (bp.rvFilter === s) + '" aria-label="Show ' + s + '-star reviews"><span>' + s + '★</span><span class="rbar"><i style="width:' + Math.round(bd[s] / tot * 100) + '%"></i></span><span class="muted">' + bd[s] + '</span></button>').join('') + '</div></div>' +
      (bp.rvFilter ? '<p class="small">Showing ' + bp.rvFilter + '-star reviews · <a href="#" data-rvf="0">show all</a></p>' : '') +
      (shown.length ? shown.slice(0, bp.rvShown).map((r) => '<div class="rv"><div class="who"><span class="avatar">' + esc(L.initials(r.name)) + '</span><div><b>' + esc(r.name) + '</b><div class="tiny muted">' + L.date(r.at) + (r.option ? ' · ' + esc(r.option) : '') + (r.verified ? ' · Verified booking' : '') + '</div></div><span style="margin-left:auto">' + stars(r.rating) + '</span></div><p style="margin:0">' + esc(r.text) + '</p></div>').join('') : '<p class="muted">No reviews with this rating yet.</p>') +
      (shown.length > bp.rvShown ? '<button class="btn sm" id="rvMore">Show more reviews</button>' : '');
  }
  function bpanelHTML(p) {
    const opt = p.options.find((o) => o.id === bp.optionId) || p.options[0];
    const cal = L.calendar(p.id, opt.id, bp.y, bp.m);
    const first = new Date(bp.y, bp.m, 1).getDay();
    const now = new Date(); const atMin = bp.y === now.getFullYear() && bp.m === now.getMonth();
    const maxD = new Date(now.getFullYear(), now.getMonth() + 6, 1); const atMax = new Date(bp.y, bp.m, 1) >= maxD;
    const monthName = new Date(bp.y, bp.m, 1).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
    const unitPrice = bp.date ? L.priceOn(p, opt.id, bp.date) : opt.price;
    const total = bp.date ? L.lineTotal({ productId: p.id, optionId: opt.id, date: bp.date, adults: bp.adults, children: bp.children, qty: bp.adults }) : 0;
    const sel = bp.date ? cal.find((c) => c.date === bp.date) : null;
    const isPerson = p.unit === 'person';
    const maxPax = sel ? Math.max(1, sel.left) : 15;
    return '<div class="bpanel"><div class="from">From <b>' + money(opt.price) + '</b> / ' + (isPerson ? 'person' : p.unit) + (p.oldPrice && opt === p.options[0] ? ' <s>' + money(p.oldPrice) + '</s>' : '') + '</div>' +
      '<div class="bp-step"><span class="lbl">1. Choose an option</span><div class="optlist" role="radiogroup" aria-label="Options">' + p.options.map((o) => '<button class="opt' + (o.id === opt.id ? ' on' : '') + '" role="radio" aria-checked="' + (o.id === opt.id) + '" data-opt="' + o.id + '"><span>' + esc(o.name) + '</span><b>' + money(o.price) + '</b></button>').join('') + '</div></div>' +
      '<div class="bp-step"><span class="lbl">2. Pick a date</span><div class="cal"><div class="cal-h"><button data-mon="-1" aria-label="Previous month"' + (atMin ? ' disabled' : '') + '>‹</button><span aria-live="polite">' + monthName + '</span><button data-mon="1" aria-label="Next month"' + (atMax ? ' disabled' : '') + '>›</button></div><div class="cal-g">' +
      ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x) => '<span class="dow" aria-hidden="true">' + x + '</span>').join('') + '<span></span>'.repeat(first) +
      cal.map((c) => { const dow = new Date(c.date + 'T00:00:00').getDay(); const wk = dow === 0 || dow === 6; const deal = !wk && c.price < opt.price; const dis = c.past || c.soldOut; return '<button data-date="' + c.date + '" class="' + (bp.date === c.date ? 'on ' : '') + (wk ? 'wk ' : '') + (deal ? 'deal ' : '') + (c.soldOut && !c.past ? 'so' : '') + '"' + (dis ? ' disabled' : '') + ' aria-label="' + new Date(c.date + 'T00:00:00').toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' }) + (c.past ? ', not available' : c.soldOut ? ', sold out' : ', ' + money(c.price)) + '" aria-pressed="' + (bp.date === c.date) + '"><span class="d">' + c.day + '</span><span class="p">' + (c.past ? '&nbsp;' : c.soldOut ? 'Full' : shortMoney(c.price)) + '</span></button>'; }).join('') +
      '</div><div class="tiny muted" style="margin-top:6px">Weekend prices are a little higher. <span style="color:var(--ok);font-weight:700">Green</span> = weekday deal.</div></div></div>' +
      '<div class="bp-step"><span class="lbl">3. ' + (isPerson ? 'How many are going?' : 'Quantity') + '</span>' +
      (isPerson
        ? '<div class="stepper"><div><b>Adults</b><div class="tiny muted">Age 12+ · ' + money(unitPrice) + '</div></div><div class="ctl"><button data-pax="adults:-1" aria-label="Fewer adults"' + (bp.adults <= 1 ? ' disabled' : '') + '>−</button><b aria-live="polite">' + bp.adults + '</b><button data-pax="adults:1" aria-label="More adults"' + (bp.adults + bp.children >= maxPax ? ' disabled' : '') + '>+</button></div></div>' +
          '<div class="stepper"><div><b>Children</b><div class="tiny muted">Age 3–11 · ' + money(Math.round(unitPrice * p.childRate)) + '</div></div><div class="ctl"><button data-pax="children:-1" aria-label="Fewer children"' + (bp.children <= 0 ? ' disabled' : '') + '>−</button><b aria-live="polite">' + bp.children + '</b><button data-pax="children:1" aria-label="More children"' + (bp.adults + bp.children >= maxPax ? ' disabled' : '') + '>+</button></div></div>'
        : '<div class="stepper"><div><b>' + (p.unit === 'vehicle' ? 'Vehicles' : 'Items') + '</b><div class="tiny muted">' + money(unitPrice) + ' each</div></div><div class="ctl"><button data-pax="adults:-1" aria-label="Fewer"' + (bp.adults <= 1 ? ' disabled' : '') + '>−</button><b aria-live="polite">' + bp.adults + '</b><button data-pax="adults:1" aria-label="More"' + (bp.adults >= 10 ? ' disabled' : '') + '>+</button></div></div>') +
      (sel && sel.left < 8 ? '<div class="tiny" style="color:var(--coral);font-weight:600">Only ' + sel.left + ' spots left on this date</div>' : '') + '</div>' +
      '<div class="bp-total"><span class="muted">Total</span><b aria-live="polite">' + (bp.date ? money(total) : '—') + '</b></div>' +
      '<div class="err" id="bperr" role="alert"></div>' +
      '<div class="bp-actions"><button class="btn" id="addCart">Add to cart</button><button class="btn primary" id="bookNow">Book now</button></div>' +
      '<div class="bp-note"><span>' + (p.instant ? '⚡ Instant confirmation' : '⏳ Operator confirms within 24h') + '</span><span>' + (p.freeCancelHours ? '✓ Free cancellation up to ' + p.freeCancelHours + 'h before' : '✕ Non-refundable') + '</span><span>🎁 Earn ' + Math.floor((total || opt.price) / 100) + ' Lakbay points</span></div></div>';
  }
  function refreshBP(p) { const box = $('#bpanel'); if (box) { box.innerHTML = bpanelHTML(p); bindBP(p); } }
  function bindBP(p) {
    const box = $('#bpanel'); if (!box) return;
    $$('[data-opt]', box).forEach((b) => b.onclick = () => { bp.optionId = b.dataset.opt; refreshBP(p); });
    $$('[data-mon]', box).forEach((b) => b.onclick = () => { let m = bp.m + Number(b.dataset.mon), y = bp.y; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } bp.m = m; bp.y = y; refreshBP(p); $('[data-mon="' + b.dataset.mon + '"]', box) && $('[data-mon="' + b.dataset.mon + '"]', box).focus(); });
    $$('[data-date]', box).forEach((b) => b.onclick = () => { bp.date = b.dataset.date; refreshBP(p); const nb = $('[data-date="' + bp.date + '"]', box); if (nb) nb.focus(); });
    $$('[data-pax]', box).forEach((b) => b.onclick = () => { const [k, dlt] = b.dataset.pax.split(':'); bp[k] = Math.max(k === 'adults' ? 1 : 0, bp[k] + Number(dlt)); refreshBP(p); const nb = $('[data-pax="' + b.dataset.pax + '"]', box); if (nb && !nb.disabled) nb.focus(); });
    const add = (then) => {
      if (!bp.date) { $('#bperr').textContent = 'Please pick a date first.'; $('.cal', box).scrollIntoView({ behavior: 'smooth', block: 'center' }); return false; }
      L.cartAdd({ productId: p.id, optionId: bp.optionId, date: bp.date, adults: bp.adults, children: p.unit === 'person' ? bp.children : 0, qty: bp.adults });
      renderHeader(); if (then) then(); return true;
    };
    $('#addCart', box).onclick = () => { if (add()) { L.toast('Added to cart', 'ok'); bp.date = null; refreshBP(p); } };
    $('#bookNow', box).onclick = () => add(() => { bp = null; go('#/checkout'); });
  }
  function afterProduct(id) {
    const p = L.product(id); if (!p) return;
    bindBP(p);
    document.body.classList.add('has-mbook');
    const mb = $('#mbookBtn'); if (mb) mb.onclick = () => $('#bpanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $$('[data-lb]').forEach((b) => b.onclick = () => openLightbox(p, Number(b.dataset.lb)));
    bindReviews(p);
  }
  function bindReviews(p) {
    const sec = $('#reviews'); if (!sec) return;
    $$('[data-rvf]', sec).forEach((b) => b.onclick = (e) => { e.preventDefault(); const v = Number(b.dataset.rvf); bp.rvFilter = bp.rvFilter === v ? 0 : v; bp.rvShown = 4; sec.innerHTML = reviewsHTML(p); bindReviews(p); });
    const m = $('#rvMore', sec); if (m) m.onclick = () => { bp.rvShown += 5; sec.innerHTML = reviewsHTML(p); bindReviews(p); };
  }
  // lightbox
  let lbState = null;
  function openLightbox(p, i) {
    const gal = p.gallery && p.gallery.length ? p.gallery : [p.img];
    lbState = { gal, i, title: p.title, opener: document.activeElement };
    drawLightbox();
  }
  function drawLightbox() {
    closeLightbox(true);
    const { gal, i, title } = lbState;
    const el = document.createElement('div'); el.className = 'lb'; el.id = 'lb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Photo viewer');
    el.innerHTML = '<img src="' + L.img(gal[i]) + '" alt="' + esc(title) + ' photo ' + (i + 1) + '"><button class="x" aria-label="Close">×</button>' + (gal.length > 1 ? '<button class="nav prev" aria-label="Previous photo">‹</button><button class="nav next" aria-label="Next photo">›</button>' : '') + '<div class="cap">' + (i + 1) + ' / ' + gal.length + ' · Photo: Wikimedia Commons (see credits)</div>';
    el.onclick = (e) => { if (e.target === el || e.target.classList.contains('x')) closeLightbox(); };
    const pv = $('.prev', el), nx = $('.next', el);
    if (pv) pv.onclick = () => { lbState.i = (lbState.i - 1 + gal.length) % gal.length; drawLightbox(); };
    if (nx) nx.onclick = () => { lbState.i = (lbState.i + 1) % gal.length; drawLightbox(); };
    document.body.appendChild(el); $('.x', el).focus();
  }
  function closeLightbox(keep) { const el = $('#lb'); if (el) el.remove(); if (!keep && lbState) { if (lbState.opener && lbState.opener.focus) lbState.opener.focus(); lbState = null; } }
  document.addEventListener('keydown', (e) => { if (!$('#lb') || !lbState) return; if (e.key === 'ArrowRight') { lbState.i = (lbState.i + 1) % lbState.gal.length; drawLightbox(); } if (e.key === 'ArrowLeft') { lbState.i = (lbState.i - 1 + lbState.gal.length) % lbState.gal.length; drawLightbox(); } });

  // cart
  function lineInfo(x) {
    const p = L.product(x.productId); if (!p) return null;
    const opt = p.options.find((o) => o.id === x.optionId) || p.options[0];
    const who = p.unit === 'person' ? x.adults + ' adult' + (x.adults > 1 ? 's' : '') + (x.children ? ', ' + x.children + ' child' + (x.children > 1 ? 'ren' : '') : '') : (x.qty || x.adults) + ' × ' + (p.unit === 'vehicle' ? 'vehicle' : 'item');
    return { p, opt, who };
  }
  function cartPage() {
    const items = L.state.cart.filter((x) => L.product(x.productId));
    if (!items.length) return '<div class="wrap"><div class="page-h"><h1>Your cart</h1></div><div class="card empty"><h3>Your cart is empty</h3><p>Find something fun to do on your next trip.</p><a class="btn primary" href="#/search">Explore activities</a></div></div>';
    const total = L.cartTotal(items);
    return '<div class="wrap"><div class="page-h"><h1>Your cart</h1><p class="muted">' + items.length + ' item' + (items.length > 1 ? 's' : '') + ' · prices are held for this session</p></div><div class="co-grid"><div class="vlist">' +
      items.map((x) => { const li = lineInfo(x); return '<div class="citem"><img src="' + L.img(li.p.img) + '" alt=""><div><h3><a href="#/p/' + li.p.id + '" style="color:var(--ink)">' + esc(li.p.title) + '</a></h3><div class="small muted">' + esc(li.opt.name) + '</div><div class="small">' + L.date(x.date + 'T00:00:00') + ' · ' + li.who + '</div>' + (li.p.freeCancelHours ? '<div class="tiny" style="color:var(--ok);font-weight:600">Free cancellation up to ' + li.p.freeCancelHours + 'h before</div>' : '') + '</div><div class="end right"><b>' + money(L.lineTotal(x)) + '</b><br><button class="btn ghost sm" data-rm="' + x.key + '">Remove</button></div></div>'; }).join('') +
      '</div><aside class="card summary"><h3>Order summary</h3><div class="sumrow"><span>Subtotal</span><span>' + money(total) + '</span></div><div class="sumrow small muted"><span>Promo codes & points</span><span>at checkout</span></div><div class="sumrow tot"><span>Total</span><span>' + money(total) + '</span></div><a class="btn primary block" href="#/checkout" style="margin-top:12px">Check out</a><a class="btn ghost block" href="#/search" style="margin-top:6px">Keep exploring</a></aside></div></div>';
  }
  function afterCart() { $$('[data-rm]').forEach((b) => b.onclick = () => { L.cartRemove(b.dataset.rm); L.toast('Removed from cart'); renderHeader(); render(); }); }

  // checkout
  let co = { promo: '', promoRes: null, usePoints: false, payment: 'GCash' };
  function coCalc() {
    const items = L.state.cart.filter((x) => L.product(x.productId)); const u = user(); const c = contactOf(u);
    const sub = L.cartTotal(items);
    const pr = co.promo ? L.checkPromo(co.promo, items, u && u.id) : null;
    const disc = pr && pr.ok ? pr.discount : 0;
    const pts = co.usePoints && c && c.points ? Math.min(c.points, Math.floor((sub - disc) * 0.2)) : 0;
    return { items, sub, pr, disc, pts, total: sub - disc - pts, c };
  }
  function checkoutPage() {
    const k = coCalc(); const u = user();
    if (!k.items.length) return cartPage();
    const g = lsGet('lakbay.guest', {});
    const val = (f) => esc((u && f === 'name' ? u.name : u && f === 'email' ? u.email : u && f === 'phone' ? u.phone : g[f]) || '');
    return '<div class="wrap"><div class="page-h"><h1>Checkout</h1><p class="muted">Almost there — your voucher arrives right after payment.</p></div><form class="co-grid" id="coForm" novalidate><div class="stack">' +
      (u ? '' : '<div class="card row wrap" style="justify-content:space-between"><span>Have an account? Log in to earn points and see bookings in one place.</span><button type="button" class="btn sm" id="coLogin">Log in</button></div>') +
      '<div class="card"><div class="co-step"><span class="n">1</span><h2>Who\'s the lead traveller?</h2></div><div class="grid-2"><label class="field"><span>Full name (as on ID)</span><input class="input" name="name" autocomplete="name" required value="' + val('name') + '"></label><label class="field"><span>Email (voucher goes here)</span><input class="input" type="email" name="email" autocomplete="email" required value="' + val('email') + '"></label><label class="field"><span>Mobile number</span><input class="input" type="tel" name="phone" autocomplete="tel" placeholder="09XX XXX XXXX" value="' + val('phone') + '"></label><label class="field"><span>Hotel / pickup address (optional)</span><input class="input" name="hotel" placeholder="e.g. Hotel name, area"></label></div><label class="field" style="margin-top:12px"><span>Special requests (optional)</span><textarea class="input" name="special" placeholder="Dietary needs, mobility, celebration…" style="min-height:70px"></textarea></label></div>' +
      '<div class="card"><div class="co-step"><span class="n">2</span><h2>How do you want to pay?</h2></div><div class="paym" role="radiogroup">' +
      [['GCash', '#0a5bd8', 'GCash'], ['Maya', '#0f9d58', 'Maya'], ['Card', '#10232a', 'Credit / debit card']].map((m) => '<label><input type="radio" name="payment" value="' + m[0] + '"' + (co.payment === m[0] ? ' checked' : '') + '><span class="pm" style="background:' + m[1] + '">' + (m[0] === 'Card' ? 'VISA' : m[0]) + '</span><span><b>' + m[2] + '</b><br><span class="tiny muted">' + (m[0] === 'Card' ? 'Visa, Mastercard, JCB' : 'Pay from your ' + m[0] + ' wallet') + '</span></span></label>').join('') + '</div></div>' +
      '<div class="card stack"><label class="check"><input type="checkbox" name="marketing"' + (u && k.c && k.c.marketing ? ' checked' : '') + '> Send me deals and travel ideas by email</label><label class="check"><input type="checkbox" name="terms" required> I agree to the booking terms and each activity\'s cancellation policy.</label><div class="err" id="coErr" role="alert"></div></div>' +
      '</div><aside class="card summary" id="coSum">' + coSummary(k) + '</aside></form></div>';
  }
  function coSummary(k) {
    return '<h3>Your booking</h3>' + k.items.map((x) => { const li = lineInfo(x); return '<div class="sumrow"><span><b>' + esc(li.p.title) + '</b><br><span class="tiny muted">' + L.date(x.date + 'T00:00:00') + ' · ' + li.who + '</span></span><span>' + money(L.lineTotal(x)) + '</span></div>'; }).join('') +
      '<div style="margin:12px 0"><label class="field"><span>Promo code</span><div class="row"><input class="input" id="promoIn" value="' + esc(co.promo) + '" placeholder="e.g. BALIK300" autocapitalize="characters"><button type="button" class="btn sm" id="promoBtn">Apply</button></div></label>' +
      (k.pr ? '<div class="' + (k.pr.ok ? 'okmsg' : 'err') + '" role="status">' + esc(k.pr.ok ? '✓ ' + k.pr.code + ' applied — ' + k.pr.msg : k.pr.msg) + '</div>' : '') + '</div>' +
      (k.c && k.c.points ? '<label class="check" style="margin-bottom:10px"><input type="checkbox" id="ptsIn"' + (co.usePoints ? ' checked' : '') + '> Use my Lakbay points (' + k.c.points.toLocaleString() + ' pts = ' + L.peso(k.c.points) + ', max 20% of order)</label>' : '') +
      '<div class="sumrow"><span>Subtotal</span><span>' + money(k.sub) + '</span></div>' +
      (k.disc ? '<div class="sumrow" style="color:var(--ok)"><span>Promo ' + esc(k.pr.code) + '</span><span>−' + money(k.disc) + '</span></div>' : '') +
      (k.pts ? '<div class="sumrow" style="color:var(--ok)"><span>Points used</span><span>−' + money(k.pts) + '</span></div>' : '') +
      '<div class="sumrow tot"><span>Total</span><span>' + money(k.total) + '</span></div>' + (cur === 'USD' ? '<div class="tiny muted">You\'ll be charged ' + L.peso(k.total) + ' (PHP).</div>' : '') +
      '<div class="tiny muted" style="margin:6px 0 12px">You\'ll earn ' + Math.floor(k.total / 100) + ' Lakbay points.</div>' +
      '<button class="btn primary block" id="payBtn">Pay ' + L.peso(k.total) + '</button><p class="tiny muted" style="margin-top:8px;text-align:center">🔒 Demo checkout — no real payment is taken.</p>';
  }
  function afterCheckout() {
    const form = $('#coForm'); if (!form) return afterCart();
    const rebindSum = () => {
      $('#coSum').innerHTML = coSummary(coCalc());
      $('#promoBtn').onclick = () => { co.promo = $('#promoIn').value.trim().toUpperCase(); rebindSum(); };
      $('#promoIn').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#promoBtn').click(); } };
      const pi = $('#ptsIn'); if (pi) pi.onchange = () => { co.usePoints = pi.checked; rebindSum(); };
    };
    rebindSum();
    const cl = $('#coLogin'); if (cl) cl.onclick = () => authModal('login', () => render());
    $$('input[name=payment]', form).forEach((r) => r.onchange = () => { co.payment = r.value; });
    form.onsubmit = (e) => {
      e.preventDefault(); const f = new FormData(form); const err = $('#coErr');
      const name = String(f.get('name') || '').trim(), email = String(f.get('email') || '').trim();
      if (!name) { err.textContent = 'Please enter the lead traveller\'s name.'; form.name.focus(); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'Please enter a valid email for your voucher.'; form.email.focus(); return; }
      if (!f.get('terms')) { err.textContent = 'Please agree to the booking terms.'; return; }
      err.textContent = '';
      lsSet('lakbay.guest', { name, email, phone: f.get('phone') });
      const k = coCalc();
      payModal(co.payment, k.total, () => {
        const special = [f.get('special'), f.get('hotel') ? 'Pickup: ' + f.get('hotel') : ''].filter(Boolean).join(' · ');
        const r = L.placeOrder({ guest: { name, email, phone: String(f.get('phone') || '') }, promo: k.pr && k.pr.ok ? k.pr.code : null, payment: co.payment, usePoints: co.usePoints, special, marketing: !!f.get('marketing') });
        if (!r.ok) { L.toast(r.msg, 'err'); return; }
        co = { promo: '', promoRes: null, usePoints: false, payment: co.payment };
        renderHeader(); go('#/booked/' + r.order.id);
      });
    };
  }
  function payModal(method, total, onPaid) {
    const demo = '<div class="pay-demo">Demo — no real payment. ' + (method === 'Card' ? 'Any card number works.' : 'Use OTP <b>123456</b>.') + '</div>';
    const body = method === 'Card'
      ? demo + '<form id="payF" class="stack" novalidate><label class="field"><span>Card number</span><input class="input" name="num" inputmode="numeric" autocomplete="off" placeholder="4111 1111 1111 1111" value="4111 1111 1111 1111"></label><div class="grid-2"><label class="field"><span>Expiry (MM/YY)</span><input class="input" name="exp" placeholder="12/29" value="12/29" autocomplete="off"></label><label class="field"><span>CVC</span><input class="input" name="cvc" placeholder="123" value="123" inputmode="numeric" autocomplete="off"></label></div><label class="field"><span>Name on card</span><input class="input" name="cn" autocomplete="off"></label><div class="err" id="payErr" role="alert"></div><button class="btn primary block">Pay ' + L.peso(total) + '</button></form>'
      : demo + '<form id="payF" class="stack" novalidate><div class="row"><span class="avatar" style="background:' + (method === 'GCash' ? '#0a5bd8' : '#0f9d58') + ';color:#fff;width:44px;height:44px">' + method[0] + '</span><div><b>' + method + '</b><div class="small muted">Paying ' + L.peso(total) + ' to Lakbay (demo)</div></div></div><label class="field"><span>' + method + ' mobile number</span><input class="input" name="mob" inputmode="tel" placeholder="09XX XXX XXXX" value="0917 555 0101" autocomplete="off"></label><div id="otpBox" class="hide"><label class="field"><span>Enter the 6-digit code sent to your phone</span><input class="input otp" name="otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label></div><div class="err" id="payErr" role="alert"></div><button class="btn primary block" id="payGo">Send code</button></form>';
    const m = modal('Pay with ' + (method === 'Card' ? 'card' : method), body);
    const f = $('#payF', m); let stage = 'mob';
    const processing = () => { $('.modal-body', m).innerHTML = '<div style="text-align:center;padding:20px 0"><div class="spinner"></div><p><b>Processing payment…</b></p><p class="small muted">Please don\'t close this window.</p></div>'; setTimeout(() => { closeModal(); onPaid(); }, 1100); };
    f.onsubmit = (e) => {
      e.preventDefault(); const err = $('#payErr', m);
      if (method === 'Card') { const n = f.num.value.replace(/\s/g, ''); if (!/^\d{13,19}$/.test(n)) { err.textContent = 'Please enter a valid card number.'; return; } if (!/^\d{2}\/\d{2}$/.test(f.exp.value.trim())) { err.textContent = 'Expiry should look like 12/29.'; return; } if (!/^\d{3,4}$/.test(f.cvc.value.trim())) { err.textContent = 'Please enter the 3-digit CVC.'; return; } return processing(); }
      if (stage === 'mob') { if (f.mob.value.replace(/\D/g, '').length < 10) { err.textContent = 'Please enter your mobile number.'; return; } err.textContent = ''; stage = 'otp'; $('#otpBox', m).classList.remove('hide'); $('#payGo', m).textContent = 'Confirm payment'; f.otp.focus(); return; }
      if (f.otp.value.trim() !== '123456') { err.textContent = 'Wrong code. For this demo the code is 123456.'; return; }
      processing();
    };
  }

  // booked + vouchers
  function voucherHTML(o, x, i, opts) {
    const p = L.product(x.productId) || { img: 'manila', freeCancelHours: 0, unit: 'person' };
    const who = p.unit === 'person' ? x.adults + ' adult' + (x.adults > 1 ? 's' : '') + (x.children ? ' + ' + x.children + ' child' + (x.children > 1 ? 'ren' : '') : '') : x.adults + ' × ' + (p.unit === 'vehicle' ? 'vehicle' : 'item');
    const st = x.status === 'cancelled' ? '<span class="badge coral">Cancelled · refund ' + money(x.refund || 0) + '</span>' : x.status === 'pending' ? '<span class="badge warn">Waiting for operator</span>' : (x.status === 'used' || x.date < L.iso(Date.now())) ? '<span class="badge">Completed</span>' : '<span class="badge ok">Confirmed</span>';
    const canReview = x.status !== 'cancelled' && (x.status === 'used' || x.date < L.iso(Date.now())) && !x.reviewed && opts && opts.actions;
    const canCancel = x.status !== 'cancelled' && x.status !== 'used' && x.date >= L.iso(Date.now()) && opts && opts.actions;
    return '<div class="voucher' + (x.status === 'cancelled' ? ' cancelled' : '') + '"><div class="vmain"><div class="row wrap">' + st + '<span class="tiny muted">Voucher ' + esc(x.voucher) + '</span></div><h3 style="margin:2px 0">' + esc(x.title) + '</h3><div class="small">' + esc(x.optionName) + '</div><div class="small"><b>' + new Date(x.date + 'T00:00:00').toLocaleDateString('en-PH', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }) + '</b> · ' + who + '</div><div class="small muted">' + esc(p.meet || '') + '</div><div class="small"><b>' + money(x.total) + '</b></div>' +
      (opts && opts.actions ? '<div class="row wrap no-print" style="margin-top:6px">' + (canCancel ? '<button class="btn sm danger" data-cancel="' + o.id + ':' + i + '">Cancel</button>' : '') + (canReview ? '<button class="btn sm sun" data-review="' + o.id + ':' + x.productId + '">Write a review (+50 pts)</button>' : '') + (x.reviewed ? '<span class="badge ok">Reviewed ✓</span>' : '') + '<a class="btn sm ghost" href="#/p/' + x.productId + '">View activity</a></div>' : '') +
      '</div><div class="vqr">' + (x.status === 'cancelled' ? '<div class="qr" style="display:grid;place-items:center;color:var(--muted);font-size:12px;text-align:center">Voucher<br>cancelled</div>' : '<div class="qr" data-qr="' + esc('LAKBAY|' + o.ref + '|' + x.voucher + '|' + x.date) + '" role="img" aria-label="QR code for voucher ' + esc(x.voucher) + '"></div>') + '<span class="tiny muted">Show at check-in</span><b class="small">' + esc(o.ref) + '</b></div></div>';
  }
  function drawQRs() {
    $$('[data-qr]').forEach((el) => {
      if (el.dataset.done) return; el.dataset.done = '1';
      if (typeof window.QRCode === 'function') { try { new window.QRCode(el, { text: el.dataset.qr, width: 120, height: 120, colorDark: '#10232a', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.M }); const im = el.querySelector('img'); if (im) im.alt = ''; } catch (e) { el.textContent = el.dataset.qr.split('|')[2]; } }
      else { el.style.display = 'grid'; el.style.placeItems = 'center'; el.style.fontWeight = '700'; el.textContent = el.dataset.qr.split('|')[2]; }
    });
  }
  function orderVisible(o) {
    const u = user(); if (u && (o.userId === u.id || o.contactId === u.contactId)) return true;
    return lsGet('lakbay.myOrders', []).includes(o.id);
  }
  function bookedPage(id) {
    const o = L.state.orders.find((x) => x.id === id);
    if (!o) return notFound('We couldn\'t find that booking.');
    const mine = lsGet('lakbay.myOrders', []); if (!mine.includes(o.id)) { mine.push(o.id); lsSet('lakbay.myOrders', mine.slice(-20)); }
    const u = user();
    return '<div class="wrap" style="max-width:860px"><div class="success"><div class="tick">' + I.check + '</div><h1 style="font-size:clamp(26px,4vw,38px)">You\'re booked, ' + esc(o.guest.name.split(' ')[0]) + '!</h1><p class="muted">Booking <b>' + esc(o.ref) + '</b> · paid ' + L.peso(o.total) + ' via ' + esc(o.payment) + '. We emailed your voucher to <b>' + esc(o.guest.email) + '</b>.</p></div>' +
      '<div class="vlist">' + o.items.map((x, i) => voucherHTML(o, x, i)).join('') + '</div>' +
      '<div class="card" style="margin-top:16px"><div class="sumrow"><span>Subtotal</span><span>' + L.peso(o.subtotal) + '</span></div>' + (o.discount ? '<div class="sumrow"><span>Promo ' + esc(o.promo) + '</span><span>−' + L.peso(o.discount) + '</span></div>' : '') + (o.pointsUsed ? '<div class="sumrow"><span>Points used</span><span>−' + L.peso(o.pointsUsed) + '</span></div>' : '') + '<div class="sumrow tot"><span>Total paid</span><span>' + L.peso(o.total) + '</span></div><div class="tiny muted">+' + Math.floor(o.total / 100) + ' Lakbay points earned</div></div>' +
      '<div class="row wrap no-print" style="justify-content:center;margin:22px 0 10px"><button class="btn" data-print>' + I.print + 'Print voucher</button>' + (u ? '<a class="btn primary" href="#/account/bookings">Go to My bookings</a>' : '<button class="btn primary" id="claimAcct">Create an account to track bookings</button>') + '<a class="btn ghost" href="#/">Keep exploring</a></div></div>';
  }
  function afterBooked(id) {
    drawQRs();
    const ca = $('#claimAcct'); if (ca) ca.onclick = () => { authModal('signup', () => render()); const o = L.state.orders.find((x) => x.id === id); setTimeout(() => { const m = $('#modal'); if (m && o) { const e = m.querySelector('[name=email]'), n = m.querySelector('[name=name]'); if (e) e.value = o.guest.email; if (n) n.value = o.guest.name; } }, 50); };
  }

  // account
  function accNav(sub) {
    const t = [['bookings', 'My bookings', I.ticket], ['wishlist', 'Wishlist', I.heart], ['points', 'Lakbay points', I.gift], ['profile', 'Profile', I.user]];
    return '<nav class="acc-nav no-print" aria-label="Account">' + t.map((x) => '<a href="#/account/' + x[0] + '" class="' + (sub === x[0] ? 'on' : '') + '"' + (sub === x[0] ? ' aria-current="page"' : '') + '>' + x[2] + x[1] + '</a>').join('') + '<a href="#/help">' + I.help + 'Support tickets</a></nav>';
  }
  function accountPage(sub, id, q) {
    const u = user();
    if (!u) return '<div class="wrap" style="max-width:560px"><div class="card pad-lg" style="margin:40px 0;text-align:center"><h1 style="font-size:28px">Log in to see your ' + (sub === 'wishlist' ? 'wishlist' : sub === 'points' ? 'points' : 'bookings') + '</h1><p class="muted">Try the demo traveller: juan@demo.lakbay / Juan2026!</p><button class="btn primary" id="accLogin">Log in</button> <button class="btn" id="accSignup">Create account</button></div></div>';
    const c = contactOf(u);
    let inner = '';
    if (sub === 'bookings' && id) {
      const o = L.state.orders.find((x) => x.id === id && orderVisible(x));
      if (!o) return notFound('Booking not found.');
      inner = '<a href="#/account/bookings" class="small no-print">‹ All bookings</a><div class="spread" style="margin:8px 0 14px"><div><h1 style="font-size:28px;margin:0">Booking ' + esc(o.ref) + '</h1><div class="small muted">Booked ' + L.dateTime(o.createdAt) + ' · ' + esc(o.payment) + ' · ' + L.peso(o.total) + '</div></div><div class="row no-print"><button class="btn sm" data-print>' + I.print + 'Print</button><button class="btn sm" data-help="' + esc(o.ref) + '">' + I.chat + 'Get help</button></div></div>' +
        '<div class="vlist">' + o.items.map((x, i) => voucherHTML(o, x, i, { actions: true })).join('') + '</div>' +
        (o.special ? '<div class="card small" style="margin-top:14px"><b>Your notes:</b> ' + esc(o.special) + '</div>' : '') +
        '<div class="card" style="margin-top:14px"><div class="sumrow"><span>Subtotal</span><span>' + L.peso(o.subtotal) + '</span></div>' + (o.discount ? '<div class="sumrow"><span>Promo ' + esc(o.promo) + '</span><span>−' + L.peso(o.discount) + '</span></div>' : '') + (o.pointsUsed ? '<div class="sumrow"><span>Points used</span><span>−' + L.peso(o.pointsUsed) + '</span></div>' : '') + '<div class="sumrow tot"><span>Total paid</span><span>' + L.peso(o.total) + '</span></div></div>';
    } else if (sub === 'bookings') {
      const tab = q.tab || 'upcoming'; const today = L.iso(Date.now());
      const rows = []; L.ordersFor(u.id).forEach((o) => o.items.forEach((x, i) => rows.push({ o, x, i })));
      const groups = { upcoming: rows.filter((r) => r.x.status !== 'cancelled' && r.x.status !== 'used' && r.x.date >= today).sort((a, b) => a.x.date.localeCompare(b.x.date)), past: rows.filter((r) => r.x.status !== 'cancelled' && (r.x.status === 'used' || r.x.date < today)).sort((a, b) => b.x.date.localeCompare(a.x.date)), cancelled: rows.filter((r) => r.x.status === 'cancelled') };
      const list = groups[tab] || [];
      inner = '<h1 style="font-size:30px">My bookings</h1><div class="tabs" role="tablist">' + [['upcoming', 'Upcoming'], ['past', 'Past'], ['cancelled', 'Cancelled']].map((t) => '<a role="tab" href="#/account/bookings?tab=' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '" aria-selected="' + (tab === t[0]) + '">' + t[1] + ' (' + groups[t[0]].length + ')</a>').join('') + '</div>' +
        (list.length ? '<div class="vlist">' + list.map((r) => { const p = L.product(r.x.productId) || { img: 'manila' }; const dd = L.daysFrom(r.x.date + 'T00:00:00'); return '<a class="bitem" href="#/account/bookings/' + r.o.id + '"><img src="' + L.img(p.img) + '" alt=""><div><b>' + esc(r.x.title) + '</b><div class="small muted">' + new Date(r.x.date + 'T00:00:00').toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) + ' · ' + esc(r.o.ref) + '</div>' + (tab === 'upcoming' ? '<div class="tiny" style="color:var(--brand);font-weight:700">' + (dd === 0 ? 'Today!' : dd === 1 ? 'Tomorrow' : 'In ' + dd + ' days') + '</div>' : '') + (tab === 'past' && !r.x.reviewed ? '<div class="tiny" style="color:#8a5200;font-weight:700">Write a review, earn 50 points</div>' : '') + '</div><div class="end right"><b>' + money(r.x.total) + '</b><br>' + (r.x.status === 'cancelled' ? '<span class="badge coral">Cancelled</span>' : r.x.status === 'pending' ? '<span class="badge warn">Pending</span>' : tab === 'past' ? '<span class="badge">Completed</span>' : '<span class="badge ok">Confirmed</span>') + '</div></a>'; }).join('') + '</div>' : '<div class="card empty"><h3>No ' + tab + ' bookings</h3><p>' + (tab === 'upcoming' ? 'Your next adventure is a few taps away.' : 'Nothing here yet.') + '</p><a class="btn primary" href="#/search">Find activities</a></div>');
    } else if (sub === 'wishlist') {
      const ps = u.wishlist.map(L.product).filter((p) => p && p.status === 'live');
      inner = '<h1 style="font-size:30px">Wishlist</h1><p class="muted">' + ps.length + ' saved</p>' + (ps.length ? '<div class="pgrid">' + ps.map(card).join('') + '</div>' : '<div class="card empty"><h3>Nothing saved yet</h3><p>Tap the heart on any activity to save it here.</p><a class="btn primary" href="#/search">Explore</a></div>');
    } else if (sub === 'points') {
      const pts = (c && c.points) || 0;
      const hist = L.state.activities.filter((a) => a.contactId === u.contactId && (a.type === 'booking' || a.type === 'review')).sort((a, b) => b.at - a.at).slice(0, 12);
      inner = '<h1 style="font-size:30px">Lakbay points</h1><div class="points-hero"><div><span class="small" style="opacity:.85">Your balance</span><b>' + pts.toLocaleString() + '</b><span class="small" style="opacity:.85">= ' + L.peso(pts) + ' off future bookings</span></div><a class="btn sun" href="#/search">Use them now</a></div>' +
        '<div class="trust" style="margin:18px 0"><div class="it">' + I.ticket + '<div><b>Book</b><span>1 point for every ₱100 you pay</span></div></div><div class="it">' + I.star.replace('width="14" height="14"', 'width="26" height="26" style="color:var(--sun)"') + '<div><b>Review</b><span>50 points for each review</span></div></div><div class="it">' + I.gift + '<div><b>Redeem</b><span>1 point = ₱1, up to 20% of an order</span></div></div><div class="it">' + I.clock + '<div><b>Keep them</b><span>Points stay while you book once a year</span></div></div></div>' +
        '<h3>Recent activity</h3><div class="table-wrap"><table class="t"><thead><tr><th>Date</th><th>What</th><th class="right">Points</th></tr></thead><tbody>' + (hist.length ? hist.map((a) => { const m = (a.body || '').match(/₱([\d,]+)/); const ptsE = a.type === 'review' ? 50 : a.title.startsWith('Cancelled') ? 0 : m ? Math.floor(Number(m[1].replace(/,/g, '')) / 100) : 0; return '<tr><td>' + L.date(a.at) + '</td><td>' + esc(a.title) + '</td><td class="right" style="color:var(--ok);font-weight:700">' + (ptsE ? '+' + ptsE : '—') + '</td></tr>'; }).join('') : '<tr><td colspan="3" class="muted">No activity yet.</td></tr>') + '</tbody></table></div>';
    } else {
      inner = '<h1 style="font-size:30px">Profile</h1><form class="card stack" id="profF" style="max-width:560px"><label class="field"><span>Full name</span><input class="input" name="name" value="' + esc(u.name) + '" required></label><label class="field"><span>Email</span><input class="input" value="' + esc(u.email) + '" disabled></label><label class="field"><span>Mobile</span><input class="input" name="phone" value="' + esc(u.phone || '') + '"></label><label class="check"><input type="checkbox" name="marketing"' + (c && c.marketing ? ' checked' : '') + '> Email me deals and travel ideas</label><div class="row"><button class="btn primary">Save changes</button><button type="button" class="btn danger" id="profOut">Log out</button></div></form>';
    }
    return '<div class="wrap"><div class="acc-layout">' + accNav(sub) + '<div>' + inner + '</div></div></div>';
  }
  function afterAccount(sub, id) {
    const a = $('#accLogin'); if (a) a.onclick = () => authModal('login'); const s = $('#accSignup'); if (s) s.onclick = () => authModal('signup');
    drawQRs();
    $$('[data-cancel]').forEach((b) => b.onclick = () => {
      const [oid, idx] = b.dataset.cancel.split(':'); const o = L.state.orders.find((x) => x.id === oid); const x = o.items[idx]; const p = L.product(x.productId) || {};
      const hrs = (new Date(x.date + 'T08:00:00') - Date.now()) / 3600000; const free = p.freeCancelHours > 0 && hrs >= p.freeCancelHours;
      if (!free) { modal('Can\'t cancel online', '<p>' + (p.freeCancelHours ? 'Free cancellation for this activity ended ' + p.freeCancelHours + ' hours before it starts.' : 'This item is non-refundable.') + '</p><p class="muted">Our team may still be able to help — send us a message.</p>', '<button class="btn" data-close>Close</button><button class="btn primary" id="cHelp">Message support</button>'); $('#cHelp').onclick = () => { closeModal(); openChat({ ref: o.ref }); }; return; }
      confirmBox('Cancel this activity?', '<b>' + esc(x.title) + '</b> on ' + L.date(x.date + 'T00:00:00') + '.<br>You\'ll get a full refund of about <b>' + L.peso(x.total - Math.round((o.discount || 0) * x.total / o.subtotal)) + '</b> to your ' + esc(o.payment) + ' in 3–7 banking days.', 'Yes, cancel it', () => { const r = L.cancelItem(oid, Number(idx)); if (r.ok) { L.toast('Cancelled. Refund of ' + L.peso(r.refund) + ' is on its way.', 'ok'); render(); } else L.toast(r.msg, 'err'); }, true);
    });
    $$('[data-review]').forEach((b) => b.onclick = () => reviewModal(...b.dataset.review.split(':')));
    $$('[data-help]').forEach((b) => b.onclick = () => openChat({ ref: b.dataset.help }));
    const pf = $('#profF'); if (pf) pf.onsubmit = (e) => { e.preventDefault(); const u = user(); const c = contactOf(u); const f = new FormData(pf); u.name = String(f.get('name')).trim() || u.name; u.phone = String(f.get('phone') || ''); if (c) { const parts = u.name.split(/\s+/); c.first = parts[0]; c.last = parts.slice(1).join(' '); c.phone = u.phone; c.marketing = !!f.get('marketing'); } L.save(); renderHeader(); L.toast('Profile saved', 'ok'); };
    const po = $('#profOut'); if (po) po.onclick = () => { L.logout(); renderHeader(); go('#/'); };
  }
  function reviewModal(oid, pid) {
    const p = L.product(pid); let rating = 5;
    const m = modal('Review ' + esc(p ? p.title : 'activity'), '<p class="muted small" style="text-align:center">How was it? Your review helps other travellers (and earns you 50 points).</p><div class="starpick" role="radiogroup" aria-label="Rating">' + [1, 2, 3, 4, 5].map((i) => '<button type="button" role="radio" data-star="' + i + '" class="on" aria-label="' + i + ' star' + (i > 1 ? 's' : '') + '">★</button>').join('') + '</div><label class="field"><span>Tell us more (optional)</span><textarea class="input" id="rvText" placeholder="What did you love? Anything we can do better?"></textarea></label>', '<button class="btn" data-close>Cancel</button><button class="btn primary" id="rvSend">Post review</button>');
    const paint = () => $$('[data-star]', m).forEach((b) => { b.classList.toggle('on', Number(b.dataset.star) <= rating); b.setAttribute('aria-checked', Number(b.dataset.star) === rating); });
    $$('[data-star]', m).forEach((b) => b.onclick = () => { rating = Number(b.dataset.star); paint(); }); paint();
    $('#rvSend', m).onclick = () => { L.addReview(pid, oid, rating, $('#rvText', m).value.trim()); closeModal(); L.toast('Thanks for your review! +50 points', 'ok'); render(); };
  }

  // group trips
  function groupPage() {
    const f = L.state.forms.find((x) => x.id === 'f-group');
    if (!f || f.active === false) return '<div class="wrap"><div class="page-h"><h1>Group & company trips</h1></div><div class="card empty"><p>Group requests are paused right now. Please message us in the chat.</p></div></div>';
    const u = user(); const pre = u ? { first: u.name.split(' ')[0], last: u.name.split(' ').slice(1).join(' '), email: u.email, phone: u.phone } : {};
    return '<div class="dhero" style="height:260px"><img src="' + L.img('coron') + '" alt="Group of boats in Coron"><div class="wrap"><span class="badge sun">Groups of 8+</span><h1>Group & company trips</h1></div></div>' +
      '<div class="wrap"><div class="co-grid" style="padding-top:26px"><form class="card pad-lg" id="grpF" novalidate><h2 style="font-size:24px">Tell us about your trip</h2><p class="muted">A travel adviser sends a custom quote within 24 hours. No payment needed now.</p><div class="grid-2">' +
      f.fields.map((fd) => { const id = 'g-' + fd.k; const wide = fd.type === 'textarea'; const req = fd.req ? ' required' : ''; const lab = esc(fd.label) + (fd.req ? '' : ' <span class="muted">(optional)</span>'); const v = esc(pre[fd.k] || ''); return '<label class="field" for="' + id + '"' + (wide ? ' style="grid-column:1/-1"' : '') + '><span>' + lab + '</span>' + (fd.type === 'textarea' ? '<textarea class="input" id="' + id + '" name="' + esc(fd.k) + '"' + req + '></textarea>' : '<input class="input" id="' + id + '" name="' + esc(fd.k) + '" type="' + (['email', 'tel', 'number', 'date'].includes(fd.type) ? fd.type : 'text') + '"' + (fd.type === 'number' ? ' min="1"' : '') + req + ' value="' + v + '">') + '</label>'; }).join('') +
      '</div><div class="err" id="grpErr" role="alert" style="margin-top:10px"></div><button class="btn primary" style="margin-top:14px">Request my free quote</button></form>' +
      '<aside class="stack"><div class="card"><h3>Why plan with us</h3><ul class="hl">' + ['One adviser for your whole group', 'Group rates on tours, boats and transfers', 'Official receipts for companies', 'Flexible 50/50 payment plans'].map((x) => '<li>' + I.check + x + '</li>').join('') + '</ul></div><div class="card"><h3>Popular for groups</h3>' + ['bohol-countryside', 'tagaytay-day-trip', 'boracay-island-hopping'].map(L.product).filter(Boolean).map((p) => '<a class="row" style="padding:6px 0;color:var(--ink)" href="#/p/' + p.id + '"><img src="' + L.img(p.img) + '" alt="" style="width:54px;height:42px;object-fit:cover;border-radius:8px"><span class="small"><b>' + esc(p.title) + '</b></span></a>').join('') + '</div></aside></div></div>';
  }
  function afterGroup() {
    const form = $('#grpF'); if (!form) return;
    form.onsubmit = (e) => {
      e.preventDefault(); const f = L.state.forms.find((x) => x.id === 'f-group'); const data = {}; let bad = null;
      f.fields.forEach((fd) => { const el = form.elements[fd.k]; const v = el ? String(el.value).trim() : ''; data[fd.k] = fd.type === 'number' && v ? Number(v) : v; if (fd.req && !v && !bad) bad = fd; if (fd.type === 'email' && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) && !bad) bad = fd; });
      if (bad) { $('#grpErr').textContent = 'Please fill in: ' + bad.label; const el = form.elements[bad.k]; if (el) el.focus(); return; }
      if (!data.email) { $('#grpErr').textContent = 'Please add an email so we can send your quote.'; return; }
      L.submitForm('f-group', data);
      form.outerHTML = '<div class="card pad-lg" style="text-align:center"><div class="success" style="padding:10px 0"><div class="tick">' + I.check + '</div><h2>Request received!</h2><p class="muted">Thanks, ' + esc(data.first || '') + '. A travel adviser will email <b>' + esc(data.email) + '</b> with a quote within 24 hours.</p><a class="btn primary" href="#/">Back to home</a></div></div>';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  }

  // help
  function helpPage(q) {
    const u = user(); const c = contactOf(u);
    const tks = c ? L.state.tickets.filter((t) => t.contactId === c.id).sort((a, b) => b.updatedAt - a.updatedAt) : [];
    const open = q.t ? tks.find((t) => t.id === q.t) : null;
    const f = L.state.forms.find((x) => x.id === 'f-contact');
    const FAQ = [['How do I use my voucher?', 'Open My bookings, tap the booking and show the QR code to the operator. No printing needed.'], ['How do I cancel?', 'Go to My bookings → your booking → Cancel. If you\'re within the free-cancellation window, the refund goes back to your payment method in 3–7 banking days.'], ['My voucher isn\'t showing', 'Vouchers appear right after payment. If you checked out as a guest, log in or sign up with the same email to see it.'], ['Can I change my date?', 'Message us with your booking reference and the new date. We\'ll check availability with the operator.'], ['What payment methods do you accept?', 'GCash, Maya and Visa / Mastercard / JCB cards.'], ['How do Lakbay points work?', 'Earn 1 point per ₱100 and 50 points per review. Use them as cash (1 point = ₱1) for up to 20% of an order.']];
    return '<div class="wrap"><div class="page-h"><h1>Help center</h1><p class="muted">Answers to common questions, or message our team.</p></div><div class="co-grid"><div class="stack">' +
      (u ? '<div class="card"><div class="spread"><h2 style="font-size:20px;margin:0">My support tickets</h2><button class="btn sm" data-chat>' + I.chat + 'New message</button></div>' +
        (tks.length ? '<div class="vlist" style="margin-top:12px">' + tks.map((t) => '<a class="bitem" style="grid-template-columns:1fr auto" href="#/help?t=' + t.id + '"><div><b>' + esc(t.subject) + '</b><div class="small muted">' + esc(t.ref) + ' · updated ' + L.ago(t.updatedAt) + '</div></div><span class="badge ' + (t.status === 'Closed' ? '' : t.status === 'Waiting on customer' ? 'sun' : 'brand') + '">' + (t.status === 'Waiting on customer' ? 'Reply needed' : t.status === 'Closed' ? 'Solved' : 'We\'re on it') + '</span></a>').join('') + '</div>' : '<p class="muted" style="margin-top:10px">No tickets yet.</p>') + '</div>' : '') +
      (open ? '<div class="card" id="tkView"><div class="spread"><div><b>' + esc(open.subject) + '</b><div class="small muted">' + esc(open.ref) + ' · ' + esc(open.status) + '</div></div><a class="btn sm ghost" href="#/help">Close</a></div><div class="thread" style="margin:14px 0">' + open.messages.map((m) => '<div class="msg ' + (m.from === 'customer' ? 'me' : 'them') + '">' + esc(m.text) + '<span class="at">' + (m.from === 'customer' ? 'You' : 'Lakbay ' + esc(((L.staff(m.by) || {}).short) || 'team')) + ' · ' + L.ago(m.at) + '</span></div>').join('') + '</div>' + (open.status === 'Closed' ? '<p class="small muted">This ticket is solved. Reply to reopen it.</p>' : '') + '<form id="tkReply" class="row"><label class="sr-only" for="tkr">Your reply</label><input class="input grow" id="tkr" placeholder="Write a reply…" required><button class="btn primary">Send</button></form></div>' : '') +
      '<div class="card"><h2 style="font-size:20px">Common questions</h2>' + FAQ.map((x) => '<details class="faq"><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>').join('') + '</div></div>' +
      '<aside class="stack"><form class="card stack" id="contactF" novalidate><h3>Send us a message</h3>' + (f ? f.fields.map((fd) => '<label class="field"><span>' + esc(fd.label) + '</span>' + (fd.type === 'textarea' ? '<textarea class="input" name="' + fd.k + '"' + (fd.req ? ' required' : '') + '></textarea>' : '<input class="input" name="' + fd.k + '" type="' + (fd.type === 'email' ? 'email' : 'text') + '"' + (fd.req ? ' required' : '') + ' value="' + esc(u ? (fd.k === 'email' ? u.email : fd.k === 'first' ? u.name : '') : '') + '">') + '</label>').join('') : '') + '<div class="err" id="cfErr" role="alert"></div><button class="btn primary">Send message</button><p class="tiny muted">We reply within 4 hours, 8AM–10PM daily.</p></form>' +
      '<div class="card"><h3>Prefer to chat?</h3><p class="small muted">Tap the chat bubble in the corner for quick answers, or talk to a person.</p><button class="btn block" data-chat>' + I.chat + 'Open chat</button></div></aside></div></div>';
  }
  function afterHelp(q) {
    $$('[data-chat]').forEach((b) => b.onclick = () => openChat({}));
    const tr = $('#tkReply'); if (tr) tr.onsubmit = (e) => { e.preventDefault(); const v = $('#tkr').value.trim(); if (!v) return; const tk = L.state.tickets.find((t) => t.id === q.t); if (tk && tk.status === 'Closed') tk.status = 'Waiting on us'; L.replyTicket(q.t, 'customer', v); render(); };
    const cf = $('#contactF'); if (cf) cf.onsubmit = (e) => {
      e.preventDefault(); const f = L.state.forms.find((x) => x.id === 'f-contact'); const data = {}; let bad = null;
      f.fields.forEach((fd) => { const v = String((cf.elements[fd.k] || {}).value || '').trim(); data[fd.k] = v; if (fd.req && !v && !bad) bad = fd.label; });
      if (!bad && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email || '')) bad = 'a valid email';
      if (bad) { $('#cfErr').textContent = 'Please fill in ' + bad + '.'; return; }
      L.submitForm('f-contact', data);
      cf.innerHTML = '<div class="success" style="padding:10px 0"><div class="tick">' + I.check + '</div><h3>Message sent</h3><p class="small muted">We\'ll reply to ' + esc(data.email) + ' within 4 hours.' + (user() ? ' You can follow it under My support tickets.' : '') + '</p></div>';
      if (user()) setTimeout(render, 1500);
    };
  }

  // credits
  let creditsCache = null;
  function creditsPage() {
    return '<div class="wrap" style="max-width:860px"><div class="page-h"><h1>Photo credits</h1><p class="muted">Photos on this demo come from Wikimedia Commons under free licenses. Thank you to the photographers.</p></div><div id="credList" class="card">Loading…</div></div>';
  }
  function afterCredits() {
    const draw = (list) => { const el = $('#credList'); if (!el) return; el.innerHTML = list.map((c) => '<div class="credit"><img src="' + L.img(c.key) + '" alt="" loading="lazy"><div class="small"><b>' + esc(c.title) + '</b><br>by ' + esc(c.artist || 'Unknown') + ' · ' + esc(c.license || 'see source') + ' · <a href="' + esc(c.page) + '" target="_blank" rel="noopener">source</a></div></div>').join(''); };
    if (creditsCache) return draw(creditsCache);
    fetch('assets/img/credits.json').then((r) => r.json()).then((j) => { creditsCache = j; draw(j); }).catch(() => { const el = $('#credList'); if (el) el.textContent = 'Could not load the credits list. See assets/img/credits.json.'; });
  }

  function notFound(msg) { return '<div class="wrap"><div class="card empty" style="margin:40px 0"><h2>Hmm, nothing here</h2><p>' + esc(msg || 'This page doesn\'t exist.') + '</p><a class="btn primary" href="#/">Go home</a></div></div>'; }

  // ---------- chat widget ----------
  let chatOpen = false; let chatMsgs = [{ from: 'bot', text: 'Hi! I\'m the Lakbay helper 👋 Ask me about cancellations, refunds, vouchers, payments, group trips or points — or talk to a person.' }]; let chatMode = 'bot'; let chatPrefill = {};
  const BOT = [
    [/cancel|cancell|ikansel/i, 'You can cancel in My bookings → your booking → Cancel. Most activities have free cancellation up to 24 hours before. Some items (like SIMs) can\'t be cancelled.'],
    [/refund|balik.*pera|ibalik/i, 'Refunds go back to your original payment method (GCash, Maya or card) within 3–7 banking days after cancelling. If the operator cancels for weather, you get a full refund.'],
    [/voucher|qr|ticket/i, 'Your voucher with a QR code is in My bookings and in your email right after payment. Just show it on your phone — no printing needed.'],
    [/pay|gcash|maya|card|bayad/i, 'We accept GCash, Maya and Visa / Mastercard / JCB. You pay in pesos at checkout.'],
    [/group|company|barkada|outing|team/i, 'For groups of 8+, use our Group & company trips form and an adviser sends a quote within 24 hours: <a href="#/group-trips">request a quote</a>.'],
    [/point|reward/i, 'You earn 1 Lakbay point per ₱100 and 50 points per review. Use them like cash (1 point = ₱1) for up to 20% of an order.'],
    [/promo|code|discount|sale/i, 'Current codes: ' + '{{promos}}' + '. Enter one at checkout.'],
    [/date|resched|move|palit/i, 'To change your date, send us your booking reference and the new date — tap “Talk to a person” below.']
  ];
  function botAnswer(t) {
    for (const [re, a] of BOT) if (re.test(t)) return a.replace('{{promos}}', L.state.promos.filter((p) => p.active).map((p) => '<b>' + esc(p.code) + '</b>').join(', '));
    return 'I\'m not sure about that one. Want to talk to a person? Our team usually replies within a few minutes.';
  }
  function chatTicket() { const id = lsGet('lakbay.chatTicket', null); return id ? L.state.tickets.find((t) => t.id === id) : null; }
  function unseen() { const t = chatTicket(); if (!t) return false; const seen = lsGet('lakbay.chatSeen', 0); return t.messages.some((m) => m.from === 'staff' && m.at > seen); }
  function openChat(pre) { chatOpen = true; chatPrefill = pre || {}; if (pre && pre.ref) { chatMode = chatTicket() ? 'ticket' : 'form'; } renderChat(); }
  function renderChat() {
    const root = $('#chat-root'); const tk = chatTicket();
    if (!chatOpen) { root.innerHTML = '<button class="chat-fab" id="chatFab" aria-label="Open Lakbay Help chat">' + I.chat + (unseen() ? '<span class="dot" aria-label="New reply"></span>' : '') + '</button>'; $('#chatFab').onclick = () => { chatOpen = true; if (tk && chatMode === 'bot') chatMode = 'ticket'; renderChat(); }; return; }
    let body = '';
    if (chatMode === 'ticket' && tk) {
      lsSet('lakbay.chatSeen', Date.now());
      body = '<div class="tiny muted" style="text-align:center">Ticket ' + esc(tk.ref) + ' · ' + (tk.status === 'Closed' ? 'Solved' : 'Our team will reply here') + '</div>' + tk.messages.map((m) => '<div class="msg ' + (m.from === 'customer' ? 'me' : 'them') + '">' + esc(m.text) + '<span class="at">' + (m.from === 'customer' ? 'You' : esc(((L.staff(m.by) || {}).short) || 'Lakbay team')) + ' · ' + L.ago(m.at) + '</span></div>').join('') + (tk.messages.every((m) => m.from === 'customer') ? '<div class="msg them">Thanks! A Lakbay team member will reply here soon. You\'ll also get an email.<span class="at">Lakbay Help</span></div>' : '') + '<button class="btn sm ghost" id="chatBack" style="justify-self:center">Back to quick answers</button>';
    } else if (chatMode === 'form') {
      const u = user();
      body = chatMsgs.map((m) => '<div class="msg ' + (m.from === 'me' ? 'me' : 'them') + '">' + (m.from === 'me' ? esc(m.text) : m.text) + '</div>').join('') +
        '<form class="form" id="chatForm" novalidate><b>Talk to a person</b><label class="field"><span>Your name</span><input class="input" name="name" required value="' + esc(u ? u.name : (lsGet('lakbay.guest', {}).name || '')) + '"></label><label class="field"><span>Email</span><input class="input" type="email" name="email" required value="' + esc(u ? u.email : (lsGet('lakbay.guest', {}).email || '')) + '"></label><label class="field"><span>How can we help?</span><textarea class="input" name="message" required style="min-height:70px">' + (chatPrefill.ref ? 'Hi, I need help with booking ' + esc(chatPrefill.ref) + '. ' : '') + '</textarea></label><div class="err" id="chatErr" role="alert"></div><button class="btn primary">Send to our team</button><button type="button" class="btn ghost sm" id="chatBack">Back</button></form>';
    } else {
      body = chatMsgs.map((m) => '<div class="msg ' + (m.from === 'me' ? 'me' : 'them') + '">' + (m.from === 'me' ? esc(m.text) : m.text) + '</div>').join('') +
        '<div class="chat-q">' + ['Cancel a booking', 'Refunds', 'Where is my voucher?', 'Payment options', 'Group trips', 'Points'].map((x) => '<button data-q="' + x + '">' + x + '</button>').join('') + '</div>' +
        '<button class="btn sm primary" id="chatHuman" style="justify-self:start">' + I.users + 'Talk to a person</button>' + (tk ? '<button class="btn sm" id="chatMine" style="justify-self:start">See my conversation (' + esc(tk.ref) + ')</button>' : '');
    }
    root.innerHTML = '<div class="chat" role="dialog" aria-label="Lakbay Help chat"><div class="chat-h"><div><b>Lakbay Help</b><span>Usually replies in minutes</span></div><button id="chatX" aria-label="Close chat">×</button></div><div class="chat-b" id="chatB" aria-live="polite">' + body + '</div>' +
      (chatMode === 'form' ? '' : '<form class="chat-f" id="chatIn"><label class="sr-only" for="chatTxt">Message</label><input class="input" id="chatTxt" placeholder="' + (chatMode === 'ticket' ? 'Reply to our team…' : 'Type a question…') + '" autocomplete="off"><button class="btn primary sm" aria-label="Send">Send</button></form>') + '</div>' +
      '<button class="chat-fab" id="chatFab" aria-label="Close chat">' + I.x + '</button>';
    const b = $('#chatB'); b.scrollTop = b.scrollHeight;
    $('#chatX').onclick = $('#chatFab').onclick = () => { chatOpen = false; renderChat(); };
    $$('[data-q]', root).forEach((x) => x.onclick = () => { chatMsgs.push({ from: 'me', text: x.dataset.q }, { from: 'bot', text: botAnswer(x.dataset.q) }); renderChat(); });
    const h = $('#chatHuman'); if (h) h.onclick = () => { chatMode = 'form'; renderChat(); };
    const mi = $('#chatMine'); if (mi) mi.onclick = () => { chatMode = 'ticket'; renderChat(); };
    const bk = $('#chatBack'); if (bk) bk.onclick = () => { chatMode = 'bot'; renderChat(); };
    const ci = $('#chatIn'); if (ci) ci.onsubmit = (e) => {
      e.preventDefault(); const v = $('#chatTxt').value.trim(); if (!v) return;
      if (chatMode === 'ticket' && tk) { if (tk.status === 'Closed') tk.status = 'Waiting on us'; L.replyTicket(tk.id, 'customer', v); renderChat(); }
      else { chatMsgs.push({ from: 'me', text: v }, { from: 'bot', text: botAnswer(v) }); renderChat(); }
      const t = $('#chatTxt'); if (t) t.focus();
    };
    const cf = $('#chatForm'); if (cf) cf.onsubmit = (e) => {
      e.preventDefault(); const f = new FormData(cf); const name = String(f.get('name')).trim(), email = String(f.get('email')).trim(), message = String(f.get('message')).trim();
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !message) { $('#chatErr').textContent = 'Please add your name, a valid email and a message.'; return; }
      const t = L.openTicket({ name, email, subject: chatPrefill.ref ? 'Help with booking ' + chatPrefill.ref : message.slice(0, 60), message, channel: 'Chat', orderRef: chatPrefill.ref || null });
      lsSet('lakbay.chatTicket', t.id); chatMode = 'ticket'; chatPrefill = {}; renderChat();
    };
  }

  // ---------- global delegated clicks ----------
  document.addEventListener('click', (e) => {
    const w = e.target.closest('[data-wish]');
    if (w) {
      e.preventDefault(); e.stopPropagation(); const pid = w.dataset.wish;
      if (needLogin(() => { L.toggleWish(pid); render(); })) return;
      const added = L.toggleWish(pid); L.toast(added ? 'Saved to your wishlist' : 'Removed from wishlist', added ? 'ok' : '');
      if (parseHash().parts[0] === 'p') { const btn = w; btn.setAttribute('aria-pressed', added); btn.innerHTML = I.heart.replace('<svg', '<svg style="' + (added ? 'color:var(--coral);fill:var(--coral)' : '') + '"') + (added ? 'Saved' : 'Save'); }
      else if (parseHash().parts[1] === 'wishlist') render();
      else { $$('[data-wish="' + pid + '"]').forEach((b) => { b.classList.toggle('on', added); b.setAttribute('aria-pressed', added); b.setAttribute('aria-label', (added ? 'Remove from' : 'Save to') + ' wishlist'); }); }
      return;
    }
    const cp = e.target.closest('[data-copy]');
    if (cp) { const code = cp.dataset.copy; const done = () => { L.toast(code + ' copied — paste it at checkout', 'ok'); co.promo = code; }; try { navigator.clipboard.writeText(code).then(done, done); } catch (x) { done(); } return; }
    if (e.target.closest('[data-print]')) { window.print(); }
  });

  // ---------- reveal ----------
  let io = null;
  function reveal() {
    const els = $$('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
    if (!io) io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));
  }

  // ---------- render ----------
  function render() {
    const { parts, q } = parseHash(); const a = parts[0] || '';
    document.body.classList.remove('has-mbook'); closeFilters();
    let html = '', after = null, title = 'Lakbay — Tours, activities & travel deals';
    if (a === '') { html = home(); after = afterHome; }
    else if (a === 'search') { html = searchPage(q); after = () => afterSearch(q); title = 'Search activities · Lakbay'; }
    else if (a === 'dest') { const d = L.dest(parts[1]); if (!d) html = notFound('Unknown destination.'); else { html = searchPage(q, parts[1]); after = () => afterSearch(q, parts[1]); title = 'Things to do in ' + d.name + ' · Lakbay'; } }
    else if (a === 'p') { const p = L.product(parts[1]); html = productPage(parts[1]); after = () => afterProduct(parts[1]); if (p) title = p.title + ' · Lakbay'; }
    else if (a === 'cart') { html = cartPage(); after = afterCart; title = 'Cart · Lakbay'; }
    else if (a === 'checkout') { html = checkoutPage(); after = afterCheckout; title = 'Checkout · Lakbay'; }
    else if (a === 'booked') { html = bookedPage(parts[1]); after = () => afterBooked(parts[1]); title = 'Booking confirmed · Lakbay'; }
    else if (a === 'account') { const sub = parts[1] || 'bookings'; html = accountPage(sub, parts[2], q); after = () => afterAccount(sub, parts[2]); title = 'My account · Lakbay'; }
    else if (a === 'login') { if (user()) { go('#/account/profile'); return; } html = accountPage('profile', null, q); after = () => { afterAccount('profile'); authModal('login', () => go('#/account/bookings')); }; }
    else if (a === 'group-trips') { html = groupPage(); after = afterGroup; title = 'Group & company trips · Lakbay'; }
    else if (a === 'help') { html = helpPage(q); after = () => afterHelp(q); title = 'Help center · Lakbay'; }
    else if (a === 'credits') { html = creditsPage(); after = afterCredits; title = 'Photo credits · Lakbay'; }
    else html = notFound();
    if (a !== 'p') bp = null;
    document.title = title;
    app.innerHTML = html;
    if (after) after();
    renderTabbar(); reveal();
  }

  // re-render when Desk (another tab) changes data — but don't wipe what someone is typing
  let pendingSync = false;
  function typing() { const el = document.activeElement; return el && app.contains(el) && /INPUT|TEXTAREA|SELECT/.test(el.tagName) && el.type !== 'radio' && el.type !== 'checkbox'; }
  L.on('sync', () => {
    renderHeader();
    const chatTyping = document.activeElement && document.activeElement.closest && document.activeElement.closest('#chat-root form');
    if (!chatTyping) renderChat();
    if ($('#modal') || typing()) { pendingSync = true; return; }
    const y = window.scrollY; render(); window.scrollTo(0, y);
  });
  document.addEventListener('focusout', () => { if (pendingSync) setTimeout(() => { if (pendingSync && !typing() && !$('#modal')) { pendingSync = false; const y = window.scrollY; render(); window.scrollTo(0, y); } }, 300); });
  L.on('reset', () => { renderHeader(); render(); });

  renderHeader(); renderFooter(); render(); renderChat();
})();
