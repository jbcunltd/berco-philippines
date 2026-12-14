const SITE = 'https://www.bercohome.com'
import SiteFooter from '../components/SiteFooter'

export const metadata = {
  title: 'How We Work: Our Cabinetry Process | Berco',
  description: 'How to order custom cabinets from Berco in the Philippines: consultation, site visit, design, quotation, production and installation, plus common questions.',
  keywords: ['cabinetry process Philippines', 'how custom cabinets are made', 'kitchen design process Philippines', 'Berco process', 'custom cabinetry consultation Philippines'],
  alternates: { canonical: '/how-we-work' },
  openGraph: {
    type: 'website', url: `${SITE}/how-we-work`, siteName: 'Berco',
    title: 'How We Work: Our Cabinetry Process | Berco',
    description: 'How to order custom cabinets from Berco: consultation, site visit, design, production and installation.',
    images: [{ url: `${SITE}/img/custom-interiors-philippine-home.jpg`, alt: 'Berco custom interiors sample design' }],
  },
  robots: { index: true, follow: true },
}

const schema = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'How We Work: Our Cabinetry Process | Berco',
  url: `${SITE}/how-we-work`,
  description: 'How to order custom cabinets from Berco in the Philippines, from consultation to installation.',
  about: { '@type': 'HomeAndConstructionBusiness', name: 'Berco', url: SITE, areaServed: { '@type': 'Country', name: 'Philippines' }, parentOrganization: { '@type': 'Organization', name: 'JBC UNLTD CORP', foundingDate: '2017' } },
}

/* FAQ added 2026-10-03. Questions are the real ones customers ask, ranked from
   berco-topical-authority-question-bank.md (1,457 Berco conversations mined
   2026-08-31). Only questions whose answer was ALREADY published on this site
   are included, so nothing here is a new claim:
     - site-visit fee      ~121 free-typed asks, the 4th most common, and
                           conversion-critical: leads were documented walking
                           over the fee because nobody said it plainly.
     - materials           ~105 asks.
     - showroom/location   ~275 asks, the single most-asked theme. Answered only
                           as "we come to you", because publishing coverage
                           claims is a separate decision and reps were improvising.
   Questions needing a business decision (lead time, what a quote includes,
   province coverage, price) are deliberately NOT here. The bank marks them
   NEEDS JUMBO and a page that guesses is worse than no page.
   Truth rules applied: moisture-resistant is never "waterproof"; no termite
   claim is made because none is verified; the measurement fee is never stated
   as a figure in public. */
const FAQ = [
  {
    q: 'Is the site visit free?',
    a: 'The design consultation is free. The site visit has a fee, which we deduct from your total when you proceed with your project. We will tell you the fee before we book the visit.',
  },
  {
    q: 'What happens during a Berco site visit?',
    a: 'We measure your walls, beams and ceiling height, and ask about your appliances, storage needs and budget. We use the measurements for your design and quotation.',
  },
  {
    q: 'What are Berco cabinets made of?',
    a: 'Our standard cabinet body is multi-layer plywood with aluminum kickboards. The plywood is moisture-resistant and F4-Star rated, which means no added formaldehyde. Countertops are quartz, edges are sealed with PUR or laser edge banding, and the hinges and drawer slides are from Austria and Germany. Particle board and MDF are also available.',
  },
  {
    q: 'Do I need to visit a showroom?',
    a: 'No. We can visit your space and bring material samples. You may also visit our office and product showcase in Mandaluyong or Cebu by appointment.',
  },
  {
    q: 'What happens after the cabinets are installed?',
    a: 'We check the leveling, alignment, doors, drawers and cleanliness, then do a final walk-through with you. If a door or drawer needs adjusting later, please message us and we will come back.',
  },
]

/* FAQPage schema, built from the same FAQ array that renders on the page, so the
   two can never drift apart. Assistants and search engines read this; people read
   the section below it. Both say the same words. */
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${SITE}/how-we-work#faq`,
  mainEntity: FAQ.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
}

const STEPS = [
  { n: '01', t: 'Consultation & Site Visit', p: 'Tell us about your space, style and budget. The design consultation is free. We then visit to take measurements. The site visit has a fee, which we deduct from your total when you proceed with your project.' },
  { n: '02', t: 'Design & Quotation', p: 'We show you the layout, materials and hardware, and explain how to care for each one. You can ask for changes before you approve the design. We will send your written quotation.' },
  { n: '03', t: 'Production', p: 'Your cabinets are made on European production lines based on the drawings you approved. They are checked before shipping.' },
  { n: '04', t: 'Installation', p: 'Our team installs your cabinets, levels and aligns them, and adjusts the doors and drawers. We clean the area and do a final check with you.' },
]


