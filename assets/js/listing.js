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
    { key: 'price', title: 'Price (AED)', open: true, range: true },
    { key: 'colour', title: 'Colour', open: true, colour: true, get: (p) => arr(p.colours) },
    { key: 'level', title: 'Gift level', get: (p) => arr(p.level) },
    { key: 'festival', title: 'Festival or event', get: (p) => arr(p.festival) },
    { key: 'purpose', title: 'Purpose', get: (p) => arr(p.purpose) },
    { key: 'method', title: 'Printing technique', get: (p) => arr(p.method) },
    { key: 'material', title: 'Main material', get: (p) => arr(p.material) },
    { key: 'size', title: 'Item size', get: (p) => arr(p.size) },
    { key: 'gsm', title: 'Grammage', get: (p) => arr(p.gsm) },
    { key: 'badge', title: 'Product label', get: (p) => arr(p.badge) },
    { key: 'eco', title: 'Sustainability', get: (p) => arr(p.eco) },
    { key: 'brand', title: 'Brand', get: (p) => arr(p.brand) },
  ];
  const LIST_KEYS = FACETS.filter((f) => !f.range).map((f) => f.key);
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
  const blank = () => ({ cat: '', q: '', f: Object.fromEntries(LIST_KEYS.map((k) => [k, new Set()])), min: null, max: null, sort: 'recommended', page: 1, view: 'grid' });
  const clone = (s) => ({ ...s, f: Object.fromEntries(LIST_KEYS.map((k) => [k, new Set(s.f[k])])) });
  const num = (v) => (v === '' || v == null || Number.isNaN(Number(v)) ? null : Math.max(0, Number(v)));
  function fromURL() {
    const p = new URLSearchParams(location.search);
    const s = blank();
    const cat = p.get('category') || '';
    s.cat = catBySlug[cat] ? cat : '';
    s.q = (p.get('q') || '').trim().slice(0, 80);
    LIST_KEYS.forEach((k) => (p.get(k) || '').split(',').filter(Boolean).forEach((v) => s.f[k].add(v)));
    s.min = num(p.get('min')); s.max = num(p.get('max'));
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
    if (s.min != null) p.set('min', s.min);
    if (s.max != null) p.set('max', s.max);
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
  const inScope = (p, s) => (!s.cat || p.cat === s.cat) && (!s.q || s.q.toLowerCase().split(/\s+/).every((t) => haystack(p).includes(t)));
  const matches = (p, s, skip) => {
    for (const f of FACETS) {
      if (f.key === skip) continue;
      if (f.range) {
        if (s.min == null && s.max == null) continue;
        const v = priceOf(p);
        if (v == null || (s.min != null && v < s.min) || (s.max != null && v > s.max)) return false;
        continue;
      }
      const sel = s.f[f.key];
      if (sel.size && !f.get(p, s).some((v) => sel.has(v))) return false;
    }
    return true;
  };
  const scope = (s) => C.products.filter((p) => inScope(p, s));
  const results = (s) => scope(s).filter((p) => matches(p, s));
  const sorters = {
    recommended: (a, b) => a.order - b.order,
    best: (a, b) => (b.badge === 'best-seller') - (a.badge === 'best-seller') || a.order - b.order,
    newest: (a, b) => a.newRank - b.newRank || a.order - b.order,
    'price-asc': (a, b) => (priceOf(a) ?? Infinity) - (priceOf(b) ?? Infinity) || a.order - b.order,
    'price-desc': (a, b) => (priceOf(b) ?? -Infinity) - (priceOf(a) ?? -Infinity) || a.order - b.order,
    name: (a, b) => a.name.localeCompare(b.name, 'en'),
  };
  const selectedCount = (s) => LIST_KEYS.reduce((n, k) => n + s.f[k].size, 0) + (s.min != null || s.max != null ? 1 : 0);

  /* ---------------------------------------------------------------------
     Elements
     --------------------------------------------------------------------- */
  const el = {
    crumbs: $('[data-plp-crumbs]'), title: $('[data-plp-title]'), lead: $('[data-plp-lead]'), media: $('[data-plp-media]'),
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
  function renderIntro() {
    const cat = state.cat ? catBySlug[state.cat] : null;
    const crumb = (href, label) => `<li><a href="${href}">${esc(label)}</a></li>`;
    let trail = crumb('index.html', 'Home');
    if (state.q) {
      trail += `${crumb('products.html', 'Products')}<li><span aria-current="page">Search results</span></li>`;
      el.title.textContent = `Search results for “${state.q}”`;
      el.media.hidden = true;
    } else {
      const info = cat || C.all;
      trail += cat ? `${crumb('products.html', 'Products')}<li><span aria-current="page">${esc(cat.label)}</span></li>` : '<li><span aria-current="page">Products</span></li>';
      el.title.textContent = info.label;
      el.lead.textContent = info.text;
      el.media.hidden = false;
      const img = $('img', el.media);
      const src = info.banner || info.img;
      if (img.getAttribute('src') !== src) img.src = src;
    }
    el.crumbs.innerHTML = trail;
    document.title = `${state.q ? `Search: ${state.q}` : (cat ? cat.label : 'Products')} | HAK Plus`;
  }

  /* ---------------------------------------------------------------------
     Filter groups (built per scope, updated in place)
     --------------------------------------------------------------------- */
  const MORE_AFTER = 6;
  function buildFilters() {
    const s = state;
    builtScope = `${s.cat}|${s.q}`;
    const pool = scope(s);
    const html = FACETS.map((f) => {
      const id = `pf-${f.key}`;
      let body = '';
      if (f.range) {
        const prices = pool.map(priceOf).filter((v) => v != null);
        if (!prices.length) return '';
        // Slider bounds: the cheapest and dearest priced product in this category or search (D-223)
        const lo = Math.floor(Math.min(...prices)); const hi = Math.max(lo + 1, Math.ceil(Math.max(...prices)));
        body = `<div class="hk-plp-range">
            <div class="hk-plp-slider" data-plp-slider-wrap>
              <span class="hk-plp-slider__track" aria-hidden="true"><span class="hk-plp-slider__fill"></span></span>
              <input class="hk-plp-slider__input" type="range" min="${lo}" max="${hi}" step="1" value="${lo}" aria-label="Minimum price" data-plp-slider="min">
              <input class="hk-plp-slider__input" type="range" min="${lo}" max="${hi}" step="1" value="${hi}" aria-label="Maximum price" data-plp-slider="max">
            </div>
            <div class="hk-filter__range hk-plp-range__inputs"><span class="hk-plp-range__cur" aria-hidden="true">AED</span><label class="sr-only" for="pf-min">Minimum price in AED</label><input class="hk-input hk-input--sm hk-num" id="pf-min" name="min" type="number" inputmode="decimal" min="0" step="1" placeholder="${lo}" data-plp-price="min"><span aria-hidden="true">–</span><span class="hk-plp-range__cur" aria-hidden="true">AED</span><label class="sr-only" for="pf-max">Maximum price in AED</label><input class="hk-input hk-input--sm hk-num" id="pf-max" name="max" type="number" inputmode="decimal" min="0" step="1" placeholder="${hi}" data-plp-price="max"></div>
            <p class="hk-plp-range__msg" data-plp-price-msg aria-live="polite"></p>
            <p class="hk-help">Products with a price on request are hidden while a price range is set.</p></div>`;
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
          return `<label class="hk-check hk-plp-option"${more}><input type="checkbox" name="${f.key}" value="${esc(v)}" data-facet="${f.key}"><span class="hk-plp-option__label">${lbl}</span><span class="hk-plp-option__count" data-plp-count-for><span class="sr-only">, </span><span data-n></span><span class="sr-only"> products</span></span></label>`;
        }).join('');
        const moreBtn = values.length > MORE_AFTER ? `<button type="button" class="hk-btn--link hk-plp-more" data-plp-more-toggle aria-expanded="false" aria-controls="${id}-list"><span data-label>Show ${values.length - MORE_AFTER} more</span><span class="material-symbols-rounded icon-20" aria-hidden="true">expand_more</span></button>` : '';
        body = f.colour
          ? `<div class="hk-filter__colours" id="${id}-list" role="group" aria-label="${f.title}">${opts}</div>${moreBtn}`
          : `<fieldset class="hk-plp-fieldset"><legend class="sr-only">${f.title}</legend><div class="hk-filter__options" id="${id}-list">${opts}</div></fieldset>${moreBtn}`;
      }
      const open = true; // every filter group starts open (client, D-225); shoppers can still collapse one
      return `<div class="hk-accordion__item hk-filter hk-plp-group" data-plp-group="${f.key}">
        <h3 class="hk-accordion__heading"><button type="button" class="hk-accordion__trigger" aria-expanded="${open}" aria-controls="${id}" id="${id}-t"><span class="hk-plp-group__name">${f.title}<span class="hk-plp-group__count" data-plp-group-count hidden></span></span><span class="material-symbols-rounded" aria-hidden="true">expand_more</span></button></h3>
        <div class="hk-accordion__panel" id="${id}" role="region" aria-labelledby="${id}-t"><div><div class="hk-plp-group__body">
          <button type="button" class="hk-btn--link hk-plp-reset" data-plp-reset="${f.key}" hidden>Reset <span class="sr-only">${f.title}</span></button>${body}</div></div></div>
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
        $('[data-plp-price="min"]', group).value = s.min ?? '';
        $('[data-plp-price="max"]', group).value = s.max ?? '';
        setSlider(group, s.min, s.max);
        active = s.min != null || s.max != null ? 1 : 0;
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
  function buildOccasions() {
    const pool = scope(state);
    const items = C.occasions.filter((o) => pool.some((p) => arr(p[o.key]).includes(o.value)));
    el.occWrap.hidden = !items.length;
    const hex = (occ, label, icon, tone) => `<button type="button" class="hk-plp-occ" style="--_tone:var(--hk-cat-${tone}-icon)" data-plp-occ="${occ}" aria-pressed="false"><span class="hk-plp-occ__icon" aria-hidden="true"><span class="material-symbols-rounded">${icon}</span></span><span class="hk-plp-occ__name">${esc(label)}</span><span class="hk-plp-occ__count" data-plp-occ-count></span></button>`;
    el.occ.innerHTML = hex('all', 'All', 'apps', 2) + items.map((o) => hex(`${o.key}:${o.value}`, C.labels[o.key][o.value], o.icon || 'redeem', o.tone || 2)).join('');
    el.occ.scrollLeft = 0; requestAnimationFrame(() => { if (typeof occArrows === 'function') occArrows(); });
  }
  function syncOccasions() {
    const s = state;
    // Counts: what each occasion would show with the other filters kept and no occasion chosen (D-221)
    const base = clone(s); base.f.festival = new Set(); base.f.purpose = new Set();
    const pool = scope(base).filter((p) => matches(p, base));
    $$('[data-plp-occ]', el.occ).forEach((b) => {
      const [k, v] = b.dataset.plpOcc.split(':');
      b.setAttribute('aria-pressed', String(k === 'all' ? !s.f.festival.size && !s.f.purpose.size : s.f[k].has(v)));
      const n = k === 'all' ? pool.length : pool.filter((p) => arr(p[k]).includes(v)).length;
      $('[data-plp-occ-count]', b).textContent = `${n} ${n === 1 ? 'product' : 'products'}`;
    });
  }

  /* ---------------------------------------------------------------------
     Product cards (homepage card v5 + listing variant)
     --------------------------------------------------------------------- */
  const IMG = C.imagePath;
  const SW_MAX = 5;
  const price = (p) => {
    const v = priceOf(p);
    if (v == null) return '<p class="hk-price hk-price--request"><span class="hk-price__now">Price on request</span></p>';
    return `<p class="hk-price"><span class="hk-price__now">AED ${v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}</span></p>`;
  };
  const STOCK = { in: ['in', 'In stock'], mto: ['mto', 'Made to order'], quote: ['sourced', 'Sourced'], out: ['out', 'Out of stock'] };
  const attrLine = (p) => {
    const parts = [];
    if (p.size) parts.push(C.labels.size[p.size]);
    const mats = arr(p.material).slice(0, 2).map((m) => C.labels.material[m]);
    if (mats.length) { const m = mats.map((x, i) => (i || parts.length ? x.toLowerCase() : x)).join(' and '); parts.push(m); }
    if (!parts.length && p.sub && catBySlug[p.cat]) parts.push(catBySlug[p.cat].subs[p.sub]);
    return parts.join(' · ');
  };
  // Product detail page (v2.14.0, D-217): product.html?sku=…&colour=…
  const pdpHref = (p, pick) => `product.html?sku=${encodeURIComponent(p.sku)}${pick ? `&colour=${pick}` : ''}`;
  function action(p) {
    const name = esc(p.name);
    const pick = chosen[p.sku];
    const full = pick ? `${name}, ${esc(C.colours[pick].label)}` : name;
    if (p.stock === 'out' || p.type === 'quote' || p.stock === 'quote') return `<button type="button" class="hk-shop-card__cta hk-shop-card__cta--quote" data-hk-request-quote data-name="${full}" aria-pressed="false"><span data-label>Request a quote</span><span class="material-symbols-rounded" aria-hidden="true">request_quote</span></button>`;
    if (p.type === 'custom') return `<a class="hk-shop-card__cta" href="${pdpHref(p)}"><span data-label>Customise product</span></a>`;
    if (priceOf(p) == null) return `<button type="button" class="hk-shop-card__cta hk-shop-card__cta--quote" data-hk-request-quote data-name="${full}" aria-pressed="false"><span data-label>Request a quote</span><span class="material-symbols-rounded" aria-hidden="true">request_quote</span></button>`;
    if (p.type === 'variant' && !pick) return `<button type="button" class="hk-shop-card__cta hk-shop-card__cta--quote" data-plp-select="${p.sku}"><span data-label>Select options</span></button>`;
    return `<button type="button" class="hk-shop-card__cta" data-hk-add-cart data-name="${full}" aria-pressed="false"><span data-label>Add to cart</span><span class="material-symbols-rounded" aria-hidden="true">add_shopping_cart</span></button>`;
  }
  function swatches(p) {
    const cols = arr(p.colours);
    if (cols.length < 2) return '';
    const shown = cols.slice(0, SW_MAX);
    const extra = cols.length - shown.length;
    return `<div class="hk-plp-card__swatches"><div class="hk-swatches" role="radiogroup" aria-label="Colour for ${esc(p.name)}" data-plp-swatches="${p.sku}">${shown.map((c) => `<button type="button" class="hk-swatch" role="radio" aria-checked="${chosen[p.sku] === c}" aria-label="${esc(C.colours[c].label)}" data-colour="${c}"><span class="hk-swatch__dot" style="--swatch:${C.colours[c].hex}"></span></button>`).join('')}</div>${extra ? `<span class="hk-swatches__more">+${extra}<span class="sr-only"> more colours on the product page</span></span>` : ''}</div>`;
  }
  const wish = () => new Set(session.get('hk-plp-wishlist', []));
  const compareList = () => session.get('hk-plp-compare', []);
  function card(p) {
    const id = `plp-${p.sku.toLowerCase()}`;
    const name = esc(p.name);
    const [cls, txt] = STOCK[p.stock] || STOCK.in;
    const badge = p.badge ? C.labels.badge[p.badge] : '';
    const pick = chosen[p.sku];
    const src = IMG + ((pick && p.colourImg && p.colourImg[pick]) || p.img);
    const inCompare = compareList().includes(p.sku);
    return `<li class="hk-shop-card hk-shop-card--v5 hk-plp-card${inCompare ? ' is-compared' : ''}"${p.badge ? ` data-badge="${p.badge}"` : ''} data-sku="${p.sku}" aria-labelledby="${id}">
      <div class="hk-shop-card__media hk-plp-card__media${p.alt ? ' has-alt' : ''}">
        ${badge ? `<span class="hk-shop-card__badge">${badge}</span>` : ''}
        <img class="hk-plp-card__img" src="${src}" alt="" width="413" height="488" loading="lazy" decoding="async">
        ${p.alt ? `<img class="hk-plp-card__img hk-plp-card__img--alt" src="${IMG}${p.alt}" alt="" width="413" height="488" loading="lazy" decoding="async">` : ''}
        <span class="hk-plp-card__fallback" aria-hidden="true"><span class="material-symbols-rounded">image_not_supported</span>Image unavailable</span>
        <div class="hk-shop-card__actions hk-plp-card__actions">
          <button type="button" class="hk-shop-card__action" data-hk-wishlist data-plp-wish="${p.sku}" data-name="${name}" aria-pressed="${wish().has(p.sku)}"><span class="material-symbols-rounded" aria-hidden="true">favorite</span></button>
          <button type="button" class="hk-shop-card__action" data-plp-compare-toggle="${p.sku}" aria-pressed="${inCompare}" aria-label="${inCompare ? 'Remove' : 'Add'} ${name} ${inCompare ? 'from' : 'to'} compare"><span class="material-symbols-rounded" aria-hidden="true">compare_arrows</span></button>
        </div>
      </div>
      <div class="hk-shop-card__body">
        <h3 class="hk-shop-card__name" id="${id}"><a href="${pdpHref(p, pick)}" data-plp-product>${name}</a></h3>
        ${attrLine(p) ? `<p class="hk-plp-card__attr">${esc(attrLine(p))}</p>` : ''}
        ${swatches(p)}
        <div class="hk-shop-card__row">${price(p)}<span class="hk-stock hk-stock--${cls}">${txt}</span></div>
        <div class="hk-plp-card__cta" data-plp-cta>${action(p)}</div>
      </div>
    </li>`;
  }
  const skeleton = (n) => Array.from({ length: n }, () => '<li class="hk-plp-skel" aria-hidden="true"><div class="hk-skeleton hk-skeleton--media"></div><div class="hk-skeleton hk-skeleton--text" style="inline-size:85%"></div><div class="hk-skeleton hk-skeleton--text" style="inline-size:55%"></div><div class="hk-skeleton hk-skeleton--text" style="inline-size:40%;block-size:1.25rem"></div><div class="hk-skeleton hk-plp-skel__btn"></div></li>').join('');

  /* ---------------------------------------------------------------------
     Chips, toolbar, pagination
     --------------------------------------------------------------------- */
  function renderChips() {
    const s = state;
    const chips = [];
    LIST_KEYS.forEach((k) => s.f[k].forEach((v) => chips.push({ k, v, label: `${k === 'colour' ? 'Colour: ' : ''}${valueLabel(k, v, s)}` })));
    if (s.min != null || s.max != null) chips.push({ k: 'price', v: '', label: s.min != null && s.max != null ? `AED ${s.min}–${s.max}` : s.min != null ? `From AED ${s.min}` : `Up to AED ${s.max}` });
    el.chips.hidden = !chips.length;
    el.chips.innerHTML = chips.map((c) => `<span class="hk-chip">${esc(c.label)}<button type="button" class="hk-chip__remove" data-plp-chip="${c.k}" data-value="${esc(c.v)}" aria-label="Remove filter: ${esc(c.label)}"><span class="material-symbols-rounded" aria-hidden="true">close</span></button></span>`).join('')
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
    if (builtScope !== `${s.cat}|${s.q}`) { renderIntro(); buildFilters(); }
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
    $('[data-plp-empty-title]').textContent = s.q && !hasFilters ? `No results for “${s.q}”` : 'No products match these filters';
    $('[data-plp-empty-text]').textContent = s.q && !hasFilters
      ? 'Check the spelling, try a shorter word, or browse a category. Our team can also source products that aren’t in the catalogue.'
      : 'Remove a filter or clear them all. Our team can also source products that aren’t in the catalogue.';
    $$('[data-plp-clear]', el.empty).forEach((b) => { b.hidden = !hasFilters; });
    // Recovery: the filters whose removal would bring results back
    const tips = [];
    LIST_KEYS.forEach((k) => s.f[k].forEach((v) => {
      const t = clone(s); t.f[k].delete(v);
      const n = results(t).length;
      if (n) tips.push(`<button type="button" class="hk-filter-chip" data-plp-chip="${k}" data-value="${esc(v)}">Remove “${esc(valueLabel(k, v, s))}” (${n})</button>`);
    }));
    if (s.min != null || s.max != null) { const t = clone(s); t.min = null; t.max = null; const n = results(t).length; if (n) tips.push(`<button type="button" class="hk-filter-chip" data-plp-chip="price" data-value="">Remove price range (${n})</button>`); }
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

  /* Price slider: two native range inputs over one track; the fill shows the chosen span (D-223) */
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
    a.setAttribute('aria-valuetext', `AED ${a.value}`); b.setAttribute('aria-valuetext', `AED ${b.value}`);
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
    $('[data-plp-price="min"]', el.form).value = a.value === a.min ? '' : a.value;
    $('[data-plp-price="max"]', el.form).value = b.value === b.max ? '' : b.value;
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
      withFilter((s) => { s.min = a.value === a.min ? null : Number(a.value); s.max = b.value === b.max ? null : Number(b.value); });
      return;
    }
    if (t.matches('[data-plp-price]')) {
      const min = num($('[data-plp-price="min"]', el.form).value);
      const max = num($('[data-plp-price="max"]', el.form).value);
      const msg = $('[data-plp-price-msg]', el.form);
      if (min != null && max != null && min > max) { msg.textContent = 'The minimum is higher than the maximum.'; t.setAttribute('aria-invalid', 'true'); return; }
      msg.textContent = ''; $$('[data-plp-price]', el.form).forEach((i) => i.removeAttribute('aria-invalid'));
      withFilter((s) => { s.min = min; s.max = max; });
    }
  });
  el.form.addEventListener('submit', (e) => e.preventDefault());
  el.form.addEventListener('click', (e) => {
    const col = e.target.closest('[data-facet="colour"]');
    if (col) { const v = col.dataset.value; withFilter((s) => { if (s.f.colour.has(v)) s.f.colour.delete(v); else s.f.colour.add(v); }); return; }
    const reset = e.target.closest('[data-plp-reset]');
    if (reset) {
      const k = reset.dataset.plpReset;
      withFilter((s) => { if (k === 'price') { s.min = null; s.max = null; } else s.f[k].clear(); });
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
    if (k === 'all') { next.f.festival.clear(); next.f.purpose.clear(); } else if (next.f[k].has(v)) next.f[k].delete(v); else next.f[k].add(v);
    next.page = 1;
    commit(next);
  });
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-plp-chip]');
    if (chip && root.contains(chip)) {
      const k = chip.dataset.plpChip; const v = chip.dataset.value;
      const next = clone(state);
      if (k === 'price') { next.min = null; next.max = null; } else next.f[k].delete(v);
      next.page = 1;
      const wasInChips = el.chips.contains(chip);
      commit(next);
      if (wasInChips) (el.chips.querySelector('.hk-chip__remove') || el.resultsTitle).focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('[data-plp-clear]')) { const next = blank(); next.cat = state.cat; next.q = state.q; next.sort = state.sort; next.view = state.view; commit(next); el.resultsTitle.focus({ preventScroll: true }); return; }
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
    const img = $('.hk-plp-card__img', li);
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
  el.grid.addEventListener('error', (e) => { if (e.target.matches && e.target.matches('.hk-plp-card__img')) e.target.closest('.hk-plp-card__media').classList.add('is-broken'); }, true);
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
  const placeForm = () => {
    if (desktop.matches) { if (el.drawer.open) el.drawer.close(); if (el.form.parentElement !== el.sidebar) el.sidebar.appendChild(el.form); } else if (el.form.parentElement !== el.drawerBody) el.drawerBody.appendChild(el.form);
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
