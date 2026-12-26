import { CATS, ORDER } from '../collections/data'
import InquiryForm from '../components/InquiryForm'
import SiteFooter from '../components/SiteFooter'

const SITE = 'https://www.bercohome.com'

export const metadata = {
  title: 'Contact Berco | Custom Cabinetry Inquiries, Philippines',
  description:
    'Get a quote for custom kitchens, closets and cabinets. Send us your inquiry and we will reply within one working day. Offices in Mandaluyong and Cebu.',
  keywords: ['contact Berco', 'cabinetry inquiry Philippines', 'custom kitchen quote Cebu', 'book a design consultation'],
  alternates: { canonical: '/contact' },
  openGraph: {
    type: 'website',
    url: `${SITE}/contact`,
    siteName: 'Berco',
    title: 'Contact Berco | Custom Cabinetry Inquiries',
    description: 'Get a quote for your kitchen, closet or cabinets. We reply within one working day.',
    images: [{ url: `${SITE}/img/custom-kitchen-cabinetry-philippines.jpg`, alt: 'Berco custom cabinetry' }],
  },
  twitter: { card: 'summary_large_image', title: 'Contact Berco', description: 'Get a quote for your kitchen, closet or cabinets. We reply within one working day.' },
  robots: { index: true, follow: true },
}

const schema = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: 'Contact Berco',
  url: `${SITE}/contact`,
  mainEntity: {
    '@type': 'HomeAndConstructionBusiness',
    name: 'Berco',
    url: SITE,
    email: 'sales@bercohome.com',
    telephone: '+639178000730',
    // Same name, address and phone as the Google Business Profile — the match is
    // what lets Google tie this site to the listing. Change both together or neither.
    address: {
      '@type': 'PostalAddress',
      streetAddress: '322 Sto Rosario',
      addressLocality: 'Mandaluyong City',
      addressRegion: 'Metro Manila',
      postalCode: '1550',
      addressCountry: 'PH',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Saturday',
        opens: '09:00',
        closes: '12:00',
      },
    ],
    areaServed: { '@type': 'Country', name: 'Philippines' },
    parentOrganization: { '@type': 'Organization', name: 'JBC UNLTD CORP', foundingDate: '2017' },
    sameAs: ['https://www.facebook.com/bercophilippines'],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: 'sales@bercohome.com',
      telephone: '+639178000730',
      availableLanguage: ['en', 'fil'],
    },
  },
}

