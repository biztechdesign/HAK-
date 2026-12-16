/* ==========================================================================
   HAK Plus — campaign and collection pages. One layout for both (BRD 11.1 WEB-110):
   campaign.html = all occasions and events, campaign.html?campaign=<slug> = one page.
   Filters: cat, colour, material, method, level (comma lists), sort, page. ?date=YYYY-MM-DD tests campaign dates.
   Product cards, badges, prices and stock come only from HK.* (main.js).
   ========================================================================== */
(() => {
  'use strict';
  const C = window.HK_CATALOGUE; const D = window.HK_CAMPAIGNS; const root = document.querySelector('[data-campaign-page]');
  if (!root || !C || !D) return;
  const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = window.HK.escapeHTML; const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]).map(String);
  const bySlug = Object.fromEntries(D.campaigns.map((c) => [c.slug, c]));
  const params = new URLSearchParams(location.search);
  const slug = params.get('campaign'); const c = bySlug[slug];
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') || '') ? params.get('date') : iso(new Date());
  const isLive = (x) => !x.live || (today >= x.live.from && today <= x.live.until);
  const href = (x) => `campaign.html?campaign=${x.slug}`;
  const dayMonth = (s) => new Date(`${s}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  // The homepage occasion tile, unchanged
  const tile = (x) => `<li class="hk-occ-tile"><div class="hk-occ-tile__media${/products\//.test(x.tile || '') ? ' hk-occ-tile__media--product' : ''}"><img src="${x.tile || x.img}" alt="" width="${x.w}" height="${x.h}" loading="lazy"></div><div class="hk-occ-tile__card"><h3 class="hk-occ-tile__name"><a href="${href(x)}">${esc(x.name)}</a></h3><p class="hk-occ-tile__text">${esc(x.card)}</p></div></li>`;

  /* ---------------------------------------------------------- All collections */
  if (!c) {
    $('[data-campaign-index]').hidden = false;
    $('[data-campaign-missing]').hidden = !slug;
    $('[data-campaign-occasions]').innerHTML = D.campaigns.filter((x) => x.type === 'occasion').map(tile).join('');
    $('[data-campaign-events]').innerHTML = D.campaigns.filter((x) => x.type === 'event').map(tile).join('');
    const t = location.hash && document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView();
    return;
  }
  // An ended campaign goes to the page Marketing chose
  if (c.live && today > c.live.until) { location.replace(c.live.forward); return; }

  /* ---------------------------------------------------------- Page content */
  $('[data-campaign]').hidden = false;
  document.title = `${c.title} | HAK Plus`; const md = $('meta[name="description"]'); if (md) md.content = c.lead;
  const set = (k, v) => { $(`[data-campaign-${k}]`).textContent = v; };
  set('crumb', c.name); set('title', c.title); set('lead', c.lead); set('head', c.head); set('text', c.text); set('cta-title', c.cta[0]); set('cta-text', c.cta[1]);
  const group = $('[data-campaign-group]'); if (c.type === 'event') { group.textContent = 'Corporate events'; group.href = 'campaign.html#events'; }
  const hero = $('[data-campaign-hero]'); hero.classList.add(`hk-campaign-hero--${c.tone}`); if (c.line) hero.classList.add(`hk-campaign-hero--${c.line}`);
  if (c.tone === 'navy') { hero.classList.add('hk-on-dark'); $('[data-campaign-quote]', hero).classList.replace('hk-btn--secondary', 'hk-btn--inverse-outline'); }
  set('when', c.live ? (today < c.live.from ? `Starts ${dayMonth(c.live.from)}` : `Until ${dayMonth(c.live.until)}`) : c.when);
  $('[data-campaign-media]').innerHTML = `<img src="${c.img}" alt="" width="${c.w}" height="${c.h}" fetchpriority="high" style="object-position:${c.pos}">`;
  $('[data-campaign-more]').innerHTML = c.more.map((s) => bySlug[s]).filter((x) => x && isLive(x)).map(tile).join('');

  /* ---------------------------------------------------------- Products */
  if (C.enrich) C.enrich();
  const bySku = Object.fromEntries(C.products.map((p) => [p.sku, p]));
  const own = c.skus.map((s) => bySku[s]).filter(Boolean);
  const tagged = c.tags ? C.products.filter((p) => Object.entries(c.tags).some(([k, vs]) => arr(p[k]).some((v) => vs.includes(v)))) : [];
  const products = [...new Set([...own, ...tagged])];
  const cat = Object.fromEntries(C.categories.map((x) => [x.slug, x]));
  const FACETS = [
    { key: 'cat', title: 'Category', get: (p) => arr(p.cat), label: (v) => cat[v] && cat[v].label },
    { key: 'colour', title: 'Colour', get: (p) => arr(p.colours), label: (v) => C.colours[v] && C.colours[v].label },
    { key: 'material', title: 'Material', get: (p) => arr(p.material), label: (v) => C.labels.material[v] },
    { key: 'method', title: 'Printing technique', get: (p) => arr(p.method), label: (v) => C.labels.method[v] },
    { key: 'level', title: 'Gift level', get: (p) => arr(p.level), label: (v) => C.labels.level[v] },
  ].map((f) => ({ ...f, values: [...new Set(products.flatMap(f.get))].filter((v) => f.label(v)).sort((a, b) => f.label(a).localeCompare(f.label(b), 'en')) })).filter((f) => f.values.length > 1);
  const price = (p) => (C.demoPrices && p.price != null && p.type !== 'quote' && p.stock !== 'quote' ? p.price : null);
  const SORTS = {
    recommended: ['Recommended', null],
    'price-asc': ['Price: low to high', (a, b) => (price(a) ?? Infinity) - (price(b) ?? Infinity)],
    'price-desc': ['Price: high to low', (a, b) => (price(b) ?? -Infinity) - (price(a) ?? -Infinity)],
    name: ['Name: A to Z', (a, b) => a.name.localeCompare(b.name, 'en')],
  };
  const read = () => {
    const q = new URLSearchParams(location.search); const s = { f: {}, sort: SORTS[q.get('sort')] ? q.get('sort') : 'recommended', page: Math.max(1, parseInt(q.get('page'), 10) || 1) };
    FACETS.forEach((f) => { s.f[f.key] = new Set((q.get(f.key) || '').split(',').filter((v) => f.values.includes(v))); });
    return s;
  };
  const url = (s, page = s.page) => {
    const q = new URLSearchParams({ campaign: c.slug }); if (params.get('date')) q.set('date', params.get('date'));
    FACETS.forEach((f) => { if (s.f[f.key].size) q.set(f.key, [...s.f[f.key]].join(',')); });
    if (s.sort !== 'recommended') q.set('sort', s.sort);
    if (page > 1) q.set('page', page);
    return `campaign.html?${q.toString().replace(/%2C/g, ',')}`;
  };
  const match = (p, s, skip) => FACETS.every((f) => f.key === skip || !s.f[f.key].size || f.get(p).some((v) => s.f[f.key].has(v)));
  const STOCK = { in: 'in', low: 'in', mto: 'mto', quote: 'sourced', out: 'out' };
  const card = (p) => {
    const pick = c.pick && c.pick[p.sku]; const link = `product.html?sku=${encodeURIComponent(p.sku)}${pick ? `&colour=${pick}` : ''}`;
    const src = (pick && p.colourImg && p.colourImg[pick]) || p.img; const v = price(p);
    return HK.productCard({
      sku: p.sku, brand: p.brand, name: p.name, href: link, img: C.imagePath + src, alt: p.alt ? C.imagePath + p.alt : '',
      badges: p.badges || (p.badge ? [p.badge] : []), attrs: arr(p.eco),
      colours: arr(p.colours).map((k) => ({ value: k, label: C.colours[k].label, hex: C.colours[k].hex })), selected: pick,
      price: v == null ? { type: 'request' } : p.priceFrom && p.priceBasis ? { type: 'tiered', value: v, note: p.priceBasis } : { type: p.priceFrom ? 'from' : 'fixed', value: v },
      stock: { key: STOCK[p.stock] || 'in' }, action: { kind: 'details', href: link },
    }, { variant: 'expanded', id: `cp-${p.sku.toLowerCase()}`, cls: 'hk-plp-card', swatchMax: 5, swatchAttrs: `data-campaign-swatches="${p.sku}"` });
  };

  const bar = $('[data-campaign-filters]'); const sort = $('#campaign-sort'); const grid = $('[data-campaign-grid]'); const chips = $('[data-campaign-chips]');
  const pager = $('[data-campaign-pages]'); const none = $('[data-campaign-none]'); const title = $('#campaign-products');
  const icon = (n, cls = '') => `<span class="material-symbols-rounded ${cls}" aria-hidden="true">${n}</span>`;
  sort.innerHTML = Object.entries(SORTS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
  bar.innerHTML = FACETS.map((f) => `<div class="hk-dropdown hk-campaign-filter" data-hk-dropdown data-facet="${f.key}"><button type="button" class="hk-filter-chip" aria-expanded="false" aria-controls="cf-${f.key}"><span>${f.title}</span><span class="hk-campaign-filter__count" data-n hidden></span>${icon('expand_more', 'icon-20')}</button><div class="hk-popover" id="cf-${f.key}" role="group" tabindex="-1" aria-label="${f.title}"><div class="hk-campaign-filter__list">${f.values.map((v) => `<label class="hk-check"><input type="checkbox" value="${v}">${f.key === 'colour' ? HK.swatchDot(v) : ''}<span>${esc(f.label(v))}</span><span class="hk-check__meta" data-count></span></label>`).join('')}</div></div></div>`).join('');
  HK.init(bar);

  function render() {
    const s = read(); sort.value = s.sort;
    let list = products.filter((p) => match(p, s)); if (SORTS[s.sort][1]) list = [...list].sort(SORTS[s.sort][1]);
    const pages = Math.max(1, Math.ceil(list.length / D.pageSize)); s.page = Math.min(s.page, pages); const from = (s.page - 1) * D.pageSize;
    $('[data-campaign-count]').textContent = `${list.length} ${list.length === 1 ? 'product' : 'products'}`;
    grid.innerHTML = list.slice(from, from + D.pageSize).map(card).join(''); grid.hidden = !list.length; none.hidden = !!list.length; HK.init(grid);
    FACETS.forEach((f) => {
      const box = $(`[data-facet="${f.key}"]`, bar); const n = s.f[f.key].size; const badge = $('[data-n]', box); const btn = $('button', box);
      badge.hidden = !n; badge.textContent = n; btn.classList.toggle('is-on', !!n); btn.setAttribute('aria-label', `${f.title}${n ? `, ${n} selected` : ''}`);
      const rest = products.filter((p) => match(p, s, f.key));
      $$('input', box).forEach((i) => {
        const k = rest.filter((p) => f.get(p).includes(i.value)).length;
        i.checked = s.f[f.key].has(i.value); i.disabled = !k && !i.checked; $('[data-count]', i.closest('label')).textContent = k;
      });
    });
    const on = FACETS.flatMap((f) => [...s.f[f.key]].map((v) => ({ f, v })));
    chips.hidden = !on.length;
    chips.innerHTML = on.map(({ f, v }) => `<span class="hk-chip">${f.key === 'colour' ? HK.swatchDot(v) : ''}${esc(f.label(v))}<button type="button" class="hk-chip__remove" data-k="${f.key}" data-v="${v}" aria-label="Remove filter: ${esc(f.label(v))}">${icon('close')}</button></span>`).join('')
      + (on.length > 1 ? '<button type="button" class="hk-btn--link hk-plp-chips__clear" data-campaign-clear>Clear all</button>' : '');
    pager.hidden = pages < 2;
    const dir = (n, label, ic, ok) => {
      const inner = ic === 'chevron_left' ? `${icon(ic, 'icon-20 icon-dir')}<span>${label}</span>` : `<span>${label}</span>${icon(ic, 'icon-20 icon-dir')}`;
      return `<li>${ok ? `<a class="hk-pagination__link hk-pagination__link--dir" href="${url(s, n)}" data-page="${n}" aria-label="${label} page">${inner}</a>` : `<span class="hk-pagination__link hk-pagination__link--dir" aria-disabled="true">${inner}</span>`}</li>`;
    };
    pager.firstElementChild.innerHTML = pages < 2 ? '' : dir(s.page - 1, 'Previous', 'chevron_left', s.page > 1)
      + Array.from({ length: pages }, (_, i) => i + 1).map((n) => `<li><a class="hk-pagination__link" href="${url(s, n)}" data-page="${n}"${n === s.page ? ' aria-current="page"' : ''} aria-label="Page ${n}">${n}</a></li>`).join('')
      + dir(s.page + 1, 'Next', 'chevron_right', s.page < pages);
  }
  const go = (s) => { history.pushState(null, '', url(s)); render(); };
  const toggle = (k, v) => { const s = read(); if (!s.f[k].delete(v)) s.f[k].add(v); s.page = 1; go(s); };
  const clearAll = () => { const s = read(); Object.values(s.f).forEach((x) => x.clear()); s.page = 1; go(s); title.focus({ preventScroll: true }); };
  bar.addEventListener('change', (e) => toggle(e.target.closest('[data-facet]').dataset.facet, e.target.value));
  // Tabbing out of an open filter closes it (the panel is focusable, so a click on a label stays inside it)
  bar.addEventListener('focusout', (e) => {
    const w = e.target.closest('[data-hk-dropdown]'); const b = w && $('button', w);
    if (b && e.relatedTarget && !w.contains(e.relatedTarget) && b.getAttribute('aria-expanded') === 'true') b.click();
  });
  sort.addEventListener('change', () => { const s = read(); s.sort = sort.value; s.page = 1; go(s); });
  root.addEventListener('click', (e) => {
    const r = e.target.closest('[data-k]'); if (r) { toggle(r.dataset.k, r.dataset.v); ($('.hk-chip__remove', chips) || title).focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-campaign-clear]')) { clearAll(); return; }
    const a = e.target.closest('[data-page]');
    if (a && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); const s = read(); s.page = Number(a.dataset.page); go(s); $('#products').scrollIntoView(); title.focus({ preventScroll: true }); }
  });
  // A chosen colour changes the photo and goes along to the product page
  const swatch = (e) => {
    const g = e.target.closest('[data-campaign-swatches]'); const sel = g && $('[aria-checked="true"]', g); if (!sel) return;
    const p = bySku[g.dataset.campaignSwatches]; const k = sel.dataset.colour; const li = g.closest('.hk-shop-card');
    const src = C.imagePath + ((p.colourImg && p.colourImg[k]) || p.img); const img = $('.hk-shop-card__img:not(.hk-shop-card__img--alt)', li); if (img.getAttribute('src') !== src) img.src = src;
    $$('.hk-shop-card__name a, .hk-shop-card__cta', li).forEach((a) => { a.href = `product.html?sku=${encodeURIComponent(p.sku)}&colour=${k}`; });
  };
  grid.addEventListener('click', swatch); grid.addEventListener('keyup', swatch);
  window.addEventListener('popstate', render);
  render();
})();
