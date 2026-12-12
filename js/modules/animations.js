/* ============================================================================
   AG Construction — animation engine
   • Hero choreography (plays on preloader reveal)
   • Masked word-by-word text reveals
   • Staggered section reveals + counters + parallax
   • Scrubbed process timeline (SVG stroke-dashoffset)
   All transforms/opacity only. Fully bypassed for reduced-motion users.
   ========================================================================= */

import { $, $$, reduceMotion, clamp, onceInView } from '../lib/utils.js';

const gsap = window.gsap;
const ST = window.ScrollTrigger;

if (gsap && ST) gsap.registerPlugin(ST);

/* ---------------------------------------------------------------------------
   Split a heading into masked words while preserving <em>/<br> markup.
   Returns the inner spans (what we animate).
   ------------------------------------------------------------------------- */
function splitWords(root) {
  const textNodes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.nodeValue && node.nodeValue.trim()
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT,
  });
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  const inners = [];
  textNodes.forEach((node) => {
    const frag = document.createDocumentFragment();
    node.nodeValue.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        frag.appendChild(document.createTextNode(' '));
        return;
      }
      const outer = document.createElement('span');
      outer.className = 'w';
      const inner = document.createElement('span');
      inner.className = 'w__i';
      inner.textContent = part;
      outer.appendChild(inner);
      frag.appendChild(outer);
      inners.push(inner);
    });
    node.parentNode.replaceChild(frag, node);
  });
  return inners;
}

/* ---------------------------------------------------------------------------
   HERO — runs at the moment the preloader curtain opens.
   ------------------------------------------------------------------------- */
export function playHeroIntro() {
  const hero = $('#home');
  if (!hero) return;

  if (!gsap || reduceMotion()) {
    hero.classList.add('hero--ready');
    return;
  }

  const words = splitWords($('[data-hero="title"]'));
  const eyebrow = $('[data-hero="eyebrow"]');
  const sub = $('[data-hero="sub"]');
  const cta = $('[data-hero="cta"]');
  const foot = $('[data-hero="foot"]');
  const img = $('#heroImg');

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.set(hero, { autoAlpha: 1 })
    .from(eyebrow, { y: 16, opacity: 0, duration: 0.8 }, 0.05)
    .from(words, {
      yPercent: 115,
      duration: 1.15,
      stagger: 0.055,
      ease: 'power4.out',
    }, 0.12)
    .from(sub, { y: 24, opacity: 0, duration: 0.9 }, 0.55)
    .from(cta ? Array.from(cta.children) : [], {
      y: 22,
      opacity: 0,
      duration: 0.8,
      stagger: 0.09,
    }, 0.7)
    .from(foot, { y: 18, opacity: 0, duration: 0.9 }, 0.9)
    .from(img, { scale: 1.16, duration: 2.4, ease: 'power2.out' }, 0);

  // Signature line: subtle, continuous Ken Burns drift after the intro.
  tl.to(img, {
    scale: 1.03,
    duration: 18,
    ease: 'none',
    repeat: -1,
    yoyo: true,
  }, 2.2);

  hero.classList.add('hero--ready');
}

/* ---------------------------------------------------------------------------
   HERO parallax — content leaves slower, image drifts, all scrubbed.
   ------------------------------------------------------------------------- */
export function initHeroParallax() {
  if (!gsap || !ST || reduceMotion()) return;
  const hero = $('#home');
  if (!hero) return;

  gsap.to('.hero__media', {
    yPercent: 14,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });

  gsap.to('.hero__inner', {
    yPercent: -18,
    opacity: 0.1,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });

  gsap.to('.hero__foot', {
    opacity: 0,
    y: -30,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: '20% top', end: 'bottom top', scrub: true },
  });
}

/* ---------------------------------------------------------------------------
   SECTION REVEALS
   data-reveal="fade"  → fade + rise
   data-reveal="lines" → masked word stagger (headings)
   data-reveal="card"  → rise + slight scale, staggered inside its parent
   ------------------------------------------------------------------------- */
