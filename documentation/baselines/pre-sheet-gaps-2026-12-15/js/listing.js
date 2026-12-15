/* ==========================================================================
   HAK Plus — Product listing page (v2.13.0, D-216)
   One filter state drives everything: the sidebar, the "Shop by occasion"
   pills, the active-filter chips, the mobile drawer, sorting, pagination and
   the URL (so a filtered page can be shared, bookmarked or reopened with Back).
   Data comes from catalogue.js (prototype). Nothing here calls a backend:
   cart, quote, wishlist and compare are front-end demonstrations.
   ========================================================================== */
(function () {
  'use strict';
  const C = window.HK_CATALOGUE;
  const root = document.querySelector('[data-hk-plp]');
  if (!C || !root) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = (m, o) => window.HK && window.HK.toast && window.HK.toast(m, o);
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const session = {
    get(k, f) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  };
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo'); // prototype only: ?demo=loading | error

  /* ---------------------------------------------------------------------
     Facets: shown only when products in view carry the attribute
     --------------------------------------------------------------------- */
  const catBySlug = Object.fromEntries(C.categories.map((c) => [c.slug, c]));
  const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]).map(String);
  const FACETS = [
    { key: 'sub', title: 'Category', open: true, get: (p, s) => arr(s.cat ? p.sub : p.cat) },
    { key: 'stock', title: 'Availability', open: true, get: (p) => arr(p.stock) },
    { key: 'units', title: 'Units available', open: true, range: true },
    { key: 'price', title: 'Price (AED)', open: true, range: true },
    { key: 'colour', title: 'Colour', open: true, colour: true, get: (p) => arr(p.colours) },
    // D-389: apparel attributes; cats = only on these category pages (and their subcategories)
    { key: 'style', title: 'Style', cats: ['apparel'], get: (p) => arr(p.style) },
    { key: 'sizes', title: 'Size', cats: ['apparel'], get: (p) => arr(p.sizes) },
    { key: 'fit', title: 'Fit', cats: ['apparel'], get: (p) => arr(p.fit) },
    { key: 'level', title: 'Gift level', get: (p) => arr(p.level) },
    { key: 'festival', title: 'Festival or event', get: (p) => arr(p.festival) },
    { key: 'purpose', title: 'Application', get: (p) => arr(p.purpose) }, // D-406: uses such as Corporate uniforms; a product can have several
    { key: 'method', title: 'Printing technique', get: (p) => arr(p.method) },
    { key: 'material', title: 'Main material', get: (p) => arr(p.material) },
    { key: 'size', title: 'Item size', get: (p) => arr(p.size) },
    { key: 'gsm', title: 'Grammage', get: (p) => arr(p.gsm) },
    { key: 'badge', title: 'Product label', get: (p) => arr(p.badge).filter((k) => C.labels.badge[k]) }, // D-485: retired tags (Sale) never become a filter value
    { key: 'eco', title: 'Sustainability', get: (p) => arr(p.eco) },
    { key: 'brand', title: 'Brand', get: (p) => arr(p.brand) },
  ];
  const LIST_KEYS = FACETS.filter((f) => !f.range).map((f) => f.key);
  /* D-389: data-driven page context. A subcategory page (D-371: a category with exactly one subcategory chosen) whose
     catalogue subInfo has `facets` becomes its own listing: the subcategory is its scope (filters, counts, chips and
     Clear all keep it), and the config sets the filter groups and their order (open = expanded first), group titles,
     the collection row, the card spec line and the marketing section. A category can carry the same keys. Pages without
     a config keep the defaults below, so new listing pages (bottles, pens…) need data, not new code or CSS. */
  function subPageOf(s) {
    const cat = s.cat && !s.q ? catBySlug[s.cat] : null;
    if (!cat || s.f.sub.size !== 1) return null;
    const key = [...s.f.sub][0]; const si = cat.subInfo && cat.subInfo[key];
    // D-406: every subcategory page is its own scope (Bottles as T-shirts): same breadcrumb, filters and Clear all;
    // a subcategory without its own facet list keeps the default filters, minus Category
    return cat.subs[key] ? { key, ...(si || {}) } : null;
  }
  function pageCfg(s) { const sp = subPageOf(s); if (sp) return sp; const cat = s.cat && !s.q ? catBySlug[s.cat] : null; return cat && cat.facets ? cat : null; }
  const lockedSub = (s) => { const sp = subPageOf(s); return sp ? sp.key : ''; };
  const scopeKey = (s) => `${s.cat}|${s.q}|${lockedSub(s)}`;
  function facetsFor(s) {
    const cfg = pageCfg(s);
    if (cfg && cfg.facets) return cfg.facets.map((k) => FACETS.find((f) => f.key === k)).filter(Boolean);
    if (cfg) return FACETS.filter((f) => f.key !== 'sub' && (!f.cats || f.cats.includes(s.cat)));
    return FACETS.filter((f) => !f.cats || f.cats.includes(s.cat));
  }
  const facetTitle = (f, s) => { const cfg = pageCfg(s); return (cfg && cfg.titles && cfg.titles[f.key]) || f.title; };
  const facetOpen = (f, s) => { const cfg = pageCfg(s); return cfg && cfg.open ? cfg.open.includes(f.key) : true; };
  const RANGE_KEYS = FACETS.filter((f) => f.range).map((f) => f.key);
  /* Range filters (price D-223, units available D-269): one slider + min/max boxes each.
     value(p) returns null when the product has no figure; those products are hidden while that range is set. */
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const RANGES = {
    price: { q: ['min', 'max'], noun: 'price', pre: 'AED', unitText: ' in AED', value: (p) => priceOf(p), text: (v) => `AED ${fmt(v)}`,
      chip: (a, b) => (a != null && b != null ? `AED ${fmt(a)}–${fmt(b)}` : a != null ? `From AED ${fmt(a)}` : `Up to AED ${fmt(b)}`),
      help: 'Products with a price on request are hidden while a price range is set.' },
    units: { q: ['units_min', 'units_max'], noun: 'units available', pre: '', unitText: '', value: (p) => (p.qty == null ? null : p.qty), text: (v) => `${fmt(v)} units`,
      chip: (a, b) => (a != null && b != null ? `${fmt(a)}–${fmt(b)} units` : a != null ? `${fmt(a)}+ units available` : `Up to ${fmt(b)} units`),
      help: 'Made-to-order and sourced products have no stock count, so they are hidden while a units range is set.' },
  };
  const rangeOn = (s, k) => s.r[k].min != null || s.r[k].max != null;
  const SORTS = [
    ['recommended', 'Recommended'], ['best', 'Best sellers first'], ['newest', 'Newest'],
    ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['name', 'Name: A to Z'],
  ];
  const valueLabel = (key, v, s) => {
    if (key === 'sub') return s.cat ? (catBySlug[s.cat].subs[v] || v) : (catBySlug[v] ? catBySlug[v].label : v);
    if (key === 'colour') return C.colours[v] ? C.colours[v].label : v;
    return (C.labels[key] && C.labels[key][v]) || v;
  };
  const valueOrder = (key, s) => {
    if (key === 'sub') return s.cat ? Object.keys(catBySlug[s.cat].subs) : C.categories.map((c) => c.slug);
    if (key === 'colour') return Object.keys(C.colours);
    return Object.keys(C.labels[key] || {});
  };

  /* ---------------------------------------------------------------------
     State <-> URL
     --------------------------------------------------------------------- */
  const blank = () => ({ cat: '', q: '', f: Object.fromEntries(LIST_KEYS.map((k) => [k, new Set()])), r: Object.fromEntries(RANGE_KEYS.map((k) => [k, { min: null, max: null }])), sort: 'recommended', page: 1, view: 'grid' });
  const clone = (s) => ({ ...s, f: Object.fromEntries(LIST_KEYS.map((k) => [k, new Set(s.f[k])])), r: Object.fromEntries(RANGE_KEYS.map((k) => [k, { ...s.r[k] }])) });
  const num = (v) => (v === '' || v == null || Number.isNaN(Number(v)) ? null : Math.max(0, Number(v)));
  function fromURL() {
    const p = new URLSearchParams(location.search);
    const s = blank();
    const cat = p.get('category') || '';
    s.cat = catBySlug[cat] ? cat : '';
    s.q = (p.get('q') || '').trim().slice(0, 80);
    LIST_KEYS.forEach((k) => (p.get(k) || '').split(',').filter(Boolean).forEach((v) => s.f[k].add(v)));
    RANGE_KEYS.forEach((k) => { const [a, b] = RANGES[k].q; s.r[k] = { min: num(p.get(a)), max: num(p.get(b)) }; });
    s.sort = SORTS.some(([v]) => v === p.get('sort')) ? p.get('sort') : 'recommended';
    s.page = Math.max(1, parseInt(p.get('page'), 10) || 1);
    s.view = p.get('view') === 'list' ? 'list' : 'grid';
    return s;
  }
  function toQuery(s, page = s.page) {
    const p = new URLSearchParams();
    if (s.cat) p.set('category', s.cat);
    if (s.q) p.set('q', s.q);
    LIST_KEYS.forEach((k) => { if (s.f[k].size) p.set(k, [...s.f[k]].join(',')); });
    RANGE_KEYS.forEach((k) => { const [a, b] = RANGES[k].q; if (s.r[k].min != null) p.set(a, s.r[k].min); if (s.r[k].max != null) p.set(b, s.r[k].max); });
    if (s.sort !== 'recommended') p.set('sort', s.sort);
    if (s.view === 'list') p.set('view', 'list');
    if (page > 1) p.set('page', page);
    if (demo) p.set('demo', demo);
    const q = p.toString();
    return q ? `?${q.replace(/%2C/g, ',')}` : location.pathname.split('/').pop() || 'products.html';
  }

  /* ---------------------------------------------------------------------
     Matching, counting and sorting
     --------------------------------------------------------------------- */
  const priceOf = (p) => (C.demoPrices && p.price != null && p.type !== 'quote' && p.stock !== 'quote' ? p.price : null);
  const haystack = (p) => [p.name, p.sku, catBySlug[p.cat] && catBySlug[p.cat].label, p.sub && catBySlug[p.cat].subs[p.sub],
    ...arr(p.material).map((m) => C.labels.material[m]), ...arr(p.colours).map((c) => C.colours[c] && C.colours[c].label)].join(' ').toLowerCase();
  const inScope = (p, s) => (!s.cat || p.cat === s.cat) && (!lockedSub(s) || p.sub === lockedSub(s)) && (!s.q || s.q.toLowerCase().split(/\s+/).every((t) => haystack(p).includes(t)));
  const matches = (p, s, skip) => {
    for (const f of FACETS) {
      if (f.key === skip) continue;
      if (f.range) {
        const { min, max } = s.r[f.key];
        if (min == null && max == null) continue;
        const v = RANGES[f.key].value(p);
        if (v == null || (min != null && v < min) || (max != null && v > max)) return false;
        continue;
      }
      const sel = s.f[f.key];
      if (sel.size && !f.get(p, s).some((v) => sel.has(v))) return false;
    }
    return true;
  };
  const scope = (s) => C.products.filter((p) => inScope(p, s));
  const results = (s) => scope(s).filter((p) => matches(p, s));
  // D-359 (temporary, until HAK chooses a tag option): the recommended order starts with three products that carry
  // both a text tag and an eco attribute, so the three option cards each show both kinds of tag
  const TAG_DEMO = ['HK530', 'HK296', 'HK466'];
  const pinRank = (p) => { const i = TAG_DEMO.indexOf(p.sku); return i < 0 ? TAG_DEMO.length : i; };
  const sorters = {
    recommended: (a, b) => pinRank(a) - pinRank(b) || a.order - b.order,
    best: (a, b) => (b.badge === 'best-seller') - (a.badge === 'best-seller') || a.order - b.order,
    newest: (a, b) => a.newRank - b.newRank || a.order - b.order,
    'price-asc': (a, b) => (priceOf(a) ?? Infinity) - (priceOf(b) ?? Infinity) || a.order - b.order,
    'price-desc': (a, b) => (priceOf(b) ?? -Infinity) - (priceOf(a) ?? -Infinity) || a.order - b.order,
    name: (a, b) => a.name.localeCompare(b.name, 'en'),
  };
  // The subcategory a subcategory page is scoped to is not a filter (D-389)
  const selectedCount = (s) => LIST_KEYS.reduce((n, k) => n + s.f[k].size, 0) + RANGE_KEYS.filter((k) => rangeOn(s, k)).length - (lockedSub(s) ? 1 : 0);

  /* ---------------------------------------------------------------------
     Elements
     --------------------------------------------------------------------- */
  const el = {
    crumbs: $('[data-plp-crumbs]'), title: $('[data-plp-title]'), lead: $('[data-plp-lead]'), media: $('[data-plp-media]'),
    about: $('[data-plp-about]'), aboutText: $('[data-plp-about-text]'), aboutToggle: $('[data-plp-about-toggle]'),
    occWrap: $('[data-plp-occasions-wrap]'), occ: $('[data-plp-occasions]'),
    sidebar: $('[data-plp-sidebar]'), form: $('[data-plp-form]'), groups: $('[data-plp-groups]'), clears: $$('[data-plp-clear]'),
    count: $('[data-plp-count]'), status: $('[data-plp-status]'), chips: $('[data-plp-chips]'), grid: $('[data-plp-grid]'),
    empty: $('[data-plp-empty]'), error: $('[data-plp-error]'), pages: $('[data-plp-pages]'), pagination: $('[data-plp-pagination]'), range: $('[data-plp-range]'),
    sorts: $$('[data-plp-sort]'), views: $$('[data-plp-view]'), resultsTitle: $('[data-plp-results-title]'),
    drawer: $('[data-plp-drawer]'), drawerBody: $('[data-plp-drawer-body]'), drawerCount: $('[data-plp-drawer-count]'), drawerSel: $('[data-plp-drawer-selected]'),
    filterBtn: $('[data-plp-open-drawer]'), filterBadge: $('[data-plp-filter-count]'),
    tray: $('[data-plp-compare]'), trayItems: $('[data-plp-compare-items]'), trayCount: $('[data-plp-compare-count]'), trayNote: $('[data-plp-compare-note]'),
  };

  let state = fromURL();
  let draft = null;           // drawer edits, applied with "Show N products"
  let builtScope = null;      // cat|q the filter groups were built for
  const chosen = {};          // colour picked on a card, per SKU
  const live = () => draft || state;

  /* ---------------------------------------------------------------------
     Intro, breadcrumb, document title
     --------------------------------------------------------------------- */
  /* The subcategory page (D-371): a category with exactly one subcategory chosen, from a homepage tile
     (?category=drinkware&sub=bottles), the subcategory hexagons or the sidebar Category filter */
  const subOf = (s) => (s.cat && !s.q && s.f.sub.size === 1 ? [...s.f.sub][0] : '');
  let introKey = null;
  function renderIntro() {
    const cat = state.cat ? catBySlug[state.cat] : null;
    const sub = cat ? subOf(state) : '';
    const subLabel = sub && cat.subs[sub];
    const key = `${state.cat}|${sub}|${state.q}`;
    if (key === introKey) return;
    introKey = key;
    const crumb = (href, label) => `<li><a href="${href}">${esc(label)}</a></li>`;
    let trail = crumb('index.html', 'Home');
    let seo = null;
    if (state.q) {
      trail += `${crumb('products.html', 'Products')}<li><span aria-current="page">Search results</span></li>`;
      el.title.textContent = `Search results for “${state.q}”`;
      el.media.hidden = true;
    } else {
      const info = cat || C.all;
      const subInfo = (subLabel && cat.subInfo && cat.subInfo[sub]) || null;
      if (subLabel) trail += `${crumb('products.html', 'Products')}${crumb(`products.html?category=${cat.slug}`, cat.label)}<li><span aria-current="page">${esc(subLabel)}</span></li>`;
      else trail += cat ? `${crumb('products.html', 'Products')}<li><span aria-current="page">${esc(cat.label)}</span></li>` : '<li><span aria-current="page">Products</span></li>';
      el.title.textContent = subLabel || info.label;
      el.lead.textContent = (subInfo && subInfo.text) || info.text;
      el.media.hidden = false;
      const img = $('img', el.media);
      const src = (subInfo && subInfo.banner) || info.banner || info.img;
      if (img.getAttribute('src') !== src) img.src = src;
      // D-406: a subcategory page shows its own text, then its category's, so every listing has the same 3-line intro
      seo = subLabel ? [...arr(subInfo && subInfo.seo), ...arr(info.seo)] : info.seo;
      el.media.toggleAttribute('data-proto', !!(subInfo && subInfo.bannerProto));
    }
    renderStory(state.q ? null : pageCfg(state));
    el.crumbs.innerHTML = trail;
    document.title = `${state.q ? `Search: ${state.q}` : (subLabel ? `${subLabel} – ${cat.label}` : (cat ? cat.label : 'Products'))} | HAK Plus`;
    renderAbout(seo);
  }
  /* D-389: marketing section under the grid, before the newsletter, from the page config (title, paragraphs, link) */
  function renderStory(cfg) {
    const box = $('[data-plp-story]');
    if (!box) return;
    const m = cfg && cfg.marketing;
    box.hidden = !m;
    if (!m) return;
    $('[data-plp-story-title]', box).textContent = m.title;
    $('[data-plp-story-text]', box).innerHTML = arr(m.paras).map((t) => `<p>${esc(t)}</p>`).join('');
    const a = $('[data-plp-story-link]', box);
    a.hidden = !m.link;
    if (m.link) { a.href = m.link.href; $('.hk-link__text', a).textContent = m.link.label; }
  }
  /* "About" text under the banner (D-371, client: SEO content on category pages, "click more to see more"):
     three lines (D-406, was two) with Read more beside the text, then the rest. Hidden where a category has no text yet. */
  // D-406: closed, the text runs the full banner width for three lines and ends "… Read more" on the third line;
  // open, the paragraphs show in full with Read less after the last one
  let aboutParas = [];
  function clampAbout() {
    if (!el.about || el.about.hidden || !aboutParas.length) return;
    const t = el.aboutText; const btn = el.aboutToggle;
    const hadFocus = document.activeElement === btn;
    if (el.about.classList.contains('is-open')) {
      t.innerHTML = aboutParas.map((x) => `<p>${esc(x)}</p>`).join('');
      t.lastElementChild.append(' ', btn); btn.hidden = false;
    } else {
      const full = aboutParas.join(' ');
      const para = document.createElement('p'); const span = document.createElement('span');
      para.append(span, ' ', btn); t.replaceChildren(para);
      const max = parseFloat(getComputedStyle(t).lineHeight) * 3 + 2;
      span.textContent = full; btn.hidden = true;
      if (para.offsetHeight > max) {
        btn.hidden = false;
        const cut = (n) => `${full.slice(0, n).replace(/[\s,.;:]+\S*$/, '')}…`;
        let lo = 0; let hi = full.length;
        while (lo < hi) { const mid = (lo + hi + 1) >> 1; span.textContent = cut(mid); if (para.offsetHeight <= max) lo = mid; else hi = mid - 1; }
        span.textContent = cut(lo);
      }
    }
    if (hadFocus) btn.focus({ preventScroll: true });
  }
  function renderAbout(paras) {
    if (!el.about) return;
    aboutParas = arr(paras).filter(Boolean);
    el.about.hidden = !aboutParas.length;
    if (!aboutParas.length) return;
    el.about.classList.toggle('is-open', false);
    el.aboutToggle.setAttribute('aria-expanded', 'false');
    el.aboutToggle.textContent = 'Read more';
    clampAbout();
  }
  if (el.aboutToggle) el.aboutToggle.addEventListener('click', () => {
    const open = !el.about.classList.contains('is-open');
    el.about.classList.toggle('is-open', open);
    el.aboutToggle.setAttribute('aria-expanded', String(open));
    el.aboutToggle.textContent = open ? 'Read less' : 'Read more';
    clampAbout();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(clampAbout); // measure again with the web font
  if (el.about && 'ResizeObserver' in window) { let w = 0; new ResizeObserver(([e]) => { const nw = Math.round(e.contentRect.width); if (nw !== w) { w = nw; clampAbout(); } }).observe(el.about); }

  /* ---------------------------------------------------------------------
     Filter groups (built per scope, updated in place)
     --------------------------------------------------------------------- */
  const MORE_AFTER = 6;
  function buildFilters() {
    const s = state;
    builtScope = scopeKey(s);
    const pool = scope(s);
    const html = facetsFor(s).map((f) => {
      const title = facetTitle(f, s);
      const id = `pf-${f.key}`;
      let body = '';
      if (f.range) {
        const R = RANGES[f.key];
        const vals = pool.map(R.value).filter((v) => v != null);
        if (!vals.length) return '';
        // Slider bounds: the lowest and highest figure in this category or search (D-223)
        const lo = Math.floor(Math.min(...vals)); const hi = Math.max(lo + 1, Math.ceil(Math.max(...vals)));
        const pre = R.pre ? `<span class="hk-plp-range__cur" aria-hidden="true">${R.pre}</span>` : '';
        const box = (end, ph) => `${pre}<label class="sr-only" for="${id}-${end}">${end === 'min' ? 'Minimum' : 'Maximum'} ${R.noun}${R.unitText}</label><input class="hk-input hk-input--sm hk-num" id="${id}-${end}" name="${R.q[end === 'min' ? 0 : 1]}" type="number" inputmode="numeric" min="0" step="1" placeholder="${ph}" data-plp-range-box="${end}">`;
        body = `<div class="hk-plp-range" data-plp-range="${f.key}">
            <div class="hk-plp-slider" data-plp-slider-wrap>
              <span class="hk-plp-slider__track" aria-hidden="true"><span class="hk-plp-slider__fill"></span></span>
              <input class="hk-plp-slider__input" type="range" min="${lo}" max="${hi}" step="1" value="${lo}" aria-label="Minimum ${R.noun}" data-plp-slider="min">
              <input class="hk-plp-slider__input" type="range" min="${lo}" max="${hi}" step="1" value="${hi}" aria-label="Maximum ${R.noun}" data-plp-slider="max">
            </div>
            <div class="hk-filter__range hk-plp-range__inputs">${box('min', lo)}<span aria-hidden="true">–</span>${box('max', hi)}</div>
            <p class="hk-plp-range__msg" data-plp-range-msg aria-live="polite"></p>
            <p class="hk-help">${R.help}</p></div>`;
      } else {
        const present = new Set(pool.flatMap((p) => f.get(p, s)));
        const values = valueOrder(f.key, s).filter((v) => present.has(v));
        [...present].forEach((v) => { if (!values.includes(v)) values.push(v); });
        if (!values.length) return '';
        const opts = values.map((v, i) => {
          const lbl = esc(valueLabel(f.key, v, s));
          const more = i >= MORE_AFTER ? ' data-plp-more' : '';
          if (f.colour) {
            const c = C.colours[v] || { hex: '#ccc' };
            return `<button type="button" class="hk-filter__colour hk-plp-colour"${more} data-facet="colour" data-value="${esc(v)}" aria-pressed="false"><span class="hk-swatch__dot" style="--swatch:${c.hex}" aria-hidden="true"></span><span>${lbl}</span><span class="hk-plp-option__count" data-plp-count-for><span class="sr-only">, </span><span data-n></span><span class="sr-only"> products</span></span></button>`;
          }
          // D-362: the Category facet uses the hexagon checkbox (client); other facets keep the square
          return `<label class="hk-check${f.key === 'sub' ? ' hk-check--hex' : ''} hk-plp-option"${more}><input type="checkbox" name="${f.key}" value="${esc(v)}" data-facet="${f.key}"><span class="hk-plp-option__label">${lbl}</span><span class="hk-plp-option__count" data-plp-count-for><span class="sr-only">, </span><span data-n></span><span class="sr-only"> products</span></span></label>`;
        }).join('');
        const moreBtn = values.length > MORE_AFTER ? `<button type="button" class="hk-btn--link hk-plp-more" data-plp-more-toggle aria-expanded="false" aria-controls="${id}-list"><span data-label>Show ${values.length - MORE_AFTER} more</span><span class="material-symbols-rounded icon-20" aria-hidden="true">expand_more</span></button>` : '';
        body = f.colour
          ? `<div class="hk-filter__colours" id="${id}-list" role="group" aria-label="${title}">${opts}</div>${moreBtn}`
          : `<fieldset class="hk-plp-fieldset"><legend class="sr-only">${title}</legend><div class="hk-filter__options" id="${id}-list">${opts}</div></fieldset>${moreBtn}`;
      }
      // Every filter group starts open (client, D-225), except on a configured page, which lists its open groups (D-389)
      const open = facetOpen(f, s);
      return `<div class="hk-accordion__item hk-filter hk-plp-group" data-plp-group="${f.key}">
        <h3 class="hk-accordion__heading"><button type="button" class="hk-accordion__trigger" aria-expanded="${open}" aria-controls="${id}" id="${id}-t"><span class="hk-plp-group__name">${title}<span class="hk-plp-group__count" data-plp-group-count hidden></span></span><span class="material-symbols-rounded" aria-hidden="true">expand_more</span></button></h3>
        <div class="hk-accordion__panel" id="${id}" role="region" aria-labelledby="${id}-t"><div><div class="hk-plp-group__body">
          <button type="button" class="hk-btn--link hk-plp-reset" data-plp-reset="${f.key}" hidden>Reset <span class="sr-only">${title}</span></button>${body}</div></div></div>
      </div>`;
    }).join('');
    el.groups.innerHTML = html;
    if (window.HK && window.HK.init) window.HK.init(el.groups);
    buildOccasions();
  }
  function updateFilters() {
    const s = live();
    const pool = scope(s);
    FACETS.forEach((f) => {
      const group = $(`[data-plp-group="${f.key}"]`, el.groups);
      if (!group) return;
      let active = 0;
      if (f.range) {
        const { min, max } = s.r[f.key];
        $('[data-plp-range-box="min"]', group).value = min ?? '';
        $('[data-plp-range-box="max"]', group).value = max ?? '';
        setSlider(group, min, max);
        active = rangeOn(s, f.key) ? 1 : 0;
      } else {
        const base = pool.filter((p) => matches(p, s, f.key));
        const counts = {};
        base.forEach((p) => f.get(p, s).forEach((v) => { counts[v] = (counts[v] || 0) + 1; }));
        $$('[data-facet]', group).forEach((opt) => {
          const v = opt.dataset.value || opt.value;
          const on = s.f[f.key].has(v);
          const n = counts[v] || 0;
          if (opt.tagName === 'INPUT') { opt.checked = on; opt.disabled = !n && !on; } else { opt.setAttribute('aria-pressed', String(on)); opt.disabled = !n && !on; }
          const wrap = opt.closest('.hk-plp-option') || opt;
          wrap.classList.toggle('is-empty', !n && !on);
          $('[data-n]', wrap).textContent = n;
          if (on) wrap.removeAttribute('data-plp-hidden');
        });
        active = s.f[f.key].size;
        const toggle = $('[data-plp-more-toggle]', group);
        const open = toggle && toggle.getAttribute('aria-expanded') === 'true';
        $$('[data-plp-more]', group).forEach((o) => { const sel = o.querySelector('input:checked') || o.getAttribute('aria-pressed') === 'true'; o.hidden = !open && !sel; });
      }
      const badge = $('[data-plp-group-count]', group);
      badge.hidden = !active;
      badge.textContent = active ? `${active}` : '';
      badge.setAttribute('aria-label', `${active} selected`);
      $('[data-plp-reset]', group).hidden = !active;
    });
    syncOccasions();
  }

  /* Occasion pills: shortcuts into the Festival and Purpose filters */
  /* On a category page the hexagon row lists its subcategories instead of occasions (D-371):
     "All <category>" first (every product, the default), then each subcategory that has products.
     Occasions stay available in the sidebar's Festival and Purpose filters. */
  let rowMode = 'occasion';
  // The occasion row's filter keys (All products and search only since D-487)
  const rowKeys = () => ['festival', 'purpose'];
  function buildOccasions() {
    const pool = scope(state);
    // D-406: the hexagons are the category hierarchy on every listing: the parent category's "All" entry and its
    // product categories (siblings), counted from the whole category. Uses (applications) are a sidebar filter instead.
    const catH = state.cat && !state.q ? catBySlug[state.cat] : null;
    const catPool = catH ? C.products.filter((p) => p.cat === catH.slug) : [];
    const subsH = catH ? Object.keys(catH.subs).filter((k) => catPool.some((p) => p.sub === k)) : [];
    // D-487: every category and subcategory page shows the hierarchy, even when the parent has a single product
    // category (Lanyards and accessories: All lanyards and accessories · Lanyards). Uses and occasions (National Day,
    // Onboarding, Corporate events…) are never hexagons on a category page; they stay in the Application filter.
    // Only categories that hold products are listed, so empty ones (Reel badges, ID card holders) are not invented.
    const cat = catH; const subs = subsH;
    if (cat && subs.length) {
      rowMode = 'sub';
      const label = `${cat.label} categories`;
      el.occWrap.setAttribute('aria-label', label); el.occ.setAttribute('aria-label', label);
      el.occWrap.hidden = false;
      const icon = (k) => (cat.subInfo && cat.subInfo[k] && cat.subInfo[k].icon) || 'category';
      const hexS = (v, text, ic, tone) => `<button type="button" class="hk-plp-occ" style="--_tone:var(--hk-cat-${tone}-icon)" data-plp-occ="${v}" aria-pressed="false"><span class="hk-plp-occ__icon" aria-hidden="true"><span class="material-symbols-rounded">${ic}</span></span><span class="hk-plp-occ__name">${esc(text)}</span><span class="hk-plp-occ__count" data-plp-occ-count></span></button>`;
      el.occ.innerHTML = hexS('all', `All ${cat.label.toLowerCase()}`, 'apps', 2) + subs.map((k, i) => hexS(`sub:${k}`, cat.subs[k], icon(k), (i % 6) + 1)).join('');
      el.occ.scrollLeft = 0; requestAnimationFrame(() => { if (typeof occArrows === 'function') occArrows(); });
      return;
    }
    // A category page without product categories that hold products has no hexagon row (nothing to switch to)
    if (cat) { rowMode = 'occasion'; el.occWrap.hidden = true; el.occ.innerHTML = ''; return; }
    // All products and search results: occasion shortcuts into the Festival and Application filters
    rowMode = 'occasion';
    el.occWrap.setAttribute('aria-label', 'Shop by occasion'); el.occ.setAttribute('aria-label', 'Shop by occasion');
    const items = C.occasions.filter((o) => pool.some((p) => arr(p[o.key]).includes(o.value)));
    el.occWrap.hidden = !items.length;
    const hex = (occ, label, icon, tone) => `<button type="button" class="hk-plp-occ" style="--_tone:var(--hk-cat-${tone}-icon)" data-plp-occ="${occ}" aria-pressed="false"><span class="hk-plp-occ__icon" aria-hidden="true"><span class="material-symbols-rounded">${icon}</span></span><span class="hk-plp-occ__name">${esc(label)}</span><span class="hk-plp-occ__count" data-plp-occ-count></span></button>`;
    el.occ.innerHTML = hex('all', 'All', 'apps', 2) + items.map((o) => hex(`${o.key}:${o.value}`, C.labels[o.key][o.value], o.icon || 'redeem', o.tone || 2)).join('');
    el.occ.scrollLeft = 0; requestAnimationFrame(() => { if (typeof occArrows === 'function') occArrows(); });
  }
  function syncOccasions() {
    const s = state;
    if (rowMode === 'sub') {
      // Counts keep the other filters and ignore the subcategory choice
      const base = clone(s); base.f.sub = new Set();
      const pool = scope(base).filter((p) => matches(p, base));
      $$('[data-plp-occ]', el.occ).forEach((b) => {
        const [k, v] = b.dataset.plpOcc.split(':');
        b.setAttribute('aria-pressed', String(k === 'all' ? !s.f.sub.size : s.f.sub.has(v)));
        const n = k === 'all' ? pool.length : pool.filter((p) => p.sub === v).length;
        $('[data-plp-occ-count]', b).textContent = `${n} ${n === 1 ? 'product' : 'products'}`;
      });
      return;
    }
    // Counts: what each occasion would show with the other filters kept and no occasion chosen (D-221)
    const keys = rowKeys();
    const base = clone(s); keys.forEach((k) => { base.f[k] = new Set(); });
    const pool = scope(base).filter((p) => matches(p, base));
    $$('[data-plp-occ]', el.occ).forEach((b) => {
      const [k, v] = b.dataset.plpOcc.split(':');
      b.setAttribute('aria-pressed', String(k === 'all' ? keys.every((kk) => !s.f[kk].size) : s.f[k].has(v)));
      const n = k === 'all' ? pool.length : pool.filter((p) => arr(p[k]).includes(v)).length;
      $('[data-plp-occ-count]', b).textContent = `${n} ${n === 1 ? 'product' : 'products'}`;
    });
  }

  /* ---------------------------------------------------------------------
     Product cards (homepage card v5 + listing variant)
     --------------------------------------------------------------------- */
  const IMG = C.imagePath;
  const SW_MAX = 6;
  // Shared commerce components (main.js, D-265): this page passes data, HK builds the markup
  // D-360: a configurable product's price is its lowest tier, so it reads "From"
  // D-389: priceBasis names the quantity the starting price needs ("From AED 5.50 at 1,000+ pieces"), so it never reads as a single-piece price
  const priceSpec = (p) => { const v = priceOf(p); return v == null ? { type: 'request' } : p.priceFrom && p.priceBasis ? { type: 'tiered', value: v, note: p.priceBasis } : { type: p.priceFrom ? 'from' : 'fixed', value: v }; };
  // D-390: listing cards never show quantities, and limited stock reads "In stock" (exact availability is on the product page)
  const STOCK_KEY = { in: 'in', low: 'in', mto: 'mto', quote: 'sourced', out: 'out' };
  // Family-level stock by default; with a colour filter on, the matching variant's stock where the data has it
  const stockSpec = (p) => {
    const key = STOCK_KEY[p.stock] || 'in';
    const want = [...state.f.colour].filter((c) => arr(p.colours).includes(c));
    if (want.length === 1 && p.colourStock && p.colourStock[want[0]]) return { key: STOCK_KEY[p.colourStock[want[0]]] || p.colourStock[want[0]], detail: C.colours[want[0]].label };
    return { key };
  };
  // D-389: a subcategory can name the attributes on its card spec line (T-shirts: fabric · weight); p.specs overrides
  const cardSpecKeys = (p) => { const c = catBySlug[p.cat]; const si = c && c.subInfo && p.sub && c.subInfo[p.sub]; return si && si.cardSpecs; };
  const attrLine = (p) => {
    if (p.specs) return p.specs;
    const keys = cardSpecKeys(p);
    if (keys) return keys.map((k) => arr(p[k]).map((v) => valueLabel(k, v, state)).join(' or ')).filter(Boolean).join(' · ');
    const parts = [];
    if (p.size) parts.push(C.labels.size[p.size]);
    const mats = arr(p.material).slice(0, 2).map((m) => C.labels.material[m]);
    if (mats.length) { const m = mats.map((x, i) => (i || parts.length ? x.toLowerCase() : x)).join(' and '); parts.push(m); }
    if (!parts.length && p.sub && catBySlug[p.cat]) parts.push(catBySlug[p.cat].subs[p.sub]);
    return parts.join(' · ');
  };
  // Product detail page (v2.14.0, D-217): product.html?sku=…&colour=…
  const pdpHref = (p, pick) => `product.html?sku=${encodeURIComponent(p.sku)}${pick ? `&colour=${pick}` : ''}`;
  const altHref = (p) => { const q = new URLSearchParams({ category: p.cat }); if (p.sub) q.set('sub', p.sub); const use = arr(p.purpose)[0]; if (use) q.set('purpose', use); q.set('stock', 'in,mto'); return `products.html?${q.toString().replace(/%2C/g, ',')}`; };
  // Context-sensitive action from real purchasing eligibility
  const CARD_DETAILS = true;
  function actionSpec(p) {
    const pick = chosen[p.sku];
    // D-408: every listing card's action is View details (the product page, with the chosen colour); buying,
    // options and quotes happen there. The eligibility rules below stay for a later return to card actions.
    if (CARD_DETAILS) return { kind: 'details', href: pdpHref(p, pick) };
    // D-389: out of stock with alternatives → the same collection, in stock or made to order
    if (p.stock === 'out' && p.alternatives) return { kind: 'alternatives', href: altHref(p) };
    if (p.stock === 'out' || p.type === 'quote' || p.stock === 'quote') return { kind: 'quote' };
    if (p.type === 'custom') return { kind: 'customise', href: pdpHref(p) };
    if (priceOf(p) == null) return { kind: 'quote' };
    // D-389: products sold in sizes need a size (and colour) on the product page; the card never adds an arbitrary variant
    if (arr(p.sizes).length > 1) return { kind: 'select', href: pdpHref(p, pick) };
    if (p.type === 'variant' && !pick) return { kind: 'select', attrs: `data-plp-select="${p.sku}"` };
    return { kind: 'cart' };
  }
  const actionName = (p) => (chosen[p.sku] ? `${p.name}, ${C.colours[chosen[p.sku]].label}` : p.name);
  const action = (p) => HK.actionHTML(actionSpec(p), actionName(p));
  const wish = () => new Set(session.get('hk-plp-wishlist', []));
  const compareList = () => session.get('hk-plp-compare', []);
  // D-484: the D-359 tag option slots are gone; every card uses the approved gold ribbon and round material icons (HK.productCard default)
  function card(p) {
    const pick = chosen[p.sku];
    const inCompare = compareList().includes(p.sku);
    return HK.productCard({
      sku: p.sku, brand: p.brand, name: p.name, href: pdpHref(p, pick),
      img: IMG + ((pick && p.colourImg && p.colourImg[pick]) || p.img), alt: p.alt ? IMG + p.alt : '',
      badges: p.badges || (p.badge ? [p.badge] : []), attrs: arr(p.eco), specs: attrLine(p),
      colours: arr(p.colours).map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex })), selected: pick,
      price: priceSpec(p), stock: stockSpec(p), action: actionSpec(p), actionName: actionName(p),
    }, {
      variant: 'expanded', id: `plp-${p.sku.toLowerCase()}`, cls: `hk-plp-card${inCompare ? ' is-compared' : ''}`,
      swatchMax: SW_MAX, swatchAttrs: `data-plp-swatches="${p.sku}"`, nameAttrs: 'data-plp-product', ctaAttrs: 'data-plp-cta',
      wishlist: { pressed: wish().has(p.sku), attrs: `data-plp-wish="${p.sku}"` },
      compare: { pressed: inCompare, attrs: `data-plp-compare-toggle="${p.sku}"` },
    });
  }
  const skeleton = (n) => Array.from({ length: n }, () => '<li class="hk-plp-skel" aria-hidden="true"><div class="hk-skeleton hk-skeleton--media"></div><div class="hk-skeleton hk-skeleton--text" style="inline-size:85%"></div><div class="hk-skeleton hk-skeleton--text" style="inline-size:55%"></div><div class="hk-skeleton hk-skeleton--text" style="inline-size:40%;block-size:1.25rem"></div><div class="hk-skeleton hk-plp-skel__btn"></div></li>').join('');

  /* ---------------------------------------------------------------------
     Chips, toolbar, pagination
     --------------------------------------------------------------------- */
  function renderChips() {
    const s = state;
    const chips = [];
    const locked = lockedSub(s);
    LIST_KEYS.forEach((k) => s.f[k].forEach((v) => { if (!(k === 'sub' && v === locked)) chips.push({ k, v, label: `${k === 'colour' ? 'Colour: ' : ''}${valueLabel(k, v, s)}` }); }));
    RANGE_KEYS.forEach((k) => { if (rangeOn(s, k)) chips.push({ k, v: '', label: RANGES[k].chip(s.r[k].min, s.r[k].max) }); });
    el.chips.hidden = !chips.length;
    el.chips.innerHTML = chips.map((c) => `<span class="hk-chip">${c.k === 'colour' ? HK.swatchDot(c.v) : ''}${esc(c.label)}<button type="button" class="hk-chip__remove" data-plp-chip="${c.k}" data-value="${esc(c.v)}" aria-label="Remove filter: ${esc(c.label)}"><span class="material-symbols-rounded" aria-hidden="true">close</span></button></span>`).join('')
      + (chips.length > 1 ? '<button type="button" class="hk-btn--link hk-plp-chips__clear" data-plp-clear>Clear all</button>' : '');
    el.clears.forEach((b) => { if (b.closest('[data-plp-sidebar], .hk-plp-bar')) b.hidden = !chips.length; });
    const n = selectedCount(s);
    el.filterBadge.hidden = !n;
    el.filterBadge.textContent = n;
    el.filterBtn.setAttribute('aria-label', `Filter and sort${n ? `, ${n} filter${n === 1 ? '' : 's'} selected` : ''}`);
  }
  function pageList(cur, total) {
    const want = new Set([1, total, cur - 1, cur, cur + 1].filter((n) => n >= 1 && n <= total));
    const out = []; let last = 0;
    [...want].sort((a, b) => a - b).forEach((n) => { if (n - last > 1) out.push('…'); out.push(n); last = n; });
    return out;
  }
  function renderPagination(total, pages) {
    const s = state;
    el.pages.hidden = !total;
    const from = (s.page - 1) * C.pageSize + 1;
    const to = Math.min(total, s.page * C.pageSize);
    if (pages <= 1) { el.pagination.innerHTML = ''; el.pagination.hidden = true; return; }
    el.pagination.hidden = false;
    const link = (n, label, cls = '', extra = '') => `<a class="hk-pagination__link${cls}" href="${esc(toQuery(s, n))}" data-plp-page="${n}"${extra}>${label}</a>`;
    const prev = s.page > 1 ? link(s.page - 1, '<span class="material-symbols-rounded icon-20 icon-dir" aria-hidden="true">chevron_left</span><span>Previous</span>', ' hk-pagination__link--dir', ' aria-label="Previous page"') : '<span class="hk-pagination__link hk-pagination__link--dir" aria-disabled="true"><span class="material-symbols-rounded icon-20 icon-dir" aria-hidden="true">chevron_left</span><span>Previous</span></span>';
    const next = s.page < pages ? link(s.page + 1, '<span>Next</span><span class="material-symbols-rounded icon-20 icon-dir" aria-hidden="true">chevron_right</span>', ' hk-pagination__link--dir', ' aria-label="Next page"') : '<span class="hk-pagination__link hk-pagination__link--dir" aria-disabled="true"><span>Next</span><span class="material-symbols-rounded icon-20 icon-dir" aria-hidden="true">chevron_right</span></span>';
    el.pagination.innerHTML = `<li>${prev}</li>${pageList(s.page, pages).map((n) => (n === '…' ? '<li><span class="hk-pagination__ellipsis" aria-hidden="true">…</span></li>' : `<li${Math.abs(n - s.page) > 1 && n !== 1 && n !== pages ? ' class="hk-pagination__page--far"' : ''}>${link(n, n, '', `${n === s.page ? ' aria-current="page"' : ''} aria-label="Page ${n}"`)}</li>`)).join('')}<li>${next}</li>`;
  }

  /* ---------------------------------------------------------------------
     Render
     --------------------------------------------------------------------- */
  let firstRender = true;
  function render({ announce = true } = {}) {
    const s = state;
    if (builtScope !== scopeKey(s)) buildFilters();
    renderIntro();
    const list = results(s).sort(sorters[s.sort]);
    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / C.pageSize));
    if (s.page > pages) s.page = pages;
    const slice = list.slice((s.page - 1) * C.pageSize, s.page * C.pageSize);
    el.error.hidden = true;
    el.grid.hidden = !total;
    el.grid.classList.toggle('hk-plp-grid--list', s.view === 'list');
    el.grid.innerHTML = slice.map(card).join('');
    el.grid.setAttribute('aria-busy', 'false');
    if (window.HK && window.HK.init) window.HK.init(el.grid);
    el.empty.hidden = !!total;
    if (!total) renderEmpty();
    const noun = `product${total === 1 ? '' : 's'}`;
    // "Showing 1–24 of 39 products" sits in the top bar (D-228); phones keep the short "39 products"
    const from = total ? (s.page - 1) * C.pageSize + 1 : 0; const to = Math.min(total, s.page * C.pageSize);
    const span = total > C.pageSize ? `<span class="hk-plp-count__range">Showing ${from}–${to} of </span>` : '';
    el.count.innerHTML = `${span}<strong>${total}</strong> ${noun}${s.q ? ` for “${esc(s.q)}”` : ''}`;
    if (s.q) el.lead.textContent = total ? `${total} ${noun} match your search.` : 'No products match your search yet.';
    el.sorts.forEach((sel) => { sel.value = s.sort; });
    el.views.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.plpView === s.view)));
    renderChips();
    if (!draft) updateFilters();
    renderPagination(total, pages);
    if (announce && !firstRender) el.status.textContent = total ? `${total} ${noun} found${pages > 1 ? `, page ${s.page} of ${pages}` : ''}.` : 'No products match these filters.';
    firstRender = false;
  }
  function renderEmpty() {
    const s = state;
    const hasFilters = selectedCount(s) > 0;
    // D-280: Mrs Giftmate empty state; the copy follows the context (search or filters)
    $('[data-plp-empty-title]').textContent = s.q && !hasFilters ? `No results for “${s.q}”` : 'Couldn’t find the right gift?';
    $('[data-plp-empty-text]').textContent = s.q && !hasFilters
      ? 'Check the spelling, try a shorter word or browse a category, or let our team help you find what you need.'
      : 'Try adjusting your filters, or let our team help you find what you need.';
    $$('[data-plp-clear]', el.empty).forEach((b) => { b.hidden = !hasFilters; });
    // Recovery: the filters whose removal would bring results back
    const tips = [];
    LIST_KEYS.forEach((k) => s.f[k].forEach((v) => {
      if (k === 'sub' && v === lockedSub(s)) return;
      const t = clone(s); t.f[k].delete(v);
      const n = results(t).length;
      if (n) tips.push(`<button type="button" class="hk-filter-chip" data-plp-chip="${k}" data-value="${esc(v)}">Remove “${esc(valueLabel(k, v, s))}” (${n})</button>`);
    }));
    RANGE_KEYS.forEach((k) => { if (!rangeOn(s, k)) return; const t = clone(s); t.r[k] = { min: null, max: null }; const n = results(t).length; if (n) tips.push(`<button type="button" class="hk-filter-chip" data-plp-chip="${k}" data-value="">Remove ${RANGES[k].noun} range (${n})</button>`); });
    if (!hasFilters && s.q) tips.push(...C.categories.slice(0, 4).map((c) => `<a class="hk-filter-chip" href="products.html?category=${c.slug}">${esc(c.label)}</a>`));
    $('[data-plp-empty-suggest]').innerHTML = tips.length ? `<div class="hk-filter-chips">${tips.slice(0, 5).join('')}</div>` : '';
  }

  /* Commit a new state: re-render and keep the URL in step.
     Page changes add a history entry (Back returns to the previous page); filter changes replace it. */
  function commit(next, { push = false, toTop = false } = {}) {
    state = next;
    history[push ? 'pushState' : 'replaceState']({ plp: true }, '', toQuery(state));
    render();
    if (toTop) {
      const top = ($('.hk-plp-bar') || el.resultsTitle.closest('.hk-plp-results')).getBoundingClientRect().top;
      const header = ($('.hk-header') || { offsetHeight: 0 }).offsetHeight;
      if (top < header) window.scrollBy({ top: top - header - 16, behavior: reduced() ? 'auto' : 'smooth' });
      el.resultsTitle.focus({ preventScroll: true });
    }
  }
  const withFilter = (fn) => {
    const next = clone(live());
    fn(next);
    next.page = 1;
    if (draft) { draft = next; updateFilters(); updateDrawer(); } else commit(next);
  };

  /* Range slider (price, units available): two native range inputs over one track; the fill shows the chosen span (D-223) */
  function setSlider(scopeEl, min, max) {
    const wrap = $('[data-plp-slider-wrap]', scopeEl);
    if (!wrap) return;
    const a = $('[data-plp-slider="min"]', wrap); const b = $('[data-plp-slider="max"]', wrap);
    const lo = Number(a.min); const hi = Number(a.max);
    const clamp = (v, d) => Math.min(hi, Math.max(lo, v == null ? d : v));
    if (min !== undefined) a.value = clamp(min, lo);
    if (max !== undefined) b.value = clamp(max, hi);
    const pct = (v) => `${((Number(v) - lo) / (hi - lo)) * 100}%`;
    wrap.style.setProperty('--_a', pct(a.value)); wrap.style.setProperty('--_b', pct(b.value));
    const R = RANGES[wrap.closest('[data-plp-range]').dataset.plpRange];
    a.setAttribute('aria-valuetext', R.text(a.value)); b.setAttribute('aria-valuetext', R.text(b.value));
    // keep the minimum handle reachable when both handles meet at the top end
    a.classList.toggle('is-top', Number(a.value) > (lo + hi) / 2);
  }
  el.form.addEventListener('input', (e) => {
    const t = e.target;
    if (!t.matches('[data-plp-slider]')) return;
    const wrap = t.closest('[data-plp-slider-wrap]');
    const a = $('[data-plp-slider="min"]', wrap); const b = $('[data-plp-slider="max"]', wrap);
    if (Number(a.value) > Number(b.value)) { if (t === a) a.value = b.value; else b.value = a.value; }
    setSlider(wrap.parentElement);
    const range = wrap.closest('[data-plp-range]');
    $('[data-plp-range-box="min"]', range).value = a.value === a.min ? '' : a.value;
    $('[data-plp-range-box="max"]', range).value = b.value === b.max ? '' : b.value;
  });

  /* ---------------------------------------------------------------------
     Events
     --------------------------------------------------------------------- */
  el.form.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('input[type="checkbox"][data-facet]')) withFilter((s) => { if (t.checked) s.f[t.dataset.facet].add(t.value); else s.f[t.dataset.facet].delete(t.value); });
    if (t.matches('[data-plp-slider]')) {
      const wrap = t.closest('[data-plp-slider-wrap]');
      const a = $('[data-plp-slider="min"]', wrap); const b = $('[data-plp-slider="max"]', wrap);
      const k = wrap.closest('[data-plp-range]').dataset.plpRange;
      withFilter((s) => { s.r[k] = { min: a.value === a.min ? null : Number(a.value), max: b.value === b.max ? null : Number(b.value) }; });
      return;
    }
    if (t.matches('[data-plp-range-box]')) {
      const range = t.closest('[data-plp-range]'); const k = range.dataset.plpRange;
      const min = num($('[data-plp-range-box="min"]', range).value);
      const max = num($('[data-plp-range-box="max"]', range).value);
      const msg = $('[data-plp-range-msg]', range);
      if (min != null && max != null && min > max) { msg.textContent = 'The minimum is higher than the maximum.'; t.setAttribute('aria-invalid', 'true'); return; }
      msg.textContent = ''; $$('[data-plp-range-box]', range).forEach((i) => i.removeAttribute('aria-invalid'));
      withFilter((s) => { s.r[k] = { min, max }; });
    }
  });
  el.form.addEventListener('submit', (e) => e.preventDefault());
  el.form.addEventListener('click', (e) => {
    const col = e.target.closest('[data-facet="colour"]');
    if (col) { const v = col.dataset.value; withFilter((s) => { if (s.f.colour.has(v)) s.f.colour.delete(v); else s.f.colour.add(v); }); return; }
    const reset = e.target.closest('[data-plp-reset]');
    if (reset) {
      const k = reset.dataset.plpReset;
      withFilter((s) => { if (RANGES[k]) s.r[k] = { min: null, max: null }; else s.f[k].clear(); });
      const trigger = $(`#pf-${k}-t`); if (trigger) trigger.focus();
      return;
    }
    const more = e.target.closest('[data-plp-more-toggle]');
    if (more) {
      const open = more.getAttribute('aria-expanded') !== 'true';
      more.setAttribute('aria-expanded', String(open));
      const hidden = $$('[data-plp-more]', more.closest('.hk-plp-group')).length;
      $('[data-label]', more).textContent = open ? 'Show fewer' : `Show ${hidden} more`;
      $('.material-symbols-rounded', more).textContent = open ? 'expand_less' : 'expand_more';
      updateFilters();
    }
  });
  /* Occasion row scrolls sideways; arrows appear only when there is more in that direction (D-226) */
  const occArrows = () => {
    const max = el.occ.scrollWidth - el.occ.clientWidth;
    const x = Math.abs(el.occ.scrollLeft);
    $$('[data-plp-occ-step]').forEach((btn) => { btn.hidden = btn.dataset.plpOccStep === '-1' ? x <= 2 : x >= max - 2; });
  };
  $$('[data-plp-occ-step]').forEach((btn) => btn.addEventListener('click', () => {
    const rtl = getComputedStyle(el.occ).direction === 'rtl';
    const step = Number(btn.dataset.plpOccStep) * el.occ.clientWidth * 0.8 * (rtl ? -1 : 1);
    el.occ.scrollBy({ left: step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }));
  el.occ.addEventListener('scroll', occArrows, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(occArrows).observe(el.occ); else window.addEventListener('resize', occArrows);
  el.occ.addEventListener('click', (e) => {
    const b = e.target.closest('[data-plp-occ]');
    if (!b) return;
    const [k, v] = b.dataset.plpOcc.split(':');
    const next = clone(state);
    if (rowMode === 'sub') {
      // One subcategory at a time (the sidebar still allows several); choosing the current one again goes back to All
      const only = k !== 'all' && !(next.f.sub.size === 1 && next.f.sub.has(v));
      next.f.sub = new Set(only ? [v] : []);
      next.page = 1;
      commit(next);
      return;
    }
    if (k === 'all') rowKeys().forEach((kk) => next.f[kk].clear()); else if (next.f[k].has(v)) next.f[k].delete(v); else next.f[k].add(v);
    next.page = 1;
    commit(next);
  });
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-plp-chip]');
    if (chip && root.contains(chip)) {
      const k = chip.dataset.plpChip; const v = chip.dataset.value;
      const next = clone(state);
      if (RANGES[k]) next.r[k] = { min: null, max: null }; else next.f[k].delete(v);
      next.page = 1;
      const wasInChips = el.chips.contains(chip);
      commit(next);
      if (wasInChips) (el.chips.querySelector('.hk-chip__remove') || el.resultsTitle).focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('[data-plp-clear]')) { const next = blank(); next.cat = state.cat; next.q = state.q; next.sort = state.sort; next.view = state.view; if (lockedSub(state)) next.f.sub.add(lockedSub(state)); commit(next); el.resultsTitle.focus({ preventScroll: true }); return; }
    const pg = e.target.closest('[data-plp-page]');
    if (pg && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); const next = clone(state); next.page = Number(pg.dataset.plpPage); commit(next, { push: true, toTop: true }); }
  });
  el.sorts.forEach((sel) => {
    sel.innerHTML = SORTS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
    sel.addEventListener('change', () => {
      if (draft && el.drawer.contains(sel)) { draft.sort = sel.value; draft.page = 1; updateDrawer(); return; }
      const next = clone(state); next.sort = sel.value; next.page = 1; commit(next);
    });
  });
  el.views.forEach((b) => b.addEventListener('click', () => { const next = clone(state); next.view = b.dataset.plpView; commit(next); }));
  window.addEventListener('popstate', () => { state = fromURL(); render({ announce: false }); });

  /* Cards: swatches, options, wishlist, compare, image fallback */
  const updateCard = (li, p) => {
    const pick = chosen[p.sku];
    $('[data-plp-cta]', li).innerHTML = action(p);
    const img = $('.hk-shop-card__img:not(.hk-shop-card__img--alt)', li);
    const src = IMG + ((pick && p.colourImg && p.colourImg[pick]) || p.img);
    if (img.getAttribute('src') !== src) img.src = src;
    const a = $('[data-plp-product]', li);
    a.href = pdpHref(p, pick);
  };
  const bySku = (sku) => C.products.find((p) => p.sku === sku);
  const onSwatch = (e) => {
    const group = e.target.closest('[data-plp-swatches]');
    if (!group) return;
    const sel = $('[aria-checked="true"]', group);
    if (!sel) return;
    const p = bySku(group.dataset.plpSwatches);
    if (chosen[p.sku] === sel.dataset.colour) return;
    chosen[p.sku] = sel.dataset.colour;
    updateCard(group.closest('.hk-plp-card'), p);
  };
  el.grid.addEventListener('click', (e) => {
    onSwatch(e);
    const selBtn = e.target.closest('[data-plp-select]');
    if (selBtn) {
      const li = selBtn.closest('.hk-plp-card');
      const first = $('[role="radio"]', li);
      if (first) { first.focus(); toast('Choose a colour first, then add the product to your cart.', { type: 'info' }); } else toast('Options are chosen on the product page, planned for a later phase of the prototype.');
      return;
    }
    const w = e.target.closest('[data-plp-wish]');
    if (w) { const set = wish(); if (w.getAttribute('aria-pressed') === 'true') set.add(w.dataset.plpWish); else set.delete(w.dataset.plpWish); session.set('hk-plp-wishlist', [...set]); return; }
    const c = e.target.closest('[data-plp-compare-toggle]');
    if (c) toggleCompare(c.dataset.plpCompareToggle);
    const prod = e.target.closest('[data-plp-product]');
    if (prod) session.set('hk-plp-return', { url: location.search, y: window.scrollY });
  });
  el.grid.addEventListener('keydown', (e) => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(e.key)) onSwatch(e); });
  // Broken photos: handled for every product card in main.js (D-265)
  // Secondary photo for touch and keyboard: tapping the image area cycles it (hover shows it on desktop)
  el.grid.addEventListener('focusin', (e) => { const li = e.target.closest('.hk-plp-card'); if (li) li.classList.add('is-focused'); });
  el.grid.addEventListener('focusout', (e) => { const li = e.target.closest('.hk-plp-card'); if (li && !li.contains(e.relatedTarget)) li.classList.remove('is-focused'); });

  /* ---------------------------------------------------------------------
     Compare (prototype: the comparison page does not exist yet)
     --------------------------------------------------------------------- */
  const COMPARE_MAX = 4;
  function toggleCompare(sku) {
    const list = compareList();
    const p = bySku(sku);
    const i = list.indexOf(sku);
    if (i >= 0) { list.splice(i, 1); toast(`${p.name} removed from compare.`); } else {
      if (list.length >= COMPARE_MAX) { toast(`You can compare up to ${COMPARE_MAX} products. Remove one to add another.`, { type: 'warning' }); return; }
      list.push(sku); toast(`${p.name} added to compare.`, { type: 'success' });
    }
    session.set('hk-plp-compare', list);
    syncCompare();
  }
  function syncCompare() {
    const list = compareList().filter(bySku);
    $$('[data-plp-compare-toggle]', el.grid).forEach((b) => {
      const on = list.includes(b.dataset.plpCompareToggle);
      const name = bySku(b.dataset.plpCompareToggle).name;
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} ${name} ${on ? 'from' : 'to'} compare`);
      b.closest('.hk-plp-card').classList.toggle('is-compared', on);
    });
    el.tray.hidden = !list.length;
    document.body.classList.toggle('has-compare-tray', list.length > 0);
    el.trayCount.textContent = `${list.length} of ${COMPARE_MAX}`;
    el.trayItems.innerHTML = list.map((sku) => { const p = bySku(sku); return `<li class="hk-compare-tray__item"><span class="hk-compare-tray__thumb"><img src="${IMG}${p.img}" alt="" width="413" height="488"></span><span class="hk-compare-tray__name">${esc(p.name)}</span><button type="button" class="hk-compare-tray__remove" data-plp-compare-remove="${sku}" aria-label="Remove ${esc(p.name)} from compare"><span class="material-symbols-rounded" aria-hidden="true">close</span></button></li>`; }).join('');
    const cats = new Set(list.map((sku) => bySku(sku).cat));
    el.trayNote.textContent = list.length < 2 ? 'Add one more product to compare.' : cats.size > 1 ? 'Different categories: only shared details are compared.' : '';
    const go = $('[data-plp-compare-go]');
    go.setAttribute('aria-disabled', String(list.length < 2));
  }
  el.tray.addEventListener('click', (e) => {
    const r = e.target.closest('[data-plp-compare-remove]');
    if (r) { toggleCompare(r.dataset.plpCompareRemove); const f = $('[data-plp-compare-remove]', el.tray) || el.resultsTitle; f.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-plp-compare-clear]')) { session.set('hk-plp-compare', []); syncCompare(); toast('Compare list cleared.'); el.resultsTitle.focus({ preventScroll: true }); return; }
    const go = e.target.closest('[data-plp-compare-go]');
    if (go) {
      if (go.getAttribute('aria-disabled') === 'true') { toast('Add at least two products to compare.', { type: 'info' }); return; }
      toast(`The comparison page (/compare?products=${compareList().join(',').toLowerCase()}) is planned for a later phase of the prototype.`);
    }
  });

  /* ---------------------------------------------------------------------
     Mobile drawer: the same filter form moves between sidebar and drawer.
     Drawer edits are a draft until "Show N products"; closing discards them.
     --------------------------------------------------------------------- */
  const desktop = window.matchMedia('(min-width: 1024px)');
  // Gifting assistance under the filters (D-280): desktop sidebar only; phones use the WhatsApp button and the empty state
  const assistSlot = $('[data-plp-assist]');
  if (assistSlot && window.HK && window.HK.assistHTML) assistSlot.innerHTML = window.HK.assistHTML({ variant: 'sidebar', pose: 'mrs-waist', title: 'Need help finding the right gift?', text: 'Our team can suggest products that suit your requirements.', cta: 'Get gifting assistance', message: 'Hello HAK Plus, I\'d like help finding corporate gifts.' });
  const placeForm = () => {
    if (desktop.matches) { if (el.drawer.open) el.drawer.close(); if (el.form.parentElement !== el.sidebar) el.sidebar.insertBefore(el.form, assistSlot && assistSlot.parentElement === el.sidebar ? assistSlot : null); } else if (el.form.parentElement !== el.drawerBody) el.drawerBody.appendChild(el.form);
  };
  function updateDrawer() {
    const s = live();
    const n = results(s).length;
    el.drawerCount.textContent = n;
    const k = selectedCount(s);
    el.drawerSel.textContent = k ? `(${k})` : '';
    $$('[data-plp-sort]', el.drawer).forEach((sel) => { sel.value = s.sort; });
    $('[data-plp-drawer-apply]').disabled = false;
  }
  let applied = false;
  el.filterBtn.addEventListener('click', () => {
    draft = clone(state); applied = false;
    updateFilters(); updateDrawer();
    window.HK.openDialog(el.drawer, el.filterBtn);
  });
  $('[data-plp-drawer-close]').addEventListener('click', () => el.drawer.close());
  $('[data-plp-drawer-clear]').addEventListener('click', () => { const next = blank(); next.cat = state.cat; next.q = state.q; next.sort = draft.sort; next.view = state.view; draft = next; updateFilters(); updateDrawer(); });
  $('[data-plp-drawer-apply]').addEventListener('click', () => { const next = draft; applied = true; draft = null; el.drawer.close(); commit(next); });
  el.drawer.addEventListener('close', () => { if (!applied) { draft = null; updateFilters(); } applied = false; });
  desktop.addEventListener('change', placeForm);

  /* ---------------------------------------------------------------------
     Header links and search lead to this page
     --------------------------------------------------------------------- */
  const SUB_ALIAS = { 'a5-notebooks': ['notebooks', 'a5'], 'a6-notebooks': ['notebooks'], pens: ['metal-pens,plastic-pens,eco-pens'], cooler: ['cooler-bags'], 'electronic-accessories': ['computer-accessories,personal-gadgets'] }; // same mapping as the homepage links (D-218)
  $$('a[data-route^="category"], a[data-route="categories"], a[data-route="products"]').forEach((a) => {
    const [, cat, sub] = a.dataset.route.split('/');
    const p = new URLSearchParams();
    if (cat && catBySlug[cat]) p.set('category', cat);
    if (sub) { const al = SUB_ALIAS[sub]; p.set('sub', al ? al[0] : sub); if (al && al[1]) p.set('size', al[1]); }
    a.href = `products.html${p.toString() ? `?${p}` : ''}`;
    a.removeAttribute('data-route');
  });
  const goSearch = (v) => { if (v && v.trim()) location.href = `products.html?q=${encodeURIComponent(v.trim())}`; };
  $$('[data-hk-search]').forEach((wrap) => {
    const input = $('input[type="search"]', wrap);
    if (!input) return;
    if (state.q && wrap.closest('header')) input.value = state.q;
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const active = input.getAttribute('aria-activedescendant');
      const opt = active && document.getElementById(active);
      e.preventDefault(); e.stopImmediatePropagation();
      goSearch(opt && opt.dataset.value ? opt.dataset.value : input.value);
    }, true);
    const panel = $('[role="listbox"]', wrap);
    if (panel) panel.addEventListener('click', (e) => { const o = e.target.closest('[role="option"]'); if (o && o.dataset.value) { e.stopImmediatePropagation(); goSearch(o.dataset.value); } }, true);
  });

  /* ---------------------------------------------------------------------
     Start: brief loading state (simulated fetch), then results
     --------------------------------------------------------------------- */
  function load() {
    el.grid.hidden = false;
    el.grid.setAttribute('aria-busy', 'true');
    el.grid.classList.toggle('hk-plp-grid--list', state.view === 'list');
    el.grid.innerHTML = skeleton(8);
    el.empty.hidden = true; el.error.hidden = true; el.pages.hidden = true;
    el.count.textContent = 'Loading products…';
    if (demo === 'loading') return;
    setTimeout(() => {
      if (demo === 'error') { el.grid.hidden = true; el.grid.setAttribute('aria-busy', 'false'); el.error.hidden = false; el.count.textContent = ''; return; }
      render({ announce: false });
      syncCompare();
      const back = session.get('hk-plp-return', null);
      if (back && back.url === location.search && history.state && history.state.plp) window.scrollTo(0, back.y);
    }, 350);
  }
  $('[data-plp-retry]').addEventListener('click', () => {
    const p = new URLSearchParams(location.search); p.delete('demo');
    location.href = `products.html${p.toString() ? `?${p}` : ''}`;
  });
  renderIntro();
  buildFilters();
  updateFilters();
  renderChips();
  placeForm();
  history.replaceState({ plp: true }, '', location.href);
  load();
})();
