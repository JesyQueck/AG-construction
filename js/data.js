/* ============================================================================
   AG Construction — SITE CONTENT & CONFIG
   ----------------------------------------------------------------------------
   This file is the single source of truth for *repeated / data-driven* content.
   Static section markup (hero, services, projects, process) lives inline in
   index.html — clearly commented — so it renders without JavaScript and stays
   crawlable. Edit those sections directly in the HTML.

   ── PLACEHOLDERS TO REPLACE BEFORE LAUNCH ───────────────────────────────────
   ✱ site.phone / phoneHref / whatsapp      → real phone number
   ✱ site.email / emailHref                 → real email address
   ✱ site.address                           → real address (+ map iframe in HTML)
   ✱ stats[]                                → confirmed figures
   ✱ testimonials[]                         → verified client reviews (remove the
                                              placeholder label in index.html too)
   ✱ Project photos                         → see README "Placeholders" section
   ========================================================================= */

export const site = {
  name: 'AG Construction & Refurbishment Ltd',
  shortName: 'AG Construction',
  domain: 'https://ag-construction-sepia.vercel.app/',

  /* PLACEHOLDER — replace */
  phone: '+44 (0)20 7946 0958',
  phoneHref: 'tel:+442079460958',
  whatsapp:
    "https://wa.me/442079460958?text=Hello%20AG%20Construction%2C%20I%27d%20like%20a%20quote%20for%20a%20project.",
  email: 'hello@ag-construction.co.uk',
  emailHref: 'mailto:hello@ag-construction.co.uk',
  address: 'Unit 3, 118 Camden Works, London NW1 9DR',
};

/* Project categories shown as filter chips. `id` must match the
   `data-category` attribute on each gallery card in index.html.
   Each chip has at least one card so the filter never returns an empty grid. */
export const filters = [
  { id: 'all', label: 'All Projects' },
  { id: 'refurbishment', label: 'Refurbishment' },
  { id: 'extension', label: 'Extensions' },
  { id: 'loft', label: 'Loft Conversions' },
  { id: 'interiors', label: 'Bathrooms & Kitchens' },
];

/* Navigation — used for active-section highlighting. */
export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'process', label: 'Process' },
  { id: 'testimonials', label: 'Clients' },
  { id: 'contact', label: 'Contact' },
];

/* Contact-form project types — matches the four services + commercial/other. */
export const projectTypes = [
  'Full Refurbishment',
  'Extension',
  'Loft Conversion',
  'Fitted Bathroom / Kitchen',
  'Commercial',
  'Other',
];

/* ---------------------------------------------------------------------------
   TESTIMONIALS  ⚠ PLACEHOLDERS — replace with verified client reviews.
   Basic HTML is supported in `quote` (used for the italic gold phrase).
   ------------------------------------------------------------------------- */
export const testimonials = [
  {
    quote:
      'AG Construction completely transformed our home. The team was professional, organised and genuinely cared about the finish — the quality of work is outstanding. <em>Highly recommended.</em>',
    name: 'John Smith',
    project: 'Full refurbishment · South West London',
    rating: 5,
    initials: 'JS',
  },
  {
    quote:
      'We hired AG Construction for our office renovation and were extremely satisfied. They completed the project on time, within budget, and worked neatly around a live office. <em>Will work with them again.</em>',
    name: 'Sarah Johnson',
    project: 'Commercial refurbishment · Shoreditch',
    rating: 5,
    initials: 'SJ',
  },
  {
    quote:
      'A professional team that delivers quality work. Their attention to detail and workmanship is exceptional — one of the best construction companies we’ve worked with.',
    name: 'Michael Brown',
    project: 'Two-storey extension · Surrey',
    rating: 4,
    initials: 'MB',
  },
  {
    quote:
      'I regularly collaborate with AG Construction on projects. Their craftsmanship is top-notch and they always go above and beyond to ensure client satisfaction. <em>The finish is always right.</em>',
    name: 'Emma Davis',
    project: 'Interior design collaboration',
    rating: 5,
    initials: 'ED',
  },
  {
    quote:
      'From the first site visit to handover everything was explained clearly. The loft is now the best room in the house — and the snag list was practically empty.',
    name: 'Daniel & Priya Shah',
    project: 'Loft conversion · Hertfordshire',
    rating: 5,
    initials: 'DS',
  },
];
