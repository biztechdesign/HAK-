/* ==========================================================================
   HAK Plus — Sample kit data and rules (v1.1.0, D-391, D-392)

   The one place the Sample kit journey reads its business rules, account
   access and sample catalogue from. Page scripts (sample-kit.js, and later the
   cart and checkout) call window.HK_SAMPLE and never hold rules or mock
   values of their own, so this file can be swapped for the Odoo integration
   adapter without touching the interface.

   NOTHING HERE IS CONNECTED. Every value marked PROTO is prototype data for
   review: account identifiers, eligibility, maximum quantities, discounts,
   availability, request references and results. Odoo is the source of truth
   on the live site and must repeat every check server-side; the interface
   checks are for guidance only.
   No Odoo model, field or endpoint names are assumed: method names below are
   this adapter's own.
   ========================================================================== */
(function () {
  'use strict';
  const C = window.HK_CATALOGUE;
  if (!C) return;
  const raw = {
    get: (k, d = '') => { try { const v = sessionStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set: (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
  };
  const json = { get: (k, d) => { try { return JSON.parse(raw.get(k, '')) || d; } catch (e) { return d; } }, set: (k, v) => raw.set(k, JSON.stringify(v)) };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);

  /* ------------------------------------------------------------------ Rules
     Confirmed: eligibility and a maximum sample quantity come from Odoo, per product.
     NOT confirmed (brief §5), so kept configurable and OFF unless a prototype control turns them on:
       maxScope   'product' = one maximum shared by all variants of a product (current assumption);
                  'variant' = each variant SKU has its own maximum (a product can also set variantMax)
       kitMax     maximum total samples in one kit (null = no limit)
       orderMax   maximum sample pieces in one order, counting samples already in the cart (null = no limit)
       mixedCart  samples and regular products in the same cart (true until HAK confirms otherwise)
     Pricing treatment comes with the pricing response, never from the interface. */
  const RULES = {
    maxScope: raw.get('hk-proto-sk-scope', 'product') === 'variant' ? 'variant' : 'product',
    kitMax: raw.get('hk-proto-sk-kitmax') ? Number(raw.get('hk-proto-sk-kitmax')) : null,
    orderMax: raw.get('hk-proto-sk-ordermax') ? Number(raw.get('hk-proto-sk-ordermax')) : null,
    mixedCart: raw.get('hk-proto-sk-mixed', 'on') !== 'off',
  };
  // Pricing treatment returned with prices (PROTO: the site's catalogue prices include 5% VAT, as the product pages say)
  const PRICING = { currency: 'AED', taxIncluded: true, taxLabel: '5% VAT', delivery: null };

  /* ---------------------------------------------------------------- Access
     Prototype accounts. Keys are shared with commerce.js and the sign-in page (sessionStorage hk-proto-account).
     state: ok | signedout | expired | ineligible | pending-reseller | pending-corporate | no-permission.
     Company agents (Doc 12 §3.4) act for a company; sample access is one of the permissions the company sets. */
  const CONTACTS = {
    b2b: { name: 'Demo Buyer', email: 'buyer@example.com', phone: '+971 50 000 0000', company: 'Example Trading LLC' },
    reseller: { name: 'Demo Reseller', email: 'orders@example-resellers.com', phone: '+971 55 000 0000', company: 'Example Resellers FZE' },
    agent: { name: 'Demo Agent', email: 'agent@example.com', phone: '+971 52 000 0000', company: 'Example Trading LLC' },
  };
  const ACCOUNTS = {
    guest: { state: 'signedout' },
    expired: { state: 'expired' },
    unapproved: { state: 'ineligible', type: 'personal', customerId: 'PROTO-C-0003' },
    b2b: { state: 'ok', type: 'corporate', customerId: 'PROTO-C-1001', companyId: 'PROTO-CO-0200', contact: CONTACTS.b2b },
    reseller: { state: 'ok', type: 'reseller', customerId: 'PROTO-C-2001', companyId: 'PROTO-CO-0300', contact: CONTACTS.reseller },
    'agent-ok': { state: 'ok', type: 'agent', customerId: 'PROTO-C-1002', companyId: 'PROTO-CO-0200', contact: CONTACTS.agent },
    agent: { state: 'no-permission', type: 'agent', customerId: 'PROTO-C-1003', companyId: 'PROTO-CO-0200' },
    pending: { state: 'pending-corporate', type: 'corporate', customerId: 'PROTO-C-1004' },
    'pending-reseller': { state: 'pending-reseller', type: 'reseller', customerId: 'PROTO-C-2004' },
  };
  const accountKey = () => (ACCOUNTS[raw.get('hk-proto-account', 'guest')] ? raw.get('hk-proto-account', 'guest') : 'guest');
  const account = () => ({ key: accountKey(), ...ACCOUNTS[accountKey()] });
  // Eligibility check (simulated Odoo call). Fails when the prototype control asks it to.
  async function checkAccess() {
    await wait(250);
    if (raw.get('hk-proto-sk-verify') === 'fail') throw new Error('Eligibility check failed');
    return account();
  }

  /* ------------------------------------------------------- Sample catalogue
     PROTO: which products are sample-eligible, each product's maximum and variant availability.
     Prices, names, images and colours come from the shared catalogue (catalogue.js); sizes from the
     product's own size list. Unavailable variant ids: 'colour' or 'colour/size'. */
  const ELIGIBLE = {
    HK91: { max: 5, unavailable: ['red'] }, HK296: { max: 3 }, HK0449: { max: 2 }, HK538: { max: 5 }, HK540: { max: 4 },
    HK542: { max: 3 }, HK0107: { max: 5 }, HK0459: { max: 10 }, HK0356: { max: 10 }, HK466: { max: 5 }, HK0052: { max: 5 },
    HK0049: { max: 6 }, HK0426: { max: 1 }, HK530: { max: 2 }, HK317: { max: 6 }, HK536: { max: 3 },
    'HAK-TS002': { max: 4, variantMax: 2, unavailable: ['grey/3xl'] }, 'HAK-TS003': { max: 3, unavailable: ['natural'] },
  };
  // PROTO discount, shown only when the prototype control turns it on (no sample discount is confirmed for any product)
  const DISCOUNTS = { HK0107: 0.1, 'HAK-TS002': 0.1 };

  const productOf = (sku) => C.products.find((p) => p.sku === sku);
  const priceOf = (p) => {
    // The account's price list when commerce.js is on the page, otherwise the catalogue price
    if (window.HK && HK.commerce && HK.commerce.priceFor) { const r = HK.commerce.priceFor(HK.commerce.record(p.sku)); if (r && r.value != null) return Number(r.value); }
    return p.price == null ? null : Number(p.price);
  };
  const round2 = (v) => Math.round(v * 100) / 100;

  // One sample product as the interface uses it. Variant ids: colour, or colour/size for sized products.
  function build(sku, cfg) {
    const p = productOf(sku); if (!p) return null;
    const price = priceOf(p); if (price == null) return null;
    const colours = arr(p.colours); const sizes = arr(p.sizes);
    const off = cfg.unavailable || [];
    const variants = [];
    (colours.length ? colours : [null]).forEach((c) => {
      (sizes.length ? sizes : [null]).forEach((s) => {
        const id = [c, s].filter(Boolean).join('/');
        variants.push({ id, colour: c, size: s, sku: [sku, c, s].filter(Boolean).join('-').toUpperCase(), available: p.stock !== 'out' && !off.includes(id) && !off.includes(c) });
      });
    });
    const d = raw.get('hk-proto-sk-discount') === 'on' && DISCOUNTS[sku];
    return {
      sku, productId: `PROTO-P-${sku}`, name: p.name, cat: p.cat, colours, sizes, img: p.img, colourImg: p.colourImg || null,
      listPrice: price, price: d ? round2(price * (1 - d)) : price, discount: d ? { rate: d, label: 'Sample discount' } : null,
      available: p.stock !== 'out' && variants.some((v) => v.available), max: cfg.max,
      variantMax: RULES.maxScope === 'variant' ? (cfg.variantMax || cfg.max) : (cfg.variantMax || null), variants, src: 'proto',
    };
  }
  // Fetch the eligible sample catalogue for the signed-in account (simulated Odoo call)
  async function fetchCatalogue() {
    await wait(450);
    const mode = raw.get('hk-proto-catalogue', 'normal');
    if (mode === 'error') throw new Error('Sample catalogue unavailable');
    if (mode === 'empty') return [];
    const change = raw.get('hk-proto-change', '');
    return Object.keys(ELIGIBLE).map((sku) => {
      const o = build(sku, ELIGIBLE[sku]); if (!o) return null;
      if (change === 'limit' && sku === 'HK91') o.max = 2;
      if (change === 'unavailable' && sku === 'HK296') { o.available = false; o.variants.forEach((v) => { v.available = false; }); }
      if (change === 'ineligible' && sku === 'HK538') return null;
      if (change === 'price' && sku === 'HK0107') { o.price = 20; o.listPrice = 20; o.discount = null; }
      return o;
    }).filter(Boolean);
  }

  /* -------------------------------------------------------------- Requests
     Request samples = an enquiry (a lead in Odoo), never an order or a quotation. Submitting the same kit twice
     returns the first result (idempotency key), so a retry after a timeout cannot create a second enquiry. */
  async function submitRequest(payload) {
    await wait(1200);
    if (raw.get('hk-proto-req-fail') === '1') { raw.set('hk-proto-req-fail', null); return { ok: false, error: 'submit' }; } // fails once, so Retry succeeds
    const seen = json.get('hk-sim-sk-keys', {});
    if (seen[payload.idempotencyKey]) return seen[payload.idempotencyKey];
    const res = { ok: true, reference: raw.get('hk-proto-sk-ref', 'on') === 'on' ? `PROTO-SR-${String(10000 + Math.floor(Math.random() * 89999))}` : null, simulated: true };
    seen[payload.idempotencyKey] = res; json.set('hk-sim-sk-keys', seen);
    json.set('hk-sim-last-request', { ...payload, result: res, simulated: true, target: 'Odoo CRM lead (enquiry)' });
    return res;
  }

  /* ---------------------------------------------------------- Cart transfer
     Validates each sample line before the cart takes it. Returns { added, failed } so a partial result can be shown.
     PROTO control hk-proto-sk-cart: '' (all succeed) | fail (nothing added) | partial (the first product fails). */
  async function validateForCart(lines) {
    await wait(300);
    const mode = raw.get('hk-proto-sk-cart', '');
    if (mode === 'fail') return { added: [], failed: lines.map((l) => ({ ...l, reason: 'We couldn’t add this sample. Please try again.' })) };
    if (mode === 'partial' && lines.length > 1) {
      const first = lines[0].sku;
      return { added: lines.filter((l) => l.sku !== first), failed: lines.filter((l) => l.sku === first).map((l) => ({ ...l, reason: 'This sample couldn’t be added: its stock is being checked. Please try again later.' })) };
    }
    return { added: lines, failed: [] };
  }

  /* -------------------------------------------------------------- Kit store
     The kit is kept per customer and company (never shared between accounts) in this browser tab only.
     Kept items are hints: prices, stock and eligibility are always fetched again. */
  const kitKey = () => { const a = account(); return a.state === 'ok' ? `hk-sample-kit-v2:${a.customerId}:${a.companyId || '-'}` : null; };
  const kitStore = {
    // Signed out or expired: the last signed-in kit key is remembered so a re-authenticated customer gets their kit back
    load() { const k = kitKey() || raw.get('hk-sample-kit-last', ''); return k ? json.get(k, []).filter((l) => l && l.sku && l.qty > 0) : []; },
    save(kit) { const k = kitKey(); if (!k) return; json.set(k, kit); raw.set('hk-sample-kit-last', k); },
  };
  raw.set('hk-sample-kit-v1', null); // retire the unscoped v1 kit

  // Whether a product is offered as a sample (PROTO list; the live site reads the product's Odoo sample flag)
  const isEligible = (sku) => Object.prototype.hasOwnProperty.call(ELIGIBLE, sku);
  window.HK_SAMPLE = { isEligible, RULES, PRICING, ACCOUNTS, account, checkAccess, fetchCatalogue, submitRequest, validateForCart, kitStore, raw, json };
})();
