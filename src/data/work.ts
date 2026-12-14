// Case studies. Rewritten in plain words on 8 Dec 2026 at Jack's request; the facts are those of the old /work page.
// Goldtrop Fishing and Loughside Boat Sales are NEW (added 7 Dec 2026): written from the project records and each
// client's live site, for Jack to approve.
// Blue Palm added 14 Dec 2026 at Jack's suggestion: live on its own domain with a QuantWeb credit; facts from its live site.
// The Boxed Fresh Meals Co. was taken off the site at Jack's request (8 Dec 2026); /work/boxed-fresh redirects to /work.
// `tier: 'list'` keeps the copy and link on /work without showing the design large.
import lighthouse from './lighthouse.json';

export type Case = {
  slug: string; name: string; tag: string; meta: string; url: string; domain: string;
  title: string; blurb: string; challenge: string; did: string; chips: string[];
  bg: string; fg: string; ac: string; acfg: string; tier: 'feature' | 'list'; isNew?: boolean;
};

export const cases: Case[] = [
  { slug: 'goldtrop-fishing', name: 'Goldtrop Fishing', tag: 'Fishing lures & online shop', meta: 'Hand-carved fishing lures · Wales', url: 'https://goldtropfishing.com', domain: 'goldtropfishing.com',
    title: 'A new online shop for Goldtrop Fishing', blurb: "An online shop for hand-carved fishing lures. The oval in their logo became the window onto their footage, and every lure is shown held in a hand.",
    challenge: "Goldtrop sell hand-carved, hand-painted lures. They wanted a shop that looked like nothing else in fishing.",
    did: "A shop built from scratch on their Shopify catalogue. The logo's oval is a film window, every lure is cut out and shown in a hand, you can shop by weight, and anglers' catches have their own wall.",
    chips: ['Shopify Store', 'Shop by Weight', 'Custom Lures', 'Journal', 'Catch Wall'], bg: '#EDE8DD', fg: '#0A0A0A', ac: '#0A0A0A', acfg: '#EDE8DD', tier: 'feature', isNew: true },
  { slug: 'voyager-camper-conversions', name: 'Voyager Camper Conversions', tag: 'Automotive', meta: 'Bespoke camper vans · Wrexham, North Wales', url: 'https://voyagercamperconversions.com', domain: 'voyagercamperconversions.com',
    title: 'A full rebrand for Voyager Camper Conversions', blurb: "A black-and-white rebrand for a camper van builder in Wrexham. Every van in stock has its own page and gallery.",
    challenge: "Voyager had a dated red site, an old stock photo on the homepage and stock lists that were out of date.",
    did: "A full rebrand in black and white. The homepage opens on their own van, every van in stock has its own page and gallery, and there are pages for conversions, hire and finance.",
    chips: ['Rebrand', 'Stock Listings', 'Vehicle Detail Pages', 'Hire & Finance Pages', 'Local SEO'], bg: '#0B0B0D', fg: '#FFFFFF', ac: '#FFFFFF', acfg: '#0B0B0D', tier: 'feature' },
  { slug: 'asteria', name: 'Asteria', tag: 'Wedding platform', meta: 'Wedding planning platform · UK', url: 'https://asteria-events.com', domain: 'asteria-events.com',
    title: 'Launching Asteria, a new way to plan a wedding', blurb: "The launch site for a wedding-planning start-up, with a working wedding builder and previews of both of its apps.",
    challenge: "Asteria is a new wedding-planning start-up. It needed a launch site, and previews of its platform to test with couples and suppliers before the full build.",
    did: "A calm site in olive and ivory on its own domain, with a wedding builder you can use, previews of the couple app and the supplier app, and early-access sign-up forms.",
    chips: ['Brand & Website', 'Interactive Builder', 'Couple & Supplier Previews', 'Early-access Forms', 'Next.js'], bg: '#EFE8DF', fg: '#2B2B22', ac: '#565A38', acfg: '#EFE8DF', tier: 'feature' },
  { slug: 'loughside-boat-sales', name: 'Loughside Boat Sales', tag: 'Marine', meta: 'Boat sales, brokerage & servicing · Fermanagh', url: 'https://www.loughsideboatsales.co.uk', domain: 'loughsideboatsales.co.uk',
    title: 'Boats, brokerage and servicing for Loughside Boat Sales', blurb: "Boat sales, brokerage, detailing and servicing in Fermanagh, with boats and trailers the owner lists himself.",
    challenge: "Loughside needed its boats for sale, brokerage, detailing and servicing on one clear site, with listings it could keep up to date itself.",
    did: "A site built around the four things Loughside does, taken from the four blades of the propeller in its logo. Boats and trailers for sale are managed from a simple listings system, each with its own page.",
    chips: ['Boats for Sale', 'Listings System', 'Brokerage', 'Detailing & Servicing', 'Trailers'], bg: '#0B1A33', fg: '#F3F6F8', ac: '#3B4FC4', acfg: '#FFFFFF', tier: 'feature', isNew: true },
  { slug: 'blue-palm', name: 'Blue Palm', tag: 'Property & accommodation', meta: 'Serviced apartments · Cardiff', url: 'https://www.bluepalmproperty.co.uk', domain: 'bluepalmproperty.co.uk',
    title: 'Corporate stays in Cardiff for Blue Palm', blurb: "Serviced apartments in Pontcanna, Cardiff, for professionals on assignment. Every apartment has its own page and gallery, with separate pages for companies and landlords.",
    challenge: "Blue Palm lets serviced apartments in Pontcanna to professionals, relocating staff and production teams, and manages homes for landlords. It needed one site that speaks to both.",
    did: "A site in navy and cream with an editorial serif. The homepage opens on one of their apartments, each of the nine apartments has its own page and photo gallery, companies, landlords and Pontcanna have their own pages, and stays are booked through an enquiry form.",
    chips: ['Apartment Pages', 'Photo Galleries', 'Corporate Stays', 'Landlord Pages', 'Enquiry Form', 'Blog'], bg: '#F5F2EB', fg: '#0A1330', ac: '#213D99', acfg: '#FFFFFF', tier: 'feature', isNew: true },
  { slug: 'dream-home-mortgages', name: 'Dream Home Mortgages', tag: 'Mortgages & finance', meta: 'Fee-free mortgage broker · Wakefield', url: 'https://dreamhomemortgages.co.uk', domain: 'dreamhomemortgages.co.uk',
    title: 'A bold, compliant site for Dream Home Mortgages', blurb: "A fee-free mortgage broker in Wakefield. Gold and black, clear about who they help, with every FCA line where it has to be.",
    challenge: "A fee-free mortgage broker needed a bold site people would trust, that says who they help and carries every FCA disclaimer in the right place.",
    did: "A gold-and-black site with a section for first-time buyers, the self-employed and landlords, a three-step process, the full FCA regulatory text and a working contact form, live on their own domain.",
    chips: ['Bold Brand Design', 'Multi-page Build', 'FCA Compliance', 'Web3Forms', 'Local SEO'], bg: '#FFC400', fg: '#111111', ac: '#111111', acfg: '#FFC400', tier: 'feature' },
  { slug: 'jaggerz-takeaway', name: 'Jaggerz Takeaway', tag: 'Food & takeaway', meta: 'Fresh food & coffee · Narberth, Wales', url: 'https://jaggerztakeaway.co.uk', domain: 'jaggerztakeaway.co.uk',
    title: 'Putting Jaggerz on the map in Narberth', blurb: "A takeaway in Narberth. The real menu, opening hours, Google reviews and a button that rings the shop.",
    challenge: "A new takeaway in Narberth needed a site that showed its real menu and prices and made it easy for locals to call or find them.",
    did: "A warm one-page site with the real menu, live opening hours, real Google reviews and click-to-call, plus local SEO so it ranks for \"takeaway Narberth\". Built in days, on a custom domain.",
    chips: ['Brand-aligned Design', 'Real Menu & Pricing', 'Mobile Responsive', 'Google Reviews', 'Local SEO', 'Click-to-Call'], bg: '#141210', fg: '#F5F1E8', ac: '#C8642D', acfg: '#FFFFFF', tier: 'feature' },
  { slug: 'rs1-capital', name: 'RS1 Capital', tag: 'Finance & investment', meta: 'Investment, lending & advisory · London / Spain', url: 'https://rs1.uk', domain: 'rs1.uk',
    title: 'Giving RS1 Capital the gravitas of a major institution', blurb: "An investment and turnaround firm. Black and gold, an Acquisitions section, and a move from the old developer with no email downtime.",
    challenge: "A specialist investment and turnaround firm working across the UK and Europe needed a site with the weight of a much larger institution.",
    did: "A black-and-gold, multi-page site with an Acquisitions offering, a \"Businesses We Buy\" page, an FAQ, WhatsApp contact and full structured data. Moved cleanly from the previous developer with zero email downtime.",
    chips: ['Premium Brand Design', 'Multi-page Build', 'FAQ Accordion', 'WhatsApp Integration', 'Schema.org'], bg: '#0A0A0A', fg: '#EFE8DD', ac: '#C2A14A', acfg: '#0A0A0A', tier: 'feature' },
  { slug: 'vector-specialist', name: 'Vector Specialist', tag: 'Removals & logistics', meta: 'Removals, transport & installation · London', url: 'https://vectorspecialist.co.uk', domain: 'vectorspecialist.co.uk',
    title: 'Repositioning Vector Specialist for homes and businesses', blurb: "Removals, transport and installation in London. Clear service pages, a packing-materials price list and a quote button on every page.",
    challenge: "A London removals and installation company needed to come across as approachable and reliable, not like an industrial logistics firm.",
    did: "A multi-page site rebuilt around removals, transport and installation for homes and businesses, with clear service pages, a packing-materials price list and quote buttons on every page.",
    chips: ['Copy Repositioning', 'Service Pages', 'Price List', 'Quote CTAs', 'Mobile-first'], bg: '#10385A', fg: '#FFFFFF', ac: '#2FBF71', acfg: '#0A0A0A', tier: 'list' },
  { slug: 'scarlatt-property', name: 'Scarlatt Property', tag: 'Property & renovation', meta: 'Renovations & extensions · Cheshire', url: 'https://scarlatt.co.uk', domain: 'scarlatt.co.uk',
    title: 'Scarlatt Property', blurb: "Renovations in Cheshire. A page for every project, with photo carousels made for phones.",
    challenge: "A Cheshire renovation firm needed to show the quality of its work and rank locally.",
    did: "A site with a case page for every project, photo carousels tuned for phones, Cheshire-targeted SEO and structured data, and an enquiry form wired straight to their inbox.",
    chips: ['Project Portfolio', 'Mobile Carousels', 'Local SEO', 'Web3Forms', 'Structured Data'], bg: '#0B0B0B', fg: '#FFFFFF', ac: '#E01414', acfg: '#FFFFFF', tier: 'list' },
  { slug: 'ecoheat-ashp', name: 'EcoHeat ASHP', tag: 'Renewable energy', meta: 'Renewable heating · Lancashire / North West', url: 'https://ecoheatashp.co.uk', domain: 'ecoheatashp.co.uk',
    title: 'EcoHeat ASHP', blurb: "A heating installer in Lancashire. Pages for heat pumps, solar, underfloor and servicing, with their accreditations up front.",
    challenge: "A 25-year, MCS-certified heating installer had a dated site with poor imagery that undersold its service.",
    did: "A rebuild with service pages for heat pumps, solar, underfloor and servicing, an accreditations bar (MCS, RECC, IWA), an Our Work gallery and a connected contact form, all on their own domain.",
    chips: ['Service Pages', 'Accreditations Bar', 'Project Gallery', 'Web3Forms', 'Core Web Vitals'], bg: '#F8F3EA', fg: '#0B4636', ac: '#F0A01E', acfg: '#0B4636', tier: 'list' },
];

