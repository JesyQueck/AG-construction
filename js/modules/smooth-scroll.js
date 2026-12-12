/* ============================================================================
   AG Construction — smooth scrolling
   Lenis provides inertial scrolling; ScrollTrigger is wired to Lenis' rAF
   loop so scrubbed timelines stay perfectly in sync (no 1-frame lag).
   ========================================================================= */

import { reduceMotion } from '../lib/utils.js';

export function initSmoothScroll() {
  if (reduceMotion()) return null;
  if (typeof window.Lenis !== 'function') return null; // graceful fallback

  const lenis = new window.Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // easeOutExpo
    smoothWheel: true,
    syncTouch: false, // native momentum on touch feels better
    touchMultiplier: 1.6,
    wheelMultiplier: 1,
    autoRaf: false, // we drive it from a single rAF loop below
  });

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (gsap) {
    lenis.on('scroll', ScrollTrigger ? ScrollTrigger.update : () => {});
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    if (ScrollTrigger) {
      ScrollTrigger.scrollerProxy(document.body, {
        scrollTop(value) {
          if (arguments.length) lenis.scrollTo(value, { immediate: true });
          return lenis.animatedScroll;
        },
        getBoundingClientRect() {
          return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
        },
      });
    }
  } else {
    // GSAP unavailable: drive Lenis with its own rAF
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  window.__lenis = lenis; // shared with modules that need stop/start/scrollTo

  // Keep ScrollTrigger honest when fonts / images settle.
  window.addEventListener('load', () => ScrollTrigger?.refresh?.());

  return lenis;
}