export default function HowWeWork() {
  return (
    <>
      <nav><div className="shell navin">
        <a className="logo" href="/">Berco</a>
        <div className="navlinks" id="navmenu">
          <a href="/#collections">Design Collections</a>
          <a href="/prices">Project Price Range</a>
          <a href="/how-we-work">Process</a>
          <a href="/catalogues">Catalogues</a>
          <a href="/#precision">Materials</a>
          <a href="/for-designers">For designers</a>
          <a href="/contact">Contact</a>
          <a className="navlink-tap" href="tel:+639178000730">Tap to call 0917 800 0730</a>
              <a className="navlink-cta" href="/contact">Book a consultation</a>
        </div>
        <a className="navcta" href="/contact">Book a consultation</a>
        <button className="navtoggle" aria-label="Open menu" aria-expanded="false" aria-controls="navmenu"><span></span><span></span><span></span></button>
      </div></nav>

      <a className="skip" href="#main">Skip to content</a>
      <main id="main">

      <section className="band pgintro"><div className="shell">
        <div className="masthead"><span><a href="/" className="crumb">Berco</a> · How we work</span><span>Philippines</span></div>
        <span className="eyebrow">How we work</span>
        <h1>How to Order</h1>
        <p className="lead">Here is what happens from your first inquiry to installation. Berco is a new brand, so the images on this website are sample designs and not finished projects.</p>
      </div></section>

      <section className="prec band"><div className="shell">
        <div className="sh reveal"><h2>What We Will Tell You Before You Order</h2><span className="eyebrow">What to expect</span></div>
        <div className="pledge stag">
          <div className="col yes">
            {/* "What we'll always tell you" described disclosures. Once the list
                covered contact cadence, specification and after-handover service,
                it was describing expectations - so the heading followed the content
                rather than the content bending to fit an old heading. */}
            <h3>You will know</h3>
            {/* Rewritten 2026-08-02 against Google Maps review evidence from 20 PH
                cabinetry makers. The market's 1-star/5-star axis is service, not
                product: "poor communication / customer has to chase" was the top
                complaint (~17 reviews) and responsiveness the second-most-praised
                (~18) - hence the contact line, which nothing on the site promised
                before. After-sales abandonment (~8) is why the fees line now runs
                through handover. Quality is the single most-praised theme (~20),
                but it is claimed by naming the parts rather than asserting "best" -
                a superlative the truth rules bar and a competitor can copy free. */}
            <ul>
              <li>The lead time for your project.</li>
              <li>Who to contact for updates.</li>
              <li>How to use and care for your materials.</li>
              <li>The cabinet material and hardware in your quotation.</li>
              <li>The site visit fee, payment terms and after-sales support.</li>
            </ul>
          </div>
          {/* The "What we won't do" column was removed 2026-08-02 on Jumbo's call:
              "We only show the good. No need to show that bad." The .pledge grid
              and its .col.no styles are left in place so it can be restored as a
              single block if that decision is ever revisited. */}
        </div>
      </div></section>

      <section id="process" className="band"><div className="shell">
        <div className="sh reveal"><h2>4 Easy Steps</h2><span className="eyebrow">Our process</span></div>
        <div className="proc stag">
          {STEPS.map((s) => (
            <div className="procstep" key={s.n}>
              <div className="pn">{s.n}</div>
              <div><h3>{s.t}</h3><p>{s.p}</p></div>
            </div>
          ))}
        </div>
      </div></section>

      <section className="band"><div className="shell">
        <div className="sh reveal"><h2>Final Check Before Turnover</h2><span className="eyebrow">What we check</span></div>
        <p className="lead-txt reveal">We check these on every project before turnover.</p>
        <div className="chips reveal">
          <span className="chip">Leveling</span><span className="chip">Alignment</span><span className="chip">Even door gaps</span>
          <span className="chip">Doors &amp; drawers</span><span className="chip">Cleanliness</span><span className="chip">Final walk-through</span>
        </div>
      </div></section>

      <section className="jbc band"><div className="shell in">
        <h2 className="reveal">About JBC UNLTD CORP</h2>
        <p className="reveal">Berco is a brand of JBC UNLTD CORP. The company has been importing and installing home products in the Philippines since 2017.</p>
      </div></section>

      <section id="faq" className="band"><div className="shell">
        <div className="sh reveal"><h2>Frequently Asked Questions</h2><span className="eyebrow">FAQ</span></div>
        <div className="faqlist stag">
          {FAQ.map((f) => (
            <details className="faqitem" key={f.q}>
              <summary><h3>{f.q}</h3></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div></section>

      <section id="book" className="final band"><div className="shell reveal">
        <h2>Need a Quote for Your Space?</h2>
        <a className="btn" href="/contact">Book a free consultation →</a>
        <p className="fee">Design consultation is free. Site visits have a fee, which we deduct from your total when you proceed with your project.</p>
      </div></section>

      </main>

      <SiteFooter />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </>
  )
}
