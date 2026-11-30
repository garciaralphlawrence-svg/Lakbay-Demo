/* Lakbay — motion layer shared by the marketplace and Lakbay Desk.
   Watches the page for newly rendered content and adds entrance animations,
   count-ups, image fade-ins, tap ripples, cart/heart/booking celebrations.
   Does nothing heavy when the visitor prefers reduced motion. */
(function () {
  'use strict';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STAGGER = ['.pcard', '.dgrid .dcard', '.trust .it', '.promo', '.bitem', '.citem', '.voucher', '.cat-chip', '.timeline li', '.hl li', 'details.faq', '.rv', '.kpi', '.board .col', '.board .dcard', '.tlist > a', '.view .card', '.view table.t tbody tr', '.acc-nav a', '.credit', '.form-card', '.wf-row'].join(',');
  const COUNT = '.hstats b, .kpi .val, .points-hero b, .rv-big b';
  const SKIP = '.modal, #chat-root, .menu, .suggest, .notif-panel, .dropdown, .reveal';

  let lastHash = location.hash, animUntil = Date.now() + 1800, io = null;
  const inWindow = () => Date.now() < animUntil;

  function observe(el) {
    if (!('IntersectionObserver' in window)) { el.classList.add('m-show'); return; }
    if (!io) io = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('m-show'); io.unobserve(en.target); if (en.target.dataset.count === 'wait') countUp(en.target); } }), { rootMargin: '0px 0px -30px 0px' });
    io.observe(el);
  }

  // ---- entrance stagger ----
  function stagger(scope) {
    const groups = new Map();
    scope.querySelectorAll(STAGGER).forEach((el) => {
      if (el.dataset.m || el.closest(SKIP)) return;
      el.dataset.m = '1';
      const p = el.parentElement; const i = groups.get(p) || 0; groups.set(p, i + 1);
      if (el.matches('tr') && i > 14) return;
      el.style.setProperty('--d', Math.min(i, 10) * 55 + 'ms');
      el.classList.add('m-in'); observe(el);
    });
  }

  // ---- count-up numbers ----
  function countUp(el) {
    const txt = el.dataset.final || el.textContent;
    const m = txt.match(/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/s);
    if (!m) return;
    el.dataset.final = txt; el.dataset.count = 'done';
    const pre = m[1], num = parseFloat(m[2].replace(/,/g, '')), post = m[3];
    const dec = (m[2].split('.')[1] || '').length; const comma = m[2].includes(',') || num >= 10000;
    if (!isFinite(num) || num === 0) return;
    const t0 = performance.now(), dur = 1100 + Math.min(700, Math.log10(Math.abs(num) + 1) * 120);
    function fmt(v) { const s = v.toFixed(dec); return comma ? Number(s).toLocaleString('en-PH', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s; }
    (function step(now) {
      const k = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - k, 4);
      if (!el.isConnected) return;
      el.firstChild && el.childNodes.length === 1 ? (el.firstChild.nodeValue = pre + fmt(num * e) + post) : (el.textContent = pre + fmt(num * e) + post);
      if (k < 1) requestAnimationFrame(step); else el.textContent = txt;
    })(t0);
  }
  function counts(scope) {
    scope.querySelectorAll(COUNT).forEach((el) => {
      if (el.dataset.count || el.children.length) return;
      el.dataset.count = 'wait';
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) countUp(el); else observe(el);
    });
  }

  // ---- hero headline word split ----
  function splitHero(scope) {
    scope.querySelectorAll('.hero h1:not([data-split])').forEach((h) => {
      h.dataset.split = '1'; h.classList.add('w-split'); h.setAttribute('aria-label', h.textContent);
      const words = h.textContent.split(/\s+/).filter(Boolean);
      h.innerHTML = words.map((w, i) => '<span class="w" aria-hidden="true"><span style="--d:' + (120 + i * 70) + 'ms">' + w.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])) + '</span></span>').join(' ');
    });
  }

  // ---- image fade ----
  function images(scope) {
    scope.querySelectorAll('.pcard img, .dcard img, .gallery img, .bitem img, .citem img, .dhero img').forEach((img) => {
      if (img.dataset.f) return; img.dataset.f = '1';
      if (img.complete && img.naturalWidth) { img.classList.add('img-fade', 'loaded'); return; }
      img.classList.add('img-fade');
      img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
      img.addEventListener('error', () => img.classList.add('loaded'), { once: true });
    });
  }

  // ---- confetti on success ----
  const COLORS = ['#0b7a75', '#f2a541', '#e2574c', '#13a39b', '#ffd27a', '#10232a'];
  function confetti(n) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = COLORS[i % COLORS.length];
      c.style.setProperty('--x', (Math.random() * 200 - 100) + 'px'); c.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
      c.style.setProperty('--t', (2 + Math.random() * 1.6) + 's'); c.style.animationDelay = Math.random() * .4 + 's';
      if (Math.random() < .4) { c.style.borderRadius = '50%'; c.style.height = '9px'; }
      document.body.appendChild(c); setTimeout(() => c.remove(), 4500);
    }
  }
  function celebrations(scope) {
    scope.querySelectorAll('.success .tick:not([data-c])').forEach((t) => { t.dataset.c = '1'; if (inWindow() || t.closest('form, .card')) confetti(t.closest('.wrap') && location.hash.indexOf('booked') >= 0 ? 90 : 40); });
  }

  function process(scope) {
    if (!(scope instanceof Element)) return;
    splitHero(scope); images(scope); celebrations(scope);
    if (reduced) return;
    if (inWindow()) { stagger(scope); counts(scope); }
  }

  // ---- watch renders ----
  const mo = new MutationObserver((muts) => {
    if (location.hash !== lastHash) {
      lastHash = location.hash; animUntil = Date.now() + 1500;
      const root = document.getElementById('app') || document.getElementById('view');
      if (!reduced && root) { root.classList.remove('page-enter'); void root.offsetWidth; root.classList.add('page-enter'); }
    }
    const seen = new Set();
    muts.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1 && !seen.has(n)) { seen.add(n); process(n); } }));
  });
  mo.observe(document.body, { childList: true, subtree: true });
  process(document.body);
  document.addEventListener('animationend', (e) => { if (e.target.classList && e.target.classList.contains('page-enter')) e.target.classList.remove('page-enter'); });

  // ---- tap ripple ----
  document.addEventListener('pointerdown', (e) => {
    if (reduced) return;
    const b = e.target.closest('.btn, .chip, .fchip, .cat-chip, .opt, .ftog'); if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(); const s = Math.max(r.width, r.height) * 2.2;
    const sp = document.createElement('span'); sp.className = 'ripple';
    sp.style.width = sp.style.height = s + 'px'; sp.style.left = (e.clientX - r.left - s / 2) + 'px'; sp.style.top = (e.clientY - r.top - s / 2) + 'px';
    b.appendChild(sp); setTimeout(() => sp.remove(), 650);
  }, { passive: true });

  // ---- hearts burst + remember last tap for the cart fly ----
  let lastTap = null;
  document.addEventListener('click', (e) => {
    lastTap = { x: e.clientX, y: e.clientY, t: Date.now() };
    const h = e.target.closest('.heart, [data-wish]'); if (!h || reduced) return;
    const r = h.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
    setTimeout(() => {
      const on = (window.L && L.me() && L.me().wishlist.includes(h.dataset.wish || h.dataset.p || '')) || document.querySelector('[data-wish="' + (h.dataset.wish || '') + '"].on, [data-wish="' + (h.dataset.wish || '') + '"][aria-pressed="true"]');
      if (!on) return;
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const d = 22 + Math.random() * 14; const p = document.createElement('i'); p.className = 'burst'; p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.setProperty('--x', Math.cos(a) * d + 'px'); p.style.setProperty('--y', Math.sin(a) * d + 'px'); if (i % 2) p.style.background = 'var(--sun)'; document.body.appendChild(p); setTimeout(() => p.remove(), 800); }
    }, 30);
  }, true);

  // ---- store-driven effects: cart bump/fly, bell ring ----
  if (window.L) {
    let cartN = L.state.cart.length;
    let unread = (L.state.notifications || []).filter((n) => !n.read).length;
    L.on('change', () => {
      const n = L.state.cart.length;
      if (n > cartN) setTimeout(() => {
        const links = Array.from(document.querySelectorAll('a[href="#/cart"]')).filter((a) => a.offsetParent);
        const target = links[0];
        if (target && !reduced && lastTap && Date.now() - lastTap.t < 1500) {
          const r = target.getBoundingClientRect(); const dot = document.createElement('i'); dot.className = 'fly-dot';
          dot.style.left = lastTap.x + 'px'; dot.style.top = lastTap.y + 'px'; document.body.appendChild(dot);
          const dx = r.left + r.width / 2 - lastTap.x, dy = r.top + r.height / 2 - lastTap.y;
          dot.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 120) + 'px) scale(1.3)', opacity: 1, offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.4)', opacity: .6 }], { duration: 750, easing: 'cubic-bezier(.5,0,.5,1)' }).onfinish = () => { dot.remove(); links.forEach((a) => { a.classList.remove('bump'); void a.offsetWidth; a.classList.add('bump'); }); };
        } else links.forEach((a) => { a.classList.remove('bump'); void a.offsetWidth; a.classList.add('bump'); });
      }, 20);
      cartN = n;
      const u = (L.state.notifications || []).filter((x) => !x.read).length;
      if (u > unread) setTimeout(() => { const b = document.getElementById('bellBtn'); if (b) { b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); } }, 50);
      unread = u;
    });
  }

  // ---- header shadow on scroll ----
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { document.querySelectorAll('.top').forEach((t) => t.classList.toggle('scrolled', window.scrollY > 8 || (document.getElementById('view') && document.getElementById('view').scrollTop > 8))); ticking = false; });
  }, { passive: true });
})();
