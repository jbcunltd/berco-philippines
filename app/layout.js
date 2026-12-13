import './globals.css'
import { Libre_Bodoni, Jost } from 'next/font/google'
// Vercel Web Analytics. Cookieless - it is the half of the measurement stack
// that needs no consent banner. Flipping the toggle in the Vercel dashboard is
// not enough on Next.js: without this component the dashboard stays at zero.
import { Analytics } from '@vercel/analytics/next'
import Consent from './components/Consent'
import ChatButton from './components/ChatButton'

const serif = Libre_Bodoni({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-serif', display: 'swap' })
const sans = Jost({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans', display: 'swap' })

// Messenger deep-link. Ported verbatim from Skybass 2026-11-24 after Jumbo
// proved the difference on his own phone: Skybass opened the Messenger app
// straight away, Berco stopped on the m.facebook.com interstitial offering
// "Get the Messenger app".
//
// m.me is a UNIVERSAL LINK, and iOS silently stops honouring those in two
// common cases: inside an in-app browser / link-preview sheet, and after the
// user has once chosen "open in browser" for that domain. Either way it falls
// through to the interstitial even when Messenger IS installed — and almost all
// of our traffic arrives from Facebook's in-app browser.
//
// So: try the app's own URL scheme first, which no universal-link association
// can break. If the app takes over, the page is backgrounded and we cancel. If
// nothing handles the scheme (app genuinely absent), fall back to m.me.
//
// ⚠️ Known trade-off: fb-messenger://user-thread/ carries no ?ref=, so a chat
// opened through the app loses the page tag. Opening the app is worth more.
const MESSENGER_DEEPLINK = `(function(){
  var PAGE='102330798600463';
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href*="m.me/"]');
    if(!a) return;
    if(!/iPad|iPhone|iPod|Android/.test(navigator.userAgent)) return;
    var web = a.href;
    e.preventDefault();
    var done = false;
    function cancel(){ if(document.hidden){ done = true; } }
    document.addEventListener('visibilitychange', cancel);
    setTimeout(function(){
      document.removeEventListener('visibilitychange', cancel);
      if(!done && !document.hidden) window.location.href = web;
    }, 1200);
    window.location.href = 'fb-messenger://user-thread/' + PAGE;
  }, true);
})();`

const SITE = 'https://www.bercohome.com'
const HERO = SITE + '/img/custom-kitchen-cabinetry-philippines.jpg'

export const metadata = {
  metadataBase: new URL(SITE),
  title: 'Custom Cabinetry & Interiors in the Philippines | Berco',
  description: 'Custom kitchens, closets, vanities and cabinets for homes in the Philippines. We design, measure and install. Book a free design consultation.',
  keywords: ['custom cabinetry Philippines', 'custom kitchen cabinets Philippines', 'kitchen cabinet maker Philippines', 'walk-in wardrobe Philippines', 'built-in storage Philippines', 'custom interiors Philippines', 'Berco'],
  // Self-referencing. Note for whoever audits this next: Next will print
  // "https://www.bercohome.com" with no trailing slash whatever you write here.
  // resolve-url.js does `result.pathname === "/" ? result.origin : result.href`,
  // so the homepage canonical is always origin-only unless trailingSlash is
  // turned on for the whole site, which would 308 every URL we have indexed.
  // It is not a problem: that URL returns 200 and is this page (checked
  // 2026-10-03), and an empty path is the same URL as "/" under RFC 3986.
  alternates: { canonical: SITE + '/' },
  openGraph: {
    type: 'website', url: SITE, siteName: 'Berco',
    title: 'Custom Cabinetry & Interiors in the Philippines | Berco',
    description: 'Custom kitchens, closets, vanities and cabinets for homes in the Philippines. We design, measure and install.',
    images: [{ url: HERO, width: 1760, height: 1087, alt: 'Custom kitchen cabinetry in a Philippine home. Berco' }],
  },
  twitter: { card: 'summary_large_image', title: 'Custom Cabinetry & Interiors in the Philippines | Berco', description: 'Custom kitchens, closets and cabinets for homes in the Philippines.', images: [HERO] },
  // NO `robots` key at this level, and it must not come back here.
  // Next emits its own <meta name="robots" content="noindex"> on the not-found
  // page, and anything set here is INHERITED by that page, so a site-wide
  // "index, follow" put a second, contradicting tag on the 404. Every page that
  // wants the tag states it in its own metadata; the homepage does it in
  // app/page.js. An absent robots tag means "index, follow" to every crawler
  // anyway, so the 404 now carries exactly one directive and it is noindex.
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-48.png', type: 'image/png', sizes: '48x48' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
}

const schema = {
  '@context': 'https://schema.org',
  '@type': 'HomeAndConstructionBusiness',
  name: 'Berco',
  description: 'Custom cabinetry and interiors for Philippine homes: kitchens, wardrobes, vanities, living-room and built-in storage.',
  url: SITE,
  image: HERO,
  email: 'sales@bercohome.com',
  telephone: '+639178000730',
  // Address and hours, site-wide. Berco has a verified Google Business Profile
  // and two stated locations, and none of it was in the markup outside the
  // /contact page's own ContactPage graph. These are copied from what /contact
  // already publishes, not from the profile: name, address and phone have to
  // match the listing exactly for Google to tie the two together, so if the
  // profile and the site ever disagree, change BOTH or neither.
  address: {
    '@type': 'PostalAddress',
    streetAddress: '322 Sto Rosario',
    addressLocality: 'Mandaluyong City',
    addressRegion: 'Metro Manila',
    postalCode: '1550',
    addressCountry: 'PH',
  },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '18:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '12:00' },
  ],
  areaServed: [
    { '@type': 'Country', name: 'Philippines' },
    { '@type': 'City', name: 'Mandaluyong' },
    { '@type': 'City', name: 'Cebu City' },
  ],
  sameAs: ['https://www.facebook.com/bercophilippines', 'https://www.instagram.com/bercohomeph/'],
  parentOrganization: { '@type': 'Organization', name: 'JBC UNLTD CORP', foundingDate: '2017' },
  slogan: 'The Heart of Your Home.',
  knowsAbout: ['Custom kitchen cabinetry', 'Wardrobes and closets', 'Bathroom vanities', 'Living-room and media cabinetry', 'Built-in storage', 'Dining storage'],
  makesOffer: [
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Custom kitchen cabinetry' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Walk-in wardrobes and closets' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Bathroom vanities' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Built-in storage and interiors' } },
  ],
}

// Google Consent Mode v2 defaults. This is a plain inline script, not next/script,
// because it has to be in the HTML the browser parses: every signal must already
// be DENIED before gtag.js is so much as requested. A visitor who has answered
// nothing therefore carries no _ga cookie.
//
// wait_for_update gives the banner half a second to send an update before any
// queued hit is sent, so an immediate Accept is not measured as a denied hit.
//
// The Meta pixel is absent from this block on purpose, and NOT because it is
// gated: Meta has no consent-mode equivalent, so there is no denied state to
// express here. The pixel is injected on arrival for anyone who has not
// declined, which is the 2026-08-25 opt-out decision restored by the owner on
// 2026-10-03. The asymmetry between the two tags is deliberate and is explained
// where it is implemented - see app/components/Consent.js.
const consentDefaults = "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}" +
  "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied'," +
  "ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});" +
  "gtag('js',new Date());gtag('config','G-RQPHPK53ZP');"

const reveal = "(function(){var R=window.matchMedia('(prefers-reduced-motion:reduce)').matches;var nav=document.querySelector('nav');function ns(){if(nav){if(window.scrollY>12){nav.classList.add('shrunk')}else{nav.classList.remove('shrunk')}}}ns();window.addEventListener('scroll',ns,{passive:true});var tg=document.querySelector('.navtoggle');if(tg&&nav){tg.addEventListener('click',function(){var o=nav.classList.toggle('open');tg.setAttribute('aria-expanded',o?'true':'false');if(o){var f=nav.querySelector('.navlinks a');if(f)setTimeout(function(){f.focus()},0);}else{tg.focus();}});Array.prototype.forEach.call(nav.querySelectorAll('.navlinks a'),function(a){a.addEventListener('click',function(){nav.classList.remove('open');tg.setAttribute('aria-expanded','false');});});document.addEventListener('keydown',function(e){if(e.key!=='Escape'&&e.key!=='Esc')return;if(!nav.classList.contains('open'))return;nav.classList.remove('open');tg.setAttribute('aria-expanded','false');tg.focus();});}var els=document.querySelectorAll('.reveal,.stag');if(R){els.forEach(function(e){e.classList.add('in')});return;}var TALL=function(e){return e.getBoundingClientRect().height>window.innerHeight*0.9};var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:0.01,rootMargin:'0px 0px -6% 0px'});els.forEach(function(e){if(TALL(e)){e.classList.add('in');}else{io.observe(e);}});var pars=[].slice.call(document.querySelectorAll('.cover-img,.feature-img'));var vh=window.innerHeight,tick=false;function par(){tick=false;pars.forEach(function(el){var host=el.parentElement,r=host.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;var prog=(r.top+r.height)/(vh+r.height);var shift=(prog-0.5)*2*(0.014*r.height);el.style.transform='translate3d(0,'+shift.toFixed(1)+'px,0)';});}function onScroll(){if(!tick){tick=true;requestAnimationFrame(par);}}window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',function(){vh=window.innerHeight;par();},{passive:true});par();var vw=document.querySelector('[data-views]');if(vw){var mainImg=document.getElementById('refmain');var thumbs=vw.querySelectorAll('.viewthumb');thumbs.forEach(function(b){b.addEventListener('click',function(){var s=b.getAttribute('data-view');if(!s||!mainImg)return;var ms=mainImg.parentNode.querySelector('source'),ts=b.querySelector('source');if(ms&&ts)ms.srcset=ts.srcset;mainImg.src=s;for(var i=0;i<thumbs.length;i++){thumbs[i].setAttribute('aria-current',thumbs[i]===b?'true':'false');}});});}document.querySelectorAll('[data-carousel]').forEach(function(car){var tr=car.querySelector('.pcar-track');var sl=car.querySelectorAll('.pslide');var dt=car.querySelectorAll('.pcar-dots span');var pv=car.querySelector('.prev');var nx=car.querySelector('.next');function st(){return sl[0]?sl[0].getBoundingClientRect().width+16:300;}if(pv)pv.addEventListener('click',function(){tr.scrollBy({left:-st(),behavior:'smooth'});});if(nx)nx.addEventListener('click',function(){tr.scrollBy({left:st(),behavior:'smooth'});});function up(){var mx=tr.scrollWidth-tr.clientWidth;var i=mx>2?Math.round(tr.scrollLeft/mx*(dt.length-1)):0;if(i<0)i=0;if(i>dt.length-1)i=dt.length-1;for(var j=0;j<dt.length;j++){dt[j].classList.toggle('on',j===i);}}tr.addEventListener('scroll',function(){requestAnimationFrame(up);},{passive:true});up();});})();"

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        {/* Without JS the reveal observer never runs, so every .reveal/.stag would
            stay at opacity 0 and the page would render blank. Undo it up front. */}
        <noscript><style dangerouslySetInnerHTML={{ __html:
          '.reveal,.stag,.stag>*{opacity:1!important;transform:none!important;transition:none!important}' }} /></noscript>
        <script dangerouslySetInnerHTML={{ __html: consentDefaults }} />
        <div className="wrap">{children}</div>
        {/* Phone-only quick-contact bar: Call and Chat, nothing else.
            2026-11-24, Jumbo: "Call inquire is quite redundant. I think it's
            better to just leave 2. Call and chat with us. You can swap 'chat'
            with where 'inquire' is for uniformity." Inquire went because it
            only pointed at /contact, which is where the bar is usually seen.
            Chat took its slot, so on a phone the bar IS the chat route and the
            floating .chatfab is hidden below 820px. The MESSENGER_DEEPLINK
            handler matches any a[href*="m.me/"], so this link opens the app
            directly too. */}
        <div className="mobilebar" role="navigation" aria-label="Quick contact">
          <a href="tel:+639178000730">Call</a>
          <a className="mb-cta mb-chat" href="https://m.me/bercophilippines?ref=mobile-bar" rel="noopener">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path fill="currentColor" d="M12 2.04c-5.5 0-9.96 4.13-9.96 9.22 0 2.9 1.44 5.49 3.7 7.19v3.51l3.38-1.86c.9.25 1.86.38 2.88.38 5.5 0 9.96-4.13 9.96-9.22S17.5 2.04 12 2.04Z"/>
              <path className="chatfab-bolt" d="m6.1 14.6 2.93-4.64a1.5 1.5 0 0 1 2.17-.4l2.33 1.75c.21.16.5.16.71 0l3.15-2.39c.42-.32.97.18.69.63l-2.93 4.64a1.5 1.5 0 0 1-2.17.4l-2.33-1.75a.6.6 0 0 0-.71 0L6.79 15.23c-.42.32-.97-.18-.69-.63Z"/>
            </svg>
            Chat with us
          </a>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <script dangerouslySetInnerHTML={{ __html: reveal }} />
        <script dangerouslySetInnerHTML={{ __html: MESSENGER_DEEPLINK }} />
        <ChatButton />
        <Analytics />
        <Consent />
      </body>
    </html>
  )
}
