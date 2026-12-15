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
    reseller: { key: 'reseller', type: 'reseller', label: 'Reseller', signedIn: true, priceList: 'reseller', credit: true,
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
  function priceFor(m) {
    const acc = account();
    const own = m.prices && m.prices[acc.priceList] != null;
    const value = own ? m.prices[acc.priceList] : (m.prices && m.prices.public != null ? m.prices.public : (m.price == null ? null : m.price));
    const list = own ? acc.priceList : 'public';
    return { value, list, label: PRICE_LISTS[list] };
  }

  /* Purchase permissions, set per product (Odoo). Default: both paths.
     Prototype control hk-proto-actions overrides them for review: both | cart | quote | none. */
  function permissions(m) {
    const base = { cart: true, quote: true, ...(m.allow || {}) };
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
  const cart = {
    load: store,
    save: (c) => json.set(KEY, c),
    find: (id) => store().lines.find((l) => l.id === id) || null,
    add(line) { const c = store(); const l = { ...line, id: nextId('l') }; c.lines.push(l); json.set(KEY, c); return l; },
    // Editing replaces the line in place (same id), so it is never duplicated
    update(id, line) { const c = store(); const i = c.lines.findIndex((l) => l.id === id); if (i < 0) return cart.add(line); c.lines[i] = { ...line, id }; json.set(KEY, c); return c.lines[i]; },
    addQuote(line) { const c = store(); const l = { ...line, id: nextId('q') }; c.quotes.push(l); json.set(KEY, c); return l; },
    count: () => { const c = store(); return c.lines.length + c.quotes.length; },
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
        ${opts.actions ? `<fieldset class="hk-proto__group"><legend>Product actions (Odoo)</legend>
          ${radio('hkc-actions', '', 'As set on the product', !act)}
          ${radio('hkc-actions', 'both', 'Add to cart and Request a quote', act === 'both')}
          ${radio('hkc-actions', 'cart', 'Add to cart only', act === 'cart')}
          ${radio('hkc-actions', 'quote', 'Request a quote only', act === 'quote')}
          ${radio('hkc-actions', 'none', 'Neither', act === 'none')}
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
      if (t.name === 'hkc-actions') { raw.set('hk-proto-actions', t.value || null); location.reload(); }
      if (t.name === 'hkc-pay') raw.set('hk-proto-pay', t.value);
      if (t.name === 'hkc-sim') { raw.set('hk-proto-cart-sim', t.value || null); location.reload(); }
    });
  }

  // Header cart badge from the stored cart (cart lines and quote items), once a cart exists in this tab
  function syncBadge() {
    const c = json.get(KEY, null); if (!c) return;
    const n = (c.lines || []).length + (c.quotes || []).length;
    document.querySelectorAll('[data-hk-cart-link], .hk-tool[data-route="cart"]').forEach((a) => {
      a.dataset.count = n; a.setAttribute('aria-label', `Cart, ${n} ${n === 1 ? 'item' : 'items'}`);
      const b = a.querySelector('.hk-tool__badge'); if (b) b.textContent = n;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncBadge); else syncBadge();

  HK.commerce = { ACCOUNTS, PRICE_LISTS, PACKAGING, ART, account, record, priceFor, permissions, stock, artStatus, cart, outcome, submit, lastTx, protoPanel, syncBadge };
})();
