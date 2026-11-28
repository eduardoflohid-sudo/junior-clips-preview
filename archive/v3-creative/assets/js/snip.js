/* Junior Clips v2 — "Snip": the logo comes alive.
   - Living scissors mascot (from the logo): eyes follow the cursor, blink/wink,
     look down while you scroll, get excited when you hover "Book", snip when tapped.
   - Scroll-progress scissors cutting along the header's dashed line.
   - Visit steps: scissors travels the dotted path as you scroll.
   All motion is skipped for prefers-reduced-motion. */
(() => {
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INK = '#2b3038';
  let uid = 0;

  /* ---------- Mascot SVG ---------- */
  const mascot = (size = 'full') => {
    const id = `m${++uid}`;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('viewBox', '0 0 200 205');
    el.setAttribute('class', `mascot mascot--${size}`);
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `
      <defs>
        <clipPath id="${id}l"><circle cx="62" cy="62" r="33"/></clipPath>
        <clipPath id="${id}r"><circle cx="138" cy="62" r="33"/></clipPath>
      </defs>
      <g class="m-half m-left">
        <path d="M88 104 158 190" stroke="${INK}" stroke-width="34" stroke-linecap="round"/>
        <path d="M88 104 158 190" stroke="#a3afbb" stroke-width="23" stroke-linecap="round"/>
        <path d="M95 118 152 186" stroke="#8794a2" stroke-width="7" stroke-linecap="round" opacity=".55"/>
        <circle cx="62" cy="62" r="46" fill="#fff"/>
        <circle cx="62" cy="62" r="50" fill="none" stroke="${INK}" stroke-width="22"/>
        <circle cx="62" cy="62" r="50" fill="none" stroke="#22b8aa" stroke-width="13"/>
        <circle cx="62" cy="62" r="33" fill="#fde3cf"/>
        <path clip-path="url(#${id}l)" fill="${INK}" d="M24 60C24 30 44 18 64 18s42 14 40 42c-6-9-14-14-24-15 2-6-1-10-5-12-4 8-16 12-32 12-8 1-14 6-19 15z"/>
        <circle cx="62" cy="62" r="33" fill="none" stroke="${INK}" stroke-width="4"/>
        <circle cx="47" cy="75" r="4.5" fill="#f59bb5" opacity=".75"/><circle cx="77" cy="75" r="4.5" fill="#f59bb5" opacity=".75"/>
        <g class="m-eyes"><circle class="m-eye" cx="52" cy="66" r="4.3" fill="${INK}"/><circle class="m-eye" cx="72" cy="66" r="4.3" fill="${INK}"/></g>
        <path class="m-smile" d="M53 77q9 9 18 0" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
        <path class="m-grin" d="M52 75q10 14 20 0z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      </g>
      <g class="m-half m-right">
        <path d="M112 104 42 190" stroke="${INK}" stroke-width="34" stroke-linecap="round"/>
        <path d="M112 104 42 190" stroke="#b6c0ca" stroke-width="23" stroke-linecap="round"/>
        <circle cx="176" cy="22" r="15" fill="${INK}"/>
        <circle cx="166" cy="31" r="5.5" fill="#e8457e" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="138" cy="62" r="46" fill="#fff"/>
        <circle cx="138" cy="62" r="50" fill="none" stroke="${INK}" stroke-width="22"/>
        <circle cx="138" cy="62" r="50" fill="none" stroke="#e8457e" stroke-width="13"/>
        <circle cx="138" cy="62" r="33" fill="#fde3cf"/>
        <path clip-path="url(#${id}r)" fill="${INK}" d="M100 64c0-30 18-44 38-44 22 0 38 14 38 40-6-8-14-13-24-15-8 7-22 12-40 13-5 2-9 4-12 6z"/>
        <circle cx="138" cy="62" r="33" fill="none" stroke="${INK}" stroke-width="4"/>
        <circle cx="123" cy="75" r="4.5" fill="#f59bb5" opacity=".75"/><circle cx="153" cy="75" r="4.5" fill="#f59bb5" opacity=".75"/>
        <g class="m-eyes"><circle class="m-eye" cx="128" cy="66" r="4.3" fill="${INK}"/><circle class="m-eye m-wink" cx="148" cy="66" r="4.3" fill="${INK}"/></g>
        <path class="m-smile" d="M129 77q9 9 18 0" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
        <path class="m-grin" d="M128 75q10 14 20 0z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      </g>
      <circle cx="100" cy="117" r="7" fill="#fff" stroke="${INK}" stroke-width="4.5"/>`;
    return el;
  };

  // Header logo + hero mascot
  $$('.brand img').forEach((img) => img.replaceWith(mascot('mini')));
  $$('[data-mascot]').forEach((slot) => slot.prepend(mascot('full')));
  $$('[data-mascot-static]').forEach((slot) => slot.append(mascot('mini')));
  const all = $$('.mascot');
  const big = $$('.mascot--full');

  /* ---------- Blink / wink ---------- */
  const blink = () => {
    all.forEach((m) => {
      const wink = Math.random() < 0.3;
      m.classList.add(wink ? 'is-winking' : 'is-blinking');
      setTimeout(() => m.classList.remove('is-blinking', 'is-winking'), 180);
    });
    setTimeout(blink, 2600 + Math.random() * 2800);
  };
  if (!reduce) setTimeout(blink, 1800);

  /* ---------- Gaze follows the cursor ---------- */
  let scrolling = 0;
  const look = (x, y) => {
    big.forEach((m) => {
      const r = m.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.35;
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260) * 3.2;
      m.style.setProperty('--gx', `${(dx / d) * k}px`);
      m.style.setProperty('--gy', `${(dy / d) * k}px`);
      m.style.setProperty('--tilt', `${Math.max(-6, Math.min(6, dx / 60))}deg`);
    });
  };
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => { if (!scrolling) look(e.clientX, e.clientY); }, { passive: true });
  }

  /* ---------- Excited about booking ---------- */
  const excite = (on) => all.forEach((m) => m.classList.toggle('is-excited', on));
  $$('a[href*="go.booker.com"]').forEach((a) => {
    a.addEventListener('pointerenter', () => excite(true));
    a.addEventListener('pointerleave', () => excite(false));
    a.addEventListener('focus', () => excite(true));
    a.addEventListener('blur', () => excite(false));
  });

  /* ---------- Tap to snip ---------- */
  const snip = (m) => { m.classList.remove('is-snipping'); void m.getBBox(); m.classList.add('is-snipping'); };
  $$('[data-mascot]').forEach((btn) => btn.addEventListener('click', () => {
    btn.querySelectorAll('.mascot').forEach(snip);
    const say = btn.querySelector('.mascot-say');
    if (say) {
      const lines = say.dataset.lines.split('|');
      say.textContent = lines[(+say.dataset.i + 1) % lines.length];
      say.dataset.i = (+say.dataset.i + 1) % lines.length;
    }
  }));
  all.forEach((m) => m.addEventListener('animationend', () => m.classList.remove('is-snipping')));
  if (!reduce) setTimeout(() => big.forEach(snip), 900); // hello snip on load

  /* ---------- Scroll: progress scissors + steps path + look down ---------- */
  const header = document.querySelector('.site-header');
  let cut;
  if (header) {
    cut = document.createElement('div');
    cut.className = 'cut-line';
    cut.setAttribute('aria-hidden', 'true');
    cut.innerHTML = '<span class="cut-scissors"><svg viewBox="0 0 24 24"><use href="#i-scissors"/></svg></span>';
    header.append(cut);
  }
  const steps = document.querySelector('.steps');
  let idle;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    cut?.style.setProperty('--p', p.toFixed(4));
    if (steps) {
      const r = steps.getBoundingClientRect();
      const sp = Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.25)));
      (steps.closest('.steps-wrap') || steps).style.setProperty('--sp', sp.toFixed(4));
      $$('.step', steps).forEach((s, i, arr) => s.classList.toggle('is-done', sp >= i / Math.max(1, arr.length - 1) - 0.02));
    }
    if (reduce) return;
    scrolling = 1;
    document.body.classList.add('is-scrolling');
    big.forEach((m) => { m.style.setProperty('--gy', '3px'); });
    clearTimeout(idle);
    idle = setTimeout(() => { scrolling = 0; document.body.classList.remove('is-scrolling'); big.forEach((m) => m.style.setProperty('--gy', '0px')); }, 220);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  document.body.classList.remove('is-scrolling');
})();
