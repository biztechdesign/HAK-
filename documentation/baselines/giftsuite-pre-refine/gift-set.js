/* ==========================================================================
   HAK Plus — GiftSuite configurator (v3.0.0, D-399)

   customise-gift-set.html?sku=HK533&qty=100         new or resumed configuration
   customise-gift-set.html?sku=HK533&line=l123        edit a cart line in place
   customise-gift-set.html?sku=HK533&quote=q123       edit a quote basket line in place

   A focused full-page workspace (brief §11) with up to four stages, shown only
   when they mean something:
     set       Gift set configuration: quantity and component colours (only when a
               component has selectable colours; skipped when the product page
               already confirmed them)
     branding  per component: Add branding / Keep unbranded, print positions
               (only the component's own), a technique per position
     artwork   per branded component and position: the standard upload, select
               existing artwork, the design tool, and only two advanced options:
               Different artwork on each piece (quantity groups) and Different
               artwork for each colour
     review    Review gift set: every component, packaging, warnings, confirmed and
               pending pricing, Add to cart / Request a quote
   Delivery and payment are not here: they belong to the shared checkout.
   Removed for good (brief §14.6, §15.3): create with text, names and numbers,
   personalisation, logo and text combinations, the "print in multiple colours"
   checkbox, Same artwork on all pieces and Multiple artworks.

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

  /* Load ------------------------------------------------------------------- */
  const sku = (params.get('sku') || 'HK474').toUpperCase();
  const S = G.set(sku);
  const loading = $('[data-gs-loading]');
  const fail = (title, text) => { loading.hidden = true; $('[data-gs-empty]').hidden = false; if (title) $('[data-gs-empty-title]').textContent = title; if (text) $('[data-gs-empty-text]').textContent = text; };
  if (demo === 'error') { fail('We couldn’t load this gift set', 'The gift set details could not be loaded just now. Your saved choices are kept in this browser tab. Try again in a moment.'); return; }
  if (!S) { fail(); return; }
  const productHref = `product.html?sku=${encodeURIComponent(sku)}`;

  // Editing a cart or quote line (brief §25.3): the line's configuration, updated in place on confirm
  let cfg = null; let editing = null;
  const lineId = params.get('line'); const quoteId = params.get('quote');
  if ((lineId || quoteId) && CM) {
    const c = CM.cart.load(); const list = lineId ? 'lines' : 'quotes';
    const l = c[list].find((x) => x.id === (lineId || quoteId));
    if (l && l.gs && l.gs.cfg && l.sku === sku) { cfg = JSON.parse(JSON.stringify(l.gs.cfg)); cfg.qty = Number(l.qty) || cfg.qty; cfg.lineId = l.id; cfg.list = list; cfg.stage = 'review'; editing = { id: l.id, list }; }
  }
  if (!cfg) {
    const saved = G.store.get(sku);
    cfg = saved && !saved.lineId ? saved : G.blank(sku, Number(params.get('qty')) || S.moq.branded);
    if (params.get('qty')) cfg.qty = Math.max(1, Number(params.get('qty')) || cfg.qty);
  }
  // Data may have changed since the configuration was saved: keep only components that still exist
  S.components.forEach((c) => { if (!cfg.comps[c.id]) cfg.comps[c.id] = G.blank(sku, 1).comps[c.id]; });
  Object.keys(cfg.comps).forEach((k) => { if (!S.components.some((c) => c.id === k)) delete cfg.comps[k]; });
  cfg.packaging = cfg.packaging || {};
  const startQty = cfg.qty;

  /* Stages ----------------------------------------------------------------- */
  const LABEL = { set: 'Gift set configuration', branding: 'Branding', artwork: 'Artwork', review: 'Review gift set' };
  const hasSetStage = S.components.some((c) => c.variants);
  const printable = S.components.filter((c) => c.branding);
  const branded = () => S.components.filter((c) => cfg.comps[c.id].brand === 'brand');
  const stages = () => [hasSetStage && 'set', printable.length && 'branding', branded().length && 'artwork', 'review'].filter(Boolean);
  if (!cfg.stage || !stages().includes(cfg.stage)) cfg.stage = hasSetStage && !cfg.setConfirmed ? 'set' : printable.length ? 'branding' : 'review';
  const compsFor = (stage) => (stage === 'artwork' ? branded() : S.components);
  const comp = (id) => S.components.find((c) => c.id === id);
  const activeFor = (stage) => {
    const list = compsFor(stage);
    if (!cfg.active || !list.some((c) => c.id === cfg.active)) cfg.active = (list.find((c) => c.branding) || list[0] || {}).id || '';
    return comp(cfg.active);
  };
  let ev = G.evaluate(cfg);
  let dirty = false;
  const save = () => { dirty = true; if (!editing) G.store.set(cfg); };

  /* Header: set name, steps ------------------------------------------------ */
  $('[data-gs-setname]').textContent = S.name;
  document.title = `Customise ${S.name} | HAK Plus`;
  function renderSteps() {
    const st = stages(); const cur = st.indexOf(cfg.stage);
    $('[data-gs-steps]').innerHTML = `<ol class="hk-steps-ind hk-steps-ind--nav hk-gs-steps">${st.map((k, i) => {
      const done = i < cur && stageDone(k);
      const reachable = i <= cur || st.slice(0, i).every(stageDone);
      return `<li class="hk-steps-ind__item${done ? ' is-complete' : ''}"><a class="hk-steps-ind__link" href="#${k}" data-gs-step="${k}"${k === cfg.stage ? ' aria-current="step"' : ''}${reachable ? '' : ' aria-disabled="true"'}><span class="hk-steps-ind__bar"></span><span class="hk-steps-ind__label"><span class="hk-steps-ind__mark" aria-hidden="true">${done ? icon('check') : i + 1}</span>${esc(LABEL[k])}<span class="sr-only">${done ? ' (completed)' : ''}${reachable ? '' : ' (complete the earlier stages first)'}</span></span></a></li>`;
    }).join('')}</ol><p class="hk-gs-steps__status" aria-hidden="true">Stage ${cur + 1} of ${st.length}: ${esc(LABEL[cfg.stage])}</p>`;
  }
  const stageDone = (k) => {
    if (k === 'set') return !ev.issues.some((i) => i.stage === 'set' && i.level === 'error');
    if (k === 'branding') return S.components.every((c) => ev.comp[c.id].branding.done);
    if (k === 'artwork') return branded().every((c) => ev.comp[c.id].artwork.done);
    return false;
  };

  /* Component navigation (Your gift set) ------------------------------------ */
  const STATUS_ICON = { done: 'check_circle', unbranded: 'block', none: 'inventory_2', todo: 'radio_button_unchecked', progress: 'pending', attention: 'error', required: 'upload_file', design: 'draw', blocked: 'lock' };
  const statusOf = (c, stage) => (stage === 'set' ? { key: ev.comp[c.id].set.done ? 'done' : 'attention', label: ev.comp[c.id].set.label } : ev.comp[c.id][stage]);
  const variantText = (c) => { const cols = ev.comp[c.id].colours; return cols.length > 1 ? cols.map((x) => `${G.colourLabel(x.colour)} ${num(x.qty)}`).join(' · ') : cols[0] ? G.colourLabel(cols[0].colour) : ''; };
  const badge = (s) => `<span class="hk-gs-status hk-gs-status--${s.key}">${icon(STATUS_ICON[s.key] || 'info')}${esc(s.label)}</span>`;
  function navItems(stage) {
    return compsFor(stage).map((c, i, list) => {
      const s = statusOf(c, stage); const on = c.id === cfg.active;
      return `<li><button type="button" class="hk-gs-nav__item${on ? ' is-active' : ''}" data-gs-comp="${c.id}"${on ? ' aria-current="true"' : ''}>
        <span class="hk-gs-nav__thumb hk-media hk-media--contain"><img src="${c.img}" alt="" width="48" height="48" loading="lazy" decoding="async"></span>
        <span class="hk-gs-nav__text"><span class="hk-gs-nav__name">${esc(c.name)}</span><span class="hk-gs-nav__meta">${esc([variantText(c), c.qtyPerSet > 1 ? `${c.qtyPerSet} per set` : ''].filter(Boolean).join(' · ') || (c.role === 'packaging' ? 'Included packaging' : ''))}</span>${badge(s)}</span>
        <span class="sr-only">, product ${i + 1} of ${list.length}${on ? ', selected' : ''}</span>
      </button></li>`;
    }).join('');
  }
  function progressText(stage) {
    if (stage === 'artwork') { const b = branded(); const d = b.filter((c) => ev.comp[c.id].artwork.done).length; return `${d} of ${b.length} ${b.length === 1 ? 'product' : 'products'} with artwork`; }
    const d = printable.filter((c) => ev.comp[c.id].branding.done).length;
    return `${d} of ${printable.length} ${printable.length === 1 ? 'product' : 'products'} configured`;
  }
  function renderNav() {
    const withNav = cfg.stage === 'branding' || cfg.stage === 'artwork';
    const ws = $('[data-gs-ws]'); ws.classList.toggle('has-nav', withNav);
    $('[data-gs-nav]').hidden = !withNav; $('[data-gs-picker]').hidden = !withNav;
    if (!withNav) return;
    $('[data-gs-nav-list]').innerHTML = navItems(cfg.stage);
    $('[data-gs-sheet-list]').innerHTML = navItems(cfg.stage);
    $('[data-gs-progress]').textContent = progressText(cfg.stage);
    $('[data-gs-sheet-progress]').textContent = progressText(cfg.stage);
    const list = compsFor(cfg.stage); const c = activeFor(cfg.stage); const i = list.indexOf(c);
    $('[data-gs-picker]').innerHTML = `<span class="hk-gs-nav__thumb hk-media hk-media--contain"><img src="${c.img}" alt="" width="40" height="40"></span><span class="hk-gs-picker__text"><span class="hk-gs-picker__name">${esc(c.name)}</span><span class="hk-gs-picker__meta">Product ${i + 1} of ${list.length} · ${esc(statusOf(c, cfg.stage).label)}</span></span><span class="hk-gs-picker__all">${icon('unfold_more')}<span>All products</span></span>`;
    $('[data-gs-picker]').setAttribute('aria-label', `${c.name}, product ${i + 1} of ${list.length}, ${statusOf(c, cfg.stage).label}. Show all products`);
  }

  /* Shared bits ---------------------------------------------------------------- */
  const compHead = (c, stage, extra = '') => {
    const s = statusOf(c, stage);
    return `<div class="hk-gs-comp__head">
      <div class="hk-gs-comp__media hk-media hk-media--contain"><img src="${c.img}" alt="${esc(c.name)}" width="96" height="96" decoding="async"></div>
      <div class="hk-gs-comp__text">
        <h2 class="hk-gs-comp__name" id="gs-comp-title" tabindex="-1">${esc(c.name)}</h2>
        <p class="hk-gs-comp__meta">${[c.sku ? `<span class="hk-num">${esc(c.sku)}</span>` : 'Part of the set', variantText(c) ? esc(variantText(c)) : '', `${num(ev.comp[c.id].pieces)} ${ev.comp[c.id].pieces === 1 ? 'piece' : 'pieces'}${c.qtyPerSet > 1 ? ` (${c.qtyPerSet} per set)` : ''}`, extra].filter(Boolean).join(' · ')}</p>
        ${badge(s)}
      </div>
    </div>`;
  };
  const issuesFor = (c, stage) => ev.issues.filter((i) => i.comp === c.id && i.stage === stage);
  const issueBox = (list, id) => (list.length ? `<div class="hk-alert hk-alert--${list.some((i) => i.level === 'error') ? 'warning' : 'neutral'} hk-gs-issues" id="${id}" role="status">${icon('info')}<div class="hk-alert__body"><ul class="hk-gs-issues__list">${list.map((i) => `<li>${esc(i.msg)}</li>`).join('')}</ul></div></div>` : '');

  /* Stage: Gift set configuration (brief §12) --------------------------------- */
  function setStageHTML() {
    const qMsg = ev.issues.filter((i) => i.stage === 'set' && !i.comp);
    return `<section class="hk-gs-panel" aria-labelledby="gs-set-title">
      <div class="hk-gs-panel__head"><h2 class="hk-gs-panel__title" id="gs-set-title" tabindex="-1">Gift set configuration</h2><p class="hk-gs-panel__text">Choose the number of sets and the colours of the products that come in more than one colour. Every product shown is included in each set.</p></div>
      <div class="hk-gs-card">
        <div class="hk-field hk-gs-qty">
          <label class="hk-label" for="gs-qty">Quantity</label>
          <div class="hk-qty"><div class="hk-stepper" data-hk-stepper data-unit="sets"><button type="button" class="hk-stepper__btn" data-hk-step="down" aria-label="Decrease number of sets">${icon('remove', 'icon-20')}</button><input class="hk-stepper__input" id="gs-qty" type="number" inputmode="numeric" min="1" max="100000" step="1" value="${cfg.qty}" data-gs-qty aria-describedby="gs-qty-help gs-qty-msg"><button type="button" class="hk-stepper__btn" data-hk-step="up" aria-label="Increase number of sets">${icon('add', 'icon-20')}</button></div><span class="hk-qty__moq">sets</span></div>
          <p class="hk-help" id="gs-qty-help" data-gs-avail>${availText()}</p>
          <p class="hk-field-msg${qMsg.length ? ' hk-field-msg--error' : ''}" id="gs-qty-msg" role="status" data-gs-qty-msg>${qMsg.map((i) => esc(i.msg)).join(' ')}</p>
        </div>
      </div>
      <ul class="hk-gs-setlist" role="list">${S.components.map((c) => setRowHTML(c)).join('')}</ul>
      <p class="hk-gs-note">${icon('inventory_2')}<span><strong>Packaging included:</strong> ${esc(S.packaging.included)}. It is part of the set price.</span></p>
    </section>`;
  }
  function setRowHTML(c) {
    const st = cfg.comps[c.id]; const need = ev.comp[c.id].pieces;
    let body;
    if (!c.variants) body = `<p class="hk-gs-setrow__fixed">${c.fixed ? `${HK.swatchDot(c.fixed)}${esc(G.colourLabel(c.fixed))} · ` : ''}Fixed in this set</p>`;
    else {
      const sw = HK.swatchesHTML(c.variants.map((v) => ({ value: v, stock: G.stockOf(c, v) > 0 ? '' : 'out' })), { label: `Colour of the ${c.name.toLowerCase()}`, selected: st.split ? '' : st.colour, attrs: `data-gs-colour="${c.id}"` });
      const split = c.multi ? `<label class="hk-check hk-gs-setrow__split"><input type="checkbox" data-gs-split="${c.id}"${st.split ? ' checked' : ''}><span>Split across colours</span></label>` : '';
      const rows = st.split ? `<fieldset class="hk-gs-split"><legend class="sr-only">Pieces per colour for the ${esc(c.name.toLowerCase())}</legend>${c.variants.map((v) => {
        const avail = G.stockOf(c, v);
        return `<div class="hk-gs-split__row"><span class="hk-gs-split__col">${HK.swatchDot(v)}${esc(G.colourLabel(v))}</span><label class="sr-only" for="gs-split-${c.id}-${v}">${esc(G.colourLabel(v))} pieces</label><input class="hk-input hk-input--sm hk-gs-split__qty" id="gs-split-${c.id}-${v}" type="number" inputmode="numeric" min="0" step="1" value="${st.split[v] || 0}" data-gs-split-qty="${c.id}" data-colour="${v}"${avail ? '' : ' disabled'}><span class="hk-gs-split__avail">${avail ? `${num(avail)} available` : 'Out of stock'}</span></div>`;
      }).join('')}<p class="hk-gs-split__sum" data-gs-split-sum="${c.id}">${splitSum(c)}</p></fieldset>` : '';
      body = `<div class="hk-gs-setrow__pick" data-hk-swatch-scope>${st.split ? '' : sw}${split}${rows}</div>`;
    }
    const iss = issuesFor(c, 'set');
    return `<li class="hk-gs-setrow" data-gs-setrow="${c.id}">
      <div class="hk-gs-setrow__media hk-media hk-media--contain"><img src="${c.img}" alt="" width="64" height="64" loading="lazy" decoding="async"></div>
      <div class="hk-gs-setrow__text"><p class="hk-gs-setrow__name">${esc(c.name)}</p><p class="hk-gs-setrow__meta">${[c.sku ? `<span class="hk-num">${esc(c.sku)}</span>` : 'Part of the set', esc(c.spec || ''), `${c.qtyPerSet} per set`, `${num(need)} in total`].filter(Boolean).join(' · ')}</p>${body}
        <p class="hk-field-msg hk-field-msg--error" data-gs-setrow-msg="${c.id}" role="status"${iss.length ? '' : ' hidden'}>${icon('error')}<span>${esc(iss.map((i) => i.msg).join(' '))}</span></p></div>
    </li>`;
  }
  const splitSum = (c) => { const st = cfg.comps[c.id]; const t = Object.values(st.split || {}).reduce((a, b) => a + (Number(b) || 0), 0); const need = G.pieces(cfg, c); return `${num(t)} of ${num(need)} pieces assigned${t === need ? ` ${icon('check_circle')}` : t < need ? ` · ${num(need - t)} remaining` : ` · ${num(t - need)} too many`}`; };
  const availText = () => (ev.out ? 'This gift set is out of stock. You can request a quote.' : `In stock · up to ${G.units(ev.maxSets)} can be assembled now${ev.limiting ? ` (the ${ev.limiting.name} sets the limit)` : ''}.`);

  /* Stage: Branding (brief §14) ---------------------------------------------- */
  function brandingHTML(c) {
    const st = cfg.comps[c.id];
    if (!c.branding) return `${compHead(c, 'branding')}<div class="hk-alert hk-alert--neutral">${icon('info')}<div class="hk-alert__body"><p class="hk-alert__title">No branding available for this item</p><p>${c.role === 'packaging' ? 'The packaging is included as shown and can’t be printed.' : 'This item is included as shown.'}</p></div></div>`;
    const choice = `<fieldset class="hk-gs-field"><legend class="hk-gs-field__label">Branding for this item</legend>
      <div class="hk-rcards hk-rcards--2">
        <label class="hk-rcard"><input type="radio" name="gs-brand" value="brand"${st.brand === 'brand' ? ' checked' : ''}><span class="hk-rcard__title">${icon('brush')}Add branding</span><span class="hk-rcard__text">Choose print positions and a technique for each.</span></label>
        ${c.branding.optional ? `<label class="hk-rcard"><input type="radio" name="gs-brand" value="none"${st.brand === 'none' ? ' checked' : ''}><span class="hk-rcard__title">${icon('block')}Keep unbranded</span><span class="hk-rcard__text">The item as shown, no printing and no artwork.</span></label>` : ''}
      </div>
      ${st.brand === 'none' && Object.values(st.pos).some((p) => p.on) ? `<p class="hk-gs-note hk-gs-note--quiet">${icon('history')}<span>Your print positions are kept. Choose Add branding to use them again.</span></p>` : ''}
    </fieldset>`;
    if (st.brand !== 'brand') return `${compHead(c, 'branding')}${choice}`;
    const multi = (c.branding.max || 1) > 1 && c.branding.positions.length > 1;
    const tiles = c.branding.positions.every((p) => c.pics[p.id]);
    const posHTML = `<fieldset class="hk-gs-field"><legend class="hk-gs-field__label">Print position${multi ? 's' : ''}<span class="hk-gs-field__hint">${multi ? `Choose up to ${c.branding.max}` : 'Choose one'}</span></legend>
      <div class="hk-opts${tiles ? ' hk-opts--tiles' : ''}">${c.branding.positions.map((p) => {
        const on = !!(st.pos[p.id] && st.pos[p.id].on);
        return `<label class="hk-opt${tiles ? ' hk-opt--tile' : ''}"><input type="${multi ? 'checkbox' : 'radio'}" name="gs-pos" value="${p.id}"${on ? ' checked' : ''} aria-describedby="gs-pos-${p.id}-note"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">${tiles ? 'check_circle' : 'check'}</span>${tiles ? `<span class="hk-opt__pic" aria-hidden="true">${c.pics[p.id]}</span>` : ''}<span class="hk-opt__label">${esc(p.label)}</span><span class="sr-only" id="gs-pos-${p.id}-note">${esc(p.methods.map(G.methodLabel).join(', '))}${p.exclusive ? '. Covers the whole item' : ''}</span></label>`;
      }).join('')}</div>
      ${c.branding.positions.some((p) => p.exclusive) ? `<p class="hk-opt-group__help">${esc(c.branding.positions.find((p) => p.exclusive).label)} covers the whole item, so it is printed on its own.</p>` : ''}
    </fieldset>`;
    const on = G.activePositions(c, st);
    const techHTML = on.map((p) => {
      const m = st.pos[p.id].method; const mx = m && D.methods[m];
      return `<fieldset class="hk-gs-field hk-gs-tech" data-gs-tech="${p.id}"><legend class="hk-gs-field__label">Printing technique · ${esc(p.label)}</legend>
        <div class="hk-opts hk-opts--tiles">${p.methods.map((k) => { const x = D.methods[k] || {}; return `<label class="hk-opt hk-opt--tile"><input type="radio" name="gs-tech-${p.id}" value="${k}"${m === k ? ' checked' : ''}><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check_circle</span>${x.icon ? `<span class="hk-opt__pic" aria-hidden="true">${icon(x.icon)}</span>` : ''}<span class="hk-opt__label">${esc(x.label || k)}</span></label>`; }).join('')}</div>
        <p class="hk-opt-group__help"${mx ? '' : ' hidden'}>${mx ? esc(mx.note) : ''}</p>
      </fieldset>`;
    }).join('');
    return `${compHead(c, 'branding')}${choice}${posHTML}${techHTML}${issueBox(issuesFor(c, 'branding'), 'gs-branding-issues')}`;
  }

  /* Stage: Artwork (brief §15–19) ---------------------------------------------- */
  const PIECES_SVG = '<svg viewBox="0 0 72 40" width="72" height="40" focusable="false" aria-hidden="true"><g class="hk-gs-illu__line"><rect x="4" y="8" width="16" height="26" rx="3"/><rect x="28" y="8" width="16" height="26" rx="3"/><rect x="52" y="8" width="16" height="26" rx="3"/></g><g class="hk-gs-illu__mark"><text x="12" y="25">A</text><text x="36" y="25">A</text><text x="60" y="25">B</text></g></svg>';
  const COLOURS_SVG = '<svg viewBox="0 0 72 40" width="72" height="40" focusable="false" aria-hidden="true"><rect class="hk-gs-illu__c1" x="4" y="8" width="16" height="26" rx="3"/><rect class="hk-gs-illu__c2" x="28" y="8" width="16" height="26" rx="3"/><rect class="hk-gs-illu__c3" x="52" y="8" width="16" height="26" rx="3"/><g class="hk-gs-illu__mark hk-gs-illu__mark--inv"><text x="12" y="25">A</text><text x="36" y="25">B</text></g><g class="hk-gs-illu__mark"><text x="60" y="25">C</text></g></svg>';
  let artPos = {}; // active position per component in the artwork stage
  const slots = new Map(); // key → ArtworkUpload
  function artworkHTML(c) {
    const st = cfg.comps[c.id]; const on = G.activePositions(c, st);
    if (!on.length) return `${compHead(c, 'artwork')}<p class="hk-gs-note">${icon('info')}<span>Choose print positions in Branding first.</span></p>`;
    if (!artPos[c.id] || !on.some((p) => p.id === artPos[c.id])) artPos[c.id] = on[0].id;
    const p = on.find((x) => x.id === artPos[c.id]);
    const a = st.art[p.id] || (st.art[p.id] = { mode: 'standard', file: null, groups: [], colours: {} });
    const tabs = on.length > 1 ? `<div class="hk-gs-postabs" role="group" aria-label="Print positions">${on.map((x) => { const sel = x.id === p.id; const okA = posDone(c, x); return `<button type="button" class="hk-gs-postab${sel ? ' is-on' : ''}" aria-pressed="${sel}" data-gs-postab="${x.id}">${icon(okA ? 'check_circle' : 'radio_button_unchecked')}${esc(x.label)}<span class="sr-only">${okA ? ', artwork added' : ', artwork needed'}</span></button>`; }).join('')}</div>` : '';
    const ctx = `<p class="hk-gs-artctx">${icon('place_item')}<span><strong>${esc(p.label)}</strong> · ${esc(G.methodLabel(st.pos[p.id].method))} · ${num(ev.comp[c.id].pieces)} pieces</span></p>`;
    const cols = ev.comp[c.id].colours;
    const colOK = cols.length > 1;
    const opt = (mode, title, text, svg, dis) => `<button type="button" class="hk-gs-artopt${a.mode === mode ? ' is-on' : ''}" aria-pressed="${a.mode === mode}" data-gs-mode="${mode}"${dis ? ` aria-disabled="true" aria-describedby="gs-mode-${mode}-why"` : ''}>
        <span class="hk-gs-artopt__illu">${svg}</span><span class="hk-gs-artopt__text"><span class="hk-gs-artopt__title">${esc(title)}</span><span class="hk-gs-artopt__sub">${esc(text)}</span>${dis ? `<span class="hk-gs-artopt__why" id="gs-mode-${mode}-why">${esc(dis)}</span>` : ''}</span>
        <span class="hk-gs-artopt__check">${icon(a.mode === mode ? 'check_circle' : 'add_circle')}</span></button>`;
    const options = `<div class="hk-gs-field" role="group" aria-labelledby="gs-adv-label"><p class="hk-gs-field__label" id="gs-adv-label">Advanced artwork options<span class="hk-gs-field__hint">Optional</span></p>
      <div class="hk-gs-artopts">
        ${G.RULES.artworkOptions.pieces ? opt('pieces', 'Different artwork on each piece', 'Assign different artwork to individual pieces or quantity groups.', PIECES_SVG, '') : ''}
        ${G.RULES.artworkOptions.colours ? opt('colours', 'Different artwork for each colour', 'Assign artwork to each selected colour variant.', COLOURS_SVG, colOK ? '' : (c.multi ? 'Choose two or more colours in Gift set configuration first.' : 'This item comes in one colour in your set.')) : ''}
      </div>
      ${a.mode !== 'standard' ? `<p class="hk-gs-note hk-gs-note--quiet">${icon('support_agent')}<span>Sets with ${a.mode === 'pieces' ? 'different artwork on each piece' : 'different artwork for each colour'} are arranged by our sales team, so they are ordered by quotation.</span></p>` : ''}
    </div>`;
    let body;
    if (a.mode === 'pieces') body = piecesHTML(c, p, a);
    else if (a.mode === 'colours') body = coloursHTML(c, p, a);
    else body = `<div class="hk-gs-field"><p class="hk-gs-field__label">Artwork</p>${slotHTML(`${c.id}|${p.id}|std`, `Artwork for the ${p.label.toLowerCase()} of the ${c.name.toLowerCase()}`)}</div>`;
    const assist = HK.assistHTML({ cls: 'hk-gs-assist', pose: 'mr-portrait', title: 'Need help with a more complex artwork requirement?', cta: 'Contact our team', message: `Hello HAK Plus, I need help with the artwork for ${S.name} (${S.sku}): ${c.name}, ${p.label}.` });
    return `${compHead(c, 'artwork')}${tabs}${ctx}${options}${body}${issueBox(issuesFor(c, 'artwork'), 'gs-artwork-issues')}${assist}`;
  }
  const posDone = (c, p) => { const a = cfg.comps[c.id].art[p.id]; if (!a) return false; if (a.mode === 'pieces') { const t = (a.groups || []).reduce((x, g) => x + (Number(g.qty) || 0), 0); return t === G.pieces(cfg, c) && a.groups.every((g) => G.fileOk(g.file)); } if (a.mode === 'colours') return ev.comp[c.id].colours.length > 1 && ev.comp[c.id].colours.every((x) => G.fileOk((a.colours || {})[x.colour])); return G.fileOk(a.file); };
  function slotHTML(key, label, compact = false) {
    return `<div class="hk-gs-slot${compact ? ' hk-gs-slot--compact' : ''}" data-slot="${key}" data-slot-label="${esc(label)}"><div data-slot-upload></div>
      <div class="hk-gs-slot__more"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-slot-library="${key}">${icon('photo_library')}<span>Select existing artwork</span></button><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-slot-design="${key}">${icon('draw')}<span>Open design tool</span></button></div></div>`;
  }
  function piecesHTML(c, p, a) {
    const need = G.pieces(cfg, c);
    if (!a.groups || !a.groups.length) a.groups = [{ id: 'g1', qty: need, file: a.file || null }];
    return `<div class="hk-gs-field"><p class="hk-gs-field__label">Artwork groups<span class="hk-gs-field__hint">${num(need)} pieces need artwork</span></p>
      <div class="hk-gs-alloc" data-gs-alloc>${allocMeter(c, a)}</div>
      <ol class="hk-gs-groups" role="list">${a.groups.map((g, i) => `<li class="hk-gs-group" data-gs-group="${g.id}">
        <div class="hk-gs-group__head"><p class="hk-gs-group__title" id="gs-g-${g.id}">Artwork group ${i + 1}</p>
          <div class="hk-gs-group__qty"><label class="hk-label" for="gs-gq-${g.id}">Pieces</label><input class="hk-input hk-input--sm" id="gs-gq-${g.id}" type="number" inputmode="numeric" min="1" step="1" value="${g.qty === '' || g.qty == null ? '' : g.qty}" data-gs-gqty="${g.id}" aria-describedby="gs-g-${g.id} gs-alloc-status"></div>
          ${a.groups.length > 1 ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm hk-gs-group__rm" data-gs-grm="${g.id}">${icon('delete_outline')}<span>Remove<span class="sr-only"> artwork group ${i + 1}</span></span></button>` : ''}
        </div>
        ${slotHTML(`${c.id}|${p.id}|g|${g.id}`, `Artwork for group ${i + 1}`, true)}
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
  function coloursHTML(c, p, a) {
    const cols = ev.comp[c.id].colours;
    if (cols.length < 2) return `<div class="hk-alert hk-alert--warning">${icon('error')}<div class="hk-alert__body"><p>Different artwork for each colour needs two or more colours of this item. <button type="button" class="hk-btn--link" data-gs-goto="set|${c.id}">Choose colours in Gift set configuration</button>, or choose the advanced option again to turn it off.</p></div></div>`;
    a.colours = a.colours || {};
    return `<div class="hk-gs-field"><p class="hk-gs-field__label">Artwork for each colour</p>
      <ul class="hk-gs-colart" role="list">${cols.map((x) => { const f = a.colours[x.colour]; return `<li class="hk-gs-colart__row" data-gs-colrow="${x.colour}">
        <div class="hk-gs-colart__head">${HK.swatchDot(x.colour)}<p class="hk-gs-colart__name" id="gs-col-${c.id}-${x.colour}">${esc(G.colourLabel(x.colour))}</p><p class="hk-gs-colart__meta">${c.sku ? `<span class="hk-num">${esc(c.sku)}</span> · ` : ''}${num(x.qty)} pieces</p>${badge(G.fileOk(f) ? { key: 'done', label: 'Artwork added' } : { key: 'required', label: 'Artwork required' })}</div>
        ${slotHTML(`${c.id}|${p.id}|c|${x.colour}`, `Artwork for ${G.colourLabel(x.colour).toLowerCase()}`, true)}
      </li>`; }).join('')}</ul></div>`;
  }

  /* Artwork slots: state access, mounting, library, design tool -------------- */
  const slotRef = (key) => {
    const [cid, pid, kind, sub] = key.split('|'); const a = cfg.comps[cid].art[pid] || (cfg.comps[cid].art[pid] = { mode: 'standard', file: null, groups: [], colours: {} });
    if (kind === 'std') return { get: () => a.file, set: (f) => { a.file = f; } };
    if (kind === 'g') { const g = a.groups.find((x) => x.id === sub); return { get: () => (g ? g.file : null), set: (f) => { if (g) g.file = f; } }; }
    return { get: () => (a.colours || {})[sub] || null, set: (f) => { a.colours = a.colours || {}; a.colours[sub] = f; } };
  };
  const NOTE = { upload: 'Uploaded, not reviewed yet', library: 'From your artwork library', config: 'Also used in this gift set', design: 'Design started in the design tool, not saved yet', printxpand: 'Saved in the design tool' };
  function mountSlots(scope) {
    $$('[data-slot]', scope).forEach((el) => {
      const key = el.dataset.slot; const ref = slotRef(key); let mounting = true;
      const up = HK.ArtworkUpload($('[data-slot-upload]', el), { id: `gs-up-${key.replace(/[^a-z0-9]+/gi, '-')}`, compact: el.classList.contains('hk-gs-slot--compact'), label: el.dataset.slotLabel,
        onChange: (status, file) => { if (mounting || status === 'assigned') return; if (status === 'uploading') return; ref.set(file ? { name: file.name, ref: `up-${Date.now().toString(36)}`, from: 'upload' } : null); changed({ soft: true }); } });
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
    const used = []; // files already used in this configuration, on other slots
    S.components.forEach((c) => Object.entries(cfg.comps[c.id].art).forEach(([pid, a]) => {
      const add = (f, where) => { if (f && G.fileOk(f) && !used.some((u) => u.name === f.name)) used.push({ ...f, where }); };
      const pl = (c.branding && c.branding.positions.find((x) => x.id === pid) || {}).label || pid;
      add(a.file, `${c.name}, ${pl}`); (a.groups || []).forEach((g) => add(g.file, `${c.name}, ${pl}`)); Object.values(a.colours || {}).forEach((f) => add(f, `${c.name}, ${pl}`));
    }));
    const signed = CM ? CM.account().signedIn : false;
    const unavailable = demo === 'library-unavailable';
    const opt = (f, from, sub) => `<li><button type="button" class="hk-gs-libitem" data-lib-pick="${esc(f.name)}" data-lib-from="${from}">${icon(/\.pdf$/i.test(f.name) ? 'picture_as_pdf' : 'draft')}<span><span class="hk-gs-libitem__name">${esc(f.name)}</span><span class="hk-gs-libitem__sub">${esc(sub)}</span></span></button></li>`;
    $('[data-gs-library-body]').innerHTML = `
      <p class="hk-body-sm hk-text-secondary">Reuse a file for the ${esc(comp(cid).name.toLowerCase())}. Our team checks that it suits this print position and technique before production.</p>
      <h3 class="hk-gs-lib__title">Used in this gift set</h3>
      ${used.length ? `<ul class="hk-gs-lib" role="list">${used.map((f) => opt(f, 'config', f.where)).join('')}</ul>` : '<p class="hk-body-sm hk-text-muted">No artwork added to other items yet.</p>'}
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
    HK.closeDialog('gs-library'); changed({ soft: true }); live(`${f.name} added.`);
  });
  let designTarget = '';
  function openDesign(key, opener) {
    designTarget = key;
    const [cid, pid] = key.split('|'); const c = comp(cid); const st = cfg.comps[cid]; const p = c.branding.positions.find((x) => x.id === pid); const f = slotRef(key).get();
    const down = demo === 'px-unavailable';
    $('[data-gs-design-body]').innerHTML = down ? `<div class="hk-alert hk-alert--warning" role="status">${icon('cloud_off')}<div class="hk-alert__body"><p class="hk-alert__title">The design tool is unavailable</p><p>It can’t be opened just now. Upload your artwork instead, or try again later. Your gift set is kept.</p></div></div>`
      : `<p class="hk-body-sm">The design tool opens with this item, so your design fits its print area.</p>
      <dl class="hk-gs-dl"><div><dt>Product</dt><dd>${esc(c.name)}</dd></div><div><dt>Colour</dt><dd>${esc(variantText(c) || '—')}</dd></div><div><dt>Print position</dt><dd>${esc(p.label)}</dd></div><div><dt>Technique</dt><dd>${esc(G.methodLabel(st.pos[pid].method))}</dd></div><div><dt>Existing artwork</dt><dd>${f ? esc(f.name) : 'None'}</dd></div></dl>
      <p class="hk-gs-note hk-gs-note--quiet" data-proto>${icon('science')}<span>Prototype: the PrintXpand design tool is not connected. On the live site it opens here and returns your design to this print position; your other choices are kept.</span></p>`;
    $('[data-gs-design-go]').hidden = down;
    HK.openDialog('gs-design', opener);
  }
  $('[data-gs-design-go]').addEventListener('click', () => {
    const f = { name: 'Design in the design tool', ref: `px-${Date.now().toString(36)}`, from: 'design' };
    slotRef(designTarget).set(f); HK.closeDialog('gs-design');
    HK.toast('Prototype: the design tool is not connected. The print position shows the design as started, not saved.');
    renderStage({ keepFocus: true }); changed({ soft: true });
  });

  /* Stage: Review gift set (brief §20, §21) -------------------------------- */
  function reviewHTML() {
    const pr = ev.pricing;
    const compRows = S.components.map((c) => {
      const st = cfg.comps[c.id]; const e = ev.comp[c.id]; const on = G.activePositions(c, st);
      const sBrand = e.branding.key === 'none' ? { key: 'none', label: c.role === 'packaging' ? 'Included packaging' : 'Not printable' } : e.branding.key === 'unbranded' ? e.branding : !e.branding.done ? e.branding : e.artwork;
      const art = (p) => { const a = st.art[p.id] || { mode: 'standard' };
        if (a.mode === 'pieces') return `Different artwork on each piece · ${(a.groups || []).map((g, i) => `group ${i + 1}: ${num(Number(g.qty) || 0)} pieces, ${G.fileOk(g.file) ? esc(g.file.name) : '<span class="is-missing">artwork needed</span>'}`).join('; ')}`;
        if (a.mode === 'colours') return `Different artwork for each colour · ${e.colours.map((x) => `${esc(G.colourLabel(x.colour))}: ${G.fileOk((a.colours || {})[x.colour]) ? esc(a.colours[x.colour].name) : '<span class="is-missing">artwork needed</span>'}`).join('; ')}`;
        return G.fileOk(a.file) ? `${esc(a.file.name)} · ${esc(NOTE[a.file.from] || '')}` : a.file && a.file.from === 'design' ? 'Design started, not saved yet' : '<span class="is-missing">Artwork needed</span>'; };
      return `<li class="hk-gs-rv"><details class="hk-gs-rv__det"${issuesFor(c, 'branding').length || issuesFor(c, 'artwork').length || issuesFor(c, 'set').length ? ' open' : ''}>
        <summary class="hk-gs-rv__sum"><span class="hk-gs-rv__media hk-media hk-media--contain"><img src="${c.img}" alt="" width="56" height="56" loading="lazy"></span><span class="hk-gs-rv__text"><span class="hk-gs-rv__name">${esc(c.name)}</span><span class="hk-gs-rv__meta">${[c.sku ? esc(c.sku) : 'Part of the set', esc(variantText(c)), `${c.qtyPerSet} per set`].filter(Boolean).join(' · ')}</span>${badge(sBrand)}</span>${icon('expand_more', 'hk-gs-rv__chev')}</summary>
        <div class="hk-gs-rv__body">
          <dl class="hk-gs-dl">
            <div><dt>Total quantity</dt><dd>${num(e.pieces)} pieces</dd></div>
            ${e.colours.length ? `<div><dt>Colour</dt><dd>${e.colours.map((x) => `${HK.swatchDot(x.colour)}${esc(G.colourLabel(x.colour))}${e.colours.length > 1 ? ` ${num(x.qty)}` : ''}`).join(', ')}</dd></div>` : ''}
            ${st.brand === 'brand' ? on.map((p) => `<div><dt>${esc(p.label)}</dt><dd>${esc(G.methodLabel(st.pos[p.id].method) || 'Technique needed')}<br>${art(p)}</dd></div>`).join('') : `<div><dt>Branding</dt><dd>${c.branding ? 'Unbranded' : c.role === 'packaging' ? 'Included packaging, not printable' : 'Not printable'}</dd></div>`}
            ${st.brand === 'brand' ? `<div><dt>Branding charge</dt><dd>${pr.brandingPending ? 'Confirmed after artwork review' : pr.brandingSample ? 'Included in the branding total (sample figure)' : 'Included in the branding total'}</dd></div>` : ''}
          </dl>
          ${issueBox([...issuesFor(c, 'set'), ...issuesFor(c, 'branding'), ...issuesFor(c, 'artwork')], `gs-rv-issues-${c.id}`)}
          <p class="hk-gs-rv__edit">${c.variants ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-gs-goto="set|${c.id}">${icon('palette')}<span>Edit colour<span class="sr-only">: ${esc(c.name)}</span></span></button>` : ''}${c.branding ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-gs-goto="branding|${c.id}">${icon('edit')}<span>Edit branding<span class="sr-only">: ${esc(c.name)}</span></span></button>` : ''}${st.brand === 'brand' ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-gs-goto="artwork|${c.id}">${icon('image')}<span>Edit artwork<span class="sr-only">: ${esc(c.name)}</span></span></button>` : ''}</p>
        </div></details></li>`;
    }).join('');
    const ups = S.packaging.upgrades;
    return `<div class="hk-gs-review">
      <section class="hk-gs-review__main" aria-labelledby="gs-review-title">
        <div class="hk-gs-panel__head"><h2 class="hk-gs-panel__title" id="gs-review-title" tabindex="-1">Review gift set</h2><p class="hk-gs-panel__text">Check every product before you add the set to your cart or request a quote. Delivery and payment come next, at checkout.</p></div>
        <div class="hk-gs-card hk-gs-over">
          <div class="hk-gs-over__media hk-media hk-media--contain"><img src="${S.img}" alt="${esc(S.name)}" width="160" height="160" decoding="async"></div>
          <div class="hk-gs-over__text">
            <p class="hk-gs-over__line">${esc(G.RULES.line)} · <span class="hk-num">${esc(S.sku)}</span></p>
            <p class="hk-gs-over__name">${esc(S.name)}</p>
            <p class="hk-gs-over__meta">${S.components.length} products per set · ${esc(S.packaging.included)}</p>
            <div class="hk-gs-over__stock">${HK.stockHTML({ key: ev.out ? 'out' : 'in' })}<span class="hk-gs-over__avail">${ev.out ? 'Request a quote and we confirm availability.' : `Up to ${G.units(ev.maxSets)} available now`}</span></div>
            ${hasSetStage ? `<p class="hk-gs-over__qty"><strong>${G.units(cfg.qty)}</strong> <button type="button" class="hk-btn--link" data-gs-goto="set|">Edit quantity<span class="sr-only"> and colours</span></button></p>` : `<div class="hk-field hk-gs-qty"><label class="hk-label" for="gs-qty">Quantity</label><div class="hk-qty"><div class="hk-stepper" data-hk-stepper data-unit="sets"><button type="button" class="hk-stepper__btn" data-hk-step="down" aria-label="Decrease number of sets">${icon('remove', 'icon-20')}</button><input class="hk-stepper__input" id="gs-qty" type="number" inputmode="numeric" min="1" max="100000" step="1" value="${cfg.qty}" data-gs-qty aria-describedby="gs-qty-msg"><button type="button" class="hk-stepper__btn" data-hk-step="up" aria-label="Increase number of sets">${icon('add', 'icon-20')}</button></div><span class="hk-qty__moq">sets</span></div><p class="hk-field-msg" id="gs-qty-msg" role="status" data-gs-qty-msg></p></div>`}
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
  const row = (dt, dd, cls = '', small = '', attr = '') => `<div class="hk-cost__row"><dt>${dt}${small ? `<small>${small}</small>` : ''}</dt><dd${cls ? ` class="${cls}"` : ''}${attr}>${dd}</dd></div>`;
  function renderSummary() {
    const el = $('[data-gs-cost]'); if (!el) return;
    const pr = ev.pricing; const demoP = C.demoPrices ? ' data-proto' : '';
    const rows = [
      row('Gift set price per set', pr.unit != null ? money(pr.unit) : 'On request', pr.unit == null ? 'is-request' : '', pr.list && pr.list !== 'List price' ? esc(pr.list) : '', pr.unit != null ? demoP : ''),
      row('Quantity', G.units(cfg.qty), '', `${S.components.length} products per set · ${num(S.components.reduce((a, c) => a + G.pieces(cfg, c), 0))} pieces in total`),
      row('Gift sets subtotal', pr.subtotal != null ? money(pr.subtotal) : 'On request', pr.subtotal == null ? 'is-request' : '', '', pr.subtotal != null ? demoP : ''),
      pr.positions ? row('Branding and customisation', pr.brandingPending ? QUOTED : money(pr.branding), pr.brandingPending ? 'is-quoted' : '', pr.brandingPending ? `${pr.positions} print ${pr.positions === 1 ? 'position' : 'positions'}, confirmed after artwork review` : pr.brandingSample ? 'Sample figure for review, not a HAK price' : `${pr.positions} print ${pr.positions === 1 ? 'position' : 'positions'}`, pr.brandingSample ? ' data-proto' : '') : '',
      pr.packagingPending ? row('Packaging upgrades', QUOTED, 'is-quoted', S.packaging.upgrades.filter((u) => cfg.packaging[u.id]).map((u) => esc(u.label)).join(', ')) : '',
      row('Tax', 'Included', 'is-muted', '5% VAT included in the prices'),
      row('Delivery', 'At checkout', 'is-muted'),
    ].join('');
    const total = pr.confirmedTotal == null ? ['On request', 'Confirmed in your quotation'] : pr.complete ? [money(pr.confirmedTotal), 'Including 5% VAT, excluding delivery'] : [money(pr.confirmedTotal), 'Confirmed so far. Pending charges are added when confirmed'];
    el.innerHTML = `<dl class="hk-cost__rows" style="margin:0">${rows}</dl><dl style="margin:0"><div class="hk-cost__total"><dt>${pr.complete ? 'Estimated total' : 'Confirmed subtotal'}<small>${total[1]}</small></dt><dd${pr.confirmedTotal == null ? ' class="is-request"' : demoP}>${total[0]}</dd></div></dl>`;
    // Eligibility and actions (brief §10.7, §24.1, §26.2)
    const reasons = ev.quoteReasons; const blockers = ev.incomplete;
    $('[data-gs-elig]').innerHTML = [
      blockers.length ? `<div class="hk-alert hk-alert--warning hk-gs-elig" role="status">${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">${blockers.length === 1 ? 'One thing to finish' : `${blockers.length} things to finish`}</p><ul class="hk-gs-issues__list">${blockers.slice(0, 6).map((i) => `<li>${i.comp ? `<button type="button" class="hk-btn--link" data-gs-goto="${i.stage}|${i.comp}">${esc(comp(i.comp).name)}</button>: ` : ''}${esc(i.msg)}</li>`).join('')}</ul></div></div>` : '',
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
    const k = cfg.stage;
    if (k === 'set') box.innerHTML = setStageHTML();
    else if (k === 'branding') box.innerHTML = `<section class="hk-gs-panel hk-gs-comp" aria-labelledby="gs-comp-title">${brandingHTML(activeFor('branding'))}</section>`;
    else if (k === 'artwork') box.innerHTML = `<section class="hk-gs-panel hk-gs-comp" aria-labelledby="gs-comp-title">${artworkHTML(activeFor('artwork'))}</section>`;
    else box.innerHTML = reviewHTML();
    HK.init(box);
    mountSlots(box);
    if (k === 'review') renderSummary();
    if (!o.keepFocus && o.focus !== false) { const t = $('#gs-comp-title, #gs-set-title, #gs-review-title', box); if (t && o.focus) t.focus({ preventScroll: true }); }
  }
  function renderFoot() {
    const k = cfg.stage; const st = stages(); const i = st.indexOf(k);
    const foot = $('[data-gs-foot]'); foot.hidden = false;
    const withNav = k === 'branding' || k === 'artwork';
    const list = withNav ? compsFor(k) : []; const ci = withNav ? list.indexOf(activeFor(k)) : -1;
    const prev = $('[data-gs-prev]'); const next = $('[data-gs-next-comp]');
    $('.hk-gs-foot__nav').hidden = !withNav || list.length < 2;
    prev.disabled = ci <= 0; next.disabled = ci < 0 || ci >= list.length - 1;
    $('[data-gs-prev-label]').textContent = ci > 0 ? `Previous: ${list[ci - 1].name}` : 'Previous product';
    $('[data-gs-next-comp-label]').textContent = ci >= 0 && ci < list.length - 1 ? `Next: ${list[ci + 1].name}` : 'Next product';
    $('[data-gs-foot-status]').textContent = withNav ? progressText(k) : '';
    const back = $('[data-gs-back-stage]'); back.hidden = i <= 0; if (i > 0) $('[data-gs-back-label]').textContent = `Back to ${LABEL[st[i - 1]].toLowerCase()}`;
    const go = $('[data-gs-continue]'); go.hidden = k === 'review';
    if (k !== 'review') $('[data-gs-continue-label]').textContent = `Continue to ${st[i + 1] === 'review' ? 'review' : LABEL[st[i + 1]].toLowerCase()}`;
    requestAnimationFrame(() => document.body.style.setProperty('--hk-gs-foot-h', `${foot.offsetHeight}px`));
  }
  function renderAll(o = {}) { ev = G.evaluate(cfg); renderSteps(); renderNav(); renderStage(o); renderFoot(); }
  // A change inside the current stage: statuses, progress and summary update; the panel re-renders only when asked
  function changed(o = {}) {
    ev = G.evaluate(cfg); save();
    renderSteps(); renderNav(); renderFoot();
    if (o.panel) renderStage({ keepFocus: true });
    else {
      // Update the active component's status badge and issues without rebuilding the panel (keeps uploads and focus)
      const head = $('.hk-gs-comp__head .hk-gs-status'); const c = cfg.stage === 'branding' || cfg.stage === 'artwork' ? activeFor(cfg.stage) : null;
      if (head && c) head.outerHTML = badge(statusOf(c, cfg.stage));
      const iss = $(`#gs-${cfg.stage}-issues`); const fresh = c ? issueBox(issuesFor(c, cfg.stage), `gs-${cfg.stage}-issues`) : '';
      if (iss) { if (fresh) iss.outerHTML = fresh; else iss.remove(); } else if (fresh && c) { const anchor = $('.hk-gs-assist') || null; if (anchor) anchor.insertAdjacentHTML('beforebegin', fresh); else $('[data-gs-stage] .hk-gs-panel').insertAdjacentHTML('beforeend', fresh); }
      const alloc = $('[data-gs-alloc]'); if (alloc && c) { const a = cfg.comps[c.id].art[artPos[c.id]]; if (a) alloc.innerHTML = allocMeter(c, a); }
      $$('.hk-gs-postab').forEach((b) => { const p = c.branding.positions.find((x) => x.id === b.dataset.gsPostab); const okA = posDone(c, p); b.querySelector('.material-symbols-rounded').textContent = okA ? 'check_circle' : 'radio_button_unchecked'; const sr = b.querySelector('.sr-only'); if (sr) sr.textContent = okA ? ', artwork added' : ', artwork needed'; });
      $$('[data-gs-colrow]').forEach((li) => { const a = cfg.comps[c.id].art[artPos[c.id]]; const f = a && (a.colours || {})[li.dataset.gsColrow]; const b = $('.hk-gs-status', li); if (b) b.outerHTML = badge(G.fileOk(f) ? { key: 'done', label: 'Artwork added' } : { key: 'required', label: 'Artwork required' }); });
      if (cfg.stage === 'set') updateSetMessages();
      if (cfg.stage === 'review') { renderSummary(); const m = $('[data-gs-qty-msg]'); if (m) { const q = ev.issues.filter((i) => i.stage === 'set' && !i.comp); m.textContent = q.map((i) => i.msg).join(' '); m.classList.toggle('hk-field-msg--error', q.length > 0); } }
    }
    $('[data-gs-errors]').hidden = true;
  }
  function updateSetMessages() {
    const q = ev.issues.filter((i) => i.stage === 'set' && !i.comp);
    const m = $('[data-gs-qty-msg]'); if (m) { m.textContent = q.map((i) => i.msg).join(' '); m.classList.toggle('hk-field-msg--error', q.length > 0); }
    const av = $('[data-gs-avail]'); if (av) av.textContent = availText();
    S.components.forEach((c) => {
      const el = $(`[data-gs-setrow-msg="${c.id}"]`); const iss = issuesFor(c, 'set');
      if (el) { el.hidden = !iss.length; $('span', el).textContent = iss.map((i) => i.msg).join(' '); }
      const sum = $(`[data-gs-split-sum="${c.id}"]`); if (sum) sum.innerHTML = splitSum(c);
    });
  }

  /* Navigation between stages and components ------------------------------- */
  function goStage(k, o = {}) {
    if (!stages().includes(k)) return;
    cfg.stage = k; if (o.comp) cfg.active = o.comp;
    save(); renderAll({ focus: true });
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    live(`${LABEL[k]}${o.comp && (k === 'branding' || k === 'artwork') ? `: ${comp(o.comp).name}` : ''}`);
  }
  function goComp(id) {
    cfg.active = id; save(); renderNav(); renderStage({ focus: true }); renderFoot();
    const c = comp(id); live(`${c.name}, ${statusOf(c, cfg.stage).label}`);
  }
  function showErrors(list) {
    const box = $('[data-gs-errors]');
    box.innerHTML = `${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">Before you continue</p><ul class="hk-gs-issues__list">${list.map((i) => `<li>${i.comp ? `<button type="button" class="hk-btn--link" data-gs-goto="${i.stage}|${i.comp}">${esc(comp(i.comp).name)}</button>: ` : ''}${esc(i.msg)}</li>`).join('')}</ul></div>`;
    box.hidden = false; box.focus();
  }
  function continueStage() {
    ev = G.evaluate(cfg);
    const k = cfg.stage; const st = stages();
    const errs = ev.issues.filter((i) => i.level === 'error' && i.stage === k && (k !== 'set' || i.comp || /Enter the number/.test(i.msg)));
    // Components not configured yet in Branding are named too (brief §14.7)
    if (k === 'branding') S.components.filter((c) => c.branding && cfg.comps[c.id].brand == null).forEach((c) => errs.push({ comp: c.id, stage: 'branding', level: 'error', msg: 'Choose Add branding or Keep unbranded.' }));
    if (errs.length) { showErrors(errs); return; }
    if (k === 'set') cfg.setConfirmed = true;
    goStage(stages()[stages().indexOf(k) + 1] || st[st.length - 1]);
  }

  /* Events ------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const cb = t.closest('[data-gs-comp]'); if (cb) { if (t.closest('#gs-sheet')) HK.closeDialog('gs-sheet'); goComp(cb.dataset.gsComp); return; }
    if (t.closest('[data-gs-picker]')) { HK.openDialog('gs-sheet', t.closest('[data-gs-picker]')); return; }
    const step = t.closest('[data-gs-step]');
    if (step) { e.preventDefault(); if (step.getAttribute('aria-disabled') === 'true') { HK.toast('Complete the earlier stages first.'); return; } goStage(step.dataset.gsStep); return; }
    const go = t.closest('[data-gs-goto]'); if (go) { e.preventDefault(); const [k, id] = go.dataset.gsGoto.split('|'); goStage(k, { comp: id || '' }); if (k === 'set' && id) setTimeout(() => { const r = $(`[data-gs-setrow="${id}"]`); if (r) { r.scrollIntoView({ block: 'center' }); const f = $('input, [role="radio"][tabindex="0"]', r); if (f) f.focus(); } }, 50); return; }
    if (t.closest('[data-gs-prev]')) { const list = compsFor(cfg.stage); const i = list.indexOf(activeFor(cfg.stage)); if (i > 0) goComp(list[i - 1].id); return; }
    if (t.closest('[data-gs-next-comp]')) { const list = compsFor(cfg.stage); const i = list.indexOf(activeFor(cfg.stage)); if (i < list.length - 1) goComp(list[i + 1].id); return; }
    if (t.closest('[data-gs-continue]')) { continueStage(); return; }
    if (t.closest('[data-gs-back-stage]')) { const st = stages(); goStage(st[st.indexOf(cfg.stage) - 1]); return; }
    const pt = t.closest('[data-gs-postab]'); if (pt) { artPos[cfg.active] = pt.dataset.gsPostab; renderStage({ keepFocus: true }); const b = $(`[data-gs-postab="${pt.dataset.gsPostab}"]`); if (b) b.focus(); return; }
    const md = t.closest('[data-gs-mode]');
    if (md) {
      if (md.getAttribute('aria-disabled') === 'true') { live(md.querySelector('.hk-gs-artopt__why').textContent); return; }
      const c = activeFor('artwork'); const a = cfg.comps[c.id].art[artPos[c.id]];
      a.mode = a.mode === md.dataset.gsMode ? 'standard' : md.dataset.gsMode; // choosing the selected option again turns it off; other data is kept
      // The first artwork group covers every piece and keeps any file already chosen, so the status is right at once
      if (a.mode === 'pieces' && (!a.groups || !a.groups.length)) a.groups = [{ id: 'g1', qty: G.pieces(cfg, c), file: a.file || null }];
      changed({ panel: true }); const nb = $(`[data-gs-mode="${md.dataset.gsMode}"]`); if (nb) nb.focus();
      live(a.mode === 'standard' ? 'Advanced artwork option turned off.' : `${md.querySelector('.hk-gs-artopt__title').textContent} selected.`);
      return;
    }
    if (t.closest('[data-gs-gadd]')) {
      const c = activeFor('artwork'); const a = cfg.comps[c.id].art[artPos[c.id]];
      const total = a.groups.reduce((x, g) => x + (Number(g.qty) || 0), 0); const rest = Math.max(0, G.pieces(cfg, c) - total);
      const id = `g${Date.now().toString(36)}`; a.groups.push({ id, qty: rest || '', file: null });
      changed({ panel: true }); const f = $(`#gs-gq-${id}`); if (f) f.focus(); live(`Artwork group ${a.groups.length} added${rest ? ` with the ${num(rest)} remaining pieces` : ''}.`);
      return;
    }
    const gr = t.closest('[data-gs-grm]');
    if (gr) { const c = activeFor('artwork'); const a = cfg.comps[c.id].art[artPos[c.id]]; const i = a.groups.findIndex((g) => g.id === gr.dataset.gsGrm); a.groups.splice(i, 1); changed({ panel: true }); const nx = $('[data-gs-gadd]'); if (nx) nx.focus(); live(`Artwork group ${i + 1} removed. Its pieces are unallocated.`); return; }
    const lib = t.closest('[data-slot-library]'); if (lib) { openLibrary(lib.dataset.slotLibrary, lib); return; }
    const des = t.closest('[data-slot-design]'); if (des) { openDesign(des.dataset.slotDesign, des); return; }
    const ret = t.closest('[data-slot-return]'); if (ret) { slotRef(ret.dataset.slotReturn).set({ name: 'Design from the design tool', ref: `px-${Date.now().toString(36)}`, from: 'printxpand' }); renderStage({ keepFocus: true }); changed({ soft: true }); live('Design returned from the design tool.'); return; }
    if (t.closest('[data-gs-exit]') || (t.closest('[data-gs-exit-link]') && dirty)) { e.preventDefault(); askExit(t.closest('[data-gs-exit], [data-gs-exit-link]')); return; }
    if (t.closest('[data-gs-cart]')) { submit('cart', t.closest('[data-gs-cart]')); return; }
    if (t.closest('[data-gs-quote]')) { submit('quote', t.closest('[data-gs-quote]')); return; }
    // Colour swatches (set stage): main.js selects the swatch; this keeps the configuration in step
    const sw = t.closest('[data-gs-colour] .hk-swatch');
    if (sw && sw.getAttribute('aria-disabled') !== 'true') { const cid = sw.closest('[data-gs-colour]').dataset.gsColour; cfg.comps[cid].colour = sw.dataset.colour; changed({}); refreshSetRow(cid); }
  });
  document.addEventListener('keydown', (e) => {
    const sw = e.target.closest && e.target.closest('[data-gs-colour]');
    if (sw && /^Arrow/.test(e.key)) requestAnimationFrame(() => { const on = $('.hk-swatch[aria-checked="true"]', sw); if (on) { cfg.comps[sw.dataset.gsColour].colour = on.dataset.colour; changed({}); } });
  });
  function refreshSetRow(cid) { const li = $(`[data-gs-setrow="${cid}"]`); if (!li) return; const f = document.activeElement && document.activeElement.id; li.outerHTML = setRowHTML(comp(cid)); HK.init($(`[data-gs-setrow="${cid}"]`)); if (f && document.getElementById(f)) document.getElementById(f).focus(); }
  root.addEventListener('change', (e) => {
    const t = e.target; const c = cfg.stage === 'branding' || cfg.stage === 'artwork' ? activeFor(cfg.stage) : null;
    if (t.name === 'gs-brand') { cfg.comps[c.id].brand = t.value; changed({ panel: true }); const r = $(`input[name="gs-brand"][value="${t.value}"]`); if (r) r.focus(); live(t.value === 'none' ? `${c.name} kept unbranded.` : `Branding added to the ${c.name.toLowerCase()}. Choose print positions.`); return; }
    if (t.name === 'gs-pos') {
      const st = cfg.comps[c.id]; const p = c.branding.positions.find((x) => x.id === t.value);
      if (t.type === 'radio') c.branding.positions.forEach((x) => { if (st.pos[x.id]) st.pos[x.id].on = false; });
      st.pos[p.id] = { ...(st.pos[p.id] || {}), on: t.checked };
      if (t.checked && !st.pos[p.id].method && p.methods.length === 1) st.pos[p.id].method = p.methods[0];
      changed({ panel: true }); const r = $(`input[name="gs-pos"][value="${p.id}"]`); if (r) r.focus(); return;
    }
    const tm = t.name && t.name.match(/^gs-tech-(.+)$/);
    if (tm) { cfg.comps[c.id].pos[tm[1]].method = t.value; changed({ panel: true }); const r = $(`input[name="${t.name}"][value="${t.value}"]`); if (r) r.focus(); live(`${G.methodLabel(t.value)} chosen. Saved.`); return; }
    if (t.matches('[data-gs-split]')) {
      const cc = comp(t.dataset.gsSplit); const st = cfg.comps[cc.id];
      if (t.checked) { st.split = Object.fromEntries(cc.variants.map((v) => [v, v === st.colour ? G.pieces(cfg, cc) : 0])); } else { const best = Object.entries(st.split || {}).sort((a, b) => b[1] - a[1])[0]; st.colour = best ? best[0] : st.colour; st.split = null; }
      changed({}); refreshSetRow(cc.id); const f = $(`[data-gs-split="${cc.id}"]`); if (f) f.focus(); return;
    }
    if (t.matches('[data-gs-pack]')) { cfg.packaging[t.dataset.gsPack] = t.checked; changed({}); return; }
  });
  root.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('[data-gs-qty]')) { const v = Math.round(Number(t.value)); if (Number.isFinite(v) && v > 0) { cfg.qty = v; changed({}); } return; }
    if (t.matches('[data-gs-split-qty]')) { const st = cfg.comps[t.dataset.gsSplitQty]; st.split[t.dataset.colour] = Math.max(0, Math.round(Number(t.value) || 0)); changed({}); return; }
    if (t.matches('[data-gs-gqty]')) { const c = activeFor('artwork'); const a = cfg.comps[c.id].art[artPos[c.id]]; const g = a.groups.find((x) => x.id === t.dataset.gsGqty); const v = t.value.trim(); g.qty = v === '' ? '' : Number(v); t.setAttribute('aria-invalid', String(!(Number.isInteger(Number(v)) && Number(v) > 0))); changed({}); }
  });
  // The stepper buttons (main.js) change the value without an input event
  root.addEventListener('click', (e) => { if (e.target.closest('[data-hk-step]')) requestAnimationFrame(() => { const q = $('[data-gs-qty]'); if (q && Number(q.value) !== cfg.qty) { cfg.qty = Math.max(1, Number(q.value) || 1); changed({}); } }); });

  /* Exit (brief §33.1) ---------------------------------------------------------- */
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

  /* Add to cart / Request a quote (brief §24, §26) ------------------------------ */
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
        if (e.target.name === 'hkg-br') { try { sessionStorage.setItem('hk-proto-gs-branding', e.target.value); } catch (er) { /* */ } changed({}); }
        if (e.target.name === 'hkg-cart') { try { sessionStorage.setItem('hk-proto-gs-cart', e.target.value === 'fail' ? 'fail' : 'success'); } catch (er) { /* */ } }
      });
    }
  }

  /* Start ------------------------------------------------------------------- */
  setTimeout(() => {
    loading.hidden = true; $('[data-gs-ws]').hidden = false;
    renderAll({ focus: false });
    if (editing) live(`Editing your ${editing.list === 'quotes' ? 'quote item' : 'cart item'}: ${S.name}, ${G.units(cfg.qty)}.`);
    else if (startQty !== cfg.qty) live(`Quantity set to ${G.units(cfg.qty)}.`);
  }, demo === 'loading' ? 2000 : 150);
})();
