/* ============================================================================
   AG Construction — shared utilities
   Tiny, dependency-free helpers used across modules.
   ========================================================================= */

export const $ = (sel, ctx = document) => ctx.querySelector(sel);
export const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/** prefers-reduced-motion — checked live so OS toggles are respected. */
export const reduceMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Pointer is a real mouse (no touch). */
export const finePointer = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Clamp a value. */
export const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

/** Linear interpolation. */
export const lerp = (a, b, t) => a + (b - a) * t;

/** requestAnimationFrame-throttled callback. */
export function rafThrottle(fn) {
  let queued = false;
  let lastArgs;
  return (...args) => {
    lastArgs = args;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn(...lastArgs);
    });
  };
}

/** Debounce. */
export function debounce(fn, wait = 200) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

/** Only fire once when an element enters the viewport. */
export function onceInView(el, cb, options = {}) {
  if (!el) return;
  if (!('IntersectionObserver' in window)) {
    cb(el);
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          io.disconnect();
          cb(el);
        }
      });
    },
    { threshold: 0.2, ...options }
  );
  io.observe(el);
}

/** Set the CSS variable used by the blur-up placeholder background. */
export function applyPlaceholder(img) {
  const wrap = img.closest('.media, .card__media, .hero__media');
  if (!wrap) return;
  const key = img.getAttribute('data-ph');
  if (key) wrap.classList.add(`ph--${key}`);
}

/** Fade images in when decoded — prevents blank flashes + layout shift. */
export function fadeInImages(scope = document) {
  const imgs = $$('img', scope);
  imgs.forEach((img) => {
    if (!img.complete) img.classList.add('is-loading');
    const done = () => img.classList.remove('is-loading');
    if (img.complete) done();
    else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    }
  });
}

/** Focus trap for dialogs / overlays. Returns a release() function. */
export function trapFocus(container, { initialFocus } = {}) {
  const selector =
    'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
  let lastFocused = document.activeElement;

  const keydown = (e) => {
    if (e.key !== 'Tab') return;
    const focusables = $$(selector, container).filter(
      (el) => el.offsetParent !== null || el === document.activeElement
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  container.addEventListener('keydown', keydown);
  // Move focus to the requested element BEFORE the trap computes the cycle,
  // so the first Tab lands on the control after it rather than skipping it.
  if (initialFocus && initialFocus !== container) initialFocus.focus({ preventScroll: true });
  else container.focus({ preventScroll: true });

  return () => {
    container.removeEventListener('keydown', keydown);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus({ preventScroll: true });
    }
  };
}

/** Lock/unlock page scroll (Lenis-aware; see app.js for the lenis ref). */
let lockCount = 0;
export function lockScroll(lock, lenis) {
  lockCount = Math.max(0, lockCount + (lock ? 1 : -1));
  const locked = lockCount > 0;
  document.body.classList.toggle('is-locked', locked);
  if (lenis) locked ? lenis.stop() : lenis.start();
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

/** Smooth-scroll to an element, offset for the sticky header. */
export function scrollToTarget(target, { lenis, offset } = {}) {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return;
  const headerEl = document.getElementById('header');
  const headerH = headerEl ? headerEl.getBoundingClientRect().height : 0;
  const extra = offset ?? headerH + 8;
  if (lenis) {
    lenis.scrollTo(el, { offset: -extra, duration: 1.35 });
  } else {
    const y = el.getBoundingClientRect().top + window.scrollY - extra;
    window.scrollTo({ top: y, behavior: reduceMotion() ? 'auto' : 'smooth' });
  }
}

/** Escape user text before inserting into innerHTML. */
export function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c]);
}
