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

  /* ---------- Logo mark: always the real Junior Clips artwork ---------- */
  const mascot = (size = 'full') => {
    const el = document.createElement('img');
    el.src = 'assets/img/mark.png';
    el.alt = '';
    el.width = 360; el.height = 360;
    el.className = `mascot logo-mark mascot--${size}`;
    el.setAttribute('aria-hidden', 'true');
    return el;
  };

  // Header logo + hero mascot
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
  const snip = (m) => { m.classList.remove('is-snipping'); void m.offsetWidth; m.classList.add('is-snipping'); };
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
