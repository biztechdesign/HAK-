/* ==========================================================================
   HAK Plus — My account: order details and the sections of account.html
   (v1.0.0, D-502). Needs my-account.js (HK.account: sample store, orders, helpers).
   order-details.html?no=…      timeline, products, shipments, documents (BRD 11.1 WEB-105, WEB-107)
   account.html?section=…       quotes, design, returns, profile, addresses, logos, preferences,
                                newsletter, users, credit, quick-order (BRD 11.1 section 7)
   Every record is prototype data (data-proto). Changes are kept for this browser tab; nothing is sent.
   ========================================================================== */
(function () {
  'use strict';
  const HK = window.HK; const A = HK && HK.account; if (!A) return;
  const C = window.HK_CATALOGUE; const CM = HK.commerce;
  const { icon, badge, thumb, money, num, day, today, product, colourLabel, orderTotal, store, save } = A;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => HK.escapeHTML(String(s == null ? '' : s));
  const params = new URLSearchParams(location.search);
  const addDays = (iso, n) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

  /* ----------------------------------------------- Timeline and shipment */
  const STEPS = [['confirmed', 'Confirmed', 'task_alt'], ['production', 'In production', 'precision_manufacturing'], ['shipped', 'Shipped', 'local_shipping'], ['delivered', 'Delivered', 'check_circle']];
  A.timelineHTML = (o) => {
    const at = STEPS.findIndex(([k]) => k === o.status); const gap = [0, 3, 8, 10];
    return `<ol class="hk-timeline" aria-label="Order progress">${STEPS.map(([, label, ic], i) => `<li class="${i < at || o.status === 'delivered' ? 'is-done' : i === at ? 'is-current' : ''}"${i === at ? ' aria-current="step"' : ''}><span class="hk-timeline__mark">${icon(i < at || o.status === 'delivered' ? 'check' : ic)}</span><strong>${label}</strong>${i <= at && addDays(o.date, gap[i]) <= today() ? `<small>${day(addDays(o.date, gap[i]))}</small>` : ''}</li>`).join('')}</ol>`;
  };
  A.shipmentHTML = (o) => (['shipped', 'delivered'].includes(o.status)
    ? `<dl class="hk-acct-dl"><div><dt>Shipment</dt><dd dir="ltr">SH-${esc(o.no.slice(-4))}-1</dd></div><div><dt>Status</dt><dd>${o.status === 'shipped' ? 'On its way' : 'Delivered'}</dd></div></dl>`
    : '<p class="hk-acct-sec__text">The shipment and its tracking link appear here when your order leaves our warehouse.</p>');

  /* -------------------------------------------------------- Order details */
  function initDetails() {
    const root = $('[data-order-details]'); if (!root) return;
    const o = A.orders.find((x) => x.no === params.get('no')) || A.orders.find((x) => x.status === 'production');
    $('#order-title').textContent = `Order ${o.no}`; document.title = `Order ${o.no} | HAK Plus`;
    $('[data-crumb]').textContent = `Order ${o.no}`;
    $('[data-order-sub]').innerHTML = `${badge(A.ORDER_STATUS[o.status])} <span>${esc(A.ORDER_TYPE[o.type])} · ${day(o.date)} · placed by ${esc(o.by)}${o.po ? ` · ${esc(o.po)}` : ''}</span>`;
    const waiting = ['approval', 'declined'].includes(o.status);
    const sec = (id, title, body) => `<section class="hk-acct-card" id="${id}" aria-labelledby="${id}-t"><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="${id}-t">${title}</h2></div></div>${body}</section>`;
    root.innerHTML = [
      waiting ? `<div class="hk-alert hk-alert--${o.status === 'approval' ? 'warning' : 'neutral'}">${icon('info')}<div class="hk-alert__body"><p>${o.status === 'approval' ? 'This order waits for the approval of your company admin. It is sent to HAK Plus after approval. <a class="hk-link" href="order-history.html?view=approval">Review orders to approve</a>' : 'Your company admin declined this order, so it was not sent to HAK Plus.'}</p></div></div>` : sec('progress', 'Progress', A.timelineHTML(o)),
      sec('items', 'Products', `<div class="hk-tiers-wrap hk-acct-table-wrap"><table class="hk-tiers hk-tiers--static hk-acct-table hk-acct-table--orders" aria-labelledby="items-t"><thead><tr><th scope="col">Product</th><th scope="col">Colour</th><th scope="col" class="is-num">Quantity</th><th scope="col" class="is-num">Price</th></tr></thead><tbody>${o.lines.map((l) => { const p = product(l.sku); return `<tr><th scope="row"><a class="hk-acct-item" href="product.html?sku=${encodeURIComponent(l.sku)}">${thumb(p)}<span><strong>${esc(p.name)}</strong><small dir="ltr">${esc(l.sku)}</small></span></a></th><td data-label="Colour">${esc(colourLabel(l.colour))}</td><td class="is-num" data-label="Quantity">${num(l.qty)}</td><td class="is-num" data-label="Price">${p.price == null ? 'In your quotation' : money(p.price * l.qty)}</td></tr>`; }).join('')}</tbody></table></div>
        <dl class="hk-acct-dl"><div><dt>Order total, including 5% VAT</dt><dd>${money(orderTotal(o))}</dd></div></dl>`),
      waiting ? '' : sec('shipments', 'Shipments', A.shipmentHTML(o)),
      waiting ? '' : sec('documents', 'Artwork and documents', `<ul class="hk-acct-cards" role="list"><li><strong>Artwork proof</strong><p>${o.status === 'confirmed' ? 'Our team is preparing your proof.' : 'Approved.'}</p>${o.status === 'confirmed' ? '' : `<div class="hk-acct-cards__acts"><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-doc="artwork proof">View proof</button></div>`}</li><li><strong>Invoice</strong><p>${o.status === 'delivered' || o.status === 'shipped' ? 'PDF, including VAT.' : 'Available after your order is shipped.'}</p>${o.status === 'delivered' || o.status === 'shipped' ? '<div class="hk-acct-cards__acts"><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-doc="invoice">Download invoice</button></div>' : ''}</li></ul>`),
      `<div class="hk-acct-form__actions">${waiting ? '' : `<button type="button" class="hk-btn" data-again>${icon('replay')}Reorder</button>`}${o.status === 'delivered' ? `<a class="hk-btn hk-btn--secondary" href="account.html?section=returns&order=${encodeURIComponent(o.no)}">Request a return</a>` : ''}<a class="hk-btn hk-btn--ghost" href="order-history.html">Back to order history</a></div>`,
    ].join('');
    root.addEventListener('click', (e) => {
      if (e.target.closest('[data-again]')) A.reorder(o);
      const d = e.target.closest('[data-doc]'); if (d) HK.toast(`Prototype: the ${d.dataset.doc} of order ${o.no} would open as a PDF.`);
    });
    if (location.hash) { const t = $(location.hash); if (t) t.scrollIntoView(); }
  }

  /* ------------------------------------------------------ Account sections */
  const KEY = 'hk-account-pages-v1';
  const SAMPLE = {
    quotes: [
      ['Q-2026-0412', '2026-12-08', 'quoted', 'Ramadan kits, 100 sets', '2027-01-07'], ['Q-2026-0409', '2026-12-04', 'pending', 'Branded lanyards, 1,000 pieces', ''],
      ['Q-2026-0388', '2026-11-12', 'converted', 'Caps with embroidery, 1,000 pieces', ''], ['Q-2026-0371', '2026-10-21', 'accepted', 'Wireless charging notebooks, 60 pieces', '2026-11-20'], ['Q-2026-0340', '2026-09-02', 'expired', 'Canvas bags, 500 pieces', '2026-10-02'],
    ],
    designs: [['DR-118', '2026-12-07', 'Logo redraw for a bottle print', 'progress'], ['DR-104', '2026-11-18', 'Wrap-around design for a mug', 'done']],
    returns: [['RT-031', '55000019', 'Damaged on arrival, 12 pieces', 'review']],
    addresses: [
      { id: 'a1', label: 'Head office', text: 'Office 12, Al Noor Building, Al Qusais Industrial Area 2', city: 'Dubai', phone: '+971 50 000 0000', invoice: true, ship: false },
      { id: 'a2', label: 'Warehouse', text: 'Warehouse 4, Street 9, Al Qusais Industrial Area 2', city: 'Dubai', phone: '+971 50 000 0001', invoice: false, ship: true },
    ],
    logos: [['Al Noor Trading', 'PNG'], ['Al Noor Trading, one colour', 'SVG']],
    users: [['Sara Ahmed', 'sara@alnoor-trading.example', 'Company admin', 'active'], ['Omar Khalid', 'omar@alnoor-trading.example', 'Buyer', 'active'], ['Lina Haddad', 'lina@alnoor-trading.example', 'Buyer', 'active'], ['Yousef Karim', 'yousef@alnoor-trading.example', 'Finance', 'waiting']],
    news: { offers: true, catalogue: true, events: false }, creditAsked: false,
  };
  const data = (() => { try { return { ...JSON.parse(JSON.stringify(SAMPLE)), ...JSON.parse(sessionStorage.getItem(KEY) || '{}') }; } catch (e) { return JSON.parse(JSON.stringify(SAMPLE)); } })();
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage unavailable */ } };
  const QS = { pending: ['Pending', 'hk-badge--warning', 'schedule'], quoted: ['Quoted', 'hk-badge--brand', 'request_quote'], accepted: ['Accepted', 'hk-badge--success', 'check_circle'], converted: ['Ordered', 'hk-badge--success', 'task_alt'], expired: ['Expired', '', 'event_busy'] };

  const field = (id, label, attrs = '', o = {}) => `<div class="hk-field"><label class="hk-label" for="${id}">${label}${o.req === false ? ' <span class="hk-label__opt">(optional)</span>' : '<span class="hk-label__req" aria-hidden="true">*</span><span class="sr-only"> (required)</span>'}</label>${o.control || `<input class="hk-input" id="${id}" name="${id}"${o.req === false ? '' : ' required'} ${attrs}>`}</div>`;
  const select = (id, label, opts, req = true) => field(id, label, '', { req, control: `<select class="hk-select" id="${id}" name="${id}"${req ? ' required' : ''}><option value="">Choose</option>${opts.map((v) => `<option>${esc(v)}</option>`).join('')}</select>` });
  const area = (id, label, req = true) => field(id, label, '', { req, control: `<textarea class="hk-textarea" id="${id}" name="${id}" rows="4"${req ? ' required' : ''}></textarea>` });
  const file = (id, label, accept, hint, req) => `<div class="hk-field"><span class="hk-label" id="${id}-l">${label}${req ? '<span class="hk-label__req" aria-hidden="true">*</span>' : ' <span class="hk-label__opt">(optional)</span>'}</span><div class="hk-file"><span class="material-symbols-rounded icon-32" aria-hidden="true">upload_file</span><span class="hk-file__title">Drop the file here or browse</span><span class="hk-caption">${hint}</span><input type="file" id="${id}" name="${id}" accept="${accept}" aria-labelledby="${id}-l" data-max-mb="10" data-hk-file-list="${id}-list"${req ? ' required' : ''}></div><ul class="hk-file__list" id="${id}-list" aria-live="polite"></ul></div>`;
  const form = (id, title, body, cta) => `<section class="hk-acct-card" aria-labelledby="${id}-t"><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="${id}-t">${title}</h2></div></div><form class="hk-acct-form" id="${id}" data-hk-validate data-hk-custom-success novalidate><div data-hk-form-summary hidden></div>${body}<div class="hk-acct-form__actions"><button type="submit" class="hk-btn">${cta}</button></div></form></section>`;
  const two = (...f) => `<div class="hk-form-grid">${f.join('')}</div>`;
  const table = (id, title, heads, rows) => `<section class="hk-acct-card" aria-labelledby="${id}-t"><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="${id}-t">${title}</h2></div></div><div class="hk-tiers-wrap hk-acct-table-wrap"><table class="hk-tiers hk-tiers--static hk-acct-table hk-acct-table--orders" aria-labelledby="${id}-t" data-proto><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td data-label="${heads[i]}">${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  const toggle = (id, k, on, title, text) => `<div class="hk-cookie__opt"><div><p class="hk-cookie__opt-title" id="${id}">${title}</p><p class="hk-cookie__opt-text">${text}</p></div><button type="button" class="hk-switch" role="switch" data-hk-bound="1" aria-checked="${!!on}" aria-labelledby="${id}" data-toggle="${k}"><span class="hk-switch__track"></span></button></div>`;
  let notice = '';
  const done = (msg) => { notice = msg; keep(); render(); $('[data-acct-notice]').focus(); };

  const SECTIONS = {
    quotes: { title: 'Quotes and drafts', sub: 'Quotation requests and quotations from our sales team.', html: () => table('quotes', 'Quotations', ['Quotation', 'Request', 'Date', 'Valid until', 'Status', 'Actions'],
      data.quotes.map(([n, d, s, t, v]) => [`<span dir="ltr">${n}</span>`, esc(t), day(d), v ? day(v) : '–', badge(QS[s]), s === 'pending' ? '<span class="hk-acct-sec__text">Our team is preparing it</span>' : `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-quote="${n}">View quotation<span class="sr-only"> ${n}</span></button>`]))
      + '<p class="hk-acct-sec__text">To accept or change a quotation, reply to your account manager or <a class="hk-link" href="contact.html">contact us</a>.</p>' },
    design: { title: 'Design requests', sub: 'Ask our designers to prepare or correct your artwork.', html: () => table('designs', 'Your requests', ['Request', 'Subject', 'Date', 'Status'], data.designs.map(([n, d, t, s]) => [n, esc(t), day(d), badge(s === 'done' ? ['Completed', 'hk-badge--success', 'check_circle'] : s === 'new' ? ['Received', 'hk-badge--warning', 'schedule'] : ['In progress', 'hk-badge--info', 'draw'])]))
      + form('design-form', 'New design request', field('subject', 'Subject', 'maxlength="80"') + area('brief', 'What should we design?') + file('ref', 'Logo or reference file', '.pdf,.ai,.eps,.svg,.png,.jpg', 'AI, EPS, SVG, PDF, PNG or JPG · up to 10 MB', false), 'Send request'),
      valid: (f) => { data.designs.unshift([`DR-${120 + data.designs.length}`, today(), f.subject.value, 'new']); done('Design request received. Our team confirms the fee before any work starts.'); } },
    returns: { title: 'Returns', sub: 'Report a problem with a delivered order.', html: () => {
      const orders = A.orders.filter((o) => o.status === 'delivered').map((o) => o.no);
      return table('returns', 'Your returns', ['Return', 'Order', 'Reason', 'Status'], data.returns.map(([n, o, r]) => [n, `<a class="hk-link" href="order-details.html?no=${o}">${o}</a>`, esc(r), badge(['In review', 'hk-badge--warning', 'schedule'])]))
        + form('return-form', 'New return request', two(select('order', 'Order number', orders), select('reason', 'Reason', ['Damaged on arrival', 'Wrong product or colour', 'Branding is not as approved', 'Other'])) + area('details', 'What happened, and how many pieces?') + file('photo', 'Photo of the problem', '.jpg,.jpeg,.png', 'JPG or PNG · up to 10 MB', false), 'Send return request'); },
      after: (root) => { const s = $('#order', root); if (params.get('order')) s.value = params.get('order'); },
      valid: (f) => { data.returns.unshift([`RT-0${32 + data.returns.length}`, f.order.value, f.reason.value]); done('Return request received. Our team reviews it and replies by email.'); } },
    profile: { title: 'Profile settings', sub: 'Your contact details and password.', html: () => { const a = store.account;
      return form('profile-form', 'Contact details', two(field('name', 'Full name', `autocomplete="name" value="${esc(a.name)}"`), field('email', 'Email', `type="email" autocomplete="email" value="${esc(a.email)}"`), field('phone', 'Phone number', `type="tel" autocomplete="tel" value="${esc(a.phone)}"`), field('company', 'Company', `value="${esc(a.company)}" readonly aria-describedby="co-note"`)) + '<p class="hk-acct-sec__text" id="co-note">To change your company name or tax registration number, contact us. We check new documents first.</p>', 'Save changes')
        + `<section class="hk-acct-card" aria-labelledby="pw-t"><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="pw-t">Password</h2><p class="hk-acct-sec__text">We email you a link to choose a new password.</p></div></div><div class="hk-acct-form__actions"><button type="button" class="hk-btn hk-btn--secondary" data-pw>Email me a link</button></div></section>`; },
      valid: () => { Object.assign(store.account, { name: $('#name').value, email: $('#email').value, phone: $('#phone').value }); save(); done('Your details are saved.'); } },
    addresses: { title: 'Addresses', sub: 'Used at checkout. Choose one address for invoices and one for delivery.', html: () => `<section class="hk-acct-card" aria-labelledby="addr-t"><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="addr-t">Saved addresses</h2></div></div><ul class="hk-acct-cards" role="list" data-proto>${data.addresses.map((a) => `<li><strong>${esc(a.label)}</strong><p>${esc(a.text)}<br>${esc(a.city)}, United Arab Emirates<br><span dir="ltr">${esc(a.phone)}</span></p><p>${a.invoice ? badge(['Invoice', '', 'receipt_long']) : ''} ${a.ship ? badge(['Delivery', '', 'local_shipping']) : ''}</p><div class="hk-acct-cards__acts">${a.invoice ? '' : `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-addr-inv="${a.id}">Use for invoices</button>`}${a.ship ? '' : `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-addr-ship="${a.id}">Use for delivery</button>`}${a.invoice || a.ship ? '' : `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-addr-del="${a.id}">Remove<span class="sr-only"> ${esc(a.label)}</span></button>`}</div></li>`).join('')}</ul></section>`
      + form('addr-form', 'Add an address', two(field('label', 'Address name', 'maxlength="40"'), field('phone', 'Phone number', 'type="tel" autocomplete="tel"')) + field('street', 'Building and street', 'autocomplete="street-address"') + select('emirate', 'Emirate', ['Abu Dhabi', 'Ajman', 'Dubai', 'Fujairah', 'Ras Al Khaimah', 'Sharjah', 'Umm Al Quwain']), 'Save address'),
      valid: () => { data.addresses.push({ id: `a${Date.now()}`, label: $('#label').value, text: $('#street').value, city: $('#emirate').value, phone: $('#phone').value }); done('Address saved.'); } },
    logos: { title: 'My logos', sub: 'Keep your artwork here and use it again on any product.', html: () => `<section class="hk-acct-card" aria-labelledby="logos-t"><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="logos-t">Saved logos</h2></div></div>${data.logos.length ? `<ul class="hk-acct-cards" role="list" data-proto>${data.logos.map(([n, t], i) => `<li><span class="hk-acct-logo">${icon('image')}</span><strong>${esc(n)}</strong><p>${esc(t)}</p><div class="hk-acct-cards__acts"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-logo-del="${i}">Remove<span class="sr-only"> ${esc(n)}</span></button></div></li>`).join('')}</ul>` : '<p class="hk-acct-sec__text">No logos yet. Add your first one below.</p>'}</section>`
      + form('logo-form', 'Add a logo', field('logoName', 'Logo name', 'maxlength="60"') + file('logoFile', 'Logo file', '.ai,.eps,.svg,.pdf,.png', 'AI, EPS, SVG, PDF or PNG · up to 10 MB', true), 'Save logo'),
      valid: () => { const f = $('#logoFile').files[0]; data.logos.unshift([$('#logoName').value, f ? f.name.split('.').pop().toUpperCase() : 'File']); done('Logo saved.'); } },
    preferences: { title: 'Data and preferences', sub: 'Cookies and the personal data we hold.', html: () => `<section class="hk-acct-card" aria-labelledby="ck-t"><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="ck-t">Cookies</h2><p class="hk-acct-sec__text">Change which optional cookies we may use.</p></div></div><div class="hk-acct-form__actions"><button type="button" class="hk-btn hk-btn--secondary" data-cookies>Cookie settings</button></div></section>
      <section class="hk-acct-card" aria-labelledby="dt-t"><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="dt-t">Your data</h2><p class="hk-acct-sec__text">Ask for a copy of your personal data, or ask us to delete it. Invoices are kept as long as the law requires.</p></div></div><div class="hk-acct-form__actions"><button type="button" class="hk-btn hk-btn--secondary" data-privacy="copy">Request a copy</button><button type="button" class="hk-btn hk-btn--ghost" data-privacy="deletion">Request deletion</button></div></section>` },
    newsletter: { title: 'Newsletter emails', sub: 'Choose which emails we send you.', html: () => `<section class="hk-acct-card" aria-labelledby="nl-t"><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="nl-t">Email topics</h2></div></div>${toggle('nl1', 'offers', data.news.offers, 'New products and offers', 'New arrivals and seasonal collections.')}${toggle('nl2', 'catalogue', data.news.catalogue, 'Catalogue updates', 'When a new catalogue is available.')}${toggle('nl3', 'events', data.news.events, 'Events', 'Invitations to HAK Plus events and exhibitions.')}<p class="hk-acct-sec__text">Emails about your orders are always sent.</p></section>` },
    users: { title: 'User management', sub: 'People in your company who can order on this account.', html: () => table('users', 'Users', ['Name', 'Email', 'Role', 'Status'], data.users.map(([n, e, r, s]) => [esc(n), `<span dir="ltr">${esc(e)}</span>`, esc(r), badge(s === 'active' ? ['Active', 'hk-badge--success', 'check_circle'] : ['Waiting for HAK Plus', 'hk-badge--warning', 'schedule'])]))
      + form('user-form', 'Add a user', two(field('userName', 'Full name'), field('userEmail', 'Work email', 'type="email"')) + select('userRole', 'Role', ['Company admin', 'Buyer', 'Finance']) + '<p class="hk-acct-sec__text">A buyer places orders. Finance sees invoices and credit. A company admin does both and manages users. HAK Plus approves each new user before they can sign in.</p>', 'Add user'),
      valid: () => { data.users.push([$('#userName').value, $('#userEmail').value, $('#userRole').value, 'waiting']); done('User added. They receive an email after HAK Plus approves the account.'); } },
    credit: { title: 'Credit', sub: 'Your credit terms and balance.', html: () => { const acc = CM.account(); const t = acc.creditTerms || { limit: 50000, used: 12500, overdue: 0 };
      return `<section class="hk-acct-card" aria-labelledby="cr-t"><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="cr-t">Credit summary</h2></div></div><dl class="hk-acct-dl" data-proto><div><dt>Credit limit</dt><dd>${money(t.limit)}</dd></div><div><dt>Used</dt><dd>${money(t.used)}</dd></div><div><dt>Available</dt><dd>${money(t.limit - t.used)}</dd></div><div><dt>Overdue</dt><dd>${money(t.overdue)}</dd></div></dl></section>`
        + (data.creditAsked ? `<div class="hk-alert hk-alert--info">${icon('schedule')}<div class="hk-alert__body"><p>Your request for a higher limit is in review by our Accounts team.</p></div></div>` : form('credit-form', 'Request a higher limit', two(field('limit', 'Requested limit (AED)', 'type="number" min="1" step="1" inputmode="numeric"'), field('volume', 'Expected yearly purchases (AED)', 'type="number" min="1" step="1" inputmode="numeric"')) + file('lic', 'Trade licence', '.pdf,.jpg,.png', 'PDF, JPG or PNG · up to 10 MB', true), 'Send request')); },
      valid: () => { data.creditAsked = true; done('Request received. Our Accounts team replies by email.'); } },
    'quick-order': { title: 'Quick order', sub: 'Know your product codes? Add several products to the cart at once.', html: () => `<section class="hk-acct-card" aria-labelledby="qo-t"><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="qo-t">Products</h2></div></div><form class="hk-acct-form" data-quick novalidate><datalist id="qo-skus">${C.products.filter(quickOk).map((p) => `<option value="${esc(p.sku)}">${esc(p.name)}</option>`).join('')}</datalist><div class="hk-quick-rows" data-quick-rows>${[1, 2, 3].map(quickRow).join('')}</div><p class="hk-field-msg hk-field-msg--error" role="alert" data-quick-error hidden></p><div class="hk-acct-form__actions"><button type="submit" class="hk-btn hk-btn--accent">Add to cart</button><button type="button" class="hk-btn hk-btn--secondary" data-quick-more>${icon('add')}Add a row</button></div><p class="hk-acct-sec__text">Products are added without branding. Products with sizes, gift sets and made-to-order products open on their own page.</p></form></section>` },
  };
  const quickOk = (p) => p.price != null && p.stock === 'in' && !['custom', 'quote'].includes(p.type) && !(p.sizes && p.sizes.length) && p.cat !== 'gift-sets';
  let rowNo = 3;
  function quickRow(i) { return `<div class="hk-quick-row" data-quick-row><div class="hk-field"><label class="hk-label" for="qo-s${i}">Product code</label><input class="hk-input" id="qo-s${i}" list="qo-skus" autocomplete="off" spellcheck="false" dir="ltr" data-quick-sku aria-describedby="qo-n${i}"><p class="hk-quick-row__name" id="qo-n${i}" aria-live="polite"></p></div><div class="hk-field"><label class="hk-label" for="qo-q${i}">Quantity</label><input class="hk-input" id="qo-q${i}" type="number" min="1" step="1" inputmode="numeric" data-quick-qty></div><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost" data-quick-del aria-label="Remove this row">${icon('delete')}</button></div>`; }

  const key = SECTIONS[params.get('section')] ? params.get('section') : 'profile';
  const S = SECTIONS[key];
  function render() {
    const root = $('[data-account-section]');
    root.innerHTML = `${notice ? `<div class="hk-alert hk-alert--success" role="status" tabindex="-1" data-acct-notice>${icon('check_circle')}<div class="hk-alert__body"><p>${esc(notice)}</p></div></div>` : ''}${S.html()}`;
    HK.init(root);
    const f = $('form[data-hk-validate]', root); if (f && S.valid) f.addEventListener('hk:valid', () => S.valid(f.elements));
    if (S.after) S.after(root);
  }
  const check = (row) => {
    const i = $('[data-quick-sku]', row); const n = $('.hk-quick-row__name', row); const v = i.value.trim().toUpperCase();
    const p = v && C.products.find((x) => x.sku.toUpperCase() === v); const ok = !!p && quickOk(p);
    n.classList.toggle('is-error', !!v && !ok);
    n.innerHTML = !v ? '' : !p ? 'We do not know this product code.' : ok ? `${esc(p.name)} · ${money(p.price)}` : `<a class="hk-link" href="product.html?sku=${encodeURIComponent(p.sku)}">Choose the options of ${esc(p.name)}</a>`;
    return { v, p, ok };
  };
  function initSection() {
    const root = $('[data-account-section]'); if (!root) return;
    $('#account-title').textContent = S.title; $('[data-account-sub]').textContent = S.sub; $('[data-crumb]').textContent = S.title; document.title = `${S.title} | HAK Plus`;
    const link = $(`.hk-acct-nav__link[href="account.html?section=${key}"]`); if (link) link.setAttribute('aria-current', 'page');
    render();
    root.addEventListener('change', (e) => { if (e.target.matches('[data-quick-sku]')) check(e.target.closest('[data-quick-row]')); });
    root.addEventListener('submit', (e) => {
      if (!e.target.matches('[data-quick]')) return; e.preventDefault();
      const rows = $$('[data-quick-row]', root).map((r) => ({ ...check(r), qty: Math.floor(Number($('[data-quick-qty]', r).value)) })).filter((r) => r.v || r.qty);
      const err = $('[data-quick-error]', root);
      const bad = !rows.length ? 'Enter at least one product code and quantity.' : rows.some((r) => !r.ok) ? 'Correct or remove the product codes we cannot add.' : rows.some((r) => !(r.qty > 0)) ? 'Enter a quantity for each product.' : '';
      err.hidden = !bad; err.innerHTML = `${icon('error')}<span>${bad}</span>`; if (bad) return;
      const c = CM.cart.load();
      rows.forEach((r, i) => c.lines.push({ id: `k${Date.now().toString(36)}${i}`, sku: r.p.sku, colour: (r.p.colours || [])[0] || null, qty: r.qty, branding: null, packaging: 'standard' }));
      CM.cart.save(c); location.href = 'cart.html';
    });
    root.addEventListener('click', (e) => {
      const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
      if (d.quote) HK.toast(`Prototype: quotation ${d.quote} would open as a PDF.`);
      else if ('pw' in d) done('We would email you a link to choose a new password. The prototype sends nothing.');
      else if ('cookies' in d) HK.cookieBar(true);
      else if (d.privacy) done(`Request for ${d.privacy === 'copy' ? 'a copy of your data' : 'deletion of your data'} received. Our team replies by email.`);
      else if (d.toggle) { const on = t.getAttribute('aria-checked') !== 'true'; t.setAttribute('aria-checked', String(on)); data.news[d.toggle] = on; keep(); HK.toast('Your email choices are saved.', { type: 'success' }); }
      else if (d.addrInv || d.addrShip) { const k = d.addrInv ? 'invoice' : 'ship'; const id = d.addrInv || d.addrShip; data.addresses.forEach((a) => { a[k] = a.id === id; }); done(k === 'invoice' ? 'Invoice address changed.' : 'Delivery address changed.'); }
      else if (d.addrDel) { data.addresses = data.addresses.filter((a) => a.id !== d.addrDel); done('Address removed.'); }
      else if (d.logoDel) { data.logos.splice(Number(d.logoDel), 1); done('Logo removed.'); }
      else if ('quickMore' in d) { rowNo += 1; $('[data-quick-rows]', root).insertAdjacentHTML('beforeend', quickRow(rowNo)); $(`#qo-s${rowNo}`).focus(); }
      else if ('quickDel' in d) { const r = t.closest('[data-quick-row]'); if ($$('[data-quick-row]', root).length > 1) r.remove(); else $$('input', r).forEach((i) => { i.value = ''; }); $('[data-quick-sku]', root).focus(); }
    });
  }

  const start = () => { initDetails(); initSection(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
