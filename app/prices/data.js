// The price list: pieces Berco has actually quoted, shown one by one with what
// each figure covered. Jumbo asked for this page on 2026-12-13.
//
// THREE RULES FOR ANYTHING ADDED HERE
// 1. Materials only if they are on file for THAT piece (the client's design file,
//    the costing sheet, or the spec the team sent). Nothing assumed.
// 2. A room picture only if it is the drawing of the piece being priced. A price
//    beside somebody else's kitchen misleads the reader. No drawing, no picture.
// 3. Never a client name, a location, a cost, a margin or a supplier model code.
//
// Rooms are rounded UP to the next 10,000 and pull-outs to the next 5,000, at
// December 2026 prices. Recompute together with collections/prices.js.

const K = '/img/collections/kitchens/'

export const SECTIONS = [
  {
    id: 'kitchens', name: 'Kitchens',
    items: [
      {
        id: 'k1', name: 'Charcoal and taupe L-shaped kitchen', price: '₱540,000',
        img: `${K}charcoal-taupe-l-shaped-kitchen-v2-philippines.jpg`,
        alt: 'L-shaped kitchen with charcoal base cabinets, taupe uppers and a lit stone backsplash. Berco design proposal',
        href: '/collections/kitchens/charcoal-taupe-l-shaped-kitchen',
        specs: [
          ['Doors', 'Melamine in charcoal and taupe'],
          ['Cabinet boxes', 'Particle board and 7-layer plywood'],
          ['Countertop', 'Quartz, included'],
          ['Also included', 'Backsplash and sink'],
        ],
      },
      {
        id: 'k2', name: 'Cream kitchen with a breakfast bar', price: '₱1,080,000',
        img: `${K}cream-kitchen-dark-stone-bar-philippines.jpg`,
        alt: 'Cream gloss kitchen with a dark breakfast bar, three stools and a ribbed-glass cabinet. Berco design proposal',
        href: '/collections/kitchens/cream-kitchen-dark-stone-bar',
        specs: [
          ['Doors', 'Cream gloss, with a black-framed ribbed-glass cabinet'],
          ['Layout', 'U-shaped, with a bar for three'],
          ['Countertop', 'Ask us to confirm for this one'],
        ],
      },
      {
        id: 'k3', name: 'Second kitchen in stainless steel', price: '₱1,280,000',
        img: `${K}cream-second-kitchen-corner-window-philippines.jpg`,
        alt: 'Second kitchen with cream base cabinets, white uppers and a steel sink under a corner window. Berco design proposal',
        href: '/collections/kitchens/cream-second-kitchen-corner-window',
        specs: [
          ['Base cabinets', 'Stainless steel'],
          ['Wall cabinets', 'White, with two open shelves'],
          ['Countertop', 'Ask us to confirm for this one'],
        ],
      },
      {
        id: 'k4', name: 'White kitchen with sink and faucet', price: '₱600,000',
        specs: [
          ['Doors', 'White melamine on particle board'],
          ['Countertop', 'Included'],
          ['Also included', 'Sink and faucet'],
          ['Not included', 'Backsplash'],
        ],
      },
      {
        id: 'k5', name: 'Kitchen with plywood cabinet boxes', price: '₱600,000',
        specs: [['Cabinet boxes', 'Plywood'], ['Countertop', 'Ask us to confirm for this one']],
      },
      {
        id: 'k6', name: 'Melamine kitchen', price: '₱570,000',
        specs: [['Cabinets', 'Melamine on particle board'], ['Countertop', 'Ask us to confirm for this one']],
      },
    ],
  },
  {
    id: 'wardrobes', name: 'Wardrobes and walk-ins',
    items: [
      {
        id: 'w1', name: 'Walk-in closet with lighting', price: '₱270,000',
        specs: [
          ['Cabinets', 'Wood-grain melamine on particle board'],
          ['Hardware', 'Blum drawer slides'],
          ['Inside', 'Net basket pull-outs, hanging rods, LED lights'],
        ],
      },
      {
        id: 'w2', name: 'Fitted closet with lighting', price: '₱180,000',
        specs: [
          ['Cabinets', 'Oak-look melamine on particle board'],
          ['Hardware', 'Blum hinges and drawer slides, push to open'],
          ['Inside', 'Hanging rods, LED lights'],
        ],
      },
      { id: 'w3', name: 'Walk-in closet, larger', price: '₱350,000', specs: [['Cabinets', 'Melamine on particle board']] },
      { id: 'w4', name: 'Walk-in closet for children', price: '₱210,000', specs: [['Cabinets', 'Melamine on particle board']] },
    ],
  },
  {
    id: 'pantry', name: 'Pantry and buffet',
    items: [
      {
        id: 'p1', name: 'Tall pantry wall', price: '₱140,000',
        img: `${K}charcoal-taupe-l-shaped-kitchen-v4-philippines.jpg`,
        alt: 'Charcoal tall cabinets built around a refrigerator, with a lit niche for the microwave. Berco design proposal',
        href: '/collections/kitchens/charcoal-taupe-l-shaped-kitchen',
        specs: [['Doors', 'Melamine in charcoal'], ['Layout', 'Built around the refrigerator, with a lit appliance niche'], ['Not included', 'Appliances']],
      },
      {
        id: 'p2', name: 'Floating buffet', price: '₱150,000',
        img: `${K}charcoal-taupe-l-shaped-kitchen-v3-philippines.jpg`,
        alt: 'Wall-hung taupe buffet under a wide window beside charcoal tall cabinets. Berco design proposal',
        href: '/collections/kitchens/charcoal-taupe-l-shaped-kitchen',
        specs: [['Doors', 'Melamine in taupe'], ['Layout', 'Wall-hung, under the window']],
      },
    ],
  },
  {
    id: 'pull-outs', name: 'Pull-out storage', note: 'Each price is for one unit, added to a kitchen we are already building.',
    items: [
      {
        id: 's1', name: 'Corner pull-out', price: '₱30,000', img: '/img/prices/corner-pull-out.jpg', w: 1032, h: 774,
        alt: 'Two-tier corner pull-out baskets coming clear of a white base cabinet',
        specs: [['Fits', '900 or 1,000 mm corner cabinet'], ['Frame', 'Coated aluminum'], ['Rail', 'Rated 35 kg']],
      },
      {
        id: 's2', name: 'Tall narrow pull-out', price: '₱40,000', img: '/img/prices/tall-narrow-pull-out.jpg', w: 1200, h: 900,
        alt: 'Tall narrow pantry pull-out with tiers of jars and bottles',
        specs: [['Fits', '300 mm tall cabinet'], ['Shelves', 'Six, in aluminum, 6 kg each'], ['Rail', 'Rated 65 kg']],
      },
      {
        id: 's3', name: 'Tall swing-out larder', price: '₱45,000', img: '/img/prices/tall-swing-larder.jpg', w: 1200, h: 870,
        alt: 'Five-tier larder that swings out of a gray tall cabinet as the door opens',
        specs: [['Fits', '450 mm tall cabinet'], ['Shelves', 'Five, moving out with the door'], ['Frame', 'Powder-coated steel']],
      },
      {
        id: 's4', name: 'Plate and pot drawers', price: '₱5,000 to ₱20,000', img: '/img/prices/plate-and-pot-drawers.jpg', w: 1200, h: 900,
        alt: 'Deep kitchen drawers open to show plates, cups and pots in divided baskets',
        specs: [['Fits', '600 to 900 mm base cabinet'], ['Price depends on', 'The width and the series you choose']],
      },
    ],
  },
]
