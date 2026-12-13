// The price list: pieces Berco has actually quoted, shown one by one with what
// each figure covered. Jumbo asked for this page on 2026-12-13.
//
// THREE RULES FOR ANYTHING ADDED HERE
// 1. Materials only if they are on file for THAT piece (the client's design file,
//    the costing sheet, or the spec the team sent). Nothing assumed.
// 2. ACTUAL RENDERS ONLY (Jumbo, 2026-12-13). A product shows only when we have the
//    architect's render of that exact piece. `waiting: true` keeps it off the site.
//    To publish one: put its render in `gallery`, make the square photo
//    public/img/prices/t-<id>.jpg, run scripts/build-webp.py, remove `waiting`.
// 3. Never a client name, a location, a cost, a margin or a supplier model code.
//
// Rooms are rounded UP to the next 10,000 and pull-outs to the next 5,000, at
// December 2026 prices. Recompute together with collections/prices.js.

const C = '/img/collections/'
const K = `${C}kitchens/`
const G = '/img/prices/'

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
        id: 'k7', slug: 'black-kitchen-with-island', desc: 'L-shaped kitchen in black and wood with an island that seats two, a built-in oven cabinet and lighting under the wall cabinets.', gallery: [`${G}black-wood-kitchen-island.jpg`, `${G}black-wood-kitchen-island-v2.jpg`, `${G}black-wood-kitchen-island-v3.jpg`], name: 'Kitchen with Island, Black & Wood', price: '₱1,020,000',
        alt: 'Black kitchen with wood wall cabinets, an island and two bar stools. Berco design proposal',
        specs: [['Color', 'Black, with wood wall cabinets'], ['Seats', '2 at the island'], ['Countertop', 'Please inquire'], ['Not included', 'Appliances']],
      },
      {
        id: 'k8', slug: 'white-kitchen-glass-cabinets', desc: 'White kitchen with tall cabinets around the refrigerator and oven, ribbed glass wall cabinets with lights, and a counter with open shelves.', gallery: [`${G}white-kitchen-glass-cabinets.jpg`, `${G}white-kitchen-glass-cabinets-v2.jpg`, `${G}white-kitchen-glass-cabinets-v3.jpg`], name: 'Kitchen with Glass Cabinets, White', price: '₱740,000',
        alt: 'White kitchen with tall cabinets, a built-in oven and ribbed glass wall cabinets. Berco design proposal',
        specs: [['Color', 'White, with light wood shelves'], ['Wall cabinets', 'Ribbed glass doors with lights'], ['Countertop', 'Please inquire'], ['Not included', 'Appliances']],
      },
      {
        id: 'k9', slug: 'outdoor-kitchen-with-island', desc: 'Outdoor kitchen with a wall-mounted cabinet, a sink counter with lighted shelves, and an island with storage. The cabinets use plywood and lacquered MDF for better moisture resistance.', gallery: [`${G}outdoor-kitchen-island-wood-grey.jpg`, `${G}outdoor-kitchen-island-wood-grey-v2.jpg`, `${G}outdoor-kitchen-island-wood-grey-v3.jpg`, `${G}outdoor-kitchen-island-wood-grey-v4.jpg`], name: 'Outdoor Kitchen with Island, Gray & White', price: '₱750,000',
        alt: 'Outdoor kitchen with a gray island, white base cabinets and lighted wood shelves. Berco design proposal',
        specs: [['Doors', 'Lacquered MDF, gray and white'], ['Cabinet body', 'Plywood for the sink counter and island, lacquered MDF for the wall-mounted cabinet'], ['Countertop', 'Quartz for the sink counter and wall-mounted cabinet'], ['Hardware', 'BLUM hinges and drawer sliders'], ['Includes', 'LED lights and aluminum kickboard'], ['Not included', 'Island countertop, backsplash, sink, wall panels, appliances and furniture']],
      },
      {
        id: 'k4', slug: 'white-kitchen-with-sink-and-faucet', desc: 'White kitchen cabinets with a countertop, sink and faucet included.', gallery: [], waiting: true, name: 'Kitchen with Sink & Faucet, White', price: '₱600,000',
        specs: [['Finish', 'White melamine'], ['Doors', 'Particle board'], ['Includes', 'Countertop, sink and faucet'], ['Not included', 'Backsplash']],
      },
      {
        id: 'k5', slug: 'plywood-kitchen-cabinets', desc: 'Kitchen cabinets with a plywood body. You choose the color and finish.', gallery: [], waiting: true, name: 'Kitchen, Plywood Cabinets', price: '₱600,000',
        specs: [['Cabinet body', 'Plywood'], ['Countertop', 'Please inquire']],
      },
      {
        id: 'k6', slug: 'melamine-kitchen-cabinets', desc: 'Kitchen cabinets with a melamine finish, which is easy to clean.', gallery: [], waiting: true, name: 'Kitchen, Melamine Finish', price: '₱570,000',
        specs: [['Finish', 'Melamine'], ['Cabinet body', 'Particle board'], ['Countertop', 'Please inquire']],
      },
    ],
  },
  {
    id: 'wardrobes', name: 'Closets & Wardrobes',
    items: [
      {
        id: 'w1', slug: 'walk-in-closet-led-wood-grain', desc: 'Walk-in closet in wood grain with LED lights, hanging rods, drawers and pull-out baskets.', gallery: [], waiting: true, name: 'Walk-In Closet with LED Lights, Wood Grain', price: '₱270,000',
        specs: [['Finish', 'Wood grain melamine'], ['Cabinet body', 'Particle board'], ['Hardware', 'Blum drawer slides'], ['Includes', 'Pull-out baskets, hanging rods and LED lights']],
      },
      {
        id: 'w2', slug: 'built-in-closet-led-oak', desc: 'Built-in closet in oak with LED lights, hanging rods and drawers.', gallery: [], waiting: true, name: 'Built-In Closet with LED Lights, Oak', price: '₱180,000',
        specs: [['Finish', 'Oak melamine'], ['Cabinet body', 'Particle board'], ['Hardware', 'Blum push-open hinges and drawer slides'], ['Includes', 'Hanging rods and LED lights']],
      },
      { id: 'w3', slug: 'large-walk-in-closet', desc: 'Large walk-in closet, made to fit your room.', gallery: [], waiting: true, name: 'Large Walk-In Closet', price: '₱350,000', specs: [['Finish', 'Melamine'], ['Cabinet body', 'Particle board']] },
      { id: 'w4', slug: 'kids-walk-in-closet', desc: "Walk-in closet for a child's bedroom.", gallery: [], waiting: true, name: "Kids' Walk-In Closet", price: '₱210,000', specs: [['Finish', 'Melamine'], ['Cabinet body', 'Particle board']] },
    ],
  },
  {
    id: 'pantry', name: 'Pantry, Buffet & Wine',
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
      {
        id: 'o1', slug: 'wine-cabinet-glass-doors', desc: 'Tall wine cabinet with glass doors, wood shelves and lights, beside the refrigerator.', gallery: [`${G}wine-cabinet-glass-doors.jpg`], name: 'Wine Cabinet with Glass Doors, Black', price: '₱110,000',
        alt: 'Tall black wine cabinet with glass doors and lit wood shelves. Berco design proposal',
        specs: [['Color', 'Black, with wood shelves'], ['Doors', 'Glass'], ['Features', 'Lighting'], ['Not included', 'Refrigerator and bottles']],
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
        id: 't1', slug: 'tv-console', name: 'TV Console', price: '₱40,000 to ₱190,000', waiting: true,
        desc: 'TV console with storage, made to the width of your wall.', gallery: [],
        specs: [['Price', 'Depends on the size. When ordered with other cabinets'], ['Not included', 'TV']],
      },
      {
        id: 'b1', slug: 'bathroom-vanity', name: 'Bathroom Vanity', price: '₱30,000 to ₱125,000', waiting: true,
        desc: 'Bathroom vanity cabinet, made to fit your bathroom.', gallery: [],
        specs: [['Price', 'Depends on the size. When ordered with other cabinets']],
      },
      {
        id: 'h1', slug: 'whole-home-cabinets', name: 'Whole Home Cabinets', price: '₱3.2 million to ₱8.3 million', waiting: true,
        desc: 'Cabinets for the kitchen, bedrooms, bathrooms and living areas, designed together.', gallery: [],
        specs: [['Price', 'Depends on the number of rooms, the size and the materials']],
      },
    ],
  },
]

// Flat list for the product grid and the product pages.
export const PRODUCTS = SECTIONS.flatMap((s) => s.items.filter((it) => !it.waiting).map((it) => ({ ...it, cat: s.id, catName: s.name, note: s.note })))
