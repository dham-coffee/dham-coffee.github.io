/* DHAM hero stories — no dependencies, no network, no storage. */
(() => {
  'use strict';
  const hero = document.querySelector('.hero');
  const track = document.getElementById('track');
  if (!hero || !track) return;
  const slides = [...track.querySelectorAll('.slide')];
  const bars = [...document.querySelectorAll('#bars i')];
  const pp = document.getElementById('pp');
  const n = slides.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx = 0, scrollTimer = 0;

  const restart = el => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; };

  function setActive(i) {
    idx = (i + n) % n;
    slides.forEach((s, j) => {
      const on = j === idx;
      s.classList.toggle('on', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on) restart(s.querySelector('img'));
    });
    bars.forEach((b, j) => {
      b.classList.toggle('done', j < idx);
      b.classList.toggle('on', j === idx);
      if (j === idx) restart(b.querySelector('b'));
    });
    const next = slides[(idx + 1) % n].querySelector('img');
    if (next.loading === 'lazy') next.loading = 'eager';
  }

  function go(i, smooth = true) {
    const t = (i + n) % n;
    setActive(t);
    track.scrollTo({ left: t * track.clientWidth, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  }

  bars.forEach(b => b.querySelector('b').addEventListener('animationend', e => {
    if (b.classList.contains('on') && e.animationName === 'fill') go(idx + 1);
  }));

  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== idx && i >= 0 && i < n) setActive(i);
    }, 110);
  }, { passive: true });

  document.getElementById('prev').addEventListener('click', () => go(idx - 1));
  document.getElementById('next').addEventListener('click', () => go(idx + 1));
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
  });

  /* press-and-hold pauses, like stories */
  const hold = on => { if (!hero.classList.contains('held')) hero.classList.toggle('paused', on); };
  hero.addEventListener('pointerdown', e => { if (e.target !== pp && !pp.contains(e.target)) hold(true); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => hero.addEventListener(t, () => hold(false)));

  const setHeld = on => {
    hero.classList.toggle('held', on);
    hero.classList.toggle('paused', on);
    pp.setAttribute('aria-label', on ? 'تشغيل العرض' : 'إيقاف العرض');
  };
  pp.addEventListener('click', () => setHeld(!hero.classList.contains('held')));

  document.addEventListener('visibilitychange', () => {
    if (!hero.classList.contains('held')) hero.classList.toggle('paused', document.hidden);
  });
  new IntersectionObserver(([en]) => {
    if (!hero.classList.contains('held')) hero.classList.toggle('paused', !en.isIntersecting);
  }, { threshold: .25 }).observe(hero);

  addEventListener('resize', () => track.scrollTo({ left: idx * track.clientWidth }), { passive: true });

  if (reduce) setHeld(true);
  setActive(0);
})();
