/* Lakbay marketplace — motion-graphics showpieces:
   1) branded intro animation (once per visit)
   2) live booking cards floating over the hero (from real sample bookings)
   3) moving photo ribbon of destinations
   4) scroll parallax on the hero and destination photos */
(function () {
  'use strict';
  if (!window.L) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = L.esc;
  const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="i-wave" d="M5 22c4-2.2 7-2.2 10 0s6 2.2 12 0" stroke="#f2a541" stroke-width="3" fill="none" stroke-linecap="round"/><circle class="i-sun" cx="21" cy="11" r="4.5" fill="#f2a541"/></svg>';

  // ---------- 1) intro ----------
  function intro() {
    let seen = false; try { seen = sessionStorage.getItem('lakbay.intro') === '1'; } catch (e) { /* ignore */ }
    const h = location.hash.replace(/^#\/?/, '');
    if (seen || reduced || (h && h !== '/')) return;
    try { sessionStorage.setItem('lakbay.intro', '1'); } catch (e) { /* ignore */ }
    const word = 'Lakbay';
    const el = document.createElement('div');
    el.className = 'intro'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="intro-bgs"><i style="background-image:url(' + L.img('elnido') + ')"></i><i style="background-image:url(' + L.img('fuji') + ')"></i><i style="background-image:url(' + L.img('boracay') + ')"></i></div>' +
      '<div class="intro-c"><div class="intro-mark">' + LOGO + '</div><div class="intro-word">' + word.split('').map((c, i) => '<span style="--i:' + i + '">' + c + '</span>').join('') + '</div><div class="intro-tag">Tours · tickets · transfers · eSIMs</div></div>' +
      '<button class="intro-skip" type="button">Skip</button>';
    document.body.appendChild(el); document.body.classList.add('intro-on');
    const done = () => { if (el.classList.contains('out')) return; el.classList.add('out'); document.body.classList.remove('intro-on'); setTimeout(() => el.remove(), 900); };
    el.querySelector('.intro-skip').onclick = done; el.onclick = done;
    setTimeout(done, 2900);
  }

  // ---------- 2) live booking cards ----------
  let tickTimer = null;
  function recentBookings() {
    const S = L.state;
    return S.orders.slice(-40).reverse().map((o) => {
      const it = o.items[0]; const p = L.product(it.productId); const c = S.contacts.find((x) => x.id === o.contactId);
      if (!p || !c) return null;
      return { who: c.first + (c.city ? ' from ' + c.city : ''), what: p.title, img: p.img, id: p.id, at: o.createdAt };
    }).filter(Boolean).slice(0, 14);
  }
  function ticker(hero) {
    if (hero.querySelector('.live-feed')) return;
    const list = recentBookings(); if (!list.length) return;
    const box = document.createElement('div'); box.className = 'live-feed'; box.setAttribute('aria-hidden', 'true');
    hero.appendChild(box);
    let i = 0;
    function show() {
      if (!box.isConnected) { clearInterval(tickTimer); return; }
      const b = list[i % list.length]; i++;
      const mins = Math.max(2, Math.round((Date.now() - b.at) / 60000));
      const when = mins < 60 ? mins + ' min ago' : mins < 1440 ? Math.round(mins / 60) + ' h ago' : (Math.round(mins / 1440) === 1 ? '1 day ago' : Math.round(mins / 1440) + ' days ago');
      const card = document.createElement('a'); card.className = 'lf-card'; card.href = '#/p/' + b.id; card.tabIndex = -1;
      card.innerHTML = '<img src="' + L.img(b.img) + '" alt=""><span><b>' + esc(b.who) + '</b> booked<br><em>' + esc(b.what) + '</em><small><i class="lf-dot"></i>' + when + '</small></span>';
      const old = box.querySelector('.lf-card:not(.leave)'); if (old) { old.classList.add('leave'); setTimeout(() => old.remove(), 700); }
      box.appendChild(card);
    }
    clearInterval(tickTimer);
    setTimeout(show, reduced ? 0 : 1600);
    if (!reduced) tickTimer = setInterval(show, 4200);
  }

  // ---------- 3) photo ribbon ----------
  function ribbon(hero) {
    const cats = document.querySelector('#app .cats'); if (!cats || document.querySelector('.ribbon')) return;
    const D = L.D;
    const ds = D.DESTINATIONS.filter((d) => L.products({ dest: d.key }).length);
    const half = Math.ceil(ds.length / 2);
    const row = (arr) => { const html = arr.map((d) => '<a class="rb-item" href="#/dest/' + d.key + '"><img loading="lazy" src="' + L.img(d.img) + '" alt=""><span><b>' + esc(d.name) + '</b>' + esc(d.country) + '</span></a>').join(''); return '<div class="rb-track">' + html + html + '</div>'; };
    const sec = document.createElement('section'); sec.className = 'ribbon';
    sec.setAttribute('aria-label', 'Destinations');
    sec.innerHTML = '<div class="rb-row">' + row(ds.slice(0, half)) + '</div><div class="rb-row rev">' + row(ds.slice(half)) + '</div>';
    cats.parentElement.after(sec);
    sec.querySelectorAll('.rb-track a:nth-child(n+' + (half + 1) + ')').forEach((a) => { a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); });
  }

  // ---------- 4) parallax ----------
  let ticking = false;
  function parallax() {
    ticking = false; if (reduced) return;
    const y = window.scrollY; const vh = innerHeight;
    const slides = document.querySelector('.hero .slides');
    if (slides) slides.style.transform = 'translate3d(0,' + Math.min(y, vh) * 0.35 + 'px,0)';
    const inner = document.querySelector('.hero .inner');
    if (inner) { inner.style.transform = 'translate3d(0,' + Math.min(y, vh) * 0.12 + 'px,0)'; inner.style.opacity = String(Math.max(0, 1 - y / (vh * 0.8))); }
    document.querySelectorAll('.dgrid .dcard img, .dhero img, .cta-band .bg').forEach((im) => {
      const r = im.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const k = (r.top + r.height / 2 - vh / 2) / vh; im.style.transform = 'translate3d(0,' + (k * -28).toFixed(1) + 'px,0) scale(1.12)';
    });
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });

  // ---------- wire to renders ----------
  function onRender() {
    const hero = document.querySelector('#app .hero');
    if (hero && !hero.dataset.show) { hero.dataset.show = '1'; ticker(hero); ribbon(hero); }
    parallax();
  }
  new MutationObserver(onRender).observe(document.getElementById('app'), { childList: true });
  intro(); onRender();
})();
