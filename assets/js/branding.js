/* ==========================================================================
   HAK Plus — Branding workspace (v1.0.0, D-468; CraftLine hooks D-488)

   The shared branding workspace of the unified product journey (client brief
   "Unified product detail and branding journey", 14 Dec 2026). The product
   page chooses the product and its quantities; "Add branding" opens this page
   with that selection (sessionStorage hk-brand-draft).

   One architecture for every product:
     product context   the selection from the product page (colours, sizes, quantities)
     print areas       product-specific areas (branding.areas), each configured on its own:
                       on/off, printing method, print size, personalisation, artwork
     personalisation   four modes per area (rules.personalisation):
                       same      one artwork on every piece
                       multiple  several artworks printed together on every piece (the quantity is never split)
                       colour    one artwork per selected colour
                       piece     one artwork per individual piece (bulk selection, review and correct)
     review            one consolidated summary with Edit per area, confirmed and pending charges
     actions           Add to cart (branded line) or Request a quote, per the product's permissions
   A gift set (several products) adds one navigation level above the print areas (mountSet, D-483): one embedded
   workspace per brandable included product, the set in the header, the set rules and prices from giftsuite-data.js.

   State: one object per product, kept in sessionStorage (hk-brand-{sku}); changing area, mode or the product
   selection never deletes another area's settings or uploaded files. Files themselves are not kept after a
   reload (prototype); their names are, and the cart line carries them.
   Upload: HK.ArtworkUpload (artwork-upload.js) for single files; the per-piece list uses the same file rules.
   Nothing is sent to Odoo or PrintXpand: the cart and quote are the simulated stores of commerce.js.
   ========================================================================== */