// media file prefix (public/media/work/<key>-*.webp) and Lighthouse key for each case
export const mediaKey: Record<string, string> = {
  'goldtrop-fishing': 'goldtrop', 'voyager-camper-conversions': 'voyager', asteria: 'asteria', 'loughside-boat-sales': 'loughside',
  'dream-home-mortgages': 'dreamhome', 'jaggerz-takeaway': 'jaggerz', 'rs1-capital': 'rs1', 'blue-palm': 'bluepalm',
  'vector-specialist': 'vector', 'scarlatt-property': 'scarlatt', 'ecoheat-ashp': 'ecoheat',
};

// Readings are shown only where the measured mobile performance score is 97 or more and the other three are 90 or more
// (Blue Palm scores 98 but 79 for best practices, because of a Google Ads tag on its site).
export function readings(slug: string) {
  const r = (lighthouse as Record<string, any>)[mediaKey[slug]];
  if (!r || r.perf < 97 || Math.min(r.a11y, r.bp, r.seo) < 90) return null;
  return { scores: [[r.perf, 'Performance'], [r.a11y, 'Accessibility'], [r.bp, 'Best practices'], [r.seo, 'SEO']] as [number, string][], date: r.date as string, url: r.url as string };
}
export const features = cases.filter((c) => c.tier === 'feature');
export const homeBands = ['goldtrop-fishing', 'voyager-camper-conversions', 'asteria', 'loughside-boat-sales', 'dream-home-mortgages'].map((s) => cases.find((c) => c.slug === s)!);
export const homeRows = ['jaggerz-takeaway', 'rs1-capital', 'vector-specialist', 'scarlatt-property', 'ecoheat-ashp'].map((s) => cases.find((c) => c.slug === s)!);
