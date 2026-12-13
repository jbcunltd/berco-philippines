// The price list: pieces Berco has actually quoted, shown one by one with what
// each figure covered. Jumbo asked for this page on 2026-12-13.
//
// THREE RULES FOR ANYTHING ADDED HERE
// 1. Materials only if they are on file for THAT piece (the client's design file,
//    the costing sheet, or the spec the team sent). Nothing assumed.
// 2. Every product has a photo. Where it is not the drawing of the piece being
//    priced, set `similar: true`: the card and the product page then say so.
// 3. Never a client name, a location, a cost, a margin or a supplier model code.
//
// Rooms are rounded UP to the next 10,000 and pull-outs to the next 5,000, at
// December 2026 prices. Recompute together with collections/prices.js.

const C = '/img/collections/'
const K = `${C}kitchens/`

export const SECTIONS = [
  {
    id: 'kitchens', name: 'Kitchens',
    items: [
      {
        id: 'k1', slug: 'l-shaped-kitchen-charcoal-taupe', desc: 'L-shaped kitchen with charcoal base cabinets and taupe wall cabinets, a quartz countertop, and lighting under the wall cabinets.', gallery: [`${K}charcoal-taupe-l-shaped-kitchen-v2-philippines.jpg`, `${K}charcoal-taupe-l-shaped-kitchen-philippines.jpg`], name: 'L-Shaped Kitchen, Charcoal & Taupe', price: '₱540,000',
        alt: 'L-shaped kitchen with charcoal base cabinets, taupe uppers and a lit stone backsplash. Berco design proposal',
        href: '/collections/kitchens/charcoal-taupe-l-shaped-kitchen',
        specs: [['Finish', 'Melamine'], ['Cabinet body', 'Plywood and particle board'], ['Countertop', 'Quartz'], ['Includes', 'Backsplash and sink']],
      },
      {
        id: 'k2', slug: 'u-shaped-kitchen-breakfast-bar-cream', desc: 'U-shaped kitchen in glossy cream with a breakfast bar for three, open shelves and a ribbed glass wall cabinet.', gallery: [`${K}cream-kitchen-dark-stone-bar-philippines.jpg`, `${K}cream-kitchen-dark-stone-bar-v2-philippines.jpg`, `${K}cream-kitchen-dark-stone-bar-v3-philippines.jpg`], name: 'U-Shaped Kitchen with Breakfast Bar, Cream', price: '₱1,080,000',
        alt: 'Cream gloss kitchen with a dark breakfast bar, three stools and a ribbed-glass cabinet. Berco design proposal',
        href: '/collections/kitchens/cream-kitchen-dark-stone-bar',
        specs: [['Finish', 'Glossy cream, with a ribbed glass cabinet'], ['Seats', '3 at the bar'], ['Countertop', 'Please inquire']],
      },
      {
        id: 'k3', slug: 'dirty-kitchen-stainless-steel', desc: 'Dirty kitchen with stainless steel base cabinets, white wall cabinets and open shelves.', gallery: [`${K}cream-second-kitchen-corner-window-philippines.jpg`, `${K}cream-second-kitchen-corner-window-v3-philippines.jpg`], name: 'Dirty Kitchen, Stainless Steel', price: '₱1,280,000',
        alt: 'Second kitchen with cream base cabinets, white uppers and a steel sink under a corner window. Berco design proposal',
        href: '/collections/kitchens/cream-second-kitchen-corner-window',
        specs: [['Base cabinets', 'Stainless steel'], ['Wall cabinets', 'White, with open shelves'], ['Countertop', 'Please inquire']],
      },
      {
        id: 'k4', slug: 'white-kitchen-with-sink-and-faucet', desc: 'White kitchen cabinets with a countertop, sink and faucet included.', gallery: [`${K}white-and-wood-two-tone-kitchen-cabinet-philippines.jpg`], similar: true, name: 'Kitchen with Sink & Faucet, White', price: '₱600,000',
        specs: [['Finish', 'White melamine'], ['Doors', 'Particle board'], ['Includes', 'Countertop, sink and faucet'], ['Not included', 'Backsplash']],
      },
      {
        id: 'k5', slug: 'plywood-kitchen-cabinets', desc: 'Kitchen cabinets with a plywood body. You choose the color and finish.', gallery: [`${K}charcoal-glass-walnut-kitchen-philippines.jpg`], similar: true, name: 'Kitchen, Plywood Cabinets', price: '₱600,000',
        specs: [['Cabinet body', 'Plywood'], ['Countertop', 'Please inquire']],
      },
      {
        id: 'k6', slug: 'melamine-kitchen-cabinets', desc: 'Kitchen cabinets with a melamine finish, which is easy to clean.', gallery: [`${K}kit-puffy-warm-color-closed-concept-kitchen-philippines.jpg`], similar: true, name: 'Kitchen, Melamine Finish', price: '₱570,000',
        specs: [['Finish', 'Melamine'], ['Cabinet body', 'Particle board'], ['Countertop', 'Please inquire']],
      },
    ],
  },
  {
    id: 'wardrobes', name: 'Closets & Wardrobes',
    items: [
      {
        id: 'w1', slug: 'walk-in-closet-led-wood-grain', desc: 'Walk-in closet in wood grain with LED lights, hanging rods, drawers and pull-out baskets.', gallery: [`${C}wardrobes/walk-in-dressing-room-warm-oak-philippines.jpg`], similar: true, name: 'Walk-In Closet with LED Lights, Wood Grain', price: '₱270,000',
        specs: [['Finish', 'Wood grain melamine'], ['Cabinet body', 'Particle board'], ['Hardware', 'Blum drawer slides'], ['Includes', 'Pull-out baskets, hanging rods and LED lights']],
      },
      {
        id: 'w2', slug: 'built-in-closet-led-oak', desc: 'Built-in closet in oak with LED lights, hanging rods and drawers.', gallery: [`${C}wardrobes/fitted-wardrobe-wall-mural-philippines.jpg`], similar: true, name: 'Built-In Closet with LED Lights, Oak', price: '₱180,000',
        specs: [['Finish', 'Oak melamine'], ['Cabinet body', 'Particle board'], ['Hardware', 'Blum push-open hinges and drawer slides'], ['Includes', 'Hanging rods and LED lights']],
      },
      { id: 'w3', slug: 'large-walk-in-closet', desc: 'Large walk-in closet, made to fit your room.', gallery: [`${C}wardrobes/white-walk-in-hanging-philippines.jpg`], similar: true, name: 'Large Walk-In Closet', price: '₱350,000', specs: [['Finish', 'Melamine'], ['Cabinet body', 'Particle board']] },
      { id: 'w4', slug: 'kids-walk-in-closet', desc: "Walk-in closet for a child's bedroom.", gallery: [`${C}wardrobes/walk-in-wardrobe-warm-tiled-feature-philippines.jpg`], similar: true, name: "Kids' Walk-In Closet", price: '₱210,000', specs: [['Finish', 'Melamine'], ['Cabinet body', 'Particle board']] },
    ],
  },
  {
    id: 'pantry', name: 'Pantry & Buffet',
    items: [
      {
        id: 'p1', slug: 'tall-pantry-cabinet-charcoal', desc: 'Tall pantry cabinet with space for your refrigerator and microwave.', gallery: [`${K}charcoal-taupe-l-shaped-kitchen-v4-philippines.jpg`], name: 'Tall Pantry Cabinet, Charcoal', price: '₱140,000',
        alt: 'Charcoal tall cabinets built around a refrigerator, with a lit niche for the microwave. Berco design proposal',
        href: '/collections/kitchens/charcoal-taupe-l-shaped-kitchen',
        specs: [['Finish', 'Melamine'], ['Features', 'Space for your refrigerator and microwave, with lighting'], ['Not included', 'Appliances']],
      },
      {
        id: 'p2', slug: 'floating-buffet-cabinet-taupe', desc: 'Wall-mounted buffet cabinet for extra storage in the kitchen or dining area.', gallery: [`${K}charcoal-taupe-l-shaped-kitchen-v3-philippines.jpg`], name: 'Floating Buffet Cabinet, Taupe', price: '₱150,000',
        alt: 'Wall-hung taupe buffet under a wide window beside charcoal tall cabinets. Berco design proposal',
        href: '/collections/kitchens/charcoal-taupe-l-shaped-kitchen',
        specs: [['Finish', 'Melamine'], ['Features', 'Wall-mounted']],
      },
    ],
  },
  {
    id: 'pull-outs', name: 'Kitchen Organizers', note: 'Price per piece, as an add-on to your Berco kitchen.',
    items: [
      {
        id: 's1', slug: 'corner-pull-out-organizer', desc: 'Two-level basket that pulls out of a corner cabinet, so you can reach items at the back.', gallery: [`/img/prices/corner-pull-out.jpg`], name: 'Corner Pull-Out Organizer', price: '₱30,000', w: 1032, h: 774,
        alt: 'Two-tier corner pull-out baskets coming clear of a white base cabinet',
        specs: [['Fits', '90 cm or 100 cm corner cabinet'], ['Material', 'Aluminum'], ['Holds', 'Up to 35 kg']],
      },
      {
        id: 's2', slug: 'tall-pull-out-pantry-organizer', desc: 'Six-shelf pantry organizer that pulls out of a narrow tall cabinet.', gallery: [`/img/prices/tall-narrow-pull-out.jpg`], name: 'Tall Pull-Out Pantry Organizer, 6 Shelves', price: '₱40,000', w: 1200, h: 900,
        alt: 'Tall narrow pantry pull-out with tiers of jars and bottles',
        specs: [['Fits', '30 cm tall cabinet'], ['Material', 'Aluminum'], ['Holds', 'Up to 6 kg per shelf']],
      },
      {
        id: 's3', slug: 'swing-out-pantry-organizer', desc: 'Five-shelf pantry organizer that swings out when you open the door.', gallery: [`/img/prices/tall-swing-larder.jpg`], name: 'Swing-Out Pantry Organizer, 5 Shelves', price: '₱45,000', w: 1200, h: 870,
        alt: 'Five-tier larder that swings out of a gray tall cabinet as the door opens',
        specs: [['Fits', '45 cm tall cabinet'], ['Material', 'Powder-coated steel']],
      },
      {
        id: 's4', slug: 'plate-and-pot-drawer-organizer', desc: 'Drawer organizer for plates, cups, pots and pans.', gallery: [`/img/prices/plate-and-pot-drawers.jpg`], name: 'Plate & Pot Drawer Organizer', price: '₱5,000 to ₱20,000', w: 1200, h: 900,
        alt: 'Deep kitchen drawers open to show plates, cups and pots in divided baskets',
        specs: [['Fits', '60 cm to 90 cm base cabinet'], ['Price', 'Depends on the size and model']],
      },
    ],
  },
  {
    id: 'more', name: 'TV, Bathroom & Whole Home',
    items: [
      {
        id: 't1', slug: 'tv-console', name: 'TV Console', price: '₱40,000 to ₱190,000', similar: true,
        desc: 'TV console with storage, made to the width of your wall.', gallery: [`${C}living/green-living-room-cabinetry-philippines.jpg`],
        specs: [['Price', 'Depends on the size. When ordered with other cabinets'], ['Not included', 'TV']],
      },
      {
        id: 'b1', slug: 'bathroom-vanity', name: 'Bathroom Vanity', price: '₱30,000 to ₱125,000', similar: true,
        desc: 'Bathroom vanity cabinet, made to fit your bathroom.', gallery: [`${C}bathrooms/bathroom-marble-vanity-tub-philippines.jpg`],
        specs: [['Price', 'Depends on the size. When ordered with other cabinets']],
      },
      {
        id: 'h1', slug: 'whole-home-cabinets', name: 'Whole Home Cabinets', price: '₱3.2 million to ₱8.3 million', similar: true,
        desc: 'Cabinets for the kitchen, bedrooms, bathrooms and living areas, designed together.', gallery: [`${C}whole-home/moqi-series-modern-luxury-whole-house-design-o-philippines.jpg`],
        specs: [['Price', 'Depends on the number of rooms, the size and the materials']],
      },
    ],
  },
]

// Flat list for the product grid and the product pages.
export const PRODUCTS = SECTIONS.flatMap((s) => s.items.map((it) => ({ ...it, cat: s.id, catName: s.name, note: s.note })))
