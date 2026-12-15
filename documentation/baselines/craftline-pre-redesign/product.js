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
  const STOCK = { in: ['in', 'In stock'], low: ['low', 'Limited stock'], mto: ['mto', 'Made to order'], quote: ['sourced', 'Sourced on request'], out: ['out', 'Out of stock'] };
  const BADGE = { 'best-seller': ['bestseller', 'Best seller'], 'new-arrival': ['new', 'New arrival'], sale: ['sale', 'Sale'] };
  const vatOf = (gross) => gross - gross / (1 + R.vat.rate);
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
  function Gallery(el, images, { name, badge }) {
    let shown = images.slice();
    let idx = 0;
    let note = '';
    const lb = $('#pdp-lightbox');
    el.innerHTML = `
      <div class="hk-gallery__stage">
        ${HK.badgesHTML(badge ? [].concat(badge) : [], 'hk-gallery__badge')}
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
      more.push(['size-guide', 'Size guide', `<div class="hk-prose" data-proto><p>Available sizes: ${esc(sizes)}. Garment measurements for this T-shirt have not been published yet.</p><p>Ask us for the size chart before you order: <button type="button" class="hk-link hk-link--btn" data-hk-dialog-open="callback-dialog">request a callback</button> or message us on WhatsApp.</p></div>`]);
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
    const quote = p.stock === 'out' || p.type === 'quote' || p.stock === 'quote' || p.price == null;
    const kind = p.type === 'custom' ? 'customise' : quote ? 'quote' : p.type === 'variant' ? 'select' : 'cart';
    return HK.productCard({
      sku: p.sku, brand: p.brand, name: p.name, href,
      img: p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img,
      badges: p.badges || (p.badge ? [p.badge] : []),
      colours: arr(p.colours).map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex })),
      price: p.type === 'custom' && p.price == null ? { type: 'configure' } : p.price == null ? { type: 'request' } : { type: 'fixed', value: p.price },
      stock: STOCK_KEY[p.stock] || 'in', action: { kind, href },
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
    return `<ul class="hk-pdp-utils" role="list" aria-label="Product actions">${b('wish', 'favorite', 'Wishlist', false)}${b('compare', inCompare ? 'check' : 'compare_arrows', 'Compare', inCompare)}${b('share', 'share', 'Share', null)}${waInquireHTML(m)}</ul>`;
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
    scope.addEventListener('click', async (e) => {
      const t = e.target.closest('[data-tool]'); if (!t) return;
      if (t.dataset.tool === 'wish') {
        const on = t.getAttribute('aria-pressed') !== 'true';
        t.setAttribute('aria-pressed', String(on));
        HK.toast(on ? `${m.name} saved to wishlist (demonstration — not stored).` : `${m.name} removed from wishlist.`, { type: on ? 'success' : 'info' });
      }
      if (t.dataset.tool === 'compare') {
        const list = session.get('hk-plp-compare', []);
        const on = !list.includes(m.sku);
        if (on && list.length >= 4) { HK.toast('You can compare up to 4 products. Remove one on the products page first.', { type: 'warning' }); return; }
        session.set('hk-plp-compare', on ? list.concat(m.sku) : list.filter((s) => s !== m.sku));
        t.setAttribute('aria-pressed', String(on)); $('.hk-pdp-util__icon', t).textContent = on ? 'check' : 'compare_arrows';
        HK.toast(on ? `${m.name} added to compare. Open the products page to compare.` : `${m.name} removed from compare.`, { type: on ? 'success' : 'info' });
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
    const moqPlain = (m.moq && m.moq.unbranded) || 1;
    const moqBrand = (m.moq && m.moq.branded) || moqPlain;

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
    if (!Object.keys(q).length && !hasSize) {
      const urlC = params.get('colour');
      const c0 = colours.includes(urlC) ? urlC : colours.find((c) => vs(c).status !== 'out') || colours[0];
      q[key(c0, null)] = moqPlain;
    }
    const st = { packaging: store.packaging || 'standard' };
    const touched = { qty: false, tried: '' };
    const packs = arr(m.packaging).length ? arr(m.packaging) : ['standard'];
    if (!packs.includes(st.packaging)) st.packaging = 'standard';
    const PACK = (CM && CM.PACKAGING) || { standard: 'Standard packaging' };
    const pr = CM ? CM.priceFor(m) : { value: m.price, list: 'public', label: 'List price' };
    const base = pr.value;
    const tiers = base == null ? null : m.priceTiers || (demo === 'qty-pricing' ? [{ min: 50, unit: +(base * 0.95).toFixed(2) }, { min: 100, unit: +(base * 0.9).toFixed(2) }] : null);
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
    const availTxt = (v) => (v.status === 'out' ? 'Out of stock' : v.available != null ? `${num(v.available)} available` : '');
    const cellHTML = (x) => {
      const v = vs(x.c, x.z); const out = v.status === 'out'; const id = `vq-${x.c || 'p'}-${x.z || 'q'}`;
      const name = [cLabel(x.c), x.z ? sizeLabel(x.z) : ''].filter(Boolean).join(', ');
      return `<div class="hk-vq__cell${out ? ' is-out' : ''}" data-vq-cell="${x.k}">
          ${x.z ? `<label class="hk-vq__size" for="${id}">${esc(sizeLabel(x.z))}</label>` : ''}
          <input class="hk-input hk-vq__input" id="${id}" type="number" inputmode="numeric" min="0" step="1" placeholder="0" value="${q[x.k] || ''}" data-vq="${x.k}"${out ? ' disabled' : ''} aria-label="Quantity${name ? `, ${esc(name)}` : ''}" aria-describedby="${id}-a">
          <span class="hk-vq__avail" id="${id}-a"${v.src === 'proto' || m.variantStock ? ' data-proto' : ''}>${x.z ? (out ? 'None' : v.available != null ? `${num(v.available)} left` : '') : esc(availTxt(v))}</span>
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
                ${vqHTML}
                <div class="hk-vq__sum" data-vq-sum><span data-vq-sum-text></span><span class="hk-vq__moq" data-vq-moq${m.moq && m.moq.src === 'proto' ? ' data-proto' : ''}></span></div>
                <p class="hk-opt-group__note" role="status" data-vq-msg hidden></p>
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
    const gallery = Gallery($('[data-pdp-gallery]'), m.gallery, { name: m.name, badge: m.badge });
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
      if (n && n < min) out.push({ key: 'moq', msg: `Minimum ${plural(min, 'piece', 'pieces')} in total${action === 'brand' && moqBrand > moqPlain ? ' for branded orders' : ''}. You have ${plural(n, 'piece', 'pieces')}.` });
      cells.forEach((x) => {
        const v = vs(x.c, x.z); const want = q[x.k] || 0;
        if (want && v.available != null && want > v.available) out.push({ key: 'stock', cell: x.k, msg: `Only ${num(v.available)} available in ${[cLabel(x.c), x.z ? `size ${sizeLabel(x.z)}` : ''].filter(Boolean).join(', ').toLowerCase()}.` });
      });
      return out;
    }
    const quoteOnly = base == null || m.type === 'quote';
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
      $('[data-vq-moq]').textContent = canBrand && moqBrand !== moqPlain ? `Minimum ${plural(moqPlain, 'piece', 'pieces')}, or ${plural(moqBrand, 'piece', 'pieces')} with branding` : moqPlain > 1 ? `Minimum ${plural(moqPlain, 'piece', 'pieces')}` : '';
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
          moqBrand !== moqPlain && canBrand ? `Minimum order ${plural(moqPlain, 'piece', 'pieces')} without branding, ${plural(moqBrand, 'piece', 'pieces')} with your logo` : moqPlain > 1 ? `Minimum order ${plural(moqPlain, 'piece', 'pieces')}` : '',
          canBrand ? 'branding priced separately' : '',
          `${R.vat.rate * 100}% VAT included`,
        ].filter(Boolean).join(' · ').replace(/^b/, 'B')}.${listNote ? ` ${esc(listNote)}.` : ''}` });
      // Your estimate: products only. Branding is set up and priced in the workspace (never shown as free).
      const unit = unitPrice(n); const sub = unit != null ? unit * n : null; const tier = unitTier(n);
      const packQuoted = st.packaging !== 'standard';
      const breakdown = multiColour || hasSize ? cs.map((c) => `${cLabel(c)} ${num(colourTotal(c))}`).join(' · ') : '';
      const rws = [
        ['Quantity', plural(n, 'piece', 'pieces'), esc(breakdown), n ? '' : 'is-muted'],
        ['Unit price', unit == null ? 'On request' : money(unit), unit != null && tier ? `Price for ${num(tier.min)}+ pieces` : unit != null && acct.signedIn ? esc(pr.label) : '', unit == null ? 'is-pending' : '', tier ? ' data-proto' : ''],
        ['Packaging', packQuoted ? 'Quoted' : 'Included', esc(PACK[st.packaging] || ''), packQuoted ? 'is-pending' : 'is-muted'],
      ];
      if (canBrand) rws.push(['Branding', 'Not included', 'Set up with Add branding', 'is-muted']);
      const minOK = n >= moqPlain;
      const vatTxt = sub != null ? `Includes ${R.vat.rate * 100}% VAT (${money(vatOf(sub))})` : '';
      const tot = unit == null ? { label: 'Estimated total', val: 'On request', note: 'Price confirmed in your quotation' }
        : !n ? { label: 'Products subtotal', val: money(0), note: 'Enter your quantities to see your estimate', muted: true }
        : !minOK ? { label: 'Products subtotal', val: money(sub), note: `Set at least ${plural(moqPlain, 'piece', 'pieces')} to see your estimate`, muted: true }
        : packQuoted ? { label: 'Products subtotal', val: money(sub), note: `${vatTxt}. Not the final total: packaging is confirmed by our team, plus shipping.` }
        : { label: 'Estimated total', val: money(sub), note: `${vatTxt}. Without branding. Excludes shipping.` };
      const isAmount = /^AED/.test(tot.val);
      $('[data-buy-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${costRows(rws)}</dl><dl style="margin:0"><div class="hk-cost__total${tot.muted ? ' is-muted' : ''}"><dt>${tot.label}<small>${tot.note}</small></dt><dd${isAmount ? (C.demoPrices ? ' data-proto' : '') : ' class="is-request"'}>${tot.val}</dd></div></dl>`;
      const F = { ...R.fulfilment, ...(m.fulfilment || {}) };
      const confirm = quoteOnly || pc.some((p) => p.key === 'stock');
      const dl = [
        ['Processing time', confirm ? 'Confirmed in your quotation' : workDays(F.processingDays), confirm ? '' : 'Without branding, in stock', confirm ? 'is-muted' : '', confirm ? '' : proto(F.src)],
        ['Estimated dispatch', confirm ? 'Confirmed in your quotation' : longDate(addWorkingDays(today(), F.processingDays)), confirm ? '' : 'If you order today', confirm ? 'is-muted' : '', confirm ? '' : proto(F.src)],
        ['Shipping', 'Calculated at checkout', '', 'is-muted'],
      ];
      $('[data-buy-delivery]').innerHTML = `<p class="hk-buy-est__title">Production and delivery</p><dl class="hk-cost__rows" style="margin:0">${costRows(dl)}</dl>`;
      // Product-level actions (D-468): Add branding primary; Add to cart (unbranded) and Design it secondary.
      // Only the actions the product allows are shown; Request a quote stays the approved quotation path (text button).
      const acts = [];
      if (canBrand && (canCart || canQuote)) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-buy-brand>${icon('approval')}<span data-label>${editBranded ? 'Continue to branding' : 'Add branding'}</span></button>`);
      if (canCart && !editBranded) acts.push(`<button type="button" class="hk-btn hk-btn--lg${canBrand ? ' hk-btn--secondary' : ''}" data-buy-cart>${icon(edit ? 'sync' : 'add_shopping_cart')}<span data-label>${edit ? 'Update cart item' : 'Add to cart'}</span></button>`);
      if (designIt && canCart && !edit) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-buy-design>${icon('draw')}<span data-label>Design it</span></button>`);
      if (!canCart && canQuote && !canBrand) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--accent" data-buy-quote>${icon('request_quote')}<span data-label>Request a quote</span></button>`);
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
    let bwEdit = null; let editCfg = null;
    if (ge && HK.commerce) {
      const list = ge[1] === 'q' ? 'quotes' : 'lines'; const l = HK.commerce.cart.load()[list].find((x) => x.id === ge[2]);
      if (l && l.sku === m.sku && l.gs && l.gs.cfg) {
        bwEdit = { id: l.id, list }; editCfg = G.normalize(JSON.parse(JSON.stringify(l.gs.cfg))); editCfg.qty = Number(l.qty) || editCfg.qty;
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
    const includedHTML = () => `<ul class="hk-gs-incl" role="list"${pa}>${s.components.map((c) => {
      const b = c.branding;
      const where = b ? b.positions.map((p) => `${p.label}: ${p.methods.map((x) => G.methodLabel(x)).join(', ')}`) : [];
      return `<li class="hk-gs-incl__item"><details class="hk-gs-incl__det">
          <summary class="hk-gs-incl__sum">
            <span class="hk-media hk-media--contain hk-gs-incl__media"><img src="${esc(c.img)}" alt="" width="56" height="56" loading="lazy" decoding="async"></span>
            <span class="hk-gs-incl__text"><span class="hk-gs-incl__name">${esc(c.name)}</span>
              <span class="hk-gs-incl__meta">${c.sku ? `<span>SKU <span dir="ltr">${esc(c.sku)}</span></span><span aria-hidden="true">·</span>` : ''}<span>${esc(c.spec || '')}</span></span></span>
            <span class="hk-gs-incl__qty">${c.qtyPerSet} per ${one}</span>
            <span class="material-symbols-rounded hk-gs-incl__chev" aria-hidden="true">expand_more</span>
          </summary>
          <div class="hk-gs-incl__body">
            <p>${b ? `Can be branded: ${esc(where.join('; '))}.` : c.role === 'packaging' ? 'Packaging. Not printed.' : 'Not printed.'}</p>
            <p>${esc(c.role === 'packaging' ? 'Included in every set.' : `${c.qtyPerSet} in every ${one}.`)}</p>
          </div>
        </details>${variantHTML(c) ? `<div class="hk-gs-incl__variant" data-gs-var-wrap="${c.id}">${variantHTML(c)}</div>` : ''}</li>`;
    }).join('')}</ul>`;
    const qtyBody = `<div class="hk-opt-group" role="group" aria-labelledby="buy-qty-label">
        <div class="hk-opt-group__head"><label class="hk-opt-group__label" id="buy-qty-label" for="buy-qty">Number of ${many}</label><span class="hk-opt-group__aside"${pa}>Branded sets from ${sets(s.moq.branded)}</span></div>
        <div class="hk-qty"><div class="hk-stepper"><button type="button" class="hk-stepper__btn" data-qty="-1" aria-label="Decrease quantity">${icon('remove')}</button><input class="hk-stepper__input" id="buy-qty" type="number" inputmode="numeric" min="1" step="1" value="${cfg.qty}" aria-describedby="buy-qty-avail buy-qty-msg"><button type="button" class="hk-stepper__btn" data-qty="1" aria-label="Increase quantity">${icon('add')}</button></div><span class="hk-qty__moq">${many}</span></div>
        <p class="hk-opt-group__note" id="buy-qty-avail" data-gs-avail${pa}></p>
        <p class="hk-opt-group__note" id="buy-qty-msg" role="status" data-buy-qty-msg hidden></p>
      </div>`;
    const brandBody = `<div class="hk-gs-pdp-brand">
        <p class="hk-gs-pdp-brand__text">Customise the eligible products in your gift set with your artwork and preferred printing techniques.</p>
        <p class="hk-opt-group__note"${pa}>${icon('brush')}<span>${printable.length} of ${s.components.length} products can be branded. Each one is set up on its own.</span></p>
        <div data-gs-brand-actions></div>
      </div>`;
    const STEPS = ['What’s included', 'Quantity', 'Branding']; // short tab labels; the stage titles carry the full names
    $('[data-pdp-slot]').innerHTML = shellHTML(m, s.components.length && G.evaluate(cfg).maxSets > 0 ? 'in' : 'out', '', `
      <form class="hk-buy hk-cfg" data-buy novalidate aria-labelledby="buy-title">
        <div class="hk-cfg__head"><h2 class="hk-cfg__title" id="buy-title">Choose and order</h2><p class="hk-cfg__count" data-cfg-count></p></div>
        ${stepsNavHTML(STEPS)}
        <div class="hk-cfg__stages">
          ${stageHTML(1, 'What’s included', `${plural(s.components.length, 'product', 'products')} in every ${one}. Open a product for its branding options.`, `<div data-gs-incl>${includedHTML()}</div><p class="hk-opt-group__note">${icon('inventory_2')}<span>${esc(s.packaging.included)}, included.</span></p>`)}
          ${stageHTML(2, 'Choose quantity', `Quantity is in complete ${many}.`, qtyBody)}
          ${stageHTML(3, 'Branding and customisation', '', brandBody)}
        </div>
        <section class="hk-order-sum hk-order-sum--estimate" id="buy-summary" aria-labelledby="buy-sum-title" tabindex="-1">
          <h3 class="hk-cost__title" id="buy-sum-title">Your estimate</h3>
          <div class="hk-cost hk-cost--flat" data-buy-cost></div>
          <p class="hk-order__reason" data-buy-help hidden></p>
          <div class="hk-alert hk-alert--error" role="alert" data-buy-fail hidden></div>
          <div class="hk-pdp-actions" data-buy-actions></div>
          <div class="hk-alert hk-alert--success hk-buy__added" role="status" tabindex="-1" data-buy-added hidden></div>
        </section>
        ${HK.assistHTML({ cls: 'hk-pdp-assist', pose: 'mrs-portrait', title: 'Need help with your gift set?', text: 'Our team can help you choose products, colours and branding for each piece.', cta: 'Chat with our team', message: `Hello HAK Plus, I'd like help with the ${m.name} gift set (${m.sku}).` })}
      </form>
      <p class="sr-only" role="status" aria-live="polite" data-pdp-live></p>`);
    Gallery($('[data-pdp-gallery]'), m.gallery, { name: m.name, badge: m.badge });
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
      branding: { areas: c.branding.positions.map((p) => ({ id: p.id, label: p.label, methods: p.methods.slice(), exclusive: !!p.exclusive, sizes: p.sizes || null, pricing: 'quoted', src: 'proto', pic: p.pic || '', picSvg: c.pics[p.id] || '' })), artwork: { routes: ['upload'] } },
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
        ['Gift sets subtotal', pr.subtotal == null ? 'On request' : money(pr.subtotal), '', pr.subtotal == null ? 'is-pending' : '', pr.subtotal == null ? '' : unitAttr],
        ...(pr.positions ? [['Branding and customisation', pr.brandingPending ? 'Quoted' : money(pr.branding), `${plural(pr.positions, 'print area', 'print areas')}${pr.brandingSample ? ', sample figure' : ', confirmed after artwork review'}`, pr.brandingPending ? 'is-pending' : '', pr.brandingSample ? ' data-proto' : '']] : []),
        ...(personal ? [['Personalisation', 'Quoted', 'Confirmed with your artwork', 'is-pending']] : []),
        ['Packaging', 'Included', esc(s.packaging.included), 'is-muted', pa],
        ['Shipping', R.delivery.chargeNote, '', 'is-muted'],
      ];
      return { rows, sub: pr.subtotal, total: pending ? pr.subtotal : pr.confirmedTotal, pending, issues, quoteReasons: ev.quoteReasons,
        branding: !pr.positions ? 'Not set up yet' : pr.brandingPending ? 'Quoted after artwork review' : `${money(pr.branding)}${pr.brandingSample ? ' (sample)' : ''}`,
        totalNote: pending ? 'Not the final total: quoted charges are confirmed by our team after artwork review, plus shipping.' : `Includes ${R.vat.rate * 100}% VAT. Excludes shipping.`,
        canCart: ev.perm.cart && !ev.quoteReasons.length && pr.unit != null, canQuote: ev.perm.quote };
    };
    const bwSubmit = (kind, sums, wsByKey, q) => {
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
      l.gs.bw = wsByKey;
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
    function enterBranding(push) {
      if (!HK.BrandingWorkspace || !HK.BrandingWorkspace.mountSet || bw || !brandable.length) return;
      bw = HK.BrandingWorkspace.mountSet(bwDlg, {
        set: { sku: m.sku, name: m.name, img: s.img }, unit: G.RULES.unit, qty: cfg.qty, storePrefix: prefix, editLine: bwEdit,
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
    function update() {
      const ev = G.evaluate(plain());
      const pr = ev.pricing;
      const quoteOnly = !ev.canCart;
      const unitAttr = C.demoPrices ? ' data-proto' : '';
      $('[data-pdp-price]').innerHTML = pr.unit == null
        ? priceBlock({ request: true, cond: 'Price and availability are confirmed in a quotation.' })
        : priceBlock({ amount: pr.unit, unit: `per ${one}`, cond: `Includes ${R.vat.rate * 100}% VAT · branding priced separately`, protoAttr: unitAttr });
      const stockEl = $('[data-pdp-stock]');
      if (stockEl) { stockEl.className = `hk-stock hk-stock--${ev.out ? 'out' : 'in'}`; stockEl.textContent = ev.out ? 'Out of stock' : 'In stock'; stockEl.setAttribute('data-proto', ''); }
      qtyIn.value = cfg.qty; $('[data-qty="-1"]').disabled = cfg.qty <= 1;
      // Availability in complete sets: the component with the lowest stock per set sets the limit
      $('[data-gs-avail]').innerHTML = ev.out
        ? `${icon('inventory_2')}<span>No complete ${many} available now${ev.limiting ? `: the ${esc(ev.limiting.name)} is out of stock` : ''}.</span>`
        : `${icon('inventory_2')}<span>${sets(ev.maxSets)} can be assembled now. The ${esc(ev.limiting.name)} sets the limit.</span>`;
      const qm = $('[data-buy-qty-msg]');
      const qp = ev.out ? ['warning', `This ${one} is out of stock. Request a quote and we confirm when it is available.`, null]
        : ev.over ? ['warning', `Only ${sets(ev.maxSets)} can be assembled now. Reduce the quantity, or request a quote and we confirm a date.`, ev.maxSets] : null;
      qm.hidden = !qp; qm.className = `hk-opt-group__note hk-opt-group__note--${qp ? qp[0] : 'warning'}`;
      qm.innerHTML = qp ? `${icon('inventory_2')}<span>${esc(qp[1])}${qp[2] ? ` <button type="button" class="hk-link" data-qty-set="${qp[2]}" style="background:none;border:0;padding:0;font:inherit;cursor:pointer">Set to ${num(qp[2])}</button>` : ''}</span>` : '';
      // Your estimate: unbranded set; branding is added and priced in the configurator
      const rows = [
        [`Gift set price per ${one}`, pr.unit == null ? 'On request' : money(pr.unit), '', pr.unit == null ? 'is-pending' : '', pr.unit == null ? '' : unitAttr],
        ['Quantity', sets(cfg.qty), '', ''],
        ['Gift sets subtotal', pr.subtotal == null ? 'On request' : money(pr.subtotal), '', pr.subtotal == null ? 'is-pending' : '', pr.subtotal == null ? '' : unitAttr],
        ['Branding and customisation', 'Not included', 'Add it with Customise and brand', 'is-muted'],
        ['Packaging', 'Included', s.packaging.included, 'is-muted', pa],
        ['Shipping', R.delivery.chargeNote, '', 'is-muted'],
      ];
      const tot = pr.subtotal == null ? ['On request', 'Price confirmed in your quotation'] : [money(pr.subtotal), `Unbranded, including ${R.vat.rate * 100}% VAT, excluding shipping`];
      const isAmount = /^AED/.test(tot[0]);
      $('[data-buy-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${costRows(rows)}</dl><dl style="margin:0"><div class="hk-cost__total"><dt>Estimated total<small>${tot[1]}</small></dt><dd${isAmount ? unitAttr : ' class="is-request"'}>${tot[0]}</dd></div></dl>`;
      // Actions: the unbranded set goes to the cart when it is eligible; otherwise a quotation
      $('[data-buy-actions]').innerHTML = quoteOnly
        ? `<button type="button" class="hk-btn hk-btn--lg hk-btn--accent" data-buy-quote${ev.canQuote ? '' : ' disabled'}>${icon('request_quote')}<span data-label>Request a quote</span></button>`
        : `<button type="button" class="hk-btn hk-btn--lg" data-buy-cart>${icon('add_shopping_cart')}<span data-label>Add to cart</span></button><button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-buy-quote><span data-label>Request a quote</span></button>`;
      const help = quoteOnly ? ev.quoteReasons.join(' ') : '';
      $('[data-buy-help]').innerHTML = help ? `${icon('request_quote')}<span>${esc(help)}</span>` : ''; $('[data-buy-help]').hidden = !help;
      // Branding entry point: start, or continue a configuration saved in this tab
      $('[data-gs-brand-actions]').innerHTML = printable.length
        ? `<div class="hk-pdp-actions"><button type="button" class="hk-btn hk-btn--lg hk-btn--accent" data-gs-customise>${icon('brush')}<span>${started ? 'Continue customising' : 'Customise and brand'}</span></button></div>${started ? `<p class="hk-opt-group__note">${icon('history')}<span>Your branding for this ${one} is kept in this browser tab.</span></p>` : ''}`
        : `<p class="hk-opt-group__note">${icon('info')}<span>The products in this ${one} are not printed.</span></p>`;
      const varOk = s.components.every((c) => !ev.comp[c.id] || ev.comp[c.id].set.done);
      setStage(1, { done: varOk, error: !varOk, label: varOk ? 'Complete' : 'Check colours' });
      setStage(2, { done: !ev.out && !ev.over, label: ev.out ? 'Out of stock' : ev.over ? 'Check stock' : 'Complete' });
      setStage(3, { done: true, label: started ? 'In progress' : 'Optional' });
      $('[data-cfg-count]').textContent = `${$$('.hk-cfg-stage.is-complete', form).length} of ${STEPS.length} steps complete`;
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
    initSteps(STEPS.length);
    // Opened at #branding (refresh, Edit from the cart, browser Forward): straight into the popup
    if (location.hash === '#branding') { if (brandable.length) enterBranding(false); else history.replaceState(null, '', location.pathname + location.search); }
    if (CM) CM.protoPanel({ actions: true });
    placeInfo(m);
  }

  /* =====================================================================
     Template 2: configurable made-to-order product
     ===================================================================== */
  function renderConfigurable(m) {
    const Q = m.quantity;
    // D-407: one print area is included in the unit price only where the product data says so; otherwise every area is quoted
    const printIncl = !!(Q.includes && Q.includes.printing);
    // D-407: the buyer's account (HK.commerce, simulated Odoo). Tier prices are list prices; a signed-in account's own
    // price list is applied by Odoo and is never invented here. Nobody sees a shipping cost on the product page.
    const CM = HK.commerce || null;
    const acct = CM ? CM.account() : { signedIn: false, priceList: 'public' };
    const listNote = CM && acct.signedIn && acct.priceList !== 'public' ? `List price shown: your ${CM.PRICE_LISTS[acct.priceList].toLowerCase()} is applied by Odoo (not available in this prototype)` : '';
    const optById = Object.fromEntries(m.options.map((o) => [o.id, o]));
    // Print areas (D-346): one row where each area has its own printing method and setup.
    // The method row is not shown; the methods in use come from the areas that are switched on.
    const AREA = optById.position && optById.position.type === 'areas' ? optById.position : null;
    const opts = AREA ? m.options.filter((o) => o.id !== 'method') : m.options;
    window.__cfgColours = Object.fromEntries(optById.colour.values.map((v) => [v.id, v]));
    const valLabel = (oid, vid) => { const v = optById[oid].values.find((x) => x.id === vid); return v ? v.label : vid; };
    const KEY = `hk-cfg-${m.sku}`;
    const blank = () => ({
      opt: Object.fromEntries(m.options.map((o) => [o.id, o.type === 'multi' || o.type === 'areas' || (o.type === 'colour' && o.multiple) ? arr(o.def).slice() : (o.def || '')])),
      setup: AREA ? JSON.parse(JSON.stringify(AREA.setup || {})) : {},
      picked: {}, // D-349: options the customer chose; pre-filled values show as Preselected until then
      mode: 'tier', tier: Q.def, custom: '', split: false, splitQty: {},
      ok: {}, art: '', help: false, notes: '', emirate: '', ship: '', addr: { company: '', name: '', phone: '', line: '', area: '' },
    });
    let st = blank();
    // Restore: shared estimate link (?cfg=) wins over this browser's saved state
    try {
      const shared = params.get('cfg');
      const saved = shared ? JSON.parse(decodeURIComponent(escape(atob(shared)))) : session.get(KEY, null);
      if (saved && saved.opt) st = { ...st, ...saved, opt: { ...st.opt, ...saved.opt }, addr: { ...st.addr, ...(saved.addr || {}) } };
    } catch (e) { /* ignore a damaged link */ }
    st.ok = st.ok || {};
    st.setup = st.setup || {};
    st.picked = st.picked || {};
    // D-447: several colours: the colour is a list (older saved states and links hold one colour)
    if (optById.colour && optById.colour.multiple && !Array.isArray(st.opt.colour)) st.opt.colour = st.opt.colour ? [st.opt.colour] : [];
    const save = () => session.set(KEY, st);

    // --- print areas (D-346) ----------------------------------------------
    const methodName = (id) => (D.methods[id] || { label: valLabel('method', id) }).label;
    const areaMethods = (a) => { const v = AREA && AREA.values.find((x) => x.id === a); return (v && v.methods) || optById.method.values.map((x) => x.id); };
    // The setup of one area, kept valid: a method the area takes, a colour count for methods that count colours, a print size
    function areaSet(a) {
      const x = st.setup[a] || (st.setup[a] = {});
      const ms = areaMethods(a); if (!ms.includes(x.method)) x.method = ms[0];
      const cs = (AREA.colours || {})[x.method];
      if (cs) { if (!cs.includes(Number(x.colours))) x.colours = cs[0]; } else delete x.colours;
      if (AREA.sizes && AREA.sizes.length && !AREA.sizes.some((z) => z.id === x.size)) x.size = AREA.sizes[0].id;
      return x;
    }
    const sizeLabel = (id) => { const z = AREA && (AREA.sizes || []).find((x) => x.id === id); return z ? `${z.label.toLowerCase()} print` : ''; };
    const areaText = (a) => { const x = areaSet(a); return [methodName(x.method), x.colours ? plural(x.colours, 'colour', 'colours') : '', sizeLabel(x.size)].filter(Boolean).join(', '); };
    // Areas in display order; the first one switched on is included in the unit price
    const areasOn = () => (AREA ? AREA.values.map((v) => v.id).filter((id) => arr(st.opt.position).includes(id)) : arr(st.opt.position));
    function syncMethods() { if (!AREA) return; st.opt.position = areasOn(); st.opt.method = [...new Set(st.opt.position.map((a) => areaSet(a).method))]; }
    syncMethods();
    // The selection of an option row as text
    const selText = (o) => (o.type === 'areas' ? areasOn().map((a) => `${valLabel('position', a)} (${areaText(a)})`).join('; ') : arr(st.opt[o.id]).map((v) => valLabel(o.id, v)).join(', '));

    // --- rules -----------------------------------------------------------
    const has = (oid, vid) => { const v = st.opt[oid]; return Array.isArray(v) ? v.includes(vid) : v === vid; };
    function blockedBy(oid, vid) {
      return m.constraints.filter((c) => c.block[oid] && c.block[oid].includes(vid) && Object.entries(c.when).every(([k, v]) => k !== oid && has(k, v))).map((c) => c.why);
    }
    function conflicts() {
      const out = [];
      opts.forEach((o) => arr(st.opt[o.id]).forEach((vid) => { const why = blockedBy(o.id, vid); if (why.length) out.push({ oid: o.id, vid, msg: `${o.label}: ${valLabel(o.id, vid)} is not available. ${why[0]}` }); }));
      return out;
    }
    const minOf = (x) => (Q.methodMin && Q.methodMin[x]) || 0;
    const methodMin = () => Math.max(0, ...arr(st.opt.method).map(minOf));
    const minMethod = () => arr(st.opt.method).reduce((b, x) => (minOf(x) > minOf(b) ? x : b), arr(st.opt.method)[0]);
    const minQty = () => Math.max(Q.moq, methodMin());
    const splitSizes = () => arr(st.opt.sizes);
    // D-447: several colours in one configuration. With two or more colours the split is always on and its keys are
    // "colour|size", so every piece has a colour and a size; with one colour the keys stay the sizes (D-349 unchanged).
    const MC = !!(optById.colour && optById.colour.multiple);
    const colours = () => (MC ? arr(st.opt.colour) : []);
    const multiColour = () => colours().length > 1;
    const splitOn = () => st.split || multiColour();
    const splitKeys = () => (multiColour() ? colours().flatMap((c) => splitSizes().map((z) => `${c}|${z}`)) : splitSizes());
    const keySize = (k) => (k.includes('|') ? k.split('|')[1] : k);
    const keyLabel = (k) => (k.includes('|') ? `${valLabel('colour', k.split('|')[0])}, ${k.split('|')[1]}` : `size ${k}`);
    const keyShort = (k) => (k.includes('|') ? `${valLabel('colour', k.split('|')[0])} ${k.split('|')[1]}` : k);
    const sameShape = (k) => k.includes('|') === multiColour();
    const splitSum = () => splitKeys().reduce((s, k) => s + (Number(st.splitQty[k]) || 0), 0);
    // The order quantity comes from the tier table or the custom field; the size split only allocates it.
    const qty = () => (st.mode === 'custom' ? (/^\d+$/.test(String(st.custom).trim()) ? Number(st.custom) : 0) : st.tier);
    const tierFor = (q) => Q.tiers.filter((t) => q >= t.min).pop() || null;
    const priceOnRequest = () => !!Q.priceOnRequest || demo === 'price-request';
    // Unit price only where the data supports it: a listed tier, or a custom quantity when customPricing is 'tier'.
    function unitFor(q) {
      if (priceOnRequest() || !q) return null;
      if (st.mode === 'custom' && Q.customPricing !== 'tier' && !Q.tiers.some((t) => t.min === q)) return null;
      const t = tierFor(q); return t ? t.unit : null;
    }
    // Why this configuration continues as a quotation rather than checkout (null = it can go to checkout)
    function quoteReason() {
      if (priceOnRequest()) return 'Prices for this product are confirmed in a quotation.';
      if (st.mode === 'custom' && qty() >= minQty() && unitFor(qty()) == null) return `Custom quantities are priced in your quotation. The table shows the listed quantities.`;
      if (st.help) return 'Design help is arranged with a quotation.';
      return null;
    }

    const courierBlocked = () => st.ship === 'courier' && !!st.emirate && (demo === 'delivery-unavailable' ? R.delivery.emirates : (R.delivery.courierUnavailable || [])).includes(st.emirate);

    function stage1() {
      const missing = opts.filter((o) => !o.optional && !arr(st.opt[o.id]).length).map((o) => ({ msg: o.missing || `Choose ${o.type === 'multi' ? 'at least one option for ' : 'the '}${/^[A-Z]-/.test(o.label) ? o.label : o.label.toLowerCase()}.`, href: `#opt-${o.id}` }));
      const conf = conflicts().map((c) => ({ msg: c.msg, href: `#opt-${c.oid}` }));
      return { done: !missing.length && !conf.length, errors: conf, missing, touched: true };
    }
    function stage2() {
      const q = qty(); const errs = [];
      const miss = [];
      if (st.mode === 'custom' && !String(st.custom).trim()) miss.push({ msg: 'Enter a custom quantity, or choose a quantity from the table.', href: '#cfg-custom-qty' });
      else if (st.mode === 'custom' && q <= 0) errs.push({ msg: 'Enter the quantity as a whole number of pieces, for example 180.', href: '#cfg-custom-qty' });
      else if (q < minQty()) errs.push({ msg: methodMin() > Q.moq && q >= Q.moq ? `${methodName(minMethod())} starts at ${num(methodMin())} pieces.` : `The minimum order is ${plural(minQty(), 'piece', 'pieces')}.`, href: st.mode === 'custom' ? '#cfg-custom-qty' : '#cfg-tiers', fix: minQty() });
      if (splitOn()) {
        const sid = (k) => `#split-${k.replace('|', '-')}`;
        splitKeys().forEach((k) => { const v = st.splitQty[k]; if (v !== '' && v != null && !/^\d+$/.test(String(v))) errs.push({ msg: `Enter a whole number for ${keyLabel(k)}.`, href: sid(k) }); });
        Object.keys(st.splitQty).filter((k) => sameShape(k) && !splitKeys().includes(k) && Number(st.splitQty[k]) > 0).forEach((k) => errs.push({ msg: `${keyLabel(k).replace(/^size/, 'Size')} is no longer selected in step 1, but has ${num(st.splitQty[k])} pieces. Select it again or set it to 0.`, href: k.includes('|') ? '#opt-colour' : '#opt-sizes' }));
        splitKeys().filter((k) => blockedBy('sizes', keySize(k)).length && Number(st.splitQty[k]) > 0).forEach((k) => errs.push({ msg: `Size ${keySize(k)} is not available with this style. Move its ${num(st.splitQty[k])} pieces to another size.`, href: sid(k) }));
        const sum = splitSum();
        if (q > 0 && sum > q) errs.push({ msg: `The ${multiColour() ? 'colours and sizes' : 'sizes'} add up to ${num(sum)} pieces, ${num(sum - q)} more than your order quantity of ${num(q)}. Reduce a size, or increase the quantity.`, href: '#cfg-split' });
        else if (q > 0 && sum < q) miss.push({ msg: `Allocate ${plural(q - sum, 'more piece', 'more pieces')} across ${multiColour() ? 'colours and sizes' : 'sizes'} (${num(sum)} of ${num(q)} allocated).`, href: '#cfg-split' });
      }
      return { done: !errs.length && !miss.length && q > 0, errors: errs, missing: miss };
    }
    function stage3() {
      const s = upload ? upload.status() : 'empty';
      if (s === 'uploading') return { done: false, errors: [], missing: [{ msg: 'Wait for your artwork to finish uploading.', href: '#cfg-art' }] };
      if (s === 'done' || st.help) return { done: true, errors: [], missing: [] };
      return { done: false, errors: [], missing: [{ msg: 'Upload your artwork, or ask for design help.', href: '#cfg-art' }] };
    }
    // Stage 4 asks only for the method and, for courier, the destination emirate.
    // The full address and contact are collected once, at checkout (R.delivery.addressAt).
    function stage4() {
      const miss = [];
      if (!st.ship) miss.push({ msg: 'Choose how your order reaches you: our courier, collection, or your own courier.', href: '#cfg-ship' });
      const errs = [];
      if (st.ship === 'courier' && !st.emirate) miss.push({ msg: 'Choose the emirate to deliver to.', href: '#cfg-emirate' });
      if (courierBlocked()) errs.push({ msg: `Courier delivery to ${st.emirate} is not available at the moment. Choose collection from HAK Plus, or ask us to arrange delivery.`, href: '#cfg-ship' });
      return { done: !miss.length && !errs.length, errors: errs, missing: miss };
    }

    // Every stage is always open (D-235), so a stage is complete as soon as it is valid.
    function allStages() {
      return [stage1(), stage2(), stage3(), stage4()].map((s) => ({ ...s, valid: s.done }));
    }

    // --- markup ----------------------------------------------------------
    // Stage 1 option row (D-235): one line with the option name, the current choice and a status;
    // it shows its choices below. All rows start open (D-274).
    const optionRow = (o, sub = false) => {
      const h = sub ? 'h5' : 'h4';
      const inputType = o.type === 'multi' ? 'checkbox' : 'radio';
      const tiles = o.values.some((v) => OPT_ICON[`${o.id}:${v.id}`]); // D-266: pictogram tiles where every choice has a picture
      const tileIcon = (v) => { const ic = OPT_ICON[`${o.id}:${v.id}`]; return ic ? `<span class="hk-opt__pic" aria-hidden="true">${ic}</span>` : ''; };
      const more = o.id === 'sizes' ? `<button type="button" class="hk-link--editorial hk-link--btn hk-opt-group__more" data-open-info="size-guide">Size guide${icon('arrow_forward', 'icon-dir')}</button>` : o.id === 'method' ? `<button type="button" class="hk-link--editorial hk-link--btn hk-opt-group__more" data-open-info="branding">About printing methods${icon('arrow_forward', 'icon-dir')}</button>` : '';
      // D-347: optional add-ons are checkbox cards that say they are optional and how they are priced
      const addons = o.type === 'multi' && o.optional && !tiles;
      const addonNote = m.quotedCharges && m.quotedCharges.extras ? 'priced in your quotation' : '';
      const controls = o.type === 'areas' ? areasHTML(o) : addons
        ? `<ul class="hk-addons" role="list">${o.values.map((v) => `<li class="hk-addon" data-opt="${o.id}:${v.id}"${proto(v.src)}><label class="hk-check"><input type="checkbox" name="opt-${o.id}" value="${v.id}" data-hk-bound="1"><span>${esc(v.label)}</span></label>${addonNote ? '<span class="hk-addon__status"><span class="hk-badge hk-badge--brand">Quoted</span></span>' : ''}<p class="hk-addon__desc">Optional.${addonNote ? ' The price is confirmed in your quotation.' : ''}</p></li>`).join('')}</ul>${o.help ? `<p class="hk-opt-group__help">${esc(o.help)}</p>` : ''}`
        : o.type === 'colour'
        ? `<div class="hk-swatches hk-swatches--lg" role="${o.multiple ? 'group' : 'radiogroup'}" aria-label="${esc(o.label)}" data-hk-bound="1" data-opt-swatches>${o.values.map((v) => `<button type="button" class="hk-swatch" role="${o.multiple ? 'checkbox' : 'radio'}" aria-checked="false" aria-label="${esc(v.label)}" data-colour="${v.id}"${proto(v.src)}><span class="hk-swatch__dot" style="--swatch:${v.hex}"></span></button>`).join('')}</div><p class="hk-swatch-name" data-colour-name></p>${o.help ? `<p class="hk-opt-group__help">${esc(o.help)}</p>` : ''}`
        : `<div class="hk-opts${tiles ? ' hk-opts--tiles' : o.id === 'sizes' ? ' hk-opts--even' : ''}">${o.values.map((v) => `<label class="hk-opt${tiles ? ' hk-opt--tile' : ''}" data-opt="${o.id}:${v.id}"${proto(v.src)}><input type="${inputType}" name="opt-${o.id}" value="${v.id}" data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">${tiles ? 'check_circle' : 'check'}</span>${tiles ? tileIcon(v) : ''}<span class="hk-opt__label">${esc(v.label)}</span>${v.hint ? `<span class="hk-opt__hint">${esc(v.hint)}</span>` : ''}</label>`).join('')}</div>${o.help || more ? `<p class="hk-opt-group__help">${o.help ? esc(o.help) : ''}${more}</p>` : ''}`;
      return `<div class="hk-cfg-opt" data-opt-row="${o.id}">
        <${h} class="hk-cfg-opt__heading"><button type="button" class="hk-cfg-opt__trigger" id="opt-${o.id}-btn" aria-expanded="false" aria-controls="opt-${o.id}-panel" data-opt-toggle="${o.id}">
          <span class="hk-cfg-opt__text"><span class="hk-cfg-opt__label">${esc(o.label)}</span><span class="hk-cfg-opt__value" data-opt-value="${o.id}"></span></span>
          <span class="hk-cfg-opt__status" data-opt-status="${o.id}"></span>${icon('expand_more', 'hk-cfg-opt__chev')}
        </button></${h}>
        <div class="hk-cfg-opt__panel" id="opt-${o.id}-panel" role="region" aria-labelledby="opt-${o.id}-btn" hidden>
          <fieldset class="hk-opt-group" id="opt-${o.id}" tabindex="-1"><legend class="sr-only">${esc(o.label)}</legend>${controls}<div data-opt-note="${o.id}"></div></fieldset>
        </div>
      </div>`;
    };
    // Step 1 subgroups (D-347): Style, Fabric, Colour and size, Branding, Additional options (m.groups).
    // A group with two or more options gets a heading; a single option needs none (its row names it).
    function groupsHTML() {
      const G = m.groups || [[null, opts.map((o) => o.id)]]; const used = new Set();
      const html = G.map(([t, ids, gopt]) => {
        const os = ids.map((id) => optById[id]).filter((o) => o && opts.includes(o)); os.forEach((o) => used.add(o.id));
        if (!os.length) return '';
        const titled = !!t && (os.length > 1 || !!(gopt && gopt.heading)); const gid = `grp-${os[0].id}`;
        return `<div class="hk-cfg-group"${titled ? ` role="group" aria-labelledby="${gid}"` : ''}>${titled ? `<h4 class="hk-cfg-group__title" id="${gid}">${esc(t)}</h4>` : ''}${os.map((o) => optionRow(o, titled)).join('')}</div>`;
      }).join('');
      return html + opts.filter((o) => !used.has(o.id)).map((o) => optionRow(o)).join('');
    }
    // Print areas (D-346): areas as vertical tabs (a row of tabs in narrow containers), the selected area's setup beside them
    const areasHTML = (o) => `<div class="hk-areas"><div class="hk-areas__nav" role="tablist" aria-label="${esc(o.label)}" aria-orientation="vertical">${o.values.map((v) => `<button type="button" class="hk-areas__tab" role="tab" id="area-tab-${v.id}" aria-controls="area-panel" aria-selected="false" tabindex="-1" data-area-tab="${v.id}"${proto(v.src)}><span class="hk-areas__pic" aria-hidden="true">${OPT_ICON[`position:${v.id}`] || icon('crop_free')}</span><span class="hk-areas__text"><span class="hk-areas__name">${esc(v.label)}</span><span class="hk-areas__state" data-area-state="${v.id}"></span></span><span class="hk-areas__mark" data-area-mark="${v.id}" aria-hidden="true"></span></button>`).join('')}</div>
        <div class="hk-areas__panel" role="tabpanel" id="area-panel" aria-labelledby="area-tab-${o.values[0].id}" data-area-panel${proto(o.src)}></div></div>
        <p class="hk-opt-group__help">${esc(o.help || '')}</p>`; // D-348: no link to the information tab; the method note shows under the tiles
    // Stage cards (D-235): all stay open under sticky step tabs
    // Four steps again (D-356): delivery is chosen on the product page as before D-346
    const STAGES = ['Configure your product', 'Choose quantity', 'Customise your design', 'Delivery and shipping'];
    const TABS = ['Product', 'Quantity', 'Design', 'Delivery'];
    const LEAD = ['Choose each option. Required options are marked.', 'Choose a quantity from the table, or set your own.', 'Add your logo or artwork, or ask our design team to help.', 'Choose HAK Plus delivery, collection, or your own courier.'];
    // Stage 1 always stays open; stages 2-4 collapse to a one-line recap with Edit once complete and left (D-271)
    const stage = (n, body) => `<section class="hk-cfg-stage" id="stage-${n}" data-stage="${n}" aria-labelledby="stage-${n}-title" tabindex="-1">
        <div class="hk-cfg-stage__head"><h3 class="hk-cfg-stage__title" id="stage-${n}-title">${n}. ${STAGES[n - 1]}</h3><span class="hk-cfg-stage__status" data-stage-status="${n}"></span></div>
        ${n > 1 ? `<div class="hk-cfg-stage__recap" data-stage-recap="${n}" hidden><p class="hk-cfg-stage__summary" data-stage-sum="${n}"></p><button type="button" class="hk-link hk-link--btn hk-cfg-stage__edit" data-stage-edit="${n}" aria-controls="stage-${n}-main">Edit<span class="sr-only"> ${STAGES[n - 1].toLowerCase()}</span></button></div>` : ''}
        <div class="hk-cfg-stage__main" id="stage-${n}-main">
          <p class="hk-cfg-stage__lead">${LEAD[n - 1]}</p>
          <div class="hk-cfg-stage__body${n === 1 ? ' hk-cfg-stage__body--rows' : ''}">${body}</div>
          <div data-stage-errors="${n}"></div>
        </div>
      </section>`;
    const stepsNav = stepsNavHTML(TABS, true); // D-347: compact live price under the step tabs on desktop
    // Starting price (lowest published tier) with the quantity it needs, plus the live price of this configuration
    function cfgPriceHTML() {
      const best = Q.tiers.reduce((x, t) => (t.unit < x.unit ? t : x), Q.tiers[0]);
      const inc = [Q.includes.printing ? `printing in ${Q.includes.printing}` : '', Q.includes.vat && !priceOnRequest() ? `${R.vat.rate * 100}% VAT` : ''].filter(Boolean);
      const cond = [`Minimum order ${plural(Q.moq, 'piece', 'pieces')}`, inc.length ? `${inc.join(' and ')} included` : ''].filter(Boolean).join(' · ');
      const head = priceOnRequest()
        ? priceBlock({ request: true, cond: `${esc(cond)}. Prices are confirmed in a quotation.` })
        : priceBlock({ from: true, amount: best.unit, unit: `per piece at ${num(best.min)}+ pieces`, cond: `${esc(cond)}.`, protoAttr: proto('proto') });
      return head;
    }

    const slot = $('[data-pdp-slot]');
    slot.innerHTML = shellHTML(m, 'mto', cfgPriceHTML(), `
            <form class="hk-cfg" data-cfg novalidate aria-labelledby="cfg-title">
              <div class="hk-cfg__head"><h2 class="hk-cfg__title" id="cfg-title">Configure and order</h2><p class="hk-cfg__count" data-cfg-count></p></div>
              ${stepsNav}
              <div class="hk-cfg__stages">
              ${stage(1, groupsHTML())}
              ${stage(2, `
                  <ul class="hk-includes" role="list" aria-label="What the unit price includes">
                    <li class="is-yes">${icon('check')}${R.vat.rate * 100}% VAT included</li>
                    ${printIncl ? `<li class="is-yes"${proto('proto')}>${icon('check')}Printing in ${esc(Q.includes.printing)} included</li>` : `<li class="is-no">${icon('remove')}Printing quoted</li>`}
                    <li class="is-no">${icon('remove')}Delivery not included</li>
                  </ul>
                  <div class="hk-tiers-wrap" id="cfg-tiers" tabindex="-1"><table class="hk-tiers" aria-describedby="cfg-tiers-note"${proto('proto')}><thead><tr><th scope="col">Quantity</th><th scope="col">Unit price</th><th scope="col">Product subtotal</th><th scope="col">Production</th><th scope="col">Delivery</th></tr></thead><tbody data-tier-body></tbody></table></div>
                  <p class="hk-opt-group__help" id="cfg-tiers-note" style="margin-block-start:calc(-1 * var(--hk-space-3))">Illustrative prices per piece. Production and delivery times are in working days. Minimum order ${plural(Q.moq, 'piece', 'pieces')}.</p>
                  <p class="hk-opt-group__note" data-tier-note hidden></p>
                  <div class="hk-qty-custom">
                    <label class="hk-check"><input type="checkbox" data-custom-toggle data-hk-bound="1"><span>Set a custom quantity</span></label>
                    <div class="hk-qty-custom__row" data-custom-row hidden><div class="hk-field" style="margin:0"><label class="hk-label sr-only" for="cfg-custom-qty">Custom quantity</label><input class="hk-input" id="cfg-custom-qty" type="text" inputmode="numeric" autocomplete="off" aria-describedby="cfg-custom-hint" placeholder="e.g. 180"></div><span class="hk-qty__moq" id="cfg-custom-hint" data-custom-hint></span></div>
                  </div>
                  ${Q.sizeSplit && Q.sizeSplit.offered ? `<div class="hk-qty-custom">
                    <button type="button" class="hk-switch" role="switch" aria-checked="false" data-split-toggle data-hk-bound="1" aria-describedby="cfg-split-help"><span class="hk-switch__track" aria-hidden="true"></span><span>Split the quantity by size</span></button>
                    <p class="hk-opt-group__help" id="cfg-split-help" style="margin:0"${Q.sizeSplit.confirmed ? '' : ' data-proto'}>For mixed-size orders: allocate your order quantity across the sizes you chose.${Q.sizeSplit.confirmed ? '' : ' Our production team confirms mixed-size orders before production.'}</p>
                    <p class="hk-opt-group__note" data-split-hint hidden></p>
                    <div class="hk-size-split" id="cfg-split" data-split hidden tabindex="-1"></div>
                  </div>` : ''}`)}
              ${stage(3, `
                  <div class="hk-cfg-group hk-cfg-group--art">
                  <div class="hk-opt-group" id="cfg-art" tabindex="-1"><div data-cfg-upload></div></div>
                  <label class="hk-check"><input type="checkbox" data-help-toggle data-hk-bound="1"><span>I need help with my artwork. <span class="hk-text-muted">Our design team will contact you, and your order continues as a quotation.</span></span></label>
                  <p class="hk-opt-group__help hk-buy-art__more">${icon('support_agent')}<span>Need different artwork for each colour, print area or individual piece? <a class="hk-link" href="${esc(HK.waHref ? HK.waHref(`Hello HAK Plus, I need different artworks for ${m.name} (${m.sku}).`) : '#')}" target="_blank" rel="noopener"><span class="hk-link__text">Contact our sales team</span><span class="sr-only"> on WhatsApp (opens in a new tab)</span></a></span></p>
                  </div>
                  <div class="hk-field" style="margin:0"><label class="hk-label" for="cfg-notes">Special instructions <span class="hk-label__opt">(optional)</span></label><textarea class="hk-textarea hk-textarea--grow" id="cfg-notes" rows="2" maxlength="800" placeholder="Print colours, logo size, names or numbers, or anything we should know"></textarea></div>`)}
              ${stage(4, `
                  <fieldset class="hk-opt-group" id="cfg-ship" tabindex="-1"><legend class="hk-opt-group__head"><span class="hk-opt-group__label">Delivery method</span></legend>
                    <div class="hk-rcards hk-rcards--3">
                      <label class="hk-rcard"><input type="radio" name="cfg-ship" value="courier" data-hk-bound="1"><span class="hk-rcard__title">HAK Plus delivery</span><span class="hk-rcard__text" data-ship-courier-text>Our courier delivers to your address in the UAE.</span></label>
                      <label class="hk-rcard"><input type="radio" name="cfg-ship" value="collect" data-hk-bound="1"><span class="hk-rcard__title">Collect from HAK Plus</span><span class="hk-rcard__text">From our Sharjah headquarters when production is complete.</span></label>
                      <label class="hk-rcard"><input type="radio" name="cfg-ship" value="own" data-hk-bound="1"><span class="hk-rcard__title">Your own courier</span><span class="hk-rcard__text">Your courier collects from our Sharjah headquarters. No delivery charge from HAK Plus.</span></label>
                    </div></fieldset>
                  <div class="hk-delivery__address" data-addr hidden>
                    <div class="hk-field" style="margin:0"><label class="hk-label" for="cfg-emirate">Deliver to<span class="hk-label__req" aria-hidden="true">*</span><span class="sr-only"> (required)</span></label><select class="hk-select" id="cfg-emirate" aria-describedby="cfg-addr-note"><option value="">Select an emirate</option>${R.delivery.emirates.map((e) => `<option>${esc(e)}</option>`).join('')}</select></div>
                    <p class="hk-opt-group__help" id="cfg-addr-note" style="margin:0">${icon('info')} You add the delivery address and a contact number once, at checkout.</p>
                  </div>
                  <div class="hk-alert hk-alert--warning" data-ship-alert hidden></div>
                  <div class="hk-collect" data-collect hidden>${icon('storefront')}<span class="hk-collect__label">HAK Plus collection point. This is our address, not yours.</span><address><strong>${esc(R.delivery.collection.name)}</strong><br>${R.delivery.collection.lines.map(esc).join('<br>')}</address><span>${esc(R.delivery.collection.hours)}</span><span class="hk-collect__note">We confirm the collection date with your order.</span></div>
                  <dl class="hk-facts" data-ship-facts></dl>`)}
              </div>

              <section class="hk-order-sum hk-order-sum--estimate" id="cfg-summary" aria-labelledby="cfg-sum-title" tabindex="-1">
                <h3 class="hk-cost__title" id="cfg-sum-title">Your estimate</h3>
                <div class="hk-cost hk-cost--flat" data-sum-cost></div>
                <div class="hk-accordion hk-accordion--compact hk-cfg-review">
                  <div class="hk-accordion__item" data-breakdown-item hidden>
                    <h4 class="hk-accordion__heading"><button type="button" class="hk-accordion__trigger" id="cfg-breakdown-btn" aria-expanded="false" aria-controls="cfg-breakdown" data-hk-bound="1" data-sum-toggle>View price breakdown${icon('expand_more')}</button></h4>
                    <div class="hk-accordion__panel" id="cfg-breakdown" role="region" aria-labelledby="cfg-breakdown-btn" data-open="false" inert><div><div class="hk-accordion__content"><dl class="hk-cost__rows hk-cost__breakdown" data-sum-breakdown></dl></div></div></div>
                  </div>
                  <div class="hk-accordion__item">
                    <h4 class="hk-accordion__heading"><button type="button" class="hk-accordion__trigger" id="cfg-review-btn" aria-expanded="false" aria-controls="cfg-review" data-hk-bound="1" data-sum-toggle><span class="hk-cfg-review__label">Review your configuration<span class="hk-cfg-review__count" data-review-count></span></span>${icon('expand_more')}</button></h4>
                    <div class="hk-accordion__panel" id="cfg-review" role="region" aria-labelledby="cfg-review-btn" data-open="false" inert><div><div class="hk-accordion__content"><dl class="hk-cfg-review__list" data-sum-config></dl></div></div></div>
                  </div>
                </div>
                <div class="hk-missing" role="region" aria-labelledby="cfg-missing-title" tabindex="-1" data-missing hidden></div>
                <p class="hk-order__reason" data-quote-reason hidden></p>
                <div class="hk-pdp-actions">
                  <button type="button" class="hk-btn hk-btn--accent hk-btn--lg" data-checkout><span data-label>Continue to checkout</span>${icon('arrow_forward', 'icon-dir')}</button>
                  <button type="button" class="hk-btn hk-btn--accent hk-btn--lg" data-quote-primary hidden>${icon('request_quote')}<span data-label>Request a quote</span></button>
                  <button type="button" class="hk-btn hk-btn--secondary hk-btn--lg" data-mockup>${icon('draw')}<span data-label>Request mock-up</span></button>
                </div>
                <p class="hk-order__hint" data-sum-hint hidden></p>
                <p class="hk-order__hint" data-mockup-note${proto((m.mockup || {}).src)} hidden></p>
                <div class="hk-order__done" role="status" aria-live="polite" data-sum-done></div>
                <ul class="hk-order__links" role="list">
                  <li><button type="button" class="hk-link--editorial hk-link--btn" data-estimate-open>Share this estimate${icon('arrow_forward', 'icon-dir')}</button></li>
                  <li data-sum-alt><button type="button" class="hk-link--editorial hk-link--btn" data-quote>Request a formal quote${icon('arrow_forward', 'icon-dir')}</button></li>
                </ul>
              </section>
              ${HK.assistHTML ? HK.assistHTML({ cls: 'hk-pdp-assist', pose: 'mr-portrait', title: 'Need help configuring your product?', text: 'Our team can assist with quantities, printing and customisation.', cta: 'Talk to our team', message: `Hello HAK Plus, I'd like help configuring ${m.name} (${m.sku}).`, titleAttrs: 'data-cfg-assist-title', textAttrs: 'data-cfg-assist-text' }) : ''}
            </form>`) + `
      <div class="hk-cfg-bar" data-cfg-bar aria-hidden="true"><span class="hk-cfg-bar__total">Estimated total<strong data-bar-total></strong></span><button type="button" class="hk-btn hk-btn--accent" data-bar-review tabindex="-1">View estimate</button></div>`;

    const gallery = Gallery($('[data-pdp-gallery]'), m.gallery, { name: m.name, badge: m.badge });
    bindTools($('.hk-pdp-utils'), m);
    placeInfo(m);
    if (CM) CM.protoPanel({});
    const form = $('[data-cfg]');
    let upload = null;
    upload = Upload($('[data-cfg-upload]'), { id: 'cfg-art-file', onChange: () => { st.art = upload.name(); if (upload.status() === 'done') st.ok[3] = true; update(); } });
    if (st.art) upload.restore(st.art);

    // Fill inputs from state (also after a restore)
    function fillInputs() {
      opts.forEach((o) => {
        if (o.type === 'colour' || o.type === 'areas') return;
        $$(`input[name="opt-${o.id}"]`).forEach((i) => (i.checked = arr(st.opt[o.id]).includes(i.value)));
      });
      $('[data-custom-toggle]').checked = st.mode === 'custom';
      $('#cfg-custom-qty').value = st.custom;
      const sp = $('[data-split-toggle]'); if (sp) { sp.setAttribute('aria-checked', String(splitOn())); sp.setAttribute('aria-disabled', String(multiColour())); }
      $('[data-help-toggle]').checked = st.help;
      $('#cfg-notes').value = st.notes;
      $('#cfg-emirate').value = st.emirate;
      $$('input[name="cfg-ship"]').forEach((i) => (i.checked = i.value === st.ship));
    }

    function renderTiers() {
      const q = qty(); const t = tierFor(q); const min = methodMin(); const por = priceOnRequest();
      $('[data-tier-body]').innerHTML = Q.tiers.map((r) => {
        const off = r.min < min;
        const checked = st.mode === 'tier' && st.tier === r.min;
        // Highlight the selected row only; a custom quantity highlights the tier it falls in only when that price applies
        const sel = !off && (checked || (st.mode === 'custom' && q >= minQty() && t && t.min === r.min && unitFor(q) != null));
        const last = r.min === Q.tiers[Q.tiers.length - 1].min;
        return `<tr class="${sel ? 'is-selected' : ''}${off ? ' is-disabled' : ''}" data-tier="${r.min}"><td><label class="hk-tiers__qty"><input type="radio" name="cfg-tier" value="${r.min}"${checked ? ' checked' : ''}${off ? ' disabled' : ''} data-hk-bound="1">${num(r.min)}${last ? '+' : ''}<span class="sr-only"> pieces${off ? `, not available with ${esc(valLabel('method', st.opt.method))}` : ''}</span></label><span class="hk-tiers__lead"><span>${esc(r.production)} production</span><span>${esc(r.delivery)} delivery</span></span></td><td>${por ? '<span class="hk-tiers__req">On request</span>' : money(r.unit)}</td><td>${por ? '—' : money(r.unit * r.min)}</td><td>${esc(r.production)}</td><td>${esc(r.delivery)}</td></tr>`;
      }).join('');
      const note = $('[data-tier-note]');
      const msgs = [];
      if (por) msgs.push('Prices for this product are confirmed in a quotation. Quantities and lead times are shown as a guide.');
      if (min > Q.moq) msgs.push(`${methodName(minMethod())} starts at ${num(min)} pieces, so smaller quantities are unavailable.`);
      if (!por && st.mode === 'custom' && q >= minQty()) {
        if (unitFor(q) != null) msgs.push(t.min === q ? `${num(q)} pieces is a listed quantity: ${money(t.unit)} each.` : `${num(q)} pieces use the ${num(t.min)}+ price: ${money(t.unit)} each.`);
        else msgs.push(`${num(q)} pieces is between the listed quantities, so the price is confirmed in your quotation. Choose a listed quantity to see the price now.`);
      }
      note.hidden = !msgs.length; note.innerHTML = msgs.length ? `${icon('info')}<span>${esc(msgs.join(' '))}</span>` : '';
      $('[data-custom-hint]').textContent = `pieces · minimum ${num(minQty())}`;
    }
    function renderSplit() {
      const box = $('[data-split]'); if (!box) return;
      box.hidden = !splitOn();
      const tg = $('[data-split-toggle]'); if (tg) { tg.setAttribute('aria-checked', String(splitOn())); tg.setAttribute('aria-disabled', String(multiColour())); }
      // D-349: several sizes and no split: the quantity per size is agreed before production (never assumed)
      const hint = $('[data-split-hint]'); const ss = splitSizes();
      if (hint) { hint.hidden = splitOn() || ss.length < 2; hint.innerHTML = hint.hidden ? '' : `${icon('info')}<span>You chose ${ss.length} sizes (${esc(ss.join(', '))}). Split the quantity by size here, or we agree the quantity per size with you before production.</span>`; }
      if (!splitOn()) return;
      const sizes = splitSizes(); const keys = splitKeys();
      const stale = Object.keys(st.splitQty).filter((k) => sameShape(k) && !keys.includes(k) && Number(st.splitQty[k]) > 0);
      if (!sizes.length) { box.innerHTML = `<p class="hk-opt-group__note hk-opt-group__note--warning" style="margin:0">${icon('warning')}<span>Choose your sizes in step 1 first. <a class="hk-link" href="#opt-sizes">Choose sizes</a></span></p>`; return; }
      const active = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.split : null;
      const cell = (k) => {
        const blocked = blockedBy('sizes', keySize(k)).length > 0; const isStale = stale.includes(k); const fid = k.replace('|', '-');
        const v = st.splitQty[k] != null ? String(st.splitQty[k]) : '';
        const bad = isStale || (blocked && Number(v) > 0) || (v !== '' && !/^\d+$/.test(v));
        const note = isStale ? 'Not selected' : blocked ? 'Not available' : '';
        return `<div class="hk-size-split__cell${blocked && !(Number(v) > 0) ? ' is-unavailable' : ''}"><label for="split-${fid}">${k.includes('|') ? `<span class="sr-only">${esc(valLabel('colour', k.split('|')[0]))}, </span>` : ''}${esc(keySize(k))}${note ? `<small>${note}</small>` : ''}</label><input class="hk-input" id="split-${fid}" type="text" inputmode="numeric" autocomplete="off" value="${esc(v)}" placeholder="0" data-split="${k}"${blocked && !(Number(v) > 0) ? ' disabled' : ''}${bad ? ' aria-invalid="true"' : ''}></div>`;
      };
      // D-447: several colours: one row of sizes per colour, headed by its swatch and name
      const grid = multiColour()
        ? colours().map((c) => { const cv = optById.colour.values.find((x) => x.id === c) || {}; const ks = keys.filter((k) => k.startsWith(`${c}|`)).concat(stale.filter((k) => k.startsWith(`${c}|`))); return `<div class="hk-size-split__colour" role="group" aria-label="${esc(valLabel('colour', c))}"><p class="hk-size-split__colour-name"><span class="hk-swatch__dot" style="--swatch:${cv.hex || '#ccc'}" aria-hidden="true"></span>${esc(valLabel('colour', c))}</p><div class="hk-size-split__grid">${ks.map(cell).join('')}</div></div>`; }).join('')
          + (stale.filter((k) => !colours().includes(k.split('|')[0])).length ? `<div class="hk-size-split__grid">${stale.filter((k) => !colours().includes(k.split('|')[0])).map(cell).join('')}</div>` : '')
        : `<div class="hk-size-split__grid">${sizes.concat(stale).map(cell).join('')}</div>`;
      box.innerHTML = `${grid}
        <div class="hk-size-split__total" data-split-total></div>`;
      renderSplitTotal();
      if (active) { const el = $(`[data-split="${active}"]`); if (el) { el.focus(); const v = el.value; el.value = ''; el.value = v; } }
    }
    // Allocated vs order quantity, updated while typing without re-rendering the inputs
    function renderSplitTotal() {
      const box = $('[data-split-total]'); if (!box) return;
      const q = qty(); const sum = splitSum(); const left = q - sum;
      const cls = !q ? '' : left === 0 ? 'is-complete' : left < 0 ? 'is-over' : '';
      box.className = `hk-size-split__total ${cls}`;
      box.innerHTML = `<span>Allocated <strong>${num(sum)}</strong> of ${q ? num(q) : '—'} pieces</span><span>${!q ? 'Choose a quantity first' : left === 0 ? `${icon('check_circle')}All pieces allocated` : left > 0 ? `${num(left)} left to allocate` : `${num(-left)} over your quantity`}</span><span class="hk-size-split__meter" aria-hidden="true"><span style="inline-size:${q ? Math.min(100, Math.round((sum / q) * 100)) : 0}%"></span></span>`;
    }
    function renderOptions() {
      opts.forEach((o) => {
        const sel = arr(st.opt[o.id]);
        const vEl = $(`[data-opt-value="${o.id}"]`);
        vEl.textContent = sel.length ? selText(o) : (o.optional ? 'None' : 'Not selected');
        const confRow = conflicts().some((c) => c.oid === o.id);
        const missingRow = !o.optional && !sel.length;
        // D-347: Needs attention, Required, Optional or Complete. "Default" is not shown: the row's value already says what is chosen
        // D-407: a row shows a status only when it needs the customer (Needs attention, Required); its value already says what is chosen
        const [cls, ic, word] = confRow ? ['is-error', 'error', 'Needs attention'] : missingRow ? ['is-required', 'error_outline', 'Required'] : ['', '', ''];
        const sEl = $(`[data-opt-status="${o.id}"]`);
        sEl.className = `hk-cfg-opt__status ${cls}`; sEl.innerHTML = `${ic ? icon(ic) : ''}${word}`;
        const row = $(`[data-opt-row="${o.id}"]`);
        row.classList.toggle('is-error', confRow); row.classList.toggle('is-missing', missingRow);
        const reasons = new Set();
        if (o.type === 'colour') {
          $$('[data-opt-swatches] [data-colour]').forEach((b) => {
            const why = blockedBy(o.id, b.dataset.colour); const on = sel.includes(b.dataset.colour);
            b.setAttribute('aria-checked', String(on));
            b.setAttribute('aria-disabled', String(!!why.length && !on));
            b.setAttribute('aria-label', `${valLabel(o.id, b.dataset.colour)}${why.length ? ' (not available with this configuration)' : ''}`);
            why.forEach((w) => reasons.add(w));
          });
          const cn = $('[data-colour-name]');
          if (cn) cn.innerHTML = sel.length > 1 ? `Selected colours: <strong>${esc(sel.map((x) => valLabel(o.id, x)).join(', '))}</strong>` : sel.length ? `Selected colour: <strong>${esc(valLabel(o.id, sel[0]))}</strong>` : 'No colour selected';
          const all = $$('[data-opt-swatches] [data-colour]');
          const cur = all.find((b) => b.getAttribute('aria-checked') === 'true') || all.find((b) => b.getAttribute('aria-disabled') !== 'true');
          all.forEach((b) => (b.tabIndex = b === cur ? 0 : -1));
        } else {
          $$(`[data-opt^="${o.id}:"]`).forEach((lab) => {
            const vid = lab.dataset.opt.split(':')[1]; const input = $('input', lab);
            const why = blockedBy(o.id, vid);
            lab.classList.toggle('is-blocked', !!why.length);
            input.disabled = !!why.length && !input.checked;
            why.forEach((w) => reasons.add(w));
          });
        }
        const conf = conflicts().filter((c) => c.oid === o.id);
        const note = $(`[data-opt-note="${o.id}"]`);
        note.innerHTML = conf.length
          ? conf.map((c) => `<p class="hk-opt-group__note hk-opt-group__note--error">${icon('error')}<span>${esc(c.msg)} Choose another option.</span></p>`).join('')
          : reasons.size ? `<p class="hk-opt-group__note"${proto('proto')}>${icon('info')}<span>${esc([...reasons].join(' '))}</span></p>` : '';
      });
      renderAreas();
      const colour = arr(st.opt.colour).slice(-1)[0] || ''; // D-447: the gallery shows the colour chosen last
      const ck = arr(st.opt.colour).join(','); if (ck !== gallery.__c) { gallery.__c = ck; gallery.setColour(colour || null, arr(st.opt.colour)); }
    }
    const wd = (s) => esc(s.replace(' days', ' working days'));
    function renderFacts() {
      const t = tierFor(Math.max(qty(), Q.moq));
      const ship = st.ship;
      $('[data-ship-facts]').innerHTML = `<div${proto('proto')}><dt>Production</dt><dd>${t ? wd(t.production) : '—'}</dd></div>${ship === 'collect' || ship === 'own' ? `<div><dt>${ship === 'own' ? 'Your courier collects' : 'Collection'}</dt><dd>When production is complete</dd></div>` : `<div${proto('proto')}><dt>Courier delivery</dt><dd>${t ? `${wd(t.delivery)} after production` : '—'}</dd></div>`}<div><dt>Delivery charge</dt><dd>${ship === 'collect' ? 'No charge for collection' : ship === 'own' ? 'None from HAK Plus: your courier charges you' : esc(R.delivery.chargeNote)}</dd></div>`;
    }
    function renderDelivery() {
      $('[data-addr]').hidden = st.ship !== 'courier';
      $('[data-collect]').hidden = st.ship !== 'collect' && st.ship !== 'own';
      const a = $('[data-ship-alert]');
      const blocked = courierBlocked();
      a.hidden = !blocked;
      if (blocked && a.dataset.for !== st.emirate) {
        a.dataset.for = st.emirate;
        a.innerHTML = `${icon('warning')}<div><p style="margin:0">Courier delivery to ${esc(st.emirate)} is not available at the moment. Choose collection from HAK Plus, or <button type="button" class="hk-link" data-hk-dialog-open="callback-dialog" style="background:none;border:0;padding:0;font:inherit;cursor:pointer">ask us to arrange delivery</button>.</p></div>`;
        HK.init(a);
      }
      if (!blocked) a.dataset.for = '';
    }
    function stageErrors(n, s) {
      const box = $(`[data-stage-errors="${n}"]`); if (!box) return;
      const list = s.errors.concat(tried[n] ? s.missing : []);
      box.innerHTML = list.length ? `<div class="hk-alert hk-alert--${s.errors.length ? 'error' : 'warning'}" role="alert">${icon(s.errors.length ? 'error' : 'warning')}<div><ul style="margin:0;padding-inline-start:var(--hk-space-5)">${list.map((e) => `<li>${esc(e.msg)}${e.fix ? ` <button type="button" class="hk-link hk-link--btn" data-set-qty="${e.fix}" style="color:inherit">Set to ${num(e.fix)}</button>` : ''}</li>`).join('')}</ul></div></div>` : '';
    }
    // One-line summary of a stage's choices, shown on its collapsed header and in the order summary
    function stageSummary(n) {
      if (n === 1) return opts.filter((o) => arr(st.opt[o.id]).length).map(selText).join(' · ');
      if (n === 2) { const q = qty(); if (!q) return ''; const u = q >= minQty() ? unitFor(q) : null; return [plural(q, 'piece', 'pieces'), u != null ? `${money(u)} each` : priceOnRequest() || st.mode === 'custom' ? 'price confirmed in quotation' : '', splitOn() && splitSum() ? `${multiColour() ? '' : 'sizes '}${splitKeys().filter((k) => Number(st.splitQty[k]) > 0).map((k) => `${keyShort(k)} ${num(st.splitQty[k])}`).join(', ')}` : ''].filter(Boolean).join(' · '); }
      if (n === 3) return [st.help ? 'Design help requested' : upload && upload.status() === 'done' ? upload.name() : '', st.notes.trim() ? 'Instructions added' : ''].filter(Boolean).join(' · ');
      return st.ship === 'courier' ? `Courier delivery${st.emirate ? ` to ${st.emirate}` : ''}` : st.ship === 'collect' ? 'Collect from HAK Plus, Sharjah' : st.ship === 'own' ? 'Your own courier, from HAK Plus, Sharjah' : '';
    }
    // Stage cards and step tabs (D-271): complete, needs attention, incomplete (attempted but missing items)
    // or not started; the current step is marked by the scroll spy. Each state has its own word and icon.
    function renderStages(stages) {
      stages.forEach((x, i) => {
        const n = i + 1; const err = x.errors.length > 0; const inc = !x.done && !err && !!tried[n];
        const preset = x.done && !st.ok[n]; // D-349: valid only because of pre-filled values
        x = { ...x, done: x.done && !preset };
        const sec = $(`#stage-${n}`);
        sec.classList.toggle('is-complete', x.done); sec.classList.toggle('is-error', err);
        // D-347: say how much is left where the rules can count it
        const rem = x.missing.length;
        const left = rem ? `${rem} ${n === 1 ? (rem === 1 ? 'selection' : 'selections') : (rem === 1 ? 'item' : 'items')} remaining` : '';
        const label = preset ? 'Preselected' : x.done ? 'Complete' : err ? 'Needs attention' : (inc || stageSummary(n)) && left ? left : inc ? 'Incomplete' : stageSummary(n) ? 'In progress' : 'Not started';
        // D-407: the stage card shows a word only for meaningful states (complete, needs attention, what is left);
        // Preselected, In progress and Not started stay with screen readers and the step tabs
        const shown = preset || ['In progress', 'Not started'].includes(label) ? '' : label;
        const stEl = $(`[data-stage-status="${n}"]`);
        stEl.className = `hk-cfg-stage__status${x.done ? ' is-complete' : err ? ' is-error' : inc ? ' is-incomplete' : ''}`;
        stEl.innerHTML = shown ? `${x.done ? icon('check_circle') : err ? icon('error') : inc ? icon('error_outline') : ''}${shown}` : '';
        const tab = $(`[data-step-tab="${n}"]`);
        tab.classList.toggle('is-complete', x.done); tab.classList.toggle('is-error', err); tab.classList.toggle('is-incomplete', inc);
        $(`[data-step-num="${n}"]`).innerHTML = x.done ? icon('check') : err ? icon('priority_high') : String(n);
        $(`[data-step-sr="${n}"]`).textContent = `, ${label.toLowerCase()}`;
        if (n > 1) {
          $(`[data-stage-sum="${n}"]`).textContent = stageSummary(n);
          if (collapsed[n] && !x.done) setCollapsed(n, false); // a change elsewhere made it incomplete: show it again
        }
      });
      const doneN = stages.filter((x, i) => x.done && st.ok[i + 1]).length;
      $('[data-cfg-count]').textContent = `${doneN} of ${STAGES.length} steps complete`;
    }
    // Collapsible stages 2-4 (D-271). A stage collapses only when it is complete, the customer has worked in it,
    // and they then move to another part of the configurator. Never while they are still choosing in it.
    const collapsed = {};
    function setCollapsed(n, on) {
      const sec = $(`#stage-${n}`); if (!sec || n === 1) return;
      collapsed[n] = on;
      sec.classList.toggle('is-collapsed', on);
      $(`#stage-${n}-main`).hidden = on;
      $(`[data-stage-recap="${n}"]`).hidden = !on;
    }
    function leaveStages(target) {
      if (!target || !target.closest || !form.contains(target)) return;
      const here = target.closest('[data-stage]'); const cur = here ? Number(here.dataset.stage) : 0;
      const stages = allStages();
      const todo = [2, 3, 4].filter((n) => n !== cur && !collapsed[n] && st.ok[n] && stages[n - 1].done);
      if (!todo.length) return;
      const before = target.getBoundingClientRect().top;
      todo.forEach((n) => setCollapsed(n, true));
      const shift = target.getBoundingClientRect().top - before; // keep what the customer is pointing at in place
      if (Math.abs(shift) > 1) scrollBy(0, shift);
    }
    // Option rows in step 1 (D-274): all open by default, each opens and closes on its own; nothing closes them automatically
    const openOpts = new Set(opts.map((o) => o.id));
    function paintRows() {
      opts.forEach((o) => {
        const open = openOpts.has(o.id);
        $(`[data-opt-row="${o.id}"]`).classList.toggle('is-open', open);
        $(`#opt-${o.id}-panel`).hidden = !open;
        $(`#opt-${o.id}-btn`).setAttribute('aria-expanded', String(open));
      });
    }
    // Review list (D-271): every applicable selection, its state and an Edit link back to its step
    function reviewItems(stages) {
      const conf = conflicts();
      const items = opts.map((o) => {
        const sel = arr(st.opt[o.id]);
        const v = sel.length ? selText(o) : o.optional ? 'None' : '';
        return { k: o.label, v, href: `#opt-${o.id}`, miss: !v, err: conf.some((c) => c.oid === o.id), step: 1 };
      });
      const q = qty(); const e2 = stages[1].errors.map((e) => e.href);
      items.push({ k: 'Quantity', v: q > 0 ? plural(q, 'piece', 'pieces') : '', href: st.mode === 'custom' ? '#cfg-custom-qty' : '#cfg-tiers', miss: !(q > 0), err: e2.some((h) => h === '#cfg-custom-qty' || h === '#cfg-tiers'), step: 2 });
      if (!splitOn() && splitSizes().length > 1) items.push({ k: 'Size quantities', v: 'Agreed with you before production', href: '#cfg-split', step: 2 });
      if (splitOn()) items.push({ k: multiColour() ? 'Quantities by colour and size' : 'Size quantities', v: splitKeys().filter((k) => Number(st.splitQty[k]) > 0).map((k) => `${keyShort(k)} ${num(st.splitQty[k])}`).join(', '), href: '#cfg-split', miss: !q || splitSum() !== q, err: e2.some((h) => h === '#cfg-split' || h === '#opt-sizes' || h.startsWith('#split-')), step: 2 });
      const s3 = upload ? upload.status() : 'empty';
      items.push({ k: 'Artwork', v: st.help ? 'Design help requested' : s3 === 'done' ? upload.name() : s3 === 'uploading' ? 'Uploading' : '', href: '#cfg-art', miss: !stages[2].done, step: 3 });
      if (st.notes.trim()) items.push({ k: 'Special instructions', v: 'Added', href: '#cfg-notes', step: 3 });
      return items;
    }
    const reviewValue = (x) => (x.err ? `${icon('error')}<span>${x.v ? `${esc(x.v)}: ` : ''}needs attention</span>`
      : x.miss ? `${icon('error_outline')}<span>${x.v ? `${esc(x.v)}, incomplete` : x.step === 1 ? 'Not selected' : 'Not completed'}</span>` : esc(x.v));
    const reviewHTML = (items, edit) => items.map((x) => `<div class="hk-cfg-review__row${x.err ? ' is-error' : x.miss ? ' is-missing' : ''}"><dt>${esc(x.k)}</dt><dd class="hk-cfg-review__value">${reviewValue(x)}</dd>${edit ? `<dd class="hk-cfg-review__edit"><a class="hk-link" href="${x.href}" data-jump="${x.href}">Edit<span class="sr-only"> ${esc(x.k.toLowerCase())}, step ${x.step}</span></a></dd>` : ''}</div>`).join('');

    // Print areas (D-346): tab states, then the selected area's setup. Focus stays on the control that changed.
    let areaTab = areasOn()[0] || (AREA ? AREA.values[0].id : '');
    function renderAreas() {
      const box = $('[data-area-panel]'); if (!AREA || !box) return;
      const on = areasOn();
      AREA.values.forEach((v) => {
        const tab = $(`[data-area-tab="${v.id}"]`); const sel = v.id === areaTab; const isOn = on.includes(v.id);
        tab.setAttribute('aria-selected', String(sel)); tab.tabIndex = sel ? 0 : -1;
        tab.classList.toggle('is-on', isOn);
        $(`[data-area-state="${v.id}"]`).textContent = isOn ? methodName(areaSet(v.id).method) : 'Not printed';
        $(`[data-area-mark="${v.id}"]`).innerHTML = isOn ? icon('check_circle') : '';
      });
      const a = areaTab; const label = valLabel('position', a); const isOn = on.includes(a); const x = areaSet(a);
      const ae = document.activeElement; const keep = ae && box.contains(ae) ? (ae.name ? `[name="${ae.name}"][value="${ae.value}"]` : ae.matches('[data-area-on]') ? '[data-area-on]' : '') : '';
      const price = !isOn ? ['', 'Not printed'] : on[0] === a && printIncl ? ['is-included', 'Included in unit price'] : ['is-quoted', 'Quoted'];
      const chips = (name, list, cur) => `<div class="hk-opts">${list.map(([id, l]) => `<label class="hk-opt"><input type="radio" name="${name}" value="${id}"${String(cur) === String(id) ? ' checked' : ''} data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check</span><span class="hk-opt__label">${esc(l)}</span></label>`).join('')}</div>`;
      const cs = (AREA.colours || {})[x.method];
      const note = (D.methods[x.method] || {}).note;
      box.setAttribute('aria-labelledby', `area-tab-${a}`);
      box.innerHTML = `<div class="hk-areas__head"><p class="hk-areas__title">Configuring: <strong>${esc(label)}</strong></p><span class="hk-areas__price ${price[0]}">${price[1]}</span></div>
        <fieldset class="hk-areas__group"><legend class="hk-areas__label">Printing method</legend>
          <div class="hk-opts hk-opts--tiles">${areaMethods(a).map((id) => `<label class="hk-opt hk-opt--tile"><input type="radio" name="area-method" value="${id}"${x.method === id ? ' checked' : ''} data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check_circle</span><span class="hk-opt__pic" aria-hidden="true">${OPT_ICON[`method:${id}`] || ''}</span><span class="hk-opt__label">${esc(methodName(id))}</span></label>`).join('')}</div>
          ${note ? `<p class="hk-opt-group__help">${esc(note)}</p>` : ''}
          ${m.handling ? `<p class="hk-areas__fee"${proto(m.handling.src)}><span>Handling fee</span><span>${m.handling.amount != null ? `${money(m.handling.amount)}, included in the printing price` : on[0] === a && printIncl ? 'Included in the unit price' : 'Quoted with this print area'}</span></p>` : ''}</fieldset>
        ${cs ? `<fieldset class="hk-areas__group"><legend class="hk-areas__label">Number of colours</legend>${chips('area-colours', cs.map((n) => [n, plural(n, 'colour', 'colours')]), x.colours)}<p class="hk-opt-group__help">Screen setup is quoted per colour.</p></fieldset>` : ''}
        ${AREA.sizes && AREA.sizes.length ? `<fieldset class="hk-areas__group"><legend class="hk-areas__label">Print size</legend>${chips('area-size', AREA.sizes.map((z) => [z.id, z.label]), x.size)}</fieldset>` : ''}
        <div class="hk-areas__foot"><label class="hk-check"><input type="checkbox" data-area-on${isOn ? ' checked' : ''} data-hk-bound="1"><span><strong>Print on the ${esc(label.toLowerCase())}</strong><span class="hk-areas__hint">Choosing a setting adds this area. Untick to remove it.</span></span></label></div>`;
      if (keep) { const el = $(keep, box); if (el) el.focus({ preventScroll: true }); }
    }
    function setAreaOn(a, on) {
      const cur = areasOn().filter((x) => x !== a);
      st.opt.position = on ? cur.concat(a) : cur;
      syncMethods();
    }

    // D-311: production time, estimated dispatch, shipping and the price breakdown.
    const mockupRequired = () => !!(m.mockup && m.mockup.required) || demo === 'mockup-required';
    const charge = () => { const md = R.delivery.methods.find((x) => x.id === st.ship); return md && typeof md.charge === 'number' ? md.charge : null; };

    // Everything Your estimate shows: visible rows, the total with its note, and the breakdown rows.
    // Charges without a published price are "Quoted", never counted as zero; printing in the unit price is never charged twice.
    function estimateParts(q, qOK, unit, reason) {
      const t = tierFor(Math.max(q, Q.moq));
      const on = areasOn();
      const pos = on.map((x) => valLabel('position', x));
      const extraPos = printIncl ? pos.slice(1) : pos;
      const extras = arr(st.opt.extras).map((x) => valLabel('extras', x));
      const screen = arr(st.opt.method).includes('screen');
      const ship = st.ship;
      const fee = charge();
      const pickup = ship === 'collect' || ship === 'own'; // D-449: collection and the customer's own courier carry no HAK Plus charge
      const shipKnown = pickup || fee != null; // the shipping amount is known (collection is free)
      const product = unit != null ? unit * q : null;
      const total = product != null ? product + (shipKnown && fee ? fee : 0) : null;
      const rows = [];
      rows.push(['Quantity', q ? plural(q, 'piece', 'pieces') : 'Not set', '', q ? '' : 'is-muted']);
      rows.push(['Unit price', !qOK ? '—' : unit != null ? money(unit) : 'On request', unit != null ? `Estimated price for ${plural(q, 'piece', 'pieces')}` : '', unit == null && qOK ? 'is-pending' : '']);
      // Printing (or embroidery): what is included, and how many positions are quoted on top
      const ms = arr(st.opt.method);
      const brandLabel = ms.length && ms.every((x) => x === 'embroidery') ? 'Embroidery' : 'Printing';
      const areaLine = (a) => `${valLabel('position', a)}: ${methodName(areaSet(a).method)}`;
      const brandHelp = on.map(areaLine).join(' · ');
      if (!pos.length) rows.push([brandLabel, 'Choose a print area', '', 'is-muted']);
      else if (!printIncl) rows.push([brandLabel, 'Quoted', esc(brandHelp), 'is-pending']);
      else rows.push([brandLabel, extraPos.length ? `1 included, ${extraPos.length} quoted` : 'Included, 1 area', esc(brandHelp), extraPos.length ? 'is-pending' : 'is-muted']);
      // D-407: design help is a separate service whose fee is confirmed by our team (never shown as zero)
      if (st.help) rows.push(['Design help', 'Quoted', 'Our design team confirms the fee', 'is-pending']);
      if (extras.length) rows.push(['Customisation', 'Quoted', esc(extras.join(', ')), 'is-pending']);
      // Production time and dispatch follow the quantity tier (and wait for an approval when one applies)
      const after = st.help ? 'After your artwork is approved' : mockupRequired() ? 'After mock-up approval' : '';
      rows.push(['Production time', t ? wd(t.production) : '—', after, '', proto('proto')]);
      const dispatchLabel = pickup ? 'Ready for collection' : 'Estimated dispatch';
      if (reason || st.help) rows.push([dispatchLabel, 'Confirmed in your quotation', '', 'is-muted']);
      else if (t) rows.push([dispatchLabel, longDate(addWorkingDays(today(), maxDays(t.production))), mockupRequired() ? 'If you order and approve the mock-up today' : 'If you order today', '', proto('proto')]);
      rows.push(['Shipping', pickup ? 'No charge' : fee != null ? money(fee) : R.delivery.chargeNote, ship === 'courier' && st.emirate ? `Courier to ${esc(st.emirate)}` : ship === 'collect' ? 'Collect from HAK Plus' : ship === 'own' ? 'Your own courier' : '', fee != null || ship === 'collect' ? '' : 'is-muted']);
      // The total's note: VAT, then what it leaves out
      const quoted = extraPos.length || extras.length || screen || st.help;
      const excl = [shipKnown ? '' : 'shipping', quoted ? 'quoted charges' : ''].filter(Boolean);
      const note = total == null ? (qOK ? 'Confirmed in your quotation' : 'Choose a quantity to see the total')
        : `Including ${R.vat.rate * 100}% VAT${excl.length ? `, excluding ${excl.join(' and ')}` : ''}`;
      // Breakdown: only rows that mean something for this configuration
      const breakdown = [];
      if (total != null) {
        breakdown.push(['Product price', money(product), `${num(q)} × ${money(unit)}`]);
        if (pos.length && printIncl) breakdown.push([brandLabel, 'Included in unit price', esc(areaLine(on[0])), 'is-muted']);
        if (extraPos.length) breakdown.push([printIncl ? 'Additional print areas' : brandLabel, 'Quoted', esc((printIncl ? on.slice(1) : on).map(areaLine).join(', ')), 'is-pending']);
        if (screen) breakdown.push(['Setup', 'Quoted', 'Screen setup per colour, after artwork review', 'is-pending']);
        if (m.handling && on.length) breakdown.push(['Handling fee', m.handling.amount != null ? 'Included in printing' : printIncl ? 'Included in unit price' : 'Quoted', 'Per printing method, part of the printing price', printIncl || m.handling.amount != null ? 'is-muted' : 'is-pending']); // D-448
        if (extras.length) breakdown.push(['Customisation', 'Quoted', esc(extras.join(', ')), 'is-pending']);
        breakdown.push([`VAT (${R.vat.rate * 100}%)`, money(vatOf(total)), 'Included in the prices above']);
        if (shipKnown) breakdown.push(['Shipping', pickup ? 'No charge' : fee ? money(fee) : 'No charge', ship === 'collect' ? 'Collect from HAK Plus' : ship === 'own' ? 'Your own courier' : '']);
      }
      return { rows, note, total, breakdown };
    }

    // Your estimate (D-271): quantity, unit price, printing, delivery and a prominent estimated total.
    // Each charge says whether it is included, estimated, on request or calculated at checkout; unknown charges are never counted as zero.
    function renderSummary(stages) {
      const q = qty(); const t = tierFor(q);
      const qOK = q >= minQty() && !stages[1].errors.length;
      const unit = qOK ? unitFor(q) : null;
      const sub = unit != null ? unit * q : null;
      const items = reviewItems(stages);
      $('[data-sum-config]').innerHTML = reviewHTML(items, true);
      const open = items.filter((x) => x.miss || x.err).length;
      const rc = $('[data-review-count]');
      rc.classList.toggle('is-complete', !open);
      rc.innerHTML = open ? `${open} to complete` : `${icon('check_circle')}Complete`;
      const reason = quoteReason();
      const e = estimateParts(q, qOK, unit, reason);
      $('[data-sum-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${costRows(e.rows)}</dl><dl style="margin:0"><div class="hk-cost__total"><dt>Estimated total<small>${e.note}${listNote && e.total != null ? `. ${esc(listNote)}` : ''}</small></dt><dd${e.total != null ? proto('proto') : ' class="is-request"'}>${e.total != null ? money(e.total) : qOK ? 'On request' : '—'}</dd></div></dl>`;
      $('[data-bar-total]').textContent = e.total != null ? money(e.total) : qOK ? 'On request' : '—';
      const sp = $('[data-steps-price]');
      if (sp) {
        sp.hidden = !(q > 0);
        sp.innerHTML = q > 0 ? `<span class="hk-cfg-steps__price-what">${plural(q, 'piece', 'pieces')}${unit != null ? ` at ${money(unit)} each` : ''}</span><span class="hk-cfg-steps__price-total">${e.total != null ? `Estimated total <strong>${money(e.total)}</strong>` : 'Price confirmed in your quotation'}</span>` : '';
      }
      // View price breakdown: only when there is an amount to break down
      const bi = $('[data-breakdown-item]');
      bi.hidden = e.total == null;
      $('[data-sum-breakdown]').innerHTML = e.total == null ? '' : `${costRows(e.breakdown)}<div class="hk-cost__row hk-cost__row--total"><dt>Estimated total</dt><dd>${money(e.total)}</dd></div>`;
      if (bi.hidden && $('#cfg-breakdown-btn').getAttribute('aria-expanded') === 'true') { $('#cfg-breakdown-btn').setAttribute('aria-expanded', 'false'); $('#cfg-breakdown').dataset.open = 'false'; $('#cfg-breakdown').setAttribute('inert', ''); }
      // Mock-up approval note (required only); an optional mock-up is the Request mock-up button alone
      const mn = $('[data-mockup-note]');
      mn.hidden = !mockupRequired();
      mn.innerHTML = mockupRequired() ? `${icon('draw')}<span>A mock-up is approved before production starts. Request it now, or we send it after you order.</span>` : '';

      // Gate: checkout when the order can be priced; otherwise a quotation path
      const missing = [];
      stages.forEach((s, i) => s.errors.concat(s.missing).forEach((e) => missing.push({ ...e, stage: i + 1 })));
      // A quote request needs a valid configuration and quantity; artwork and delivery can follow
      const quoteMissing = missing.filter((e) => e.stage <= 2 || (e.stage === 4 && stages[3].errors.length));
      const ready = !missing.length && !reason;
      $('[data-checkout]').hidden = !!reason;
      $('[data-checkout]').setAttribute('aria-disabled', String(!ready));
      $('[data-quote-primary]').hidden = !reason;
      $('[data-sum-alt]').hidden = !!reason;
      const r = $('[data-quote-reason]'); r.hidden = !reason; r.innerHTML = reason ? `${icon('request_quote')}<span>${esc(reason)} Request a quote and our team replies with prices and dates.</span>` : '';
      // What is still needed, with a link to the first incomplete step (the button never pretends to work)
      const hint = $('[data-sum-hint]'); const list = reason ? quoteMissing : missing;
      hint.hidden = !list.length;
      hint.innerHTML = list.length ? `${icon('info')}<span>${reason ? 'To request a quote' : 'To continue to checkout'}, complete ${plural(list.length, 'more item', 'more items')}. Next: <a class="hk-link" href="${list[0].href}" data-jump="${list[0].href}">step ${list[0].stage}, ${esc(list[0].msg.replace(/\.$/, '').replace(/^./, (c) => c.toLowerCase()))}</a>.</span>` : '';
      return { missing, ready, reason, quoteMissing };
    }
    function showMissing(list, title) {
      const box = $('[data-missing]');
      if (!list.length) { box.hidden = true; return; }
      box.hidden = false;
      box.innerHTML = `<p class="hk-missing__title" id="cfg-missing-title">${esc(title)}</p><ul>${list.map((e) => `<li><a href="${e.href}" data-jump="${e.href}">Step ${e.stage}: ${esc(e.msg)}</a></li>`).join('')}</ul>`;
      box.focus();
    }

    let lastGate = { missing: [], ready: false };
    const tried = {};
    function update() {
      renderOptions();
      renderTiers();
      renderSplit();
      renderFacts();
      renderDelivery();
      const stages = allStages();
      renderStages(stages);
      [1, 2, 3].forEach((n) => stageErrors(n, stages[n - 1])); // stage 4's only error (courier unavailable) shows as its own alert
      lastGate = renderSummary(stages);
      assistContext(stages);
      if (!$('[data-missing]').hidden) showMissingQuiet();
      save();
    }
    // Mr Giftmate assistance (D-280): one block, its line follows the first unfinished step, or the estimate once all are done
    const ASSIST_COPY = [
      ['Need help choosing the right fabric or printing method?', 'Our team can recommend options for your use and budget.'],
      ['Need assistance with bulk quantities or size distribution?', 'Our team can help plan quantities and sizes for your order.'],
      ['Not sure if your artwork is print-ready?', 'Our team can check your file and advise on placement and colours.'],
      ['Planning for a specific event date?', 'Our team can confirm production and delivery timing with you.'],
      ['Need a quotation for internal approval?', 'Our team can prepare a formal quotation for your configuration.'],
    ];
    function assistContext(stages) {
      const t = $('[data-cfg-assist-title]'); const x = $('[data-cfg-assist-text]'); if (!t || !x) return;
      const i = stages.findIndex((st) => !st.valid);
      const [a, b] = ASSIST_COPY[i < 0 ? 4 : Math.min(i, 3)];
      if (t.textContent !== a) { t.textContent = a; x.textContent = b; }
    }
    function showMissingQuiet() {
      const box = $('[data-missing]');
      if (!lastGate.missing.length) { box.hidden = true; return; }
      box.innerHTML = `<p class="hk-missing__title" id="cfg-missing-title">To continue to checkout</p><ul>${lastGate.missing.map((e) => `<li><a href="${e.href}" data-jump="${e.href}">Step ${e.stage}: ${esc(e.msg)}</a></li>`).join('')}</ul>`;
    }

    // --- events ------------------------------------------------------------
    const touch = (el) => {
      const sec = el && el.closest && el.closest('[data-stage]'); if (sec) st.ok[sec.dataset.stage] = true;
      const row = el && el.closest && el.closest('[data-opt-row]'); if (row) st.picked[row.dataset.optRow] = true;
    };
    form.addEventListener('change', (e) => {
      const t = e.target;
      touch(t);
      if (t.name && t.name.startsWith('opt-')) {
        const oid = t.name.slice(4); const o = optById[oid];
        if (o.type === 'multi') st.opt[oid] = $$(`input[name="${t.name}"]:checked`).map((i) => i.value);
        else st.opt[oid] = t.value;
        update(); return;
      }
      if (t.name === 'cfg-tier') { st.mode = 'tier'; st.tier = Number(t.value); $('[data-custom-toggle]').checked = false; $('[data-custom-row]').hidden = true; update(); return; }
      if (t.matches('[data-custom-toggle]')) {
        st.mode = t.checked ? 'custom' : 'tier';
        $('[data-custom-row]').hidden = !t.checked;
        if (t.checked) { if (!st.custom) st.custom = String(st.tier); $('#cfg-custom-qty').value = st.custom; $('#cfg-custom-qty').focus(); }
        update(); return;
      }
      if (t.id === 'cfg-custom-qty') { st.custom = t.value; update(); return; }
      if (t.matches('[data-help-toggle]')) { st.help = t.checked; update(); return; }
      if (t.id === 'cfg-emirate') { st.emirate = t.value; update(); return; }
      if (t.name === 'cfg-ship') { st.ship = t.value; update(); return; }
      if (t.matches('[data-area-on]')) { st.picked.position = true; setAreaOn(areaTab, t.checked); update(); return; }
      if (['area-method', 'area-colours', 'area-size'].includes(t.name)) {
        st.picked.position = true;
        const x = areaSet(areaTab); const k = t.name.slice(5);
        x[k === 'colours' ? 'colours' : k] = k === 'colours' ? Number(t.value) : t.value;
        if (!areasOn().includes(areaTab)) setAreaOn(areaTab, true); else syncMethods();
        update(); return;
      }
    });
    // Print area tabs: arrow keys move between areas, Home and End jump to the ends (selection follows focus)
    form.addEventListener('keydown', (e) => {
      const t = e.target.closest && e.target.closest('[data-area-tab]'); if (!t || !AREA) return;
      const ids = AREA.values.map((v) => v.id); const i = ids.indexOf(t.dataset.areaTab); const rtl = document.documentElement.dir === 'rtl';
      const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : step ? (i + step + ids.length) % ids.length : -1;
      if (j < 0) return; e.preventDefault();
      areaTab = ids[j]; renderAreas(); $(`[data-area-tab="${areaTab}"]`).focus();
    });
    form.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'cfg-custom-qty') { st.custom = t.value.trim(); renderSummaryOnly(); }
      if (t.dataset.split) { st.splitQty[t.dataset.split] = t.value.trim(); renderSummaryOnly(); }
      if (t.id === 'cfg-notes') { st.notes = t.value; save(); if (!CSS.supports('field-sizing', 'content')) { t.style.blockSize = 'auto'; t.style.blockSize = `${t.scrollHeight + 2}px`; } }
      touch(t);
    });
    // Re-validate when a field is left; the size grid re-renders only once focus leaves the grid
    form.addEventListener('focusout', (e) => {
      const t = e.target;
      if (t.dataset.split) { setTimeout(() => { const box = $('[data-split]'); if (box && box.contains(document.activeElement)) renderSummaryOnly(); else update(); }, 0); return; }
      if (t.id === 'cfg-custom-qty') update();
    });
    function renderSummaryOnly() {
      const stages = allStages();
      lastGate = renderSummary(stages); renderTiers(); renderFacts(); renderSplitTotal(); save();
    }
    form.addEventListener('click', (e) => {
      const sw = e.target.closest('[data-opt-swatches] [data-colour]');
      if (sw) {
        if (sw.getAttribute('aria-disabled') === 'true') { HK.toast(`${valLabel('colour', sw.dataset.colour)} is not available with this configuration. ${blockedBy('colour', sw.dataset.colour)[0] || ''}`, { type: 'warning' }); return; }
        touch(sw);
        if (MC) { const c = sw.dataset.colour; const cur = arr(st.opt.colour); st.opt.colour = cur.includes(c) ? cur.filter((x) => x !== c) : cur.concat(c); } else st.opt.colour = sw.dataset.colour;
        update(); return;
      }
      const at = e.target.closest('[data-area-tab]');
      if (at) { areaTab = at.dataset.areaTab; renderAreas(); return; }
      const ed = e.target.closest('[data-stage-edit]');
      if (ed) {
        const n = Number(ed.dataset.stageEdit); setCollapsed(n, false);
        const f = $(`#stage-${n}-main input:not([disabled]), #stage-${n}-main select, #stage-${n}-main textarea, #stage-${n}-main button`);
        (f || $(`#stage-${n}`)).focus();
        return;
      }
      // Review your configuration and View price breakdown: independent compact accordion items, collapsed by default
      const rv = e.target.closest('[data-sum-toggle]');
      if (rv) {
        const on = rv.getAttribute('aria-expanded') !== 'true'; const p = $(`#${rv.getAttribute('aria-controls')}`);
        rv.setAttribute('aria-expanded', String(on)); p.dataset.open = String(on); p.toggleAttribute('inert', !on);
        return;
      }
      const ot = e.target.closest('[data-opt-toggle]');
      if (ot) { const id = ot.dataset.optToggle; if (openOpts.has(id)) openOpts.delete(id); else openOpts.add(id); paintRows(); return; }
      const sp = e.target.closest('[data-split-toggle]');
      if (sp) {
        if (multiColour()) { HK.toast('With several colours, the quantity is always split by colour and size.', { type: 'info' }); return; }
        touch(sp); st.split = sp.getAttribute('aria-checked') !== 'true';
        sp.setAttribute('aria-checked', String(st.split));
        update();
        if (st.split) { const f = $('[data-split] input:not([disabled])'); if (f) f.focus(); }
        return;
      }
      const fix = e.target.closest('[data-set-qty]');
      if (fix) { const v = Number(fix.dataset.setQty); const exact = Q.tiers.find((r) => r.min === v); if (exact) { st.mode = 'tier'; st.tier = v; } else { st.mode = 'custom'; st.custom = String(v); $('[data-custom-row]').hidden = false; } fillInputs(); update(); return; }
      const row = e.target.closest('[data-tier]');
      if (row && !row.classList.contains('is-disabled') && !e.target.closest('input, label')) { const r = $('input', row); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); return; }
      const jump = e.target.closest('[data-jump]');
      if (jump) {
        e.preventDefault();
        const el = $(jump.dataset.jump); if (!el) return;
        const sec = el.closest('[data-stage]');
        if (sec && collapsed[sec.dataset.stage]) setCollapsed(Number(sec.dataset.stage), false);
        if (sec) { tried[sec.dataset.stage] = true; update(); }
        const row = el.closest('[data-opt-row]');
        if (row) { openOpts.add(row.dataset.optRow); paintRows(); }
        el.scrollIntoView({ block: 'center' });
        const f = el.matches('[data-stage]') ? el : el.matches('input,select,textarea') ? el : $('input:not([disabled]),[role=radio]:not([aria-disabled=true]),select,textarea,button', el) || el;
        (f || el).focus({ preventScroll: true });
        return;
      }
      if (e.target.closest('[data-estimate-open]')) { openEstimate(e.target.closest('[data-estimate-open]')); return; }
      if (e.target.closest('[data-checkout]')) {
        const btn = e.target.closest('[data-checkout]');
        update();
        if (!lastGate.ready) { [1, 2, 3, 4].forEach((n) => { tried[n] = true; }); update(); showMissing(lastGate.missing, 'To continue to checkout'); return; }
        $('[data-missing]').hidden = true;
        HK.setLoading(btn, true);
        // D-360: the configured item becomes one cart line (this tab only, sessionStorage 'hk-cart-v1'), then checkout opens.
        // The unit price is the configurator's estimate for this quantity; extra print areas stay Quoted.
        const items = reviewItems(allStages());
        const rows = items.filter((x) => x.v && x.v !== 'None' && !['Quantity', 'Artwork', 'Special instructions'].includes(x.k)).map((x) => [x.k, x.v]);
        const art = items.find((x) => x.k === 'Artwork');
        if (art && art.v) rows.push(['Artwork', art.v]);
        if (st.notes.trim()) rows.push(['Special instructions', st.notes.trim()]);
        const dl = stageSummary(4); if (dl) rows.push(['Delivery preference', dl]);
        const q = qty(); const on = areasOn();
        // D-407: charges without a published price travel with the line, so checkout makes it an order request (never zero)
        const quoted = [
          ...(printIncl ? on.slice(1) : on).map((x) => `Print area: ${valLabel('position', x)}`),
          ...(arr(st.opt.method).includes('screen') ? ['Screen setup'] : []),
          ...arr(st.opt.extras).map((x) => valLabel('extras', x)),
        ];
        const line = {
          id: `cfg-${m.sku}`, sku: m.sku, colour: arr(st.opt.colour)[0] || null, qty: q, unit: q >= minQty() ? unitFor(q) : null,
          branding: { method: arr(st.opt.method).map(methodName).join(', '), position: on.map((x) => valLabel('position', x)).join(', ') },
          packaging: 'standard',
          config: {
            v: 2, rows, moq: minQty(), printQuoted: printIncl ? on.length > 1 : on.length > 0, quoted, priceList: 'public',
            sizes: splitSizes(), colours: colours(), split: splitOn() ? Object.fromEntries(splitKeys().filter((k) => Number(st.splitQty[k]) > 0).map((k) => [k, Number(st.splitQty[k])])) : null, areas: on.map((x) => ({ id: x, label: valLabel('position', x), method: methodName(areaSet(x).method) })),
            artwork: { file: upload && upload.status() === 'done' ? upload.name() : '', help: !!st.help },
            delivery: st.ship ? { method: st.ship, emirate: st.ship === 'courier' ? st.emirate : '' } : null,
            notes: st.notes.trim(),
          },
        };
        // The shared cart store (HK.commerce): the configured line is added or updated in place; every other line is kept
        if (CM) { const ex = CM.cart.find(line.id); if (ex) CM.cart.update(line.id, line); else { const c = CM.cart.load(); c.lines.push(line); CM.cart.save(c); } CM.syncBadge(); } else {
          let cart = null;
          try { cart = JSON.parse(sessionStorage.getItem('hk-cart-v1') || 'null'); } catch (err) { cart = null; }
          if (!cart) cart = { lines: [], quotes: [], saved: [] };
          cart.lines = cart.lines.filter((l) => l.id !== line.id).concat(line);
          try { sessionStorage.setItem('hk-cart-v1', JSON.stringify(cart)); } catch (err) { /* storage unavailable */ }
        }
        setTimeout(() => { HK.setLoading(btn, false); location.href = 'checkout.html'; }, 500);
        return;
      }
      if (e.target.closest('[data-mockup]')) {
        const s1 = stage1(); const s3 = stage3();
        const need = s1.errors.concat(s1.missing).map((x) => ({ ...x, stage: 1 })).concat(s3.missing.map((x) => ({ ...x, stage: 3 })));
        if (need.length) { need.forEach((x) => { tried[x.stage] = true; }); update(); showMissing(need, 'To request a mock-up'); return; }
        $('[data-missing]').hidden = true;
        done('draw', `Mock-up request prepared for ${m.name} with ${st.help ? 'design help' : `your artwork, ${upload.name()}`}. Prototype: the request was not sent.`);
        return;
      }
      if (e.target.closest('[data-quote], [data-quote-primary]')) {
        update();
        if (lastGate.quoteMissing.length) { lastGate.quoteMissing.forEach((x) => { tried[x.stage] = true; }); update(); showMissing(lastGate.quoteMissing, 'To request a quote'); return; }
        $('[data-missing]').hidden = true;
        done('request_quote', `Quote request prepared: ${m.name}, ${plural(qty(), 'piece', 'pieces')}, with this configuration. Prototype: the request was not sent.`);
      }
    });
    // Outcome of an action, kept on screen next to the buttons (role=status)
    function done(ic, msg) { const d = $('[data-sum-done]'); d.innerHTML = `${icon(ic)}<span>${esc(msg)}</span>`; d.classList.add('is-visible'); }
    form.addEventListener('keydown', (e) => {
      const sw = e.target.closest('[data-opt-swatches] [data-colour]'); if (!sw) return;
      const all = $$('[data-opt-swatches] [data-colour]').filter((b) => b.getAttribute('aria-disabled') !== 'true');
      const i = all.indexOf(sw); const rtl = document.dir === 'rtl';
      const d = { ArrowRight: rtl ? -1 : 1, ArrowDown: 1, ArrowLeft: rtl ? 1 : -1, ArrowUp: -1 }[e.key];
      if (d && i > -1) { e.preventDefault(); const n = all[(i + d + all.length) % all.length]; if (MC) { all.forEach((b) => (b.tabIndex = b === n ? 0 : -1)); n.focus(); return; } st.opt.colour = n.dataset.colour; update(); n.focus(); }
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); sw.click(); }
    });
    form.addEventListener('submit', (e) => e.preventDefault());

    // --- shareable estimate ----------------------------------------------
    function openEstimate(opener) {
      const dlg = $('#estimate-dialog');
      const stages = allStages();
      const share = { ...st, addr: undefined, art: '', notes: '' };
      const link = `${location.origin}${location.pathname}?sku=${encodeURIComponent(m.sku)}&cfg=${btoa(unescape(encodeURIComponent(JSON.stringify(share))))}`;
      const d = new Date();
      const ref = `EST-${d.toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      renderSummary(stages);
      $('[data-estimate-body]', dlg).innerHTML = `<div class="hk-estimate">
        <div class="hk-alert hk-alert--info">${icon('info')}<div><p style="margin:0"><strong>An estimate, not a confirmed quotation.</strong> It was created in your browser from the options you chose. HAK Plus confirms prices, charges and dates in a formal quotation.</p></div></div>
        <div class="hk-order__product"><img src="${esc(m.gallery[0].src)}" alt="" width="64" height="64"><p><strong>${esc(m.name)}</strong><span dir="ltr">SKU ${esc(m.sku)}</span></p></div>
        <p class="hk-estimate__meta"><span>Reference <strong dir="ltr">${ref}</strong></span><span>Date <strong>${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</strong></span><span>Status <strong>Estimate</strong></span></p>
        <dl class="hk-cfg-review__list">${reviewHTML(reviewItems(stages), false)}</dl>
        <dl class="hk-facts">${$('[data-ship-facts]').innerHTML}</dl>
        <div class="hk-cost">${$('[data-sum-cost]').innerHTML}</div>
        <div class="hk-field"><label class="hk-label" for="est-link">Link to this configuration</label><div class="hk-estimate__link"><input class="hk-input" id="est-link" readonly value="${esc(link)}" dir="ltr"><button type="button" class="hk-btn hk-btn--secondary" data-estimate-copy>${icon('content_copy')}Copy link</button></div><p class="hk-help" style="margin-block-start:var(--hk-space-2)">The link keeps every option, the quantity, the size split and the delivery choice. Artwork files and instructions are not included.</p></div>
        <div class="hk-estimate__actions" role="group" aria-label="Keep this estimate"><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-estimate-print>${icon('download')}Download PDF</button><a class="hk-btn hk-btn--secondary hk-btn--sm" data-estimate-email href="mailto:?subject=${encodeURIComponent(`HAK Plus estimate ${ref}: ${m.name}`)}&amp;body=${encodeURIComponent(`Estimate ${ref} for ${m.name} (SKU ${m.sku}).\n\nOpen the configuration: ${link}\n\nThis is an estimate, not a confirmed quotation.`)}">${icon('mail')}Email estimate</a><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-estimate-save data-ref="${ref}">${icon('bookmark_add')}Save to your account</button></div>
        <p class="hk-help" style="margin:0">Download PDF opens your browser's print window: choose Save as PDF. Email estimate opens your email app with the link. Saved estimates appear in My account, Your choice concepts.</p>
      </div>`;
      const fp = $('.hk-dialog__footer [data-estimate-print]', dlg); if (fp) fp.hidden = true; // D-450: Download PDF sits with the other estimate actions
      HK.openDialog(dlg, opener);
    }
    const dlg = $('#estimate-dialog');
    if (dlg && !dlg.dataset.bound) {
      dlg.dataset.bound = '1';
      dlg.addEventListener('click', async (e) => {
        if (e.target.closest('[data-estimate-copy]')) {
          const v = $('#est-link').value;
          try { await navigator.clipboard.writeText(v); HK.toast('Estimate link copied.', { type: 'success' }); } catch (err) { $('#est-link').select(); HK.toast('Press Ctrl+C to copy the selected link.'); }
        }
        if (e.target.closest('[data-estimate-print]')) { document.body.classList.add('hk-printing'); window.print(); setTimeout(() => document.body.classList.remove('hk-printing'), 300); }
        // D-450: save the estimate to Your choice concepts (prototype store shared with my-account.js)
        const sv = e.target.closest('[data-estimate-save]');
        if (sv && !sv.disabled) {
          const q = qty(); const on = areasOn();
          const item = { id: sv.dataset.ref, sku: m.sku, colour: arr(st.opt.colour)[0] || null, colours: colours(), qty: q, branding: on.map((x) => `${methodName(areaSet(x).method)}, ${valLabel('position', x).toLowerCase()}`).join('; ') || 'Not chosen', saved: new Date().toISOString().slice(0, 10), status: 'saved', link: $('#est-link').value };
          try { const k = 'hk-account-add-choices'; const list = JSON.parse(sessionStorage.getItem(k) || '[]'); sessionStorage.setItem(k, JSON.stringify(list.filter((x) => x.id !== item.id).concat(item))); } catch (err) { /* storage unavailable */ }
          sv.disabled = true; sv.innerHTML = `${icon('bookmark_added')}Saved to your account`;
          HK.toast('Estimate saved. Find it in My account, Your choice concepts.', { type: 'success' });
        }
        if (e.target.closest('[data-estimate-quote]')) { HK.closeDialog(dlg); HK.toast('Quote request prepared with this configuration. Prototype: the request was not sent.', { type: 'success' }); }
      });
    }

    // --- mobile sticky summary bar ----------------------------------------
    const bar = $('[data-cfg-bar]');
    $('[data-bar-review]').addEventListener('click', () => { const s = $('#cfg-summary'); s.scrollIntoView({ behavior: 'smooth', block: 'start' }); s.setAttribute('tabindex', '-1'); s.focus({ preventScroll: true }); });
    if ('IntersectionObserver' in window) {
      let inCfg = false; let inSum = false;
      const sync = () => {
        const on = inCfg && !inSum && innerWidth < 1024;
        bar.classList.toggle('is-visible', on); bar.setAttribute('aria-hidden', String(!on));
        $('[data-bar-review]').tabIndex = on ? 0 : -1;
        document.body.classList.toggle('has-cfg-bar', on);
      };
      new IntersectionObserver(([en]) => { inCfg = en.isIntersecting; sync(); }, { rootMargin: '0px 0px -40% 0px' }).observe(form);
      new IntersectionObserver(([en]) => { inSum = en.isIntersecting; sync(); }).observe($('#cfg-summary'));
      addEventListener('resize', sync, { passive: true });
    }

    fillInputs();
    $('[data-custom-row]').hidden = st.mode !== 'custom';
    paintRows();
    update();
    { const sg = allStages(); [2, 3, 4].forEach((n) => { if (st.ok[n] && sg[n - 1].done) setCollapsed(n, true); }); }
    // Pointer: wait until the click has finished, so nothing moves under the customer's finger mid-press.
    // Keyboard: collapse when focus enters another stage.
    let pressing = false;
    document.addEventListener('pointerdown', () => { pressing = true; }, true);
    document.addEventListener('pointerup', (e) => { pressing = false; setTimeout(() => leaveStages(e.target), 0); }, true);
    document.addEventListener('pointercancel', () => { pressing = false; }, true);
    document.addEventListener('focusin', (e) => { if (!pressing) leaveStages(e.target); });
    initSteps(STAGES.length);
  }

  /* =====================================================================
     Template 4: CraftLine Type A, guided enquiry (D-413; tech scope V1.0.4 p46-48)
     Made-to-order products priced by the sales team: the physical build from predefined options, quantity, one
     printing method on one position, one artwork, and free-text requirements, sent as a Request for Quote. No price
     is calculated or shown. Uses the shared shell, stage cards, swatches, print-area panel (.hk-pa--single),
     Upload and the estimate panel; the request goes to the quote basket (HK.commerce) and on to quote.html.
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
    // D-457: groups marked stage 3 (print sides, logo patch) sit with the printing in Branding
    const buildBody = `<div class="hk-buy-stage1">${BUILD.filter((o) => o.stage !== 3).map(groupHTML).join('')}</div>`;
    const brandGroups = BUILD.some((o) => o.stage === 3) ? `<div class="hk-buy-stage1">${BUILD.filter((o) => o.stage === 3).map(groupHTML).join('')}</div>` : '';
    const qtyBody = `<div class="hk-opt-group" role="group" aria-labelledby="enq-qty-label">
        <div class="hk-opt-group__head"><label class="hk-opt-group__label" id="enq-qty-label" for="enq-qty">Quantity</label></div>
        <div class="hk-qty"><div class="hk-stepper"><button type="button" class="hk-stepper__btn" data-enq-qty-step="-1" aria-label="Decrease quantity">${icon('remove')}</button><input class="hk-stepper__input" id="enq-qty" type="number" inputmode="numeric" min="${moq}" max="${qMax}" step="${qStep}" value="${st.qty || ''}" placeholder="${moq > 1 ? num(moq) : ''}" aria-describedby="enq-qty-help enq-qty-err" required><button type="button" class="hk-stepper__btn" data-enq-qty-step="1" aria-label="Increase quantity">${icon('add')}</button></div><span class="hk-qty__moq">pieces</span></div>
        <p class="hk-opt-group__help" id="enq-qty-help"${proto(Q.src)}>${Q.moq ? `Minimum ${plural(moq, 'piece', 'pieces')}${qStep > 1 ? `, in steps of ${num(qStep)}` : ''}.` : 'Enter the number of lanyards you need. The minimum order quantity is confirmed in your quotation.'}</p>
        <p class="hk-opt-group__note hk-opt-group__note--error" id="enq-qty-err" data-enq-err="qty" role="alert" hidden>${icon('error')}<span data-enq-qty-err></span></p>
      </div>`;
    const printBody = `${brandGroups}${P ? `<div class="hk-cfg-group" role="group" aria-labelledby="enq-print-title" id="enq-print" tabindex="-1"><div class="hk-buy-sec__head"><h4 class="hk-cfg-group__title" id="enq-print-title">Printing</h4><span class="hk-buy-sec__value" data-enq-print-sum></span></div>
        <div class="hk-pa hk-pa--single"><div class="hk-pa__panel">
          <div class="hk-areas__head"><p class="hk-areas__title">Printing on: <strong${proto(P.src)}>${esc(P.area.label)}</strong></p><span class="hk-areas__price is-quoted">Quoted after artwork review</span></div>
          <fieldset class="hk-areas__group"><legend class="hk-areas__label">Printing method${P.optional ? ' <span class="hk-label__opt">(optional)</span>' : ''}</legend>
            <div class="hk-opts hk-opts--tiles">${P.area.methods.map((id) => `<label class="hk-opt hk-opt--tile"><input type="radio" name="enq-method" value="${id}" data-hk-bound="1"${st.method === id ? ' checked' : ''}><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check_circle</span><span class="hk-opt__pic" aria-hidden="true">${OPT_ICON[`method:${id}`] || ''}</span><span class="hk-opt__label">${esc(methodName(id))}</span></label>`).join('')}</div>
            <p class="hk-opt-group__help" data-enq-method-help></p>
          </fieldset>
        </div></div></div>` : ''}
      <div class="hk-cfg-group hk-cfg-group--art" role="group" aria-labelledby="enq-art-title" id="enq-art" tabindex="-1"><h4 class="hk-cfg-group__title" id="enq-art-title">Artwork <span class="hk-label__opt">(optional)</span></h4>
        <div data-enq-upload></div>
        ${canHelp ? `<label class="hk-check"><input type="checkbox" data-enq-help data-hk-bound="1"${st.artwork.help ? ' checked' : ''}><span>I need help with my artwork <span class="hk-text-muted"${designFee == null ? ' data-proto' : ''}>· design charge ${designFee != null ? money(designFee) : 'confirmed by our team'}</span></span></label>` : ''}
        <p class="hk-opt-group__help hk-buy-art__more">${icon('support_agent')}<span>Complex artwork, several designs or names on each lanyard? <a class="hk-link" href="${esc(HK.waHref ? HK.waHref(`Hello HAK Plus, I need help with the artwork for ${m.name} (${m.sku}).`) : '#')}" target="_blank" rel="noopener"><span class="hk-link__text">Contact our sales team</span><span class="sr-only"> on WhatsApp (opens in a new tab)</span></a></span></p>
      </div>
      <div class="hk-field" style="margin:0"><label class="hk-label" for="enq-notes">Describe your requirements <span class="hk-label__opt">(optional)</span></label><p class="hk-help" id="enq-notes-help" style="margin:0 0 var(--hk-space-2)">Custom length, printing details (text, logo, colours, back artwork), quantities per design, deadline, references, and anything the options above do not cover. Our sales team prices your request from this.</p><textarea class="hk-textarea hk-textarea--grow" id="enq-notes" rows="4" maxlength="${NMAX}" aria-describedby="enq-notes-help enq-notes-count" placeholder="For example: 500 pieces, logo on both sides in 2 colours, needed by 20 January.">${esc(st.notes)}</textarea><p class="hk-help" id="enq-notes-count" data-enq-notes-count></p></div>`;

    const STEPS = ['Build', 'Quantity', 'Branding'];
    const slot = $('[data-pdp-slot]');
    slot.innerHTML = shellHTML(m, m.stock || 'mto', priceBlock({ request: true, cond: 'Made to order. Your salesperson prices your requirements in a quotation.' }), `
            <form class="hk-buy hk-cfg" data-enq novalidate aria-labelledby="enq-title">
              <div class="hk-cfg__head"><h2 class="hk-cfg__title" id="enq-title">Your requirements</h2></div>
              ${stepsNavHTML(STEPS)}
              <div class="hk-cfg__stages">
                ${stageHTML(1, 'Build your lanyard', 'Choose the width, length, attachment and colour. Accessories, packaging and a sample are optional.', buildBody)}
                ${stageHTML(2, 'Quantity', '', qtyBody)}
                ${stageHTML(3, 'Branding', 'Choose a printing method and add your artwork, or describe what you need.', printBody)}
              </div>
              <section class="hk-order-sum hk-order-sum--estimate" id="enq-summary" aria-labelledby="enq-sum-title" tabindex="-1">
                <h3 class="hk-cost__title" id="enq-sum-title">Your request</h3>
                <div class="hk-cost hk-cost--flat" data-enq-cost></div>
                <div class="hk-alert hk-alert--warning" role="alert" data-enq-alert hidden tabindex="-1"></div>
                <p class="hk-buy__ready" data-enq-ready></p>
                <div class="hk-pdp-actions" data-enq-actions></div>
                <p class="hk-order__reason" data-enq-reason hidden></p>
              </section>
              ${HK.assistHTML ? HK.assistHTML({ cls: 'hk-pdp-assist', pose: 'mr-portrait', title: 'Not sure what to choose?', text: 'Our team can suggest the right lanyard, attachment and printing for your event or office.', cta: 'Chat with our team', message: `Hello HAK Plus, I'd like help with ${m.name} (${m.sku}).` }) : ''}
            </form>
            <p class="sr-only" role="status" aria-live="polite" data-pdp-live></p>`);
    Gallery($('[data-pdp-gallery]'), m.gallery, { name: m.name, badge: m.badge });
    placeInfo(m);
    bindTools($('.hk-pdp-utils'), m);
    const form = $('[data-enq]');
    const qtyIn = $('#enq-qty');
    const notesIn = $('#enq-notes');

    /* ---- Artwork: the shared uploader, one file for the request ---- */
    const upload = Upload($('[data-enq-upload]'), { id: 'enq-art-file', onChange: (s) => {
      st.artwork.file = s === 'done' ? upload.name() : s === 'restored' || s === 'uploading' ? st.artwork.file : '';
      update();
    } });
    if (st.artwork.file) upload.restore(st.artwork.file);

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
      if (upload.status() === 'uploading') out.push({ key: 'art', stage: 3, msg: 'Wait for your artwork to finish uploading.', href: '#enq-art' });
      return out;
    };
    // Only a file uploaded on this page load counts; a restored name asks for the file again (files are not kept)
    const artFile = () => (upload.status() === 'done' ? st.artwork.file : '');
    const artText = () => (st.artwork.help ? (artFile() ? `Design help requested, ${artFile()} attached` : 'Design help requested') : artFile() ? `${artFile()}, not reviewed yet` : upload.status() === 'restored' ? `Attach ${st.artwork.file} again` : 'To follow');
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
      if (P) {
        $('[data-enq-print-sum]').textContent = st.method ? methodName(st.method) : 'Not chosen';
        $('[data-enq-method-help]').textContent = st.method ? (D.methods[st.method] || {}).note || '' : 'Not sure? Leave it open and describe your logo below: our team recommends a method.';
      }
      $('[data-enq-notes-count]').textContent = `${num(notesIn.value.length)} of ${num(NMAX)} characters`;
      // Stages: Complete when their required choices are made; Needs attention only after a send attempt
      [1, 2, 3].forEach((n) => {
        const bad = miss.filter((x) => x.stage === n);
        const done = !bad.length && (n !== 3 || !!(st.method || artFile() || st.artwork.help || st.notes.trim()));
        setStage(n, { done, error: tried && !!bad.length, label: done ? 'Complete' : tried && bad.length ? 'Needs attention' : n === 3 ? 'Optional' : 'Required' });
      });
      // Your request: the selections, never a price or a total
      const colour = st.opt.colour;
      $('[data-enq-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${costRows([
        ['Lanyard', esc(buildText()) || '—', '', buildText() ? 'is-text' : 'is-muted'],
        ['Strap colour', colour ? esc(cLabel(colour)) : 'Not selected', '', colour ? 'is-text' : 'is-muted'],
        ...BUILD.filter((o) => ownRow(o) && o.stage !== 3).map((o) => { const v = o.type === 'multi' ? multiText(o) : st.opt[o.id] ? valLabel(o, st.opt[o.id]) : ''; return [o.short || o.label, v ? esc(v) : 'Not selected', '', v && v !== 'None' ? 'is-text' : 'is-muted']; }),
        ['Quantity', !qe ? `${num(q)} pieces` : '—', '', qe ? 'is-muted' : ''],
        ...BUILD.filter((o) => o.stage === 3 && st.opt[o.id]).map((o) => [o.short || o.label, esc(valLabel(o, st.opt[o.id])), '', 'is-text']),
        ...(P ? [['Printing', st.method ? `${esc(methodName(st.method))} · ${esc(P.area.label.toLowerCase())}` : 'Our team advises', '', st.method ? 'is-text' : 'is-muted']] : []),
        ['Artwork', esc(artText()), '', artFile() || st.artwork.help ? 'is-text' : 'is-muted'],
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
    $('[data-enq-actions]').innerHTML = allow.quote ? `<button type="button" class="hk-btn hk-btn--lg hk-btn--accent" data-enq-quote>${icon('request_quote')}<span data-label>Request a quote</span></button>` : '';
    if (!allow.quote) { const r = $('[data-enq-reason]'); r.hidden = false; r.innerHTML = `This product can’t be requested online at the moment. <a class="hk-link" href="${esc(HK.waHref ? HK.waHref(`Hello HAK Plus, I'd like a quotation for ${m.name} (${m.sku}).`) : '#')}" target="_blank" rel="noopener"><span class="hk-link__text">Contact our sales team</span><span class="sr-only"> on WhatsApp (opens in a new tab)</span></a>.`; }

    function send(btn) {
      if (busy) return;
      tried = true; update();
      const miss = missing();
      if (miss.length) {
        const al = $('[data-enq-alert]');
        al.hidden = false;
        al.innerHTML = `${icon('error')}<div><p style="margin:0">${miss.length === 1 ? 'One detail is needed' : `${miss.length} details are needed`} before we can prepare your quotation:</p><ul class="hk-buy__missing">${miss.map((x) => `<li><a class="hk-link" href="${x.href}" data-enq-goto="${x.href}"><span class="hk-link__text">${esc(x.msg)}</span></a></li>`).join('')}</ul></div>`;
        const first = $(miss[0].href); if (first) { first.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); (first.matches('input') ? first : $('input, button', first) || first).focus({ preventScroll: true }); }
        $('[data-pdp-live]').textContent = `${miss.length} required ${miss.length === 1 ? 'detail is' : 'details are'} missing.`;
        return;
      }
      if (!CM) { HK.toast('Prototype: the quote basket is not available on this page.'); return; }
      busy = true; HK.setLoading(btn, true); btn.disabled = true;
      const area = P ? P.area.label : '';
      const rows = [
        ...BUILD.filter((o) => o.type !== 'multi' && st.opt[o.id]).map((o) => [o.label, valLabel(o, st.opt[o.id])]),
        ...BUILD.filter((o) => o.type === 'multi').map((o) => [o.label, multiText(o)]),
        ...(P ? [['Printing', st.method ? `${methodName(st.method)} on the ${area.toLowerCase()}` : 'Method to be advised by our team']] : []),
        ['Artwork', artText()],
        ...(st.notes.trim() ? [['Special instructions', st.notes.trim()]] : []),
      ];
      const line = {
        sku: m.sku, colour: st.opt.colour || null, qty: Number(qtyIn.value), packaging: 'standard',
        branding: P ? { method: st.method ? methodName(st.method) : 'To be advised', position: area } : null,
        config: { v: 2, kind: 'enquiry', rows, areas: P ? [area] : [], artwork: { file: artFile(), help: st.artwork.help, later: !artFile() && !st.artwork.help }, notes: st.notes.trim(), quoted: [] },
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
      const sw = e.target.closest('[data-enq-swatches] .hk-swatch');
      if (sw) {
        const g = sw.closest('[data-enq-swatches]'); st.opt[g.dataset.enqSwatches] = sw.dataset.colour;
        $$('.hk-swatch', g).forEach((b) => { b.setAttribute('aria-checked', String(b === sw)); b.tabIndex = b === sw ? 0 : -1; });
        update(); return;
      }
      const stp = e.target.closest('[data-enq-qty-step]');
      if (stp) { const cur = Number(qtyIn.value) || 0; const nx = Math.min(qMax, Math.max(moq, cur ? cur + Number(stp.dataset.enqQtyStep) * qStep : moq)); qtyIn.value = nx; st.qty = nx; update(); return; }
      const go = e.target.closest('[data-enq-goto]');
      if (go) { e.preventDefault(); const t = $(go.dataset.enqGoto); if (t) { t.scrollIntoView({ block: 'center' }); (t.matches('input') ? t : $('input, button', t) || t).focus({ preventScroll: true }); } return; }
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
      if (t.name === 'enq-method') st.method = t.value;
      if (t.matches('[data-enq-help]')) st.artwork.help = t.checked;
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
    initSteps(STEPS.length);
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
    slot.innerHTML = `<div class="hk-pdp-empty">${icon(E[0])}<h1 id="pdp-title" tabindex="-1">${E[1]}</h1><p>${E[2]}</p><div class="hk-pdp-empty__actions">${kind === 'error' ? '<button type="button" class="hk-btn hk-btn--lg" data-pdp-retry>Try again</button>' : '<a class="hk-btn hk-btn--lg" href="products.html">Browse products</a>'}<a class="hk-btn hk-btn--secondary hk-btn--lg" href="#" data-route="request-a-quote">Request a quote</a></div></div>`;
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
    if (m.kind === 'configurable') renderConfigurable(m); else if (m.kind === 'enquiry') renderEnquiry(m); else if (window.HK_GIFTSUITE && HK_GIFTSUITE.SETS[m.sku] && HK_GIFTSUITE.set(m.sku)) renderGiftSet(m); else renderStandard(m);
    renderRelated(m);
  }
  if (demo === 'loading') return; // keep the skeleton for review
  setTimeout(start, 250); // simulated fetch, matching the listing page
})();
