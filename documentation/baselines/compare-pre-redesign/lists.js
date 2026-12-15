/* ==========================================================================
   HAK Plus — Compare, Wishlist and Track order (v1.1.0, D-502, D-510)
   compare.html      2 to 4 products side by side (BRD 11.0 WEB-012)
   wishlist.html     saved products with add to cart (BRD 11.0 WEB-013)
   track-order.html  order number and email, then the order timeline (BRD 11.1 WEB-107)
   Lists: HK.compare and HK.wishlist (main.js, kept for this browser tab).
   ========================================================================== */
(function () {
  'use strict';
  const HK = window.HK; const C = window.HK_CATALOGUE; if (!HK || !C) return;
  const CM = HK.commerce;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => HK.escapeHTML(String(s == null ? '' : s));
  const icon = (n) => `<span class="material-symbols-rounded" aria-hidden="true">${n}</span>`;
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const bySku = (sku) => C.products.find((p) => p.sku === sku);
  const href = (p) => `product.html?sku=${encodeURIComponent(p.sku)}`;
  const imgOf = (p) => (p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img);
  const price = (p) => (p.type === 'custom' && p.price == null ? { type: 'configure' } : p.price == null ? { type: 'request' } : { type: 'fixed', value: p.price });
  const STOCK = { in: 'in', mto: 'mto', quote: 'sourced', out: 'out' };
  const simple = (p) => p.price != null && p.stock === 'in' && !['custom', 'quote', 'variant'].includes(p.type) && !arr(p.sizes).length && p.cat !== 'gift-sets' && !HK.pricesHidden();
  const empty = (pose, title, text) => `<div class="hk-empty">${HK.giftmateHTML(pose, 'empty', { cls: 'hk-empty__giftmate' })}<h2 class="hk-empty__title">${title}</h2><p class="hk-empty__text">${text}</p><div class="hk-empty__actions"><a class="hk-btn" href="products.html">Browse products</a></div></div>`;
  function addToCart(p) {
    const c = CM.cart.load(); const colour = arr(p.colours)[0] || null;
    const line = { id: `w${Date.now().toString(36)}`, sku: p.sku, colour, qty: 1, branding: null, packaging: 'standard' };
    c.lines.push(line); CM.cart.save(c); CM.cart.tell(line, 'lines');
  }

  /* ---------------------------------------------------------------- Compare */
  function initCompare() {
    const root = $('[data-compare]'); if (!root) return;
    const none = '<span class="hk-compare__none">Not specified</span>';
    const list = (k, v) => arr(v).map((x) => (C.labels[k] || {})[x] || x).map(esc).join(', ') || none;
    const render = () => {
      const ps = HK.compare.all().map(bySku).filter(Boolean).slice(0, 4);
      $('[data-compare-count]').textContent = ps.length ? `${ps.length} of 4 products` : '';
      if (!ps.length) { root.innerHTML = empty('mr-portrait', 'Nothing to compare yet', 'Use the compare button on a product to add it here. You can compare up to four products.'); return; }
      const rows = [
        ['Price', (p) => HK.priceHTML(price(p))],
        ['Availability', (p) => HK.stockHTML(STOCK[p.stock] || 'in')],
        ['Colours', (p) => (arr(p.colours).length ? `<span class="hk-compare__swatches">${arr(p.colours).map((c) => HK.swatchDot(c)).join('')}</span><span class="sr-only">${arr(p.colours).map((c) => (HK.colourOf(c) || {}).label || c).join(', ')}</span>` : none)],
        ['Material', (p) => list('material', p.material)],
        ['Size', (p) => (p.size ? list('size', p.size) : list('sizes', p.sizes))],
        ['Branding methods', (p) => list('method', p.method)],
        ['Category', (p) => esc((C.categories.find((c) => c.slug === p.cat) || {}).label || p.cat)],
        ['Product code', (p) => `<span dir="ltr">${esc(p.sku)}</span>`],
      ];
      root.innerHTML = `${ps.length === 1 ? `<div class="hk-alert hk-alert--info" style="margin-block-end:var(--hk-space-5)">${icon('info')}<div class="hk-alert__body"><p>Add at least one more product to compare.</p></div></div>` : ''}
        <div class="hk-compare-wrap" tabindex="0" role="region" aria-label="Product comparison"><table class="hk-compare"><caption class="sr-only">Products side by side</caption>
        <thead><tr><td class="hk-compare__label"><span class="sr-only">Details</span></td>${ps.map((p) => `<th scope="col"><div class="hk-compare__product"><img src="${imgOf(p)}" alt="" width="413" height="488"><a class="hk-compare__name" href="${href(p)}">${esc(p.name)}</a><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-compare-remove="${esc(p.sku)}">${icon('close')}Remove<span class="sr-only"> ${esc(p.name)}</span></button></div></th>`).join('')}</tr></thead>
        <tbody>${rows.map(([label, fn]) => `<tr><th scope="row" class="hk-compare__label">${label}</th>${ps.map((p) => `<td${label === 'Price' || label === 'Availability' ? ' data-proto' : ''}>${fn(p)}</td>`).join('')}</tr>`).join('')}
        <tr><td class="hk-compare__label"><span class="sr-only">Actions</span></td>${ps.map((p) => `<td><a class="hk-btn hk-btn--secondary hk-btn--sm" href="${href(p)}">View details<span class="sr-only"> of ${esc(p.name)}</span></a></td>`).join('')}</tr></tbody></table></div>`;
    };
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-compare-remove]'); if (!b) return;
      const p = bySku(b.dataset.compareRemove); HK.compare.set(p.sku, false); render();
      HK.toast(`${p.name} removed from compare.`); $('#compare-title').focus();
    });
    render();
  }

  /* --------------------------------------------------------------- Wishlist */
  function initWishlist() {
    const root = $('[data-wishlist]'); if (!root) return;
    const render = () => {
      const ps = HK.wishlist.all().map(bySku).filter(Boolean);
      $('[data-wishlist-count]').textContent = ps.length ? `${ps.length} ${ps.length === 1 ? 'product' : 'products'}` : '';
      if (!ps.length) { root.innerHTML = empty('mrs-portrait', 'Your wishlist is empty', 'Use the heart on a product to keep it here while you decide.'); return; }
      root.innerHTML = `<ul class="hk-auto-grid hk-auto-grid--products" role="list">${ps.map((p) => HK.productCard({
        sku: p.sku, brand: p.brand, name: p.name, href: href(p), img: imgOf(p), badges: p.badges || (p.badge ? [p.badge] : []), attrs: arr(p.eco),
        price: price(p), stock: STOCK[p.stock] || 'in', action: simple(p) ? { kind: 'cart' } : { kind: 'details', href: href(p) },
      }, { variant: 'standard', id: `wl-${p.sku.toLowerCase()}`, wishlist: { pressed: true } })).join('')}</ul>`;
      HK.init(root);
    };
    // Capture: the list decides here, before the homepage demo handlers for the same buttons
    root.addEventListener('click', (e) => {
      const cart = e.target.closest('[data-hk-add-cart]'); const heart = e.target.closest('[data-hk-wishlist]');
      if (!cart && !heart) return;
      e.stopPropagation();
      const p = bySku(e.target.closest('[data-sku]').dataset.sku);
      HK.wishlist.set(p.sku, false);
      if (cart) addToCart(p); else HK.toast(`${p.name} removed from your wishlist.`);
      render(); $('#wishlist-title').focus();
    }, true);
    render();
  }

  /* ------------------------------------------------------------ Track order */
  function initTrack() {
    const form = $('[data-track-form]'); if (!form || !HK.account) return;
    const no = new URLSearchParams(location.search).get('no'); if (no) form.elements.orderNo.value = no;
    const out = $('[data-track-result]'); const btn = $('[data-track-submit]'); const status = $('[data-track-status]');
    // D-510: the look-up shows a loading state and can end in a service error. PROTOTYPE: the delay is simulated, and
    // track-order.html?simulate=error makes the first try fail. The real request replaces lookUp().
    let fail = new URLSearchParams(location.search).get('simulate') === 'error'; let busy = false;
    const lookUp = (n) => new Promise((ok, no2) => setTimeout(() => {
      if (fail) { fail = false; no2(new Error('service')); return; }
      ok(HK.account.orders.find((x) => x.no === n && !['approval', 'declined'].includes(x.status)));
    }, 700));
    const load = (on) => { busy = on; btn.classList.toggle('is-loading', on); btn.setAttribute('aria-busy', String(on)); status.textContent = on ? 'Looking for your order' : ''; };
    const show = (html) => { out.innerHTML = html; out.hidden = false; out.firstElementChild.focus(); };
    const alertHTML = (title, text) => `<div class="hk-alert hk-alert--error" role="alert" tabindex="-1">${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">${title}</p>${text}</div></div>`;
    form.addEventListener('hk:valid', () => {
      if (busy) return;
      const n = form.elements.orderNo.value.trim().replace(/^#/, '');
      out.hidden = true; load(true);
      lookUp(n).then((o) => {
        load(false);
        show(o ? `<section class="hk-acct-card" aria-labelledby="track-res" tabindex="-1" data-proto><h2 class="hk-acct-sec__title" id="track-res">Order <span dir="ltr">${esc(o.no)}</span></h2>${HK.account.timelineHTML(o)}${HK.account.shipmentHTML(o)}<p class="hk-acct-sec__text">Sign in to see the products, invoices and artwork proofs of this order.</p><a class="hk-btn hk-btn--secondary" style="justify-self:start" href="login.html?next=${encodeURIComponent(`order-details.html?no=${o.no}`)}">Sign in</a></section>`
          : alertHTML('We could not find this order', '<p>Check the order number and the email address in your confirmation email, or <a class="hk-link" href="contact.html">contact us</a>.</p>'));
      }, () => { load(false); show(alertHTML('We can\u2019t check your order right now', '<p>Your details are still here. <button type="button" class="hk-link" data-track-retry>Try again</button></p>')); });
    });
    out.addEventListener('click', (e) => { if (e.target.closest('[data-track-retry]')) form.requestSubmit(); });
  }

  const start = () => { initCompare(); initWishlist(); initTrack(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
