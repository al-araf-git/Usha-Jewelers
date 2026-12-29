(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const bn = () => root.lang === 'bn';
  const num = (v, d = 0) => v.toLocaleString(bn() ? 'bn-BD' : 'en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------- hero: a bangle rises like the sun and closes around the name ---------- */
  const N = 40, frames = [], stage = $('#stage'), hero = $('#dawn'), lift = $('#lift');
  const back = $('#back').getContext('2d'), front = $('#front').getContext('2d');
  let intro = still ? 1 : 0, shown = -1;
  const src = i => `images/dawn/${String(i).padStart(2, '0')}.webp`;
  const load = i => new Promise(ok => { const im = new Image(); im.onload = () => { frames[i] = im; ok(); }; im.onerror = ok; im.src = src(i); });
  const nearest = i => { for (let d = 0; d < N; d++) { if (frames[i - d]) return i - d; if (frames[i + d]) return i + d; } return -1; };

  function drawRing(f) {
    const i = nearest(Math.round(f));
    if (i < 0 || i === shown) return;
    shown = i;
    const im = frames[i], w = im.naturalWidth / 2, h = im.naturalHeight;
    back.clearRect(0, 0, 1000, 1000); front.clearRect(0, 0, 1000, 1000);
    back.drawImage(im, 0, 0, 1000, 1000);
    // the near side of the bangle passes in front of the letters
    front.drawImage(im, w, 0, w, h, 500, 0, 500, 1000);
  }
  const ease = t => 1 - Math.pow(1 - t, 3);
  function paintHero() {
    const s = clamp(-hero.getBoundingClientRect().top / (hero.offsetHeight - innerHeight));
    const e = ease(intro), REST = 32;
    drawRing(e * REST + s * (N - 1 - REST));
    stage.style.setProperty('--dawn', (e * .2 + s * .8).toFixed(3));
    lift.style.transform = `translate(-50%, calc(-50% + ${((1 - e) * 62 - s * -2).toFixed(2)}svh)) scale(${1 + s * (innerWidth < 1100 ? 0 : .06)})`;
    stage.classList.toggle('day', s > .45);
    if (intro > .72) stage.classList.add('risen');
  }
  // coarse frames first so the first turn is smooth on slow connections
  const order = [...Array(N).keys()].sort((a, b) => (a % 4 ? 1 : 0) - (b % 4 ? 1 : 0));
  Promise.all(order.slice(0, 10).map(load)).then(() => {
    if (!still) {
      const t0 = performance.now();
      const tick = t => { intro = clamp((t - t0) / 2800); paintHero(); if (intro < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
    paintHero();
    Promise.all(order.slice(10).map(load)).then(() => { shown = -1; paintHero(); });
  });

  /* ---------- the paragraph that catches the light ---------- */
  const lit = $('#lit');
  function splitLit() { lit.innerHTML = lit.textContent.split(/\s+/).map(w => `<span>${w}</span>`).join(' '); }
  function paintLit() {
    if (still) return;
    const r = lit.getBoundingClientRect(), p = (innerHeight * .88 - r.top) / (r.height + innerHeight * .3), w = lit.children;
    for (let i = 0; i < w.length; i++) w[i].style.setProperty('--o', clamp((p * (w.length + 6) - i) / 6, .16, 1).toFixed(2));
  }

  /* ---------- scroll ---------- */
  const header = $('#top'), drift = $('#drift');
  let last = scrollY, queued = false;
  function onScroll() {
    queued = false;
    const y = scrollY, past = y > hero.offsetHeight - innerHeight + 8;
    header.style.backgroundColor = past ? 'var(--color-madder)' : 'transparent';
    header.style.transform = past && y > last + 2 ? 'translateY(-100%)' : y < last - 2 || !past ? 'none' : header.style.transform;
    last = y;
    paintHero(); paintLit();
    if (!still) { const r = drift.parentElement.getBoundingClientRect(); drift.style.translate = `0 ${(clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1) * -4).toFixed(2)}%`; }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
  header.addEventListener('focusin', () => { header.style.transform = 'none'; });

  /* ---------- trays ---------- */
  const trays = $$('.tray'), wide = matchMedia('(min-width: 768px)');
  const open = t => trays.forEach(x => x.setAttribute('aria-expanded', x === t));
  trays.forEach(t => {
    t.addEventListener('pointerenter', e => { if (wide.matches && e.pointerType === 'mouse') open(t); });
    t.addEventListener('focus', () => open(t)); t.addEventListener('click', () => open(t));
  });

  /* ---------- weight: 1 bhori = 16 ana = 96 roti = 960 point = 11.664 g ---------- */
  const unit = { bhori: 960, ana: 60, roti: 10, point: 1 }, inputs = $$('[data-unit]'), rate = $('#rate');
  let g = 0, anim;
  const points = () => inputs.reduce((s, i) => s + (Math.max(0, Math.floor(+i.value)) || 0) * unit[i.dataset.unit], 0);
  function setPoints(p) {
    p = clamp(p, 0, 99 * 960 + 959);
    for (const i of inputs) { const u = unit[i.dataset.unit]; i.value = Math.floor(p / u); p %= u; }
    weigh();
  }
  function weigh() {
    const p = points(), to = p / 960 * 11.664, from = g, t0 = performance.now(), mm = 20 * Math.cbrt(to / 17.8 * 3 / (4 * Math.PI));
    $('#nugget').style.transform = `scale(${clamp(mm / 14, 0, 1.12)})`;
    $('#size').textContent = !p ? (bn() ? 'ওজন বসান' : 'Set a weight to begin') : bn() ? `এই ওজনের নিরেট দানা হবে ${num(mm, 1)} মিমি চওড়া` : `As a solid bead, ${num(mm, 1)} mm across`;
    const v = +rate.value * p / 960;
    $('#value').textContent = v > 0 ? (bn() ? `সোনার দাম ৳${num(v)}। মজুরি ও ভ্যাট আলাদা।` : `৳${num(v)} of gold, before making charge and VAT`) : '';
    cancelAnimationFrame(anim);
    const step = t => { const k = still ? 1 : clamp((t - t0) / 500); g = from + (to - from) * ease(k); $('#grams').textContent = num(g, 2); if (k < 1) anim = requestAnimationFrame(step); };
    step(performance.now());
  }
  $$('[data-step]').forEach(b => b.addEventListener('click', () => setPoints(points() + b.dataset.step * unit[b.dataset.for])));
  inputs.forEach(i => { i.addEventListener('input', weigh); i.addEventListener('change', () => setPoints(points())); });
  rate.addEventListener('input', weigh);

  /* ---------- beads ---------- */
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); o.disconnect(); } }), { threshold: .6 }).observe($('#beads'));

  /* ---------- customer card follows the pointer ---------- */
  const card = $('#card');
  if (!still) card.parentElement.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width), y = clamp((e.clientY - r.top) / r.height), s = card.style;
    s.setProperty('--ry', `${(x - .5) * 22}deg`); s.setProperty('--rx', `${(.5 - y) * 16}deg`);
    s.setProperty('--mx', `${x * 100}%`); s.setProperty('--my', `${y * 100}%`); s.setProperty('--fx', (x * 70).toFixed(1));
  });

  /* ---------- menu ---------- */
  const menu = $('#menu'), mb = $('#menu-btn');
  mb.addEventListener('click', () => { menu.showModal(); mb.setAttribute('aria-expanded', 'true'); });
  menu.addEventListener('close', () => mb.setAttribute('aria-expanded', 'false'));
  $('#menu-x').addEventListener('click', () => menu.close());
  $$('a', menu).forEach(a => a.addEventListener('click', () => menu.close()));

  /* ---------- language ---------- */
  const texts = $$('[data-bn]'); texts.forEach(e => { e.dataset.en = e.innerHTML; });
  const nums = $$('[data-num]'); nums.forEach(e => { e.dataset.en = e.textContent; });
  const lang = $('#lang');
  function setLang(l) {
    root.lang = l;
    texts.forEach(e => { e.innerHTML = e.dataset[l]; });
    nums.forEach(e => { e.textContent = l === 'bn' ? e.dataset.en.replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : e.dataset.en; });
    lang.textContent = l === 'bn' ? 'English' : 'বাংলা'; lang.lang = l === 'bn' ? 'en' : 'bn';
    lang.setAttribute('aria-label', l === 'bn' ? 'View in English' : 'বাংলায় দেখুন');
    splitLit(); weigh(); onScroll();
    try { localStorage.setItem('usha-lang', l); } catch {}
  }
  lang.addEventListener('click', () => setLang(bn() ? 'en' : 'bn'));
  let saved; try { saved = localStorage.getItem('usha-lang'); } catch {}
  setLang(saved === 'bn' ? 'bn' : 'en');
})();
