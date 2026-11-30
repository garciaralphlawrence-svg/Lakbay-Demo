/* Lakbay Desk — motion graphics. Loaded BEFORE desk.js (so chart defaults apply)
   and reacts to whatever desk.js renders. Quiet when reduced motion is on. */
(function () {
  'use strict';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const L = window.L; if (!L) return;
  const esc = L.esc, peso = L.peso;

  // ---------- charts grow in ----------
  if (window.Chart && !reduced) {
    Chart.defaults.animation = Object.assign({}, Chart.defaults.animation, {
      duration: 1300, easing: 'easeOutQuart',
      delay: (ctx) => (ctx.type === 'data' && ctx.mode === 'default' ? ctx.dataIndex * 28 + ctx.datasetIndex * 120 : 0)
    });
  }

  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } } };
  const sumOrders = (from, to) => L.state.orders.filter((o) => o.createdAt >= from && o.createdAt < to).reduce((s, o) => s + o.items.filter((x) => x.status !== 'cancelled').reduce((a, x) => a + x.total, 0) - (o.discount || 0), 0);

  // ---------- confetti ----------
  const COLORS = ['#0b7a75', '#c8a96a', '#f2a541', '#13a39b', '#e2574c', '#ffffff'];
  function confetti(n) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = COLORS[i % COLORS.length];
      c.style.setProperty('--x', (Math.random() * 200 - 100) + 'px'); c.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
      c.style.setProperty('--t', (2 + Math.random() * 1.5) + 's'); c.style.animationDelay = Math.random() * .35 + 's';
      document.body.appendChild(c); setTimeout(() => c.remove(), 4300);
    }
  }

  // ---------- login: drifting live cards ----------
  function loginArt(art) {
    if (art.dataset.mo) return; art.dataset.mo = '1';
    const S = L.state; const o = S.orders[S.orders.length - 1]; const won = S.deals.filter((d) => d.stage === 'won').sort((a, b) => b.stageAt - a.stageAt)[0];
    const tk = S.tickets.filter((t) => t.firstReplyAt).sort((a, b) => b.firstReplyAt - a.firstReplyAt)[0];
    const cards = [];
    if (o) cards.push(['New booking', o.ref + ' · ' + peso(o.total), 'teal']);
    if (won) cards.push(['Deal won', won.name.split(' — ')[0] + ' · ' + peso(won.amount), 'gold']);
    if (tk) cards.push(['Ticket answered', 'in ' + Math.max(1, Math.round((tk.firstReplyAt - tk.createdAt) / 60000)) + ' min · ' + tk.ref, 'green']);
    const box = document.createElement('div'); box.className = 'la-float'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = cards.map((c, i) => '<div class="la-card ' + c[2] + '" style="--i:' + i + '"><i></i><span><b>' + esc(c[0]) + '</b>' + esc(c[1]) + '</span></div>').join('');
    art.appendChild(box);
  }

  // ---------- welcome intro after login ----------
  function welcome() {
    const me = L.staffMe(); if (!me || reduced) return;
    const key = 'lakbay.deskintro.' + me.id;
    if (ss.get(key)) return; ss.set(key, '1');
    const h = new Date().getHours(); const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    const S = L.state; const now = Date.now(); const DAY = L.DAY;
    const todayB = S.orders.filter((o) => o.createdAt > now - 7 * DAY).length;
    const waiting = S.tickets.filter((t) => !t.firstReplyAt && t.status !== 'Closed').length;
    const open = S.deals.filter((d) => !['won', 'lost'].includes(d.stage)).length;
    const el = document.createElement('div'); el.className = 'd-intro'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="d-in"><svg class="d-ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="arc" cx="60" cy="60" r="52"/></svg><div class="d-mono">' + esc(L.initials(me.name.replace(/\(.*?\)/g, ''))) + '</div>' +
      '<div class="d-greet">' + greet + ', ' + esc(me.short) + '.</div><div class="d-sub">Preparing your briefing…</div>' +
      '<div class="d-chips"><span style="--i:0">' + todayB + ' bookings this week</span><span style="--i:1">' + waiting + ' tickets waiting</span><span style="--i:2">' + open + ' open deals</span></div></div>';
    document.body.appendChild(el);
    const done = () => { if (el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 800); };
    el.onclick = done; setTimeout(done, 2400);
  }

  // ---------- home: momentum ring + live ticker ----------
  function homeExtras(brief) {
    if (brief.dataset.mo) return; brief.dataset.mo = '1';
    const now = new Date(); const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    const thisM = sumOrders(start, Date.now()); const lastSame = sumOrders(prevStart, prevStart + (Date.now() - start));
    const pct = lastSame ? Math.round(thisM / lastSame * 100) : 100;
    const frac = Math.min(1, pct / 200);
    const ring = document.createElement('div'); ring.className = 'mo-ring';
    ring.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50"/><circle class="arc" cx="60" cy="60" r="50" style="--f:' + frac.toFixed(3) + '"/></svg><div class="mo-c"><b>' + pct + '%</b><span>vs same days<br>last month</span></div>';
    ring.setAttribute('role', 'img'); ring.setAttribute('aria-label', 'This month earned ' + pct + '% of the same days last month');
    brief.appendChild(ring);

    const acts = L.state.activities.filter((a) => ['booking', 'ticket', 'deal', 'form', 'review'].includes(a.type)).sort((a, b) => b.at - a.at).slice(0, 14);
    if (!acts.length || brief.nextElementSibling && brief.nextElementSibling.classList.contains('live-strip')) return;
    const name = (cid) => { const c = L.state.contacts.find((x) => x.id === cid); return c ? (c.first + ' ' + c.last).trim() : 'Someone'; };
    const item = (a) => '<span class="ls-item t-' + a.type + '"><i></i><b>' + esc(name(a.contactId)) + '</b> ' + esc(a.title.replace(/^Booked /, 'booked ').replace(/^Ticket opened: /, 'asked: ').replace(/^Deal created: /, 'new deal: ').replace(/^Submitted form: /, 'sent ')) + '<em>' + esc(L.ago(a.at)) + '</em></span>';
    const strip = document.createElement('div'); strip.className = 'live-strip';
    strip.innerHTML = '<span class="ls-label"><i></i>Live</span><div class="ls-view"><div class="ls-track">' + acts.map(item).join('') + acts.map(item).join('') + '</div></div>';
    brief.after(strip);
  }

  // ---------- sidebar glider ----------
  let lastTop = null;
  function glider() {
    const nav = document.querySelector('.side nav'); if (!nav) return;
    const on = nav.querySelector('a.nav.on'); let g = nav.querySelector('.nav-glider');
    if (!g) { g = document.createElement('span'); g.className = 'nav-glider'; nav.style.position = 'relative'; nav.prepend(g); }
    if (!on) { g.style.opacity = '0'; return; }
    const top = on.offsetTop, h = on.offsetHeight;
    if (lastTop != null && !reduced && Math.abs(lastTop - top) > 1) { g.style.transition = 'none'; g.style.transform = 'translateY(' + lastTop + 'px)'; g.style.height = h + 'px'; void g.offsetWidth; g.style.transition = ''; }
    g.style.opacity = '1'; g.style.height = h + 'px'; g.style.transform = 'translateY(' + top + 'px)';
    lastTop = top; document.body.classList.add('has-glider');
  }

  // ---------- watch renders ----------
  let flashIds = new Set();
  function scan() {
    const art = document.querySelector('.login-art'); if (art) { loginArt(art); lastTop = null; }
    if (document.querySelector('.side')) { glider(); if (document.querySelector('.briefing')) welcome(); }
    const brief = document.querySelector('.briefing'); if (brief) homeExtras(brief);
    if (flashIds.size) document.querySelectorAll('.tlist > a').forEach((a) => { const id = (a.getAttribute('href') || '').split('/').pop(); if (flashIds.has(id)) { a.classList.add('flash'); flashIds.delete(id); } });
  }
  let queued = false;
  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; scan(); }); } }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', () => { lastTop = null; glider(); });

  // ---------- store events: deal won, new tickets ----------
  let ticketIds = new Set(L.state.tickets.map((t) => t.id));
  L.on('deal', (p) => { if (p && p.d && p.d.stage === 'won' && p.from !== 'won') confetti(110); });
  L.on('change', () => {
    const now = L.state.tickets.map((t) => t.id);
    now.forEach((id) => { if (!ticketIds.has(id)) flashIds.add(id); });
    ticketIds = new Set(now);
  });
  L.on('reset', () => { ticketIds = new Set(L.state.tickets.map((t) => t.id)); });
  document.addEventListener('DOMContentLoaded', scan);
})();
