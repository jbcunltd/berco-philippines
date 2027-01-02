import { notFound } from 'next/navigation'
import { ITEMS, products } from '../data'
import { getSettings } from '../../../lib/settings'
import Pic from '../../components/Pic'
import SiteFooter from '../../components/SiteFooter'
import PricesNav from '../PricesNav'
import { ProductCard } from '../ShopGrid'

const SITE = 'https://www.bercohome.com'

// Kitchen drawings are 1600x900 except the charcoal set; organizers carry their own.
const size = (it, src) => (it.w ? [it.w, it.h]
  : src.includes('charcoal-taupe-l-shaped-kitchen-v2') ? [972, 547]
  : src.includes('black-wood-kitchen-island-v2') ? [1600, 900]
  : src.includes('white-kitchen-glass-cabinets-v2') ? [1442, 811]
  : src.includes('outdoor-kitchen-island') ? [1480, 833]
  : src.startsWith('/img/prices/') || /charcoal-taupe-l-shaped-kitchen-v[34]/.test(src) ? [1200, 675] : [1600, 900])

// Not `dynamicParams = false`: with it, `next start` on Next 14 answers 404 for every product
// after a price is saved, until the next build (seen 2 Jan 2027). A slug we do not have still gives a 404, from notFound().
export function generateStaticParams() { return ITEMS.map((p) => ({ slug: p.slug })) }

export async function generateMetadata({ params }) {
  const it = products((await getSettings()).low_end).find((p) => p.slug === params.slug)
  if (!it) return {}
  const title = `${it.name} Price Philippines | Berco`
  const description = `${it.name}: ${it.price}. ${it.desc} ${it.cat === 'pull-outs' ? 'Add-on for Berco kitchens.' : 'Installation included.'}`
  return {
    title, description,
    alternates: { canonical: `/prices/${it.slug}` },
    openGraph: { type: 'website', url: `${SITE}/prices/${it.slug}`, siteName: 'Berco', title, description, images: [{ url: `${SITE}/img/prices/t-${it.id}.jpg`, alt: it.name }] },
    robots: { index: true, follow: true },
  }
}

export default async function Product({ params }) {
  const settings = await getSettings()
  const all = products(settings.low_end)
  const it = all.find((p) => p.slug === params.slug)
  if (!it) notFound()
  const addon = it.cat === 'pull-outs'
  // The next four in the same category, going back to the first at the end
  const same = all.filter((p) => p.cat === it.cat)
  const at = same.findIndex((p) => p.id === it.id)
  const more = [...same.slice(at + 1), ...same.slice(0, at), ...all.filter((p) => p.cat !== it.cat)].slice(0, 4)
  // Whole homes also show every room as its own card, with its own price
  const rooms = (it.rooms || []).map((s) => all.find((p) => p.slug === s))
  const [w, h] = size(it, it.gallery[0])
  const specs = [...it.specs, ...(addon ? [] : [['Size', 'Made to fit your space']])]
  const info = [
    ['Price', `This is a sample price range as of ${settings.priced_on}. Your final price depends on the size, design and materials. We will send you a quotation after we measure your space. Quotations are valid for 30 days.${settings.budget_line && ` ${settings.budget_line}`}`],
    ['Delivery & Installation', `${addon ? 'We install the organizer together with your Berco kitchen. ' : 'Installation is included in the price. '}Completion takes 45 to 90 days, depending on the project, after you approve the design and pay the down payment. This includes production, shipping, customs and installation. Remote areas may have an additional delivery fee, which we will include in your quotation.`],
    ['Payment Terms', '60% down payment, 30% before delivery and 10% after installation.'],
    ['Warranty', 'Warranty terms are written in your quotation. Hardware is covered by the manufacturer warranty.'],
  ]
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [['Berco', '/'], ['Project Price Ranges', '/prices'], [it.name, `/prices/${it.slug}`]]
      .map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })),
  }

  return (
    <>
      <PricesNav />
      <a className="skip" href="#main">Skip to content</a>
      <main id="main">
      <section className="band shop"><div className="shell">
        <div className="masthead"><span><a href="/prices" className="crumb">Project Price Ranges</a> · <a href={`/prices#${it.cat}`} className="crumb">{it.catName}</a></span></div>

        <div className="prod">
          <div>
            <div className="prod-main">
              <Pic id="refmain" src={it.gallery[0]} alt={it.alt} sizes="(max-width:900px) 92vw, 660px" loading="eager" fetchPriority="high" width={w} height={h} />
            </div>
            {it.gallery.length > 1 && (
              <div data-views>
                <div className={it.gallery.length > 8 ? 'viewstrip many' : 'viewstrip'}>
                  {it.gallery.map((v, k) => {
                    const [tw, th] = size(it, v)
                    return (
                      <button className="viewthumb" type="button" data-view={v} aria-current={k === 0 ? 'true' : 'false'} aria-label={`Photo ${k + 1} of ${it.name}`} key={v}>
                        <Pic src={v} alt="" sizes="(max-width:720px) 30vw, 130px" width={tw} height={th} />
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <div>
            <p className="prod-cat">{it.catName}</p>
            <h1>{it.name}</h1>
            <p className="prod-price">{it.price}</p>
            <p className="prod-inc">{addon ? 'Per piece, as an add-on to your Berco kitchen' : 'Installation included'}</p>
            <p className="prod-desc">{it.desc}</p>
            <div className="prod-cta">
              <a href={`https://m.me/bercophilippines?ref=web_prices_${it.id}`} target="_blank" rel="noopener">Get a Quote</a>
              <a href="/contact">Book a Free Consultation</a>
            </div>
            <dl className="prod-specs">
              {specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <div className="prod-info">
              {info.map(([t, p]) => (
                <details className="faqitem" key={t}><summary><h2>{t}</h2></summary><p>{p}</p></details>
              ))}
            </div>
          </div>
        </div>
      </div></section>

      {rooms.length > 0 && (
        <section className="band"><div className="shell">
          <h2 className="prod-more">What&apos;s Included</h2>
          <div className="shopgrid">{rooms.map((m) => <ProductCard it={m} key={m.id} />)}</div>
        </div></section>
      )}

      <section className="band"><div className="shell">
        <h2 className="prod-more">You May Also Like</h2>
        <div className="shopgrid">{more.map((m) => <ProductCard it={m} key={m.id} />)}</div>
      </div></section>
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  )
}
