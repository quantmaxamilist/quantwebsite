// QuantWeb site copy, rewritten 8 Dec 2026 at Jack's request ("the old site was too AI, cliché; the point was to
// switch it up"). New wording, same facts: every claim below is one the old quantweb.co.uk already made, or a
// number measured for this build (src/data/lighthouse.json). Do not add claims that are not true.
// The 75 area pages (src/data/areas.json) keep the old site's wording because they are what ranks.

// No prices anywhere on the site (Jack, 8 Dec 2026: "we dont need to mention our prices at all").
// scripts/make-data.py strips them from the area pages too.
export const email = 'admin@quantweb.co.uk';
// Web3Forms access keys are public by design. Same key as the previous site, used when the env var is not set.
export const web3formsKey = import.meta.env.PUBLIC_WEB3FORMS_KEY || '299043d6-7680-42f6-9cef-c9d9133c6090';

export const meta = {
  // 8 Dec 2026 go-live: title and description keep the South & West Wales terms the old homepage ranked for,
  // so the redesign does not cost local rankings. Jack's UK-wide wording, to try later as a measured change:
  // 'QuantWeb | Web Design Studio for UK Businesses — Hand-Coded Websites'
  title: 'QuantWeb | Web Design South & West Wales — Pembrokeshire, Carmarthenshire, Swansea & Cardiff',
  description: 'QuantWeb — web design, apps, software and local SEO across South and West Wales. Fast, hand-coded websites for businesses in Pembrokeshire, Carmarthenshire, Ceredigion, Swansea, Neath Port Talbot, Bridgend, Cardiff, Newport and across the UK.',
};

export const links = {
  instagram: 'https://www.instagram.com/quantweb.studio/',
  reviews: 'https://www.google.com/maps/search/?api=1&query=QuantWeb+web+design+Wales',
  leaveReview: 'https://www.google.com/search?q=QuantWeb+web+design+Wales+reviews',
};

export const nav = [
  { label: 'Work', href: '/work' },
  { label: 'Services', href: '/#services' },
  { label: 'How it works', href: '/#how' },
  { label: 'Areas', href: '/web-design' },
];

export const hero = {
  eyebrow: 'Web design studio · UK wide',
  h1: { accent: 'Hand-coded', rest: 'websites for UK businesses.' },
  sub: 'QuantWeb is a small web studio. We design and build your site ourselves, and you see it before you commit.',
  cta: 'Start a project',
  cta2: 'See our work',
  // the quiet row under the hero: each figure is one the old site already stated (5.0 and 25+ are Jack's figures)
  facts: [
    { n: '5.0', l: 'Google rating', href: 'reviews' },
    { n: '25+', l: 'sites live' },
    { n: '~7 days', l: 'sign-off to launch' },
    { n: '1 day', l: 'to reply to an enquiry' },
  ],
};

export const work = {
  // the eyebrow and the "Six of our … live sites" line beside the heading were taken out at Jack's request (8 Dec 2026)
  h2: 'Recent projects',
  all: 'All ten sites',
  page: 'Ten live sites, built for businesses from Pembrokeshire to Fermanagh. Open any of them and try it on your phone.',
};

export const how = {
  eyebrow: 'How it works',
  h2: 'You see your site before you commit.',
  steps: [
    { t: 'Tell us about your business', p: 'Send the form or an email. We reply within one business day.' },
    { t: 'We design your site', p: 'Your own new site, not a mood board, so you can see it before you commit to anything.' },
    { t: 'One fixed quote', p: 'Agreed up front, before any work starts. What you see is what you pay. No monthly retainer.' },
    { t: 'Live in about a week', p: 'Most sites go live within about a week of sign-off. You own everything we build.' },
    { t: 'After launch', p: 'Hosting is billed yearly. Changes are usually turned around within a few working days.' },
  ],
};

export const measured = {
  eyebrow: 'Measured on your device',
  cap: 'seconds. That is how long this page took to load for you, just now.',
  h3: 'Slow sites lose people before they have read a word.',
  p: 'So we hand-code every site, with no page builders, and test it with Google Lighthouse, the tool Google uses to score a page out of 100.',
  note: 'Google Lighthouse, mobile, measured 7 Dec 2026. In order: performance, accessibility, best practices, SEO.',
};

