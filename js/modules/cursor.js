/* ============================================================================
   AG Construction — custom cursor
   A gold dot with a lagging ring. Over links/buttons the ring expands;
   over project cards it fills gold and reveals the word “View”.
   Pointer-fine devices only — never on touch.
   ========================================================================= */

import { finePointer, reduceMotion, lerp } from '../lib/utils.js';

export function initCursor() {
  if (!finePointer() || reduceMotion()) return;

  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  const root = document.documentElement;
  if (!dot || !ring) return;

  root.classList.add('has-custom-cursor');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  let visible = false;

  const show = () => {
    if (visible) return;
    visible = true;
    dot.style.opacity = '1';
    ring.style.opacity = '1';
  };
  const hide = () => {
    visible = false;
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  };

  window.addEventListener('pointermove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    show();
    dot.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0)`;
  }, { passive: true });

  document.addEventListener('mouseleave', hide);
  document.addEventListener('mouseenter', show);
  window.addEventListener('blur', hide);

  const render = () => {
    ringX = lerp(ringX, mouseX, 0.16);
    ringY = lerp(ringY, mouseY, 0.16);
    ring.style.transform = `translate3d(${ringX - ring.offsetWidth / 2}px, ${ringY - ring.offsetHeight / 2}px, 0)`;
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);

  /* Hover intent — delegation keeps this resilient to filtered/added cards. */
  const interactive =
    'a, button, [role="button"], input, select, textarea, .service, .filter, label, [data-cursor-hover]';
  const viewTarget = '[data-cursor="view"], .projects__grid .card';

  document.addEventListener('pointerover', (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (t.closest(viewTarget)) {
      root.classList.add('cursor-view');
      root.classList.remove('cursor-hover');
    } else if (t.closest(interactive)) {
      root.classList.add('cursor-hover');
      root.classList.remove('cursor-view');
    }
  });

  document.addEventListener('pointerout', (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    const leavingTo = e.relatedTarget;
    if (leavingTo instanceof Element && t.closest(interactive) === leavingTo.closest(interactive)) {
      return; // still inside the same interactive element
    }
    if (t.closest(interactive) || t.closest(viewTarget)) {
      root.classList.remove('cursor-hover', 'cursor-view');
    }
  });

  // Flash the ring on click for tactile feedback
  document.addEventListener('pointerdown', () => ring.classList.add('is-down'));
  document.addEventListener('pointerup', () => ring.classList.remove('is-down'));
}
