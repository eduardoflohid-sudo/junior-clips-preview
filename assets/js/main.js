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
  const toggle = $('.menu-toggle');
  const nav = $('#site-nav');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

  /* ---------- Dropdown ---------- */
  $$('.nav-drop').forEach((drop) => {
    const btn = $('.nav-drop-btn', drop);
    const menu = $('.nav-drop-menu', drop);
    const set = (open) => { btn.setAttribute('aria-expanded', open); menu.classList.toggle('is-open', open); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); set(btn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('click', (e) => { if (!drop.contains(e.target)) set(false); });
    drop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { set(false); btn.focus(); } });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav?.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });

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

  /* ---------- Forms: validation + hand-off to email ----------
     The original site posts to WordPress. This static build validates input,
     then opens a pre-filled email to the salon so nothing is lost.
     Swap `deliver()` for the real endpoint (Formspree, Netlify Forms, etc.) at launch. */
  const EMAIL = 'wecare@juniorclips.com';
  const messages = {
    valueMissing: 'This field is required.',
    typeMismatch: 'Please enter a valid email address.',
    patternMismatch: 'Please use numbers and phone characters only.',
  };
  const validateField = (input) => {
    const field = input.closest('.field');
    if (!field) return true;
    const err = $('.field-error', field);
    const v = input.validity;
    let msg = '';
    if (!v.valid) msg = v.valueMissing ? messages.valueMissing : v.typeMismatch ? messages.typeMismatch : v.patternMismatch ? (input.dataset.msg || messages.patternMismatch) : input.validationMessage;
    field.classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', !!msg);
    if (err) err.textContent = msg;
    return !msg;
  };
  $$('form[data-form]').forEach((form) => {
    form.noValidate = true;
    $$('input, select, textarea', form).forEach((i) => {
      i.addEventListener('blur', () => { if (i.value) validateField(i); });
      i.addEventListener('input', () => { if (i.closest('.has-error')) validateField(i); });
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = $$('input, select, textarea', form).filter((i) => i.type !== 'hidden' && i.type !== 'checkbox' && i.type !== 'radio');
      let ok = fields.map(validateField).every(Boolean);
      // radio groups + required checkbox
      $$('fieldset[data-required]', form).forEach((fs) => {
        const checked = $('input:checked', fs);
        const err = $('.field-error', fs);
        fs.closest('.field').classList.toggle('has-error', !checked);
        if (err) err.textContent = checked ? '' : 'Please choose one option.';
        if (!checked) ok = false;
      });
      $$('input[type="checkbox"][required]', form).forEach((cb) => {
        const err = $('.field-error', cb.closest('.field'));
        if (err) err.textContent = cb.checked ? '' : 'Please accept to continue.';
        if (!cb.checked) ok = false;
      });
      if (!ok) { $('.has-error input, .has-error select, .has-error textarea', form)?.focus(); return; }

      const data = new FormData(form);
      const subject = form.dataset.subject || 'Website message';
      const body = [...data.entries()].map(([k, v]) => `${k}: ${v}`).join('\n');
      const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const success = $('.form-success-tpl', form.parentElement);
      form.hidden = true;
      if (success) { success.hidden = false; $('a[data-mail]', success)?.setAttribute('href', href); success.focus(); }
      location.href = href;
    });
  });

  /* ---------- Year ---------- */
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
})();
