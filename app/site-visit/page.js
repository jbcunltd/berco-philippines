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

const MSG = 'https://m.me/bercophilippines?ref=site-visit'
const OPTIONS = [
  { amt: '₱1,000', area: 'Metro Manila, Cebu City, Mandaue', note: 'Taken off your order', href: PAY, cta: 'Book a site visit' },
  { amt: '₱1,500 to ₱2,500', area: 'Lapu-Lapu and other Cebu cities', href: MSG, cta: 'Message us' },
  { amt: 'Other areas', area: 'We confirm the amount first', href: MSG, cta: 'Message us' },
]
const INCLUDED = ['Site visit', '3D render', 'Architect consultation after the design has been sent']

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
        <h1>Site Visit</h1>
      </div></section>

      <section id="book" className="band"><div className="shell">
        <div className="sh reveal"><h2>Booking Options</h2></div>
        <div className="vopts">
          {OPTIONS.map((o) => (
            <div className="vopt" key={o.amt}>
              <div><h3>{o.amt}</h3><p>{o.area}</p>{o.note && <p>{o.note}</p>}</div>
              <a className={o.href === PAY ? 'btn' : 'vlink'} href={o.href}>{o.cta} →</a>
            </div>
          ))}
        </div>
      </div></section>

      <section className="band"><div className="shell">
        <div className="sh reveal"><h2>What&rsquo;s Included</h2></div>
        <div className="proc">
          {INCLUDED.map((t, i) => (
            <div className="procstep" key={t}><div className="pn">{i + 1}</div><div><h3>{t}</h3></div></div>
          ))}
        </div>
      </div></section>

      </main>

      <SiteFooter />
    </>
  )
}
