import Pic from './components/Pic'
import SiteFooter from './components/SiteFooter'

// Title, description, canonical and the social cards all come from the root
// layout; only this is stated here. It used to sit in the layout, where the
// not-found page inherited it and ended up carrying "index, follow" next to
// Next's own "noindex". See the note in app/layout.js.
export const metadata = { robots: { index: true, follow: true } }

export default function Page() {
  return (
    <>

  <nav><div className="shell navin">
    <a className="logo" href="#top">Berco</a>
    <div className="navlinks" id="navmenu">
      <a href="#collections">Design Collections</a>
      <a href="/prices">Project Price Range</a>
      <a href="/how-we-work">Process</a>
          <a href="/catalogues">Catalogues</a>
      <a href="#precision">Materials</a>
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

  <header id="top" className="cover"><div className="shell">
    <div className="masthead"><span>Berco: Custom Cabinetry &amp; Interiors</span><span>Philippines</span></div>
    <div className="coverimg">
      {/* HEROES DO NOT TAKE THE 1200 TIER. A 1,440px desktop paints this at 1,136 CSS px,
          so the browser would pick 1200 and lose the supersampling the 1,760px file gives
          it: side by side at 3x magnification the wood grain and the tap spring go soft.
          Same failure that reverted the 1,200px ladder on 2026-09-17. The phone was never
          affected either way (it paints 3,279 device px and takes the full file), so the
          tier buys nothing here and costs sharpness. */}
      <Pic className="cover-img" src="/img/custom-kitchen-cabinetry-philippines.jpg" alt="Custom kitchen cabinetry with island and warm wood finishes in a Philippine home. Berco sample design" sizes="(min-width:1240px) 1136px, (min-width:820px) 1101px, 824px" loading="eager" fetchPriority="high" width="1760" height="1087" />
      <div className="scrim"></div>
      <span className="cap">Kitchen · sample design</span>
      {/* TITLE ONLY on the photograph now. The lede and the buttons moved below it
          on 2026-10-03; the eyebrow followed on the second pass of the same day,
          and the reason is measured rather than tidy-minded.

          The eyebrow is 11px, so it is body text and needs 4.5:1. In gold
          #EAD3A0 directly on this kitchen it measured, against the real pixels
          underneath, 1.81:1 at the 95th percentile on a 1,440px desktop and
          2.44:1 on a 375px phone. The house order of remedies was worked down in
          turn: the crop was swept across eight object-position values at both
          widths and the best any of them reached was 2.83:1, and at 1,440 the
          crop does nothing at all because the photograph is already wider than
          the box (only ~21px of vertical crop exists to move). The copy was
          already cut to two lines. So the composition splits: the eyebrow sits
          below the picture on cream, where it measures about 5:1, and the
          photograph carries the headline alone.

          The h1 stays. At 78px/500 it is large text and needs 3:1, and it reads
          4.3-7.8:1 on a phone once nothing is laid over it. */}
      <div className="type">
        <h1>The Heart of Your Home</h1>
      </div>
    </div>
    <div className="cover-standfirst">
      <div className="sf-copy">
        <div className="eyebrow">Custom Cabinetry &amp; Interiors · Philippines</div>
        <p className="lead">Custom kitchens, closets, vanities and cabinets for homes in the Philippines. We design, measure and install.</p>
      </div>
      <div className="acts">
        <a className="btn" href="/contact">Book a free consultation →</a>
        <a className="link" href="#collections">View designs</a>
      </div>
    </div>
  </div></header>

  <section className="mani"><div className="shell reveal">
    <h2>Free Design Consultation</h2>
    <p>Tell us about your space, style and budget. Our designer will help you plan your cabinets.</p>
  </div></section>

  <section id="collections" className="band"><div className="shell">
    <div className="sh reveal"><h2>Our Products</h2><span className="eyebrow">Shop by room</span></div>
    <p className="lead-txt reveal">We make custom kitchens, wardrobes, bathroom vanities, and living room and dining cabinets for homes across the Philippines.</p>
    <div className="cgrid stag">
      <a className="ccard" href="/collections/kitchens"><span className="ccard-img"><Pic src="/img/collections/kitchens/warm-walnut-kitchen-cabinetry-philippines.jpg" alt="Warm walnut and taupe kitchen cabinetry with open shelving. Berco sample design" sizes="(max-width:520px) 92vw, (max-width:820px) 45vw, (max-width:1080px) 30vw, 24vw" loading="lazy" width="1600" height="900" /></span><span className="cn">Kitchens</span><span className="cd">Kitchen cabinets, islands &amp; dirty kitchens</span><span className="go">View designs →</span></a>
      <a className="ccard" href="/collections/wardrobes"><span className="ccard-img"><Pic src="/img/collections/wardrobes/walk-in-wardrobe-island-philippines.jpg" alt="Walk-in wardrobe with a dressing island and glass-front storage. Berco sample design" sizes="(max-width:520px) 92vw, (max-width:820px) 45vw, (max-width:1080px) 30vw, 24vw" loading="lazy" width="1600" height="900" /></span><span className="cn">Wardrobes</span><span className="cd">Walk-in closets &amp; built-in wardrobes</span><span className="go">View designs →</span></a>
      <a className="ccard" href="/collections/living"><span className="ccard-img"><Pic src="/img/collections/living/living-room-media-storage-philippines.jpg" alt="Living room with a media wall and integrated display storage. Berco sample design" sizes="(max-width:520px) 92vw, (max-width:820px) 45vw, (max-width:1080px) 30vw, 24vw" loading="lazy" width="1600" height="900" /></span><span className="cn">Living &amp; Media</span><span className="cd">TV consoles, media walls &amp; display cabinets</span><span className="go">View designs →</span></a>
      <a className="ccard" href="/collections/bedrooms"><span className="ccard-img"><Pic src="/img/collections/bedrooms/bedroom-tufted-tailored-philippines.jpg" alt="Tailored bedroom with a paneled feature wall, upholstered bed and fitted bedside storage. Berco sample design" sizes="(max-width:520px) 92vw, (max-width:820px) 45vw, (max-width:1080px) 30vw, 24vw" loading="lazy" width="1600" height="900" /></span><span className="cn">Bedrooms</span><span className="cd">Headboard walls, nightstands &amp; wardrobes</span><span className="go">View designs →</span></a>
      <a className="ccard" href="/collections/bathrooms"><span className="ccard-img"><Pic src="/img/collections/bathrooms/bathroom-dark-marble-vanity-philippines.jpg" alt="Dramatic bathroom with a wood and dark-marble vanity, round backlit mirror and a freestanding tub. Berco sample design" sizes="(max-width:520px) 92vw, (max-width:820px) 45vw, (max-width:1080px) 30vw, 24vw" loading="lazy" width="1600" height="900" /></span><span className="cn">Bathrooms</span><span className="cd">Vanities &amp; mirror cabinets</span><span className="go">View designs →</span></a>
      <a className="ccard" href="/collections/dining"><span className="ccard-img"><Pic src="/img/collections/dining/dining-sideboard-display-philippines.jpg" alt="Dining area with a sideboard and display cabinetry in green and wood. Berco sample design" sizes="(max-width:520px) 92vw, (max-width:820px) 45vw, (max-width:1080px) 30vw, 24vw" loading="lazy" width="1600" height="900" /></span><span className="cn">Dining</span><span className="cd">Sideboards, bar &amp; display cabinets</span><span className="go">View designs →</span></a>
      <a className="ccard" href="/collections/interior-systems"><span className="ccard-img"><Pic src="/img/collections/interior-systems/kitchen-workstation-sink-marble-island-philippines.jpg?v=2" alt="Multifunction workstation sink with a walnut board and colander set into a marble island. Berco sample design" sizes="(max-width:520px) 92vw, (max-width:820px) 45vw, (max-width:1080px) 30vw, 24vw" loading="lazy" width="1600" height="900" /></span><span className="cn">Interior Systems</span><span className="cd">Pull-outs, organizers &amp; workstation sinks</span><span className="go">View designs →</span></a>
      <a className="ccard" href="/collections/whole-home"><span className="ccard-img"><Pic src="/img/collections/whole-home/alice-modern-minimalist-utopian-style-whole-ho-philippines.jpg" alt="A boutique-style dressing room with soft greige cabinetry, stone-veined panels and slim brass shelving. Berco sample design." sizes="(max-width:520px) 92vw, (max-width:820px) 45vw, (max-width:1080px) 30vw, 24vw" loading="lazy" width="1600" height="900" /></span><span className="cn">Whole Home</span><span className="cd">Matching cabinets for every room</span><span className="go">View designs →</span></a>
    </div>
  </div></section>

  <section className="feature reveal">
    <Pic className="feature-img" tiers={[800]} src="/img/custom-interiors-philippine-home.jpg" alt="Open-plan custom interiors and cabinetry in a Philippine home. Berco sample design" sizes="(max-width:1039px) 798px, 100vw" loading="lazy" width="1760" height="1192" />
    <div className="scrim"></div>
    <span className="cap capTop">Living · sample design</span>
    <div className="type">
      <h2>Living Room<br/>Cabinets</h2>
      <p>TV consoles, display cabinets and storage made to fit your home.</p>
    </div>
  </section>

  <section id="process" className="band"><div className="shell">
    <div className="sh reveal"><h2>How It Works</h2><span className="eyebrow">Our process</span></div>
    <p className="lead-txt reveal">From consultation to installation, here is what to expect.</p>
    <div className="pcar reveal" data-carousel>
      <div className="pcar-track">
        <article className="pslide">
          <Pic src="/img/carousel/proc-01.jpg?v=2" alt="Dark-wood island kitchen in a bright home. Berco sample design" sizes="(max-width:720px) 86vw, (max-width:1080px) 47vw, 32vw" loading="lazy" width="1080" height="1350" />
          <div className="pslide-txt"><span className="pnum">01</span><h3>Consultation &amp; Site Visit</h3><p>Tell us what you need. We visit your space and take measurements.</p></div>
        </article>
        <article className="pslide">
          <Pic src="/img/carousel/proc-02.jpg?v=2" alt="Berco material and finish samples: oak, lacquer, quartz and hardware" sizes="(max-width:720px) 86vw, (max-width:1080px) 47vw, 32vw" loading="lazy" width="1080" height="1350" />
          <div className="pslide-txt"><span className="pnum">02</span><h3>Design &amp; Quotation</h3><p>We send your design and quotation. You choose the materials, finishes and hardware.</p></div>
        </article>
        <article className="pslide">
          <Pic src="/img/carousel/proc-03.jpg?v=2" alt="Warm dark-wood kitchen with glass display cabinets. Berco sample design" sizes="(max-width:720px) 86vw, (max-width:1080px) 47vw, 32vw" loading="lazy" width="1080" height="1350" />
          <div className="pslide-txt"><span className="pnum">03</span><h3>Production</h3><p>Your cabinets are made on European production lines after you approve the design.</p></div>
        </article>
        <article className="pslide">
          <Pic src="/img/carousel/proc-04.jpg?v=2" alt="Fitted walk-in wardrobe with a dresser island. Berco sample design" sizes="(max-width:720px) 86vw, (max-width:1080px) 47vw, 32vw" loading="lazy" width="1080" height="1350" />
          <div className="pslide-txt"><span className="pnum">04</span><h3>Installation</h3><p>Our team installs your cabinets, adjusts the doors and drawers, cleans the area and does a final check with you.</p></div>
        </article>
      </div>
      <button className="pcar-nav prev" type="button" aria-label="Previous">&#8249;</button>
      <button className="pcar-nav next" type="button" aria-label="Next">&#8250;</button>
      <div className="pcar-dots" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
    </div>
    <div className="acts reveal"><a className="link" href="/how-we-work">Learn more →</a></div>
  </div></section>

  <section id="precision" className="prec band"><div className="shell">
    <div className="sh reveal"><h2>Materials &amp; Hardware</h2><span className="eyebrow">What we use</span></div>
    <p className="lead-txt reveal">Here are the materials and brands we use in our cabinets.</p>
    <div className="matgrid stag">
      <div className="mat"><h3>Plywood Cabinets</h3><p>Our standard cabinet body is multi-layer plywood with German MDI adhesive. It is moisture-resistant and F4-Star rated (no added formaldehyde). Aluminum kickboards are included. Particle board and MDF are also available.</p></div>
      <div className="mat"><h3>Quartz Countertops</h3><p>Resistant to scratches, stains and heat. Easy to clean, even with oil, wine and vinegar.</p></div>
      <div className="mat"><h3>Lacquer &amp; Melamine Finishes</h3><p>Choose matte or glossy lacquer, or textured melamine. Edges are sealed with PUR or laser edge banding.</p></div>
      <div className="mat"><h3>Blum &amp; Hettich Hardware</h3><p>Soft-close hinges and drawer slides from Austria and Germany. We adjust them during installation.</p></div>
      <div className="mat"><h3>Kesseböhmer &amp; Peka Organizers</h3><p>Pantry pull-outs, corner units and drawer organizers from Germany and Switzerland.</p></div>
      <div className="mat"><h3>Made with German Machines</h3><p>Boards are pressed and edges are sealed using German machines.</p></div>
    </div>
    <div className="matimgs stag">
      <figure className="mimg"><Pic src="/img/materials-finishes-flatlay-philippines.jpg" alt="Berco material and finish samples: oak, lacquer, quartz and hardware. Sample design" sizes="(max-width:640px) 92vw, 31vw" loading="lazy" width="1040" height="1040" /></figure>
      <figure className="mimg"><Pic src="/img/materials-neutral-palette-philippines.jpg" alt="Warm neutral material palette: boards, stone and textiles. Berco sample design" sizes="(max-width:640px) 92vw, 31vw" loading="lazy" width="1040" height="901" /></figure>
      <figure className="mimg"><Pic src="/img/materials-moodboard-interior-philippines.jpg" alt="Material moodboard with interior finishes. Berco sample design" sizes="(max-width:640px) 92vw, 31vw" loading="lazy" width="1181" height="1181" /></figure>
    </div>
    <p className="note reveal">We do not own the factory. Your cabinets are made by our supplier on European production lines.</p>
  </div></section>

  <section id="planning" className="band"><div className="shell">
    <div className="sh reveal"><h2>Planning Tips</h2><span className="eyebrow">Before you order</span></div>
    <div className="pcar reveal" data-carousel>
      <div className="pcar-track">
        <article className="pslide">
          <Pic src="/img/carousel/plan-01.jpg?v=2" alt="Open-plan kitchen with a marble island and walnut cabinetry. Berco sample design" sizes="(max-width:720px) 86vw, (max-width:1080px) 47vw, 32vw" loading="lazy" width="1080" height="1350" />
          <div className="pslide-txt"><span className="pnum">01</span><h3>Plan your layout</h3><p>List your appliances and the items you need to store. We will plan the layout, lights and hardware with you before production.</p></div>
        </article>
        <article className="pslide">
          <Pic src="/img/carousel/plan-02.jpg?v=2" alt="Fully fitted kitchen drawer system with organizers. Berco sample design" sizes="(max-width:720px) 86vw, (max-width:1080px) 47vw, 32vw" loading="lazy" width="1080" height="1350" />
          <div className="pslide-txt"><span className="pnum">02</span><h3>Get a site measurement</h3><p>We measure your walls, beams and ceiling height on site so your cabinets fit.</p></div>
        </article>
        <article className="pslide">
          <Pic src="/img/carousel/plan-03.jpg?v=2" alt="Warm walnut living room with display cabinetry. Berco sample design" sizes="(max-width:720px) 86vw, (max-width:1080px) 47vw, 32vw" loading="lazy" width="1080" height="1350" />
          <div className="pslide-txt"><span className="pnum">03</span><h3>Order early</h3><p>Custom cabinets take time to design, produce, ship and install. We will give you the timeline before you order.</p></div>
        </article>
        <article className="pslide">
          <Pic src="/img/carousel/plan-04.jpg?v=2" alt="Bright cream-and-walnut island kitchen. Berco sample design" sizes="(max-width:720px) 86vw, (max-width:1080px) 47vw, 32vw" loading="lazy" width="1080" height="1350" />
          <div className="pslide-txt"><span className="pnum">04</span><h3>Ask about fees</h3><p>We will tell you the site visit fee, payment terms and timeline before you pay anything.</p></div>
        </article>
      </div>
      <button className="pcar-nav prev" type="button" aria-label="Previous">&#8249;</button>
      <button className="pcar-nav next" type="button" aria-label="Next">&#8250;</button>
      <div className="pcar-dots" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
    </div>
  </div></section>

  <section id="standard" className="band"><div className="shell">
    <div className="sh reveal"><h2>Final Check Before Turnover</h2><span className="eyebrow">What we check</span></div>
    <div className="chips stag">
      <span className="chip">Leveling</span><span className="chip">Alignment</span><span className="chip">Even door gaps</span>
      <span className="chip">Doors &amp; drawers</span><span className="chip">Cleanliness</span><span className="chip">Final walk-through</span>
    </div>
  </div></section>

  <section id="about" className="jbc band"><div className="shell in">
    <h2 className="reveal">JBC UNLTD CORP</h2>
    <p className="reveal">Berco is a brand of JBC UNLTD CORP. The company has been importing and installing home products in the Philippines since 2017.</p>
  </div></section>

  {/* The Projects section is removed until there are real photographed installations.
      An empty "reserved for later" placeholder announces a gap rather than filling one —
      it reads as unfinished on a live site. Restore this block, with real photography,
      when Berco has installs to show. The honesty line it carried ("we won't show what
      we haven't built") is not lost: every collection page still labels its imagery a
      sample design, and each detail page repeats it. */}

  <section id="book" className="final band"><div className="shell reveal">
    <h2>Need a Quote for Your Space?</h2>
    <a className="btn" href="/contact">Book a free consultation →</a>
    <p className="fee">Design consultation is free. Site visits have a fee, which we deduct from your total when you proceed with your project.</p>
  </div></section>

  </main>

      <SiteFooter />

    </>
  )
}
