/* ============================================================================
   AG Construction — preloader ("curtain" reveal)
   ----------------------------------------------------------------------------
   The AG wordmark is wiped in with a CSS mask, a counter runs 0 → 100, then
   two curtain panels split open to reveal the hero. Skipped entirely for
   reduced-motion users. The loader is only removed once the door is open, and
   `document.documentElement.classList.remove('is-loading')` releases the
   scroll lock the CSS applies on first paint.
   ========================================================================= */

import { $, reduceMotion } from '../lib/utils.js';

export function initPreloader({ onReveal } = {}) {
  const el = $('#preloader');
  const root = document.documentElement;
  const countEl = $('#loaderCount');
  const fillEl = $('#loaderFill');

  const finish = () => {
    root.classList.remove('is-loading');
    el?.classList.add('is-done');
    // Wait for the curtain transition (1.05s) before removing from flow,
    // so the hero is fully visible and unobstructed.
    window.setTimeout(() => {
      el?.setAttribute('hidden', '');
      onReveal?.();
    }, 1050);
  };

  if (!el) {
    root.classList.remove('is-loading');
    onReveal?.();
    return;
  }

  if (reduceMotion()) {
    root.classList.remove('is-loading');
    el.setAttribute('hidden', '');
    onReveal?.();
    return;
  }

  // Kick the mask wipe once the logo bytes are available (or immediately).
  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.add('is-drawing'));
  });

  // Counter: eases out, hits 100 just as the curtain starts.
  const DURATION = 1650;
  const start = performance.now();
  let finished = false;

  const tick = (now) => {
    const t = Math.min(1, (now - start) / DURATION);
    // easeOutExpo — fast start, confident landing
    const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    const value = Math.round(eased * 100);
    if (countEl) countEl.textContent = String(value).padStart(value < 10 ? 1 : 2, '0');
    if (fillEl) fillEl.style.transform = `scaleX(${eased})`;

    if (t < 1) {
      requestAnimationFrame(tick);
    } else if (!finished) {
      finished = true;
      window.setTimeout(finish, 220);
    }
  };

  requestAnimationFrame(tick);

  // Safety net: if rAF is throttled (background tab), never trap the visitor.
  window.setTimeout(() => {
    if (!finished) {
      finished = true;
      if (countEl) countEl.textContent = '100';
      if (fillEl) fillEl.style.transform = 'scaleX(1)';
      finish();
    }
  }, 4200);

  // Allow skipping with a click / key press.
  const skip = () => {
    if (finished) return;
    finished = true;
    if (countEl) countEl.textContent = '100';
    if (fillEl) fillEl.style.transform = 'scaleX(1)';
    window.setTimeout(finish, 120);
  };
  el.addEventListener('click', skip, { once: true });
  window.addEventListener('keydown', skip, { once: true });
}
