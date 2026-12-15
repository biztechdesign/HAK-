/* ==========================================================================
   HAK Plus — Sample kit page (v3.0.0, D-375, D-376, D-391)
   Sources: PrintXpand Technical Scope V1.0.4 "Sample Kit Flow" (PDF pp. 77–78),
   BRD 11.1 WEB-119 (Book a meeting), client meeting 9 Dec 2026 (no "Order as
   sample" switch in the cart), brief "HAK+ Complete Sample kit journey" (D-391).

   Business rules, accounts, the sample catalogue, requests and the cart check
   come from window.HK_SAMPLE (sample-kit-data.js), the one data layer to swap
   for the Odoo integration. This file holds interface behaviour only.
   One kit state (`kit`) feeds the cards, the options dialog, the desktop
   summary, the phone sheet and bar, the request dialog and the cart transfer.
   Product cards, prices, stock, swatches, dialogs and validation are the shared
   HK.* components (main.js); cart lines go through window.HKCart.
   ========================================================================== */
(function () {
  'use strict';
  const C = window.HK_CATALOGUE;
  const S = window.HK_SAMPLE;
  const root = document.querySelector('[data-sample-kit]');
  if (!C || !S || !window.HK || !root) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const aed = (v) => HK.aed(v);
  const { RULES, PRICING, raw, json } = S;

  /* ------------------------------------------------------------ Configuration */
  // ERP booking page (BRD 11.1 WEB-119). Not supplied yet: until it is, Book a meeting opens the site's meeting dialog.
  // Set the URL here and the button opens HAK's booking page in a new tab (the kit is kept either way).
  const BOOKING_URL = null;
  const PAGE_SIZE = 12;

  /* ------------------------------------------------------------- Shared state */
  let odoo = []; // eligible sample products from the (simulated) Odoo response
  let kit = S.kitStore.load(); // [{ sku, variant, qty }] in the order added; variant = '' | colour | colour/size
  const pick = {}; // colour chosen on each card
  let cat = ''; let query = ''; let availOnly = false; let shown = PAGE_SIZE;
  let issues = []; let notice = null; // notice: { type, title, lines, actions } shown above the kit (cart result)
  let focusSku = ''; // product opened from a product page, the cart or a sign-in return
  const params = new URLSearchParams(location.search);

  const optOf = (sku) => odoo.find((o) => o.sku === sku);
  const varOf = (o, id) => (o ? o.variants.find((v) => v.id === (id || '')) : null);
  const colourLabel = (c) => (c && C.colours[c] ? C.colours[c].label : '');
  const sizeLabel = (s) => (s && C.labels && C.labels.sizes && C.labels.sizes[s]) || (s ? String(s).toUpperCase() : '');
  const variantLabel = (o, id) => { const v = varOf(o, id); if (!v) return ''; return [o.colours.length > 1 ? colourLabel(v.colour) : '', v.size ? `size ${sizeLabel(v.size)}` : ''].filter(Boolean).join(', '); };
  const keyOf = (k) => `${k.sku}|${k.variant || ''}`;
  const lineOf = (sku, variant) => kit.find((k) => k.sku === sku && (k.variant || '') === (variant || ''));
  const units = (sku) => kit.reduce((s, k) => s + (k.sku === sku ? k.qty : 0), 0);
  const totalUnits = () => kit.reduce((s, k) => s + k.qty, 0);
  const productCount = () => new Set(kit.map((k) => k.sku)).size;
  const subtotal = () => kit.reduce((s, k) => { const o = optOf(k.sku); return s + (o ? o.price * k.qty : 0); }, 0);
  const listSubtotal = () => kit.reduce((s, k) => { const o = optOf(k.sku); return s + (o ? o.listPrice * k.qty : 0); }, 0);
  const needsOptions = (o) => o.sizes.length > 0; // colour and size: the options dialog (brief §10.3)
  const singleVariant = (o) => (o.variants.length === 1 ? o.variants[0].id : null);
  const imgOf = (o, variant) => { const v = varOf(o, variant); const f = (v && v.colour && o.colourImg && o.colourImg[v.colour]) || o.img; return f.startsWith('../') ? `assets/images/${f.slice(3)}` : C.imagePath + f; };
  const catLabel = (slug) => (C.categories.find((c) => c.slug === slug) || {}).label || slug;
  const saveKit = () => S.kitStore.save(kit);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const countText = (products, samples) => `${plural(products, 'product', 'products')} · ${plural(samples, 'sample', 'samples')}`;
  const cartStore = () => json.get('hk-cart-v1', { lines: [] });
  // A cart line being edited here (kit line fromCart) is replaced on transfer, so it never counts twice
  const cartSamples = () => { const ed = new Set(kit.map((k) => k.fromCart).filter(Boolean)); return (cartStore().lines || []).filter((l) => l.sample && !ed.has(l.id)); };
  const cartRegular = () => (cartStore().lines || []).filter((l) => !l.sample);
  const cartSampleUnits = (sku) => cartSamples().reduce((s, l) => s + (l.sku === sku ? Number(l.qty) : 0), 0);

  /* Quantity limits (brief §5.1). Every active rule from HK_SAMPLE.RULES applies; the smallest room wins.
     draft (optional) = { variant: qty } for one product, used by the options dialog before it is confirmed. */
  function room(o, variant, draft) {
    const qtyOf = (v) => (draft ? (draft[v || ''] || 0) : ((lineOf(o.sku, v) || {}).qty || 0));
    const productUnits = draft ? Object.values(draft).reduce((a, b) => a + b, 0) : units(o.sku);
    const kitUnits = totalUnits() - units(o.sku) + productUnits;
    const limits = [];
    if (RULES.maxScope === 'product') limits.push(o.max - productUnits);
    if (o.variantMax) limits.push(o.variantMax - qtyOf(variant));
    if (RULES.kitMax) limits.push(RULES.kitMax - kitUnits);
    if (RULES.orderMax) limits.push(RULES.orderMax - kitUnits - cartSamples().reduce((s, l) => s + Number(l.qty), 0));
    return Math.max(0, Math.min(...limits));
  }
  const per = (o) => (o.sizes.length ? 'option' : 'colour');
  function limitText(o) {
    if (RULES.maxScope === 'variant') return `Maximum ${o.variantMax} per ${per(o)}`;
    return `Maximum ${o.max} per product${o.variantMax && o.variantMax < o.max ? `, ${o.variantMax} per ${per(o)}` : ''}`;
  }
  const maxReached = (o) => (RULES.kitMax && totalUnits() >= RULES.kitMax ? `Your sample kit is full (maximum ${RULES.kitMax} samples).` : 'Maximum sample quantity reached.');

  // Every change to the kit goes through here, so cards, summary, sheet and bar never disagree
  function setQty(sku, variant, qty) {
    const o = optOf(sku); if (!o) return;
    const line = lineOf(sku, variant);
    const cur = line ? line.qty : 0;
    let q = Math.max(0, Math.round(Number(qty)) || 0);
    let capped = false;
    if (q > cur + room(o, variant)) { q = cur + room(o, variant); capped = true; }
    if (line) { if (q === 0) kit = kit.filter((k) => k !== line); else line.qty = q; }
    else if (q > 0) kit.push({ sku, variant: variant || '', qty: q });
    notice = null; saveKit(); refresh(sku);
    if (capped) announce(maxReached(o), true);
  }

  /* --------------------------------------------------------------- Live region */
  const live = $('[data-sk-live]');
  let liveT;
  function announce(msg, now) {
    clearTimeout(liveT);
    const say = () => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = msg; }); };
    if (now) say(); else liveT = setTimeout(say, 700); // quantity changes are summarised once the customer pauses
  }

  /* -------------------------------------------------------------- Access gate */
  const gate = $('[data-sk-gate]');
  const content = $('[data-sk-content]');
  // Sign-in returns here with the product context (account.js accepts internal pages only)
  const ctx = () => { const p = new URLSearchParams(); ['sku', 'colour'].forEach((k) => { if (params.get(k)) p.set(k, params.get(k)); }); const q = p.toString(); return `sample-kit.html${q ? `?${q}` : ''}`; };
  const signIn = (label) => `<a class="hk-btn" href="login.html?next=${encodeURIComponent(ctx())}">${label}</a>`;
  const GATES = {
    signedout: { pose: 'couple-hands', title: 'Try before you order in bulk', text: 'Select unbranded product samples to evaluate their quality before placing your next bulk order.', sub: 'Available exclusively to approved business and reseller accounts.', actions: `${signIn('Sign in')}<a class="hk-btn hk-btn--secondary" href="register.html?type=reseller">Register as a reseller</a>`, help: 'Buying for a company? <a class="hk-link" href="register.html?type=corporate">Register a business account</a> and we’ll review it.' },
    ineligible: { pose: 'mr-question', title: 'Sample kit is available to approved business accounts', text: 'Personal accounts can’t order samples. Register your company or reseller business to get access, or talk to our sales team.', actions: '<a class="hk-btn" href="register.html?type=corporate">Register a business account</a><a class="hk-btn hk-btn--secondary" href="contact.html">Contact us</a>' },
    'pending-reseller': { pose: 'mr-computer', title: 'Your reseller account is under review', text: 'You can order samples once your reseller account is approved. We’ll let you know by email.', actions: '<a class="hk-btn" href="products.html">Browse products</a><a class="hk-btn hk-btn--secondary" href="contact.html">Contact us</a>' },
    'pending-corporate': { pose: 'mr-computer', title: 'Your business account is under review', text: 'You can order samples once your business account is approved. We’ll let you know by email.', actions: '<a class="hk-btn" href="products.html">Browse products</a><a class="hk-btn hk-btn--secondary" href="contact.html">Contact us</a>' },
    'no-permission': { pose: 'mr-question', title: 'Sample kit access is not available for your account', text: 'Your company administrator decides what your account can order. Ask them for sample access, or contact our sales team.', actions: '<a class="hk-btn" href="products.html">Browse products</a><a class="hk-btn hk-btn--secondary" href="contact.html">Contact us</a>' },
    expired: { pose: 'mrs-waist', title: 'Your session has expired', text: 'Sign in again to continue. The samples you chose are kept.', actions: signIn('Sign in again') },
    error: { pose: 'mr-question', title: 'We couldn’t verify your sample access', text: 'Please try again. Your selected samples are kept.', actions: '<button type="button" class="hk-btn" data-sk-access-retry>Try again</button><a class="hk-btn hk-btn--secondary" href="contact.html">Contact us</a>' },
  };
  let access = { state: 'signedout' };
  function renderGate() {
    const ok = access.state === 'ok';
    gate.hidden = ok; content.hidden = !ok;
    // D-380: access states replace the banner; the state's title becomes the page heading (one H1)
    $('[data-sk-banner]').hidden = !ok;
    $('[data-sk-bar]').hidden = true; document.body.classList.remove('has-sk-bar');
    if (ok) return true;
    const g = GATES[access.state] || GATES.signedout;
    // No catalogue, prices or account data on a restricted state (brief §8.1)
    gate.innerHTML = `${HK.giftmateHTML(g.pose, 'feature', { cls: 'hk-empty__giftmate', eager: true })}<h1 class="hk-empty__title hk-sk-gate__title">${g.title}</h1><p class="hk-empty__text">${g.text}</p>${g.sub ? `<p class="hk-empty__text hk-sk-gate__sub">${g.sub}</p>` : ''}<div class="hk-empty__actions">${g.actions}</div>${g.help ? `<p class="hk-help hk-sk-gate__help">${g.help}</p>` : ''}`;
    return false;
  }
  gate.addEventListener('click', (e) => { if (e.target.closest('[data-sk-access-retry]')) load(); });
  // Protected actions check the account again (it can change, e.g. a session expiring in another tab)
  function guard() {
    const a = S.account();
    if (a.state === 'ok') return true;
    access = a;
    HK.closeDialog('sk-sheet'); HK.closeDialog('sk-request-dialog'); HK.closeDialog('sk-opt-dialog');
    renderGate(); gate.scrollIntoView({ block: 'center' });
    return false;
  }

  /* ---------------------------------------------------------------- Catalogue */
  const grid = $('[data-sk-grid]');
  const stateBox = $('[data-sk-state]');
  const countEl = $('[data-sk-count]');
  const chips = $('[data-sk-filter]');
  const qInput = $('#sk-q');
  const clearBtn = $('[data-sk-clear]');
  const more = $('[data-sk-more]');
  const availBox = $('[data-sk-avail]');

  function skeleton() {
    stateBox.innerHTML = `<ul class="hk-sk-grid hk-sk-grid--loading" role="list" aria-hidden="true">${'<li class="hk-sk-skel"><span class="hk-skeleton hk-skeleton--media"></span><span class="hk-skeleton hk-skeleton--text"></span><span class="hk-skeleton hk-skeleton--text"></span></li>'.repeat(6)}</ul><p class="sr-only" role="status">Loading samples…</p>`;
  }
  function stateHTML(ic, title, text, actions = '') {
    return `<div class="hk-empty hk-sk-empty"><span class="hk-empty__icon" aria-hidden="true">${icon(ic, 'icon-32')}</span><p class="hk-empty__title">${title}</p><p class="hk-empty__text">${text}</p>${actions ? `<div class="hk-empty__actions">${actions}</div>` : ''}</div>`;
  }
  const matches = (o) => {
    if (cat && o.cat !== cat) return false;
    if (availOnly && !o.available) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return o.name.toLowerCase().includes(q) || o.sku.toLowerCase().includes(q);
  };

  // Categories as underline tabs with the number of eligible products in each (D-384), built from the eligible catalogue
  function renderChips() {
    const cats = [...new Set(odoo.map((o) => o.cat))];
    if (cat && !cats.includes(cat)) cat = '';
    const count = (c) => (c ? odoo.filter((o) => o.cat === c).length : odoo.length);
    chips.innerHTML = [['', 'All samples'], ...cats.map((c) => [c, catLabel(c)])]
      .map(([v, l]) => `<button type="button" class="hk-tab" role="tab" id="sk-tab-${esc(v || 'all')}" aria-selected="${v === cat}" aria-controls="sk-panel" tabindex="${v === cat ? 0 : -1}" data-sk-cat="${esc(v)}">${esc(l)} <span class="hk-tab__count"><span class="sr-only">(</span>${count(v)}<span class="sr-only"> ${count(v) === 1 ? 'product' : 'products'})</span></span></button>`).join('');
    chips.closest('.hk-sk-tabs').hidden = cats.length < 2;
    $('#sk-panel').setAttribute('aria-labelledby', `sk-tab-${cat || 'all'}`);
    // The availability filter only appears when something is unavailable
    availBox.hidden = !odoo.some((o) => !o.available);
  }

  // What a sample card's action shows (brief §10). The action is the shared HK.actionHTML 'sample' kind.
  function actionSpec(o) {
    const noteId = `sk-n-${o.sku.toLowerCase()}`;
    const n = units(o.sku);
    if (!o.available) return { kind: 'sample', disabled: true, label: 'Unavailable', note: 'Not available as a sample at the moment.', noteId };
    // Colour and size: a lightweight options dialog, never the product configurator
    if (needsOptions(o)) {
      if (n) {
        const lines = kit.filter((k) => k.sku === o.sku).map((k) => `${variantLabel(o, k.variant)} × ${k.qty}`).join('; ');
        return { kind: 'sample', label: 'Edit selection', note: `In your kit: ${lines}${room(o) ? '' : `. ${maxReached(o)}`}`, noteAlert: !room(o), noteId };
      }
      return { kind: 'sample', label: 'Choose options', note: `Choose colour and size. ${limitText(o)}`, noteId };
    }
    const pk = pick[o.sku] || singleVariant(o) || null;
    const cl = o.colours.length > 1 ? colourLabel(pk) : '';
    const who = `${o.name}${cl ? `, ${cl}` : ''}`;
    const others = kit.filter((k) => k.sku === o.sku && k.variant !== pk).map((k) => `${colourLabel(k.variant)} ${k.qty}`);
    const also = others.length ? ` · Also in your kit: ${others.join(', ')}` : '';
    const line = pk != null ? lineOf(o.sku, pk) : null;
    if (line) {
      const r = room(o, pk);
      return { kind: 'sample', qty: line.qty, max: line.qty + r, atMax: !r, noteId, noteAlert: !r,
        note: `${cl ? `${cl} · ` : ''}${r ? limitText(o) : maxReached(o)}${also}`,
        qtyLabel: `Sample quantity, ${who}`, incLabel: `Add one ${who}`, decLabel: line.qty === 1 ? `Remove ${who} from your sample kit` : `Remove one ${who}` };
    }
    if (pk == null) return { kind: 'sample', disabled: true, label: 'Choose colour', note: `Select a colour above. ${limitText(o)}${also}`, noteId };
    if (!(varOf(o, pk) || {}).available) return { kind: 'sample', disabled: true, label: 'Unavailable', note: `${cl} is not available as a sample.${also}`, noteId };
    if (!room(o, pk)) return { kind: 'sample', disabled: true, note: `${maxReached(o)}${also}`, noteAlert: true, noteId };
    return { kind: 'sample', note: `${cl ? `${cl} · ` : ''}${limitText(o)}${also}`, noteId };
  }
  function cardHTML(o) {
    const pk = pick[o.sku] || null;
    const colourAvail = (c) => o.variants.some((v) => v.colour === c && v.available);
    return HK.productCard({
      sku: o.sku, name: o.name, href: `product.html?sku=${encodeURIComponent(o.sku)}`, img: imgOf(o, pk || singleVariant(o)), badges: [],
      colours: o.colours.length > 1 ? o.colours.map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex, stock: colourAvail(c) ? undefined : 'out' })) : [],
      selected: pk,
      price: o.discount ? { type: 'promo', value: o.price, was: o.listPrice } : { type: 'fixed', value: o.price },
      stock: o.available ? 'in' : 'out', action: actionSpec(o), actionName: o.name,
    }, { variant: 'compact', id: `sk-${o.sku.toLowerCase()}`, wishlist: false, swatchMax: 12, swatchAttrs: `data-sk-sw="${esc(o.sku)}"`, cls: `${units(o.sku) ? 'is-in-kit' : ''}${o.sku === focusSku ? ' is-focus' : ''}` });
  }
  // Re-render a control area and put focus back on the same control (or the nearest one that still exists)
  function keepFocus(box, fn) {
    const a = document.activeElement;
    let sel = null;
    if (a && box.contains(a)) {
      const k = a.closest('[data-key]'); const scope = k ? `[data-key="${CSS.escape(k.dataset.key)}"] ` : '';
      if (a.matches('[data-sk-step], [data-sk-line-step]')) sel = `${scope}[${a.matches('[data-sk-step]') ? 'data-sk-step' : 'data-sk-line-step'}="${a.dataset.skStep || a.dataset.skLineStep}"]`;
      else if (a.matches('[data-sk-qty], [data-sk-line-qty]')) sel = `${scope}${a.matches('[data-sk-qty]') ? '[data-sk-qty]' : '[data-sk-line-qty]'}`;
      else if (a.matches('[data-sk-add]')) sel = '[data-sk-add]';
      else if (a.matches('[data-sk-line-edit]')) sel = `${scope}[data-sk-line-edit]`;
      else if (a.matches('[data-sk-cart], [data-sk-request]')) sel = a.matches('[data-sk-cart]') ? '[data-sk-cart]' : '[data-sk-request]';
    }
    fn();
    if (!sel) return;
    const t = $(sel, box) || $('[data-sk-qty], [data-sk-add]', box) || $('[data-sk-line-step="down"]', box) || $('[data-sk-sum-title]', box); // D-386: a removed line moves focus to the next line or the title
    if (t) { if (t === box && !box.hasAttribute('tabindex')) box.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  }
  function updateCard(sku) {
    const li = $(`.hk-shop-card[data-sku="${CSS.escape(sku)}"]`, grid); const o = optOf(sku);
    if (!li || !o) return;
    const wrap = $('.hk-shop-card__cta-wrap', li);
    keepFocus(wrap, () => { wrap.innerHTML = HK.actionHTML(actionSpec(o), o.name); });
    li.classList.toggle('is-in-kit', units(sku) > 0);
    const img = $('.hk-shop-card__img:not(.hk-shop-card__img--alt)', li);
    if (img && !needsOptions(o)) { const src = imgOf(o, pick[sku] || singleVariant(o)); if (!img.src.endsWith(src)) img.src = src; }
  }
  function renderGrid() {
    const list = odoo.filter(matches);
    const page = list.slice(0, shown);
    grid.innerHTML = page.map(cardHTML).join('');
    HK.init(grid);
    stateBox.innerHTML = '';
    if (!odoo.length) {
      stateBox.innerHTML = stateHTML('inventory_2', 'No samples available right now', 'Please check again later, or ask our sales team which products can be sampled.', '<button type="button" class="hk-btn hk-btn--secondary" data-sk-meeting>Book a meeting</button>');
    } else if (!list.length) {
      const where = cat ? ` in ${catLabel(cat)}` : '';
      const filtered = availOnly && !query;
      stateBox.innerHTML = stateHTML('search_off', query ? `No samples match “${esc(query)}”${where}` : filtered ? `No available samples${where}` : `No samples${where}`, query ? 'Check the spelling or search by SKU, for example HK91.' : 'Try another category or show unavailable samples too.', `${query ? '<button type="button" class="hk-btn hk-btn--secondary" data-sk-clear-search>Clear search</button>' : ''}${availOnly ? '<button type="button" class="hk-btn hk-btn--secondary" data-sk-avail-off>Show all availability</button>' : ''}${cat ? '<button type="button" class="hk-btn hk-btn--secondary" data-sk-all>Show all samples</button>' : ''}`);
    }
    const n = list.length;
    countEl.textContent = odoo.length ? `${plural(n, 'product', 'products')}${query ? ` for “${query}”` : ''}${cat ? ` in ${catLabel(cat)}` : ''}` : '';
    more.hidden = n <= shown;
    $('[data-sk-more-btn]').textContent = `Show more samples (${n - page.length} more)`;
  }

  function selectCat(b, focus) {
    cat = b.dataset.skCat; shown = PAGE_SIZE;
    $$('[data-sk-cat]', chips).forEach((x) => { const on = x === b; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
    $('#sk-panel').setAttribute('aria-labelledby', b.id);
    if (focus) b.focus();
    b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    renderGrid();
  }
  chips.addEventListener('click', (e) => { const b = e.target.closest('[data-sk-cat]'); if (b) selectCat(b, false); });
  // Arrow keys, Home and End move between tabs (RTL aware), as the shared tabs do
  chips.addEventListener('keydown', (e) => {
    const all = $$('[data-sk-cat]', chips); const i = all.indexOf(document.activeElement); if (i < 0) return;
    const rtl = getComputedStyle(chips).direction === 'rtl';
    const map = { [rtl ? 'ArrowLeft' : 'ArrowRight']: i + 1, [rtl ? 'ArrowRight' : 'ArrowLeft']: i - 1, Home: 0, End: all.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault(); selectCat(all[(map[e.key] + all.length) % all.length], true);
  });
  $('input', availBox).addEventListener('change', (e) => { availOnly = e.target.checked; shown = PAGE_SIZE; renderGrid(); });
  let qT;
  const runSearch = () => { query = qInput.value.trim(); clearBtn.hidden = !qInput.value; shown = PAGE_SIZE; renderGrid(); };
  qInput.addEventListener('input', () => { clearBtn.hidden = !qInput.value; clearTimeout(qT); qT = setTimeout(runSearch, 250); });
  $('[data-sk-search]').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(qT); runSearch(); });
  const clearSearch = () => { qInput.value = ''; runSearch(); qInput.focus(); };
  clearBtn.addEventListener('click', clearSearch);
  $('[data-sk-more-btn]').addEventListener('click', () => {
    const before = $$('.hk-shop-card', grid).length; shown += PAGE_SIZE; renderGrid();
    const first = $$('.hk-shop-card', grid)[before]; if (first) $('.hk-shop-card__name a', first).focus();
  });
  stateBox.addEventListener('click', (e) => {
    if (e.target.closest('[data-sk-clear-search]')) clearSearch();
    if (e.target.closest('[data-sk-all]')) { cat = ''; renderChips(); renderGrid(); }
    if (e.target.closest('[data-sk-avail-off]')) { availOnly = false; $('input', availBox).checked = false; renderGrid(); }
    if (e.target.closest('[data-sk-retry]')) load();
  });

  // Card controls (delegated). Swatch selection is handled by main.js first; we read the result.
  grid.addEventListener('click', (e) => {
    const li = e.target.closest('.hk-shop-card'); if (!li) return;
    const sku = li.dataset.sku; const o = optOf(sku); if (!o) return;
    if (e.target.closest('.hk-swatch')) { setTimeout(() => syncPick(li), 0); return; }
    const add = e.target.closest('[data-sk-add]');
    if (add) {
      if (needsOptions(o) && o.available) { if (guard()) openOptions(sku, add); return; }
      const pk = pick[sku] || singleVariant(o);
      if (add.getAttribute('aria-disabled') === 'true') {
        if (pk == null && o.available) { const sw = $('.hk-swatch[tabindex="0"]', li); if (sw) sw.focus(); announce('Choose a colour first.', true); }
        return;
      }
      if (!guard()) return;
      setQty(sku, pk, 1);
      HK.toast(`${o.name}${o.colours.length > 1 ? `, ${colourLabel(pk)}` : ''} added to your sample kit.`, { type: 'success' });
      return;
    }
    const st = e.target.closest('[data-sk-step]');
    const pk = pick[sku] || singleVariant(o);
    if (st && st.getAttribute('aria-disabled') !== 'true' && pk != null) {
      if (!guard()) return;
      const line = lineOf(sku, pk);
      setQty(sku, pk, (line ? line.qty : 0) + (st.dataset.skStep === 'up' ? 1 : -1));
    } else if (st) announce(maxReached(o), true);
  });
  grid.addEventListener('keyup', (e) => { const sw = e.target.closest('.hk-swatch'); if (sw && /Arrow|Enter| /.test(e.key)) syncPick(sw.closest('.hk-shop-card')); });
  grid.addEventListener('change', (e) => {
    const inp = e.target.closest('[data-sk-qty]'); if (!inp) return;
    const sku = inp.closest('.hk-shop-card').dataset.sku; const o = optOf(sku);
    setQty(sku, pick[sku] || singleVariant(o), inp.value);
  });
  function syncPick(li) {
    if (!li) return;
    const s = $('.hk-swatch[aria-checked="true"]', li); if (!s) return;
    const o = optOf(li.dataset.sku);
    if (o && needsOptions(o)) { if (guard()) openOptions(o.sku, $('[data-sk-add]', li), s.dataset.colour); return; } // colour on a sized product opens its options
    pick[li.dataset.sku] = s.dataset.colour;
    updateCard(li.dataset.sku);
  }

  /* ------------------------------------------------- Options dialog (§10.3, §11)
     Colour and size for one product, with quantities. Works on a draft: Confirm selection writes the draft
     to the kit, Cancel (or Escape) leaves the confirmed kit as it was. */
  const optDlg = $('#sk-opt-dialog');
  const optBody = $('[data-sk-opt-body]');
  let opt = null; // { sku, colour, draft: { variant: qty } }
  function openOptions(sku, opener, colour) {
    const o = optOf(sku); if (!o) return;
    const draft = {}; kit.filter((k) => k.sku === sku).forEach((k) => { draft[k.variant] = k.qty; });
    const firstAvail = (o.variants.find((v) => v.available) || o.variants[0]).colour;
    opt = { sku, colour: colour && o.colours.includes(colour) ? colour : (kit.find((k) => k.sku === sku) ? varOf(o, kit.find((k) => k.sku === sku).variant).colour : firstAvail), draft };
    renderOptions();
    optDlg.classList.toggle('hk-dialog--sheet', matchMedia('(max-width: 639px)').matches);
    HK.openDialog(optDlg, opener);
  }
  function renderOptions(focusSel) {
    const o = optOf(opt.sku); const d = opt.draft;
    const sum = Object.values(d).reduce((a, b) => a + b, 0);
    const colourAvail = (c) => o.variants.some((v) => v.colour === c && v.available);
    const rows = o.variants.filter((v) => (v.colour || null) === (opt.colour || null)).map((v) => {
      const q = d[v.id] || 0; const r = room(o, v.id, d); const id = `sk-opt-${v.id.replace(/[^a-z0-9]/gi, '-')}`;
      const who = `${o.name}, ${variantLabel(o, v.id)}`;
      return `<li class="hk-sk-opt__row${v.available ? '' : ' is-unavailable'}" data-opt="${esc(v.id)}">
        <span class="hk-sk-opt__size" id="${id}-l">${esc(sizeLabel(v.size) || colourLabel(v.colour))}</span>
        ${v.available ? `<div class="hk-stepper hk-sk-opt__stepper"><button type="button" class="hk-stepper__btn" data-opt-step="down" aria-label="Remove one ${esc(who)}"${q ? '' : ' aria-disabled="true"'}>${icon('remove', 'icon-20')}</button><input class="hk-stepper__input" type="number" inputmode="numeric" min="0" max="${q + r}" value="${q}" aria-label="Sample quantity, ${esc(who)}" data-opt-qty><button type="button" class="hk-stepper__btn" data-opt-step="up" aria-label="Add one ${esc(who)}"${r ? '' : ' aria-disabled="true"'}>${icon('add', 'icon-20')}</button></div>` : `<span class="hk-sk-opt__na">${icon('block', 'icon-20')}Unavailable</span>`}
      </li>`;
    }).join('');
    const chosen = Object.entries(d).filter(([, q]) => q > 0).map(([v, q]) => `${esc(variantLabel(o, v))} × ${q}`).join(' · ');
    const left = room(o, null, d);
    optBody.innerHTML = `<div class="hk-sk-opt__product"><img src="${imgOf(o, opt.colour)}" alt="" width="72" height="72"><div><p class="hk-sk-opt__name">${esc(o.name)}</p><p class="hk-sk-opt__meta"><span class="sr-only">Product code </span>${esc(o.sku)} · Unbranded sample</p><p class="hk-sk-opt__meta">${o.discount ? `<s>${aed(o.listPrice)}</s> ` : ''}${aed(o.price)} each</p></div></div>
      ${o.colours.length > 1 ? `<div class="hk-sk-opt__group"><p class="hk-sk-opt__legend" id="sk-opt-colour-l">Colour: <strong>${esc(colourLabel(opt.colour))}</strong></p>${HK.swatchesHTML(o.colours.map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex, stock: colourAvail(c) ? undefined : 'out' })), { label: `Colour for ${o.name}`, selected: opt.colour, attrs: 'data-opt-swatches' })}</div>` : ''}
      <div class="hk-sk-opt__group"><p class="hk-sk-opt__legend" id="sk-opt-size-l">${o.sizes.length ? 'Sizes and quantities' : 'Quantity'}</p><ul class="hk-sk-opt__rows" role="list" aria-labelledby="sk-opt-size-l">${rows}</ul></div>
      <p class="hk-help hk-sk-opt__room${left ? '' : ' is-alert'}" aria-live="polite">${left ? `${limitText(o)}. You can add ${plural(left, 'more sample', 'more samples')} of this product.` : maxReached(o)}</p>
      ${chosen ? `<p class="hk-sk-opt__chosen"><span class="hk-text-secondary">Your selection:</span> ${chosen}</p>` : ''}`;
    $('[data-sk-opt-total]').innerHTML = `<span>${plural(sum, 'sample', 'samples')}</span><strong>${aed(o.price * sum)}</strong>`;
    HK.init(optBody);
    if (focusSel) { const t = $(focusSel, optBody); if (t) t.focus(); }
  }
  optBody.addEventListener('click', (e) => {
    if (!opt) return;
    const sw = e.target.closest('.hk-swatch');
    if (sw) { setTimeout(() => { const s = $('.hk-swatch[aria-checked="true"]', optBody); if (s && s.dataset.colour !== opt.colour) { opt.colour = s.dataset.colour; renderOptions(`.hk-swatch[data-colour="${CSS.escape(opt.colour)}"]`); } }, 0); return; }
    const st = e.target.closest('[data-opt-step]'); if (!st) return;
    const v = st.closest('[data-opt]').dataset.opt;
    if (st.getAttribute('aria-disabled') === 'true') { if (st.dataset.optStep === 'up') announce(maxReached(optOf(opt.sku)), true); return; }
    opt.draft[v] = Math.max(0, (opt.draft[v] || 0) + (st.dataset.optStep === 'up' ? 1 : -1));
    renderOptions(`[data-opt="${CSS.escape(v)}"] [data-opt-step="${st.dataset.optStep}"]`);
  });
  optBody.addEventListener('keyup', (e) => { if (e.target.closest('.hk-swatch') && /Arrow/.test(e.key)) { const s = $('.hk-swatch[aria-checked="true"]', optBody); if (s && opt && s.dataset.colour !== opt.colour) { opt.colour = s.dataset.colour; renderOptions(`.hk-swatch[data-colour="${CSS.escape(opt.colour)}"]`); } } });
  optBody.addEventListener('change', (e) => {
    const inp = e.target.closest('[data-opt-qty]'); if (!inp || !opt) return;
    const v = inp.closest('[data-opt]').dataset.opt; const o = optOf(opt.sku);
    const want = Math.max(0, Math.round(Number(inp.value)) || 0); const cur = opt.draft[v] || 0;
    opt.draft[v] = Math.min(want, cur + room(o, v, opt.draft));
    if (opt.draft[v] < want) announce(maxReached(o), true);
    renderOptions(`[data-opt="${CSS.escape(v)}"] [data-opt-qty]`);
  });
  $('[data-sk-opt-confirm]').addEventListener('click', () => {
    if (!opt || !guard()) return;
    const o = optOf(opt.sku);
    const before = kit.filter((k) => k.sku === opt.sku).length;
    const fromCart = kit.filter((k) => k.sku === opt.sku && k.fromCart).map((k) => k.fromCart); // an edited cart line keeps its link
    kit = kit.filter((k) => k.sku !== opt.sku);
    o.variants.forEach((v) => { const q = opt.draft[v.id] || 0; if (q > 0) kit.push({ sku: o.sku, variant: v.id, qty: q, ...(fromCart.length ? { fromCart: fromCart.shift() } : {}) }); });
    const n = units(o.sku);
    notice = null; saveKit(); refresh(o.sku);
    HK.closeDialog(optDlg);
    HK.toast(n ? `${o.name}: ${plural(n, 'sample', 'samples')} in your kit.` : `${o.name} removed from your sample kit.`, { type: n || !before ? 'success' : 'info' });
    opt = null;
  });
  optDlg.addEventListener('close', () => { opt = null; }); // Cancel, Escape or close: the confirmed kit is unchanged

  /* -------------------------------------------------------- Kit summary (x2) */
  const sums = $$('[data-sk-sum]');
  function noticeHTML() {
    if (!notice) return '';
    return `<div class="hk-alert${notice.type === 'info' ? '' : ` hk-alert--${notice.type}`} hk-sk-notice" role="${notice.type === 'warning' ? 'alert' : 'status'}" tabindex="-1" data-sk-notice>${icon(notice.type === 'success' ? 'check_circle' : notice.type === 'info' ? 'edit' : 'error')}<div class="hk-alert__body"><p class="hk-alert__title">${esc(notice.title)}</p>${notice.lines.length ? `<ul>${notice.lines.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${notice.actions ? `<div class="hk-sk-notice__actions">${notice.actions}</div>` : ''}</div></div>`;
  }
  function summaryHTML(where) {
    const n = totalUnits(); const products = productCount();
    const head = where === 'aside' ? `<div class="hk-sk-sum__head"><div class="hk-sk-sum__heading"><h2 class="hk-order-sum__title" id="sk-sum-title" tabindex="-1" data-sk-sum-title>Your sample kit<span class="sr-only">, ${plural(n, 'sample', 'samples')}</span></h2>${n ? `<p class="hk-sk-sum__meta">${countText(products, n)}</p>` : ''}</div><span class="hk-badge hk-sk-sum__count" aria-hidden="true">${n}</span></div>` : `<p class="${n ? 'hk-sk-sum__meta hk-sk-sum__meta--sheet' : 'sr-only'}" tabindex="-1" data-sk-sum-title>${countText(products, n)}</p>`;
    const issueBox = issues.length ? `<div class="hk-alert hk-alert--warning hk-sk-issues" role="alert">${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">Check your sample kit</p><ul>${issues.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></div>` : '';
    if (n && !odoo.length) return `${head}<p class="hk-sk-sum__empty">${plural(n, 'sample is', 'samples are')} kept. They appear here once the sample catalogue loads.</p>${actionsHTML(true)}`;
    // Empty kit (D-385, D-391): Mrs Giftmate (level 2, D-378) with one line of guidance; the actions stay, disabled
    if (!n) return `${head}${noticeHTML()}${issueBox}<div class="hk-sk-start">${HK.giftmateHTML('mrs-waist', 'support')}<div class="hk-sk-start__body"><p class="hk-sk-start__title">Let’s build your sample kit</p><p class="hk-sk-start__text">Select products to try before placing a bulk order.</p></div></div>${actionsHTML(true)}`;
    const lines = kit.map((k) => {
      const o = optOf(k.sku); if (!o) return '';
      const vl = variantLabel(o, k.variant); const v = varOf(o, k.variant) || {};
      const who = `${o.name}${vl ? `, ${vl}` : ''}`;
      const id = `${where}-${k.sku}-${k.variant || 'x'}`.toLowerCase().replace(/[^a-z0-9-]/g, '-'); const r = room(o, k.variant);
      // D-386 compact line: image · name, code and variant, limit · price over a small stepper (down becomes delete at 1)
      return `<li class="hk-sk-line" data-key="${esc(keyOf(k))}" aria-labelledby="${id}-n">
        <img class="hk-sk-line__img" src="${imgOf(o, k.variant)}" alt="" width="56" height="56" loading="lazy" decoding="async">
        <div class="hk-sk-line__info">
          <p class="hk-sk-line__name" id="${id}-n">${esc(o.name)}</p>
          <p class="hk-sk-line__meta"><span class="sr-only">Product code </span>${esc(o.sku)}${o.colours.length > 1 && v.colour ? ` · ${HK.swatchDot(v.colour)}${esc(colourLabel(v.colour))}` : ''}${v.size ? ` · Size ${esc(sizeLabel(v.size))}` : ''}${k.fromCart ? ' · <span class="hk-badge hk-badge--brand">From your cart</span>' : ''}</p>
          <p class="hk-help hk-sk-line__help${r ? '' : ' is-alert'}" id="${id}-h">${r ? limitText(o) : maxReached(o)} · ${o.discount ? `<s>${aed(o.listPrice)}</s> ` : ''}${aed(o.price)} each</p>
          ${needsOptions(o) ? `<button type="button" class="hk-link hk-link--btn hk-sk-line__edit" data-sk-line-edit aria-haspopup="dialog">Edit<span class="sr-only"> ${esc(who)}</span></button>` : ''}
        </div>
        <div class="hk-sk-line__side">
          <span class="hk-sk-line__price">${aed(o.price * k.qty)}</span>
          <div class="hk-stepper hk-sk-line__stepper">
            <button type="button" class="hk-stepper__btn" data-sk-line-step="down" aria-label="${k.qty === 1 ? `Remove ${esc(who)} from your sample kit` : `Remove one ${esc(who)}`}">${icon(k.qty === 1 ? 'delete' : 'remove', 'icon-20')}</button>
            <input class="hk-stepper__input" type="number" inputmode="numeric" min="0" max="${k.qty + r}" value="${k.qty}" aria-label="Sample quantity, ${esc(who)}" aria-describedby="${id}-h" data-sk-line-qty>
            <button type="button" class="hk-stepper__btn" data-sk-line-step="up" aria-label="Add one ${esc(who)}"${r ? '' : ' aria-disabled="true"'}>${icon('add', 'icon-20')}</button>
          </div>
        </div>
      </li>`;
    }).join('');
    const disc = listSubtotal() - subtotal();
    const tax = PRICING.taxIncluded ? `, including ${PRICING.taxLabel}` : ', excluding VAT';
    return `${head}${noticeHTML()}${issueBox}<ul class="hk-sk-lines" role="list">${lines}</ul>
      <div class="hk-sk-sum__foot">
        <dl class="hk-sk-sum__total">
          ${disc > 0.004 ? `<div class="hk-sk-sum__row"><dt>Samples at list price</dt><dd>${aed(listSubtotal())}</dd></div><div class="hk-sk-sum__row"><dt>Sample discount</dt><dd>−${aed(disc)}</dd></div>` : ''}
          <div class="hk-cost__total"><dt>Samples subtotal<small>${plural(n, 'sample', 'samples')}${tax}</small></dt><dd>${aed(subtotal())}</dd></div>
          <div class="hk-sk-sum__row"><dt>Delivery</dt><dd>${PRICING.delivery == null ? 'Calculated at checkout' : aed(PRICING.delivery)}</dd></div>
        </dl>
        <p class="hk-order-sum__note">If you request samples instead, final pricing and delivery will be confirmed by our sales team.</p>
        ${actionsHTML(false)}
      </div>`;
  }
  function actionsHTML(empty) {
    const dis = empty ? ' aria-disabled="true"' : '';
    return `<div class="hk-sk-actions">
      <button type="button" class="hk-btn hk-btn--accent hk-btn--lg hk-btn--block" data-sk-cart${dis}>${icon('add_shopping_cart')}<span>Add samples to cart</span></button>
      <button type="button" class="hk-btn hk-btn--secondary hk-btn--block" data-sk-request aria-haspopup="dialog"${dis}>${icon('send')}<span>Request samples</span></button>
      <p class="hk-field-msg hk-field-msg--error" data-sk-act-err role="alert" hidden></p>
      ${empty ? '' : `<p class="hk-sk-assist"><a class="hk-link--editorial" href="${esc(HK.waHref('Hello HAK Plus, I need help choosing product samples.'))}" target="_blank" rel="noopener">Need help choosing samples?<span class="sr-only"> Chat with our sales team on WhatsApp (opens in a new tab)</span>${icon('arrow_forward', 'icon-dir')}</a></p>`}
    </div>`;
  }
  function renderSummaries() {
    sums.forEach((box) => keepFocus(box, () => { box.innerHTML = summaryHTML(box.dataset.skSum); }));
    const n = totalUnits();
    $('#sk-sheet-title').innerHTML = `Your sample kit<span class="sr-only">, ${plural(n, 'sample', 'samples')}</span> <span class="hk-badge hk-sk-sum__count" aria-hidden="true">${n}</span>`;
    $('[data-sk-bar-count]').textContent = n ? plural(n, 'sample', 'samples') : 'Your sample kit is empty';
    $('[data-sk-bar-total]').textContent = n ? aed(subtotal()) : '';
  }
  function refresh(changedSku) {
    renderSummaries();
    if (changedSku && !RULES.kitMax) updateCard(changedSku); else $$('.hk-shop-card', grid).forEach((li) => updateCard(li.dataset.sku));
    const n = totalUnits();
    announce(n ? `Sample kit: ${countText(productCount(), n)}, ${aed(subtotal())}.` : 'Your sample kit is empty.');
  }
  // Summary controls (aside and sheet)
  sums.forEach((box) => {
    box.addEventListener('click', (e) => {
      const li = e.target.closest('[data-key]');
      if (li) {
        const i = li.dataset.key.indexOf('|'); const sku = li.dataset.key.slice(0, i); const variant = li.dataset.key.slice(i + 1); const line = lineOf(sku, variant);
        const st = e.target.closest('[data-sk-line-step]');
        if (st) {
          if (st.getAttribute('aria-disabled') === 'true') { announce(maxReached(optOf(sku)), true); return; }
          if (!guard()) return;
          setQty(sku, variant, line.qty + (st.dataset.skLineStep === 'up' ? 1 : -1)); return;
        }
        if (e.target.closest('[data-sk-line-edit]')) { if (guard()) { HK.closeDialog('sk-sheet'); openOptions(sku, $(`[data-key="${CSS.escape(li.dataset.key)}"] [data-sk-line-edit]`, $('[data-sk-sum="aside"]')) || $('[data-sk-open-sheet]'), (varOf(optOf(sku), variant) || {}).colour); } return; }
      }
      if (e.target.closest('[data-sk-notice-close]')) { notice = null; renderSummaries(); const t = $('[data-sk-sum-title]', box); if (t) t.focus(); return; }
      if (e.target.closest('[data-sk-cart]')) addToCart(e.target.closest('[data-sk-cart]'));
      if (e.target.closest('[data-sk-request]')) openRequest(e.target.closest('[data-sk-request]'));
    });
    box.addEventListener('change', (e) => {
      const inp = e.target.closest('[data-sk-line-qty]'); if (!inp) return;
      const key = inp.closest('[data-key]').dataset.key; const i = key.indexOf('|');
      setQty(key.slice(0, i), key.slice(i + 1), inp.value);
    });
  });
  $('[data-sk-open-sheet]').addEventListener('click', (e) => HK.openDialog('sk-sheet', e.currentTarget));

  /* --------------------------------------------- Revalidation before an action */
  // Fetches the (simulated) Odoo data again and corrects the kit: removes products no longer eligible or available,
  // lowers quantities above a changed maximum, notes price changes so the customer can review them before continuing.
  // Production must repeat these checks server-side.
  async function revalidate() {
    let a;
    try { a = await S.checkAccess(); } catch (err) { return { ok: false, reason: 'network' }; }
    if (a.state !== 'ok') return { ok: false, reason: 'account' };
    let fresh;
    try { fresh = await S.fetchCatalogue(); } catch (err) { return { ok: false, reason: 'network' }; }
    const found = [];
    const oldOdoo = odoo;
    kit = kit.filter((k) => {
      const o = fresh.find((x) => x.sku === k.sku); const was = oldOdoo.find((x) => x.sku === k.sku) || {}; const name = was.name || k.sku;
      if (!o) { found.push(`${name} is no longer available as a sample and was removed.`); return false; }
      const v = varOf(o, k.variant);
      if (!o.available || !v || !v.available) { const vl = variantLabel(o, k.variant); found.push(`${name}${vl ? `, ${vl},` : ''} is no longer available and was removed.`); return false; }
      return true;
    });
    odoo = fresh;
    [...new Set(kit.map((k) => k.sku))].forEach((sku) => {
      const o = optOf(sku);
      let cut = false;
      for (let i = kit.length - 1; i >= 0; i -= 1) {
        const k = kit[i]; if (k.sku !== sku) continue;
        const others = kit.reduce((s, x) => s + (x !== k ? x.qty : 0), 0);
        const prod = units(sku) - k.qty;
        let cap = k.qty;
        if (RULES.maxScope === 'product') cap = Math.min(cap, o.max - prod);
        if (o.variantMax) cap = Math.min(cap, o.variantMax);
        if (RULES.kitMax) cap = Math.min(cap, RULES.kitMax - others);
        if (cap < k.qty) { k.qty = Math.max(0, cap); cut = true; }
      }
      kit = kit.filter((k) => k.qty > 0);
      if (cut) found.push(`${o.name}: the sample maximum changed (${limitText(o).toLowerCase()}), so the quantity was reduced.`);
      const was = oldOdoo.find((x) => x.sku === sku);
      if (was && was.price !== o.price) found.push(`${o.name}: the price is now ${aed(o.price)} each (was ${aed(was.price)}).`);
    });
    saveKit();
    if (found.length) { issues = found; renderChips(); renderGrid(); refresh(); return { ok: false, reason: 'changed' }; }
    issues = []; return { ok: true };
  }
  const actErr = (msg) => $$('[data-sk-act-err]').forEach((m) => { m.hidden = !msg; m.innerHTML = msg ? `${icon('error')}<span>${esc(msg)}</span>` : ''; });

  /* ------------------------------------------------------------ Add to cart (§16) */
  let busy = false;
  const linesOut = (list) => list.map((k) => { const o = optOf(k.sku); const v = varOf(o, k.variant) || {}; return { sku: k.sku, variant: k.variant || null, colour: v.colour || null, size: v.size || null, variantSku: v.sku || k.sku, qty: k.qty, max: o.max, variantMax: o.variantMax || null, maxScope: RULES.maxScope, replaces: k.fromCart || null, unitPrice: o.price, listPrice: o.listPrice, discount: o.discount, sampleKit: true, branding: null }; });
  async function addToCart(btn) {
    if (busy || !kit.length || btn.getAttribute('aria-disabled') === 'true') return;
    if (!guard()) return;
    busy = true; actErr(''); notice = null; HK.setLoading(btn, true);
    const stop = (msg) => { busy = false; HK.setLoading(btn, false); if (msg) actErr(msg); };
    const res = await revalidate();
    if (!res.ok) {
      if (res.reason === 'account') { stop(); access = S.account(); guard(); return; }
      stop(res.reason === 'network' ? 'We couldn’t check your samples. Please try again.' : 'Review the changes to your sample kit, then try again.');
      return;
    }
    // Mixed carts (§5.2, §17.4): when HAK does not allow samples with other products, nothing is removed from either
    if (!RULES.mixedCart && cartRegular().length) {
      stop();
      notice = { type: 'warning', title: 'Samples can’t be ordered with other products', lines: [`Your cart has ${plural(cartRegular().length, 'other product', 'other products')}. Check them out first, or send a sample request instead. Nothing has been removed.`], actions: '<a class="hk-btn hk-btn--secondary hk-btn--sm" href="cart.html">Go to cart</a><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-sk-request>Request samples</button>' };
      renderSummaries(); focusNotice(); return;
    }
    // Samples already in the cart count towards each product's maximum (and towards an order maximum when set)
    const over = [...new Set(kit.map((k) => k.sku))].filter((sku) => RULES.maxScope === 'product' && units(sku) + cartSampleUnits(sku) > optOf(sku).max);
    const orderOver = RULES.orderMax && totalUnits() + cartSamples().reduce((s, l) => s + Number(l.qty), 0) > RULES.orderMax;
    if (over.length || orderOver) {
      stop('Some quantities are more than you can add. Adjust them and try again.');
      issues = over.map((sku) => { const inCart = cartSampleUnits(sku); const r = Math.max(0, optOf(sku).max - inCart); return `${optOf(sku).name}: you already have ${inCart} in your cart. ${r ? `You can add ${r} more.` : 'The maximum is reached.'}`; });
      if (orderOver) issues.push(`An order can include up to ${RULES.orderMax} samples, including samples already in your cart.`);
      renderSummaries(); return;
    }
    const lines = linesOut(kit);
    const checked = await S.validateForCart(lines);
    const out = checked.added.length && window.HKCart ? window.HKCart.addSamples(checked.added) : { ok: !checked.added.length };
    if (!out.ok || (!checked.added.length && checked.failed.length)) { stop('We couldn’t add your samples to the cart. Your selection is kept. Please try again.'); return; }
    // Clear only what reached the cart; failed lines stay in the kit for another try
    const done = (l) => checked.added.some((a) => a.sku === l.sku && (a.variant || '') === (l.variant || ''));
    const added = kit.filter(done); kit = kit.filter((l) => !done(l));
    const addedUnits = added.reduce((s, l) => s + l.qty, 0); const addedValue = added.reduce((s, l) => s + optOf(l.sku).price * l.qty, 0);
    const summary = `${countText(new Set(added.map((l) => l.sku)).size, addedUnits)} · ${aed(addedValue)}`;
    notice = checked.failed.length
      ? { type: 'warning', title: 'Some samples were added to your cart', lines: [`Added: ${summary}.`, ...checked.failed.map((f) => `${optOf(f.sku).name}${variantLabel(optOf(f.sku), f.variant) ? `, ${variantLabel(optOf(f.sku), f.variant)}` : ''}: ${f.reason}`)], actions: '<a class="hk-btn hk-btn--secondary hk-btn--sm" href="cart.html">View cart</a>' }
      : { type: 'success', title: 'Samples added to your cart', lines: [summary], actions: '<a class="hk-btn hk-btn--sm" href="cart.html">View cart</a><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-sk-notice-close>Continue browsing</button>' };
    issues = []; saveKit(); busy = false; HK.setLoading(btn, false);
    refresh(); focusNotice();
    HK.toast(checked.failed.length ? 'Some samples were added to your cart.' : `Samples added to your cart: ${summary}.`, { type: checked.failed.length ? 'warning' : 'success' });
    if (window.HK.commerce && HK.commerce.syncBadge) HK.commerce.syncBadge();
  }
  function focusNotice() {
    const box = $('[data-sk-sum="aside"]').offsetParent ? $('[data-sk-sum="aside"]') : null;
    if (!box) { HK.openDialog('sk-sheet', $('[data-sk-open-sheet]')); }
    const n = $('[data-sk-notice]', box || $('[data-sk-sum="sheet"]')); if (n) n.focus();
  }

  /* -------------------------------------------------------- Request samples (§14) */
  const dlg = $('#sk-request-dialog');
  const form = $('#sk-form');
  const reqErr = $('[data-sk-req-error]');
  const submitBtn = $('[data-sk-req-submit]');
  // Giftmates in the request dialog (D-378): Mr on the phone beside the intro (level 1, sales assistance),
  // Mr at his computer on success (level 3: the enquiry is with Sales; nothing ordered, packed or sent)
  $('[data-sk-req-figure]').innerHTML = HK.giftmateHTML('mr-phone-portrait', 'mini'); // D-382: 40 px portrait from the approved phone pose
  $('[data-sk-done-figure]').innerHTML = HK.giftmateHTML('mr-computer', 'feature');
  const view = (v) => { $$('[data-sk-req-view]', dlg).forEach((el) => { el.hidden = el.dataset.skReqView !== v; }); dlg.setAttribute('aria-labelledby', v === 'done' ? 'sk-req-done-title' : 'sk-req-title'); };
  /* Selected samples (D-379): read-only and collapsible. A short list (up to 3 lines) opens by default when the
     window has room; longer lists and phones start collapsed. The list scrolls on its own only past 6 lines. */
  const toggle = $('[data-sk-req-toggle]');
  const setSummary = (open) => { HK.setDisclosure(toggle, open); $('[data-sk-req-toggle-label]').textContent = open ? 'Hide' : 'Show'; };
  toggle.addEventListener('click', () => setSummary(toggle.getAttribute('aria-expanded') !== 'true'));
  function fillRequest() {
    $('[data-sk-req-meta]').textContent = countText(productCount(), totalUnits());
    const list = $('[data-sk-req-items]');
    list.innerHTML = kit.map((k) => {
      const o = optOf(k.sku); const vl = variantLabel(o, k.variant);
      return `<li><img src="${imgOf(o, k.variant)}" alt="" width="48" height="48" loading="lazy"><div><strong>${esc(o.name)}</strong><span>${esc(o.sku)}${vl ? ` · ${esc(vl)}` : ''}</span><span>${plural(k.qty, 'piece', 'pieces')} × ${aed(o.price)}</span></div><span class="hk-sum-items__amt">${aed(o.price * k.qty)}</span></li>`;
    }).join('');
    list.classList.toggle('is-long', kit.length > 6);
    if (kit.length > 6) { list.setAttribute('tabindex', '0'); list.setAttribute('aria-label', `Selected samples, ${kit.length} lines`); } else { list.removeAttribute('tabindex'); list.removeAttribute('aria-label'); }
    $('[data-sk-req-total]').textContent = aed(subtotal()); // same figure as the kit summary
    $('[data-sk-req-tax]').textContent = `${PRICING.taxIncluded ? `Including ${PRICING.taxLabel}. ` : 'Excluding VAT. '}Final pricing and delivery will be confirmed by our sales team.`;
  }

  /* Contact details (D-379): reviewed from the account; Edit (or missing / invalid details) shows the four approved
     fields, prefilled. Changes apply to this request only; the account and its company are never updated from here. */
  const FIELDS = [['sk-name', 'name', 'Full name'], ['sk-company', 'company', 'Company name'], ['sk-email', 'email', 'Email address'], ['sk-phone', 'phone', 'Phone number']];
  const fieldsBox = $('[data-sk-contact-fields]');
  const review = $('[data-sk-contact-review]');
  const editBtn = $('[data-sk-contact-edit]');
  const contactValid = () => FIELDS.every(([id]) => $(`#${id}`).checkValidity());
  function renderReview() {
    review.innerHTML = FIELDS.map(([id, , label]) => `<div><dt>${label}</dt><dd>${esc($(`#${id}`).value.trim()) || '<span class="hk-text-secondary">Not provided</span>'}</dd></div>`).join('');
  }
  function setEditing(on, focus) {
    fieldsBox.hidden = !on; review.hidden = on; editBtn.hidden = on; editBtn.setAttribute('aria-expanded', String(on));
    if (!on) renderReview();
    if (on && focus) { const f = FIELDS.map(([id]) => $(`#${id}`)).find((x) => !x.checkValidity()) || $('#sk-name'); f.focus(); }
  }
  editBtn.addEventListener('click', () => setEditing(true, true));
  // Review mode hides the fields, and the shared validation checks visible fields only: show them first if any is missing or invalid
  form.addEventListener('submit', () => { if (fieldsBox.hidden && !contactValid()) setEditing(true); }, true);

  function openRequest(btn) {
    if (!kit.length || btn.getAttribute('aria-disabled') === 'true') return;
    if (!guard()) return;
    actErr('');
    const opener = $('[data-sk-request]', $('[data-sk-sum="aside"]'));
    HK.closeDialog('sk-sheet');
    view('form'); reqErr.hidden = true; $('[data-hk-form-summary]', form).hidden = true; fillRequest();
    // Prefill from the account; keep anything the customer already typed for this request
    const c = S.account().contact || {};
    const contact = raw.get('hk-proto-missing') === '1' ? { ...c, phone: '' } : c;
    FIELDS.forEach(([id, key]) => { const f = $(`#${id}`); if (!f.value && contact[key]) f.value = contact[key]; });
    const ok = contactValid();
    setEditing(!ok);
    $('[data-sk-prefill-note]').textContent = ok ? 'Changes apply to this request only. Your account details stay the same.' : 'Some details are missing from your account. Add them to send your request. Your account details stay the same.';
    const roomy = matchMedia('(min-width: 640px) and (min-height: 700px)').matches;
    setSummary(kit.length <= 3 && roomy);
    dlg.classList.toggle('hk-dialog--sheet', matchMedia('(max-width: 639px)').matches);
    HK.openDialog(dlg, opener && opener.offsetParent ? opener : $('[data-sk-open-sheet]'));
    $('.hk-dialog__body', dlg).scrollTop = 0;
  }
  // The same kit and contact details always produce the same key, so a retry never creates a second enquiry
  const idemKey = (p) => { const s = JSON.stringify([p.customerId, p.lines.map((l) => [l.sku, l.variant, l.qty]), p.contact]); let h = 0; for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) | 0; return `sk-${(h >>> 0).toString(36)}`; };
  let sending = false;
  form.addEventListener('hk:valid', async () => {
    if (sending) return; // one request at a time: no duplicates from double clicks
    sending = true; reqErr.hidden = true;
    HK.setLoading(submitBtn, true); submitBtn.disabled = true;
    announce('Sending your sample request…', true);
    const done = () => { sending = false; HK.setLoading(submitBtn, false); submitBtn.disabled = false; };
    const res = await revalidate();
    if (!res.ok || !kit.length) {
      done();
      if (res.reason === 'account') { access = S.account(); guard(); return; }
      fillRequest(); if (res.reason === 'changed') setSummary(true); // show what changed
      showReqError(res.reason === 'network' ? 'We couldn’t check your samples. Please try again.' : (kit.length ? 'Your sample kit changed. Check the samples and prices below, then send the request again.' : 'Your sample kit is now empty. Close this window and choose your samples again.'));
      return;
    }
    const a = S.account(); const fd = new FormData(form);
    const payload = {
      source: 'website / sample kit', kind: 'enquiry', sampleKit: true, customerId: a.customerId, companyId: a.companyId || null, accountType: a.type,
      contact: { name: fd.get('name'), company: fd.get('company'), email: fd.get('email'), phone: fd.get('phone') },
      lines: linesOut(kit), subtotal: subtotal(), currency: PRICING.currency, taxIncluded: PRICING.taxIncluded,
    };
    payload.idempotencyKey = idemKey(payload);
    let out;
    try { out = await S.submitRequest(payload); } catch (err) { out = { ok: false }; }
    done();
    if (!out.ok) { showReqError('We couldn’t send your sample request. Your samples and details are kept. Please try again.'); return; }
    // Confirmation only after a successful response (§15). The reference is shown only when Odoo returns one.
    const products = productCount(); const n = totalUnits();
    $('[data-sk-done-ref]').innerHTML = `${out.reference ? `<div${out.simulated ? ' data-proto' : ''}><dt>Request reference</dt><dd>${esc(out.reference)}</dd></div>` : ''}<div><dt>Samples</dt><dd>${countText(products, n)}</dd></div><div><dt>We’ll contact</dt><dd>${esc(payload.contact.email)}</dd></div>`;
    kit = []; issues = []; notice = null; saveKit(); refresh();
    view('done'); $('#sk-req-done-title').focus();
    renderPayloads();
  });
  function showReqError(msg) {
    reqErr.innerHTML = `${icon('error')}<div class="hk-alert__body"><p>${esc(msg)}</p></div>`;
    reqErr.hidden = false; reqErr.focus();
  }
  dlg.addEventListener('close', () => { if (!$('[data-sk-req-view="done"]', dlg).hidden) { view('form'); const t = $('[data-sk-sum-title]', $('[data-sk-sum="aside"]')); if (t && t.offsetParent) t.focus(); } });

  /* ---------------------------------------------------------- Book a meeting */
  // Independent of the kit: opening it never clears or changes the selection
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sk-meeting]'); if (!b) return;
    if (BOOKING_URL) window.open(BOOKING_URL, '_blank', 'noopener');
    else HK.openDialog('meeting-dialog', b);
  });

  /* ------------------------------------------------- Product context (§7.4) */
  // ?sku=… (&colour=…) from a product page or a sign-in return: the product is shown and highlighted, never added
  function applyContext() {
    // Edit from the cart (?edit=line id): the cart line is loaded into the kit; the cart changes only when the
    // customer adds the kit to the cart again (that line is then replaced, never duplicated)
    const editId = params.get('edit');
    if (editId && window.HKCart && HKCart.sampleLine) {
      const l = HKCart.sampleLine(editId); const o = l ? optOf(l.sku) : null;
      const variant = l ? [l.colour, l.size].filter(Boolean).join('/') : '';
      if (l && o && varOf(o, variant) && !kit.some((k) => k.fromCart === editId)) {
        kit = kit.filter((k) => !(k.sku === l.sku && k.variant === variant)); // the edited sample is not added twice
        kit.push({ sku: l.sku, variant, qty: Number(l.qty), fromCart: editId }); saveKit();
      }
      if (l && o) {
        notice = { type: 'info', title: 'Editing a sample from your cart', lines: ['Change it here, then select Add samples to cart to update your cart. Your cart stays as it is until then.'], actions: '<a class="hk-btn hk-btn--secondary hk-btn--sm" href="cart.html">Back to cart</a>' };
        params.set('sku', l.sku); if (l.colour) params.set('colour', l.colour);
        renderSummaries();
      } else if (editId) { issues = [...issues, 'That sample is no longer in your cart or can’t be edited here.']; renderSummaries(); }
    }
    const sku = params.get('sku'); if (!sku) return;
    const o = optOf(sku);
    if (!o) { issues = [...issues, 'The product you came from isn’t available as a sample. Choose from the samples below.']; renderSummaries(); return; }
    focusSku = sku; cat = ''; query = ''; availOnly = false;
    const colour = params.get('colour');
    if (colour && o.colours.includes(colour) && !needsOptions(o) && (varOf(o, colour) || {}).available) pick[sku] = colour;
    const i = odoo.filter(matches).findIndex((x) => x.sku === sku);
    if (i >= shown) shown = Math.ceil((i + 1) / PAGE_SIZE) * PAGE_SIZE;
    renderChips(); renderGrid();
    const li = $(`.hk-shop-card[data-sku="${CSS.escape(sku)}"]`, grid);
    if (li) {
      li.scrollIntoView({ block: 'center' });
      const a = $('.hk-shop-card__name a', li); if (a) a.focus({ preventScroll: true });
      announce(`${o.name} is shown below. ${needsOptions(o) ? 'Choose options to add samples.' : pick[sku] || singleVariant(o) != null ? 'Select Add sample to add it to your kit.' : 'Choose a colour, then add a sample.'}`, true);
    }
  }

  /* -------------------------------------------------------------- Load page */
  async function load() {
    gate.hidden = true;
    try { access = await S.checkAccess(); } catch (err) { access = { state: 'error' }; }
    if (!renderGate()) return;
    kit = S.kitStore.load(); // the kit kept for this customer and company only
    $('[data-sk-bar]').hidden = false; document.body.classList.add('has-sk-bar');
    grid.innerHTML = ''; more.hidden = true; countEl.textContent = '';
    skeleton(); renderSummaries();
    try { odoo = await S.fetchCatalogue(); } catch (err) {
      odoo = [];
      stateBox.innerHTML = stateHTML('cloud_off', 'We couldn’t load the samples', 'Please try again. Your selected samples are kept.', '<button type="button" class="hk-btn" data-sk-retry>Try again</button>');
      chips.innerHTML = ''; renderSummaries(); return;
    }
    // A kit kept from earlier (e.g. before a session expired) is checked against the current data
    const before = kit.length;
    kit = kit.filter((k) => { const o = optOf(k.sku); const v = varOf(o, k.variant); return o && o.available && v && v.available; });
    [...new Set(kit.map((k) => k.sku))].forEach((sku) => { const o = optOf(sku); kit.filter((k) => k.sku === sku).forEach((k) => { k.qty = Math.min(k.qty, k.qty + room(o, k.variant)); }); while (RULES.maxScope === 'product' && units(sku) > o.max) { const l = [...kit].reverse().find((k) => k.sku === sku); l.qty -= 1; if (!l.qty) kit = kit.filter((k) => k !== l); } });
    issues = kit.length !== before ? ['Some samples you chose earlier are no longer available and were removed.'] : [];
    saveKit(); renderChips(); renderGrid(); renderSummaries();
    applyContext();
  }

  /* --------------------------------------------- Prototype controls (not site) */
  const proto = $('[data-sk-proto]');
  function renderPayloads() {
    const pre = $('[data-proto-payload]'); if (!pre) return;
    const r = json.get('hk-sim-last-request', null); const o = json.get('hk-sim-last-order', null) || json.get('hk-sim-last-tx', null);
    pre.textContent = `Sample request (lead):\n${r ? JSON.stringify(r, null, 2) : 'none yet'}\n\nOrder from checkout:\n${o ? JSON.stringify(o, null, 2) : 'none yet'}`;
  }
  if (proto) {
    const setRadios = (name, v) => $$(`input[name="${name}"]`, proto).forEach((r) => { r.checked = r.value === v; });
    setRadios('proto-account', S.account().key);
    setRadios('proto-catalogue', raw.get('hk-proto-catalogue', 'normal'));
    setRadios('proto-scope', RULES.maxScope);
    setRadios('proto-cart', raw.get('hk-proto-sk-cart', ''));
    $('#proto-change').value = raw.get('hk-proto-change', '');
    const checks = { 'proto-fail': ['hk-proto-req-fail', '1'], 'proto-missing': ['hk-proto-missing', '1'], 'proto-verify': ['hk-proto-sk-verify', 'fail'], 'proto-discount': ['hk-proto-sk-discount', 'on'], 'proto-mixed': ['hk-proto-sk-mixed', 'off'], 'proto-kitmax': ['hk-proto-sk-kitmax', '8'], 'proto-ordermax': ['hk-proto-sk-ordermax', '10'], 'proto-noref': ['hk-proto-sk-ref', 'off'] };
    Object.entries(checks).forEach(([id, [k, v]]) => { const cb = $(`#${id}`); if (cb) cb.checked = raw.get(k) === v; });
    proto.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'proto-account') {
        if (t.value === 'b2b' || t.value === 'reseller') raw.set('hk-proto-signin-as', t.value);
        raw.set('hk-proto-account', t.value); location.reload();
      }
      if (t.name === 'proto-catalogue') { raw.set('hk-proto-catalogue', t.value); load(); }
      if (t.name === 'proto-scope') { raw.set('hk-proto-sk-scope', t.value === 'variant' ? 'variant' : null); location.reload(); }
      if (t.name === 'proto-cart') raw.set('hk-proto-sk-cart', t.value || null);
      if (t.id === 'proto-change') raw.set('hk-proto-change', t.value || null);
      if (checks[t.id]) {
        const [k, v] = checks[t.id]; raw.set(k, t.checked ? v : null);
        if (t.id === 'proto-missing') $('#sk-phone').value = '';
        if (['proto-discount', 'proto-mixed', 'proto-kitmax', 'proto-ordermax'].includes(t.id)) location.reload(); // rules are read once, as from Odoo
      }
    });
    $('[data-proto-reset]').addEventListener('click', () => { kit = []; issues = []; notice = null; saveKit(); refresh(); });
    renderPayloads();
  }

  // D-419: the sticky header is two rows on desktop (bar + menu), taller than --hk-header-h, so the kit summary keeps
  // below the header's real height (sample-kit.css --hk-sk-head); re-measured when the header resizes
  const head = document.querySelector('.hk-header');
  if (head) { const setHead = () => document.documentElement.style.setProperty('--hk-sk-head', `${Math.ceil(head.getBoundingClientRect().height)}px`); setHead(); if ('ResizeObserver' in window) new ResizeObserver(setHead).observe(head); }
  load();
})();
