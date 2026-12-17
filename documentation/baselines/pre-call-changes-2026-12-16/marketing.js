/* ==========================================================================
   HAK Plus · Marketing materials (v1.0.0): marketing-materials.html
   BRD 11.1 WEB-118: catalogues are open to everyone; white-label flyers, the image bank, product videos and
   "Catalogue with your logo" are for approved resellers who are signed in.
   Tabs open from the address: #catalogues, #flyers, #image-bank, #videos, #your-catalogue
   (or ?show=image-bank, used by the sign-in page to come back to the same tab).

   TO REPLACE before launch: the website administration supplies the real files. `file` (catalogues), FLYER_FILES and
   VIDEO_FILES are empty until HAK sends them; a missing file says so and never pretends to download.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.querySelector('[data-mkt]');
  if (!root || !window.HK || !HK.commerce || !window.HK_CATALOGUE) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n) => `<span class="material-symbols-rounded" aria-hidden="true">${n}</span>`;
  const C = window.HK_CATALOGUE;
  const A = HK.commerce.account();
  const isReseller = A.type === 'reseller' && A.signedIn && !A.pendingApproval;
  const IMG = C.imagePath;
  const GROUPS = 'assets/images/categories/groups/';
  const PAGE = 12;
  const FLYER_FILES = {}; // sku: address of the PDF
  const VIDEO_FILES = {}; // sku: address of the video
  const photoOf = (sku) => IMG + ((C.products.find((p) => p.sku === sku) || {}).img || '');

  /* The catalogues HAK publishes today (titles from hakplus.com, 15 Dec 2026) */
  const CATALOGUES = [
    { title: 'HAK Plus catalogue 2025–26', img: 'assets/images/brand/hak-catalogue-v3.webp', fit: 'cover', file: '' },
    { title: 'National Day', img: 'assets/images/occasions/uae-national-day.webp', fit: 'cover', file: '' },
    { title: 'Gift sets', cat: 'gift-sets', img: photoOf('HK0511'), file: '' },
    { title: 'Gadgets', cat: 'gadgets', img: `${GROUPS}wireless-chargers.webp`, file: '' },
    { title: 'Drinkware', cat: 'drinkware', img: `${GROUPS}tumblers.webp`, file: '' },
    { title: 'Stationery', cat: 'stationery', img: `${GROUPS}notebooks.webp`, file: '' },
    { title: 'Bags', cat: 'bags', img: `${GROUPS}bags.webp`, file: '' },
    { title: 'Promotional', cat: 'promotional', img: `${GROUPS}keychains.webp`, file: '' },
    { title: 'Apparel', cat: 'apparel', img: `${GROUPS}apparel.webp`, file: '' },
    { title: 'On demand', img: `${GROUPS}lanyards.webp`, file: '' },
  ];

  const CATS = [['drinkware', 'Drinkware'], ['bags', 'Bags'], ['gadgets', 'Gadgets'], ['stationery', 'Stationery'], ['apparel', 'Apparel'], ['gift-sets', 'Gift sets'], ['promotional', 'Promotional']];
  const catOf = (p) => (CATS.some(([k]) => k === p.cat) ? p.cat : 'promotional'); // lanyards and kids sit under Promotional
  const catName = (k) => (CATS.find(([c]) => c === k) || ['', ''])[1];
  // One entry per product photo, so the listing's sample products with a repeated photo are left out
  const seen = new Set();
  const BRANDED = ['HK466']; // its only photo shows another company's logo: needs a clean photo from HAK
  const items = C.products.filter((p) => p.img && !BRANDED.includes(p.sku) && !seen.has(p.img) && seen.add(p.img))
    .map((p) => ({ sku: p.sku, name: p.name, img: IMG + p.img, cat: catOf(p), camp: p.festival || [] }));

  /* ---------------- Cards ---------------- */
  const card = (o) => `<li class="hk-mkt-card${o.mod ? ` hk-mkt-card--${o.mod}` : ''}"${o.cat ? ` data-hk-cat="${o.cat}"` : ''}>
      ${o.media}
      <div class="hk-mkt-card__body"><h3 class="hk-mkt-card__title">${esc(o.title)}</h3>${o.meta ? `<p class="hk-mkt-card__meta">${o.meta}</p>` : ''}${o.action}</div></li>`;
  const btn = (name, label) => `${icon('download')}<span>${label}</span><span class="sr-only"> ${esc(name)}</span>`;
  const pending = (kind, name) => `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm hk-mkt-card__action" data-mkt-pending="${kind}">${btn(name, 'Download')}</button>`;
  const download = (href, name, as) => `<a class="hk-btn hk-btn--secondary hk-btn--sm hk-mkt-card__action" href="${esc(href)}" download="${esc(as || '')}">${btn(name, 'Download')}</a>`;
  const meta = (p) => `${esc(p.sku)} · ${esc(catName(p.cat))}`;
  const pic = (src) => `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">`;

  const VIEWS = {
    flyers: { noun: ['flyer', 'flyers'], list: items, card: (p) => card({ mod: 'flyer', cat: p.cat, title: p.name, meta: meta(p),
      media: `<div class="hk-mkt-card__media hk-mkt-sheet" aria-hidden="true"><span class="hk-mkt-sheet__slot">Your logo</span>${pic(p.img)}<span class="hk-mkt-sheet__slot">Your contact details</span></div>`,
      action: FLYER_FILES[p.sku] ? download(FLYER_FILES[p.sku], `flyer: ${p.name}`) : pending('flyer', `flyer: ${p.name}`) }) },
    images: { noun: ['image', 'images'], list: items, card: (p) => card({ title: p.name, meta: meta(p),
      media: `<div class="hk-mkt-card__media">${pic(p.img)}</div>`,
      action: download(p.img, `image: ${p.name}`, `${p.sku}.${p.img.split('.').pop()}`) }) },
    videos: { noun: ['video', 'videos'], list: items.filter((p) => p.camp.length), card: (p) => card({ mod: 'video', title: p.name, meta: meta(p),
      media: `<div class="hk-mkt-card__media">${pic(p.img)}<span class="hk-mkt-card__play" aria-hidden="true">${icon('play_arrow')}</span></div>`,
      action: VIDEO_FILES[p.sku] ? download(VIDEO_FILES[p.sku], `video: ${p.name}`) : pending('video', `video: ${p.name}`) }) },
  };

  $('[data-mkt-catalogues]', root).innerHTML = CATALOGUES.map((c) => card({ mod: 'cover', cat: c.cat, title: c.title,
    media: `<div class="hk-mkt-card__media${c.fit === 'cover' ? ' hk-mkt-card__media--cover' : ''}">${pic(c.img)}</div>`,
    action: c.file ? download(c.file, `catalogue: ${c.title}`) : pending('catalogue', `catalogue: ${c.title}`) })).join('');

  /* ---------------- Library: category chips, campaign list, count, Show more ---------------- */
  function initLibrary(box) {
    const id = box.dataset.mktLibrary;
    const view = VIEWS[id];
    const list = view.list;
    const st = { cat: 'all', camp: '', n: PAGE };
    const camps = Object.entries(C.labels.festival).filter(([k]) => list.some((p) => p.camp.includes(k)));
    const cats = [['all', 'All'], ...CATS.filter(([k]) => list.some((p) => p.cat === k))];
    box.innerHTML = `<div class="hk-mkt-tools">
        <div class="hk-filter-chips" role="group" aria-label="Category">${cats.map(([k, l]) => `<button type="button" class="hk-filter-chip" data-cat="${k}" aria-pressed="${k === 'all'}">${esc(l)}</button>`).join('')}</div>
        <div class="hk-mkt-tools__camp"><label class="hk-label" for="mkt-camp-${id}">Campaign</label><select class="hk-select" id="mkt-camp-${id}"><option value="">All campaigns</option>${camps.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></div>
      </div>
      <p class="hk-mkt-count" role="status" data-count></p>
      <ul class="hk-mkt-grid" role="list" data-grid></ul>
      <div class="hk-empty" data-none hidden><span class="hk-empty__icon" aria-hidden="true">${icon('search_off')}</span><h3 class="hk-empty__title">No ${view.noun[1]} match these filters</h3><p class="hk-empty__text">Choose another category or campaign.</p><div class="hk-empty__actions"><button type="button" class="hk-btn hk-btn--secondary" data-clear>Clear filters</button></div></div>
      <div class="hk-mkt-more"><button type="button" class="hk-btn hk-btn--secondary" data-more>Show more</button></div>`;
    const grid = $('[data-grid]', box);
    const more = $('[data-more]', box);
    const sel = $('select', box);
    const chips = $$('.hk-filter-chip', box);
    const draw = (from) => {
      const hits = list.filter((p) => (st.cat === 'all' || p.cat === st.cat) && (!st.camp || p.camp.includes(st.camp)));
      const shown = hits.slice(0, st.n);
      grid.innerHTML = shown.map(view.card).join('');
      grid.hidden = !hits.length;
      $('[data-none]', box).hidden = !!hits.length;
      more.parentElement.hidden = hits.length <= shown.length;
      $('[data-count]', box).textContent = hits.length > shown.length ? `Showing ${shown.length} of ${hits.length} ${view.noun[1]}` : `${hits.length} ${view.noun[hits.length === 1 ? 0 : 1]}`;
      chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === st.cat)));
      if (from != null) { const next = $$('.hk-mkt-card__action', grid)[from]; if (next) next.focus({ preventScroll: true }); } // keyboard users continue at the first new card
    };
    chips.forEach((b) => b.addEventListener('click', () => { st.cat = b.dataset.cat; st.n = PAGE; draw(); }));
    sel.addEventListener('change', () => { st.camp = sel.value; st.n = PAGE; draw(); });
    more.addEventListener('click', () => { const from = st.n; st.n += PAGE; draw(from); });
    $('[data-clear]', box).addEventListener('click', () => { st.cat = 'all'; st.camp = ''; sel.value = ''; st.n = PAGE; draw(); chips[0].focus(); });
    draw();
  }

  /* ---------------- Access: what each visitor sees instead of the reseller tabs ---------------- */
  function gateHTML(tab, what) {
    const next = encodeURIComponent(`marketing-materials.html?show=${tab}`);
    const account = '<a class="hk-btn" href="reseller-account.html">Go to my account</a>';
    let o;
    if (!A.signedIn) o = { ic: 'lock', t: `Sign in to open the ${what}`, p: 'This section is for approved resellers.', a: `<a class="hk-btn" href="login.html?next=${next}">Sign in</a><a class="hk-btn hk-btn--secondary" href="register.html">Become a reseller</a>` };
    else if (A.pendingApproval) o = { ic: 'hourglass_top', t: 'Your business account is being reviewed', p: 'This section opens for approved reseller accounts.', a: account };
    else o = { ic: 'lock', t: 'This section is for approved resellers', p: 'If you resell our products, contact us about a reseller account.', a: `${account}<a class="hk-btn hk-btn--secondary" href="contact.html">Contact us</a>` };
    return `<div class="hk-empty"><span class="hk-empty__icon" aria-hidden="true">${icon(o.ic)}</span><h2 class="hk-empty__title">${esc(o.t)}</h2><p class="hk-empty__text">${esc(o.p)}</p><div class="hk-empty__actions">${o.a}</div></div>`;
  }
  $$('[data-mkt-reseller]', root).forEach((box) => {
    if (isReseller) { if (box.dataset.mktLibrary) initLibrary(box); box.hidden = false; return; }
    const g = document.createElement('div');
    g.innerHTML = gateHTML(box.dataset.mktReseller, box.dataset.mktWhat);
    const head = $('.hk-mkt-head', box.closest('[role="tabpanel"]')); if (head) head.remove(); // the block below the tabs says it all
    box.replaceWith(g.firstElementChild); // the reseller content is not left in the page
  });
  if (!isReseller) $$('[data-mkt-lock]', root).forEach((t) => t.insertAdjacentHTML('beforeend', `${icon('lock')}<span class="sr-only"> (resellers only)</span>`));

  /* Files HAK has not supplied yet: say so, never fake a download */
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mkt-pending]');
    if (b) HK.toast(`This is a prototype. The ${b.dataset.mktPending} downloads here once HAK Plus adds the file.`, { type: 'info' });
  });

  /* ---------------- Tabs from the address ---------------- */
  const tabs = $$('[role="tab"]', root);
  const open = (key, scroll) => {
    const t = tabs.find((x) => x.dataset.mktTab === key);
    if (!t) return;
    if (t.getAttribute('aria-selected') !== 'true') t.click();
    const l = t.parentElement; l.scrollLeft += t.getBoundingClientRect().left - l.getBoundingClientRect().left;
    if (scroll) $('[data-mkt-tabs]', root).scrollIntoView({ block: 'start' });
  };
  $('[role="tablist"]', root).addEventListener('hk:tab-change', (e) => history.replaceState(null, '', `${location.pathname}#${e.detail.tab.dataset.mktTab}`));
  window.addEventListener('hashchange', () => open(location.hash.slice(1), true));
  // A link to the tab that is already in the address changes nothing, so the footer link is followed here
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="marketing-materials.html#"]');
    if (a && a.hash === location.hash) { e.preventDefault(); open(a.hash.slice(1), true); }
  });
  const first = new URLSearchParams(location.search).get('show') || location.hash.slice(1);
  if (first) {
    const go = () => open(first, first !== 'catalogues');
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }

  /* ---------------- Catalogue with your logo: product picker and account details ---------------- */
  const form = $('form[data-co-form="catalogue"]', root);
  if (form) {
    const search = $('#cr-products', form);
    const box = $('[data-mkt-pick]', form);
    const chosen = $('[data-mkt-chosen]', form);
    const none = $('[data-mkt-pick-none]', form);
    const picked = new Map();
    const all = C.products.filter((p) => p.img);
    box.innerHTML = all.map((p) => `<label class="hk-check hk-mkt-pick__item" data-find="${esc(`${p.sku} ${p.name}`.toLowerCase())}"><input type="checkbox" value="${esc(p.sku)}"><img src="${esc(IMG + p.img)}" alt="" width="40" height="40" loading="lazy" decoding="async"><span><span class="hk-mkt-pick__name">${esc(p.name)}</span><span class="hk-mkt-pick__sku">${esc(p.sku)}</span></span></label>`).join('');
    const sync = () => {
      chosen.innerHTML = [...picked].map(([k, n]) => `<li class="hk-chip">${esc(n)}<button type="button" class="hk-chip__remove" data-unpick="${esc(k)}" aria-label="Remove ${esc(n)}">${icon('close')}</button></li>`).join('');
      chosen.hidden = !picked.size;
      $('[data-mkt-chosen-count]', form).textContent = picked.size ? `${picked.size} ${picked.size === 1 ? 'product' : 'products'} chosen` : 'No products chosen yet';
      $('input[name="products"]', form).value = [...picked.keys()].join(', ');
      search.setCustomValidity(picked.size ? '' : 'Choose at least one product for your catalogue.');
      search.dispatchEvent(new Event('change')); // the shared form script clears or repeats the message
    };
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase(); let n = 0;
      $$('.hk-mkt-pick__item', box).forEach((l) => { const on = !q || l.dataset.find.includes(q); l.hidden = !on; if (on) n += 1; });
      none.hidden = !!n; box.hidden = !n;
    });
    search.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    box.addEventListener('change', (e) => {
      const p = all.find((x) => x.sku === e.target.value);
      if (e.target.checked) picked.set(p.sku, p.name); else picked.delete(p.sku);
      sync();
    });
    chosen.addEventListener('click', (e) => {
      const b = e.target.closest('[data-unpick]'); if (!b) return;
      picked.delete(b.dataset.unpick);
      const c = $$('input', box).find((i) => i.value === b.dataset.unpick); if (c) c.checked = false;
      sync(); ($('[data-unpick]', chosen) || search).focus();
    });
    const ct = A.contact || {};
    [['company', ct.company], ['name', ct.name], ['email', ct.email], ['phone', ct.phone]].forEach(([k, v]) => { const f = $(`[name="${k}"]`, form); if (f && v && !f.value) f.value = v; });
    sync();
  }

  HK.commerce.protoPanel();
})();
