/* ============================================================================
   AG Construction — projects
   • Animated filtering (GSAP Flip; graceful CSS fallback)
   • Fullscreen lightbox with keyboard + swipe + card→image morph
   • Before/after comparison slider
   ========================================================================= */

import { $, $$, clamp, reduceMotion, lockScroll, trapFocus } from '../lib/utils.js';

const gsap = window.gsap;
const Flip = window.Flip;

/* ---------------------------------------------------------------------------
   FILTERING
   ------------------------------------------------------------------------- */
export function initFilters() {
  const grid = $('#projectsGrid');
  const buttons = $$('.filter');
  const countEl = $('#filterCount');
  if (!grid || !buttons.length) return;

  const cards = $$('.card', grid);
  let current = 'all';
  let busy = false;

  const updateCount = (n) => {
    if (countEl) countEl.textContent = `${n} project${n === 1 ? '' : 's'}`;
  };

  const setPressed = (id) => {
    buttons.forEach((b) => {
      const on = b.dataset.filter === id;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };

  const gridAllClass = (id) => grid.classList.toggle('is-all', id === 'all');

  const apply = (id) => {
    if (busy || id === current) return;

    const visible = cards.filter((c) => id === 'all' || c.dataset.category === id);

    // No GSAP → simple swap with a CSS fade
    if (!gsap || !Flip || reduceMotion()) {
      cards.forEach((c) => {
        const show = visible.includes(c);
        c.classList.toggle('is-hidden', !show);
      });
      gridAllClass(id);
      updateCount(visible.length);
      current = id;
      setPressed(id);
      return;
    }

    busy = true;

    // 1. Capture current layout of visible cards
    const state = Flip.getState(cards.filter((c) => !c.classList.contains('is-hidden')), {
      props: 'opacity, transform',
    });

    // 2. Apply the new visibility
    cards.forEach((c) => {
      const show = visible.includes(c);
      c.classList.toggle('is-hidden', !show);
    });

    // 3. Switch the mosaic mode, then animate layout + fade new entrants
    gridAllClass(id);

    Flip.from(state, {
      duration: 0.7,
      ease: 'power3.inOut',
      scale: true,
      absolute: true,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { opacity: 0, scale: 0.96, y: 24 },
          { opacity: 1, scale: 1, y: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out' }
        ),
      onLeave: (els) =>
        gsap.to(els, { opacity: 0, scale: 0.97, duration: 0.35, ease: 'power2.in' }),
      onComplete: () => {
        // Fix: Flip's absolute positioning can leave inline transforms behind.
        gsap.set(cards.filter((c) => !c.classList.contains('is-hidden')), { clearProps: 'transform,position,width,height' });
        busy = false;
        window.ScrollTrigger?.refresh();
      },
    });

    updateCount(visible.length);
    current = id;
    setPressed(id);
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => apply(btn.dataset.filter));
  });

  updateCount(cards.length);
}

/* ---------------------------------------------------------------------------
   LIGHTBOX
   ------------------------------------------------------------------------- */
