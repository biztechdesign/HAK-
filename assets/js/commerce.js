/* ==========================================================================
   HAK Plus — Commerce state and rules (v3.8.0, D-390)

   One module the purchase journey shares (product page, cart, quote basket,
   checkout, order confirmation), kept apart from the page scripts:
     account      who is buying (guest, personal, corporate, reseller) and their
                  price list and credit eligibility
     priceFor     the product price for that account's price list
     permissions  Add to cart / Request a quote, set per product
     stock        variant inventory: available and reserved quantities
     cart         the shopping cart and the quotation basket (one session store,
                  two separate lists; the basket never adds to the payable total)
     artwork      the artwork route chosen for each print position
     submit       the transaction outcome (order, order request, quotation)

   Odoo is the source of truth for all of this on the live site. Nothing here is
   connected: accounts, price lists, permissions, stock, references and payment
   results are PROTOTYPE values, and every submission is simulated
   (`simulated: true`). Prototype controls (bottom corner) switch the account,
   the product permissions and the payment result for review.
   ========================================================================== */
(function () {
  'use strict';
  if (!window.HK) return;
  const C = window.HK_CATALOGUE || { products: [] };
  const raw = {
    get: (k, d = '') => { try { const v = sessionStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set: (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
  };
  const json = { get: (k, d) => { try { return JSON.parse(raw.get(k, '')) || d; } catch (e) { return d; } }, set: (k, v) => raw.set(k, JSON.stringify(v)) };
  const esc = (s) => HK.escapeHTML(String(s == null ? '' : s));

  /* Accounts --------------------------------------------------------------
     The same prototype account key as the Sample Kit and sign-in pages (hk-proto-account).
     priceList: which Odoo price list applies. credit: approved credit terms (never assumed). */
  const ACCOUNTS = {
    guest: { key: 'guest', type: 'guest', label: 'Guest', signedIn: false, priceList: 'public', credit: false },
    expired: { key: 'expired', type: 'guest', label: 'Signed out (session expired)', signedIn: false, priceList: 'public', credit: false },
    unapproved: { key: 'unapproved', type: 'personal', label: 'Personal customer', signedIn: true, priceList: 'public', credit: false,
      contact: { name: 'Demo Customer', email: 'customer@example.com', phone: '+971 50 111 1111', company: '' } },
    b2b: { key: 'b2b', type: 'corporate', label: 'Corporate customer', signedIn: true, priceList: 'corporate', credit: false,
      contact: { name: 'Demo Buyer', email: 'buyer@example.com', phone: '+971 50 000 0000', company: 'Example Trading LLC' } },
    reseller: { key: 'reseller', type: 'reseller', label: 'Reseller', signedIn: true, priceList: 'reseller', credit: true, creditTerms: { limit: 50000, used: 12500, overdue: 0 }, // PROTOTYPE figures
      contact: { name: 'Demo Reseller', email: 'orders@example-resellers.com', phone: '+971 55 000 0000', company: 'Example Resellers FZE' } },
    pending: { key: 'pending', type: 'corporate', label: 'Business account, approval pending', signedIn: true, priceList: 'public', credit: false, pendingApproval: true,
      contact: { name: 'Demo Buyer', email: 'buyer@example.com', phone: '+971 50 000 0000', company: 'Example Trading LLC' } },
  };
  const PRICE_LISTS = { public: 'List price', corporate: 'Corporate price list', reseller: 'Reseller price list' };
  const account = () => ACCOUNTS[raw.get('hk-proto-account', 'guest')] || ACCOUNTS.guest;

  /* Product record: catalogue entry + product detail entry (product-data.js), when that file is on the page */
  const record = (sku) => {
    const base = C.products.find((p) => p.sku === sku) || {};
    const det = (window.HK_PRODUCTS && window.HK_PRODUCTS.details && window.HK_PRODUCTS.details[sku]) || {};
    return { ...base, ...det };
  };

  /* Price for the current account's price list. The product data holds one figure per list
     (Odoo price lists); nothing is calculated here. Lists without a figure use the list price. */
  /* D-553 (call 15 Dec 2026): Guest and Personal customers see prices including VAT; Reseller and Corporate see them
     excluding VAT, with VAT as its own line. Product data holds prices including VAT (the catalogue figures). */
  const VAT_RATE = 0.05;
  const vatIncl = () => !['corporate', 'reseller'].includes(account().type);
  const r2 = (v) => Math.round(v * 100) / 100;
  const net = (v) => (v == null ? v : vatIncl() ? v : r2(v / (1 + VAT_RATE)));
  // A price saved in one basis (incl. true/false), shown in the current customer's basis
  const inBasis = (v, savedIncl) => (v == null ? v : (savedIncl !== false) === vatIncl() ? v : vatIncl() ? r2(v * (1 + VAT_RATE)) : r2(v / (1 + VAT_RATE)));
  // { incl, amount, total }: the VAT on an amount in the current basis
  const vatOf = (v) => (vatIncl() ? { incl: true, amount: r2(v - v / (1 + VAT_RATE)), total: v } : { incl: false, amount: r2(v * VAT_RATE), total: r2(v * (1 + VAT_RATE)) });
  const vatText = () => (vatIncl() ? '5% VAT included' : 'Excluding 5% VAT');
  function priceFor(m) {
    const acc = account();
    const own = m.prices && m.prices[acc.priceList] != null;
    const value = own ? m.prices[acc.priceList] : (m.prices && m.prices.public != null ? m.prices.public : (m.price == null ? null : m.price));
    const list = own ? acc.priceList : 'public';
    return { value: net(value), list, label: PRICE_LISTS[list] };
  }

  /* Purchase permissions, set per product (Odoo). Default: both paths.
     Prototype control hk-proto-actions overrides them for review: both | cart | quote | none. */
  function permissions(m) {
    const base = { cart: true, quote: true, ...(m.allow || {}) };
    if (HK.pricesHidden && HK.pricesHidden()) return { cart: false, quote: true }; // D-502: guests see no price, so only a quote
    const o = raw.get('hk-proto-actions', '');
    if (o === 'both') return { cart: true, quote: true, override: o };
    if (o === 'cart') return { cart: true, quote: false, override: o };
    if (o === 'quote') return { cart: false, quote: true, override: o };
    if (o === 'none') return { cart: false, quote: false, override: o };
    return base;
  }

  /* Variant inventory (Odoo): available and reserved quantities as Odoo reports them.
     The status follows the available quantity; nothing is derived from reserved stock. */
  // D-468: products sold by colour and size hold stock per combination: variantStock[colour][size]
  function stock(m, colour, size) {
    let v = m.variantStock && colour ? m.variantStock[colour] : null;
    if (v && v.available == null && v.status == null) {
      if (size && v[size]) v = v[size];
      else { // the colour as a whole: the sum of its sizes
        const cells = Object.values(v).filter((x) => x && x.available != null);
        v = cells.length ? { available: cells.reduce((s, x) => s + x.available, 0), reserved: cells.reduce((s, x) => s + (x.reserved || 0), 0) } : null;
      }
    }
    if (v && v.available != null) return { status: v.available > 0 ? 'in' : 'out', available: v.available, reserved: v.reserved != null ? v.reserved : null, src: v.src || 'proto' };
    return v ? { ...v } : { status: m.stock || 'in' };
  }

  /* D-503 (BRD 01 v0.3 PRD-007, PRD-008, PRD-035, PRD-036, PRD-041; Doc 12 §4.4): quantity-band prices, packs, stock by
     stage, carton data and the minimum order value. Each one works as soon as the record has it:
       priceTiers [{ min, unit }] · printTiers [{ min, unit }] (same bands) · pack { size } · sampleCharge · carton { pcs, l, w, h, gross } (cm, kg)
       variantStock[colour].transit / .production · HK_PRODUCTS.rules.minOrder { guest, personal, corporate, reseller } (AED)
     HAK has not supplied any of them, so by default none is shown. "Example figures" in the prototype controls
     (or ?figures=example) fills them with the EXAMPLES below for review: never real HAK prices or stock. */
  const figParam = new URLSearchParams(location.search).get('figures');
  if (figParam) raw.set('hk-proto-figures', figParam === 'example' ? 'example' : null);
  const examplesOn = () => raw.get('hk-proto-figures', '') === 'example';
  const EXAMPLES = {
    minOrder: 10000,
    // Bands: BRD 01 default bands. Stages: the Doc 12 §4.4 example. Carton: the Doc 1 §4.4 example (water bottle).
    HK91: {
      priceTiers: [{ min: 1, unit: 32 }, { min: 50, unit: 30.5 }, { min: 100, unit: 29 }, { min: 250, unit: 27.5 }, { min: 500, unit: 26 }, { min: 1000, unit: 24.5 }],
      printTiers: [{ min: 1, unit: 6 }, { min: 50, unit: 5 }, { min: 100, unit: 4 }, { min: 250, unit: 3.5 }, { min: 500, unit: 3 }, { min: 1000, unit: 2.5 }],
      sampleCharge: 150, pack: { size: 6 }, moqByType: { guest: 25, personal: 25, corporate: 50, reseller: 100 }, carton: { pcs: 50, l: 50, w: 40, h: 30, gross: 12 },
      stages: { black: { transit: 300, production: 200 }, red: { transit: 500, production: 0 } },
    },
    HK0107: { pack: { size: 10 }, carton: { pcs: 40, l: 45, w: 35, h: 25, gross: 14 } },
  };
  const example = (m) => (examplesOn() && m && EXAMPLES[m.sku]) || {};
  const tiers = (m) => { const t = m.priceTiers || example(m).priceTiers; return !(HK.pricesHidden && HK.pricesHidden()) && Array.isArray(t) && t.length && priceFor(m).value != null ? t.map((x) => ({ ...x, unit: net(x.unit) })) : null; };
  const tierAt = (m, n) => { const t = tiers(m); return t ? t.filter((x) => n >= x.min).pop() || null : null; };
  const unitAt = (m, n) => { const t = tierAt(m, n); return t ? t.unit : priceFor(m).value; };
  const bandText = (m, t) => {
    const l = tiers(m) || []; const nx = l[l.findIndex((x) => x.min === t.min) + 1]; const f = (v) => v.toLocaleString('en-US');
    return nx ? `${f(t.min)}–${f(nx.min - 1)}` : `${f(t.min)}+`;
  };
  // D-552: a pack size means whole packs only; a product sold loose has none
  const pack = (m) => { const p = m.pack || example(m).pack; return p && p.size > 1 ? { size: p.size } : null; };
  const packMsg = (size) => `Available in packs of ${size.toLocaleString('en-US')} – please choose ${[size, size * 2, size * 3].map((v) => v.toLocaleString('en-US')).join(', ')} …`;
  // D-552: one minimum per product, for all its colours and sizes together (sample kit lines are exempt)
  // D-553: one minimum per product and customer type (moq.byType { guest, personal, corporate, reseller }), else the product's
  const minQty = (m) => {
    if (!m || !m.moq || typeof m.moq !== 'object') return 1;
    const by = m.moq.byType || example(m).moqByType; const t = account().type;
    return (by && by[t]) || m.moq.unbranded || 1;
  };
  const minMsg = (n, together) => `Minimum ${n.toLocaleString('en-US')} pcs${together ? ' (all colours together)' : ''}`;
  // D-552: printing price per piece in the same bands as the product price
  const printTiers = (m) => { const t = m.printTiers || example(m).printTiers; return tiers(m) && Array.isArray(t) && t.length ? t.map((x) => ({ ...x, unit: net(x.unit) })) : null; };
  const lowest = (m) => { const t = tiers(m); return t ? Math.min(...t.map((x) => x.unit)) : null; };
  // D-552: only signed-in customers see stock quantities
  const seesQty = () => account().signedIn;
  const stages = (m, colour) => {
    const v = (m.variantStock && m.variantStock[colour]) || {}; const e = (example(m).stages || {})[colour] || {};
    const transit = v.transit != null ? v.transit : e.transit; const production = v.production != null ? v.production : e.production;
    return transit || production ? { transit: transit || 0, production: production || 0 } : null;
  };
  // Cartons, volume and chargeable weight (the higher of gross and volumetric weight, per carton: L × W × H ÷ 5,000)
  const cartons = (m, n) => {
    const k = m.carton || example(m).carton; if (!k || !n) return null;
    const c = Math.ceil(n / k.pcs); const vol = k.l * k.w * k.h;
    return { cartons: c, cbm: +(c * vol / 1e6).toFixed(2), weight: +(c * Math.max(k.gross, vol / 5000)).toFixed(1) };
  };
  const minOrder = () => {
    const r = window.HK_PRODUCTS && window.HK_PRODUCTS.rules && window.HK_PRODUCTS.rules.minOrder; const v = r ? r[account().type] : null;
    if (HK.pricesHidden && HK.pricesHidden()) return null; return v != null ? v : examplesOn() ? EXAMPLES.minOrder : null;
  };

  /* D-503: pre-production approval, chosen after the design step (Doc 12 §10.2, BRD 03 CRM-020). BRD 01 PRD-033: one type
     per product line, so one cart can hold different types (D-552, replaces the one-type-per-order rule). */
  const PROOF = {
    mockup: { label: 'As per mockup', text: 'You approve the mock-up, then production starts.' },
    photo: { label: 'Photo or video of the first piece', text: 'We share the first printed piece before the full run.' },
    sample: { label: 'Physical sample', text: 'We make one printed sample for you to approve first. Our team confirms the time and any charge.' },
    match: { label: 'Match a previous order', text: 'We print it the same way as an earlier order.' },
  };
  const proofText = (p) => (p && PROOF[p.type] ? `${PROOF[p.type].label}${p.type === 'match' && p.ref ? ` (${p.ref})` : ''}` : '');
  /* D-552: a photo or physical sample only where the printing allows it. HK_PRODUCTS.rules.proofByMethod
     { methodId: ['mockup', …] } limits a method; a method without an entry allows every type. */
  const proofTypes = (methods) => {
    const by = (window.HK_PRODUCTS && window.HK_PRODUCTS.rules && window.HK_PRODUCTS.rules.proofByMethod) || {};
    return Object.keys(PROOF).filter((k) => k === 'mockup' || (methods || []).every((id) => !by[id] || by[id].includes(k)));
  };
  // The sample charge is shown where the record holds one; otherwise our team confirms it
  const sampleChargeText = (m) => { const v = (m && m.sampleCharge) || example(m || {}).sampleCharge; return v != null && !(HK.pricesHidden && HK.pricesHidden()) ? `Sample charge: AED ${net(v).toFixed(2)}, not in this total` : 'Sample charge: confirmed by our team'; };

  /* D-553: white-label delivery is offered to the customer types HAK sets (website setting; default Reseller and Corporate) */
  const WHITE_LABEL_TYPES = ['reseller', 'corporate'];
  const whiteLabelFor = (type) => WHITE_LABEL_TYPES.includes(type);

  /* Product-level packaging (per product; order-level add-ons are chosen at checkout) */
  const PACKAGING = { standard: 'Standard packaging', 'gift-wrap': 'Gift wrap', special: 'Special packaging', 'mug-box': 'Mug box' };

  /* Artwork, one route per print position.
     upload: a file was uploaded · design: started in the online designer (PrintXpand) · designer: HAK's designer
     prepares it · skip: sent later. Only an uploaded file counts as supplied; the others leave artwork pending. */
  const ART = {
    upload: { label: 'Upload artwork', icon: 'upload_file' },
    design: { label: 'Design it', icon: 'draw' },
    designer: { label: 'Hire a designer', icon: 'design_services' },
    skip: { label: 'Skip for now', icon: 'schedule' },
  };
  const artStatus = (a) => {
    if (!a || !a.route) return { text: 'Not chosen', pending: true };
    // D-393: an uploaded file is received, not yet approved by our team
    if (a.route === 'upload') return a.file ? { text: `Uploaded, not reviewed yet: ${a.file}`, pending: false } : { text: 'Upload missing', pending: true };
    if (a.route === 'design') return { text: a.started ? 'Design started online, not saved yet' : 'To design online', pending: true };
    if (a.route === 'designer') return { text: 'Designer requested, fee confirmed by our team', pending: true };
    return { text: 'Artwork pending', pending: true };
  };

  /* Cart and quotation basket: the same session store cart.js reads (hk-cart-v1) */
  const KEY = 'hk-cart-v1';
  const store = () => {
    const c = json.get(KEY, null);
    return c && Array.isArray(c.lines) ? { lines: c.lines, quotes: c.quotes || [], saved: c.saved || [] } : { lines: [], quotes: [], saved: [] };
  };
  const nextId = (p) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1e3)}`;
  // D-502: opens the "Added" drawer (journey.js). The caller finishes its own message first
  const tell = (line, list, updated = false) => setTimeout(() => document.dispatchEvent(new CustomEvent('hk:added', { detail: { line, list, updated } })), 0);
  const cart = {
    tell,
    load: store,
    save: (c) => json.set(KEY, c),
    find: (id) => store().lines.find((l) => l.id === id) || null,
    add(line) { const c = store(); const l = { vatIncl: vatIncl(), ...line, id: nextId('l') }; c.lines.push(l); json.set(KEY, c); tell(l, 'lines'); return l; },
    // Editing replaces the line in place (same id), so it is never duplicated
    update(id, line) { const c = store(); const i = c.lines.findIndex((l) => l.id === id); if (i < 0) return cart.add(line); c.lines[i] = { vatIncl: vatIncl(), ...line, id }; json.set(KEY, c); tell(c.lines[i], 'lines', true); return c.lines[i]; },
    addQuote(line) { const c = store(); const l = { vatIncl: vatIncl(), ...line, id: nextId('q') }; c.quotes.push(l); json.set(KEY, c); tell(l, 'quotes'); return l; },
    count: () => store().lines.length,
  };

  /* Transactions (simulated). kind: order | quote. The outcome follows what the transaction can be:
       quote                                  → quote (quotation request submitted)
       pending charges (printing, packaging,
       shipping quoted or artwork pending)    → request (order request: Sales confirms price, then payment)
       card / online payment                  → confirmed, or the prototype payment result (pending, failed)
       payment link, bank transfer, cheque    → pending (awaiting payment; bank transfer and cash need finance approval)
       credit terms (approved accounts only)  → confirmed
       cash or card on collection             → confirmed, paid on collection */
  function outcome({ kind, pendingCharges, payment }) {
    if (kind === 'quote') return 'quote';
    if (pendingCharges) return 'request';
    if (payment === 'card') { const r = raw.get('hk-proto-pay', 'success'); return r === 'failed' ? 'failed' : r === 'pending' ? 'pending' : 'confirmed'; }
    if (['link', 'bank', 'cheque'].includes(payment)) return 'pending';
    return 'confirmed';
  }
  function submit(tx) {
    const state = outcome(tx);
    const n = String(10000 + Math.floor(Math.random() * 89999));
    const rec = { ...tx, state, ref: tx.kind === 'quote' ? `QR-${n}` : `WEB-${n}`, account: account().key, accountType: account().type, at: new Date().toISOString(), simulated: true };
    json.set('hk-sim-last-tx', rec);
    // The cart is cleared only once an order or order request exists; a failed payment keeps it for the retry
    const c = store();
    if (tx.kind === 'quote') { c.quotes = []; json.set(KEY, c); } else if (state !== 'failed') { c.lines = []; json.set(KEY, c); }
    return rec;
  }
  const lastTx = () => json.get('hk-sim-last-tx', null);

  /* Prototype controls (shared .hk-proto panel). opts: { actions, payment } add those groups. */
  function protoPanel(opts = {}) {
    if (document.querySelector('[data-hk-proto-commerce]')) return;
    const acc = account().key; const act = raw.get('hk-proto-actions', ''); const pay = raw.get('hk-proto-pay', 'success'); const sim = raw.get('hk-proto-cart-sim', '');
    const radio = (name, value, label, on) => `<label class="hk-check"><input type="radio" name="${name}" value="${value}"${on ? ' checked' : ''}><span>${esc(label)}</span></label>`;
    const el = document.createElement('details');
    el.className = 'hk-proto'; el.setAttribute('data-hk-proto-commerce', '');
    el.innerHTML = `<summary class="hk-proto__toggle"><span class="material-symbols-rounded" aria-hidden="true">science</span>Prototype controls</summary>
      <div class="hk-proto__body">
        <p class="hk-proto__note">Prototype only, not part of the website. Odoo data and transactions are simulated.</p>
        <fieldset class="hk-proto__group"><legend>Account</legend>
          ${radio('hkc-account', 'guest', 'Guest (signed out)', acc === 'guest' || acc === 'expired')}
          ${radio('hkc-account', 'unapproved', 'Personal customer', acc === 'unapproved')}
          ${radio('hkc-account', 'b2b', 'Corporate customer', acc === 'b2b')}
          ${radio('hkc-account', 'reseller', 'Reseller (credit terms approved)', acc === 'reseller')}
          ${radio('hkc-account', 'pending', 'Business account, approval pending', acc === 'pending')}
        </fieldset>
        <fieldset class="hk-proto__group"><legend>Figures HAK has not supplied</legend>
          ${radio('hkc-figures', '', 'Hidden', !examplesOn())}
          ${radio('hkc-figures', 'example', 'Example figures (quantity prices, packs, incoming stock, cartons, minimum order value)', examplesOn())}
        </fieldset>
        ${opts.actions ? `<fieldset class="hk-proto__group"><legend>Product actions (Odoo)</legend>
          ${radio('hkc-actions', '', 'As set on the product', !act)}
          ${radio('hkc-actions', 'both', 'Add to cart and Request a quote', act === 'both')}
          ${radio('hkc-actions', 'cart', 'Add to cart only', act === 'cart')}
          ${radio('hkc-actions', 'quote', 'Request a quote only', act === 'quote')}
          ${radio('hkc-actions', 'none', 'Neither', act === 'none')}
        </fieldset>` : ''}
        <fieldset class="hk-proto__group"><legend>Prices for guests</legend>
          ${radio('hkc-prices', '', 'Shown', raw.get('hk-proto-prices', '') !== 'login')}
          ${radio('hkc-prices', 'login', 'Sign in to see the price', raw.get('hk-proto-prices', '') === 'login')}
        </fieldset>
        ${document.querySelector('[data-plp-grid]') ? `<fieldset class="hk-proto__group"><legend>Listing cards (option for review)</legend>
          ${radio('hkc-cards', '', '4 per row (current)', raw.get('hk-proto-cards', '') !== '3')}
          ${radio('hkc-cards', '3', '3 per row, larger photos', raw.get('hk-proto-cards', '') === '3')}
        </fieldset>` : ''}
        ${opts.cartSim ? `<fieldset class="hk-proto__group"><legend>Simulate in the cart</legend>
          ${radio('hkc-sim', '', 'Nothing', !sim)}
          ${radio('hkc-sim', 'stock', 'Stock changed (first ready-stock item)', sim === 'stock')}
          ${radio('hkc-sim', 'price', 'Price changed (first ready-stock item)', sim === 'price')}
          ${radio('hkc-sim', 'loading', 'Slow loading', sim === 'loading')}
          ${radio('hkc-sim', 'error', 'Load error', sim === 'error')}
        </fieldset>` : ''}
        ${opts.payment ? `<fieldset class="hk-proto__group"><legend>Card payment result</legend>
          ${radio('hkc-pay', 'success', 'Paid', pay === 'success')}
          ${radio('hkc-pay', 'pending', 'Pending confirmation', pay === 'pending')}
          ${radio('hkc-pay', 'failed', 'Failed', pay === 'failed')}
        </fieldset>` : ''}
      </div>`;
    document.body.appendChild(el);
    el.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'hkc-account') { raw.set('hk-proto-account', t.value); if (t.value === 'b2b' || t.value === 'reseller') raw.set('hk-proto-signin-as', t.value); location.reload(); }
      if (t.name === 'hkc-figures') {
        raw.set('hk-proto-figures', t.value || null);
        const u = new URL(location.href); u.searchParams.delete('figures');
        if (u.href === location.href) location.reload(); else location.replace(u.href);
      }
      if (t.name === 'hkc-actions') { raw.set('hk-proto-actions', t.value || null); location.reload(); }
      if (t.name === 'hkc-pay') raw.set('hk-proto-pay', t.value);
      if (t.name === 'hkc-prices') { raw.set('hk-proto-prices', t.value || null); location.reload(); }
      if (t.name === 'hkc-sim') { raw.set('hk-proto-cart-sim', t.value || null); location.reload(); }
      if (t.name === 'hkc-cards') { raw.set('hk-proto-cards', t.value || null); { const u = new URL(location.href); if (u.searchParams.has('cards')) { u.searchParams.delete('cards'); history.replaceState(history.state, '', u.href); } } const g = document.querySelector('[data-plp-grid]'); if (g) g.classList.toggle('hk-plp-grid--3', t.value === '3'); }
    });
  }

  // Header cart badge from the stored cart (cart lines and quote items), once a cart exists in this tab
  function syncBadge() {
    const c = json.get(KEY, null); if (!c) return;
    const n = (c.lines || []).length; // D-502: the quote basket has its own header icon and count (journey.js)
    if (HK.syncCounts) HK.syncCounts();
    document.querySelectorAll('[data-hk-cart-link], .hk-tool[data-route="cart"]').forEach((a) => {
      a.dataset.count = n; a.setAttribute('aria-label', `Cart, ${n} ${n === 1 ? 'item' : 'items'}`);
      const b = a.querySelector('.hk-tool__badge'); if (b) b.textContent = n;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncBadge); else syncBadge();

  HK.commerce = { ACCOUNTS, PRICE_LISTS, PACKAGING, ART, account, record, priceFor, permissions, stock, artStatus, cart, outcome, submit, lastTx, protoPanel, syncBadge,
    examplesOn, tiers, tierAt, unitAt, bandText, pack, vatIncl, net, inBasis, vatOf, vatText, VAT_RATE, WHITE_LABEL_TYPES, whiteLabelFor, packMsg, minQty, minMsg, printTiers, lowest, seesQty, stages, cartons, minOrder, PROOF, proofText, proofTypes, sampleChargeText };
})();