// Three services in Jack's order (8 Dec 2026): websites, web apps / mobile apps, software.
export const services = {
  eyebrow: 'What we build',
  h2: 'Services',
  items: [
    { name: 'Websites', p: 'New sites and rebuilds, designed and hand-coded for your business. No templates, no page builders.', tags: ['New websites', 'Rebuilds', 'Local SEO', 'Hosting and changes'] },
    { name: 'Web apps and mobile apps', p: 'Apps your customers or your team use every day, built around how your business works.', tags: ['Web apps', 'Mobile apps', 'Client portals'] },
    { name: 'Software', p: 'Software for running your business, built to fit the way you already work.', tags: ['Booking systems', 'CMS', 'Dashboards', 'CRM systems'] },
  ],
  unsure: "Not sure which you need? Tell us about your business and we'll suggest the right setup.",
};

export const ledger = {
  eyebrow: 'The numbers',
  rows: [
    { l: 'Average rating on Google', n: '5.0', href: 'reviews', a: 'Read the reviews' },
    { l: 'Websites live across the UK', n: '25+' },
    { l: 'Welsh towns with their own local page', n: '62', href: '/web-design', a: 'See them' },
    { l: 'Days from sign-off to launch, for most sites', n: '~7' },
    { l: 'Business days to reply to an enquiry', n: '1' },
  ],
};

export const areas = {
  eyebrow: 'Where we work',
  h2: 'Based in South Wales. Working across the UK.',
  sub: 'We are based in South Wales. Projects run remotely with regular calls, so where you are is never a problem.',
  local: 'For local search we also keep a page for each of 62 towns in South and West Wales.',
  all: 'All 62 towns',
};

export const faq = {
  h2: 'Questions',
  // the homepage writes its FAQ structured data from this list
  items: [
    { q: 'I already have a website. Can you still help?', a: "Yes — we can rebuild it so it loads fast, ranks locally and brings in enquiries, or start with a website audit showing what's holding it back." },
    { q: 'How long does SEO take to work?', a: 'Local SEO can show movement within 6–8 weeks. Competitive UK-wide rankings typically take 3–6 months. We focus on quick local wins first, then build long-term authority.' },
    { q: 'Which areas do you cover?', a: 'The whole of the UK. We are based in South Wales and projects run remotely with regular calls, so location is never a problem. We also have a page for each of 62 towns across South and West Wales.' },
    { q: 'Who will I deal with?', a: 'QuantWeb is a small web studio based in South Wales. You deal directly with the people designing and building your site — no account managers or outsourcing.' },
    { q: 'What makes QuantWeb different?', a: 'We combine web design and SEO under one roof, and hand-code every site for performance — 98+ Lighthouse as standard. You deal directly with the people building your site, with no lock-in.' },
  ],
};

export const about = {
  h2: 'About QuantWeb',
  // two halves: the second is set in grey on the homepage
  lead: 'QuantWeb is a small web studio based in South Wales. We design and hand-code websites for tradespeople, local businesses and growing companies across the UK.',
  rest: 'No templates, no page builders, no account managers. You deal directly with the people designing and building your site.',
  p: 'QuantWeb is a small web studio based in South Wales. We hand-code websites for tradespeople, local businesses and growing companies across the UK. You deal directly with the people designing and building your site. No account managers, no outsourcing.',
};

export const enquiry = {
  eyebrow: 'Start a project',
  h2: 'Tell us about your business.',
  p: "We'll come back within one business day with a clear plan and a fixed quote.",
  fields: { name: 'Name', email: 'Email', phone: 'Phone (optional)', message: 'What do you need?' },
  cta: 'Send enquiry',
  agree: 'By sending this form you agree to our',
  prefer: 'Or email',
  place: 'Based in South Wales · Working across the UK',
};

export const footer = {
  cols: [
    { h: 'Services', items: [['Websites', '/#services'], ['Web apps and mobile apps', '/#services'], ['Software', '/#services']] },
    { h: 'Areas', items: [['West Wales', '/web-design/west-wales'], ['South Wales', '/web-design/south-wales'], ['Pembrokeshire', '/web-design/pembrokeshire'], ['Carmarthenshire', '/web-design/carmarthenshire'], ['All areas', '/web-design']] },
    { h: 'More', items: [['How it works', '/#how'], ['Questions', '/#faq'], ['Google reviews', links.reviews], ['llms.txt', '/llms.txt']] },
    { h: 'QuantWeb', items: [['Work', '/work'], ['About', '/#about'], ['Get a quote', '/#contact'], ['Privacy Policy', '/privacy'], ['Instagram', links.instagram]] },
  ],
};