export function initReveals() {
  const targets = $$('[data-reveal]');
  if (!targets.length) return;

  if (!gsap || !ST || reduceMotion()) {
    targets.forEach((el) => el.classList.add('is-revealed'));
    $$('[data-reveal="lines"]').forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  targets.forEach((el) => {
    const kind = el.dataset.reveal;

    if (kind === 'lines') {
      const words = splitWords(el);
      gsap.set(words, { yPercent: 115 });
      gsap.to(words, {
        yPercent: 0,
        duration: 1.05,
        stagger: 0.045,
        ease: 'power4.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        onStart: () => el.classList.add('is-revealed'),
      });
      return;
    }

    if (kind === 'card') {
      // Cards inside a shared parent stagger together.
      const parent = el.parentElement;
      const siblings = parent ? $$('[data-reveal="card"]', parent) : [el];
      const i = siblings.indexOf(el);
      gsap.from(el, {
        y: 44,
        opacity: 0,
        duration: 0.9,
        delay: clamp(i, 0, 8) * 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: parent || el, start: 'top 82%', once: true },
      });
      return;
    }

    gsap.from(el, {
      y: 32,
      opacity: 0,
      duration: 0.95,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // About image: clip-path reveal + frame offset drift
  const media = $('#aboutMedia');
  if (media) {
    ST.create({
      trigger: media,
      start: 'top 80%',
      once: true,
      onEnter: () => media.classList.add('is-revealed'),
    });
    gsap.to(media.querySelector('img'), {
      yPercent: -7,
      ease: 'none',
      scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  }

  // Gentle parallax on project imagery (subtle depth inside cards)
  $$('.card__media img').forEach((img) => {
    gsap.fromTo(
      img,
      { yPercent: -2.5 },
      {
        yPercent: 2.5,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('.card'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  });
}

/* ---------------------------------------------------------------------------
   COUNTERS — count up on first view; final values remain as no-JS fallback.
   ------------------------------------------------------------------------- */
export function initCounters() {
  const wrap = $('#stats');
  if (!wrap) return;

  const run = (el) => {
    const target = parseInt(el.dataset.count || '0', 10);
    const dur = 1700;
    const t0 = performance.now();

    if (reduceMotion() || !gsap) {
      el.textContent = String(target);
      return;
    }

    const step = (now) => {
      const t = clamp((now - t0) / dur, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      el.textContent = String(Math.round(eased * target));
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = String(target);
    };
    requestAnimationFrame(step);
  };

  onceInView(wrap, () => {
    $$('.counter', wrap).forEach((el, i) => {
      window.setTimeout(() => run(el), i * 120);
    });
  }, { threshold: 0.4 });
}

/* ---------------------------------------------------------------------------
   PROCESS TIMELINE — the gold rail draws with the scroll and each step lights
   up as the line reaches its marker.
   ------------------------------------------------------------------------- */
export function initProcessTimeline() {
  const timeline = $('#timeline');
  const path = $('#timelinePath');
  if (!timeline || !path) return;

  const steps = $$('[data-step]', timeline);

  if (reduceMotion() || !gsap || !ST) {
    steps.forEach((s) => s.classList.add('is-active'));
    if (path) path.style.strokeDasharray = '0';
    return;
  }

  path.style.strokeDasharray = '100';
  path.style.strokeDashoffset = '100';

  gsap.to(path, {
    strokeDashoffset: 0,
    ease: 'none',
    scrollTrigger: {
      trigger: timeline,
      start: 'top 62%',
      end: 'bottom 72%',
      scrub: 0.6,
    },
  });

  steps.forEach((step) => {
    ST.create({
      trigger: step,
      start: 'top 66%',
      end: 'bottom 40%',
      toggleClass: { targets: step, className: 'is-active' },
    });
    gsap.from(step, {
      y: 26,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: step, start: 'top 84%', once: true },
    });
  });
}

/* ---------------------------------------------------------------------------
   Section theme hand-off: map light/dark to the page chrome (header + progress)
   ------------------------------------------------------------------------- */
export function initSectionThemes() {
  if (!ST) return;
  const header = $('#header');
  $$('.theme-light').forEach((section) => {
    ST.create({
      trigger: section,
      start: 'top 12%',
      end: 'bottom 12%',
      onToggle: (self) => header?.classList.toggle('on-light', self.isActive),
    });
  });
}
