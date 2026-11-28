/* Junior Clips — site interactions (no dependencies) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  document.documentElement.classList.remove('no-js');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header shadow on scroll ---------- */
  const header = $('.site-header');
  const mobileBar = $('.mobile-bar');
  const onScroll = () => {
    const y = scrollY;
    header?.classList.toggle('is-scrolled', y > 8);
    mobileBar?.classList.toggle('is-visible', y > 480);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  // Overlay below 1021px: focus moves into the menu, everything behind it is
  // inert, Tab cycles between the close button and the menu, Escape closes and
  // returns focus to the button. Growing to desktop width closes it cleanly.
  const toggle = $('.menu-toggle');
  const nav = $('#site-nav');
  const mobileMQ = matchMedia('(max-width: 1020px)');
  const behind = () => [$('.skip-link'), $('main'), $('.site-footer'), $('.mobile-bar'), $('.brand'), $('.header-phone'), $('.header-cta .btn')].filter(Boolean);
  // DOM order: the menu items come first, then the close button.
  const menuFocusables = () => [...$$('a[href], button:not([disabled])', nav).filter((el) => el.offsetParent !== null), toggle];
  const setMenu = (open, { restoreFocus = false } = {}) => {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    behind().forEach((el) => { el.inert = open; });
    if (open) requestAnimationFrame(() => $('a[href]', nav)?.focus());
    else if (restoreFocus) toggle.focus();
  };
  window.__jcCloseMenu = () => setMenu(false); // used by the booking ticket
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    setMenu(open, { restoreFocus: !open });
  });
  nav?.addEventListener('click', (e) => { if (e.target.closest('a') && mobileMQ.matches) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !nav?.classList.contains('is-open')) return;
    const f = menuFocusables();
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i === f.length - 1 || i === -1)) { e.preventDefault(); f[0].focus(); }
  });
  mobileMQ.addEventListener?.('change', (e) => { if (!e.matches && nav?.classList.contains('is-open')) setMenu(false); });

  /* ---------- Dropdown ---------- */
  $$('.nav-drop').forEach((drop) => {
    const btn = $('.nav-drop-btn', drop);
    const menu = $('.nav-drop-menu', drop);
    const set = (open) => { btn.setAttribute('aria-expanded', open); menu.classList.toggle('is-open', open); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); set(btn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('click', (e) => { if (!drop.contains(e.target)) set(false); });
    drop.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || btn.getAttribute('aria-expanded') !== 'true') return;
      e.stopPropagation(); // close only the dropdown; a second Escape closes the mobile menu
      set(false); btn.focus();
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !nav?.classList.contains('is-open')) return;
    setMenu(false, { restoreFocus: true });
  });

  /* ---------- Opening hours (America/Los_Angeles) ---------- */
  // Mon–Sat 10:00–20:00, Sun 11:00–19:00 (from the official FAQ)
  const HOURS = { 0: [11, 19], 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [10, 20] };
  const fmt = (h) => `${((h + 11) % 12) + 1}${h < 12 ? 'am' : 'pm'}`;
  const laNow = () => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day, mins: +get('hour') * 60 + +get('minute') };
  };
  const { day, mins } = laNow();
  const [o, c] = HOURS[day];
  const isOpen = mins >= o * 60 && mins < c * 60;
  $$('[data-status]').forEach((el) => {
    const text = $('.status-text', el);
    let msg;
    if (isOpen) msg = `Open now · until ${fmt(c)} today`;
    else if (mins < o * 60) msg = `Opens today at ${fmt(o)}`;
    else { const n = HOURS[(day + 1) % 7]; msg = `Closed now · opens tomorrow ${fmt(n[0])}`; }
    el.classList.toggle('is-open', isOpen);
    if (text) text.textContent = msg;
  });
  $$('.hours tr[data-day]').forEach((tr) => {
    const days = tr.dataset.day.split(',').map(Number);
    if (days.includes(day)) tr.classList.add('is-today');
  });

  /* ---------- Tabs (services) ---------- */
  $$('[data-tabs]').forEach((wrap) => {
    const tabs = $$('[role="tab"]', wrap);
    const pill = $('.tab-pill', wrap);
    const list = $('[role="tablist"]', wrap);
    const movePill = (t) => { if (!pill) return; pill.style.width = `${t.offsetWidth}px`; pill.style.transform = `translateX(${t.offsetLeft - 6}px)`; };
    const select = (t, focus) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', on);
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      list.classList.toggle('is-pink', t.dataset.accent === 'pink');
      movePill(t);
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    const init = () => movePill(tabs.find((t) => t.getAttribute('aria-selected') === 'true'));
    init();
    addEventListener('resize', init);
    document.fonts?.ready.then(init);
  });

  /* ---------- Accordion ---------- */
  $$('.acc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.acc-item');
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open);
      $('.acc-panel', item).setAttribute('aria-hidden', !open);
    });
  });

  /* ---------- Team carousel ---------- */
  $$('[data-carousel]').forEach((root) => {
    const track = $('.team-track', root);
    const prev = $('[data-prev]', root);
    const next = $('[data-next]', root);
    const step = () => track.querySelector('.stylist').getBoundingClientRect().width + 20;
    const update = () => {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    track.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  });

  /* ---------- Map: load on demand (faster first paint, no tracking until asked) ---------- */
  $$('[data-map]').forEach((card) => {
    const btn = $('button', card);
    const load = () => {
      const f = document.createElement('iframe');
      f.src = card.dataset.map;
      f.title = 'Map showing Junior Clips inside Plaza Bonita Mall, National City';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.allowFullscreen = true;
      card.replaceChildren(f);
    };
    btn?.addEventListener('click', load);
  });

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-in'));

  /* ---------- TOC active state ---------- */
  const tocLinks = $$('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(tocLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { tocLinks.forEach((a) => a.classList.remove('is-active')); map.get(en.target.id)?.classList.add('is-active'); }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- Forms: validation + POST delivery ----------
     Each form POSTs (never GET, so nothing personal lands in a URL) to its
     `action`. On Netlify that is Netlify Forms: the form is detected at deploy
     time (data-netlify + form-name) and notifications are set up in the Netlify
     dashboard, so no address or key lives in this file. To use another
     provider, change the form's `action` (and drop the data-netlify attributes).
     Without JavaScript the browser does the same POST and the host shows
     /thanks.html. Success is only shown after the endpoint answers 2xx. */
  const CONTACT = { email: 'wecare@juniorclips.com', tel: '+16197969968', telLabel: '(619) 796-9968' };
  const TIMEOUT_MS = 15000;
  const messages = {
    valueMissing: 'This field is required.',
    typeMismatch: 'Please enter a valid email address.',
    patternMismatch: 'Please use numbers and phone characters only.',
    tooLong: 'This is a little too long. Please shorten it.',
    radio: 'Please choose one option.',
    consent: 'Please agree to the privacy notice to continue.',
  };
  const errFor = (el) => document.getElementById(el.getAttribute('aria-describedby')?.split(' ')[0] || '');
  const setInvalid = (els, msg, errEl) => {
    els.forEach((el) => (msg ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid')));
    errEl?.closest('.field')?.classList.toggle('has-error', !!msg);
    if (errEl) errEl.textContent = msg;
    return !msg;
  };
  const validateInput = (input) => {
    const v = input.validity;
    let msg = '';
    if (!v.valid) {
      msg = v.valueMissing ? messages.valueMissing
        : v.typeMismatch ? messages.typeMismatch
        : v.patternMismatch ? (input.dataset.msg || messages.patternMismatch)
        : v.tooLong ? messages.tooLong
        : input.validationMessage;
    }
    return setInvalid([input], msg, errFor(input));
  };
  const validateRadios = (fs) => {
    const radios = $$('input[type="radio"]', fs);
    return setInvalid(radios, radios.some((r) => r.checked) ? '' : messages.radio, errFor(fs));
  };
  const validateCheckbox = (cb) => setInvalid([cb], cb.checked ? '' : messages.consent, errFor(cb));
  // Every check in DOM order, so the first error is the first thing on screen.
  const checks = (form) => $$('input, select, textarea, fieldset[data-required]', form)
    .filter((el) => !el.closest('.hp') && el.type !== 'hidden' && !(el.type === 'radio'))
    .map((el) => el.tagName === 'FIELDSET' ? { el, focus: () => $('input', el), label: el.dataset.label || $('legend', el).textContent, run: () => validateRadios(el) }
      : el.type === 'checkbox' ? { el, focus: () => el, label: 'Privacy notice', run: () => validateCheckbox(el) }
      : { el, focus: () => el, label: $(`label[for="${el.id}"]`, form)?.childNodes[0].textContent.trim() || el.name, run: () => validateInput(el) });

  const alertBox = (form, html) => {
    const box = $('[data-form-alert]', form);
    if (!box) return;
    box.innerHTML = html || '';
    box.hidden = !html;
  };
  const direct = `<a href="tel:${CONTACT.tel}">call ${CONTACT.telLabel}</a> or <a href="mailto:${CONTACT.email}">email ${CONTACT.email}</a>`;
  const FAIL = {
    network: `<p><b>We couldn’t reach our message service.</b> Nothing was sent, and everything you typed is still here. Check your internet connection and press the button again, or ${direct}.</p>`,
    timeout: `<p><b>This is taking longer than expected.</b> Your message may still have gone through, so to avoid sending it twice, please ${direct} to check. Everything you typed is still here.</p>`,
    server: `<p><b>Our message service is having trouble right now.</b> Everything you typed is still here. Please try again in a few minutes, or ${direct}.</p>`,
    rejected: `<p><b>Our message service didn’t accept this message.</b> Everything you typed is still here. Please check your details and try again, or ${direct}.</p>`,
  };

  $$('form[data-form]').forEach((form) => {
    form.noValidate = true; // we show our own messages; without JS the browser's native checks still run
    const btn = $('button[type="submit"]', form);
    const status = $('[data-form-status]', form);
    const success = $('[data-form-success]', form.parentElement);
    let sending = false;
    let sent = false;

    $$('input, select, textarea', form).forEach((i) => {
      if (i.closest('.hp') || i.type === 'hidden') return;
      const run = () => (i.type === 'radio' ? validateRadios(i.closest('fieldset')) : i.type === 'checkbox' ? validateCheckbox(i) : validateInput(i));
      i.addEventListener('blur', () => { if (i.type !== 'radio' && i.type !== 'checkbox' && i.value) run(); });
      i.addEventListener(i.type === 'radio' || i.type === 'checkbox' ? 'change' : 'input', () => { if (i.getAttribute('aria-invalid') === 'true' || i.closest('.has-error')) run(); });
    });

    const setBusy = (on) => {
      sending = on;
      form.setAttribute('aria-busy', on);
      btn.disabled = on;
      btn.firstChild.textContent = on ? 'Sending… ' : `${btn.dataset.label} `;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending || sent) return; // no double submits
      alertBox(form, '');
      const list = checks(form);
      const bad = list.filter((c) => !c.run());
      if (bad.length) {
        bad[0].focus()?.focus();
        status.textContent = '';
        await new Promise((r) => setTimeout(r, 60)); // re-announce even if the text repeats
        status.textContent = `Please fix ${bad.length === 1 ? '1 field' : `${bad.length} fields`}: ${bad.map((c) => c.label.replace(/\s+/g, ' ').trim()).join(', ')}.`;
        return;
      }
      setBusy(true);
      status.textContent = 'Sending…';
      const ctrl = new AbortController();
      const timer = setTimeout(() => { timedOut = true; ctrl.abort(); }, TIMEOUT_MS);
      let res;
      let timedOut = false;
      try {
        res = await fetch(form.getAttribute('action') || location.pathname, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json, text/html;q=0.9' },
          body: new URLSearchParams(new FormData(form)).toString(),
          signal: ctrl.signal,
          credentials: 'same-origin',
          redirect: 'follow',
        });
      } catch {
        res = null;
      } finally {
        clearTimeout(timer);
      }
      if (res && res.ok) {
        sent = true;
        form.hidden = true;
        if (success) { success.hidden = false; success.focus(); }
        status.textContent = '';
        return;
      }
      setBusy(false);
      const kind = !res ? (timedOut ? 'timeout' : 'network') : res.status >= 500 ? 'server' : 'rejected';
      status.textContent = '';
      alertBox(form, FAIL[kind]);
    });
  });

  /* ---------- Year ---------- */
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
})();