(function () {
  'use strict';
  const HK = window.HK; const C = window.HK_CATALOGUE; const D = window.HK_PRODUCTS;
  if (!HK || !C || !D) return;
  const CM = HK.commerce || null;
  const R = D.rules;
  const A = R.artwork;
  const P = R.personalisation || { modes: ['same', 'multiple', 'colour', 'piece'], default: 'same', maxFiles: null };
  const esc = HK.escapeHTML;
  const params = new URLSearchParams(location.search);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const num = (v) => Number(v).toLocaleString('en-US');
  const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
  const money = (v) => `AED ${Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const session = {
    get(k, d) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } },
  };
  const fileSize = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

  /* ---- Mount: the product page (product.js) mounts the workspace in place, in branding mode (#branding).
     opts: { m (resolved product), variants [{ colour, size, qty }], packaging, editLine, onBack() } ---- */
  /* D-503: pre-production approval (Doc 12 §10.2), one choice per product or gift set, on the review after the design
     step. p = { type, ref }: ref is the previous order number for "Match a previous order". */
  const PROOFS = (HK.commerce && HK.commerce.PROOF) || null;
  const proofOf = (s) => ({ type: PROOFS && s && PROOFS[s.type] ? s.type : 'mockup', ref: s && typeof s.ref === 'string' ? s.ref : '' });
  const proofHTML = (p) => (!PROOFS ? '' : `<fieldset class="hk-bwd-rv__card hk-bw-proof"><legend class="hk-bwd-rv__cname">Approval before production</legend>
      ${Object.entries(PROOFS).map(([k, o]) => `<label class="hk-bw-proof__opt"><input type="radio" name="bw-proof" value="${k}"${p.type === k ? ' checked' : ''}><span><span class="hk-bw-proof__label">${esc(o.label)}</span><span class="hk-bw-proof__text">${esc(o.text)}</span></span></label>`).join('')}
      <div class="hk-field hk-bw-proof__ref" data-proof-refbox${p.type === 'match' ? '' : ' hidden'}><label class="hk-label" for="bw-proof-ref">Previous order number</label><input class="hk-input" id="bw-proof-ref" type="text" autocomplete="off" maxlength="40" value="${esc(p.ref)}" data-proof-ref></div>
    </fieldset>`);
  const proofProblem = (p) => (p.type === 'match' && !p.ref.trim() ? [{ key: 'proof', msg: 'Enter the number of the order to match, or choose another approval.' }] : []);
  // Keeps p in step with the fields; true when the event was one of them
  const proofEvent = (e, p, root) => {
    if (e.type === 'change' && e.target.name === 'bw-proof') { p.type = e.target.value; const b = root.querySelector('[data-proof-refbox]'); if (b) b.hidden = p.type !== 'match'; return true; }
    // Only while typing: redrawing the footer again on blur would swallow the click on its button
    if (e.type === 'input' && e.target.matches('[data-proof-ref]')) { p.ref = e.target.value; return true; }
    return false;
  };

  function mount(root, opts) {
  // Queries stay inside this workspace (D-483): a gift set mounts one workspace per included product, some detached
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => Array.from(el.querySelectorAll(s));
  // Embed (D-483, GiftSuite): only the print-area configuration of one product; the set popup (mountSet) owns the
  // header, footer, review and actions. headless: mounted detached to read its state. maxAreas: the product's limit.
  const embed = !!opts.embed; const headless = !!opts.headless;
  const onChange = typeof opts.onChange === 'function' ? opts.onChange : () => {};
  const maxAreas = Number(opts.maxAreas) || 0;
  const m = { ...opts.m };
  const sku = m.sku;
  const variants = opts.variants;
  const editLine = opts.editLine || null;
  const draft = { sku, packaging: opts.packaging || 'standard' };
  const onBack = typeof opts.onBack === 'function' ? opts.onBack : () => {};
  const ac = new AbortController(); // listeners live on the reused dialog: removed when this mount ends
  const onClose = typeof opts.onClose === 'function' ? opts.onClose : onBack;
  m.colours = arr(m.colours); m.method = arr(m.method);
  const B = m.branding || {};
  const AREAS = (Array.isArray(B.areas) && B.areas.length
    ? B.areas.map((a) => ({ ...a, methods: arr(a.methods).filter((x) => m.method.includes(x)) })).filter((a) => a.methods.length)
    : [{ id: 'logo', label: 'Logo', methods: m.method.slice(), pricing: 'quoted' }]);
  const areaById = (id) => AREAS.find((a) => a.id === id);
  const multiArea = AREAS.length > 1;
  const methodName = (id) => (D.methods[id] || { label: (C.labels.method || {})[id] || id }).label;
  const cLabel = (c) => (c && C.colours[c] ? C.colours[c].label : '');
  const sizeLabel = (z) => (C.labels.sizes || {})[z] || String(z || '').toUpperCase();
  const vLabel = (v) => [cLabel(v.colour), v.size ? sizeLabel(v.size) : ''].filter(Boolean).join(', ');
  const total = variants.reduce((s, v) => s + Number(v.qty), 0);
  const colours = [...new Set(variants.map((v) => v.colour).filter(Boolean))];
  const colourQty = (c) => variants.filter((v) => v.colour === c).reduce((s, v) => s + Number(v.qty), 0);
  const allow = CM ? CM.permissions(m) : { cart: true, quote: true };
  const pr = CM ? CM.priceFor(m) : { value: m.price, list: 'public', label: 'List price' };
  const moqBrand = (window.HK && HK.commerce && m.moq && m.moq.unbranded ? HK.commerce.minQty(m) : (m.moq && m.moq.branded)) || 1; // D-553: one minimum per customer type
  const help = arr((B.artwork && B.artwork.routes) || ['upload']).includes('designer');
  const designFee = B.artwork ? B.artwork.designFee : null;
  const MODES = {
    // Generic icons (client, 14 Dec 2026): the same four for every product, no product-specific drawings
    same: { title: 'Same artwork on all pieces', text: 'One artwork printed on every piece', icon: 'content_copy' },
    multiple: { title: 'Multiple artworks', text: 'Several artworks together on every piece', icon: 'layers' },
    colour: { title: 'Different artwork for each colour', text: 'A separate artwork for each colour', icon: 'palette' },
    piece: { title: 'Different artwork on each piece', text: 'Artworks for individual pieces or groups', icon: 'fingerprint' },
  };
  const modeIds = arr(P.modes).filter((k) => MODES[k]);
  const modeBlock = (k) => (k === 'colour' && colours.length < 2 ? 'Add a second colour to use this option' : '');
  // CraftLine hooks (D-488): the product page supplies its own rules and commercial wording, which the popup never
  // invents. methodBlock(areaId, method) → reason | ''; extraProblems(action, ctx) → [{ area?, key?, msg }];
  // areaPrice(area, ctx) → { text, cls }; charges(ctx) → { rows, foot, pending, sub, totalLabel, totalValue, totalNote };
  // actions(ctx) → [{ id, label, icon, variant, check }]; onAction(id, ctx) → { html } (shown as the outcome);
  // reviewExtra(ctx) → HTML cards after the product card. Area options (area.options): extra choices per area, e.g.
  // print sides or screen colours, optionally only for some methods ({ when: { method: [...] } }).
  const fn = (f) => (typeof f === 'function' ? f : null);
  const methodBlock = fn(opts.methodBlock) || (() => '');
  const extraProblems = fn(opts.extraProblems) || (() => []);
  const areaPriceFn = fn(opts.areaPrice); const chargesFn = fn(opts.charges); const actionsFn = fn(opts.actions);
  // artOptional: artwork may follow after a quote request (Type A); tabs then say so instead of "required"
  const artOptional = !!opts.artOptional;
  const onAction = fn(opts.onAction); const reviewExtra = fn(opts.reviewExtra) || (() => '');
  // sideExtra(ctx) → HTML under Your estimate in the review's side column (D-491: optional next steps, e.g. mock-up)
  const sideExtra = fn(opts.sideExtra) || (() => '');
  const UNIQUE_MAX = 5000; // prototype ceiling for one artwork per piece; larger orders go to the team

  /* ---- Pictograms: product-specific areas and personalisation scenes, drawn from the product's shape ---- */
  const BOTTLE = 'M20 4 H28 V9 H20 Z M19 9 H29 L31 13 V42 Q31 44 29 44 H19 Q17 44 17 42 V13 Z';
  const TEE = (neck) => `M17 8 L8 12 L4 20 L10 24 L13 21 V42 H35 V21 L38 24 L44 20 L40 12 L31 8 ${neck} Z`;
  const pic = (outline, zone) => `<svg viewBox="0 0 48 48" width="40" height="40" focusable="false"><path class="hk-opt__zone" d="${zone}"/><path class="hk-opt__line" d="${outline}"/></svg>`;
  const LANYARD = 'M14 4 L20 30 L24 36 L28 30 L34 4 M24 36 V40 M20 40 H28 V46 H20 Z';
  const AREA_PIC = {
    'lanyard-strap': pic(LANYARD, 'M12 4 H16 L21.5 28 H19.5 Z M32 4 H36 L28.5 28 H26.5 Z'),
    'lanyard-patch': pic(LANYARD, 'M14 13 H21 V20 H16 Z'),
    'bottle-front': pic(BOTTLE, 'M20 20 H28 V32 H20 Z'),
    'bottle-back': pic(`${BOTTLE} M35 14 A6 6 0 1 1 35 26 M35 26 L33 23 M35 26 L38 24.5`, 'M20 20 H28 V32 H20 Z'),
    'bottle-wrap': pic(BOTTLE, 'M17 18 H31 V36 H17 Z'),
    'tee-front': pic(TEE('Q24 14 17 8'), 'M18 19 H30 V30 H18 Z'),
    'tee-back': pic(TEE('Q24 10.5 17 8'), 'M17 14 H31 V25 H17 Z'),
    'tee-chest': pic(TEE('Q24 14 17 8'), 'M27 15.5 H32 V20.5 H27 Z'),
    'tee-sleeve': pic(TEE('Q24 14 17 8'), 'M35 14.5 L40 12 L44 20 L38 24 L35 21 Z'),
  };
  /* ---- State: one object for the product, every area independent. Restored from the edited cart line, else
     from this tab's last session for the product; a new area starts unprinted. ---- */
  const blankArea = (a) => ({ on: false, method: '', size: a.sizes && a.sizes[0] ? a.sizes[0].id : '', mode: P.default || 'same', alloc: 'group', opt: Object.fromEntries(arr(a.options).map((o) => [o.id, String(o.def != null ? o.def : o.values[0].id)])), files: { same: [], multiple: [], colour: {}, piece: [], groups: [] } });
  const storeKey = opts.storeKey || `hk-brand-${sku}`;
  const saved = session.get(storeKey, null) || opts.ws || (editLine && editLine.rs && editLine.rs.ws) || null;
  const ws = { active: AREAS[0].id, notes: '', help: false, proof: proofOf(saved && saved.proof), areas: {} };
  AREAS.forEach((a) => { ws.areas[a.id] = blankArea(a); });
  if (saved && typeof saved === 'object') {
    ws.notes = typeof saved.notes === 'string' ? saved.notes : '';
    ws.help = !!saved.help;
    if (areaById(saved.active)) ws.active = saved.active;
    Object.entries(saved.areas || {}).forEach(([id, x]) => {
      const a = areaById(id); if (!a || !x) return;
      const t = ws.areas[id];
      t.on = !!x.on; t.method = a.methods.includes(x.method) ? x.method : '';
      if (x.size && (a.sizes || []).some((z) => z.id === x.size)) t.size = x.size;
      if (MODES[x.mode]) t.mode = x.mode;
      const f = x.files || {};
      t.files = { same: arr(f.same).slice(0, 1), multiple: arr(f.multiple), colour: f.colour && typeof f.colour === 'object' ? f.colour : {}, piece: arr(f.piece), groups: arr(f.groups).filter((g) => g && (g.name || g.qty)).map((g) => ({ name: g.name || '', qty: Math.max(0, Math.floor(Number(g.qty)) || 0) })) };
      t.alloc = x.alloc === 'unique' ? 'unique' : 'group';
      arr(a.options).forEach((o) => { const v = x.opt && x.opt[o.id]; if (v != null && o.values.some((w) => String(w.id) === String(v))) t.opt[o.id] = String(v); });
    });
  }
  if (!embed && !AREAS.some((a) => ws.areas[a.id].on)) { const a0 = AREAS[0]; if (!saved) { ws.areas[a0.id].on = true; ws.areas[a0.id].method = a0.methods.length === 1 ? a0.methods[0] : ''; } }
  const save = () => session.set(storeKey, ws);
  const on = () => AREAS.filter((a) => ws.areas[a.id].on);
  const optOn = (a, o) => !(o.when && o.when.method) || o.when.method.includes(ws.areas[a.id].method);
  const optText = (a) => arr(a.options).filter((o) => optOn(a, o)).map((o) => (o.values.find((v) => String(v.id) === String(ws.areas[a.id].opt[o.id])) || {}).label).filter(Boolean);
  // What the page's hooks see: the printed areas, help, notes and the selection
  function ctx() { return { areas: on().map((a) => { const x = ws.areas[a.id]; return { id: a.id, label: a.label, method: x.method, methodLabel: x.method ? methodName(x.method) : '', options: optText(a), opt: { ...x.opt }, mode: x.mode, complete: !!x.method && artState(a).ok }; }), help: ws.help, notes: ws.notes, total, variants }; }
  // Overlapping areas (product data): an exclusive area (a wrap-around print) cannot be printed with the others.
  // Turning one on turns the others off; their settings and files are kept.
  function turnOn(a) {
    const x = ws.areas[a.id]; x.on = true;
    const off = a.exclusive ? AREAS.filter((o) => o.id !== a.id && ws.areas[o.id].on) : AREAS.filter((o) => o.exclusive && ws.areas[o.id].on);
    off.forEach((o) => { ws.areas[o.id].on = false; });
    if (!off.length && maxAreas) { const still = AREAS.filter((o) => o.id !== a.id && ws.areas[o.id].on); if (still.length >= maxAreas) { const o = still[still.length - 1]; ws.areas[o.id].on = false; HK.toast(`Up to ${plural(maxAreas, 'print area', 'print areas')} on this product, so the ${o.label.toLowerCase()} is now not printed. Its settings are kept.`); } }
    if (off.length) HK.toast(`${a.exclusive ? `A ${a.label.toLowerCase()} print covers the whole product, so` : `${off[0].label} covers the whole product, so`} ${off.map((o) => o.label.toLowerCase()).join(' and ')} ${off.length > 1 ? 'are' : 'is'} now not printed. ${off.length > 1 ? 'Their' : 'Its'} settings are kept.`);
  }
  const clashNote = (a) => {
    const others = a.exclusive ? AREAS.filter((o) => o.id !== a.id && ws.areas[o.id].on) : AREAS.filter((o) => o.exclusive && ws.areas[o.id].on);
    if (!others.length || ws.areas[a.id].on) return '';
    return a.exclusive ? `A ${a.label.toLowerCase()} print covers the whole product: printing here turns off the ${others.map((o) => o.label.toLowerCase()).join(' and ')}.` : `Printing here turns off the ${others[0].label.toLowerCase()} print, which covers the whole product.`;
  };
  // Pieces in a fixed order (by colour and size as selected), so per-piece artwork keeps its place
  const pieces = (() => { const out = []; variants.forEach((v) => { for (let i = 0; i < Number(v.qty); i += 1) out.push({ n: out.length + 1, v }); }); return out; })();

  /* ---- Artwork state per area, per mode ---- */
  function artState(a) {
    const x = ws.areas[a.id];
    const f = x.files;
    if (x.mode === 'same') return f.same.length ? { ok: true, text: 'Artwork uploaded', short: 'Artwork uploaded' } : { ok: false, text: 'Artwork required', short: 'Artwork required', msg: `${a.label}: upload your artwork.` };
    if (x.mode === 'multiple') {
      const n = f.multiple.length;
      return n >= 2 ? { ok: true, text: `${n} artworks on every piece`, short: `${n} artworks on every piece` } : { ok: false, text: n ? '1 artwork uploaded, at least 2 required' : 'At least 2 artworks required', short: n ? '1 of 2 artworks uploaded' : 'Artworks required', msg: `${a.label}: multiple artworks need at least two files${n ? '; add another' : ''}.` };
    }
    if (x.mode === 'colour') {
      const miss = colours.filter((c) => !f.colour[c]);
      return !miss.length ? { ok: true, text: `Artwork for ${plural(colours.length, 'colour', 'colours')}`, short: `${colours.length} colour artworks` }
        : { ok: false, text: `${colours.length - miss.length} of ${colours.length} colour artworks assigned`, short: `${colours.length - miss.length} of ${colours.length} colours assigned`, msg: `${a.label}: add artwork for ${miss.map((c) => cLabel(c).toLowerCase()).join(', ')}.` };
    }
    if (x.alloc !== 'unique') {
      // Groups: each artwork gets a quantity; only rows with both a file and a quantity count as allocated
      const rows = f.groups;
      const valid = rows.filter((r) => r.name && r.qty > 0);
      const alloc = valid.reduce((n, r) => n + r.qty, 0);
      const noQty = rows.some((r) => r.name && !(r.qty > 0)); const noFile = rows.some((r) => !r.name && r.qty > 0);
      const base = { alloc, valid, over: alloc > total };
      if (!rows.some((r) => r.name)) return { ...base, ok: false, text: 'Artworks required', short: `0 of ${num(total)} pieces assigned`, msg: `${a.label}: upload your artworks and give each one a quantity.` };
      if (alloc > total) return { ...base, ok: false, text: `${num(alloc)} of ${num(total)} pieces assigned`, short: `${num(alloc - total)} pieces over`, msg: `${a.label}: ${num(alloc)} pieces are assigned but the order has ${num(total)}. Reduce the quantities by ${num(alloc - total)}.` };
      if (alloc === total && !noQty && !noFile) return { ...base, ok: true, text: `${plural(valid.length, 'artwork', 'artworks')}: ${valid.map((r) => num(r.qty)).join(' + ')} pieces`, short: `All ${num(total)} pieces assigned` };
      return { ...base, ok: false, text: `${num(alloc)} of ${num(total)} pieces assigned`, short: `${num(alloc)} of ${num(total)} pieces assigned`, msg: noFile ? `${a.label}: add the artwork for every quantity you entered.` : noQty ? `${a.label}: give every artwork a quantity.` : `${a.label}: ${num(total - alloc)} of ${num(total)} pieces still need an artwork.` };
    }
    if (total > UNIQUE_MAX) return { ok: false, text: 'Too many pieces for unique artworks', short: 'Contact our team', msg: `${a.label}: unique artwork for more than ${num(UNIQUE_MAX)} pieces is arranged with our team. Assign artwork to groups instead, or contact us.` };
    const have = f.piece.slice(0, total).filter(Boolean).length;
    return have >= total ? { ok: true, text: `All ${num(total)} artworks assigned`, short: `All ${num(total)} artworks assigned` }
      : { ok: false, text: `${num(have)} of ${num(total)} artworks assigned`, short: `${num(have)} of ${num(total)} artworks assigned`, msg: `${a.label}: ${num(total - have)} of ${num(total)} pieces still need artwork.` };
  }
  function problems(action) {
    const out = [];
    const list = on();
    if (!list.length && embed) return out;
    if (!list.length) { out.push({ area: AREAS[0].id, msg: multiArea ? 'Turn on printing for at least one print area.' : 'Turn on printing.' }); return out; }
    list.forEach((a) => {
      const x = ws.areas[a.id];
      if (!x.method) out.push({ area: a.id, key: 'method', msg: `${a.label}: choose a printing method.` });
      else if (methodBlock(a.id, x.method)) out.push({ area: a.id, key: 'method', msg: `${a.label}: ${methodName(x.method)} is not available. ${methodBlock(a.id, x.method)}` });
      if (action === 'quote' || action === 'review') return;
      if (modeBlock(x.mode)) out.push({ area: a.id, key: 'mode', msg: `${a.label}: ${MODES[x.mode].title.toLowerCase()} is not available. ${modeBlock(x.mode)}` });
      else if (!ws.help) { const s = artState(a); if (!s.ok) out.push({ area: a.id, key: 'art', msg: s.msg }); }
    });
    extraProblems(action, ctx()).forEach((p) => out.push(p));
    if (action !== 'quote' && action !== 'review' && total < moqBrand) out.push({ key: 'moq', msg: `Orders need at least ${plural(moqBrand, 'piece', 'pieces')}. Change your quantities on the product page.` });
    return out;
  }

  /* ---- Popup (v2.0.0): fixed header (product context), scrolling body (configuration or review), sticky footer
     (price state and the next action). The dialog element is the product page's; this fills it. ---- */
  // Header thumbnail: the image of the first selected colour when the gallery has one, else the main image
  const own = (m.gallery || []).find((g) => g.colour && g.colour === colours[0]);
  const img = (own && own.src) || (m.gallery && m.gallery[0] && m.gallery[0].src) || (C.imagePath + m.img);
  const sizeBits = (c) => variants.filter((v) => v.colour === c && v.size).map((v) => `${sizeLabel(v.size)} ${num(v.qty)}`);
  const hasSizes = variants.some((v) => v.size);
  const selShort = colours.length ? colours.slice(0, 3).map((c) => `${cLabel(c)} ${num(colourQty(c))}`).join(' · ') + (colours.length > 3 ? ` · +${colours.length - 3} more` : '') : '';
  const selMore = hasSizes || colours.length > 3 ? `<details class="hk-bwd__more"><summary>${hasSizes ? 'Sizes' : 'All colours'}${icon('expand_more')}</summary><ul role="list">${colours.map((c) => `<li>${HK.swatchDot(c)}<span><strong>${esc(cLabel(c))} ${num(colourQty(c))}</strong>${hasSizes ? ` <span class="hk-text-muted">${esc(sizeBits(c).join(' · '))}</span>` : ''}</span></li>`).join('')}</ul></details>` : '';
  // Header (D-478): one row. Thumbnail | title, product name, quantity with colour swatches | Edit selection, close
  const selChips = colours.slice(0, 4).map((c) => `<span class="hk-bwd__chip">${HK.swatchDot(c)}<span>${esc(cLabel(c))} <strong>${num(colourQty(c))}</strong></span></span>`).join('') + (colours.length > 4 ? `<span class="hk-bwd__chip">+${colours.length - 4} more</span>` : '');
  root.innerHTML = `<header class="hk-bwd__head">
      <span class="hk-bwd__media"><img src="${esc(img)}" alt="" width="56" height="56"></span>
      <div class="hk-bwd__id">
        <h2 class="hk-bwd__title" id="bwd-title">Customise your product</h2>
        <p class="hk-bwd__name">${esc(m.name)}</p>
        <div class="hk-bwd__sel"><strong class="hk-bwd__qty">${plural(total, 'piece', 'pieces')}</strong>${selChips}${selMore}</div>
      </div>
      <div class="hk-bwd__hacts">
        <button type="button" class="hk-btn hk-btn--secondary hk-btn--sm hk-bwd__edit" data-bw-back>${icon('edit')}<span>Edit selection</span></button>
        <button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-bw-close aria-label="Close. Your branding is kept">${icon('close')}</button>
      </div>
    </header>
    <div class="hk-bwd__body" data-bw-body>
      <div class="hk-bwd__view" data-bw-view="config">
        <div data-bw-areas></div>
        <section class="hk-bwd__extra" aria-label="Instructions and artwork help">
          <div class="hk-bwd__notes" data-bw-notes><label class="hk-areas__label" for="bw-notes">Branding instructions <span class="hk-label__opt">(optional)</span></label>
            <textarea class="hk-textarea hk-textarea--grow" id="bw-notes" rows="2" maxlength="800" placeholder="Logo placement, print colours or special instructions.">${esc(ws.notes)}</textarea></div>
          <div class="hk-bwd__extra-row">${help ? `<div class="hk-bwd__help"><label class="hk-check"><input type="checkbox" data-bw-help data-hk-bound="1"${ws.help ? ' checked' : ''}><span>I need help with my artwork</span></label><p class="hk-opt-group__help" data-bw-helpnote${ws.help ? '' : ' hidden'}${designFee == null ? ' data-proto' : ''}>Our designers prepare your artwork. Design charge ${designFee != null ? money(designFee) : 'confirmed by our team'}.</p></div>` : ''}
          <p class="hk-bwd__contact">${icon('support_agent')}<span>Need a combination not offered here? <a class="hk-link" href="${esc(HK.waHref ? HK.waHref(`Hello HAK Plus, I need help with the branding of ${m.name} (${m.sku}).`) : 'contact.html')}" target="_blank" rel="noopener"><span class="hk-link__text">Ask our team</span><span class="sr-only"> on WhatsApp (opens in a new tab)</span></a></span></p></div>
        </section>
      </div>
      <div class="hk-bwd__view" data-bw-view="review" hidden tabindex="-1" aria-labelledby="bw-review-title"></div>
    </div>
    <footer class="hk-bwd__foot">
      <div class="hk-alert hk-alert--warning hk-bwd__alert" role="alert" data-bw-alert hidden></div>
      <div class="hk-bwd__bar">
        <dl class="hk-bwd__price" data-bw-price></dl>
        <div class="hk-bwd__acts" data-bw-actions></div>
      </div>
    </footer>
    <p class="sr-only" role="status" aria-live="polite" data-bw-live></p>`;
  // Embed: keep only the configuration view (print areas, instructions, artwork help); the set popup adds the rest
  if (embed) { const cv = $('[data-bw-view="config"]'); root.innerHTML = `<div class="hk-bwd__view hk-bwd__view--embed" data-bw-view="config">${cv.innerHTML}</div><p class="sr-only" role="status" aria-live="polite" data-bw-live></p>`; }
  let view = 'config';
  const live = (t) => { const l = $('[data-bw-live]'); if (l) l.textContent = t; };

  /* ---- Print area panel: tabs (several areas) and the active area's settings ---- */
  const uploaders = [];
  function areaTabs() {
    return `<div class="hk-areas__nav" role="tablist" aria-label="Print areas" aria-orientation="vertical">${AREAS.map((o) => {
      const sel = o.id === ws.active; const x = ws.areas[o.id]; const oOn = x.on;
      const s = oOn ? artState(o) : null;
      const state = !oOn ? 'Not printed' : !x.method ? 'Printing method required' : [methodName(x.method), ...optText(o)].join(' · ');
      return `<button type="button" class="hk-areas__tab${oOn ? ' is-on' : ' is-off'}${oOn && x.method && (s.ok || ws.help || artOptional) ? ' is-done' : oOn ? ' is-todo' : ''}" role="tab" id="bw-tab-${o.id}" aria-controls="bw-panel" aria-selected="${sel}" tabindex="${sel ? 0 : -1}" data-bw-tab="${o.id}"><span class="hk-areas__pic" aria-hidden="true">${(o.pic && AREA_PIC[o.pic]) || o.picSvg || icon('crop_free')}</span><span class="hk-areas__text"><span class="hk-areas__name">${esc(o.label)}</span><span class="hk-areas__state">${esc(state)}${oOn && x.method ? `<span class="hk-bw__tabart${s.ok ? ' is-ok' : artOptional ? ' is-later' : ''}">${esc(!s.ok && artOptional ? 'Artwork can follow' : s.short)}</span>` : ''}</span></span><span class="hk-areas__mark" aria-hidden="true">${oOn && x.method && (s.ok || ws.help || artOptional) ? icon('check_circle') : ''}</span></button>`;
    }).join('')}</div>`;
  }
  function modeCards(a) {
    const x = ws.areas[a.id];
    return `<fieldset class="hk-areas__group"><legend class="hk-areas__label">Personalisation</legend>
      <div class="hk-pers" role="presentation">${modeIds.map((k) => {
        const why = modeBlock(k);
        return `<label class="hk-pers__card${why ? ' is-disabled' : ''}"><input type="radio" name="bw-mode" value="${k}"${x.mode === k ? ' checked' : ''}${why ? ' disabled' : ''} data-hk-bound="1" aria-describedby="bw-mode-${k}-d"><span class="hk-pers__icon" aria-hidden="true">${icon(MODES[k].icon)}</span><span class="hk-pers__title">${esc(MODES[k].title)}</span><span class="hk-pers__text" id="bw-mode-${k}-d">${esc(why || MODES[k].text)}</span></label>`;
      }).join('')}</div></fieldset>`;
  }
  function artBlock(a) {
    const x = ws.areas[a.id];
    const head = (t, aside = '') => `<div class="hk-bw-art__head"><p class="hk-areas__label" id="bw-art-${a.id}">${t}</p>${aside}</div>`;
    const fmt = `<span class="hk-bw-art__fmt">${esc(A.label)}, up to ${A.maxMB} MB each</span>`;
    const fmtShort = '';
    if (x.mode === 'same') return `<div class="hk-bw-art">${head('Artwork upload', fmtShort)}<div data-up="same:0"></div></div>`;
    if (x.mode === 'multiple') {
      const n = x.files.multiple.length; const max = P.maxFiles;
      return `<div class="hk-bw-art">${head('Artwork upload', `<span class="hk-bw-art__count">${plural(n, 'artwork', 'artworks')} uploaded</span>`)}
        <p class="hk-bw-art__note">${icon('layers')}<span>Every one of the ${plural(total, 'piece', 'pieces')} gets <strong>all</strong> the artworks below in the ${esc(a.label.toLowerCase())} area.</span></p>
        <div class="hk-bw-art__list">${x.files.multiple.map((f, i) => `<div data-up="multiple:${i}"></div>`).join('')}${n < 2 || x.adding ? `<div data-up="multiple:${n}"></div>` : ''}</div>
        ${n >= 1 && !x.adding && (max == null || n < max) ? `<p><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-bw-add-file>${icon('add')}<span>Add another artwork</span></button></p>` : ''}
        <p class="hk-help" style="margin:0">Placement of each artwork can go in your branding instructions.</p></div>`;
    }
    if (x.mode === 'colour') {
      const extra = Object.keys(x.files.colour).filter((c) => !colours.includes(c));
      return `<div class="hk-bw-art">${head('Artwork upload')}
        <div class="hk-bw-art__list">${colours.map((c) => `<div class="hk-bw-art__colour"><p class="hk-bw-art__cname">${HK.swatchDot(c)}<span>${esc(cLabel(c))}</span><span class="hk-text-muted">${plural(colourQty(c), 'piece', 'pieces')}</span></p><div data-up="colour:${c}"></div></div>`).join('')}</div>
        ${extra.length ? `<p class="hk-opt-group__note hk-opt-group__note--warning">${icon('info')}<span>Artwork for ${extra.map((c) => cLabel(c).toLowerCase()).join(', ')} is kept but not used: ${extra.length === 1 ? 'that colour is' : 'those colours are'} no longer in your selection.</span></p>` : ''}</div>`;
    }
    // Two ways to assign (client, 14 Dec 2026): groups of pieces (proposed default) or a unique artwork per piece
    const uniqueOff = total > UNIQUE_MAX;
    const how = `<div class="hk-bw-art__head"><p class="hk-areas__label" id="bw-art-${a.id}">Artwork upload</p><div class="hk-segmented hk-bw-seg" role="radiogroup" aria-label="Assign artwork">${[['group', 'By quantity'], ['unique', 'Per piece']].map(([k, t]) => `<label class="hk-segmented__btn"><input type="radio" name="bw-alloc" value="${k}"${(x.alloc || 'group') === k ? ' checked' : ''}${k === 'unique' && uniqueOff ? ' disabled' : ''} data-hk-bound="1"><span>${t}</span></label>`).join('')}</div></div><p class="hk-opt-group__help hk-bw-how__help">${x.alloc === 'unique' ? 'Upload one artwork for every piece. Files are assigned in order.' : 'Upload each artwork and enter how many pieces get it.'}${uniqueOff ? ` Per piece is arranged with our team above ${num(UNIQUE_MAX)} pieces.` : ''}</p>`;
    if (x.alloc === 'unique') return `<div class="hk-bw-art">${how}<div data-bw-pieces></div></div>`;
    const rows = x.files.groups.length ? x.files.groups : [{ name: '', qty: 0 }];
    return `<div class="hk-bw-art">${how}
      <div class="hk-bw-alloc" data-bw-gsum>${groupSum(a)}</div>
      <ul class="hk-bw-grows" role="list" aria-label="Artworks and quantities">${rows.map((r, i) => `<li class="hk-bw-grow"><div class="hk-bw-grow__file" data-up="group:${i}"></div>
        <div class="hk-bw-grow__qty"><label class="hk-label" for="bw-gq-${a.id}-${i}">Pieces</label><input class="hk-input hk-input--sm" type="number" inputmode="numeric" min="1" max="${total}" step="1" id="bw-gq-${a.id}-${i}" value="${r.qty || ''}" placeholder="0" data-bw-gq="${i}">${!r.name && x.files.groups.length > 1 ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--icon hk-btn--sm" data-bw-grm="${i}" aria-label="Remove this row">${icon('delete_outline')}</button>` : ''}</div></li>`).join('')}</ul>
      ${x.files.groups.some((r) => r.name) && !x.files.groups.some((r) => !r.name) ? `<p style="margin:0"><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-bw-gadd>${icon('add')}<span>Add another artwork</span></button></p>` : ''}
      </div>`;
  }
  // Allocation summary for groups: allocated, remaining (or over) and one progress bar
  function groupSum(a) {
    const st = artState(a); const al = st.alloc || 0; const rem = total - al;
    const cls = st.over ? ' is-over' : al === total && st.ok ? ' is-done' : '';
    return `<p class="hk-bw-alloc__text${cls}"><span><strong>${num(al)}</strong> of ${plural(total, 'piece', 'pieces')} assigned</span><span class="hk-bw-alloc__rem">${rem > 0 ? `${num(rem)} remaining` : rem < 0 ? `${num(-rem)} too many` : st.ok ? `${icon('check_circle')}Complete` : ''}</span></p>
      <div class="hk-bw-pieces__bar${cls}" role="progressbar" aria-label="Pieces allocated" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${Math.min(al, total)}"><span style="inline-size:${total ? Math.min(100, (al / total) * 100) : 0}%"></span></div>`;
  }
  function renderAreas() {
    uploaders.length = 0;
    const box = $('[data-bw-areas]');
    const focusSel = document.activeElement && box.contains(document.activeElement) ? (document.activeElement.name ? `[name="${document.activeElement.name}"][value="${document.activeElement.value}"]` : document.activeElement.dataset.bwTab ? `[data-bw-tab="${document.activeElement.dataset.bwTab}"]` : document.activeElement.matches('[data-bw-on]') ? '[data-bw-on]' : '') : '';
    const a = areaById(ws.active); const x = ws.areas[a.id];
    const methods = `<fieldset class="hk-areas__group"><legend class="hk-areas__label">${esc(a.methodTitle || 'Printing method')}</legend>
        <div class="hk-opts hk-bw-methods">${a.methods.map((id) => `<label class="hk-opt hk-opt--method"><input type="radio" name="bw-method" value="${id}"${x.method === id ? ' checked' : ''}${methodBlock(a.id, id) ? ' disabled' : ''} data-hk-bound="1"><span class="hk-opt__pic" aria-hidden="true">${icon((D.methods[id] || {}).icon || 'approval')}</span><span class="hk-opt__label">${esc(methodName(id))}</span><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check_circle</span></label>`).join('')}</div>
        ${x.method && (D.methods[x.method] || {}).note ? `<p class="hk-opt-group__help">${esc(D.methods[x.method].note)}</p>` : ''}${a.methods.filter((id) => methodBlock(a.id, id)).map((id) => `<p class="hk-opt-group__note hk-opt-group__note--warning">${icon('info')}<span>${esc(methodName(id))} is not available: ${esc(methodBlock(a.id, id))}</span></p>`).join('')}</fieldset>`;
    const sizes = a.sizes && a.sizes.length ? `<fieldset class="hk-areas__group"><legend class="hk-areas__label">Print size</legend><div class="hk-opts">${a.sizes.map((z) => `<label class="hk-opt"><input type="radio" name="bw-size" value="${z.id}"${x.size === z.id ? ' checked' : ''} data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check</span><span class="hk-opt__label">${esc(z.label)}</span></label>`).join('')}</div></fieldset>` : '';
    const aopts = arr(a.options).filter((o) => optOn(a, o)).map((o) => `<fieldset class="hk-areas__group"><legend class="hk-areas__label">${esc(o.label)}</legend><div class="hk-opts">${o.values.map((v) => `<label class="hk-opt"><input type="radio" name="bw-aopt-${o.id}" value="${esc(String(v.id))}"${String(x.opt[o.id]) === String(v.id) ? ' checked' : ''} data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check</span><span class="hk-opt__label">${esc(v.label)}</span></label>`).join('')}</div>${(() => { const cur = o.values.find((v) => String(v.id) === String(x.opt[o.id])); return cur && cur.hint ? `<p class="hk-opt-group__help">${esc(cur.hint)}</p>` : ''; })()}</fieldset>`).join('');
    const i = AREAS.indexOf(a); const nextA = AREAS[i + 1];
    const ap = areaPriceFn ? areaPriceFn(a, ctx()) : null;
    const pricing = ap ? ap.text : a.pricing === 'included' ? 'Included in the unit price' : 'Quoted after artwork review';
    const pricingCls = ap ? ap.cls || 'is-quoted' : a.pricing === 'included' ? 'is-included' : 'is-quoted';
    // One switch per area turns printing on or off (unprinted areas keep their settings and files)
    const toggle = multiArea || embed ? `<button type="button" class="hk-switch hk-bwd__switch" role="switch" aria-checked="${x.on}" data-bw-on><span class="hk-switch__track" aria-hidden="true"></span><span>${esc(a.switchLabel || `Print on the ${a.label.toLowerCase()}`)}</span></button>` : '';
    // Two groups with their own heading: Printing (method, size) and Artwork (personalisation, upload)
    // One column of sections, each with its own heading (D-476: no Printing / Artwork parent headings)
    const body = x.on ? `<div class="hk-bwd-grp">${methods}${x.method ? `${sizes}${aopts}${modeCards(a)}${artBlock(a)}` : ''}</div>`
      : embed ? (x.method || clashNote(a) ? `<div class="hk-bw__off">${icon('info')}<p>${x.method ? 'Your earlier settings for this area are kept.' : ''}${clashNote(a) ? `${x.method ? '<br>' : ''}<span class="hk-bw__clash">${esc(clashNote(a))}</span>` : ''}</p></div>` : '') // D-524: compact, the switch says the rest
      : `<div class="hk-bw__off">${icon('format_paint')}<p>The ${esc(a.label.toLowerCase())} is not printed. Turn on <strong>${esc(a.switchLabel || `Print on the ${a.label.toLowerCase()}`)}</strong> to set it up.${x.method ? ' Your earlier settings for this area are kept.' : ''}${clashNote(a) ? `<br><span class="hk-bw__clash">${esc(clashNote(a))}</span>` : ''}</p></div>`;
    const panel = `<div class="hk-areas__head hk-bwd__ahead"><div class="hk-bwd__aname"><p class="hk-areas__title">${!multiArea && a.pic && AREA_PIC[a.pic] ? `<span class="hk-bwd__apic" aria-hidden="true">${AREA_PIC[a.pic]}</span>` : ''}<strong>${esc(a.label)}</strong></p><span class="hk-areas__price ${pricingCls}"${a.src === 'proto' ? ' data-proto' : ''}>${esc(pricing)}</span></div>${toggle}</div>
      ${body}
      ${nextA ? `<div class="hk-areas__foot hk-pa__foot hk-bwd__afoot"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-bw-next="${nextA.id}">Next area: ${esc(nextA.label)}${icon('arrow_forward', 'icon-dir')}</button></div>` : ''}`;
    box.innerHTML = multiArea
      ? `<div class="hk-pa hk-bw-pa">${areaTabs()}<div class="hk-pa__panel" role="tabpanel" id="bw-panel" aria-labelledby="bw-tab-${a.id}">${panel}</div></div>`
      : `<div class="hk-pa hk-pa--single hk-bw-pa"><div class="hk-pa__panel">${panel}</div></div>`;
    // Uploaders: one HK.ArtworkUpload per file slot; a stored file shows as attached (its name is kept)
    $$('[data-up]', box).forEach((el) => {
      const [mode, k] = el.dataset.up.split(':');
      const id = `bw-up-${a.id}-${mode}-${k}`;
      const label = mode === 'colour' ? `Artwork for ${cLabel(k)}, ${a.label}` : mode === 'multiple' || mode === 'group' ? `Artwork ${Number(k) + 1}, ${a.label}` : `Artwork, ${a.label}`;
      let init = true;
      const u = HK.ArtworkUpload(el, { id, compact: true, label, onChange: (status, f) => {
        if (init) return;
        const files = ws.areas[a.id].files;
        if (status === 'uploading') return;
        const rec = f ? { name: f.name } : null;
        if (mode === 'same') files.same = rec ? [rec] : [];
        else if (mode === 'colour') { if (rec) files.colour[k] = rec; else delete files.colour[k]; }
        else if (mode === 'multiple') { const idx = Number(k); if (rec) { files.multiple[idx] = rec; ws.areas[a.id].adding = false; } else files.multiple.splice(idx, 1); files.multiple = files.multiple.filter(Boolean); }
        else if (mode === 'group') {
          // A new artwork row suggests the quantity still unallocated; the customer can change it
          const idx = Number(k); const g = files.groups;
          if (rec) { const rem = Math.max(0, total - g.filter((r, j) => j !== idx && r.name && r.qty > 0).reduce((n, r) => n + r.qty, 0)); if (g[idx]) g[idx].name = rec.name; else g[idx] = { name: rec.name, qty: rem }; if (!g[idx].qty) g[idx].qty = rem; }
          else g.splice(idx, 1);
        }
        save(); refresh(mode === 'multiple' || mode === 'group' || status === 'empty');
      } });
      const cur = mode === 'same' ? x.files.same[0] : mode === 'colour' ? x.files.colour[k] : mode === 'group' ? (x.files.groups[Number(k)] && x.files.groups[Number(k)].name ? x.files.groups[Number(k)] : null) : x.files.multiple[Number(k)];
      if (cur) u.assign({ name: cur.name, note: 'Uploaded · not reviewed yet' });
      init = false;
      uploaders.push(u);
    });
    if (x.on && x.method && x.mode === 'piece' && x.alloc === 'unique') renderPieces(a);
    if (focusSel) { const el = $(focusSel, box); if (el) el.focus({ preventScroll: true }); }
  }

  /* ---- Per-piece artwork (proposal: bulk selection and in-order matching need HAK's upload service). Files are
     matched to the pieces still missing artwork, in order; every match can be replaced or removed. Long lists
     are paged and searchable; nothing is assigned silently to another colour or size. ---- */
  const pv = { page: 0, q: '', missing: false, open: null };
  const PAGE = 10;
  const validate = (f) => {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if (!A.formats.includes(ext)) return `${f.name}: not a supported file type.`;
    if (f.size > A.maxMB * 1024 * 1024) return `${f.name}: ${fileSize(f.size)} is over ${A.maxMB} MB.`;
    if (!f.size) return `${f.name}: the file is empty.`;
    return '';
  };
  function renderPieces(a) {
    const box = $('[data-bw-pieces]'); if (!box) return;
    const list = ws.areas[a.id].files.piece;
    const have = list.slice(0, total).filter(Boolean).length;
    const extra = list.slice(total).filter(Boolean).length;
    if (pv.open == null) pv.open = total <= 10;
    const rows = pieces.filter((p) => {
      const f = list[p.n - 1];
      if (pv.missing && f) return false;
      if (!pv.q) return true;
      const q = pv.q.toLowerCase();
      return String(p.n) === q || `piece ${p.n}`.includes(q) || vLabel(p.v).toLowerCase().includes(q) || (f && f.name.toLowerCase().includes(q));
    });
    const pages = Math.max(1, Math.ceil(rows.length / PAGE)); if (pv.page >= pages) pv.page = pages - 1;
    const slice = rows.slice(pv.page * PAGE, pv.page * PAGE + PAGE);
    const accept = A.formats.map((x) => `.${x}`).join(',');
    const flag = tried && tried !== 'review' && tried !== 'quote';
    box.innerHTML = `<div class="hk-bw-pieces">
        <div class="hk-bw-alloc"><p class="hk-bw-alloc__text${have >= total ? ' is-done' : ''}"><span><strong>${num(have)}</strong> of ${plural(total, 'piece', 'pieces')} assigned</span><span class="hk-bw-alloc__rem">${have >= total ? `${icon('check_circle')}Complete` : `${num(total - have)} remaining`}</span></p><div class="hk-bw-pieces__bar${have >= total ? ' is-done' : ''}" role="progressbar" aria-label="Artworks assigned" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${have}"><span style="inline-size:${total ? (have / total) * 100 : 0}%"></span></div></div>
        ${have < total ? `<label class="hk-upload__zone hk-bw-bulk" data-bw-drop><span class="hk-upload__icon" aria-hidden="true">${icon('upload')}</span><span class="hk-upload__title">Drag and drop up to ${plural(total - have, 'file', 'files')}, or <span class="hk-link">browse files</span></span><span class="hk-upload__meta">${esc(A.label)}, up to ${A.maxMB} MB each. Each file is assigned to the next piece without artwork${colours.length > 1 || variants.some((v) => v.size) ? ', in the colour and size order listed' : ''}.</span><input type="file" multiple accept="${accept}" data-bw-bulk class="sr-only"></label>` : ''}
        <div class="hk-alert hk-alert--error" role="alert" data-bw-bulk-err hidden></div>
        ${extra ? `<p class="hk-opt-group__note hk-opt-group__note--warning">${icon('info')}<span>${plural(extra, 'file is', 'files are')} kept but not assigned to a piece, because your quantity is now ${num(total)}.</span></p>` : ''}
        <details class="hk-bw-manage"${pv.open ? ' open' : ''}><summary>${icon('expand_more')}<span>Manage artwork allocation</span><span class="hk-bw-manage__hint">Check or change the artwork of each piece</span></summary>
        <div class="hk-bw-manage__body">
        <div class="hk-bw-pieces__tools">
          <div class="hk-field" style="margin:0"><label class="hk-label sr-only" for="bw-pq">Find a piece or file</label><input class="hk-input hk-input--sm" id="bw-pq" type="search" placeholder="Find a piece, colour or file" value="${esc(pv.q)}" data-bw-pq></div>
          <label class="hk-check"><input type="checkbox" data-bw-pmiss data-hk-bound="1"${pv.missing ? ' checked' : ''}><span>Not assigned only</span></label>
        </div>
        <ul class="hk-bw-pieces__list" role="list" aria-label="Artwork for each piece">${slice.map((p) => {
          const f = list[p.n - 1];
          return `<li class="hk-bw-piece${f ? ' has-file' : flag ? ' is-error' : ''}"><span class="hk-bw-piece__n">Piece ${num(p.n)}</span><span class="hk-bw-piece__v">${p.v.colour ? HK.swatchDot(p.v.colour) : ''}${esc(vLabel(p.v))}</span>
            <span class="hk-bw-piece__file">${f ? `${icon('check_circle')}<span>${esc(f.name)}</span>` : `${icon(flag ? 'error_outline' : 'radio_button_unchecked')}<span>Not assigned</span>`}</span>
            <span class="hk-bw-piece__acts"><label class="hk-btn hk-btn--ghost hk-btn--sm">${icon(f ? 'published_with_changes' : 'upload')}<span class="hk-upload__act-label">${f ? 'Replace' : 'Upload'}</span><input type="file" class="sr-only" accept="${accept}" data-bw-piece="${p.n}" aria-label="${f ? 'Replace' : 'Upload'} artwork for piece ${p.n}"></label>${f ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-bw-piece-rm="${p.n}" aria-label="Remove artwork from piece ${p.n}">${icon('delete_outline')}<span class="hk-upload__act-label">Remove</span></button>` : ''}</span></li>`;
        }).join('') || `<li class="hk-bw-piece hk-bw-piece--none">${pv.missing ? 'Every piece has artwork.' : 'No piece or file matches your search.'}</li>`}</ul>
        ${pages > 1 ? `<nav class="hk-bw-pieces__pager" aria-label="Pieces pages"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-bw-pg="-1"${pv.page === 0 ? ' disabled' : ''}>${icon('chevron_left', 'icon-dir')}<span>Previous</span></button><span>Page ${pv.page + 1} of ${pages}</span><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-bw-pg="1"${pv.page >= pages - 1 ? ' disabled' : ''}><span>Next</span>${icon('chevron_right', 'icon-dir')}</button></nav>` : ''}
        </div></details>
      </div>`;
    const dz = $('[data-bw-drop]', box);
    if (dz) {
      ['dragenter', 'dragover'].forEach((t) => dz.addEventListener(t, (e) => { e.preventDefault(); dz.classList.add('is-drag'); }));
      ['dragleave', 'drop'].forEach((t) => dz.addEventListener(t, () => dz.classList.remove('is-drag')));
      dz.addEventListener('drop', (e) => { e.preventDefault(); addPieceFiles(a, Array.from((e.dataTransfer && e.dataTransfer.files) || [])); });
    }
    const md = $('.hk-bw-manage', box); if (md) md.addEventListener('toggle', () => { pv.open = md.open; });
  }
  function addPieceFiles(a, files, at) {
    const list = ws.areas[a.id].files.piece;
    const errs = []; let placed = 0;
    files.forEach((f) => {
      const e = validate(f); if (e) { errs.push(e); return; }
      let i = at != null ? at - 1 : -1;
      if (i < 0) { i = list.slice(0, total).findIndex((x) => !x); if (i < 0 && list.length < total) i = list.length; }
      if (i < 0 || i >= total) { errs.push(`${f.name}: every piece already has artwork.`); return; }
      list[i] = { name: f.name, size: f.size }; placed += 1; at = null;
    });
    for (let j = 0; j < list.length; j += 1) if (list[j] === undefined) list[j] = null;
    save(); refresh(true);
    const eb = $('[data-bw-bulk-err]');
    if (eb) { eb.hidden = !errs.length; eb.innerHTML = errs.length ? `${icon('error')}<div><p style="margin:0">${plural(errs.length, 'file was', 'files were')} not added:</p><ul style="margin:0;padding-inline-start:var(--hk-space-5)">${errs.slice(0, 6).map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''; }
    live(`${plural(placed, 'file', 'files')} added. ${errs.length ? `${errs.length} not added.` : ''}`);
  }

  /* ---- Charges: one price state, used by the footer (short) and the review (rows) ---- */
  function charges() {
    if (chargesFn) { const c = chargesFn(ctx()) || {}; return { sub: c.sub != null ? c.sub : null, rows: c.rows || [], pending: !!c.pending, quotedBranding: !!c.quotedBranding, foot: c.foot, totalLabel: c.totalLabel, totalValue: c.totalValue, totalNote: c.totalNote }; }
    const list = on();
    const unit = CM ? CM.unitAt(m, total) : pr.value; const sub = unit != null ? unit * total : null;
    const pack = draft && draft.packaging && draft.packaging !== 'standard' ? draft.packaging : (editLine && editLine.packaging) || 'standard';
    const rows = [
      ['Product subtotal', sub != null ? money(sub) : 'On request', unit != null ? `${plural(total, 'piece', 'pieces')} × ${money(unit)}` : '', sub != null ? '' : 'is-pending'],
      ...list.filter((a) => ws.areas[a.id].method).map((a) => [`Printing: ${esc(a.label.toLowerCase())}`, a.pricing === 'included' ? 'Included' : 'Quoted', esc(methodName(ws.areas[a.id].method)), a.pricing === 'included' ? 'is-muted' : 'is-pending']),
      ...(list.some((a) => ws.areas[a.id].mode !== 'same') ? [['Personalisation', 'Quoted', 'Confirmed with your artwork', 'is-pending']] : []),
      ...(pack !== 'standard' ? [['Packaging', 'Quoted', esc((CM && CM.PACKAGING[pack]) || pack), 'is-pending']] : []),
      ...(ws.help ? [['Design service', designFee != null ? money(designFee) : 'To be confirmed', 'Fixed charge', designFee != null ? '' : 'is-pending']] : []),
    ];
    return { sub, rows, pending: rows.some((r) => r[3] === 'is-pending'), quotedBranding: list.some((a) => ws.areas[a.id].method && a.pricing !== 'included') };
  }
  function renderFoot() {
    if (embed) { onChange(); return; }
    const c = charges();
    $('[data-bw-price]').innerHTML = c.foot ? c.foot.map((f) => `<div${f[2] ? ` class="${f[2]}"` : ''}><dt>${f[0]}</dt><dd${f[3] ? ` class="${f[3]}"` : ''}>${f[1]}</dd></div>`).join('') : `<div><dt>Quantity</dt><dd>${plural(total, 'piece', 'pieces')}</dd></div>
      <div class="hk-bwd__sub"><dt>${c.pending ? 'Product subtotal' : 'Estimated total'}</dt><dd${c.sub != null && C.demoPrices ? ' data-proto' : ''}>${c.sub != null ? money(c.sub) : 'On request'}</dd></div>
      <div><dt>Branding</dt><dd class="is-muted">${!on().some((a) => ws.areas[a.id].method) ? 'Not set up yet' : c.quotedBranding ? 'Quoted after artwork review' : 'Included'}</dd></div>`;
    const acts = [];
    if (view === 'config') acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-bw-next="review">${icon('fact_check')}<span>Review branding</span></button>`);
    else if (!doneMsg) {
      acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--ghost" data-bw-view-go="config">${icon('arrow_back', 'icon-dir')}<span>Back to branding</span></button>`);
      if (actionsFn) actionsFn(ctx()).filter((b) => !b.inline).forEach((b) => acts.push(`<button type="button" class="hk-btn hk-btn--lg${b.variant ? ` hk-btn--${b.variant}` : ''}" data-bw-act="${esc(b.id)}">${icon(b.icon || 'arrow_forward')}<span data-label>${esc(b.label)}</span></button>`));
      else if (allow.quote && !editLine) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-bw-quote>${icon('request_quote')}<span data-label>Request a quote</span></button>`);
      if (!actionsFn && allow.cart && pr.value != null) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-bw-cart>${icon(editLine ? 'sync' : 'add_shopping_cart')}<span data-label>${editLine ? 'Update cart item' : 'Add to cart'}</span></button>`);
    } else acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-bw-close>Close</button>`);
    $('[data-bw-actions]').innerHTML = acts.join('');
    const al = $('[data-bw-alert]');
    if (!al.hidden && tried) { const still = allProblems(tried); if (!still.length) al.hidden = true; else al.querySelector('ul').innerHTML = probItems(still); }
  }
  let doneMsg = '';
  // Each problem names its area and, from the review, takes the customer straight there
  const probItems = (ps) => ps.map((p) => `<li>${esc(p.msg)}${p.area && view === 'review' ? ` <button type="button" class="hk-link hk-link--btn" data-bw-edit="${p.area}"><span class="hk-link__text">Go to ${esc((areaById(p.area) || {}).label || 'area').toLowerCase()}</span></button>` : ''}</li>`).join('');
  // Review details for the artwork of an area: groups with their quantities, unique artworks behind a disclosure
  function artDetails(a) {
    const x = ws.areas[a.id];
    if (x.mode === 'piece' && x.alloc !== 'unique') { const g = x.files.groups.filter((r) => r.name); return g.length ? `<ul class="hk-bwd-rv__files" role="list">${g.map((r) => `<li>${icon('draft')}<span>${esc(r.name)}</span><strong>${plural(r.qty || 0, 'piece', 'pieces')}</strong></li>`).join('')}</ul>` : ''; }
    if (x.mode === 'piece') { const f = x.files.piece.slice(0, total).map((v, i) => (v ? { n: i + 1, name: v.name } : null)).filter(Boolean); return f.length ? `<details class="hk-bwd__more"><summary>Show the artwork of each piece${icon('expand_more')}</summary><ul role="list" class="hk-bwd-rv__files">${f.slice(0, 20).map((v) => `<li><span>Piece ${num(v.n)}</span><span>${esc(v.name)}</span></li>`).join('')}${f.length > 20 ? `<li class="hk-text-muted">and ${num(f.length - 20)} more</li>` : ''}</ul></details>` : ''; }
    if (x.mode === 'multiple' && x.files.multiple.length) return `<ul class="hk-bwd-rv__files" role="list">${x.files.multiple.map((r) => `<li>${icon('draft')}<span>${esc(r.name)}</span></li>`).join('')}</ul>`;
    if (x.mode === 'colour') { const c = colours.filter((k) => x.files.colour[k]); return c.length ? `<ul class="hk-bwd-rv__files" role="list">${c.map((k) => `<li>${HK.swatchDot(k)}<span>${esc(x.files.colour[k].name)}</span><strong>${esc(cLabel(k))} · ${plural(colourQty(k), 'piece', 'pieces')}</strong></li>`).join('')}</ul>` : ''; }
    return '';
  }
  function renderReviewView() {
    const box = $('[data-bw-view="review"]');
    const list = on(); const c = charges();
    const row = (r) => `<div class="hk-cost__row"><dt>${r[0]}${r[2] ? `<small>${r[2]}</small>` : ''}</dt><dd${r[3] ? ` class="${r[3]}"` : ''}>${r[1]}</dd></div>`;
    box.innerHTML = `${doneMsg}<div class="hk-bwd-rv">
      <div class="hk-bwd-rv__main">
        <h3 class="hk-bwd-rv__title" id="bw-review-title">Review your branding</h3>
        <section class="hk-bwd-rv__card" aria-label="Product selection"><div class="hk-bwd-rv__chead"><p class="hk-bwd-rv__cname">${esc(m.name)}</p><button type="button" class="hk-link hk-link--btn" data-bw-back>${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> quantities</span></button></div>
          <p class="hk-bwd-rv__meta">${plural(total, 'piece', 'pieces')}${colours.length ? ` · ${esc(colours.map((x) => `${cLabel(x)} ${num(colourQty(x))}`).join(' · '))}` : ''}</p>
          ${hasSizes ? `<details class="hk-bwd__more"><summary>Sizes${icon('expand_more')}</summary><ul role="list">${colours.map((x) => `<li>${HK.swatchDot(x)}<span><strong>${esc(cLabel(x))}</strong> <span class="hk-text-muted">${esc(sizeBits(x).join(' · '))}</span></span></li>`).join('')}</ul></details>` : ''}</section>
        ${reviewExtra(ctx())}
        ${list.length ? list.map((a) => {
          const x = ws.areas[a.id]; const st = artState(a);
          const size = x.size && a.sizes ? (a.sizes.find((z) => z.id === x.size) || {}).label : '';
          return `<section class="hk-bwd-rv__card" aria-label="${esc(a.label)}"><div class="hk-bwd-rv__chead">${a.pic && AREA_PIC[a.pic] ? `<span class="hk-bwd-rv__pic" aria-hidden="true">${AREA_PIC[a.pic]}</span>` : ''}<p class="hk-bwd-rv__cname">${esc(a.label)}</p><button type="button" class="hk-link hk-link--btn" data-bw-edit="${a.id}">${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> ${esc(a.label)}</span></button></div>
            <dl class="hk-bwd-rv__spec"><div><dt>Printing</dt><dd>${x.method ? esc(methodName(x.method)) + (size ? ` · ${esc(size)}` : '') + optText(a).map((t) => ` · ${esc(t)}`).join('') : '<span class="is-missing">Not chosen</span>'}</dd></div>
            ${x.method ? `<div><dt>Personalisation</dt><dd>${esc(MODES[x.mode].title)}${x.mode === 'piece' ? `<small class="hk-bwd-rv__sub">${x.alloc === 'unique' ? 'Unique artwork for each piece' : 'Artwork for groups of pieces'}</small>` : ''}</dd></div><div><dt>Artwork</dt><dd class="${st.ok ? 'is-ok' : ws.help ? '' : 'is-missing'}">${esc(st.ok ? st.text : ws.help ? 'Design help requested' : st.text)}</dd></div>` : ''}</dl>${x.method ? artDetails(a) : ''}</section>`;
        }).join('') : '<p class="hk-bwd-rv__none">No print area is turned on yet.</p>'}
        ${ws.notes ? `<section class="hk-bwd-rv__card" aria-label="Branding instructions"><div class="hk-bwd-rv__chead"><p class="hk-bwd-rv__cname">Branding instructions</p><button type="button" class="hk-link hk-link--btn" data-bw-edit="notes">${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> instructions</span></button></div><p class="hk-bwd-rv__notes">${esc(ws.notes)}</p></section>` : ''}
        ${list.length && !doneMsg ? proofHTML(ws.proof, on().map((a) => ws.areas[a.id].method)) : ''}
      </div>
      <aside class="hk-bwd-rv__side"><section class="hk-order-sum hk-order-sum--estimate" aria-labelledby="bw-cost-title"><h3 class="hk-cost__title" id="bw-cost-title">Your estimate</h3>
        <div class="hk-cost hk-cost--flat"><dl class="hk-cost__rows" style="margin:0">${c.rows.map(row).join('')}</dl><dl style="margin:0"><div class="hk-cost__total">${c.totalLabel ? `<dt>${c.totalLabel}<small>${c.totalNote || ''}</small></dt><dd${c.sub != null ? '' : ' class="is-request"'}>${c.totalValue}</dd>` : `<dt>${c.pending ? 'Product subtotal' : 'Estimated total'}<small>${c.sub != null ? `Includes ${R.vat.rate * 100}% VAT. ` : ''}${c.pending ? 'Not the final total: quoted charges are confirmed by our team after artwork review, plus shipping.' : 'Excludes shipping.'}</small></dt><dd${c.sub != null ? (C.demoPrices ? ' data-proto' : '') : ' class="is-request"'}>${c.sub != null ? money(c.sub) : 'On request'}</dd>`}</div></dl></div></section>${sideExtra(ctx())}</aside>
    </div>`;
  }
  function renderReview() { renderFoot(); if (view === 'review') renderReviewView(); }
  function setView(v, focus = true) {
    view = v; doneMsg = v === 'review' ? doneMsg : '';
    $('[data-bw-view="config"]').hidden = v !== 'config'; $('[data-bw-view="review"]').hidden = v !== 'review';
    $('[data-bw-alert]').hidden = true; tried = '';
    renderReview();
    $('[data-bw-body]').scrollTop = 0;
    if (focus) { if (v === 'review') $('#bw-review-title').setAttribute('tabindex', '-1'), $('#bw-review-title').focus(); else { const t = $(`[data-bw-tab="${ws.active}"]`) || $('[name="bw-method"]') || $('[data-bw-on]'); if (t) t.focus(); } }
    live(v === 'review' ? 'Review your branding.' : 'Branding settings.');
  }
  let tried = '';
  // On the review, the approval choice is checked too
  const allProblems = (action) => [...problems(action), ...(view === 'review' && on().length ? proofProblem(ws.proof) : [])];
  function refresh(full) {
    if (full) renderAreas();
    else {
      const nav = $('.hk-areas__nav'); if (nav) { const f = document.activeElement && nav.contains(document.activeElement) ? document.activeElement.dataset.bwTab : null; nav.outerHTML = areaTabs(); if (f) $(`[data-bw-tab="${f}"]`).focus(); }
      const xa = ws.areas[ws.active];
      if (xa.mode === 'piece' && xa.alloc === 'unique') renderPieces(areaById(ws.active));
      const gs = $('[data-bw-gsum]'); if (gs && xa.mode === 'piece') gs.innerHTML = groupSum(areaById(ws.active));
    }
    renderReview();
  }
  function showErrors(action) {
    tried = action;
    const probs = allProblems(action);
    const al = $('[data-bw-alert]');
    renderReview();
    if (embed) { if (probs.length) goTo(probs[0]); return !probs.length; }
    if (!probs.length) { al.hidden = true; return true; }
    al.hidden = false;
    al.innerHTML = `${icon('warning')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Before you continue</p><ul style="margin:var(--hk-space-1) 0 0;padding-inline-start:var(--hk-space-5)">${probItems(probs)}</ul></div>`;
    const p0 = probs[0];
    if (view === 'review') { al.setAttribute('tabindex', '-1'); al.focus(); return false; }
    if (!goTo(p0)) al.focus && al.scrollIntoView({ block: 'center' });
    return false;
  }
  // Takes the customer to a problem: its area, then the control to fix
  function goTo(p0) {
    if (p0.area && p0.area !== ws.active) { ws.active = p0.area; save(); renderAreas(); }
    const t = p0.key === 'method' ? $('[name="bw-method"]') : p0.key === 'art' ? $('.hk-bw-art input[type=file], .hk-bw-art button') : p0.area ? $('[data-bw-on]') : null;
    if (t) { t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); return true; }
    return false;
  }
  // The cart line: the product selection plus every printed area with its settings (rs.v 4). rs.ws keeps the
  // workspace state, so Edit in the cart reopens the same configuration.
  function areasData() {
    const list = on().filter((a) => ws.areas[a.id].method);
    return list.map((a) => {
      const x = ws.areas[a.id]; const s = artState(a);
      const names = x.mode === 'same' ? x.files.same.map((f) => f.name) : x.mode === 'multiple' ? x.files.multiple.map((f) => f.name) : x.mode === 'colour' ? colours.map((c) => (x.files.colour[c] || {}).name).filter(Boolean) : x.alloc !== 'unique' ? x.files.groups.filter((r) => r.name).map((r) => r.name) : x.files.piece.slice(0, total).filter(Boolean).map((f) => f.name);
      return { alloc: x.mode === 'piece' ? (x.alloc === 'unique' ? 'unique' : 'group') : undefined, groups: x.mode === 'piece' && x.alloc !== 'unique' ? x.files.groups.filter((r) => r.name).map((r) => ({ name: r.name, qty: r.qty })) : undefined, id: a.id, label: a.label, method: x.method, methodLabel: methodName(x.method), size: x.size || '', sizeLabel: x.size && a.sizes ? (a.sizes.find((z) => z.id === x.size) || {}).label || '' : '', options: optText(a), mode: x.mode, modeLabel: MODES[x.mode].title, pricing: a.pricing || 'quoted', art: { complete: s.ok, text: s.text, count: names.length, files: names.slice(0, 50) } };
    });
  }
  function lineData() {
    const areas = areasData();
    const complete = areas.every((a) => a.art.complete);
    const artwork = { route: ws.help ? 'designer' : 'upload', file: complete ? 'Artwork for every print area' : '', help: ws.help, label: 'Artwork', status: complete ? 'Uploaded, not reviewed yet' : ws.help ? 'Design help requested' : 'Artwork needed' };
    const v0 = variants[0] || {};
    const pack = (draft && draft.sku === sku && draft.packaging) || (editLine && editLine.packaging) || 'standard';
    return {
      sku: m.sku, colour: v0.colour || null, size: variants.length === 1 ? v0.size || null : null, qty: total, packaging: pack, proof: { ...ws.proof },
      branding: { method: areas.map((a) => `${a.label}: ${a.methodLabel}`).join(', '), position: plural(areas.length, 'print area', 'print areas') },
      rs: { v: 4, variants: variants.map((v) => ({ ...v })), areas, artwork, art: { artwork }, notes: ws.notes, designFee: ws.help ? { amount: designFee } : null, ws: JSON.parse(JSON.stringify(ws)), unit: CM ? CM.unitAt(m, total) : pr.value, priceList: pr.list, at: new Date().toISOString() },
    };
  }
  const added = (html) => { doneMsg = `<div class="hk-alert hk-alert--success hk-buy__added hk-bwd__done" role="status" tabindex="-1" data-bw-added>${html}</div>`; renderReviewView(); renderFoot(); const b = $('[data-bw-added]'); b.focus(); $('[data-bw-body]').scrollTop = 0; };
  let busy = false;

  /* ---- Events ---- */
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-bw-back]')) { onBack(); return; }
    if (e.target.closest('[data-bw-close]')) { onClose(); return; }
    const vg = e.target.closest('[data-bw-view-go]'); if (vg) { setView(vg.dataset.bwViewGo); return; }
    const sw = e.target.closest('[data-bw-on]');
    if (sw) {
      const a = areaById(ws.active); const x = ws.areas[a.id];
      if (!x.on) turnOn(a); else { x.on = false; HK.toast(`The ${a.label.toLowerCase()} is not printed. Its settings and files are kept.`); }
      if (x.on && !x.method && a.methods.length === 1) x.method = a.methods[0];
      save(); refresh(true); return;
    }
    const tab = e.target.closest('[data-bw-tab]');
    if (tab) { ws.active = tab.dataset.bwTab; pv.page = 0; save(); renderAreas(); $(`[data-bw-tab="${ws.active}"]`).focus(); return; }
    const nx = e.target.closest('[data-bw-next]');
    if (nx) {
      if (nx.dataset.bwNext === 'review') { if (showErrors('review')) setView('review'); return; }
      ws.active = nx.dataset.bwNext; pv.page = 0; save(); renderAreas(); const t = $(`[data-bw-tab="${ws.active}"]`); if (t) { t.focus(); t.scrollIntoView({ block: 'nearest' }); } return;
    }
    const ed = e.target.closest('[data-bw-edit]');
    if (ed) {
      setView('config', false);
      if (ed.dataset.bwEdit === 'notes') { const t = $('#bw-notes'); t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); return; }
      ws.active = ed.dataset.bwEdit; save(); renderAreas(); const t = $(`[data-bw-tab="${ws.active}"]`) || $('[name="bw-method"]'); if (t) t.focus(); return;
    }
    if (e.target.closest('[data-bw-gadd]')) {
      const g = ws.areas[ws.active].files.groups; const al = g.filter((r) => r.name && r.qty > 0).reduce((n, r) => n + r.qty, 0);
      g.push({ name: '', qty: Math.max(0, total - al) }); save(); renderAreas(); renderReview();
      const u = uploaders[uploaders.length - 1]; if (u) u.focus(); return;
    }
    const grm = e.target.closest('[data-bw-grm]');
    if (grm) { ws.areas[ws.active].files.groups.splice(Number(grm.dataset.bwGrm), 1); save(); refresh(true); live('Row removed.'); return; }
    if (e.target.closest('[data-bw-add-file]')) { ws.areas[ws.active].adding = true; renderAreas(); const u = uploaders[uploaders.length - 1]; if (u) u.focus(); return; }
    const pg = e.target.closest('[data-bw-pg]');
    if (pg) { pv.page += Number(pg.dataset.bwPg); renderPieces(areaById(ws.active)); const l = $('.hk-bw-pieces__list'); if (l) l.scrollIntoView({ block: 'nearest' }); return; }
    const prm = e.target.closest('[data-bw-piece-rm]');
    if (prm) { const n = Number(prm.dataset.bwPieceRm); ws.areas[ws.active].files.piece[n - 1] = null; save(); refresh(false); live(`Artwork removed from piece ${n}.`); return; }
    const actBtn = e.target.closest('[data-bw-act]');
    if (actBtn && actionsFn && onAction) {
      const id = actBtn.dataset.bwAct; const b = actionsFn(ctx()).find((x) => x.id === id) || {};
      if (busy || !showErrors(b.check || 'quote')) return;
      busy = true; HK.setLoading(actBtn, true);
      setTimeout(() => { busy = false; HK.setLoading(actBtn, false); const r = onAction(id, { ...ctx(), line: lineData(), areasData: areasData() }) || {}; if (r.html) added(r.html); }, 400);
      return;
    }
    const cartBtn = e.target.closest('[data-bw-cart]');
    if (cartBtn) {
      if (busy || !showErrors('cart')) return;
      busy = true; HK.setLoading(cartBtn, true);
      setTimeout(() => {
        busy = false; HK.setLoading(cartBtn, false);
        if (CM) { if (editLine) CM.cart.update(editLine.id, lineData()); else CM.cart.add(lineData()); CM.syncBadge(); }
        added(`${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">${editLine ? 'Cart item updated' : 'Added to your cart'}</p><p style="margin:0">${esc(`${m.name}, ${plural(total, 'piece', 'pieces')}, ${plural(on().length, 'print area', 'print areas')}`)}. Printing is quoted, so it shows as pending in your cart.</p>
          <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="cart.html">${icon('shopping_cart')}<span>View cart</span></a><a class="hk-btn hk-btn--secondary hk-btn--sm" href="products.html?category=${encodeURIComponent(m.cat || '')}"><span>Continue shopping</span></a></p></div>`);
      }, 600);
      return;
    }
    if (e.target.closest('[data-bw-quote]')) {
      if (!showErrors('quote')) return;
      if (CM) { CM.cart.addQuote(lineData()); CM.syncBadge(); }
      added(`${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Added to your quote basket</p><p style="margin:0">${esc(`${m.name}, ${plural(total, 'piece', 'pieces')}`)} with your branding. Your quote basket is separate from your cart.</p>
        <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="quote.html">${icon('request_quote')}<span>View quote basket</span></a></p></div>`);
    }
  }, { signal: ac.signal });
  root.addEventListener('keydown', (e) => {
    const t = e.target.closest && e.target.closest('[data-bw-tab]'); if (!t) return;
    const ids = AREAS.map((a) => a.id); const i = ids.indexOf(t.dataset.bwTab);
    const rtl = document.dir === 'rtl';
    const d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : d != null ? (i + d + ids.length) % ids.length : null;
    if (j == null) return;
    e.preventDefault(); ws.active = ids[j]; save(); renderAreas(); $(`[data-bw-tab="${ws.active}"]`).focus();
  }, { signal: ac.signal });
  root.addEventListener('change', (e) => {
    if (!embed && proofEvent(e, ws.proof, root)) { save(); renderFoot(); return; }
    const x = ws.areas[ws.active]; const a = areaById(ws.active);
    if (e.target.name === 'bw-method') { x.method = e.target.value; if (!x.on) turnOn(a); save(); refresh(true); return; }
    if (e.target.name && e.target.name.startsWith('bw-aopt-')) { x.opt[e.target.name.slice(8)] = e.target.value; save(); refresh(true); return; }
    if (e.target.name === 'bw-size') { x.size = e.target.value; save(); refresh(false); return; }
    if (e.target.name === 'bw-alloc') { x.alloc = e.target.value; pv.page = 0; save(); refresh(true); live(x.alloc === 'unique' ? 'Unique artwork for each piece. Your groups are kept.' : 'Artwork for groups of pieces. Your unique artworks are kept.'); return; }
    if (e.target.name === 'bw-mode') {
      // Switching mode never deletes files: each mode keeps its own, and the artwork is checked again
      const had = artState(a).ok; x.mode = e.target.value; pv.page = 0; save(); refresh(true);
      if (had && !artState(a).ok) live(`${MODES[x.mode].title}: this mode needs its own artwork. Your files for the other mode are kept.`);
      return;
    }
    if (e.target.matches('[data-bw-help]')) { ws.help = e.target.checked; const hn = $('[data-bw-helpnote]'); if (hn) hn.hidden = !ws.help; save(); refresh(false); return; }
    if (e.target.matches('[data-bw-bulk]')) { addPieceFiles(a, Array.from(e.target.files || [])); return; }
    if (e.target.matches('[data-bw-piece]')) { const f = e.target.files && e.target.files[0]; if (f) addPieceFiles(a, [f], Number(e.target.dataset.bwPiece)); return; }
    if (e.target.matches('[data-bw-pmiss]')) { pv.missing = e.target.checked; pv.page = 0; renderPieces(a); $('[data-bw-pmiss]').focus(); }
  }, { signal: ac.signal });
  root.addEventListener('input', (e) => {
    if (!embed && proofEvent(e, ws.proof, root)) { save(); renderFoot(); return; }
    if (e.target.id === 'bw-notes') { ws.notes = e.target.value; save(); renderReview(); }
    if (e.target.matches('[data-bw-gq]')) {
      const g = ws.areas[ws.active].files.groups; const i = Number(e.target.dataset.bwGq);
      if (!g[i]) g[i] = { name: '', qty: 0 };
      g[i].qty = Math.max(0, Math.floor(Number(e.target.value)) || 0);
      save(); refresh(false);
    }
    if (e.target.matches('[data-bw-pq]')) { pv.q = e.target.value.trim(); pv.page = 0; const pos = e.target.selectionStart; renderPieces(areaById(ws.active)); const i = $('[data-bw-pq]'); i.focus(); try { i.setSelectionRange(pos, pos); } catch (err) { /* search input */ } }
  }, { signal: ac.signal });
  // Selection changed since the branding was last set up: allocations that depend on colours or piece counts are
  // re-checked (artState follows the current selection) and the customer is told which areas to look at
  const sig = JSON.stringify(variants.map((v) => [v.colour, v.size || '', Number(v.qty)]));
  if (ws.sig && ws.sig !== sig && !headless) {
    const hit = on().filter((a) => ['colour', 'piece'].includes(ws.areas[a.id].mode));
    if (hit.length) HK.toast(`Your quantities changed. Check the artwork for the ${hit.map((a) => a.label.toLowerCase()).join(' and ')}: it is matched to colours or pieces.`);
  }
  ws.sig = sig;
  renderAreas();
  renderReview();
  save();
  // State for the gift set popup: one summary per product (status, areas, problems), read without re-rendering
  const summary = () => {
    const list = on(); const areas = areasData(); const probs = problems('cart');
    const firstArt = list.find((a) => ws.areas[a.id].method && !artState(a).ok);
    return { branded: list.length > 0, areas, problems: probs, reviewProblems: problems('review'), notes: ws.notes, help: ws.help, modes: list.map((a) => ws.areas[a.id].mode),
      status: !list.length ? { key: 'none', text: 'Not branded' } : probs.some((p) => p.key === 'method') ? { key: 'todo', text: 'Printing method required' }
        : !probs.length ? { key: 'done', text: 'Complete' } : { key: 'todo', text: `${areas.map((x) => x.methodLabel).filter((v, i, s) => s.indexOf(v) === i).join(', ')} · ${firstArt && !ws.help ? artState(firstArt).short : 'Check settings'}` } };
  };
  if (embed) return { destroy() { ac.abort(); root.innerHTML = ''; }, summary, problems, goTo, areas: AREAS, ws: () => JSON.parse(JSON.stringify(ws)), check(action) { tried = action; renderAreas(); return showErrors(action); }, edit(areaId) { if (areaById(areaId)) { ws.active = areaId; save(); renderAreas(); } const t = $(`[data-bw-tab="${ws.active}"]`) || $('[data-bw-on]'); if (t) t.focus(); }, focus() { const t = $(`[data-bw-tab="${ws.active}"]`) || $('[data-bw-on]'); if (t) t.focus({ preventScroll: true }); } };
  return { destroy() { ac.abort(); root.innerHTML = ''; }, focus() { const t = $('#bwd-title', root); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } } };
  }

  /* ---- Gift set (D-483, GiftSuite): the same popup with the set in the header and one tab per brandable
     included product above the print areas. Each product is an embedded workspace (mount with embed) whose state is
     kept on its own (sessionStorage {storePrefix}-{key}); the set rules, prices and the cart line come from the
     page (giftsuite-data.js through opts.evaluate / opts.submit), never from here.
     opts: { set: { sku, name, img }, unit: [one, many], qty, products: [{ key, name, img, m, maxAreas, variants() }],
             included: [{ name, img, note }], storePrefix, wsInit: { [key]: ws }, editLine,
             evaluate(sums) → { rows, total, sub, branding, issues: [{ msg, qty? }], quoteReasons, canCart, canQuote },
             submit(kind, sums, wsByKey) → { ok, html }, onQty(n) → n, onBack(), onClose() } ---- */
  function mountSet(root, opts) {
    const $ = (s, el = root) => el.querySelector(s);
    const ac = new AbortController();
    const S = opts.set; const [one, many] = opts.unit || ['set', 'sets'];
    const units = (n) => plural(n, one, many);
    const P = opts.products;
    const keyOf = (k) => `${opts.storePrefix}-${k}`;
    const wsInit = opts.wsInit || {};
    Object.entries(wsInit).forEach(([k, v]) => { if (v && !session.get(keyOf(k), null)) session.set(keyOf(k), v); });
    const meta = session.get(`${opts.storePrefix}-ui`, {});
    let active = P.some((p) => p.key === meta.active) ? meta.active : P[0].key;
    // D-495: products the customer chose to keep unbranded (their print areas are off; the set still contains them)
    let skip = Array.isArray(meta.skip) ? meta.skip.filter((k) => P.some((p) => p.key === k)) : [];
    const proof = proofOf(meta.proof || opts.proof); // D-503
    // D-524: the branding decision of each product. brand = Add branding chosen; kept = the print areas that were on
    // before Keep unbranded, so switching back brings them back
    let brand = Array.isArray(meta.brand) ? meta.brand.filter((k) => P.some((p) => p.key === k)) : [];
    const kept = meta.kept && typeof meta.kept === 'object' ? meta.kept : {};
    const saveUi = () => session.set(`${opts.storePrefix}-ui`, { active, skip, brand, kept, proof });
    let qty = opts.qty; let view = 'config'; let doneMsg = ''; let tried = ''; let busy = false;
    let inst = null; let ready = false;
    const sums = {};
    const prod = (k) => P.find((p) => p.key === k);
    const live = (t) => { const l = $('[data-bws-live]'); if (l) l.textContent = t; };
    const wsOf = (k) => session.get(keyOf(k), null);
    function readSummary(p) { // a detached workspace: same rules, nothing on screen
      const box = document.createElement('div');
      const w = mount(box, { m: p.m, variants: p.variants(qty), embed: true, headless: true, maxAreas: p.maxAreas, storeKey: keyOf(p.key), onBack() {}, onClose() {} });
      const s = w.summary(); w.destroy(); return s;
    }
    const allSums = () => { P.forEach((p) => { if (p.key !== active || !inst) sums[p.key] = readSummary(p); }); if (inst) sums[active] = inst.summary(); return sums; };
    const included = (opts.included || []);
    // A product with a printed area is being branded; anything without an answer is never assumed unbranded
    const syncBrand = () => { P.forEach((p) => { if (sums[p.key] && sums[p.key].branded) { skip = skip.filter((k) => k !== p.key); if (!brand.includes(p.key)) brand.push(p.key); } }); };
    const decision = (k) => (skip.includes(k) ? 'skip' : brand.includes(k) ? 'brand' : '');
    const STATES = { none: ['Not started', 'radio_button_unchecked'], todo: ['In progress', 'pending'], done: ['Branding configured', 'check_circle'], skip: ['Kept unbranded', 'do_not_disturb_on'] };
    function stateOf(k) {
      const d = decision(k); const s = sums[k];
      const key = d === 'skip' ? 'skip' : !d ? 'none' : s && s.branded && !s.problems.length ? 'done' : 'todo';
      return { key, text: STATES[key][0], icon: STATES[key][1] };
    }
    const doneCount = () => P.filter((p) => ['done', 'skip'].includes(stateOf(p.key).key)).length;
    const progress = () => `${doneCount()} of ${plural(P.length, 'product', 'products')} completed`;
    root.innerHTML = `<header class="hk-bwd__head">
        <span class="hk-bwd__media"><img src="${esc(S.img)}" alt="" width="56" height="56"></span>
        <div class="hk-bwd__id">
          <h2 class="hk-bwd__title" id="bwd-title">Customise your gift set</h2>
          <p class="hk-bwd__name">${esc(S.name)}</p>
          <div class="hk-bwd__sel"><strong class="hk-bwd__qty" data-bws-qty>${units(qty)}</strong><span class="hk-bwd__chip">${plural(P.length + included.length, 'product', 'products')} per ${one}</span></div>
        </div>
        <div class="hk-bwd__hacts">
          <button type="button" class="hk-btn hk-btn--secondary hk-btn--sm hk-bwd__edit" data-bws-back>${icon('edit')}<span>Edit selection</span></button>
          <button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-bws-close aria-label="Close. Your branding is kept">${icon('close')}</button>
        </div>
      </header>
      <div class="hk-bwd__body hk-bws" data-bws-body>
        <div class="hk-bwd__view" data-bws-view="config">
          <section class="hk-bws-nav" aria-labelledby="bws-nav-title">
            <div class="hk-bws-nav__head"><h3 class="hk-bws-nav__title" id="bws-nav-title">Products in your gift set</h3><p class="hk-bws-nav__count" data-bws-progress></p>
              ${included.length ? `<p class="hk-bws-nav__incl">${icon('inventory_2')}<span>Also in every ${one}: ${esc(included.map((x) => x.name).join(', '))}. Not printed.</span></p>` : ''}</div>
            <div class="hk-bws-nav__row" data-bws-row>
              <button type="button" class="hk-btn hk-btn--icon hk-btn--secondary hk-bws-nav__arrow" data-bws-scroll="-1" aria-label="Scroll the product list back" hidden>${icon('chevron_left', 'icon-dir')}</button>
              <div class="hk-bws-nav__list" role="tablist" aria-labelledby="bws-nav-title" data-bws-nav></div>
              <button type="button" class="hk-btn hk-btn--icon hk-btn--secondary hk-bws-nav__arrow" data-bws-scroll="1" aria-label="Scroll the product list forward" hidden>${icon('chevron_right', 'icon-dir')}</button>
            </div>
            <div class="hk-bws-work" role="tabpanel" id="bws-panel" data-bws-panel tabindex="-1">
              <div data-bws-phead></div>
              <div class="hk-bws-work__setup"><div data-bws-choice></div><div data-bws-slot></div></div>
              <div class="hk-bws-work__foot" data-bws-pfoot></div>
            </div>
          </section>
        </div>
        <div class="hk-bwd__view" data-bws-view="review" hidden tabindex="-1" aria-labelledby="bws-review-title"></div>
      </div>
      <footer class="hk-bwd__foot">
        <div class="hk-alert hk-alert--warning hk-bwd__alert" role="alert" data-bws-alert hidden tabindex="-1"></div>
        <div class="hk-bwd__bar"><dl class="hk-bwd__price" data-bws-price></dl><div class="hk-bwd__acts" data-bws-actions></div></div>
      </footer>
      <p class="sr-only" role="status" aria-live="polite" data-bws-live></p>`;

    function navHTML() {
      return P.map((p, i) => {
        const s = stateOf(p.key); const sel = p.key === active;
        return `<button type="button" class="hk-bws-tab is-${s.key}" role="tab" id="bws-tab-${esc(p.key)}" aria-controls="bws-panel" aria-selected="${sel}" tabindex="${sel ? 0 : -1}" data-bws-tab="${esc(p.key)}">
          <span class="hk-bws-tab__img"><img src="${esc(p.img)}" alt="" width="40" height="40" decoding="async"></span>
          <span class="hk-bws-tab__text"><span class="hk-bws-tab__name">${esc(p.name)}</span><span class="hk-bws-tab__state">${icon(s.icon)}<span>${s.text}</span></span></span>
          <span class="sr-only">, product ${i + 1} of ${P.length}</span></button>`;
      }).join('');
    }
    // The selected product: what it is, then the one decision every other setting depends on
    function headHTML() {
      const p = prod(active); const vs = p.variants(qty); const n = vs.reduce((a, v) => a + Number(v.qty), 0);
      const cols = vs.filter((v) => v.colour); const i = P.findIndex((x) => x.key === active); const per = p.perSet || 1;
      return `<div class="hk-bws-work__head"><span class="hk-bws-work__img"><img src="${esc(p.img)}" alt="" width="56" height="56"></span><div class="hk-bws-work__id"><h3 class="hk-bws-work__name" data-bws-pname tabindex="-1">${esc(p.name)}</h3>
        <p class="hk-bws-work__meta"><span>Product ${i + 1} of ${P.length}</span><span>${plural(per, 'piece', 'pieces')} per ${one}</span>${n !== per ? `<span>${plural(n, 'piece', 'pieces')} in total</span>` : ''}${cols.map((v) => `<span>${HK.swatchDot(v.colour)}${esc(C.colours[v.colour] ? C.colours[v.colour].label : v.colour)}${cols.length > 1 ? ` ${num(v.qty)}` : ''}</span>`).join('')}</p></div></div>`;
    }
    const CHOICES = [['brand', 'brush', 'Add branding', 'Personalise with your logo or artwork.'], ['skip', 'do_not_disturb_on', 'Keep unbranded', 'Use the product as it is.']];
    function choiceHTML() {
      const d = decision(active);
      return `<fieldset class="hk-bws-choice"><legend class="hk-areas__label">Would you like to add branding?</legend>
        <div class="hk-rcards hk-rcards--2">${CHOICES.map(([v, ic, t, x]) => `<label class="hk-rcard hk-rcard--icon"><input type="radio" name="bws-mode" value="${v}"${d === v ? ' checked' : ''} data-hk-bound="1"><span class="hk-rcard__icon" aria-hidden="true">${icon(ic)}</span><span class="hk-rcard__title">${t}</span><span class="hk-rcard__text">${x}</span><span class="hk-rcard__mark material-symbols-rounded" aria-hidden="true"></span></label>`).join('')}</div>
        ${d === 'skip' ? `<p class="hk-bws-choice__note">${icon('check_circle')}<span>This product will retain its original finish without branding.</span></p>` : ''}</fieldset>`;
    }
    function footHTML() {
      const i = P.findIndex((x) => x.key === active);
      return `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" aria-label="Previous product" data-bws-step="-1"${i === 0 ? ' disabled' : ''}>${icon('chevron_left', 'icon-dir')}<span>Previous<span class="hk-bws-hide-sm"> product</span></span></button><span class="hk-bws-work__count" aria-hidden="true">${i + 1} of ${P.length}</span><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" aria-label="Next product" data-bws-step="1"${i === P.length - 1 ? ' disabled' : ''}><span>Next<span class="hk-bws-hide-sm"> product</span></span>${icon('chevron_right', 'icon-dir')}</button>`;
    }
    function paintChoice() {
      $('[data-bws-choice]').innerHTML = choiceHTML();
      $('[data-bws-slot]').hidden = decision(active) !== 'brand'; // the print areas follow Add branding
    }
    // Writes to a product's stored workspace while it is not on screen
    function setAreas(k, on) { const w = wsOf(k); if (!w || !w.areas) return; Object.entries(w.areas).forEach(([id, a]) => { if (a) a.on = on.includes(id); }); session.set(keyOf(k), w); }
    const areasOn = (k) => { const w = wsOf(k); return w && w.areas ? Object.keys(w.areas).filter((id) => w.areas[id] && w.areas[id].on) : []; };
    function choose(k, v) {
      if (v === decision(k)) return;
      if (v === 'skip') { // every print area off, so nothing is ordered; settings and artwork stay for later
        const on = areasOn(k); if (on.length) kept[k] = on; setAreas(k, []);
        brand = brand.filter((x) => x !== k); skip = [...skip, k];
      } else {
        if (kept[k]) { setAreas(k, kept[k]); delete kept[k]; }
        skip = skip.filter((x) => x !== k); brand = [...brand, k];
      }
    }
    function setChoice(v) {
      if (inst) { inst.destroy(); inst = null; }
      choose(active, v); mountActive(false); renderNav(); renderFoot();
      live(v === 'skip' ? `${prod(active).name} kept unbranded.` : `${prod(active).name}: set up its print areas.`);
    }
    // Product list: arrows only when it overflows; they scroll the list and never change the product
    const list = $('[data-bws-nav]'); const dir = () => (getComputedStyle(list).direction === 'rtl' ? -1 : 1);
    const motion = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
    function paintArrows() {
      const row = $('[data-bws-row]'); if (!row.clientWidth) return;
      const need = Array.from(list.children).reduce((w, c) => w + parseFloat(getComputedStyle(c).minInlineSize || 0), 0) + parseFloat(getComputedStyle(list).columnGap || 0) * (P.length - 1);
      const over = need > row.clientWidth + 1; const pos = Math.abs(list.scrollLeft);
      root.querySelectorAll('[data-bws-scroll]').forEach((b) => { b.hidden = !over; b.disabled = Number(b.dataset.bwsScroll) < 0 ? pos < 2 : pos > list.scrollWidth - list.clientWidth - 2; });
    }
    function revealTab(smooth) {
      const t = $(`[data-bws-tab="${active}"]`); if (!t) return;
      const a = t.getBoundingClientRect(); const b = list.getBoundingClientRect(); const pad = 24;
      const d = a.left < b.left ? a.left - b.left - pad : a.right > b.right ? a.right - b.right + pad : 0;
      if (d) list.scrollBy({ left: d, behavior: smooth ? motion() : 'auto' });
    }
    function renderNav() {
      const f = document.activeElement && list.contains(document.activeElement); const at = list.scrollLeft;
      list.innerHTML = navHTML(); list.scrollLeft = at;
      const n = doneCount(); const c = $('[data-bws-progress]'); c.classList.toggle('is-done', n === P.length);
      c.innerHTML = `${n === P.length ? icon('check_circle') : ''}<span>${progress()}</span>`;
      $('[data-bws-panel]').setAttribute('aria-labelledby', `bws-tab-${active}`);
      if (f) $(`[data-bws-tab="${active}"]`).focus({ preventScroll: true });
      paintArrows();
    }
    function mountActive(focus) {
      if (inst) { sums[active] = inst.summary(); inst.destroy(); inst = null; }
      const p = prod(active);
      $('[data-bws-phead]').innerHTML = headHTML(); const pf = $('[data-bws-pfoot]'); pf.hidden = P.length < 2; pf.innerHTML = footHTML();
      ready = false;
      inst = mount($('[data-bws-slot]'), { m: p.m, variants: p.variants(qty), embed: true, maxAreas: p.maxAreas, storeKey: keyOf(p.key), onChange: () => { if (ready) changed(); }, onBack() {}, onClose() {} });
      ready = true;
      sums[active] = inst.summary();
      syncBrand(); saveUi(); paintChoice();
      if (focus) inst.focus();
    }
    const branded = () => P.filter((p) => sums[p.key] && sums[p.key].branded);
    function setProblems(action) {
      const out = [];
      const ev = opts.evaluate(sums, qty);
      // Every product needs an answer: a product without one is never treated as unbranded
      const open = P.filter((p) => !decision(p.key));
      if (open.length) out.push({ key: open[0].key, rest: branded().length > 0, msg: open.length > 3 ? `${open.length} products are not started. Choose Add branding or Keep unbranded for each one.` : `Choose Add branding or Keep unbranded for: ${open.map((p) => p.name).join(', ')}.` });
      else if (skip.length === P.length) out.push({ msg: `Every product is kept unbranded. To order the ${one} without branding, close this window and use Add to cart or Request a quote.` });
      P.forEach((p) => {
        const s = sums[p.key]; if (!s || decision(p.key) !== 'brand') return;
        if (!s.branded) out.push({ key: p.key, msg: `${p.name}: turn on a print area, or choose Keep unbranded.` });
        (action === 'cart' ? s.problems : s.reviewProblems).forEach((x) => out.push({ ...x, key: p.key, msg: `${p.name}, ${x.msg.charAt(0).toLowerCase()}${x.msg.slice(1)}` }));
      });
      if (action === 'cart') ev.issues.forEach((x) => out.push(x));
      if (view === 'review' && branded().length) out.push(...proofProblem(proof).map((x) => ({ msg: x.msg })));
      return out;
    }
    function priceHTML() {
      const ev = opts.evaluate(sums, qty);
      return `<div><dt>Quantity</dt><dd>${units(qty)}</dd></div>
        <div class="hk-bwd__sub"><dt>${ev.pending || doneCount() < P.length ? 'Product subtotal' : 'Estimated total'}</dt><dd${ev.sub != null && C.demoPrices ? ' data-proto' : ''}>${ev.sub != null ? money(ev.sub) : 'On request'}</dd></div>
        <div><dt>Branding</dt><dd class="is-muted">${progress()}</dd></div>
        ${branded().length ? `<div class="hk-bws-charges"><dt>Branding charges</dt><dd class="is-muted">${esc(ev.branding)}</dd></div>` : ''}`;
    }
    function renderFoot() {
      const ev = opts.evaluate(sums, qty);
      $('[data-bws-price]').innerHTML = priceHTML();
      const acts = [];
      if (view === 'config') acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-bws-go="review">${icon('fact_check')}<span>Review branding</span></button>`);
      else if (!doneMsg) {
        acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--ghost" data-bws-go="config">${icon('arrow_back', 'icon-dir')}<span>Back to branding</span></button>`);
        const editQuote = opts.editLine && opts.editLine.list === 'quotes'; const editCart = opts.editLine && opts.editLine.list === 'lines';
        if (ev.canQuote && !editCart) acts.push(`<button type="button" class="hk-btn hk-btn--lg ${ev.canCart && !editQuote ? 'hk-btn--secondary' : ''}" data-bws-quote>${icon('request_quote')}<span data-label>${editQuote ? 'Update quote item' : 'Request a quote'}</span></button>`);
        if (ev.canCart && !editQuote) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-bws-cart>${icon(editCart ? 'sync' : 'add_shopping_cart')}<span data-label>${editCart ? 'Update cart item' : 'Add to cart'}</span></button>`);
      } else acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-bws-close>Close</button>`);
      $('[data-bws-actions]').innerHTML = acts.join('');
      const al = $('[data-bws-alert]');
      if (!al.hidden && tried) { const still = setProblems(tried); if (!still.length) al.hidden = true; else al.querySelector('ul').innerHTML = probItems(still); }
    }
    const probItems = (ps) => ps.map((p) => `<li>${esc(p.msg)}${p.qty ? ` <button type="button" class="hk-link hk-link--btn" data-bws-qty-set="${p.qty}"><span class="hk-link__text">Set to ${units(p.qty)}</span></button>` : p.key ? `${view === 'config' && p.key === active ? '' : ` <button type="button" class="hk-link hk-link--btn" data-bws-fix="${esc(p.key)}" data-area="${esc(p.area || '')}"><span class="hk-link__text">Go to ${esc(prod(p.key).name)}</span></button>`}${p.rest ? ` <button type="button" class="hk-link hk-link--btn" data-bws-rest><span class="hk-link__text">Keep ${P.filter((x) => !decision(x.key)).length === 1 ? 'it' : 'them'} unbranded</span></button>` : ''}` : ''}</li>`).join('');
    function showErrors(action) {
      tried = action; allSums();
      const probs = setProblems(action); const al = $('[data-bws-alert]');
      if (!probs.length) { al.hidden = true; return true; }
      al.hidden = false;
      al.innerHTML = `${icon('warning')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Before you continue</p><ul style="margin:var(--hk-space-1) 0 0;padding-inline-start:var(--hk-space-5)">${probItems(probs)}</ul></div>`;
      renderNav();
      // Stay on the product in hand when it still needs something, else go to the first one in the list that does
      const need = (p) => !decision(p.key) || probs.some((x) => x.key === p.key && !x.qty);
      const pk = need(prod(active)) ? prod(active) : P.find(need); const p0 = pk && { key: pk.key };
      if (view === 'config' && p0) { if (p0.key !== active) { active = p0.key; mountActive(false); renderNav(); revealTab(); } renderFoot(); if (decision(active) === 'brand' && sums[active].branded) inst.check(action); else focusChoice(); } else al.focus();
      return false;
    }
    function focusChoice() { const r = $('[data-bws-choice] input:checked') || $('[data-bws-choice] input'); r.closest('fieldset').scrollIntoView({ block: 'center' }); r.focus({ preventScroll: true }); }
    function changed() { sums[active] = inst.summary(); syncBrand(); renderNav(); renderFoot(); }
    // Review: every product (branded or not) and the set's estimate
    function reviewHTML() {
      const ev = opts.evaluate(sums, qty);
      const row = (r) => `<div class="hk-cost__row"><dt>${r[0]}${r[2] ? `<small>${r[2]}</small>` : ''}</dt><dd${r[3] ? ` class="${r[3]}"` : ''}${r[4] || ''}>${r[1]}</dd></div>`;
      const cards = P.map((p) => {
        const s = sums[p.key];
        return `<section class="hk-bwd-rv__card" aria-label="${esc(p.name)}"><div class="hk-bwd-rv__chead"><span class="hk-bws-rv__img"><img src="${esc(p.img)}" alt="" width="40" height="40"></span><p class="hk-bwd-rv__cname">${esc(p.name)}</p><button type="button" class="hk-link hk-link--btn" data-bws-fix="${esc(p.key)}">${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> ${esc(p.name)}</span></button></div>
          ${s.branded ? `<dl class="hk-bwd-rv__spec">${s.areas.map((a) => `<div><dt>${esc(a.label)}</dt><dd>${esc(a.methodLabel)}${a.sizeLabel ? ` · ${esc(a.sizeLabel)}` : ''}<small class="hk-bwd-rv__sub">${esc(a.modeLabel)}</small><small class="hk-bwd-rv__sub ${a.art.complete ? 'is-ok' : s.help ? '' : 'is-missing'}">${esc(a.art.complete ? a.art.text : s.help ? 'Design help requested' : a.art.text)}</small></dd></div>`).join('')}${s.notes ? `<div><dt>Instructions</dt><dd>${esc(s.notes)}</dd></div>` : ''}</dl>` : `<p class="hk-bwd-rv__meta">${stateOf(p.key).text}</p>`}</section>`;
      }).join('');
      return `${doneMsg}<div class="hk-bwd-rv">
        <div class="hk-bwd-rv__main">
          <h3 class="hk-bwd-rv__title" id="bws-review-title">Review your branding</h3>
          <section class="hk-bwd-rv__card" aria-label="Gift set"><div class="hk-bwd-rv__chead"><p class="hk-bwd-rv__cname">${esc(S.name)}</p><button type="button" class="hk-link hk-link--btn" data-bws-back>${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> selection</span></button></div>
            <p class="hk-bwd-rv__meta">${units(qty)} · ${plural(branded().length, 'product', 'products')} branded of ${P.length}${included.length ? ` · ${esc(included.map((x) => x.name).join(', '))} included` : ''}</p></section>
          ${cards}
          ${branded().length && !doneMsg ? proofHTML(proof, branded().flatMap((p) => arr(sums[p.key].areas).map((a) => a.method).filter(Boolean))) : ''}
          ${ev.quoteReasons.length ? `<div class="hk-alert" role="status">${icon('request_quote')}<div class="hk-alert__body"><p class="hk-alert__title">Ordered by quotation</p>${ev.quoteReasons.length > 1 ? `<ul style="margin:0;padding-inline-start:var(--hk-space-5)">${ev.quoteReasons.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : `<p style="margin:0">${esc(ev.quoteReasons[0])}</p>`}</div></div>` : ''}
        </div>
        <aside class="hk-bwd-rv__side"><section class="hk-order-sum hk-order-sum--estimate" aria-labelledby="bws-cost-title"><h3 class="hk-cost__title" id="bws-cost-title">Your estimate</h3>
          <div class="hk-cost hk-cost--flat"><dl class="hk-cost__rows" style="margin:0">${ev.rows.map(row).join('')}</dl><dl style="margin:0"><div class="hk-cost__total"><dt>${ev.pending ? 'Product subtotal' : 'Estimated total'}<small>${esc(ev.totalNote)}</small></dt><dd${ev.sub != null ? (C.demoPrices ? ' data-proto' : '') : ' class="is-request"'}>${ev.sub != null ? money(ev.total != null ? ev.total : ev.sub) : 'On request'}</dd></div></dl></div></section></aside>
      </div>`;
    }
    function setView(v) {
      view = v; if (v === 'config') doneMsg = '';
      $('[data-bws-view="config"]').hidden = v !== 'config'; $('[data-bws-view="review"]').hidden = v !== 'review';
      $('[data-bws-alert]').hidden = true; tried = '';
      if (v === 'review') { allSums(); $('[data-bws-view="review"]').innerHTML = reviewHTML(); }
      renderNav(); renderFoot();
      $('[data-bws-body]').scrollTop = 0;
      if (v === 'review') { const t = $('#bws-review-title'); t.setAttribute('tabindex', '-1'); t.focus(); } else { revealTab(); const t = $(`[data-bws-tab="${active}"]`); if (t) t.focus({ preventScroll: true }); }
      live(v === 'review' ? 'Review your branding.' : 'Branding settings.');
    }
    // at: 'head' when the customer moves with Previous or Next product (the workspace starts again from its top)
    function goProduct(k, area, at) {
      if (view !== 'config') setView('config');
      if (k !== active) { active = k; mountActive(false); renderNav(); renderFoot(); }
      revealTab(true);
      if (area) inst.edit(area);
      else if (at === 'head') { $('[data-bws-body]').scrollTop = 0; $('[data-bws-pname]').focus({ preventScroll: true }); }
      else { const t = $(`[data-bws-tab="${active}"]`); if (t) t.focus({ preventScroll: true }); }
      live(`${prod(active).name}. ${stateOf(active).text}.`);
    }
    function setQty(n) {
      qty = opts.onQty ? opts.onQty(n) : n;
      $('[data-bws-qty]').textContent = units(qty);
      const keep = active; inst.destroy(); inst = null; active = keep; mountActive(false);
      allSums(); renderNav(); renderFoot();
      if (view === 'review') $('[data-bws-view="review"]').innerHTML = reviewHTML();
      live(`Quantity set to ${units(qty)}.`);
    }
    const wsAll = () => Object.fromEntries(P.map((p) => [p.key, wsOf(p.key)]));
    root.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('[data-bws-back]')) { opts.onBack(); return; }
      if (t.closest('[data-bws-close]')) { opts.onClose(); return; }
      const tab = t.closest('[data-bws-tab]'); if (tab) { goProduct(tab.dataset.bwsTab); return; }
      const sc = t.closest('[data-bws-scroll]'); if (sc) { list.scrollBy({ left: Number(sc.dataset.bwsScroll) * dir() * list.clientWidth * 0.8, behavior: motion() }); return; }
      const st = t.closest('[data-bws-step]');
      if (st) { const p = P[P.findIndex((x) => x.key === active) + Number(st.dataset.bwsStep)]; if (p) goProduct(p.key, '', 'head'); return; }
      if (t.closest('[data-bws-rest]')) { // the customer's own answer for every product still open
        if (inst) { inst.destroy(); inst = null; }
        P.filter((p) => !decision(p.key)).forEach((p) => choose(p.key, 'skip'));
        mountActive(false); allSums(); renderNav(); renderFoot(); live('The other products are kept unbranded.');
        $('[data-bws-go="review"]').focus(); return;
      }
      const fix = t.closest('[data-bws-fix]'); if (fix) { goProduct(fix.dataset.bwsFix, fix.dataset.area || ''); if (tried) { const p = (sums[active].problems || [])[0]; if (p) inst.goTo(p); else if (!sums[active].branded) focusChoice(); } return; }
      const q = t.closest('[data-bws-qty-set]'); if (q) { setQty(Number(q.dataset.bwsQtySet)); return; }
      const go = t.closest('[data-bws-go]');
      if (go) { if (go.dataset.bwsGo === 'review') { if (showErrors('review')) setView('review'); } else setView('config'); return; }
      const kind = t.closest('[data-bws-cart]') ? 'cart' : t.closest('[data-bws-quote]') ? 'quote' : '';
      if (kind) {
        const btn = t.closest('[data-bws-cart], [data-bws-quote]');
        if (busy || !showErrors(kind === 'cart' ? 'cart' : 'review')) return;
        busy = true; HK.setLoading(btn, true);
        setTimeout(() => {
          busy = false; HK.setLoading(btn, false);
          const r = opts.submit(kind, allSums(), wsAll(), qty, branded().length ? { ...proof } : null);
          doneMsg = `<div class="hk-alert hk-alert--${r.ok ? 'success' : 'error'} hk-buy__added hk-bwd__done" role="${r.ok ? 'status' : 'alert'}" tabindex="-1" data-bws-added>${r.html}</div>`;
          $('[data-bws-view="review"]').innerHTML = reviewHTML(); renderFoot();
          const b = $('[data-bws-added]'); b.focus(); $('[data-bws-body]').scrollTop = 0;
        }, 600);
      }
    }, { signal: ac.signal });
    root.addEventListener('change', (e) => {
      if (proofEvent(e, proof, root)) { saveUi(); renderFoot(); return; }
      if (e.target.name !== 'bws-mode') return;
      setChoice(e.target.value); const r = $(`input[name="bws-mode"][value="${e.target.value}"]`); if (r) r.focus();
    }, { signal: ac.signal });
    root.addEventListener('input', (e) => { if (proofEvent(e, proof, root)) { saveUi(); renderFoot(); } }, { signal: ac.signal });
    root.addEventListener('keydown', (e) => {
      const tb = e.target.closest && e.target.closest('[data-bws-tab]'); if (!tb) return;
      const ids = P.map((p) => p.key); const i = ids.indexOf(tb.dataset.bwsTab); const rtl = document.dir === 'rtl';
      const d = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : d != null ? (i + d + ids.length) % ids.length : null;
      if (j == null) return;
      e.preventDefault(); goProduct(ids[j]);
    }, { signal: ac.signal });
    allSums(); syncBrand();
    // A line opened from the cart or quote basket was ordered: its unbranded products were the customer's choice
    if (opts.editLine) P.forEach((p) => { if (!decision(p.key)) skip.push(p.key); });
    mountActive(false); renderNav(); renderFoot();
    list.addEventListener('scroll', paintArrows, { passive: true, signal: ac.signal });
    const ro = new ResizeObserver(paintArrows); ro.observe($('[data-bws-row]'));
    requestAnimationFrame(() => { if (list.isConnected) { paintArrows(); revealTab(); } });
    // D-495: Review and order on the product page opens the popup on its review
    if (opts.startView === 'review') { if (showErrors('review')) setView('review'); }
    return {
      destroy() { if (inst) inst.destroy(); ro.disconnect(); ac.abort(); root.innerHTML = ''; },
      focus() { const t = $('#bwd-title'); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } },
    };
  }
  HK.BrandingWorkspace = { mount, mountSet };
})();
