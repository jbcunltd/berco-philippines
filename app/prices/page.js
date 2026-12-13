import { SECTIONS } from './data'
import { PRICES, PRICED_ON } from '../collections/prices'
import Pic from '../components/Pic'
import SiteFooter from '../components/SiteFooter'

const SITE = 'https://www.bercohome.com'
const DESC = 'See prices for custom kitchens, closets, pantry cabinets and kitchen organizers in the Philippines. Materials are listed and installation is included.'

export const metadata = {
  title: 'Kitchen and Closet Cabinet Prices Philippines | Berco',
  description: DESC,
  alternates: { canonical: '/prices' },
  openGraph: {
    type: 'website', url: `${SITE}/prices`, siteName: 'Berco',
    title: 'Kitchen and Closet Cabinet Prices Philippines | Berco', description: DESC,
    images: [{ url: `${SITE}/img/collections/kitchens/charcoal-taupe-l-shaped-kitchen-v2-philippines.jpg`, alt: 'Berco kitchen design proposal' }],
  },
  robots: { index: true, follow: true },
}

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Berco', item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name: 'Prices', item: `${SITE}/prices` },
  ],
}

// Cabinets with no sample on the list yet still get their range.
const OTHERS = [...PRICES.living, ...PRICES.bathrooms, ...PRICES['whole-home']]

const FAQ = [
  ['Is this the final price?', 'These are sample prices. Your final price depends on the size, design and materials you choose. We will send you a quotation after we measure your space.'],
  ['Is installation included?', 'Yes, installation is already in the price.'],
  ['Are these photos of finished projects?', 'The kitchen, pantry and buffet photos are 3D designs we made for clients, not finished projects.'],
  ['Are appliances included?', 'No. Please let us know which appliances you have so we can fit the cabinets around them.'],
  ['Do you do demolition or renovation?', 'No. We design, supply and install cabinets only.'],
]

function Item({ it }) {
  return (
    <article className="pitem" id={it.id}>
      {it.img && (
        <Pic src={it.img} alt={it.alt} sizes="(max-width:640px) 92vw, (max-width:1000px) 46vw, 380px" loading="lazy" width={it.w || 1600} height={it.h || 900} />
      )}
      <div className="pitem-b">
        <h3>{it.name}</h3>
        <p className="pitem-p">{it.price}</p>
        <dl>
          {it.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <div className="pitem-a">
          <a href={`https://m.me/bercophilippines?ref=web_prices_${it.id}`} target="_blank" rel="noopener" aria-label={`Get a quote: ${it.name}`}>Get a quote</a>
          {it.href && <a href={it.href} aria-label={`View design: ${it.name}`}>View design</a>}
        </div>
      </div>
    </article>
  )
}

export default function Prices() {
  return (
    <>
      <nav><div className="shell navin">
        <a className="logo" href="/">Berco</a>
        <div className="navlinks" id="navmenu">
          <a href="/collections">Collections</a>
          <a href="/prices">Prices</a>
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

      <section className="band pgintro pricehead"><div className="shell">
        <div className="masthead"><span><a href="/" className="crumb">Berco</a> · Prices</span><span>{PRICED_ON}</span></div>
        <h1>Our Prices</h1>
        <p className="lead">See how much our kitchens, closets and cabinets cost. All prices include installation.</p>
        <div className="pricejump">
          {SECTIONS.map((s) => <a href={`#${s.id}`} key={s.id}>{s.name}</a>)}
          <a href="#other-rooms">More Cabinets</a>
        </div>
      </div></section>

      {SECTIONS.map((s) => (
        <section className="band" id={s.id} key={s.id}><div className="shell">
          <div className="sh"><h2>{s.name}</h2></div>
          {s.note && <p className="lead-txt">{s.note}</p>}
          <div className="pitems">{s.items.map((it) => <Item it={it} key={it.id} />)}</div>
        </div></section>
      ))}

      <section className="band" id="other-rooms"><div className="shell">
        <div className="sh"><h2>More Cabinets</h2></div>
        <div className="pricegrid">
          {OTHERS.map((r) => (
            <div className="pricecard" key={r.name}><h3>{r.name}</h3><p className="pricerange">{r.range}</p><p>{r.line}</p></div>
          ))}
        </div>
      </div></section>

      <section className="band"><div className="shell">
        <div className="sh"><h2>Frequently Asked Questions</h2></div>
        <div className="pricefaq">
          {FAQ.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
        </div>
      </div></section>

      <section id="book" className="final band"><div className="shell">
        <h2>Need a quote for your space?</h2>
        <a className="btn" href="/contact">Book a free consultation →</a>
        <p className="fee">Design consultation is free. Site visits have a fee, which we deduct from your total when you proceed with your project.</p>
      </div></section>

      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  )
}
