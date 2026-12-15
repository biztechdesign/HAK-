/* ==========================================================================
   HAK Plus — Cart and checkout (v2.58.0, D-313, D-314)
   Platform-agnostic prototype of HAK Document 12 §10.4–10.9. Product data comes
   from catalogue.js (prototype prices and stock, see its header); every product
   card, price, stock label and colour dot is built by the HK.* commerce
   components in main.js. Nothing is sent or stored on a server: the cart lives in
   sessionStorage for this browser tab only, and every outcome says so.
   ========================================================================== */
(function () {
  'use strict';
  const C = window.HK_CATALOGUE;
  if (!C || !window.HK) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const money = (v) => HK.aed(v);
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const product = (sku) => C.products.find((p) => p.sku === sku);
  const imgOf = (p) => (p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img);
  const STOCK_KEY = { in: 'in', low: 'low', mto: 'mto', quote: 'sourced', out: 'out' };
  const isQuoteOnly = (p) => p.stock === 'out' || p.type === 'quote' || p.stock === 'quote' || p.price == null;

  /* ---------------------------------------------------------------------
     Cart model (sessionStorage, this tab only). The sample cart mixes the
     product types Doc 12 §10.4 asks the cart to hold: ready-stock items with
     and without branding, and a sourced item that can only be quoted.
     --------------------------------------------------------------------- */
  const KEY = 'hk-cart-v1';
  const SAMPLE = {
    lines: [
      { id: 'l1', sku: 'HK91', colour: 'black', qty: 250, branding: { method: 'Laser engraving', position: 'Front, 1 position' }, packaging: 'standard' },
      { id: 'l2', sku: 'HK0107', colour: 'cork', qty: 200, branding: null, packaging: 'gift-wrap' },
      { id: 'l3', sku: 'HK317', colour: 'navy', qty: 300, branding: { method: 'Embroidery', position: 'Front panel' }, packaging: 'standard' },
    ],
    quotes: [{ id: 'q1', sku: 'HK0422', colour: 'black', qty: 500 }],
    saved: [],
  };
  const load = () => { try { const v = sessionStorage.getItem(KEY); return v ? JSON.parse(v) : JSON.parse(JSON.stringify(SAMPLE)); } catch (e) { return JSON.parse(JSON.stringify(SAMPLE)); } };
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* storage unavailable */ } };
  const params = new URLSearchParams(location.search);
  let cart = params.get('state') === 'empty' ? { lines: [], quotes: [], saved: [] } : load();
  cart.lines = cart.lines.filter((l) => product(l.sku)); cart.quotes = cart.quotes.filter((l) => product(l.sku)); cart.saved = (cart.saved || []).filter((l) => product(l.sku));

  // Product-level add-ons (Doc 12 §10.5): charges are quoted, never guessed
  const PACKAGING = { standard: 'Standard packaging', 'gift-wrap': 'Gift wrap', special: 'Special packaging', 'mug-box': 'Mug box' };
  const packagingFor = (p) => Object.keys(PACKAGING).filter((k) => k !== 'mug-box' || p.sub === 'mugs');
  const QUOTED = '<span class="hk-badge hk-badge--brand">Quoted</span>';
  const moqOf = (l) => (l.branding ? 25 : 1); // prototype MOQ (product-data.js: unbranded 1, branded 25)

  function totals() {
    const priced = cart.lines.map((l) => ({ l, p: product(l.sku) }));
    const pieces = priced.reduce((s, x) => s + Number(x.l.qty), 0);
    const subtotal = priced.reduce((s, x) => s + (x.p.price != null ? x.p.price * x.l.qty : 0), 0);
    return {
      lines: priced.length, pieces, subtotal,
      branded: priced.some((x) => x.l.branding),
      packaging: priced.some((x) => x.l.packaging && x.l.packaging !== 'standard'),
    };
  }

  function updateHeaderBadge() {
    const n = cart.lines.length + cart.quotes.length;
    $$('[data-hk-cart-link]').forEach((a) => {
      a.setAttribute('aria-label', `Cart, ${n} ${n === 1 ? 'item' : 'items'}`);
      const b = $('.hk-tool__badge', a); if (b) b.textContent = n;
    });
  }

  /* ---------------------------------------------------------------------
     Cart line (.hk-cart-line). opts.static = read-only (checkout review)
     --------------------------------------------------------------------- */
  function lineHTML(l, o = {}) {
    const p = product(l.sku);
    const col = HK.colourOf(l.colour);
    // D-321: a customised gift set (l.kit) links back to its customise page and lists each item's branding
    const k = l.kit;
    const href = k ? `customise-gift-set.html?sku=${encodeURIComponent(p.sku)}&qty=${l.qty}` : `product.html?sku=${encodeURIComponent(p.sku)}`;
    const units = k && k.unit ? k.unit[1] : 'pieces';
    const nameId = `${o.prefix || 'cl'}-${l.id}`;
    const lineTotal = p.price != null ? money(p.price * l.qty) : null;
    const meta = k ? [
      ...k.items.map((it) => `<div><dt>${esc(it.name)}</dt><dd>${it.branded ? esc([it.position, it.method].filter(Boolean).join(' · ')) : 'Unbranded'}</dd></div>`),
      k.artwork ? `<div><dt>Artwork</dt><dd>${esc(k.artwork)}</dd></div>` : '',
      k.names ? `<div><dt>Personalisation</dt><dd>${Number(k.names).toLocaleString('en-US')} names</dd></div>` : '',
      k.approval ? `<div><dt>Approval</dt><dd>${esc(k.approval)}</dd></div>` : k.mockup ? '<div><dt>Mock-up</dt><dd>Before production</dd></div>' : '',
      k.addons && k.addons.length ? `<div><dt>Packaging</dt><dd>${esc(k.addons.join(', '))}</dd></div>` : '',
    ].join('') : [
      col ? `<div><dt>Colour</dt><dd>${HK.swatchDot(l.colour)}${esc(col.label)}</dd></div>` : '',
      `<div><dt>Branding</dt><dd>${l.branding ? `${esc(l.branding.method)} · ${esc(l.branding.position)}` : 'Unbranded'}</dd></div>`,
      o.static || o.quote ? (l.packaging && l.packaging !== 'standard' ? `<div><dt>Packaging</dt><dd>${PACKAGING[l.packaging]}</dd></div>` : '') : '',
      o.static ? `<div><dt>Quantity</dt><dd>${Number(l.qty).toLocaleString('en-US')} pieces</dd></div>` : '',
    ].join('');
    // Quote lines show one neutral "Price: In your quotation" figure (D-315): no unit price, no warning colour
    const figures = o.quote ? '<div class="hk-cart-line__figures"><dl class="hk-cart-line__figure"><dt>Price</dt><dd class="is-quoted">In your quotation</dd></dl></div>' : `<div class="hk-cart-line__figures">
        ${o.static ? '' : `<dl class="hk-cart-line__figure"><dt>Unit price</dt><dd${p.price != null ? '' : ' class="is-quoted"'}>${p.price != null ? money(p.price) : 'On request'}</dd></dl>`}
        <dl class="hk-cart-line__figure hk-cart-line__figure--total"><dt>Line total</dt><dd${lineTotal ? ' data-line-total' : ' class="is-quoted"'}>${lineTotal || 'On request'}</dd></dl>
        ${!o.quote && l.branding ? `<dl class="hk-cart-line__figure"><dt>Printing</dt><dd>${QUOTED}</dd></dl>` : ''}
      </div>`;
    const qtyId = `qty-${l.id}`;
    const edit = o.static ? '' : `<div class="hk-cart-line__edit">
        <div class="hk-field">
          <label class="hk-label" for="${qtyId}">Quantity</label>
          <div class="hk-stepper" data-hk-stepper data-hk-stepper-msg="${qtyId}-msg" data-unit="${units}">
            <button type="button" class="hk-stepper__btn" data-hk-step="down" aria-label="Decrease quantity of ${esc(p.name)}">${icon('remove', 'icon-20')}</button>
            <input class="hk-stepper__input" id="${qtyId}" type="number" inputmode="numeric" min="${moqOf(l)}" max="100000" step="1" value="${l.qty}" data-line-qty="${l.id}" aria-describedby="${qtyId}-help ${qtyId}-msg">
            <button type="button" class="hk-stepper__btn" data-hk-step="up" aria-label="Increase quantity of ${esc(p.name)}">${icon('add', 'icon-20')}</button>
          </div>
          <p class="hk-help" id="${qtyId}-help">${k ? `Minimum ${moqOf(l)} ${units} with branding` : o.quote ? 'Minimum confirmed in the quotation' : `Minimum ${moqOf(l)} ${moqOf(l) === 1 ? 'piece' : 'pieces'}${l.branding ? ' with branding' : ''}`}</p>
          <p class="hk-field-msg" id="${qtyId}-msg" role="status"></p>
        </div>
        ${o.quote ? '' : `<div class="hk-field">
          <label class="hk-label" for="pk-${l.id}">Packaging</label>
          <select class="hk-select" id="pk-${l.id}" data-line-pack="${l.id}">${packagingFor(p).map((k) => `<option value="${k}"${(l.packaging || 'standard') === k ? ' selected' : ''}>${k === 'standard' ? 'Standard (included)' : `${PACKAGING[k]} (quoted)`}</option>`).join('')}</select>
        </div>`}
      </div>`;
    const actions = o.static ? '' : `<ul class="hk-cart-line__actions" role="list">
        <li><a class="hk-cart-line__action" href="${href}">${icon('edit')}Edit<span class="sr-only"> ${esc(p.name)}</span></a></li>
        ${o.quote ? '' : `<li><button type="button" class="hk-cart-line__action" data-line-save="${l.id}">${icon('bookmark')}Save for later<span class="sr-only">: ${esc(p.name)}</span></button></li>`}
        <li><button type="button" class="hk-cart-line__action hk-cart-line__action--remove" data-line-remove="${l.id}" data-list="${o.quote ? 'quotes' : 'lines'}">${icon('delete')}Remove<span class="sr-only"> ${esc(p.name)}</span></button></li>
      </ul>`;
    return `<li class="hk-cart-line${o.static ? ' hk-cart-line--static' : ''}" data-line="${l.id}" aria-labelledby="${nameId}">
      <div class="hk-cart-line__grid">
        <div class="hk-cart-line__media"><img src="${imgOf(p)}" alt="" width="96" height="96" loading="lazy" decoding="async"></div>
        <div class="hk-cart-line__info">
          <p class="hk-cart-line__code"><span class="sr-only">Product code </span>${esc(p.sku)}</p>
          <h3 class="hk-cart-line__name" id="${nameId}"><a href="${href}">${esc(p.name)}</a></h3>
          <dl class="hk-cart-line__meta">${meta}</dl>
          ${o.static ? '' : `<div class="hk-cart-line__stock">${HK.stockHTML({ key: STOCK_KEY[p.stock] || 'in', qty: p.qty })}</div>`}
        </div>
        ${o.static ? figures : `<div class="hk-cart-line__controls">${edit}${figures}</div>${actions}`}
      </div>
    </li>`;
  }

  /* Summary rows (.hk-cost): unknown charges read Quoted / Calculated at checkout, never zero.
     D-317: "Quoted" is a normal status, not a warning: a brand badge, never the amber warning colour. */
  const row = (dt, dd, cls = '', small = '') => {
    if (dd === 'Quoted') { dd = QUOTED; cls = 'is-quoted'; }
    return `<div class="hk-cost__row"><dt>${dt}${small ? `<small>${small}</small>` : ''}</dt><dd${cls ? ` class="${cls}"` : ''}>${dd}</dd></div>`;
  };
  function costHTML(t, ship) {
    const quoted = t.branded || t.packaging;
    const rows = [
      row('Items', `${t.lines} ${t.lines === 1 ? 'product' : 'products'} · ${t.pieces.toLocaleString('en-US')} pieces`),
      row('Products subtotal', money(t.subtotal)),
      t.branded ? row('Printing and branding', 'Quoted', 'is-pending', 'After we review your artwork') : '',
      t.packaging ? row('Packaging add-ons', 'Quoted', 'is-pending') : '',
      ship || row('Shipping', 'Calculated at checkout', 'is-muted'),
    ].join('');
    const note = quoted ? 'Including 5% VAT, excluding shipping and quoted charges' : 'Including 5% VAT, excluding shipping';
    return `<dl class="hk-cost__rows" style="margin:0">${rows}</dl><dl style="margin:0"><div class="hk-cost__total"><dt>Estimated total<small>${note}</small></dt><dd>${money(t.subtotal)}</dd></div></dl>`;
  }

  // Recommendation rows: the shared product card, compact variant (same mapping as product pages)
  function card(p, prefix) {
    const href = `product.html?sku=${encodeURIComponent(p.sku)}`;
    const kind = p.type === 'custom' ? 'customise' : isQuoteOnly(p) ? 'quote' : p.type === 'variant' ? 'select' : 'cart';
    return HK.productCard({
      sku: p.sku, brand: p.brand, name: p.name, href, img: imgOf(p),
      badges: p.badges || (p.badge ? [p.badge] : []),
      colours: arr(p.colours).map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex })),
      price: p.type === 'custom' && p.price == null ? { type: 'configure' } : p.price == null ? { type: 'request' } : { type: 'fixed', value: p.price },
      stock: STOCK_KEY[p.stock] || 'in', action: { kind, href },
    }, { variant: 'compact', id: `${prefix}-${p.sku.toLowerCase()}` });
  }
  function renderRecs() {
    const inCart = new Set([...cart.lines, ...cart.quotes, ...cart.saved].map((l) => l.sku));
    const best = C.products.filter((p) => p.badge === 'best-seller' && !inCart.has(p.sku)).slice(0, 8);
    const cats = new Set([...cart.lines, ...cart.quotes].map((l) => product(l.sku).cat));
    let rec = C.products.filter((p) => cats.has(p.cat) && !inCart.has(p.sku) && !best.includes(p));
    if (rec.length < 5) rec = rec.concat(C.products.filter((p) => !inCart.has(p.sku) && !best.includes(p) && !rec.includes(p) && p.badge === 'new-arrival'));
    rec = rec.slice(0, 8);
    [['best', best], ['rec', rec]].forEach(([k, list]) => {
      const sec = $(`[data-cart-recs="${k}"]`); if (!sec) return;
      const track = $('[data-hk-carousel-track]', sec);
      if (track.dataset.done) return;
      track.innerHTML = list.map((p) => card(p, k)).join('');
      track.dataset.done = '1';
      sec.hidden = !list.length;
      HK.init(sec);
      window.dispatchEvent(new Event('resize'));
    });
  }
  // Card actions on these pages: add to the cart or the quote basket, then re-render
  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-hk-add-cart], [data-hk-request-quote]');
    if (!add || !add.closest('[data-cart-recs]')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const sku = add.closest('[data-sku]').dataset.sku; const p = product(sku);
    const quote = add.hasAttribute('data-hk-request-quote');
    const list = quote ? cart.quotes : cart.lines;
    if (list.some((l) => l.sku === sku)) { HK.toast(`${p.name} is already in your ${quote ? 'quote basket' : 'cart'}.`); return; }
    list.push({ id: `n${Date.now()}`, sku, colour: arr(p.colours)[0], qty: quote ? 100 : 1, branding: null, packaging: 'standard' });
    save(); renderCart();
    HK.toast(`${p.name} added to your ${quote ? 'quote basket' : 'cart'}.`, { type: 'success' });
  }, true);

  /* =====================================================================
     Cart page
     ===================================================================== */
  function renderCart() {
    const root = $('[data-cart]'); if (!root) return;
    const t = totals();
    const empty = !cart.lines.length && !cart.quotes.length;
    $('[data-cart-empty]').hidden = !empty;
    $('[data-cart-filled]').hidden = empty;
    $('.hk-flow__sub', root).hidden = empty;
    // D-317: orderable products and quote items counted apart ("3 products to order · 1 quote item")
    const nl = cart.lines.length; const nq = cart.quotes.length;
    $('[data-cart-count]').textContent = [
      nl ? `${nl} ${nl === 1 ? 'product' : 'products'} to order` : '',
      nq ? `${nq} ${nq === 1 ? 'quote item' : 'quote items'}` : '',
    ].filter(Boolean).join(' · ');
    $('[data-cart-count]').hidden = empty;
    updateHeaderBadge();
    if (!empty) {
      const linesWrap = $('[data-cart-lines-wrap]');
      linesWrap.hidden = !cart.lines.length;
      $('[data-cart-lines]').innerHTML = cart.lines.map((l) => lineHTML(l)).join('');
      const q = $('[data-cart-quote]');
      q.hidden = !cart.quotes.length;
      $('[data-cart-quote-lines]').innerHTML = cart.quotes.map((l) => lineHTML(l, { quote: true, prefix: 'qb' })).join('');
      $('[data-cart-sum]').hidden = !cart.lines.length;
      $('[data-cart-cost]').innerHTML = costHTML(t);
      HK.init(root);
    }
    const saved = $('[data-cart-saved]');
    saved.hidden = !cart.saved.length;
    $('[data-cart-saved-list]').innerHTML = cart.saved.map((l) => { const p = product(l.sku); return `<li class="hk-cart-line hk-cart-line--static" aria-labelledby="sv-${l.id}"><div class="hk-cart-line__grid"><div class="hk-cart-line__media"><img src="${imgOf(p)}" alt="" width="64" height="64" loading="lazy"></div><div class="hk-cart-line__info"><p class="hk-cart-line__code">${esc(p.sku)}</p><h3 class="hk-cart-line__name" id="sv-${l.id}">${esc(p.name)}</h3><p class="hk-cart-line__meta" style="display:flex;gap:var(--hk-space-2);align-items:center">${HK.swatchDot(l.colour)}${esc((HK.colourOf(l.colour) || {}).label || '')} · ${Number(l.qty).toLocaleString('en-US')} pieces</p></div><div class="hk-cart-line__figures"><button type="button" class="hk-cart-line__action" data-line-restore="${l.id}">${icon('add_shopping_cart')}Move to cart<span class="sr-only">: ${esc(p.name)}</span></button></div></div></li>`; }).join('');
    renderRecs();
  }

  function initCart() {
    const root = $('[data-cart]'); if (!root) return;
    renderCart();
    // One Giftmate placement on the page (D-280): Mr Giftmate beside the summary, never in the lines or prices
    $('[data-cart-assist]').innerHTML = HK.assistHTML({ pose: 'mr-portrait', title: 'Ordering for a large team?', text: 'Our team can confirm lead times, split deliveries and prepare a formal quotation.', message: 'Hello HAK Plus, I have a question about my cart.' });
    const focusAfter = () => { const next = $('.hk-cart-line__name a', root) || $('[data-cart-title]'); if (next) next.focus(); };
    root.addEventListener('click', (e) => {
      const rm = e.target.closest('[data-line-remove]');
      if (rm) {
        const list = rm.dataset.list; const l = cart[list].find((x) => x.id === rm.dataset.lineRemove);
        cart[list] = cart[list].filter((x) => x !== l); save(); renderCart(); focusAfter();
        HK.toast(`${product(l.sku).name} removed from your ${list === 'quotes' ? 'quote basket' : 'cart'}.`);
        return;
      }
      const sv = e.target.closest('[data-line-save]');
      if (sv) {
        const l = cart.lines.find((x) => x.id === sv.dataset.lineSave);
        cart.lines = cart.lines.filter((x) => x !== l); cart.saved.push(l); save(); renderCart(); focusAfter();
        HK.toast(`${product(l.sku).name} saved for later.`);
        return;
      }
      const rs = e.target.closest('[data-line-restore]');
      if (rs) {
        const l = cart.saved.find((x) => x.id === rs.dataset.lineRestore);
        cart.saved = cart.saved.filter((x) => x !== l); cart.lines.push(l); save(); renderCart(); focusAfter();
        HK.toast(`${product(l.sku).name} moved to your cart.`, { type: 'success' });
        return;
      }
      if (e.target.closest('[data-hk-step]')) requestAnimationFrame(syncQty);
      const demo = e.target.closest('[data-cart-demo]');
      if (demo) HK.toast(demo.dataset.cartDemo);
    });
    function syncQty() {
      $$('[data-line-qty]', root).forEach((inp) => {
        const l = cart.lines.find((x) => x.id === inp.dataset.lineQty) || cart.quotes.find((x) => x.id === inp.dataset.lineQty);
        if (!l || Number(inp.value) === l.qty) return;
        l.qty = Number(inp.value);
        const p = product(l.sku);
        const tot = $(`[data-line="${l.id}"] [data-line-total]`, root);
        if (tot && p.price != null) tot.textContent = money(p.price * l.qty);
      });
      save(); $('[data-cart-cost]').innerHTML = costHTML(totals());
    }
    root.addEventListener('change', (e) => {
      if (e.target.matches('[data-line-qty]')) requestAnimationFrame(syncQty);
      if (e.target.matches('[data-line-pack]')) {
        const l = cart.lines.find((x) => x.id === e.target.dataset.linePack); l.packaging = e.target.value; save();
        $('[data-cart-cost]').innerHTML = costHTML(totals());
      }
    });
    // Promo code: validated by the order system; the prototype never shows an invented discount
    const promo = $('[data-promo]');
    if (promo) promo.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('input', promo); const msg = $('[data-promo-msg]', promo); const v = input.value.trim();
      input.setAttribute('aria-invalid', String(!v));
      msg.classList.toggle('hk-field-msg--error', !v);
      msg.textContent = v ? `“${v}” can’t be checked in this prototype, so no discount is applied. The order system validates promo codes.` : 'Enter a promo code.';
      if (!v) input.focus();
    });
    // Quote basket request (Doc 12 §4.1, §7.1): contact, delivery requirements, instructions, reference files
    const qf = $('#quote-basket-form');
    if (qf) qf.addEventListener('hk:valid', () => {
      const st = $('[data-quote-status]', qf);
      st.hidden = false;
      st.innerHTML = `${icon('info')}<div class="hk-alert__body"><p class="hk-alert__title">Demonstration only</p><p>Nothing was sent. On the live site this creates an enquiry for your salesperson, who replies with a quotation; accepting it opens checkout.</p></div>`;
    });
  }

  /* =====================================================================
     Quote request page (D-321, Figma "Add to Quote"): the quote basket on its own page
     with the request form inline. Customised gift sets arrive here (?added=id).
     ===================================================================== */
  function initQuote() {
    const root = $('[data-quote-page]'); if (!root) return;
    const form = $('#qr-form');
    const added = params.get('added');
    const render = () => {
      const empty = !cart.quotes.length;
      $('[data-qr-empty]').hidden = !empty;
      $('[data-qr-steps]').hidden = empty;
      form.hidden = empty;
      updateHeaderBadge();
      if (empty) return;
      const n = cart.quotes.length;
      $('[data-qr-count]').textContent = `${n} ${n === 1 ? 'item' : 'items'}. Change quantities here; prices come with the quotation.`;
      $('[data-qr-lines]').innerHTML = cart.quotes.map((l) => lineHTML(l, { quote: true, prefix: 'qr' })).join('');
      const nl = cart.lines.length;
      $('[data-qr-orderable]').hidden = !nl;
      $('[data-qr-orderable-text]').innerHTML = `Your cart also has ${nl} ${nl === 1 ? 'product' : 'products'} to order at listed prices. They aren’t part of this request. <a class="hk-link" href="cart.html">Go to your cart</a>`;
      $('[data-qr-sum-items]').innerHTML = cart.quotes.map((l) => { const p = product(l.sku); const u = l.kit && l.kit.unit ? l.kit.unit[1] : 'pcs'; return `<li><img src="${imgOf(p)}" alt="" width="48" height="48" loading="lazy"><div><strong>${esc(p.name)}</strong><span>${Number(l.qty).toLocaleString('en-US')} ${u}${l.branding ? ' · Branded' : ''}</span></div><span class="hk-sum-items__amt">Quoted</span></li>`; }).join('');
      // Items table (D-332): every quote line, ticked for the PDF unless the customer unticks it
      $('[data-qr-table]').innerHTML = cart.quotes.map((l) => {
        const p = product(l.sku); const u = l.kit && l.kit.unit ? l.kit.unit[1] : 'pieces';
        const br = l.kit ? `${l.kit.items.filter((x) => x.branded).length} of ${l.kit.items.length} items` : l.branding ? `${l.branding.method} · ${l.branding.position}` : 'Unbranded';
        const on = !pdfOff.has(l.id);
        return `<tr${on ? '' : ' class="is-excluded"'}><td><input type="checkbox" class="hk-qr-table__pick" data-qr-pick="${l.id}"${on ? ' checked' : ''} aria-label="Include ${esc(p.name)} in the PDF"></td><td>${esc(p.name)}</td><td class="hk-num">${esc(p.sku)}</td><td>${Number(l.qty).toLocaleString('en-US')} ${u}</td><td>${esc(br)}</td><td>In your quotation</td></tr>`;
      }).join('');
      const branded = cart.quotes.some((l) => l.branding);
      const pack = cart.quotes.some((l) => l.packaging && l.packaging !== 'standard');
      $('[data-qr-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${[
        row('Items', `${n} ${n === 1 ? 'item' : 'items'}`),
        row('Products', 'In your quotation', 'is-muted'),
        branded ? row('Printing and branding', 'Quoted', '', 'After we review your artwork') : '',
        pack ? row('Packaging add-ons', 'Quoted') : '',
        row('Shipping', 'In your quotation', 'is-muted'),
      ].join('')}</dl>`;
      HK.init(root);
    };
    const pdfOff = new Set();
    render();
    const just = added && cart.quotes.find((l) => l.id === added);
    if (just) {
      const box = $('[data-qr-added]'); box.hidden = false;
      $('[data-qr-added-title]').textContent = `${product(just.sku).name} added to your quote request`;
      box.focus();
    }
    $('[data-qr-assist]').innerHTML = HK.assistHTML({ pose: 'mr-portrait', title: 'Questions about your quotation?', text: 'Our team can help with quantities, lead times and split deliveries.', message: 'Hello HAK Plus, I have a question about my quote request.' });
    const syncQty = () => {
      $$('[data-line-qty]', root).forEach((inp) => { const l = cart.quotes.find((x) => x.id === inp.dataset.lineQty); if (l && Number(inp.value) >= Number(inp.min)) l.qty = Number(inp.value); });
      save();
    };
    root.addEventListener('click', (e) => {
      const rm = e.target.closest('[data-line-remove]');
      if (rm) {
        const l = cart.quotes.find((x) => x.id === rm.dataset.lineRemove);
        cart.quotes = cart.quotes.filter((x) => x !== l); save(); render();
        HK.toast(`${product(l.sku).name} removed from your quote request.`);
        const next = $('.hk-cart-line__name a', root) || $('[data-qr-empty] .hk-btn'); if (next) next.focus();
        return;
      }
      if (e.target.closest('[data-hk-step]')) requestAnimationFrame(syncQty);
    });
    root.addEventListener('change', (e) => {
      if (e.target.matches('[data-line-qty]')) requestAnimationFrame(syncQty);
      const pick = e.target.closest('[data-qr-pick]');
      if (pick) {
        if (pick.checked) pdfOff.delete(pick.dataset.qrPick); else pdfOff.add(pick.dataset.qrPick);
        pick.closest('tr').classList.toggle('is-excluded', !pick.checked); $('[data-qr-pdf-err]').hidden = true;
      }
      if (e.target.name === 'delivery') syncDelivery();
    });
    // Delivery (D-332): HAK Plus delivery asks where to; your own courier collects from Sharjah
    const syncDelivery = () => { $$('[data-qr-when]', form).forEach((el) => { const [k, v] = el.dataset.qrWhen.split('='); showBlock(el, val(form, k) === v); }); };
    syncDelivery();
    // PDF of the ticked items: the browser's print dialog, with only the items table on the page
    root.addEventListener('click', (e) => {
      if (e.target.closest('[data-qr-pdf]')) {
        if (!$$('[data-qr-pick]:checked', root).length) { $('[data-qr-pdf-err]').hidden = false; return; }
        document.body.classList.add('hk-printing-quote'); window.print();
        setTimeout(() => document.body.classList.remove('hk-printing-quote'), 300);
      }
      // Save as draft (Doc 12 §10.3): drafts live in My Account, so the prototype asks the visitor to sign in
      if (e.target.closest('[data-qr-draft]')) {
        const done = $('[data-qr-done]');
        done.innerHTML = `${icon('info')}<span><strong>Sign in to save drafts.</strong> Drafts are kept in your account under My drafts, ready to add to a new or existing draft order and move to your cart in one step. <a class="hk-link" href="login.html">Sign in</a> or <a class="hk-link" href="register.html">create an account</a>. Demonstration only: nothing was saved.</span>`;
        done.focus();
      }
    });
    form.addEventListener('hk:valid', () => {
      const done = $('[data-qr-done]');
      done.innerHTML = `${icon('info')}<span><strong>Demonstration only: nothing was sent.</strong> On the live site this creates an enquiry for your salesperson, who replies with a quotation and a proof for branded items; accepting it opens checkout.</span>`;
      done.focus();
    });
  }

  /* =====================================================================
     Checkout page (Doc 12 §10.6: one scrollable page)
     ===================================================================== */
  const SHIP = {
    courier: { label: 'HAK Plus courier (UAE)', dd: 'Quoted', cls: 'is-pending', small: 'By carton count and delivery zone' },
    dhl: { label: 'DHL Express (international)', dd: 'Quoted', cls: 'is-pending', small: 'Live DHL rate at order review' },
    own: { label: 'Your own courier', dd: 'Arranged by you', cls: 'is-muted' },
    collect: { label: 'Collect from HAK Plus, Sharjah', dd: 'Free', cls: '' },
  };
  const PAY = { card: 'Card or online payment', link: 'Payment link by email', bank: 'Bank transfer', cheque: 'Cheque', 'on-collection': 'Cash or card on collection', credit: 'Credit terms' };
  const CUSTOMER = { registered: 'Registered customer', new: 'New customer (account created)', guest: 'Guest' };
  const BUYER = { corporate: 'A company', reseller: 'A reseller or distributor', personal: 'Myself' };
  const ORDER = ['account', 'details', 'delivery', 'addons', 'payment', 'review'];

  // Hidden blocks disable their fields so validation and submission skip them
  function showBlock(el, show) {
    if (!el) return;
    el.hidden = !show;
    $$('input, select, textarea, button', el).forEach((f) => { if (!f.hasAttribute('data-ck-keep')) f.disabled = !show; });
  }
  const val = (form, name) => { const f = form.elements[name]; if (!f) return ''; if (f instanceof RadioNodeList) return f.value; return f.type === 'checkbox' ? f.checked : f.value.trim(); };

  function initCheckout() {
    const form = $('#checkout-form'); if (!form) return;
    updateHeaderBadge();
    const t = totals();
    if (!cart.lines.length) {
      $('[data-ck-empty]').hidden = false; $('[data-ck-filled]').hidden = true; return;
    }
    // Summary items and review lines
    $('[data-ck-items]').innerHTML = cart.lines.map((l) => { const p = product(l.sku); const c = HK.colourOf(l.colour); return `<li><img src="${imgOf(p)}" alt="" width="48" height="48" loading="lazy"><div><strong>${esc(p.name)}</strong><span>${c ? `${esc(c.label)} · ` : ''}${Number(l.qty).toLocaleString('en-US')} pcs${l.branding ? ' · Branded' : ''}</span></div><span class="hk-sum-items__amt">${p.price != null ? money(p.price * l.qty) : 'On request'}</span></li>`; }).join('');
    $('[data-ck-review-lines]').innerHTML = cart.lines.map((l) => lineHTML(l, { static: true, prefix: 'rv' })).join('');
    const printing = t.branded;
    $$('[data-ck-terms-print]').forEach((el) => { el.hidden = !printing; });
    $$('[data-ck-terms-noprint]').forEach((el) => { el.hidden = printing; });

    /* Steps indicator (D-314): one step per numbered section. A step shows a tick when its section is
       valid and the customer has reached it (so optional sections are not ticked before they are seen);
       the current step keeps its number. Phones show "Step n of 6" instead of the labels. */
    const stepState = { current: 'account', visited: new Set(['account']) };
    const stepItems = $$('[data-ck-ind]');
    const syncSteps = () => {
      stepItems.forEach((li, i) => {
        const key = li.dataset.ckInd; const sec = $(`[data-ck-step="${key}"]`);
        const isCurrent = key === stepState.current;
        const done = !isCurrent && stepState.visited.has(key) && sec.classList.contains('is-complete');
        const link = $('.hk-steps-ind__link', li);
        if (isCurrent) link.setAttribute('aria-current', 'step'); else link.removeAttribute('aria-current');
        li.classList.toggle('is-complete', done);
        $('.hk-steps-ind__mark', li).innerHTML = done ? icon('check') : String(i + 1);
        $('[data-ck-ind-state]', li).textContent = done ? ' (completed)' : '';
        if (isCurrent) $('[data-ck-ind-status]').textContent = `Step ${i + 1} of ${stepItems.length}: ${link.textContent.replace(/\d|\(completed\)|check/g, '').trim()}`;
      });
      syncSections();
    };

    /* Section states (D-318). Current: solid number. Complete: tick and "Complete". Needs attention: after Continue
       on an incomplete section, or when the customer has typed in it and moved past it. A complete section can be
       collapsed to a short summary with Edit (Continue does this); its fields stay in the form, only hidden. */
    const touched = new Set(); const attention = new Set(); const collapsed = new Set();
    const secOf = (k) => $(`[data-ck-step="${k}"]`, form);
    const fmtDate = (v) => { if (!v) return ''; const d = new Date(`${v}T00:00:00`); return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
    const summaryLines = (k) => {
      const ship = val(form, 'shipMethod'); const pay = val(form, 'payment');
      if (k === 'account') return [CUSTOMER[val(form, 'customerType')] ? `Checking out as: ${CUSTOMER[val(form, 'customerType')]}` : ''];
      if (k === 'details') return [val(form, 'fullName'), val(form, 'company'), BUYER[val(form, 'buyerType')] ? `Buying as: ${BUYER[val(form, 'buyerType')].toLowerCase()}` : '', val(form, 'email'), val(form, 'mobile'), val(form, 'orderRef') ? `Order reference: ${val(form, 'orderRef')}` : '', val(form, 'trn') ? `TRN: ${val(form, 'trn')}` : ''];
      if (k === 'delivery') {
        const s = SHIP[ship]; const where = ship === 'collect' || ship === 'own' ? 'Warehouse 1, 2, 3, Industrial Area 17, Sharjah' : [val(form, 'recipient'), val(form, 'addrLine'), val(form, 'addrArea'), ship === 'dhl' ? val(form, 'country') : val(form, 'emirate')].filter(Boolean).join(', ');
        return [s ? s.label : '', ship === 'own' && val(form, 'ownCourier') ? `Courier: ${val(form, 'ownCourier')}` : '', where, val(form, 'multiAddress') && ship !== 'collect' ? 'Several addresses (address list)' : '', val(form, 'neededBy') ? `Needed by ${fmtDate(val(form, 'neededBy'))}` : '', val(form, 'instructions') ? `Instructions: ${val(form, 'instructions')}` : ''];
      }
      if (k === 'addons') { const a = ['greetingCard', 'whiteLabel', 'stickers', 'repacking', 'express'].filter((n) => form.elements[n].checked).map((n) => form.elements[n].dataset.label); return [a.length ? a.join(', ') : 'No add-ons']; }
      if (k === 'payment') return [PAY[pay] || '', pay === 'link' && val(form, 'payLinkEmail') ? `Link to ${val(form, 'payLinkEmail')}` : ''];
      return [];
    };
    function syncSections() {
      const curIdx = ORDER.indexOf(stepState.current);
      ORDER.forEach((k, i) => {
        const sec = secOf(k); if (!sec) return;
        const complete = sec.classList.contains('is-complete');
        if (!complete) collapsed.delete(k);
        if (complete) attention.delete(k);
        else if (touched.has(k) && i < curIdx) attention.add(k);
        const isCur = k === stepState.current;
        sec.classList.toggle('is-current', isCur);
        sec.classList.toggle('is-collapsed', collapsed.has(k));
        const num = $('.hk-ck-step__num', sec);
        const showTick = complete && !isCur && k !== 'review';
        if (num.dataset.tick !== String(showTick)) { num.innerHTML = showTick ? icon('check') : String(i + 1); num.dataset.tick = String(showTick); }
        const st = $('[data-ck-state]', sec);
        if (st) {
          const mode = complete && (stepState.visited.has(k) || collapsed.has(k)) ? 'complete' : attention.has(k) ? 'attention' : '';
          if (st.dataset.mode !== mode) {
            st.dataset.mode = mode;
            st.className = `hk-ck-step__state${mode ? ` is-${mode}` : ''}`;
            st.innerHTML = mode === 'complete' ? `${icon('check_circle')}Complete` : mode === 'attention' ? `${icon('error')}Needs attention` : '';
          }
        }
        const sum = $('[data-ck-summary]', sec);
        if (sum) {
          sum.hidden = !collapsed.has(k);
          if (collapsed.has(k)) $('[data-ck-summary-text]', sum).innerHTML = summaryLines(k).filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join('');
        }
      });
    }
    const refresh = () => {
      const cust = val(form, 'customerType');
      const buyer = val(form, 'buyerType');
      const ship = val(form, 'shipMethod');
      const pay = val(form, 'payment');
      showBlock($('[data-ck-signin]'), cust === 'registered');
      showBlock($('[data-ck-newacc]'), cust === 'new');
      showBlock($('[data-ck-guest]'), cust === 'guest');
      // Delivery: address for couriers, collection point for collect, country for DHL
      showBlock($('[data-ck-address]'), ship === 'courier' || ship === 'dhl');
      showBlock($('[data-ck-emirate]'), ship === 'courier');
      showBlock($('[data-ck-country]'), ship === 'dhl');
      showBlock($('[data-ck-owncourier]'), ship === 'own');
      showBlock($('[data-ck-collect]'), ship === 'collect');
      showBlock($('[data-ck-multi-file]'), !!val(form, 'multiAddress') && ship !== 'collect');
      $('[data-ck-multi]').hidden = ship === 'collect';
      // Add-ons that depend on the customer (Doc 12 §10.5)
      const gate = (name, ok, reason) => {
        const box = form.elements[name]; const item = box.closest('.hk-addon');
        box.disabled = !ok; if (!ok) box.checked = false;
        $('.hk-addon__note[data-reason]', item).textContent = ok ? '' : reason;
        showBlock($('.hk-addon__detail', item), ok && box.checked);
      };
      gate('greetingCard', true, '');
      gate('whiteLabel', buyer === 'reseller', 'For reseller and distributor accounts.');
      gate('stickers', true, '');
      gate('repacking', buyer === 'reseller' || buyer === 'corporate', 'For reseller and corporate accounts.');
      gate('express', true, '');
      // Payment availability (Doc 12 §10.8)
      const payGate = (v, ok, reason) => {
        const r = form.querySelector(`input[name="payment"][value="${v}"]`); r.disabled = !ok; if (!ok && r.checked) r.checked = false;
        $('.hk-rcard__reason', r.closest('.hk-rcard')).textContent = ok ? '' : reason;
      };
      payGate('on-collection', ship === 'collect', 'Available when you collect from HAK Plus.');
      payGate('credit', cust === 'registered', cust === 'guest' ? 'Not available for guest orders.' : 'For approved credit accounts after sign-in.');
      const payNow = val(form, 'payment');
      showBlock($('[data-ck-bank]'), payNow === 'bank');
      showBlock($('[data-ck-cheque]'), payNow === 'cheque');
      showBlock($('[data-ck-link]'), payNow === 'link');
      showBlock($('[data-ck-card]'), payNow === 'card');
      $('[data-ck-terms]').hidden = cust === 'registered' && payNow === 'credit';
      // Summary and review
      const s = SHIP[ship];
      $('[data-ck-cost]').innerHTML = costHTML(t, s ? row('Shipping', s.dd, s.cls, s.small || '') : row('Shipping', 'Choose a delivery method', 'is-muted'));
      const addons = ['greetingCard', 'whiteLabel', 'stickers', 'repacking', 'express'].filter((n) => form.elements[n].checked).map((n) => form.elements[n].dataset.label);
      const addr = ship === 'collect' || ship === 'own' ? `${ship === 'own' ? `${val(form, 'ownCourier') || 'Your courier'} collects from ` : ''}Warehouse 1, 2, 3, Industrial Area 17, Sharjah`
        : [val(form, 'addrLine'), val(form, 'addrArea'), ship === 'dhl' ? val(form, 'country') : val(form, 'emirate')].filter(Boolean).join(', ');
      const multi = val(form, 'multiAddress') && ship !== 'collect';
      const review = [
        ['Customer', [CUSTOMER[cust], [val(form, 'fullName'), val(form, 'company')].filter(Boolean).join(', ')].filter(Boolean).join(' · '), '#ck-customer', !val(form, 'fullName')],
        ['Contact', [val(form, 'email'), val(form, 'mobile')].filter(Boolean).join(' · '), '#ck-details', !val(form, 'email')],
        ['Delivery', s ? `${s.label}${addr ? `: ${addr}` : ''}${multi ? ' · several addresses (Excel)' : ''}` : '', '#ck-delivery', !s],
        ['Packaging and add-ons', addons.length ? addons.join(', ') : 'None', '#ck-addons', false],
        ['Payment', PAY[payNow] || '', '#ck-payment', !payNow],
      ];
      // D-318: one wording and one attention style for anything still missing
      $('[data-ck-review]').innerHTML = review.map(([dt, dd, href]) => `<div><dt>${dt}</dt>${dd ? `<dd>${esc(dd)}</dd>` : `<dd class="is-missing">${icon('error')}Not completed</dd>`}<a href="${href}" data-ck-change>Change<span class="sr-only"> ${dt.toLowerCase()}</span></a></div>`).join('');
      // Step completion (numbers turn indigo when the section's required fields are valid)
      $$('.hk-ck-step', form).forEach((sec) => {
        const req = $$('input, select, textarea', sec).filter((f) => !f.disabled && f.required);
        const radios = $$('input[type="radio"]', sec).filter((r) => !r.disabled);
        const radioOk = !radios.length || new Set(radios.map((r) => r.name)).size === [...new Set(radios.map((r) => r.name))].filter((n) => form.querySelector(`input[name="${n}"]:checked`)).length;
        sec.classList.toggle('is-complete', !sec.hasAttribute('data-ck-final') && radioOk && req.every((f) => f.checkValidity()));
      });
      syncSteps();
    };
    const touch = (e) => { const sec = e.target.closest('[data-ck-step]'); if (sec) touched.add(sec.dataset.ckStep); };
    form.addEventListener('change', (e) => { touch(e); refresh(); });
    form.addEventListener('input', (e) => { touch(e); if (e.target.matches('input[type="text"], input[type="email"], input[type="tel"], textarea, input:not([type])')) refresh(); });
    refresh();
    $('[data-ck-assist]').innerHTML = HK.assistHTML({ pose: 'mr-portrait', title: 'Questions about your order?', text: 'Our team can confirm artwork, lead times and delivery before you pay.', message: 'Hello HAK Plus, I have a question about my order at checkout.' });

    // Steps indicator follows the section in view; clicking a step jumps to its section
    const setStep = (key) => { stepState.current = key; stepState.visited.add(key); syncSteps(); };
    // Current = the last section whose top has passed 45% of the viewport (the first section at the top of the page)
    const secs = $$('[data-ck-step]');
    let ticking = false;
    const onScroll = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const line = window.innerHeight * 0.45;
        const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        const passed = secs.filter((s) => s.getBoundingClientRect().top <= line);
        const cur = atEnd && secs[secs.length - 1].getBoundingClientRect().top < window.innerHeight ? secs[secs.length - 1] : passed[passed.length - 1] || secs[0];
        if (cur.dataset.ckStep !== stepState.current) setStep(cur.dataset.ckStep);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    $$('.hk-steps-ind__link').forEach((a) => a.addEventListener('click', () => setStep(a.closest('[data-ck-ind]').dataset.ckInd)));
    form.addEventListener('click', (e) => { const d = e.target.closest('[data-cart-demo]'); if (d) { e.preventDefault(); HK.toast(d.dataset.cartDemo); } });

    // Continue: a complete section folds into its summary and the next section comes into view;
    // an incomplete one shows its field messages and focuses the first. Edit and Change unfold a section.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const goTo = (sec) => {
      const title = $('.hk-ck-step__title', sec); title.tabIndex = -1;
      sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      title.focus({ preventScroll: true });
    };
    const openSec = (k, focusField) => {
      collapsed.delete(k); syncSections();
      const sec = secOf(k);
      if (focusField) { const f = $$('input, select, textarea', sec).find((x) => !x.disabled && x.type !== 'hidden' && x.offsetParent !== null); if (f) f.focus(); }
    };
    form.addEventListener('click', (e) => {
      const next = e.target.closest('[data-ck-next]');
      if (next) {
        const sec = next.closest('[data-ck-step]'); const k = sec.dataset.ckStep;
        refresh();
        if (sec.classList.contains('is-complete')) {
          collapsed.add(k); stepState.visited.add(k);
          const nk = ORDER[ORDER.indexOf(k) + 1]; setStep(nk); goTo(secOf(nk));
        } else {
          attention.add(k); touched.add(k); syncSections();
          const bad = HK.checkFields(sec); if (bad[0]) bad[0].focus();
        }
        return;
      }
      const ed = e.target.closest('[data-ck-edit]');
      if (ed) { openSec(ed.closest('[data-ck-step]').dataset.ckStep, true); return; }
      const ch = e.target.closest('[data-ck-change]');
      if (ch) { const target = $(ch.getAttribute('href')); if (target && target.dataset.ckStep) { e.preventDefault(); openSec(target.dataset.ckStep, false); setStep(target.dataset.ckStep); goTo(target); } }
    });

    // Place order: the shared validation (data-hk-validate) fires hk:valid only when every visible field is valid
    form.addEventListener('hk:valid', () => {
      const done = $('[data-ck-done]');
      done.innerHTML = `${icon('info')}<span><strong>Demonstration only: no order was placed, no payment was taken and nothing was sent.</strong> On the live site you would see your order number (format WEB-10452) and receive it by email with the items, delivery date and payment status. Your salesperson then confirms the order.</span>`;
      done.focus();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { initCart(); initQuote(); initCheckout(); });
  else { initCart(); initQuote(); initCheckout(); }
})();
