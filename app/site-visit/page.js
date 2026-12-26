const SITE = 'https://www.bercohome.com'
import SiteFooter from '../components/SiteFooter'

// The permanent site visit link (bercohome.com/site-visit). It used to redirect straight to the
// payment page, so the fee was the first thing a client read. Now the page says what the visit
// includes first, the fee comes last, and the button opens the payment page.
const PAY = 'https://berco.jbcunltdcorp.com/pay/visit'
const TITLE = 'Book a Site Visit | Berco'
const DESC = 'Includes a site visit, a 3D render of your space and an architect consultation after the design has been sent. Book online.'

export const metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/site-visit' },
  openGraph: {
    type: 'website', url: `${SITE}/site-visit`, siteName: 'Berco', title: TITLE, description: DESC,
    images: [{ url: `${SITE}/img/custom-kitchen-cabinetry-philippines.jpg`, alt: 'Berco custom cabinetry' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC },
  robots: { index: true, follow: true },
}

const GET = [
  { n: '01', t: 'Site visit', p: 'We visit your space and measure your walls, beams and ceiling height. We also ask about your appliances, storage needs and budget.' },
  { n: '02', t: '3D render', p: 'We use the measurements to prepare a 3D render of your space.' },
  { n: '03', t: 'Architect consultation', p: 'After we send your design, our architect goes over it with you.' },
]
const HOW = [
  { n: '01', t: 'Book online', p: 'Enter your name and mobile number. You will get a reference number.' },
  { n: '02', t: 'Send us your details', p: 'Message us your reference number, your address and the day and time that works for you.' },
  { n: '03', t: 'We confirm your schedule', p: 'Our team will message you to confirm the date of your visit.' },
]
const Steps = ({ list }) => (
  <div className="proc stag">
    {list.map((s) => (
      <div className="procstep" key={s.n}>
        <div className="pn">{s.n}</div>
        <div><h3>{s.t}</h3><p>{s.p}</p></div>
      </div>
    ))}
  </div>
)

export default function SiteVisit() {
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
        <div className="masthead"><span><a href="/" className="crumb">Berco</a> · Site visit</span><span>Philippines</span></div>
        <span className="eyebrow">Site visit</span>
        <h1>Book a Site Visit</h1>
        <p className="lead">You get a site visit, a 3D render of your space and a consultation with our architect after we send your design.</p>
      </div></section>

      <section className="band"><div className="shell">
        <div className="sh reveal"><h2>What Is Included</h2><span className="eyebrow">Your site visit</span></div>
        <Steps list={GET} />
      </div></section>

      <section className="band"><div className="shell">
        <div className="sh reveal"><h2>How to Book</h2><span className="eyebrow">3 steps</span></div>
        <Steps list={HOW} />
      </div></section>

      <section id="book" className="final band"><div className="shell reveal">
        <h2>Ready for Your Site Visit?</h2>
        <a className="btn" href={PAY}>Book a site visit →</a>
        <p className="fee">The site visit fee is ₱1,000 in Metro Manila, Cebu City and Mandaue, taken off your order. For other areas, please <a href="https://m.me/bercophilippines?ref=site-visit">message us</a> first.</p>
        <p className="fee">Want to see prices first? <a href="/prices">View our project price range</a>.</p>
      </div></section>

      </main>

      <SiteFooter />
    </>
  )
}
