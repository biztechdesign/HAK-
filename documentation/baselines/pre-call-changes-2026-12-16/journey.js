/* ==========================================================================
   HAK Plus — Shared journey pieces (v1.0.0, D-502)
   Loaded on every customer page after main.js, home.js and (where present)
   catalogue.js and commerce.js:

     header counts   cart lines and quote basket lines, each on its own icon (BRD 11.1 WEB-100)
     added drawer    "Added to your cart / quote basket" after every add from a product page, the branding
                     popup or the gift set workspace: the item with its options, Edit, linked add-ons,
                     View cart and Checkout. Opens on the event hk:added (commerce.js)
     loader          HK.loader(text): Mr Giftmate while an order or request is being sent (BRD 11.1 WEB-117).
                     Appears only after 0.5 s; a plain spinner when reduced motion is on
     save to concept HK.saveToConcept(line): signed-in customers put a configured product in a saved concept
                     (BRD 11.0 WEB-014); guests are asked to sign in
     cookie bar      Accept all, Reject non-essential or Settings; the choice is kept in this browser

   Prototype: nothing is sent. No analytics or marketing scripts exist; the cookie bar only records the choice.
   ========================================================================== */
(function () {
  'use strict';
  const HK = window.HK; if (!HK) return;
  const C = window.HK_CATALOGUE || null;
  const CM = HK.commerce || null;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => HK.escapeHTML(String(s == null ? '' : s));
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const num = (v) => Number(v).toLocaleString('en-US');
  const session = {
    get(k, f) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  };
  const product = (sku) => (C ? C.products.find((p) => p.sku === sku) : null);
  const imgOf = (p) => (p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img);
  const first = (v) => (Array.isArray(v) ? v[0] : v) || null;

  /* ------------------------------------------------------------ Header counts */
  function syncCounts() {
    const c = session.get('hk-cart-v1', null); if (!c) return;
    const put = (sel, name, n) => $$(sel).forEach((a) => {
      a.dataset.count = n; a.setAttribute('aria-label', `${name}, ${n} ${n === 1 ? 'item' : 'items'}`);
      const b = $('.hk-tool__badge', a); if (b) b.textContent = n;
    });
    put('[data-hk-cart-link]', 'Cart', (c.lines || []).length);
    put('[data-hk-quote-link]', 'Quote basket', (c.quotes || []).length);
  }
  HK.syncCounts = syncCounts;

  /* ------------------------------------------------------------------- Dialog */
  function dialog(id, cls, labelId) {
    let d = document.getElementById(id);
    if (!d) {
      d = document.createElement('dialog'); d.id = id; d.className = `hk-dialog ${cls}`;
      d.setAttribute('aria-labelledby', labelId);
      document.body.appendChild(d);
      d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-hj-close]')) d.close(); });
    }
    return d;
  }

  /* -------------------------------------------------------------- Added drawer */
  // Add-ons come from the products the HAK team links in the ERP. None are supplied, so the prototype shows three
  // priced, in-stock products from the packaging and gifting range (data-proto). With no links the strip is hidden.
  function addOns(line) {
    if (!C) return [];
    const inCart = new Set(((CM ? CM.cart.load() : { lines: [] }).lines || []).map((l) => l.sku));
    const me = product(line.sku) || {};
    return C.products.filter((p) => p.stock === 'in' && p.price != null && !['custom', 'quote', 'variant'].includes(p.type)
      && p.sku !== line.sku && !inCart.has(p.sku) && p.cat !== me.cat && p.cat !== 'gift-sets')
      .filter((p, i, all) => all.findIndex((x) => x.cat === p.cat) === i).slice(0, 3);
  }
  function lineFacts(l) {
    const out = []; const pieces = `${num(l.qty)} ${Number(l.qty) === 1 ? 'piece' : 'pieces'}`;
    const vs = l.rs && Array.isArray(l.rs.variants) ? l.rs.variants.filter((v) => Number(v.qty) > 0) : [];
    const name = (c) => (HK.colourOf(c) || {}).label || c;
    if (vs.length) out.push(vs.map((v) => `${[v.colour ? name(v.colour) : '', v.size ? String(v.size).toUpperCase() : ''].filter(Boolean).join(', ') || 'Standard'} · ${num(v.qty)} pcs`).join('; '));
    else if (l.colour) out.push(name(l.colour));
    out.unshift(l.gs || l.kit ? `${num(l.qty)} ${Number(l.qty) === 1 ? 'set' : 'sets'}` : pieces);
    const areas = l.rs && Array.isArray(l.rs.areas) ? l.rs.areas : [];
    if (areas.length) out.push(`Branding: ${areas.map((a) => [a.label || a.name, a.methodLabel].filter(Boolean).join(', ')).filter(Boolean).join('; ') || `${areas.length} ${areas.length === 1 ? 'print area' : 'print areas'}`}`);
    else if (l.branding) out.push(`Branding: ${[l.branding.method, l.branding.position].filter(Boolean).join(', ')}`);
    else if (!l.gs && !l.config) out.push('Without branding');
    return out;
  }
  function showAdded(o) {
    const p = product(o.line.sku); if (!p) return;
    const quote = o.list === 'quotes';
    const extra = quote ? [] : addOns(o.line);
    const edit = !o.line.gs && !o.line.config && !quote && o.line.rs ? `product.html?sku=${encodeURIComponent(p.sku)}&line=${encodeURIComponent(o.line.id)}` : '';
    const title = quote ? 'Added to your quote basket' : o.updated ? 'Cart item updated' : 'Added to your cart';
    const d = dialog('added-drawer', 'hk-dialog--drawer hk-added', 'added-title');
    d.innerHTML = `<div class="hk-dialog__header"><h2 class="hk-dialog__title" id="added-title">${title}</h2><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-hj-close aria-label="Close">${icon('close')}</button></div>
      <div class="hk-dialog__body">
        <div class="hk-added__item"><img src="${imgOf(p)}" alt="" width="413" height="488"><div><p class="hk-added__name">${esc(p.name)}</p>${lineFacts(o.line).map((t) => `<p class="hk-added__fact">${esc(t)}</p>`).join('')}${edit ? `<a class="hk-link" href="${edit}">Edit<span class="sr-only"> ${esc(p.name)}</span></a>` : ''}</div></div>
        ${extra.length ? `<section class="hk-added__more" aria-labelledby="added-more" data-proto><h3 class="hk-added__more-title" id="added-more">Complete your gift</h3><ul class="hk-added__list" role="list">${extra.map((x) => `<li><img src="${imgOf(x)}" alt="" width="413" height="488" loading="lazy"><div><a class="hk-added__more-name" href="product.html?sku=${encodeURIComponent(x.sku)}">${esc(x.name)}</a><p class="hk-added__fact">${HK.aed(x.price)}</p></div><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-added-add="${esc(x.sku)}">Add<span class="sr-only"> ${esc(x.name)} to your cart</span></button></li>`).join('')}</ul></section>` : ''}
        <p class="sr-only" role="status" data-added-live></p>
      </div>
      <div class="hk-dialog__footer hk-added__footer">${quote ? '<a class="hk-btn" href="quote.html">View quote basket</a>' : '<a class="hk-btn hk-btn--accent" href="checkout.html">Checkout</a><a class="hk-btn hk-btn--secondary" href="cart.html">View cart</a>'}<button type="button" class="hk-btn hk-btn--ghost" data-hj-close>Continue shopping</button></div>`;
    if (!d.open) d.showModal();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-added-add]'); if (!b || !CM || b.getAttribute('aria-disabled') === 'true') return;
    const p = product(b.dataset.addedAdd); if (!p) return;
    const c = CM.cart.load();
    c.lines.push({ id: `a${Date.now().toString(36)}`, sku: p.sku, colour: first(p.colours), qty: 1, branding: null, packaging: 'standard' });
    CM.cart.save(c); syncCounts();
    b.setAttribute('aria-disabled', 'true'); b.innerHTML = `${icon('check')}Added`;
    $('[data-added-live]').textContent = `${p.name} added to your cart, 1 piece.`;
  });
  document.addEventListener('hk:added', (e) => { syncCounts(); if (C) showAdded(e.detail); });

  /* ------------------------------------------------------------------- Loader */
  // const stop = HK.loader('Sending your order…'); … stop();
  HK.loader = (text = 'Your Giftmate is getting things ready…') => {
    const el = document.createElement('div');
    el.className = 'hk-loader'; el.setAttribute('role', 'status'); el.hidden = true;
    el.innerHTML = `<div class="hk-loader__card">${HK.giftmateHTML('mr-computer', 'feature', { eager: true, cls: 'hk-loader__giftmate' })}<span class="hk-spinner hk-loader__spinner" aria-hidden="true"></span><p class="hk-loader__text"></p></div>`;
    document.body.appendChild(el);
    const t = setTimeout(() => { el.hidden = false; $('.hk-loader__text', el).textContent = text; }, 500);
    return () => { clearTimeout(t); el.remove(); };
  };

  /* ----------------------------------------------------------- Save to concept */
  // The account pages hold the concepts (my-account.js). Until one of them has been opened in this tab its sample
  // list is not stored yet, so the same three sample names are offered here (data-proto).
  const SAMPLE_CONCEPTS = [{ id: 'C-0124', name: 'Quotation for DHH' }, { id: 'C-0112', name: 'Onboarding pack for a tech start-up' }];
  HK.saveToConcept = (line) => {
    const d = dialog('concept-dialog', 'hk-added', 'concept-add-title');
    const head = `<div class="hk-dialog__header"><h2 class="hk-dialog__title" id="concept-add-title">Save to concept</h2><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-hj-close aria-label="Close">${icon('close')}</button></div>`;
    const here = `${location.pathname.split('/').pop()}${location.search}`;
    const signedIn = CM && CM.account().signedIn;
    if (!signedIn) {
      d.innerHTML = `${head}<div class="hk-dialog__body"><p>Sign in to save products in a concept. A concept groups products for one customer or event, and you can turn it into one quotation request.</p></div>
        <div class="hk-dialog__footer"><a class="hk-btn hk-btn--secondary" href="register.html">Create an account</a><a class="hk-btn" href="login.html?next=${encodeURIComponent(here)}">Sign in</a></div>`;
      d.showModal(); return;
    }
    const acc = session.get('hk-account-v1', null);
    const queued = session.get('hk-account-add-concepts', []);
    const list = (acc ? acc.concepts.filter((c) => c.status === 'open') : SAMPLE_CONCEPTS).concat(queued.filter((q) => q.isNew).map((q) => ({ id: q.id, name: q.name })));
    d.innerHTML = `${head}<form method="dialog" novalidate data-concept-add><div class="hk-dialog__body hk-concept-add">
        <p class="hk-concept-add__what"><strong>${esc(line.name)}</strong><br>${esc(line.summary)}</p>
        <fieldset data-proto><legend class="hk-label">Choose a concept</legend>${list.map((c, i) => `<label class="hk-check"><input type="radio" name="concept" value="${esc(c.id)}"${i === 0 ? ' checked' : ''}><span>${esc(c.name)}</span></label>`).join('')}<label class="hk-check"><input type="radio" name="concept" value="new"${list.length ? '' : ' checked'}><span>New concept</span></label></fieldset>
        <div class="hk-field" data-concept-new${list.length ? ' hidden' : ''}><label class="hk-label" for="concept-add-name">Concept name</label><input class="hk-input" id="concept-add-name" maxlength="60" autocomplete="off" aria-describedby="concept-add-err"><p class="hk-field-msg hk-field-msg--error" id="concept-add-err" hidden>${icon('error')}<span>Enter a name for the concept.</span></p></div>
      </div><div class="hk-dialog__footer"><button type="button" class="hk-btn hk-btn--secondary" data-hj-close>Cancel</button><button type="submit" class="hk-btn">Save product</button></div></form>`;
    const form = $('[data-concept-add]', d); const box = $('[data-concept-new]', form); const name = $('#concept-add-name', form);
    const chosen = () => form.elements.concept.value;
    form.addEventListener('change', () => { box.hidden = chosen() !== 'new'; if (!box.hidden) name.focus(); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const isNew = chosen() === 'new'; const label = isNew ? name.value.trim() : (list.find((c) => c.id === chosen()) || {}).name;
      if (isNew && !label) { $('#concept-add-err').hidden = false; name.setAttribute('aria-invalid', 'true'); name.focus(); return; }
      const id = isNew ? `C-${Date.now().toString().slice(-5)}` : chosen();
      const q = session.get('hk-account-add-concepts', []);
      q.push({ id, name: label, isNew, line: { id: `p${Date.now().toString(36)}`, sku: line.sku, colour: line.colour, qty: line.qty, branding: line.branding || 'To be confirmed', design: line.design || 'Artwork to follow', sell: null } });
      session.set('hk-account-add-concepts', q);
      d.innerHTML = `${head}<div class="hk-dialog__body"><div class="hk-alert hk-alert--success" role="status" tabindex="-1">${icon('check_circle')}<div class="hk-alert__body"><p>${esc(line.name)} saved to “${esc(label)}”.</p></div></div></div><div class="hk-dialog__footer"><button type="button" class="hk-btn hk-btn--secondary" data-hj-close>Continue shopping</button><a class="hk-btn" href="saved-concepts.html?id=${encodeURIComponent(id)}">View concept</a></div>`;
      $('[tabindex="-1"]', d).focus();
    });
    d.showModal();
  };

  /* --------------------------------------------------------------- Cookie bar */
  const KEY = 'hk-cookie-choice';
  function cookieBar(force) {
    if (HK.store.get(KEY, null) && !force) return;
    if ($('[data-cookie-bar]')) return;
    const saved = HK.store.get(KEY, {}) || {};
    const sw = (k, title, text) => `<div class="hk-cookie__opt"><div><p class="hk-cookie__opt-title" id="ck-${k}">${title}</p><p class="hk-cookie__opt-text">${text}</p></div><button type="button" class="hk-switch" role="switch" data-hk-bound="1" aria-checked="${!!saved[k]}" aria-labelledby="ck-${k}" data-cookie="${k}"><span class="hk-switch__track"></span></button></div>`;
    const el = document.createElement('section');
    el.className = 'hk-cookie'; el.setAttribute('data-cookie-bar', ''); el.setAttribute('aria-label', 'Cookie choices');
    el.innerHTML = `<div class="hk-container hk-cookie__inner">
        <p class="hk-cookie__text">We use essential cookies to run this website. With your permission we also use analytics and marketing cookies. <a class="hk-link" href="#" data-route="cookie-policy">Cookie policy</a></p>
        <div class="hk-cookie__settings" id="cookie-settings" hidden>${sw('analytics', 'Analytics cookies', 'Help us see which pages and products are useful.')}${sw('marketing', 'Marketing cookies', 'Show you relevant HAK Plus offers on other websites.')}</div>
        <div class="hk-cookie__actions"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" aria-expanded="false" aria-controls="cookie-settings" data-cookie-more>Settings</button><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-cookie-do="reject">Reject non-essential</button><button type="button" class="hk-btn hk-btn--sm" data-cookie-do="accept">Accept all</button></div>
      </div>`;
    document.body.appendChild(el);
    document.body.classList.add('has-cookie-bar');
    const size = () => document.documentElement.style.setProperty('--hk-cookie-h', `${el.offsetHeight}px`);
    size(); window.addEventListener('resize', size);
    const done = (v) => { HK.store.set(KEY, { ...v, at: new Date().toISOString() }); el.remove(); document.body.classList.remove('has-cookie-bar'); window.removeEventListener('resize', size); };
    el.addEventListener('click', (e) => {
      const s = e.target.closest('[data-cookie]');
      if (s) { s.setAttribute('aria-checked', String(s.getAttribute('aria-checked') !== 'true')); return; }
      if (e.target.closest('[data-cookie-more]')) {
        const b = e.target.closest('[data-cookie-more]'); const open = b.getAttribute('aria-expanded') !== 'true';
        $('#cookie-settings').hidden = !open; b.setAttribute('aria-expanded', String(open));
        if (open) { b.textContent = 'Save my choices'; b.dataset.cookieDo = 'save'; b.removeAttribute('data-cookie-more'); size(); }
        return;
      }
      const a = e.target.closest('[data-cookie-do]'); if (!a) return;
      const on = (k) => $(`[data-cookie="${k}"]`, el).getAttribute('aria-checked') === 'true';
      done(a.dataset.cookieDo === 'accept' ? { analytics: true, marketing: true } : a.dataset.cookieDo === 'reject' ? { analytics: false, marketing: false } : { analytics: on('analytics'), marketing: on('marketing') });
    });
  }
  HK.cookieBar = cookieBar;

  syncCounts();
  cookieBar();
})();
