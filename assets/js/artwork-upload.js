/* ==========================================================================
   HAK Plus — Artwork upload, shared (v1.0.0, D-399)

   The approved artwork upload component of the product page (product.js
   `Upload`, D-393: drag and drop, progress, preview, replace, remove, retry,
   "not reviewed yet"), made available to other pages as HK.ArtworkUpload.
   The GiftSuite configurator uses it for every print position, artwork group
   and colour. Same markup and classes (.hk-upload), same file rules
   (HK_PRODUCTS.rules.artwork: formats and maximum size). product.js keeps its
   own copy for now; moving it to this module is a follow-up (D-399).

   HK.ArtworkUpload(el, { id, compact, label, onChange(status, file) })
     status: empty | uploading | done | restored | assigned
     .assign({ name, note })   show a file chosen elsewhere (artwork library,
                               another item, the design tool) in the file card
     .restore(name)            a file named in a saved configuration (not kept
                               after a reload, so it asks to attach it again)
   ?demo=upload-error makes uploads fail half way, to show the failure state.
   ========================================================================== */
(function () {
  'use strict';
  if (!window.HK) return;
  const D = window.HK_PRODUCTS;
  const A = (D && D.rules && D.rules.artwork) || { formats: ['ai', 'eps', 'pdf', 'png', 'jpg', 'jpeg'], label: 'AI, EPS, PDF, PNG or JPG', maxMB: 10 };
  const esc = HK.escapeHTML;
  const icon = (n) => `<span class="material-symbols-rounded" aria-hidden="true">${n}</span>`;
  const demo = new URLSearchParams(location.search).get('demo') || '';
  const size = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

  function ArtworkUpload(el, { id, compact = false, label = 'Upload artwork', onChange = () => {} }) {
    let file = null; let timer = 0; let failed = null;
    el.className = `hk-upload${compact ? ' hk-upload--compact' : ''}`;
    el.innerHTML = `
      <div class="hk-upload__zone" data-u-zone>
        <span class="hk-upload__icon">${icon('upload')}</span>
        <p class="hk-upload__title">Drag and drop your artwork, or <span class="hk-upload__browse">browse files</span></p>
        <p class="hk-upload__meta" id="${id}-meta">${esc(A.label)}, up to ${A.maxMB} MB</p>
        <input type="file" id="${id}" accept="${A.formats.map((f) => `.${f}`).join(',')}" aria-describedby="${id}-meta ${id}-status" aria-label="${esc(label)}">
      </div>
      <div class="hk-upload__file" data-u-file hidden>
        <span class="hk-upload__thumb" data-u-thumb></span>
        <div style="min-inline-size:0"><p class="hk-upload__name" data-u-name></p><p class="hk-upload__status" data-u-state></p></div>
        <div class="hk-upload__actions" data-u-actions></div>
        <div class="hk-upload__progress" data-u-progress hidden><div class="hk-upload__bar" data-u-bar></div></div>
      </div>
      <div class="hk-alert hk-alert--error" role="alert" data-u-error hidden>${icon('error')}<div><p data-u-error-text style="margin:0"></p><p class="hk-upload__retry" data-u-retry-wrap hidden><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-u-retry>${icon('refresh')}Try again</button></p></div></div>
      <p class="sr-only" role="status" aria-live="polite" id="${id}-status" data-u-live></p>`;
    const $ = (s) => el.querySelector(s);
    const zone = $('[data-u-zone]'); const input = $('input[type=file]'); const card = $('[data-u-file]'); const errBox = $('[data-u-error]'); const live = $('[data-u-live]');
    const status = () => (file ? file.status : 'empty');
    const showError = (msg, retry = false) => { errBox.hidden = !msg; $('[data-u-error-text]').textContent = msg || ''; $('[data-u-retry-wrap]').hidden = !retry; if (!retry) failed = null; };
    const emit = () => onChange(status(), file && (file.status === 'done' || file.status === 'assigned') ? { name: file.name, note: file.note || '' } : null);

    function paint() {
      const st = status();
      zone.hidden = st !== 'empty';
      card.hidden = st === 'empty';
      if (st === 'empty') return;
      $('[data-u-name]').textContent = file.name;
      $('[data-u-thumb]').innerHTML = file.url ? `<img src="${file.url}" alt="">` : icon(file.name.toLowerCase().endsWith('.pdf') ? 'picture_as_pdf' : file.status === 'assigned' && file.kind === 'design' ? 'draw' : 'draft');
      $('[data-u-progress]').hidden = st !== 'uploading';
      const s = $('[data-u-state]');
      s.className = `hk-upload__status${st === 'done' || (st === 'assigned' && file.kind !== 'design') ? ' is-done' : ''}`;
      s.innerHTML = st === 'uploading' ? 'Uploading… <span data-u-pct>0%</span>'
        : st === 'done' ? `${icon('check_circle')}Uploaded · ${esc((file.name.split('.').pop() || '').toUpperCase())} · ${size(file.size)} · not reviewed yet`
        : st === 'assigned' ? `${icon(file.kind === 'design' ? 'pending' : 'check_circle')}${esc(file.note || '')}`
        : `${icon('info')}Attach this file again: files are not kept after the page reloads.`;
      $('[data-u-actions]').innerHTML = st === 'uploading'
        ? '<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-u-cancel>Cancel</button>'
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
      const prev = file && (file.status === 'done' || file.status === 'assigned') ? file : null;
      if (err) { showError(prev ? `${err} Your previous file, ${prev.name}, is still attached.` : err); live.textContent = 'File not added.'; input.value = ''; emit(); return; }
      showError('');
      const isImage = /\.(png|jpe?g)$/i.test(f.name);
      file = { name: f.name, size: f.size, url: isImage ? URL.createObjectURL(f) : '', status: 'uploading', prev };
      paint(); onChange('uploading', null);
      live.textContent = `Uploading ${f.name}.`;
      let pct = 0; clearInterval(timer);
      timer = setInterval(() => {
        pct = Math.min(100, pct + 9 + Math.random() * 14);
        const bar = $('[data-u-bar]'); const lbl = $('[data-u-pct]');
        if (bar) bar.style.inlineSize = `${pct}%`;
        if (lbl) lbl.textContent = `${Math.round(pct)}%`;
        if (demo === 'upload-error' && pct > 55) {
          clearInterval(timer);
          const failedName = file.name; file = prev; input.value = '';
          paint(); emit();
          showError(`${failedName} did not upload: the connection was interrupted.${prev ? ` Your previous file, ${prev.name}, is still attached.` : ''}`, true);
          failed = f; live.textContent = 'Upload failed.';
          return;
        }
        if (pct >= 100) { clearInterval(timer); file.status = 'done'; delete file.prev; paint(); emit(); live.textContent = `${file.name} uploaded.`; }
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
      if (e.target.closest('[data-u-cancel]')) { clearInterval(timer); const p = file.prev; file = p || null; input.value = ''; paint(); emit(); live.textContent = 'Upload cancelled.'; }
      if (e.target.closest('[data-u-remove]')) { const n = file.name; file = null; input.value = ''; showError(''); paint(); emit(); live.textContent = `${n} removed.`; input.focus(); }
    });
    return {
      status,
      name: () => (file && (file.status === 'done' || file.status === 'assigned') ? file.name : ''),
      assign(f) { clearInterval(timer); showError(''); file = { name: f.name, note: f.note || '', kind: f.kind || '', status: 'assigned', url: '' }; paint(); emit(); live.textContent = `${f.name} added.`; },
      restore(name) { if (name && !file) { file = { name, size: 0, url: '', status: 'restored' }; paint(); } },
      focus() { (zone.hidden ? el.querySelector('[data-u-replace]') || input : input).focus(); },
    };
  }
  HK.ArtworkUpload = ArtworkUpload;
})();
