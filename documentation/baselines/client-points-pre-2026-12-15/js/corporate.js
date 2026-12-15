/* ==========================================================================
   HAK Plus · Corporate pages: About us, Contact us, Careers (D-240, v2.21.0)
   One form system for Contact us and Careers: validation with an error summary,
   loading state, duplicate-submit guard, honest failure with retry (no backend yet),
   input kept on failure. CV upload: browse, drag and drop, local check with progress,
   replace, remove, format and size errors, read failure with retry. Files stay in
   memory on this page only; nothing is stored or sent.

   Design-review switches (query string, not for customers):
     ?demo=success      preview the success message after a valid submit
     ?demo=upload-fail  preview the CV read failure and retry
     ?openings=none     preview the "No current openings" empty state
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const params = new URLSearchParams(location.search);
  const DEMO = params.get('demo') || '';
  // Set to the real endpoints when the backend exists (see documentation/corporate-pages.md).
  const ENDPOINTS = { contact: null, apply: null, meeting: null, catalogue: null };
  // Contact us, "Book an online meeting" (D-270, D-525): the external booking page. While null, the panel
  // shows the meeting request form; with an address, the panel shows a link to the booking page instead.
  const BOOKING_URL = null;
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icon = (n) => `<span class="material-symbols-rounded" aria-hidden="true">${n}</span>`;

  /* ---------------- CV upload ---------------- */
  const CV_TYPES = ['pdf', 'doc', 'docx'];
  const CV_MAX_MB = 5;
  function initUpload(form) {
    const box = $('[data-co-upload]', form);
    if (!box) return null;
    // The same upload takes other files: data-co-types, data-co-max-mb, data-co-what, data-co-formats, data-co-ready
    const d = box.dataset;
    const U = { types: d.coTypes ? d.coTypes.split(',') : CV_TYPES, max: Number(d.coMaxMb) || CV_MAX_MB, what: d.coWhat || 'CV', formats: d.coFormats || 'PDF, DOC or DOCX', ready: d.coReady || 'Ready to send with your application' };
    const input = $('[data-co-cv]', box);
    const zone = $('[data-co-upload-zone]', box);
    const card = $('[data-co-upload-file]', box);
    const name = $('[data-co-upload-name]', box);
    const meta = $('[data-co-upload-meta]', box);
    const bar = $('[data-co-upload-progress]', box);
    const ico = $('[data-co-upload-icon]', box);
    const retry = $('[data-co-upload-retry]', box);
    const st = { file: null, ready: false, error: '', reading: false, u: U };
    let failOnce = DEMO === 'upload-fail';
    const size = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
    const setBar = (p) => { bar.setAttribute('aria-valuenow', String(p)); bar.firstElementChild.style.inlineSize = `${p}%`; };
    const paint = () => {
      const has = !!st.file;
      zone.hidden = has; card.hidden = !has;
      box.classList.toggle('is-ready', st.ready);
      box.classList.toggle('is-error', !!st.error && has);
      retry.hidden = !(st.error && st.file && st.error.startsWith('read'));
      bar.hidden = !st.reading && !st.ready;
      if (!has) return;
      name.textContent = st.file.name;
      ico.textContent = st.error ? 'error' : st.ready ? 'task' : 'description';
      if (st.reading) meta.textContent = `Checking file… ${size(st.file.size)}`;
      else if (st.ready) meta.textContent = `${size(st.file.size)} · ${U.ready}`;
      else if (st.error) meta.textContent = 'We couldn’t read this file. Try again, or choose another file.';
    };
    const read = () => {
      st.reading = true; st.ready = false; st.error = ''; setBar(0); paint();
      const fr = new FileReader();
      fr.onprogress = (e) => { if (e.lengthComputable) setBar(Math.round((e.loaded / e.total) * 100)); };
      fr.onerror = () => { st.reading = false; st.error = 'read'; paint(); };
      fr.onload = () => {
        // Simulated failure for design review only
        if (failOnce) { failOnce = false; st.reading = false; st.error = 'read'; paint(); return; }
        setBar(100);
        setTimeout(() => { st.reading = false; st.ready = true; paint(); validateField(input); }, reduced() ? 0 : 250);
      };
      // Read a slice only: enough to confirm the file opens; contents are never kept or sent
      fr.readAsArrayBuffer(st.file.slice(0, 1024 * 1024));
    };
    const take = (file) => {
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (!U.types.includes(ext)) { st.file = null; st.ready = false; st.error = `Upload your ${U.what} as a ${U.formats} file. “${file.name}” is not one of these.`; }
      else if (file.size > U.max * 1024 * 1024) { st.file = null; st.ready = false; st.error = `Your ${U.what} must be ${U.max} MB or smaller. “${file.name}” is ${size(file.size)}.`; }
      else if (!file.size) { st.file = null; st.ready = false; st.error = `“${file.name}” is empty. Choose another file.`; }
      else { st.file = file; st.error = ''; read(); }
      input.value = '';
      paint();
      validateField(input, true);
    };
    input.addEventListener('change', () => { if (input.files && input.files[0]) take(input.files[0]); });
    ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragover'); }));
    ['dragleave', 'dragend'].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove('is-dragover')));
    zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('is-dragover'); const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) take(f); });
    $('[data-co-upload-replace]', box).addEventListener('click', () => input.click());
    $('[data-co-upload-remove]', box).addEventListener('click', () => { st.file = null; st.ready = false; st.error = ''; paint(); validateField(input, true); input.focus(); });
    retry.addEventListener('click', () => { if (st.file) read(); });
    paint();
    input._co = st;
    return st;
  }

  /* ---------------- Validation (same messages as the site's other forms) ---------------- */
  function message(f) {
    if (f.matches('[data-co-cv]')) {
      const st = f._co || {}; const u = st.u || { what: 'CV', formats: 'PDF, DOC or DOCX', max: CV_MAX_MB };
      if (st.error && !st.file) return st.error;
      if (st.reading) return `Wait until your ${u.what} has finished checking.`;
      if (st.error) return `We couldn’t read your ${u.what}. Try again or choose another file.`;
      if (!st.file) return `Upload your ${u.what} as a ${u.formats} file, up to ${u.max} MB.`;
      return '';
    }
    const v = f.validity; const n = f.dataset.coName || 'this field';
    if (v.customError) return f.validationMessage; // set by the page's own script (product picker)
    if (v.valueMissing) return `${f.dataset.coVerb || 'Enter'} ${n}.`;
    if (v.typeMismatch) return f.type === 'email' ? 'Enter an email address in the format name@company.com.' : `Enter a valid ${n}.`;
    if (v.rangeUnderflow) return 'Choose today or a later date.';
    if (v.patternMismatch) return f.dataset.coPatternMsg || 'Check the format of this field.';
    if (v.tooShort) return `Use at least ${f.minLength} characters.`;
    if (v.tooLong) return `Use ${f.maxLength} characters or fewer.`;
    return '';
  }
  function show(f, text) {
    const id = `${f.id}-error`;
    let err = document.getElementById(id);
    const anchor = f.type === 'radio' ? $('.hk-filter-chips, .hk-opts', f.closest('fieldset')) : f.matches('[data-co-cv]') ? f.closest('[data-co-upload]') : (f.parentElement.querySelector('[data-co-count]') || (f.closest('.hk-field--float') ? f.parentElement.lastElementChild : f));
    if (!err) { err = document.createElement('p'); err.id = id; err.className = 'hk-field-msg hk-field-msg--error'; anchor.insertAdjacentElement(f.matches('[data-co-cv]') ? 'beforeend' : 'afterend', err); }
    const ids = new Set((f.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
    if (text) {
      err.innerHTML = `${icon('error')}<span>${esc(text)}</span>`; err.hidden = false;
      f.setAttribute('aria-invalid', 'true'); ids.add(id);
    } else { err.hidden = true; f.removeAttribute('aria-invalid'); ids.delete(id); }
    f.setAttribute('aria-describedby', Array.from(ids).join(' '));
    const up = f.closest('[data-co-upload]'); if (up) up.classList.toggle('is-invalid', !!text);
  }
  function validateField(f, force) {
    const form = f.form || f.closest('form');
    if (!force && !(form && form._coTried) && (!f.value || f.type === 'radio') && !f.matches('[data-co-cv]')) return '';
    if (f.matches('[data-co-cv]') && !force && !(form && form._coTried) && !(f._co && f._co.error)) { show(f, ''); return ''; }
    const m = message(f); show(f, m); return m;
  }
  // One entry per radio group (its first radio carries the required message and the error)
  const fieldsOf = (form) => $$('input, select, textarea', form).filter((f, i, all) => f.type !== 'hidden' && !f.disabled && f.name
    && (f.type !== 'radio' || all.findIndex((g) => g.type === 'radio' && g.name === f.name) === i));

  /* ---------------- Submit flow (no backend: never fakes success) ---------------- */
  function initForm(form) {
    const kind = form.dataset.coForm;
    const summary = $('[data-co-summary]', form);
    const status = $('[data-co-status]', form);
    const submit = $('button[type="submit"]', form);
    const upload = initUpload(form);
    fieldsOf(form).forEach((f) => {
      f.addEventListener('blur', () => validateField(f));
      f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') validateField(f, true); });
      f.addEventListener('change', () => { if (form._coTried) validateField(f, true); });
      if (f.type === 'radio') $$(`input[type="radio"][name="${f.name}"]`, form).forEach((r) => r.addEventListener('change', () => { if (form._coTried || f.getAttribute('aria-invalid') === 'true') validateField(f, true); }));
    });
    $$('[data-co-count]', form).forEach((c) => {
      const t = c.parentElement.querySelector('textarea');
      const upd = () => { c.textContent = `${t.value.length.toLocaleString('en-US')} / ${t.maxLength.toLocaleString('en-US')}`; };
      t.addEventListener('input', upd); upd();
    });
    const busy = (on) => {
      form._coBusy = on;
      window.HK && window.HK.setLoading ? window.HK.setLoading(submit, on) : submit.classList.toggle('is-loading', on);
      form.setAttribute('aria-busy', String(on));
    };
    const report = (type, title, body, actions) => {
      status.className = `hk-co-form__status hk-alert hk-alert--${type}`;
      status.setAttribute('role', type === 'error' ? 'alert' : 'status');
      status.innerHTML = `${icon(type === 'success' ? 'check_circle' : type === 'error' ? 'error' : 'info')}<div class="hk-alert__body"><p class="hk-alert__title">${title}</p><p>${body}</p>${actions ? `<div class="hk-alert__actions">${actions}</div>` : ''}</div>`;
      status.hidden = false;
      status.focus({ preventScroll: true });
      status.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
    };
    const send = () => {
      if (form._coBusy) return; // duplicate-submit guard
      busy(true); status.hidden = true;
      const endpoint = ENDPOINTS[kind];
      const done = (ok) => {
        busy(false);
        const first = esc(($('[name="firstName"]', form) || {}).value || '');
        if (ok) {
          if (kind === 'apply') report('success', 'Application sent', `Thank you${first ? `, ${first}` : ''}. We have received your application and will contact you if your experience matches the role.`);
          else if (kind === 'catalogue') report('success', 'Catalogue request sent', 'Thank you. Our Design Studio has your products and logo. The finished catalogue will appear in your account.');
          else if (kind === 'meeting') report('success', 'Meeting requested', 'Thank you. Our team will confirm the date and time by email.');
          else report('success', 'Message sent', `Thank you${first ? `, ${first}` : ''}. Our team will reply by email during working hours.`);
          return;
        }
        if (kind === 'meeting' && !endpoint) { report('info', 'Your details are complete', 'This is a prototype, so no meeting request has been sent. On the live site our team confirms the meeting by email.'); return; }
        if (kind === 'catalogue' && !endpoint) { report('info', 'Your request is complete', 'This is a prototype, so nothing has been sent. On the live site the request goes to our Design Studio and the finished catalogue appears in your account.'); return; }
        const retry = '<button type="button" class="hk-btn hk-btn--sm" data-co-retry>Try again</button>';
        if (kind === 'apply') report('error', 'Your application wasn’t sent', 'Online applications aren’t connected yet, so nothing has been sent or stored. Your details and CV are still in the form.', `${retry}<a class="hk-btn hk-btn--sm hk-btn--secondary" href="contact.html">Contact us</a>`);
        else if (kind === 'meeting') report('error', 'Your meeting request wasn’t sent', 'Your details are still in the form. You can also call <a class="hk-link" href="tel:+971521294390" dir="ltr">+971 52 129 4390</a>.', retry);
        else report('error', 'Your message wasn’t sent', 'Online messages aren’t connected yet, so nothing has been sent. Your details are still in the form. You can also email <a class="hk-link" href="mailto:enquiries@hakplus.com">enquiries@hakplus.com</a> or call <a class="hk-link" href="tel:+971521294390" dir="ltr">+971 52 129 4390</a>.', retry);
        const r = $('[data-co-retry]', status); if (r) r.addEventListener('click', () => form.requestSubmit ? form.requestSubmit() : submit.click());
      };
      if (!endpoint) { setTimeout(() => done(DEMO === 'success'), 1200); return; }
      const data = new FormData(form);
      if (upload && upload.file) data.set($('[data-co-cv]', form).name, upload.file, upload.file.name);
      fetch(endpoint, { method: 'POST', body: data }).then((r) => done(r.ok)).catch(() => done(false));
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form._coBusy) return;
      form._coTried = true;
      const bad = fieldsOf(form).filter((f) => !!validateField(f, true));
      if (bad.length) {
        status.hidden = true;
        summary.className = 'hk-co-form__summary hk-alert hk-alert--error';
        summary.innerHTML = `${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">${bad.length} ${bad.length === 1 ? 'field needs' : 'fields need'} attention</p><ul style="padding-inline-start:1.1rem;margin-block-start:4px">${bad.map((f) => `<li><a class="hk-link" href="#${f.id}">${esc(message(f))}</a></li>`).join('')}</ul></div>`;
        summary.hidden = false;
        $$('a', summary).forEach((a) => a.addEventListener('click', (ev) => {
          ev.preventDefault(); const t = document.getElementById(a.getAttribute('href').slice(1));
          (t.matches('[data-co-cv]') && t.closest('[data-co-upload-zone]').hidden ? $('[data-co-upload-replace]', form) : t).focus();
        }));
        summary.focus();
        return;
      }
      summary.hidden = true;
      send();
    });
  }
  $$('form[data-co-form]').forEach(initForm);

  /* Contact us ways to connect (D-270): the option pills show one panel at a time.
     Deep links: contact.html#meeting (or ?mode=meeting). */
  const modes = $('[data-co-modes]');
  if (modes) {
    const radios = $$('input[name="contact-mode"]', modes);
    const panels = $$('[data-co-mode]', modes);
    const showMode = (v) => {
      if (!panels.some((p) => p.dataset.coMode === v)) return;
      radios.forEach((r) => { r.checked = r.value === v; });
      panels.forEach((p) => { p.hidden = p.dataset.coMode !== v; });
    };
    radios.forEach((r) => r.addEventListener('change', () => showMode(r.value)));
    $$('[data-co-mode-go]', modes).forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.coModeGo; showMode(v);
      const r = radios.find((x) => x.value === v); if (r) r.focus();
    }));
    showMode(params.get('mode') || location.hash.slice(1) || 'message');
    window.addEventListener('hashchange', () => showMode(location.hash.slice(1)));
    // D-525: on this page the header and menu buttons lead to the form in the card, not to a popup
    const goMeeting = (smooth) => {
      showMode('meeting');
      setTimeout(() => {
        modes.scrollIntoView({ block: 'start', behavior: !smooth || reduced() ? 'auto' : 'smooth' });
        $('#meeting-panel-title').focus({ preventScroll: true });
      }, 50);
    };
    $$('[data-co-meeting-go]').forEach((b) => b.addEventListener('click', () => {
      const menu = b.closest('dialog'); if (menu && menu.open) menu.close();
      goMeeting(true);
    }));
    // D-526: the header, menu and footer links on other pages arrive with #meeting
    if (location.hash === '#meeting') {
      if (document.readyState === 'complete') goMeeting(); else window.addEventListener('load', () => goMeeting(), { once: true });
    }
    if (BOOKING_URL) {
      const a = $('[data-co-booking]', modes);
      a.href = BOOKING_URL; a.target = '_blank'; a.rel = 'noopener'; a.hidden = false;
      $('form[data-co-form="meeting"]', modes).hidden = true;
      $('[data-co-booking-note]', modes).textContent = 'You will choose an available date and time on our booking page, which opens in a new tab.';
    }
  }

  /* ---------------- Careers: Giftmate help beside the application (D-364, one placement per page) ---------------- */
  const coAssist = $('[data-co-assist]');
  if (coAssist && window.HK && HK.assistHTML) coAssist.innerHTML = HK.assistHTML({ pose: 'mrs-portrait', title: 'Questions about a role?', text: 'Ask us before you apply. We’re happy to help.', cta: 'Contact us', href: 'contact.html' });

  /* ---------------- Careers: openings, role preselection ---------------- */
  const applyForm = $('#apply-form');
  if (applyForm) {
    const select = $('[data-co-position]', applyForm);
    const roleOut = $('[data-co-role]');
    const title = $('[data-co-apply-title]');
    const lead = $('[data-co-apply-lead]');
    const sync = () => {
      const v = select.value;
      const general = v === 'general';
      roleOut.textContent = !v ? 'No position selected' : general ? 'General application' : v;
      title.textContent = general ? 'Submit your CV' : 'Apply for a role';
      lead.textContent = general ? 'Tell us about yourself and the kind of role you are looking for. We keep your CV in mind for future openings.' : 'Choose a position, add your details and upload your CV. It takes about five minutes.';
    };
    select.addEventListener('change', sync);
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-co-apply]');
      if (!b) return;
      select.value = b.dataset.coApply; // keeps everything else already entered
      select.dispatchEvent(new Event('change', { bubbles: true }));
      $('#apply').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
      const first = fieldsOf(applyForm).find((f) => !f.value && f.type !== 'file');
      setTimeout(() => (first || title).focus({ preventScroll: true }), reduced() ? 0 : 450);
    });
    sync();

    // Empty state when there are no live openings (also previewable with ?openings=none)
    const list = $('[data-co-jobs]');
    if (params.get('openings') === 'none') list.innerHTML = '';
    const n = $$('.hk-co-job', list).length;
    list.hidden = !n;
    $('[data-co-jobs-empty]').hidden = !!n;
    $('[data-co-general-band]').hidden = !n; // the empty state already offers "Submit your CV"
    $('[data-co-jobs-count]').textContent = n ? `${n} open position${n === 1 ? '' : 's'}` : 'We will post new roles here.';
    $$('option', select).forEach((o) => { if (o.value && o.value !== 'general' && !$$('[data-co-apply]', list).some((b) => b.dataset.coApply === o.value)) o.remove(); });
  }
})();

/* D-257: job toggles read "View details" / "Hide details" with their state */
(function () {
  document.querySelectorAll('.hk-co-job__toggle').forEach(function (btn) {
    var label = btn.querySelector('span');
    var sync = function () { label.textContent = btn.getAttribute('aria-expanded') === 'true' ? 'Hide details' : 'View details'; };
    new MutationObserver(sync).observe(btn, { attributes: true, attributeFilter: ['aria-expanded'] });
    sync();
  });
})();

