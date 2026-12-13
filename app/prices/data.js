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
        id: 'k1', name: 'L-Shaped Kitchen, Charcoal & Taupe', price: '₱540,000',
        img: `${K}charcoal-taupe-l-shaped-kitchen-v2-philippines.jpg`,
        alt: 'L-shaped kitchen with charcoal base cabinets, taupe uppers and a lit stone backsplash. Berco design proposal',
        href: '/collections/kitchens/charcoal-taupe-l-shaped-kitchen',
        specs: [['Finish', 'Melamine'], ['Cabinet body', 'Plywood and particle board'], ['Countertop', 'Quartz'], ['Includes', 'Backsplash and sink']],
      },
      {
        id: 'k2', name: 'U-Shaped Kitchen with Breakfast Bar, Cream', price: '₱1,080,000',
        img: `${K}cream-kitchen-dark-stone-bar-philippines.jpg`,
        alt: 'Cream gloss kitchen with a dark breakfast bar, three stools and a ribbed-glass cabinet. Berco design proposal',
        href: '/collections/kitchens/cream-kitchen-dark-stone-bar',
        specs: [['Finish', 'Glossy cream, with a ribbed glass cabinet'], ['Seats', '3 at the bar'], ['Countertop', 'Please inquire']],
      },
      {
        id: 'k3', name: 'Dirty Kitchen, Stainless Steel', price: '₱1,280,000',
        img: `${K}cream-second-kitchen-corner-window-philippines.jpg`,
        alt: 'Second kitchen with cream base cabinets, white uppers and a steel sink under a corner window. Berco design proposal',
        href: '/collections/kitchens/cream-second-kitchen-corner-window',
        specs: [['Base cabinets', 'Stainless steel'], ['Wall cabinets', 'White, with open shelves'], ['Countertop', 'Please inquire']],
      },
      {
        id: 'k4', name: 'Kitchen with Sink & Faucet, White', price: '₱600,000',
        specs: [['Finish', 'White melamine'], ['Doors', 'Particle board'], ['Includes', 'Countertop, sink and faucet'], ['Not included', 'Backsplash']],
      },
      {
        id: 'k5', name: 'Kitchen, Plywood Cabinets', price: '₱600,000',
        specs: [['Cabinet body', 'Plywood'], ['Countertop', 'Please inquire']],
      },
      {
        id: 'k6', name: 'Kitchen, Melamine Finish', price: '₱570,000',
        specs: [['Finish', 'Melamine'], ['Cabinet body', 'Particle board'], ['Countertop', 'Please inquire']],
      },
    ],
  },
  {
    id: 'wardrobes', name: 'Closets & Wardrobes',
    items: [
      {
        id: 'w1', name: 'Walk-In Closet with LED Lights, Wood Grain', price: '₱270,000',
        specs: [['Finish', 'Wood grain melamine'], ['Cabinet body', 'Particle board'], ['Hardware', 'Blum drawer slides'], ['Includes', 'Pull-out baskets, hanging rods and LED lights']],
      },
      {
        id: 'w2', name: 'Built-In Closet with LED Lights, Oak', price: '₱180,000',
        specs: [['Finish', 'Oak melamine'], ['Cabinet body', 'Particle board'], ['Hardware', 'Blum push-open hinges and drawer slides'], ['Includes', 'Hanging rods and LED lights']],
      },
      { id: 'w3', name: 'Large Walk-In Closet', price: '₱350,000', specs: [['Finish', 'Melamine'], ['Cabinet body', 'Particle board']] },
      { id: 'w4', name: "Kids' Walk-In Closet", price: '₱210,000', specs: [['Finish', 'Melamine'], ['Cabinet body', 'Particle board']] },
    ],
  },
  {
    id: 'pantry', name: 'Pantry & Buffet',
    items: [
      {
        id: 'p1', name: 'Tall Pantry Cabinet, Charcoal', price: '₱140,000',
        img: `${K}charcoal-taupe-l-shaped-kitchen-v4-philippines.jpg`,
        alt: 'Charcoal tall cabinets built around a refrigerator, with a lit niche for the microwave. Berco design proposal',
        href: '/collections/kitchens/charcoal-taupe-l-shaped-kitchen',
        specs: [['Finish', 'Melamine'], ['Features', 'Space for your refrigerator and microwave, with lighting'], ['Not included', 'Appliances']],
      },
      {
        id: 'p2', name: 'Floating Buffet Cabinet, Taupe', price: '₱150,000',
        img: `${K}charcoal-taupe-l-shaped-kitchen-v3-philippines.jpg`,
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
        id: 's1', name: 'Corner Pull-Out Organizer', price: '₱30,000', img: '/img/prices/corner-pull-out.jpg', w: 1032, h: 774,
        alt: 'Two-tier corner pull-out baskets coming clear of a white base cabinet',
        specs: [['Fits', '90 cm or 100 cm corner cabinet'], ['Material', 'Aluminum'], ['Holds', 'Up to 35 kg']],
      },
      {
        id: 's2', name: 'Tall Pull-Out Pantry Organizer, 6 Shelves', price: '₱40,000', img: '/img/prices/tall-narrow-pull-out.jpg', w: 1200, h: 900,
        alt: 'Tall narrow pantry pull-out with tiers of jars and bottles',
        specs: [['Fits', '30 cm tall cabinet'], ['Material', 'Aluminum'], ['Holds', 'Up to 6 kg per shelf']],
      },
      {
        id: 's3', name: 'Swing-Out Pantry Organizer, 5 Shelves', price: '₱45,000', img: '/img/prices/tall-swing-larder.jpg', w: 1200, h: 870,
        alt: 'Five-tier larder that swings out of a gray tall cabinet as the door opens',
        specs: [['Fits', '45 cm tall cabinet'], ['Material', 'Powder-coated steel']],
      },
      {
        id: 's4', name: 'Plate & Pot Drawer Organizer', price: '₱5,000 to ₱20,000', img: '/img/prices/plate-and-pot-drawers.jpg', w: 1200, h: 900,
        alt: 'Deep kitchen drawers open to show plates, cups and pots in divided baskets',
        specs: [['Fits', '60 cm to 90 cm base cabinet'], ['Price', 'Depends on the size and model']],
      },
    ],
  },
]
