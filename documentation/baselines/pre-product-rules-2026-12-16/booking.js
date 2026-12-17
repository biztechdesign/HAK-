/* ==========================================================================
   HAK Plus — Book a meeting (v1.0.0, client requirement 15 Dec 2026; BRD 11.1 WEB-119)
   One component for the Contact us panel and the "Book an online meeting" popup:
     <div data-hk-booking></div>
   1. meeting type  2. a free date and time  3. name, company, email, mobile
   then a confirmation that can be rescheduled or cancelled. The links in the
   confirmation email open contact.html?booking=<reference>#meeting.

   PROTOTYPE: CALENDAR below stands in for HAK's calendar (Odoo Appointments).
   Its free times are made up, nothing is booked and no email is sent. To go live,
   replace its four functions with the real calendar; the screens stay as they are.
   Review: ?simulate=slots-error | no-slots | slot-taken
   ========================================================================== */
(function () {
  'use strict';
  const HK = window.HK; if (!HK) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const params = new URLSearchParams(location.search);
  const SIM = params.get('simulate') || '';

  const TYPES = {
    online: { label: 'Online meeting', mins: 30, text: 'A video call with our sales team.', where: 'Video call. The link is in your confirmation email.' },
    hq: { label: 'Visit HQ', mins: 60, text: 'Industrial Area 17, Sharjah.', where: 'Warehouse 1, 2, 3, Wadi Al Rafesa St, Industrial Area 17, Sharjah' },
    city: { label: 'Visit City Centre', mins: 60, text: 'Our City Centre showroom.', where: 'City Centre showroom. The address is in your confirmation email.' },
  };
  const OPEN = 9 * 60; const CLOSE = 18 * 60;  // site working hours, 9 AM to 6 PM
  const WORKDAYS = [1, 2, 3, 4, 5];            // PROTOTYPE: Monday to Friday, until HAK confirms its meeting days
  const NOTICE = 120;                          // PROTOTYPE: minutes of notice before a meeting
  const WEEKS = 5;                             // how far ahead a meeting can be booked

  /* Dates are plain UAE dates (YYYY-MM-DD) and minutes after midnight, so the visitor's own time zone never shifts a slot */
  const uaeNow = () => { const d = new Date(Date.now() + 4 * 36e5); return { date: d.toISOString().slice(0, 10), mins: d.getUTCHours() * 60 + d.getUTCMinutes() }; };
  const utc = (iso) => new Date(`${iso}T00:00:00Z`);
  const addDays = (iso, n) => { const d = utc(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const fmt = (iso, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(utc(iso));
  const longDate = (iso) => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const clock = (m) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
  const span = (b) => `${clock(b.time)} to ${clock(b.time + TYPES[b.type].mins)}`;
  // Week 0 starts on this week's Monday (next week's at the weekend)
  const weekStart = (w) => { const t = uaeNow().date; const d = utc(t).getUTCDay(); return addDays(t, (d === 0 ? 1 : d === 6 ? 2 : 1 - d) + w * 7); };

  const KEY = 'hk-bookings-v1';
  const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const store = (l) => { try { sessionStorage.setItem(KEY, JSON.stringify(l)); } catch (e) { /* storage unavailable */ } };

  /* ---------------------------------------------------------- Stand-in for HAK's calendar (PROTOTYPE) */
  let simTaken = SIM === 'slot-taken'; let simError = SIM === 'slots-error';
  const later = (fn) => new Promise((ok, no) => setTimeout(() => { try { ok(fn()); } catch (e) { no(e); } }, 450));
  const busy = (type, date, time) => { let h = 7; for (const c of `${type}${date}${time}`) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 100 < 45; };
  function freeOn(type, date, skipId) {
    if (!WORKDAYS.includes(utc(date).getUTCDay())) return [];
    const now = uaeNow(); const len = TYPES[type].mins; const out = [];
    if (date < now.date || (SIM === 'no-slots' && date < addDays(now.date, 14))) return [];
    const mine = load().filter((b) => b.status === 'booked' && b.id !== skipId && b.date === date);
    for (let t = OPEN; t + len <= CLOSE; t += len) {
      if (date === now.date && t < now.mins + NOTICE) continue;
      if (busy(type, date, t) || mine.some((b) => t < b.time + TYPES[b.type].mins && b.time < t + len)) continue;
      out.push(t);
    }
    return out;
  }
  const CALENDAR = {
    // The free times of one week: [{ date, times: [minutes] }]
    week: (type, w, skipId) => later(() => {
      if (simError) { simError = false; throw new Error('calendar'); }
      return [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(weekStart(w), i)).filter((d) => WORKDAYS.includes(utc(d).getUTCDay())).map((date) => ({ date, times: freeOn(type, date, skipId) }));
    }),
    // The first week from week w on that has a free time
    nextFree: (type, w, skipId) => { for (let i = w; i < WEEKS; i++) for (let d = 0; d < 7; d++) { const date = addDays(weekStart(i), d); const times = freeOn(type, date, skipId); if (times.length) return { week: i, date, time: times[0] }; } return null; },
    // Books, or moves an existing booking. The calendar checks again that the time is still free.
    save: (b) => later(() => {
      if (simTaken || !freeOn(b.type, b.date, b.id).includes(b.time)) { simTaken = false; const e = new Error('taken'); e.taken = true; throw e; }
      const all = load(); const rec = { ...b, id: b.id || `MT${String(Date.now()).slice(-6)}`, status: 'booked' };
      store([...all.filter((x) => x.id !== rec.id), rec]); return rec;
    }),
    cancel: (id) => later(() => { const all = load(); const rec = all.find((x) => x.id === id); rec.status = 'cancelled'; store(all); return rec; }),
  };

  /* ---------------------------------------------------------- Component */
  let seq = 0;
  function mount(host) {
    if (host.dataset.hkBookingOn) return; host.dataset.hkBookingOn = '1';
    const id = `bk${++seq}`;
    const st = { type: 'online', week: 0, days: null, date: '', time: null, moving: null, req: 0 };
    const details = {};

    const typeHTML = (k) => { const t = TYPES[k]; return `<label class="hk-book__type"><input type="radio" name="${id}-type" value="${k}"${k === st.type ? ' checked' : ''}><span class="hk-book__type-body"><span class="hk-book__type-title">${t.label}</span><span class="hk-book__type-mins">${t.mins} minutes</span><span class="hk-book__type-text">${esc(t.text)}</span></span></label>`; };
    const field = (name, label, attrs, more = '') => `<div class="hk-field hk-field--float"><input class="hk-input" id="${id}-${name}" name="${name}" required placeholder=" " value="${esc(details[name] || '')}" ${attrs}><label class="hk-label" for="${id}-${name}">${label}<span class="hk-label__req" aria-hidden="true">*</span><span class="sr-only"> (required)</span></label>${more}</div>`;

    function formView() {
      const m = st.moving;
      host.innerHTML = `<form class="hk-book" novalidate aria-label="${m ? 'Reschedule your meeting' : 'Book a meeting'}">
        ${m ? `<div class="hk-alert hk-alert--info">${icon('event_repeat')}<div class="hk-alert__body"><p class="hk-alert__title">Choose a new time</p><p>Your current booking: ${TYPES[m.type].label}, ${longDate(m.date)}, ${span(m)}. It stays booked until you confirm the new time.</p></div></div>`
          : `<fieldset class="hk-book__step"><legend class="hk-book__title">1. Choose your meeting type</legend><div class="hk-book__types">${Object.keys(TYPES).map(typeHTML).join('')}</div></fieldset>`}
        <section class="hk-book__step" aria-labelledby="${id}-when">
          <div class="hk-book__head"><h4 class="hk-book__title" id="${id}-when">${m ? '' : '2. '}Choose a free time</h4>
            <div class="hk-book__nav"><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-btn--sm" data-bk-week="-1" aria-label="Previous week">${icon('chevron_left', 'icon-dir')}</button><span class="hk-book__week" data-bk-range></span><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-btn--sm" data-bk-week="1" aria-label="Next week">${icon('chevron_right', 'icon-dir')}</button></div></div>
          <div data-bk-when data-proto></div>
          <p class="sr-only" role="status" data-bk-live></p>
        </section>
        ${m ? '' : `<fieldset class="hk-book__step"><legend class="hk-book__title">3. Your details</legend>
          <div class="hk-form-grid">
            ${field('name', 'Full name', 'autocomplete="name" data-hk-name="your full name"')}
            ${field('company', 'Company', 'autocomplete="organization" data-hk-name="your company name"')}
            ${field('email', 'Email', 'type="email" autocomplete="email" inputmode="email" data-hk-name="your email"')}
            ${field('mobile', 'Mobile number', 'type="tel" autocomplete="tel" inputmode="tel" dir="ltr" pattern="^\\+?[0-9][0-9\\s\\-]{6,17}$" data-hk-name="your mobile number" data-hk-pattern-msg="Enter a mobile number with 7–15 digits."')}
          </div></fieldset>`}
        <div class="hk-book__foot">
          <p class="hk-book__sum" data-bk-sum></p>
          <div class="hk-alert hk-alert--error" role="alert" data-bk-error hidden></div>
          <div class="hk-book__acts"><button type="submit" class="hk-btn hk-btn--lg"><span>${m ? 'Confirm new time' : 'Confirm booking'}</span></button>${m ? '<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-bk-keep>Keep my current time</button>' : ''}</div>
          ${m ? '' : '<p class="hk-book__note">We use your details only to arrange this meeting. Read our <a class="hk-link" href="#" data-route="privacy-policy">privacy policy</a>.</p>'}
        </div></form>`;
      HK.init(host);
      loadWeek();
    }

    const live = (t) => { const el = $('[data-bk-live]', host); if (el) el.textContent = t; };
    function sum() {
      const el = $('[data-bk-sum]', host); const t = TYPES[st.type];
      el.innerHTML = st.time == null ? `${t.label}, ${t.mins} minutes. <span>Choose a date and time above.</span>` : `<strong>${t.label}</strong>, ${longDate(st.date)}, <bdi dir="ltr">${span(st)}</bdi> <span>(UAE time)</span>`;
    }
    function loadWeek(focusSel) {
      const req = ++st.req; const box = $('[data-bk-when]', host);
      const a = weekStart(st.week);
      $('[data-bk-range]', host).textContent = `${fmt(a, { day: 'numeric', month: 'short' })} to ${fmt(addDays(a, 4), { day: 'numeric', month: 'short' })}`;
      $('[data-bk-week="-1"]', host).disabled = st.week === 0; $('[data-bk-week="1"]', host).disabled = st.week >= WEEKS - 1;
      box.setAttribute('aria-busy', 'true');
      box.innerHTML = `<div class="hk-book__skel" aria-hidden="true">${'<span class="hk-skeleton"></span>'.repeat(5)}</div>`;
      live('Loading free times'); st.days = null; sum();
      CALENDAR.week(st.type, st.week, st.moving && st.moving.id).then((days) => {
        if (req !== st.req || !host.contains(box)) return;
        st.days = days; box.setAttribute('aria-busy', 'false');
        const free = days.filter((d) => d.times.length);
        if (!free.some((d) => d.date === st.date)) { st.date = free.length ? free[0].date : ''; st.time = null; }
        if (st.time != null && !free.find((d) => d.date === st.date).times.includes(st.time)) st.time = null;
        whenView();
        live(free.length ? `${free.reduce((n, d) => n + d.times.length, 0)} free times this week.` : 'No free times this week.');
        if (focusSel) { const f = $(focusSel, host); if (f) f.focus(); }
      }, () => {
        if (req !== st.req) return;
        box.setAttribute('aria-busy', 'false'); live('');
        box.innerHTML = `<div class="hk-alert hk-alert--error" role="alert">${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">We can’t show the free times right now</p><p>Your details are still here. You can also call <a class="hk-link" href="tel:+971521294390" dir="ltr">+971 52 129 4390</a>.</p><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-bk-retry>Try again</button></div></div>`;
      });
    }
    function whenView() {
      const box = $('[data-bk-when]', host);
      const free = st.days.filter((d) => d.times.length);
      if (!free.length) {
        const nx = CALENDAR.nextFree(st.type, st.week + 1, st.moving && st.moving.id);
        box.innerHTML = `<div class="hk-book__none"><p><strong>No free times this week.</strong></p>${nx ? `<p>The earliest free time is ${longDate(nx.date)} at ${clock(nx.time)}.</p><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-bk-goto="${nx.week}" data-date="${nx.date}" data-time="${nx.time}">Choose this time</button>` : '<p>Please try another meeting type.</p>'}<p>No time that suits you? <a class="hk-link" href="contact.html">Send us a message</a>.</p></div>`;
        sum(); return;
      }
      box.innerHTML = `<div class="hk-book__days" role="radiogroup" aria-label="Date">${st.days.map((d) => `<label class="hk-book__day${d.times.length ? '' : ' is-full'}"><input type="radio" name="${id}-date" value="${d.date}"${d.date === st.date ? ' checked' : ''}${d.times.length ? '' : ' disabled'}><span class="hk-book__dow">${fmt(d.date, { weekday: 'short' })}</span><span class="hk-book__dnum">${fmt(d.date, { day: 'numeric' })}<span class="sr-only"> ${fmt(d.date, { month: 'long' })}</span></span><span class="hk-book__dfree">${d.times.length ? `${d.times.length} free` : d.date < uaeNow().date ? 'Past' : 'Full'}</span></label>`).join('')}</div>
        <p class="hk-book__for">${longDate(st.date)} <span>UAE time (GMT+4)</span></p>
        <div class="hk-book__times" role="radiogroup" aria-label="Start time on ${longDate(st.date)}">${st.days.find((d) => d.date === st.date).times.map((t) => `<label class="hk-book__time"><input type="radio" name="${id}-time" value="${t}"${t === st.time ? ' checked' : ''}><span dir="ltr">${clock(t)}</span></label>`).join('')}</div>
        <p class="hk-field-msg hk-field-msg--error" data-bk-time-error hidden>${icon('error')}<span>Choose a free time.</span></p>`;
      sum();
    }
    const fail = (html) => { const e = $('[data-bk-error]', host); e.innerHTML = `${icon('error')}<div class="hk-alert__body">${html}</div>`; e.hidden = false; };

    function doneView(b, moved) {
      const t = TYPES[b.type]; const off = b.status === 'cancelled';
      const manage = `contact.html?booking=${encodeURIComponent(b.id)}#meeting`;
      host.innerHTML = `<div class="hk-book hk-book--done" data-proto>
        <div class="hk-book__result"><span class="hk-book__badge${off ? ' is-off' : ''}" aria-hidden="true">${icon(off ? 'event_busy' : 'event_available')}</span>
          <div><h4 class="hk-h4" tabindex="-1" data-bk-done>${off ? 'Your meeting is cancelled' : moved ? 'Your meeting has moved' : 'Your meeting is booked'}</h4>
          <p>${off ? 'The time is free again. You can book another meeting whenever you need one.' : `The confirmation goes to <strong dir="ltr">${esc(b.email)}</strong>, with links to reschedule or cancel.`}</p></div></div>
        <dl class="hk-book__facts"><div><dt>Meeting</dt><dd>${t.label}, ${t.mins} minutes</dd></div><div><dt>Date and time</dt><dd>${longDate(b.date)}<br><bdi dir="ltr">${span(b)}</bdi> (UAE time)</dd></div><div><dt>Where</dt><dd>${esc(t.where)}</dd></div><div><dt>Name</dt><dd>${esc(b.name)}, ${esc(b.company)}</dd></div><div><dt>Reference</dt><dd><bdi dir="ltr">${esc(b.id)}</bdi></dd></div></dl>
        <div data-bk-acts class="hk-book__acts">${off ? '<button type="button" class="hk-btn" data-bk-new>Book another meeting</button>' : `<a class="hk-btn hk-btn--secondary" href="${manage}" data-bk-move>Reschedule</a><a class="hk-btn hk-btn--ghost" href="${manage}" data-bk-cancel>Cancel meeting</a>`}</div>
        <p class="hk-book__note">Prototype: HAK’s calendar is not connected yet, so ${off ? 'nothing was cancelled there' : 'no time is held'} and no email is sent.</p></div>`;
      $('[data-bk-done]', host).focus({ preventScroll: true });
      const body = host.closest('.hk-dialog__body');
      if (body) body.scrollTop = 0; else { const r = host.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight) host.scrollIntoView({ block: 'center' }); }
      st.current = b;
    }
    const restart = () => { Object.assign(st, { week: 0, date: '', time: null, moving: null, current: null }); formView(); };
    const keep = () => $$('input[name="name"], input[name="company"], input[name="email"], input[name="mobile"]', host).forEach((i) => { details[i.name] = i.value.trim(); });

    host.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === `${id}-type`) { st.type = t.value; st.time = null; loadWeek(); } else if (t.name === `${id}-date`) { st.date = t.value; st.time = null; whenView(); const d = $(`input[name="${id}-date"]:checked`, host); if (d) d.focus(); } else if (t.name === `${id}-time`) { st.time = Number(t.value); $('[data-bk-time-error]', host).hidden = true; $('[data-bk-error]', host).hidden = true; sum(); }
    });
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button, a'); if (!b || !host.contains(b)) return; const d = b.dataset;
      if (d.bkWeek) { st.week = Math.min(WEEKS - 1, Math.max(0, st.week + Number(d.bkWeek))); st.date = ''; st.time = null; loadWeek(); if (b.disabled) $(`[data-bk-week="${-Number(d.bkWeek)}"]`, host).focus(); } else if ('bkRetry' in d) loadWeek(`input[name="${id}-date"]:checked`);
      else if (d.bkGoto) { st.week = Number(d.bkGoto); st.date = d.date; st.time = Number(d.time); loadWeek(`input[name="${id}-time"]:checked`); } else if ('bkKeep' in d) { const m = st.moving; st.moving = null; doneView(m); } else if ('bkNew' in d) { restart(); const f = $('input', host); if (f) f.focus(); } else if ('bkMove' in d) {
        e.preventDefault(); const m = st.current; Object.assign(st, { moving: m, type: m.type, week: 0, date: '', time: null });
        formView(); const h = $(`#${id}-when`, host); h.tabIndex = -1; h.focus();
      } else if ('bkCancel' in d) {
        e.preventDefault();
        $('[data-bk-acts]', host).innerHTML = '<p class="hk-book__ask" tabindex="-1" data-bk-ask>Cancel this meeting?</p><button type="button" class="hk-btn hk-btn--danger" data-bk-yes>Yes, cancel it</button><button type="button" class="hk-btn hk-btn--secondary" data-bk-no>Keep it</button>';
        $('[data-bk-ask]', host).focus();
      } else if ('bkNo' in d) doneView(st.current);
      else if ('bkYes' in d) { HK.setLoading(b, true); CALENDAR.cancel(st.current.id).then((r) => doneView(r)); }
    });
    host.addEventListener('submit', (e) => {
      e.preventDefault(); const form = e.target; const btn = $('button[type="submit"]', form);
      if (btn.classList.contains('is-loading')) return;
      $('[data-bk-error]', host).hidden = true;
      const m = st.moving; const bad = m ? [] : HK.checkFields($('.hk-form-grid', form));
      if (st.time == null) {
        const te = $('[data-bk-time-error]', host); if (te) te.hidden = false;
        const first = $(`input[name="${id}-time"]`, host) || $('[data-bk-goto], [data-bk-retry]', host); if (first) first.focus(); return;
      }
      if (bad[0]) { bad[0].focus(); return; }
      if (!m) keep();
      HK.setLoading(btn, true);
      CALENDAR.save({ ...(m || details), type: st.type, date: st.date, time: st.time }).then((r) => { st.moving = null; doneView(r, !!m); }, (err) => {
        HK.setLoading(btn, false);
        if (err.taken) { fail('<p class="hk-alert__title">This time has just been taken</p><p>Choose another free time. Your details are still here.</p>'); st.time = null; loadWeek(); } else fail('<p class="hk-alert__title">Your meeting wasn’t booked</p><p>Your details are still here. Please try again.</p>');
      });
    });

    // From the confirmation email: contact.html?booking=MT123456#meeting
    const ref = host.hasAttribute('data-hk-booking-manage') && params.get('booking');
    if (ref) {
      const b = load().find((x) => x.id === ref);
      if (b) { st.current = b; doneView(b); } else { formView(); host.insertAdjacentHTML('afterbegin', `<div class="hk-alert hk-alert--warning" role="status" style="margin-block-end:var(--hk-space-5)">${icon('warning')}<div class="hk-alert__body"><p class="hk-alert__title">We could not find this booking</p><p>Book a new time below, or call <a class="hk-link" href="tel:+971521294390" dir="ltr">+971 52 129 4390</a>.</p></div></div>`); }
    } else formView();
    // A popup that is opened again after a finished booking starts fresh
    const dlg = host.closest('dialog');
    if (dlg) dlg.addEventListener('close', () => { if (st.current && !st.moving) setTimeout(restart, 300); });
  }

  /* A popup draws its form when it is first opened; the Contact us panel at once */
  const start = () => $$('[data-hk-booking]').forEach((h) => {
    const dlg = h.closest('dialog');
    if (!dlg) { mount(h); return; }
    const seen = () => { if (dlg.open) { obs.disconnect(); mount(h); } };
    const obs = new MutationObserver(seen); obs.observe(dlg, { attributes: true, attributeFilter: ['open'] }); seen();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}());
