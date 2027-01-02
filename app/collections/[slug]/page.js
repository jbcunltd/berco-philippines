import { CATS, ORDER } from '../data'
import { notFound } from 'next/navigation'
import Pic from '../../components/Pic'
import SiteFooter from '../../components/SiteFooter'
import PriceGuide from '../../components/PriceGuide'
import { getSettings } from '../../../lib/settings'

const SITE = 'https://www.bercohome.com'
const base = (slug) => `${SITE}/img/collections/${slug}`

export function generateStaticParams() {
  return ORDER.map((slug) => ({ slug }))
}

export function generateMetadata({ params }) {
  const c = CATS[params.slug]
  if (!c) return {}
  const url = `${SITE}/collections/${params.slug}`
  const hero = c.images[0] ? `${base(params.slug)}/${c.images[0].src}` : `${SITE}/img/custom-kitchen-cabinetry-philippines.jpg`
  return {
    title: c.seoTitle,
    description: c.seoDesc,
    keywords: c.keywords,
    alternates: { canonical: `/collections/${params.slug}` },
    openGraph: { type: 'website', url, siteName: 'Berco', title: c.seoTitle, description: c.seoDesc, images: [{ url: hero, alt: `${c.name}. Berco sample design` }] },
    twitter: { card: 'summary_large_image', title: c.seoTitle, description: c.seoDesc, images: [hero] },
    robots: { index: true, follow: true },
  }
}

