/* ==========================================================================
   HAK Plus — GiftSuite configurator (v4.0.2, D-399, refined D-402)

   customise-gift-set.html?sku=HK533&qty=100         new or resumed configuration
   customise-gift-set.html?sku=HK533&line=l123        edit a cart line in place
   customise-gift-set.html?sku=HK533&quote=q123       edit a quote basket line in place

   A focused full-page workspace in two steps (D-402):
     customise  one product at a time, chosen in "Your gift set": its colour (when it
                has a choice), Add branding / Keep unbranded, then the Variant product
                page's components (D-394, D-397): print areas with a method each and a
                size where the data has sizes, one artwork for the product shown
                directly, the two advanced artwork options, artwork help and optional
                branding instructions
     review     Review gift set: every product, quantity, packaging, confirmed and
                pending pricing, Add to cart / Request a quote
   Included packaging that can't be printed is listed apart and is never a task.
   Delivery and payment belong to the shared checkout.

   State, rules, pricing and eligibility come from giftsuite-data.js
   (HK_GIFTSUITE); the cart and quote basket from HK.commerce. The configuration
   is kept in this tab (sessionStorage) per account; nothing is sent.
   ========================================================================== */
(function () {
  'use strict';
  const G = window.HK_GIFTSUITE; const HK = window.HK; const C = window.HK_CATALOGUE; const D = window.HK_PRODUCTS;
  const root = document.querySelector('[data-gs]');
  if (!G || !HK || !C || !root) return;
  const CM = HK.commerce || null;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const num = (v) => Number(v).toLocaleString('en-US');
  const money = (v) => HK.aed(v);
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo') || '';
  const live = (t) => { const el = $('[data-gs-live]'); el.textContent = ''; setTimeout(() => { el.textContent = t; }, 30); };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const QUOTED = '<span class="hk-badge hk-badge--brand">Pending</span>';
  const methodName = (k) => G.methodLabel(k);
  const methodIcon = (k) => (D && D.methods[k] && D.methods[k].icon ? icon(D.methods[k].icon) : icon('format_paint'));

  /* Load ------------------------------------------------------------------- */
  const sku = (params.get('sku') || 'HK474').toUpperCase();
  const S = G.set(sku);
  const loading = $('[data-gs-loading]');
  const fail = (title, text) => { loading.hidden = true; $('[data-gs-empty]').hidden = false; if (title) $('[data-gs-empty-title]').textContent = title; if (text) $('[data-gs-empty-text]').textContent = text; };
  if (demo === 'error') { fail('We couldn’t load this gift set', 'The gift set details could not be loaded just now. Your saved choices are kept in this browser tab. Try again in a moment.'); return; }
  if (!S) { fail(); return; }
  const productHref = `product.html?sku=${encodeURIComponent(sku)}`;

  // Editing a cart or quote line: the line's configuration, updated in place on confirm
  let cfg = null; let editing = null;
  const lineId = params.get('line'); const quoteId = params.get('quote');
  if ((lineId || quoteId) && CM) {
    const c = CM.cart.load(); const list = lineId ? 'lines' : 'quotes';
    const l = c[list].find((x) => x.id === (lineId || quoteId));
    if (l && l.gs && l.gs.cfg && l.sku === sku) { cfg = G.normalize(JSON.parse(JSON.stringify(l.gs.cfg))); cfg.qty = Number(l.qty) || cfg.qty; cfg.lineId = l.id; cfg.list = list; cfg.stage = 'review'; editing = { id: l.id, list }; }
  }
  if (!cfg) {
    const saved = G.store.get(sku);
    // The quantity comes from the product page (or the saved configuration); it is never raised silently (D-402)
    cfg = saved && !saved.lineId ? saved : G.blank(sku, Number(params.get('qty')) || S.moq.unbranded || 1);
    if (params.get('qty')) cfg.qty = Math.max(1, Math.round(Number(params.get('qty'))) || cfg.qty);
  }
  G.normalize(cfg);
  // Data may have changed since the configuration was saved: keep only components that still exist
  S.components.forEach((c) => { if (!cfg.comps[c.id]) cfg.comps[c.id] = G.blank(sku, 1).comps[c.id]; });
  Object.keys(cfg.comps).forEach((k) => { if (!S.components.some((c) => c.id === k)) delete cfg.comps[k]; });
  cfg.packaging = cfg.packaging || {};

  /* Steps -------------------------------------------------------------------- */
  const LABEL = { customise: 'Customise products', review: 'Review gift set' };
  const STAGES = ['customise', 'review'];
  if (!STAGES.includes(cfg.stage)) cfg.stage = cfg.stage === 'review' ? 'review' : 'customise';
  // Products the customer configures (printable, or with a colour to choose); the rest is included as shown
  const configurable = S.components.filter((c) => c.branding || c.variants);
  const included = S.components.filter((c) => !configurable.includes(c));
  if (!configurable.length) cfg.stage = 'review';
  const comp = (id) => S.components.find((c) => c.id === id);
  const active = () => {
    if (!cfg.active || !configurable.some((c) => c.id === cfg.active)) cfg.active = (configurable[0] || {}).id || '';
    return comp(cfg.active);
  };
  let ev = G.evaluate(cfg);
  let dirty = false; let tried = false;
  const save = () => { dirty = true; if (!editing) G.store.set(cfg); };

  // One status per product for the whole customisation step
  const statusOf = (c) => {
    const e = ev.comp[c.id];
    if (!e.set.done) return { key: 'attention', label: 'Requires attention' };
    if (!c.branding) return { key: 'done', label: 'Configured' };
    const b = e.branding;
    if (b.key === 'unbranded') return b;
    if (!b.done) return b;
    return e.artwork;
  };
  const isDone = (c) => ['done', 'unbranded', 'none'].includes(statusOf(c).key);
  const customiseDone = () => configurable.every(isDone);

  /* Header: set name and the two steps --------------------------------------- */
  $('[data-gs-setname]').textContent = S.name;
  document.title = `Customise ${S.name} | HAK Plus`;
  function renderSteps() {
    const cur = STAGES.indexOf(cfg.stage);
    $('[data-gs-steps]').innerHTML = `<ol class="hk-gs-steps" role="list">${STAGES.map((k, i) => {
      const done = k === 'customise' && cur > 0 && customiseDone();
      const locked = k === 'review' && !customiseDone() && cfg.stage !== 'review';
      return `<li class="hk-gs-step${k === cfg.stage ? ' is-current' : ''}${done ? ' is-done' : ''}"><a class="hk-gs-step__link" href="#${k}" data-gs-step="${k}"${k === cfg.stage ? ' aria-current="step"' : ''}${locked ? ' aria-disabled="true"' : ''}><span class="hk-gs-step__num" aria-hidden="true">${done ? icon('check') : i + 1}</span><span class="hk-gs-step__label">${esc(LABEL[k])}</span><span class="sr-only">, step ${i + 1} of ${STAGES.length}${done ? ', completed' : ''}${locked ? ', available when every product is configured' : ''}</span></a></li>`;
    }).join('<li class="hk-gs-steps__sep" aria-hidden="true"></li>')}</ol>`;
  }

  /* Your gift set: overview and product navigation ------------------------------ */
  const STATUS_ICON = { done: 'check_circle', unbranded: 'check_circle', none: 'inventory_2', todo: 'radio_button_unchecked', progress: 'pending', attention: 'error', required: 'upload_file', design: 'draw', blocked: 'lock' };
  const variantText = (c) => { const cols = ev.comp[c.id].colours; return cols.length > 1 ? cols.map((x) => `${G.colourLabel(x.colour)} ${num(x.qty)}`).join(' · ') : cols[0] ? G.colourLabel(cols[0].colour) : ''; };
  const chip = (s) => `<span class="hk-gs-status hk-gs-status--${s.key}">${icon(STATUS_ICON[s.key] || 'info')}<span>${esc(s.label)}</span></span>`;
  const progress = () => { const d = configurable.filter(isDone).length; return { d, n: configurable.length, text: `${d} of ${configurable.length} ${configurable.length === 1 ? 'product' : 'products'} configured` }; };
  function navItems() {
    return configurable.map((c, i) => {
      const s = statusOf(c); const on = c.id === cfg.active;
      const col = variantText(c);
      return `<li><button type="button" class="hk-gs-nav__item${on ? ' is-active' : ''}${isDone(c) ? ' is-done' : ''}" data-gs-comp="${c.id}"${on ? ' aria-current="true"' : ''}>
        <span class="hk-gs-nav__thumb"><img src="${c.img}" alt="" width="48" height="48" loading="lazy" decoding="async"></span>
        <span class="hk-gs-nav__text"><span class="hk-gs-nav__name">${esc(c.name)}</span>${col ? `<span class="hk-gs-nav__meta">${esc(col)}${c.qtyPerSet > 1 ? ` · ${c.qtyPerSet} per set` : ''}</span>` : ''}${chip(s)}</span>
        <span class="sr-only">, product ${i + 1} of ${configurable.length}${on ? ', selected' : ''}</span>
      </button></li>`;
    }).join('');
  }
  const includedHTML = () => (included.length ? `<div class="hk-gs-ov__incl"><p class="hk-gs-ov__h">Included in every set</p><ul class="hk-gs-ov__inclist" role="list">${included.map((c) => `<li class="hk-gs-ov__inc"><span class="hk-gs-nav__thumb hk-gs-nav__thumb--sm"><img src="${c.img}" alt="" width="36" height="36" loading="lazy" decoding="async"></span><span class="hk-gs-nav__text"><span class="hk-gs-ov__incname">${esc(c.name)}</span><span class="hk-gs-nav__meta">${c.role === 'packaging' ? 'Packaging, not printed' : 'Included as shown'}</span></span></li>`).join('')}</ul></div>` : '');
  function overviewHTML(forSheet) {
    const p = progress();
    return `${forSheet ? '' : `<div class="hk-gs-ov__set"><span class="hk-gs-ov__img"><img src="${S.img}" alt="" width="56" height="56" decoding="async"></span><span class="hk-gs-ov__settext"><span class="hk-gs-ov__setname">${esc(S.name)}</span><span class="hk-gs-nav__meta">${G.units(cfg.qty)} · ${S.components.length} products per set</span></span></div>`}
      <div class="hk-gs-ov__prog"><p class="hk-gs-ov__progtext"><strong>${p.d} of ${p.n}</strong> ${p.n === 1 ? 'product' : 'products'} configured</p><div class="hk-progress hk-gs-ov__bar" role="progressbar" aria-label="Products configured" aria-valuemin="0" aria-valuemax="${p.n}" aria-valuenow="${p.d}"><span style="inline-size:${p.n ? (p.d / p.n) * 100 : 0}%"></span></div></div>
      <ul class="hk-gs-nav__list" role="list">${navItems()}</ul>${includedHTML()}`;
  }
  function renderNav() {
    const withNav = cfg.stage === 'customise';
    $('[data-gs-ws]').classList.toggle('has-nav', withNav);
    $('[data-gs-nav]').hidden = !withNav; $('[data-gs-picker]').hidden = !withNav;
    if (!withNav) return;
    $('[data-gs-nav-body]').innerHTML = overviewHTML(false);
    $('[data-gs-sheet-body]').innerHTML = overviewHTML(true);
    const c = active(); const s = statusOf(c); const p = progress();
    $('[data-gs-picker]').innerHTML = `<span class="hk-gs-nav__thumb"><img src="${c.img}" alt="" width="40" height="40"></span><span class="hk-gs-picker__text"><span class="hk-gs-picker__name">${esc(c.name)}</span>${chip(s)}</span><span class="hk-gs-picker__all"><span class="hk-gs-picker__count">${p.d}/${p.n}</span>${icon('unfold_more')}</span>`;
    $('[data-gs-picker]').setAttribute('aria-label', `${c.name}, ${s.label}. ${p.text}. Show all products`);
  }

  /* Shared bits ---------------------------------------------------------------- */
  const issuesFor = (c, stages) => ev.issues.filter((i) => i.comp === c.id && stages.includes(i.stage));
  const issueBox = (list, id) => (list.length ? `<div class="hk-alert hk-alert--${list.some((i) => i.level === 'error') ? 'warning' : 'neutral'} hk-gs-issues" id="${id}" role="status">${icon('info')}<div class="hk-alert__body"><ul class="hk-gs-issues__list">${list.map((i) => `<li>${esc(i.msg)}</li>`).join('')}</ul></div></div>` : '');
  const availText = () => (ev.out ? 'This gift set is out of stock. You can request a quote.' : !G.seesQty() ? '' : `Up to ${G.units(ev.maxSets)} can be assembled now${ev.limiting ? ` (the ${ev.limiting.name} sets the limit)` : ''}.`);
  const moqNote = () => {
    const m = S.moq.branded;
    if (!(ev.brandedCount > 0 && cfg.qty < m)) return '';
    return `<p class="hk-opt-group__note hk-opt-group__note--warning hk-gs-moq" role="status">${icon('info')}<span>Branded gift sets start at ${G.units(m)}. Your order has ${G.units(cfg.qty)}. <button type="button" class="hk-btn--link" data-gs-setqty="${m}">Set to ${G.units(m)}</button></span></p>`;
  };

  /* Customise: the active product ---------------------------------------------- */
  function headHTML(c) {
    const e = ev.comp[c.id];
    return `<div class="hk-gs-comp__head">
      <div class="hk-gs-comp__media"><img src="${c.img}" alt="${esc(c.name)}" width="112" height="112" decoding="async"></div>
      <div class="hk-gs-comp__text">
        <h2 class="hk-gs-comp__name" id="gs-comp-title" tabindex="-1">${esc(c.name)}</h2>
        <p class="hk-gs-comp__meta">${[c.sku ? `<span class="hk-num">${esc(c.sku)}</span>` : 'Part of the set', c.spec ? esc(c.spec) : ''].filter(Boolean).join(' · ')}</p>
        <p class="hk-gs-comp__qty">${num(e.pieces)} ${e.pieces === 1 ? 'piece' : 'pieces'}${c.qtyPerSet > 1 ? ` (${c.qtyPerSet} per set)` : ''} for ${G.units(cfg.qty)}</p>
      </div>
      <div class="hk-gs-comp__status" data-gs-head-status>${chip(statusOf(c))}</div>
    </div>`;
  }
  function colourHTML(c) {
    if (!c.variants) return '';
    const st = cfg.comps[c.id];
    const sw = HK.swatchesHTML(c.variants.map((v) => ({ value: v, stock: G.stockOf(c, v) > 0 ? '' : 'out' })), { label: `Colour of the ${c.name.toLowerCase()}`, selected: st.split ? '' : st.colour, attrs: `data-gs-colour="${c.id}"` });
    const split = c.multi ? `<label class="hk-check hk-gs-split__toggle"><input type="checkbox" data-gs-split="${c.id}"${st.split ? ' checked' : ''}><span>Split the pieces across colours</span></label>` : '';
    const rows = st.split ? `<fieldset class="hk-gs-split"><legend class="sr-only">Pieces per colour for the ${esc(c.name.toLowerCase())}</legend>${c.variants.map((v) => {
      const avail = G.stockOf(c, v);
      return `<div class="hk-gs-split__row"><span class="hk-gs-split__col">${HK.swatchDot(v)}${esc(G.colourLabel(v))}</span><label class="sr-only" for="gs-split-${c.id}-${v}">${esc(G.colourLabel(v))} pieces</label><input class="hk-input hk-input--sm hk-gs-split__qty" id="gs-split-${c.id}-${v}" type="number" inputmode="numeric" min="0" step="1" value="${st.split[v] || 0}" data-gs-split-qty="${c.id}" data-colour="${v}"${avail ? '' : ' disabled'}><span class="hk-gs-split__avail">${avail ? (G.seesQty() ? `${num(avail)} available` : 'In stock') : 'Out of stock'}</span></div>`;
    }).join('')}<p class="hk-gs-split__sum" data-gs-split-sum="${c.id}">${splitSum(c)}</p></fieldset>` : '';
    const iss = issuesFor(c, ['set']);
    return `<section class="hk-gs-sec" aria-labelledby="gs-sec-colour">
      <div class="hk-gs-sec__head"><h3 class="hk-gs-sec__title" id="gs-sec-colour">Colour</h3>${st.split ? '' : `<span class="hk-gs-sec__value">${esc(G.colourLabel(st.colour))}</span>`}</div>
      <div class="hk-gs-colour" data-hk-swatch-scope>${st.split ? '' : sw}${split}${rows}</div>
      <p class="hk-opt-group__note hk-opt-group__note--error" data-gs-colour-msg role="status"${iss.length ? '' : ' hidden'}>${icon('error')}<span>${esc(iss.map((i) => i.msg).join(' '))}</span></p>
    </section>`;
  }
  const splitSum = (c) => { const st = cfg.comps[c.id]; const t = Object.values(st.split || {}).reduce((a, b) => a + (Number(b) || 0), 0); const need = G.pieces(cfg, c); return `${num(t)} of ${num(need)} pieces assigned${t === need ? ` ${icon('check_circle')}` : t < need ? ` · ${num(need - t)} remaining` : ` · ${num(t - need)} too many`}`; };

  function brandingHTML(c) {
    if (!c.branding) return `<section class="hk-gs-sec"><p class="hk-gs-note">${icon('info')}<span>${c.role === 'packaging' ? 'This packaging is included as shown and can’t be printed.' : 'This product is included as shown and can’t be printed.'}</span></p></section>`;
    const st = cfg.comps[c.id];
    const card = (v, ic, title, text) => `<label class="hk-rcard hk-gs-mode__card"><input type="radio" name="gs-brand" value="${v}"${st.brand === v ? ' checked' : ''}><span class="hk-rcard__title">${esc(title)}</span><span class="hk-rcard__text">${esc(text)}</span></label>`;
    const choice = `<fieldset class="hk-gs-mode"><legend class="sr-only">Branding for the ${esc(c.name.toLowerCase())}</legend>
      <div class="hk-rcards hk-rcards--2">${card('brand', 'brush', 'Add branding', `Your logo on ${c.branding.positions.length === 1 ? 'the ' + c.branding.positions[0].label.toLowerCase() : `up to ${Math.min(c.branding.max || 1, c.branding.positions.length)} print ${Math.min(c.branding.max || 1, c.branding.positions.length) === 1 ? 'area' : 'areas'}`}`)}${c.branding.optional ? card('none', 'do_not_disturb_on', 'Keep unbranded', 'As shown, no printing') : ''}</div>
      ${st.brand === 'none' && Object.values(st.pos).some((p) => p.on) ? `<p class="hk-opt-group__help">${icon('history')}<span>Your print choices are kept. Choose Add branding to use them again.</span></p>` : ''}
    </fieldset>`;
    let body = '';
    if (st.brand === 'brand') {
      const on = G.activePositions(c, st);
      body = `${moqNote()}<div class="hk-buy-brand hk-gs-brand">
        <div class="hk-cfg-group" role="group" aria-labelledby="gs-grp-print"><h4 class="hk-cfg-group__title" id="gs-grp-print">${c.branding.positions.length > 1 ? 'Print areas' : 'Printing'}</h4><div data-gs-areas>${areasHTML(c)}</div></div>
        ${on.length ? artworkHTML(c) : ''}
        ${on.length ? `<div class="hk-field hk-gs-notes"><label class="hk-label" for="gs-notes">Branding instructions <span class="hk-label__opt">(optional)</span></label><textarea class="hk-textarea hk-textarea--grow" id="gs-notes" rows="2" maxlength="600" placeholder="Print colours, logo size, placement or special instructions." data-gs-notes>${esc(st.notes || '')}</textarea></div>` : ''}
      </div>`;
    }
    return `<section class="hk-gs-sec" aria-labelledby="gs-sec-brand"><div class="hk-gs-sec__head"><h3 class="hk-gs-sec__title" id="gs-sec-brand">Branding</h3></div>${choice}${body}</section>`;
  }

  /* Print areas: the Variant product page component (.hk-pa with .hk-areas tabs, D-397, D-400) */
  const areaTab = {};
  function areasHTML(c) {
    const st = cfg.comps[c.id]; const P = c.branding.positions; const multi = P.length > 1;
    const on = G.activePositions(c, st).map((p) => p.id);
    if (!areaTab[c.id] || !P.some((p) => p.id === areaTab[c.id])) areaTab[c.id] = on[0] || P[0].id;
    const a = P.find((p) => p.id === areaTab[c.id]); const x = st.pos[a.id] && st.pos[a.id].on ? st.pos[a.id] : null;
    const max = c.branding.max || 1;
    const others = P.filter((o) => o.id !== a.id && on.includes(o.id));
    const note = a.exclusive && others.length ? `A ${a.label.toLowerCase()} print covers the whole product, so choosing it replaces the ${others.map((o) => o.label.toLowerCase()).join(' and ')} ${others.length > 1 ? 'prints' : 'print'}.`
      : !a.exclusive && P.some((o) => o.exclusive && on.includes(o.id)) ? `Choosing a method here replaces the ${P.find((o) => o.exclusive && on.includes(o.id)).label.toLowerCase()} print.`
        : !x && on.length >= max ? `Up to ${max} print ${max === 1 ? 'area' : 'areas'} on this product. Choosing a method here replaces the ${P.find((o) => o.id === on[on.length - 1]).label.toLowerCase()} print.` : '';
    const fixed = a.methods.length === 1 && !multi;
    const mx = x && x.method && D.methods[x.method];
    const methods = fixed
      ? `<div class="hk-areas__group"><p class="hk-pa__fixed">${methodIcon(a.methods[0])}<span>Printing method: <strong>${esc(methodName(a.methods[0]))}</strong></span></p></div>`
      : `<fieldset class="hk-areas__group"><legend class="hk-areas__label">Printing method</legend>
          <div class="hk-opts hk-opts--tiles">${a.methods.map((id) => `<label class="hk-opt hk-opt--tile"><input type="radio" name="gs-method" value="${id}"${x && x.method === id ? ' checked' : ''} data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check_circle</span><span class="hk-opt__pic" aria-hidden="true">${methodIcon(id)}</span><span class="hk-opt__label">${esc(methodName(id))}</span></label>`).join('')}</div>
          ${mx && mx.note ? `<p class="hk-opt-group__help">${esc(mx.note)}</p>` : ''}
          ${note ? `<p class="hk-opt-group__note hk-opt-group__note--warning">${icon('info')}<span>${esc(note)}</span></p>` : ''}</fieldset>`;
    const sizes = a.sizes && a.sizes.length && x ? `<fieldset class="hk-areas__group"><legend class="hk-areas__label">Print size</legend><div class="hk-opts">${a.sizes.map((z) => `<label class="hk-opt"><input type="radio" name="gs-size" value="${esc(z.label)}"${x.size === z.label ? ' checked' : ''} data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check</span><span class="hk-opt__label">${esc(z.label)}</span></label>`).join('')}</div></fieldset>` : '';
    const i = P.indexOf(a); const nextA = P[i + 1];
    const next = multi ? (nextA ? `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-gs-area-next="${nextA.id}"><span>Next: ${esc(nextA.label)}</span>${icon('arrow_forward', 'icon-dir')}</button>`
      : on.length ? `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-gs-area-next="art"><span>Next: Artwork</span>${icon('arrow_forward', 'icon-dir')}</button>` : '') : '';
    // D-403: the shared area footer, "Print on the {area}" (tick to print, untick to remove) with Next beside it
    const onBox = multi || a.methods.length > 1 ? `<label class="hk-check"><input type="checkbox" data-gs-area-on data-hk-bound="1"${x ? ' checked' : ''}><span><strong>Print on the ${esc(a.label.toLowerCase())}</strong><span class="hk-areas__hint">Choosing a setting adds this area. Untick to remove it.</span></span></label>` : '';
    const foot = onBox || next ? `<div class="hk-areas__foot hk-pa__foot">${onBox || '<span></span>'}${next}</div>` : '';
    const price = ev.pricing.brandingSample ? 'Sample price for review' : 'Quoted after artwork review';
    const panel = `<div class="hk-areas__head"><p class="hk-areas__title">Configuring: <strong>${esc(a.label)}</strong></p><span class="hk-areas__price is-quoted" data-proto>${esc(price)}</span></div>${methods}${sizes}${foot}`;
    if (!multi) return `<div class="hk-pa hk-pa--single"><div class="hk-pa__panel">${panel}</div></div>`;
    return `<div class="hk-pa"><div class="hk-areas__nav" role="tablist" aria-labelledby="gs-grp-print" aria-orientation="vertical">${P.map((o) => {
      const sel = o.id === a.id; const oOn = on.includes(o.id);
      return `<button type="button" class="hk-areas__tab${oOn ? ' is-on' : ''}" role="tab" id="gs-area-tab-${o.id}" aria-controls="gs-area-panel" aria-selected="${sel}" tabindex="${sel ? 0 : -1}" data-gs-area-tab="${o.id}"><span class="hk-areas__pic" aria-hidden="true">${c.pics[o.id] || icon('crop_free')}</span><span class="hk-areas__text"><span class="hk-areas__name">${esc(o.label)}</span><span class="hk-areas__state">${oOn ? esc(methodName(st.pos[o.id].method)) : 'Not printed'}</span></span><span class="hk-areas__mark" aria-hidden="true">${oOn ? icon('check_circle') : ''}</span></button>`;
    }).join('')}</div><div class="hk-pa__panel" role="tabpanel" id="gs-area-panel" aria-labelledby="gs-area-tab-${a.id}">${panel}</div></div>`;
  }
  // Choose a method on an area: the area is printed; exclusive areas and the per-product maximum replace other prints
  function setArea(c, pid, method) {
    const st = cfg.comps[c.id]; const P = c.branding.positions; const p = P.find((x) => x.id === pid);
    if (!method) { if (st.pos[pid]) st.pos[pid] = { ...st.pos[pid], on: false }; return; }
    const on = G.activePositions(c, st);
    if (p.exclusive) on.filter((o) => o.id !== pid).forEach((o) => { st.pos[o.id].on = false; });
    else on.filter((o) => o.exclusive).forEach((o) => { st.pos[o.id].on = false; });
    const still = G.activePositions(c, st).filter((o) => o.id !== pid);
    const max = c.branding.max || 1;
    if (!(st.pos[pid] && st.pos[pid].on) && still.length >= max) st.pos[still[still.length - 1].id].on = false;
    st.pos[pid] = { ...(st.pos[pid] || {}), on: true, method };
  }
  // A product with one area and one method is printed as soon as branding is added
  const autoArea = (c) => { const P = c.branding.positions; if (P.length === 1 && P[0].methods.length === 1 && !(cfg.comps[c.id].pos[P[0].id] || {}).on) setArea(c, P[0].id, P[0].methods[0]); };

  /* Artwork: one for the product, shown directly (D-394); two advanced options; help ------------------------- */
  const PIECES_SVG = '<svg viewBox="0 0 72 40" width="56" height="32" focusable="false" aria-hidden="true"><g class="hk-gs-illu__line"><rect x="4" y="8" width="16" height="26" rx="3"/><rect x="28" y="8" width="16" height="26" rx="3"/><rect x="52" y="8" width="16" height="26" rx="3"/></g><g class="hk-gs-illu__mark"><text x="12" y="25">A</text><text x="36" y="25">A</text><text x="60" y="25">B</text></g></svg>';
  const COLOURS_SVG = '<svg viewBox="0 0 72 40" width="56" height="32" focusable="false" aria-hidden="true"><rect class="hk-gs-illu__c1" x="4" y="8" width="16" height="26" rx="3"/><rect class="hk-gs-illu__c2" x="28" y="8" width="16" height="26" rx="3"/><rect class="hk-gs-illu__c3" x="52" y="8" width="16" height="26" rx="3"/><g class="hk-gs-illu__mark hk-gs-illu__mark--inv"><text x="12" y="25">A</text><text x="36" y="25">B</text></g><g class="hk-gs-illu__mark"><text x="60" y="25">C</text></g></svg>';
  const slots = new Map(); // key → ArtworkUpload
  function artworkHTML(c) {
    const st = cfg.comps[c.id]; const a = st.artwork;
    const on = G.activePositions(c, st);
    const cols = ev.comp[c.id].colours;
    const opt = (mode, title, text, svg, dis) => `<button type="button" class="hk-gs-artopt${a.mode === mode ? ' is-on' : ''}" aria-pressed="${a.mode === mode}" data-gs-mode="${mode}"${dis ? ` aria-disabled="true" aria-describedby="gs-mode-${mode}-why"` : ''}>
        <span class="hk-gs-artopt__illu">${svg}</span><span class="hk-gs-artopt__text"><span class="hk-gs-artopt__title">${esc(title)}</span><span class="hk-gs-artopt__sub">${esc(text)}</span>${dis ? `<span class="hk-gs-artopt__why" id="gs-mode-${mode}-why">${esc(dis)}</span>` : ''}</span></button>`;
    const options = G.RULES.artworkOptions.pieces || G.RULES.artworkOptions.colours ? `<div class="hk-gs-adv" role="group" aria-labelledby="gs-adv-label"><p class="hk-gs-adv__label" id="gs-adv-label">Advanced artwork options <span class="hk-label__opt">(optional)</span></p>
      <div class="hk-gs-artopts">
        ${G.RULES.artworkOptions.pieces ? opt('pieces', 'Different artwork on each piece', 'Assign different artwork to individual pieces or quantity groups.', PIECES_SVG, '') : ''}
        ${G.RULES.artworkOptions.colours ? opt('colours', 'Different artwork for each colour', 'Assign artwork to each selected colour variant.', COLOURS_SVG, cols.length > 1 ? '' : (c.multi ? 'Split the pieces across colours first.' : 'This product comes in one colour in your set.')) : ''}
      </div>
      ${a.mode !== 'standard' ? `<p class="hk-opt-group__help">${icon('support_agent')}<span>Sets with ${a.mode === 'pieces' ? 'different artwork on each piece' : 'different artwork for each colour'} are arranged by our sales team, so they are ordered by quotation.</span></p>` : ''}
    </div>` : '';
    let body;
    if (a.mode === 'pieces') body = piecesHTML(c, a);
    else if (a.mode === 'colours') body = coloursHTML(c, a);
    else body = slotHTML(`${c.id}|std`, `Artwork for the ${c.name.toLowerCase()}`);
    const where = on.map((p) => p.label.toLowerCase());
    const assist = HK.assistHTML({ cls: 'hk-gs-assist', pose: 'mr-portrait', title: 'Need help with a more complex artwork requirement?', cta: 'Contact our team', message: `Hello HAK Plus, I need help with the artwork for ${S.name} (${S.sku}): ${c.name}.` });
    const iss = tried || statusOf(c).key === 'attention' ? issueBox(issuesFor(c, ['branding', 'artwork']), 'gs-comp-issues') : '';
    return `<div class="hk-cfg-group" role="group" aria-labelledby="gs-grp-art" id="gs-art" tabindex="-1"><h4 class="hk-cfg-group__title" id="gs-grp-art">Artwork</h4>
      <p class="hk-opt-group__help hk-gs-art__for">One artwork for ${where.length > 1 ? `the ${where.slice(0, -1).join(', ')} and ${where[where.length - 1]}` : `the ${where[0]}`}. Our team checks it before production.</p>
      ${body}${iss}${options}${assist}</div>`;
  }
  function slotHTML(key, label, compact = false) {
    return `<div class="hk-gs-slot${compact ? ' hk-gs-slot--compact' : ''}" data-slot="${key}" data-slot-label="${esc(label)}"><div data-slot-upload></div>
      <div class="hk-gs-slot__more"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-slot-library="${key}">${icon('photo_library')}<span>Select existing artwork</span></button><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-slot-design="${key}">${icon('draw')}<span>Open design tool</span></button></div></div>`;
  }
  function piecesHTML(c, a) {
    const need = G.pieces(cfg, c);
    if (!a.groups || !a.groups.length) a.groups = [{ id: 'g1', qty: need, file: a.file || null }];
    return `<div class="hk-gs-pieces"><p class="hk-gs-adv__label">Artwork groups <span class="hk-label__opt">${num(need)} pieces need artwork</span></p>
      <div class="hk-gs-alloc" data-gs-alloc>${allocMeter(c, a)}</div>
      <ol class="hk-gs-groups" role="list">${a.groups.map((g, i) => `<li class="hk-gs-group" data-gs-group="${g.id}">
        <div class="hk-gs-group__head"><p class="hk-gs-group__title" id="gs-g-${g.id}">Artwork group ${i + 1}</p>
          <div class="hk-gs-group__qty"><label class="hk-label" for="gs-gq-${g.id}">Pieces</label><input class="hk-input hk-input--sm" id="gs-gq-${g.id}" type="number" inputmode="numeric" min="1" step="1" value="${g.qty === '' || g.qty == null ? '' : g.qty}" data-gs-gqty="${g.id}" aria-describedby="gs-g-${g.id} gs-alloc-status"></div>
          ${a.groups.length > 1 ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm hk-gs-group__rm" data-gs-grm="${g.id}">${icon('delete_outline')}<span>Remove<span class="sr-only"> artwork group ${i + 1}</span></span></button>` : ''}
        </div>
        ${slotHTML(`${c.id}|g|${g.id}`, `Artwork for group ${i + 1}`, true)}
      </li>`).join('')}</ol>
      <button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-gs-gadd${a.groups.length >= G.RULES.maxGroups ? ' disabled' : ''}>${icon('add')}<span>Add artwork group</span></button>
      ${a.groups.length >= G.RULES.maxGroups ? `<p class="hk-help">Up to ${G.RULES.maxGroups} groups. For more, contact our team.</p>` : ''}
    </div>`;
  }
  function allocMeter(c, a) {
    const need = G.pieces(cfg, c);
    const total = (a.groups || []).reduce((x, g) => x + (Number.isInteger(Number(g.qty)) && Number(g.qty) > 0 ? Number(g.qty) : 0), 0);
    const pct = Math.min(100, need ? (total / need) * 100 : 0);
    const state = total === need ? 'done' : total > need ? 'over' : 'short';
    const text = state === 'done' ? 'All pieces have an artwork group' : state === 'over' ? `${num(total - need)} pieces too many` : `${num(need - total)} pieces remaining`;
    return `<div class="hk-gs-alloc__row"><p class="hk-gs-alloc__count"><strong>${num(total)} of ${num(need)}</strong> pieces allocated</p><p class="hk-gs-alloc__state hk-gs-alloc__state--${state}">${icon(state === 'done' ? 'check_circle' : state === 'over' ? 'error' : 'pending')}${esc(text)}</p></div>
      <div class="hk-progress hk-gs-alloc__bar${state === 'over' ? ' is-over' : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="${need}" aria-valuenow="${Math.min(total, need)}" aria-label="Pieces allocated"><span style="inline-size:${pct}%"></span></div>
      <p class="sr-only" id="gs-alloc-status" role="status">${num(total)} of ${num(need)} pieces allocated. ${esc(text)}.</p>`;
  }
  function coloursHTML(c, a) {
    const cols = ev.comp[c.id].colours;
    if (cols.length < 2) return `<div class="hk-alert hk-alert--warning">${icon('error')}<div class="hk-alert__body"><p>Different artwork for each colour needs two or more colours of this product. Split the pieces across colours above, or choose the option again to turn it off.</p></div></div>`;
    a.colours = a.colours || {};
    return `<ul class="hk-gs-colart" role="list">${cols.map((x) => { const f = a.colours[x.colour]; return `<li class="hk-gs-colart__row" data-gs-colrow="${x.colour}">
        <div class="hk-gs-colart__head">${HK.swatchDot(x.colour)}<p class="hk-gs-colart__name" id="gs-col-${c.id}-${x.colour}">${esc(G.colourLabel(x.colour))}</p><p class="hk-gs-colart__meta">${num(x.qty)} pieces</p>${chip(G.fileOk(f) ? { key: 'done', label: 'Artwork added' } : { key: 'required', label: 'Artwork required' })}</div>
        ${slotHTML(`${c.id}|c|${x.colour}`, `Artwork for ${G.colourLabel(x.colour).toLowerCase()}`, true)}
      </li>`; }).join('')}</ul>`;
  }

  /* Artwork slots: state access, mounting, library, design tool -------------- */
  const slotRef = (key) => {
    const [cid, kind, sub] = key.split('|'); const a = cfg.comps[cid].artwork || (cfg.comps[cid].artwork = G.blankArt());
    if (kind === 'std') return { get: () => a.file, set: (f) => { a.file = f; } };
    if (kind === 'g') { const g = a.groups.find((x) => x.id === sub); return { get: () => (g ? g.file : null), set: (f) => { if (g) g.file = f; } }; }
    return { get: () => (a.colours || {})[sub] || null, set: (f) => { a.colours = a.colours || {}; a.colours[sub] = f; } };
  };
  const NOTE = { upload: 'Uploaded, not reviewed yet', library: 'From your artwork library', config: 'Also used in this gift set', design: 'Design started in the design tool, not saved yet', printxpand: 'Saved in the design tool' };
  function mountSlots(scope) {
    $$('[data-slot]', scope).forEach((el) => {
      const key = el.dataset.slot; const ref = slotRef(key); let mounting = true;
      const up = HK.ArtworkUpload($('[data-slot-upload]', el), { id: `gs-up-${key.replace(/[^a-z0-9]+/gi, '-')}`, compact: el.classList.contains('hk-gs-slot--compact'), label: el.dataset.slotLabel,
        onChange: (status, file) => { if (mounting || status === 'assigned' || status === 'uploading') return; ref.set(file ? { name: file.name, ref: `up-${Date.now().toString(36)}`, from: 'upload' } : null); changed({}); } });
      const f = ref.get(); if (f) up.assign({ name: f.name, note: NOTE[f.from] || '', kind: f.from === 'design' ? 'design' : '' });
      mounting = false; slots.set(key, up);
      const more = $('.hk-gs-slot__more', el);
      if (f && f.from === 'design') more.insertAdjacentHTML('beforeend', `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-slot-return="${key}" data-proto>${icon('assignment_return')}<span>Return with a saved design</span></button>`);
    });
  }
  let libTarget = '';
  function openLibrary(key, opener) {
    libTarget = key;
    const [cid] = key.split('|');
    const used = []; // files already used in this configuration, on other products
    S.components.forEach((c) => {
      const a = cfg.comps[c.id].artwork; if (!a) return;
      const add = (f) => { if (f && G.fileOk(f) && !used.some((u) => u.name === f.name)) used.push({ ...f, where: c.name }); };
      add(a.file); (a.groups || []).forEach((g) => add(g.file)); Object.values(a.colours || {}).forEach(add);
    });
    const signed = CM ? CM.account().signedIn : false;
    const unavailable = demo === 'library-unavailable';
    const opt = (f, from, sub) => `<li><button type="button" class="hk-gs-libitem" data-lib-pick="${esc(f.name)}" data-lib-from="${from}">${icon(/\.pdf$/i.test(f.name) ? 'picture_as_pdf' : 'draft')}<span><span class="hk-gs-libitem__name">${esc(f.name)}</span><span class="hk-gs-libitem__sub">${esc(sub)}</span></span></button></li>`;
    $('[data-gs-library-body]').innerHTML = `
      <p class="hk-body-sm hk-text-secondary">Reuse a file for the ${esc(comp(cid).name.toLowerCase())}. Our team checks that it suits the print areas and methods before production.</p>
      <h3 class="hk-gs-lib__title">Used in this gift set</h3>
      ${used.length ? `<ul class="hk-gs-lib" role="list">${used.map((f) => opt(f, 'config', f.where)).join('')}</ul>` : '<p class="hk-body-sm hk-text-muted">No artwork added to other products yet.</p>'}
      <h3 class="hk-gs-lib__title">Your artwork library</h3>
      ${unavailable ? `<div class="hk-alert hk-alert--warning" role="status">${icon('cloud_off')}<div class="hk-alert__body"><p>Your artwork library can’t be loaded just now. Upload the file instead, or try again later.</p></div></div>`
        : signed ? `<ul class="hk-gs-lib" role="list" data-proto>${G.RULES.library.map((f) => opt(f, 'library', f.kind)).join('')}</ul>`
          : `<p class="hk-body-sm"><a class="hk-link" href="login.html"><span class="hk-link__text">Sign in</span></a> to use the logos saved in your account.</p>`}`;
    HK.openDialog('gs-library', opener);
  }
  $('#gs-library').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lib-pick]'); if (!b) return;
    const f = { name: b.dataset.libPick, ref: `${b.dataset.libFrom}-${b.dataset.libPick}`, from: b.dataset.libFrom };
    slotRef(libTarget).set(f); const up = slots.get(libTarget); if (up) up.assign({ name: f.name, note: NOTE[f.from] });
    HK.closeDialog('gs-library'); changed({}); live(`${f.name} added.`);
  });
  let designTarget = '';
  function openDesign(key, opener) {
    designTarget = key;
    const [cid] = key.split('|'); const c = comp(cid); const st = cfg.comps[cid]; const f = slotRef(key).get();
    const areas = G.activePositions(c, st).map((p) => `${p.label} (${methodName(st.pos[p.id].method)})`).join(', ');
    const down = demo === 'px-unavailable';
    $('[data-gs-design-body]').innerHTML = down ? `<div class="hk-alert hk-alert--warning" role="status">${icon('cloud_off')}<div class="hk-alert__body"><p class="hk-alert__title">The design tool is unavailable</p><p>It can’t be opened just now. Upload your artwork instead, or try again later. Your gift set is kept.</p></div></div>`
      : `<p class="hk-body-sm">The design tool opens with this product, so your design fits its print areas.</p>
      <dl class="hk-gs-dl"><div><dt>Product</dt><dd>${esc(c.name)}</dd></div><div><dt>Colour</dt><dd>${esc(variantText(c) || '—')}</dd></div><div><dt>Print areas</dt><dd>${esc(areas)}</dd></div><div><dt>Existing artwork</dt><dd>${f ? esc(f.name) : 'None'}</dd></div></dl>
      <p class="hk-gs-note hk-gs-note--quiet" data-proto>${icon('science')}<span>Prototype: the PrintXpand design tool is not connected. On the live site it opens here and returns your design to this product; your other choices are kept.</span></p>`;
    $('[data-gs-design-go]').hidden = down;
    HK.openDialog('gs-design', opener);
  }
  $('[data-gs-design-go]').addEventListener('click', () => {
    slotRef(designTarget).set({ name: 'Design in the design tool', ref: `px-${Date.now().toString(36)}`, from: 'design' }); HK.closeDialog('gs-design');
    HK.toast('Prototype: the design tool is not connected. The product shows the design as started, not saved.');
    changed({ panel: true });
  });

  /* Review gift set ---------------------------------------------------------- */
  const artLine = (c) => { const a = cfg.comps[c.id].artwork || {}; const e = ev.comp[c.id];
    if (a.mode === 'pieces') return `Different artwork on each piece · ${(a.groups || []).map((g, i) => `group ${i + 1}: ${num(Number(g.qty) || 0)} pieces, ${G.fileOk(g.file) ? esc(g.file.name) : '<span class="is-missing">artwork needed</span>'}`).join('; ')}`;
    if (a.mode === 'colours') return `Different artwork for each colour · ${e.colours.map((x) => `${esc(G.colourLabel(x.colour))}: ${G.fileOk((a.colours || {})[x.colour]) ? esc(a.colours[x.colour].name) : '<span class="is-missing">artwork needed</span>'}`).join('; ')}`;
    return G.fileOk(a.file) ? `${esc(a.file.name)} · ${esc(NOTE[a.file.from] || '')}` : a.file && a.file.from === 'design' ? 'Design started, not saved yet' : '<span class="is-missing">Artwork needed</span>'; };
  function reviewHTML() {
    const pr = ev.pricing;
    const compRows = S.components.map((c) => {
      const st = cfg.comps[c.id]; const e = ev.comp[c.id]; const on = G.activePositions(c, st);
      const s = configurable.includes(c) ? statusOf(c) : { key: 'none', label: c.role === 'packaging' ? 'Included packaging' : 'Included' };
      const iss = issuesFor(c, ['set', 'branding', 'artwork']);
      return `<li class="hk-gs-rv"><details class="hk-gs-rv__det"${iss.some((i) => i.level === 'error') ? ' open' : ''}>
        <summary class="hk-gs-rv__sum"><span class="hk-gs-rv__media"><img src="${c.img}" alt="" width="56" height="56" loading="lazy"></span><span class="hk-gs-rv__text"><span class="hk-gs-rv__name">${esc(c.name)}</span><span class="hk-gs-rv__meta">${[c.sku ? esc(c.sku) : 'Part of the set', esc(variantText(c)), `${c.qtyPerSet} per set`].filter(Boolean).join(' · ')}</span></span>${chip(s)}${icon('expand_more', 'hk-gs-rv__chev')}</summary>
        <div class="hk-gs-rv__body">
          <dl class="hk-gs-dl">
            <div><dt>Total quantity</dt><dd>${num(e.pieces)} pieces</dd></div>
            ${e.colours.length ? `<div><dt>Colour</dt><dd>${e.colours.map((x) => `${HK.swatchDot(x.colour)}${esc(G.colourLabel(x.colour))}${e.colours.length > 1 ? ` ${num(x.qty)}` : ''}`).join(', ')}</dd></div>` : ''}
            ${st.brand === 'brand' ? `${on.map((p) => `<div><dt>${esc(p.label)}</dt><dd>${esc(methodName(st.pos[p.id].method) || 'Method needed')}${st.pos[p.id].size ? ` · ${esc(st.pos[p.id].size)}` : ''}</dd></div>`).join('')}<div><dt>Artwork</dt><dd>${on.length ? artLine(c) : '—'}</dd></div>${st.notes ? `<div><dt>Instructions</dt><dd>${esc(st.notes)}</dd></div>` : ''}`
              : `<div><dt>Branding</dt><dd>${c.branding ? (st.brand === 'none' ? 'Unbranded' : 'Not chosen yet') : c.role === 'packaging' ? 'Included packaging, not printable' : 'Not printable'}</dd></div>`}
            ${st.brand === 'brand' ? `<div><dt>Branding charge</dt><dd>${pr.brandingPending ? 'Confirmed after artwork review' : pr.brandingSample ? 'Included in the branding total (sample figure)' : 'Included in the branding total'}</dd></div>` : ''}
          </dl>
          ${issueBox(iss, `gs-rv-issues-${c.id}`)}
          ${configurable.includes(c) ? `<p class="hk-gs-rv__edit"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-gs-goto="customise|${c.id}">${icon('edit')}<span>Edit<span class="sr-only"> ${esc(c.name)}</span></span></button></p>` : ''}
        </div></details></li>`;
    }).join('');
    const ups = S.packaging.upgrades;
    return `<div class="hk-gs-review">
      <section class="hk-gs-review__main" aria-labelledby="gs-review-title">
        <div class="hk-gs-panel__head"><h2 class="hk-gs-panel__title" id="gs-review-title" tabindex="-1">Review gift set</h2><p class="hk-gs-panel__text">Check every product before you add the set to your cart or request a quote. Delivery and payment come next, at checkout.</p></div>
        <div class="hk-gs-card hk-gs-over">
          <div class="hk-gs-over__media"><img src="${S.img}" alt="${esc(S.name)}" width="144" height="144" decoding="async"></div>
          <div class="hk-gs-over__text">
            <p class="hk-gs-over__line">${esc(G.RULES.line)} · <span class="hk-num">${esc(S.sku)}</span></p>
            <p class="hk-gs-over__name">${esc(S.name)}</p>
            <p class="hk-gs-over__meta">${S.components.length} products per set · ${esc(S.packaging.included)}</p>
            <div class="hk-gs-over__stock">${HK.stockHTML({ key: ev.out ? 'out' : 'in' })}<span class="hk-gs-over__avail" data-gs-avail>${esc(availText())}</span></div>
            <div class="hk-field hk-gs-qty"><label class="hk-label" for="gs-qty">Number of sets</label><div class="hk-qty"><div class="hk-stepper" data-hk-stepper data-unit="sets"><button type="button" class="hk-stepper__btn" data-hk-step="down" aria-label="Decrease number of sets">${icon('remove', 'icon-20')}</button><input class="hk-stepper__input" id="gs-qty" type="number" inputmode="numeric" min="1" max="100000" step="1" value="${cfg.qty}" data-gs-qty aria-describedby="gs-qty-msg"><button type="button" class="hk-stepper__btn" data-hk-step="up" aria-label="Increase number of sets">${icon('add', 'icon-20')}</button></div><span class="hk-qty__moq">sets</span></div><div id="gs-qty-msg" data-gs-qty-msg>${qtyMsgHTML()}</div></div>
          </div>
        </div>
        <h3 class="hk-gs-review__h">Included products</h3>
        <ul class="hk-gs-rvlist" role="list">${compRows}</ul>
        <h3 class="hk-gs-review__h">Packaging</h3>
        <div class="hk-gs-card">
          <p class="hk-gs-note">${icon('inventory_2')}<span><strong>Included:</strong> ${esc(S.packaging.included)}. Part of the set price, never charged twice.</span></p>
          ${ups.length ? `<fieldset class="hk-gs-field"><legend class="hk-gs-field__label">Packaging upgrades<span class="hk-gs-field__hint">Optional, charge confirmed by our team</span></legend><ul class="hk-addons" role="list">${ups.map((u) => `<li class="hk-addon"><label class="hk-check"><input type="checkbox" data-gs-pack="${u.id}"${cfg.packaging[u.id] ? ' checked' : ''}><span>${esc(u.label)}</span></label><span class="hk-addon__status">${QUOTED}</span><p class="hk-addon__desc">${esc(u.text)}</p></li>`).join('')}</ul></fieldset>` : ''}
        </div>
      </section>
      <aside class="hk-gs-review__aside" aria-labelledby="gs-sum-title">
        <section class="hk-order-sum hk-order-sum--estimate hk-gs-sum">
          <h2 class="hk-cost__title" id="gs-sum-title">Your estimate</h2>
          <div class="hk-cost hk-cost--flat" data-gs-cost></div>
          <div data-gs-elig></div>
          <div class="hk-pdp-actions hk-gs-sum__actions" data-gs-actions></div>
          <div data-gs-result tabindex="-1"></div>
        </section>
      </aside>
    </div>`;
  }
  // Quantity messages in Review: the branded minimum with a fix, then any other set-level message
  function qtyMsgHTML() {
    const q = ev.issues.filter((i) => i.stage === 'set' && !i.comp && !/start at/.test(i.msg));
    return `${moqNote()}${q.length ? `<p class="hk-field-msg hk-field-msg--error" role="status">${esc(q.map((i) => i.msg).join(' '))}</p>` : ''}`;
  }
  const row = (dt, dd, cls = '', small = '', attr = '') => `<div class="hk-cost__row"><dt>${dt}${small ? `<small>${small}</small>` : ''}</dt><dd${cls ? ` class="${cls}"` : ''}${attr}>${dd}</dd></div>`;
  function renderSummary() {
    const el = $('[data-gs-cost]'); if (!el) return;
    const pr = ev.pricing; const demoP = C.demoPrices ? ' data-proto' : '';
    const rows = [
      row('Gift set price per set', pr.unit != null ? money(pr.unit) : 'On request', pr.unit == null ? 'is-request' : '', pr.list && pr.list !== 'List price' ? esc(pr.list) : '', pr.unit != null ? demoP : ''),
      row('Quantity', G.units(cfg.qty), '', `${S.components.length} products per set · ${num(S.components.reduce((a, c) => a + G.pieces(cfg, c), 0))} pieces in total`),
      row('Gift sets subtotal', pr.subtotal != null ? money(pr.subtotal) : 'On request', pr.subtotal == null ? 'is-request' : '', '', pr.subtotal != null ? demoP : ''),
      pr.positions ? row('Branding and customisation', pr.brandingPending ? QUOTED : money(pr.branding), pr.brandingPending ? 'is-quoted' : '', pr.brandingPending ? `${pr.positions} print ${pr.positions === 1 ? 'area' : 'areas'}, confirmed after artwork review` : pr.brandingSample ? 'Sample figure for review, not a HAK price' : `${pr.positions} print ${pr.positions === 1 ? 'area' : 'areas'}`, pr.brandingSample ? ' data-proto' : '') : '',
      pr.packagingPending ? row('Packaging upgrades', QUOTED, 'is-quoted', S.packaging.upgrades.filter((u) => cfg.packaging[u.id]).map((u) => esc(u.label)).join(', ')) : '',
      row('Tax', 'Included', 'is-muted', '5% VAT included in the prices'),
      row('Delivery', 'At checkout', 'is-muted'),
    ].join('');
    const total = pr.confirmedTotal == null ? ['On request', 'Confirmed in your quotation'] : pr.complete ? [money(pr.confirmedTotal), 'Including 5% VAT, excluding delivery'] : [money(pr.confirmedTotal), 'Confirmed so far. Pending charges are added when confirmed'];
    el.innerHTML = `<dl class="hk-cost__rows" style="margin:0">${rows}</dl><dl style="margin:0"><div class="hk-cost__total"><dt>${pr.complete ? 'Estimated total' : 'Confirmed subtotal'}<small>${total[1]}</small></dt><dd${pr.confirmedTotal == null ? ' class="is-request"' : demoP}>${total[0]}</dd></div></dl>`;
    const reasons = ev.quoteReasons; const blockers = ev.incomplete;
    $('[data-gs-elig]').innerHTML = [
      blockers.length ? `<div class="hk-alert hk-alert--warning hk-gs-elig" role="status">${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">${blockers.length === 1 ? 'One thing to finish' : `${blockers.length} things to finish`}</p><ul class="hk-gs-issues__list">${blockers.slice(0, 6).map((i) => `<li>${i.comp ? `<button type="button" class="hk-btn--link" data-gs-goto="customise|${i.comp}">${esc(comp(i.comp).name)}</button>: ` : ''}${esc(i.msg)}</li>`).join('')}</ul></div></div>` : '',
      !blockers.length && reasons.length ? `<div class="hk-alert hk-gs-elig" role="status">${icon('request_quote')}<div class="hk-alert__body"><p class="hk-alert__title">Ordered by quotation</p>${reasons.length > 1 ? `<ul class="hk-gs-issues__list">${reasons.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : `<p>${esc(reasons[0])}</p>`}</div></div>` : '',
      !blockers.length && !reasons.length && (pr.brandingPending || pr.packagingPending) ? `<p class="hk-order__reason">${icon('schedule')}<span>Pending charges are confirmed by our team after you order, so your order is sent as an order request. Nothing is charged before you agree.</span></p>` : '',
    ].join('');
    const upd = !!editing;
    const cart = ev.perm.cart && !reasons.length ? `<button type="button" class="hk-btn hk-btn--lg hk-btn--block" data-gs-cart>${icon('add_shopping_cart')}<span data-label>${upd && editing.list === 'lines' ? 'Update cart item' : 'Add to cart'}</span></button>` : '';
    const quote = ev.perm.quote ? `<button type="button" class="hk-btn hk-btn--lg hk-btn--block ${cart ? 'hk-btn--secondary' : ''}" data-gs-quote>${icon('request_quote')}<span data-label>${upd && editing.list === 'quotes' ? 'Update quote item' : 'Request a quote'}</span></button>` : '';
    $('[data-gs-actions]').innerHTML = cart || quote ? `${cart}${quote}` : `<p class="hk-order__reason">${icon('block')}<span>This gift set can’t be ordered online right now. <a class="hk-link" href="contact.html"><span class="hk-link__text">Contact our team</span></a>.</span></p>`;
  }

  /* Render ----------------------------------------------------------------- */
  function renderStage(o = {}) {
    const box = $('[data-gs-stage]'); slots.clear();
    if (cfg.stage === 'customise') { const c = active(); box.innerHTML = `<section class="hk-gs-panel hk-gs-comp" aria-labelledby="gs-comp-title">${headHTML(c)}${colourHTML(c)}${brandingHTML(c)}</section>`; }
    else box.innerHTML = reviewHTML();
    HK.init(box);
    mountSlots(box);
    if (cfg.stage === 'review') renderSummary();
    if (!o.keepFocus && o.focus) { const t = $('#gs-comp-title, #gs-review-title', box); if (t) t.focus({ preventScroll: true }); }
  }
  function renderFoot() {
    const foot = $('[data-gs-foot]'); foot.hidden = false;
    const cust = cfg.stage === 'customise';
    const i = cust ? configurable.indexOf(active()) : -1;
    const prev = $('[data-gs-prev]'); const next = $('[data-gs-next-comp]');
    prev.hidden = !cust || i <= 0; next.hidden = !cust || i < 0 || i >= configurable.length - 1;
    if (cust && i > 0) $('[data-gs-prev-label]').textContent = configurable[i - 1].name;
    if (cust && i < configurable.length - 1) $('[data-gs-next-comp-label]').textContent = configurable[i + 1].name;
    $('[data-gs-back-stage]').hidden = cust || !configurable.length;
    const go = $('[data-gs-continue]'); go.hidden = !cust;
    go.classList.toggle('is-ready', customiseDone());
    // The primary action is Continue to review on the last product, or once everything is configured; Next is primary before that
    const nextPrimary = cust && !customiseDone() && !next.hidden;
    next.classList.toggle('hk-btn--secondary', !nextPrimary); go.classList.toggle('hk-btn--secondary', nextPrimary);
    requestAnimationFrame(() => { document.body.style.setProperty('--hk-gs-foot-h', `${foot.offsetHeight}px`); document.body.style.setProperty('--hk-gs-head-h', `${$('[data-gs-head]').offsetHeight}px`); });
  }
  function renderAll(o = {}) { ev = G.evaluate(cfg); renderSteps(); renderNav(); renderStage(o); renderFoot(); }
  // A change on the active product: statuses, progress and summary update; the panel re-renders only when asked
  function changed(o = {}) {
    ev = G.evaluate(cfg); save();
    renderSteps(); renderNav(); renderFoot();
    if (o.panel) { renderStage({ keepFocus: true }); return; }
    if (cfg.stage === 'customise') {
      const c = active();
      const hs = $('[data-gs-head-status]'); if (hs) hs.innerHTML = chip(statusOf(c));
      const box = $('#gs-comp-issues'); const fresh = tried || statusOf(c).key === 'attention' ? issueBox(issuesFor(c, ['branding', 'artwork']), 'gs-comp-issues') : '';
      if (box) { if (fresh) box.outerHTML = fresh; else box.remove(); } else if (fresh) { const anchor = $('.hk-gs-adv') || $('.hk-gs-assist'); if (anchor) anchor.insertAdjacentHTML('beforebegin', fresh); }
      const alloc = $('[data-gs-alloc]'); if (alloc) alloc.innerHTML = allocMeter(c, cfg.comps[c.id].artwork);
      $$('[data-gs-colrow]').forEach((li) => { const f = (cfg.comps[c.id].artwork.colours || {})[li.dataset.gsColrow]; const b = $('.hk-gs-status', li); if (b) b.outerHTML = chip(G.fileOk(f) ? { key: 'done', label: 'Artwork added' } : { key: 'required', label: 'Artwork required' }); });
      const cm = $('[data-gs-colour-msg]'); if (cm) { const iss = issuesFor(c, ['set']); cm.hidden = !iss.length; $('span', cm).textContent = iss.map((i) => i.msg).join(' '); }
      const sum = $(`[data-gs-split-sum="${c.id}"]`); if (sum) sum.innerHTML = splitSum(c);
      const mq = $('.hk-gs-moq'); const fm = moqNote(); if (mq && !fm) mq.remove(); else if (mq) mq.outerHTML = fm;
    } else {
      renderSummary();
      const m = $('[data-gs-qty-msg]'); if (m) m.innerHTML = qtyMsgHTML();
      const av = $('[data-gs-avail]'); if (av) av.textContent = availText();
    }
    $('[data-gs-errors]').hidden = true;
  }

  /* Navigation ----------------------------------------------------------------- */
  function goStage(k, o = {}) {
    if (!STAGES.includes(k)) return;
    cfg.stage = k; if (o.comp) cfg.active = o.comp;
    save(); renderAll({ focus: true });
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    live(`${LABEL[k]}${o.comp && k === 'customise' ? `: ${comp(o.comp).name}` : ''}`);
  }
  function goComp(id) {
    cfg.active = id; save(); renderNav(); renderStage({ focus: true }); renderFoot();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    const c = comp(id); live(`${c.name}, ${statusOf(c).label}`);
  }
  function showErrors(list) {
    const box = $('[data-gs-errors]');
    box.innerHTML = `${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">Before you review your gift set</p><ul class="hk-gs-issues__list">${list.map((i) => `<li>${i.comp ? `<button type="button" class="hk-btn--link" data-gs-goto="customise|${i.comp}">${esc(comp(i.comp).name)}</button>: ` : ''}${esc(i.msg)}</li>`).join('')}</ul></div>`;
    box.hidden = false; box.focus();
  }
  function continueStage() {
    ev = G.evaluate(cfg); tried = true;
    const errs = [];
    configurable.forEach((c) => {
      if (c.branding && cfg.comps[c.id].brand == null) errs.push({ comp: c.id, msg: 'Choose Add branding or Keep unbranded.' });
      else ev.issues.filter((i) => i.comp === c.id && i.level === 'error').forEach((i) => errs.push(i));
    });
    if (errs.length) { renderStage({ keepFocus: true }); showErrors(errs); return; }
    cfg.setConfirmed = true;
    goStage('review');
  }

  /* Events ------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const cb = t.closest('[data-gs-comp]'); if (cb) { if (t.closest('#gs-sheet')) HK.closeDialog('gs-sheet'); goComp(cb.dataset.gsComp); return; }
    if (t.closest('[data-gs-picker]')) { HK.openDialog('gs-sheet', t.closest('[data-gs-picker]')); return; }
    const step = t.closest('[data-gs-step]');
    if (step) { e.preventDefault(); if (step.dataset.gsStep === cfg.stage) return; if (step.dataset.gsStep === 'review') continueStage(); else goStage('customise'); return; }
    const go = t.closest('[data-gs-goto]'); if (go) { e.preventDefault(); const [k, id] = go.dataset.gsGoto.split('|'); if (cfg.stage === k && id) goComp(id); else goStage(k, { comp: id || '' }); return; }
    if (t.closest('[data-gs-prev]')) { const i = configurable.indexOf(active()); if (i > 0) goComp(configurable[i - 1].id); return; }
    if (t.closest('[data-gs-next-comp]')) { const i = configurable.indexOf(active()); if (i < configurable.length - 1) goComp(configurable[i + 1].id); return; }
    if (t.closest('[data-gs-continue]')) { continueStage(); return; }
    if (t.closest('[data-gs-back-stage]')) { goStage('customise'); return; }
    const sq = t.closest('[data-gs-setqty]'); if (sq) { cfg.qty = Number(sq.dataset.gsSetqty); const q = $('[data-gs-qty]'); if (q) q.value = cfg.qty; changed({ panel: cfg.stage === 'customise' }); live(`Quantity set to ${G.units(cfg.qty)}.`); return; }
    // Print areas
    const tab = t.closest('[data-gs-area-tab]'); if (tab) { areaTab[cfg.active] = tab.dataset.gsAreaTab; rerenderAreas(`[data-gs-area-tab="${tab.dataset.gsAreaTab}"]`); return; }
    const nx = t.closest('[data-gs-area-next]');
    if (nx) { if (nx.dataset.gsAreaNext === 'art') { const a = $('#gs-art'); if (a) { a.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); a.focus({ preventScroll: true }); } return; } areaTab[cfg.active] = nx.dataset.gsAreaNext; rerenderAreas(`[data-gs-area-tab="${nx.dataset.gsAreaNext}"]`); return; }
    // Artwork
    const md = t.closest('[data-gs-mode]');
    if (md) {
      if (md.getAttribute('aria-disabled') === 'true') { live(md.querySelector('.hk-gs-artopt__why').textContent); return; }
      const c = active(); const a = cfg.comps[c.id].artwork;
      a.mode = a.mode === md.dataset.gsMode ? 'standard' : md.dataset.gsMode; // choosing the selected option again turns it off; other data is kept
      if (a.mode === 'pieces' && (!a.groups || !a.groups.length)) a.groups = [{ id: 'g1', qty: G.pieces(cfg, c), file: a.file || null }];
      changed({ panel: true }); const nb = $(`[data-gs-mode="${md.dataset.gsMode}"]`); if (nb) nb.focus();
      live(a.mode === 'standard' ? 'Advanced artwork option turned off.' : `${md.querySelector('.hk-gs-artopt__title').textContent} selected.`);
      return;
    }
    if (t.closest('[data-gs-gadd]')) {
      const c = active(); const a = cfg.comps[c.id].artwork;
      const total = a.groups.reduce((x, g) => x + (Number(g.qty) || 0), 0); const rest = Math.max(0, G.pieces(cfg, c) - total);
      const id = `g${Date.now().toString(36)}`; a.groups.push({ id, qty: rest || '', file: null });
      changed({ panel: true }); const f = $(`#gs-gq-${id}`); if (f) f.focus(); live(`Artwork group ${a.groups.length} added${rest ? ` with the ${num(rest)} remaining pieces` : ''}.`);
      return;
    }
    const gr = t.closest('[data-gs-grm]');
    if (gr) { const a = cfg.comps[active().id].artwork; const i = a.groups.findIndex((g) => g.id === gr.dataset.gsGrm); a.groups.splice(i, 1); changed({ panel: true }); const nx2 = $('[data-gs-gadd]'); if (nx2) nx2.focus(); live(`Artwork group ${i + 1} removed. Its pieces are unallocated.`); return; }
    const lib = t.closest('[data-slot-library]'); if (lib) { openLibrary(lib.dataset.slotLibrary, lib); return; }
    const des = t.closest('[data-slot-design]'); if (des) { openDesign(des.dataset.slotDesign, des); return; }
    const ret = t.closest('[data-slot-return]'); if (ret) { slotRef(ret.dataset.slotReturn).set({ name: 'Design from the design tool', ref: `px-${Date.now().toString(36)}`, from: 'printxpand' }); changed({ panel: true }); live('Design returned from the design tool.'); return; }
    if (t.closest('[data-gs-exit]') || (t.closest('[data-gs-exit-link]') && dirty)) { e.preventDefault(); askExit(t.closest('[data-gs-exit], [data-gs-exit-link]')); return; }
    if (t.closest('[data-gs-cart]')) { submit('cart', t.closest('[data-gs-cart]')); return; }
    if (t.closest('[data-gs-quote]')) { submit('quote', t.closest('[data-gs-quote]')); return; }
    // Colour swatches: main.js selects the swatch; this keeps the configuration in step
    const sw = t.closest('[data-gs-colour] .hk-swatch');
    if (sw && sw.getAttribute('aria-disabled') !== 'true') { const cid = sw.closest('[data-gs-colour]').dataset.gsColour; cfg.comps[cid].colour = sw.dataset.colour; const v = $('.hk-gs-sec__value'); if (v) v.textContent = G.colourLabel(sw.dataset.colour); changed({}); }
  });
  function rerenderAreas(focusSel) {
    const box = $('[data-gs-areas]'); if (!box) return;
    box.innerHTML = areasHTML(active()); HK.init(box);
    const f = focusSel && $(focusSel, box); if (f) f.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', (e) => {
    const sw = e.target.closest && e.target.closest('[data-gs-colour]');
    if (sw && /^Arrow/.test(e.key)) requestAnimationFrame(() => { const on = $('.hk-swatch[aria-checked="true"]', sw); if (on) { cfg.comps[sw.dataset.gsColour].colour = on.dataset.colour; const v = $('.hk-gs-sec__value'); if (v) v.textContent = G.colourLabel(on.dataset.colour); changed({}); } });
    // Print-area tabs: arrows move (selection follows focus), Home and End jump to the ends
    const tb = e.target.closest && e.target.closest('[data-gs-area-tab]');
    if (tb) {
      const P = active().branding.positions.map((p) => p.id); const i = P.indexOf(tb.dataset.gsAreaTab);
      const rtl = document.documentElement.dir === 'rtl';
      const d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? P.length - 1 : d != null ? (i + d + P.length) % P.length : null;
      if (j == null) return;
      e.preventDefault(); areaTab[cfg.active] = P[j]; rerenderAreas(`[data-gs-area-tab="${P[j]}"]`);
    }
  });
  root.addEventListener('change', (e) => {
    const t = e.target; const c = cfg.stage === 'customise' ? active() : null;
    if (t.name === 'gs-brand') {
      cfg.comps[c.id].brand = t.value; if (t.value === 'brand') autoArea(c);
      changed({ panel: true }); const r = $(`input[name="gs-brand"][value="${t.value}"]`); if (r) r.focus();
      live(t.value === 'none' ? `${c.name} kept unbranded.` : `Branding added to the ${c.name.toLowerCase()}. Choose a printing method.`); return;
    }
    if (t.name === 'gs-method') { const pid = areaTab[c.id]; setArea(c, pid, t.value); changed({ panel: true }); const r = $(`input[name="gs-method"][value="${t.value}"]`); if (r) r.focus({ preventScroll: true }); live(`${methodName(t.value)} on the ${c.branding.positions.find((p) => p.id === pid).label.toLowerCase()}.`); return; }
    if (t.matches('[data-gs-area-on]')) {
      const pid = areaTab[c.id]; const a = c.branding.positions.find((p) => p.id === pid);
      if (t.checked) setArea(c, pid, (cfg.comps[c.id].pos[pid] || {}).method || a.methods[0]);
      else { setArea(c, pid, null); HK.toast(`Printing removed from the ${a.label.toLowerCase()}.`); }
      changed({ panel: true }); const f = $('[data-gs-area-on]'); if (f) f.focus({ preventScroll: true }); return;
    }
    if (t.name === 'gs-size') { const pid = areaTab[c.id]; cfg.comps[c.id].pos[pid].size = t.value; changed({}); return; }
    if (t.matches('[data-gs-split]')) {
      const st = cfg.comps[c.id];
      if (t.checked) { st.split = Object.fromEntries(c.variants.map((v) => [v, v === st.colour ? G.pieces(cfg, c) : 0])); } else { const best = Object.entries(st.split || {}).sort((a, b) => b[1] - a[1])[0]; st.colour = best ? best[0] : st.colour; st.split = null; }
      changed({ panel: true }); const f = $(`[data-gs-split="${c.id}"]`); if (f) f.focus(); return;
    }
    if (t.matches('[data-gs-pack]')) { cfg.packaging[t.dataset.gsPack] = t.checked; changed({}); }
  });
  root.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('[data-gs-qty]')) { const v = Math.round(Number(t.value)); if (Number.isFinite(v) && v > 0) { cfg.qty = v; changed({}); } return; }
    if (t.matches('[data-gs-split-qty]')) { const st = cfg.comps[t.dataset.gsSplitQty]; st.split[t.dataset.colour] = Math.max(0, Math.round(Number(t.value) || 0)); changed({}); return; }
    if (t.matches('[data-gs-notes]')) { cfg.comps[active().id].notes = t.value; save(); return; }
    if (t.matches('[data-gs-gqty]')) { const a = cfg.comps[active().id].artwork; const g = a.groups.find((x) => x.id === t.dataset.gsGqty); const v = t.value.trim(); g.qty = v === '' ? '' : Number(v); t.setAttribute('aria-invalid', String(!(Number.isInteger(Number(v)) && Number(v) > 0))); changed({}); }
  });
  // The stepper buttons (main.js) change the value without an input event
  root.addEventListener('click', (e) => { if (e.target.closest('[data-hk-step]')) requestAnimationFrame(() => { const q = $('[data-gs-qty]'); if (q && Number(q.value) !== cfg.qty) { cfg.qty = Math.max(1, Number(q.value) || 1); changed({}); } }); });

  /* Exit ---------------------------------------------------------------------------- */
  const exitTo = () => (editing ? (editing.list === 'quotes' ? 'quote.html' : 'cart.html') : productHref);
  let exitHref = '';
  function askExit(btn) {
    exitHref = btn && btn.matches('[data-gs-exit-link]') ? btn.getAttribute('href') : exitTo();
    if (!dirty) { location.href = exitHref; return; }
    $('[data-gs-exit-text]').textContent = editing
      ? 'Changes you made here are not applied to your cart item until you confirm them in Review gift set.'
      : 'Your choices are kept in this browser tab, so you can continue later from the product page. Uploaded files need to be added again after the page reloads.';
    HK.openDialog('gs-exit', btn);
  }
  $('#gs-exit').addEventListener('close', () => { if ($('#gs-exit').returnValue === 'leave') location.href = exitHref; });

  /* Add to cart / Request a quote ---------------------------------------------- */
  let busy = false;
  function submit(kind, btn) {
    if (busy) return;
    ev = G.evaluate(cfg); renderSummary();
    const blockers = kind === 'cart' ? ev.incomplete : ev.incomplete.filter((i) => i.stage === 'branding' || i.stage === 'artwork' || (i.stage === 'set' && (i.comp || /Enter the number/.test(i.msg))));
    if (blockers.length) { const el = $('[data-gs-elig] .hk-alert'); if (el) { el.setAttribute('tabindex', '-1'); el.focus(); } return; }
    if (kind === 'cart' && !ev.canCart) return;
    if (kind === 'quote' && !ev.canQuote) return;
    busy = true; HK.setLoading(btn, true);
    setTimeout(() => {
      busy = false; HK.setLoading(btn, false);
      const res = $('[data-gs-result]');
      if (G.proto.cart() === 'fail') { // simulated failure: the configuration is kept
        res.innerHTML = `<div class="hk-alert hk-alert--error hk-buy__added" role="alert">${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">We couldn’t ${kind === 'cart' ? 'add the gift set to your cart' : 'add the gift set to your quote basket'}</p><p>Your configuration is kept. Try again in a moment.</p></div></div>`;
        res.focus(); return;
      }
      const l = G.line(cfg); let saved;
      const store = CM.cart.load();
      if (kind === 'cart') {
        if (editing && editing.list === 'lines') saved = CM.cart.update(editing.id, l);
        else { if (editing && editing.list === 'quotes') { store.quotes = store.quotes.filter((x) => x.id !== editing.id); CM.cart.save(store); } saved = CM.cart.add(l); }
      } else if (editing && editing.list === 'quotes') { const c = CM.cart.load(); const i = c.quotes.findIndex((x) => x.id === editing.id); c.quotes[i] = { ...l, id: editing.id }; CM.cart.save(c); saved = c.quotes[i]; }
      else { if (editing && editing.list === 'lines') { store.lines = store.lines.filter((x) => x.id !== editing.id); CM.cart.save(store); } saved = CM.cart.addQuote(l); }
      CM.syncBadge(); G.store.clear(sku); dirty = false;
      const wasEdit = editing && ((kind === 'cart' && editing.list === 'lines') || (kind === 'quote' && editing.list === 'quotes'));
      editing = { id: saved.id, list: kind === 'cart' ? 'lines' : 'quotes' }; cfg.lineId = saved.id; cfg.list = editing.list;
      if (kind === 'quote') { location.href = `quote.html?added=${encodeURIComponent(saved.id)}`; return; }
      const pr = ev.pricing; const b = ev.brandedCount;
      res.innerHTML = `<div class="hk-alert hk-alert--success hk-buy__added hk-gs-added" role="status">${icon('check_circle')}<div class="hk-alert__body">
        <p class="hk-alert__title">${wasEdit ? 'Gift set updated in your cart' : 'Gift set added to your cart'}</p>
        <div class="hk-gs-added__item"><img src="${S.img}" alt="" width="48" height="48"><p><strong>${esc(S.name)}</strong><br>${G.units(cfg.qty)} · ${pr.subtotal != null ? `${money(pr.confirmedTotal)} confirmed` : 'price on request'} · ${b ? `${b} ${b === 1 ? 'item' : 'items'} branded${pr.brandingPending ? ', branding pending' : ''}` : 'unbranded'}</p></div>
        <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="cart.html">${icon('shopping_cart')}<span>View cart</span></a><a class="hk-btn hk-btn--secondary hk-btn--sm" href="products.html?category=gift-sets"><span>Continue shopping</span></a></p></div></div>`;
      renderSummary(); res.focus();
    }, 700);
  }

  /* Prototype controls (separate from the customer interface) ----------------- */
  if (CM) {
    CM.protoPanel({ actions: true });
    const body = $('[data-hk-proto-commerce] .hk-proto__body');
    if (body) {
      const r = (name, v, label, on) => `<label class="hk-check"><input type="radio" name="${name}" value="${v}"${on ? ' checked' : ''}><span>${esc(label)}</span></label>`;
      body.insertAdjacentHTML('beforeend', `<fieldset class="hk-proto__group"><legend>GiftSuite branding price</legend>${r('hkg-br', 'pending', 'Pending (as supplied)', G.proto.branding() !== 'confirmed')}${r('hkg-br', 'confirmed', 'Confirmed (sample figures)', G.proto.branding() === 'confirmed')}</fieldset>
        <fieldset class="hk-proto__group"><legend>Add to cart result</legend>${r('hkg-cart', 'success', 'Succeeds', G.proto.cart() !== 'fail')}${r('hkg-cart', 'fail', 'Fails', G.proto.cart() === 'fail')}</fieldset>
        <p class="hk-proto__note">Also: <a href="?sku=HK474">HK474 (3 items)</a> · <a href="?sku=HK0511">HK0511 (4, price on request)</a> · <a href="?sku=HK533">HK533 (6, colours)</a> · <a href="?sku=HK534">HK534 (out of stock)</a> · <a href="?sku=${sku}&amp;demo=px-unavailable">design tool down</a> · <a href="?sku=${sku}&amp;demo=upload-error">upload fails</a></p>`);
      body.addEventListener('change', (e) => {
        if (e.target.name === 'hkg-br') { try { sessionStorage.setItem('hk-proto-gs-branding', e.target.value); } catch (er) { /* */ } changed({ panel: cfg.stage === 'customise' }); }
        if (e.target.name === 'hkg-cart') { try { sessionStorage.setItem('hk-proto-gs-cart', e.target.value === 'fail' ? 'fail' : 'success'); } catch (er) { /* */ } }
      });
    }
  }

  window.addEventListener('resize', () => { document.body.style.setProperty('--hk-gs-head-h', `${$('[data-gs-head]').offsetHeight}px`); document.body.style.setProperty('--hk-gs-foot-h', `${$('[data-gs-foot]').offsetHeight}px`); }, { passive: true });

  /* Start ------------------------------------------------------------------- */
  setTimeout(() => {
    loading.hidden = true; $('[data-gs-ws]').hidden = false;
    renderAll({ focus: false });
    if (editing) live(`Editing your ${editing.list === 'quotes' ? 'quote item' : 'cart item'}: ${S.name}, ${G.units(cfg.qty)}.`);
  }, demo === 'loading' ? 2000 : 150);
})();
