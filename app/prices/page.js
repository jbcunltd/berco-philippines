import { SECTIONS } from './data'
import { PRICES, PRICED_ON } from '../collections/prices'
import Pic from '../components/Pic'
import SiteFooter from '../components/SiteFooter'

const SITE = 'https://www.bercohome.com'
const DESC = 'What custom kitchens, wardrobes, pantries and pull-out storage cost in the Philippines, with the materials behind each price. Installation included.'

export const metadata = {
  title: 'Custom Cabinetry Prices Philippines | Berco',
  description: DESC,
  alternates: { canonical: '/prices' },
  openGraph: {
    type: 'website', url: `${SITE}/prices`, siteName: 'Berco',
    title: 'Custom Cabinetry Prices Philippines | Berco', description: DESC,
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

// Rooms with no single piece on the list yet still get their range.
const OTHERS = [...PRICES.living, ...PRICES.bathrooms, ...PRICES['whole-home']]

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
          <a href={`https://m.me/bercophilippines?ref=web_prices_${it.id}`} target="_blank" rel="noopener" aria-label={`Ask about: ${it.name}`}>Ask about this</a>
          {it.href && <a href={it.href} aria-label={`See the drawings: ${it.name}`}>See the drawings</a>}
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
        <h1>What it costs.</h1>
        <p className="lead">Pieces we have priced for homes in the Philippines, and what went into each one. Installation is included. Use them to set a budget before you talk to us.</p>
        <div className="pricejump">
          {SECTIONS.map((s) => <a href={`#${s.id}`} key={s.id}>{s.name}</a>)}
          <a href="#other-rooms">Other rooms</a>
        </div>
      </div></section>

      {SECTIONS.map((s) => (
        <section className="band" id={s.id} key={s.id}><div className="shell">
          <div className="sh"><h2>{s.name}.</h2></div>
          {s.note && <p className="lead-txt">{s.note}</p>}
          <div className="pitems">{s.items.map((it) => <Item it={it} key={it.id} />)}</div>
        </div></section>
      ))}

      <section className="band" id="other-rooms"><div className="shell">
        <div className="sh"><h2>Other rooms.</h2></div>
        <div className="pricegrid">
          {OTHERS.map((r) => (
            <div className="pricecard" key={r.name}><h3>{r.name}</h3><p className="pricerange">{r.range}</p><p>{r.line}</p></div>
          ))}
        </div>
      </div></section>

      <section className="band"><div className="shell">
        <div className="sh"><h2>How to read these prices.</h2></div>
        <ul className="pricehow">
          <li>They are a guide, not a quotation. Your measurements, layout, finishes and hardware set the final figure.</li>
          <li>Room pictures are design proposals we drew for clients. They are not photos of finished projects.</li>
          <li>Where there is no picture, we have not published the drawing.</li>
          <li>Demolition and renovation are not part of our work, and appliances are not included.</li>
        </ul>
      </div></section>

      <section id="book" className="final band"><div className="shell">
        <h2>Send us your measurements and we will tell you where your project lands.</h2>
        <a className="btn" href="/contact">Book a design consultation →</a>
        <p className="fee">The design consultation is free. The site measurement visit is paid, and credited to your project when you go ahead.</p>
      </div></section>

      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  )
}