export function initLightbox({ lenis } = {}) {
  const lb = $('#lightbox');
  if (!lb) return;

  const cards = $$('.card[data-lightbox]');
  const img = $('#lbImg');
  const count = $('#lbCount');
  const title = $('#lbTitle');
  const desc = $('#lbDesc');
  const wrap = $('#lbWrap');
  const closeBtn = $('#lbClose');
  const prevBtn = $('#lbPrev');
  const nextBtn = $('#lbNext');

  let index = 0;
  let releaseFocus = null;
  let open = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchActive = false;

  const visibleCards = () => cards.filter((c) => !c.classList.contains('is-hidden'));

  const pad = (n) => String(n).padStart(2, '0');

  const render = (animate = true) => {
    const list = visibleCards();
    const card = list[index];
    if (!card) return;

    const full = card.getAttribute('href');
    const cardTitle = card.dataset.title || '';
    const cardDesc = card.dataset.description || '';
    const altImg = card.querySelector('img')?.alt || cardTitle;

    lb.classList.remove('is-ready');

    const load = () => {
      img.alt = altImg;
      count.textContent = `${pad(index + 1)} / ${pad(list.length)}`;
      title.textContent = cardTitle;
      desc.textContent = cardDesc;
      requestAnimationFrame(() => lb.classList.add('is-ready'));
    };

    if (!animate) {
      img.src = full;
      if (img.complete) load();
      else img.addEventListener('load', load, { once: true });
      return;
    }

    img.style.opacity = '0';
    const pre = new Image();
    pre.onload = () => {
      img.src = full;
      load();
    };
    pre.onerror = () => {
      img.src = full;
      load();
    };
    pre.src = full;
    // cache hit
    if (pre.complete) pre.onload();
  };

  const openAt = (card) => {
    const list = visibleCards();
    index = list.indexOf(card);
    open = true;
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    lockScroll(true, lenis);
    render(false);
    releaseFocus = trapFocus(lb, { initialFocus: closeBtn });

    // Card → image morph: a presentation-only clone glides up into place.
    if (gsap && !reduceMotion()) {
      const thumb = card.querySelector('img');
      if (thumb) {
        const r = thumb.getBoundingClientRect();
        const clone = thumb.cloneNode(true);
        Object.assign(clone.style, {
          position: 'fixed',
          left: `${r.left}px`,
          top: `${r.top}px`,
          width: `${r.width}px`,
          height: `${r.height}px`,
          objectFit: 'cover',
          borderRadius: '4px',
          zIndex: '276',
          willChange: 'transform',
        });
        document.getElementById('morphLayer')?.appendChild(clone);
        const target = wrap.getBoundingClientRect();
        gsap.to(clone, {
          left: target.left + Math.max(0, (target.width - Math.min(target.width, 900)) / 2),
          top: target.top,
          width: Math.min(target.width, 900),
          height: target.height,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.inOut',
          onComplete: () => clone.remove(),
        });
      }
    }
  };

  const close = ({ restore = true } = {}) => {
    if (!open) return;
    open = false;
    lb.classList.remove('is-open', 'is-ready');
    lb.setAttribute('aria-hidden', 'true');
    lockScroll(false, lenis);
    releaseFocus?.();
    releaseFocus = null;
    if (restore) {
      const list = visibleCards();
      list[clamp(index, 0, list.length - 1)]?.focus({ preventScroll: true });
    }
  };

  const go = (dir) => {
    const list = visibleCards();
    if (!list.length) return;
    index = (index + dir + list.length) % list.length;
    render(true);
  };

  cards.forEach((card) => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      openAt(card);
    });
    // Serve the full image on keyboard activation too
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openAt(card);
      }
    });
  });

  closeBtn?.addEventListener('click', () => close());
  prevBtn?.addEventListener('click', () => go(-1));
  nextBtn?.addEventListener('click', () => go(1));
  lb.addEventListener('click', (e) => {
    // The stage is full-bleed; only the letterboxed backdrop should close.
    if (e.target === lb || e.target === wrap || e.target.classList.contains('lightbox__stage')) {
      close();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  });

  // Swipe (pointer events; vertical gestures are ignored)
  lb.addEventListener('pointerdown', (e) => {
    touchActive = true;
    touchStartX = e.clientX;
    touchStartY = e.clientY;
  });
  lb.addEventListener('pointerup', (e) => {
    if (!touchActive) return;
    touchActive = false;
    const dx = e.clientX - touchStartX;
    const dy = e.clientY - touchStartY;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      go(dx < 0 ? 1 : -1);
    }
  });
}

/* ---------------------------------------------------------------------------
   BEFORE / AFTER slider
   ------------------------------------------------------------------------- */
export function initCompare() {
  const range = $('#compareRange');
  const stage = $('#compareStage');
  const after = $('#compareAfter');
  if (!range || !stage || !after) return;

  const set = (v) => {
    const clamped = clamp(v, 0, 100);
    after.style.clipPath = `inset(0 0 0 ${clamped}%)`;
    range.setAttribute('aria-valuetext', `${clamped} percent after`);
  };

  range.addEventListener('input', () => set(Number(range.value)));
  set(Number(range.value));

  // Drag anywhere on the stage
  let dragging = false;
  const fromEvent = (e) => {
    const r = stage.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
    range.value = String(Math.round(((e.clientX - r.left) / r.width) * 100));
  };
  stage.addEventListener('pointerdown', (e) => {
    if (e.target === range) return; // let the native range handle itself
    dragging = true;
    stage.setPointerCapture?.(e.pointerId);
    fromEvent(e);
  });
  stage.addEventListener('pointermove', (e) => {
    if (dragging) fromEvent(e);
  });
  const stop = () => { dragging = false; };
  stage.addEventListener('pointerup', stop);
  stage.addEventListener('pointercancel', stop);

  // Keyboard support on the stage for non-range users
  stage.tabIndex = 0;
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const delta = e.key === 'ArrowLeft' ? -5 : 5;
      const next = clamp(Number(range.value) + delta, 0, 100);
      range.value = String(next);
      set(next);
    }
  });
}
