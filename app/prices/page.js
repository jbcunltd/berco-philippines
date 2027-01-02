import { SECTIONS, products } from './data'
import { getSettings } from '../../lib/settings'
import ShopGrid from './ShopGrid'
import PriceList from './PriceList'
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
  ['Is this the final price?', 'These are sample price ranges. Your final price depends on the size, design and materials you choose. We will send you a quotation after we measure your space.'],
  ['How long is a quotation valid?', 'Quotations are valid for 30 days. After 30 days, please ask us for a new quotation, because prices may change.'],
  ['Is installation included?', 'Yes, installation is already in the price.'],
  ['Is the countertop included?', 'It depends on the kitchen. Tap View design or open the product to see if the countertop and backsplash are included. For other kitchens, please message us.'],
  ['Can I order just one small cabinet?', 'Yes, but it may cost more than the price listed. Most small cabinets here were ordered together with other cabinets, so they share one delivery.'],
  ['Are these photos of finished projects?', 'No. The cabinet photos are 3D designs we made for clients, not finished projects.'],
  ['Are appliances included?', 'No. Please let us know which appliances you have so we can fit the cabinets around them.'],
  ['Do you do demolition or renovation?', 'No. We design, supply and install cabinets only.'],
]

const CATS = SECTIONS.filter((s) => s.items.some((it) => !it.waiting)).map((s) => ({ id: s.id, name: s.name }))
// Featured order takes one product from each category in turn, so "All" starts with a mix.
const cards = (all) => SECTIONS.flatMap((s) => all.filter((p) => p.cat === s.id).map((p, n) => ({ n, p })))
  .sort((a, b) => a.n - b.n)
  .map(({ p: { id, slug, name, price, cat, catName } }) => ({ id, slug, name, price, cat, catName }))

export default async function Prices() {
  const settings = await getSettings()
  return (
    <>
      <PricesNav />

      <a className="skip" href="#main">Skip to content</a>
      <main id="main">

      <section className="band shop"><div className="shell">
        <div className="masthead"><span><a href="/" className="crumb">Home</a> · Project Price Ranges</span><span>{settings.priced_on}</span></div>
        <h1>Project Price Ranges</h1>
        <p className="lead">{['Custom kitchens, closets, TV consoles, vanities and cabinets, made to your size. Installation is included.', settings.budget_line].filter(Boolean).join(' ')}</p>
        <p className="plist-jump"><a href="#price-list">View full price list</a></p>
        <h2 className="shop-h2">Browse by Product</h2>
        <ShopGrid items={cards(products(settings.low_end))} cats={CATS} />
      </div></section>

      <section className="band" id="price-list"><div className="shell">
        <div className="sh"><h2>Full Price List</h2></div>
        <p className="lead-txt">Based on our actual quotations, with prices updated in {settings.priced_on}. Installation is included. Quotations are valid for 30 days. Tap a category to see the lowest and highest price for each type of cabinet, and tap View design to see the cabinets. Your price depends on your room size, design and materials.</p>
        <PriceList settings={settings} />
      </div></section>

      <section className="band"><div className="shell">
        <div className="sh"><h2>Frequently Asked Questions</h2></div>
        <div className="pricefaq">
          {FAQ.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
        </div>
      </div></section>

      <section id="book" className="final band"><div className="shell">
        <h2>Before You Book a Consultation</h2>
        <ol className="prep">
          <li>Check the prices for your room.</li>
          <li>Set your budget.</li>
          <li>Prepare your room measurements or floor plan, and photos of the space.</li>
        </ol>
        <a className="btn" href="/contact">Book a free consultation →</a>
        <p className="fee">Design consultation is free. Site visits have a fee, which we deduct from your total when you proceed with your project.</p>
      </div></section>

      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  )
}
