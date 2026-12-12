/* ============================================================================
   AG Construction — global effects
   Scroll progress bar, magnetic buttons, back-to-top progress ring.
   ========================================================================= */

import { $$, clamp, finePointer, reduceMotion, rafThrottle } from '../lib/utils.js';

/* ---------- scroll progress bar ------------------------------------------ */
export function initScrollProgress() {
  const bar = document.getElementById('scrollBar');
  const ring = document.getElementById('backTopRing');
  if (!bar) return;

  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    bar.style.transform = `scaleX(${p})`;
    if (ring) {
      const len = 2 * Math.PI * 21;
      ring.style.strokeDashoffset = String(len * (1 - p));
    }
  };

  window.addEventListener('scroll', rafThrottle(update), { passive: true });
  window.addEventListener('resize', rafThrottle(update));
  update();
}

/* ---------- magnetic buttons -------------------------------------------- */
export function initMagnetic() {
  if (!finePointer() || reduceMotion()) return;

  $$('[data-magnetic]').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic) || 0.25;
    let raf = null;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const animate = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) {
        raf = requestAnimationFrame(animate);
      } else {
        raf = null;
      }
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(animate);
    };

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * strength;
      ty = (e.clientY - (r.top + r.height / 2)) * strength * 0.7;
      start();
    });

    el.addEventListener('pointerleave', () => {
      tx = 0;
      ty = 0;
      start();
    });

    el.addEventListener('blur', () => {
      tx = 0;
      ty = 0;
      start();
    });
  });
}

/* ---------- 3D tilt + spotlight for service cards ----------------------- */
export function initServiceTilt() {
  if (!finePointer() || reduceMotion()) return;

  $$('[data-tilt]').forEach((card) => {
    const MAX = 6; // degrees — restrained, architectural
    let rect = null;

    const onEnter = () => {
      rect = card.getBoundingClientRect();
      card.style.transition = 'box-shadow .5s ease';
    };

    const onMove = (e) => {
      if (!rect) rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * MAX * 2;
      const ry = (px - 0.5) * MAX * 2;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    };

    const onLeave = () => {
      rect = null;
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)';
    };

    card.addEventListener('pointerenter', onEnter);
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
  });
}

/* ---------- back to top + floating actions ------------------------------ */
export function initBackToTop({ lenis } = {}) {
  const btn = document.getElementById('backTop');
  const floats = document.querySelector('.float-actions');

  if (btn) {
    btn.addEventListener('click', () => {
      if (lenis) lenis.scrollTo(0, { duration: 1.4 });
      else window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
    });
  }

  /* The floating WhatsApp / quote pair only appears once the hero is behind
     the visitor, so it never overlaps the hero CTAs or trust strip. */
  if (floats) {
    const hero = document.getElementById('home');
    const contact = document.getElementById('contact');
    const update = () => {
      const pastHero = (hero ? hero.offsetHeight : window.innerHeight) - 80;
      floats.classList.toggle('is-on', window.scrollY > pastHero);
      // hide the pair while the contact form + its submit button are on screen
      if (contact) {
        const r = contact.getBoundingClientRect();
        const inContact = r.top < window.innerHeight * 0.85 && r.bottom > 0;
        floats.classList.toggle('is-at-contact', inContact);
      }
    };
    const onScroll = rafThrottle(update);
    window.addEventListener('scroll', onScroll, { passive: true });
    lenis?.on('scroll', onScroll);
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    // keep the pair clear of the mobile menu overlay
    const menu = document.getElementById('mobileMenu');
    const burger = document.getElementById('burger');
    [menu, burger].forEach((el) => {
      if (!el) return;
      if (typeof MutationObserver === 'undefined') return;
      new MutationObserver(() => {
        floats.classList.toggle('is-behind-menu', !!menu?.classList.contains('is-open'));
      }).observe(el, { attributes: true, attributeFilter: ['class', 'aria-expanded'] });
    });
  }
}

/* ---------- hero gold dust (cheap, CSS-animated) ------------------------ */
export function initHeroDust() {
  const holder = document.getElementById('heroDust');
  if (!holder || reduceMotion()) return;
  const count = window.innerWidth < 768 ? 10 : 18;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i += 1) {
    const s = document.createElement('i');
    s.style.left = `${Math.random() * 100}%`;
    s.style.bottom = `${Math.random() * 40}%`;
    s.style.setProperty('--dd', `${12 + Math.random() * 12}s`);
    s.style.setProperty('--delay', `${Math.random() * 14}s`);
    s.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
    const size = 2 + Math.random() * 2.2;
    s.style.width = `${size}px`;
    s.style.height = `${size}px`;
    frag.appendChild(s);
  }
  holder.appendChild(frag);
}
