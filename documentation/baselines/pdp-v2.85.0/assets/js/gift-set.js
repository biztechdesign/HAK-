/* ==========================================================================
   HAK Plus — Customise a gift set (v2.75.0, D-321, D-332)

   customise-gift-set.html?sku=HK474&qty=50
   Four progressive sections, the registration and checkout pattern (D-318, D-320):
     1 Branding    number of sets, then print position and technique for each item
     2 Artwork     upload / library / later / designer, personalisation (names),
                   approval type (Doc 12 §10.2), notes
     3 Packaging   product-level add-ons (Doc 12 §10.5), all quoted
     4 Review      every choice with Change links, then Add to quote request
   The aside is "Your estimate" with a price breakdown per print position.
   Branding, personalisation and packaging are never priced here: they read
   Quoted. Nothing is sent: the quote line is kept in this tab (sessionStorage
   'hk-cart-v1', quotes) and quote.html says it is a demonstration.

   Renders synchronously when the script runs (before main.js init on
   DOMContentLoaded), so the shared stepper, file and form code bind to it.
   ========================================================================== */
(function () {
  'use strict';

  const C = window.HK_CATALOGUE;
  const D = window.HK_PRODUCTS;
  const HK = window.HK;
  const root = document.querySelector('[data-gs]');
  if (!C || !D || !HK || !root) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const money = (v) => `AED ${Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const num = (v) => Number(v).toLocaleString('en-US');
  const QUOTED = '<span class="hk-badge hk-badge--brand">Quoted</span>';
  const params = new URLSearchParams(location.search);

  /* Model ----------------------------------------------------------------- */
  const sku = params.get('sku') || 'HK474';
  const p = C.products.find((x) => x.sku === sku);
  const d = D.details && D.details[sku];
  const K = d && d.kit;
  const form = $('#gs-form');
  const productHref = sku === 'HK474' ? 'gift-set.html' : `product.html?sku=${encodeURIComponent(sku)}`;
  $$('[data-gs-product-link]').forEach((a) => { a.href = productHref; });
  if (!p || !K || !form) {
    $('[data-gs-empty]').hidden = false; $('[data-gs-filled]').hidden = true;
    return;
  }
  $$('[data-gs-product-name]').forEach((el) => { el.textContent = p.name; });
  document.title = `Customise ${p.name} | HAK Plus`;
  const unit = (K.unit && K.unit[0]) || 'set';
  const units = (K.unit && K.unit[1]) || 'sets';
  const plural = (n) => `${num(n)} ${n === 1 ? unit : units}`;
  const moq = (d.moq && d.moq.branded) || 25;
  const available = Math.min(...K.items.map((it) => Math.floor((it.available || Infinity) / (it.qty || 1))));
  const imgOf = (x) => (x.startsWith('../') ? `assets/images/${x.slice(3)}` : x.startsWith('assets/') ? x : C.imagePath + x);
  // Lower-case the first letter of a sentence-case name for use mid-sentence ("A5 cork notebook" stays as is)
  const lc = (t) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
  const methodLabel = (k) => (D.methods && D.methods[k] ? D.methods[k].label : k);

  /* Quantity -------------------------------------------------------------- */
  const qtyIn = $('#gs-qty');
  const saved = (() => { try { return JSON.parse(sessionStorage.getItem(`hk-pdp-${sku}`) || '{}'); } catch (e) { return {}; } })();
  const startQty = Math.max(Number(params.get('qty')) || Number(saved.qty) || moq, moq);
  qtyIn.min = String(moq); qtyIn.value = String(startQty);
  $('[data-gs-qty-help]').textContent = `Minimum ${plural(moq)} with branding.${Number.isFinite(available) ? ` Up to ${plural(available)} available now; larger orders are confirmed in the quotation.` : ''}`;

  /* Print position pictograms (D-337, the D-266 pattern): line drawing of the item, print area as a
     dashed zone. Keys are "shape:position"; tiles show only when every position of an item has one. */
  const POS_PIC = (() => {
    const svg = (d, zone) => `<svg viewBox="0 0 48 48" width="40" height="40" focusable="false"><path class="hk-opt__zone" d="${zone}"/><path class="hk-opt__line" d="${d}"/></svg>`;
    const bookFront = 'M12 6 H36 Q38 6 38 8 V40 Q38 42 36 42 H12 Z M16 6 V42';
    const bookBack = 'M12 6 H36 V42 H12 Q10 42 10 40 V8 Q10 6 12 6 Z M32 6 V42';
    const pen = 'M6 20 H32 L43 24 L32 28 H6 Q4 28 4 26 V22 Q4 20 6 20 Z M9 20 V15 H27';
    return {
      'notebook:front': svg(bookFront, 'M20 14 H33 V26 H20 Z'),
      'notebook:back': svg(bookBack, 'M14 14 H28 V26 H14 Z'),
      'pen:barrel': svg(pen, 'M13 21 H30 V27 H13 Z'),
      'pen:clip': svg(pen, 'M10 12 H29 V18 H10 Z'),
    };
  })();
  /* Items: brand switch, print position, technique ------------------------ */
  const itemHTML = (it, i) => {
    const pos = Object.entries(it.positions || {});
    const methods = it.methods || [];
    const one = methods.length === 1;
    const tiles = pos.length > 0 && pos.every(([k]) => POS_PIC[`${it.shape}:${k}`]);
    const mx = (k) => (D.methods && D.methods[k]) || null;
    return `<li class="hk-gs-item" data-gs-item="${it.id}">
      <div class="hk-gs-item__head">
        <div class="hk-media hk-media--contain hk-gs-item__media"><img src="${imgOf(it.img)}" alt="" width="64" height="64" loading="lazy" decoding="async"></div>
        <div class="hk-gs-item__text">
          <h3 class="hk-gs-item__name" id="gs-item-${it.id}"><span class="sr-only">Item ${i + 1}: </span>${esc(it.name)}</h3>
          <p class="hk-gs-item__meta">${num(it.qty || 1)} per ${unit}${it.sku ? ` · <span class="hk-num">${esc(it.sku)}</span>` : ''}</p>
        </div>
        <label class="hk-check hk-gs-item__switch"><input type="checkbox" name="brand-${it.id}" value="1" checked aria-describedby="gs-item-${it.id}"><span>Brand this item</span></label>
      </div>
      <div class="hk-gs-item__body" data-gs-when="brand-${it.id}=on">
        <fieldset class="hk-opt-group">
          <legend class="hk-cfg-opt__text"><span class="hk-cfg-opt__label">Print position</span><span class="hk-cfg-opt__value" data-gs-choice="pos-${it.id}"></span></legend>
          <div class="hk-opts${tiles ? ' hk-opts--tiles' : ''}">${pos.map(([k, label], j) => `<label class="hk-opt${tiles ? ' hk-opt--tile' : ''}"><input type="radio" name="pos-${it.id}" value="${k}" required data-hk-name="a print position for the ${esc(lc(it.name))}"${pos.length === 1 && j === 0 ? ' checked' : ''}><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">${tiles ? 'check_circle' : 'check'}</span>${tiles ? `<span class="hk-opt__pic" aria-hidden="true">${POS_PIC[`${it.shape}:${k}`]}</span>` : ''}<span class="hk-opt__label">${esc(label)}</span></label>`).join('')}</div>
        </fieldset>
        <fieldset class="hk-opt-group">
          <legend class="hk-cfg-opt__text"><span class="hk-cfg-opt__label">Technique</span><span class="hk-cfg-opt__value" data-gs-choice="method-${it.id}"></span></legend>
          <div class="hk-opts hk-opts--tiles"${K.src === 'proto' ? ' data-proto' : ''}>${methods.map((k) => `<label class="hk-opt hk-opt--tile"><input type="radio" name="method-${it.id}" value="${k}" required data-hk-name="a technique for the ${esc(lc(it.name))}"${one ? ' checked' : ''}><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check_circle</span>${mx(k) && mx(k).icon ? `<span class="hk-opt__pic" aria-hidden="true">${icon(mx(k).icon)}</span>` : ''}<span class="hk-opt__label">${esc(methodLabel(k))}</span></label>`).join('')}</div>
          <p class="hk-opt-group__help" data-gs-method-note="${it.id}" aria-live="polite"${one && mx(methods[0]) ? '' : ' hidden'}>${one && mx(methods[0]) ? esc(mx(methods[0]).note) : ''}</p>
        </fieldset>
      </div>
    </li>`;
  };
  $('[data-gs-items]').innerHTML = K.items.map(itemHTML).join('');
  // The chosen position and technique beside each heading, as on the configurable product page (D-340)
  const showChoices = () => $$('[data-gs-choice]').forEach((el) => { const c = $(`input[name="${el.dataset.gsChoice}"]:checked`); el.textContent = c ? c.closest('label').querySelector('.hk-opt__label').textContent : 'Not selected'; el.classList.toggle('is-missing', !c); });
  showChoices();

  /* Artwork uploads: one file for every item, or one per branded item ------ */
  const fileHTML = (id, name, label, req) => `<div class="hk-field">
      <p class="hk-label" id="${id}-label">${esc(label)}<span class="hk-label__req" aria-hidden="true">*</span><span class="sr-only"> (required)</span></p>
      <div class="hk-file">${icon('upload_file', 'icon-32')}<span class="hk-file__title">Drop the file here or browse</span><span class="hk-caption">AI, EPS, PDF, PNG or JPG · up to 10 MB</span><input type="file" id="${id}" name="${name}" accept=".ai,.eps,.pdf,.png,.jpg,.jpeg" aria-labelledby="${id}-label" data-max-mb="10" data-hk-file-list="${id}-list" data-hk-file-error="${id}-err"${req ? ` required data-hk-name="${esc(req)}"` : ''}></div>
      <p class="hk-field-msg hk-field-msg--error" id="${id}-err" hidden>${icon('error')}<span></span></p>
      <ul class="hk-file__list" id="${id}-list" aria-live="polite"></ul>
    </div>`;
  $('[data-gs-uploads]').innerHTML = `<div data-gs-when="artworkSplit=same">${fileHTML('gs-file', 'artworkFile', 'Artwork file', 'your artwork file')}</div>
    <div class="hk-gs-uploads" data-gs-when="artworkSplit=each">${K.items.map((it) => `<div data-gs-when="brand-${it.id}=on">${fileHTML(`gs-file-${it.id}`, `artworkFile-${it.id}`, `Artwork for the ${lc(it.name)}`, `the artwork for the ${lc(it.name)}`)}</div>`).join('')}</div>`;

  /* Packaging add-ons (Doc 12 §10.5), quoted ------------------------------ */
  $('[data-gs-addons]').innerHTML = (K.addons || []).map((a) => `<li class="hk-addon">
      <label class="hk-check"><input type="checkbox" name="addon-${a.id}" value="1" data-label="${esc(a.label)}"><span>${esc(a.label)}</span></label><span class="hk-addon__status">${QUOTED}</span>
      <p class="hk-addon__desc">${esc(a.text)}</p>
    </li>`).join('');

  /* State helpers --------------------------------------------------------- */
  const fieldVal = (f) => {
    if (!f) return '';
    if (f.type === 'checkbox') return f.checked ? 'on' : 'off';
    if (f.type === 'radio') { const c = form.querySelector(`input[name="${f.name}"]:checked`); return c ? c.value : ''; }
    return f.value.trim();
  };
  const val = (name) => fieldVal(form.querySelector(`[name="${name}"]`));
  const qty = () => Math.max(Number(qtyIn.value) || 0, 0);
  const brandedItems = () => K.items.filter((it) => val(`brand-${it.id}`) === 'on');
  const itemChoice = (it) => {
    if (val(`brand-${it.id}`) !== 'on') return null;
    const pk = val(`pos-${it.id}`); const mk = val(`method-${it.id}`);
    return { position: pk ? it.positions[pk] : '', method: mk ? methodLabel(mk) : '' };
  };
  const addons = () => (K.addons || []).filter((a) => val(`addon-${a.id}`) === 'on');
  const files = () => $$('input[type="file"]', form).filter((f) => !f.disabled).reduce((n, f) => n + f.files.length, 0);
  const ARTWORK = { upload: 'Uploaded with this request', library: 'From your artwork library', later: 'Sent later, with the quotation', designer: 'Hire a designer (fee confirmed in your quotation)', online: 'Designed online with the design tool' };
  // Approval type (Doc 12 §10.2)
  const APPROVAL = { mockup: 'As per the mock-up', photo: 'Photo or video before the full run', sample: 'Physical sample first', previous: 'Match a previous order' };
  const approvalText = () => { const a = val('approval'); if (!a) return ''; if (a !== 'previous') return APPROVAL[a]; const o = val('previousOrder'); return o ? `Match order ${o}` : ''; };
  const artworkText = () => {
    const a = val('artwork');
    if (!a) return '';
    if (a === 'designer') return val('designBrief') ? ARTWORK.designer : '';
    if (a === 'online') return val('designRef') ? ARTWORK.online : '';
    if (a !== 'upload') return ARTWORK[a];
    const n = files();
    const split = brandedItems().length > 1 && val('artworkSplit') === 'each' ? 'different artwork for each item' : 'same artwork on every item';
    return n ? `${n} ${n === 1 ? 'file' : 'files'} · ${split}` : '';
  };
  const namesCount = () => (val('names') === 'on' ? val('nameList').split(/\n/).map((x) => x.trim()).filter(Boolean).length : 0);

  /* Progressive sections (as registration, D-320) -------------------------- */
  const steps = $$('[data-gs-step]', form);
  const keys = steps.map((s) => s.dataset.gsStep);
  const secOf = (k) => $(`[data-gs-step="${k}"]`, form);
  const stepState = { current: 'branding', visited: new Set(['branding']) };
  const attention = new Set();
  const LABEL = { branding: 'Branding', artwork: 'Artwork', packaging: 'Packaging', review: 'Review' };
  const summaryLines = (k) => {
    if (k === 'branding') {
      const b = brandedItems();
      return [plural(qty()), ...K.items.map((it) => { const c = itemChoice(it); return `${it.name}: ${c ? [c.position, c.method].filter(Boolean).join(', ') : 'unbranded'}`; }), b.length ? '' : 'No item branded'];
    }
    if (k === 'artwork') {
      const n = namesCount();
      return [artworkText() && `Artwork: ${artworkText()}`, n ? `${num(n)} ${n === 1 ? 'name' : 'names'} to print` : 'No personalisation', approvalText() && `Approval: ${approvalText()}`];
    }
    if (k === 'packaging') { const a = addons(); return [a.length ? a.map((x) => x.label).join(', ') : 'Standard packaging']; }
    return [];
  };
  const syncSteps = () => {
    const inds = $$('[data-gs-ind]');
    inds.forEach((li, i) => {
      const key = li.dataset.gsInd; const sec = secOf(key);
      const isCurrent = key === stepState.current;
      const done = !isCurrent && stepState.visited.has(key) && sec.classList.contains('is-complete');
      const link = $('.hk-steps-ind__link', li);
      if (isCurrent) link.setAttribute('aria-current', 'step'); else link.removeAttribute('aria-current');
      li.classList.toggle('is-complete', done);
      $('.hk-steps-ind__mark', li).innerHTML = done ? icon('check') : String(i + 1);
      $('[data-gs-ind-state]', li).textContent = done ? ' (completed)' : '';
      if (isCurrent) $('[data-gs-ind-status]').textContent = `Step ${i + 1} of ${inds.length}: ${LABEL[key]}`;
    });
    steps.forEach((sec, i) => {
      const k = sec.dataset.gsStep; const final = sec.hasAttribute('data-gs-final');
      const isCur = k === stepState.current; const complete = sec.classList.contains('is-complete');
      if (complete) attention.delete(k);
      const fold = !isCur && !final;
      sec.classList.toggle('is-current', isCur);
      sec.classList.toggle('is-collapsed', fold);
      const num = $('.hk-ck-step__num', sec);
      const tick = complete && !isCur && !final && stepState.visited.has(k);
      const numKey = tick ? 'tick' : String(i + 1);
      if (num.dataset.n !== numKey) { num.dataset.n = numKey; num.innerHTML = tick ? icon('check') : String(i + 1); }
      const mode = final ? '' : complete && stepState.visited.has(k) ? 'complete' : attention.has(k) ? 'attention' : !isCur && stepState.visited.has(k) ? 'incomplete' : '';
      const st = $('[data-gs-state]', sec);
      if (st.dataset.mode !== mode) {
        st.dataset.mode = mode;
        st.className = `hk-ck-step__state${mode ? ` is-${mode}` : ''}`;
        st.innerHTML = mode === 'complete' ? `${icon('check_circle')}Complete` : mode === 'attention' ? `${icon('error')}Needs attention` : mode === 'incomplete' ? `${icon('radio_button_unchecked')}Incomplete` : '';
      }
      const sum = $('[data-gs-summary]', sec);
      if (sum) {
        sum.hidden = !fold;
        if (fold) {
          const started = stepState.visited.has(k);
          const lines = started || complete ? summaryLines(k).filter(Boolean) : [];
          const lead = complete ? (started ? [] : ['Optional']) : [started ? 'Not completed' : 'Not started'];
          $('[data-gs-summary-text]', sum).innerHTML = [...lead, ...lines].map((t) => `<p>${esc(t)}</p>`).join('');
          const ed = $('[data-gs-edit]', sum);
          ed.firstChild.nextSibling.textContent = started ? 'Edit' : 'Open';
        }
      }
    });
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const openStep = (key, { scroll = false, focus = '' } = {}) => {
    const prev = stepState.current;
    stepState.current = key; stepState.visited.add(key); stepState.visited.add(prev);
    syncSteps();
    const sec = secOf(key);
    if (scroll) sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (focus === 'title') { const t = $('.hk-ck-step__title', sec); t.tabIndex = -1; t.focus({ preventScroll: true }); }
    if (focus === 'field') { const f = $$('input, select, textarea', sec).find((x) => !x.disabled && x.offsetParent !== null); if (f) f.focus({ preventScroll: scroll }); }
  };

  /* Estimate and price breakdown (Figma "Price break down") ---------------- */
  const price = p.price;
  const proto = (d.sources && /proto/.test(d.sources.price || '')) ? ' data-proto' : '';
  const row = (dt, dd, cls = '', small = '', attr = '') => {
    if (dd === 'Quoted') { dd = QUOTED; cls = 'is-quoted'; }
    return `<div class="hk-cost__row"><dt>${dt}${small ? `<small>${small}</small>` : ''}</dt><dd${cls ? ` class="${cls}"` : ''}${attr}>${dd}</dd></div>`;
  };
  /* Production time and estimated dispatch (Doc 12 §10.1, D-332), from the shared fulfilment rules as on
     the product page (PROTOTYPE until HAK confirms). Anything HAK must confirm says so: more sets than are
     available, artwork not supplied yet, a designer, or a photo, video or sample approval. */
  const F = { ...(D.rules && D.rules.fulfilment), ...(d.fulfilment || {}) };
  const fProto = F.src === 'proto' ? ' data-proto' : '';
  const maxDays = (t) => Math.max(...String(t).match(/\d+/g).map(Number));
  const workDays = (t) => { const x = String(t); return /day/.test(x) ? x.replace(/ days?$/, (m) => ` working${m}`) : `${x} working ${maxDays(x) === 1 ? 'day' : 'days'}`; };
  const addWorkingDays = (from, n) => { const t = new Date(from); let left = n; while (left > 0) { t.setDate(t.getDate() + 1); if (t.getDay() !== 0 && t.getDay() !== 6) left -= 1; } return t; };
  const longDate = (t) => t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const timingRows = () => {
    if (F.brandedProduction == null) return [];
    const branded = brandedItems().length > 0;
    const confirm = (Number.isFinite(available) && qty() > available) || ['later', 'designer'].includes(val('artwork')) || ['photo', 'sample'].includes(val('approval'));
    if (confirm) return [row(branded ? 'Production time' : 'Processing time', 'Confirmed in your quotation', 'is-muted'), row('Estimated dispatch', 'Confirmed in your quotation', 'is-muted')];
    const span = branded ? F.brandedProduction : F.processingDays;
    return [
      row(branded ? 'Production time' : 'Processing time', workDays(span), '', branded ? 'After artwork approval' : 'In stock, ready to pack', fProto),
      row('Estimated dispatch', longDate(addWorkingDays(new Date(), maxDays(span))), '', branded ? 'If you approve your artwork today' : 'If you order today', fProto),
    ];
  };
  const renderEstimate = () => {
    const n = qty(); const b = brandedItems(); const names = val('names') === 'on'; const a = addons();
    const sub = price != null ? price * n : null;
    $('[data-gs-sum-items]').innerHTML = `<li><img src="${imgOf(p.img)}" alt="" width="48" height="48" loading="lazy"><div><strong>${esc(p.name)}</strong><span>${plural(n)}${b.length ? ` · ${b.length} of ${K.items.length} items branded` : ''}</span></div><span class="hk-sum-items__amt"${proto}>${sub != null ? money(sub) : 'On request'}</span></li>`;
    const rows = [
      row('Sets', price != null ? `${num(n)} × ${money(price)}` : 'On request'),
      row('Branding', b.length ? 'Quoted' : 'Unbranded', '', b.length ? `${b.length} print ${b.length === 1 ? 'position' : 'positions'}` : ''),
      names ? row('Personalisation', 'Quoted', '', 'Names printed per set') : '',
      ['photo', 'sample'].includes(val('approval')) ? row(val('approval') === 'sample' ? 'Physical sample' : 'Photo or video approval', 'In your quotation', 'is-muted') : '',
      val('artwork') === 'designer' ? row('Design service', 'Quoted', '', 'Fixed fee, paid separately') : '',
      a.length ? row('Packaging add-ons', 'Quoted', '', a.map((x) => x.label).join(', ')) : '',
      ...timingRows(),
      row('Shipping', 'Calculated at checkout', 'is-muted'),
    ].join('');
    $('[data-gs-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${rows}</dl><dl style="margin:0"><div class="hk-cost__total"><dt>Estimated total<small>${sub != null ? `Sets ${money(sub)} including 5% VAT, plus quoted charges` : 'Confirmed in your quotation'}</small></dt><dd class="is-request">On request</dd></div></dl>`;
    // Breakdown: the set price, then one line per print position
    let pn = 0;
    const lines = [
      row('Set price', price != null ? `${money(price)} per ${unit}` : 'On request', '', 'Including 5% VAT'),
      row(`${num(n)} ${n === 1 ? unit : units}`, sub != null ? money(sub) : 'On request'),
      ...K.items.map((it) => { const c = itemChoice(it); if (!c) return row(esc(it.name), 'Unbranded', 'is-muted'); pn += 1; return row(`Print position ${pn}`, 'Quoted', '', esc([it.name, c.position, c.method].filter(Boolean).join(' · '))); }),
      names ? row('Name personalisation', 'Quoted', '', `${num(namesCount() || n)} names`) : '',
      ...a.map((x) => row(esc(x.label), 'Quoted')),
      `<div class="hk-cost__row hk-cost__row--total"><dt>Sets subtotal</dt><dd>${sub != null ? money(sub) : 'On request'}</dd></div>`,
    ];
    $('[data-gs-breakdown]').innerHTML = lines.join('');
  };

  /* Review ---------------------------------------------------------------- */
  const renderReview = () => {
    const n = qty(); const nm = namesCount();
    const rows = [
      ['Gift set', `${p.name} · ${plural(n)}`, '#gs-branding', n < moq],
      ...K.items.map((it) => { const c = itemChoice(it); return [it.name, c ? [c.position, c.method].filter(Boolean).join(' · ') : 'Unbranded', '#gs-branding', c && (!c.position || !c.method)]; }),
      ['Artwork', artworkText(), '#gs-artwork', !artworkText()],
      ['Personalisation', val('names') === 'on' ? (nm ? `${num(nm)} ${nm === 1 ? 'name' : 'names'}` : '') : 'None', '#gs-artwork', val('names') === 'on' && !nm],
      ['Approval', approvalText(), '#gs-artwork', !approvalText()],
      ['Packaging', addons().map((x) => x.label).join(', ') || 'Standard packaging', '#gs-packaging', false],
    ];
    $('[data-gs-review]').innerHTML = rows.map(([dt, dd, href, miss]) => `<div><dt>${esc(dt)}</dt>${dd && !miss ? `<dd>${esc(dd)}</dd>` : `<dd class="is-missing">${icon('error')}Not completed</dd>`}<a href="${href}" data-gs-change>Change<span class="sr-only"> ${esc(lc(dt))}</span></a></div>`).join('');
  };

  /* Refresh: visibility, completeness, estimate, review -------------------- */
  const splitField = $('[name="artworkSplit"]', form).closest('fieldset');
  function refresh() {
    const b = brandedItems();
    // One branded item: the "same or different artwork" question has no meaning
    splitField.hidden = b.length < 2;
    if (b.length < 2) { const same = form.querySelector('input[name="artworkSplit"][value="same"]'); same.checked = true; }
    $$('[data-gs-when]', form).forEach((el) => { const [k, v] = el.dataset.gsWhen.split('='); el.hidden = val(k) !== v; });
    $$('input, select, textarea', form).forEach((f) => { f.disabled = !!f.closest('[hidden]') || (f.name === 'artwork' && f.value === 'library'); });
    $('[data-gs-none]').hidden = b.length > 0;
    // Names against sets: warn when the list is shorter or longer than the number of sets
    const nm = namesCount(); const sets = qty(); const warn = $('[data-gs-names-warn]');
    warn.hidden = !nm || nm === sets;
    if (!warn.hidden) $('[data-gs-names-warn-text]').textContent = nm < sets
      ? `You entered ${num(nm)} ${nm === 1 ? 'name' : 'names'} for ${plural(sets)}. Add ${num(sets - nm)} more, or say in the branding instructions what to do with the other sets.`
      : `You entered ${num(nm)} names for ${plural(sets)}. Increase the number of sets, or remove ${num(nm - sets)} ${nm - sets === 1 ? 'name' : 'names'}.`;
    steps.forEach((sec) => {
      const fs = $$('input, select, textarea', sec).filter((f) => !f.disabled);
      const req = fs.filter((f) => f.required && f.type !== 'radio');
      const radios = [...new Set(fs.filter((f) => f.type === 'radio' && f.required).map((f) => f.name))];
      let ok = req.every((f) => (f.type === 'file' ? f.files.length > 0 && f.getAttribute('aria-invalid') !== 'true' : f.checkValidity())) && radios.every((nm) => form.querySelector(`input[name="${nm}"]:checked`));
      if (sec.dataset.gsStep === 'branding') ok = ok && b.length > 0;
      if (sec.dataset.gsStep === 'artwork' && val('artwork') === 'online') ok = ok && !!val('designRef');
      sec.classList.toggle('is-complete', !sec.hasAttribute('data-gs-final') && ok);
    });
    renderEstimate(); renderReview(); syncSteps();
    try { sessionStorage.setItem(`hk-pdp-${sku}`, JSON.stringify({ qty: qty(), branded: true })); } catch (e) { /* storage unavailable */ }
  }
  form.addEventListener('change', (e) => {
    // The chosen technique's short description under the tiles (D-338)
    const m = e.target.name && e.target.name.match(/^method-(.+)$/);
    showChoices();
    if (m) { const n = $(`[data-gs-method-note="${m[1]}"]`); const x = D.methods && D.methods[e.target.value]; if (n) { n.textContent = x ? x.note : ''; n.hidden = !x; } }
    refresh();
  });
  form.addEventListener('input', (e) => { if (e.target.matches('input:not([type="file"]), textarea')) refresh(); });
  refresh();

  form.addEventListener('click', (e) => {
    /* Design it online (Doc 12 §10.1, tech scope p38–39 "Design It"): the PrintXpand Designer Tool opens and
       returns the design, its preview and the print file. Prototype: the tool is not connected, so a sample
       design reference is attached and the page says so. */
    const design = e.target.closest('[data-gs-design]');
    if (design) {
      $('[name="designRef"]', form).value = 'proto-design';
      $('[data-gs-design-done]').hidden = false; $('[data-gs-design-err]').hidden = true;
      $('[data-gs-design-label]').textContent = 'Edit the design';
      HK.toast('Prototype: the design tool connects on the live site. A sample design was attached.');
      refresh(); return;
    }
    const next = e.target.closest('[data-gs-next]');
    if (next) {
      const sec = next.closest('[data-gs-step]'); const k = sec.dataset.gsStep;
      refresh();
      if (sec.classList.contains('is-complete')) openStep(keys[keys.indexOf(k) + 1], { scroll: true, focus: 'title' });
      else {
        attention.add(k); stepState.visited.add(k); syncSteps();
        const bad = HK.checkFields(sec);
        if (bad[0]) bad[0].focus();
        else if (k === 'branding' && !brandedItems().length) $(`[name="brand-${K.items[0].id}"]`, form).focus();
        else if (k === 'artwork' && val('artwork') === 'online' && !val('designRef')) { $('[data-gs-design-err]').hidden = false; $('[data-gs-design]').focus(); }
      }
      return;
    }
    const ed = e.target.closest('[data-gs-edit]');
    if (ed) { openStep(ed.closest('[data-gs-step]').dataset.gsStep, { scroll: true, focus: 'field' }); return; }
    const ch = e.target.closest('[data-gs-change]');
    if (ch) { const target = $(ch.getAttribute('href')); if (target) { e.preventDefault(); openStep(target.dataset.gsStep, { scroll: true, focus: 'field' }); } }
  });
  $$('[data-gs-ind] .hk-steps-ind__link').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); openStep(a.closest('[data-gs-ind]').dataset.gsInd, { scroll: true, focus: 'title' }); }));
  // Error summary links open the field's section before the shared handler focuses it
  form.addEventListener('click', (e) => {
    const a = e.target.closest('[data-hk-form-summary] a[href^="#"]'); if (!a) return;
    const f = document.getElementById(a.getAttribute('href').slice(1)); const sec = f && f.closest('[data-gs-step]');
    if (sec) openStep(sec.dataset.gsStep);
  }, true);
  // Failed submit: sections with invalid fields need attention; the first opens on that field
  form.addEventListener('submit', (e) => {
    if (!brandedItems().length) { e.preventDefault(); e.stopImmediatePropagation(); attention.add('branding'); stepState.visited.add('branding'); openStep('branding', { scroll: true }); $(`[name="brand-${K.items[0].id}"]`, form).focus(); return; }
    setTimeout(() => {
      const bad = $$('input, select, textarea', form).filter((f) => !f.disabled && f.getAttribute('aria-invalid') === 'true');
      if (!bad.length) return;
      bad.forEach((f) => { const sec = f.closest('[data-gs-step]'); if (sec) { attention.add(sec.dataset.gsStep); stepState.visited.add(sec.dataset.gsStep); } });
      const sec = bad[0].closest('[data-gs-step]');
      if (sec && !sec.hasAttribute('data-gs-final')) openStep(sec.dataset.gsStep); else syncSteps();
      bad[0].scrollIntoView({ behavior: 'auto', block: 'center' }); bad[0].focus({ preventScroll: true });
    });
  }, true);

  $('[data-gs-assist]').innerHTML = HK.assistHTML({ pose: 'mrs-portrait', title: 'Need help with your artwork?', text: 'Our team can check your logo and suggest the best position and technique for each item.', message: `Hello HAK Plus, I need help branding the ${p.name} (${p.sku}).` });

  /* Save as draft (Doc 12 §10.3, D-332): drafts are kept in My Account (My drafts) for registered
     customers and move to the cart in one step. The prototype has no signed-in state, so it asks the
     visitor to sign in (BRD 11.0) and saves nothing. */
  const draftBtn = $('[data-gs-draft]');
  if (draftBtn) draftBtn.addEventListener('click', () => {
    const done = $('[data-gs-done]');
    done.innerHTML = `${icon('info')}<span><strong>Sign in to save drafts.</strong> Drafts are kept in your account under My drafts, ready to add to a new or existing draft order and move to your cart in one step. <a class="hk-link" href="login.html">Sign in</a> or <a class="hk-link" href="register.html">create an account</a>. Demonstration only: nothing was saved.</span>`;
    done.focus();
  });

  /* Add to quote request: kept in this tab only ---------------------------- */
  form.addEventListener('hk:valid', () => {
    let cart;
    try { cart = JSON.parse(sessionStorage.getItem('hk-cart-v1') || 'null'); } catch (e) { cart = null; }
    // No cart yet in this tab: cart.js would show its sample cart, so start from an empty one
    if (!cart) cart = { lines: [], quotes: [], saved: [] };
    const id = `gs${Date.now().toString(36)}`;
    const b = brandedItems();
    cart.quotes.push({
      id, sku, colour: (p.colours && p.colours[0]) || null, qty: qty(),
      branding: { method: 'Branded per item', position: `${b.length} of ${K.items.length} items` },
      packaging: addons().length ? 'special' : 'standard',
      kit: {
        unit: [unit, units],
        items: K.items.map((it) => { const c = itemChoice(it); return { name: it.name, branded: !!c, position: c ? c.position : '', method: c ? c.method : '' }; }),
        artwork: artworkText(), names: namesCount(), approval: approvalText(),
        designBrief: val('artwork') === 'designer' ? val('designBrief') : '',
        designRef: val('artwork') === 'online' ? val('designRef') : '',
        addons: addons().map((x) => x.label), notes: val('brandingNotes'),
      },
    });
    try { sessionStorage.setItem('hk-cart-v1', JSON.stringify(cart)); } catch (e) { /* storage unavailable */ }
    const done = $('[data-gs-done]');
    done.innerHTML = `${icon('info')}<span><strong>Added to your quote request in this browser tab only. Nothing was sent.</strong> <a class="hk-link" href="quote.html?added=${id}">Review your quote request</a></span>`;
    done.focus();
    location.href = `quote.html?added=${encodeURIComponent(id)}`;
  });
})();
