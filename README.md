# AG Construction & Refurbishment Ltd — Website

A cinematic, single-page site for a UK construction & refurbishment studio.
Static HTML, CSS and ES modules — no build step, no framework lock-in, deployable
to Vercel (or any static host) exactly as-is.

**Live structure:** Hero → About + stats → Services → Projects → Process →
Testimonials → CTA band → Contact → Footer.

---

## 1. Run it locally

```bash
# any static server works; ES modules need http(s), not file://
npx serve .              # → http://localhost:3000
# or
python3 -m http.server 4173
```

Then open the printed URL.

```bash
# optional: rebuild the optimised WebP imagery from /Asset
./scripts/build-assets.sh   # needs ImageMagick + python3
```

## 2. Deploy to Vercel

```bash
npm i -g vercel
vercel            # preview
vercel --prod     # production
```

No configuration needed — Vercel serves the folder as a static site.
If you deploy to a **custom domain**, do a find-and-replace of
`https://ag-construction-sepia.vercel.app/` in:

* `index.html` — canonical, `og:*`, `twitter:*`, JSON-LD `@id`/`url`/`logo`/`image`
* `robots.txt` — sitemap URL
* `sitemap.xml` — `<loc>`

---

## 3. File map

```
index.html                  all sections, inline SVG icon sprite, JSON-LD
css/style.css               design system + every component (commented, 22 sections)
js/app.js                   entry point / boot order
js/data.js                  testimonials, filters, nav, contact details
js/lib/utils.js             helpers (no dependencies)
js/modules/
  smooth-scroll.js          Lenis ⇄ GSAP ScrollTrigger integration
  preloader.js              logo wipe, counter, curtain reveal
  navigation.js             sticky/frosted header, active section, mobile menu
  cursor.js                 gold dot + trailing ring ("View" over cards)
  effects.js                progress bar, magnetic buttons, tilt, hero dust
  animations.js             hero choreography, masked text reveals, counters, timeline
  projects.js               GSAP Flip filtering, lightbox, before/after
  testimonials.js           slider rendered from data.js
  contact.js                validation, states, newsletter
vendor/                     self-hosted GSAP + ScrollTrigger + Flip + Lenis
assets/fonts/               self-hosted Fraunces + Manrope (OFL)
assets/img/                 optimised WebP + logo + placeholders CSS
Asset/                      original source photography (untouched)
scripts/build-assets.sh     image pipeline
```

**Why self-hosted libraries?** GSAP, ScrollTrigger, Flip and Lenis are vendored
under `vendor/` with their licence files — no CDN round-trip, no third-party
availability risk, and a stable version you control. Fonts are self-hosted and
preloaded for the same reason.

---

## 4. ⚠ Placeholders to replace before launch

Everything below is fake/stand-in. Nothing here should go live unchanged.

### Contact details (currently invented)

| Where | Value | Files |
| --- | --- | --- |
| Phone | `+44 (0)20 7946 0958` | `index.html`, `js/data.js` |
| Email | `hello@ag-construction.co.uk` | `index.html`, `js/data.js` |
| Address | `Unit 3, 118 Camden Works, London NW1 9DR` | `index.html`, `js/data.js` |
| WhatsApp | `https://wa.me/442079460958` | `index.html` (3 links), `js/data.js` |
| Map | Google Maps embed for **Camden Town**, not the real address | `index.html` `.map iframe` |

Search for `7946` and `Camden` to catch every occurrence. In `js/data.js` update
`phone`, `phoneHref`, `whatsapp`, `email`, `emailHref`, `address`.

### Testimonials — 5 invented reviews

`js/data.js` → `testimonials[]`. Replace with verified quotes, then delete the
placeholder note under the slider (`.tst__note` in `index.html`).

### Statistics — unverified figures

`15+` years · `100+` projects · `50+` clients appear **twice**: in
`index.html` (`.stats` markup + `data-count`) and `js/data.js` (`stats`).
The HTML values are the no-JS fallback, so keep both in sync.

### Project photography — 6 cards, real slots listed

The archive only contains bathroom interiors, so cards are wired to the closest
available images. Replace the files in place (same names) and each card updates
automatically:

| # | Project | Grid thumb | Lightbox | Suggested real shot |
| --- | --- | --- | --- | --- |
| 01 | Modern Apartment Refurbishment | `assets/img/interior-refurb-800.webp` | `assets/img/interior-refurb-1400.webp` | wide living space, 4:3 |
| 02 | Two-Storey Extension | `assets/img/project-5-500.webp` | `assets/img/project-5-900.webp` | exterior / garden room |
| 03 | Modern Loft Conversion | `assets/img/project-3-500.webp` | `assets/img/project-3-900.webp` | loft room, skylights |
| 04 | Luxury Bathroom | `assets/img/project-4-500.webp` | `assets/img/project-4-900.webp` | finished en-suite |
| 05 | Office Refurbishment | `assets/img/project-1-500.webp` | `assets/img/project-1-900.webp` | commercial interior |
| 06 | Modern Kitchen | `assets/img/project-6-crop.webp` | `assets/img/project-6-crop.webp` | kitchen, 4:5 |

The About portrait uses its own composition, `assets/img/about-portrait.webp`
(a 4:5 crop of `Asset/project 3.jpg`), so it never repeats a gallery tile. If
you shoot a real About image, drop it in `Asset/` and update the single
`#aboutMedia` `<img>`.

