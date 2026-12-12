/* ============================================================================
   AG Construction — testimonials slider
   Rendered from data.js. Autoplays with a progress indicator, pauses on
   hover / focus / hidden tab, supports drag-swipe, arrow keys and dots.
   ========================================================================= */

import { $, $$, escapeHtml, reduceMotion } from '../lib/utils.js';
import { testimonials } from '../data.js';

const STAR =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-star"/></svg>';

export function initTestimonials() {
  const viewport = $('#tstViewport');
  const dots = $('#tstDots');
  const prev = $('#tstPrev');
  const next = $('#tstNext');
  if (!viewport) return;

  const DURATION = 7000;
  let index = 0;
  let timer = null;
  let paused = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let dragging = false;

  /* ---------- render ------------------------------------------------ */
  viewport.innerHTML = testimonials
    .map((t, i) => {
      const stars = Array.from({ length: 5 }, (_, s) =>
        `<span${s >= t.rating ? ' style="opacity:.28"' : ''}>${STAR}</span>`
      ).join('');
      return `
        <article class="tst__slide${i === 0 ? ' is-active' : ''}" role="tabpanel"
                 id="tst-panel-${i}" aria-label="Testimonial ${i + 1} of ${testimonials.length}"
                 ${i === 0 ? '' : 'aria-hidden="true"'}>
          <div class="tst__stars" aria-label="${t.rating} out of 5 stars">${stars}</div>
          <blockquote class="tst__text">“${t.quote}”</blockquote>
          <div class="tst__person">
            <span class="tst__avatar" aria-hidden="true">${escapeHtml(t.initials || '')}</span>
            <span>
              <strong class="tst__name">${escapeHtml(t.name)}</strong>
              <span class="tst__project">${escapeHtml(t.project)}</span>
            </span>
          </div>
        </article>`;
    })
    .join('');

  if (dots) {
    dots.innerHTML = testimonials
      .map(
        (t, i) => `
        <button class="tst__dot" role="tab" type="button" data-i="${i}"
                aria-controls="tst-panel-${i}" aria-current="${i === 0 ? 'true' : 'false'}"
                aria-label="Testimonial ${i + 1}: ${escapeHtml(t.name)}">
          <span></span>
        </button>`
      )
      .join('');
  }

  const slides = $$('.tst__slide', viewport);
  const dotEls = dots ? $$('.tst__dot', dots) : [];

  /* ---------- state --------------------------------------------------- */
  const restartDots = () => {
    dotEls.forEach((d, i) => {
      const span = d.querySelector('span');
      if (!span) return;
      // Retrigger the CSS animation for the active dot
      span.style.animation = 'none';
      void span.offsetWidth;
      span.style.animation = '';
      d.setAttribute('aria-current', i === index ? 'true' : 'false');
    });
  };

  const show = (i, { user = false } = {}) => {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, si) => {
      const on = si === index;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    dotEls.forEach((d, di) => d.setAttribute('aria-current', di === index ? 'true' : 'false'));
    if (user) restartDots();
    else restartDots();
    if (user) start();
  };

  const start = () => {
    stop();
    if (reduceMotion() || paused) return;
    timer = window.setTimeout(() => {
      show(index + 1);
      start();
    }, DURATION);
    dotEls.forEach((d) => d.classList.remove('is-paused'));
  };

  const stop = () => {
    if (timer) window.clearTimeout(timer);
    timer = null;
  };

  const pause = () => {
    paused = true;
    stop();
    dotEls.forEach((d) => d.classList.add('is-paused'));
  };
  const resume = () => {
    paused = false;
    start();
  };

  next?.addEventListener('click', () => show(index + 1, { user: true }));
  prev?.addEventListener('click', () => show(index - 1, { user: true }));
  dotEls.forEach((d) =>
    d.addEventListener('click', () => show(Number(d.dataset.i), { user: true }))
  );

  const root = $('#testimonialsSlider');
  root?.addEventListener('pointerenter', pause);
  root?.addEventListener('pointerleave', resume);
  root?.addEventListener('focusin', pause);
  root?.addEventListener('focusout', resume);

  // Swipe
  viewport.addEventListener('pointerdown', (e) => {
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    dragging = true;
    pause();
  });
  viewport.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) {
      show(index + (dx < 0 ? 1 : -1), { user: true });
    }
    resume();
    pointerId = null;
  });
  viewport.addEventListener('pointercancel', () => {
    dragging = false;
    resume();
  });

  // Arrow keys on the tablist
  dots?.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    show(index + (e.key === 'ArrowRight' ? 1 : -1), { user: true });
    dotEls[index]?.focus();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (!paused) start();
  });

  restartDots();
  start();
}
