/* Lakbay demo — shared store used by BOTH the marketplace (index.html) and Lakbay Desk (desk.html).
 * Everything lives in localStorage (key below), so a booking made on the marketplace shows up in the
 * Desk CRM right away (also across tabs). All data is SAMPLE data.
 *
 * Public API: window.L
 *   L.state, L.save(), L.reset(), L.on(evt, fn), L.emit(evt, payload)
 *   helpers: peso, date, dateTime, ago, uid, esc, img, toast, initials, daysFrom, iso
 *   catalog: L.products(filter), L.product(id), L.dest(key), L.cat(key), L.priceOn(p, optionId, dateISO),
 *            L.calendar(pid, optionId, year, month) -> [{date, price, soldOut}], L.reviewsFor(pid), L.ratingBreakdown(pid)
 *   customer: L.signup, L.login, L.logout, L.me, L.toggleWish, L.cart*, L.checkPromo, L.placeOrder,
 *             L.ordersFor(userId), L.cancelItem, L.addReview, L.submitForm, L.openTicket, L.replyTicket
 *   desk:     L.staffLogin/staffLogout/staffMe, L.upsertContact, L.logActivity, L.sendEmail, L.createDeal,
 *             L.moveDeal, L.createTask, L.toggleTask, L.listMembers, L.sendCampaign, L.runWorkflows,
 *             L.contactStats, L.notify, L.saveProduct
 */
