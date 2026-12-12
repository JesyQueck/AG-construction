/* ============================================================================
   AG Construction — navigation
   • Transparent → frosted bar on scroll, hides down / reveals up
   • Active-section underline driven by ScrollTrigger where available,
     IntersectionObserver-free fallback using scroll position
   • Fullscreen mobile menu with staggered links + focus trap
   ========================================================================= */

import { $, $$, reduceMotion, scrollToTarget, trapFocus, rafThrottle } from '../lib/utils.js';
import { navItems } from '../data.js';

export function initNavigation({ lenis } = {}) {
  const header = $('#header');
  const burger = $('#burger');
  const menu = $('#mobileMenu');
  const navLinks = $$('.nav__link');
  const menuLinks = $$('.mobile-menu__link');
  const menuClose = $('#menuClose');
  const isDesktop = () => window.matchMedia('(min-width: 1025px)').matches;

  /* ---------- sticky behaviour ------------------------------------------- */
  let lastY = window.scrollY;
  let stuck = false;

  const onScroll = () => {
    const y = window.scrollY;
    const goingDown = y > lastY;

    header?.classList.toggle('is-stuck', y > 32);
    if (!stuck && y > 32) stuck = true;
    else if (stuck && y <= 32) stuck = false;

    // hide on downward scroll past the hero, reveal on any upward scroll
    if (y > 240 && goingDown && !menu?.classList.contains('is-open')) {
      header?.classList.add('is-hidden');
    } else if (!goingDown || y < 120) {
      header?.classList.remove('is-hidden');
    }
    lastY = y;
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- active section -------------------------------------------- */
  // Resolve sections lazily: when this module executes, sections below the
  // fold may not have been parsed yet.
  const getSections = () =>
    navItems.map((item) => document.getElementById(item.id)).filter(Boolean);

  const setActive = (currentId) => {
    let id = currentId;
    // Home and Contact live outside the desktop link row (brand + CTA), so if
    // the current section isn't represented, highlight the nearest one that is.
    if (!navLinks.some((a) => a.getAttribute('href') === `#${id}`)) {
      const idx = navItems.findIndex((item) => item.id === id);
      const prev = navItems.slice(0, Math.max(idx, 0)).reverse()
        .find((item) => navLinks.some((a) => a.getAttribute('href') === `#${item.id}`));
      if (!prev) {
        navLinks.forEach((a) => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        return;
      }
      id = prev.id;
    }
    navLinks.forEach((a) => {
      const active = a.getAttribute('href') === `#${id}`;
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    menuLinks.forEach((a) => {
      // the mobile overlay lists every section, so it uses the true id
      const active = a.getAttribute('href') === `#${currentId}`;
      a.classList.toggle('is-active', active);
      a.setAttribute('aria-current', active ? 'true' : 'false');
    });
  };

  /* The “current” section is the one occupying the most viewport height —
     more robust than a single probe line, and it never flickers between
     two adjacent short sections. */
  const pushActive = () => {
    const sections = getSections();
    if (!sections.length) return;
    const vh = window.innerHeight;
    let current = sections[0].id;
    let best = -1;
    sections.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (visible > best) { best = visible; current = sec.id; }
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 64) {
      current = sections[sections.length - 1].id;
    }
    setActive(current);
  };

  const onScrollActive = rafThrottle(pushActive);
  window.addEventListener('scroll', onScrollActive, { passive: true });
  lenis?.on('scroll', onScrollActive);
  window.addEventListener('load', pushActive);
  pushActive();

  /* ---------- mobile menu ----------------------------------------------- */
  let releaseFocus = null;
  let menuOpen = false;

  const openMenu = () => {
    if (!menu || !burger) return;
    menuOpen = true;
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    menu.classList.add('is-open');
    header?.classList.add('is-menu-open');
    document.body.classList.add('is-locked');
    lenis?.stop();

    if (!reduceMotion()) {
      const items = menuLinks;
      items.forEach((link, i) => {
        link.style.opacity = '0';
        link.style.transform = 'translateY(28px)';
        link.style.transition = `opacity .6s cubic-bezier(.16,1,.3,1) ${0.08 + i * 0.055}s, transform .7s cubic-bezier(.16,1,.3,1) ${0.08 + i * 0.055}s`;
        requestAnimationFrame(() => {
          link.style.opacity = '1';
          link.style.transform = 'translateY(0)';
        });
      });
    }

    releaseFocus = trapFocus(menu, { initialFocus: menuClose || menu });
  };

  const closeMenu = ({ restoreFocus = true } = {}) => {
    if (!menu || !burger) return;
    menuOpen = false;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    menu.classList.remove('is-open');
    header?.classList.remove('is-menu-open');
    // Opening may have happened while the header was hidden from a downward
    // scroll. Reveal it on close so the menu button is visibly there again.
    header?.classList.remove('is-hidden');
    document.body.classList.remove('is-locked');
    lenis?.start();
    releaseFocus?.();
    releaseFocus = null;
    if (restoreFocus) burger.focus({ preventScroll: true });
  };

  burger?.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));

  // The overlay has its own close button so the header's visibility can never
  // strand a visitor inside the menu.
  menuClose?.addEventListener('click', () => closeMenu());

  // Tapping the empty area below the menu content also dismisses it.
  menu?.addEventListener('click', (e) => {
    if (e.target === menu) closeMenu({ restoreFocus: false });
  });

  menuLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMenu({ restoreFocus: false });
      // let the menu start closing before scrolling
      window.setTimeout(() => {
        scrollToTarget(link.getAttribute('href'), { lenis });
      }, 60);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) closeMenu();
  });

  window.addEventListener('resize', () => {
    if (isDesktop() && menuOpen) closeMenu({ restoreFocus: false });
  });

  /* ---------- anchor links: Lenis-aware smooth scroll ------------------- */
  $$('a[href^="#"]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || href === '#' || href.length < 2) return;
    if (a.closest('.mobile-menu')) return; // handled above
    a.addEventListener('click', (e) => {
      const target = document.getElementById(href.slice(1));
      if (!target) return; // legal stub links (#privacy etc.) behave normally
      e.preventDefault();
      scrollToTarget(target, { lenis });
      history.replaceState(null, '', href);
    });
  });

  // Sync the year in the footer.
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}
