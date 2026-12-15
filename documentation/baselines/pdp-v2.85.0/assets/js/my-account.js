/* ==========================================================================
   HAK Plus — My Account area (v2.77.0, D-336; list refinement v2.84.0, D-344)
   Pages: reseller-account.html (reseller account overview), saved-concepts.html (saved
   concepts: list and one concept), choice-concepts.html (your choice concepts).
   Scope: HAK Document 12 §3.4 (agents), §3.6 (reseller benefits), §10.3 (save as
   concept), §12.1 (My Account content); BRD 11.0 §6.4 (WEB-011, WEB-014, WEB-032);
   Technical Scope V1.0.4 "Save Concept Flow" (p62–63) and "White-Label Toggle"
   (p65). HAK Figma frames "HAK+ Account Dashboard Interface", "My Quotes Saved
   Concepts Dashboard" and "Your Choice Concepts Dashboard" as a layout reference.
   Prototype: one sample reseller account (data-proto). Changes are kept in this
   browser tab only; nothing is sent to HAK Plus.
   ========================================================================== */
(() => {
  'use strict';
  const C = window.HK_CATALOGUE;
  const HK = window.HK;
  if (!C || !HK) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const money = (v) => HK.aed(v);
  const product = (sku) => C.products.find((p) => p.sku === sku);
  const imgOf = (p) => (p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img);
  const num = (v) => Number(v).toLocaleString('en-US');
  const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const day = (iso) => DATE.format(new Date(`${iso}T12:00:00`));
  const today = () => new Date().toISOString().slice(0, 10);
  const params = new URLSearchParams(location.search);

  /* Sample reseller account (prototype data, not client data) ------------ */
  const KEY = 'hk-account-v1';
  const SAMPLE = {
    account: {
      name: 'Sara Ahmed', email: 'sara@alnoor-trading.example', company: 'Al Noor Trading LLC',
      type: 'Reseller', role: 'Company admin', priceList: 'Reseller price list',
      invoice: ['Office 12, Al Noor Building', 'Al Qusais Industrial Area 2', 'Dubai, United Arab Emirates'],
      shipping: ['Warehouse 4, Street 9', 'Al Qusais Industrial Area 2', 'Dubai, United Arab Emirates'],
      phone: '+971 50 000 0000',
    },
    orders: [
      { no: '55000024', date: '2026-12-03', by: 'Sara Ahmed', items: 3, total: 9675, status: 'production' },
      { no: '55000023', date: '2026-11-27', by: 'Omar Khalid', items: 1, total: 4050, status: 'shipped' },
      { no: '55000022', date: '2026-11-14', by: 'Sara Ahmed', items: 2, total: 5400, status: 'delivered' },
    ],
    concepts: [
      { id: 'C-0124', name: 'Quotation for DHH', updated: '2026-12-05', status: 'open', lines: [
        { id: 'a', sku: 'HK91', colour: 'black', qty: 250, branding: 'Laser engraving, front', design: 'DHH logo, 1 colour', sell: 39 },
        { id: 'b', sku: 'HK0107', colour: 'cork', qty: 200, branding: 'Laser engraving, cover', design: 'DHH logo, 1 colour', sell: 24 },
        { id: 'c', sku: 'HK317', colour: 'navy', qty: 300, branding: 'Embroidery, front panel', design: 'DHH logo, 2 colours', sell: 19 },
      ] },
      { id: 'C-0119', name: 'Ramadan kits for Gulf Air Services', updated: '2026-11-28', status: 'requested', requested: '2026-11-28', lines: [
        { id: 'a', sku: 'HK474', colour: 'cork', qty: 100, branding: 'Laser engraving, notebook and pen', design: 'Uploaded artwork', sell: 95 },
        { id: 'b', sku: 'HK296', colour: 'black', qty: 100, branding: 'Laser engraving, side', design: 'Uploaded artwork', sell: 36 },
      ] },
      { id: 'C-0112', name: 'Onboarding pack for a tech start-up', updated: '2026-11-19', status: 'open', lines: [
        { id: 'a', sku: 'HK0449', colour: 'black', qty: 50, branding: 'UV printing, front', design: 'Artwork to follow', sell: 82 },
        { id: 'b', sku: 'HK0422', colour: 'black', qty: 50, branding: 'Pad printing, side', design: 'Artwork to follow', sell: null, unavailable: true },
      ] },
    ],
    choices: [
      { id: 'Y-0207', sku: 'HK91', colour: 'navy', qty: 500, branding: '360° UV printing', saved: '2026-12-06', status: 'saved' },
      { id: 'Y-0203', sku: 'HK0432', colour: 'black', qty: 300, branding: 'Laser engraving, front', saved: '2026-12-01', status: 'saved' },
      { id: 'Y-0198', sku: 'HK317', colour: 'white', qty: 1000, branding: 'Embroidery, front panel', saved: '2026-11-22', status: 'ordered', order: '55000022' },
    ],
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const load = () => { try { const v = sessionStorage.getItem(KEY); return v ? JSON.parse(v) : clone(SAMPLE); } catch (e) { return clone(SAMPLE); } };
  const store = load();
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* storage unavailable */ } };

  const ORDER_STATUS = {
    approval: ['Waiting for your approval', 'hk-badge--accent', 'pending_actions'],
    confirmed: ['Confirmed', '', 'task_alt'],
    production: ['In production', 'hk-badge--brand', 'precision_manufacturing'],
    shipped: ['Shipped', 'hk-badge--brand', 'local_shipping'],
    delivered: ['Delivered', 'hk-badge--eco', 'check_circle'],
  };
  /* D-344: one status language for the account area. Neutral = still with you, brand = with HAK Plus,
     eco = done. Labels are unchanged. */
  const CONCEPT_STATUS = { open: ['Open', '', 'edit_note'], requested: ['Quote requested', 'hk-badge--brand', 'send'] };
  const CHOICE_STATUS = { saved: ['Saved', '', 'bookmark'], ordered: ['Ordered', 'hk-badge--eco', 'check_circle'] };
  /* Review states (D-344): ?demo=loading keeps the skeleton rows, ?demo=error shows the load error with
     Try again, ?demo=empty shows the page with no saved items (sample data untouched). */
  const DEMO = params.get('demo');
  const view = () => (DEMO === 'empty' ? { concepts: [], choices: [] } : store);
  const demoGate = (root, render) => {
    if (DEMO === 'loading') return;
    if (DEMO === 'error') {
      const err = $('[data-acct-error]', root); err.hidden = false;
      $$('[data-concepts-table], [data-choices-table], [data-concepts-status], [data-choices-bar], [data-acct-note], [data-choices-summary]', root).forEach((el) => { el.hidden = true; });
      $('[data-acct-retry]', err).addEventListener('click', () => {
        err.hidden = true;
        $$('[data-concepts-table], [data-choices-table], [data-concepts-status], [data-choices-bar], [data-acct-note], [data-choices-summary]', root).forEach((el) => { el.hidden = false; });
        render();
      }, { once: true });
      return;
    }
    render();
  };
  const doneTable = (box) => { const t = $('table', box); if (t) t.removeAttribute('aria-busy'); };
  const badge = ([label, cls, ic]) => `<span class="hk-badge ${cls}">${icon(ic)}${esc(label)}</span>`;
  const colourLabel = (k) => (HK.colourOf(k) || {}).label || k;
  const thumb = (p, cls = '') => `<div class="hk-media hk-media--contain hk-acct-thumb${cls ? ` ${cls}` : ''}"><img src="${imgOf(p)}" alt="" width="64" height="64" loading="lazy" decoding="async"></div>`;
  const pieces = (c) => c.lines.reduce((s, l) => s + l.qty, 0);
  const productLink = (p) => `product.html?sku=${encodeURIComponent(p.sku)}`;

  /* Account navigation: open on wide screens, a disclosure on narrow ones */
  function initNav() {
    const nav = $('[data-acct-nav]');
    if (!nav) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => { if (mq.matches) nav.open = true; };
    sync();
    mq.addEventListener('change', sync);
    $$('[data-acct-signout]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      HK.toast('Prototype: you would be signed out and taken to the sign-in page.');
    }));
  }

  /* -------------------------------------------------------------------------
     reseller-account.html — account overview
     ------------------------------------------------------------------------- */
  function initOverview() {
    const root = $('[data-acct-overview]');
    if (!root) return;
    const a = store.account;
    $('[data-acct-hello]').textContent = `Welcome back, ${a.name.split(' ')[0]}`;
    $('[data-acct-company]').textContent = a.company;
    $('[data-acct-initials]').textContent = a.company.split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
    $('[data-acct-meta]').innerHTML = `${badge(['Reseller', 'hk-badge--brand', 'storefront'])}${badge(['Approved', 'hk-badge--eco', 'verified'])}<span class="hk-acct-hero__meta-text">${esc(a.priceList)} · ${esc(a.role)}</span>`;

    $('[data-acct-orders]').innerHTML = store.orders.map((o) => `<tr>
      <th scope="row"><a class="hk-link" href="#" data-route="account/orders/${esc(o.no)}">${esc(o.no)}</a></th>
      <td>${day(o.date)}</td><td>${esc(o.by)}</td><td>${o.items}</td><td>${money(o.total)}</td>
      <td>${badge(ORDER_STATUS[o.status])}</td>
      <td class="hk-acct-table__act"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-acct-reorder="${esc(o.no)}">${icon('replay')}Reorder<span class="sr-only"> order ${esc(o.no)}</span></button></td>
    </tr>`).join('');
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-acct-reorder]');
      if (!b) return;
      HK.toast(`Prototype: the items of order ${b.dataset.acctReorder} would go back into your cart at today's prices. Discontinued items are left out with a message.`);
    });

    const open = store.concepts.filter((c) => c.status === 'open');
    const saved = store.choices.filter((c) => c.status === 'saved');
    $('[data-acct-concepts-count]').textContent = `${store.concepts.length} concepts · ${open.length} open`;
    $('[data-acct-concepts-list]').innerHTML = store.concepts.slice(0, 3).map((c) => `<li><a class="hk-acct-mini__link" href="saved-concepts.html?id=${encodeURIComponent(c.id)}"><span><strong>${esc(c.name)}</strong><small>${c.lines.length} products · ${num(pieces(c))} pieces</small></span>${badge(CONCEPT_STATUS[c.status])}</a></li>`).join('');
    $('[data-acct-choices-count]').textContent = `${store.choices.length} configurations · ${saved.length} not ordered yet`;
    $('[data-acct-choices-list]').innerHTML = store.choices.slice(0, 3).map((y) => { const p = product(y.sku); return `<li><a class="hk-acct-mini__link" href="choice-concepts.html#${encodeURIComponent(y.id)}"><span><strong>${esc(p.name)}</strong><small>${esc(colourLabel(y.colour))} · ${num(y.qty)} pcs · ${esc(y.branding)}</small></span>${badge(CHOICE_STATUS[y.status])}</a></li>`; }).join('');

    const dl = (rows) => rows.map(([dt, dd]) => `<div><dt>${esc(dt)}</dt><dd>${dd}</dd></div>`).join('');
    $('[data-acct-details]').innerHTML = dl([
      ['Name', esc(a.name)], ['Email', `<span dir="ltr">${esc(a.email)}</span>`], ['Company', esc(a.company)],
      ['Account type', `${esc(a.type)} · ${esc(a.role)}`],
    ]);
    $('[data-acct-invoice]').innerHTML = a.invoice.map(esc).join('<br>');
    $('[data-acct-shipping]').innerHTML = a.shipping.map(esc).join('<br>');
    const assist = $('[data-acct-assist]');
    if (assist) assist.innerHTML = HK.assistHTML({ variant: 'inline', pose: 'mr-portrait', title: 'Your account manager', text: 'Questions about prices, an order or more agents for your team? Your account manager can help.', cta: 'Chat with your account manager', message: `Hello, this is ${a.name} from ${a.company} (reseller account).` });
  }

  /* -------------------------------------------------------------------------
     saved-concepts.html — list of saved concepts, or one concept (?id=)
     ------------------------------------------------------------------------- */
  const conceptTotals = (c) => {
    let cost = 0; let costKnown = true; let sell = 0; let sellKnown = true; let count = 0;
    c.lines.forEach((l) => {
      if (l.unavailable) return;
      const p = product(l.sku);
      count += 1;
      if (p.price == null) costKnown = false; else cost += p.price * l.qty;
      if (l.sell == null || l.sell === '') sellKnown = false; else sell += Number(l.sell) * l.qty;
    });
    return { cost, costKnown, sell, sellKnown, count };
  };

  function initConcepts() {
    const root = $('[data-concepts]');
    if (!root) return;
    const id = params.get('id');
    const c = id && store.concepts.find((x) => x.id === id);
    $('[data-concepts-list]').hidden = !!c;
    $('[data-concept-detail]').hidden = !c;
    if (c) renderConcept(c); else demoGate($('[data-concepts-list]'), renderConceptList);
    initNewConcept();
  }

  function renderConceptList() {
    const box = $('[data-concepts-list]');
    const tabs = $$('[data-concepts-filter]', box);
    const search = $('[data-concepts-search]', box);
    let filter = 'all';
    const counts = () => {
      const n = { all: view().concepts.length, open: 0, requested: 0 };
      view().concepts.forEach((c) => { n[c.status] += 1; });
      tabs.forEach((t) => { $('[data-count]', t).textContent = `(${n[t.dataset.conceptsFilter]})`; });
    };
    const setFilter = (f) => { filter = f; tabs.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.conceptsFilter === f))); };
    const draw = () => {
      const list = view().concepts;
      const q = search.value.trim().toLowerCase();
      const rows = list.filter((c) => (filter === 'all' || c.status === filter)
        && (!q || `${c.name} ${c.id} ${c.lines.map((l) => (product(l.sku) || {}).name).join(' ')}`.toLowerCase().includes(q)));
      $('[data-concepts-rows]', box).innerHTML = rows.map((c) => {
        const first = product(c.lines[0].sku);
        const href = `saved-concepts.html?id=${encodeURIComponent(c.id)}`;
        return `<tr>
          <th scope="row"><a class="hk-acct-item" href="${href}">${thumb(first)}<span><strong>${esc(c.name)}</strong><small dir="ltr">${esc(c.id)}</small></span></a></th>
          <td class="is-num" data-label="Products">${c.lines.length}</td><td class="is-num" data-label="Pieces">${num(pieces(c))}</td><td class="is-date" data-label="Last updated">${day(c.updated)}</td><td data-label="Status">${badge(CONCEPT_STATUS[c.status])}</td>
          <td class="hk-acct-table__act"><div class="hk-acct-acts"><a class="hk-btn hk-btn--secondary hk-btn--sm" href="${href}">View<span class="sr-only"> ${esc(c.name)}</span></a><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-acct-acts__delete" data-concept-delete="${esc(c.id)}" aria-label="Delete ${esc(c.name)}">${icon('delete')}</button></div></td>
        </tr>`;
      }).join('');
      doneTable(box);
      const none = !rows.length;
      $('[data-concepts-table]', box).hidden = none;
      $('[data-concepts-none]', box).hidden = !none || !list.length;
      $('[data-concepts-empty]', box).hidden = !!list.length;
      $('.hk-acct-tools', box).hidden = !list.length;
      $('[data-concepts-status]', box).textContent = none ? '' : `Showing ${rows.length} of ${list.length} concepts`;
    };
    tabs.forEach((t) => t.addEventListener('click', () => { setFilter(t.dataset.conceptsFilter); draw(); }));
    search.addEventListener('input', draw);
    $('[data-concepts-reset]', box).addEventListener('click', () => { search.value = ''; setFilter('all'); draw(); search.focus(); });
    // Bound once (D-344: the earlier { once: true } listener stopped deletes after the first click in the list)
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-concept-delete]');
      if (!b) return;
      const c = view().concepts.find((x) => x.id === b.dataset.conceptDelete);
      if (!c || !window.confirm(`Delete the concept “${c.name}”? Its ${c.lines.length} products are removed from your saved concepts.`)) return;
      view().concepts = view().concepts.filter((x) => x !== c);
      if (DEMO !== 'empty') save();
      counts(); draw();
      HK.toast(`Concept “${c.name}” deleted. Prototype: kept in this browser tab only.`);
      search.focus();
    });
    counts(); draw();
  }

  function renderConcept(c) {
    const box = $('[data-concept-detail]');
    document.title = `${c.name} | Saved concepts | HAK Plus`;
    $('[data-concept-crumb]').textContent = c.name;
    const crumbItem = $('[data-concept-crumb-item]');
    if (crumbItem) crumbItem.hidden = false;
    $('[data-concept-name]').textContent = c.name;
    $('[data-concept-meta]').innerHTML = `<span dir="ltr">${esc(c.id)}</span> · Updated ${day(c.updated)} · ${badge(CONCEPT_STATUS[c.status])}`;
    const locked = c.status === 'requested';
    $('[data-concept-requested]').hidden = !locked;
    if (locked) $('[data-concept-requested-text]').textContent = `You asked for a quotation on ${day(c.requested || c.updated)}. Your salesperson replies with prices, a proof and the delivery date. The concept stays here, so you can use it again.`;

    const linesBox = $('[data-concept-lines]');
    const draw = () => {
      linesBox.innerHTML = c.lines.map((l) => {
        const p = product(l.sku);
        const cost = p.price != null ? `${money(p.price)} <small>per piece</small>` : '<span class="hk-badge hk-badge--brand">On request</span>';
        const lineSell = l.sell != null && l.sell !== '' ? money(Number(l.sell) * l.qty) : '–';
        return `<li class="hk-concept-line${l.unavailable ? ' is-unavailable' : ''}">
          ${thumb(p, 'hk-concept-line__media')}
          <div class="hk-concept-line__body">
            <p class="hk-concept-line__name"><a class="hk-link" href="${productLink(p)}">${esc(p.name)}</a> <small dir="ltr">${esc(p.sku)}</small></p>
            <p class="hk-concept-line__spec">${esc(colourLabel(l.colour))} · ${num(l.qty)} pieces · ${esc(l.branding)}</p>
            <p class="hk-concept-line__spec">${icon('draw')}Design: ${esc(l.design)}</p>
            ${l.unavailable ? `<p class="hk-field-msg hk-field-msg--error">${icon('error')}<span>No longer available. It is left out of the quotation and the quote request.</span></p>` : ''}
          </div>
          <dl class="hk-concept-line__prices">
            <div><dt>Your price</dt><dd>${l.unavailable ? '–' : cost}</dd></div>
            <div class="hk-concept-line__sell"><dt><label for="sell-${esc(l.id)}">Your selling price</label></dt><dd><span class="hk-input-group hk-concept-line__input"><span class="hk-input-group__icon" aria-hidden="true">AED</span><input class="hk-input" id="sell-${esc(l.id)}" type="number" inputmode="decimal" min="0" step="0.01" value="${l.sell != null ? esc(String(l.sell)) : ''}" data-concept-sell="${esc(l.id)}" ${l.unavailable || locked ? 'disabled' : ''} aria-describedby="sell-help-${esc(l.id)}"></span><small id="sell-help-${esc(l.id)}">per piece · <span data-concept-line-total="${esc(l.id)}">${l.unavailable ? '–' : lineSell}</span> for ${num(l.qty)}</small></dd></div>
          </dl>
          <div class="hk-concept-line__actions">
            ${l.unavailable || locked ? '' : `<a class="hk-btn hk-btn--ghost hk-btn--sm" href="${productLink(p)}">${icon('edit')}Edit<span class="sr-only"> ${esc(p.name)}</span></a>`}
            ${locked ? '' : `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-concept-remove="${esc(l.id)}">${icon('delete')}Remove<span class="sr-only"> ${esc(p.name)}</span></button>`}
          </div>
        </li>`;
      }).join('');
      $('[data-concept-count]').textContent = `${c.lines.length} products · ${num(pieces(c))} pieces`;
      drawSummary();
      drawPrint();
    };
    const drawSummary = () => {
      const t = conceptTotals(c);
      const row = (dt, dd, small = '') => `<div class="hk-cost__row"><dt>${dt}${small ? `<small>${small}</small>` : ''}</dt><dd>${dd}</dd></div>`;
      const margin = t.costKnown && t.sellKnown ? money(t.sell - t.cost) : '<span class="hk-badge hk-badge--brand">After the quotation</span>';
      $('[data-concept-cost]').innerHTML = `<dl class="hk-cost__rows">
        ${row('Products in the quotation', `${t.count} of ${c.lines.length}`)}
        ${row('Your cost', t.costKnown ? money(t.cost) : '<span class="hk-badge hk-badge--brand">On request</span>', 'Products at your price list today')}
        ${row('Branding', '<span class="hk-badge hk-badge--brand">Quoted</span>')}
        ${row('Your margin', margin, 'Before branding and delivery')}
      </dl>
      <dl class="hk-cost__total"><dt>Your customer's total<small>Excluding VAT, branding and delivery</small></dt><dd${t.sellKnown ? '' : ' class="is-request"'}>${t.sellKnown ? money(t.sell) : 'Add your prices'}</dd></dl>`;
    };
    // Customer quotation for printing (never shows the reseller's cost)
    const drawPrint = () => {
      const t = conceptTotals(c);
      const wl = $('[data-concept-wl]').checked;
      const rows = c.lines.filter((l) => !l.unavailable).map((l) => { const p = product(l.sku); const unit = l.sell != null && l.sell !== '' ? Number(l.sell) : null; return `<tr><td>${esc(p.name)}<br><small>${esc(colourLabel(l.colour))} · ${esc(l.branding)}</small></td><td>${num(l.qty)}</td><td>${unit != null ? money(unit) : 'On request'}</td><td>${unit != null ? money(unit * l.qty) : 'On request'}</td></tr>`; }).join('');
      $('[data-concept-print]').innerHTML = `<div class="hk-concept-print__head">${wl ? '' : '<img src="assets/images/brand/hak-plus-logo.png" alt="HAK Plus" width="110" height="60"><p>HAK Plus · Sharjah, United Arab Emirates · +971 6 000 0000</p>'}</div>
        <h2>Quotation</h2><p>${esc(c.name)} · ${day(today())}</p>
        <table><thead><tr><th>Product</th><th>Quantity</th><th>Unit price</th><th>Total</th></tr></thead><tbody>${rows}</tbody>
        <tfoot><tr><th colspan="3">Total, excluding VAT</th><td>${t.sellKnown ? money(t.sell) : 'On request'}</td></tr></tfoot></table>
        <p>Branding and delivery are confirmed separately.</p>`;
    };
    linesBox.addEventListener('input', (e) => {
      const inp = e.target.closest('[data-concept-sell]');
      if (!inp) return;
      const l = c.lines.find((x) => x.id === inp.dataset.conceptSell);
      l.sell = inp.value === '' ? null : Math.max(0, Number(inp.value));
      $(`[data-concept-line-total="${l.id}"]`).textContent = l.sell != null ? money(l.sell * l.qty) : '–';
      c.updated = today();
      save();
      drawSummary();
      drawPrint();
    });
    linesBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-concept-remove]');
      if (!b) return;
      const l = c.lines.find((x) => x.id === b.dataset.conceptRemove);
      if (c.lines.length === 1) { HK.toast('A concept needs at least one product. Delete the concept from Saved concepts instead.'); return; }
      c.lines = c.lines.filter((x) => x !== l);
      c.updated = today();
      save();
      draw();
      HK.toast(`${product(l.sku).name} removed from this concept.`);
      $('[data-concept-name]').focus();
    });
    $('[data-concept-wl]').addEventListener('change', drawPrint);
    $('[data-concept-download]').addEventListener('click', () => {
      drawPrint();
      document.body.classList.add('hk-printing-concept');
      const done = () => { document.body.classList.remove('hk-printing-concept'); window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      window.print();
      setTimeout(done, 1000);
    });
    const req = $('[data-concept-request]');
    req.hidden = locked;
    req.addEventListener('click', () => HK.openDialog($('#concept-request-dialog')));
    const form = $('#concept-request-form');
    form.addEventListener('hk:valid', (e) => {
      e.preventDefault();
      const ship = form.elements.delivery.value === 'own' ? 'your own courier' : 'HAK Plus delivery';
      c.status = 'requested'; c.requested = today(); c.updated = today();
      save();
      HK.closeDialog($('#concept-request-dialog'));
      renderConcept(c);
      const out = $('[data-concept-done]');
      out.innerHTML = `${icon('check_circle')}<div><p class="hk-alert__title">Quote request ready: ${esc(c.name)}</p><p>${conceptTotals(c).count} products with ${ship}. Prototype: nothing was sent to HAK Plus. In the live site your salesperson replies with a quotation at today's prices.</p></div>`;
      out.hidden = false;
      out.focus();
    });
    draw();
  }

  function initNewConcept() {
    const dlg = $('#concept-new-dialog');
    if (!dlg) return;
    $$('[data-concept-new]').forEach((b) => b.addEventListener('click', () => HK.openDialog(dlg)));
    if (params.get('new') === '1') HK.openDialog(dlg);
    const form = $('#concept-new-form');
    form.addEventListener('hk:valid', (e) => {
      e.preventDefault();
      const name = form.elements.conceptName.value.trim();
      HK.closeDialog(dlg);
      form.reset();
      HK.toast(`Concept “${name}” created. Add products from any product page with “Save to concept”. Prototype: nothing was saved.`);
    });
  }

  /* -------------------------------------------------------------------------
     choice-concepts.html — saved product configurations
     ------------------------------------------------------------------------- */
  function initChoices() {
    const root = $('[data-choices]');
    if (!root) return;
    const rowsBox = $('[data-choices-rows]');
    const all = $('[data-choices-all]');
    const bar = $('[data-choices-bar]');
    const counts = () => {
      const list = view().choices;
      const s = list.filter((y) => y.status === 'saved').length;
      $('[data-choices-summary]').innerHTML = `<div><dt>Saved configurations</dt><dd>${list.length}</dd></div><div><dt>Not ordered yet</dt><dd>${s}</dd></div><div><dt>Ordered</dt><dd>${list.length - s}</dd></div>`;
    };
    const draw = () => {
      rowsBox.innerHTML = view().choices.map((y) => {
        const p = product(y.sku);
        const ordered = y.status === 'ordered';
        const why = ordered ? `<span class="sr-only" id="pick-why-${esc(y.id)}">Already ordered. Use Order again to order it again.</span>` : '';
        return `<tr id="${esc(y.id)}"${ordered ? ' class="is-ordered"' : ''}>
          <td class="hk-acct-table__pick"><label class="hk-check hk-acct-pick"><input type="checkbox" value="${esc(y.id)}" data-choice-pick ${ordered ? `disabled aria-describedby="pick-why-${esc(y.id)}"` : ''}><span class="sr-only">Select ${esc(p.name)}</span></label>${why}</td>
          <th scope="row"><a class="hk-acct-item" href="${productLink(p)}">${thumb(p)}<span><strong>${esc(p.name)}</strong><small dir="ltr">${esc(p.sku)} · ${esc(y.id)}</small></span></a></th>
          <td class="hk-acct-table__config" data-label="Configuration"><span><span>${esc(colourLabel(y.colour))}</span><small>${esc(y.branding)}</small></span></td><td class="is-num" data-label="Quantity">${num(y.qty)}</td><td class="is-date" data-label="Saved">${day(y.saved)}</td>
          <td class="hk-acct-table__state" data-label="Status"><span>${badge(CHOICE_STATUS[y.status])}${ordered && y.order ? `<small dir="ltr">Order ${esc(y.order)}</small>` : ''}</span></td>
          <td class="hk-acct-table__act"><div class="hk-acct-acts">${ordered ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-choice-order="${esc(y.id)}">${icon('replay')}Order again<span class="sr-only"> ${esc(p.name)}</span></button>` : `<a class="hk-btn hk-btn--ghost hk-btn--sm" href="${productLink(p)}">${icon('edit')}Edit<span class="sr-only"> ${esc(p.name)}</span></a>`}<button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-acct-acts__delete" data-choice-delete="${esc(y.id)}" aria-label="Remove ${esc(p.name)}">${icon('delete')}</button></div></td>
        </tr>`;
      }).join('');
      doneTable(root);
      const empty = !view().choices.length;
      $('[data-choices-table]').hidden = empty;
      $('[data-choices-empty]').hidden = !empty;
      bar.hidden = empty;
      counts();
      sync();
    };
    const picks = () => $$('[data-choice-pick]:checked', rowsBox).map((i) => i.value);
    const sync = () => {
      const enabled = $$('[data-choice-pick]:not(:disabled)', rowsBox);
      const n = picks().length;
      all.checked = n > 0 && n === enabled.length;
      all.indeterminate = n > 0 && n < enabled.length;
      all.disabled = !enabled.length;
      $('[data-choices-selected]').textContent = n ? `${n} selected` : 'Select configurations to order them together';
      $('[data-choices-order]').disabled = !n;
    };
    all.addEventListener('change', () => { $$('[data-choice-pick]:not(:disabled)', rowsBox).forEach((i) => { i.checked = all.checked; }); sync(); });
    rowsBox.addEventListener('change', (e) => { if (e.target.matches('[data-choice-pick]')) sync(); });
    rowsBox.addEventListener('click', (e) => {
      const d = e.target.closest('[data-choice-delete]');
      const o = e.target.closest('[data-choice-order]');
      if (o) { const y = view().choices.find((x) => x.id === o.dataset.choiceOrder); HK.toast(`Prototype: ${product(y.sku).name} (${num(y.qty)} pieces) would go into your cart at today's price.`); return; }
      if (!d) return;
      const y = view().choices.find((x) => x.id === d.dataset.choiceDelete);
      if (!window.confirm(`Remove the saved configuration “${product(y.sku).name}”?`)) return;
      view().choices = view().choices.filter((x) => x !== y);
      if (DEMO !== 'empty') save();
      draw();
      HK.toast('Configuration removed. Prototype: kept in this browser tab only.');
      $('[data-choices-title]').focus();
    });
    $('[data-choices-order]').addEventListener('click', () => {
      const ids = picks();
      const out = $('[data-choices-done]');
      out.innerHTML = `${icon('check_circle')}<div><p class="hk-alert__title">${ids.length} ${ids.length === 1 ? 'configuration is' : 'configurations are'} ready to order</p><p>Prototype: in the live site they go into your cart at today's prices, and you check out as usual. Nothing was added or sent.</p></div>`;
      out.hidden = false;
      out.focus();
    });
    demoGate(root, draw);
    if (location.hash) { const row = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (row) row.classList.add('is-target'); }
  }

  const start = () => { initNav(); initOverview(); initConcepts(); initChoices(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
