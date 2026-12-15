/* =============================================================================
   HAK Plus — Blog (D-533): blog.html (listing) and blog-article.html?post=<slug> (article).
   Content: blog-data.js. The cards are the homepage's .hk-post; products use HK.productCard.
   blog.html?topic=<key>&q=<words>&page=<n>: one grid, 12 articles per page, newest first (D-541).
   Search (D-542): every word must start a word of the title, summary, topic or text; title matches come first.
   ============================================================================= */
(function () {
  'use strict';
  const HK = window.HK; const DATA = window.HK_BLOG; const C = window.HK_CATALOGUE;
  if (!HK || !DATA) return;
  const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const PER_PAGE = 12;
  const now = new Date(); const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const posts = DATA.posts.filter((p) => p.date <= today).sort((a, b) => b.date.localeCompare(a.date));
  const dateOf = (p) => new Date(`${p.date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).replace('Sept', 'Sep');
  const hrefOf = (p) => `blog-article.html?post=${encodeURIComponent(p.slug)}`;
  const minutes = (p) => Math.max(1, Math.round(p.body.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).length / 200));

  // Same markup as the homepage "Ideas for better gifting" cards (index.html #blogs)
  const card = (p) => `<article class="hk-post"><div class="hk-post__media"><img src="${p.img}" alt="" width="${p.w}" height="${p.h}" loading="lazy"></div><div class="hk-post__body"><p class="hk-post__meta"><time datetime="${p.date}">${dateOf(p)}</time> · By HAK Plus</p><h3 class="hk-post__title"><a href="${hrefOf(p)}">${esc(p.title)}</a></h3><p class="hk-post__text">${esc(p.text)}</p><span class="hk-post__more" aria-hidden="true">Read more${icon('arrow_forward', 'icon-dir')}</span></div></article>`;

  /* ------------------------------------------------------------- Listing */
  function initListing() {
    const root = $('[data-blog]'); if (!root) return;
    const chips = $('[data-blog-topics]', root); const grid = $('[data-blog-grid]', root);
    const title = $('[data-blog-title]', root); const count = $('[data-blog-count]', root); const pager = $('[data-blog-pages]', root);
    const form = $('[data-blog-search]', root); const input = $('input', form); const clear = $('.hk-search__clear', form);
    const none = $('[data-blog-none]', root); const noneText = $('[data-blog-none-text]', root); const allBtn = $('[data-blog-all]', root);
    const words = (v) => v.toLowerCase().replace(/<[^>]*>/g, ' ').replace(/[’']/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const index = new Map(posts.map((p) => [p, [words(p.title), words(`${p.text} ${DATA.topics[p.topic]}`), words(p.body)]]));
    const search = (list, q) => {
      const terms = words(q); if (!terms.length) return list;
      const score = (p) => { const parts = index.get(p); let sum = 0; for (const t of terms) { const i = parts.findIndex((w) => w.some((x) => x.startsWith(t))); if (i < 0) return 0; sum += [9, 3, 1][i]; } return sum; };
      return list.map((p) => [p, score(p)]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    };
    const read = () => { const q = new URLSearchParams(location.search); const t = q.get('topic'); return { topic: Object.hasOwn(DATA.topics, t || '') ? t : '', q: (q.get('q') || '').trim().slice(0, 80), page: Math.max(1, parseInt(q.get('page'), 10) || 1) }; };
    const url = (s) => { const q = new URLSearchParams(); if (s.topic) q.set('topic', s.topic); if (s.q) q.set('q', s.q); if (s.page > 1) q.set('page', s.page); return `blog.html${String(q) ? `?${q}` : ''}`; };
    const used = Object.entries(DATA.topics).filter(([k]) => posts.some((p) => p.topic === k));
    chips.innerHTML = [['', 'All articles'], ...used].map(([k, l]) => `<button type="button" class="hk-filter-chip" data-topic="${k}">${l}</button>`).join('');

    function render() {
      const s = read(); const found = search(posts, s.q); const list = s.topic ? found.filter((p) => p.topic === s.topic) : found;
      const pages = Math.max(1, Math.ceil(list.length / PER_PAGE)); s.page = Math.min(s.page, pages);
      const shown = list.slice((s.page - 1) * PER_PAGE, s.page * PER_PAGE);
      if (input.value.trim() !== s.q) input.value = s.q;
      clear.hidden = !input.value;
      none.hidden = list.length > 0; allBtn.hidden = !(s.topic && found.length);
      if (!list.length) noneText.textContent = `Nothing matches “${s.q}”${s.topic ? ` in ${DATA.topics[s.topic]}` : ''}. Try a different or shorter word.`;
      title.textContent = s.q ? `Search results for “${s.q}”` : s.topic ? DATA.topics[s.topic] : 'All articles';
      count.textContent = `${list.length} ${list.length === 1 ? 'article' : 'articles'}${s.q ? ` for “${s.q}”` : ''}${pages > 1 ? `, page ${s.page} of ${pages}` : ''}`;
      grid.innerHTML = shown.map((p) => `<li>${card(p)}</li>`).join('');
      $$('[data-topic]', chips).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.topic === s.topic)));
      const link = (n, label, cls = '', extra = '') => `<li><a class="hk-pagination__link${cls}" href="${url({ ...s, page: n })}" data-page="${n}"${extra}>${label}</a></li>`;
      pager.parentElement.hidden = pages < 2;
      pager.innerHTML = pages < 2 ? '' : (s.page > 1 ? link(s.page - 1, `${icon('chevron_left', 'icon-dir')}<span>Previous</span>`, ' hk-pagination__link--dir', ' aria-label="Previous page"') : '')
        + Array.from({ length: pages }, (_, i) => link(i + 1, i + 1, '', i + 1 === s.page ? ' aria-current="page"' : ` aria-label="Page ${i + 1}"`)).join('')
        + (s.page < pages ? link(s.page + 1, `<span>Next</span>${icon('chevron_right', 'icon-dir')}`, ' hk-pagination__link--dir', ' aria-label="Next page"') : '');
      document.title = `${s.q ? `“${s.q}” | ` : ''}${s.topic ? `${DATA.topics[s.topic]} | Blog` : 'Blog'}${s.page > 1 ? `, page ${s.page}` : ''} | HAK Plus`;
    }
    const go = (s, after) => { history.pushState(null, '', url(s)); render(); if (after) after(); };
    chips.addEventListener('click', (e) => { const b = e.target.closest('[data-topic]'); if (b) go({ ...read(), topic: b.dataset.topic, page: 1 }); });
    // Typing updates the same history entry, so Back leaves the search in one step
    let timer; const run = () => { clearTimeout(timer); const s = read(); const q = input.value.trim(); if (q === s.q) return; history.replaceState(null, '', url({ ...s, q, page: 1 })); render(); };
    const reset = () => { input.value = ''; clear.hidden = true; run(); input.focus(); };
    input.addEventListener('input', () => { clear.hidden = !input.value; clearTimeout(timer); timer = setTimeout(run, 250); });
    form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
    clear.addEventListener('click', reset); $('[data-blog-reset]', root).addEventListener('click', reset);
    allBtn.addEventListener('click', () => go({ ...read(), topic: '', page: 1 }, () => title.focus({ preventScroll: true })));
    pager.addEventListener('click', (e) => {
      const a = e.target.closest('[data-page]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
      go({ ...read(), page: Number(a.dataset.page) }, () => { root.scrollIntoView(); title.focus({ preventScroll: true }); });
    });
    window.addEventListener('popstate', render);
    render();
  }

  /* ------------------------------------------------------------- Article */
  // The shared product card, compact, with the same mapping as the cart and product pages
  function productHTML(p) {
    const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []); const href = `product.html?sku=${encodeURIComponent(p.sku)}`;
    return HK.productCard({
      sku: p.sku, brand: p.brand, name: p.name, href, img: p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img,
      badges: p.badges || (p.badge ? [p.badge] : []), colours: arr(p.colours).map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex })),
      price: p.type === 'custom' && p.price == null ? { type: 'configure' } : p.price == null ? { type: 'request' } : { type: 'fixed', value: p.price },
      stock: { in: 'in', low: 'low', mto: 'mto', quote: 'sourced', out: 'out' }[p.stock] || 'in',
      action: { kind: 'details', href }, attrs: arr(p.eco),
    }, { variant: 'compact', id: `blog-${p.sku.toLowerCase()}` });
  }
  function initArticle() {
    const root = $('[data-article]'); if (!root) return;
    const p = posts.find((x) => x.slug === new URLSearchParams(location.search).get('post'));
    if (!p) { $('[data-article-none]').hidden = false; $('[data-article-crumb]').textContent = 'Article not found'; document.title = 'Article not found | HAK Plus'; }
    const rest = posts.filter((x) => x !== p);
    const more = p ? [...rest.filter((x) => x.topic === p.topic), ...rest.filter((x) => x.topic !== p.topic)] : rest;
    $('[data-article-more]').innerHTML = more.slice(0, 3).map((x) => `<li>${card(x)}</li>`).join('');
    if (!p) return;
    root.hidden = false;
    document.title = `${p.title} | HAK Plus`; const md = $('meta[name="description"]'); if (md) md.content = p.text;
    $('[data-article-crumb]').textContent = p.title; $('[data-article-title]').textContent = p.title; $('[data-article-lead]').textContent = p.text;
    $('[data-article-meta]').innerHTML = `<time datetime="${p.date}"><bdi dir="ltr">${dateOf(p)}</bdi></time> · By HAK Plus · ${minutes(p)} min read`;
    const topic = $('[data-article-topic]'); topic.textContent = DATA.topics[p.topic]; topic.href = `blog.html?topic=${p.topic}`;
    $('[data-article-media]').innerHTML = `<img src="${p.img}" alt="" width="${p.w}" height="${p.h}" fetchpriority="high">`;
    const body = $('[data-article-body]'); body.innerHTML = p.body;

    // On this page: one link per h2; the section being read is marked
    const heads = $$('h2', body); heads.forEach((h) => { h.id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); h.tabIndex = -1; });
    const toc = $('[data-article-toc]'); toc.innerHTML = heads.map((h) => `<li><a href="#${h.id}">${esc(h.textContent)}</a></li>`).join('');
    const links = $$('a', toc);
    const mark = () => {
      let on = -1; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 220) on = i; });
      links.forEach((a, i) => { if (i === on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    let tick = false; window.addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; mark(); }); }, { passive: true }); mark();
    const box = $('[data-article-toc-box]'); const wide = matchMedia('(min-width: 1024px)'); const fit = () => { box.open = wide.matches; }; fit(); wide.addEventListener('change', fit);
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }

    $('[data-article-share]').addEventListener('click', async () => {
      const link = location.href.split('#')[0];
      try {
        if (navigator.share) { await navigator.share({ title: p.title, url: link }); return; }
        await navigator.clipboard.writeText(link); HK.toast('Article link copied.', { type: 'success' });
      } catch (err) { if (err && err.name !== 'AbortError') HK.toast(`Copy this link to share: ${link}`); }
    });

    const items = C ? p.products.map((k) => C.products.find((x) => x.sku === k)).filter(Boolean) : [];
    if (items.length) { const sec = $('[data-article-products]'); $('ul', sec).innerHTML = items.map(productHTML).join(''); sec.hidden = false; HK.init(sec); }
  }

  const start = () => { initListing(); initArticle(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
