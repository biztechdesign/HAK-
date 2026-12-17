/* ==========================================================================
   HAK Plus — Product detail page (v2.14.0, D-217 to D-224)

   One page, two templates, chosen by the product model (product-data.js):
     standard      gallery + purchase panel (colour, quantity, optional branding)
     configurable  gallery + four-stage configurator, estimate and order summary

   Shared components in this file: Gallery (with lightbox), Upload (artwork),
   Delivery, cost summary, information tabs, related product cards.

   URL: product.html?sku=HK91 · ?sku=HAK-TS001 · &colour=navy
   Prototype states: &demo=loading | error | unavailable | price-request |
   out-of-stock | upload-error | delivery-unavailable | reviews · &review=1 outlines
   illustrative values. Nothing is sent to a server: cart, quote, mock-up and
   checkout are demonstrations, and they say so.
   ========================================================================== */
(function () {
  'use strict';

  const C = window.HK_CATALOGUE;
  const D = window.HK_PRODUCTS;
  const HK = window.HK;
  const root = document.querySelector('[data-pdp-root]');
  if (!C || !D || !HK || !root) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo') || '';
  const R = D.rules;
  const session = {
    get(k, f) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  };
  const money = (v) => `AED ${Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const num = (v) => Number(v).toLocaleString('en-US');
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  /* Inquire on WhatsApp (D-373, 9 Dec 2026 meeting; D-374 moved it next to Compare in the utility row, client:
     "Add Inquire on WhatsApp button on PDP near compare"). Opens WhatsApp (HK.waHref, the verified number) with the
     product and a fixed message; HAK's WhatsApp template answers. Separate from the site-wide floating button. */
  const WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.04 21.8h-.01a9.8 9.8 0 0 1-4.99-1.37l-.36-.21-3.71.97.99-3.62-.23-.37a9.78 9.78 0 0 1-1.5-5.22c0-5.41 4.4-9.81 9.82-9.81 2.62 0 5.08 1.02 6.93 2.88a9.75 9.75 0 0 1 2.87 6.94c0 5.41-4.4 9.81-9.81 9.81Zm8.35-18.16A11.73 11.73 0 0 0 12.04.18C5.54.18.24 5.47.24 11.98c0 2.08.54 4.11 1.58 5.9L.14 24l6.26-1.64a11.77 11.77 0 0 0 5.64 1.43h.01c6.5 0 11.8-5.29 11.8-11.8 0-3.15-1.23-6.11-3.46-8.35Z"/></svg>';
  const waInquireHTML = (m) => {
    if (!window.HK || !HK.waHref) return '';
    const url = new URL(`product.html?sku=${encodeURIComponent(m.sku)}`, location.href).href;
    const msg = `Hello HAK Plus, please get back to me about this product: ${m.name} (SKU ${m.sku}). ${url}`;
    return `<li class="hk-pdp-utils__end"><a class="hk-pdp-util hk-pdp-util--wa" href="${esc(HK.waHref(msg))}" target="_blank" rel="noopener" data-pdp-wa>${WA_SVG.replace('<svg ', '<svg class="hk-pdp-util__icon" ')}<span class="hk-pdp-util__label">Inquire on WhatsApp</span><span class="sr-only"> (opens in a new tab)</span></a></li>`;
  };
  const proto = (src) => (src === 'proto' ? ' data-proto' : '');
  /* Option pictograms (D-266). Garment shapes have no Material Symbol, so necklines and print positions are
     small line drawings (48 grid, 1.5 stroke to match weight 300); the print area is a soft filled zone.
     Printing methods use the Material Symbol stored with the method in product-data.js (D-338), so every page
     shows the same icon for a method. Keys are "optionId:valueId"; an option shows tiles only when its choices have pictures. */
  const OPT_ICON = (() => {
    const tee = (neck) => `M17 8 L8 12 L4 20 L10 24 L13 21 V42 H35 V21 L38 24 L44 20 L40 12 L31 8 ${neck} Z`;
    const round = 'Q24 14 17 8'; const vneck = 'L24 17 L17 8'; const back = 'Q24 10.5 17 8';
    const svg = (d, zone = '') => `<svg viewBox="0 0 48 48" width="40" height="40" focusable="false">${zone ? `<path class="hk-opt__zone" d="${zone}"/>` : ''}<path class="hk-opt__line" d="${d}"/></svg>`;
    return {
      'style:round': svg(tee(round)),
      'style:vneck': svg(tee(vneck)),
      'position:front': svg(tee(round), 'M18 19 H30 V30 H18 Z'),
      'position:back': svg(tee(back), 'M17 14 H31 V25 H17 Z'),
      'position:chest': svg(tee(round), 'M27 15.5 H32 V20.5 H27 Z'),
      'position:sleeve': svg(tee(round), 'M35 14.5 L40 12 L44 20 L38 24 L35 21 Z'),
      ...Object.fromEntries(Object.entries(D.methods).filter(([, x]) => x.icon).map(([k, x]) => [`method:${k}`, icon(x.icon)])),
    };
  })();
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
  const STOCK = { in: ['in', 'In stock'], low: ['low', 'Limited stock'], mto: ['mto', 'Made to order'], quote: ['sourced', 'Sourced to order'], out: ['out', 'Out of stock'] };
  const BADGE = { 'best-seller': ['bestseller', 'Best seller'], 'new-arrival': ['new', 'New arrival'], sale: ['sale', 'Sale'] };
  const vatOf = (gross) => gross - gross / (1 + R.vat.rate);
  /* D-553: Guest and Personal customers see prices with VAT; Reseller and Corporate without VAT, plus a VAT line.
     vatTotal(sub): the total to show and its note for an amount in the customer's basis. */
  const vIncl = () => !(window.HK && HK.commerce) || HK.commerce.vatIncl();
  const VATP = () => R.vat.rate * 100;
  const vatShort = () => (vIncl() ? `Includes ${VATP()}% VAT` : `Excludes ${VATP()}% VAT`);
  const vatTotal = (sub) => (vIncl() ? { val: sub, note: `Includes ${VATP()}% VAT (${money(vatOf(sub))})` }
    : { val: Math.round(sub * (1 + R.vat.rate) * 100) / 100, note: `${money(sub)} plus ${VATP()}% VAT (${money(Math.round(sub * R.vat.rate * 100) / 100)})` });
  // Dispatch dates (D-311, D-312): today, or ?date=YYYY-MM-DD for reviews and tests
  const today = () => { const p = params.get('date'); const d = p && /^\d{4}-\d{2}-\d{2}$/.test(p) ? new Date(`${p}T09:00:00`) : new Date(); d.setHours(9, 0, 0, 0); return d; };
  // Working days Monday to Friday (UAE). Public holidays are not known yet, so dispatch stays an estimate.
  function addWorkingDays(from, n) { const d = new Date(from); let left = n; while (left > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) left -= 1; } return d; }
  const longDate = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  // "5–7 days" → its longest duration, so the dispatch date is the latest expected one
  const maxDays = (s) => Math.max(...String(s).match(/\d+/g).map(Number));
  // "1 day" / "5–7 days" → "1 working day" / "5–7 working days"
  const workDays = (s) => { const t = String(s); return /\d/.test(t) && !/day/.test(t) ? `${t} working ${maxDays(t) === 1 ? 'day' : 'days'}` : t.replace(/ days?$/, (x) => ` working${x}`); };
  if (params.get('review') === '1') document.documentElement.classList.add('hk-review');

  /* =====================================================================
     Model: catalogue record + detail entry → one product object
     ===================================================================== */
  function resolve(sku) {
    const base = C.products.find((p) => p.sku.toUpperCase() === sku) || D.extra.find((p) => p.sku.toUpperCase() === sku);
    const det = D.details[sku];
    if (!base && !det) return null;
    const m = { ...(base || {}), ...(det || {}) };
    m.kind = (det && det.kind) || 'standard';
    m.catObj = C.categories.find((c) => c.slug === m.cat) || null;
    m.subLabel = m.catObj && m.sub ? m.catObj.subs[m.sub] : '';
    m.colours = arr(m.colours);
    m.method = arr(m.method);
    if (!m.gallery) {
      // D-389: prototype illustrations (proto) are 800 × 800 and show the first colour; their alt text says what they are
      m.gallery = m.proto
        ? [{ src: C.imagePath + m.img, alt: `${m.name} in ${C.colours[m.colours[0]].label.toLowerCase()}, prototype illustration`, w: 800, h: 800, colour: m.colours[0] || null, proto: true }]
        : [{ src: C.imagePath + m.img, alt: m.name, w: 413, h: 488, colour: m.colours.length === 1 ? m.colours[0] : null }];
      if (m.alt) m.gallery.push({ src: C.imagePath + m.alt, alt: `${m.name}, second view`, w: 413, h: 488, colour: null });
      Object.entries(m.colourImg || {}).forEach(([c, f]) => m.gallery.push({ src: C.imagePath + f, alt: `${m.name}, ${C.colours[c].label}`, w: 413, h: 488, colour: c }));
    }
    if (!m.specs) {
      m.specs = [['SKU', m.sku]];
      if (m.subLabel) m.specs.push(['Type', m.subLabel]);
      if (m.size) m.specs.push(['Size', C.labels.size[m.size]]);
      // D-389: garments say Fabric and Fabric weight, and list style, fit and sizes
      const garment = !!(m.sizes && m.sizes.length);
      if (m.style) m.specs.push(['Style', arr(m.style).map((x) => C.labels.style[x]).join(', '), 'proto']);
      if (m.gsm) m.specs.push([garment ? 'Fabric weight' : 'Paper weight', arr(m.gsm).map((x) => C.labels.gsm[x]).join(' or '), garment ? 'proto' : undefined]);
      if (m.material && m.material.length) m.specs.push([garment ? 'Fabric' : 'Material', arr(m.material).map((x) => C.labels.material[x]).join(', '), 'proto']);
      if (m.fit) m.specs.push(['Fit', C.labels.fit[m.fit], 'proto']);
      if (garment) m.specs.push(['Sizes', arr(m.sizes).map((x) => C.labels.sizes[x]).join(', '), 'proto']);
      if (m.colours.length) m.specs.push(['Colours', m.colours.map((c) => C.colours[c].label).join(', ')]);
      if (m.method.length) m.specs.push(['Branding methods', m.method.map((x) => C.labels.method[x]).join(', '), 'proto']);
    }
    if (!m.summary) {
      const bits = [];
      if (m.colours.length > 1) bits.push(`Available in ${m.colours.length} colours`);
      if (m.method.length) {
        // Keep acronyms such as "UV" as written; join the last two with "or".
        const ls = m.method.map((x) => { const l = C.labels.method[x]; return /^[A-Z]{2}/.test(l) ? l : l.toLowerCase(); });
        bits.push(`ready for your logo with ${ls.length > 1 ? `${ls.slice(0, -1).join(', ')} or ${ls[ls.length - 1]}` : ls[0]}`);
      }
      m.summary = bits.length ? `${bits.join(', ')}.` : '';
      m.summary = m.summary.charAt(0).toUpperCase() + m.summary.slice(1);
    }
    if (!m.description) m.description = m.summary ? [m.summary] : [];
    if (!m.moq) m.moq = { unbranded: 1, branded: 1 };
    if (!m.branding && m.method.length) m.branding = { optional: true, positions: null, methodPositions: null, pricing: null };
    if (demo === 'price-request') m.price = null;
    if (demo === 'out-of-stock') { m.stock = 'out'; m.variantStock = null; }
    // Reviews (D-264): { rating: 0–5, count } from real review data only; no illustrative values (D-281)
    if (m.price === undefined) m.price = null;
    return m;
  }

  /* =====================================================================
     Shared: gallery with zoom, swipe, keyboard and fullscreen preview
     ===================================================================== */
  function Gallery(el, images, { name, badge, eco }) {
    let shown = images.slice();
    let idx = 0;
    let note = '';
    const lb = $('#pdp-lightbox');
    el.innerHTML = `
      <div class="hk-gallery__stage">
        ${HK.badgesHTML(badge ? [].concat(badge) : [], 'hk-gallery__badge')}
        ${HK.attrTagsHTML(eco)}
        <div class="hk-gallery__track" tabindex="0" role="group" aria-roledescription="carousel" aria-label="${esc(name)} images. Use the arrow keys to change image." data-g-track></div>
        <div class="hk-gallery__tools"><button type="button" class="hk-gallery__btn" data-g-full aria-label="View images full screen">${icon('open_in_full')}</button></div>
        <button type="button" class="hk-gallery__btn hk-gallery__nav hk-gallery__nav--prev" data-g-prev aria-label="Previous image">${icon('chevron_left', 'icon-dir')}</button>
        <button type="button" class="hk-gallery__btn hk-gallery__nav hk-gallery__nav--next" data-g-next aria-label="Next image">${icon('chevron_right', 'icon-dir')}</button>
        <span class="hk-gallery__count" aria-hidden="true" data-g-count></span>
      </div>
      <p class="hk-gallery__note" data-g-note hidden></p>
      <ul class="hk-gallery__thumbs" role="list" aria-label="Choose an image" data-g-thumbs></ul>
      <p class="sr-only" role="status" aria-live="polite" data-g-live></p>`;
    // D-357: keep the full-width gallery sticky only while all of it fits under the header
    const media = el.closest('.hk-pdp__media');
    if (media) {
      const pin = () => {
        media.classList.remove('is-unpinned');
        const top = parseFloat(getComputedStyle(media).top) || 0;
        media.classList.toggle('is-unpinned', media.offsetHeight + top > window.innerHeight);
      };
      if ('ResizeObserver' in window) new ResizeObserver(pin).observe(media);
      window.addEventListener('resize', pin, { passive: true });
      pin();
    }
    const track = $('[data-g-track]', el);
    const thumbs = $('[data-g-thumbs]', el);
    const live = $('[data-g-live]', el);
    const label = (im, i, list) => `Image ${i + 1} of ${list.length}${im.label ? `: ${im.label}` : im.colour ? `: ${C.colours[im.colour] ? C.colours[im.colour].label : im.colour}` : ''}`;
    const thumbHTML = (list, cur, attr) => list.map((im, i) => `<li><button type="button" class="hk-gallery__thumb" ${attr}="${i}" aria-label="${esc(label(im, i, list))}" aria-current="${i === cur}"><img src="${esc(im.src)}" alt="" width="72" height="72" loading="lazy" decoding="async"></button></li>`).join('');

    function render() {
      el.dataset.count = String(shown.length);
      track.innerHTML = shown.map((im, i) => `<div class="hk-gallery__slide" role="group" aria-roledescription="slide" aria-label="${esc(label(im, i, shown))}"${im.fit ? ` data-fit="${im.fit}"` : ''}><img src="${esc(im.src)}" alt="${esc(im.alt)}" width="${im.w}" height="${im.h}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></div>`).join('');
      thumbs.innerHTML = thumbHTML(shown, idx, 'data-g-thumb');
      $$('img', track).forEach((img) => img.addEventListener('error', () => { img.closest('.hk-gallery__slide').innerHTML = `<div class="hk-plp-card__fallback" style="position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:var(--hk-space-2);color:var(--hk-color-text-muted)">${icon('image_not_supported')}Image unavailable</div>`; }, { once: true }));
      go(Math.min(idx, shown.length - 1), false);
    }
    function sync() {
      $('[data-g-count]', el).textContent = `${idx + 1} / ${shown.length}`;
      $('[data-g-prev]', el).disabled = idx === 0;
      $('[data-g-next]', el).disabled = idx === shown.length - 1;
      $$('[data-g-thumb]', el).forEach((t, i) => t.setAttribute('aria-current', String(i === idx)));
      const n = $('[data-g-note]', el);
      n.hidden = !note; n.innerHTML = note;
    }
    function go(i, smooth = true, announce = false) {
      idx = Math.max(0, Math.min(shown.length - 1, i));
      const slide = track.children[idx];
      if (slide) {
        const dx = slide.getBoundingClientRect().left - track.getBoundingClientRect().left;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (Math.abs(dx) > 1) track.scrollBy({ left: dx, behavior: smooth && !reduce ? 'smooth' : 'auto' });
      }
      sync();
      if (announce) live.textContent = label(shown[idx], idx, shown);
    }
    let raf = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = Math.round(Math.abs(track.scrollLeft) / Math.max(1, track.clientWidth));
        if (i !== idx && i < shown.length) { idx = i; sync(); }
      });
    }, { passive: true });
    track.addEventListener('keydown', (e) => {
      const rtl = document.dir === 'rtl';
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + (rtl ? -1 : 1), true, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx + (rtl ? 1 : -1), true, true); }
      if (e.key === 'Home') { e.preventDefault(); go(0, true, true); }
      if (e.key === 'End') { e.preventDefault(); go(shown.length - 1, true, true); }
      if (e.key === 'Enter') { e.preventDefault(); openLightbox(); }
    });
    $('[data-g-prev]', el).addEventListener('click', () => go(idx - 1, true, true));
    $('[data-g-next]', el).addEventListener('click', () => go(idx + 1, true, true));
    thumbs.addEventListener('click', (e) => { const t = e.target.closest('[data-g-thumb]'); if (t) go(Number(t.dataset.gThumb), true, true); });
    $('[data-g-full]', el).addEventListener('click', (e) => openLightbox(e.currentTarget));

    // Hover zoom on fine pointers; click opens the fullscreen preview
    track.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const slide = e.target.closest('.hk-gallery__slide'); if (!slide) return;
      const img = $('img', slide); if (!img) return;
      const r = slide.getBoundingClientRect();
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      slide.classList.add('is-zooming');
    });
    track.addEventListener('pointerleave', () => $$('.is-zooming', track).forEach((s) => s.classList.remove('is-zooming')));
    track.addEventListener('click', (e) => { if (e.target.closest('.hk-gallery__slide')) openLightbox(); });

    // Lightbox
    let lbIdx = 0;
    function lbShow(i) {
      lbIdx = Math.max(0, Math.min(shown.length - 1, i));
      const im = shown[lbIdx];
      const img = $('[data-lb-img]', lb);
      img.src = im.src; img.alt = im.alt;
      $('[data-lb-count]', lb).textContent = `${lbIdx + 1} / ${shown.length}`;
      $('[data-lb-prev]', lb).disabled = lbIdx === 0;
      $('[data-lb-next]', lb).disabled = lbIdx === shown.length - 1;
      $$('[data-lb-thumb]', lb).forEach((t, n) => t.setAttribute('aria-current', String(n === lbIdx)));
    }
    function openLightbox(opener) {
      if (!lb) return;
      $('#pdp-lightbox-title').textContent = name;
      $('[data-lb-thumbs]', lb).innerHTML = shown.length > 1 ? thumbHTML(shown, idx, 'data-lb-thumb') : '';
      $$('[data-lb-prev],[data-lb-next]', lb).forEach((b) => (b.hidden = shown.length < 2));
      lbShow(idx);
      lb.__gallery = { show: lbShow, get: () => lbIdx, done: () => go(lbIdx, false) };
      HK.openDialog(lb, opener || track);
    }
    if (lb && !lb.dataset.bound) {
      lb.dataset.bound = '1';
      const g = () => lb.__gallery;
      $('[data-lb-prev]', lb).addEventListener('click', () => g().show(g().get() - 1));
      $('[data-lb-next]', lb).addEventListener('click', () => g().show(g().get() + 1));
      $('[data-lb-thumbs]', lb).addEventListener('click', (e) => { const t = e.target.closest('[data-lb-thumb]'); if (t) g().show(Number(t.dataset.lbThumb)); });
      lb.addEventListener('keydown', (e) => {
        const rtl = document.dir === 'rtl';
        if (e.key === 'ArrowRight') g().show(g().get() + (rtl ? -1 : 1));
        if (e.key === 'ArrowLeft') g().show(g().get() + (rtl ? 1 : -1));
      });
      let x0 = null;
      const stage = $('.hk-lightbox__stage', lb);
      stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
      stage.addEventListener('pointerup', (e) => {
        if (x0 == null) return; const dx = e.clientX - x0; x0 = null;
        if (Math.abs(dx) > 50) g().show(g().get() + ((dx < 0) !== (document.dir === 'rtl') ? 1 : -1));
      });
      lb.addEventListener('close', () => { if (g()) g().done(); });
    }

    render();
    return {
      // Show the images of one colour (plus shared views); say so when a colour has no photo yet
      setColour(colour, all) {
        const own = images.filter((im) => im.colour === colour);
        const shared = images.filter((im) => !im.colour);
        if (colour && own.length) { shown = own.concat(shared); note = ''; }
        else {
          shown = images.slice();
          const look = (k) => k && ((window.__cfgColours || {})[k] || C.colours[k]);
          const c = look(colour);
          const withColour = images.find((im) => im.colour);
          const pc = withColour && look(withColour.colour);
          note = colour && c && pc ? `${HK.swatchDot(c)}Photo shows ${esc(pc.label.toLowerCase())}. ${all && all.length > 1 ? `Your colours: ${esc(all.map((k) => (look(k) || { label: k }).label).join(', '))}.` : `Your colour: ${esc(c.label)}.`}` : '';
        }
        idx = 0;
        render();
      },
    };
  }

  /* =====================================================================
     Shared: artwork upload (drag and drop, progress, preview, replace, remove)
     ===================================================================== */
  function Upload(el, { id, compact = false, onChange }) {
    const A = R.artwork;
    let file = null; // { name, size, url, isImage }
    let timer = 0;
    let failed = null; // D-393: the file of a failed upload, kept so Try again can resend it
    el.className = `hk-upload${compact ? ' hk-upload--compact' : ''}`;
    el.innerHTML = `
      <div class="hk-upload__zone" data-u-zone>
        <span class="hk-upload__icon">${icon('upload')}</span>
        <p class="hk-upload__title">Drag and drop your artwork, or <span class="hk-upload__browse">browse files</span></p>
        <p class="hk-upload__meta" id="${id}-meta"${proto(A.src === 'proto' ? 'proto' : '')}>${esc(A.label)}, up to ${A.maxMB} MB</p>
        <input type="file" id="${id}" accept="${A.formats.map((f) => `.${f}`).join(',')}" aria-describedby="${id}-meta ${id}-status" aria-label="Upload artwork">
      </div>
      <div class="hk-upload__file" data-u-file hidden>
        <span class="hk-upload__thumb" data-u-thumb></span>
        <div style="min-inline-size:0"><p class="hk-upload__name" data-u-name></p><p class="hk-upload__status" data-u-state></p></div>
        <div class="hk-upload__actions" data-u-actions></div>
        <div class="hk-upload__progress" data-u-progress hidden><div class="hk-upload__bar" data-u-bar></div></div>
      </div>
      <div class="hk-alert hk-alert--error" role="alert" data-u-error hidden>${icon('error')}<div><p data-u-error-text style="margin:0"></p><p class="hk-upload__retry" data-u-retry-wrap hidden><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-u-retry>${icon('refresh')}Try again</button></p></div></div>
      <p class="sr-only" role="status" aria-live="polite" id="${id}-status" data-u-live></p>`;
    const zone = $('[data-u-zone]', el);
    const input = $('input[type=file]', el);
    const card = $('[data-u-file]', el);
    const errBox = $('[data-u-error]', el);
    const live = $('[data-u-live]', el);
    const size = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
    const showError = (msg, retry = false) => { errBox.hidden = !msg; $('[data-u-error-text]', el).textContent = msg || ''; $('[data-u-retry-wrap]', el).hidden = !retry; if (!retry) failed = null; };
    const status = () => (file ? file.status : 'empty');

    function paint() {
      const st = status();
      zone.hidden = st === 'done' || st === 'uploading' || st === 'restored';
      card.hidden = st === 'empty';
      if (st === 'empty') return;
      $('[data-u-name]', el).textContent = file.name;
      $('[data-u-thumb]', el).innerHTML = file.url ? `<img src="${file.url}" alt="">` : icon(file.name.toLowerCase().endsWith('.pdf') ? 'picture_as_pdf' : 'draft');
      $('[data-u-progress]', el).hidden = st !== 'uploading';
      const s = $('[data-u-state]', el);
      s.className = `hk-upload__status${st === 'done' ? ' is-done' : ''}`;
      // D-393: an uploaded file is not an approved artwork; our team reviews it before production
      s.innerHTML = st === 'uploading' ? `Uploading… <span data-u-pct>0%</span>` : st === 'done' ? `${icon('check_circle')}Uploaded · ${esc((file.name.split('.').pop() || '').toUpperCase())} · ${size(file.size)} · not reviewed yet` : file.restored ? `${icon('info')}Attach this file again: files are not kept after the page reloads.` : '';
      $('[data-u-actions]', el).innerHTML = st === 'uploading'
        ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-u-cancel>Cancel</button>`
        : `${file.url && st === 'done' ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-u-preview aria-label="Preview ${esc(file.name)}">${icon('visibility')}<span class="hk-upload__act-label">Preview</span></button>` : ''}<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-u-replace aria-label="Replace ${esc(file.name)}">${icon('published_with_changes')}<span class="hk-upload__act-label">Replace</span></button><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-u-remove aria-label="Remove ${esc(file.name)}">${icon('delete_outline')}<span class="hk-upload__act-label">Remove</span></button>`;
    }
    function validate(f) {
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      if (!A.formats.includes(ext)) return `${f.name} is not a supported file type. Upload ${A.label}.`;
      if (f.size > A.maxMB * 1024 * 1024) return `${f.name} is ${size(f.size)}. The maximum is ${A.maxMB} MB; reduce the file size or send a PDF.`;
      if (!f.size) return `${f.name} is empty. Choose another file.`;
      return '';
    }
    function accept(f) {
      if (!f) return;
      const err = validate(f);
      const prev = file && file.status === 'done' ? file : null;
      if (err) {
        showError(prev ? `${err} Your previous file, ${prev.name}, is still attached.` : err);
        live.textContent = 'File not added.';
        input.value = '';
        onChange(status());
        return;
      }
      showError('');
      const isImage = /\.(png|jpe?g)$/i.test(f.name);
      file = { name: f.name, size: f.size, url: isImage ? URL.createObjectURL(f) : '', status: 'uploading', prev };
      paint(); onChange('uploading');
      live.textContent = `Uploading ${f.name}.`;
      let pct = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        pct = Math.min(100, pct + 9 + Math.random() * 14);
        const bar = $('[data-u-bar]', el); const lbl = $('[data-u-pct]', el);
        if (bar) bar.style.inlineSize = `${pct}%`;
        if (lbl) lbl.textContent = `${Math.round(pct)}%`;
        if (demo === 'upload-error' && pct > 55) {
          clearInterval(timer);
          const failedName = file.name;
          file = prev; input.value = '';
          paint(); onChange(status());
          showError(`${failedName} did not upload: the connection was interrupted.${prev ? ` Your previous file, ${prev.name}, is still attached.` : ''}`, true);
          failed = f;
          live.textContent = 'Upload failed.';
          return;
        }
        if (pct >= 100) {
          clearInterval(timer);
          file.status = 'done'; delete file.prev;
          paint(); onChange('done');
          live.textContent = `${file.name} uploaded.`;
        }
      }, 140);
    }
    input.addEventListener('change', () => accept(input.files[0]));
    ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragover'); }));
    ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove('is-dragover')));
    zone.addEventListener('drop', (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) accept(e.dataTransfer.files[0]); });
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-u-replace]')) { input.value = ''; input.click(); }
      if (e.target.closest('[data-u-retry]') && failed) { const f = failed; failed = null; accept(f); }
      if (e.target.closest('[data-u-preview]') && file && file.url) window.open(file.url, '_blank', 'noopener');
      if (e.target.closest('[data-u-cancel]')) { clearInterval(timer); const p = file.prev; file = p || null; input.value = ''; paint(); onChange(status()); live.textContent = 'Upload cancelled.'; }
      if (e.target.closest('[data-u-remove]')) { const n = file.name; file = null; input.value = ''; showError(''); paint(); onChange('empty'); live.textContent = `${n} removed.`; zone.querySelector('input').focus(); }
    });
    return {
      status,
      name: () => (file && file.status === 'done' ? file.name : ''),
      restore(name) { if (name && !file) { file = { name, size: 0, url: '', status: 'restored', restored: true }; paint(); } },
      focus() { (zone.hidden ? $('[data-u-replace]', el) || input : input).focus(); },
    };
  }

  /* =====================================================================
     Shared: full-width product information (D-237)
     Approved underline tabs (.hk-tabs, keyboard handled by main.js), the same
     for every product: description, specifications, then supplementary content.
     ===================================================================== */
  function infoHTML(m) {
    const methodIds = m.kind === 'configurable' ? m.options.find((o) => o.id === 'method').values.map((v) => v.id) : m.method;
    const more = [];
    if (methodIds.length) {
      more.push(['branding', m.kind === 'configurable' ? 'Printing instructions' : 'Branding and printing', `
        <ul class="hk-methods" role="list">${methodIds.map((id) => { const x = D.methods[id] || { label: C.labels.method[id] || id, note: '' }; return `<li>${x.img ? `<img class="hk-methods__img" src="${x.img}" alt="" width="504" height="336" loading="lazy">` : ''}<h3 class="hk-methods__title">${esc(x.label)}</h3><p class="hk-methods__text">${esc(x.note)}</p></li>`; }).join('')}</ul>
        <div class="hk-prose" style="margin-block-start:var(--hk-space-6)"><h3>Artwork</h3><p>Send your logo as ${esc(R.artwork.label)}, up to ${R.artwork.maxMB} MB. Vector files (AI, EPS or PDF) print most sharply. Our team checks every artwork file before production.</p></div>`]);
    }
    // Size guide only for products sold in sizes; no measurements have been supplied, so it says so
    if (m.kind === 'configurable' && m.options.some((o) => o.id === 'sizes')) {
      const sizes = m.options.find((o) => o.id === 'sizes').values.map((v) => v.label).join(', ');
      more.push(['size-guide', 'Size guide', `<div class="hk-prose" data-proto><p>Available sizes: ${esc(sizes)}. Garment measurements for this T-shirt have not been published yet.</p><p>Ask us for the size chart before you order: <a class="hk-link" href="contact.html">contact us</a> or message us on WhatsApp.</p></div>`]);
    }
    if (m.care) more.push(['care', 'Care information', `<div class="hk-prose">${arr(m.care).map((p) => `<p>${esc(p)}</p>`).join('')}</div>`]);
    const dm = R.delivery.methods;
    more.push(['delivery', 'Delivery and returns', `<div class="hk-prose"><p>We deliver across the UAE: ${esc(R.delivery.emirates.join(', '))}. ${m.kind === 'configurable' ? 'Production time depends on quantity and is shown separately from delivery time.' : ''}</p><ul>${dm.map((d) => `<li><strong>${esc(d.label)}.</strong> ${d.id === 'courier' ? `Delivery charges are ${esc(R.delivery.chargeNote.toLowerCase())}.` : `From ${esc(R.delivery.collection.name)}, ${esc(R.delivery.collection.lines.join(', '))}. ${esc(R.delivery.collection.hours)}.`}</li>`).join('')}</ul><p>Returns: see our <a class="hk-link" href="#" data-route="returns-policy">returns policy</a>. Branded and made-to-order items are produced for you, so the policy explains what applies.</p></div>`]);
    more.push(['downloads', 'Attachments and downloads', `<ul class="hk-downloads" role="list">${R.downloads.map((d) => `<li><a href="#" data-route="${d.route}">${icon(d.icon)}<span><strong>${esc(d.label)}</strong><small>${esc(d.meta)}</small></span>${icon('download')}</a></li>`).join('')}</ul>`]);
    const tabs = [['description', 'Description', `<div class="hk-prose">${m.description.map((p) => `<p>${esc(p)}</p>`).join('')}</div>`], ['specs', 'Specifications', specsTable(m)], ...more];
    return `<div class="hk-pdp-info hk-tabs">
      <h2 class="sr-only" id="pi-title">Product information</h2>
      <div class="hk-tabs__list" role="tablist" aria-labelledby="pi-title">${tabs.map(([k, l], i) => `<button type="button" class="hk-tab" role="tab" id="pi-${k}-tab" aria-selected="${i === 0}" aria-controls="pi-${k}">${l}</button>`).join('')}</div>
      ${tabs.map(([k, , body], i) => `<div class="hk-tabpanel hk-pdp-info__panel hk-pdp-info__panel--${k}" role="tabpanel" id="pi-${k}" aria-labelledby="pi-${k}-tab" tabindex="0"${i ? ' hidden' : ''}>${body}</div>`).join('')}
    </div>`;
  }
  // Full-width information section under the product area (same for every product)
  function placeInfo(m) {
    const slot = $('[data-pdp-info-slot]');
    slot.innerHTML = infoHTML(m);
    $('[data-pdp-info-wrap]').hidden = false;
    HK.init(slot);
  }
  function specsTable(m) {
    return `<table class="hk-specs"><caption class="sr-only">Specifications</caption><tbody>${m.specs.map(([k, v, src]) => `<tr><th scope="row">${esc(k)}</th><td${proto(src)}${k === 'SKU' ? ' dir="ltr"' : ''}>${esc(v)}</td></tr>`).join('')}</tbody></table>`;
  }
  // Open an information tab from a configuration control (size guide, printing methods)
  function openInfo(key) {
    const tab = $(`#pi-${key}-tab`); if (!tab) return;
    if (tab.getAttribute('aria-selected') !== 'true') tab.click();
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    $('.hk-pdp-info').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    tab.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-open-info]'); if (t) { e.preventDefault(); openInfo(t.dataset.openInfo); } });

  /* =====================================================================
     Shared: product identity, price and the two-column shell (D-232)
     The same order for every product: category, H1, SKU and availability,
     summary, highlights, price. Product type changes only the purchase module.
     ===================================================================== */
  // Review summary beside the SKU (D-264): stars, average and count when real reviews exist; otherwise an
  // honest "No reviews yet" with a link to write one. Stars are one image with a text name, never colour alone.
  function reviewsHTML(m) {
    const r = m.reviews;
    const stars = (val) => Array.from({ length: 5 }, (_, i) => {
      const full = val >= i + 1; const half = !full && val >= i + 0.5;
      return `<span class="material-symbols-rounded${full || half ? ' icon-fill' : ''}" aria-hidden="true">${half ? 'star_half' : 'star'}</span>`;
    }).join('');
    if (r && r.count > 0) {
      const v = Math.round(Number(r.rating) * 10) / 10;
      return `<span class="hk-pdp-rating"><span class="hk-pdp-rating__stars" role="img" aria-label="Rated ${v} out of 5">${stars(v)}</span><span class="hk-pdp-rating__value" aria-hidden="true">${v.toFixed(1)}</span><a class="hk-link hk-pdp-rating__count" href="#" data-route="reviews">${r.count} ${r.count === 1 ? 'review' : 'reviews'}</a></span>`;
    }
    return `<span class="hk-pdp-rating hk-pdp-rating--empty"><span class="hk-pdp-rating__stars" aria-hidden="true">${stars(0)}</span><span>No reviews yet</span><a class="hk-link hk-pdp-rating__count" href="#" data-route="write-a-review">Write a review</a></span>`;
  }
  function identityHTML(m, stockKey, priceHTML) {
    const [cls, txt] = STOCK[stockKey] || STOCK.in;
    const catHref = m.catObj ? `products.html?category=${m.cat}${m.sub && m.catObj.subs[m.sub] ? `&sub=${m.sub}` : ''}` : 'products.html';
    const catLabel = m.subLabel || (m.catObj && m.catObj.label) || 'Products';
    return `
      <a class="hk-pdp-id__cat" href="${catHref}">${esc(catLabel)}</a>
      <h1 class="hk-h1 hk-pdp-id__title" id="pdp-title">${esc(m.name)}</h1>
      <p class="hk-pdp-id__meta"><span class="hk-pdp-id__sku">SKU: <span dir="ltr">${esc(m.sku)}</span></span>${reviewsHTML(m)}<span class="hk-stock hk-stock--${cls}" data-pdp-stock${m.sources && m.sources.stock === 'proto' ? ' data-proto' : ''}>${txt}</span></p>
      ${m.summary ? `<p class="hk-pdp-id__summary">${esc(m.summary)}</p>` : ''}
      <div class="hk-pdp-price" data-pdp-price>${priceHTML || ''}</div>`;
  }
  // Shared price block: amount, unit and the conditions that apply (same type for both products)
  const priceBlock = ({ from = false, amount = null, request = false, unit = '', cond = '', protoAttr = '' }) => (request
    ? `<p class="hk-pdp-price__line"><span class="hk-pdp-price__amount hk-pdp-price__amount--request">Price on request</span></p>${cond ? `<p class="hk-pdp-price__cond">${cond}</p>` : ''}`
    : `<p class="hk-pdp-price__line"${protoAttr}>${from ? '<span class="hk-pdp-price__from">From</span>' : ''}<span class="hk-pdp-price__amount"><small>AED</small>${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span><span class="hk-pdp-price__unit">${unit}</span></p>${cond ? `<p class="hk-pdp-price__cond">${cond}</p>` : ''}`);
  function shellHTML(m, stockKey, priceHTML, purchaseHTML) {
    return `<div class="hk-pdp hk-pdp--${m.kind === 'configurable' ? 'config' : 'standard'}">
        <div class="hk-pdp__grid">
          <div class="hk-pdp__id" data-pdp-id>${identityHTML(m, stockKey, priceHTML)}</div>
          <div class="hk-pdp__media"><div class="hk-pdp__gal hk-gallery" data-pdp-gallery></div></div>
          <div class="hk-pdp__buy">${toolsHTML(m)}${purchaseHTML}</div>
        </div>
      </div>`;
  }
  // Recommendation cards: the shared product card, compact variant (HK.productCard, D-265)
  const STOCK_KEY = { in: 'in', low: 'low', mto: 'mto', quote: 'sourced', out: 'out' };
  function card(p) {
    const href = `product.html?sku=${encodeURIComponent(p.sku)}`;
    return HK.productCard({
      sku: p.sku, brand: p.brand, name: p.name, href,
      img: p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img,
      badges: p.badges || (p.badge ? [p.badge] : []),
      colours: arr(p.colours).map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex })),
      price: p.type === 'custom' && p.price == null ? { type: 'configure' } : p.price == null ? { type: 'request' } : { type: 'fixed', value: p.price },
      stock: STOCK_KEY[p.stock] || 'in', action: { kind: 'details', href }, attrs: arr(p.eco),
    }, { variant: 'compact', id: `rel-${p.sku.toLowerCase()}` });
  }
  function renderRelated(m) {
    // Related: same subcategory first, then the same category (catalogue data only, no invented logic)
    const pool = C.products.concat(D.extra.filter((e) => !C.products.some((p) => p.sku === e.sku))).filter((p) => p.sku !== m.sku);
    const sameSub = pool.filter((p) => p.cat === m.cat && m.sub && p.sub === m.sub);
    const sameCat = pool.filter((p) => p.cat === m.cat && !sameSub.includes(p));
    let related = sameSub.concat(sameCat);
    // Few products in this category: add products that take the same branding methods (catalogue data only)
    if (related.length < 5) {
      const meth = new Set(m.kind === 'configurable' ? m.options.find((o) => o.id === 'method').values.map((v) => v.id) : arr(m.method));
      const textile = (p) => arr(p.material).some((x) => ['cotton', 'polyester', 'canvas', 'jute', 'felt'].includes(x));
      const same = pool.filter((p) => !related.includes(p) && arr(p.method).some((x) => meth.has(x)));
      related = related.concat(same.filter(textile), same.filter((p) => !textile(p)));
    }
    related = related.slice(0, 5);
    const wrap = $('[data-pdp-related]');
    if (related.length) {
      $('[data-pdp-related-grid]').innerHTML = related.map(card).join('');
      if (m.catObj) { const a = $('[data-pdp-related-all]'); a.href = `products.html?category=${m.cat}`; a.firstChild.textContent = `View all ${m.catObj.label.toLowerCase()}`; }
      wrap.hidden = false;
    }
    const best = C.products.filter((p) => p.badge === 'best-seller' && p.sku !== m.sku && !related.some((r) => r.sku === p.sku)).slice(0, 5);
    if (best.length) { $('[data-pdp-best-grid]').innerHTML = best.map(card).join(''); $('[data-pdp-best]').hidden = false; }
    HK.init($('[data-pdp-related]')); HK.init($('[data-pdp-best]'));
    // Customer assistance: product enquiry carries the product name and SKU
  }

  /* Product utility actions (D-272): the one wishlist / compare / share component for every product page.
     A light icon-and-text row at the top of the order section (after the price, before "Configure and order" /
     "Choose and order"); never beside the title or the purchase buttons. Toggles use aria-pressed with a constant
     visible name; the selected state changes the icon shape (filled heart, check), not only its colour. */
  function toolsHTML(m) {
    const inCompare = session.get('hk-plp-compare', []).includes(m.sku);
    const b = (tool, ic, label, pressed) => `<li><button type="button" class="hk-pdp-util" data-tool="${tool}"${pressed == null ? '' : ` aria-pressed="${pressed}"`}>${icon(ic, 'hk-pdp-util__icon')}<span class="hk-pdp-util__label">${label}</span></button></li>`;
    return `<ul class="hk-pdp-utils" role="list" aria-label="Product actions">${b('wish', 'favorite', 'Wishlist', HK.wishlist.has(m.sku))}${b('concept', 'create_new_folder', 'Save to concept', null)}${b('compare', inCompare ? 'check' : 'compare_arrows', 'Compare', inCompare)}${b('share', 'share', 'Share', null)}${waInquireHTML(m)}</ul>`;
  }
  /* D-392: Sample kit entry, after the utility row (never inside it, D-272), secondary to the order actions.
     Shown only for sample-eligible products (HK_SAMPLE, Odoo on the live site). Opens the Sample kit with this
     product and its chosen colour; nothing is added, and no branding or configuration is carried over. */
  function sampleLink(m) {
    const u = $('.hk-pdp-utils');
    if (!u || $('[data-pdp-sample]') || !window.HK_SAMPLE || !HK_SAMPLE.isEligible(m.sku)) return;
    u.insertAdjacentHTML('afterend', `<p class="hk-pdp-sample" data-pdp-sample>${icon('deployed_code', 'hk-pdp-sample__icon')}<span class="hk-pdp-sample__text"><strong>Want to check the quality first?</strong> Order an unbranded sample before placing a bulk order.</span><a class="hk-link--editorial" href="sample-kit.html?sku=${encodeURIComponent(m.sku)}" data-pdp-sample-link>Order a sample${icon('arrow_forward', 'icon-dir')}</a></p>`);
    $('[data-pdp-sample-link]').addEventListener('click', (e) => {
      const sw = $('[data-buy-swatches] [aria-checked="true"], [data-cfg] .hk-swatch[aria-checked="true"]');
      // D-468: on the unified page the chosen colour is the first colour with a quantity in the selection matrix
      const vq = [...document.querySelectorAll('[data-vq]')].find((i) => Number(i.value) > 0);
      const colour = sw && sw.dataset.colour ? sw.dataset.colour : vq ? vq.dataset.vq.split('|')[0] : '';
      if (colour) e.currentTarget.href = `sample-kit.html?sku=${encodeURIComponent(m.sku)}&colour=${encodeURIComponent(colour)}`;
    });
  }
  function bindTools(scope, m) {
    sampleLink(m);
    // D-502: prices hidden from guests: one sign-in line replaces every figure (journey.css); Request a quote stays
    if (HK.pricesHidden()) { document.documentElement.classList.add('hk-prices-off'); const pr = $('[data-pdp-price]'); if (pr && !$('.hk-pdp .hk-price--login')) pr.insertAdjacentHTML('afterend', HK.loginPriceHTML()); }
    scope.addEventListener('click', async (e) => {
      const t = e.target.closest('[data-tool]'); if (!t) return;
      if (t.dataset.tool === 'wish') {
        const on = t.getAttribute('aria-pressed') !== 'true';
        t.setAttribute('aria-pressed', String(on)); HK.wishlist.set(m.sku, on);
        HK.toast(on ? `${m.name} saved to your wishlist.` : `${m.name} removed from your wishlist.`, { type: on ? 'success' : 'info' });
      }
      // D-502 (BRD 11.0 WEB-014): the product with the colour and quantity chosen now goes into a named concept
      if (t.dataset.tool === 'concept' && HK.saveToConcept) {
        const vq = [...document.querySelectorAll('[data-vq]')].filter((i) => Number(i.value) > 0);
        const sw = $('[data-cfg] .hk-swatch[aria-checked="true"], [data-gs-var] [aria-checked="true"]');
        const colour = (vq[0] && vq[0].dataset.vq.split('|')[0]) || (sw && sw.dataset.colour) || arr(m.colours)[0] || null;
        const one = $('[data-buy-form] input[type="number"], [data-buy-qty]');
        const qty = vq.reduce((s, i) => s + Number(i.value), 0) || Number(one && one.value) || (m.moq && m.moq.unbranded) || 1;
        const c = HK.colourOf(colour);
        HK.saveToConcept({ sku: m.sku, name: m.name, colour, qty, summary: `${c && c.label ? `${c.label} · ` : ''}${Number(qty).toLocaleString('en-US')} ${qty === 1 ? 'piece' : 'pieces'}` });
      }
      if (t.dataset.tool === 'compare') {
        const list = session.get('hk-plp-compare', []);
        const on = !list.includes(m.sku);
        if (on && list.length >= 4) { HK.toast('You can compare up to 4 products. Remove one on the Compare page first.', { type: 'warning' }); return; }
        session.set('hk-plp-compare', on ? list.concat(m.sku) : list.filter((s) => s !== m.sku));
        t.setAttribute('aria-pressed', String(on)); $('.hk-pdp-util__icon', t).textContent = on ? 'check' : 'compare_arrows';
        HK.toast(on ? `${m.name} added to compare.` : `${m.name} removed from compare.`, { type: on ? 'success' : 'info' });
      }
      if (t.dataset.tool === 'share') {
        const url = location.href;
        try {
          if (navigator.share) { await navigator.share({ title: m.name, url }); return; }
          await navigator.clipboard.writeText(url);
          HK.toast('Product link copied.', { type: 'success' });
        } catch (err) { if (err && err.name !== 'AbortError') HK.toast(`Copy this link to share: ${url}`); }
      }
    });
  }
  const bumpCart = (n) => {
    const cart = document.querySelector('.hk-tool[data-route="cart"]');
    if (!cart) return;
    const c = (parseInt(cart.dataset.count, 10) || 0) + n;
    cart.dataset.count = c; cart.setAttribute('aria-label', `Cart, ${c} item${c === 1 ? '' : 's'}`);
    const b = cart.querySelector('.hk-tool__badge'); if (b) b.textContent = c;
  };
  // [label, value, helper, value class, extra value attributes (e.g. data-proto)]
  const costRows = (rows) => rows.map((r) => `<div class="hk-cost__row"><dt>${r[0]}${r[2] ? `<small>${r[2]}</small>` : ''}</dt><dd${r[3] ? ` class="${r[3]}"` : ''}${r[4] || ''}>${r[1]}</dd></div>`).join('');

  /* =====================================================================
     Shared order pattern (D-235, D-243): sticky step tabs over stage cards
     that stay open; options as one-line rows that expand to their choices.
     Used by both templates.
     ===================================================================== */
  const stepsNavHTML = (labels, price = false) => `<nav class="hk-cfg-steps" aria-label="Order steps" style="--steps:${labels.length}"><ol class="hk-cfg-steps__list">${labels.map((t, i) => `<li><a class="hk-cfg-steps__tab" href="#stage-${i + 1}" data-step-tab="${i + 1}"><span class="hk-cfg-steps__num" data-step-num="${i + 1}" aria-hidden="true">${i + 1}</span><span>${t}</span><span class="sr-only" data-step-sr="${i + 1}"></span></a></li>`).join('')}</ol>${price ? '<p class="hk-cfg-steps__price" data-steps-price hidden></p>' : ''}</nav>`;
  const stageHTML = (n, title, lead, body, rows = false) => `<section class="hk-cfg-stage" id="stage-${n}" data-stage="${n}" aria-labelledby="stage-${n}-title" tabindex="-1">
      <div class="hk-cfg-stage__head"><h3 class="hk-cfg-stage__title" id="stage-${n}-title">${n}. ${title}</h3><span class="hk-cfg-stage__status" data-stage-status="${n}"></span></div>
      ${lead ? `<p class="hk-cfg-stage__lead" data-stage-lead="${n}">${lead}</p>` : ''}
      <div class="hk-cfg-stage__body${rows ? ' hk-cfg-stage__body--rows' : ''}">${body}</div>
      <div data-stage-errors="${n}"></div>
    </section>`;
  // One option row: name, current choice, status; the panel holds the choices
  const rowHTML = (id, label, inner, optional = false) => `<div class="hk-cfg-opt" data-opt-row="${id}">
      <h4 class="hk-cfg-opt__heading"><button type="button" class="hk-cfg-opt__trigger" id="opt-${id}-btn" aria-expanded="false" aria-controls="opt-${id}-panel" data-opt-toggle="${id}">
        <span class="hk-cfg-opt__text"><span class="hk-cfg-opt__label">${esc(label)}${optional ? ' <span class="hk-cfg-opt__opt">(optional)</span>' : ''}</span><span class="hk-cfg-opt__value" data-opt-value="${id}"></span></span>
        <span class="hk-cfg-opt__status" data-opt-status="${id}"></span>${icon('expand_more', 'hk-cfg-opt__chev')}
      </button></h4>
      <div class="hk-cfg-opt__panel" id="opt-${id}-panel" role="region" aria-labelledby="opt-${id}-btn" hidden>${inner}</div>
    </div>`;
  // Row state: value text, status [class, icon, word], row flags
  function setRow(id, value, [cls, ic, word], { error = false, missing = false } = {}) {
    const v = $(`[data-opt-value="${id}"]`); if (!v) return;
    v.textContent = value;
    const sEl = $(`[data-opt-status="${id}"]`); sEl.className = `hk-cfg-opt__status ${cls}`; sEl.innerHTML = `${ic ? icon(ic) : ''}${word}`;
    const row = $(`[data-opt-row="${id}"]`); row.classList.toggle('is-error', error); row.classList.toggle('is-missing', missing);
  }
  // Stage card and its step tab: status only
  function setStage(n, { done = false, error = false, label = '' }) {
    const sec = $(`#stage-${n}`); if (!sec) return;
    sec.classList.toggle('is-complete', done); sec.classList.toggle('is-error', error);
    const stEl = $(`[data-stage-status="${n}"]`);
    stEl.className = `hk-cfg-stage__status${done ? ' is-complete' : error ? ' is-error' : ''}`;
    stEl.innerHTML = `${done ? icon('check_circle') : error ? icon('error') : ''}${label}`;
    const tab = $(`[data-step-tab="${n}"]`);
    tab.classList.toggle('is-complete', done); tab.classList.toggle('is-error', error);
    $(`[data-step-num="${n}"]`).innerHTML = done ? icon('check') : error ? icon('priority_high') : String(n);
    $(`[data-step-sr="${n}"]`).textContent = `, ${label.toLowerCase()}`;
  }
  // Option rows inside root: one open at a time
  function Rows(root) {
    let open = null;
    const paint = () => $$('[data-opt-row]', root).forEach((r) => {
      const on = r.dataset.optRow === open;
      r.classList.toggle('is-open', on);
      $('.hk-cfg-opt__panel', r).hidden = !on;
      $('.hk-cfg-opt__trigger', r).setAttribute('aria-expanded', String(on));
    });
    root.addEventListener('click', (e) => { const t = e.target.closest('[data-opt-toggle]'); if (!t) return; open = open === t.dataset.optToggle ? null : t.dataset.optToggle; paint(); });
    return { open(id) { open = id; paint(); }, get current() { return open; } };
  }
  // Step tabs: jump to a stage; the tab of the stage in view is marked as current
  function initSteps(count) {
    const tabs = $$('[data-step-tab]');
    const nav = $('.hk-cfg-steps');
    nav.addEventListener('click', (e) => {
      const t = e.target.closest('[data-step-tab]'); if (!t) return; e.preventDefault();
      const sec = $(`#stage-${t.dataset.stepTab}`);
      sec.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      sec.focus({ preventScroll: true });
    });
    let frame = 0;
    const spy = () => {
      frame = 0;
      const line = nav.getBoundingClientRect().bottom + 32;
      let cur = 1;
      for (let n = 1; n <= count; n += 1) if ($(`#stage-${n}`).getBoundingClientRect().top <= line) cur = n;
      tabs.forEach((t) => { if (Number(t.dataset.stepTab) === cur) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current'); });
    };
    addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(spy); }, { passive: true });
    spy();
  }

  /* =====================================================================
     Template 1: standard catalogue product
     ===================================================================== */
  function renderStandard(m) {
    /* D-468 Unified product page (client brief "Unified product detail and branding journey", 14 Dec 2026).
       The product page only chooses the product: colours (and sizes) with a quantity for each, packaging, the price,
       and the product-level actions. There is no step form any more (supersedes the D-393 to D-404 stages):
         Add branding  primary: opens the shared branding workspace (branding.html) with this selection
         Add to cart   the selection without branding, straight to the cart
         Design it     the PrintXpand online designer, where the product allows it (not connected in this prototype)
       Data:  product-data.js (variant stock per colour or colour and size, permissions, price lists, packaging,
              print areas). State: HK.commerce (commerce.js, simulated Odoo).
       Editing a cart line (?line=id) restores its quantities; a branded line continues to the workspace. */
    const CM = HK.commerce || null;
    const acct = CM ? CM.account() : { type: 'guest', signedIn: false, priceList: 'public' };
    const allow = CM ? CM.permissions(m) : { cart: true, quote: true };
    const editRaw = CM && params.get('line') ? CM.cart.find(params.get('line')) : null;
    const edit = editRaw && editRaw.sku === m.sku ? editRaw : null;
    const editBranded = !!(edit && edit.rs && Array.isArray(edit.rs.areas) && edit.rs.areas.length);
    const B = m.branding || null;
    const canBrand = !!(B && m.method.length);
    const designIt = canBrand && arr(B.designIt).length > 0;
    const sizes = arr(m.sizes);
    const hasSize = sizes.length > 0;
    const colours = m.colours.length ? m.colours : [null];
    const multiColour = colours.length > 1;
    const sizeLabel = (z) => (C.labels.sizes || {})[z] || String(z).toUpperCase();
    const cLabel = (c) => (c && C.colours[c] ? C.colours[c].label : '');
    const vs = (c, z) => (CM ? CM.stock(m, c, z) : { status: m.stock || 'in' });
    const key = (c, z) => `${c || ''}|${z || ''}`;
    const cells = []; colours.forEach((c) => (hasSize ? sizes : [null]).forEach((z) => cells.push({ c, z, k: key(c, z) })));
    let moqPlain = CM ? CM.minQty(m) : (m.moq && m.moq.unbranded) || 1;
    let moqBrand = moqPlain; // D-553: one minimum, with or without branding

    // Saved quantities: the cart line being edited, else this tab's last selection of the product
    const fromLine = (l) => {
      const q = {};
      const rows = l.rs && Array.isArray(l.rs.variants) ? l.rs.variants : [{ colour: l.colour, size: l.size, qty: l.qty }];
      rows.forEach((r) => { q[key(r.colour, r.size)] = Number(r.qty) || 0; });
      return { q, packaging: l.packaging };
    };
    const store = edit ? fromLine(edit) : session.get(`hk-pdp-${m.sku}`, {});
    const q = {};
    Object.entries(store.q && typeof store.q === 'object' ? store.q : {}).forEach(([k, n]) => { if (cells.some((x) => x.k === k) && Number(n) > 0) q[k] = Math.round(Number(n)); });
    // A first visit starts with one valid line: the colour from the listing (or the first in stock) at the minimum.
    // Garments start empty: the customer types the quantity per size.
    // A quantity brought from the listing (?qty=) replaces one kept from an earlier visit
    if ((!Object.keys(q).length || (!edit && params.get('qty'))) && !hasSize) {
      Object.keys(q).forEach((k) => delete q[k]);
      const urlC = params.get('colour');
      const c0 = colours.includes(urlC) ? urlC : colours.find((c) => vs(c).status !== 'out') || colours[0];
      q[key(c0, null)] = Math.max(moqPlain, Math.min(1000000, Math.round(Number(params.get('qty'))) || 0)); // ?qty= comes from the listing's Quantity needed filter
    }
    /* D-503 packs (BRD 01 PRD-007): quantities are always kept in single pieces; the customer may enter them in packs.
       A product sold in packs only takes whole packs; for others a loose quantity is only pointed out. */
    const pk = CM ? CM.pack(m) : null;
    const st = { packaging: store.packaging || 'standard' };
    // D-552: with a pack size the smallest order is the next whole pack at or over the minimum, as in the cart
    if (pk) { if (moqPlain > 1) moqPlain = Math.ceil(moqPlain / pk.size) * pk.size; if (moqBrand > 1) moqBrand = Math.ceil(moqBrand / pk.size) * pk.size; }
    // D-552: a first visit starts on a whole number of packs
    if (pk && !edit && Object.keys(q).length === 1) Object.keys(q).forEach((k) => { q[k] = Math.ceil(q[k] / pk.size) * pk.size; });
    const touched = { qty: false, tried: '' };
    const packs = arr(m.packaging).length ? arr(m.packaging) : ['standard'];
    if (!packs.includes(st.packaging)) st.packaging = 'standard';
    const PACK = (CM && CM.PACKAGING) || { standard: 'Standard packaging' };
    const pr = CM ? CM.priceFor(m) : { value: m.price, list: 'public', label: 'List price' };
    const base = pr.value;
    const tiers = base == null ? null : (CM && CM.tiers(m)) || m.priceTiers || (demo === 'qty-pricing' ? [{ min: 50, unit: +(base * 0.95).toFixed(2) }, { min: 100, unit: +(base * 0.9).toFixed(2) }] : null);
    const unitTier = (n) => (tiers ? tiers.filter((t) => n >= t.min).pop() || null : null);
    const unitPrice = (n) => (base == null ? null : (unitTier(n) || { unit: base }).unit);
    const variants = () => cells.filter((x) => q[x.k] > 0).map((x) => ({ colour: x.c, size: x.z, qty: q[x.k] }));
    const total = () => variants().reduce((s, v) => s + v.qty, 0);
    const colourTotal = (c) => cells.filter((x) => x.c === c).reduce((s, x) => s + (q[x.k] || 0), 0);
    const chosenColours = () => colours.filter((c) => colourTotal(c) > 0);
    const save = () => { if (!edit) session.set(`hk-pdp-${m.sku}`, { q, packaging: st.packaging }); };
    const productStock = (() => { const any = colours.some((c) => vs(c).status !== 'out'); const st0 = vs(colours[0]).status; return !any ? 'out' : st0 === 'out' ? 'in' : st0; })();

    /* ---- Quantity matrix. Colour only: one row per colour (swatch, name, availability, quantity).
       Colour and size: one row per colour, one quantity per size; on narrow screens each colour becomes a group
       with its sizes in a grid (CSS container query, .hk-vq). Unavailable combinations cannot be ordered. */
    // D-503: stock by stage under the available quantity (Doc 12 §4.4), where the order system reports it
    const stageTxt = (c) => { const s = CM && c ? CM.stages(m, c) : null; return s ? `<small class="hk-vq__stage" data-proto>${[s.transit ? `${num(s.transit)} in transit` : '', s.production ? `${num(s.production)} in production` : ''].filter(Boolean).join(' · ')}</small>` : ''; };
    // D-552: quantities (in stock, in transit, in production) are for signed-in customers; guests see the status only
    const seesQty = CM ? CM.seesQty() : false;
    const availTxt = (v) => (v.status === 'out' ? 'Out of stock' : v.available == null ? '' : seesQty ? `${num(v.available)} available` : 'In stock');
    const cellHTML = (x) => {
      const v = vs(x.c, x.z); const out = v.status === 'out'; const id = `vq-${x.c || 'p'}-${x.z || 'q'}`;
      const name = [cLabel(x.c), x.z ? sizeLabel(x.z) : ''].filter(Boolean).join(', ');
      return `<div class="hk-vq__cell${out ? ' is-out' : ''}" data-vq-cell="${x.k}">
          ${x.z ? `<label class="hk-vq__size" for="${id}">${esc(sizeLabel(x.z))}</label>` : ''}
          <input class="hk-input hk-vq__input" id="${id}" type="number" inputmode="numeric" min="0" step="${pk ? pk.size : 1}" placeholder="0" value="${q[x.k] || ''}" data-vq="${x.k}"${out ? ' disabled' : ''} data-vq-name="${esc(name)}" aria-label="Quantity${name ? `, ${esc(name)}` : ''}" aria-describedby="${id}-a">
          <span class="hk-vq__avail" id="${id}-a"${v.src === 'proto' || m.variantStock ? ' data-proto' : ''}>${x.z ? (out ? (seesQty ? 'None' : 'Out of stock') : v.available == null ? '' : seesQty ? `${num(v.available)} left` : 'In stock') : `${esc(availTxt(v))}${seesQty ? stageTxt(x.c) : ''}`}</span>
        </div>`;
    };
    const rowsHTML = colours.map((c) => {
      const mine = cells.filter((x) => x.c === c);
      const img = (m.gallery || []).find((g) => g.colour === c && !g.proto);
      const head = c ? `<span class="hk-vq__colour">${img && !hasSize ? `<span class="hk-vq__thumb"><img src="${img.src}" alt="" width="40" height="40" loading="lazy"></span>` : HK.swatchDot(c)}<span class="hk-vq__name" id="vq-name-${c}">${esc(cLabel(c))}</span></span>` : `<span class="hk-vq__colour"><span class="hk-vq__name" id="vq-name-p">Quantity</span></span>`;
      return `<div class="hk-vq__row${hasSize ? '' : ' hk-vq__row--line'}" role="group" aria-labelledby="vq-name-${c || 'p'}" data-vq-row="${c || ''}">
          ${head}${mine.map(cellHTML).join('')}${hasSize ? `<span class="hk-vq__rowtotal" data-vq-total="${c}"></span>` : ''}
        </div>`;
    }).join('');
    const vqHTML = `<div class="hk-vq${hasSize ? ' hk-vq--matrix' : ''}" data-vq-box style="--vq-cols:${hasSize ? sizes.length : 1}">
        ${hasSize ? `<div class="hk-vq__head" aria-hidden="true"><span>Colour</span>${sizes.map((z) => `<span>${esc(sizeLabel(z))}</span>`).join('')}<span>Total</span></div>` : ''}
        ${rowsHTML}
      </div>`;
    const byHTML = pk ? `<p class="hk-vq-by__only">${icon('package_2')}<span>Sold in packs of ${num(pk.size)}.</span></p>` : '';
    const printT = tiers && canBrand && CM ? CM.printTiers(m) : null;
    const bandsHTML = tiers ? `<div class="hk-bands" role="group" aria-labelledby="bands-title"><p class="hk-label" id="bands-title">Price by quantity</p>${canBrand ? '<table class="hk-bands__table" data-proto><thead><tr><th scope="col">Pieces</th><th scope="col">Product</th><th scope="col">Printing</th></tr></thead><tbody data-bands></tbody></table>' : '<ul class="hk-bands__list" role="list" data-bands data-proto></ul>'}<p class="hk-bands__note">Per piece${canBrand ? '. Printing is for one print area; our team confirms it with your artwork' : ''}. ${multiColour ? 'Your total across all colours sets the price.' : 'Your total quantity sets the price.'}</p></div>` : '';
    const paintBands = (n) => {
      const ul = $('[data-bands]'); if (!ul) return;
      const on = n ? unitTier(n) : null;
      const range = (t, i) => (tiers[i + 1] ? `${num(t.min)}–${num(tiers[i + 1].min - 1)}` : `${num(t.min)}+`);
      // D-552: with branding, product and printing prices side by side in the same bands
      if (canBrand) {
        ul.innerHTML = tiers.map((t, i) => { const sel = on && on.min === t.min; const pt = printT && printT.find((x) => x.min === t.min); return `<tr${sel ? ' class="is-selected"' : ''}><th scope="row">${range(t, i)}${sel ? '<span class="sr-only">, your quantity</span>' : ''}</th><td>${money(t.unit)}</td><td>${pt ? money(pt.unit) : 'Quoted'}</td></tr>`; }).join('');
        return;
      }
      ul.innerHTML = tiers.map((t, i) => { const sel = on && on.min === t.min; return `<li class="hk-bands__item${sel ? ' is-selected' : ''}"><span>${range(t, i)}<span class="sr-only"> pieces</span></span><strong>${money(t.unit)}</strong>${sel ? '<span class="sr-only">, your quantity</span>' : ''}</li>`; }).join('');
    };
    const packBody = packs.length > 1 ? `<div class="hk-field hk-buy__pack" style="margin:0"><label class="hk-label" for="buy-pack">Packaging</label>
        <select class="hk-select" id="buy-pack" data-buy-pack>${packs.map((k) => `<option value="${k}"${st.packaging === k ? ' selected' : ''}>${k === 'standard' ? 'Standard (included)' : `${esc(PACK[k] || k)} (quoted)`}</option>`).join('')}</select></div>` : '';
    const title = hasSize ? 'Choose colours, sizes and quantities' : multiColour ? 'Choose colours and quantities' : 'Choose quantity';
    const lead = hasSize ? 'Enter how many you need of each colour and size. Leave the rest empty.' : multiColour ? 'Enter a quantity for each colour you need.' : '';

    const slot = $('[data-pdp-slot]');
    slot.innerHTML = shellHTML(m, productStock, '', `
            <form class="hk-buy hk-buy--unified" data-buy novalidate aria-labelledby="buy-title">
              ${edit ? `<div class="hk-alert hk-buy__editing" role="status">${icon('edit')}<div><p style="margin:0">You are changing an item in your cart. <a class="hk-link" href="cart.html"><span class="hk-link__text">Back to cart without changes</span></a></p></div></div>` : ''}
              <section class="hk-buy-sel" aria-labelledby="buy-title">
                <div class="hk-buy-sel__head"><h2 class="hk-buy-sel__title" id="buy-title">${title}</h2>${lead ? `<p class="hk-buy-sel__lead">${lead}</p>` : ''}</div>
                ${byHTML}${vqHTML}
                <div class="hk-vq__sum" data-vq-sum><span data-vq-sum-text></span><span class="hk-vq__moq" data-vq-moq${m.moq && m.moq.src === 'proto' ? ' data-proto' : ''}></span></div>
                <p class="hk-opt-group__note" role="status" data-vq-msg hidden></p>
                <p class="hk-opt-group__note" data-vq-loose hidden></p>
                ${bandsHTML}
                ${packBody}
              </section>
              <section class="hk-order-sum hk-order-sum--estimate" id="buy-summary" aria-labelledby="buy-sum-title" tabindex="-1">
                <h3 class="hk-cost__title" id="buy-sum-title">Your estimate</h3>
                <div class="hk-cost hk-cost--flat" data-buy-cost></div>
                <div class="hk-buy-est__block" data-buy-delivery></div>
                <div class="hk-alert hk-alert--warning" role="alert" data-buy-alert hidden></div>
                <p class="hk-order__reason" data-buy-help hidden></p>
                <div class="hk-pdp-actions hk-pdp-actions--unified" data-buy-actions></div>
                <p class="hk-buy__note" data-buy-note hidden></p>
                <div class="hk-alert hk-alert--success hk-buy__added" role="status" tabindex="-1" data-buy-added hidden></div>
              </section>
              ${HK.assistHTML ? HK.assistHTML({ cls: 'hk-pdp-assist', pose: 'mr-portrait', title: canBrand ? 'Need help with your logo or artwork?' : 'Ordering in bulk?', text: canBrand ? 'Our team can check your artwork and suggest the best print area and method.' : 'Our team can confirm stock and delivery for larger quantities.', cta: 'Chat with our team', message: `Hello HAK Plus, I'd like help with ${m.name} (${m.sku}).` }) : ''}
            </form>
            <p class="sr-only" role="status" aria-live="polite" data-pdp-live></p>`);
    const gallery = Gallery($('[data-pdp-gallery]'), m.gallery, { name: m.name, badge: m.badge, eco: m.eco });
    bindTools($('.hk-pdp-utils'), m);
    const form = $('[data-buy]');
    const first = chosenColours()[0]; if (first && multiColour) gallery.setColour(first);

    /* ---- Branding popup (D-469, client brief "Unified branding popup", 14 Dec 2026): Add branding opens the shared
       workspace (branding.js) in a large dialog over this page; the page and its selection stay underneath. The URL
       gets #branding (browser Back closes it), Escape and Close keep every setting (sessionStorage hk-brand-{sku}),
       Edit selection closes it on the quantities, and focus returns to Add branding. ---- */
    let bwDlg = document.getElementById('hk-bwd');
    if (!bwDlg) { document.body.insertAdjacentHTML('beforeend', '<dialog class="hk-dialog hk-bwd" id="hk-bwd" aria-labelledby="bwd-title"></dialog>'); bwDlg = document.getElementById('hk-bwd'); }
    let bw = null; let pushed = false; let after = null;
    const closeBranding = (then) => { after = then || null; if (bwDlg.open) bwDlg.close(); };
    bwDlg.addEventListener('close', () => {
      if (bw) { bw.destroy(); bw = null; }
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('hk-scroll-locked');
      if (location.hash === '#branding') { if (pushed) { pushed = false; history.back(); } else history.replaceState(null, '', location.pathname + location.search); }
      update();
      const toSel = after === 'selection'; after = null;
      const cellsIn = Array.from(document.querySelectorAll('[data-vq]'));
      const t = toSel ? (cellsIn.find((i) => Number(i.value) > 0) || cellsIn.find((i) => !i.disabled)) : $('[data-buy-brand]');
      if (t) { t.focus({ preventScroll: !toSel }); if (toSel) t.scrollIntoView({ block: 'center' }); }
    });
    function enterBranding(push) {
      if (!HK.BrandingWorkspace || bw) return;
      if (editBranded && !session.get(`hk-brand-${m.sku}`, null) && edit.rs.ws) session.set(`hk-brand-${m.sku}`, edit.rs.ws);
      bw = HK.BrandingWorkspace.mount(bwDlg, { m, variants: variants(), packaging: st.packaging, editLine: edit, onBack: () => closeBranding('selection'), onClose: () => closeBranding() });
      HK.openDialog(bwDlg, $('[data-buy-brand]'));
      if (push) { history.pushState({ hkBranding: true }, '', '#branding'); pushed = true; }
      bw.focus();
    }
    window.addEventListener('popstate', () => {
      if (location.hash === '#branding') { if (!bw && !problems('brand').length) enterBranding(false); }
      else if (bwDlg.open) { pushed = false; closeBranding(); }
    });

    /* ---- Validation. Add to cart: the unbranded minimum and stock per combination. Add branding: the branded
       minimum and stock. Request a quote: only that something is chosen (a quote may exceed stock). */
    function problems(action) {
      const out = [];
      const n = total();
      if (!n) out.push({ key: 'empty', msg: hasSize ? 'Enter a quantity for at least one colour and size.' : multiColour ? 'Enter a quantity for at least one colour.' : 'Enter a quantity.' });
      if (action === 'quote') return out;
      const min = action === 'brand' ? moqBrand : moqPlain;
      if (n && n < min) out.push({ key: 'moq', msg: CM ? CM.minMsg(min, multiColour) : `Minimum ${min} pcs` });
      if (pk) cells.forEach((x) => { if (q[x.k] % pk.size) out.push({ key: 'pack', cell: x.k, msg: CM.packMsg(pk.size) }); });
      cells.forEach((x) => {
        const v = vs(x.c, x.z); const want = q[x.k] || 0;
        if (want && v.available != null && want > v.available) out.push({ key: 'stock', cell: x.k, msg: ((where) => (seesQty ? `Only ${num(v.available)} available in ${where}.` : `Not enough stock in ${where} for this quantity. Reduce it, request a quote, or sign in to see the stock.`))([cLabel(x.c), x.z ? `size ${sizeLabel(x.z)}` : ''].filter(Boolean).join(', ').toLowerCase()) });
      });
      return out;
    }
    const sourced = m.stock === 'quote';
    const quoteOnly = base == null || m.type === 'quote' || sourced;
    const leadDays = sourced ? m.leadDays || (C.sourcedLead && C.sourcedLead(m.sku)) : null;
    const canCart = allow.cart && !quoteOnly;
    const canQuote = allow.quote;

    function update() {
      const n = total(); const vars = variants(); const cs = chosenColours();
      // Matrix: row totals, cells over stock
      const over = new Set(problems('cart').filter((p) => p.key === 'stock').map((p) => p.cell));
      $$('[data-vq-cell]').forEach((el) => { const bad = over.has(el.dataset.vqCell); el.classList.toggle('is-error', bad); $('input', el).setAttribute('aria-invalid', String(bad)); });
      $$('[data-vq-total]').forEach((el) => { const t = colourTotal(el.dataset.vqTotal); el.textContent = t ? num(t) : '—'; });
      $$('[data-vq-row]').forEach((el) => el.classList.toggle('is-chosen', colourTotal(el.dataset.vqRow || null) > 0));
      $('[data-vq-sum-text]').innerHTML = n ? `Total <strong>${plural(n, 'piece', 'pieces')}</strong>${multiColour && cs.length ? ` · ${plural(cs.length, 'colour', 'colours')}` : ''}${hasSize ? ` · ${plural(vars.length, 'size option', 'size options')}` : ''}` : 'Total <strong>0 pieces</strong>';
      $('[data-vq-moq]').textContent = moqPlain > 1 ? (CM ? CM.minMsg(moqPlain, multiColour) : `Minimum ${moqPlain} pcs`) : '';
      const loose = pk ? cells.filter((x) => q[x.k] % pk.size) : [];
      const ln = $('[data-vq-loose]'); ln.hidden = !loose.length;
      ln.className = 'hk-opt-group__note hk-opt-group__note--error';
      ln.innerHTML = loose.length ? `${icon('package_2')}<span>${esc(CM.packMsg(pk.size))}</span>` : '';
      paintBands(n);
      // Inline message: stock first (always), then the minimum once the customer has typed or tried
      const pc = problems(touched.tried === 'brand' ? 'brand' : 'cart');
      const pm = pc.find((p) => p.key === 'stock') || ((touched.qty || touched.tried) && pc.find((p) => p.key === 'moq')) || (touched.tried && pc.find((p) => p.key === 'empty'));
      const msg = $('[data-vq-msg]');
      msg.hidden = !pm; msg.className = `hk-opt-group__note hk-opt-group__note--${pm && pm.key === 'stock' ? 'warning' : 'error'}`;
      msg.innerHTML = pm ? `${icon(pm.key === 'stock' ? 'inventory_2' : 'error')}<span>${esc(pm.msg)}${pc.filter((p) => p.key === 'stock').length > 1 && pm.key === 'stock' ? ` ${pc.filter((p) => p.key === 'stock').length - 1} more ${pc.filter((p) => p.key === 'stock').length === 2 ? 'option is' : 'options are'} over stock.` : ''}</span>` : '';
      // Price block: one condition line (D-403)
      const listNote = acct.signedIn && acct.priceList !== 'public' && pr.list === 'public' ? `List price shown: your ${CM.PRICE_LISTS[acct.priceList].toLowerCase()} is applied by Odoo (not available in this prototype)` : acct.signedIn && pr.list !== 'public' ? pr.label : '';
      $('[data-pdp-price]').innerHTML = base == null
        ? priceBlock({ request: true, cond: `Price and availability are confirmed in a quotation${canBrand ? ', with or without your logo' : ''}.` })
        : priceBlock({ amount: base, unit: 'per piece', protoAttr: C.demoPrices ? ' data-proto' : '', cond: `${[
          moqPlain > 1 ? `Minimum order ${plural(moqPlain, 'piece', 'pieces')}` : '',
          canBrand ? 'branding priced separately' : '',
          vIncl() ? `${VATP()}% VAT included` : `excluding ${VATP()}% VAT`,
        ].filter(Boolean).join(' · ').replace(/^b/, 'B')}.${listNote ? ` ${esc(listNote)}.` : ''}` });
      // Your estimate: products only. Branding is set up and priced in the workspace (never shown as free).
      const unit = unitPrice(n); const sub = unit != null ? unit * n : null; const tier = unitTier(n);
      const packQuoted = st.packaging !== 'standard';
      const breakdown = multiColour || hasSize ? cs.map((c) => `${cLabel(c)} ${num(colourTotal(c))}`).join(' · ') : '';
      const rws = [
        ['Quantity', plural(n, 'piece', 'pieces'), esc([pk && n && !loose.length ? `${plural(n / pk.size, 'pack', 'packs')} of ${num(pk.size)}` : '', breakdown].filter(Boolean).join(' · ')), n ? '' : 'is-muted'],
        ['Unit price', unit == null ? 'On request' : money(unit), unit != null && tier && tier.min > 1 ? `Price for ${num(tier.min)}+ pieces` : unit != null && acct.signedIn ? esc(pr.label) : '', unit == null ? 'is-pending' : '', tier ? ' data-proto' : ''],
        ['Packaging', packQuoted ? 'Quoted' : 'Included', esc(PACK[st.packaging] || ''), packQuoted ? 'is-pending' : 'is-muted'],
      ];
      if (canBrand) rws.push(['Branding', 'Not included', 'Set up with Add branding', 'is-muted']);
      if (!vIncl() && sub != null && n) rws.push([`VAT (${VATP()}%)`, money(Math.round(sub * R.vat.rate * 100) / 100), 'Added to prices excluding VAT', '']);
      const minOK = n >= moqPlain;
      const vt = sub != null ? vatTotal(sub) : null; const vatTxt = vt ? vt.note : '';
      const tot = unit == null ? { label: 'Estimated total', val: 'On request', note: 'Price confirmed in your quotation' }
        : !n ? { label: 'Products subtotal', val: money(0), note: 'Enter your quantities to see your estimate', muted: true }
        : !minOK ? { label: 'Products subtotal', val: money(sub), note: `Set at least ${plural(moqPlain, 'piece', 'pieces')} to see your estimate`, muted: true }
        : packQuoted ? { label: 'Products subtotal', val: money(vt.val), note: `${vatTxt}. Not the final total: packaging is confirmed by our team, plus shipping.` }
        : { label: 'Estimated total', val: money(vt.val), note: `${vatTxt}. Without branding. Excludes shipping.` };
      const isAmount = /^AED/.test(tot.val);
      $('[data-buy-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${costRows(rws)}</dl><dl style="margin:0"><div class="hk-cost__total${tot.muted ? ' is-muted' : ''}"><dt>${tot.label}<small>${tot.note}</small></dt><dd${isAmount ? (C.demoPrices ? ' data-proto' : '') : ' class="is-request"'}>${tot.val}</dd></div></dl>`;
      const F = { ...R.fulfilment, ...(m.fulfilment || {}) };
      const confirm = quoteOnly || pc.some((p) => p.key === 'stock');
      const dl = sourced ? [
        ['Lead time', leadDays ? `About ${num(leadDays)} days` : 'Confirmed in your quotation', leadDays ? 'Confirmed in your quotation' : '', leadDays ? '' : 'is-muted', leadDays ? ' data-proto' : ''],
      ] : [
        ['Processing time', confirm ? 'Confirmed in your quotation' : workDays(F.processingDays), confirm ? '' : 'Without branding, in stock', confirm ? 'is-muted' : '', confirm ? '' : proto(F.src)],
        ['Estimated dispatch', confirm ? 'Confirmed in your quotation' : longDate(addWorkingDays(today(), F.processingDays)), confirm ? '' : 'If you order today', confirm ? 'is-muted' : '', confirm ? '' : proto(F.src)],
        ['Shipping', 'Calculated at checkout', '', 'is-muted'],
      ];
      $('[data-buy-delivery]').innerHTML = `<p class="hk-buy-est__title">Production and delivery</p><dl class="hk-cost__rows" style="margin:0">${costRows(dl)}</dl>`;
      // Product-level actions (D-468): Add branding primary; Add to cart (unbranded) and Design it secondary.
      // Only the actions the product allows are shown; Request a quote stays the approved quotation path (text button).
      const acts = [];
      if (canBrand && !sourced && (canCart || canQuote)) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-buy-brand>${icon('approval')}<span data-label>${editBranded ? 'Continue to branding' : 'Add branding'}</span></button>`);
      if (canCart && !editBranded) acts.push(`<button type="button" class="hk-btn hk-btn--lg${canBrand ? ' hk-btn--secondary' : ''}" data-buy-cart>${icon(edit ? 'sync' : 'add_shopping_cart')}<span data-label>${edit ? 'Update cart item' : 'Add to cart'}</span></button>`);
      if (designIt && canCart && !edit) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-buy-design>${icon('draw')}<span data-label>Design it</span></button>`);
      if (!canCart && canQuote && (!canBrand || sourced)) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--accent" data-buy-quote>${icon('request_quote')}<span data-label>Request a quote</span></button>`);
      const actions = $('[data-buy-actions]');
      actions.innerHTML = acts.join(''); actions.hidden = !acts.length;
      actions.style.setProperty('--acts', String(acts.length));
      const note = $('[data-buy-note]');
      const notes = [
        canBrand && canCart && !editBranded ? `<span>${icon('info')}<span>Add to cart orders the product <strong>without branding</strong>.</span></span>` : '',
        canQuote && canCart && !edit ? `<span>${icon('request_quote')}<span>Prefer a quotation? <button type="button" class="hk-link hk-link--btn" data-buy-quote><span class="hk-link__text">Request a quote</span></button></span></span>` : '',
      ].filter(Boolean);
      note.hidden = !notes.length; note.innerHTML = notes.join('');
      const help = !canCart && !canQuote ? 'This product cannot be ordered or quoted online at the moment. Chat with our team and we will help.'
        : !canCart && allow.cart && quoteOnly ? 'This item is supplied on request, so we confirm price and availability in a quotation.'
        : !canCart && !allow.cart ? 'This product is ordered by quotation: our team confirms the price, branding and delivery.' : '';
      $('[data-buy-help]').innerHTML = help ? `${icon('info')}<span>${esc(help)}</span>` : ''; $('[data-buy-help]').hidden = !help;
      // An open alert follows the fixes
      const al = $('[data-buy-alert]');
      if (!al.hidden && touched.tried) { const still = problems(touched.tried); if (!still.length) al.hidden = true; else { const ul = $('ul', al); if (ul) ul.innerHTML = still.map((p) => `<li>${esc(p.msg)}</li>`).join(''); } }
      if (announce) $('[data-pdp-live]').textContent = `${plural(n, 'piece', 'pieces')} selected. ${tot.label} ${isAmount ? tot.val : tot.val.toLowerCase()}.`;
      save();
    }
    let announce = false;
    function showErrors(action) {
      touched.tried = action;
      const probs = problems(action);
      const a = $('[data-buy-alert]');
      update();
      if (!probs.length) { a.hidden = true; return true; }
      a.hidden = false;
      a.innerHTML = `${icon('warning')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Check your quantities</p><ul style="margin:var(--hk-space-1) 0 0;padding-inline-start:var(--hk-space-5)">${probs.map((p) => `<li>${esc(p.msg)}</li>`).join('')}</ul></div>`;
      const p0 = probs[0];
      const target = p0.cell ? $(`[data-vq="${p0.cell}"]`) : $('[data-vq]:not([disabled])');
      if (target) { target.scrollIntoView({ block: 'center', behavior: 'auto' }); target.focus({ preventScroll: true }); }
      return false;
    }
    const selDesc = () => variants().map((v) => `${num(v.qty)} ${[cLabel(v.colour), v.size ? sizeLabel(v.size) : ''].filter(Boolean).join(' ').toLowerCase() || 'pieces'}`).join(', ');
    // The cart line (unbranded): every colour and size with its quantity (rs.v 4)
    function lineData() {
      const vars = variants(); const n = total();
      const v0 = vars[0] || {};
      return {
        sku: m.sku, colour: v0.colour || null, size: vars.length === 1 ? v0.size || null : null, qty: n, packaging: st.packaging,
        branding: null,
        rs: { v: 4, variants: vars.map((v) => ({ ...v, available: vs(v.colour, v.size).available != null ? vs(v.colour, v.size).available : null })), areas: [], artwork: null, notes: '', art: {}, unit: unitPrice(n), priceList: pr.list, at: new Date().toISOString() },
      };
    }
    const added = (html) => { const box = $('[data-buy-added]'); box.hidden = false; box.innerHTML = html; box.focus(); };
    const listingHref = () => {
      const back = session.get('hk-plp-return', null);
      if (back && typeof back.url === 'string' && back.url.startsWith('?')) return `products.html${back.url}`;
      try { const r = new URL(document.referrer); if (r.origin === location.origin && /products\.html$/.test(r.pathname)) return `products.html${r.search}`; } catch (e) { /* no referrer */ }
      return `products.html?category=${encodeURIComponent(m.cat)}${m.sub ? `&sub=${encodeURIComponent(m.sub)}` : ''}`;
    };
    // Quantity inputs: whole numbers from 0; direct entry for bulk orders (no stepping needed)
    const setCell = (input) => {
      const k = input.dataset.vq; const raw = String(input.value).trim();
      const v = raw === '' ? 0 : Math.round(Number(raw));
      if (!Number.isFinite(v) || v < 0) { input.value = q[k] || ''; $('[data-pdp-live]').textContent = 'Enter a whole number of 0 or more.'; return; }
      if (v) q[k] = v; else delete q[k];
      if (raw !== '' && String(v) !== raw) input.value = v || '';
      touched.qty = true; update();
    };
    form.addEventListener('input', (e) => { if (e.target.matches('[data-vq]')) setCell(e.target); });
    form.addEventListener('focusin', (e) => { const i = e.target.closest && e.target.closest('[data-vq]'); if (i && multiColour) { const c = i.dataset.vq.split('|')[0]; if (c) gallery.setColour(c); } });
    form.addEventListener('keydown', (e) => { if (e.target.matches && e.target.matches('[data-vq]')) { if (['-', '+', 'e', 'E', '.', ','].includes(e.key)) e.preventDefault(); if (e.key === 'Enter') e.preventDefault(); } });
    form.addEventListener('change', (e) => { if (e.target.matches('[data-buy-pack]')) { st.packaging = e.target.value; update(); } });
    let busy = false;
    form.addEventListener('click', (e) => {
      if (e.target.closest('[data-buy-brand]')) {
        if (!showErrors('brand')) return;
        enterBranding(true);
        return;
      }
      if (e.target.closest('[data-buy-design]')) {
        if (!showErrors('cart')) return;
        HK.toast(`Prototype: the PrintXpand designer opens here with ${m.sku} (${selDesc()}). It is not connected, so no design was created.`);
        return;
      }
      const cartBtn = e.target.closest('[data-buy-cart]');
      if (cartBtn) {
        if (busy || !showErrors('cart')) return;
        busy = true; HK.setLoading(cartBtn, true);
        setTimeout(() => {
          busy = false; HK.setLoading(cartBtn, false);
          if (CM) { if (edit) CM.cart.update(edit.id, lineData()); else CM.cart.add(lineData()); CM.syncBadge(); } else bumpCart(1);
          added(`${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">${edit ? 'Cart item updated' : 'Added to your cart'}</p><p style="margin:0">${esc(`${m.name}: ${selDesc()}`)}, without branding.</p>
            <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="cart.html">${icon('shopping_cart')}<span>View cart</span></a><a class="hk-btn hk-btn--secondary hk-btn--sm" href="${esc(listingHref())}"><span>Continue shopping</span></a></p></div>`);
        }, 600);
        return;
      }
      if (e.target.closest('[data-buy-quote]')) {
        if (!showErrors('quote')) return;
        if (CM) { CM.cart.addQuote(lineData()); CM.syncBadge(); }
        added(`${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Added to your quote basket</p><p style="margin:0">${esc(`${m.name}: ${selDesc()}`)}. Your quote basket is separate from your cart.</p>
          <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="quote.html">${icon('request_quote')}<span>View quote basket</span></a><a class="hk-btn hk-btn--secondary hk-btn--sm" href="${esc(listingHref())}"><span>Continue shopping</span></a></p></div>`);
      }
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    update();
    announce = true;
    if (CM) CM.protoPanel({ actions: true });
    placeInfo(m);
    // Opened at #branding (refresh, shared link, browser Forward): straight to branding when the selection allows it
    if (location.hash === '#branding') { if (canBrand && !problems('brand').length) enterBranding(false); else history.replaceState(null, '', location.pathname + location.search); }
  }

  /* =====================================================================
     Template 3: gift set (GiftSuite, D-399; replaces D-321's three-stage module)
     Composition, availability and rules come from the GiftSuite data layer (giftsuite-data.js,
     window.HK_GIFTSUITE). The page shows what is included, the quantity in complete sets and the
     entry to the configurator; the unbranded set can be bought here without opening it.
     ===================================================================== */
  function renderGiftSet(m) {
    const G = window.HK_GIFTSUITE; const s = G.set(m.sku);
    const CM = HK.commerce || null;
    const [one, many] = G.RULES.unit;
    const sets = (n) => plural(n, one, many);
    // The catalogue patch gives the card a one-line spec; the information tab needs the specification table
    if (!Array.isArray(m.specs)) m.specs = [['SKU', m.sku], ['Product line', G.RULES.line], ['Products in the set', s.components.map((c) => c.name).join(', '), 'proto'], ['Packaging', s.packaging.included, 'proto']];
    m.summary = s.summary;
    // A configuration saved in this tab is resumed; otherwise the page starts a new one. Edit from the cart or the
    // quote basket (D-483: ?gsedit=l-{id} | q-{id}#branding) loads that line and opens the branding popup on it.
    const ge = /^([lq])-(.+)$/.exec(new URLSearchParams(location.search).get('gsedit') || '');
    let bwEdit = null; let editCfg = null; let editProof = null;
    if (ge && HK.commerce) {
      const list = ge[1] === 'q' ? 'quotes' : 'lines'; const l = HK.commerce.cart.load()[list].find((x) => x.id === ge[2]);
      if (l && l.sku === m.sku && l.gs && l.gs.cfg) {
        bwEdit = { id: l.id, list }; editProof = l.proof || null; editCfg = G.normalize(JSON.parse(JSON.stringify(l.gs.cfg))); editCfg.qty = Number(l.qty) || editCfg.qty;
        Object.entries(l.gs.bw || {}).forEach(([k, w]) => { if (w) session.set(`hk-brand-gs-${m.sku}-${k}`, w); });
      }
    }
    const saved = editCfg || G.store.get(m.sku);
    const cfg = saved ? JSON.parse(JSON.stringify(saved)) : G.blank(m.sku, 1);
    const view = session.get(`hk-pdp-${m.sku}`, {});
    if (!saved && Number(view.qty) > 0) cfg.qty = Number(view.qty);
    cfg.lineId = null; cfg.list = 'lines';
    const pa = ' data-proto';
    const printable = s.components.filter((c) => c.branding);
    const started = printable.some((c) => { const w = session.get(`hk-brand-gs-${m.sku}-${c.id}`, null); return !!(w && Object.values(w.areas || {}).some((a) => a.on)); });
    // Unbranded copy of the configuration: what Add to cart and Request a quote send from this page
    const plain = () => { const c = JSON.parse(JSON.stringify(cfg)); Object.keys(c.comps).forEach((k) => { c.comps[k].brand = 'none'; c.comps[k].pos = {}; c.comps[k].art = {}; }); c.packaging = {}; c.stage = ''; return c; };
    const save = () => session.set(`hk-pdp-${m.sku}`, { qty: cfg.qty });
    const variantHTML = (c) => {
      const st = cfg.comps[c.id];
      if (!c.variants) return c.fixed ? `<span class="hk-gs-incl__meta">${HK.swatchDot(c.fixed)}<span>${esc(G.colourLabel(c.fixed))}</span></span>` : '';
      if (st.split) return `<p class="hk-gs-incl__meta">${icon('palette')}<span>Mixed colours: ${esc(G.coloursOf(cfg, c).map((x) => `${num(x.qty)} ${G.colourLabel(x.colour).toLowerCase()}`).join(', '))}. Change them in the configurator.</span></p>`;
      const list = c.variants.map((v) => { const col = C.colours[v] || { label: G.colourLabel(v), hex: '#ccc' }; return { value: v, label: col.label, hex: col.hex, stock: G.stockOf(c, v) > 0 ? 'in' : 'out' }; });
      return `<div class="hk-gs-incl__var"><p class="hk-gs-incl__meta" id="gs-var-${c.id}">Colour: <strong data-gs-var-label="${c.id}">${esc(G.colourLabel(st.colour))}</strong></p>${HK.swatchesHTML(list, { selected: st.colour, size: 'sm', label: `${c.name} colour`, attrs: `data-gs-var="${c.id}" aria-describedby="gs-var-${c.id}"` })}</div>`;
    };
    // D-495/D-496: "What's in this set": one shared list with dividers; name first, SKU and spec as secondary text, then
    // colour and branding areas on one compact line; quantity per set centred on the right; packaging marked as such
    const itemsPerSet = s.components.reduce((a, c) => a + (Number(c.qtyPerSet) || 0), 0);
    const itemsHTML = () => `<ul class="hk-gsp-items" role="list"${pa}>${s.components.map((c) => {
      const b = c.branding && c.branding.positions && c.branding.positions.length ? c.branding : null;
      const pack = c.role === 'packaging';
      return `<li class="hk-gsp-item${b ? '' : ' is-plain'}">
          <span class="hk-gsp-item__media"><img src="${esc(c.img)}" alt="" width="80" height="80" loading="lazy" decoding="async"></span>
          <div class="hk-gsp-item__text">
            <p class="hk-gsp-item__name">${esc(c.name)}</p>
            <p class="hk-gsp-item__meta">${[c.sku ? `SKU <span dir="ltr">${esc(c.sku)}</span>` : '', esc(c.spec || '')].filter(Boolean).join('<span aria-hidden="true"> · </span>')}</p>
            <div class="hk-gsp-item__attrs">
              ${variantHTML(c) ? `<div class="hk-gsp-item__variant" data-gs-var-wrap="${c.id}">${variantHTML(c)}</div>` : ''}
              ${b ? `<p class="hk-gsp-item__brand">${icon('brush')}<span><span class="sr-only">Can be branded: </span>${esc(b.positions.map((x) => x.label).join(', '))}</span></p>`
                : `<p class="hk-gsp-item__tag">${icon(pack ? 'inventory_2' : 'do_not_disturb_on')}<span>${pack ? 'Packaging · not printed' : 'Not printed'}</span></p>`}
            </div>
          </div>
          <p class="hk-gsp-item__qty">${num(c.qtyPerSet)} per ${one}</p>
        </li>`;
    }).join('')}</ul>`;
    // D-496: Number of sets with availability on the right, a compact stepper, a summary beside it and the branding
    // minimum below (from the set's data); the component that limits availability is not named to customers
    const qtyBody = `<div class="hk-gsp-sec hk-gsp-qty" role="group" aria-labelledby="buy-qty-label">
        <div class="hk-gsp-head"><label class="hk-gsp-title" id="buy-qty-label" for="buy-qty">Number of ${many}</label><span class="hk-gsp-avail" id="buy-qty-avail" data-gs-avail${pa}></span></div>
        <div class="hk-gsp-qty__row"><div class="hk-stepper"><button type="button" class="hk-stepper__btn" data-qty="-1" aria-label="Decrease quantity">${icon('remove')}</button><input class="hk-stepper__input" id="buy-qty" type="number" inputmode="numeric" min="1" step="1" value="${cfg.qty}" aria-describedby="buy-qty-avail buy-qty-min buy-qty-msg"><button type="button" class="hk-stepper__btn" data-qty="1" aria-label="Increase quantity">${icon('add')}</button></div>
          <p class="hk-gsp-qty__sum" data-gs-qsum></p></div>
        <p class="hk-gsp-qty__min" id="buy-qty-min" data-gs-min${pa}>${icon('info')}<span>Minimum quantity: ${sets(s.moq.branded)}.</span></p>
        <p class="hk-opt-group__note" id="buy-qty-msg" role="status" data-buy-qty-msg hidden></p>
      </div>`;
    $('[data-pdp-slot]').innerHTML = shellHTML(m, s.components.length && G.evaluate(cfg).maxSets > 0 ? 'in' : 'out', '', `
      <form class="hk-buy hk-gs-buy" data-buy novalidate aria-labelledby="buy-title">
        <h2 class="sr-only" id="buy-title">Order this gift set</h2>
        <section class="hk-gsp-sec" aria-labelledby="gs-incl-title">
          <div class="hk-gsp-head"><h3 class="hk-gsp-title" id="gs-incl-title">What’s in this set</h3><span class="hk-gsp-meta"${pa}>${plural(itemsPerSet, 'item', 'items')} per ${one} · ${num(printable.length)} brandable</span></div>
          <div data-gs-incl>${itemsHTML()}</div>
        </section>
        ${qtyBody}
        <section class="hk-gsp-sec hk-gsp-bsum" aria-labelledby="gs-bsum-title" data-gs-bsum hidden></section>
        <section class="hk-order-sum hk-order-sum--estimate" id="buy-summary" aria-labelledby="buy-sum-title" tabindex="-1">
          <h3 class="hk-cost__title" id="buy-sum-title">Your estimate</h3>
          <div class="hk-cost hk-cost--flat" data-buy-cost></div>
          <p class="hk-order__reason" data-buy-help hidden></p>
          <div class="hk-alert hk-alert--error" role="alert" data-buy-fail hidden></div>
          <div class="hk-pdp-actions hk-pdp-actions--unified" data-buy-actions></div>
          <p class="hk-buy__note" data-gs-actnote hidden></p>
          <div class="hk-alert hk-alert--success hk-buy__added" role="status" tabindex="-1" data-buy-added hidden></div>
        </section>
        ${HK.assistHTML({ cls: 'hk-pdp-assist', pose: 'mrs-portrait', title: 'Need help with your gift set?', text: 'Our team can help you choose products, colours and branding for each piece.', cta: 'Chat with our team', message: `Hello HAK Plus, I'd like help with the ${m.name} gift set (${m.sku}).` })}
      </form>
      <p class="sr-only" role="status" aria-live="polite" data-pdp-live></p>`);
    const gsGallery = [...(m.gallery || []), ...s.components.filter((c) => c.role !== 'packaging' && c.img && !(m.gallery || []).some((g) => (g.src || g) === c.img)).map((c) => (typeof (m.gallery || [])[0] === 'string' ? c.img : { src: c.img, alt: c.name }))];
    Gallery($('[data-pdp-gallery]'), gsGallery, { name: m.name, badge: m.badge, eco: m.eco });
    bindTools($('.hk-pdp-utils'), m);
    const form = $('[data-buy]'); const qtyIn = $('#buy-qty');
    let announce = false; let busy = false;
    const listingHref = () => {
      const back = session.get('hk-plp-return', null);
      if (back && typeof back.url === 'string' && back.url.startsWith('?')) return `products.html${back.url}`;
      return `products.html?category=${encodeURIComponent(m.cat || 'gift-sets')}`;
    };
    const added = (html) => { const box = $('[data-buy-added]'); box.hidden = false; box.innerHTML = html; box.focus(); };
    /* ---- Branding popup for gift sets (D-483): Customise and brand opens the shared popup (branding.js mountSet)
       over this page, as on Variant products. One tab per brandable included product; each keeps its own print
       areas and artwork (sessionStorage hk-brand-gs-{sku}-{component}). Rules, prices and the cart line come from
       giftsuite-data.js: the popup state is mapped onto the set configuration (cfg v2) for evaluate() and line(). ---- */
    const brandable = s.components.filter((c) => c.branding && c.branding.positions.length);
    const includedOnly = s.components.filter((c) => !brandable.includes(c));
    const prefix = `hk-brand-gs-${m.sku}`;
    const synth = (c) => ({
      sku: c.sku || `${m.sku}-${c.id}`, name: c.name, img: '', gallery: [{ src: c.img }], cat: m.cat, colours: [], moq: { branded: 1 }, price: null,
      method: [...new Set(c.branding.positions.flatMap((p) => p.methods))],
      branding: { areas: c.branding.positions.map((p) => ({ id: p.id, label: p.label, methods: p.methods.slice(), exclusive: !!p.exclusive, sizes: p.sizes || null, pricing: 'quoted', src: 'proto', pic: p.pic || '', picSvg: c.pics[p.id] || '' })), artwork: { routes: ['upload', 'designer'], designFee: null } },
    });
    const variantsOf = (c, q) => { const t = { ...cfg, qty: q }; const cols = G.coloursOf(t, c); return cols.length ? cols.map((x) => ({ colour: x.colour, qty: x.qty })) : [{ colour: null, qty: G.pieces(t, c) }]; };
    // The popup state as a set configuration: branded products get their printed areas; artwork modes that the
    // GiftSuite rules send to quotation (each piece, each colour) are carried as the configuration's artwork mode
    const cfgFrom = (sums, q) => {
      const c = JSON.parse(JSON.stringify(cfg)); c.qty = q; c.packaging = {};
      s.components.forEach((comp) => {
        const st = c.comps[comp.id]; const sm = sums[comp.id];
        st.pos = {}; st.notes = ''; st.artwork = G.blankArt();
        if (!comp.branding) return;
        if (sm && sm.branded) {
          st.brand = 'brand';
          sm.areas.forEach((a) => { st.pos[a.id] = { on: true, method: a.method, size: a.sizeLabel || '' }; });
          st.artwork.mode = sm.modes.includes('piece') ? 'pieces' : sm.modes.includes('colour') ? 'colours' : 'standard';
          st.notes = sm.notes || '';
        } else st.brand = 'none';
      });
      return c;
    };
    const bwEvaluate = (sums, q) => {
      const ev = G.evaluate(cfgFrom(sums, q)); const pr = ev.pricing; const unitAttr = C.demoPrices ? ' data-proto' : '';
      const nb = brandable.filter((c) => sums[c.id] && sums[c.id].branded).length;
      const personal = brandable.some((c) => sums[c.id] && sums[c.id].branded && sums[c.id].modes.some((x) => x !== 'same'));
      const pending = pr.subtotal == null || pr.brandingPending || personal;
      const issues = ev.issues.filter((i) => i.level === 'error' && i.stage === 'set').map((i) => (/start at/.test(i.msg) ? { msg: `${i.msg} Your order has ${sets(q)}.`, qty: s.moq.branded } : { msg: i.msg }));
      const rows = [
        [`Gift set price per ${one}`, pr.unit == null ? 'On request' : money(pr.unit), '', pr.unit == null ? 'is-pending' : '', pr.unit == null ? '' : unitAttr],
        ['Quantity', sets(q), `${nb} of ${brandable.length} products branded`, ''],
        ['Product subtotal', pr.subtotal == null ? 'On request' : money(pr.subtotal), '', pr.subtotal == null ? 'is-pending' : '', pr.subtotal == null ? '' : unitAttr],
        ...(pr.positions ? [['Branding and customisation', pr.brandingPending ? 'Quoted' : money(pr.branding), `${plural(pr.positions, 'print area', 'print areas')}${pr.brandingSample ? ', sample figure' : ', confirmed after artwork review'}`, pr.brandingPending ? 'is-pending' : '', pr.brandingSample ? ' data-proto' : '']] : []),
        ...(personal ? [['Personalisation', 'Quoted', 'Confirmed with your artwork', 'is-pending']] : []),
        ['Packaging', 'Included', esc(s.packaging.included), 'is-muted', pa],
        ['Shipping', R.delivery.chargeNote, '', 'is-muted'],
      ];
      return { rows, sub: pr.subtotal, total: pending ? pr.subtotal : pr.confirmedTotal, pending, issues, quoteReasons: ev.quoteReasons,
        branding: !pr.positions ? 'Not set up yet' : pr.brandingPending ? 'Quoted after artwork review' : `${money(pr.branding)}${pr.brandingSample ? ' (sample)' : ''}`,
        totalNote: pending ? 'Not the final total: quoted charges are confirmed by our team after artwork review, plus shipping.' : `${vatShort()}. Excludes shipping.`,
        canCart: ev.perm.cart && !ev.quoteReasons.length && pr.unit != null, canQuote: ev.perm.quote };
    };
    const bwSubmit = (kind, sums, wsByKey, q, proof) => {
      if (kind === 'cart' && G.proto.cart() === 'fail') return { ok: false, html: `${icon('error')}<div><p style="margin:0">We couldn’t add the gift set to your cart. Nothing was added; your branding is kept. Try again in a moment.</p></div>` };
      const l = G.line(cfgFrom(sums, q));
      // The per-area detail of the popup travels with each branded product (as the Variant line's rs.areas)
      l.gs.items.forEach((it) => {
        const sm = sums[it.id]; if (!sm || !sm.branded) return;
        const names = sm.areas.flatMap((a) => a.art.files); const done = sm.areas.every((a) => a.art.complete);
        it.areas = sm.areas; it.notes = sm.notes || ''; it.help = !!sm.help;
        it.positions = it.positions.map((p) => ({ ...p, size: ((sm.areas.find((a) => a.id === p.id) || {}).sizeLabel) || p.size || '' }));
        it.artwork = { mode: 'standard', art: [{ file: done ? (names.length > 3 ? `${names.slice(0, 3).join(', ')} and ${names.length - 3} more` : names.join(', ')) : '', from: 'upload' }] };
      });
      l.gs.bw = wsByKey; if (proof) l.proof = proof;
      const nb = l.gs.items.filter((x) => x.branded).length;
      if (CM) {
        if (bwEdit && bwEdit.list === 'lines' && kind === 'cart') CM.cart.update(bwEdit.id, l);
        else if (bwEdit && bwEdit.list === 'quotes' && kind === 'quote') { const c = CM.cart.load(); const i = c.quotes.findIndex((x) => x.id === bwEdit.id); if (i >= 0) { c.quotes[i] = { ...l, id: bwEdit.id }; CM.cart.save(c); } else CM.cart.addQuote(l); }
        else if (kind === 'cart') CM.cart.add(l); else CM.cart.addQuote(l);
        CM.syncBadge();
      } else bumpCart(1);
      const desc = `${m.name}, ${sets(q)}, ${plural(nb, 'product', 'products')} branded`;
      return { ok: true, html: kind === 'cart'
        ? `${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">${bwEdit ? 'Cart item updated' : 'Gift set added to your cart'}</p><p style="margin:0">${esc(desc)}. Printing is quoted, so it shows as pending in your cart.</p><p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="cart.html">${icon('shopping_cart')}<span>View cart</span></a><a class="hk-btn hk-btn--secondary hk-btn--sm" href="${esc(listingHref())}"><span>Continue shopping</span></a></p></div>`
        : `${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">${bwEdit ? 'Quote item updated' : 'Added to your quote basket'}</p><p style="margin:0">${esc(desc)}. Your quote basket is separate from your cart.</p><p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="quote.html">${icon('request_quote')}<span>View quote basket</span></a></p></div>` };
    };
    let bwDlg = document.getElementById('hk-bwd');
    if (!bwDlg) { document.body.insertAdjacentHTML('beforeend', '<dialog class="hk-dialog hk-bwd" id="hk-bwd" aria-labelledby="bwd-title"></dialog>'); bwDlg = document.getElementById('hk-bwd'); }
    let bw = null; let bwPushed = false; let bwAfter = null;
    const closeBranding = (then) => { bwAfter = then || null; if (bwDlg.open) bwDlg.close(); };
    bwDlg.addEventListener('close', () => {
      if (bw) { bw.destroy(); bw = null; }
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('hk-scroll-locked');
      if (location.hash === '#branding') { if (bwPushed) { bwPushed = false; history.back(); } else history.replaceState(null, '', location.pathname + location.search); }
      update();
      const t = bwAfter === 'selection' ? qtyIn : $('[data-gs-customise]'); bwAfter = null;
      if (t) { t.focus({ preventScroll: t !== qtyIn }); if (t === qtyIn) t.scrollIntoView({ block: 'center' }); }
    });
    function enterBranding(push, start) {
      if (!HK.BrandingWorkspace || !HK.BrandingWorkspace.mountSet || bw || !brandable.length) return;
      bw = HK.BrandingWorkspace.mountSet(bwDlg, {
        set: { sku: m.sku, name: m.name, img: s.img }, unit: G.RULES.unit, qty: cfg.qty, storePrefix: prefix, editLine: bwEdit, proof: editProof, startView: start || '',
        products: brandable.map((c) => ({ key: c.id, name: c.name, img: c.img, perSet: c.qtyPerSet, maxAreas: c.branding.max || 0, m: synth(c), variants: (q) => variantsOf(c, q) })),
        included: includedOnly.map((c) => ({ name: c.name, img: c.img })),
        evaluate: bwEvaluate, submit: bwSubmit,
        onQty: (n) => { setQty(n); return cfg.qty; },
        onBack: () => closeBranding('selection'), onClose: () => closeBranding(),
      });
      HK.openDialog(bwDlg, $('[data-gs-customise]'));
      if (push) { history.pushState({ hkBranding: true }, '', '#branding'); bwPushed = true; }
      bw.focus();
    }
    window.addEventListener('popstate', () => {
      if (location.hash === '#branding') { if (!bw) enterBranding(false); }
      else if (bwDlg.open) { bwPushed = false; closeBranding(); }
    });
    // D-495: what the branding popup has saved for each product, for the page summary and its actions
    const brandState = () => {
      const ui = session.get(`${prefix}-ui`, {}); const skip = Array.isArray(ui.skip) ? ui.skip : [];
      const rows = brandable.map((c) => {
        const w = session.get(`${prefix}-${c.id}`, null);
        const on = w && w.areas ? Object.entries(w.areas).filter(([, a]) => a && a.on) : [];
        const text = skip.includes(c.id) ? 'Kept unbranded' : on.length ? on.map(([id, a]) => { const pos = c.branding.positions.find((x) => x.id === id); return `${pos ? pos.label : id}${a.method ? `: ${G.methodLabel(a.method)}` : ''}`; }).join(' · ') : (ui.brand || []).includes(c.id) ? 'In progress' : 'Not started'; // D-524: the popup's status words
        return { c, branded: on.length > 0 && !skip.includes(c.id), text };
      });
      return { rows, branded: rows.filter((r) => r.branded).length };
    };
    function update() {
      const ev = G.evaluate(plain());
      const pr = ev.pricing;
      const quoteOnly = !ev.canCart;
      const unitAttr = C.demoPrices ? ' data-proto' : '';
      $('[data-pdp-price]').innerHTML = pr.unit == null
        ? priceBlock({ request: true, cond: 'Price and availability are confirmed in a quotation.' })
        : priceBlock({ amount: pr.unit, unit: `per ${one}`, cond: `${vatShort()} · branding priced separately`, protoAttr: unitAttr });
      const stockEl = $('[data-pdp-stock]');
      if (stockEl) { stockEl.className = `hk-stock hk-stock--${ev.out ? 'out' : 'in'}`; stockEl.textContent = ev.out ? 'Out of stock' : 'In stock'; stockEl.setAttribute('data-proto', ''); }
      qtyIn.value = cfg.qty; $('[data-qty="-1"]').disabled = cfg.qty <= 1;
      // Availability in complete sets (the lowest component stock per set still sets it; not shown to customers)
      $('[data-gs-avail]').textContent = ev.out ? 'Out of stock' : G.seesQty() ? `${num(ev.maxSets)} ${ev.maxSets === 1 ? one : many} available` : '';
      $('[data-gs-avail]').classList.toggle('is-out', !!ev.out);
      $('[data-gs-qsum]').innerHTML = `${sets(cfg.qty)} · <strong>${plural(cfg.qty * itemsPerSet, 'item', 'items')}</strong> in total`;
      const bs0 = brandState(); const lowBrand = cfg.qty < s.moq.branded; // D-553: one minimum, branded or not
      const qm = $('[data-buy-qty-msg]');
      const qp = ev.out ? ['warning', `This ${one} is out of stock. Request a quote and we confirm when it is available.`, null]
        : ev.over ? ['warning', G.seesQty() ? `Only ${sets(ev.maxSets)} available. Reduce the quantity, or request a quote and we confirm a date.` : 'There is not enough stock for this quantity. Reduce it, or request a quote and we confirm a date.', G.seesQty() ? ev.maxSets : null]
        : lowBrand ? ['warning', `Your ${many} need at least ${sets(s.moq.branded)}. You have ${sets(cfg.qty)}.`, s.moq.branded] : null;
      $('[data-gs-min]').hidden = !!lowBrand;
      qm.hidden = !qp; qm.className = `hk-opt-group__note hk-opt-group__note--${qp ? qp[0] : 'warning'}`;
      qm.innerHTML = qp ? `${icon('warning')}<span>${esc(qp[1])}${qp[2] ? ` <button type="button" class="hk-link hk-link--btn" data-qty-set="${qp[2]}"><span class="hk-link__text">Set to ${sets(qp[2])}</span></button>` : ''}</span>` : '';
      // Your estimate: the set; branding is priced in the branding popup's review
      const bs = brandState();
      const rows = [
        [`Gift set price per ${one}`, pr.unit == null ? 'On request' : money(pr.unit), '', pr.unit == null ? 'is-pending' : '', pr.unit == null ? '' : unitAttr],
        ['Quantity', sets(cfg.qty), '', ''],
        ['Gift sets subtotal', pr.subtotal == null ? 'On request' : money(pr.subtotal), '', pr.subtotal == null ? 'is-pending' : '', pr.subtotal == null ? '' : unitAttr],
        bs.branded ? ['Branding and customisation', 'Quoted', `${plural(bs.branded, 'product', 'products')} branded of ${brandable.length}. Priced in the branding review.`, 'is-pending'] : ['Branding and customisation', 'Not included', printable.length ? 'Add it with Add branding' : 'The products in this set are not printed', 'is-muted'],
        ['Packaging', 'Included', s.packaging.included, 'is-muted', pa],
        ['Shipping', R.delivery.chargeNote, '', 'is-muted'],
      ];
      const tot = pr.subtotal == null ? ['On request', 'Price confirmed in your quotation'] : [money(pr.subtotal), bs.branded ? `Gift sets only, ${vIncl() ? 'including' : 'excluding'} ${VATP()}% VAT. Branding is added in the review.` : `Unbranded, ${vIncl() ? 'including' : 'excluding'} ${VATP()}% VAT, excluding shipping`];
      const isAmount = /^AED/.test(tot[0]);
      $('[data-buy-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${costRows(rows)}</dl><dl style="margin:0"><div class="hk-cost__total"><dt>Estimated total<small>${tot[1]}</small></dt><dd${isAmount ? unitAttr : ' class="is-request"'}>${tot[0]}</dd></div></dl>`;
      // Actions (D-495, client Figma): quantity, then Add branding as the main action, then Add to cart for the set
      // without branding (Request a quote when the account or the set needs one). Once products are branded the page
      // offers Review and order instead, which opens the branding review: a branded set is never added from here.
      const acts = [];
      // D-496: same label, icon and layout as the bottle page: Add branding, Add to cart, then the notes
      if (printable.length) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-gs-customise>${icon('approval')}<span data-label>Add branding</span></button>`);
      if (bs.branded) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-gs-review>${icon('fact_check')}<span>Review and order</span></button>`);
      else if (!quoteOnly) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-buy-cart>${icon('add_shopping_cart')}<span data-label>Add to cart</span></button>`);
      else acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-buy-quote${ev.canQuote ? '' : ' disabled'}>${icon('request_quote')}<span data-label>Request a quote</span></button>`);
      const ab = $('[data-buy-actions]'); ab.innerHTML = acts.join(''); ab.style.setProperty('--acts', String(acts.length));
      const an = $('[data-gs-actnote]');
      const notes = [
        bs.branded ? `<span>${icon('info')}<span>Your branding is kept. Review and order shows the branded set with its estimate before it goes to your cart or quote basket.</span></span>`
          : printable.length && !quoteOnly ? `<span>${icon('info')}<span>Add to cart orders the set <strong>without branding</strong>.</span></span>` : '',
        !bs.branded && !quoteOnly && ev.canQuote ? `<span>${icon('request_quote')}<span>Prefer a quotation? <button type="button" class="hk-link hk-link--btn" data-buy-quote><span class="hk-link__text">Request a quote</span></button></span></span>` : '',
      ].filter(Boolean);
      an.hidden = !notes.length; an.innerHTML = notes.join('');
      const help = quoteOnly ? ev.quoteReasons.join(' ') : '';
      $('[data-buy-help]').innerHTML = help ? `${icon('request_quote')}<span>${esc(help)}</span>` : ''; $('[data-buy-help]').hidden = !help;
      // Your branding: one row per brandable product once the popup holds a choice
      const bsum = $('[data-gs-bsum]'); const anyChoice = bs.rows.some((r) => r.text !== 'Not started');
      bsum.hidden = !anyChoice;
      bsum.innerHTML = anyChoice ? `<div class="hk-gsp-head"><h3 class="hk-gsp-title" id="gs-bsum-title">Your branding</h3><button type="button" class="hk-link hk-link--btn" data-gs-customise>${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> branding</span></button></div>
        <ul class="hk-gsp-bsum__list" role="list">${bs.rows.map((r) => `<li class="hk-gsp-bsum__row"><span class="hk-gsp-bsum__name">${esc(r.c.name)}</span><span class="hk-gsp-bsum__val${r.branded ? '' : ' is-muted'}">${esc(r.text)}</span></li>`).join('')}</ul>` : '';
      if (announce) $('[data-pdp-live]').textContent = `Estimated total ${tot[0] === 'On request' ? 'on request' : tot[0]} for ${sets(cfg.qty)}.`;
      save();
      return ev;
    }
    const setQty = (n) => {
      const v = Math.round(Number(n));
      if (!Number.isFinite(v) || v < 1) { $('[data-pdp-live]').textContent = 'Enter a whole number of 1 or more.'; qtyIn.value = cfg.qty; return; }
      cfg.qty = v; $('[data-buy-added]').hidden = true; update();
    };
    const pickVariant = (b, focus) => {
      const wrap = b.closest('[data-gs-var]'); const id = wrap.dataset.gsVar;
      $$('[role=radio]', wrap).forEach((o) => { const on = o === b; o.setAttribute('aria-checked', String(on)); o.tabIndex = on ? 0 : -1; });
      cfg.comps[id].colour = b.dataset.colour; if (focus) b.focus();
      $(`[data-gs-var-label="${id}"]`).textContent = G.colourLabel(b.dataset.colour);
      if (saved) G.store.set({ ...saved, comps: { ...saved.comps, [id]: { ...saved.comps[id], colour: b.dataset.colour } } });
      update();
    };
    const lineDesc = () => `${sets(cfg.qty)} of ${m.name}, unbranded`;
    form.addEventListener('click', (e) => {
      const q = e.target.closest('[data-qty]'); if (q) { setQty(Math.max(1, cfg.qty + Number(q.dataset.qty))); return; }
      const fix = e.target.closest('[data-qty-set]'); if (fix) { setQty(Number(fix.dataset.qtySet)); qtyIn.focus(); return; }
      const sw = e.target.closest('[data-gs-var] [role=radio]'); if (sw) { pickVariant(sw, false); return; }
      if (e.target.closest('[data-gs-review]')) { enterBranding(true, 'review'); return; }
      if (e.target.closest('[data-gs-customise]')) {
        // D-483: the branding popup over this page, with this quantity and these colours
        const ev = update(); const bad = s.components.some((c) => ev.comp[c.id] && !ev.comp[c.id].set.done);
        if (bad) { $('[data-pdp-live]').textContent = 'Check the colours of the included products first.'; return; }
        enterBranding(true);
        return;
      }
      const cartBtn = e.target.closest('[data-buy-cart]');
      if (cartBtn) {
        if (busy) return;
        const ev = update(); if (!ev.canCart) return;
        busy = true; $('[data-buy-fail]').hidden = true;
        HK.setLoading ? HK.setLoading(cartBtn, true) : cartBtn.setAttribute('aria-busy', 'true');
        setTimeout(() => {
          busy = false;
          HK.setLoading ? HK.setLoading(cartBtn, false) : cartBtn.removeAttribute('aria-busy');
          if (G.proto.cart() === 'fail') { const f = $('[data-buy-fail]'); f.hidden = false; f.innerHTML = `${icon('error')}<div><p style="margin:0">We couldn’t add the gift set to your cart. Nothing was added. Try again, or request a quote.</p></div>`; f.focus && f.focus(); return; }
          if (CM) { CM.cart.add(G.line(plain())); CM.syncBadge(); } else bumpCart(1);
          added(`${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Gift set added to your cart</p><p style="margin:0">${esc(lineDesc())}.</p>
            <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="cart.html">${icon('shopping_cart')}<span>View cart</span></a><a class="hk-btn hk-btn--secondary hk-btn--sm" href="${esc(listingHref())}"><span>Continue shopping</span></a></p></div>`);
        }, 600);
        return;
      }
      const qb = e.target.closest('[data-buy-quote]');
      if (qb) {
        const ev = update(); if (!ev.canQuote) return;
        if (CM) { CM.cart.addQuote(G.line(plain())); CM.syncBadge(); }
        added(`${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Added to your quote basket</p><p style="margin:0">${esc(lineDesc())}. Your quote basket is separate from your cart.</p>
          <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="quote.html">${icon('request_quote')}<span>View quote basket</span></a><a class="hk-btn hk-btn--secondary hk-btn--sm" href="${esc(listingHref())}"><span>Continue shopping</span></a></p></div>`);
      }
    });
    form.addEventListener('keydown', (e) => {
      const b = e.target.closest && e.target.closest('[data-gs-var] [role=radio]'); if (!b) return;
      const all = $$('[role=radio]', b.closest('[data-gs-var]')); const i = all.indexOf(b);
      const rtl = document.dir === 'rtl';
      const d = { ArrowRight: rtl ? -1 : 1, ArrowDown: 1, ArrowLeft: rtl ? 1 : -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); pickVariant(all[(i + d + all.length) % all.length], true); }
    });
    qtyIn.addEventListener('change', () => setQty(qtyIn.value));
    qtyIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); setQty(qtyIn.value); } if (['-', '+', 'e', 'E', '.', ','].includes(e.key)) e.preventDefault(); });
    form.addEventListener('submit', (e) => e.preventDefault());
    update(); announce = true;
    // Opened at #branding (refresh, Edit from the cart, browser Forward): straight into the popup
    if (location.hash === '#branding') { if (brandable.length) enterBranding(false); else history.replaceState(null, '', location.pathname + location.search); }
    if (CM) CM.protoPanel({ actions: true });
    placeInfo(m);
  }

  /* =====================================================================
     CraftLine (D-488, client brief "CraftLine Type A and Type B customer journey redesign", 14 Dec 2026).
     Type A (enquiry, renderEnquiry) and Type B (configurable, renderCraftB) follow the unified product page: no step
     navigation; the product's own choices in compact groups that summarise when closed; the quantity; Your estimate
     (Type B) or Your request (Type A); the product actions. Printing, personalisation and artwork are set up in the
     shared branding popup (branding.js) through its CraftLine hooks; the commercial rules stay with the page.
     Where every option went: documentation/craftline-option-mapping.md.
     ===================================================================== */
  // The shared branding dialog over the page: #branding in the URL (browser Back closes it); Escape and Close keep every
  // setting (sessionStorage hk-brand-{sku}); Edit selection closes it on the product choices.
  function brandingDialog({ getOpts, opener, canOpen, onClosed }) {
    let dlg = document.getElementById('hk-bwd');
    if (!dlg) { document.body.insertAdjacentHTML('beforeend', '<dialog class="hk-dialog hk-bwd" id="hk-bwd" aria-labelledby="bwd-title"></dialog>'); dlg = document.getElementById('hk-bwd'); }
    let bw = null; let pushed = false; let after = null;
    const close = (then) => { after = then || null; if (dlg.open) dlg.close(); };
    dlg.addEventListener('close', () => {
      if (bw) { bw.destroy(); bw = null; }
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('hk-scroll-locked');
      if (location.hash === '#branding') { if (pushed) { pushed = false; history.back(); } else history.replaceState(null, '', location.pathname + location.search); }
      const a = after; after = null; onClosed(a);
    });
    function open(push) {
      if (!HK.BrandingWorkspace || bw) return;
      bw = HK.BrandingWorkspace.mount(dlg, { ...getOpts(), onBack: () => close('selection'), onClose: () => close() });
      HK.openDialog(dlg, opener());
      if (push) { history.pushState({ hkBranding: true }, '', '#branding'); pushed = true; }
      bw.focus();
    }
    window.addEventListener('popstate', () => {
      if (location.hash === '#branding') { if (!bw && canOpen()) open(false); } else if (dlg.open) { pushed = false; close(); }
    });
    // Opened at #branding (refresh, shared link, browser Forward): straight into the popup when the choices allow it
    const resume = () => { if (location.hash === '#branding') { if (canOpen()) open(false); else history.replaceState(null, '', location.pathname + location.search); } };
    return { open, close, resume, isOpen: () => !!bw };
  }
  // Compact option group (D-488): the option-row accordion (.hk-cfg-opt) with the current choices as its summary
  const clGroup = (id, title, body, open) => `<div class="hk-cfg-opt hk-cl-grp${open ? ' is-open' : ''}" data-cl-grp="${id}" id="cl-${id}">
      <h3 class="hk-cfg-opt__heading"><button type="button" class="hk-cfg-opt__trigger" id="cl-${id}-btn" aria-expanded="${open}" aria-controls="cl-${id}-panel" data-cl-toggle="${id}">
        <span class="hk-cfg-opt__text"><span class="hk-cfg-opt__label">${esc(title)}</span><span class="hk-cfg-opt__value" data-cl-sum="${id}"></span></span>
        <span class="hk-cfg-opt__status" data-cl-status="${id}"></span>${icon('expand_more', 'hk-cfg-opt__chev')}
      </button></h3>
      <div class="hk-cfg-opt__panel hk-cl-grp__panel" id="cl-${id}-panel" role="region" aria-labelledby="cl-${id}-btn"${open ? '' : ' hidden'}>${body}</div>
    </div>`;
  const clToggle = (row, open) => {
    const btn = row.querySelector('[data-cl-toggle]'); const panel = row.querySelector('.hk-cl-grp__panel');
    const on = open != null ? open : btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(on)); panel.hidden = !on; row.classList.toggle('is-open', on);
  };
  // Group status: neutral text, never an error colour unless the customer tried to continue
  const clStatus = (el, s) => { if (!el) return; el.className = `hk-cfg-opt__status${s.cls ? ` ${s.cls}` : ''}`; el.innerHTML = s.icon ? `${icon(s.icon)}<span>${esc(s.text)}</span>` : esc(s.text || ''); };
  const chipHTML = (name, type, v, checked, extra = '') => `<label class="hk-opt" data-cl-chip="${name}:${esc(String(v.id))}"><input type="${type}" name="${name}" value="${esc(String(v.id))}"${checked ? ' checked' : ''} data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check</span>${extra}<span class="hk-opt__label">${esc(v.label)}${v.hint ? ` <span class="hk-opt__hint">· ${esc(v.hint)}</span>` : ''}</span></label>`;

  /* ---- Type B: Custom T-shirt (HAK-TS001). Garment, colours and sizes with one quantity matrix tied to the tier
     table, additional options; branding (mandatory for the cart) in the popup; delivery at checkout. ---- */
  function renderCraftB(m) {
    const CM = HK.commerce || null;
    const acct = CM ? CM.account() : { signedIn: false, priceList: 'public' };
    const allow = CM ? CM.permissions(m) : { cart: true, quote: true };
    const Q = CM && m.quantity && Array.isArray(m.quantity.tiers) ? { ...m.quantity, tiers: m.quantity.tiers.map((t) => ({ ...t, unit: CM.net(t.unit) })) } : m.quantity;
    const printIncl = !!(Q.includes && Q.includes.printing); // D-407: one print area in the unit price where the data says so
    const O = Object.fromEntries(m.options.map((o) => [o.id, o]));
    const AREA = O.position;
    const vl = (oid, vid) => ((O[oid].values.find((x) => String(x.id) === String(vid)) || {}).label || vid);
    const methodName = (id) => (D.methods[id] || { label: vl('method', id) }).label;
    const KEY = `hk-cfg-${m.sku}`; const BKEY = `hk-brand-${m.sku}`;
    const GARMENT = ['style', 'fabric', 'weight'].filter((id) => O[id]);
    const SIZE_ORDER = O.sizes.values.map((v) => v.id);
    const listNote = CM && acct.signedIn && acct.priceList !== 'public' ? `List price shown: your ${CM.PRICE_LISTS[acct.priceList].toLowerCase()} is applied by Odoo (not available in this prototype)` : '';
    const st = { opt: {}, colours: [], sizes: [], q: {}, extras: [], ship: null };
    GARMENT.forEach((id) => { st.opt[id] = O[id].def || ''; });
    // Restore this tab's choices; a state saved by the step configurator (before D-488) is carried over, including its
    // size split and delivery preference (checkout preselects it)
    try {
      const sv = session.get(KEY, null);
      if (sv && sv.opt) {
        const v3 = sv.v === 3;
        GARMENT.forEach((id) => { if (O[id].values.some((v) => v.id === sv.opt[id])) st.opt[id] = sv.opt[id]; });
        const okC = (c) => O.colour.values.some((v) => v.id === c); const okZ = (z) => SIZE_ORDER.includes(z);
        st.colours = arr(v3 ? sv.colours : sv.opt.colour).filter(okC);
        st.sizes = arr(v3 ? sv.sizes : sv.opt.sizes).filter(okZ);
        st.extras = arr(v3 ? sv.extras : sv.opt.extras).filter((x) => O.extras && O.extras.values.some((v) => v.id === x));
        Object.entries((v3 ? sv.q : sv.splitQty) || {}).forEach(([k, n]) => {
          const key = k.includes('|') ? k : st.colours.length === 1 ? `${st.colours[0]}|${k}` : '';
          const [c, z] = key.split('|');
          if (key && okC(c) && okZ(z) && Number(n) > 0) st.q[key] = Math.round(Number(n));
        });
        if (sv.ship) st.ship = typeof sv.ship === 'string' ? { method: sv.ship, emirate: sv.emirate || '' } : sv.ship;
      }
    } catch (e) { /* a damaged state starts fresh */ }
    // D-489: no separate size choice: each colour card shows every size; the sizes in use are those with a quantity
    const usedSizes = () => SIZE_ORDER.filter((z) => st.colours.some((c) => st.q[`${c}|${z}`] > 0));
    const collapsed = new Set(); // colour cards folded by the customer (this page view only)
    const save = () => session.set(KEY, { v: 3, opt: st.opt, colours: st.colours, sizes: usedSizes(), q: st.q, extras: st.extras, ship: st.ship });
    const sortSizes = (list) => list.slice().sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b));

    // --- branding state (the popup's) --------------------------------------------------------------
    const brandWs = () => session.get(BKEY, null);
    const areaOpts = (v) => (AREA.colours && AREA.colours.screen ? [{ id: 'colours', label: 'Print colours', when: { method: ['screen'] }, values: AREA.colours.screen.map((n) => ({ id: n, label: plural(n, 'colour', 'colours') })), def: AREA.colours.screen[0] }] : []);
    const POPUP_AREAS = AREA.values.map((v) => ({ id: v.id, label: v.label, pic: `tee-${v.id}`, methods: arr(v.methods), sizes: AREA.sizes || [], src: v.src || AREA.src, options: areaOpts(v) }));
    // Printed areas from the stored popup state, in display order (the first one is the included area)
    const brandAreas = () => {
      const w = brandWs(); if (!w || !w.areas) return [];
      return POPUP_AREAS.filter((a) => w.areas[a.id] && w.areas[a.id].on && w.areas[a.id].method && a.methods.includes(w.areas[a.id].method)).map((a) => {
        const x = w.areas[a.id]; const z = (a.sizes.find((s) => s.id === x.size) || {}).label || '';
        const opt = a.options.filter((o) => o.when.method.includes(x.method)).map((o) => (o.values.find((w2) => String(w2.id) === String((x.opt || {})[o.id])) || {}).label).filter(Boolean);
        return { id: a.id, label: a.label, method: x.method, methodLabel: methodName(x.method), sizeLabel: z, options: opt, opt: { ...(x.opt || {}) } };
      });
    };
    const methodsOn = () => [...new Set(brandAreas().map((a) => a.method))];

    // --- rules (m.constraints, PROTOTYPE): a chosen value that stops fitting is flagged, never cleared -------------
    const has = (oid, vid) => (oid === 'method' ? methodsOn().includes(vid) : oid === 'colour' ? st.colours.includes(vid) : oid === 'sizes' ? usedSizes().includes(vid) : st.opt[oid] === vid);
    const blockedBy = (oid, vid) => m.constraints.filter((c) => c.block[oid] && c.block[oid].includes(vid) && Object.entries(c.when).every(([k, v]) => k !== oid && has(k, v))).map((c) => c.why);
    // A method the garment rules out (embroidery needs 180 GSM): the popup shows it disabled with the reason
    const methodWhy = (mth) => { const c = m.constraints.find((r) => r.when.method === mth && Object.entries(r.block).some(([k, ids]) => ids.some((id) => has(k, id)))); return c ? `${c.why} Change it on the product page.` : ''; };
    function conflicts() {
      const out = [];
      GARMENT.forEach((id) => { const w = blockedBy(id, st.opt[id]); if (w.length) out.push({ group: 'garment', msg: `${O[id].label}: ${vl(id, st.opt[id])} is not available. ${w[0]}` }); });
      st.colours.forEach((c) => { const w = blockedBy('colour', c); if (w.length) out.push({ group: 'qty', msg: `${vl('colour', c)} is not available. ${w[0]}` }); });
      usedSizes().forEach((z) => { const w = blockedBy('sizes', z); if (w.length) out.push({ group: 'qty', msg: `Size ${z} is not available. ${w[0]} Move its pieces to another size.` }); });
      return out;
    }
    // --- quantity: one state, the colour × size matrix; its total sets the tier ------------------------------
    const minOf = (x) => (Q.methodMin && Q.methodMin[x]) || 0;
    const minQty = () => Math.max(Q.moq, ...methodsOn().map(minOf));
    const minMethod = () => methodsOn().reduce((b, x) => (minOf(x) > minOf(b) ? x : b), '');
    const cellKeys = () => st.colours.flatMap((c) => SIZE_ORDER.map((z) => `${c}|${z}`));
    const total = () => cellKeys().reduce((s, k) => s + (st.q[k] || 0), 0);
    const colourTotal = (c) => SIZE_ORDER.reduce((s, z) => s + (st.q[`${c}|${z}`] || 0), 0);
    const kept = () => Object.keys(st.q).filter((k) => st.q[k] > 0 && !cellKeys().includes(k)); // kept, not counted
    const tierFor = (q) => Q.tiers.filter((t) => q >= t.min).pop() || null;
    const priceOnRequest = () => !!Q.priceOnRequest || demo === 'price-request';
    const listed = (q) => Q.tiers.some((t) => t.min === q);
    // Unit price only where the data gives one: a listed quantity, or any quantity when customPricing is 'tier'
    const unitFor = (q) => { if (priceOnRequest() || !q || q < minQty()) return null; if (Q.customPricing !== 'tier' && !listed(q)) return null; const t = tierFor(q); return t ? t.unit : null; };
    // D-492: live printing price (Doc 1 §8: printing price per side + one-time setup), rates from m.printPricing (PROTOTYPE)
    const PP = m.printPricing || null;
    const coloursOf = (a) => Math.max(1, Number((a.opt || {}).colours) || 1);
    const areaRate = (a) => (PP && a.method && PP.perPiece[a.method] != null ? PP.perPiece[a.method] * (arr(PP.perColour).includes(a.method) ? coloursOf(a) : 1) : null);
    const areaSetup = (a) => { const v = PP && a.method ? (PP.setup || {})[a.method] : 0; return v ? v * (arr(PP.setupPerColour).includes(a.method) ? coloursOf(a) : 1) : 0; };
    // Printing for the given areas and quantity, or null when an area's method has no rate (then printing stays quoted)
    const printCalc = (areas, q) => {
      const paid = printIncl ? areas.slice(1) : areas;
      if (!PP || paid.some((a) => areaRate(a) == null)) return null;
      const lines = paid.map((a) => ({ a, rate: areaRate(a), setup: areaSetup(a) }));
      const perPiece = lines.reduce((t, l) => t + l.rate, 0); const setup = lines.reduce((t, l) => t + l.setup, 0);
      return { lines, perPiece, print: perPiece * q, setup };
    };
    const quoteReason = () => {
      const q = total();
      if (priceOnRequest()) return 'Prices for this product are confirmed in a quotation.';
      if (q >= minQty() && unitFor(q) == null) return `${num(q)} pieces is between the listed quantities, so the price is confirmed in your quotation.`;
      const w = brandWs(); if (w && w.help && brandAreas().length) return 'Design help is arranged with a quotation.';
      return null;
    };
    function problems() {
      const out = conflicts();
      if (!st.colours.length) out.push({ group: 'qty', msg: 'Choose at least one T-shirt colour.' });
      const q = total();
      if (st.colours.length && !q) out.push({ group: 'qty', msg: 'Enter a quantity for at least one colour and size.' });
      else if (q && q < minQty()) out.push({ group: 'qty', key: 'moq', msg: minQty() > Q.moq && q >= Q.moq ? `${methodName(minMethod())} starts at ${num(minQty())} pieces. You have ${plural(q, 'piece', 'pieces')}.` : `The minimum order is ${plural(minQty(), 'piece', 'pieces')}. You have ${plural(q, 'piece', 'pieces')}.` });
      return out;
    }

    // --- markup ---------------------------------------------------------------------------------------------
    const radioGroup = (id) => `<fieldset class="hk-opt-group" id="cl-opt-${id}"><legend class="hk-opt-group__label">${esc(O[id].label)}</legend>
        <div class="hk-opts">${O[id].values.map((v) => chipHTML(`cl-${id}`, 'radio', v, st.opt[id] === v.id)).join('')}</div><p class="hk-opt-group__help" data-cl-rule="${id}" hidden></p></fieldset>`;
    const garmentBody = `<div class="hk-cl-grp__body">${GARMENT.map(radioGroup).join('')}</div>`;
    const sizeGuide = `<button type="button" class="hk-link--editorial hk-link--btn hk-opt-group__more" data-open-info="size-guide">Size guide${icon('arrow_forward', 'icon-dir')}</button>`;
    // D-489 (client reference): 1. colour tiles (hexagon swatches, the approved swatch shape), 2. one card per chosen
    // colour with every size and its quantity, Copy to other colours, remove and fold
    const qtyBody = `<div class="hk-cl-grp__body">
        <fieldset class="hk-cl-sec" id="cl-opt-colour">
          <legend class="sr-only">${esc(O.colour.label)}</legend>
          <div class="hk-cl-sec__head" aria-hidden="true"><p class="hk-cl-sec__title">1. Choose colours</p><span class="hk-cl-sec__meta" data-cl-ccount></span></div>
          <div class="hk-cl-ctiles">${O.colour.values.map((v) => `<label class="hk-cl-ctile"><input type="checkbox" name="cl-colour" value="${esc(v.id)}"${st.colours.includes(v.id) ? ' checked' : ''} data-hk-bound="1"><span class="hk-cl-ctile__sw">${HK.swatchDot(v.id) || `<span class="hk-swatch__dot" style="--swatch:${esc(v.hex)}" aria-hidden="true"></span>`}</span><span class="hk-cl-ctile__tick material-symbols-rounded" aria-hidden="true">check_circle</span><span class="hk-cl-ctile__name">${esc(v.label)}</span></label>`).join('')}</div>
          <p class="hk-opt-group__help">Tap to add or remove. Each colour gets its own sizes and quantities below.</p>
          <p class="hk-opt-group__help" data-cl-rule="colour" hidden></p>
        </fieldset>
        <div class="hk-cl-sec hk-cl-qty" id="cl-qty" tabindex="-1">
          <div class="hk-cl-sec__head"><p class="hk-cl-sec__title" id="cl-qty-title">2. Sizes and quantities per colour</p><button type="button" class="hk-link hk-link--btn" data-cl-foldall hidden><span class="hk-link__text">Collapse all</span></button></div>
          <div class="hk-cl-cards" data-cl-cards></div>
          <p class="hk-opt-group__help" data-cl-rule="sizes" hidden></p>
          ${sizeGuide}
          <div class="hk-vq__sum"><span data-cl-sum-text></span><span class="hk-vq__moq" data-cl-moq${proto(Q.src || 'proto')}></span></div>
          <p class="hk-opt-group__note" role="status" data-cl-qmsg hidden></p>
        </div>
        <div class="hk-cl-tiers">
          <p class="hk-opt-group__label">Price by quantity</p>
          <div class="hk-tiers-wrap" id="cl-tiers"><table class="hk-tiers hk-cl-tiers__table" aria-describedby="cl-tier-note"${proto('proto')}><thead><tr><th scope="col">Quantity</th><th scope="col">Unit price</th><th scope="col">Product subtotal</th><th scope="col">Production</th><th scope="col">Delivery</th></tr></thead><tbody data-cl-tiers></tbody></table></div>
          <p class="hk-opt-group__note" id="cl-tier-note" data-cl-tier-note role="status"></p>
        </div>
      </div>`;
    const extrasBody = O.extras ? `<div class="hk-cl-grp__body"><fieldset class="hk-opt-group"><legend class="sr-only">${esc(O.extras.label)}</legend>
        <div class="hk-opts">${O.extras.values.map((v) => chipHTML('cl-extras', 'checkbox', v, st.extras.includes(v.id))).join('')}</div>
        <p class="hk-opt-group__help">Optional. ${esc((m.quotedCharges && m.quotedCharges.extras) || 'Priced in your quotation.')}</p></fieldset></div>` : '';
    const best = Q.tiers.reduce((x, t) => (t.unit < x.unit ? t : x), Q.tiers[0]);
    const VAT = R.vat.rate * 100;
    const priceHTML = priceOnRequest()
      ? priceBlock({ request: true, cond: `Quantities and lead times are shown as a guide. Minimum order ${plural(Q.moq, 'piece', 'pieces')}.` })
      : priceBlock({ from: true, amount: best.unit, unit: 'per piece', protoAttr: proto('proto'), cond: `For ${num(best.min)} pieces · ${printIncl ? 'one print area included · ' : ''}minimum order ${plural(Q.moq, 'piece', 'pieces')} · ${vIncl() ? `${VAT}% VAT included` : `excluding ${VAT}% VAT`}.${listNote ? ` ${esc(listNote)}.` : ''}` });

    const slot = $('[data-pdp-slot]');
    slot.innerHTML = shellHTML(m, m.stock || 'mto', priceHTML, `
            <form class="hk-buy hk-buy--unified hk-buy--craft" data-cl novalidate aria-labelledby="cl-title">
              <section class="hk-buy-sel" aria-labelledby="cl-title">
                <div class="hk-buy-sel__head"><h2 class="hk-buy-sel__title" id="cl-title">Choose your T-shirts</h2><p class="hk-buy-sel__lead">Choose the garment, colours and sizes, and how many of each. Your logo and artwork are added with Add branding.</p></div>
                <div class="hk-cl-groups">
                  ${clGroup('garment', 'Garment', garmentBody, true)}
                  ${clGroup('qty', 'Colours, sizes and quantities', qtyBody, true)}
                  ${O.extras ? clGroup('extras', O.extras.label, extrasBody, false) : ''}
                </div>
              </section>
              <section class="hk-order-sum hk-order-sum--estimate" id="buy-summary" aria-labelledby="cl-sum-title" tabindex="-1">
                <h3 class="hk-cost__title" id="cl-sum-title">Your estimate</h3>
                <div class="hk-cost hk-cost--flat" data-cl-cost></div>
                <div class="hk-buy-est__block" data-cl-delivery></div>
                <div class="hk-alert hk-alert--warning" role="alert" data-cl-alert hidden tabindex="-1"></div>
                <p class="hk-order__reason" data-cl-reason hidden></p>
                <div class="hk-pdp-actions hk-pdp-actions--unified" data-cl-actions></div>
                <p class="hk-buy__note" data-cl-note></p>
                <div class="hk-alert hk-alert--success hk-buy__added" role="status" tabindex="-1" data-cl-added hidden></div>
              </section>
              ${HK.assistHTML ? HK.assistHTML({ cls: 'hk-pdp-assist', pose: 'mr-portrait', title: 'Need help with your artwork?', text: 'Our team can check your logo and suggest the right printing method and print areas for your T-shirts.', cta: 'Chat with our team', message: `Hello HAK Plus, I need help with ${m.name} (${m.sku}).` }) : ''}
            </form>
            <p class="sr-only" role="status" aria-live="polite" data-pdp-live></p>`);
    Gallery($('[data-pdp-gallery]'), m.gallery, { name: m.name, badge: m.badge, eco: m.eco });
    bindTools($('.hk-pdp-utils'), m);
    placeInfo(m);
    const form = $('[data-cl]');
    let tried = false;

    // --- painting -------------------------------------------------------------------------------------------
    let cardSig = '';
    const cardBody = (c) => `<div class="hk-cl-sizes">${SIZE_ORDER.map((z) => { const k = `${c}|${z}`; const id = `clq-${c}-${z}`; return `<div class="hk-cl-size" data-cl-cell="${k}"><label class="hk-cl-size__label" for="${id}">${esc(vl('sizes', z))}</label><input class="hk-input hk-cl-size__input" id="${id}" type="number" inputmode="numeric" min="0" step="1" placeholder="0" value="${st.q[k] || ''}" data-cl-q="${k}" aria-label="Quantity, ${esc(vl('colour', c))}, size ${esc(z)}"></div>`; }).join('')}</div>
        ${st.colours.length > 1 ? `<p class="hk-cl-ccard__foot"><button type="button" class="hk-link hk-link--btn" data-cl-copy="${c}">${icon('content_copy')}<span class="hk-link__text">Copy to other colours</span></button></p>` : ''}`;
    function paintCards(force) {
      const sig = `${st.colours.join(',')}/${[...collapsed].join(',')}`;
      if (sig === cardSig && !force) return; cardSig = sig;
      const box = $('[data-cl-cards]');
      const fa = $('[data-cl-foldall]'); fa.hidden = st.colours.length < 2;
      fa.querySelector('.hk-link__text').textContent = st.colours.every((c) => collapsed.has(c)) ? 'Expand all' : 'Collapse all';
      if (!st.colours.length) { box.innerHTML = `<p class="hk-cl-empty">${icon('palette')}<span>Choose at least one colour to enter your sizes and quantities.</span></p>`; return; }
      const f = document.activeElement && box.contains(document.activeElement) && document.activeElement.dataset.clQ;
      box.innerHTML = st.colours.map((c) => { const open = !collapsed.has(c); return `<section class="hk-cl-ccard${open ? ' is-open' : ''}" data-cl-card="${c}" aria-labelledby="clc-${c}">
          <div class="hk-cl-ccard__head">
            <button type="button" class="hk-cl-ccard__toggle" aria-expanded="${open}" aria-controls="clc-${c}-body" data-cl-fold="${c}">${HK.swatchDot(c)}<span class="hk-cl-ccard__name" id="clc-${c}">${esc(vl('colour', c))}</span><span class="hk-cl-ccard__units" data-cl-units="${c}"></span></button>
            <button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-btn--sm" data-cl-remove="${c}" aria-label="Remove ${esc(vl('colour', c))}">${icon('close')}</button>
            <button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-btn--sm hk-cl-ccard__chev" data-cl-fold="${c}" aria-expanded="${open}" aria-controls="clc-${c}-body" aria-label="${open ? 'Collapse' : 'Expand'} ${esc(vl('colour', c))}">${icon('expand_more')}</button>
          </div>
          <div class="hk-cl-ccard__body" id="clc-${c}-body"${open ? '' : ' hidden'}>${cardBody(c)}</div>
        </section>`; }).join('');
      if (f) { const i = box.querySelector(`[data-cl-q="${f}"]`); if (i) i.focus(); }
    }
    function paintRules() {
      // Values the current choices rule out are disabled (a chosen one stays chosen and is flagged); each group says why
      const rule = (oid, ids, name) => {
        const why = new Set();
        ids.forEach((vid) => {
          const w = blockedBy(oid, vid); const inp = form.querySelector(`input[name="${name}"][value="${vid}"]`); if (!inp) return;
          const chosen = has(oid, vid);
          inp.disabled = !!w.length && !chosen; inp.closest('label').classList.toggle('is-error', !!w.length && chosen);
          w.forEach((x) => why.add(x));
        });
        const n = $(`[data-cl-rule="${oid}"]`); if (n) { n.hidden = !why.size; n.textContent = [...why].join(' '); }
      };
      GARMENT.forEach((id) => rule(id, O[id].values.map((v) => v.id), `cl-${id}`));
      rule('colour', O.colour.values.map((v) => v.id), 'cl-colour');
      // Sizes the style rules out: their fields are disabled, unless they already hold pieces (then flagged)
      const zWhy = new Set();
      SIZE_ORDER.forEach((z) => { const w = blockedBy('sizes', z); w.forEach((x) => zWhy.add(x)); $$(`[data-cl-cell$="|${z}"]`, form).forEach((cell) => { const i = $('input', cell); const has = (st.q[cell.dataset.clCell] || 0) > 0; i.disabled = !!w.length && !has; cell.classList.toggle('is-error', !!w.length && has); cell.classList.toggle('is-off', !!w.length && !has); }); });
      const zn = $('[data-cl-rule="sizes"]'); zn.hidden = !zWhy.size; zn.textContent = [...zWhy].join(' ');
      const cc = $('[data-cl-ccount]'); if (cc) cc.textContent = st.colours.length ? `${num(st.colours.length)} selected` : '';
      $$('[data-cl-units]', form).forEach((el) => { const n = colourTotal(el.dataset.clUnits); el.textContent = plural(n, 'piece', 'pieces'); el.classList.toggle('is-set', n > 0); });
    }
    function paintTiers() {
      const q = total(); const unit = unitFor(q); const t = tierFor(q); const min = minQty(); const por = priceOnRequest();
      $('[data-cl-tiers]').innerHTML = Q.tiers.map((r, i) => {
        const off = r.min < min; const sel = q >= min && t && t.min === r.min;
        const last = i === Q.tiers.length - 1;
        return `<tr class="${sel ? 'is-selected' : ''}${off ? ' is-disabled' : ''}"><td><span class="hk-tiers__qty">${num(r.min)}${last ? '+' : ''}<span class="sr-only"> pieces${sel ? (unit != null ? ', your quantity' : ', the band your quantity falls in, price confirmed in your quotation') : ''}${off ? `, below the minimum of ${num(min)}` : ''}</span></span></td><td>${por ? '<span class="hk-tiers__req">On request</span>' : money(r.unit)}</td><td>${por ? '—' : money(r.unit * r.min)}</td><td>${esc(r.production)}</td><td>${esc(r.delivery)}</td></tr>`;
      }).join('');
      const msgs = [];
      if (por) msgs.push('Prices for this product are confirmed in a quotation. Quantities and lead times are shown as a guide.');
      if (min > Q.moq) msgs.push(`${methodName(minMethod())} starts at ${num(min)} pieces.`);
      if (!por && q >= min) {
        if (unit != null) msgs.push(listed(q) ? `${num(q)} pieces is a listed quantity: ${money(unit)} each, before printing.` : `${num(q)} pieces falls in the ${num(t.min)}+ band: ${money(unit)} each, before printing.`);
        else { const lo = t; const hi = Q.tiers.find((r) => r.min > q); msgs.push(`${num(q)} pieces is between the listed quantities, so the price is confirmed in your quotation.${lo || hi ? ` Listed prices apply at exactly ${[lo, hi].filter(Boolean).map((r) => num(r.min)).join(' or ')} pieces.` : ''}`); }
      } else if (!por && !q) msgs.push(Q.customPricing === 'tier' ? 'Your total quantity sets the price band. Printing is priced per print area with Add branding.' : 'Your total quantity sets the price. Listed prices apply at exactly the quantities in the table; other quantities are priced in your quotation.');
      const note = $('[data-cl-tier-note]');
      note.innerHTML = msgs.length ? `${icon('info')}<span>${esc(msgs.join(' '))}</span>` : ''; note.hidden = !msgs.length;
    }
    function estimate() {
      const q = total(); const unit = unitFor(q); const t = tierFor(Math.max(q, Q.moq)); const reason = quoteReason();
      const areas = brandAreas(); const incl = printIncl && areas.length ? areas[0] : null; const extra = printIncl ? areas.slice(1) : areas;
      const screen = areas.some((a) => a.method === 'screen'); const w = brandWs() || {};
      const aText = (a) => [a.methodLabel, a.sizeLabel ? `${a.sizeLabel.toLowerCase()} print` : '', ...a.options].filter(Boolean).join(', ');
      // D-492: the scope's rate calculator: product cost, printing cost, setup, handling (part of printing), subtotal
      // before shipping. Every printed area is priced from the product's printing rates; a charge without a rate stays quoted.
      const prod = unit != null ? unit * q : null;
      const pc = areas.length && prod != null ? printCalc(areas, q) : null;
      const sub = prod != null ? prod + (pc ? pc.print + pc.setup : 0) : null;
      const pp = proto(PP && PP.src);
      const rows = [
        ['Quantity', q ? plural(q, 'piece', 'pieces') : 'Not set', esc(st.colours.filter((c) => colourTotal(c)).map((c) => `${vl('colour', c)} ${num(colourTotal(c))}`).join(' · ')), q ? '' : 'is-muted'],
        ['Product cost', prod != null ? money(prod) : q >= minQty() ? 'On request' : '—', prod != null && t ? `${num(q)} × ${money(unit)}, ${num(t.min)}+ price band` : '', prod == null && q >= minQty() ? 'is-pending' : '', prod != null ? proto('proto') : ''],
        !areas.length ? ['Printing cost', 'Not set up yet', 'Add branding to choose print areas', 'is-muted']
          : pc ? ['Printing cost', money(pc.print), esc(pc.lines.map((l) => `${l.a.label}: ${aText(l.a)}, ${money(l.rate)} each`).join(' · ')), '', pp]
          : incl ? ['Printing cost', extra.length ? `1 included, ${extra.length} quoted` : 'Included, 1 area', esc(areas.map((a) => `${a.label}: ${aText(a)}`).join(' · ')), extra.length ? 'is-pending' : 'is-muted']
          : ['Printing cost', prod == null ? '—' : 'Quoted', esc(areas.map((a) => `${a.label}: ${aText(a)}`).join(' · ')), prod == null ? 'is-muted' : 'is-pending'],
        ...(pc && pc.setup ? [['Setup', money(pc.setup), 'One-time, screen printing per colour', '', pp]] : screen && !pc ? [['Screen setup', 'Quoted', 'Per colour, after artwork review', 'is-pending']] : []),
        ...(m.handling && areas.length ? [['Handling fee', pc || m.handling.amount != null ? 'Included in printing' : printIncl ? 'Included in unit price' : 'Quoted', 'Per printing method, part of the printing price', pc || printIncl || m.handling.amount != null ? 'is-muted' : 'is-pending']] : []),
        ...(st.extras.length ? [[O.extras.label, 'Quoted', esc(st.extras.map((x) => vl('extras', x)).join(', ')), 'is-pending']] : []),
        ...(w.help && areas.length ? [['Design help', 'Quoted', 'Our design team confirms the fee', 'is-pending']] : []),
        ['Estimated shipping', 'At checkout', 'Calculated from your delivery address and cartons', 'is-muted'],
      ];
      const pending = rows.some((r) => r[3] === 'is-pending');
      const after = w.help && areas.length ? 'After your artwork is approved' : '';
      const ship = st.ship && st.ship.method ? (st.ship.method === 'courier' ? `Courier${st.ship.emirate ? ` to ${st.ship.emirate}` : ''}` : st.ship.method === 'collect' ? 'Collect from HAK Plus' : st.ship.method === 'own' ? 'Your own courier' : '') : '';
      const lead = [
        ['Production time', t ? workDays(t.production) : '—', after, '', proto('proto')],
        [reason ? 'Estimated dispatch' : 'Estimated dispatch', reason || !t || q < minQty() ? 'Confirmed in your quotation' : longDate(addWorkingDays(today(), maxDays(t.production))), reason || !t || q < minQty() ? '' : 'If you order today', reason || !t || q < minQty() ? 'is-muted' : '', proto('proto')],
        ['Delivery', 'Chosen at checkout', ship ? `Your earlier choice is kept: ${esc(ship)}` : 'HAK Plus courier, collection or your own courier', 'is-muted'],
      ];
      return { q, unit, prod, pc, sub, rows, pending, lead, reason, areas, incl, extra, screen };
    }
    function update() {
      paintCards(); paintRules(); paintTiers();
      const q = total(); const e = estimate(); const probs = problems();
      // Matrix totals and the inline quantity message
      $$('[data-vq-total]', form).forEach((el) => { const n = colourTotal(el.dataset.vqTotal); el.textContent = n ? num(n) : '—'; });
      $$('[data-vq-row]', form).forEach((el) => el.classList.toggle('is-chosen', colourTotal(el.dataset.vqRow) > 0));
      $('[data-cl-sum-text]').innerHTML = q ? `Total <strong>${plural(q, 'piece', 'pieces')}</strong>${st.colours.length > 1 ? ` · ${plural(st.colours.filter((c) => colourTotal(c)).length, 'colour', 'colours')}` : ''}` : 'No quantities yet';
      $('[data-cl-moq]').textContent = minQty() > Q.moq ? `Minimum ${num(minQty())} pieces with ${methodName(minMethod()).toLowerCase()}` : `Minimum ${plural(Q.moq, 'piece', 'pieces')}`;
      const qm = $('[data-cl-qmsg]'); const kp = kept();
      const pq = probs.find((p) => p.key === 'moq') || (tried && probs.find((p) => p.group === 'qty'));
      const msg = pq ? pq.msg : kp.length ? `${plural(kp.reduce((s, k) => s + st.q[k], 0), 'piece is', 'pieces are')} kept for a colour or size you removed. They are not counted until you choose it again.` : '';
      qm.hidden = !msg; qm.className = `hk-opt-group__note hk-opt-group__note--${pq ? (tried || pq.key === 'moq' ? 'error' : 'warning') : 'warning'}`;
      qm.innerHTML = msg ? `${icon(pq ? 'error' : 'info')}<span>${esc(msg)}</span>` : '';
      // Group summaries and statuses
      $('[data-cl-sum="garment"]').textContent = GARMENT.map((id) => vl(id, st.opt[id])).join(' · ');
      $('[data-cl-sum="qty"]').textContent = q ? `${plural(q, 'piece', 'pieces')} · ${plural(st.colours.length, 'colour', 'colours')} · ${plural(usedSizes().length, 'size', 'sizes')}` : st.colours.length || st.sizes.length ? `${plural(st.colours.length, 'colour', 'colours')} · ${plural(usedSizes().length, 'size', 'sizes')}` : 'Not chosen yet';
      if (O.extras) $('[data-cl-sum="extras"]').textContent = st.extras.length ? st.extras.map((x) => vl('extras', x)).join(', ') : 'None';
      const gBad = probs.filter((p) => p.group === 'garment'); const qBad = probs.filter((p) => p.group === 'qty');
      clStatus($('[data-cl-status="garment"]'), gBad.length ? { cls: 'is-error', icon: 'error', text: 'Check' } : { cls: 'is-selected', icon: 'check_circle', text: 'Chosen' });
      clStatus($('[data-cl-status="qty"]'), !qBad.length ? { cls: 'is-selected', icon: 'check_circle', text: 'Complete' } : tried ? { cls: 'is-error', icon: 'error', text: 'Needs attention' } : { cls: '', text: 'Required' });
      clStatus($('[data-cl-status="extras"]'), { text: 'Optional' });
      $('[data-cl-grp="garment"]').classList.toggle('is-error', !!gBad.length);
      $('[data-cl-grp="qty"]').classList.toggle('is-error', tried && !!qBad.length);
      // Your estimate
      const tot = e.unit == null
        ? { label: 'Estimated total', val: q >= minQty() ? 'On request' : '—', note: q >= minQty() ? esc(e.reason || 'Confirmed in your quotation') : 'Enter your quantities to see your estimate', muted: q < minQty() }
        : { label: !e.areas.length ? 'Products subtotal' : e.pending ? 'Subtotal so far' : 'Estimated total', val: money(vatTotal(e.sub).val), note: `Before shipping. ${vatTotal(e.sub).note}.${!e.areas.length ? ' Printing is added with Add branding.' : ''} ${e.pending ? 'Not the final total: quoted charges are confirmed by our team after artwork review.' : e.pc ? `${money(e.sub / e.q)} per piece with printing.` : ''}${listNote ? ` ${esc(listNote)}.` : ''}` };
      $('[data-cl-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${costRows(e.rows)}</dl><dl style="margin:0"><div class="hk-cost__total${tot.muted ? ' is-muted' : ''}"><dt>${tot.label}<small>${tot.note}</small></dt><dd${e.unit == null ? ' class="is-request"' : C.demoPrices ? ' data-proto' : ''}>${tot.val}</dd></div></dl>`;
      $('[data-cl-delivery]').innerHTML = `<p class="hk-buy-est__title">Production and delivery</p><dl class="hk-cost__rows" style="margin:0">${costRows(e.lead)}</dl>`;
      // Actions (D-488): Add branding first (every T-shirt is printed); Request a quote with or without branding.
      // Add to cart is in the branding review, once the branding is complete and the quantity has a listed price.
      const branded = e.areas.length > 0;
      const acts = [];
      if (allow.cart || allow.quote) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-cl-brand>${icon('approval')}<span data-label>Add branding</span></button>`); // D-496: one label and icon on every product page (bottle reference)
      if (allow.quote) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-cl-quote>${icon('request_quote')}<span data-label>Request a quote</span></button>`);
      const box = $('[data-cl-actions]'); box.innerHTML = acts.join(''); box.style.setProperty('--acts', String(acts.length)); box.hidden = !acts.length;
      $('[data-cl-note]').innerHTML = allow.cart ? `<span>${icon('info')}<span>${e.reason ? esc(e.reason) + ' Request a quote and our team replies with prices and dates.' : 'Every T-shirt is printed: add your branding, then add it to your cart from the branding review.'}</span></span>` : `<span>${icon('info')}<span>This product is ordered by quotation.</span></span>`;
      const al = $('[data-cl-alert]'); if (!al.hidden && !probs.length) al.hidden = true;
      save();
    }
    function showErrors() {
      tried = true; update();
      const probs = problems(); const al = $('[data-cl-alert]');
      if (!probs.length) { al.hidden = true; return true; }
      al.hidden = false;
      al.innerHTML = `${icon('warning')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Check your T-shirts</p><ul style="margin:var(--hk-space-1) 0 0;padding-inline-start:var(--hk-space-5)">${probs.map((p) => `<li>${esc(p.msg)}</li>`).join('')}</ul></div>`;
      const g = $(`[data-cl-grp="${probs[0].group}"]`); if (g) clToggle(g, true);
      const t = probs[0].group === 'garment' ? $('[data-cl-grp="garment"] input:checked') : !st.colours.length ? $('input[name="cl-colour"]:not([disabled])') : $('[data-cl-q]') || $('#cl-qty');
      if (t) { t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); }
      $('[data-pdp-live]').textContent = `${plural(probs.length, 'detail needs', 'details need')} your attention.`;
      return false;
    }

    // --- lines (cart and quote): the same shape as before D-488 (config v2), areas from the popup ------------
    function cfgLine(areas, w, priceAreas) {
      const q = total(); w = w || {};
      // D-492: printing priced from the product's rates; the line's unit price is the all-in price per piece (Doc 1 §8.3)
      const unit0 = unitFor(q); const pc = areas.length && unit0 != null ? printCalc((priceAreas || brandAreas()).filter((a) => a.method), q) : null;
      const allIn = unit0 != null ? (unit0 * q + (pc ? pc.print + pc.setup : 0)) / q : null;
      const aText = (a) => [a.methodLabel, a.sizeLabel ? `${a.sizeLabel.toLowerCase()} print` : '', ...arr(a.options)].filter(Boolean).join(', ');
      const files = areas.flatMap((a) => (a.art ? a.art.files : []));
      const complete = areas.length && areas.every((a) => a.art && a.art.complete);
      const ex = printIncl ? areas.slice(1) : areas;
      const shipTxt = st.ship && st.ship.method ? ({ courier: `Courier${st.ship.emirate ? ` to ${st.ship.emirate}` : ''}`, collect: 'Collect from HAK Plus', own: 'Your own courier' }[st.ship.method] || '') : '';
      const rows = [
        ...GARMENT.map((id) => [O[id].label, vl(id, st.opt[id])]),
        ['Colours', st.colours.map((c) => vl('colour', c)).join(', ')], ['Sizes', usedSizes().join(', ')],
        ...areas.map((a, i) => [`Print area: ${a.label}`, `${aText(a)}${printIncl ? (i === 0 ? ' (included)' : ' (quoted)') : pc ? `, ${money(pc.lines[i] ? pc.lines[i].rate : 0)} per piece` : ''}`]),
        ...(pc ? [['Price per piece', `${money(unit0)} T-shirt + ${money(pc.perPiece)} printing${pc.setup ? ` + ${money(pc.setup)} setup (one-time)` : ''}`]] : []),
        ...(st.extras.length ? [[O.extras.label, st.extras.map((x) => vl('extras', x)).join(', ')]] : []),
        ...(areas.length ? [['Artwork', w.help ? 'Design help requested' : complete ? `${plural(files.length, 'file', 'files')}, not reviewed yet` : 'To follow']] : []),
        ...(w.notes && w.notes.trim() ? [['Special instructions', w.notes.trim()]] : []),
        ...(shipTxt ? [['Delivery preference', shipTxt]] : []),
      ];
      return {
        id: `cfg-${m.sku}`, sku: m.sku, colour: st.colours[0] || null, qty: q, unit: allIn,
        branding: areas.length ? { method: [...new Set(areas.map((a) => a.methodLabel))].join(', '), position: areas.map((a) => a.label).join(', ') } : null,
        packaging: 'standard',
        config: {
          v: 2, rows, moq: minQty(), printQuoted: !pc && ex.length > 0, priceList: 'public',
          price: pc ? { product: unit0 * q, printing: pc.print, setup: pc.setup, src: PP.src } : null,
          quoted: [...(pc ? [] : ex.map((a) => `Print area: ${a.label}`)), ...(!pc && areas.some((a) => a.method === 'screen') ? ['Screen setup'] : []), ...st.extras.map((x) => vl('extras', x))],
          sizes: usedSizes(), colours: st.colours.slice(), split: Object.fromEntries(cellKeys().filter((k) => st.q[k] > 0).map((k) => [k, st.q[k]])),
          areas: areas.map((a) => ({ id: a.id, label: a.label, method: a.methodLabel })),
          artwork: { file: files[0] || '', help: !!w.help }, delivery: st.ship && st.ship.method ? { method: st.ship.method, emirate: st.ship.method === 'courier' ? st.ship.emirate || '' : '' } : null,
          notes: (w.notes || '').trim(),
        },
      };
    }
    const quoteAdded = () => `${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Added to your quote basket</p><p style="margin:0">${esc(`${m.name}, ${plural(total(), 'piece', 'pieces')}`)}. Our team replies with prices and dates. Your quote basket is separate from your cart.</p>
        <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="quote.html">${icon('request_quote')}<span>View quote basket</span></a></p></div>`;
    const addQuote = (line) => { if (!CM) { HK.toast('Prototype: the quote basket is not available on this page.'); return false; } const { id, ...rest } = line; CM.cart.addQuote(rest); CM.syncBadge(); return true; };

    // --- branding popup ---------------------------------------------------------------------------------------
    const variants = () => cellKeys().filter((k) => st.q[k] > 0).map((k) => { const [colour, size] = k.split('|'); return { colour, size, qty: st.q[k] }; });
    const dlg = brandingDialog({
      opener: () => $('[data-cl-brand]'),
      canOpen: () => !problems().length,
      onClosed: (after) => {
        update();
        const t = after === 'selection' ? $('[data-cl-q]') || $('input[name="cl-colour"]') : $('[data-cl-brand]');
        if (t) { t.focus({ preventScroll: after !== 'selection' }); if (after === 'selection') t.scrollIntoView({ block: 'center' }); }
      },
      getOpts: () => ({
        m: { ...m, price: null, colours: st.colours, method: O.method.values.map((v) => v.id), moq: { branded: Q.moq }, branding: { areas: POPUP_AREAS, artwork: { routes: ['upload', 'designer'] } } },
        variants: variants(), packaging: 'standard',
        methodBlock: (areaId, mth) => methodWhy(mth),
        // Method minimums (screen from 50 pieces) follow the methods chosen here
        extraProblems: (action, c) => { const q = total(); return c.areas.filter((a) => a.method && minOf(a.method) > q).slice(0, 1).map((a) => ({ area: a.id, key: 'method', msg: `${a.label}: ${methodName(a.method)} starts at ${num(minOf(a.method))} pieces and your order has ${num(q)}. Choose another method, or change your quantities on the product page.` })); },
        areaPrice: (a, c) => {
          // D-492: the area's own printing price, per piece (+ setup), as soon as it has a method with a rate
          if (PP && !printIncl) {
            const x = c.areas.find((y) => y.id === a.id); const r = x && x.method ? areaRate(x) : null;
            if (r == null) return x && x.method ? { text: 'Quoted after artwork review', cls: 'is-quoted' } : { text: 'Priced by printing method', cls: '' };
            const su = areaSetup(x); return { text: `${money(r)} per piece${su ? ` + ${money(su)} setup` : ''}`, cls: 'is-priced' };
          }
          if (!printIncl) return { text: 'Quoted after artwork review', cls: 'is-quoted' };
          const isOn = c.areas.some((x) => x.id === a.id);
          if ((isOn && c.areas[0].id === a.id) || !c.areas.length) return { text: 'Included in the unit price', cls: 'is-included' };
          return { text: 'Extra area, quoted', cls: 'is-quoted' };
        },
        charges: (c) => {
          const q = total(); const unit = unitFor(q); const prod = unit != null ? unit * q : null; const reason = quoteReason();
          const areas = c.areas.filter((a) => a.method); const incl = printIncl && areas.length ? areas[0] : null; const extra = printIncl ? areas.slice(1) : areas;
          const pc = areas.length && prod != null ? printCalc(areas, q) : null; // D-492
          const sub = prod != null ? prod + (pc ? pc.print + pc.setup : 0) : null;
          const det = (a) => esc([a.methodLabel, ...a.options].join(' · '));
          const rows = [
            ['Product cost', prod != null ? money(prod) : 'On request', prod != null ? `${plural(q, 'piece', 'pieces')} × ${money(unit)}` : esc(reason || 'Confirmed in your quotation'), prod != null ? '' : 'is-pending'],
            ...(incl ? [[`Printing: ${esc(incl.label.toLowerCase())}`, 'Included', `${det(incl)} · in the unit price`, 'is-muted']] : []),
            ...(pc ? pc.lines.map((l) => [`Printing: ${esc(l.a.label.toLowerCase())}`, money(l.rate * q), `${det(l.a)} · ${num(q)} × ${money(l.rate)}`, '', proto(PP.src)])
              : extra.map((a) => [`Printing: ${esc(a.label.toLowerCase())}`, 'Quoted', `${det(a)}${printIncl ? ' · extra print area' : ''}`, 'is-pending'])),
            ...(pc && pc.setup ? [['Setup', money(pc.setup), 'One-time, screen printing per colour', '', proto(PP.src)]] : !pc && areas.some((a) => a.method === 'screen') ? [['Screen setup', 'Quoted', 'Per colour, after artwork review', 'is-pending']] : []),
            ...(m.handling && areas.length ? [['Handling fee', pc || m.handling.amount != null ? 'Included in printing' : printIncl ? 'Included in unit price' : 'Quoted', 'Per printing method', pc || printIncl || m.handling.amount != null ? 'is-muted' : 'is-pending']] : []),
            ...(c.areas.some((a) => a.mode !== 'same') ? [['Personalisation', 'Quoted', 'Confirmed with your artwork', 'is-pending']] : []),
            ...(st.extras.length ? [[O.extras.label, 'Quoted', esc(st.extras.map((x) => vl('extras', x)).join(', ')), 'is-pending']] : []),
            ...(c.help ? [['Design help', 'Quoted', 'Our design team confirms the fee', 'is-pending']] : []),
            ['Estimated shipping', 'At checkout', 'Calculated from your delivery address', 'is-muted'],
          ];
          const quotedN = rows.filter((r) => r[3] === 'is-pending' && r[0] !== 'Product cost').length;
          const pending = rows.some((r) => r[3] === 'is-pending');
          const label = pending ? 'Subtotal so far' : 'Estimated total';
          return {
            sub, rows, pending, quotedBranding: !pc && extra.length > 0,
            foot: [['Quantity', plural(q, 'piece', 'pieces')], [label, sub != null ? money(sub) : 'On request', 'hk-bwd__sub'],
              pc ? ['Printing', money(pc.print + pc.setup), '', 'is-muted'] : ['Included printing', incl ? esc(incl.label) : !areas.length ? 'Not set up yet' : 'None', '', 'is-muted'], ['Quoted charges', quotedN ? `${num(quotedN)} to confirm` : 'None', '', 'is-muted']],
            totalLabel: label, totalValue: sub != null ? money(sub) : 'On request',
            totalNote: sub != null ? `Before shipping. ${vatShort()}.${pc && q ? ` ${money(sub / q)} per piece with printing.` : incl ? ' Includes the included print area.' : ''} ${pending ? 'Quoted charges are confirmed by our team after artwork review.' : ''}` : esc(reason || 'Confirmed in your quotation'),
          };
        },
        reviewExtra: () => {
          const t = tierFor(Math.max(total(), Q.moq)); const e = estimate();
          const dl = (rows) => `<dl class="hk-bwd-rv__spec">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
          return `<section class="hk-bwd-rv__card" aria-label="Garment"><div class="hk-bwd-rv__chead"><p class="hk-bwd-rv__cname">Garment</p><button type="button" class="hk-link hk-link--btn" data-bw-back>${icon('edit')}<span class="hk-link__text">Edit</span></button></div>
              ${dl([...GARMENT.map((id) => [O[id].label, vl(id, st.opt[id])]), ...(O.extras ? [[O.extras.label, st.extras.length ? st.extras.map((x) => vl('extras', x)).join(', ') : 'None']] : []), ['Packaging', 'Standard']])}</section>
            <section class="hk-bwd-rv__card" aria-label="Production and delivery"><div class="hk-bwd-rv__chead"><p class="hk-bwd-rv__cname">Production and delivery</p></div>
              ${dl([['Unit price', e.unit != null ? `${money(e.unit)} for ${num(total())} pieces (${num(tierFor(total()).min)}+ band), before printing` : e.reason || 'On request'], ['Production time', t ? workDays(t.production) : 'Confirmed in your quotation'], ['Delivery', st.ship && st.ship.method ? `Chosen at checkout (your earlier choice is kept)` : 'Chosen at checkout']])}</section>`;
        },
        // D-491: mock-up is an optional next step, so it sits under Your estimate as a quiet row, not among the spec cards;
        // until every area has its artwork it says so instead of offering a request that would fail
        sideExtra: (c) => {
          if (!allow.quote) return '';
          const req = m.mockup && m.mockup.required; const ready = c.areas.length && c.areas.every((a) => a.complete);
          return `<div class="hk-bw-next${req ? ' is-required' : ''}" role="group" aria-label="Mock-up">${icon('draw')}<div class="hk-bw-next__body"><p class="hk-bw-next__title">${req ? 'Mock-up approval needed' : 'Want to see it first?'}</p>${ready
            ? `<p class="hk-bw-next__text">${req ? 'You approve a mock-up before production starts.' : 'Get a mock-up of your T-shirts with your artwork.'}</p><button type="button" class="hk-link hk-link--btn" data-bw-act="mockup"><span class="hk-link__text">Request a mock-up</span></button>`
            : `<p class="hk-bw-next__text">Upload all artwork to request a mock-up.</p>`}</div></div>`;
        },
        actions: () => {
          const can = allow.cart && !quoteReason() && unitFor(total()) != null;
          return [
            // Inline: the mock-up link under Your estimate (sideExtra); the footer keeps Back, quote and cart
            ...(allow.quote ? [{ id: 'mockup', label: 'Request mock-up', icon: 'draw', inline: true, check: 'cart' }] : []),
            ...(allow.quote ? [{ id: 'quote', label: 'Request a quote', icon: 'request_quote', variant: can ? 'secondary' : '', check: 'quote' }] : []),
            ...(can ? [{ id: 'cart', label: CM && CM.cart.find(`cfg-${m.sku}`) ? 'Update cart item' : 'Add to cart', icon: 'add_shopping_cart', check: 'cart' }] : []),
          ];
        },
        onAction: (id, c) => {
          const w = brandWs() || {}; const line = { ...cfgLine(c.areasData, w, c.areas), ...(c.areasData.length && w.proof ? { proof: w.proof } : {}) };
          if (id === 'mockup') return { html: `${icon('draw')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Mock-up request prepared</p><p style="margin:0">${esc(`${m.name}, ${plural(total(), 'piece', 'pieces')}`)} with ${w.help ? 'design help' : 'your artwork'}. Prototype: the request was not sent.</p></div>` };
          if (id === 'quote') return addQuote(line) ? { html: quoteAdded() } : {};
          if (CM) { if (CM.cart.find(line.id)) CM.cart.update(line.id, line); else { const cart = CM.cart.load(); line.vatIncl = CM.vatIncl(); cart.lines.push(line); CM.cart.save(cart); CM.cart.tell(line, 'lines'); } CM.syncBadge(); }
          return { html: `${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Added to your cart</p><p style="margin:0">${esc(`${m.name}, ${plural(total(), 'piece', 'pieces')}, ${plural(c.areasData.length, 'print area', 'print areas')}`)}. Delivery is chosen at checkout.</p>
              <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="checkout.html">${icon('lock')}<span>Go to checkout</span></a><a class="hk-btn hk-btn--secondary hk-btn--sm" href="cart.html"><span>View cart</span></a></p></div>` };
        },
      }),
    });

    // --- events -----------------------------------------------------------------------------------------------
    form.addEventListener('click', (e) => {
      const tg = e.target.closest('[data-cl-toggle]'); if (tg) { clToggle(tg.closest('[data-cl-grp]')); return; }
      const fd = e.target.closest('[data-cl-fold]');
      if (fd) { const c = fd.dataset.clFold; if (collapsed.has(c)) collapsed.delete(c); else collapsed.add(c); update(); const b = $(`[data-cl-card="${c}"] [data-cl-fold="${c}"]${fd.classList.contains('hk-cl-ccard__chev') ? '.hk-cl-ccard__chev' : ':not(.hk-cl-ccard__chev)'}`); if (b) b.focus(); return; }
      if (e.target.closest('[data-cl-foldall]')) { const all = st.colours.every((c) => collapsed.has(c)); st.colours.forEach((c) => (all ? collapsed.delete(c) : collapsed.add(c))); update(); $('[data-cl-foldall]').focus(); return; }
      const rm = e.target.closest('[data-cl-remove]');
      if (rm) {
        // Removing a colour keeps its quantities (not counted) until it is chosen again
        const c = rm.dataset.clRemove; st.colours = st.colours.filter((x) => x !== c); const inp = $(`input[name="cl-colour"][value="${c}"]`); if (inp) inp.checked = false;
        update(); $('[data-pdp-live]').textContent = `${vl('colour', c)} removed. Its quantities are kept if you choose it again.`; if (inp) inp.focus(); return;
      }
      const cp = e.target.closest('[data-cl-copy]');
      if (cp) {
        const c = cp.dataset.clCopy; const others = st.colours.filter((x) => x !== c);
        others.forEach((o) => SIZE_ORDER.forEach((z) => { const v = st.q[`${c}|${z}`] || 0; if (v && !blockedBy('sizes', z).length) st.q[`${o}|${z}`] = v; else delete st.q[`${o}|${z}`]; }));
        paintCards(true); update();
        const msg = `${vl('colour', c)} quantities copied to ${others.map((o) => vl('colour', o)).join(' and ')}.`; $('[data-pdp-live]').textContent = msg; HK.toast(msg);
        const b = $(`[data-cl-copy="${c}"]`); if (b) b.focus(); return;
      }
      if (e.target.closest('[data-cl-brand]')) { if (showErrors()) dlg.open(true); return; }
      const qb = e.target.closest('[data-cl-quote]');
      if (qb) {
        if (!showErrors()) return;
        // With or without branding: the printed areas set up so far travel with the request
        const w = brandWs() || {};
        const areas = brandAreas().map((a) => ({ ...a, art: null }));
        if (addQuote({ ...cfgLine(areas, w), ...(areas.length && w.proof ? { proof: w.proof } : {}) })) { const b = $('[data-cl-added]'); b.hidden = false; b.innerHTML = quoteAdded(); b.focus(); }
      }
    });
    form.addEventListener('change', (e) => {
      const t = e.target; const n = t.name || '';
      if (n.startsWith('cl-') && GARMENT.includes(n.slice(3))) st.opt[n.slice(3)] = t.value;
      else if (n === 'cl-colour') st.colours = O.colour.values.map((v) => v.id).filter((id) => $(`input[name="cl-colour"][value="${id}"]`).checked);
      else if (n === 'cl-extras') st.extras = O.extras.values.map((v) => v.id).filter((id) => $(`input[name="cl-extras"][value="${id}"]`).checked);
      else return;
      update();
    });
    form.addEventListener('input', (e) => {
      const i = e.target.closest('[data-cl-q]'); if (!i) return;
      const raw = String(i.value).trim(); const v = raw === '' ? 0 : Math.round(Number(raw));
      if (!Number.isFinite(v) || v < 0) { i.value = st.q[i.dataset.clQ] || ''; $('[data-pdp-live]').textContent = 'Enter a whole number of 0 or more.'; return; }
      if (v) st.q[i.dataset.clQ] = v; else delete st.q[i.dataset.clQ];
      update();
    });
    form.addEventListener('keydown', (e) => { if (e.target.matches && e.target.matches('[data-cl-q]')) { if (['-', '+', 'e', 'E', '.', ','].includes(e.key) || e.key === 'Enter') e.preventDefault(); } });
    form.addEventListener('submit', (e) => e.preventDefault());
    update();
    if (CM) CM.protoPanel({ actions: true });
    dlg.resume();
  }

  /* =====================================================================
     Template 4: CraftLine Type A, guided enquiry (D-413; tech scope V1.0.4 p46-48)
     Made-to-order products priced by the sales team: the physical build from predefined options, quantity, one
     printing method on one position, one artwork, and free-text requirements, sent as a Request for Quote. No price
     is calculated or shown. D-488: compact groups instead of steps; print sides, logo patch, printing and artwork
     in the shared branding popup (brandingDialog); unbranded requests stay possible; the request goes to the quote basket (HK.commerce) and on to quote.html.
     ===================================================================== */
  function renderEnquiry(m) {
    const CM = HK.commerce || null;
    const allow = CM ? CM.permissions(m) : { cart: false, quote: true };
    const BUILD = arr(m.build);
    const Q = m.quantity || { moq: null, step: 1 };
    const moq = Math.max(1, Number(Q.moq) || 1);
    const qStep = Math.max(1, Number(Q.step) || 1);
    const qMax = Number(Q.max) || 1000000;
    const P = m.printing && m.printing.area ? m.printing : null;
    const ROUTES = arr((m.artwork && m.artwork.routes) || ['upload']);
    const canHelp = ROUTES.includes('designer');
    const designFee = m.artwork ? m.artwork.designFee : null;
    const NMAX = (m.notes && m.notes.max) || 1000;
    const methodName = (id) => (D.methods[id] || { label: (C.labels.method || {})[id] || id }).label;
    const cLabel = (c) => (C.colours[c] ? C.colours[c].label : c);
    const opt = (id) => BUILD.find((o) => o.id === id);
    const valLabel = (o, v) => (o.type === 'colour' ? cLabel(v) : ((o.values.find((x) => x.id === v) || {}).label || v));

    // Saved state (this tab): returning from the quote basket (Edit) restores the request
    const store = session.get(`hk-pdp-${m.sku}`, {});
    const st = { opt: {}, qty: Number.isInteger(store.qty) && store.qty > 0 ? store.qty : null, method: '', artwork: { file: '', help: false }, notes: typeof store.notes === 'string' ? store.notes.slice(0, NMAX) : '' };
    BUILD.forEach((o) => {
      const ids = o.type === 'colour' ? o.values : o.values.map((v) => v.id);
      const sv = store.opt && store.opt[o.id];
      if (o.type === 'multi') st.opt[o.id] = arr(sv).filter((v) => ids.includes(v));
      else st.opt[o.id] = ids.includes(sv) ? sv : o.type === 'fixed' ? ids[0] : (o.def && ids.includes(o.def) ? o.def : '');
    });
    if (P && P.area.methods.includes(store.method)) st.method = store.method;
    if (store.artwork) st.artwork = { file: store.artwork.file || '', help: !!store.artwork.help };
    // D-488: print sides, the logo patch, printing and artwork are set up in the shared branding popup (two areas:
    // the strap, with its print sides, and the logo patch, whose "method" is woven or PVC). Off = no patch.
    const BKEY = `hk-brand-${m.sku}`;
    const SIDES = opt('sides'); const PATCH = opt('patch');
    const POPUP_AREAS = [
      ...(P ? [{ id: P.area.id, label: P.area.label, pic: 'lanyard-strap', methods: P.area.methods, src: P.src, options: SIDES ? [{ id: 'sides', label: SIDES.label, values: SIDES.values.map((v) => ({ id: v.id, label: v.label, hint: v.hint })), def: SIDES.def }] : [] }] : []),
      ...(PATCH ? [{ id: 'patch', label: 'Logo patch', pic: 'lanyard-patch', methodTitle: 'Patch type', switchLabel: 'Add a logo patch', methods: PATCH.values.filter((v) => !v.none).map((v) => v.id), src: PATCH.src }] : []),
    ];
    // A request started before D-488 (method, sides and patch chosen on the page) opens the popup with those choices
    if (P && !session.get(BKEY, null) && store.opt && (store.method || (store.opt.patch && store.opt.patch !== 'none'))) {
      session.set(BKEY, { active: P.area.id, notes: '', help: !!(store.artwork && store.artwork.help), areas: {
        [P.area.id]: { on: !!store.method, method: store.method || '', opt: { sides: store.opt.sides || (SIDES && SIDES.def) || '' } },
        patch: { on: !!store.opt.patch && store.opt.patch !== 'none', method: store.opt.patch && store.opt.patch !== 'none' ? store.opt.patch : '' } } });
    }
    const brandWs = () => session.get(BKEY, null);
    const wsAreas = (w) => (!w || !w.areas ? [] : POPUP_AREAS.filter((a) => w.areas[a.id] && w.areas[a.id].on && a.methods.includes(w.areas[a.id].method)).map((a) => {
      const x = w.areas[a.id];
      return { id: a.id, label: a.label, methodLabel: methodName(x.method), options: arr(a.options).map((o) => (o.values.find((v) => String(v.id) === String((x.opt || {})[o.id])) || {}).label).filter(Boolean) };
    }));
    const wsFiles = (w) => (!w || !w.areas ? [] : POPUP_AREAS.map((a) => w.areas[a.id]).filter((x) => x && x.on).flatMap((x) => { const fl = x.files || {}; return [...arr(fl.same), ...arr(fl.multiple), ...Object.values(fl.colour || {}), ...arr(fl.groups), ...arr(fl.piece)].filter((r) => r && r.name).map((r) => r.name); }));
    const areaLine = (a) => [a.methodLabel, ...a.options].join(', ');
    const artText = (w, areas) => (!areas.length ? '' : w && w.help ? 'Design help requested' : wsFiles(w).length ? `${plural(wsFiles(w).length, 'file', 'files')}, not reviewed yet` : 'To follow');
    let tried = false; let busy = false;
    const save = () => session.set(`hk-pdp-${m.sku}`, { opt: st.opt, qty: st.qty, method: st.method, artwork: st.artwork, notes: st.notes });

    /* ---- Markup ---- */
    // D-459: picture of an option value: its photo, a "none" mark, or a labelled placeholder until HAK supplies the photo
    const photoHTML = (v, cls) => (v.img ? `<span class="${cls}"${proto(v.imgSrc)}><img src="${esc(v.img)}" alt="" loading="lazy" decoding="async"></span>`
      : v.none ? `<span class="${cls} is-none">${icon('block')}</span>`
      : `<span class="${cls} is-empty" data-proto>${icon('image')}<span>Photo to follow</span></span>`);
    const errNote = (key, text) => `<p class="hk-opt-group__note hk-opt-group__note--error" data-enq-err="${key}" hidden>${icon('error')}<span>${esc(text)}</span></p>`;
    const groupHTML = (o) => {
      if (o.type === 'fixed') return `<p class="hk-buy-var__single"${proto(o.src)}><span>${esc(o.label)}: <strong>${esc(o.values[0].label)}</strong></span></p>`;
      if (o.type === 'colour') return `<fieldset class="hk-opt-group hk-buy-var" id="enq-${o.id}" tabindex="-1">
          <legend class="hk-opt-group__label">${esc(o.label)}: <span class="hk-opt-group__value" data-enq-value="${o.id}">${st.opt[o.id] ? esc(cLabel(st.opt[o.id])) : 'not selected'}</span></legend>
          ${HK.swatchesHTML(o.values.map((c) => ({ value: c, label: cLabel(c), hex: C.colours[c].hex })), { size: 'lg', label: o.label, selected: st.opt[o.id] || null, attrs: `data-hk-bound="1" data-enq-swatches="${o.id}"` })}
          ${errNote(o.id, `Choose a ${o.label.toLowerCase()}.`)}</fieldset>`;
      if (o.type === 'multi') return `<fieldset class="hk-opt-group" id="enq-${o.id}"${proto(o.src)}>
          <legend class="hk-opt-group__label">${esc(o.label)} <span class="hk-label__opt">(optional)</span></legend>
          ${o.photos ? `<div class="hk-opts hk-opts--photos">${o.values.map((v) => `<label class="hk-opt hk-opt--photo"><input type="checkbox" name="enq-${o.id}" value="${v.id}" data-hk-bound="1"${st.opt[o.id].includes(v.id) ? ' checked' : ''}><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check_circle</span>${photoHTML(v, 'hk-opt__photo')}<span class="hk-opt__label">${esc(v.label)}</span>${v.hint ? `<span class="hk-opt__hint">${esc(v.hint)}</span>` : ''}</label>`).join('')}</div>` : `<ul class="hk-addons" role="list">${o.values.map((v) => `<li class="hk-addon"><label class="hk-check"><input type="checkbox" name="enq-${o.id}" value="${v.id}" data-hk-bound="1"${st.opt[o.id].includes(v.id) ? ' checked' : ''}><span>${esc(v.label)}</span></label>${v.hint ? `<p class="hk-addon__desc">${esc(v.hint)}</p>` : ''}</li>`).join('')}</ul>`}
          ${o.values.some((v) => v.needs) ? `<p class="hk-opt-group__help" data-enq-rule="${o.id}" role="status"></p>` : ''}
          <p class="hk-opt-group__help">${esc(o.help || (o.photos ? 'Choose any that you need. Priced in your quotation.' : 'Priced in your quotation.'))}</p></fieldset>`;
      return `<fieldset class="hk-opt-group" id="enq-${o.id}" tabindex="-1"${proto(o.src)}>
          <legend class="hk-opt-group__label">${esc(o.label)}: <span class="hk-opt-group__value" data-enq-value="${o.id}">${st.opt[o.id] ? esc(valLabel(o, st.opt[o.id])) : 'not selected'}</span></legend>
          <div class="hk-opts${o.photos ? ' hk-opts--photos' : ''}">${o.values.map((v) => `<label class="hk-opt${o.photos ? ' hk-opt--photo' : ''}"><input type="radio" name="enq-${o.id}" value="${v.id}" data-hk-bound="1"${st.opt[o.id] === v.id ? ' checked' : ''}><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">${o.photos ? 'check_circle' : 'check'}</span>${o.photos ? photoHTML(v, 'hk-opt__photo') : ''}<span class="hk-opt__label">${esc(v.label)}</span></label>`).join('')}</div>
          ${o.values.some((v) => v.hint) ? `<p class="hk-opt-group__help" data-enq-hint="${o.id}"></p>` : ''}
          ${o.values.some((v) => v.needs) ? `<p class="hk-opt-group__help" data-enq-rule="${o.id}" role="status"></p>` : ''}
          ${errNote(o.id, `Choose the ${o.label.toLowerCase()}.`)}</fieldset>`;
    };
    // D-488: compact groups instead of steps (brief: specifications, attachments and accessories, packaging and sample)
    const GROUPS = [['spec', 'Lanyard specifications', ['material', 'width', 'length', 'colour']], ['attach', 'Attachments and accessories', ['attachment', 'safety', 'accessories']], ['pack', 'Packaging and sample', ['packaging', 'sample']]];
    const onPage = BUILD.filter((o) => o.stage !== 3);
    const grouped = GROUPS.map(([gid, t, ids]) => [gid, t, onPage.filter((o) => ids.includes(o.id))]).filter((g) => g[2].length);
    const loose = onPage.filter((o) => !GROUPS.some((g) => g[2].includes(o.id)));
    if (loose.length && grouped.length) grouped[0][2].push(...loose);
    const groupBody = (os) => `<div class="hk-cl-grp__body">${os.map(groupHTML).join('')}</div>`;
    const qtyBody = `<div class="hk-opt-group" role="group" aria-labelledby="enq-qty-label">
        <div class="hk-opt-group__head"><label class="hk-opt-group__label" id="enq-qty-label" for="enq-qty">Quantity</label></div>
        <div class="hk-qty"><div class="hk-stepper"><button type="button" class="hk-stepper__btn" data-enq-qty-step="-1" aria-label="Decrease quantity">${icon('remove')}</button><input class="hk-stepper__input" id="enq-qty" type="number" inputmode="numeric" min="${moq}" max="${qMax}" step="${qStep}" value="${st.qty || ''}" placeholder="${moq > 1 ? num(moq) : ''}" aria-describedby="enq-qty-help enq-qty-err" required><button type="button" class="hk-stepper__btn" data-enq-qty-step="1" aria-label="Increase quantity">${icon('add')}</button></div><span class="hk-qty__moq">pieces</span></div>
        <p class="hk-opt-group__help" id="enq-qty-help"${proto(Q.src)}>${Q.moq ? `Minimum ${plural(moq, 'piece', 'pieces')}${qStep > 1 ? `, in steps of ${num(qStep)}` : ''}.` : 'Enter the number of lanyards you need. The minimum order quantity is confirmed in your quotation.'}</p>
        <p class="hk-opt-group__note hk-opt-group__note--error" id="enq-qty-err" data-enq-err="qty" role="alert" hidden>${icon('error')}<span data-enq-qty-err></span></p>
      </div>`;
    const notesBody = `<div class="hk-field" style="margin:0"><label class="hk-label" for="enq-notes">Describe your requirements <span class="hk-label__opt">(optional)</span></label><p class="hk-help" id="enq-notes-help" style="margin:0 0 var(--hk-space-2)">Custom length, printing details (text, logo, colours, back artwork), quantities per design, deadline, references, and anything the options above do not cover. Our sales team prices your request from this.</p><textarea class="hk-textarea hk-textarea--grow" id="enq-notes" rows="4" maxlength="${NMAX}" aria-describedby="enq-notes-help enq-notes-count" placeholder="For example: 500 pieces, logo on both sides in 2 colours, needed by 20 January.">${esc(st.notes)}</textarea><p class="hk-help" id="enq-notes-count" data-enq-notes-count></p></div>`;
    const slot = $('[data-pdp-slot]');
    slot.innerHTML = shellHTML(m, m.stock || 'mto', priceBlock({ request: true, cond: 'Made to order. Your salesperson prices your requirements in a quotation, with or without your logo.' }), `
            <form class="hk-buy hk-buy--unified hk-buy--craft" data-enq novalidate aria-labelledby="enq-title">
              <section class="hk-buy-sel" aria-labelledby="enq-title">
                <div class="hk-buy-sel__head"><h2 class="hk-buy-sel__title" id="enq-title">Your requirements</h2><p class="hk-buy-sel__lead">Choose your lanyard and how many you need. Add your logo with Add branding, or request a quote without branding.</p></div>
                <div class="hk-cl-groups">
                  ${grouped.map(([gid, t, os], i) => clGroup(gid, t, groupBody(os), i < 2)).join('')}
                  ${clGroup('qty', 'Quantity', `<div class="hk-cl-grp__body">${qtyBody}</div>`, true)}
                </div>
                <div class="hk-cl-notes">${notesBody}</div>
              </section>
              <section class="hk-order-sum hk-order-sum--estimate" id="enq-summary" aria-labelledby="enq-sum-title" tabindex="-1">
                <h3 class="hk-cost__title" id="enq-sum-title">Your request</h3>
                <div class="hk-cost hk-cost--flat" data-enq-cost></div>
                <div class="hk-alert hk-alert--warning" role="alert" data-enq-alert hidden tabindex="-1"></div>
                <p class="hk-buy__ready" data-enq-ready></p>
                <div class="hk-pdp-actions hk-pdp-actions--unified" data-enq-actions></div>
                <p class="hk-order__reason" data-enq-reason hidden></p>
              </section>
              ${HK.assistHTML ? HK.assistHTML({ cls: 'hk-pdp-assist', pose: 'mr-portrait', title: 'Not sure what to choose?', text: 'Our team can suggest the right lanyard, attachment and printing for your event or office.', cta: 'Chat with our team', message: `Hello HAK Plus, I'd like help with ${m.name} (${m.sku}).` }) : ''}
            </form>
            <p class="sr-only" role="status" aria-live="polite" data-pdp-live></p>`);
    Gallery($('[data-pdp-gallery]'), m.gallery, { name: m.name, badge: m.badge, eco: m.eco });
    placeInfo(m);
    bindTools($('.hk-pdp-utils'), m);
    const form = $('[data-enq]');
    const qtyIn = $('#enq-qty');
    const notesIn = $('#enq-notes');

    /* ---- Branding popup (D-488): the shared popup with the lanyard's areas; no amounts anywhere ---- */
    const dlg = brandingDialog({
      opener: () => $('[data-enq-brand]'),
      canOpen: () => !missing().length,
      onClosed: (after) => { update(); paintActions(); const t = after === 'selection' ? $('[data-cl-grp] input:not([disabled])') : $('[data-enq-brand]'); if (t) { t.focus({ preventScroll: after !== 'selection' }); if (after === 'selection') t.scrollIntoView({ block: 'center' }); } },
      getOpts: () => {
        const qn = Number(qtyIn.value) || 0;
        return {
          m: { ...m, price: null, colours: st.opt.colour ? [st.opt.colour] : [], method: POPUP_AREAS.flatMap((a) => a.methods), moq: null, branding: { areas: POPUP_AREAS, artwork: m.artwork } },
          variants: [{ colour: st.opt.colour || null, size: null, qty: qn }], packaging: 'standard', artOptional: true,
          areaPrice: () => ({ text: 'Priced in your quotation', cls: 'is-quoted' }),
          charges: (c) => {
            const areas = c.areas.filter((a) => a.method);
            const rows = [
              ['Lanyards', 'On request', `${plural(qn, 'piece', 'pieces')} · priced by our sales team`, 'is-pending'],
              ...areas.map((a) => [`Branding: ${esc(a.label.toLowerCase())}`, 'In your quotation', esc([a.methodLabel, ...a.options].join(' · ')), 'is-pending']),
              ...(c.help ? [['Design help', 'In your quotation', 'Our design team confirms the fee', 'is-pending']] : []),
            ];
            return { sub: null, rows, pending: true,
              foot: [['Quantity', plural(qn, 'piece', 'pieces')], ['Price', 'On request', 'hk-bwd__sub'], ['Quote request', !c.areas.length ? 'Without branding' : areas.length === c.areas.length ? 'Branding ready to review' : 'Printing method to choose', '', 'is-muted']],
              totalLabel: 'Price', totalValue: 'On request', totalNote: 'Your salesperson prices your lanyards and branding in a quotation, with a proof.' };
          },
          reviewExtra: () => {
            const items = [...onPage.filter((o) => o.type !== 'multi' && st.opt[o.id]).map((o) => [o.label, valLabel(o, st.opt[o.id])]), ...onPage.filter((o) => o.type === 'multi').map((o) => [o.short || o.label, multiText(o)]), ['Your requirements', st.notes.trim() || 'None added']];
            return `<section class="hk-bwd-rv__card" aria-label="Your lanyard"><div class="hk-bwd-rv__chead"><p class="hk-bwd-rv__cname">Your lanyard</p><button type="button" class="hk-link hk-link--btn" data-bw-back>${icon('edit')}<span class="hk-link__text">Edit</span></button></div>
              <dl class="hk-bwd-rv__spec">${items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>`;
          },
          actions: () => (allow.quote ? [{ id: 'quote', label: 'Request a quote', icon: 'request_quote', check: 'quote' }] : []),
          onAction: (id, c) => { send(null, c); return {}; },
        };
      },
    });

    /* ---- Validation and state ---- */
    const qtyError = () => {
      const raw = qtyIn.value.trim();
      if (!raw) return 'Enter a quantity.';
      const q = Number(raw);
      if (!Number.isInteger(q) || q < 1) return 'Enter a whole number of pieces.';
      if (q < moq) return `The minimum is ${plural(moq, 'piece', 'pieces')}.`;
      if (q > qMax) return `For more than ${num(qMax)} pieces, contact our sales team.`;
      if ((q - moq) % qStep) return `Order in steps of ${num(qStep)} pieces.`;
      return '';
    };
    const missing = () => {
      const out = [];
      BUILD.filter((o) => !o.optional && o.type !== 'fixed' && !st.opt[o.id]).forEach((o) => out.push({ key: o.id, stage: 1, msg: `Choose the ${o.label.toLowerCase()}.`, href: `#enq-${o.id}` }));
      const qe = qtyError(); if (qe) out.push({ key: 'qty', stage: 2, msg: qe, href: '#enq-qty' });
      return out;
    };
    const ownRow = (o) => o.type === 'multi' || o.row || o.stage === 3;
    const buildText = () => BUILD.filter((o) => o.type !== 'colour' && !ownRow(o) && st.opt[o.id]).map((o) => valLabel(o, st.opt[o.id])).join(' · ');
    const multiText = (o) => (st.opt[o.id].length ? st.opt[o.id].map((v) => valLabel(o, v)).join(', ') : 'None');
    // D-445: dependency rules (tech scope p47): a value with needs is only offered with those choices; a choice that
    // stops fitting is cleared and the group says why. Disabled values stay visible so the customer sees what exists.
    const allowed = (v) => !v.needs || Object.entries(v.needs).every(([k, ids]) => ids.includes(st.opt[k]));
    const needText = (v) => Object.entries(v.needs || {}).map(([k, ids]) => `${ids.map((x) => valLabel(opt(k), x)).join(' or ')} ${opt(k).label.toLowerCase()}`).join(' and ');
    const cleared = {};
    function applyRules(silent) {
      BUILD.forEach((o) => {
        if (!o.values || !o.values.some((v) => v.needs)) return;
        if (o.type === 'multi') {
          const drop = st.opt[o.id].filter((id) => !allowed(o.values.find((v) => v.id === id)));
          if (drop.length) { st.opt[o.id] = st.opt[o.id].filter((id) => !drop.includes(id)); cleared[o.id] = drop; }
        } else if (st.opt[o.id] && !allowed(o.values.find((v) => v.id === st.opt[o.id]))) { cleared[o.id] = [st.opt[o.id]]; st.opt[o.id] = ''; }
        o.values.forEach((v) => {
          const inp = form.querySelector(`input[name="enq-${o.id}"][value="${v.id}"]`); if (!inp) return;
          const ok = allowed(v); inp.disabled = !ok; inp.checked = o.type === 'multi' ? st.opt[o.id].includes(v.id) : st.opt[o.id] === v.id;
          const lab = inp.closest('label'); if (lab) lab.classList.toggle('is-unavailable', !ok);
        });
        const note = $(`[data-enq-rule="${o.id}"]`);
        if (note) {
          const off = o.values.filter((v) => !allowed(v));
          const was = silent ? [] : (cleared[o.id] || []).map((id) => o.values.find((v) => v.id === id));
          note.textContent = was.length ? was.map((v) => `${v.label} removed: it is only available with the ${needText(v)}.`).join(' ') : off.map((v) => `${v.label} is only available with the ${needText(v)}.`).join(' ');
          note.hidden = !note.textContent;
          delete cleared[o.id];
        }
      });
    }
    function update() {
      const miss = missing();
      const q = Number(qtyIn.value);
      // Group values and inline errors (shown once the customer has tried to send, or for a typed quantity)
      BUILD.forEach((o) => {
        const v = $(`[data-enq-value="${o.id}"]`); if (v) v.textContent = st.opt[o.id] ? valLabel(o, st.opt[o.id]) : 'not selected';
        // Option descriptions under the choices: the chosen one, or every one before a choice
        const h = $(`[data-enq-hint="${o.id}"]`);
        if (h) { const cur = o.values.find((x) => x.id === st.opt[o.id]); h.textContent = cur ? cur.hint || '' : o.values.filter((x) => x.hint).map((x) => `${x.label}: ${x.hint.charAt(0).toLowerCase()}${x.hint.slice(1)}.`).join(' '); }
        const e = $(`[data-enq-err="${o.id}"]`); if (e) e.hidden = !(tried && miss.some((x) => x.key === o.id));
      });
      const qe = qtyError(); const showQ = !!qe && (tried || qtyIn.value.trim() !== '');
      $('[data-enq-err="qty"]').hidden = !showQ; $('[data-enq-qty-err]').textContent = qe; qtyIn.setAttribute('aria-invalid', String(showQ));
      $('[data-enq-notes-count]').textContent = `${num(notesIn.value.length)} of ${num(NMAX)} characters`;
      // Group summaries and statuses (neutral until the customer tries to send)
      grouped.forEach(([gid, , os]) => {
        const txt = os.filter((o) => (o.type === 'multi' ? st.opt[o.id].length : st.opt[o.id])).map((o) => (o.type === 'multi' ? multiText(o) : valLabel(o, st.opt[o.id]))).join(' · ');
        $(`[data-cl-sum="${gid}"]`).textContent = txt || 'Not chosen yet';
        const bad = miss.filter((x) => os.some((o) => o.id === x.key));
        clStatus($(`[data-cl-status="${gid}"]`), bad.length ? (tried ? { cls: 'is-error', icon: 'error', text: 'Needs attention' } : { text: 'Required' }) : { cls: 'is-selected', icon: 'check_circle', text: 'Chosen' });
        $(`[data-cl-grp="${gid}"]`).classList.toggle('is-error', tried && !!bad.length);
      });
      $('[data-cl-sum="qty"]').textContent = !qe ? plural(q, 'lanyard', 'lanyards') : 'Not set';
      clStatus($('[data-cl-status="qty"]'), !qe ? { cls: 'is-selected', icon: 'check_circle', text: 'Chosen' } : tried ? { cls: 'is-error', icon: 'error', text: 'Needs attention' } : { text: 'Required' });
      $('[data-cl-grp="qty"]').classList.toggle('is-error', tried && !!qe);
      const bw = brandWs(); const bAreas = wsAreas(bw);
      // Your request: the selections, never a price or a total
      const colour = st.opt.colour;
      $('[data-enq-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${costRows([
        ['Lanyard', esc(buildText()) || '—', '', buildText() ? 'is-text' : 'is-muted'],
        ['Strap colour', colour ? esc(cLabel(colour)) : 'Not selected', '', colour ? 'is-text' : 'is-muted'],
        ...BUILD.filter((o) => ownRow(o) && o.stage !== 3).map((o) => { const v = o.type === 'multi' ? multiText(o) : st.opt[o.id] ? valLabel(o, st.opt[o.id]) : ''; return [o.short || o.label, v ? esc(v) : 'Not selected', '', v && v !== 'None' ? 'is-text' : 'is-muted']; }),
        ['Quantity', !qe ? `${num(q)} pieces` : '—', '', qe ? 'is-muted' : ''],
        ...(bAreas.length ? bAreas.map((a) => [`Branding: ${esc(a.label.toLowerCase())}`, esc(areaLine(a)), '', 'is-text']) : [['Branding', 'Not added', 'Add branding, or describe it in your requirements', 'is-muted']]),
        ...(bAreas.length ? [['Artwork', esc(artText(bw, bAreas)), '', 'is-text']] : []),
        ...(st.notes.trim() ? [['Your requirements', 'Included']] : []),
        ['Price', 'On request', 'Quoted by our sales team', 'is-quoted'],
      ])}</dl>`;
      const n = miss.length;
      $('[data-enq-ready]').innerHTML = n ? `${icon('pending')}<span>${n === 1 ? '1 required detail remaining' : `${n} required details remaining`}</span>` : `${icon('check_circle')}<span>Ready to send for a quotation</span>`;
      $('[data-enq-ready]').classList.toggle('is-ready', !n);
      if (tried && !n) $('[data-enq-alert]').hidden = true;
      save();
    }

    /* ---- Actions: Request a quote only (product permission), orange as the page's conversion ---- */
    // D-488: Add branding opens the shared popup; Request a quote sends the request with or without branding
    const paintActions = () => {
      const branded = wsAreas(brandWs()).length > 0; const box = $('[data-enq-actions]');
      box.innerHTML = allow.quote ? `<button type="button" class="hk-btn hk-btn--lg" data-enq-brand>${icon('approval')}<span data-label>${branded ? 'Edit branding' : 'Add branding'}</span></button><button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-enq-quote>${icon('request_quote')}<span data-label>Request a quote</span></button>` : '';
      box.style.setProperty('--acts', allow.quote ? '2' : '0'); box.hidden = !allow.quote;
    };
    paintActions();
    if (!allow.quote) { const r = $('[data-enq-reason]'); r.hidden = false; r.innerHTML = `This product can’t be requested online at the moment. <a class="hk-link" href="${esc(HK.waHref ? HK.waHref(`Hello HAK Plus, I'd like a quotation for ${m.name} (${m.sku}).`) : '#')}" target="_blank" rel="noopener"><span class="hk-link__text">Contact our sales team</span><span class="sr-only"> on WhatsApp (opens in a new tab)</span></a>.`; }

    function blockIfMissing() {
      tried = true; update();
      const miss = missing();
      if (miss.length) {
        const al = $('[data-enq-alert]');
        al.hidden = false;
        al.innerHTML = `${icon('error')}<div><p style="margin:0">${miss.length === 1 ? 'One detail is needed' : `${miss.length} details are needed`} before we can prepare your quotation:</p><ul class="hk-buy__missing">${miss.map((x) => `<li><a class="hk-link" href="${x.href}" data-enq-goto="${x.href}"><span class="hk-link__text">${esc(x.msg)}</span></a></li>`).join('')}</ul></div>`;
        const first = $(miss[0].href); const grp = first && first.closest('[data-cl-grp]'); if (grp) clToggle(grp, true); if (first) { first.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); (first.matches('input') ? first : $('input, button', first) || first).focus({ preventScroll: true }); }
        $('[data-pdp-live]').textContent = `${miss.length} required ${miss.length === 1 ? 'detail is' : 'details are'} missing.`;
        return true;
      }
      return false;
    }
    // fromPopup: the popup's state (its print areas with their artwork); else the stored popup state, if any
    function send(btn, fromPopup) {
      if (busy || blockIfMissing()) return;
      if (!CM) { HK.toast('Prototype: the quote basket is not available on this page.'); return; }
      busy = true; if (btn) { HK.setLoading(btn, true); btn.disabled = true; }
      const bw = brandWs() || {}; const pa = fromPopup ? fromPopup.areasData : null;
      const areas = pa ? pa.map((a) => ({ id: a.id, label: a.label, methodLabel: a.methodLabel, options: arr(a.options) })) : wsAreas(bw);
      const files = pa ? pa.flatMap((a) => a.art.files) : wsFiles(bw);
      const art = !areas.length ? '' : bw.help ? 'Design help requested' : files.length ? `${plural(files.length, 'file', 'files')}, not reviewed yet` : 'To follow';
      const rows = [
        ...BUILD.filter((o) => o.stage !== 3 && o.type !== 'multi' && st.opt[o.id]).map((o) => [o.label, valLabel(o, st.opt[o.id])]),
        ...BUILD.filter((o) => o.stage !== 3 && o.type === 'multi').map((o) => [o.label, multiText(o)]),
        ...(areas.length ? areas.map((a) => [`Branding: ${a.label}`, areaLine(a)]) : [['Branding', 'Without branding']]),
        ...(areas.length ? [['Artwork', art]] : []),
        ...(areas.length && bw.notes && bw.notes.trim() ? [['Branding instructions', bw.notes.trim()]] : []),
        ...(st.notes.trim() ? [['Special instructions', st.notes.trim()]] : []),
      ];
      const line = {
        sku: m.sku, colour: st.opt.colour || null, qty: Number(qtyIn.value), packaging: 'standard', ...(areas.length && bw.proof ? { proof: bw.proof } : {}),
        branding: areas.length ? { method: areas.map((a) => `${a.label}: ${areaLine(a)}`).join('; '), position: areas.map((a) => a.label).join(', ') } : null,
        config: { v: 2, kind: 'enquiry', rows, areas: areas.map((a) => a.label), artwork: { file: files[0] || '', help: !!(areas.length && bw.help), later: !!areas.length && !files.length && !bw.help }, notes: st.notes.trim(), quoted: [] },
      };
      // One request per product in the basket: sending again (after Edit) updates it in place
      setTimeout(() => {
        const c = CM.cart.load();
        const i = c.quotes.findIndex((l) => l.sku === m.sku && l.config && l.config.kind === 'enquiry');
        let id;
        if (i >= 0) { id = c.quotes[i].id; c.quotes[i] = { ...line, id }; CM.cart.save(c); } else id = CM.cart.addQuote(line).id;
        location.href = `quote.html?added=${encodeURIComponent(id)}`;
      }, 400);
    }

    /* ---- Events ---- */
    form.addEventListener('click', (e) => {
      const tg = e.target.closest('[data-cl-toggle]'); if (tg) { clToggle(tg.closest('[data-cl-grp]')); return; }
      if (e.target.closest('[data-enq-brand]')) { if (!blockIfMissing()) dlg.open(true); return; }
      const sw = e.target.closest('[data-enq-swatches] .hk-swatch');
      if (sw) {
        const g = sw.closest('[data-enq-swatches]'); st.opt[g.dataset.enqSwatches] = sw.dataset.colour;
        $$('.hk-swatch', g).forEach((b) => { b.setAttribute('aria-checked', String(b === sw)); b.tabIndex = b === sw ? 0 : -1; });
        update(); return;
      }
      const stp = e.target.closest('[data-enq-qty-step]');
      if (stp) { const cur = Number(qtyIn.value) || 0; const nx = Math.min(qMax, Math.max(moq, cur ? cur + Number(stp.dataset.enqQtyStep) * qStep : moq)); qtyIn.value = nx; st.qty = nx; update(); return; }
      const go = e.target.closest('[data-enq-goto]');
      if (go) { e.preventDefault(); const t = $(go.dataset.enqGoto); const g = t && t.closest('[data-cl-grp]'); if (g) clToggle(g, true); if (t) { t.scrollIntoView({ block: 'center' }); (t.matches('input') ? t : $('input, button', t) || t).focus({ preventScroll: true }); } return; }
      const qb = e.target.closest('[data-enq-quote]'); if (qb) send(qb);
    });
    // Arrow keys move through the swatches (radio group), as on the other product pages
    form.addEventListener('keydown', (e) => {
      const sw = e.target.closest('[data-enq-swatches] .hk-swatch'); if (!sw || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault(); const all = $$('.hk-swatch', sw.closest('[data-enq-swatches]')); const d = ['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1;
      const nx = all[(all.indexOf(sw) + d + all.length) % all.length]; nx.focus(); nx.click();
    });
    form.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name && t.name.startsWith('enq-') && t.name !== 'enq-method') {
        const id = t.name.slice(4); const o = opt(id);
        if (o && o.type === 'multi') st.opt[id] = $$(`input[name="${t.name}"]:checked`, form).map((x) => x.value);
        else if (o) st.opt[id] = t.value;
        applyRules();
      }
      update();
    });
    form.addEventListener('input', (e) => {
      if (e.target === qtyIn) { const q = Number(qtyIn.value); st.qty = Number.isInteger(q) && q > 0 ? q : null; }
      if (e.target === notesIn) st.notes = notesIn.value;
      update();
    });
    // Enter in the quantity field sends the request instead of submitting the form
    form.addEventListener('submit', (e) => { e.preventDefault(); const b = $('[data-enq-quote]'); if (b) send(b); });
    applyRules(true);
    update();
    dlg.resume();
  }

  /* =====================================================================
     Page states and start
     ===================================================================== */
  function renderEmpty(kind) {
    const slot = $('[data-pdp-slot]');
    const E = {
      unavailable: ['inventory_2', 'This product is no longer available', 'It may have been discontinued or renamed. Browse similar products, or tell us what you need and we will source it.'],
      error: ['cloud_off', 'We couldn’t load this product', 'Check your connection and try again. Your selections on other products are kept.'],
    }[kind];
    slot.innerHTML = `<div class="hk-pdp-empty">${icon(E[0])}<h1 id="pdp-title" tabindex="-1">${E[1]}</h1><p>${E[2]}</p><div class="hk-pdp-empty__actions">${kind === 'error' ? '<button type="button" class="hk-btn hk-btn--lg" data-pdp-retry>Try again</button>' : '<a class="hk-btn hk-btn--lg" href="products.html">Browse products</a>'}<a class="hk-btn hk-btn--secondary hk-btn--lg" href="contact.html">Contact us</a></div></div>`;
    const r = $('[data-pdp-retry]'); if (r) r.addEventListener('click', () => { const p = new URLSearchParams(location.search); p.delete('demo'); location.search = p.toString(); });
    document.title = `${E[1]} | HAK Plus`;
  }
  function crumbs(m) {
    const items = ['<li><a href="index.html">Home</a></li>', '<li><a href="products.html">Products</a></li>'];
    if (m.catObj) items.push(`<li><a href="products.html?category=${m.cat}">${esc(m.catObj.label)}</a></li>`);
    // D-389: the catalogue hierarchy, not the click path: Home / Products / Apparel / T-shirts / product
    if (m.catObj && m.subLabel) items.push(`<li><a href="products.html?category=${m.cat}&amp;sub=${encodeURIComponent(m.sub)}">${esc(m.subLabel)}</a></li>`);
    items.push(`<li><span aria-current="page">${esc(m.name)}</span></li>`);
    $('[data-pdp-crumbs]').innerHTML = items.join('');
  }

  // Header category links and search lead to the listing page (same behaviour as products.html)
  const SUB_ALIAS = { 'a5-notebooks': ['notebooks', 'a5'], 'a6-notebooks': ['notebooks'] };
  $$('a[data-route^="category"], a[data-route="categories"], a[data-route="products"]').forEach((a) => {
    const [, cat, sub] = a.dataset.route.split('/');
    const p = new URLSearchParams();
    if (cat && C.categories.some((c) => c.slug === cat)) p.set('category', cat);
    if (sub) { const al = SUB_ALIAS[sub]; p.set('sub', al ? al[0] : sub); if (al && al[1]) p.set('size', al[1]); }
    a.href = `products.html${p.toString() ? `?${p}` : ''}`;
    a.removeAttribute('data-route');
  });
  $$('[data-hk-search] input[type="search"]').forEach((input) => input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !input.value.trim()) return;
    if (input.getAttribute('aria-activedescendant')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    location.href = `products.html?q=${encodeURIComponent(input.value.trim())}`;
  }, true));

  const sku = (params.get('sku') || document.body.dataset.pdpSku || 'HK91').toUpperCase(); // D-261: saved pages set data-pdp-sku
  function start() {
    root.setAttribute('aria-busy', 'false');
    if (demo === 'error') { renderEmpty('error'); return; }
    const m = demo === 'unavailable' ? null : resolve(sku);
    if (!m) { renderEmpty('unavailable'); return; }
    document.title = `${m.name} | HAK Plus`;
    crumbs(m);
    if (m.kind === 'configurable') renderCraftB(m); else if (m.kind === 'enquiry') renderEnquiry(m); else if (window.HK_GIFTSUITE && HK_GIFTSUITE.SETS[m.sku] && HK_GIFTSUITE.set(m.sku)) renderGiftSet(m); else renderStandard(m);
    phoneBar();
    renderRelated(m);
  }
  /* D-556 sticky phone bar (HK.phoneBar in main.js): below 768 px, once the page's own buttons have scrolled above
     the screen, the bar keeps the page's figure and its first (main) action. Bottle, apparel and gift set: "Your
     estimate" total and Add branding (or Add to cart / Request a quote where that comes first); CraftLine B: the same
     from its own summary; lanyard (Type A, D-458): the request status and Request a quote, never a price. */
  function phoneBar() {
    if (!HK.phoneBar) return;
    const total = (sel) => () => {
      const t = $(`${sel} .hk-cost__total`); if (!t) return null;
      const dt = $('dt', t); const dd = $('dd', t);
      return {
        label: dt ? Array.from(dt.childNodes).filter((n) => n.nodeName !== 'SMALL').map((n) => n.textContent).join('').trim() : '',
        value: dd ? dd.textContent.trim() : '', muted: t.classList.contains('is-muted'), proto: !!dd && dd.hasAttribute('data-proto'),
      };
    };
    if ($('[data-enq-actions]')) {
      HK.phoneBar({ name: 'Request shortcut', mode: 'past', observe: $('#enq-summary'), watch: () => $('[data-enq-actions]'), action: () => $('[data-enq-quote]'),
        figure: () => { const r = $('[data-enq-ready]'); return r ? { html: r.innerHTML, ready: r.classList.contains('is-ready') } : null; } });
      return;
    }
    const [cost, acts] = $('[data-cl-actions]') ? ['[data-cl-cost]', '[data-cl-actions]'] : ['[data-buy-cost]', '[data-buy-actions]'];
    if (!$(acts)) return;
    HK.phoneBar({ name: 'Estimate shortcut', mode: 'past', observe: $('#buy-summary'), watch: () => $(acts), action: () => $(`${acts} > .hk-btn`), figure: total(cost) });
  }
  if (demo === 'loading') return; // keep the skeleton for review
  setTimeout(start, 250); // simulated fetch, matching the listing page
})();
