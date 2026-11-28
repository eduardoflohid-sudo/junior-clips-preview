/* Junior Clips v3: storytelling + booking interactions. No dependencies. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const BOOKER = 'https://go.booker.com/location/JuniorClips';
  const MENU = 'https://go.booker.com/location/JuniorClips/service-menu';

  /* ---------- Hours (America/Los_Angeles) ---------- */
  const HOURS = { 0: [11, 19], 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [10, 20] };
  const fmt = (h) => `${((h + 11) % 12) + 1}${h < 12 ? 'am' : 'pm'}`;
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const mins = +get('hour') * 60 + +get('minute');
  const [o, c] = HOURS[day];
  const open = mins >= o * 60 && mins < c * 60;
  const nextLine = open ? `Open until ${fmt(c)} today` : mins < o * 60 ? `Opens today at ${fmt(o)}` : `Opens tomorrow at ${fmt(HOURS[(day + 1) % 7][0])}`;

  const sign = $('[data-sign]');
  if (sign) {
    $('[data-sign-word]', sign).textContent = open ? 'open' : 'closed';
    $('[data-sign-line]', sign).textContent = open ? `until ${fmt(c)} today. Hop in!` : `${nextLine.replace('Opens', 'opening')}. See you soon!`;
    sign.classList.toggle('is-closed', !open);
    const small = $('.sign-small', sign);
    if (!open && small) small.textContent = 'Sorry, we’re';
  }

  /* ---------- Header hides on scroll down, returns on scroll up ---------- */
  const header = $('.site-header');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (!document.body.classList.contains('menu-open')) header?.classList.toggle('is-hidden', y > 600 && y > lastY + 4);
    if (y < lastY - 4 || y < 600) header?.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });

  /* ---------- Booking ticket ---------- */
  const dlg = $('#book-dialog');
  const OPTIONS = {
    first: { t: 'First haircut & certificate', a: '$34.95', li: ['A gentle, patient first cut', 'Keepsake First Haircut Certificate', 'Ask us to save a little lock of hair'] },
    kid: { t: 'Regular kids haircut', a: '$31.95', li: ['Most cuts take about 15–25 minutes', 'Request your favorite stylist when booking', 'Parents can stay right beside the chair'] },
    bangs: { t: 'Bangs trim', a: '$16.95', li: ['A quick tidy between cuts', 'Walk-ins welcome, or book to skip the wait'] },
    specialty: { t: 'Specialty haircut', a: '$34.95', li: ['Ask your stylist what’s right for your child', 'Request your favorite stylist when booking'] },
    style: { t: 'Braids, curls & up-dos', a: 'from $16.95', call: true, li: ['Braids are priced per 20 minutes ($16.95+)', 'Curls, flat iron, blow-outs and up-dos from $34.95', 'Call first so a stylist can plan the look with you'] },
    grownup: { t: 'Mom’s & Dad’s haircut', a: '$34.95+', li: ['Grown-ups welcome in the chair too', 'Book alongside your child’s appointment'] },
  };
  const ico = '<svg aria-hidden="true"><use href="#i-check"/></svg>';
  const render = (key) => {
    const o2 = OPTIONS[key];
    const box = $('[data-bk-summary]', dlg);
    if (!o2) { box.classList.remove('is-on'); box.innerHTML = ''; return; }
    const primary = o2.call
      ? `<a class="btn btn--pink btn--block" href="tel:+16197969968"><svg aria-hidden="true"><use href="#i-phone"/></svg>Call (619) 796-9968 to plan the look</a><a class="btn btn--ghost btn--block" href="${MENU}" target="_blank" rel="noopener">Browse the service menu ↗</a>`
      : `<a class="btn btn--pink btn--block" href="${MENU}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-cal"/></svg>Choose a time on Booker ↗</a><a class="btn btn--ghost btn--block" href="tel:+16197969968"><svg aria-hidden="true"><use href="#i-phone"/></svg>Or call (619) 796-9968</a>`;
    box.innerHTML = `<div class="bk-summary-top"><b>${o2.t}</b><span class="amt">${o2.a}</span></div><ul>${o2.li.map((l) => `<li>${ico}<span>${l}</span></li>`).join('')}<li>${ico}<span>${nextLine} · walk-ins welcome</span></li></ul><div class="bk-actions">${primary}</div>`;
    box.classList.add('is-on');
  };
  if (dlg && typeof dlg.showModal === 'function') {
    $('[data-bk-status]', dlg).textContent = `${nextLine} · Walk-ins welcome · Plaza Bonita Mall`;
    $$('input[name="bk"]', dlg).forEach((r) => r.addEventListener('change', () => render(r.value)));
    $('[data-bk-close]', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => document.body.classList.remove('bk-open'));
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-book]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      document.body.classList.remove('menu-open');
      $('#site-nav')?.classList.remove('is-open');
      $('.menu-toggle')?.setAttribute('aria-expanded', 'false');
      const pick = a.dataset.bookPick;
      $$('input[name="bk"]', dlg).forEach((r) => (r.checked = r.value === pick));
      render(pick);
      dlg.showModal();
      document.body.classList.add('bk-open');
      (pick ? $(`input[value="${pick}"]`, dlg) : $('input[name="bk"]', dlg))?.focus();
    });
  }

  /* ---------- Manifesto: words light up as you read ---------- */
  const mf = $('[data-words]');
  let words = [];
  if (mf) {
    const wrap = (text, cls) => text.split(/(\s+)/).map((t) => (t.trim() ? `<span class="w ${cls}">${t}</span>` : t)).join('');
    mf.innerHTML = [...mf.childNodes].map((n) => n.nodeType === 3 ? wrap(n.textContent, '') : wrap(n.textContent, n.tagName === 'EM' ? 'em' : 'tl')).join('');
    words = $$('.w', mf);
  }

  /* ---------- Story: pinned horizontal scroll ---------- */
  const story = $('[data-story]');
  const track = story && $('.story-track', story);
  const bars = story ? $$('.story-progress i', story) : [];
  const pinOK = () => !reduce && innerWidth > 760;
  const sizeStory = () => {
    if (!story) return;
    if (pinOK()) story.style.height = `${track.scrollWidth - innerWidth + innerHeight}px`;
    else { story.style.height = ''; track.style.transform = ''; }
  };

  /* ---------- Scroll-linked effects ---------- */
  const depthEls = $$('[data-depth]');
  const ribbon = $('[data-ribbon]');
  let ribbonX = 0, lastScroll = scrollY, vel = 0;
  const onScroll = () => {
    const vh = innerHeight;
    if (story && pinOK()) {
      const r = story.getBoundingClientRect();
      const total = story.offsetHeight - vh;
      const p = clamp(-r.top / total);
      track.style.transform = `translate3d(${-p * (track.scrollWidth - innerWidth)}px,0,0)`;
      bars.forEach((b, i) => b.style.setProperty('--f', clamp(p * bars.length - i).toFixed(3)));
    }
    if (words.length) {
      const r = mf.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    }
    if (!reduce) depthEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const d = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty('--y', `${(-d * +el.dataset.depth).toFixed(1)}px`);
      if (el.classList.contains('sticker')) el.style.transform = `translateY(var(--y)) rotate(-12deg)`;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { sizeStory(); onScroll(); });
  addEventListener('load', () => { sizeStory(); onScroll(); });
  sizeStory(); onScroll();

  /* Ribbon and orbit text move only while the visitor scrolls, never on their
     own (no endless autoplay motion), and coast to a stop afterwards. */
  const orbit = $('.orbit-text');
  if ((ribbon || orbit) && !reduce) {
    const loop = () => {
      const dy = scrollY - lastScroll; lastScroll = scrollY;
      vel += (Math.abs(dy) * 0.3 - vel) * 0.1;
      if (vel < 0.01) vel = 0;
      if (ribbon && vel) {
        ribbonX -= vel;
        const half = ribbon.scrollWidth / 2;
        if (-ribbonX > half) ribbonX += half;
        ribbon.style.transform = `translate3d(${ribbonX}px,0,0)`;
      }
      if (orbit) orbit.style.transform = `rotate(${(scrollY * 0.12).toFixed(1)}deg)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Hero photo responds to cursor (depth) ---------- */
  const arch = $('[data-parallax-photo] img');
  if (arch && fine && !reduce) {
    addEventListener('pointermove', (e) => {
      const x = (e.clientX / innerWidth - 0.5) * -14, y = (e.clientY / innerHeight - 0.5) * -14;
      arch.style.setProperty('--px', `${x}px`); arch.style.setProperty('--py', `${y}px`);
    }, { passive: true });
  }

  /* ---------- Menu: each service gets its own photo, revealed inside the row
     (never on top of the text) ---------- */
  $$('.item[data-img]').forEach((it) => {
    const t = document.createElement('img');
    t.className = 'item-thumb';
    t.src = it.dataset.img; t.alt = ''; t.loading = 'lazy'; t.width = 120; t.height = 120;
    t.setAttribute('aria-hidden', 'true');
    it.prepend(t);
  });

  /* ---------- Hair-hero cards: flip + tilt ---------- */
  $$('.hcard').forEach((card) => {
    const btn = $('.hcard-btn', card);
    btn.addEventListener('click', () => {
      const f = !card.classList.contains('is-flipped');
      card.classList.toggle('is-flipped', f);
      btn.setAttribute('aria-pressed', f);
    });
    if (fine && !reduce) {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
        btn.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -14}deg`);
      });
      btn.addEventListener('pointerleave', () => { btn.style.setProperty('--rx', '0deg'); btn.style.setProperty('--ry', '0deg'); });
    }
  });

  /* ---------- Finale confetti (static, decorative) ---------- */
  const conf = $('[data-confetti]');
  if (conf) {
    const cols = ['var(--sun)', '#fff', 'var(--teal)', 'var(--ink)'];
    conf.innerHTML = Array.from({ length: 22 }, (_, i) => {
      const x = i % 2 ? 2 + (i * 7) % 18 : 80 + (i * 7) % 18, y = (i * 53 + 7) % 100, s = 8 + (i % 4) * 4;
      return `<i style="left:${x}%;top:${y}%;width:${s}px;height:${s * (i % 3 ? 1 : 2.2)}px;--r:${(i * 47) % 180}deg;background:${cols[i % 4]};border-radius:${i % 2 ? '50%' : '3px'}"></i>`;
    }).join('');
  }

  /* ---------- Decorative loops play ~5s each time they come into view ----------
     (no endless motion; replays when the visitor scrolls back) */
  const motionEls = $$('.scene, .door, .map-card, .status-chip');
  if (motionEls.length && 'IntersectionObserver' in window) {
    const mio = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('in-view', e.isIntersecting)), { threshold: 0.25 });
    motionEls.forEach((el) => mio.observe(el));
  } else motionEls.forEach((el) => el.classList.add('in-view'));
})();