After swapping the sources in `Asset/`, run `./scripts/build-assets.sh`. Also
update each card's `alt`, `data-title`, `data-location` and `data-description`
in `index.html`, and the same fields for the lightbox.

### Before/after slider

`#compare` in `index.html` currently uses the **same** bathroom photo for both
sides (the "before" is graded down so the interaction is demonstrable). Swap
`.compare__before img` and `.compare__after img` for a genuine pair and remove
the "Placeholder pair" caption in `.compare__foot`.

### Service card imagery

Each service card has a hover background (`assets/img/project-*.webp`) that is
thematic, not literal. Point them at the right photos when available.

### Legal pages

`#privacy`, `#terms`, `#cookies` are stub anchors. Add real pages or point them
at your policy documents.

### Social links

Instagram `ag__construction` and Facebook `AdrianGoracy` were carried over from
the original site — confirm they are the current accounts.

---

## 5. Design system (quick reference)

| Token | Value | Use |
| --- | --- | --- |
| `--ink` | `#0E0F11` | dark base |
| `--bone` | `#F5F2EC` | light sections |
| `--brass-300` → `--brass-200` | `#B8935A` → `#D9B77E` | accent gradient |
| `--muted-on-dark` | `#9BA0A8` | secondary text (AA on ink) |
| `--muted-on-light` | `#5D5B55` | secondary text (5.6:1 on bone) |
| `--font-display` | Fraunces | headings |
| `--font-body` | Manrope | body / UI |
| `--section-y` | `clamp(96px, 11vw, 160px)` | section rhythm |
| `--maxw` | `1280px` | content width |

Sections alternate `--ink` / `.theme-light` (`--bone`). Rounded corners are 2–4px
by design. Gold hairlines are 1px. A fixed grain layer (≈5% opacity, overlay
blend) sits above the page at `z-index: 150`.

**Motion:** Lenis drives inertial scroll; ScrollTrigger is synced to Lenis' rAF
loop. All animation is transform/opacity only. `prefers-reduced-motion: reduce`
disables the preloader, smooth scroll, parallax, tilt, cursor, marquees and all
reveals — the page renders fully static and complete.

---

## 6. Accessibility & SEO checklist

- [x] Semantic landmarks, `h1` → `h3` hierarchy
- [x] Skip link, visible `:focus-visible` ring on every control
- [x] All interactive controls ≥ 44px tall on touch
- [x] `aria-pressed` filters, `aria-current` nav/testimonial dots,
      `aria-live` counters/form status/count
- [x] Lightbox + mobile menu: focus trap, `Esc` to close, focus restore
- [x] Descriptive `alt` on content images, `alt=""` on decorative
- [x] Real OG/Twitter URLs and a generated 1200×630 social card
- [x] `GeneralContractor` JSON-LD with services, hours and area served
- [x] `robots.txt`, `sitemap.xml`, SVG favicon + PNG fallbacks + manifest
- [x] No horizontal scroll from 360px → 1920px+
- [x] CLS ≈ 0 (all images have width/height or aspect-ratio containers)
- [x] `prefers-reduced-motion` renders the full page statically — including
      the clip-path image reveal, which is forced to its end state
- [x] Floating WhatsApp / quote pair only appears below the hero, so it never
      covers the hero CTAs or trust strip on a phone

## 7. Form submission

`js/modules/contact.js` has one obvious switch:

```js
const ACTION_ENDPOINT = ''; // e.g. 'https://formspree.io/f/xxxxxxx'
```

* **Empty** → the form opens a pre-filled email to `site.emailHref` and shows
  the success state. Works on a purely static host with zero backend.
* **Set** → it POSTs JSON to that endpoint (Formspree, Basin, Netlify Forms,
  your own API) and only shows success on a 2xx response.

Validation messages are friendly and inline; the honeypot field silently drops
bots. Swap the artificial 1.1s delay for real network latency once an endpoint
is connected.

## 8. What was verified

Headless Chrome (1440×900, 834×1112, 390×844, plus a 360→1920 sweep):

| Check | Result |
| --- | --- |
| Horizontal scroll | none at 360, 390, 480, 640, 768, 834, 1024, 1280, 1440, 1920 |
| Project grid heights | no collapsed cards at any of those widths |
| Filters | Extensions → 1 card / "1 project"; All → 6 cards, mosaic restored |
| Lightbox | opens on the clicked card, `04 / 06` → `05 / 06` with arrows, `Esc` closes |
| Form | empty submit → 4 inline errors, focus to name; filled → success panel |
| Mobile menu | 7 links + contacts + CTA, `aria-expanded` flips |
| Console | 0 page errors on desktop and mobile |
| Reduced motion | static full page, counters land on 15 / 100 / 50, no hidden images |

Mobile Lighthouse-style run at 390×844, 4× CPU throttle, 9 Mbps:
**FCP/LCP 792 ms · CLS 0.0003 · 26 requests · 632 KB transferred · 2 long tasks.**

The only network failure in a sandboxed run is the Google Maps iframe, which
cannot reach `google.com` from the test environment — it loads normally in a
real browser.

## 9. Licence notes

GSAP, ScrollTrigger and Flip are © GreenSock and used under the
[GSAP standard licence](https://gsap.com/standard-license) (free for this use).
Lenis is MIT. Fraunces and Manrope are licensed under the SIL Open Font License
(copies in `assets/fonts/`).
