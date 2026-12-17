/* ==========================================================================
   HAK Plus — Sign in and registration (v2.60.0, D-316)
   Platform-agnostic prototype of HAK Document 12 §3.1–3.6 and Appendix B.
   Nothing is sent, stored or checked against an account: every outcome says
   so. Field validation is the shared data-hk-validate component (main.js).
   ========================================================================== */
(function () {
  'use strict';
  if (!window.HK) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n) => `<span class="material-symbols-rounded" aria-hidden="true">${n}</span>`;

  /* ---------------------------------------------------------------- Sign in */
  function initLogin() {
    const form = $('#login-form'); if (!form) return;
    // D-391: sign-in started from the Sample kit (approved business accounts only) offers no guest route; password help and registration stay
    if (/^sample-kit\.html/.test(new URLSearchParams(location.search).get('next') || '')) { const g = $('.hk-auth__guest'); if (g) g.hidden = true; }
    // Quick links, Your design: say why sign-in comes first
    if (/^choice-concepts\.html/.test(new URLSearchParams(location.search).get('next') || '')) {
      form.insertAdjacentHTML('beforebegin', `<div class="hk-alert hk-alert--info" role="status" style="margin-block-end:var(--hk-space-5)" data-login-why>${icon('design_services')}<div class="hk-alert__body"><p class="hk-alert__title">Sign in to see your designs</p><p>Your saved designs are in your account. We’ll take you there after you sign in.</p></div></div>`);
      const g = $('.hk-auth__guest'); if (g) g.hidden = true;
    }
    form.addEventListener('hk:valid', () => {
      const done = $('[data-login-done]');
      /* D-376 (prototype): ?next=sample-kit.html returns the customer to that page after sign-in. The prototype
         account (sessionStorage hk-proto-account, set by the Sample Kit prototype controls) becomes signed in:
         a signed-out or expired session resumes as the account type chosen before, an approved business account by default. */
      // D-502: without a page to return to, sign-in opens the account dashboard
      const next = new URLSearchParams(location.search).get('next') || 'reseller-account.html';
      if (/^[a-z0-9-]+\.html(\?[\w=&-]*)?$/i.test(next)) {
        try {
          const st = sessionStorage.getItem('hk-proto-account') || 'guest';
          if (st === 'guest' || st === 'expired') sessionStorage.setItem('hk-proto-account', sessionStorage.getItem('hk-proto-signin-as') || 'b2b');
        } catch (e) { /* storage unavailable */ }
        done.innerHTML = `${icon('check_circle')}<span><strong>Signed in (prototype).</strong> Taking you back…</span>`;
        done.focus();
        setTimeout(() => { location.href = next; }, 600);
        return;
      }
      done.innerHTML = `${icon('info')}<span><strong>Demonstration only: you have not been signed in and nothing was sent.</strong> On the live site your account opens with your own price list, quotations, orders and saved addresses.</span>`;
      done.focus();
    });
    const fp = $('#forgot-form');
    if (fp) fp.addEventListener('hk:valid', () => {
      const s = $('[data-forgot-status]', fp);
      s.hidden = false;
      s.innerHTML = `${icon('info')}<div class="hk-alert__body"><p><strong>Demonstration only: no email was sent.</strong> On the live site, if the address belongs to an account, a link to set a new password arrives by email.</p></div>`;
    });
    const a = $('[data-login-assist]');
    if (a) a.innerHTML = HK.assistHTML({ pose: 'mrs-portrait', title: 'Trouble signing in?', message: 'Hello HAK Plus, I need help signing in to my account.' });
  }

  /* ----------------------------------------------------------- Registration */
  // UAE delivery zones (Doc 12 Appendix B.3), keyed by emirate
  const ZONES = {
    Dubai: ['Deira / Bur Dubai', 'Business Bay / Downtown / DIFC', 'Jumeirah / Al Wasl / Umm Suqeim', 'Al Quoz / Ras Al Khor', 'Al Barsha / TECOM / JLT', 'Dubai Marina / JBR / Palm Jumeirah', 'Jebel Ali / DIP / Dubai South', 'International City / Al Warqa / Mirdif', 'Dubai Silicon Oasis / Academic City', 'Dubailand / Motor City / Sports City', 'Other Dubai'],
    'Abu Dhabi': ['Abu Dhabi Island / City', 'Mussafah / ICAD', 'Mohammed Bin Zayed City / Shakhbout', 'Khalifa City / Al Raha', 'Yas Island / Saadiyat Island', 'Al Shahama / Al Bahia', 'Al Ain City', 'Al Ain Industrial Areas', 'Al Dhafra / Ruwais / Liwa', 'Other Abu Dhabi'],
    Sharjah: ['Al Majaz / Al Khan / Al Qasimia', 'Rolla / Al Nabba / Central Sharjah', 'Industrial Areas 1–18', 'SAIF Zone / Airport', 'Muwaileh / University City', 'Al Nahda / Al Taawun', 'Al Saja’a / Emirates Industrial City', 'Al Hamriyah', 'Khor Fakkan / Kalba / Dibba Al Hisn', 'Other Sharjah'],
    Ajman: ['Ajman City / Corniche', 'Al Nuaimiya / Al Rashidiya', 'Al Jurf / Industrial Areas', 'Al Rawda / Al Mowaihat', 'Ajman Free Zone / Port', 'Masfout / Manama', 'Other Ajman'],
    'Umm Al Quwain': ['UAQ City / Corniche', 'Industrial Area / New Industrial Area', 'UAQ Free Trade Zone', 'Falaj Al Mualla', 'Other UAQ'],
    'Ras Al Khaimah': ['RAK City / Al Nakheel', 'Al Hamra / Al Marjan Island', 'RAKEZ / Industrial Zones', 'Al Dhait / Khuzam', 'Al Rams / Shaam', 'Other RAK'],
    Fujairah: ['Fujairah City', 'Fujairah Free Zone / Port', 'Sakamkam / Merashid', 'Dibba Al Fujairah', 'Qidfa / Mirbah', 'Other Fujairah'],
  };
  const TYPE = { personal: 'Personal account', reseller: 'Reseller or distributor', corporate: 'Corporate company' };

  function initRegister() {
    const form = $('#register-form'); if (!form) return;

    // Value of a field by key: inside a repeat item first (data-rg-key), then the form (by data-rg-key or name)
    const fieldVal = (f) => {
      if (!f) return '';
      if (f.type === 'checkbox') return f.checked ? 'on' : 'off';
      if (f.type === 'radio') { const c = form.querySelector(`input[name="${f.name}"]:checked`); return c ? c.value : ''; }
      return f.value.trim();
    };
    const lookup = (el, key) => {
      const scope = el.closest('[data-rg-scope]');
      const inScope = scope && $(`[data-rg-key="${key}"]`, scope);
      if (inScope) return fieldVal(inScope);
      const keyed = $$(`[data-rg-key="${key}"]`, form).filter((f) => !f.closest('[data-rg-scope]') && !f.closest('[hidden]'));
      if (keyed.length) return fieldVal(keyed[0]);
      const named = form.querySelector(`[name="${key}"]`);
      return fieldVal(named);
    };
    // "key=a|b" or "keyA=x|keyB=y": true when any alternative matches
    const test = (el, expr) => {
      let key = '';
      return expr.split('|').some((part) => {
        let v = part;
        if (part.includes('=')) [key, v] = part.split('=');
        return lookup(el, key) === v;
      });
    };
    const type = () => fieldVal(form.elements.accountType[0]) || 'none';

    /* Repeatable groups ("Add another") ------------------------------------- */
    let seq = 0;
    const relabel = (wrap) => {
      const title = wrap.dataset.rgItemTitle;
      $$('[data-rg-list] > li', wrap).forEach((li, i) => {
        const label = wrap.dataset.rgRepeat === 'contacts' && i === 0 ? 'Main contact' : `${title} ${i + 1}`;
        $$('[data-rg-item-label]', li).forEach((el) => { el.textContent = el.classList.contains('sr-only') ? ` ${label.toLowerCase()}` : label; });
      });
    };
    const addItem = (wrap, focus) => {
      const n = ++seq;
      const tpl = $('template', wrap).innerHTML.replace(/__n__/g, String(n));
      const list = $('[data-rg-list]', wrap);
      list.insertAdjacentHTML('beforeend', tpl);
      const li = list.lastElementChild;
      const def = $('[data-rg-default]', li); if (def && list.children.length === 1) def.checked = true;
      relabel(wrap);
      refresh();
      if (focus) { const f = $('input:not([type="radio"]):not([type="checkbox"]), select', li); if (f) f.focus(); }
    };
    const initRepeats = () => $$('[data-rg-repeat]', form).forEach((wrap) => {
      addItem(wrap, false);
      $('[data-rg-add]', wrap).addEventListener('click', () => addItem(wrap, true));
      wrap.addEventListener('click', (e) => {
        const rm = e.target.closest('[data-rg-remove]'); if (!rm) return;
        const li = rm.closest('li'); const list = li.parentElement;
        const wasDefault = $('[data-rg-default]', li)?.checked;
        li.remove();
        if (wasDefault && list.firstElementChild) { const d = $('[data-rg-default]', list.firstElementChild); if (d) d.checked = true; }
        relabel(wrap); refresh();
        $('[data-rg-add]', wrap).focus();
      });
    });

    /* Emirate → delivery zone (Doc 12 B.3) --------------------------------- */
    form.addEventListener('change', (e) => {
      const em = e.target.closest('[data-rg-emirate]'); if (!em) return;
      const zone = $('[data-rg-zone]', em.closest('[data-rg-scope]') || form);
      if (!zone) return;
      const list = ZONES[em.value] || [];
      zone.innerHTML = `<option value="">${list.length ? 'Select a delivery zone' : 'Select the emirate first'}</option>${list.map((z) => `<option>${esc(z)}</option>`).join('')}`;
    });

    /* Progressive sections (D-320): only the current section is open. Others fold to a summary with Edit (or Open,
       when not started). Folding uses the is-collapsed class, never [hidden], so the fields stay enabled and the
       submit validation still sees them. States: Complete, Incomplete (left unfinished), Needs attention (after
       Continue or a failed submit). The review section always stays open. */
    const stepState = { current: 'type', visited: new Set(['type']) };
    const attention = new Set();
    const visibleSteps = () => $$('[data-rg-step]', form).filter((s) => !s.hidden);
    const secOf = (k) => $(`[data-rg-step="${k}"]`, form);
    const stepLabel = (k) => { const l = $(`[data-rg-ind="${k}"] .hk-steps-ind__label`); return l ? [...l.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() : ''; };
    const v = (name) => { const f = $$(`[name="${name}"]`, form).find((x) => !x.disabled); return f ? fieldVal(f) : ''; };
    const items = (repeat) => $$(`[data-rg-repeat="${repeat}"] [data-rg-list] > li`, form);
    const invoiceText = () => [v('invBuilding'), v('invCity'), v('invCountry') === 'United Arab Emirates' ? v('invEmirate') : v('invState'), v('invCountry')].filter(Boolean).join(', ');
    const answered = (sec) => new Set($$('input, select, textarea', sec).filter((f) => !f.disabled && f.name && f.type !== 'file'
      && ((f.type === 'radio' || f.type === 'checkbox') ? f.checked : f.value.trim())).map((f) => f.name)).size;
    const summaryLines = (k) => {
      const t = type();
      if (k === 'type') return [TYPE[t] || ''];
      if (k === 'you') return [[v('fullName'), v('designation')].filter(Boolean).join(', '), v('email'), v('mobile')];
      if (k === 'company') return [v('legalName'), v('licenceNumber') && `Trade licence ${v('licenceNumber')}`, v('companyCountry') === 'Other' ? v('companyCountryOther') : v('companyCountry'), v('companyEmail')];
      if (k === 'contacts') return items('contacts').map((li) => [$('[data-rg-contact-name]', li)?.value.trim(), $('input[type="email"]', li)?.value.trim()].filter(Boolean).join(' · '));
      if (k === 'address') {
        const n = items('delivery').length;
        return [invoiceText(), t === 'personal' ? '' : v('sameDelivery') === 'on' ? 'Delivery to the invoice address' : `${n} delivery ${n === 1 ? 'address' : 'addresses'}`];
      }
      if (k === 'docs') return ['tradeLicence', 'vatCertificate', 'attachments'].map((n) => form.elements[n]).filter((f) => f && !f.disabled).flatMap((f) => [...f.files].map((x) => x.name));
      if (k === 'profile' || k === 'prefs') { const n = answered(secOf(k)); return [n ? `${n} ${n === 1 ? 'answer' : 'answers'} given` : 'No answers yet. These questions are optional.']; }
      return [];
    };
    const syncSteps = () => {
      const steps = visibleSteps(); const keys = steps.map((s) => s.dataset.rgStep);
      // Steps indicator: completed, current and upcoming
      const inds = $$('[data-rg-ind]').filter((li) => !li.hidden);
      inds.forEach((li, i) => {
        const key = li.dataset.rgInd; const sec = secOf(key);
        const isCurrent = key === stepState.current;
        const done = !isCurrent && stepState.visited.has(key) && sec.classList.contains('is-complete');
        const link = $('.hk-steps-ind__link', li);
        if (isCurrent) link.setAttribute('aria-current', 'step'); else link.removeAttribute('aria-current');
        li.classList.toggle('is-complete', done);
        $('.hk-steps-ind__mark', li).innerHTML = done ? icon('check') : String(i + 1);
        $('[data-rg-ind-state]', li).textContent = done ? ' (completed)' : '';
        if (isCurrent) $('[data-rg-ind-status]').textContent = `Step ${i + 1} of ${inds.length}: ${stepLabel(key)}`;
      });
      // Sections
      steps.forEach((sec, i) => {
        const k = sec.dataset.rgStep; const final = sec.hasAttribute('data-rg-final');
        const isCur = k === stepState.current; const complete = sec.classList.contains('is-complete');
        if (complete) attention.delete(k);
        const fold = !isCur && !final;
        sec.classList.toggle('is-current', isCur);
        sec.classList.toggle('is-collapsed', fold);
        const num = $('.hk-ck-step__num', sec);
        if (num.textContent !== String(i + 1)) num.textContent = String(i + 1); // D-431: the number stays; the state text says Complete
        const mode = final ? '' : complete && stepState.visited.has(k) ? 'complete' : attention.has(k) ? 'attention' : !isCur && stepState.visited.has(k) ? 'incomplete' : '';
        const st = $('[data-rg-state]', sec);
        if (st.dataset.mode !== mode) {
          st.dataset.mode = mode;
          st.className = `hk-ck-step__state${mode ? ` is-${mode}` : ''}`;
          st.innerHTML = mode === 'complete' ? `${icon('check_circle')}Complete` : mode === 'attention' ? `${icon('error')}Needs attention` : mode === 'incomplete' ? `${icon('radio_button_unchecked')}Incomplete` : '';
        }
        const sum = $('[data-rg-summary]', sec);
        if (sum) {
          sum.hidden = !fold;
          if (fold) {
            const started = stepState.visited.has(k);
            // Incomplete: "Not completed" leads, then whatever was entered; untouched: "Not started"
            const lines = started || complete ? summaryLines(k).filter(Boolean) : [];
            const lead = complete ? [] : [started ? 'Not completed' : 'Not started'];
            $('[data-rg-summary-text]', sum).innerHTML = [...lead, ...(started || complete ? lines : [])].map((t) => `<p>${esc(t)}</p>`).join('');
            $('[data-rg-edit-label]', sum).textContent = 'Edit';
          }
        }
        const next = $('[data-rg-next]', sec);
        if (next) { const nk = keys[i + 1]; next.textContent = nk ? `Continue to ${stepLabel(nk).toLowerCase()}` : 'Continue'; }
      });
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Open a section; scroll to its heading (and focus it, or a field) when asked
    const openStep = (key, { scroll = false, focus = '' } = {}) => {
      const prev = stepState.current;
      stepState.current = key; stepState.visited.add(key);
      if (prev !== key) stepState.visited.add(prev);
      syncSteps();
      const sec = secOf(key);
      if (scroll) sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (focus === 'title') { const t = $('.hk-ck-step__title', sec); t.tabIndex = -1; t.focus({ preventScroll: true }); }
      if (focus === 'field') { const f = $$('input, select, textarea', sec).find((x) => !x.disabled && x.offsetParent !== null); if (f) f.focus({ preventScroll: scroll }); }
    };

    /* Visibility, numbering, review ----------------------------------------- */
    const contactNames = () => $$('[data-rg-contact-name]', form).map((f) => f.value.trim()).filter(Boolean);
    function refresh() {
      const t = type();
      // 1. Account-type blocks, then field-driven blocks (outer elements first, so nested conditions read visible values)
      $$('[data-rg-types]').forEach((el) => { el.hidden = !el.dataset.rgTypes.split(' ').includes(t); });
      $$('[data-rg-when]', form).forEach((el) => { el.hidden = !test(el, el.dataset.rgWhen); });
      // 2. Fields inside hidden blocks are disabled, so validation and submission skip them
      $$('input, select, textarea', form).forEach((f) => { f.disabled = !!f.closest('[hidden]'); });
      // 3. Section numbers follow the visible sections
      if (!visibleSteps().some((s) => s.dataset.rgStep === stepState.current)) stepState.current = 'type';
      // 4. Contact pickers (decision-maker, marketing contact) list the contacts entered
      const names = contactNames();
      $$('[data-rg-contacts]', form).forEach((s) => {
        const cur = s.value; const add = s.hasAttribute('data-rg-contacts-new');
        s.innerHTML = `<option value="">${names.length ? 'Choose a contact' : add ? 'Choose or add a contact' : 'Add a contact first'}</option>${names.map((n) => `<option${n === cur ? ' selected' : ''}>${esc(n)}</option>`).join('')}${add ? `<option value="new"${cur === 'new' ? ' selected' : ''}>Add a new contact</option>` : ''}`;
      });
      // Marketing contacts (D-331): one checkbox per contact, rebuilt only when the names change
      $$('[data-rg-contact-checks]', form).forEach((fs) => {
        const list = $('[data-rg-checks-list]', fs); const k = names.join('\u0001');
        if (list.dataset.k !== k) {
          const on = new Set($$('input:checked', list).map((i) => i.value)); list.dataset.k = k;
          list.innerHTML = [...new Set(names)].map((n) => `<label class="hk-check"><input type="checkbox" name="marketingContacts" value="${esc(n)}"${on.has(n) ? ' checked' : ''}${fs.closest('[hidden]') ? ' disabled' : ''}><span>${esc(n)}</span></label>`).join('');
        }
        $('[data-rg-checks-empty]', fs).hidden = names.length > 0;
      });
      // 5. Review
      const firstContact = $('[data-rg-repeat="contacts"] [data-rg-list] > li');
      const cv = (sel) => (firstContact ? ($(sel, firstContact)?.value || '').trim() : '');
      const invoice = invoiceText();
      const delivCount = $$('[data-rg-repeat="delivery"] [data-rg-list] > li').length;
      const files = ['tradeLicence', 'vatCertificate', 'attachments'].map((n) => form.elements[n]).filter((f) => f && !f.disabled).reduce((a, f) => a + f.files.length, 0);
      const biz = t === 'reseller' || t === 'corporate';
      const rows = biz ? [
        ['Account type', TYPE[t], '#rg-type', false],
        ['Company', [v('legalName'), v('licenceNumber') && `Licence ${v('licenceNumber')}`].filter(Boolean).join(' · '), '#rg-company', !v('legalName')],
        ['Main contact', [cv('[data-rg-contact-name]'), cv('input[type="email"]'), cv('input[type="tel"]')].filter(Boolean).join(' · '), '#rg-contacts', !cv('[data-rg-contact-name]')],
        ['Invoice address', invoice, '#rg-address', !v('invBuilding')],
        ['Delivery', v('sameDelivery') === 'on' ? 'To the invoice address' : `${delivCount} delivery ${delivCount === 1 ? 'address' : 'addresses'}`, '#rg-address', false],
        ['Documents', files ? `${files} ${files === 1 ? 'file' : 'files'} attached` : '', '#rg-docs', !files],
      ] : [
        ['Account type', TYPE[t] || '', '#rg-type', t === 'none'],
        ['Name', [v('fullName'), v('designation')].filter(Boolean).join(', '), '#rg-you', !v('fullName')],
        ['Contact', [v('email'), v('mobile')].filter(Boolean).join(' · '), '#rg-you', !v('email')],
        ['Address', invoice, '#rg-address', !v('invBuilding')],
      ];
      $('[data-rg-review]').innerHTML = rows.map(([dt, dd, href]) => `<div><dt>${dt}</dt>${dd ? `<dd>${esc(dd)}</dd>` : `<dd class="is-missing">${icon('error')}Not completed</dd>`}<a href="${href}" data-rg-change>Edit<span class="sr-only"> ${dt.toLowerCase()}</span></a></div>`).join('');
      // 6. Section completion
      visibleSteps().forEach((sec) => {
        const fs = $$('input, select, textarea', sec).filter((f) => !f.disabled);
        const req = fs.filter((f) => f.required && f.type !== 'radio');
        const radios = [...new Set(fs.filter((f) => f.type === 'radio' && f.required).map((f) => f.name))];
        const ok = req.every((f) => (f.type === 'file' ? f.files.length > 0 : f.checkValidity())) && radios.every((n) => form.querySelector(`input[name="${n}"]:checked`))
          && fs.filter((f) => !f.required && f.value && f.type !== 'radio' && f.type !== 'checkbox' && f.type !== 'file').every((f) => f.checkValidity());
        sec.classList.toggle('is-complete', !sec.hasAttribute('data-rg-final') && ok);
      });
      syncSteps();
    }

    // Preselect the account type from the link (register.html?type=reseller)
    const want = new URLSearchParams(location.search).get('type');
    if (want && TYPE[want]) { const r = form.querySelector(`input[name="accountType"][value="${want}"]`); if (r) r.checked = true; }

    // Delivery map pin (D-331): the current location becomes a Google Maps link
    form.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-rg-locate]'); if (!btn) return;
      const scope = btn.closest('[data-rg-scope]'); const map = $('input[name^="deliveryMap"]', scope); const msg = $('[data-rg-locate-msg]', scope);
      if (!navigator.geolocation) { msg.textContent = 'Your browser can’t share a location. Paste a Google Maps link instead.'; return; }
      btn.disabled = true; msg.textContent = 'Finding your location…';
      navigator.geolocation.getCurrentPosition((p) => {
        map.value = `https://www.google.com/maps?q=${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`;
        map.dispatchEvent(new Event('input', { bubbles: true }));
        msg.textContent = 'Location pinned. The map link is filled in.'; btn.disabled = false;
      }, () => { msg.textContent = 'We couldn’t get your location. Paste a Google Maps link instead.'; btn.disabled = false; }, { timeout: 10000 });
    });

    initRepeats();
    form.addEventListener('change', refresh);
    form.addEventListener('input', (e) => { if (e.target.matches('input:not([type="file"]), textarea')) refresh(); });
    refresh();

    // A type chosen from the link (?type=reseller) opens the next section
    if (want && TYPE[want]) { const keys = visibleSteps().map((x) => x.dataset.rgStep); openStep(keys[1]); }

    form.addEventListener('click', (e) => {
      // Continue: a complete section folds and the next opens; an incomplete one shows its messages
      const next = e.target.closest('[data-rg-next]');
      if (next) {
        const sec = next.closest('[data-rg-step]'); const k = sec.dataset.rgStep;
        refresh();
        if (sec.classList.contains('is-complete')) {
          const keys = visibleSteps().map((x) => x.dataset.rgStep);
          openStep(keys[keys.indexOf(k) + 1], { scroll: true, focus: 'title' });
        } else {
          attention.add(k); stepState.visited.add(k); syncSteps();
          const bad = HK.checkFields(sec); if (bad[0]) bad[0].focus();
        }
        return;
      }
      const ed = e.target.closest('[data-rg-edit]');
      if (ed) { openStep(ed.closest('[data-rg-step]').dataset.rgStep, { scroll: true, focus: 'field' }); return; }
      const ch = e.target.closest('[data-rg-change]');
      if (ch) { const target = $(ch.getAttribute('href')); if (target) { e.preventDefault(); openStep(target.dataset.rgStep, { scroll: true, focus: 'field' }); } }
    });
    $$('[data-rg-ind] .hk-steps-ind__link').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); openStep(a.closest('[data-rg-ind]').dataset.rgInd, { scroll: true, focus: 'title' }); }));
    // Error summary links: open the field's section before the shared handler focuses it
    form.addEventListener('click', (e) => {
      const a = e.target.closest('[data-hk-form-summary] a[href^="#"]'); if (!a) return;
      const f = document.getElementById(a.getAttribute('href').slice(1)); const sec = f && f.closest('[data-rg-step]');
      if (sec) openStep(sec.dataset.rgStep);
    }, true);
    // Failed submit: every section with an invalid field needs attention; the first one opens on that field
    form.addEventListener('submit', () => setTimeout(() => {
      const bad = $$('input, select, textarea', form).filter((f) => !f.disabled && f.getAttribute('aria-invalid') === 'true');
      if (!bad.length) return;
      bad.forEach((f) => { const sec = f.closest('[data-rg-step]'); if (sec) { attention.add(sec.dataset.rgStep); stepState.visited.add(sec.dataset.rgStep); } });
      const sec = bad[0].closest('[data-rg-step]');
      if (sec && !sec.hasAttribute('data-rg-final')) openStep(sec.dataset.rgStep); else syncSteps();
      bad[0].scrollIntoView({ behavior: 'auto', block: 'center' }); bad[0].focus({ preventScroll: true });
    }));

    $('[data-rg-assist]').innerHTML = HK.assistHTML({ pose: 'mrs-portrait', title: 'Need help registering?', text: 'Our team can help with the documents and the right account type.', message: 'Hello HAK Plus, I have a question about registering an account.' });

    form.addEventListener('hk:valid', () => {
      const t = type();
      const done = $('[data-rg-done]');
      // D-502: application received. Every new account waits for HAK's approval before the first sign-in (BRD 11.0 WEB-005)
      const box = document.createElement('div'); box.className = 'hk-empty'; box.style.marginBlockStart = 'var(--hk-space-6)'; box.setAttribute('role', 'status'); box.tabIndex = -1;
      box.innerHTML = `${HK.giftmateHTML('mrs-portrait', 'empty', { cls: 'hk-empty__giftmate' })}<h2 class="hk-empty__title">Application received</h2>
        <p class="hk-empty__text">Your ${t === 'personal' ? 'personal' : t} account is waiting for approval. ${t === 'personal' ? 'We email you a link to set your password as soon as it is approved.' : `Our team checks your company details and documents. When your account is approved we email you a link to set your password, and your ${t} prices are switched on.`} You can keep shopping as a guest in the meantime.</p>
        <div class="hk-empty__actions"><a class="hk-btn" href="products.html">Browse products</a><a class="hk-btn hk-btn--secondary" href="contact.html">Contact us</a></div>`;
      const page = form.closest('.hk-flow') || form.parentElement;
      [...page.children].forEach((el) => { if (!el.matches('.hk-breadcrumb')) el.hidden = true; });
      page.append(box); box.focus(); window.scrollTo({ top: 0 });
      if (done) done.innerHTML = '';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { initLogin(); initRegister(); });
  else { initLogin(); initRegister(); }
})();