export default async function Collection({ params }) {
  const c = CATS[params.slug]
  if (!c) notFound()
  const img = (s) => `/img/collections/${params.slug}/${s}`
  const imgs = c.images
  const hero = imgs[0]
  const others = ORDER.filter((s) => s !== params.slug)

  // Named item for item the way the visible trail at the top of the page is
  // ("Collections · {name}"), because a BreadcrumbList that disagrees with the
  // page is worse than none. The 140 detail pages already carried one; these 8
  // and the 5 catalogue pages did not, so a crawler had to guess the hierarchy
  // of the level directly above the pages that stated it.
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Collections', item: `${SITE}/collections` },
      { '@type': 'ListItem', position: 2, name: c.name, item: `${SITE}/collections/${params.slug}` },
    ],
  }

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: c.seoTitle.replace(' | Berco', ''),
    provider: { '@type': 'HomeAndConstructionBusiness', name: 'Berco', url: SITE, parentOrganization: { '@type': 'Organization', name: 'JBC UNLTD CORP', foundingDate: '2017' } },
    areaServed: { '@type': 'Country', name: 'Philippines' },
    description: c.seoDesc,
    url: `${SITE}/collections/${params.slug}`,
  }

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

      {/* colhead, NOT cathead: the catalogue pages later took .cathead for their
          own cover-thumbnail header and gave it display:flex. That flex applied
          here too and collapsed this .shell from full width to its content width,
          squeezing the hero image and colliding the breadcrumb spans on all 8
          collection pages. Two components, one class name. */}
      <header className="cover colhead"><div className="shell">
        <div className="masthead"><span><a href="/#collections" className="crumb">Collections</a> · {c.name}</span><span>Philippines</span></div>
        <div className="coverimg">
          {hero
            ? <Pic className="cover-img" src={img(hero.src)} alt={hero.alt} sizes="(min-width:1240px) 1136px, (min-width:820px) 960px, 905px" loading="eager" fetchPriority="high" width="1600" height="1000" />
            : <div className="cover-img ph pa" />}
          <div className="scrim"></div>
          {hero && <span className="cap">{c.name} · sample design</span>}
          {/* TITLE ONLY on the photograph, the same structural repair the
              homepage took on 2026-10-03 and for the same measured reason.

              The eyebrow is 11px, so it is body text and needs 4.5:1. In gold
              #EAD3A0 laid straight on these eight pictures it measured, against
              the real pixels underneath, a worst pixel of 1.00 to 2.09 and a
              mean as low as 1.51 (whole-home at 1,440) and 1.83 (whole-home at
              375). The lede fared no better: 2.16 worst. The headline itself,
              large text needing 3:1, dipped to 1.54 on kitchens at 1,440 and
              1.70 on bathrooms at 375, because the stack of eyebrow + headline
              + lede + buttons pushed the headline up out of the scrim's dark
              foot and onto bright marble.

              So the composition splits the way the homepage's does: the eyebrow,
              the lede and the two buttons sit below the picture on cream, and
              the photograph carries the headline alone, down in the deepest part
              of the scrim. The crop cannot help here (at 1,440 these files are
              already wider than the box) and a heavier scrim over the cabinetry
              is the last remedy in the house order, not the first. */}
          <div className="type">
            <h1>{c.hero}</h1>
          </div>
        </div>
        <div className="cover-standfirst">
          <div className="sf-copy">
            <div className="eyebrow">Custom Cabinetry · Philippines</div>
            <p className="lead">{c.lead}</p>
          </div>
          <div className="acts">
            <a className="btn" href="/contact">Book a free consultation →</a>
            <a className="link" href="/#collections">All products</a>
          </div>
        </div>
      </div></header>

      <section className="band"><div className="shell catbody reveal">
        <p className="catlead">{c.body}</p>
        <p className="refnote">All images are sample designs, not finished projects. We can change the size, color and layout for your space.</p>
      </div></section>

      <PriceGuide settings={await getSettings()} slug={params.slug} />

      {c.types && (
        <section className="band"><div className="shell">
          <div className="sh reveal"><h2>Types</h2><span className="eyebrow">{c.name}</span></div>
          <div className="typegrid stag">
            {c.types.map((t, i) => (
              <div className="typecard" key={i}><h3>{t.name}</h3><p>{t.line}</p></div>
            ))}
          </div>
        </div></section>
      )}

      {imgs.length > 0 && (
        <section className="band"><div className="shell">
          <div className="sh reveal"><h2>Sample Designs</h2><span className="eyebrow">{c.name}</span></div>
          <p className="galnote reveal">Tap a photo to see the details.</p>
          <div className="rgrid stag">
            {imgs.map((im) => (
              <a className="rcard" href={`/collections/${params.slug}/${im.slug}`} key={im.slug}>
                <span className="rcard-img"><Pic src={img(im.src)} alt={im.alt} sizes="(max-width:560px) 92vw, (max-width:900px) 47vw, 31vw" loading="lazy" width="1600" height="900" /></span>
                <span className="rcard-t">{im.title || im.cap}</span>
              </a>
            ))}
          </div>
        </div></section>
      )}

      {c.catalogue && (
        <section className="band catrange"><div className="shell">
          <div className="sh reveal"><h2>{c.catalogue.title}</h2><span className="eyebrow">The catalogue</span></div>
          <p className="catlead reveal">{c.catalogue.intro}</p>
          <div className="acts reveal"><a className="btn" href={c.catalogue.pdf} download>{c.catalogue.pdfLabel}</a></div>
          <div className="catpages stag">
            {Array.from({ length: c.catalogue.pages }, (_, i) => {
              const n = String(i + 1).padStart(2, '0')
              return (
                <a className="catpage" href={c.catalogue.pdf} target="_blank" rel="noopener" key={i}>
                  <Pic src={`${c.catalogue.pageDir}/is-${n}.jpg`} alt={`${c.name} catalogue, page ${i + 1}`} loading="lazy" width="1100" height="1556" />
                </a>
              )
            })}
          </div>
          <div className="acts reveal"><a className="btn" href={c.catalogue.pdf} download>{c.catalogue.pdfLabel}</a></div>
        </div></section>
      )}

      {c.features && (
        <section className="band"><div className="shell">
          <div className="sh reveal"><h2>Features</h2><span className="eyebrow">What you get</span></div>
          <div className="chips reveal">
            {c.features.map((f, i) => <span className="chip" key={i}>{f}</span>)}
          </div>
        </div></section>
      )}

      <section className="prec band"><div className="shell reveal">
        <div className="sh"><h2>Materials &amp; Hardware</h2><span className="eyebrow">What we use</span></div>
        <p className="catlead">Quartz countertops, multi-layer plywood cabinets with aluminum kickboards, PUR and laser-sealed edges, and soft-close hardware from Austria and Germany. Other materials are available.</p>
        <div className="acts"><a className="link" href="/#precision">View materials →</a></div>
      </div></section>

      <section className="band"><div className="shell">
        <div className="sh reveal"><h2>More Products</h2><span className="eyebrow">Shop by room</span></div>
        <div className="othergrid stag">
          {others.map((s) => (
            <a className="otile" href={`/collections/${s}`} key={s}>
              <span className="on">{CATS[s].name}</span>
              <span className="go">View designs →</span>
            </a>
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

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  )
}