(function () {
  'use strict';
  const D = window.LAKBAY_DATA;
  const KEY = 'lakbay.demo.v1';
  const DAY = 86400000;
  const listeners = {};

  // ---------- helpers ----------
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const peso = (n) => '₱' + Math.round(Number(n) || 0).toLocaleString('en-PH');
  const iso = (d) => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const date = (d) => new Date(d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
  const dateTime = (d) => new Date(d).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const daysFrom = (d) => Math.round((new Date(iso(d)) - new Date(iso(Date.now()))) / DAY);
  function ago(d) {
    const s = (Date.now() - new Date(d).getTime()) / 1000;
    const dd = (n) => n + (n === 1 ? ' day' : ' days');
    if (s < 0) { const f = -s; if (f < 3600) return 'in ' + Math.round(f / 60) + ' min'; if (f < 86400) return 'in ' + Math.round(f / 3600) + ' h'; return 'in ' + dd(Math.round(f / 86400)); }
    if (s < 60) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago';
    if (s < 86400 * 30) return dd(Math.round(s / 86400)) + ' ago'; return date(d);
  }
  let counter = 0;
  const uid = (p) => (p || 'x') + Date.now().toString(36) + (counter++).toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = (k) => 'assets/img/' + k + '.jpg';
  const initials = (n) => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  function toast(msg, kind) {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast ' + (kind || ''); t.textContent = msg; box.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 3200);
  }

  // ---------- seed ----------
  function seed() {
    const R = mulberry32(2026);
    const pick = (a) => a[Math.floor(R() * a.length)];
    const between = (a, b) => a + Math.floor(R() * (b - a + 1));
    const now = Date.now();
    const S = { version: 1, seededAt: now, seq: { order: 1000, ticket: 300, deal: 100 } };

    // products
    S.products = D.P.map((r, i) => {
      const [id, title, dest, cat, im, price, oldPrice, duration, summary, highlights, gallery, badge] = r;
      const unit = cat === 'transport' ? 'vehicle' : (cat === 'connectivity' ? 'item' : 'person');
      let options;
      if (unit === 'vehicle') options = [{ id: 'sedan', name: 'Sedan (1–3 guests)', price }, { id: 'van', name: 'Van (4–10 guests)', price: Math.round(price * 1.9 / 10) * 10 }];
      else if (unit === 'item') options = [{ id: 'std', name: cat === 'connectivity' && id.includes('esim') ? 'eSIM (QR by email)' : 'Physical SIM (airport pickup)', price }, { id: 'plus', name: 'Bigger data plan', price: Math.round(price * 1.45 / 10) * 10 }];
      else if (cat === 'attractions' || cat === 'wellness') options = [{ id: 'std', name: 'Standard ticket', price }, { id: 'plus', name: cat === 'wellness' ? 'With hot stone add-on' : 'Ticket + photo package', price: Math.round(price * 1.35 / 10) * 10 }];
      else options = [{ id: 'shared', name: 'Join a group (shared)', price }, { id: 'private', name: 'Private tour for your group', price: Math.round(price * 1.85 / 10) * 10 }];
      const h = hash(id);
      return {
        id, title, dest, cat, img: im, gallery, price, oldPrice, duration, summary, highlights, badge,
        unit, options, childRate: unit === 'person' ? 0.75 : null,
        rating: Math.round((4.3 + (h % 60) / 100) * 10) / 10,
        reviewCount: 80 + (h % 4200),
        booked: 500 + (h % 38000),
        instant: id !== 'clark-hot-air-balloon',
        freeCancelHours: cat === 'connectivity' ? 0 : (id.includes('balloon') ? 72 : 24),
        capacity: 20,
        includes: highlights.concat(unit === 'person' && cat !== 'attractions' ? ['Licensed local guide', 'Travel insurance for the activity'] : ['Mobile voucher']),
        excludes: ['Personal expenses', 'Tips (optional)'].concat(cat === 'water' ? ['Environmental fee (pay on site, if any)'] : []),
        meet: unit === 'vehicle' ? 'Arrivals hall — driver holds a sign with your name' : (cat === 'attractions' ? 'Go straight to the entrance and show your mobile voucher' : (cat === 'connectivity' ? 'eSIM: QR sent by email · SIM: pickup counter at arrivals' : 'Hotel pickup within the town proper, or meet at the listed meeting point')),
        status: 'live', createdAt: now - (200 - i) * DAY
      };
    });

    // reviews
    S.reviews = [];
    S.products.forEach((p) => {
      const n = between(5, 9);
      for (let k = 0; k < n; k++) {
        const roll = R(); const rating = roll < 0.62 ? 5 : roll < 0.88 ? 4 : roll < 0.97 ? 3 : 2;
        S.reviews.push({ id: uid('rv'), productId: p.id, name: pick(D.FIRST) + ' ' + pick(D.LAST)[0] + '.', rating, text: pick(D.REVIEW_LINES[rating]), at: now - between(2, 170) * DAY, option: p.options[R() < 0.8 ? 0 : 1].name, verified: true });
      }
    });

    S.staff = D.STAFF.map((s) => Object.assign({}, s));
    S.companies = D.COMPANIES.map((c, i) => ({ id: 'co' + (i + 1), name: c[0], domain: c[1], industry: c[2], city: c[3], size: c[4], owner: i % 2 ? 'u2' : 'u1', createdAt: now - between(30, 170) * DAY }));

    // contacts
    const SOURCES = ['Website booking', 'Website booking', 'Website booking', 'Facebook ad', 'Google search', 'Referral', 'Newsletter form', 'Group trip form', 'Phone / walk-in'];
    S.contacts = []; S.activities = []; S.orders = []; S.users = []; S.tasks = []; S.deals = []; S.tickets = []; S.notifications = []; S.submissions = []; S.workflowRuns = []; S.carts = {};
    const used = new Set();
    for (let i = 0; i < 150; i++) {
      const first = pick(D.FIRST), last = pick(D.LAST);
      let email = (first + '.' + last).toLowerCase().replace(/[^a-z.]/g, '') + (used.has(first + last) ? between(2, 99) : '') + '@example.com';
      used.add(first + last);
      const created = now - Math.floor(Math.pow(R(), 0.8) * 178 + 2) * DAY - between(0, 86000) * 1000;
      const co = i < 26 ? S.companies[i % S.companies.length] : null;
      S.contacts.push({ id: 'c' + (i + 1), first, last, email, phone: '09' + between(15, 99) + ' ' + between(100, 999) + ' ' + between(1000, 9999), companyId: co ? co.id : null, owner: pick(['u1', 'u2', 'u2', 'u3']), lifecycle: 'lead', source: co ? 'Group trip form' : pick(SOURCES), tags: [], country: R() < 0.92 ? 'Philippines' : pick(['Singapore', 'UAE', 'USA', 'Hong Kong']), city: pick(['Quezon City', 'Makati', 'Pasig', 'Cebu City', 'Davao City', 'Taguig', 'Manila', 'Antipolo', 'Iloilo City']), createdAt: created, lastActivity: created, marketing: R() < 0.7, points: 0 });
    }
    S.contacts.forEach((c) => S.activities.push({ id: uid('a'), contactId: c.id, type: 'system', title: 'Contact created', body: 'Source: ' + c.source, at: c.createdAt, by: 'system' }));

    // demo customer
    const juan = { id: 'c0', first: 'Juan', last: 'Dela Cruz', email: 'juan@demo.lakbay', phone: '0917 555 0101', companyId: null, owner: 'u2', lifecycle: 'customer', source: 'Website booking', tags: ['Japan fan'], country: 'Philippines', city: 'Quezon City', createdAt: now - 120 * DAY, lastActivity: now - 2 * DAY, marketing: true, points: 0 };
    S.contacts.unshift(juan);
    S.users.push({ id: 'cu0', contactId: 'c0', name: 'Juan Dela Cruz', email: 'juan@demo.lakbay', phone: '0917 555 0101', password: 'Juan2026!', wishlist: ['fuji-kawaguchiko', 'elnido-tour-a', 'seoul-palace-hanbok'], createdAt: now - 120 * DAY });

    // orders
    const buyers = S.contacts.filter((c) => !c.companyId && c.source !== 'Newsletter form').slice(0, 118);
    const PAY = ['GCash', 'GCash', 'Card', 'Maya', 'Card'];
    function addOrder(c, when, forced) {
      const nItems = R() < 0.78 ? 1 : 2; const items = [];
      for (let k = 0; k < nItems; k++) {
        const p = forced && forced[k] ? S.products.find((x) => x.id === forced[k].pid) : pick(S.products);
        const opt = p.options[R() < 0.8 ? 0 : 1];
        const adults = p.unit === 'person' ? between(1, 4) : 1, children = p.unit === 'person' && R() < 0.25 ? between(1, 2) : 0;
        const dt = forced && forced[k] ? forced[k].date : when + between(3, 45) * DAY;
        const unitPrice = opt.price;
        const total = p.unit === 'person' ? Math.round(unitPrice * adults + unitPrice * p.childRate * children) : unitPrice * adults;
        items.push({ productId: p.id, title: p.title, optionId: opt.id, optionName: opt.name, date: iso(dt), adults, children, total, status: dt < now ? 'used' : 'confirmed', voucher: 'V' + hash(c.id + p.id + when).toString(36).toUpperCase().slice(0, 8) });
      }
      const subtotal = items.reduce((s, x) => s + x.total, 0);
      const promo = R() < 0.18 ? pick(['WELCOME10', 'BALIK300']) : null;
      const discount = promo === 'WELCOME10' ? Math.round(subtotal * 0.1) : promo === 'BALIK300' ? 300 : 0;
      if (!forced && R() < 0.06) items.forEach((x) => { x.status = 'cancelled'; x.refund = x.total; });
      const o = { id: 'o' + (++S.seq.order), ref: 'LKB-' + S.seq.order, contactId: c.id, userId: c.id === 'c0' ? 'cu0' : null, items, subtotal, discount, promo, total: subtotal - discount, payment: pick(PAY), createdAt: when, guest: { name: c.first + ' ' + c.last, email: c.email, phone: c.phone } };
      S.orders.push(o);
      S.activities.push({ id: uid('a'), contactId: c.id, type: 'booking', title: 'Booked ' + items.map((x) => x.title).join(' + '), body: o.ref + ' · ' + peso(o.total) + ' via ' + o.payment, at: when, by: 'system', ref: o.ref });
      S.activities.push({ id: uid('a'), contactId: c.id, type: 'email', title: 'Email sent: You\'re booked! Your Lakbay voucher ' + o.ref, body: 'Automatic — workflow "Booking confirmation"', at: when + 60000, by: 'workflow', opened: R() < 0.8 });
      c.lastActivity = Math.max(c.lastActivity, when);
      return o;
    }
    for (let i = 0; i < 235; i++) {
      // growth curve: more orders recently
      const age = Math.floor(Math.pow(R(), 1.35) * 175) + 1;
      const c = pick(buyers);
      const when = Math.max(c.createdAt, now - age * DAY - between(0, 80000) * 1000);
      addOrder(c, when);
    }
    // Juan's orders: 1 past, 2 upcoming
    addOrder(juan, now - 95 * DAY, [{ pid: 'bohol-countryside', date: now - 80 * DAY }]);
    addOrder(juan, now - 6 * DAY, [{ pid: 'fuji-kawaguchiko', date: now + 12 * DAY }, { pid: 'japan-esim', date: now + 11 * DAY }]);
    addOrder(juan, now - 2 * DAY, [{ pid: 'binondo-food-crawl', date: now + 5 * DAY }]);
    S.orders.sort((a, b) => a.createdAt - b.createdAt);

    // lifecycle from orders
    S.contacts.forEach((c) => {
      const n = S.orders.filter((o) => o.contactId === c.id).length;
      if (n >= 2) c.lifecycle = 'repeat'; else if (n === 1) c.lifecycle = 'customer';
      else c.lifecycle = c.source === 'Newsletter form' ? 'subscriber' : pick(['lead', 'lead', 'mql', 'subscriber']);
      if (n) { const spent = S.orders.filter((o) => o.contactId === c.id).reduce((s, o) => s + o.total, 0); c.points = Math.floor(spent / 100); }
      if (S.orders.some((o) => o.contactId === c.id && o.items.some((x) => ['tokyo', 'kyoto', 'osaka'].includes((S.products.find((p) => p.id === x.productId) || {}).dest)))) c.tags.push('Japan fan');
      if (S.orders.some((o) => o.contactId === c.id && o.total >= 12000)) c.tags.push('Big spender');
    });
    S.users[0].wishlist = ['fuji-kawaguchiko', 'elnido-tour-a', 'seoul-palace-hanbok'];

    // deals (group / corporate)
    const dealNames = ['Company outing — Boracay 3D2N', 'Team building — Tagaytay', 'Year-end trip — Bohol', 'Incentive trip — Tokyo', 'Family reunion — El Nido', 'Graduation trip — Siargao', 'Board retreat — Coron', 'Sales awards — Seoul', 'Church group — Vigan & Ilocos', 'Barkada trip — Cebu', 'School field trip — Manila heritage', 'Wedding guests — Boracay transfers', 'Medical conference side tours — Singapore', 'Christmas party — Clark balloon', 'Summer outing — Batangas dive'];
    const stageWeights = ['new', 'new', 'quoted', 'quoted', 'quoted', 'nego', 'nego', 'won', 'won', 'won', 'lost'];
    const corp = S.contacts.filter((c) => c.companyId);
    for (let i = 0; i < 32; i++) {
      const c = i < corp.length ? corp[i] : pick(S.contacts.slice(1));
      const stage = pick(stageWeights);
      const created = now - between(1, 150) * DAY;
      const amount = Math.round(between(18, 460) * 1000 / 500) * 500;
      const d = { id: 'd' + (++S.seq.deal), name: dealNames[i % dealNames.length] + (i >= dealNames.length ? ' (' + c.last + ')' : ''), contactId: c.id, companyId: c.companyId, amount, stage, owner: pick(['u1', 'u2', 'u2']), closeDate: iso(created + between(10, 60) * DAY), createdAt: created, stageAt: created + between(0, 9) * DAY, source: c.source, pax: between(8, 60), lostReason: stage === 'lost' ? pick(['Price too high', 'Chose another agency', 'Trip postponed', 'No reply']) : null };
      S.deals.push(d);
      if (stage === 'opportunity' || stage === 'nego' || stage === 'quoted') c.lifecycle = c.lifecycle === 'customer' || c.lifecycle === 'repeat' ? c.lifecycle : 'opportunity';
      S.activities.push({ id: uid('a'), contactId: c.id, dealId: d.id, type: 'deal', title: 'Deal created: ' + d.name, body: peso(amount) + ' · ' + d.pax + ' guests', at: created, by: d.owner });
      if (stage !== 'new') S.activities.push({ id: uid('a'), contactId: c.id, dealId: d.id, type: 'email', title: 'Email sent: Your group trip quote', body: 'Quote for ' + d.pax + ' guests attached.', at: created + DAY, by: d.owner, opened: true });
      if (R() < 0.6) S.activities.push({ id: uid('a'), contactId: c.id, dealId: d.id, type: 'call', title: 'Call — discussed dates and budget', body: pick(['Prefers a weekday departure.', 'Wants hotel near the beach.', 'Asked for a payment plan (50/50).', 'Needs official receipt for the company.']), at: created + 2 * DAY, by: d.owner });
    }

    // tasks
    const taskT = ['Call back about group quote', 'Send revised itinerary', 'Confirm hotel block', 'Follow up unpaid balance', 'Ask for review after trip', 'Prepare proposal deck', 'Check boat schedule with supplier', 'Reply to Facebook inquiry'];
    for (let i = 0; i < 16; i++) {
      const d = S.deals[i % S.deals.length];
      S.tasks.push({ id: uid('t'), title: taskT[i % taskT.length], due: iso(now + between(-4, 9) * DAY), contactId: d.contactId, dealId: d.id, owner: pick(['u1', 'u2', 'u3']), done: R() < 0.25, priority: pick(['High', 'Normal', 'Normal', 'Low']), createdAt: now - between(1, 20) * DAY });
    }

    // tickets
    const TK = [
      ['Can I change my date for Bohol tour?', 'Hi, we need to move our tour to next Saturday because of a flight change. Possible pa po ba?', 'High'],
      ['Refund for cancelled island hopping', 'The boat trip was cancelled because of weather. When will I get my refund?', 'High'],
      ['Voucher not showing', 'I paid with GCash but I can\'t see my voucher in My Bookings.', 'Urgent'],
      ['Child age for Fuji tour', 'Is a 4-year-old free on the Fuji day tour?', 'Normal'],
      ['Pickup time El Nido', 'What time is pickup at our hotel in Corong-Corong?', 'Normal'],
      ['eSIM not working', 'My Japan eSIM shows no signal after landing. Please help.', 'Urgent'],
      ['Official receipt for company', 'We need an official receipt under our company name for the Tagaytay booking.', 'Normal'],
      ['Wheelchair access', 'Is the Intramuros tour okay for my lola who uses a wheelchair?', 'Normal'],
      ['Promo code not working', 'WELCOME10 says invalid at checkout.', 'Low'],
      ['Add one more person', 'Can I add 1 adult to my Binondo food crawl booking?', 'Normal'],
      ['Lost item on boat', 'I left my sunglasses on the Coron tour boat yesterday.', 'Low'],
      ['Group discount?', 'Do you give discounts for 15 people?', 'Normal']
    ];
    TK.forEach((t, i) => {
      const c = S.contacts[2 + i * 7];
      const created = now - between(1, 120) * 3600000 - (i > 7 ? between(2, 30) * DAY : 0);
      const status = i < 3 ? 'New' : i < 6 ? 'Waiting on us' : i < 8 ? 'Waiting on customer' : 'Closed';
      const msgs = [{ from: 'customer', text: t[1], at: created }];
      if (status !== 'New') msgs.push({ from: 'staff', by: 'u3', text: 'Hi ' + c.first + '! Thanks for reaching out — checking this with our supplier now.', at: created + 50 * 60000 });
      if (status === 'Waiting on customer' || status === 'Closed') msgs.push({ from: 'staff', by: 'u3', text: status === 'Closed' ? 'All done! Let us know if you need anything else. 😊' : 'Could you send us your booking reference so we can update it?', at: created + 3 * 3600000 });
      S.tickets.push({ id: 'tk' + (++S.seq.ticket), ref: 'TK-' + S.seq.ticket, contactId: c.id, subject: t[0], status, priority: t[2], channel: pick(['Chat', 'Email', 'Messenger', 'Web form']), owner: status === 'New' ? null : 'u3', createdAt: created, updatedAt: msgs[msgs.length - 1].at, firstReplyAt: msgs[1] ? msgs[1].at : null, messages: msgs, csat: status === 'Closed' ? pick([5, 5, 4, 5, 3]) : null });
      S.activities.push({ id: uid('a'), contactId: c.id, type: 'ticket', title: 'Ticket opened: ' + t[0], body: 'Channel: chat / email', at: created, by: 'customer', ticketId: 'tk' + S.seq.ticket });
    });

    // forms
    S.forms = [
      { id: 'f-news', name: 'Newsletter sign-up', where: 'Homepage footer', fields: [{ k: 'email', label: 'Email', type: 'email', req: true }, { k: 'first', label: 'First name', type: 'text', req: false }], lifecycle: 'subscriber', active: true, createdAt: now - 170 * DAY },
      { id: 'f-group', name: 'Group & company trip request', where: '/group-trips page', fields: [{ k: 'first', label: 'First name', type: 'text', req: true }, { k: 'last', label: 'Last name', type: 'text', req: true }, { k: 'email', label: 'Email', type: 'email', req: true }, { k: 'phone', label: 'Mobile', type: 'tel', req: true }, { k: 'company', label: 'Company / group name', type: 'text', req: false }, { k: 'destination', label: 'Where to?', type: 'text', req: true }, { k: 'pax', label: 'Number of guests', type: 'number', req: true }, { k: 'when', label: 'Target dates', type: 'text', req: false }, { k: 'budget', label: 'Budget per person (₱)', type: 'number', req: false }, { k: 'notes', label: 'Anything else?', type: 'textarea', req: false }], lifecycle: 'mql', active: true, createdAt: now - 160 * DAY },
      { id: 'f-contact', name: 'Contact us', where: 'Help page', fields: [{ k: 'first', label: 'Name', type: 'text', req: true }, { k: 'email', label: 'Email', type: 'email', req: true }, { k: 'subject', label: 'Subject', type: 'text', req: true }, { k: 'message', label: 'Message', type: 'textarea', req: true }], lifecycle: 'lead', active: true, createdAt: now - 160 * DAY }
    ];
    S.contacts.filter((c) => c.source === 'Newsletter form').forEach((c) => S.submissions.push({ id: uid('s'), formId: 'f-news', contactId: c.id, data: { email: c.email, first: c.first }, at: c.createdAt }));
    S.deals.slice(0, 14).forEach((d) => { const c = S.contacts.find((x) => x.id === d.contactId); S.submissions.push({ id: uid('s'), formId: 'f-group', contactId: c.id, data: { first: c.first, last: c.last, email: c.email, phone: c.phone, company: c.companyId ? S.companies.find((x) => x.id === c.companyId).name : '', destination: d.name.split('— ')[1] || 'Boracay', pax: d.pax, when: 'Next quarter', budget: Math.round(d.amount / d.pax), notes: '' }, at: d.createdAt }); });

    // lists
    S.lists = [
      { id: 'l-cust', name: 'All customers', rules: { lifecycle: ['customer', 'repeat'] }, createdAt: now - 170 * DAY },
      { id: 'l-japan', name: 'Japan fans', rules: { tag: 'Japan fan' }, createdAt: now - 100 * DAY },
      { id: 'l-news', name: 'Newsletter subscribers', rules: { lifecycle: ['subscriber'] }, createdAt: now - 160 * DAY },
      { id: 'l-sleep', name: 'No booking in 60+ days', rules: { lifecycle: ['customer', 'repeat'], inactiveDays: 60 }, createdAt: now - 50 * DAY },
      { id: 'l-corp', name: 'Company contacts', rules: { hasCompany: true }, createdAt: now - 90 * DAY },
      { id: 'l-leads', name: 'Leads who have not booked yet', rules: { lifecycle: ['lead', 'mql', 'opportunity'] }, createdAt: now - 80 * DAY }
    ];

    // campaigns
    S.campaigns = [
      { id: 'cm1', name: 'Summer Island Sale', subject: 'Up to 20% off island hopping 🏝️', listId: 'l-cust', body: 'Hi {{first}},\n\nSummer is here! Book any island tour this week and save up to 20%.\n\nSee deals → lakbay demo', status: 'sent', sentAt: now - 120 * DAY, by: 'u4' },
      { id: 'cm2', name: 'Japan Autumn Leaves', subject: '{{first}}, Japan in autumn is calling 🍁', listId: 'l-japan', body: 'Hi {{first}},\n\nFuji, Kyoto, Osaka — book your autumn tours early. Use JAPAN500 for ₱500 off.', status: 'sent', sentAt: now - 75 * DAY, by: 'u4' },
      { id: 'cm3', name: 'Welcome series #1', subject: 'Welcome to Lakbay 🌴', listId: 'l-news', body: 'Hi {{first}},\n\nThanks for joining! Here is 10% off with WELCOME10.', status: 'sent', sentAt: now - 40 * DAY, by: 'u4' },
      { id: 'cm4', name: 'We miss you — ₱300 off', subject: '{{first}}, your next trip is waiting', listId: 'l-sleep', body: 'Hi {{first}},\n\nIt has been a while. Here is ₱300 off with BALIK300.', status: 'sent', sentAt: now - 12 * DAY, by: 'u4' },
      { id: 'cm5', name: 'Christmas Getaways', subject: 'Pasko getaways from ₱999 🎄', listId: 'l-cust', body: 'Hi {{first}},\n\nPlan your Christmas break now — PASKO15 gives 15% off (up to ₱1,500).', status: 'scheduled', scheduledFor: now + 3 * DAY, by: 'u4' },
      { id: 'cm6', name: 'Company outing ideas 2027', subject: 'Plan your 2027 company outing early', listId: 'l-corp', body: 'Hi {{first}},\n\nGet a free group quote for your 2027 outing. Reply to this email.', status: 'draft', by: 'u2' }
    ];
    S.campaigns.forEach((cm) => {
      if (cm.status !== 'sent') return;
      const rr = mulberry32(hash(cm.id));
      const sent = listMembersOf(S, S.lists.find((l) => l.id === cm.listId)).length || 40;
      const opened = Math.round(sent * (0.34 + rr() * 0.2)); const clicked = Math.round(opened * (0.2 + rr() * 0.15)); const booked = Math.max(1, Math.round(clicked * (0.08 + rr() * 0.1)));
      cm.stats = { sent, opened, clicked, booked, unsub: Math.round(sent * 0.004), revenue: booked * between(2500, 6500) };
    });

    // promos
    S.promos = [
      { code: 'WELCOME10', type: 'pct', value: 10, minSpend: 0, maxOff: 1000, firstOnly: true, active: true, uses: 41, label: '10% off your first booking (up to ₱1,000)' },
      { code: 'BALIK300', type: 'amt', value: 300, minSpend: 2000, active: true, uses: 23, label: '₱300 off ₱2,000+' },
      { code: 'JAPAN500', type: 'amt', value: 500, minSpend: 5000, country: 'Japan', active: true, uses: 9, label: '₱500 off Japan activities (₱5,000+)' },
      { code: 'PASKO15', type: 'pct', value: 15, minSpend: 1500, maxOff: 1500, active: true, uses: 0, label: '15% off (up to ₱1,500) — Christmas promo' }
    ];

    // workflows
    S.workflows = [
      { id: 'w1', name: 'Booking confirmation', trigger: 'booking.created', conditions: [], actions: [{ type: 'email', template: 'booking_confirm' }, { type: 'lifecycle', value: 'customer' }], enabled: true, runs: 0 },
      { id: 'w2', name: 'Big booking → thank-you call', trigger: 'booking.created', conditions: [{ field: 'total', op: '>=', value: 12000 }], actions: [{ type: 'tag', value: 'Big spender' }, { type: 'task', title: 'Thank-you call for big booking', owner: 'u2', dueDays: 1 }, { type: 'notify', text: 'Big booking received' }], enabled: true, runs: 0 },
      { id: 'w3', name: 'Group trip request → deal + follow-up', trigger: 'form.submitted', conditions: [{ field: 'formId', op: '=', value: 'f-group' }], actions: [{ type: 'deal', stage: 'new' }, { type: 'email', template: 'group_followup' }, { type: 'task', title: 'Send group quote within 24h', owner: 'u2', dueDays: 1 }, { type: 'notify', text: 'New group trip request' }], enabled: true, runs: 0 },
      { id: 'w4', name: 'Newsletter welcome', trigger: 'form.submitted', conditions: [{ field: 'formId', op: '=', value: 'f-news' }], actions: [{ type: 'email', template: 'welcome' }], enabled: true, runs: 0 },
      { id: 'w5', name: 'New support ticket → auto reply', trigger: 'ticket.created', conditions: [], actions: [{ type: 'email', template: 'ticket_ack' }, { type: 'notify', text: 'New support ticket' }], enabled: true, runs: 0 },
      { id: 'w6', name: 'Low review → service recovery', trigger: 'review.created', conditions: [{ field: 'rating', op: '<=', value: 3 }], actions: [{ type: 'task', title: 'Call customer about low review', owner: 'u3', dueDays: 0 }, { type: 'tag', value: 'Needs care' }, { type: 'notify', text: 'Low review posted' }], enabled: true, runs: 0 },
      { id: 'w7', name: 'Cancellation → refund email', trigger: 'booking.cancelled', conditions: [], actions: [{ type: 'email', template: 'refund_done' }], enabled: true, runs: 0 },
      { id: 'w8', name: 'New account → welcome', trigger: 'signup', conditions: [], actions: [{ type: 'email', template: 'welcome' }, { type: 'lifecycle', value: 'lead' }], enabled: false, runs: 0 }
    ];
    // past run counts (sample)
    S.workflows[0].runs = S.orders.length; S.workflows[1].runs = S.orders.filter((o) => o.total >= 12000).length;
    S.workflows[2].runs = 14; S.workflows[3].runs = S.contacts.filter((c) => c.source === 'Newsletter form').length; S.workflows[4].runs = S.tickets.length; S.workflows[5].runs = 4; S.workflows[6].runs = S.orders.filter((o) => o.items.some((x) => x.status === 'cancelled')).length;

    // notes on a few contacts
    S.contacts.slice(1, 30).forEach((c, i) => { if (i % 3 === 0) S.activities.push({ id: uid('a'), contactId: c.id, type: 'note', title: 'Note', body: pick(['Prefers morning tours.', 'Traveling with senior parents — avoid long hikes.', 'Asked about Japan visa requirements.', 'Vegetarian.', 'Celebrating anniversary in March.']), at: c.createdAt + DAY, by: pick(['u1', 'u2', 'u3']) }); });

    S.notifications = [
      { id: uid('n'), text: '3 new support tickets need a first reply', at: now - 2 * 3600000, read: false, link: '#/tickets' },
      { id: uid('n'), text: 'Campaign "We miss you — ₱300 off" got ' + (S.campaigns[3].stats ? S.campaigns[3].stats.booked : 2) + ' bookings', at: now - 26 * 3600000, read: false, link: '#/campaigns' },
      { id: uid('n'), text: 'Overdue tasks: please check your task list', at: now - 30 * 3600000, read: true, link: '#/tasks' }
    ];
    S.session = null; S.deskSession = null; S.cart = [];
    return S;
  }

  // ---------- list rules ----------
  function contactOrders(S, cid) { return S.orders.filter((o) => o.contactId === cid); }
  function listMembersOf(S, list) {
    if (!list) return [];
    const r = list.rules || {}; const now = Date.now();
    return S.contacts.filter((c) => {
      if (r.lifecycle && r.lifecycle.length && !r.lifecycle.includes(c.lifecycle)) return false;
      if (r.tag && !(c.tags || []).includes(r.tag)) return false;
      if (r.source && c.source !== r.source) return false;
      if (r.country && c.country !== r.country) return false;
      if (r.hasCompany && !c.companyId) return false;
      if (r.marketingOnly && !c.marketing) return false;
      if (r.inactiveDays) { const last = contactOrders(S, c.id).reduce((m, o) => Math.max(m, o.createdAt), 0); if (!last || now - last < r.inactiveDays * DAY) return false; }
      if (r.minSpend) { const sp = contactOrders(S, c.id).reduce((s, o) => s + o.total, 0); if (sp < r.minSpend) return false; }
      return true;
    });
  }

  // ---------- load / save ----------
  let S;
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { const x = JSON.parse(raw); if (x && x.version === 1 && Date.now() - x.seededAt < 14 * DAY) return x; } } catch (e) { /* ignore */ }
    const fresh = seed(); try { localStorage.setItem(KEY, JSON.stringify(fresh)); } catch (e) { /* ignore */ }
    return fresh;
  }
  S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn('save failed', e); } emit('change'); }
  function reset() { S = seed(); L.state = S; save(); emit('reset'); }
  function on(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); }
  function emit(evt, payload) { (listeners[evt] || []).forEach((fn) => { try { fn(payload); } catch (e) { console.error(e); } }); }
  window.addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { try { S = JSON.parse(e.newValue); L.state = S; emit('sync'); emit('change'); } catch (x) { /* ignore */ } } });

  // ---------- catalog ----------
  const product = (id) => S.products.find((p) => p.id === id);
  const dest = (k) => D.DESTINATIONS.find((d) => d.key === k);
  const cat = (k) => D.CATEGORIES.find((c) => c.key === k);
  function products(f) {
    f = f || {};
    let list = S.products.filter((p) => p.status === 'live');
    if (f.q) { const q = f.q.toLowerCase().trim(); list = list.filter((p) => (p.title + ' ' + p.summary + ' ' + (dest(p.dest) || {}).name + ' ' + (dest(p.dest) || {}).country + ' ' + (cat(p.cat) || {}).name).toLowerCase().includes(q)); }
    if (f.dest) list = list.filter((p) => p.dest === f.dest);
    if (f.country) list = list.filter((p) => (dest(p.dest) || {}).country === f.country);
    if (f.cat) list = list.filter((p) => p.cat === f.cat);
    if (f.min) list = list.filter((p) => p.price >= f.min);
    if (f.max) list = list.filter((p) => p.price <= f.max);
    if (f.instant) list = list.filter((p) => p.instant);
    if (f.freeCancel) list = list.filter((p) => p.freeCancelHours > 0);
    if (f.rating) list = list.filter((p) => p.rating >= f.rating);
    const s = f.sort || 'popular';
    if (s === 'popular') list.sort((a, b) => b.booked - a.booked);
    if (s === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (s === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (s === 'rating') list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    if (s === 'new') list.sort((a, b) => b.createdAt - a.createdAt);
    return list;
  }
  function priceOn(p, optionId, dISO) {
    const opt = p.options.find((o) => o.id === optionId) || p.options[0];
    if (!dISO || p.unit !== 'person') return opt.price;
    const d = new Date(dISO + 'T00:00:00'); const dow = d.getDay();
    let price = opt.price;
    if (dow === 0 || dow === 6) price = Math.round(price * 1.08 / 10) * 10;
    else if (hash(p.id + dISO) % 7 === 0) price = Math.round(price * 0.92 / 10) * 10; // weekday deal
    return price;
  }
  function bookedOn(pid, dISO) { return S.orders.reduce((s, o) => s + o.items.filter((x) => x.productId === pid && x.date === dISO && x.status !== 'cancelled').reduce((a, x) => a + x.adults + x.children, 0), 0); }
  function calendar(pid, optionId, year, month) {
    const p = product(pid); const out = []; const today = iso(Date.now());
    const days = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
      const di = iso(new Date(year, month, d));
      const past = di <= today;
      const soldOut = !past && (hash(pid + di) % 13 === 0 || bookedOn(pid, di) >= p.capacity);
      out.push({ date: di, day: d, past, soldOut, price: priceOn(p, optionId, di), left: Math.max(0, p.capacity - bookedOn(pid, di)) });
    }
    return out;
  }
  const reviewsFor = (pid) => S.reviews.filter((r) => r.productId === pid).sort((a, b) => b.at - a.at);
  function ratingBreakdown(pid) { const rs = reviewsFor(pid); const b = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }; rs.forEach((r) => b[r.rating]++); return b; }
  function saveProduct(p) { const i = S.products.findIndex((x) => x.id === p.id); if (i >= 0) S.products[i] = p; else S.products.push(p); save(); }

  // ---------- customers ----------
  const me = () => (S.session ? S.users.find((u) => u.id === S.session) : null);
  function signup(o) {
    const email = String(o.email || '').trim().toLowerCase();
    if (!email || !o.password || o.password.length < 6) return { ok: false, msg: 'Please enter an email and a password (6+ characters).' };
    if (S.users.some((u) => u.email === email)) return { ok: false, msg: 'This email already has an account. Log in instead.' };
    const parts = String(o.name || '').trim().split(/\s+/);
    const c = upsertContact({ email, first: parts[0] || '', last: parts.slice(1).join(' '), phone: o.phone, source: 'Website sign-up', lifecycle: 'lead', marketing: !!o.marketing });
    const u = { id: uid('cu'), contactId: c.id, name: o.name || email, email, phone: o.phone || '', password: o.password, wishlist: [], createdAt: Date.now() };
    S.users.push(u); S.session = u.id;
    logActivity({ contactId: c.id, type: 'system', title: 'Created a Lakbay account', by: 'customer' });
    runWorkflows('signup', { contactId: c.id });
    save(); return { ok: true, user: u };
  }
  function login(email, pw) { const u = S.users.find((x) => x.email === String(email).trim().toLowerCase() && x.password === pw); if (!u) return { ok: false, msg: 'Wrong email or password.' }; S.session = u.id; save(); return { ok: true, user: u }; }
  function logout() { S.session = null; save(); }
  function toggleWish(pid) { const u = me(); if (!u) return null; const i = u.wishlist.indexOf(pid); if (i >= 0) u.wishlist.splice(i, 1); else u.wishlist.push(pid); save(); return i < 0; }

  // cart
  function cartAdd(item) { S.cart.push(Object.assign({ key: uid('ci') }, item)); save(); }
  function cartRemove(key) { S.cart = S.cart.filter((x) => x.key !== key); save(); }
  function lineTotal(x) { const p = product(x.productId); if (!p) return 0; const unit = priceOn(p, x.optionId, x.date); return p.unit === 'person' ? Math.round(unit * x.adults + unit * p.childRate * (x.children || 0)) : unit * (x.qty || x.adults || 1); }
  function cartTotal(items) { return (items || S.cart).reduce((s, x) => s + lineTotal(x), 0); }
  function checkPromo(code, items, userId) {
    code = String(code || '').trim().toUpperCase(); if (!code) return { ok: false, discount: 0, msg: '' };
    const pr = S.promos.find((p) => p.code === code && p.active);
    if (!pr) return { ok: false, discount: 0, msg: 'This code is not valid.' };
    let base = cartTotal(items);
    if (pr.country) base = items.filter((x) => (dest((product(x.productId) || {}).dest) || {}).country === pr.country).reduce((s, x) => s + lineTotal(x), 0);
    if (base < pr.minSpend) return { ok: false, discount: 0, msg: 'Spend at least ' + peso(pr.minSpend) + (pr.country ? ' on ' + pr.country + ' activities' : '') + ' to use this code.' };
    if (pr.firstOnly && userId) { const u = S.users.find((x) => x.id === userId); if (u && S.orders.some((o) => o.contactId === u.contactId)) return { ok: false, discount: 0, msg: 'This code is for first bookings only.' }; }
    let off = pr.type === 'pct' ? Math.round(base * pr.value / 100) : pr.value; if (pr.maxOff) off = Math.min(off, pr.maxOff);
    return { ok: true, discount: Math.min(off, base), msg: pr.label, code };
  }
  function placeOrder(o) {
    const items = o.items || S.cart; if (!items.length) return { ok: false, msg: 'Your cart is empty.' };
    const u = me();
    const guest = o.guest || {}; const email = String(guest.email || (u && u.email) || '').trim().toLowerCase();
    if (!email || !guest.name) return { ok: false, msg: 'Please fill in your name and email.' };
    const parts = guest.name.trim().split(/\s+/);
    const c = upsertContact({ email, first: parts[0], last: parts.slice(1).join(' '), phone: guest.phone, source: 'Website booking' });
    const pr = o.promo ? checkPromo(o.promo, items, u && u.id) : { ok: false, discount: 0 };
    const subtotal = cartTotal(items);
    let pointsUsed = 0; if (o.usePoints && c.points) pointsUsed = Math.min(c.points, Math.floor((subtotal - pr.discount) * 0.2)); // 1 point = ₱1, max 20%
    const total = subtotal - pr.discount - pointsUsed;
    S.seq.order++;
    const order = {
      id: 'o' + S.seq.order, ref: 'LKB-' + S.seq.order, contactId: c.id, userId: u ? u.id : null,
      items: items.map((x) => { const p = product(x.productId); const opt = p.options.find((q) => q.id === x.optionId) || p.options[0]; return { productId: p.id, title: p.title, optionId: opt.id, optionName: opt.name, date: x.date, adults: x.adults || x.qty || 1, children: x.children || 0, total: lineTotal(x), status: p.instant ? 'confirmed' : 'pending', voucher: 'V' + uid('').toUpperCase().slice(-8) }; }),
      subtotal, discount: pr.ok ? pr.discount : 0, promo: pr.ok ? pr.code : null, pointsUsed, total, payment: o.payment || 'GCash', createdAt: Date.now(), guest: { name: guest.name, email, phone: guest.phone || '' }, special: o.special || ''
    };
    S.orders.push(order);
    if (pr.ok) { const p = S.promos.find((x) => x.code === pr.code); if (p) p.uses++; }
    c.points = (c.points || 0) - pointsUsed + Math.floor(total / 100);
    if (o.items == null) S.cart = [];
    logActivity({ contactId: c.id, type: 'booking', title: 'Booked ' + order.items.map((x) => x.title).join(' + '), body: order.ref + ' · ' + peso(order.total) + ' via ' + order.payment, by: 'customer', ref: order.ref });
    order.items.forEach((x) => { const p = product(x.productId); p.booked++; });
    if (o.marketing) c.marketing = true;
    runWorkflows('booking.created', { contactId: c.id, orderId: order.id, total: order.total, ref: order.ref, country: (dest(product(order.items[0].productId).dest) || {}).country });
    notify('New booking ' + order.ref + ' — ' + peso(order.total) + ' from ' + guest.name, '#/bookings/' + order.id);
    save(); emit('order', order);
    return { ok: true, order };
  }
  function ordersFor(userId) { const u = S.users.find((x) => x.id === userId); if (!u) return []; return S.orders.filter((o) => o.userId === userId || o.contactId === u.contactId).sort((a, b) => b.createdAt - a.createdAt); }
  function cancelItem(orderId, idx, by) {
    const o = S.orders.find((x) => x.id === orderId); if (!o) return { ok: false };
    const it = o.items[idx]; const p = product(it.productId);
    const hoursLeft = (new Date(it.date + 'T08:00:00') - Date.now()) / 3600000;
    const free = p.freeCancelHours > 0 && hoursLeft >= p.freeCancelHours;
    if (!free && by !== 'staff') return { ok: false, msg: p.freeCancelHours ? 'Free cancellation ended ' + p.freeCancelHours + 'h before the activity.' : 'This item can\'t be cancelled.' };
    it.status = 'cancelled'; it.refund = Math.round(it.total - (o.discount * it.total / o.subtotal || 0)); it.cancelledAt = Date.now();
    logActivity({ contactId: o.contactId, type: 'booking', title: 'Cancelled ' + it.title, body: o.ref + ' · refund ' + peso(it.refund), by: by === 'staff' ? (S.deskSession || 'staff') : 'customer', ref: o.ref });
    runWorkflows('booking.cancelled', { contactId: o.contactId, orderId: o.id, ref: o.ref, total: it.refund });
    notify('Cancellation on ' + o.ref + ' (' + it.title + ')', '#/bookings/' + o.id);
    save(); return { ok: true, refund: it.refund };
  }
  function addReview(pid, orderId, rating, text) {
    const u = me(); const name = u ? u.name.split(' ')[0] + ' ' + ((u.name.split(' ')[1] || ' ')[0] || '') + '.' : 'Guest';
    const o = S.orders.find((x) => x.id === orderId);
    const r = { id: uid('rv'), productId: pid, orderId, name, rating: Number(rating), text: text || '', at: Date.now(), verified: true, option: o ? (o.items.find((x) => x.productId === pid) || {}).optionName : '' };
    S.reviews.push(r);
    if (o) { const it = o.items.find((x) => x.productId === pid); if (it) it.reviewed = true; const c = S.contacts.find((x) => x.id === o.contactId); if (c) c.points = (c.points || 0) + 50; logActivity({ contactId: o.contactId, type: 'review', title: 'Left a ' + rating + '★ review', body: text, by: 'customer' }); runWorkflows('review.created', { contactId: o.contactId, rating: Number(rating), productId: pid }); }
    save(); return r;
  }
  function submitForm(formId, data) {
    const f = S.forms.find((x) => x.id === formId); if (!f) return { ok: false };
    const c = upsertContact({ email: data.email, first: data.first, last: data.last, phone: data.phone, source: f.name, lifecycle: f.lifecycle, company: data.company, marketing: formId === 'f-news' ? true : undefined });
    const sub = { id: uid('s'), formId, contactId: c.id, data, at: Date.now() }; S.submissions.push(sub);
    logActivity({ contactId: c.id, type: 'form', title: 'Submitted form: ' + f.name, body: Object.entries(data).filter(([k, v]) => v && !['email', 'first', 'last'].includes(k)).map(([k, v]) => k + ': ' + v).join(' · '), by: 'customer' });
    if (formId === 'f-contact') openTicket({ name: data.first, email: data.email, subject: data.subject, message: data.message, channel: 'Web form' }, true);
    runWorkflows('form.submitted', { contactId: c.id, formId, data });
    save(); return { ok: true, contact: c };
  }
  function openTicket(t, silentSave) {
    const parts = String(t.name || '').trim().split(/\s+/);
    const c = upsertContact({ email: t.email, first: parts[0], last: parts.slice(1).join(' '), source: t.channel === 'Chat' ? 'Website chat' : 'Contact form' });
    S.seq.ticket++;
    const tk = { id: 'tk' + S.seq.ticket, ref: 'TK-' + S.seq.ticket, contactId: c.id, subject: t.subject || 'Question from website chat', status: 'New', priority: /refund|urgent|not working|cancel/i.test(t.subject + ' ' + t.message) ? 'High' : 'Normal', channel: t.channel || 'Chat', owner: null, createdAt: Date.now(), updatedAt: Date.now(), messages: [{ from: 'customer', text: t.message, at: Date.now() }], orderRef: t.orderRef || null };
    S.tickets.push(tk);
    logActivity({ contactId: c.id, type: 'ticket', title: 'Ticket opened: ' + tk.subject, body: t.message, by: 'customer', ticketId: tk.id });
    runWorkflows('ticket.created', { contactId: c.id, ticketId: tk.id, ref: tk.ref });
    if (!silentSave) save();
    return tk;
  }
  function replyTicket(id, from, text, by) {
    const tk = S.tickets.find((x) => x.id === id); if (!tk) return null;
    tk.messages.push({ from, by, text, at: Date.now() }); tk.updatedAt = Date.now();
    if (from === 'staff') { if (!tk.firstReplyAt) tk.firstReplyAt = Date.now(); if (tk.status === 'New' || tk.status === 'Waiting on us') tk.status = 'Waiting on customer'; if (!tk.owner) tk.owner = by; logActivity({ contactId: tk.contactId, type: 'email', title: 'Replied to ticket ' + tk.ref, body: text, by }); }
    else { if (tk.status !== 'New') tk.status = 'Waiting on us'; notify('Customer replied on ' + tk.ref, '#/tickets/' + tk.id); }
    save(); return tk;
  }

  // ---------- CRM ----------
  const LC_ORDER = D.LIFECYCLE.map((x) => x.key);
  function upsertContact(o) {
    const email = String(o.email || '').trim().toLowerCase();
    let c = S.contacts.find((x) => x.email === email);
    if (!c) {
      c = { id: uid('c'), first: o.first || email.split('@')[0], last: o.last || '', email, phone: o.phone || '', companyId: null, owner: roundRobin(), lifecycle: o.lifecycle || 'lead', source: o.source || 'Website', tags: [], country: 'Philippines', city: '', createdAt: Date.now(), lastActivity: Date.now(), marketing: !!o.marketing, points: 0 };
      if (o.company) { let co = S.companies.find((x) => x.name.toLowerCase() === String(o.company).toLowerCase()); if (!co) { co = { id: uid('co'), name: o.company, domain: email.split('@')[1] || '', industry: '', city: '', size: '', owner: c.owner, createdAt: Date.now() }; S.companies.push(co); } c.companyId = co.id; }
      S.contacts.push(c);
      S.activities.push({ id: uid('a'), contactId: c.id, type: 'system', title: 'Contact created', body: 'Source: ' + c.source, at: Date.now(), by: 'system' });
      notify('New contact: ' + (c.first + ' ' + c.last).trim() + ' (' + c.source + ')', '#/contacts/' + c.id);
    } else {
      if (o.first && !c.first) c.first = o.first; if (o.last && !c.last) c.last = o.last; if (o.phone && !c.phone) c.phone = o.phone;
      if (o.lifecycle && LC_ORDER.indexOf(o.lifecycle) > LC_ORDER.indexOf(c.lifecycle)) c.lifecycle = o.lifecycle;
      if (o.marketing === true) c.marketing = true;
    }
    return c;
  }
  let rr = 0;
  function roundRobin() { const sales = S.staff.filter((s) => s.role === 'Sales' || s.role === 'Owner'); return sales[(rr++) % sales.length].id; }
  function logActivity(a) {
    const act = Object.assign({ id: uid('a'), at: Date.now(), by: S.deskSession || 'system' }, a);
    S.activities.push(act);
    const c = S.contacts.find((x) => x.id === a.contactId); if (c) c.lastActivity = act.at;
    return act;
  }
  function fill(tpl, ctx) { return String(tpl).replace(/\{\{(\w+)\}\}/g, (m, k) => (ctx[k] != null ? ctx[k] : '')); }
  function sendEmail(o) {
    const c = S.contacts.find((x) => x.id === o.contactId); if (!c) return null;
    const t = o.template ? D.EMAIL_TEMPLATES[o.template] : null;
    const ctx = Object.assign({ first: c.first, last: c.last }, o.ctx || {});
    const subject = fill(t ? t.subject : o.subject, ctx); const body = fill(t ? t.body : o.body, ctx);
    return logActivity({ contactId: c.id, dealId: o.dealId, type: 'email', title: 'Email sent: ' + subject, body, by: o.by || S.deskSession || 'workflow', campaignId: o.campaignId, opened: false });
  }
  function createDeal(o) {
    S.seq.deal++;
    const d = Object.assign({ id: 'd' + S.seq.deal, stage: 'new', owner: S.deskSession || roundRobin(), createdAt: Date.now(), stageAt: Date.now(), amount: 0, closeDate: iso(Date.now() + 30 * DAY), pax: 0 }, o);
    S.deals.push(d);
    logActivity({ contactId: d.contactId, dealId: d.id, type: 'deal', title: 'Deal created: ' + d.name, body: peso(d.amount) });
    const c = S.contacts.find((x) => x.id === d.contactId); if (c && LC_ORDER.indexOf('opportunity') > LC_ORDER.indexOf(c.lifecycle)) c.lifecycle = 'opportunity';
    return d;
  }
  function moveDeal(id, stage, extra) {
    const d = S.deals.find((x) => x.id === id); if (!d || d.stage === stage) return d;
    const from = d.stage; d.stage = stage; d.stageAt = Date.now(); Object.assign(d, extra || {});
    const st = D.STAGES.find((s) => s.key === stage);
    logActivity({ contactId: d.contactId, dealId: d.id, type: 'deal', title: 'Deal moved to ' + st.name, body: d.name + (d.lostReason && stage === 'lost' ? ' · Reason: ' + d.lostReason : '') });
    if (stage === 'won') { const c = S.contacts.find((x) => x.id === d.contactId); if (c && LC_ORDER.indexOf('customer') > LC_ORDER.indexOf(c.lifecycle)) c.lifecycle = 'customer'; runWorkflows('deal.won', { contactId: d.contactId, dealId: d.id, total: d.amount }); }
    save(); emit('deal', { d, from });
    return d;
  }
  function createTask(t) { const task = Object.assign({ id: uid('t'), done: false, priority: 'Normal', owner: S.deskSession || 'u1', createdAt: Date.now(), due: iso(Date.now() + DAY) }, t); S.tasks.push(task); if (task.contactId) logActivity({ contactId: task.contactId, dealId: task.dealId, type: 'task', title: 'Task created: ' + task.title, body: 'Due ' + date(task.due) }); return task; }
  function toggleTask(id) { const t = S.tasks.find((x) => x.id === id); if (t) { t.done = !t.done; t.doneAt = t.done ? Date.now() : null; save(); } return t; }
  function notify(text, link) { S.notifications.unshift({ id: uid('n'), text, link, at: Date.now(), read: false }); S.notifications = S.notifications.slice(0, 60); }

  function check(cond, ctx) {
    const v = ctx[cond.field];
    switch (cond.op) { case '>=': return Number(v) >= Number(cond.value); case '<=': return Number(v) <= Number(cond.value); case '>': return Number(v) > Number(cond.value); case '<': return Number(v) < Number(cond.value); case '=': return String(v) === String(cond.value); case '!=': return String(v) !== String(cond.value); default: return true; }
  }
  function runWorkflows(trigger, ctx) {
    const done = [];
    S.workflows.filter((w) => w.enabled && w.trigger === trigger).forEach((w) => {
      if (!(w.conditions || []).every((c) => check(c, ctx))) return;
      const c = S.contacts.find((x) => x.id === ctx.contactId); const steps = [];
      (w.actions || []).forEach((a) => {
        if (a.type === 'email' && c) { sendEmail({ contactId: c.id, template: a.template, ctx: { ref: ctx.ref || '' }, by: 'workflow' }); steps.push('Sent "' + (D.EMAIL_TEMPLATES[a.template] || {}).name + '"'); }
        if (a.type === 'lifecycle' && c && LC_ORDER.indexOf(a.value) > LC_ORDER.indexOf(c.lifecycle)) { c.lifecycle = a.value; steps.push('Lifecycle → ' + a.value); }
        if (a.type === 'tag' && c && !c.tags.includes(a.value)) { c.tags.push(a.value); steps.push('Tagged "' + a.value + '"'); }
        if (a.type === 'task' && c) { createTask({ title: a.title, owner: a.owner || c.owner, due: iso(Date.now() + (a.dueDays || 0) * DAY), contactId: c.id, priority: 'High', dealId: ctx.dealId }); steps.push('Task: ' + a.title); }
        if (a.type === 'deal' && c) { const dd = ctx.data || {}; const d = createDeal({ name: 'Group trip — ' + (dd.destination || 'TBD') + (dd.company ? ' (' + dd.company + ')' : ''), contactId: c.id, companyId: c.companyId, amount: (Number(dd.pax) || 10) * (Number(dd.budget) || 8000), pax: Number(dd.pax) || 10, stage: a.stage || 'new', owner: c.owner, source: 'Group trip form' }); ctx.dealId = d.id; steps.push('Deal created (' + peso(d.amount) + ')'); }
        if (a.type === 'points' && c) { c.points = (c.points || 0) + Number(a.value || 0); steps.push('+' + a.value + ' points'); }
        if (a.type === 'notify') { notify(a.text + (c ? ': ' + c.first + ' ' + c.last : ''), c ? '#/contacts/' + c.id : '#/'); steps.push('Team notified'); }
        if (a.type === 'owner' && c) { c.owner = a.value; steps.push('Owner → ' + ((S.staff.find((s) => s.id === a.value) || {}).short || a.value)); }
      });
      w.runs = (w.runs || 0) + 1; w.lastRun = Date.now();
      const run = { id: uid('wr'), workflowId: w.id, name: w.name, trigger, contactId: ctx.contactId, steps, at: Date.now() };
      S.workflowRuns.unshift(run); S.workflowRuns = S.workflowRuns.slice(0, 200);
      if (c) logActivity({ contactId: c.id, type: 'workflow', title: 'Workflow ran: ' + w.name, body: steps.join(' · '), by: 'workflow' });
      done.push(run);
    });
    return done;
  }
  function sendCampaign(id) {
    const cm = S.campaigns.find((x) => x.id === id); if (!cm) return null;
    const list = S.lists.find((l) => l.id === cm.listId);
    const members = listMembersOf(S, list).filter((c) => c.marketing !== false);
    const rnd = mulberry32(hash(cm.id + Date.now()));
    let opened = 0, clicked = 0, booked = 0;
    members.forEach((c) => {
      const a = sendEmail({ contactId: c.id, subject: cm.subject, body: cm.body, by: S.deskSession || 'u4', campaignId: cm.id });
      if (rnd() < 0.42) { opened++; if (a) a.opened = true; if (rnd() < 0.27) { clicked++; if (rnd() < 0.12) booked++; } }
    });
    cm.status = 'sent'; cm.sentAt = Date.now();
    cm.stats = { sent: members.length, opened, clicked, booked, unsub: Math.round(members.length * 0.004), revenue: booked * 3800, simulated: true };
    notify('Campaign "' + cm.name + '" sent to ' + members.length + ' contacts', '#/campaigns/' + cm.id);
    save(); return cm;
  }
  function contactStats(cid) {
    const os = contactOrders(S, cid);
    const spent = os.reduce((s, o) => s + o.items.filter((x) => x.status !== 'cancelled').reduce((a, x) => a + x.total, 0) - (o.discount || 0), 0);
    const acts = S.activities.filter((a) => a.contactId === cid);
    const emails = acts.filter((a) => a.type === 'email'); const opened = emails.filter((a) => a.opened).length;
    const forms = acts.filter((a) => a.type === 'form').length;
    const last = os.reduce((m, o) => Math.max(m, o.createdAt), 0);
    let score = Math.min(40, os.length * 15) + Math.min(20, forms * 10) + Math.min(15, opened * 3) + (last && Date.now() - last < 60 * DAY ? 15 : 0) + (S.deals.some((d) => d.contactId === cid && ['quoted', 'nego'].includes(d.stage)) ? 10 : 0);
    score = Math.min(100, score);
    return { orders: os.length, spent: Math.max(0, spent), lastBooking: last || null, emails: emails.length, opened, forms, score, temp: score >= 60 ? 'Hot' : score >= 30 ? 'Warm' : 'Cold' };
  }

  // staff auth
  function staffLogin(email, pw) { const s = S.staff.find((x) => x.email === String(email).trim().toLowerCase() && x.password === pw); if (!s) return { ok: false, msg: 'Wrong email or password.' }; S.deskSession = s.id; save(); return { ok: true, staff: s }; }
  function staffLogout() { S.deskSession = null; save(); }
  const staffMe = () => (S.deskSession ? S.staff.find((x) => x.id === S.deskSession) : null);
  const staff = (id) => S.staff.find((x) => x.id === id);

  // send scheduled campaigns whose time has come (checked on load and every minute)
  function runScheduled() { let n = 0; (S.campaigns || []).forEach((cm) => { if (cm.status === 'scheduled' && cm.scheduledFor && cm.scheduledFor <= Date.now()) { sendCampaign(cm.id); n++; } }); return n; }
  setTimeout(runScheduled, 0); setInterval(runScheduled, 60000);

  const L = window.L = {
    D, DAY, get state() { return S; }, set state(v) { S = v; },
    save, reset, on, emit,
    peso, iso, date, dateTime, ago, uid, esc, img, toast, initials, daysFrom, hash, mulberry32,
    products, product, dest, cat, priceOn, calendar, reviewsFor, ratingBreakdown, saveProduct, bookedOn,
    me, signup, login, logout, toggleWish, cartAdd, cartRemove, cartTotal, lineTotal, checkPromo, placeOrder, ordersFor, cancelItem, addReview, submitForm, openTicket, replyTicket,
    upsertContact, logActivity, sendEmail, createDeal, moveDeal, createTask, toggleTask, notify, runWorkflows, sendCampaign, contactStats,
    listMembers: (list) => listMembersOf(S, list), contactOrders: (cid) => contactOrders(S, cid),
    staffLogin, staffLogout, staffMe, staff
  };
})();
