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
  // D-420: the review cart (SAMPLE) shows only when the cart, checkout or quote page is opened with no cart yet; on every other
  // page a visitor without a cart starts empty, as HK.commerce does, so adding samples never brings the review lines in
  const REVIEW = /(^|\/)(cart|checkout|quote)\.html$/.test(location.pathname);
  const empty = () => (REVIEW ? JSON.parse(JSON.stringify(SAMPLE)) : { lines: [], quotes: [], saved: [] });
  const load = () => { try { const v = sessionStorage.getItem(KEY); return v ? JSON.parse(v) : empty(); } catch (e) { return empty(); } };
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* storage unavailable */ } };
  /* D-511: add-ons for the whole order are chosen in the cart (they were a checkout step). Kept apart from the cart,
     because HK.commerce rewrites the cart object when a product is added. */
  const EXTRAS_KEY = 'hk-cart-extras-v1';
  const ADDONS = ['stickers', 'repacking', 'express']; // D-553: the greeting card is a product add-on on each cart line
  const extras = (() => { const d = { greetingCard: false, cardMessage: '', stickers: false, stickersPerCarton: '1', repacking: false, express: false }; try { return { ...d, ...JSON.parse(sessionStorage.getItem(EXTRAS_KEY) || '{}') }; } catch (e) { return d; } })();
  const saveExtras = () => { try { sessionStorage.setItem(EXTRAS_KEY, JSON.stringify(extras)); } catch (e) { /* storage unavailable */ } };
  const sampleOrder = () => cart.lines.length > 0 && cart.lines.every((l) => l.sample); // D-392: samples take no add-ons
  // skip: add-ons to leave out of a list because the page shows them elsewhere (checkout: carton labels and repacking are Delivery questions)
  const addonNames = (skip = []) => { const L = { stickers: `Carton labels (${extras.stickersPerCarton} per carton)`, repacking: 'Re-packing', express: 'Express production' }; return sampleOrder() ? [] : ADDONS.filter((n) => extras[n] && !skip.includes(n)).map((n) => L[n]); };
  const hasCard = (l) => !!(l.card && l.card.on && !l.sample && !l.gsQuote);
  const cardMissing = () => cart.lines.some((l) => hasCard(l) && !String(l.card.message || '').trim());
  const vatAmt = (t) => Math.round(t.subtotal * 0.05 * 100) / 100;
  const grand = (t) => (t.incl === false ? Math.round((t.subtotal + vatAmt(t)) * 100) / 100 : t.subtotal);
  // D-553: greeting card per product line, offered once the product is in the cart
  const cardHTML = (l, o) => {
    if (o.quote || l.sample) return '';
    const c = l.card || {};
    if (o.static) return c.on ? `<p class="hk-cart-line__card">Greeting card: <strong>${c.message ? `“${esc(c.message)}”` : 'message to follow'}</strong></p>` : '';
    const id = `${o.prefix || 'ln'}-card-${l.id}`;
    return `<div class="hk-cart-line__card">
        <label class="hk-check"><input type="checkbox" data-line-card="${l.id}"${c.on ? ' checked' : ''}><span>Add a greeting card <span class="hk-text-secondary">(quoted with your order)</span></span></label>
        ${c.on ? `<div class="hk-field hk-field--float hk-field--float-textarea" style="margin-block-start:var(--hk-space-2)"><textarea class="hk-textarea" id="${id}" rows="2" maxlength="300" placeholder=" " data-line-card-msg="${l.id}" aria-describedby="${id}-err">${esc(c.message || '')}</textarea><label class="hk-label" for="${id}">Card message<span class="hk-label__req" aria-hidden="true">*</span><span class="sr-only"> (required)</span></label><p class="hk-field-msg hk-field-msg--error" id="${id}-err" role="alert"></p></div>` : ''}
      </div>`;
  };
  const params = new URLSearchParams(location.search);
  let cart = params.get('state') === 'empty' ? { lines: [], quotes: [], saved: [] } : load();
  // D-503 (BRD 01 PRD-025): a product that is no longer sold leaves an open cart or quote basket, and the cart says so
  const gone = [...cart.lines, ...cart.quotes].filter((l) => !product(l.sku)).map((l) => l.sku);
  cart.lines = cart.lines.filter((l) => product(l.sku)); cart.quotes = cart.quotes.filter((l) => product(l.sku)); cart.saved = (cart.saved || []).filter((l) => product(l.sku));

  // Product-level add-ons (Doc 12 §10.5): charges are quoted, never guessed
  const PACKAGING = { standard: 'Standard packaging', 'gift-wrap': 'Gift wrap', special: 'Special packaging', 'mug-box': 'Mug box' };
  const packagingFor = (p) => Object.keys(PACKAGING).filter((k) => k !== 'mug-box' || p.sub === 'mugs');
  const QUOTED = '<span class="hk-badge hk-badge--brand">Quoted</span>';
  // D-552: one minimum per product, for all its colours, sizes and lines together; sample lines are exempt
  const minGroup = (l) => cart.lines.filter((x) => x.sku === l.sku && !x.sample && !x.gs);
  const baseMin = (l) => (l.config ? l.config.moq || 1 : CM ? CM.minQty(rec(l.sku)) : 1);
  const moqOf = (l) => {
    if (l.gs) return GS && GS.SETS[l.sku] && l.gs.items.some((i) => i.positions && i.positions.length) ? GS.SETS[l.sku].moq.branded : 1;
    if (l.sample) return 1;
    const k = packOf(l);
    return k ? Math.ceil(baseMin(l) / k.size) * k.size : baseMin(l);
  };
  // The smallest number one line may hold: the whole minimum unless the product is on other lines too
  const lineMin = (l) => (!l.gs && !l.sample && minGroup(l).length > 1 ? (packOf(l) ? packOf(l).size : 1) : moqOf(l));
  // D-375: sample-kit lines carry the per-SKU maximum set in the ERP (l.max); samples are never branded
  // D-360: a configured line carries its own estimated unit price (it depends on the quantity tier); others use the catalogue price
  // D-553: prices kept on a line are shown in the customer's VAT basis (with VAT for Guest and Personal, without for Reseller and Corporate)
  const inB = (l, v) => (CM ? CM.inBasis(v, l.vatIncl) : v);
  const unitOf = (l, p) => (l.gs ? inB(l, l.gs.unit) : l.sample && l.unitPrice != null ? inB(l, l.unitPrice) : l.config ? (l.unit != null ? inB(l, l.unit) : null) : bandOf(l) ? bandOf(l).unit : l.rs ? rsUnit(l, p) : CM ? CM.net(p.price) : p.price);
  /* D-503 (PRD-036): the price band follows the total of the same product across the cart lines (samples, gift sets and
     configured products are priced on their own). A submitted line keeps the price it was ordered at. */
  const sameProduct = (l) => cart.lines.filter((x) => x.sku === l.sku && !x.sample && !x.gs && !x.config);
  const piecesOf = (list) => list.reduce((s, x) => s + Number(x.qty), 0);
  function bandOf(l) {
    if (!CM || l.sample || l.gs || l.config || cart.quotes.includes(l)) return null;
    if (!cart.lines.includes(l)) return l.unitNow != null ? { unit: inB(l, l.unitNow), min: 0 } : null;
    if (sim() === 'price' && firstRs() === l) return null;
    return CM.tierAt(rec(l.sku), piecesOf(sameProduct(l)));
  }
  function bandNote(l) {
    const t = cart.lines.includes(l) ? bandOf(l) : null; if (!t) return '';
    const n = sameProduct(l);
    return `<small class="hk-cart-line__band" data-proto>${CM.bandText(rec(l.sku), t)} pieces${n.length > 1 ? `: ${piecesOf(n).toLocaleString('en-US')} across ${n.length} lines` : ''}</small>`;
  }
  // D-503, D-552 (PRD-007): a product with a pack size moves in whole packs only
  const packOf = (l) => (CM && !l.sample && !l.gs && !l.config ? CM.pack(rec(l.sku)) : null);
  function packNote(l) {
    const k = packOf(l); if (!k) return '';
    const n = Number(l.qty); const f = (v) => v.toLocaleString('en-US');
    return offPack(l, k) ? '' : `${f(n / k.size)} ${n === k.size ? 'pack' : 'packs'} of ${k.size}`;
  }
  // Printing is quoted unless it is included in a configured line's unit price (one print area)
  // D-376: a product's sample maximum applies across all its sample lines (colours); regular lines never count
  const sampleUnits = (sku, exceptId) => cart.lines.reduce((s, x) => s + (x.sample && x.sku === sku && x.id !== exceptId ? Number(x.qty) : 0), 0);
  // D-392: the scope and per-variant maximum travel with the line (HK_SAMPLE rules on the Sample kit page)
  const sampleRoom = (l) => Math.max(1, l.maxScope === 'variant' ? (l.variantMax || l.max || 1) : Math.min((l.max || 1) - sampleUnits(l.sku, l.id), l.variantMax || Infinity));
  const SR = () => (window.HK_SAMPLE ? window.HK_SAMPLE.RULES : null);
  const sampleMixBlocked = () => { const r = SR(); return !!(r && !r.mixedCart && cart.lines.some((l) => l.sample) && cart.lines.some((l) => !l.sample)); };
  const printQuoted = (l) => (l.gs ? !!l.gs.brandingPending : !!l.branding && !(l.config && !l.config.printQuoted));

  /* D-390 Ready Stock lines (l.rs): written by the product page through HK.commerce (commerce.js) with the full
     configuration. The cart re-checks them against current (simulated) Odoo data: price list price, variant stock
     and the product's purchase permission. Prototype controls can simulate a stock change, a price change, a
     loading delay and a load error (hk-proto-cart-sim). */
  const CM = HK.commerce || null;
  // D-399: GiftSuite lines (l.gs) are one parent set line; their summary, details and checks come from giftsuite-data.js
  const GS = window.HK_GIFTSUITE || null;
  const acct = () => (CM ? CM.account() : { signedIn: false, type: 'guest' });
  const sim = () => { try { return sessionStorage.getItem('hk-proto-cart-sim') || ''; } catch (e) { return ''; } };
  const rec = (sku) => (CM ? CM.record(sku) : product(sku));
  const firstRs = () => cart.lines.find((x) => x.rs) || null;
  function rsUnit(l, p) {
    if (l.rs.ackUnit != null) return inB(l, l.rs.ackUnit);
    const now = CM ? CM.priceFor(rec(l.sku)).value : p.price;
    if (sim() === 'price' && firstRs() === l && l.rs.unit != null && !l.rs.ack) return +(inB(l, l.rs.unit) * 1.1).toFixed(2);
    return now != null ? now : p.price;
  }
  const artOf = (l) => (l.rs && l.rs.art ? Object.values(l.rs.art) : []);
  // D-468: unified product page lines (rs.v 4) carry every colour and size with its quantity (rs.variants) and, when
  // branded, each print area with method, size, personalisation and artwork state (rs.areas[].mode/.art)
  const multiVar = (l) => !!(l.rs && Array.isArray(l.rs.variants) && l.rs.variants.length > 1);
  const sizeName = (z) => (C.labels.sizes || {})[z] || String(z || '').toUpperCase();
  const varByColour = (l) => { const out = []; (l.rs.variants || []).forEach((v) => { let g = out.find((x) => x.colour === v.colour); if (!g) { g = { colour: v.colour, qty: 0, sizes: [] }; out.push(g); } g.qty += Number(v.qty); if (v.size) g.sizes.push(`${sizeName(v.size)} ${Number(v.qty).toLocaleString('en-US')}`); }); return out; };
  const artPending = (l) => artOf(l).filter((a) => !(a.route === 'upload' && a.file)).length;
  const designFee = (l) => artOf(l).some((a) => a.route === 'designer');
  const ART_TXT = (a) => (CM ? CM.artStatus(a).text : a.route);
  // D-552: a pack size applies to each colour; the minimum to all of the product's pieces together
  const offPack = (l, k) => (multiVar(l) ? l.rs.variants.some((v) => Number(v.qty) % k.size) : Number(l.qty) % k.size !== 0);
  function ruleIssues(l) {
    if (!CM || l.sample || l.gs || !cart.lines.includes(l)) return [];
    const out = []; const k = packOf(l); const edit = `product.html?sku=${encodeURIComponent(l.sku)}&line=${encodeURIComponent(l.id)}`;
    if (k && offPack(l, k)) out.push({ kind: 'stock', block: true, ...(multiVar(l) ? { edit } : { fix: Math.ceil(Number(l.qty) / k.size) * k.size }), msg: CM.packMsg(k.size) });
    const group = minGroup(l); const min = moqOf(l);
    if (piecesOf(group) < min) {
      const together = group.length > 1 || multiVar(l) || (rec(l.sku).colours || []).length > 1;
      out.push({ kind: 'stock', block: true, ...(group.length === 1 && !multiVar(l) ? { fix: min } : l.rs ? { edit } : {}), msg: CM.minMsg(min, together) });
    }
    return out;
  }
  function lineIssues(l) {
    if (l.gs && GS) return GS.cartIssues(l);
    const out = ruleIssues(l);
    if (!l.rs || !CM) return out;
    const m = rec(l.sku); const seesQty = CM.seesQty();
    const short = (n, where) => (seesQty ? `Stock changed: only ${n.toLocaleString('en-US')} available now${where}.` : `Stock changed: there is not enough stock${where} for this quantity.`);
    const perm = CM.permissions(m);
    if (Array.isArray(l.rs.variants) && l.rs.variants.length && (l.rs.variants.length > 1 || l.rs.variants[0].size)) {
      // D-468: each colour and size is checked on its own; the fix is on the product page (Edit)
      l.rs.variants.forEach((x) => {
        const v = CM.stock(m, x.colour, x.size); const nm = [HK.colourOf(x.colour) ? HK.colourOf(x.colour).label : '', x.size ? sizeName(x.size) : ''].filter(Boolean).join(', ');
        if (v.status === 'out') out.push({ kind: 'stock', block: true, quote: perm.quote, edit: `product.html?sku=${encodeURIComponent(l.sku)}&line=${encodeURIComponent(l.id)}`, msg: `${nm} is now out of stock.` });
        else if (v.available != null && Number(x.qty) > v.available) out.push({ kind: 'stock', block: true, quote: perm.quote, edit: `product.html?sku=${encodeURIComponent(l.sku)}&line=${encodeURIComponent(l.id)}`, msg: short(v.available, ` in ${nm.toLowerCase()}`) });
      });
    } else {
    const v = CM.stock(m, l.colour);
    const col = HK.colourOf(l.colour);
    const avail = sim() === 'stock' && firstRs() === l ? Math.max(1, Math.floor(Number(l.qty) / 2)) : v.available;
    if (v.status === 'out') out.push({ kind: 'stock', block: true, quote: perm.quote, msg: `${col ? col.label : 'This variant'} is now out of stock.` });
    else if (avail != null && Number(l.qty) > avail) out.push({ kind: 'stock', block: true, quote: perm.quote, ...(seesQty ? { fix: avail } : { edit: `product.html?sku=${encodeURIComponent(l.sku)}&line=${encodeURIComponent(l.id)}` }), msg: short(avail, col ? ` in ${col.label.toLowerCase()}` : '') });
    }
    const cur = rsUnit(l, product(l.sku));
    if (cur != null && l.rs.unit != null && cur !== inB(l, l.rs.unit) && !bandOf(l)) out.push({ kind: 'price', msg: `Price updated from ${money(inB(l, l.rs.unit))} to ${money(cur)} per piece.` });
    if (!perm.cart) out.push({ kind: 'eligibility', block: true, quote: perm.quote, msg: perm.quote ? 'This product is now ordered by quotation only.' : 'This product can no longer be ordered online.' });
    return out;
  }
  // D-390: a quotation request (simulated): the quote basket goes to the order system and the confirmation page opens
  let quoteBusy = false;
  let quoteFailed = false; // D-413: ?demo=quote-error fails the first attempt, so the recovery can be reviewed
  const QUOTE_DRAFT = 'hk-quote-draft-v1'; // entries of the guided quote request, kept until it is sent
  function sendQuote(btn, onFail) {
    if (!CM || quoteBusy || !cart.quotes.length) return false;
    quoteBusy = true; if (btn) { HK.setLoading(btn, true); btn.disabled = true; }
    if (params.get('demo') === 'quote-error' && !quoteFailed && onFail) {
      quoteFailed = true;
      setTimeout(() => { quoteBusy = false; if (btn) { HK.setLoading(btn, false); btn.disabled = false; } onFail(); }, 1000);
      return true;
    }
    if (HK.loader) HK.loader('Sending your request…');
    setTimeout(() => { CM.submit({ kind: 'quote', lines: cart.quotes.map((l) => ({ ...l })), consent: ((f) => (f ? { newsletter: !!(f.elements.consentNewsletter || {}).checked, email: !!(f.elements.consentEmail || {}).checked, whatsapp: !!(f.elements.consentWhatsapp || {}).checked } : null))(document.getElementById('qr-form')) }); try { sessionStorage.removeItem(QUOTE_DRAFT); } catch (e) { /* storage unavailable */ } location.href = 'order-confirmation.html'; }, 1000);
    return true;
  }
  // Variant stock (Odoo) where the product data has it: the status only, quantities stay on the product page
  const vStock = (l, p) => { const m = CM && l.colour ? rec(l.sku) : null; if (m && m.variantStock && m.variantStock[l.colour]) return { key: CM.stock(m, l.colour).status === 'out' ? 'out' : 'in' }; return { key: STOCK_KEY[p.stock] || 'in', qty: p.qty }; };
  const blocked = () => cart.lines.some((l) => lineIssues(l).some((i) => i.block));

  function totals() {
    const priced = cart.lines.map((l) => ({ l, p: product(l.sku) }));
    const pieces = priced.reduce((s, x) => s + (x.l.gs ? 0 : Number(x.l.qty)), 0);
    const sets = priced.reduce((s, x) => s + (x.l.gs ? Number(x.l.qty) : 0), 0); // D-399: gift sets count in sets, not pieces
    const subtotal = priced.reduce((s, x) => { const u = unitOf(x.l, x.p); return s + (u != null ? u * x.l.qty : 0); }, 0);
    return {
      lines: priced.length, pieces, sets, subtotal, incl: CM ? CM.vatIncl() : true,
      cards: priced.filter((x) => hasCard(x.l)).length, // D-553: greeting cards, one per product line
      branded: priced.some((x) => printQuoted(x.l)),
      printing: priced.some((x) => x.l.branding),
      packaging: priced.some((x) => x.l.packaging && x.l.packaging !== 'standard'),
      artwork: priced.reduce((s, x) => s + artPending(x.l), 0),
      design: priced.some((x) => designFee(x.l)),
      // D-407: a configured line's setup and add-ons without a published price (print areas count under printing)
      // D-503 (PRD-008): cartons, volume and chargeable weight of the products with carton data
      cartons: CM ? priced.map((x) => (x.l.gs || x.l.config ? null : CM.cartons(rec(x.l.sku), Number(x.l.qty)))).filter(Boolean)
        .reduce((s, c) => ({ n: s.n + 1, cartons: s.cartons + c.cartons, cbm: s.cbm + c.cbm, weight: s.weight + c.weight }), { n: 0, cartons: 0, cbm: 0, weight: 0 }) : null,
      options: priced.some((x) => x.l.config && (x.l.config.quoted || []).some((q) => !/^Print area/.test(q))),
    };
  }

  function updateHeaderBadge() {
    const n = cart.lines.length;
    if (HK.syncCounts) HK.syncCounts(); // D-502: the quote basket has its own header icon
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
    const href = l.gs && GS ? GS.editHref(l, o.quote) : k ? `customise-gift-set.html?sku=${encodeURIComponent(p.sku)}&qty=${l.qty}` : l.sample ? `sample-kit.html?sku=${encodeURIComponent(p.sku)}${l.colour ? `&colour=${encodeURIComponent(l.colour)}` : ''}` : `product.html?sku=${encodeURIComponent(p.sku)}${l.rs && !o.quote ? `&line=${encodeURIComponent(l.id)}` : ''}`;
    const cf = l.config;
    const unit = unitOf(l, p);
    const units = k && k.unit ? k.unit[1] : 'pieces';
    const nameId = `${o.prefix || 'cl'}-${l.id}`;
    const lineTotal = unit != null ? money(unit * l.qty) : null;
    const meta = l.gs && GS ? GS.cartMeta(l) : k ? [
      ...k.items.map((it) => `<div><dt>${esc(it.name)}</dt><dd>${it.branded ? esc([it.position, it.method].filter(Boolean).join(' · ')) : 'Unbranded'}</dd></div>`),
      k.artwork ? `<div><dt>Artwork</dt><dd>${esc(k.artwork)}</dd></div>` : '',
      k.names ? `<div><dt>Personalisation</dt><dd>${Number(k.names).toLocaleString('en-US')} names</dd></div>` : '',
      k.approval ? `<div><dt>Approval</dt><dd>${esc(k.approval)}</dd></div>` : k.mockup ? '<div><dt>Mock-up</dt><dd>Before production</dd></div>' : '',
      k.addons && k.addons.length ? `<div><dt>Packaging</dt><dd>${esc(k.addons.join(', '))}</dd></div>` : '',
    ].join('') : cf ? [
      ...cf.rows.map(([dt, dd]) => `<div><dt>${esc(dt)}</dt><dd>${/colour/i.test(dt) && l.colour ? HK.swatchDot(l.colour) : ''}${esc(dd)}</dd></div>`),
      `<div><dt>Quantity</dt><dd>${Number(l.qty).toLocaleString('en-US')} ${Number(l.qty) === 1 ? 'piece' : 'pieces'}</dd></div>`,
    ].join('') : [
      col ? `<div><dt>Colour</dt><dd>${HK.swatchDot(l.colour)}${esc(col.label)}</dd></div>` : '',
      l.size ? `<div><dt>Size</dt><dd>${esc((C.labels.sizes || {})[l.size] || l.size)}</dd></div>` : '',
      l.sample && l.discount && l.listPrice != null ? `<div><dt>Discount</dt><dd>Sample discount, list price ${money(l.listPrice)}</dd></div>` : '',
      `<div><dt>Branding</dt><dd>${l.sample ? 'Unbranded sample, no printing' : l.branding ? `${esc(l.branding.method)} · ${esc(l.branding.position)}` : 'Unbranded'}</dd></div>`,
      o.static || o.quote ? (l.packaging && l.packaging !== 'standard' ? `<div><dt>Packaging</dt><dd>${PACKAGING[l.packaging]}</dd></div>` : '') : '',
      o.static ? `<div><dt>Quantity</dt><dd>${Number(l.qty).toLocaleString('en-US')} ${Number(l.qty) === 1 ? 'piece' : 'pieces'}</dd></div>` : '',
      l.rs && l.rs.artwork ? `<div><dt>Artwork</dt><dd>${artPending(l) ? `<span class="hk-badge hk-badge--accent">Artwork pending</span>` : 'Uploaded, not reviewed yet'}</dd></div>` // D-394: one artwork per line
        : l.rs && artOf(l).length ? `<div><dt>Artwork</dt><dd>${artPending(l) ? `<span class="hk-badge hk-badge--accent">Artwork pending</span> ${artPending(l)} of ${artOf(l).length} print ${artOf(l).length === 1 ? 'area' : 'areas'}` : `Supplied for every print area`}</dd></div>` : '',
    ].join('');
    // D-405: a Ready Stock line reads as chips (colour, then one chip per print area) and one status row (artwork, stock)
    const rsVar = l.rs && Array.isArray(l.rs.variants) && l.rs.variants.length && (multiVar(l) || l.rs.variants[0].size);
    const rsChips = l.rs ? [
      rsVar ? varByColour(l).map((g) => `<li class="hk-cart-chip">${g.colour ? `${HK.swatchDot(g.colour)}${esc(HK.colourOf(g.colour) ? HK.colourOf(g.colour).label : '')} · ` : ''}${g.qty.toLocaleString('en-US')}</li>`).join('') : '',
      !rsVar && col ? `<li class="hk-cart-chip">${HK.swatchDot(l.colour)}${esc(col.label)}</li>` : '',
      !rsVar && l.size ? `<li class="hk-cart-chip">${esc((C.labels.sizes || {})[l.size] || l.size)}</li>` : '',
      // one branding chip; the areas and methods are in Configuration details
      `<li class="hk-cart-chip">${Array.isArray(l.rs.areas) && l.rs.areas.length ? `Branding · ${l.rs.areas.length} print ${l.rs.areas.length === 1 ? 'area' : 'areas'}` : l.branding ? 'Branding · 1 print area' : 'Unbranded'}</li>`,
      o.static ? `<li class="hk-cart-chip">${Number(l.qty).toLocaleString('en-US')} ${Number(l.qty) === 1 ? 'piece' : 'pieces'}</li>` : '',
      (o.static || o.quote) && l.packaging && l.packaging !== 'standard' ? `<li class="hk-cart-chip">${esc(PACKAGING[l.packaging])}</li>` : '',
    ].join('') : '';
    // D-407: a configured (CraftLine) line reads like a Ready Stock row: chips, one artwork status, details on request
    const cfRow = (k) => (cf && cf.rows ? (cf.rows.find(([dt]) => dt === k) || [])[1] : '') || '';
    const cfAreas = cf ? (cf.areas ? cf.areas.length : l.branding && l.branding.position ? l.branding.position.split(', ').length : 0) : 0;
    const cfSizes = cf ? (cf.sizes ? cf.sizes.join(', ') : cfRow('Available sizes')) : '';
    const cfChips = cf ? [
      col ? `<li class="hk-cart-chip">${HK.swatchDot(l.colour)}${esc(col.label)}</li>` : '',
      cfSizes ? `<li class="hk-cart-chip">Sizes ${esc(cfSizes)}</li>` : '',
      `<li class="hk-cart-chip">${cfAreas ? `Printing · ${cfAreas} print ${cfAreas === 1 ? 'area' : 'areas'}` : 'Unbranded'}</li>`,
      o.static || o.quote ? `<li class="hk-cart-chip">${Number(l.qty).toLocaleString('en-US')} ${Number(l.qty) === 1 ? 'piece' : 'pieces'}</li>` : '',
    ].join('') : '';
    const cfA = cf ? (cf.artwork || { file: /^(Design help|Uploading)/.test(cfRow('Artwork')) ? '' : cfRow('Artwork'), help: /^Design help/.test(cfRow('Artwork')) }) : null;
    const cfArt = cfA ? (() => { const s = cfA.help ? ['info', 'Design help requested'] : cfA.file ? ['warn', 'Uploaded · awaiting review'] : cfA.later ? ['info', 'Artwork to follow'] : ['error', 'Artwork needed']; return `<span class="hk-cart-status hk-cart-status--${s[0]}"><span class="sr-only">Artwork: </span>${s[1]}</span>`; })() : '';
    // D-531: one requirements summary for every product type (HK.attrsHTML), collapsed under the product summary
    const detailsHTML = (label, body, o2 = {}) => (body ? `<details class="hk-cart-line__details"${o2.open ? ' open' : ''}><summary>${label}${icon('expand_more')}</summary><div class="hk-cart-line__attrs">${body}${o2.after || ''}</div></details>` : '');
    const cfItems = () => {
      let colourDone = false; const cols = cf.colours || [];
      return [...cf.rows.map(([label, value]) => {
        const v = String(value == null ? '' : value);
        if (!colourDone && /colour/i.test(label)) {
          colourDone = true;
          if (col && !v.includes(', ')) return null; // the colour is on the row above
          const names = v.split(', '); // several colours: all of them, each with its swatch
          if (names.length === cols.length) return { label, colours: names.map((n, i) => ({ id: cols[i], label: n })) };
        }
        return cfSizes && v === cfSizes ? null : { label, value: v }; // the sizes are on the row above
      }), (cf.quoted || []).length ? { label: 'Quoted charges', value: cf.quoted.join(', ') } : null];
    };
    const cfDetails = cf ? detailsHTML(cf.kind === 'enquiry' ? 'Your requirements' : 'Configuration details', HK.attrsHTML(cfItems()), {
      open: cf.kind === 'enquiry' && o.prefix === 'cf',
      after: o.static && o.prefix === 'rv' ? `<p class="hk-cart-line__cfg-edit"><a class="hk-link" href="${href}">${icon('edit')}<span class="hk-link__text">Edit configuration</span><span class="sr-only"> ${esc(p.name)}</span></a></p>` : '',
    }) : '';
    const rsArt = l.rs && (l.rs.artwork || artOf(l).length) ? (() => {
      const a = l.rs.artwork;
      const s = a ? (a.help ? ['info', 'Design help requested'] : a.file ? ['warn', 'Uploaded · awaiting review'] : ['error', 'Artwork needed'])
        : artPending(l) ? ['error', 'Artwork needed'] : ['warn', 'Uploaded · awaiting review'];
      return `<span class="hk-cart-status hk-cart-status--${s[0]}"><span class="sr-only">Artwork: </span>${s[1]}</span>`;
    })() : '';
    // D-390: the full configuration of a Ready Stock line, expandable (variant, positions, artwork, notes, price list)
    // D-405: details list only the branding (each area's method, the artwork, instructions); colour, quantity, packaging
    // and price are already on the row
    const artTxt = (a) => (!a ? '' : a.help ? 'Design help requested' : a.file ? 'Single common file' : 'Needed');
    const dRow = (label, value) => ({ label, value });
    const v4sizes = rsVar && l.rs.variants.some((v) => v.size) ? varByColour(l).map((g) => ({ label: HK.colourOf(g.colour) ? HK.colourOf(g.colour).label : 'Sizes', labelColour: g.colour, value: g.sizes.join(' · ') })) : [];
    const rsAreas = l.rs && Array.isArray(l.rs.areas) ? l.rs.areas : [];
    const rsNotes = l.rs && l.rs.notes ? [dRow('Branding instructions', l.rs.notes)] : [];
    const details = l.gs && GS ? detailsHTML('Included products and branding', GS.cartDetails(l))
      : l.rs && l.rs.v >= 4 && (v4sizes.length || rsAreas.length) ? detailsHTML(rsAreas.length ? 'Configuration details' : 'Sizes', HK.attrsHTML([
        ...v4sizes,
        ...rsAreas.flatMap((a) => [dRow(a.label, [a.methodLabel || a.method, a.sizeLabel].filter(Boolean).join(' · ')), a.modeLabel ? dRow(`${a.label} artwork`, `${a.modeLabel}: ${a.art && a.art.complete ? (a.art.text || 'uploaded').replace(/^./, (c) => c.toLowerCase()) : l.rs.artwork && l.rs.artwork.help ? 'design help requested' : (a.art && a.art.text ? a.art.text.toLowerCase() : 'needed')}`) : null]),
        ...rsNotes]))
      : l.rs && (l.branding || rsAreas.length) ? detailsHTML('Configuration details', HK.attrsHTML([
        ...(rsAreas.length
          ? [...rsAreas.map((a) => dRow(a.label, a.methodLabel || a.method)), l.rs.artwork ? dRow('Artwork', artTxt(l.rs.artwork)) : rsAreas.some((a) => a.art) ? dRow('Artwork', artPending(l) ? 'Needed' : 'Supplied') : null]
          : [l.branding ? dRow(l.branding.position || 'Print area', l.branding.method) : null, artOf(l).length ? dRow('Artwork', artPending(l) ? 'Needed' : 'Supplied') : null]),
        ...rsNotes])) : '';
    const issues = o.quote || o.prefix === 'cf' ? [] : lineIssues(l); // the confirmation shows lines as submitted
    const issuesHTML = issues.length ? `<div class="hk-cart-line__issues">${issues.map((i) => `<div class="hk-alert hk-alert--${i.block ? 'error' : 'warning'} hk-cart-line__issue" role="${i.block ? 'alert' : 'status'}">${icon(i.kind === 'price' ? 'sell' : i.kind === 'stock' ? 'inventory_2' : 'block')}<div class="hk-alert__body"><p>${esc(i.msg)}</p>${o.static ? '' : `<p class="hk-cart-line__issue-actions">${i.fix ? `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-line-fix="${l.id}" data-fix="${i.fix}">Set quantity to ${i.fix.toLocaleString('en-US')}</button>` : ''}${i.quote ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-line-to-quote="${l.id}">${icon('request_quote')}Move to quote basket</button>` : ''}${i.edit ? `<a class="hk-btn hk-btn--secondary hk-btn--sm" href="${esc(i.edit)}">${icon('tune')}Review configuration</a>` : ''}${i.kind === 'price' ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-line-ack="${l.id}">Accept new price</button>` : ''}</p>`}</div></div>`).join('')}</div>` : '';
    // Quote lines show one neutral "Price: In your quotation" figure (D-315): no unit price, no warning colour
    const figures = o.quote ? '<div class="hk-cart-line__figures"><dl class="hk-cart-line__figure"><dt>Price</dt><dd class="is-quoted">In your quotation</dd></dl></div>' : `<div class="hk-cart-line__figures">
        ${o.static ? '' : `<dl class="hk-cart-line__figure"><dt>${cf ? 'Estimated unit price' : 'Unit price'}</dt><dd${unit != null ? '' : ' class="is-quoted"'}>${unit != null ? money(unit) : 'On request'}${bandNote(l)}</dd></dl>`}
        <dl class="hk-cart-line__figure hk-cart-line__figure--total"><dt>Line total</dt><dd${lineTotal ? ' data-line-total' : ' class="is-quoted"'}>${lineTotal || 'On request'}</dd></dl>
        ${!o.quote && l.branding ? `<dl class="hk-cart-line__figure"><dt>Printing</dt><dd>${printQuoted(l) ? QUOTED : l.config && l.config.price ? 'In unit price' : 'Included'}</dd></dl>` : ''}
      </div>`;
    const qtyId = `qty-${l.id}`;
    // A configured line's price depends on its configuration: quantity and options change in the configurator (Edit)
    const edit = o.static ? '' : cf ? '' : multiVar(l) && !o.quote ? `<div class="hk-cart-line__edit">
        <div class="hk-field"><p class="hk-label" style="margin:0">Quantity</p><p class="hk-cart-line__qtyfix"><strong>${Number(l.qty).toLocaleString('en-US')} pieces</strong></p><p class="hk-help">${varByColour(l).length > 1 ? `${varByColour(l).length} colours` : 'Several sizes'}: change quantities with Edit</p></div>
        <div class="hk-field">
          <label class="hk-label" for="pk-${l.id}">Packaging</label>
          <select class="hk-select" id="pk-${l.id}" data-line-pack="${l.id}">${packagingFor(p).map((k) => `<option value="${k}"${(l.packaging || 'standard') === k ? ' selected' : ''}>${k === 'standard' ? 'Standard (included)' : `${PACKAGING[k]} (quoted)`}</option>`).join('')}</select>
        </div>
      </div>` : `<div class="hk-cart-line__edit">
        <div class="hk-field">
          <label class="hk-label" for="${qtyId}">Quantity</label>
          <div class="hk-stepper" data-hk-stepper data-hk-stepper-msg="${qtyId}-msg" data-unit="${units}">
            <button type="button" class="hk-stepper__btn" data-hk-step="down" aria-label="Decrease quantity of ${esc(p.name)}">${icon('remove', 'icon-20')}</button>
            <input class="hk-stepper__input" id="${qtyId}" type="number" inputmode="numeric" min="${lineMin(l)}" max="${l.sample ? sampleRoom(l) : 100000}" step="${packOf(l) ? packOf(l).size : 1}" value="${l.qty}" data-line-qty="${l.id}" aria-describedby="${qtyId}-help ${qtyId}-msg">
            <button type="button" class="hk-stepper__btn" data-hk-step="up" aria-label="Increase quantity of ${esc(p.name)}">${icon('add', 'icon-20')}</button>
          </div>
          ${packNote(l) ? `<p class="hk-help">${esc(packNote(l))}</p>` : ''}<p class="hk-help" id="${qtyId}-help">${l.sample ? (l.maxScope === 'variant' ? `Sample: maximum ${l.variantMax || l.max || 1} for this option` : `Sample: maximum ${l.max || 1} per product${l.variantMax ? `, ${l.variantMax} per option` : ''}${sampleUnits(l.sku, l.id) ? ` (${sampleUnits(l.sku, l.id)} in other ${l.size ? 'options' : 'colours'})` : ''}`) : l.gs ? (moqOf(l) > 1 ? `Minimum ${moqOf(l)} sets when branded` : 'Quantity in complete sets') : k ? CM.minMsg(moqOf(l), minGroup(l).length > 1 || (rec(l.sku).colours || []).length > 1) : o.quote ? 'Minimum confirmed in the quotation' : moqOf(l) > 1 ? CM.minMsg(moqOf(l), minGroup(l).length > 1 || (rec(l.sku).colours || []).length > 1) : 'Minimum 1 piece'}</p>
          <p class="hk-field-msg${l.sample && l.qty >= sampleRoom(l) ? ' hk-field-msg--error' : ''}" id="${qtyId}-msg" role="status">${l.sample && l.qty >= sampleRoom(l) ? 'Maximum sample quantity reached.' : ''}</p>
        </div>
        ${o.quote || l.sample || l.gs ? '' : `<div class="hk-field">
          <label class="hk-label" for="pk-${l.id}">Packaging</label>
          <select class="hk-select" id="pk-${l.id}" data-line-pack="${l.id}">${packagingFor(p).map((k) => `<option value="${k}"${(l.packaging || 'standard') === k ? ' selected' : ''}>${k === 'standard' ? 'Standard (included)' : `${PACKAGING[k]} (quoted)`}</option>`).join('')}</select>
        </div>`}
      </div>`;
    const actions = o.static ? '' : `<ul class="hk-cart-line__actions" role="list">
        <li><a class="hk-cart-line__action" href="${l.sample ? `sample-kit.html?edit=${encodeURIComponent(l.id)}` : href}">${icon('edit')}${l.gs ? 'Edit configuration' : 'Edit'}<span class="sr-only"> ${esc(p.name)}${l.sample ? ' sample' : ''}</span></a></li>
        ${o.quote || l.sample ? '' : `<li><button type="button" class="hk-cart-line__action" data-line-save="${l.id}">${icon('bookmark')}Save for later<span class="sr-only">: ${esc(p.name)}</span></button></li>`}
        <li><button type="button" class="hk-cart-line__action hk-cart-line__action--remove" data-line-remove="${l.id}" data-list="${o.quote ? 'quotes' : 'lines'}">${icon('delete')}Remove<span class="sr-only"> ${esc(p.name)}</span></button></li>
      </ul>`;
    return `<li class="hk-cart-line${o.static ? ' hk-cart-line--static' : ''}" data-line="${l.id}" aria-labelledby="${nameId}">
      <div class="hk-cart-line__grid">
        <div class="hk-cart-line__media"><img src="${imgOf(p)}" alt="" width="96" height="96" loading="lazy" decoding="async"></div>
        <div class="hk-cart-line__info">
          <p class="hk-cart-line__code"><span class="sr-only">Product code </span>${esc(p.sku)}${l.sample ? ' <span class="hk-badge hk-badge--brand hk-cart-line__sample">Sample kit</span>' : ''}</p>
          <h3 class="hk-cart-line__name" id="${nameId}"><a href="${href}">${esc(p.name)}</a></h3>
          ${l.rs ? `<ul class="hk-cart-chips" role="list" aria-label="Configuration">${rsChips}</ul>` : cf ? `<ul class="hk-cart-chips" role="list" aria-label="Configuration">${cfChips}</ul>` : `<dl class="hk-cart-line__meta">${meta}</dl>`}
          ${l.rs ? (rsArt || !o.static ? `<div class="hk-cart-line__status">${rsArt}${o.static ? '' : HK.stockHTML(vStock(l, p))}</div>` : '') : cf ? `<div class="hk-cart-line__status">${cfArt}${o.static ? '' : HK.stockHTML(vStock(l, p))}</div>` : ''}
          ${o.static || l.rs || cf ? '' : `<div class="hk-cart-line__stock">${HK.stockHTML(vStock(l, p))}</div>`}
          ${issuesHTML}
        </div>
        ${cf ? cfDetails : details}
        ${l.proof && CM && CM.proofText(l.proof) ? `<p class="hk-cart-line__proof">Approval before production: <strong>${esc(CM.proofText(l.proof))}</strong>${l.proof.type === 'sample' ? ` <span${rec(l.sku).sampleCharge || CM.examplesOn() ? ' data-proto' : ''}>· ${esc(CM.sampleChargeText(rec(l.sku)))}</span>` : ''}</p>` : ''}
        ${cardHTML(l, o)}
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
  // D-390: confirmed amounts first, then everything still to be confirmed (never shown as zero). Guests do not see
  // shipping costs (meeting 9 Dec 2026, item 3.3).
  function costHTML(t, ship) {
    const add = addonNames();
    const quoted = t.branded || t.packaging || t.design || t.options || add.length || t.cards;
    const pending = [
      t.branded ? row('Printing and branding', 'Quoted', 'is-pending', 'After we review your artwork') : '',
      t.design ? row('Design service', 'Quoted', 'is-pending', 'Fee confirmed by our team') : '',
      t.packaging ? row('Packaging add-ons', 'Quoted', 'is-pending') : '',
      t.options ? row('Setup and product options', 'Quoted', 'is-pending', 'Confirmed after artwork review') : '',
      add.length ? row('Order add-ons', 'Quoted', 'is-pending', esc(add.join(', '))) : '',
      t.cards ? row('Greeting cards', 'Quoted', 'is-pending', `${t.cards} ${t.cards === 1 ? 'product' : 'products'}`) : '',
      t.artwork ? row('Artwork', 'Pending', 'is-muted', 'Production starts once artwork is approved') : '',
      ship || (acct().signedIn ? row('Shipping', 'Calculated at checkout', 'is-muted') : row('Shipping', 'Confirmed by our team after you order', 'is-muted', 'Shown to signed-in customers')),
    ].join('');
    const rows = [
      row('Items', `${t.lines} ${t.lines === 1 ? 'product' : 'products'}${t.pieces || !t.sets ? ` · ${(t.pieces || 0).toLocaleString('en-US')} ${t.pieces === 1 ? 'piece' : 'pieces'}` : ''}${t.sets ? ` · ${t.sets.toLocaleString('en-US')} gift ${t.sets === 1 ? 'set' : 'sets'}` : ''}`),
      row('Products subtotal', money(t.subtotal)),
      t.incl === false ? row('VAT (5%)', money(vatAmt(t)), '', 'Added to prices excluding VAT') : '',
    ].join('');
    const note = quoted ? 'Confirmed amounts only, including 5% VAT. Quoted charges and shipping are added when confirmed' : 'Including 5% VAT, excluding shipping';
    return `<dl class="hk-cost__rows" style="margin:0">${rows}</dl><p class="hk-cost__group">To be confirmed</p><dl class="hk-cost__rows" style="margin:0">${pending}</dl>${cartonHTML(t)}<dl style="margin:0"><div class="hk-cost__total"><dt>Estimated total<small>${note}</small></dt><dd>${money(grand(t))}</dd></div></dl>`;
  }

  // D-503: an estimate only, for the products whose carton data is known; the rest is confirmed by the team
  function cartonHTML(t) {
    const c = t.cartons; if (!c || !c.n) return '';
    const note = [`${c.cbm.toFixed(2)} CBM`, `${c.weight.toLocaleString('en-US')} kg chargeable weight`, t.lines > c.n ? `for ${c.n} of ${t.lines} products, our team confirms the rest` : ''].filter(Boolean).join(', ');
    return `<dl class="hk-cost__rows hk-cost__cartons" style="margin:0" data-proto data-cart-cartons>${row('Estimated cartons', c.cartons.toLocaleString('en-US'), '', note)}</dl>`;
  }

  // Recommendation rows: the shared product card, compact variant (same mapping as product pages)
  function card(p, prefix) {
    const href = `product.html?sku=${encodeURIComponent(p.sku)}`;
    return HK.productCard({
      sku: p.sku, brand: p.brand, name: p.name, href, img: imgOf(p),
      badges: p.badges || (p.badge ? [p.badge] : []),
      colours: arr(p.colours).map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex })),
      price: p.type === 'custom' && p.price == null ? { type: 'configure' } : p.price == null ? { type: 'request' } : { type: 'fixed', value: p.price },
      stock: STOCK_KEY[p.stock] || 'in', action: { kind: 'details', href }, attrs: arr(p.eco),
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
  /* =====================================================================
     Cart page
     ===================================================================== */
  function cartGroups(samples) {
    const ul = $('[data-cart-lines]');
    let head = $('[data-cart-group="regular"]'); let box = $('[data-cart-group="samples"]');
    if (!samples) { if (head) head.remove(); if (box) box.remove(); return; }
    if (!head) { head = document.createElement('h3'); head.className = 'hk-cart-group__title'; head.setAttribute('data-cart-group', 'regular'); head.textContent = 'Regular products'; ul.before(head); }
    if (!box) { box = document.createElement('div'); box.className = 'hk-cart-group'; box.setAttribute('data-cart-group', 'samples'); ul.after(box); }
    box.innerHTML = `<h3 class="hk-cart-group__title">Sample kit</h3><ul class="hk-cart-lines" role="list">${samples.map((l) => lineHTML(l)).join('')}</ul>`;
  }
  function renderCart() {
    const root = $('[data-cart]'); if (!root) return;
    if (cartAddons.paint) cartAddons.paint();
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
      // D-392: a cart with samples and other products shows them in two groups (rules, prices and delivery stay per line)
      const samples = cart.lines.filter((l) => l.sample); const regular = cart.lines.filter((l) => !l.sample);
      const grouped = samples.length > 0 && regular.length > 0;
      $('[data-cart-lines]').innerHTML = (grouped ? regular : cart.lines).map((l) => lineHTML(l)).join('');
      cartGroups(grouped ? samples : null);
      const q = $('[data-cart-quote]');
      q.hidden = !cart.quotes.length;
      $('[data-cart-quote-lines]').innerHTML = cart.quotes.map((l) => lineHTML(l, { quote: true, prefix: 'qb' })).join('');
      $('[data-cart-sum]').hidden = !cart.lines.length;
      $('[data-cart-cost]').innerHTML = costHTML(t);
      cartState();
      HK.init(root);
    }
    const saved = $('[data-cart-saved]');
    saved.hidden = !cart.saved.length;
    $('[data-cart-saved-list]').innerHTML = cart.saved.map((l) => { const p = product(l.sku); return `<li class="hk-cart-line hk-cart-line--static" aria-labelledby="sv-${l.id}"><div class="hk-cart-line__grid"><div class="hk-cart-line__media"><img src="${imgOf(p)}" alt="" width="64" height="64" loading="lazy"></div><div class="hk-cart-line__info"><p class="hk-cart-line__code">${esc(p.sku)}</p><h3 class="hk-cart-line__name" id="sv-${l.id}">${esc(p.name)}</h3><p class="hk-cart-line__meta" style="display:flex;gap:var(--hk-space-2);align-items:center">${HK.swatchDot(l.colour)}${esc((HK.colourOf(l.colour) || {}).label || '')} · ${Number(l.qty).toLocaleString('en-US')} ${Number(l.qty) === 1 ? 'piece' : 'pieces'}</p></div><div class="hk-cart-line__figures"><button type="button" class="hk-cart-line__action" data-line-restore="${l.id}">${icon('add_shopping_cart')}Move to cart<span class="sr-only">: ${esc(p.name)}</span></button></div></div></li>`; }).join('');
    renderRecs();
  }

  /* D-390 cart states: lines that need attention block checkout (and say why); a cart that mixes configured and
     ready-stock products shows a validation note, because HAK has not decided whether they can share one order. */
  function cartState() {
    const main = $('[data-cart-filled] .hk-flow__main'); if (!main) return;
    let box = $('[data-cart-alerts]');
    if (!box) { box = document.createElement('div'); box.className = 'hk-cart-alerts'; box.setAttribute('data-cart-alerts', ''); main.prepend(box); }
    const notes = [];
    const nBlock = cart.lines.filter((l) => lineIssues(l).some((i) => i.block)).length;
    if (nBlock) notes.push(['error', 'error', `${nBlock === 1 ? 'One item needs' : `${nBlock} items need`} your attention before checkout.`, 'Change the quantity, move the item to your quote basket, or remove it.']);
    const mixed = cart.lines.some((l) => l.config || l.gs) && cart.lines.some((l) => !l.config && !l.gs && !l.sample); // D-399: GiftSuite follows the same still-to-confirm rule
    if (sampleMixBlocked()) notes.push(['error', 'error', 'Samples can’t be ordered with other products', 'Order your samples and your other products separately: save the other products for later, or remove the samples and send them as a sample request from the Sample kit page. Nothing has been removed.']);
    if (mixed) notes.push(['info', 'rule', 'Configured and ready-stock products in one cart', 'Whether these can be ordered together is still being confirmed with HAK Plus. You can continue; our team checks the order and contacts you if it has to be split.']);
    // D-503: minimum order value (a warning, PRD-041), products no longer sold, and one approval type per order (PRD-033)
    const min = CM ? CM.minOrder() : null; const sub = totals().subtotal;
    if (min != null && cart.lines.some((l) => !l.sample) && sub < min) notes.push(['warning', 'info', `Minimum order value: ${money(min)}`, `Your products come to ${money(sub)}. Add products worth ${money(min - sub)} to reach it.`]);
    if (gone.length) notes.push(['warning', 'info', gone.length === 1 ? 'A product was removed from your cart' : `${gone.length} products were removed from your cart`, `${gone.join(', ')} ${gone.length === 1 ? 'is' : 'are'} no longer available.`]);
    const nArt = cart.lines.filter((l) => artPending(l)).length;
    if (nArt) notes.push(['info', 'schedule', `Artwork pending for ${nArt === 1 ? 'one item' : `${nArt} items`}`, 'You can order now and send artwork later. Production starts once our team approves it.']);
    box.innerHTML = notes.map(([k, ic, title, text]) => `<div class="hk-alert${k === 'info' ? '' : ` hk-alert--${k}`}" role="${k === 'error' ? 'alert' : 'status'}">${icon(ic)}<div class="hk-alert__body"><p class="hk-alert__title">${esc(title)}</p><p>${esc(text)}</p></div></div>`).join('');
    box.hidden = !notes.length;
    const go = $('a[href="checkout.html"]', $('[data-cart-sum]'));
    if (go) {
      if (nBlock || sampleMixBlocked()) { go.setAttribute('aria-disabled', 'true'); go.setAttribute('aria-describedby', 'cart-block-msg'); } else { go.removeAttribute('aria-disabled'); go.removeAttribute('aria-describedby'); }
      let msg = $('#cart-block-msg');
      if (!msg) { msg = document.createElement('p'); msg.id = 'cart-block-msg'; msg.className = 'hk-field-msg hk-field-msg--error'; go.after(msg); }
      msg.textContent = nBlock ? 'Resolve the items marked in your cart to continue.' : sampleMixBlocked() ? 'Order samples and other products separately to continue.' : ''; msg.hidden = !nBlock && !sampleMixBlocked();
    }
  }

  /* D-511: add-ons for the whole order, in the cart */
  function cartAddons() {
    const sec = $('[data-cart-addons]'); if (!sec) return;
    const A = acct(); const f = (n) => $(`[name="${n}"]`, sec);
    const paint = () => {
      if (!cart.lines.length && ADDONS.some((n) => extras[n])) { ADDONS.forEach((n) => { extras[n] = false; }); extras.cardMessage = ''; saveExtras(); }
      sec.hidden = !cart.lines.length || sampleOrder();
      ADDONS.forEach((n) => {
        const box = f(n); const item = box.closest('.hk-addon');
        const ok = !(n === 'repacking' && A.signedIn && A.type === 'personal'); // a guest says who the order is for at checkout
        if (!ok && extras[n]) { extras[n] = false; saveExtras(); }
        box.disabled = !ok; box.checked = !!extras[n]; item.classList.toggle('is-unavailable', !ok);
        $('[data-reason]', item).textContent = ok ? '' : 'For company and reseller accounts.';
        showBlock($('.hk-addon__detail', item), ok && box.checked);
      });
    };
    const err = () => {
      const l = cart.lines.find((x) => hasCard(x) && !String(x.card.message || '').trim()); if (!l) return;
      const t = document.querySelector(`[data-line-card-msg="${l.id}"]`); if (!t) return;
      t.setAttribute('aria-invalid', 'true'); document.getElementById(`${t.id}-err`).textContent = 'Enter the message for your greeting card.'; t.focus();
    };
    f('stickersPerCarton').value = extras.stickersPerCarton;
    sec.addEventListener('input', (e) => {
      const t = e.target; if (!(t.name in extras)) return;
      extras[t.name] = t.type === 'checkbox' ? t.checked : t.value; saveExtras();
      paint(); $('[data-cart-cost]').innerHTML = costHTML(totals());
    });
    $('[data-cart]').addEventListener('click', (e) => {
      const go = e.target.closest('a[href="checkout.html"]');
      if (go && go.getAttribute('aria-disabled') !== 'true' && cardMissing()) { e.preventDefault(); err(); }
    });
    cartAddons.paint = paint; paint();
  }

  function initCart() {
    const root = $('[data-cart]'); if (!root) return;
    cartAddons();
    if (CM) CM.protoPanel({ actions: true, cartSim: true });
    // Loading and load-error states (simulated: the live cart reads prices and stock from Odoo)
    const mode = sim();
    if (mode === 'loading' || mode === 'error') {
      const filled = $('[data-cart-filled]'); filled.hidden = true; $('[data-cart-empty]').hidden = true;
      const st = document.createElement('div'); st.className = 'hk-cart-load'; st.setAttribute('data-cart-load', '');
      st.innerHTML = mode === 'loading'
        ? `<div class="hk-cart-load__busy" role="status" aria-live="polite"><span class="hk-cart-load__spin" aria-hidden="true"></span>Loading your cart and checking prices and stock…</div>`
        : `<div class="hk-alert hk-alert--error" role="alert">${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">We couldn’t load your cart</p><p>Prices and stock could not be checked just now. Your items are kept. Try again in a moment.</p><p><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-cart-retry>Try again</button></p></div></div>`;
      filled.before(st);
      const done = () => { st.remove(); try { sessionStorage.removeItem('hk-proto-cart-sim'); } catch (e) { /* */ } renderCart(); };
      if (mode === 'loading') setTimeout(() => { st.remove(); filled.hidden = false; renderCart(); }, 1500);
      else $('[data-cart-retry]', st).addEventListener('click', done);
    } else renderCart();
    if (gone.length) save(); // the notice shows once
    // D-556 sticky phone bar (HK.phoneBar in main.js): below 768 px the estimated total and Continue to checkout stay
    // at the bottom of the screen while the summary's own checkout button is off screen. Clicking it clicks that
    // button, so blocked carts and a missing greeting card message behave the same. No bar on an empty cart or a
    // cart with quote items only (the summary is hidden then).
    if (HK.phoneBar) {
      HK.phoneBar({ name: 'Checkout shortcut', mode: 'offscreen', observe: $('[data-cart-sum]'), action: () => $('[data-cart-sum] .hk-order-sum__actions a[href="checkout.html"]'),
        figure: () => {
          const t = $('[data-cart-cost] .hk-cost__total'); if (!t) return null;
          const dt = $('dt', t); const dd = $('dd', t);
          return { label: dt ? Array.from(dt.childNodes).filter((n) => n.nodeName !== 'SMALL').map((n) => n.textContent).join('').trim() : '', value: dd ? dd.textContent.trim() : '' };
        } });
    }
    // D-502: products put back by Reorder in My account
    try { const r = JSON.parse(sessionStorage.getItem('hk-reorder-note')); if (r) { sessionStorage.removeItem('hk-reorder-note'); HK.toast(`${r.n} ${r.n === 1 ? 'product' : 'products'} from order ${r.no} added at today's prices.${r.left.length ? ` Choose these again on their product page: ${r.left.join(', ')}.` : ''} Add branding again with Edit.`, { type: 'success' }); } } catch (e) { /* nothing to show */ }
    if (params.get('added') === 'samples') HK.toast('Your samples were added to the cart. They are unbranded and charged at the normal product price.', { type: 'success' });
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
      const fx = e.target.closest('[data-line-fix]');
      if (fx) { const l = cart.lines.find((x) => x.id === fx.dataset.lineFix); l.qty = Number(fx.dataset.fix); if (sim() === 'stock') { try { sessionStorage.removeItem('hk-proto-cart-sim'); } catch (er) { /* */ } } save(); renderCart(); HK.toast(`Quantity set to ${l.qty.toLocaleString('en-US')}.`); const n = $(`[data-line="${l.id}"] .hk-cart-line__name a`, root); if (n) n.focus(); return; }
      const tq = e.target.closest('[data-line-to-quote]');
      if (tq) { const l = cart.lines.find((x) => x.id === tq.dataset.lineToQuote); cart.lines = cart.lines.filter((x) => x !== l); cart.quotes.push({ ...l, id: `q${Date.now()}` }); save(); renderCart(); focusAfter(); HK.toast(`${product(l.sku).name} moved to your quote basket.`); return; }
      const ak = e.target.closest('[data-line-ack]');
      if (ak) { const l = cart.lines.find((x) => x.id === ak.dataset.lineAck); const cur = rsUnit(l, product(l.sku)); l.rs.unit = cur; l.rs.ackUnit = cur; save(); renderCart(); HK.toast('New price accepted.'); return; }
      const go = e.target.closest('a[aria-disabled="true"][href="checkout.html"]');
      if (go) { e.preventDefault(); const first = $('.hk-cart-line__issue .hk-btn', root) || $('[data-cart-alerts] .hk-alert', root); if (first) { if (!first.matches('button, a')) first.setAttribute('tabindex', '-1'); first.focus(); } return; }
      if (e.target.closest('[data-hk-step]')) requestAnimationFrame(syncQty);
      const demo = e.target.closest('[data-cart-demo]');
      if (demo) HK.toast(demo.dataset.cartDemo);
    });
    function syncQty() {
      $$('[data-line-qty]', root).forEach((inp) => {
        const l = cart.lines.find((x) => x.id === inp.dataset.lineQty) || cart.quotes.find((x) => x.id === inp.dataset.lineQty);
        if (!l) return;
        if (l.sample) { // the stepper clamps silently, so say why the quantity stops at the maximum
          if (Number(inp.value) > sampleRoom(l)) inp.value = sampleRoom(l);
          const m = document.getElementById(`${inp.id}-msg`);
          if (m) { const at = Number(inp.value) >= sampleRoom(l); m.textContent = at ? 'Maximum sample quantity reached.' : ''; m.classList.toggle('hk-field-msg--error', at); }
        }
        if (Number(inp.value) === l.qty) return;
        l.qty = Number(inp.value);
        const p = product(l.sku);
        const tot = $(`[data-line="${l.id}"] [data-line-total]`, root);
        if (tot && unitOf(l, p) != null) tot.textContent = money(unitOf(l, p) * l.qty);
      });
      save(); $('[data-cart-cost]').innerHTML = costHTML(totals());
      // Ready Stock lines re-check stock against the new quantity
      if (cart.lines.some((l) => l.rs || l.gs || packOf(l) || moqOf(l) > 1 || (CM && CM.tiers(rec(l.sku)))) || (CM && CM.minOrder() != null)) { const f = document.activeElement && document.activeElement.id; renderCart(); if (f && document.getElementById(f)) document.getElementById(f).focus(); }
    }
    // D-553: greeting card on each product line
    root.addEventListener('input', (e) => {
      const t = e.target.closest('[data-line-card-msg]'); if (!t) return;
      const l = cart.lines.find((x) => x.id === t.dataset.lineCardMsg); if (!l) return;
      l.card = { on: true, message: t.value }; save();
      if (t.value.trim()) { t.removeAttribute('aria-invalid'); const er = document.getElementById(`${t.id}-err`); if (er) er.textContent = ''; }
    });
    root.addEventListener('change', (e) => {
      if (e.target.matches('[data-line-card]')) {
        const l = cart.lines.find((x) => x.id === e.target.dataset.lineCard); if (!l) return;
        l.card = { on: e.target.checked, message: (l.card && l.card.message) || '' }; save(); renderCart();
        const t = document.querySelector(`[data-line-card-msg="${l.id}"]`); (t || document.querySelector(`[data-line-card="${l.id}"]`)).focus();
      }
    });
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
      if (sendQuote($('button[type="submit"]', qf))) return;
      const st = $('[data-quote-status]', qf);
      st.hidden = false;
      st.innerHTML = `${icon('info')}<div class="hk-alert__body"><p class="hk-alert__title">Demonstration only</p><p>Nothing was sent. On the live site this creates an enquiry for your salesperson, who replies with a quotation; accepting it opens checkout.</p></div>`;
    });
  }

  /* The shared frame of the guided pages (checkout, quote request): the summary sits under the real header height,
     which changes with the menu bar and the language, and folds to one bar below 1024 px */
  function flowFrame() {
    const head = $('header'); const set = () => document.documentElement.style.setProperty('--hk-ckg-head', `${head ? Math.round(head.getBoundingClientRect().height) : 0}px`);
    set(); if (head && window.ResizeObserver) new ResizeObserver(set).observe(head);
    const sum = $('.hk-ckg-sum'); const btn = $('[data-ck-sum-toggle]');
    btn.addEventListener('click', () => { const open = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', String(open)); sum.classList.toggle('is-open', open); });
  }

  /* Guided quote request (D-519): items, delivery, your details. Same rules as checkout: one step is open, a finished
     step folds to one line with Edit, and a step opens only when the steps before it are confirmed and valid. */
  function guideQuote(form, root, onPaint) {
    const STEPS = ['items', 'delivery', 'details']; const END = 'details';
    const NAME = { items: 'Items', delivery: 'Delivery', details: 'Your details' };
    const A = acct(); const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const secOf = (k) => $(`[data-ck-step="${k}"]`, form);
    const confirmed = new Set(); let current = 'items'; let reviewed = false;
    flowFrame();

    /* Entries are kept in this browser tab, so Edit on a product page or signing in loses nothing (files cannot be kept) */
    const CONTACT = ['name', 'company', 'email', 'mobile'];
    const FIELDS = ['delivery', 'deliverTo', 'neededBy', 'whiteLabel', 'notes', ...CONTACT];
    const saveDraft = () => {
      const v = {}; FIELDS.forEach((n) => { v[n] = val(form, n); }); const f = form.elements.references;
      try { sessionStorage.setItem(QUOTE_DRAFT, JSON.stringify({ account: A.key, v, confirmed: [...confirmed], reviewed, files: !!(f.files && f.files.length) })); } catch (e) { /* storage unavailable */ }
    };
    const setField = (n, v) => {
      if (!v) return; const f = form.elements[n];
      if (f instanceof RadioNodeList) { const r = form.querySelector(`input[name="${n}"][value="${v}"]`); if (r) r.checked = true; } else if (f.type === 'checkbox') f.checked = true; else { f.value = v; f.classList.remove('is-empty'); }
    };
    const moreBtn = $('[data-qr-more]', form);
    const more = (open) => { moreBtn.setAttribute('aria-expanded', String(open)); $('.material-symbols-rounded', moreBtn).textContent = open ? 'remove' : 'add'; $('#qr-more').hidden = !open; };
    moreBtn.addEventListener('click', () => { const open = moreBtn.getAttribute('aria-expanded') !== 'true'; more(open); if (open) form.elements.notes.focus(); });
    let d = null; try { d = JSON.parse(sessionStorage.getItem(QUOTE_DRAFT) || 'null'); } catch (e) { d = null; }
    if (d && d.v) {
      // after signing in, the account's own details win over the typed ones
      FIELDS.forEach((n) => { if (d.account === A.key || !CONTACT.includes(n) || !form.elements[n].value) setField(n, d.v[n]); });
      (d.confirmed || []).forEach((k) => confirmed.add(k)); reviewed = !!d.reviewed;
      if (d.v.notes || d.files) more(true);
      $('[data-qr-lost]').hidden = !d.files;
    }
    if (A.signedIn) {
      $('[data-qr-details-desc]').textContent = 'You are signed in, so your details are filled in for you.';
      const to = !A.pendingApproval && A.type !== 'personal' ? savedAddresses().find((a) => a.ship) : null;
      if (to && !form.elements.deliverTo.value) setField('deliverTo', to.city);
    }
    showBlock($('[data-qr-when]', form), val(form, 'delivery') === 'hakplus');
    { const w = form.elements.whiteLabel; const box = w && w.closest('.hk-addon'); const ok = wlOk(acct().type); if (box) box.hidden = !ok; if (w) { w.disabled = !ok; if (!ok) w.checked = false; } }

    const valid = (k) => $$('input, select, textarea', secOf(k)).filter((x) => !x.disabled).every((x) => x.checkValidity());
    const ready = (k) => confirmed.has(k) && valid(k);
    const gate = () => { const i = STEPS.findIndex((k) => k !== END && !ready(k)); return i < 0 ? STEPS.length - 1 : i; }; // furthest step that may be opened
    const fmtDate = (v) => new Date(`${v}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const summary = (k) => {
      if (k === 'items') return [cart.quotes.map((l) => `${Number(l.qty).toLocaleString('en-US')} × ${product(l.sku).name}`).join(', ')];
      const own = val(form, 'delivery') === 'own'; const by = val(form, 'neededBy');
      return [own ? 'Your own courier' : 'HAK Plus delivery', own ? '' : val(form, 'deliverTo'), by ? `Needed by ${fmtDate(by)}` : '', val(form, 'whiteLabel') ? 'White-label delivery' : ''];
    };

    const paint = () => {
      const g = gate(); const cur = STEPS.indexOf(current);
      STEPS.forEach((k, i) => {
        secOf(k).hidden = k !== current;
        const li = $(`[data-ck-ind="${k}"]`); const b = $('.hk-steps-ind__link', li); const done = k !== current && k !== END && ready(k); const broken = k !== current && reviewed && k !== END && !ready(k);
        b.disabled = i > g && i !== cur; li.classList.toggle('is-complete', done); li.classList.toggle('is-attention', broken); li.classList.toggle('is-linked', k !== END && ready(k));
        if (k === current) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        $('.hk-steps-ind__mark', li).innerHTML = done ? icon('check') : broken ? icon('priority_high') : String(i + 1);
        $('[data-ck-ind-state]', li).textContent = done ? ', completed' : broken ? ', needs attention' : b.disabled ? ', not available yet' : '';
        const fold = $(`[data-ck-fold="${k}"]`, form); if (!fold) return;
        fold.hidden = !done;
        const html = done ? `<span class="hk-hex-icon hk-ckg-fold__mark" aria-hidden="true">${icon('check')}</span><div class="hk-ckg-fold__text"><h2 class="hk-ckg-fold__title">${i + 1}. ${NAME[k]}</h2><p>${summary(k).filter(Boolean).map(esc).join(' · ')}</p></div><button type="button" class="hk-link hk-ckg-fold__edit" data-ck-edit="${k}"><span class="hk-link__text">Edit</span><span class="sr-only"> ${NAME[k].toLowerCase()}</span></button>` : '';
        if (fold.dataset.html !== html) { fold.innerHTML = html; fold.dataset.html = html; } // unchanged rows are left alone, so a click in progress is never lost
      });
      $('[data-ck-ind-status]').innerHTML = `<strong>${NAME[current]}</strong><span>Step ${cur + 1} of ${STEPS.length}</span>`;
      const label = $('[data-ck-next-label]', secOf(current));
      if (label) {
        const html = reviewed ? 'Save<span class="hk-ckg-foot__to"> and return to your details</span>' : `Continue<span class="hk-ckg-foot__to"> to ${label.dataset.next}</span>`;
        if (label.innerHTML !== html) label.innerHTML = html;
      }
    };
    const go = (k, o = {}) => {
      current = k; if (k === END) reviewed = true;
      paint(); saveDraft();
      if (o.silent) return;
      const sec = secOf(k); $('[data-ck-msg]', sec).textContent = '';
      if (!reduce) { sec.classList.remove('is-entering'); void sec.offsetWidth; sec.classList.add('is-entering'); }
      if (!o.pop) history.pushState({ qr: k }, '');
      const head = $('header'); const pos = getComputedStyle(head).position;
      const top = $('[data-ck-progress]').getBoundingClientRect().top + window.scrollY - 16 - (pos === 'sticky' || pos === 'fixed' ? head.offsetHeight : 0);
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
      $('.hk-ckg-head__title', sec).focus({ preventScroll: true });
    };
    const open = (k) => { const i = STEPS.indexOf(k); if (i > -1 && i <= gate()) go(k); };
    const next = () => {
      const sec = secOf(current);
      if (!valid(current)) {
        const bad = HK.checkFields(sec);
        $('[data-ck-msg]', sec).innerHTML = `${icon('error')}<span>${bad.length === 1 ? 'One field needs' : `${bad.length} fields need`} your attention before you continue.</span>`;
        if (bad[0]) bad[0].focus();
        return;
      }
      confirmed.add(current); go(reviewed ? STEPS[gate()] : STEPS[STEPS.indexOf(current) + 1]);
    };
    const changed = () => { paint(); saveDraft(); if (valid(current)) { $('[data-ck-msg]', secOf(current)).textContent = ''; $('[data-hk-form-summary]', form).hidden = true; } };
    root.addEventListener('change', changed); root.addEventListener('input', changed); // on the page, after the delivery fields are switched
    $$('.hk-steps-ind__link', root).forEach((b) => b.addEventListener('click', () => open(b.closest('[data-ck-ind]').dataset.ckInd)));
    // The list of fields to correct opens the step that holds the field, before the shared focus handler runs
    form.addEventListener('click', (e) => {
      const a = e.target.closest('[data-hk-form-summary] a[href^="#"]'); if (!a) return;
      const f = document.getElementById(a.getAttribute('href').slice(1)); const sec = f && f.closest('[data-ck-step]'); if (sec && sec.dataset.ckStep !== current) go(sec.dataset.ckStep);
    }, true);
    form.addEventListener('click', (e) => {
      if (e.target.closest('[data-ck-next]')) { next(); return; }
      if (e.target.closest('[data-ck-back]')) { open(STEPS[STEPS.indexOf(current) - 1]); return; }
      const ed = e.target.closest('[data-ck-edit]'); if (ed) open(ed.dataset.ckEdit);
    });
    // Enter in a field continues the step; only the last step may send the request
    form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && current !== END && e.target.matches('input') && e.target.type !== 'file') { e.preventDefault(); next(); } });
    form.addEventListener('submit', (e) => { if (current === END && gate() === STEPS.length - 1) return; e.preventDefault(); e.stopImmediatePropagation(); if (current === END) go(STEPS[gate()]); else next(); }, true);
    window.addEventListener('popstate', (e) => { const k = (e.state && e.state.qr) || 'items'; if (STEPS.indexOf(k) <= gate()) go(k, { pop: true }); });
    onPaint(paint);
    // The request always opens on its items, also after Edit on a product page
    if (cart.quotes.length) { go('items', { silent: true }); history.replaceState({ qr: 'items' }, '', location.pathname + location.search); }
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
      $('[data-qr-filled]').hidden = empty;
      updateHeaderBadge();
      if (empty) return;
      const n = cart.quotes.length;
      $('[data-qr-count]').textContent = `${n} ${n === 1 ? 'item' : 'items'}. ${cart.quotes.some((l) => !l.config) ? 'Change quantities here' : 'Use Edit to change an item'}; prices come with the quotation.`; // D-413: configured lines change on their product page
      $('[data-qr-lines]').innerHTML = cart.quotes.map((l) => lineHTML(l, { quote: true, prefix: 'qr' })).join('');
      const nl = cart.lines.length;
      $('[data-qr-orderable]').hidden = !nl;
      $('[data-qr-orderable-text]').innerHTML = `Your cart also has ${nl} ${nl === 1 ? 'product' : 'products'} to order at listed prices. They aren’t part of this request. <a class="hk-link" href="cart.html">Go to your cart</a>`;
      $('[data-qr-sum-items]').innerHTML = cart.quotes.map((l) => { const p = product(l.sku); const u = l.kit && l.kit.unit ? l.kit.unit[Number(l.qty) === 1 ? 0 : 1] : 'pcs'; return `<li><img src="${imgOf(p)}" alt="" width="48" height="48" loading="lazy"><div><strong>${esc(p.name)}</strong><span>${Number(l.qty).toLocaleString('en-US')} ${u}${l.branding ? ' · Branded' : ''}</span></div><span class="hk-sum-items__amt">Quoted</span></li>`; }).join('');
      // Items table (D-332): every quote line, ticked for the PDF unless the customer unticks it
      $('[data-qr-table]').innerHTML = cart.quotes.map((l) => {
        const p = product(l.sku); const u = l.kit && l.kit.unit ? l.kit.unit[Number(l.qty) === 1 ? 0 : 1] : 'pieces';
        const nb = l.kit ? l.kit.items.filter((x) => x.branded).length : 0;
        const br = l.kit ? (nb ? `${nb} of ${l.kit.items.length} items branded` : 'Unbranded') : l.branding ? `${l.branding.method} · ${l.branding.position}` : 'Unbranded';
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
      $('[data-ck-sum-count]').textContent = `${n} ${n === 1 ? 'item' : 'items'}`;
      HK.init(root); if (paint) paint();
    };
    let paint = null; const pdfOff = new Set();
    render();
    const just = added && cart.quotes.find((l) => l.id === added);
    if (just) {
      const box = $('[data-qr-added]'); box.hidden = false;
      $('[data-qr-added-title]').textContent = `${product(just.sku).name} added to your quote request`;
      box.focus();
    }
    $('[data-qr-assist]').innerHTML = `<p class="hk-ckg-note">${icon('support_agent')}<span>Questions about quantities, lead times or split deliveries? <a class="hk-link" href="${HK.waHref('Hello HAK Plus, I have a question about my quote request.')}" target="_blank" rel="noopener"><span class="hk-link__text">Chat with our team</span><span class="sr-only"> on WhatsApp (opens in a new tab)</span></a></span></p>`; // no second Giftmate beside the step header (D-507)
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
    const printList = () => {
      const panel = $('#qr-pdf-panel'); const closed = panel.hidden; panel.hidden = false; // a single item prints without opening the list
      document.body.classList.add('hk-printing-quote'); window.print();
      setTimeout(() => { document.body.classList.remove('hk-printing-quote'); panel.hidden = closed; }, 300);
    };
    root.addEventListener('click', (e) => {
      // Download PDF: one item prints at once, several open the list to choose from (D-519)
      const pdfOpen = e.target.closest('[data-qr-pdf-open]');
      if (pdfOpen) {
        if (cart.quotes.length === 1) { pdfOff.clear(); render(); printList(); return; }
        const open = pdfOpen.getAttribute('aria-expanded') !== 'true'; pdfOpen.setAttribute('aria-expanded', String(open)); $('#qr-pdf-panel').hidden = !open;
        if (open) $('#qr-table-title').focus();
        return;
      }
      if (e.target.closest('[data-qr-pdf]')) {
        if (!$$('[data-qr-pick]:checked', root).length) { $('[data-qr-pdf-err]').hidden = false; return; }
        printList();
      }
      // Save as draft (Doc 12 §10.3): drafts live in My Account, so the prototype asks the visitor to sign in
      if (e.target.closest('[data-qr-draft]')) {
        const done = $('[data-qr-done]');
        done.innerHTML = `${icon('info')}<span><strong>Sign in to save drafts.</strong> Drafts are kept in your account under My drafts, ready to add to a new or existing draft order and move to your cart in one step. <a class="hk-link" href="login.html">Sign in</a> or <a class="hk-link" href="register.html">create an account</a>. Demonstration only: nothing was saved.</span>`;
        done.focus();
      }
    });
    // D-413: a signed-in customer's account details fill the empty contact fields (they can still change them)
    { const A = acct(); const ct = A.signedIn && A.contact;
      if (ct) [['name', 'name'], ['company', 'company'], ['email', 'email'], ['mobile', 'phone']].forEach(([f, k]) => { const el = form.elements[f]; if (el && !el.value && ct[k]) el.value = ct[k]; }); }
    guideQuote(form, root, (fn) => { paint = fn; });
    // Shown as its own alert beside the send button (the done box is the success style)
    const quoteFail = () => {
      $('[data-qr-done]').innerHTML = '';
      $('[data-qr-done]').insertAdjacentHTML('beforebegin', `<div class="hk-alert hk-alert--error" role="alert" tabindex="-1" data-qr-fail>${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">Your request was not sent</p><p>The connection was interrupted. Everything you entered is still here: send it again.</p></div></div>`);
      $('[data-qr-fail]').focus();
    };
    form.addEventListener('hk:valid', () => {
      const prevFail = $('[data-qr-fail]'); if (prevFail) prevFail.remove();
      if (sendQuote($('button[type="submit"]', form), quoteFail)) return;
      const done = $('[data-qr-done]');
      done.innerHTML = `${icon('info')}<span><strong>Demonstration only: nothing was sent.</strong> On the live site this creates an enquiry for your salesperson, who replies with a quotation and a proof for branded items; accepting it opens checkout.</span>`;
      done.focus();
    });
  }

  /* =====================================================================
     Checkout page: guided steps (D-507, four steps since D-511: client sheet item 71, decided by the user 15 Dec 2026).
     Account, delivery, billing and order details, payment and review. One step is open at a time; a finished step folds
     to one line with Edit. A step opens only when every step before it is confirmed and still valid, so a change that
     breaks a later choice brings the customer back to that step. Packaging and add-ons are chosen in the cart.
     ===================================================================== */
  const SHIP = {
    courier: { label: 'HAK Plus courier (UAE)', dd: 'Quoted', cls: 'is-pending', small: 'By carton count and delivery zone' },
    dhl: { label: 'DHL Express (international)', dd: 'Quoted', cls: 'is-pending', small: 'Live DHL rate at order review' },
    own: { label: 'Your own courier', dd: 'Arranged by you', cls: 'is-muted' },
    collect: { label: 'Collect from HAK Plus, Sharjah', dd: 'Free', cls: '' },
  };
  const PAY = { card: 'Card or online payment', link: 'Payment link by email', bank: 'Bank transfer', cheque: 'Cheque', 'on-collection': 'Cash or card on collection', cod: 'Cash on delivery', 'no-cash': 'No cash, no delivery', 'no-cheque': 'No cheque, no delivery', credit: 'Credit terms' };
  const ON_DELIVERY = ['cod', 'no-cash', 'no-cheque']; // D-553: paid to our driver, only with HAK Plus delivery
  const CUSTOMER = { registered: 'Registered customer', new: 'New customer (account created)', guest: 'Guest' };
  const BUYER = { corporate: 'A company', reseller: 'A reseller or distributor', personal: 'Myself' };
  const ORDER = ['account', 'delivery', 'billing', 'payment']; const LAST = 'payment';
  const STEP_NAME = { account: 'Account', delivery: 'Delivery', billing: 'Billing details', payment: 'Payment and review' };
  const DRAFT = 'hk-checkout-draft-v2';
  // Saved addresses: the ones in My account (account-pages.js), or the same sample data before that page was opened (PROTOTYPE)
  const savedAddresses = () => { try { const d = JSON.parse(sessionStorage.getItem('hk-account-pages-v1') || 'null'); if (d && Array.isArray(d.addresses)) return d.addresses; } catch (e) { /* sample below */ }
    return [{ id: 'a1', label: 'Head office', text: 'Office 12, Al Noor Building, Al Qusais Industrial Area 2', city: 'Dubai', phone: '+971 50 000 0000', invoice: true }, { id: 'a2', label: 'Warehouse', text: 'Warehouse 4, Street 9, Al Qusais Industrial Area 2', city: 'Dubai', phone: '+971 50 000 0001', ship: true }]; };
  const WAREHOUSE = 'Warehouse 1, 2, 3, Industrial Area 17, Sharjah';

  // Hidden blocks disable their fields so validation and submission skip them
  function showBlock(el, show) {
    if (!el) return;
    el.hidden = !show;
    $$('input, select, textarea, button', el).forEach((f) => { if (!f.hasAttribute('data-ck-keep')) f.disabled = !show; });
  }
  // D-553: white-label delivery for the customer types HAK sets (default Reseller and Corporate), on checkout and quote
  const wlOk = (type) => (CM ? CM.whiteLabelFor(type) : type === 'reseller' || type === 'corporate');
  const val = (form, name) => { const f = form.elements[name]; if (!f) return ''; if (f instanceof RadioNodeList) return f.value; return f.type === 'checkbox' ? f.checked : f.value.trim(); };

  /* Charges for the checkout summary and the confirmation. Confirmed amounts come first, charges still to be confirmed
     second, and the last line is called a total only when nothing is open. o: { ship, shipOpen, addons, total, note } */
  function chargesHTML(t, o) {
    const count = `${t.lines} ${t.lines === 1 ? 'product' : 'products'}${t.pieces || !t.sets ? ` · ${(t.pieces || 0).toLocaleString('en-US')} ${t.pieces === 1 ? 'piece' : 'pieces'}` : ''}${t.sets ? ` · ${t.sets.toLocaleString('en-US')} gift ${t.sets === 1 ? 'set' : 'sets'}` : ''}`;
    const q = (dt, on, small) => (on ? row(dt, 'Quoted', 'is-pending', small) : '');
    const open = [
      q('Printing and branding', t.branded, 'After we review your artwork'),
      q('Design service', t.design, 'Fee confirmed by our team'),
      q('Product packaging', t.packaging, 'Chosen in your cart'),
      q('Setup and product options', t.options, 'Confirmed after artwork review'),
      q('Order add-ons', o.addons && o.addons.length, (o.addons || []).map(esc).join(', ')),
      q('Greeting cards', t.cards, `${t.cards} ${t.cards === 1 ? 'product' : 'products'}`),
      t.artwork ? row('Artwork', 'Pending', 'is-muted', 'Production starts once artwork is approved') : '',
      o.shipOpen ? o.ship : '',
    ].join('');
    const list = (rows) => `<dl class="hk-cost__rows" style="margin:0">${rows}</dl>`;
    return `${list(row('Items', count) + row('Products subtotal', money(t.subtotal)) + (t.incl === false ? row('VAT (5%)', money(vatAmt(t)), '', 'Added to prices excluding VAT') : row('VAT (5%)', 'Included', 'is-muted')) + (o.shipOpen ? '' : o.ship))}
      ${open ? `<p class="hk-cost__group">To be confirmed</p>${list(open)}` : ''}${cartonHTML(t)}
      <dl style="margin:0"><div class="hk-cost__total"><dt>${o.total}<small>${o.note}</small></dt><dd>${money(grand(t))}</dd></div></dl>`;
  }

  function initCheckout() {
    const form = $('#checkout-form'); if (!form) return;
    updateHeaderBadge();
    const t = totals();
    if (!cart.lines.length) { $('[data-ck-empty]').hidden = false; $('[data-ck-filled]').hidden = true; return; }
    const A = acct(); // D-390: account from HK.commerce (simulated Odoo)
    if (CM) CM.protoPanel({ payment: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const secOf = (k) => $(`[data-ck-step="${k}"]`, form);
    const radio = (n, v) => form.querySelector(`input[name="${n}"][value="${v}"]`);
    // Delivery step Yes/No questions (client reference, 17 Dec 2026): a Yes counts only while its block is in use (not disabled)
    const yes = (n) => { const r = radio(n, 'yes'); return !!r && !r.disabled && r.checked; };
    const PACK = ['stickers', 'repacking']; // cart add-ons that are also the Delivery step's carton label and repacking questions
    const chosen = () => [...addonNames(), ...(yes('whiteLabel') ? ['White label delivery'] : [])];
    const fileName = (n) => { const f = form.elements[n]; return f && !f.disabled && f.files && f.files[0] ? f.files[0].name : ''; };
    /* Label file for outer cartons: JPG, JPEG, PNG or PDF, up to 5 MB. A file of another type or a larger one is not kept: the
       field is emptied and the message under it says why. A kept file shows with its size and a Remove button. */
    const labelFile = (input) => {
      const f = input.files && input.files[0]; const mb = Number(input.dataset.maxMb) || 5; let msg = '';
      if (f && !/\.(jpe?g|png|pdf)$/i.test(f.name)) { msg = `${f.name} can’t be used. Choose a JPG, JPEG, PNG or PDF file.`; input.value = ''; }
      else if (f && f.size > mb * 1024 * 1024) { msg = `${f.name} is larger than ${mb} MB. Choose a smaller file.`; input.value = ''; }
      const err = $('#ck-label-file-err'); err.hidden = !msg; $('span:last-child', err).textContent = msg;
      const kept = input.files && input.files[0]; const zone = input.closest('.hk-file'); const title = $('.hk-file__title', zone);
      if (!title.dataset.label) title.dataset.label = title.textContent;
      zone.classList.toggle('has-file', !!kept); title.textContent = kept ? 'Replace file' : title.dataset.label;
      const size = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
      $('#ck-label-file-list').innerHTML = kept ? `<li class="hk-file__item">${icon('draft', 'icon-20')}<span>${esc(kept.name)}</span><span class="hk-caption hk-text-muted hk-num">${size(kept.size)}</span><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-ck-file-remove aria-label="Remove ${esc(kept.name)}">${icon('delete_outline')}<span>Remove</span></button></li>` : '';
    };

    flowFrame();

    /* Order summary and review lines */
    const items = $('[data-ck-items]'); const SHOW = 3;
    items.innerHTML = cart.lines.map((l, i) => { const p = product(l.sku); const c = HK.colourOf(l.colour); const u = unitOf(l, p);
      return `<li${i >= SHOW ? ' data-more hidden' : ''}><img src="${imgOf(p)}" alt="" width="48" height="48"><div><strong>${esc(p.name)}</strong><span>${c ? `${esc(c.label)} · ` : ''}${Number(l.qty).toLocaleString('en-US')} ${l.gs ? (Number(l.qty) === 1 ? 'set' : 'sets') : 'pcs'}${l.sample ? ' · Sample kit' : l.gs ? ` · GiftSuite${l.gs.brandingPending ? ', branding pending' : l.branding ? ', branded' : ''}` : l.config ? ' · Configured' : l.branding ? ' · Branded' : ''}</span></div><span class="hk-sum-items__amt">${u != null ? money(u * l.qty) : 'On request'}</span></li>`; }).join('');
    const all = $('[data-ck-items-all]');
    if (cart.lines.length > SHOW) {
      const more = cart.lines.length - SHOW; all.hidden = false;
      const label = (open) => { all.setAttribute('aria-expanded', String(open)); all.innerHTML = `<span>${open ? 'Show fewer products' : `Show ${more} more ${more === 1 ? 'product' : 'products'}`}</span>${icon('expand_more')}`; $$('[data-more]', items).forEach((li) => { li.hidden = !open; }); };
      label(false); all.addEventListener('click', () => label(all.getAttribute('aria-expanded') !== 'true'));
    }
    $('[data-ck-review-lines]').innerHTML = cart.lines.map((l) => lineHTML(l, { static: true, prefix: 'rv' })).join('');

    // Charges still to be confirmed make the order an order request (D-390): quoted printing, packaging, design,
    // add-ons from the cart, white-label delivery, or a delivery charge that is not priced yet. Nothing unconfirmed is ever shown as zero or free.
    const pendingCharges = (ship) => !!(t.branded || t.packaging || t.design || t.options || chosen().length || ship === 'courier' || ship === 'dhl');
    const blockedLines = cart.lines.filter((l) => lineIssues(l).some((i) => i.block)).length + (sampleMixBlocked() ? 1 : 0);
    // D-392: a sample-only order has no branding, artwork or packaging; order-level add-ons are not offered for it
    const sampleOnly = cart.lines.every((l) => l.sample);

    /* Progress kept in this browser tab, so the customer can leave (sign in, edit the cart) and come back.
       Files cannot be kept by the browser: the customer is told to add them again. */
    const confirmed = new Set(); let current = 'account'; let reviewed = false; let lostFiles = false;
    const FILES = ['lpoFile', 'vatCertificate', 'addressList', 'labelFile', 'bankSlip', 'chequePhoto'];
    let draft = null; try { draft = JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); } catch (e) { draft = null; }
    const saveDraft = () => {
      const v = {};
      [...form.elements].forEach((f) => {
        if (!f.name || f.type === 'file' || f.name === 'terms') return;
        if (f.type === 'radio') { if (f.checked) v[f.name] = f.value; } else v[f.name] = f.type === 'checkbox' ? f.checked : f.value;
      });
      try { sessionStorage.setItem(DRAFT, JSON.stringify({ account: A.key, values: v, confirmed: [...confirmed], current, reviewed, files: FILES.some(fileName) })); } catch (e) { /* storage unavailable */ }
    };
    const setField = (n, v) => {
      const f = form.elements[n]; if (!f || v == null) return;
      if (f instanceof RadioNodeList) { const r = radio(n, v); if (r) r.checked = true; } else if (f.type === 'checkbox') f.checked = !!v; else { f.value = v; f.classList.toggle('is-empty', f.type === 'date' && !v); }
    };
    if (draft && draft.values) {
      if (typeof draft.values.whiteLabel === 'boolean') draft.values.whiteLabel = draft.values.whiteLabel ? 'yes' : 'no'; // was a Billing checkbox
      Object.entries(draft.values).forEach(([n, v]) => setField(n, v));
      (draft.confirmed || []).forEach((k) => confirmed.add(k)); current = draft.current || current; reviewed = !!draft.reviewed; lostFiles = !!draft.files;
    } else {
      // D-407: the delivery preference chosen in the CraftLine configurator is carried here (the customer can still change it)
      const pref = (cart.lines.find((l) => l.config && l.config.delivery) || {}).config; const d = pref && pref.delivery;
      if (d && radio('shipMethod', d.method)) { setField('shipMethod', d.method); const em = form.elements.emirate; if (d.emirate && [...em.options].some((o) => o.value === d.emirate || o.text === d.emirate)) em.value = d.emirate; }
    }
    // A signed-in account passes the account step and starts with its own contact details. With a saved address and company
    // details it opens on the last step (D-511); every choice can still be changed with Edit
    const saved = A.signedIn && !A.pendingApproval && A.type !== 'personal' ? savedAddresses() : [];
    const useAddress = (a) => { if (!a) return; const k = a.text.lastIndexOf(', '); setField('recipient', (A.contact || {}).name); setField('recipientTel', a.phone); setField('emirate', a.city); setField('addrArea', k > 0 ? a.text.slice(k + 2) : a.city); setField('addrLine', k > 0 ? a.text.slice(0, k) : a.text); };
    if (saved.length) form.elements.savedAddress.innerHTML = saved.map((a) => `<option value="${esc(a.id)}">${esc(a.label)}</option>`).join('') + '<option value="">Another address</option>';
    if (A.signedIn) {
      const c = A.contact || {};
      setField('customerType', 'registered'); confirmed.add('account');
      if (!draft || draft.account !== A.key) {
        setField('buyerType', A.type); setField('fullName', c.name); setField('company', c.company); setField('email', c.email); setField('mobile', c.phone);
        const to = saved.find((a) => a.ship) || saved[0]; const inv = saved.find((a) => a.invoice) || saved[0];
        if (inv) setField('billingAddress', `${inv.text}, ${inv.city}`);
        if (to && !val(form, 'shipMethod')) setField('shipMethod', 'courier');
        if (to && val(form, 'shipMethod') === 'courier') { form.elements.savedAddress.value = to.id; useAddress(to); ['delivery', 'billing'].forEach((k) => confirmed.add(k)); current = LAST; } else if (current === 'account') current = 'delivery';
      }
      $('[data-ck-choose]').hidden = true; // the radios stay enabled: the value is part of the order
      const s = $('[data-ck-signed]'); s.hidden = false; s.setAttribute('data-proto', '');
      s.innerHTML = `<span class="hk-hex-icon" aria-hidden="true">${icon('person')}</span><div><p class="hk-ckg-signed__name">${esc(c.name || A.label)}</p><p>${[c.company, c.email].filter(Boolean).map(esc).join(' · ')}</p></div><a class="hk-link" href="login.html?next=checkout.html"><span class="hk-link__text">Use another account</span></a>`;
      if (draft && draft.account === A.key && draft.values && draft.values.savedAddress != null) setField('savedAddress', draft.values.savedAddress);
      $('[data-ck-desc]', secOf('account')).textContent = 'You are signed in, so your details are filled in for you.';
      if (A.pendingApproval) s.insertAdjacentHTML('afterend', `<p class="hk-ckg-note">${icon('hourglass_top')}<span>Your business account is waiting for approval. You can still order at list prices.</span></p>`);
    } else if (draft && draft.account !== A.key && val(form, 'customerType') === 'registered') { setField('customerType', 'guest'); confirmed.delete('account'); }
    // Carton labels and repacking are the cart's order add-ons: the cart's choice shows in the Delivery step, a change there updates the cart
    setField('cartonLabels', extras.stickers ? 'yes' : 'no'); setField('repack', extras.repacking ? 'yes' : 'no');

    /* Validity of a step: every radio group has a choice and every required field is filled in correctly */
    const valid = (k) => {
      const sec = secOf(k); const f = $$('input, select, textarea', sec).filter((x) => !x.disabled);
      const groups = [...new Set(f.filter((x) => x.type === 'radio').map((x) => x.name))];
      return groups.every((n) => form.querySelector(`input[name="${n}"]:checked`)) && f.every((x) => x.type === 'radio' || x.checkValidity());
    };
    const ready = (k) => confirmed.has(k) && valid(k);
    const gate = () => { const i = ORDER.findIndex((k) => k !== LAST && !ready(k)); return i < 0 ? ORDER.length - 1 : i; }; // furthest step that may be opened

    const fmtDate = (v) => { if (!v) return ''; const d = new Date(`${v}T00:00:00`); return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
    const address = () => {
      const ship = val(form, 'shipMethod');
      if (ship === 'collect' || ship === 'own') return WAREHOUSE;
      return [val(form, 'recipient'), val(form, 'addrLine'), val(form, 'addrArea'), val(form, 'landmark'), ship === 'dhl' ? val(form, 'country') : val(form, 'emirate')].filter(Boolean).join(', ');
    };
    const several = () => !!val(form, 'multiAddress') && !!val(form, 'shipMethod') && val(form, 'shipMethod') !== 'collect';
    // A finished step in one line; the last step shows everything, because the customer reviews the order there
    const summary = (k, full) => {
      const ship = val(form, 'shipMethod'); const buyer = val(form, 'buyerType'); const biz = buyer !== 'personal'; const tax = val(form, 'taxInvoice');
      if (k === 'account') return [A.signedIn ? 'Signed in' : val(form, 'createAccount') ? CUSTOMER.new : CUSTOMER[val(form, 'customerType')], val(form, 'fullName'), val(form, 'email'), full ? val(form, 'mobile') : ''];
      const labels = yes('cartonLabels');
      if (k === 'delivery') return full ? [SHIP[ship] ? SHIP[ship].label : '', ship === 'own' && val(form, 'ownCourier') ? `${val(form, 'ownCourier')} collects from our warehouse` : '', address(), ship === 'courier' || ship === 'dhl' ? val(form, 'recipientTel') : '', several() ? `Several addresses${fileName('addressList') ? `: ${fileName('addressList')}` : ''}` : '',
        yes('whiteLabel') ? 'White label delivery: Yes' : '', labels ? `Outer carton labels: Yes${fileName('labelFile') ? `, ${fileName('labelFile')}` : ''}` : '', labels && val(form, 'labelNotes') ? `Label comments: ${val(form, 'labelNotes')}` : '', yes('repack') ? 'Repacking: Yes, basic charge applies' : '',
        val(form, 'neededBy') ? `Needed by ${fmtDate(val(form, 'neededBy'))}` : '', val(form, 'instructions') ? `Instructions: ${val(form, 'instructions')}` : '']
        : [SHIP[ship] ? SHIP[ship].label : '', ship === 'courier' ? val(form, 'emirate') : ship === 'dhl' ? val(form, 'country') : '', several() ? 'Several addresses' : '', yes('whiteLabel') ? 'White label delivery' : '', labels ? 'Outer carton labels' : '', yes('repack') ? 'Repacking' : ''];
      if (k === 'billing') return [biz ? val(form, 'company') : '', BUYER[buyer] ? `For ${BUYER[buyer].toLowerCase()}` : '', !full ? (tax ? 'Tax invoice' : '') : '', ...(full ? [biz ? val(form, 'designation') : '', val(form, 'orderRef') ? `Purchase order reference: ${val(form, 'orderRef')}` : '', fileName('lpoFile') ? `Purchase order file: ${fileName('lpoFile')}` : '',
        tax ? `Tax invoice, TRN ${val(form, 'trn')}` : '', tax && val(form, 'billingAddress') ? `Billing address: ${val(form, 'billingAddress')}` : '', tax && val(form, 'financeContact') ? `Accounts contact: ${val(form, 'financeContact')}` : '', fileName('vatCertificate') ? `VAT certificate: ${fileName('vatCertificate')}` : ''] : [])];
      return [];
    };

    const notice = (k, html, tone = 'warning') => { const n = $('[data-ck-notice]', secOf(k)); n.hidden = !html; n.className = `hk-alert hk-alert--${tone}`; n.innerHTML = html ? `${icon(tone === 'info' ? 'info' : 'warning')}<div class="hk-alert__body"><p>${html}</p></div>` : ''; };

    /* What depends on what: blocks, add-on and payment rules, summary, button texts */
    const refresh = () => {
      const cust = val(form, 'customerType'); const buyer = val(form, 'buyerType'); const ship = val(form, 'shipMethod'); const biz = buyer === 'corporate' || buyer === 'reseller';
      showBlock($('[data-ck-signin]'), cust === 'registered' && !A.signedIn);
      const signIn = cust === 'registered' && !A.signedIn; // contact details come from the account after signing in
      showBlock($('[data-ck-person]'), !signIn); showBlock($('[data-ck-create]'), cust === 'guest');
      showBlock($('[data-ck-newacc]'), cust === 'new' || (cust === 'guest' && val(form, 'createAccount')));
      showBlock($('[data-ck-guest]'), cust === 'guest');
      showBlock($('[data-ck-buyer]'), !!buyer); showBlock($('[data-ck-billing]'), !!buyer);
      if (buyer) {
        showBlock($('[data-ck-company]'), biz); showBlock($('[data-ck-desig]'), biz); showBlock($('[data-ck-lpo]'), biz);
        showBlock($('[data-ck-tax]'), !!val(form, 'taxInvoice'));
      }
      // Delivery: address for couriers, collection point for collect, country for DHL
      const addr = ship === 'courier' || ship === 'dhl';
      showBlock($('[data-ck-address]'), addr);
      showBlock($('[data-ck-saved]'), ship === 'courier' && saved.length > 0);
      if (addr) { showBlock($('[data-ck-emirate]'), ship === 'courier'); showBlock($('[data-ck-country]'), ship === 'dhl'); }
      const once = $('[data-ck-once]'); if (once) once.hidden = !A.signedIn; // only an account has a saved address to keep
      showBlock($('[data-ck-owncourier]'), ship === 'own');
      showBlock($('[data-ck-collect]'), ship === 'collect');
      showBlock($('[data-ck-multi]'), !!ship && ship !== 'collect');
      showBlock($('[data-ck-multi-file]'), several());
      showBlock($('[data-ck-when-block]'), !!ship);
      // White label delivery and packaging requirements, once a delivery method is chosen. White label only for the customer types
      // HAK sets (shown while the buyer is not known yet); carton labels and repacking are order add-ons: none for a sample-only order (D-392)
      showBlock($('[data-ck-white]'), !!ship && (!buyer || wlOk(buyer)));
      showBlock($('[data-ck-pack]'), !!ship && !sampleOnly);
      if (ship && !sampleOnly) showBlock($('[data-ck-repack]'), buyer !== 'personal');
      showBlock($('[data-ck-labels]'), yes('cartonLabels'));
      { const c = $('[data-ck-count]'); const n = form.elements.labelNotes; if (c && n) c.textContent = `${n.value.length.toLocaleString('en-US')} / ${n.maxLength.toLocaleString('en-US')}`; }
      // Choices that depend on the buyer (Doc 12 §10.5), made in Delivery or the cart before the buyer is known:
      // white label only for the types HAK sets, repacking not for a personal order
      const gone = [];
      if (buyer === 'personal' && extras.repacking) { extras.repacking = false; saveExtras(); gone.push('repacking'); }
      if (buyer === 'personal') setField('repack', 'no');
      if (buyer && !wlOk(buyer) && val(form, 'whiteLabel') === 'yes') { setField('whiteLabel', 'no'); gone.push('white label delivery'); }
      if (gone.length) { const s = gone.join(' and '); notice('billing', `${s[0].toUpperCase()}${s.slice(1)} ${gone.length > 1 ? 'were' : 'was'} removed from your order, because ${gone.length > 1 ? 'they aren’t' : 'it isn’t'} available for ${buyer === 'personal' ? 'personal orders' : 'this type of order'}.`); }
      // Payment availability (Doc 12 §10.8)
      let dropped = '';
      const payGate = (v, ok, reason) => {
        const r = radio('payment', v); if (!ok && r.checked) { r.checked = false; dropped = PAY[v]; }
        r.disabled = !ok; $('.hk-rcard__reason', r.closest('.hk-rcard')).textContent = ok ? '' : reason;
      };
      // D-502: a business account that waits for approval is not offered cash on collection or credit terms
      // D-553: nor the payments on delivery
      ['on-collection', 'credit', ...ON_DELIVERY].forEach((v) => { radio('payment', v).closest('.hk-rcard').hidden = !!A.pendingApproval; });
      ON_DELIVERY.forEach((v) => payGate(v, ship === 'courier' && !A.pendingApproval, 'Available with HAK Plus delivery in the UAE.'));
      payGate('on-collection', ship === 'collect' && !A.pendingApproval, 'Available when you collect from HAK Plus.');
      // Credit terms only for an approved credit account (Odoo); never offered to guests or new accounts
      const ct = A.creditTerms; const room = ct ? ct.limit - ct.used : 0;
      if (ct && cust === 'registered') { const txt = $('.hk-rcard__text', radio('payment', 'credit').closest('.hk-rcard')); txt.textContent = `${money(room)} of your ${money(ct.limit)} credit limit is available.`; txt.setAttribute('data-proto', ''); }
      { const n = $('[data-ck-creditnote]'); n.hidden = !(ct && cust === 'registered'); if (!n.hidden) $('span:last-child', n).textContent = `You have approved credit terms: ${money(room)} of ${money(ct.limit)} is available. You can choose credit terms in the next step.`; }
      const creditOk = cust === 'registered' && (CM ? A.credit : true);
      payGate('credit', creditOk && !(ct && t.subtotal > room), creditOk ? 'This order is above your available credit.' : cust === 'guest' ? 'Not available for guest orders.' : A.signedIn && !A.credit ? 'Your account has no approved credit terms.' : 'For approved credit accounts after sign-in.');
      if (dropped) { confirmed.delete('payment'); notice('payment', `${esc(dropped)} isn’t available with your latest choices. Please choose another payment method.`); }
      const pay = val(form, 'payment'); const pend = pendingCharges(ship);
      showBlock($('[data-ck-bank]'), pay === 'bank'); showBlock($('[data-ck-cheque]'), pay === 'cheque');
      showBlock($('[data-ck-link]'), pay === 'link'); showBlock($('[data-ck-card]'), pay === 'card');
      // When each method is paid: now, or after our team confirms the open charges
      const later = 'After we confirm the total';
      const onDel = { cod: 'Cash to our driver on delivery', 'no-cash': 'Cash first, then we hand over', 'no-cheque': 'Cheque first, then we hand over' };
      const when = pend ? { card: later, link: later, bank: later, cheque: later, 'on-collection': 'When you collect', credit: 'Invoiced on your terms', ...onDel }
        : { card: 'Paid now', link: 'Paid from the email link', bank: 'Needs finance approval', cheque: 'Needs finance approval', 'on-collection': 'When you collect', credit: 'Invoiced on your terms', ...onDel };
      $$('[data-ck-when]', form).forEach((el) => { el.textContent = when[el.dataset.ckWhen]; });
      $('[data-ck-terms-print]').hidden = !pend || !pay;
      $('[data-ck-terms-noprint]').hidden = pend || !['bank', 'cheque'].includes(pay);

      // Summary. Guests never see a delivery cost (meeting 3.3); collection is not a delivery, never "free"
      const s = SHIP[ship]; const shipOpen = !s || ship === 'courier' || ship === 'dhl';
      const shipRow = !s ? row('Delivery', 'Not chosen yet', 'is-muted')
        : ship === 'collect' ? row('Delivery', 'You collect', 'is-muted', 'From HAK Plus, Sharjah')
        : ship === 'own' ? row('Delivery', s.dd, s.cls)
        : cust === 'guest' ? row('Delivery', 'Confirmed after you order', 'is-muted', esc(s.label))
        : row('Delivery', s.dd, s.cls, `${esc(s.label)}. ${s.small || ''}`);
      const part = pend || !s; const total = part ? 'Confirmed so far' : 'Total to pay';
      $('[data-ck-cost]').innerHTML = chargesHTML(t, { ship: shipRow, shipOpen, addons: chosen(), total, note: part ? 'Not your final total. We add the open charges once they are confirmed' : 'All charges confirmed, including 5% VAT' });
      $('[data-ck-sum-count]').textContent = `${t.lines} ${t.lines === 1 ? 'product' : 'products'}`;
      $('[data-ck-sum-label]').textContent = total; $('[data-ck-sum-amt]').textContent = money(grand(t));

      { const add = $('[data-ck-review-addons]'); const n = addonNames(PACK); const cards = cart.lines.filter(hasCard); add.hidden = !n.length && !cards.length; add.innerHTML = `${n.length ? `<p><strong>Add-ons:</strong> ${esc(n.join(', '))}</p>` : ''}${cards.map((l) => `<p>Greeting card, ${esc(product(l.sku).name)}: “${esc(l.card.message || '')}”</p>`).join('')}`; }
      // The button says what will happen (D-390)
      $('[data-ck-submit-label]').textContent = pend ? 'Submit order request' : pay === 'card' ? 'Pay and place order' : 'Place order';
      $('[data-ck-submit-note]').textContent = pend ? 'Nothing is charged now. Our team confirms the remaining charges and payment with you before production.'
        : pay === 'card' ? 'You pay on the payment provider’s secure page. Your cart is kept until the payment is confirmed.'
        : pay === 'credit' ? 'Invoiced within your approved credit terms.'
        : sampleOnly ? 'Your salesperson confirms the order and the delivery date.'
        : 'Your salesperson confirms the order, artwork and delivery date before production starts.';
      paint();
    };

    /* Progress bar, the one visible step and its buttons */
    const paint = () => {
      const g = gate(); const cur = ORDER.indexOf(current);
      ORDER.forEach((k, i) => {
        secOf(k).hidden = k !== current;
        const li = $(`[data-ck-ind="${k}"]`); const b = $('.hk-steps-ind__link', li); const done = k !== current && k !== LAST && ready(k);
        const broken = k !== current && reviewed && k !== LAST && !ready(k);
        b.disabled = i > g && i !== cur; li.classList.toggle('is-complete', done); li.classList.toggle('is-attention', broken);
        li.classList.toggle('is-linked', k !== LAST && ready(k)); // the line to the next step is filled
        if (k === current) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        $('.hk-steps-ind__mark', li).innerHTML = done ? icon('check') : broken ? icon('priority_high') : String(i + 1);
        const fold = $(`[data-ck-fold="${k}"]`, form);
        if (fold) {
          fold.hidden = !done; const name = k === 'billing' ? 'Billing and order details' : STEP_NAME[k];
          const html = done ? `<span class="hk-hex-icon hk-ckg-fold__mark" aria-hidden="true">${icon('check')}</span><div class="hk-ckg-fold__text"><h2 class="hk-ckg-fold__title">${i + 1}. ${name}</h2><p>${summary(k, current === LAST).filter(Boolean).map(esc).join(' · ')}</p></div><button type="button" class="hk-link hk-ckg-fold__edit" data-ck-edit="${k}"><span class="hk-link__text">Edit</span><span class="sr-only"> ${name.toLowerCase()}</span></button>` : '';
          if (fold.dataset.html !== html) { fold.innerHTML = html; fold.dataset.html = html; } // unchanged rows are left alone, so a click in progress is never lost
        }
        $('[data-ck-ind-state]', li).textContent = done ? ', completed' : broken ? ', needs attention' : b.disabled ? ', not available yet' : '';
      });
      $('[data-ck-ind-status]').innerHTML = `<strong>${STEP_NAME[current]}</strong><span>Step ${cur + 1} of ${ORDER.length}</span>`;
      $('[data-ck-progress]').style.setProperty('--ckg-done', `${((cur + 1) / ORDER.length) * 100}%`);
      const label = $('[data-ck-next-label]', secOf(current));
      if (label) {
        const signIn = current === 'account' && val(form, 'customerType') === 'registered' && !A.signedIn;
        const html = signIn ? 'Sign in' : reviewed ? 'Save<span class="hk-ckg-foot__to"> and return to payment</span>' : `Continue<span class="hk-ckg-foot__to"> to ${label.dataset.next}</span>`;
        if (label.innerHTML !== html) label.innerHTML = html; // unchanged text is left alone, so a click in progress is never lost
      }
    };

    const go = (k, o = {}) => {
      current = k; if (k === LAST) reviewed = true;
      refresh(); saveDraft();
      if (o.silent) return;
      const sec = secOf(k); $('[data-ck-msg]', sec).textContent = '';
      if (!reduce) { sec.classList.remove('is-entering'); void sec.offsetWidth; sec.classList.add('is-entering'); }
      if (!o.pop) history.pushState({ ck: k }, '');
      const top = $('[data-ck-progress]').getBoundingClientRect().top + window.scrollY - 16 - (getComputedStyle($('header')).position === 'sticky' || getComputedStyle($('header')).position === 'fixed' ? $('header').offsetHeight : 0);
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
      $('.hk-ckg-head__title', sec).focus({ preventScroll: true });
    };
    const open = (k) => { const i = ORDER.indexOf(k); if (i > -1 && i <= gate()) go(k); };
    const next = () => {
      refresh(); const sec = secOf(current); const msg = $('[data-ck-msg]', sec);
      if (current === 'account' && val(form, 'customerType') === 'registered' && !A.signedIn) { saveDraft(); location.href = 'login.html?next=checkout.html'; return; }
      if (!valid(current)) {
        const bad = HK.checkFields(sec);
        msg.innerHTML = `${icon('error')}<span>${bad.length === 1 ? 'One field needs' : `${bad.length} fields need`} your attention before you continue.</span>`;
        if (bad[0]) bad[0].focus();
        return;
      }
      confirmed.add(current); notice(current, '');
      go(reviewed ? ORDER[gate()] : ORDER[ORDER.indexOf(current) + 1]); // after a visit to the last step, saving goes straight back to it
    };

    // The message goes while the customer types, not on leaving the field: the buttons must not move under a click
    const clearMsg = () => { if (valid(current)) $('[data-ck-msg]', secOf(current)).textContent = ''; };
    form.addEventListener('change', (e) => {
      if (e.target.name === 'cartonLabels') { extras.stickers = e.target.value === 'yes'; saveExtras(); }
      if (e.target.name === 'repack') { extras.repacking = e.target.value === 'yes'; saveExtras(); }
      if (e.target.name === 'labelFile') labelFile(e.target);
      if (e.target.name === 'savedAddress') { const a = saved.find((x) => x.id === e.target.value); if (a) useAddress(a); else ['recipient', 'recipientTel', 'emirate', 'addrArea', 'addrLine', 'landmark'].forEach((n) => setField(n, '')); }
      refresh(); saveDraft();
      if (e.target.matches('input[type="radio"], input[type="checkbox"], input[type="file"], select')) clearMsg();
      if (e.target.name === 'payment') notice('payment', '');
    });
    form.addEventListener('input', (e) => { if (e.target.matches('input:not([type="radio"]):not([type="checkbox"]):not([type="file"]), textarea')) { refresh(); saveDraft(); clearMsg(); } });
    $$('.hk-steps-ind__link').forEach((b) => b.addEventListener('click', () => open(b.closest('[data-ck-ind]').dataset.ckInd)));
    form.addEventListener('click', (e) => {
      const d = e.target.closest('[data-cart-demo]'); if (d) { e.preventDefault(); HK.toast(d.dataset.cartDemo); return; }
      if (e.target.closest('[data-ck-file-remove]')) { const f = form.elements.labelFile; f.value = ''; labelFile(f); refresh(); saveDraft(); f.focus(); return; }
      if (e.target.closest('[data-ck-next]')) { next(); return; }
      if (e.target.closest('[data-ck-back]')) { open(ORDER[ORDER.indexOf(current) - 1]); return; }
      const ed = e.target.closest('[data-ck-edit]'); if (ed) open(ed.dataset.ckEdit);
    });
    // Enter in a field continues the step; only the last step may send the order
    form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && current !== LAST && e.target.matches('input') && e.target.type !== 'file') { e.preventDefault(); next(); } });
    form.addEventListener('submit', (e) => { if (current === LAST && gate() === ORDER.length - 1) return; e.preventDefault(); e.stopImmediatePropagation(); if (current === LAST) go(ORDER[gate()]); else next(); }, true);
    // The list of fields to correct opens the step that holds the field, before the shared focus handler runs
    form.addEventListener('click', (e) => {
      const a = e.target.closest('[data-hk-form-summary] a[href^="#"]'); if (!a) return;
      const f = document.getElementById(a.getAttribute('href').slice(1)); const sec = f && f.closest('[data-ck-step]'); if (sec && sec.dataset.ckStep !== current) go(sec.dataset.ckStep);
    }, true);
    const fromHash = () => { const sec = location.hash && document.getElementById(location.hash.slice(1)); return sec && sec.dataset.ckStep; };
    window.addEventListener('popstate', (e) => { const k = e.state && e.state.ck; if (k && ORDER.indexOf(k) <= gate()) go(k, { pop: true }); });

    // First view: the step in the link (for example after a failed payment), else where the customer left off
    refresh();
    { const want = fromHash() || current; go(ORDER[Math.min(ORDER.indexOf(want), gate())], { silent: true });
      history.replaceState({ ck: current }, '', location.pathname + location.search); // a step in the address would scroll the page on load
      const last = CM && CM.lastTx();
      if (last && last.state === 'failed' && current === 'payment') notice('payment', 'Your last payment did not go through and nothing was charged. Try again, or choose another payment method.');
      else if (lostFiles) notice(current, 'We kept your details. Files can’t be kept when you leave the page, so please add them again.', 'info'); }

    // Send: the shared validation (data-hk-validate) fires hk:valid only when every field in use is valid.
    // D-390: one submission at a time (the button is busy until the simulated order system answers); the cart is
    // cleared only when an order or order request exists, so a failed payment keeps it for the retry.
    let submitting = false;
    form.addEventListener('hk:valid', () => {
      if (submitting || !CM) return;
      const done = $('[data-ck-done]'); const ship = val(form, 'shipMethod'); const pay = val(form, 'payment'); const pend = pendingCharges(ship);
      if (blockedLines) { done.innerHTML = `${icon('error')}<span><strong>Some items need attention.</strong> <a class="hk-link" href="cart.html"><span class="hk-link__text">Return to your cart</span></a> to resolve them before you order.</span>`; done.focus(); return; }
      if (cardMissing()) { done.innerHTML = `${icon('error')}<span><strong>Your greeting card has no message yet.</strong> <a class="hk-link" href="cart.html"><span class="hk-link__text">Add it in your cart</span></a>, or remove the card.</span>`; done.focus(); return; }
      submitting = true; const btn = $('[data-ck-submit]'); HK.setLoading(btn, true); btn.disabled = true; form.setAttribute('aria-busy', 'true');
      $$('[data-ck-back], [data-ck-edit], .hk-steps-ind__link').forEach((b) => { b.disabled = true; });
      $('[data-ck-submit-label]').textContent = !pend && pay === 'card' ? 'Processing payment…' : 'Sending…';
      if (HK.loader) HK.loader(!pend && pay === 'card' ? 'Waiting for the payment provider…' : 'Your Giftmate is sending your order…');
      const tx = {
        kind: 'order', pendingCharges: pend, payment: pay, paymentLabel: PAY[pay] || '',
        customer: val(form, 'createAccount') ? 'new' : val(form, 'customerType'), buyer: val(form, 'buyerType'), delivery: (SHIP[ship] || {}).label || '', reference: val(form, 'orderRef') || '',
        addons: chosen(), cardMessage: cart.lines.filter(hasCard).map((l) => `${product(l.sku).name}: ${String(l.card.message || '').trim()}`).join(' · '),
        contact: { name: val(form, 'fullName'), company: val(form, 'buyerType') === 'personal' ? '' : val(form, 'company'), email: val(form, 'email'), mobile: val(form, 'mobile') },
        ship, address: address(), several: several(), neededBy: fmtDate(val(form, 'neededBy')),
        // Delivery step questions; addonsOther lists the add-ons the confirmation does not show as their own rows
        whiteLabel: yes('whiteLabel'), cartonLabels: yes('cartonLabels') ? { file: fileName('labelFile'), notes: val(form, 'labelNotes') } : null, repack: yes('repack'), addonsOther: addonNames(PACK),
        lines: cart.lines.map((l) => ({ ...l, unitNow: unitOf(l, product(l.sku)) })),
        totals: { ...t }, // no card or bank details are kept: payment happens on the provider's page
        sample: sampleOnly, sampleLines: cart.lines.filter((l) => l.sample).length, // D-392: Sample kit marker for the confirmation
      };
      setTimeout(() => {
        try { sessionStorage.setItem('hk-sim-last-order', JSON.stringify({ simulated: true, target: 'Odoo sale order', lines: tx.lines.map((l) => ({ sku: l.sku, variant: l.colour || null, size: l.size || null, qty: Number(l.qty), unitPrice: l.unitNow, sampleKit: !!l.sample, sampleLineId: l.sample ? l.id : null, branding: l.branding || null, variants: l.rs && Array.isArray(l.rs.variants) ? l.rs.variants : null, printAreas: l.rs && Array.isArray(l.rs.areas) ? l.rs.areas.map((a) => ({ ...a, art: a.art ? { ...a.art, files: undefined } : a.art })) : null, artwork: l.rs ? l.rs.artwork || l.rs.art : null, brandingNotes: l.rs ? l.rs.notes || '' : '', packaging: l.packaging || 'standard' })) })); } catch (e) { /* storage unavailable */ }
        const rec2 = CM.submit(tx);
        if (rec2.state !== 'failed') { try { sessionStorage.removeItem(DRAFT); sessionStorage.removeItem(EXTRAS_KEY); } catch (e) { /* storage unavailable */ } }
        location.href = 'order-confirmation.html';
      }, 1200);
    });
  }

  /* D-375: the Sample Kit page adds several unbranded sample lines at once. Same colour and product
     adds up, never past the line's maximum. Returns the number of lines added or updated. */
  window.HKCart = {
    // Sample units of a product already in the cart (all colours)
    sampleUnits: (sku) => sampleUnits(sku),
    // D-392: one sample line, for Edit from the cart (the Sample kit page loads it into the kit)
    sampleLine: (id) => { const l = cart.lines.find((x) => x.id === id && x.sample); return l ? { ...l } : null; },
    /* Add the whole kit in one action. items: [{ sku, colour, qty, max }]. The page validates first; this checks again
       and refuses the transfer (nothing added) if any product would pass its maximum with the cart's sample lines. */
    addSamples(items) {
      // D-392: lines keep colour and size apart; an Edit from the cart (it.replaces) swaps that line for the new one
      const replaced = new Set(items.map((i) => i.replaces).filter(Boolean));
      const others = (sku) => cart.lines.reduce((s, x) => s + (x.sample && x.sku === sku && !replaced.has(x.id) ? Number(x.qty) : 0), 0);
      const per = {};
      items.forEach((it) => { per[it.sku] = (per[it.sku] || 0) + it.qty; });
      const over = Object.keys(per).filter((sku) => { const it = items.find((i) => i.sku === sku) || {}; return it.maxScope !== 'variant' && per[sku] + others(sku) > it.max; });
      if (over.length) return { ok: false, over };
      cart.lines = cart.lines.filter((l) => !replaced.has(l.id));
      items.forEach((it) => {
        const keep = { max: it.max, variantMax: it.variantMax || null, maxScope: it.maxScope || 'product', unitPrice: it.unitPrice != null ? it.unitPrice : null, listPrice: it.listPrice != null ? it.listPrice : null, discount: it.discount || null, variantSku: it.variantSku || null };
        const same = cart.lines.find((l) => l.sample && l.sku === it.sku && (l.colour || '') === (it.colour || '') && (l.size || '') === (it.size || ''));
        if (same) { same.qty = Number(same.qty) + it.qty; Object.assign(same, keep); }
        else cart.lines.push({ id: `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, sku: it.sku, colour: it.colour || null, size: it.size || null, qty: it.qty, sample: true, branding: null, packaging: 'standard', ...keep });
      });
      save(); updateHeaderBadge();
      return { ok: true, lines: items.length };
    },
  };


  /* =====================================================================
     Order confirmation page (D-390): one page for every outcome of the journey —
     order confirmed, order request received, quotation request submitted, payment
     pending, payment failed. Only the actions that apply are shown. D-507: both
     Giftmates stand beside a success; a pending or failed payment has one supportive pose and no celebration.
     The transaction is the simulated one HK.commerce stored for this tab.
     ===================================================================== */
  function initConfirmation() {
    const root = $('[data-confirm]'); if (!root) return;
    updateHeaderBadge();
    const tx = CM ? CM.lastTx() : null;
    if (!tx) { $('[data-confirm-none]').hidden = false; return; }
    $('[data-confirm-body]').hidden = false;
    const A = acct();
    const pay = tx.payment;
    const btn = (href, label, cls = '', ic = '') => `<a class="hk-btn${cls ? ` ${cls}` : ''}" href="${href}">${ic ? icon(ic) : ''}<span>${esc(label)}</span></a>`;
    // Guests track with the order number and their email; account pages are offered only to signed-in customers (D-507)
    const track = A.signedIn ? btn('order-history.html', 'View my orders', 'hk-btn--secondary', 'receipt_long') : btn(`track-order.html?no=${encodeURIComponent(tx.ref)}`, 'Track order', 'hk-btn--secondary', 'local_shipping');
    const team = `<a class="hk-btn hk-btn--secondary" href="${esc(HK.waHref(`Hello HAK Plus, I have a question about ${tx.ref}.`))}" target="_blank" rel="noopener">${icon('chat')}<span>Contact our team</span></a>`;
    const account = A.signedIn ? btn('reseller-account.html', 'Go to my account', 'hk-btn--secondary', 'person') : '';
    const shop = (cls) => btn('products.html', 'Continue shopping', cls);
    const S = {
      confirmed: {
        mark: ['success', 'check'], crumb: 'Order confirmation', mates: 'both',
        title: 'Thank you for choosing HAK Plus!', sub: 'Your order is confirmed.',
        lead: 'We will keep you updated by email at every step, from packing to delivery.',
        // "Payment successful" only for a card payment the provider confirmed; other methods say what applies
        pay: pay === 'card' ? 'Payment successful.' : pay === 'credit' ? 'Your order is invoiced within your approved credit terms.' : pay === 'on-collection' ? 'You pay by cash or card when you collect your order from HAK Plus.' : pay === 'cod' ? 'You pay our driver in cash on delivery.' : pay === 'no-cash' ? 'Our driver hands over your order once the cash payment is received.' : pay === 'no-cheque' ? 'Our driver hands over your order once the cheque is received.' : '',
        next: ['We send the order confirmation to your email address.', 'Our team packs your order and prepares any branding after artwork approval.', 'We let you know when it is dispatched or ready to collect.'],
        actions: [track.replace(' hk-btn--secondary', ''), shop('hk-btn--secondary')],
      },
      request: {
        mark: ['success', 'check'], crumb: 'Order request', mates: 'both',
        title: 'Thank you for choosing HAK Plus!', sub: 'Your order request has been received.',
        lead: 'Our team will be in touch to confirm the remaining charges and payment arrangements.',
        pay: 'No payment has been collected yet.',
        next: ['Your salesperson reviews the order request and your artwork.', 'We confirm the remaining charges, the delivery date and how you pay.', 'Production starts once you approve the order and the artwork.'],
        // Order tracking has no status for a request that is not confirmed yet, so a guest is offered our team instead (D-532)
        actions: [shop(''), A.signedIn ? track : team],
      },
      quote: {
        mark: ['success', 'check'], crumb: 'Quotation request', mates: 'both',
        title: 'Thank you for choosing HAK Plus!', sub: 'Your quotation request has been received.',
        lead: 'Your salesperson will reply with a quotation for you to review.',
        pay: 'Nothing has been ordered or charged.',
        next: ['Your salesperson checks availability, branding and delivery.', 'You receive a quotation, with a proof for branded items.', 'Accept the quotation to place the order.'],
        actions: [shop(''), cart.lines.length ? btn('cart.html', 'View cart', 'hk-btn--secondary', 'shopping_cart') : '', account],
      },
      pending: {
        mark: ['warning', 'schedule'], crumb: 'Order confirmation',
        title: 'Your order is waiting for payment', mates: 'mr-computer',
        lead: pay === 'card' ? 'The payment provider has not confirmed your payment yet. You do not need to pay again.'
          : pay === 'link' ? 'We email a secure payment link. Your order is confirmed once the payment is received.'
          : pay === 'bank' ? 'Pay by bank transfer using the details on your proforma invoice. Bank transfers are processed after finance approval.'
          : pay === 'cheque' ? 'Send your cheque payable to the company named on the proforma invoice. Cheques are processed after finance approval.'
          : 'Your order is confirmed once the payment is received.',
        pay: 'Your order is saved while we wait for the payment.',
        next: pay === 'card' ? ['We check the payment with the provider.', 'You receive an email as soon as it is confirmed.', 'If the payment does not go through, we contact you.'] : ['Complete the payment using the method you chose.', 'Our finance team confirms the payment.', 'We confirm your order and start preparing it.'],
        // As for a request: the tracker cannot find an order that is still waiting for payment
        actions: A.signedIn ? [track.replace(' hk-btn--secondary', ''), team] : [team.replace(' hk-btn--secondary', ''), shop('hk-btn--secondary')],
      },
      failed: {
        mark: ['error', 'priority_high'], crumb: 'Payment not completed',
        title: 'Your payment did not go through', mates: 'mr-phone',
        lead: 'Your cart has been kept, so you can try again or choose another payment method.',
        pay: 'No order was placed and nothing was charged.',
        next: ['Check your card details or limit with your bank.', 'Try again, or choose a payment link or bank transfer.', 'Chat with our team if you need help.'],
        actions: [btn('checkout.html#ck-payment', 'Try payment again', 'hk-btn--accent', 'refresh'), btn('cart.html', 'Back to cart', 'hk-btn--secondary', 'shopping_cart'), team],
      },
    }[tx.state] || null;
    // D-392: a sample-only order (every line from the Sample kit) has its own wording; states follow the same outcome
    if (S && tx.sample) {
      if (tx.state === 'confirmed') Object.assign(S, { sub: 'Your sample order is confirmed.', lead: 'We will keep you updated on the delivery of your samples.',
        next: ['We send the order confirmation to your email address.', 'We pack your unbranded samples.', 'We let you know when they are dispatched or ready to collect.'],
        actions: [track.replace(' hk-btn--secondary', ''), shop('hk-btn--secondary')] });
      if (tx.state === 'request') Object.assign(S, { lead: 'Our team will be in touch to confirm the delivery charge and payment arrangements.',
        next: ['Your salesperson reviews the sample order.', 'We confirm the delivery charge, the delivery date and how you pay.', 'We pack and send your unbranded samples once you confirm.'] });
      if (tx.state === 'pending') S.pay = 'Your sample order is saved while we wait for the payment.';
    }
    // D-399: GiftSuite wording (brief §30). An order of gift sets only, or a quotation request that includes one
    const gsLines = (tx.lines || []).filter((l) => l.gs);
    if (S && gsLines.length) {
      const allGs = gsLines.length === (tx.lines || []).length;
      const gsBranded = gsLines.some((l) => l.gs.items && l.gs.items.some((i) => i.branded));
      if (tx.state === 'confirmed' && allGs) Object.assign(S, { sub: 'Your gift set order is confirmed.', lead: gsBranded ? 'We will keep you updated by email at every step, from artwork approval to delivery.' : 'We will keep you updated by email until your gift sets are delivered.',
        next: gsBranded ? ['We send the order confirmation to your email address.', 'Our team reviews the artwork for each branded item and sends a proof where needed.', 'Production starts after your approval; we let you know when the sets are dispatched or ready to collect.']
          : ['We send the order confirmation to your email address.', 'Our team assembles and packs your gift sets.', 'We let you know when the sets are dispatched or ready to collect.'],
        actions: [track.replace(' hk-btn--secondary', ''), shop('hk-btn--secondary')] });
      if (tx.state === 'request' && allGs) S.lead = 'Our team will be in touch to confirm the remaining charges, such as branding or packaging upgrades, and payment arrangements.';
      if (tx.state === 'quote') Object.assign(S, { lead: 'Your gift set configuration was sent with the request. Your salesperson will reply with a quotation.',
        next: ['Your salesperson reviews the gift set, each item’s branding and your artwork.', 'You receive a quotation with the confirmed price, branding charges and delivery date.', 'Accept the quotation to place the order.'] });
    }
    // D-413: CraftLine Type A (guided enquiry): requirements priced by the sales team
    if (S && tx.state === 'quote' && (tx.lines || []).some((l) => l.config && l.config.kind === 'enquiry')) Object.assign(S, {
      lead: 'Your requirements were sent to our sales team exactly as you entered them.',
      next: ['Your salesperson reviews your requirements and artwork.', 'You receive a quotation with the price, a proof and the production time.', 'Accept the quotation when you are ready to go ahead.'] });
    // D-502: the order goes ahead while a new account waits for approval
    if (S && tx.kind !== 'quote' && (tx.customer === 'new' || A.pendingApproval)) S.next = [...S.next, 'HAK Plus checks and approves your new account, then emails you a link to set your password. Your order does not wait for this.'];
    if (!S) { $('[data-confirm-none]').hidden = false; $('[data-confirm-body]').hidden = true; return; }
    document.title = `${S.crumb} | HAK Plus corporate gifts and promotional merchandise`;
    $('[data-confirm-crumb]').textContent = S.crumb;
    const [tone, ic] = S.mark; const mark = $('[data-confirm-mark]'); mark.classList.add(`hk-ckg-done__mark--${tone}`); mark.innerHTML = icon(ic);
    $('[data-confirm-title]').textContent = S.title;
    $('[data-confirm-lead]').textContent = S.lead;
    for (const k of ['sub', 'pay']) { const el = $(`[data-confirm-${k}]`); el.textContent = S[k] || ''; el.hidden = !S[k]; }
    // Registered Giftmate poses (D-280): Mr on one side and Mrs on the other, or one supportive pose
    const both = S.mates === 'both'; const pic = (p) => HK.giftmateHTML(p, 'story', { eager: true });
    const spark = '<svg class="hk-ckg-done__spark" viewBox="0 0 64 96" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="is-blue" d="M44 6l8.7 5v10L44 26l-8.7-5V11z"/><path class="is-orange" d="M14 30v12M8 36h12"/><path class="is-blue" d="M46 48l6-5"/><path class="is-orange" d="M28 66l4.3 2.5v5L28 76l-4.3-2.5v-5z"/></svg>';
    const hero = $('[data-confirm-hero]'); hero.classList.add(`is-${tx.state}`, both ? 'has-both' : 'has-one');
    $('[data-confirm-mr]').innerHTML = both ? spark + pic('mr-standing') : pic(S.mates); $('[data-confirm-mrs]').innerHTML = both ? spark + pic('mrs-standing') : ''; $('[data-confirm-mrs]').hidden = !both;
    const when = new Date(tx.at);
    $('[data-confirm-ref]').innerHTML = `<div><dt>${tx.kind === 'quote' ? 'Request reference' : tx.state === 'failed' ? 'Attempt reference' : 'Order reference'}</dt><dd data-proto><bdi dir="ltr">${esc(tx.ref)}</bdi></dd></div><div><dt>${tx.kind === 'quote' ? 'Submitted' : tx.state === 'failed' ? 'Date' : 'Order date'}</dt><dd><bdi dir="ltr">${esc(when.toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}</bdi></dd></div>`;
    $('[data-confirm-actions]').innerHTML = S.actions.filter(Boolean).join('');
    { const p = $('[data-confirm-print]'); p.hidden = tx.state === 'failed'; p.addEventListener('click', () => window.print()); }
    $('[data-confirm-next]').innerHTML = S.next.map((t) => `<li>${esc(t)}</li>`).join('');
    const lines = (tx.lines || []).filter((l) => product(l.sku));
    $('[data-confirm-items-title]').textContent = tx.kind === 'quote' ? 'Items in your quotation request' : 'Your items';
    $('[data-confirm-lines]').innerHTML = lines.map((l) => lineHTML(l, tx.kind === 'quote' ? { quote: true, static: true, prefix: 'cf' } : { static: true, prefix: 'cf' })).join('');
    const ct = tx.contact || {}; const open = !!tx.pendingCharges;
    const sl = lines.filter((l) => l.sample); const nS = new Set(sl.map((l) => l.sku)).size;
    const paid = { confirmed: pay === 'card' ? 'Paid' : pay === 'credit' ? 'Invoiced on your credit terms' : pay === 'on-collection' ? 'Due when you collect' : ON_DELIVERY.includes(pay) ? 'Due on delivery' : 'Received', request: 'Not charged. Due after we confirm the total', pending: 'Waiting for payment', failed: 'Not completed, nothing charged' }[tx.state];
    const facts = tx.kind === 'quote' ? [['Items', `${lines.length} ${lines.length === 1 ? 'product' : 'products'}`], ['Price', 'In your quotation']]
      : [['Customer', [ct.name, ct.company].filter(Boolean).join(', ') || CUSTOMER[tx.customer] || ''], ['Contact', [ct.email, ct.mobile].filter(Boolean).join(', ')], ['Samples', sl.length ? `${nS} ${nS === 1 ? 'product' : 'products'} · ${sl.reduce((a, l) => a + Number(l.qty), 0)} samples` : ''],
        ['Delivery', [tx.delivery, tx.several ? 'several addresses' : tx.address].filter(Boolean).join(': ')], ['Needed by', tx.neededBy],
        ['White label delivery', tx.whiteLabel ? 'Yes' : ''], ['Outer carton labels', tx.cartonLabels ? ['Yes', tx.cartonLabels.file].filter(Boolean).join(', ') : ''], ['Label comments', tx.cartonLabels ? tx.cartonLabels.notes : ''], ['Repacking', tx.repack ? 'Yes, basic charge applies' : ''],
        ['Payment method', tx.paymentLabel], ['Payment status', paid], ['Add-ons', (tx.addonsOther || tx.addons || []).join(', ')], ['Card message', tx.cardMessage], ['Your reference', tx.reference]];
    $('[data-confirm-facts]').innerHTML = facts.filter(([, v]) => v).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
    if (tx.kind !== 'quote' && tx.totals) {
      const collect = tx.delivery && /collect/i.test(tx.delivery); const own = tx.ship === 'own';
      const ship = collect ? row('Delivery', 'You collect', 'is-muted') : own ? row('Delivery', 'Arranged by you', 'is-muted') : row('Delivery', A.signedIn ? 'Confirmed with your order' : 'Confirmed by our team', 'is-muted');
      const total = open ? 'Confirmed so far' : tx.state === 'confirmed' && pay === 'card' ? 'Amount paid' : tx.state === 'failed' ? 'Order total' : 'Amount due';
      const note = open ? 'Not your final total. We add the open charges once they are confirmed' : tx.state === 'failed' ? 'Not charged' : 'Including 5% VAT';
      $('[data-confirm-cost]').innerHTML = chargesHTML(tx.totals, { ship, shipOpen: !collect && !own, addons: tx.addons, total, note });
    }
    $('[data-confirm-title]').focus({ preventScroll: true });
    if (CM) CM.protoPanel({});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { initCart(); initQuote(); initCheckout(); initConfirmation(); });
  else { initCart(); initQuote(); initCheckout(); initConfirmation(); }
})();