export default function Contact() {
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

      <section className="band contact-top"><div className="shell">
        <div className="masthead"><span>Contact</span><span>Philippines</span></div>
        <div className="contact-head">
          <span className="eyebrow">Contact us</span>
          <h1>Get a Quote</h1>
          <p className="lead">Tell us about your space and we will reply within one working day.</p>
        </div>

        {/* ~90% of this traffic is on a phone, where the natural actions are one tap each.
            These come before the form: calling or messaging is not a lesser path, it is the
            faster one. The form is for the person browsing at 11pm who does not want to
            start a conversation yet. */}
        <div className="taprow">
          <a className="tap" href="tel:+639178000730">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
              <path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.3 2.2Z"/>
            </svg>
            <span><strong>Call us</strong>0917 800 0730</span>
          </a>
          <a className="tap" href="mailto:sales@bercohome.com?subject=Cabinetry%20inquiry">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
              <path fill="currentColor" d="M3 5h18c.6 0 1 .4 1 1v12c0 .6-.4 1-1 1H3c-.6 0-1-.4-1-1V6c0-.6.4-1 1-1Zm9 7.2L4.7 7h14.6L12 12.2ZM4 8.4V17h16V8.4l-7.4 5.3c-.4.3-.8.3-1.2 0L4 8.4Z"/>
            </svg>
            <span><strong>Email us</strong>sales@bercohome.com</span>
          </a>
        </div>
      </div></section>

      <section className="band"><div className="shell contact-grid">
        <div className="contact-form">
          <div className="formlead reveal">
            <span className="eyebrow">Inquiry form</span>
            <h2>Send Us a Message</h2>
            <p>Fill out the form and we will contact you.</p>
          </div>
          <noscript>
            <div className="formfail">
              <p><strong>This form needs JavaScript.</strong> Please email us instead.</p>
              <a className="btn" href="mailto:sales@bercohome.com?subject=Cabinetry%20inquiry">Email sales@bercohome.com →</a>
            </div>
          </noscript>
          <InquiryForm />
        </div>

        <aside className="contact-side">
          <div className="cside">
            <h2>Call or Message Us</h2>
            <p className="cside-item">
              <span className="cside-k">Email</span>
              <a href="mailto:sales@bercohome.com">sales@bercohome.com</a>
            </p>
            <p className="cside-item">
              <span className="cside-k">Mobile</span>
              <a href="tel:+639178000730">0917 800 0730</a>
            </p>
            <p className="cside-item">
              <span className="cside-k">Hours</span>
              <span>Monday to Friday, 9am – 6pm PHT · Saturday, 9am – 12nn</span>
            </p>
            <p className="cside-item">
              <span className="cside-k">Company</span>
              <span>Berco, a brand of JBC UNLTD CORP. Philippines, established 2017</span>
            </p>
          </div>

          <div className="cside">
            {/* "Where are you located?" was the third most-asked question in the Berco inbox
                and the site had no answer anywhere. These are offices with a product
                showcase — never described as showrooms. */}
            <h2>Our Offices</h2>
            <p className="cside-item">
              <span className="cside-k">Metro Manila</span>
              <span>Mandaluyong: office and product showcase</span>
            </p>
            <p className="cside-item">
              <span className="cside-k">Map</span>
              {/* Berco's own Google Business Profile pin, 322 Sto. Rosario (Jumbo, 2026-11-24). */}
              <a href="https://maps.app.goo.gl/aM3swpZBjs8YzmUG6" target="_blank" rel="noopener noreferrer">Open Mandaluyong in Google Maps</a>
            </p>
            <p className="cside-item">
              <span className="cside-k">Visayas</span>
              <span>Cebu: office and product showcase</span>
            </p>
            <p className="cside-note">Visit us to see our materials, hardware and finishes. By appointment only. Please tell us which office is nearer to you and we will send the address and schedule.</p>
          </div>

        </aside>
      </div></section>

      {/* These two used to sit in the sidebar, which made it ~700px taller than the form and
          left the left column dead-ending into empty space on desktop. As a full-width band
          the four steps get the room to read as the sequence they actually are. */}
      <section className="band"><div className="shell">
        <div className="sh reveal"><h2>What Happens Next</h2><span className="eyebrow">After you inquire</span></div>
        <ol className="nextgrid stag">
          <li><span className="nextnum">01</span><h3>We reply</h3>
            <p>Our designer will contact you within one working day.</p></li>
          <li><span className="nextnum">02</span><h3>We discuss your project</h3>
            <p>We will ask about the room, the layout, your needs and your budget.</p></li>
          <li><span className="nextnum">03</span><h3>We visit and measure</h3>
            <p>We visit your space and take the exact measurements.</p></li>
          <li><span className="nextnum">04</span><h3>You receive your design and quotation</h3>
            <p>Within 7 working days after we agree on the scope.</p></li>
        </ol>
        <p className="nextnote reveal">Design consultation is free. Site visits have a fee, which we deduct from your total when you proceed with your project. We will tell you the fee before we book the visit.</p>
      </div></section>

      <section id="site-visit" className="band"><div className="shell tradeband reveal">
        <div className="tradeband-txt">
          <span className="eyebrow">Site visit</span>
          <h2>Book a Site Visit</h2>
          <p>Pay the site visit fee online, then send us your address and the day and time that works for you. This is for Metro Manila, Cebu City and Mandaue. For other areas, please message us first.</p>
        </div>
        <a className="btn" href="/site-visit">Pay site visit fee →</a>
      </div></section>

      <section className="band"><div className="shell tradeband reveal">
        <div className="tradeband-txt">
          <span className="eyebrow">Trade</span>
          <h2>Working with a designer or architect?</h2>
          <p>See our catalogues, technical specifications and lead times for professionals.</p>
        </div>
        <a className="btn" href="/for-designers">For designers →</a>
      </div></section>

      </main>

      <SiteFooter />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  )
}
