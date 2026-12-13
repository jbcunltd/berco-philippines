import { SECTIONS, PRODUCTS } from './data'
import { PRICES, PRICED_ON } from '../collections/prices'
import ShopGrid from './ShopGrid'
import PricesNav from './PricesNav'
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

const FAQ = [
  ['Is this the final price?', 'These are sample prices. Your final price depends on the size, design and materials you choose. We will send you a quotation after we measure your space.'],
  ['Is installation included?', 'Yes, installation is already in the price.'],
  ['Are these photos of finished projects?', 'No. The kitchen, pantry and buffet photos are 3D designs we made for clients, not finished projects.'],
  ['Are appliances included?', 'No. Please let us know which appliances you have so we can fit the cabinets around them.'],
  ['Do you do demolition or renovation?', 'No. We design, supply and install cabinets only.'],
]

const CATS = SECTIONS.filter((s) => s.items.some((it) => !it.waiting)).map((s) => ({ id: s.id, name: s.name }))
// Cabinets with no render on the page yet still show their approved price range.
const RANGES = [...PRICES.wardrobes, ...PRICES.living, ...PRICES.bathrooms, ...PRICES['whole-home']]
const CARDS = PRODUCTS.map(({ id, slug, name, price, cat, catName }) => ({ id, slug, name, price, cat, catName }))

export default function Prices() {
  return (
    <>
      <PricesNav />

      <a className="skip" href="#main">Skip to content</a>
      <main id="main">

      <section className="band shop"><div className="shell">
        <div className="masthead"><span><a href="/" className="crumb">Home</a> · Products &amp; Prices</span><span>{PRICED_ON}</span></div>
        <h1>Products &amp; Prices</h1>
        <p className="lead">Custom kitchens, closets and cabinets, made to your size. Installation is included.</p>
        <ShopGrid items={CARDS} cats={CATS} />
      </div></section>

      <section className="band" id="price-ranges"><div className="shell">
        <div className="sh"><h2>Closets, TV Consoles &amp; More</h2></div>
        <p className="lead-txt">Price ranges with installation. Message us for a quotation.</p>
        <div className="pricegrid">
          {RANGES.map((r) => (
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
        <h2>Need a Quote for Your Space?</h2>
        <a className="btn" href="/contact">Book a free consultation →</a>
        <p className="fee">Design consultation is free. Site visits have a fee, which we deduct from your total when you proceed with your project.</p>
      </div></section>

      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  )
}
