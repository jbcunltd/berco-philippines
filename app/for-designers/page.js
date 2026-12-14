import Pic from '../components/Pic'
import SiteFooter from '../components/SiteFooter'
const SITE = 'https://www.bercohome.com'

export const metadata = {
  title: 'For Designers & Architects: Specification | Berco',
  description: 'Trade resources for architects and interior designers: the Berco catalogues, the Materials and Finishes library, and the technical specification.',
  keywords: ['Berco for designers', 'cabinetry catalogue Philippines', 'interior systems catalogue', 'kitchen specification Philippines', 'trade cabinetry Philippines', 'architect resources cabinetry'],
  alternates: { canonical: '/for-designers' },
  openGraph: {
    type: 'website', url: `${SITE}/for-designers`, siteName: 'Berco',
    title: 'For Designers & Architects: Catalogues & Specification | Berco',
    description: 'Download the Berco catalogue, the Interior Systems catalogue, the Materials & Finishes library and the technical specification. Specification support for architects and designers.',
    images: [{ url: `${SITE}/img/custom-interiors-philippine-home.jpg`, alt: 'Berco custom interiors sample design' }],
  },
  robots: { index: true, follow: true },
}

const schema = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'For Designers & Architects | Berco',
  url: `${SITE}/for-designers`,
  description: 'Trade resources for architects and interior designers: catalogues and technical specification from Berco.',
  about: { '@type': 'HomeAndConstructionBusiness', name: 'Berco', url: SITE, areaServed: { '@type': 'Country', name: 'Philippines' }, parentOrganization: { '@type': 'Organization', name: 'JBC UNLTD CORP', foundingDate: '2017' } },
}

const DOWNLOADS = [
  { t: 'Berco Catalogue 2026', d: 'Our full catalogue: designs, materials, production and installation.', href: '/catalogues/2026-catalogue', meta: 'PDF', cover: '/img/covers/catalogue-2026-cover.jpg', coverAlt: 'Cover of the Berco Catalogue 2026' },
  { t: 'Interior Systems Catalogue', d: 'Drawer organizers, pantry pull-outs, corner units, countertop accessories, sinks and faucets, with codes, sizes and cabinet fits.', href: '/catalogues/interior-systems', meta: 'PDF', cover: '/img/covers/interior-systems-cover.jpg?v=2', coverAlt: 'Cover of the Berco Interior Systems specification catalogue' },
  { t: 'Technical Specification', d: 'Cabinet body, nine door types, edge banding, countertops, hardware and production, with codes and figures. Print-friendly PDF.', href: '/catalogues/technical-specification', meta: 'PDF \u00b7 10pp', cover: '/img/covers/technical-spec-cover.jpg', coverAlt: 'Cover of the Berco Technical Specification' },
  { t: 'Materials & Finishes 2026', d: 'More than 300 finishes, including melamine, lacquer, high-gloss UV, powder coat, PET, veneer, leather, quartz and sintered stone. Includes two sample designs, 50 recommended finishes, material codes and care notes.', href: '/catalogues/materials-finishes', meta: 'PDF · 48pp', cover: '/img/covers/materials-finishes-cover.jpg', coverAlt: 'Cover of the Berco Materials and Finishes 2026 library' },
]

const GET = [
  { t: 'Complete specifications', p: 'Multi-layer plywood cabinets with aluminum kickboards, with MDF, particle board or full aluminum also available. Quartz countertops, PUR and laser-sealed edges, and Kesseböhmer and Peka organizers, with sizes and cabinet fits.' },
  { t: 'One team from design to installation', p: 'The same team handles the drawings, production and installation, so you only need one contact.' },
  { t: 'Clear lead times', p: 'We will give you the lead time before you order, and tell you early if a layout will not work.' },
]

export default function ForDesigners() {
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
              <a className="navlink-cta" href="#inquire">Inquire</a>
        </div>
        <a className="navcta" href="#inquire">Trade inquiry</a>
        <button className="navtoggle" aria-label="Open menu" aria-expanded="false" aria-controls="navmenu"><span></span><span></span><span></span></button>
      </div></nav>

      <a className="skip" href="#main">Skip to content</a>
      <main id="main">

      <section className="band pgintro"><div className="shell">
        <div className="masthead"><span><a href="/" className="crumb">Berco</a> · For designers</span><span>Philippines</span></div>
        <span className="eyebrow">Trade</span>
        <h1>For Architects &amp; Designers</h1>
        <p className="lead">Download our catalogues and technical specifications for your projects. Our team can help with materials, sizes, cabinet fits and lead times.</p>
      </div></section>

      <section className="band"><div className="shell">
        <div className="sh reveal"><h2>Download Our Catalogues</h2><span className="eyebrow">Resources</span></div>
        <div className="dlgrid stag">
          {DOWNLOADS.map((f) => (
            <a className="dlcard" href={f.href} key={f.t}>
              <span className="dlcover"><Pic src={f.cover} alt={f.coverAlt} sizes="(max-width:600px) 132px, (max-width:1080px) 13vw, 140px" loading="lazy" width="1000" height="1415" /></span>
              <span className="dlbody">
                <span className="dlmeta">{f.meta}</span>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
                <span className="dlgo">View &amp; download →</span>
              </span>
            </a>
          ))}
        </div>
        <p className="note reveal">Prices are not in the catalogues. Please contact us for a quotation.</p>
      </div></section>

      <section className="band"><div className="shell">
        <div className="sh reveal"><h2>Why Work With Us</h2><span className="eyebrow">Project support</span></div>
        <div className="proc stag">
          {GET.map((g, i) => (
            <div className="procstep" key={i}>
              <div className="pn">{String(i + 1).padStart(2, '0')}</div>
              <div><h3>{g.t}</h3><p>{g.p}</p></div>
            </div>
          ))}
        </div>
      </div></section>

      <section className="jbc band"><div className="shell in">
        <h2 className="reveal">View Our Designs</h2>
        <p className="reveal">See our designs and kitchen organizers. All images are sample designs, not finished projects.</p>
        <div className="acts reveal" style={{ marginTop: '18px' }}>
          <a className="link" href="/collections/interior-systems">Interior Systems →</a>
          <a className="link" href="/#collections" style={{ marginLeft: '22px' }}>All collections →</a>
        </div>
      </div></section>

      <section id="inquire" className="final band"><div className="shell reveal">
        <h2>Have a Project?</h2>
        <a className="btn" href="mailto:sales@bercohome.com?subject=Trade%20%2F%20specification%20inquiry">Email us →</a>
        <p className="fee">For architects, interior designers and project teams. Send us your project details and we will reply with what you need.</p>
      </div></section>

      </main>

      <SiteFooter />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  )
}
