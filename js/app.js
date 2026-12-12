/* ============================================================================
   AG Construction & Refurbishment Ltd — application entry point
   ----------------------------------------------------------------------------
   Loaded as <script type="module">. GSAP + Lenis are classic `defer` scripts,
   which execute before deferred modules, so window.gsap / window.Lenis are
   available here.

   Boot order matters:
     1. scroll foundation (Lenis)      → every other module can rely on it
     2. data-independent UI modules
     3. animation registration (ScrollTrigger)
     4. preloader → hero intro hand-off
   ========================================================================= */

import { reduceMotion, fadeInImages } from './lib/utils.js';
import { initSmoothScroll } from './modules/smooth-scroll.js';
import { initPreloader } from './modules/preloader.js';
import { initNavigation } from './modules/navigation.js';
import { initCursor } from './modules/cursor.js';
import {
  initScrollProgress,
  initMagnetic,
  initServiceTilt,
  initBackToTop,
  initHeroDust,
} from './modules/effects.js';
import {
  playHeroIntro,
  initHeroParallax,
  initReveals,
  initCounters,
  initProcessTimeline,
  initSectionThemes,
} from './modules/animations.js';
import { initFilters, initLightbox, initCompare } from './modules/projects.js';
import { initTestimonials } from './modules/testimonials.js';
import { initContactForm, initNewsletter } from './modules/contact.js';

const boot = () => {
  document.documentElement.classList.remove('no-js');

  const reduced = reduceMotion();

  // 1 ── Scroll foundation
  const lenis = initSmoothScroll();

  // 2 ── UI modules
  initNavigation({ lenis });
  initScrollProgress();
  initBackToTop({ lenis });
  initFilters();
  initLightbox({ lenis });
  initCompare();
  initTestimonials();
  initContactForm();
  initNewsletter();
  initReveals();
  initCounters();
  initProcessTimeline();
  initSectionThemes();
  fadeInImages();

  // 3 ── Pointer-only niceties (self-disable on touch / reduced motion)
  initCursor();
  initMagnetic();
  initServiceTilt();
  initHeroDust();

  // 4 ── Hero parallax is set up immediately, but the hero *intro* timeline
  //      waits for the preloader curtain so the two never overlap.
  initHeroParallax();

  // 5 ── Preloader → hero hand-off
  initPreloader({
    onReveal: () => {
      playHeroIntro();
      document.body.classList.add('is-ready');
      window.setTimeout(() => window.ScrollTrigger?.refresh(), 400);
    },
  });

  // 6 ── Housekeeping: keep ScrollTrigger honest as layout settles.
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => window.ScrollTrigger?.refresh(), 260);
  });

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => window.ScrollTrigger?.refresh());
  }

  // Escape hatch for debugging / presentation demos.
  window.__ag = { lenis, gsap: window.gsap, ScrollTrigger: window.ScrollTrigger };
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
