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
// December 2026 prices. Recompute together with lib/settings.js.

import { rangeText } from './range.js'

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
        id: 'k7', slug: 'black-kitchen-with-island', desc: 'L-shaped kitchen in black and wood with an island that seats two, a built-in oven cabinet and lighting under the wall cabinets.', gallery: [`${G}black-wood-kitchen-island.jpg`, `${G}black-wood-kitchen-island-v2.jpg`, `${G}black-wood-kitchen-island-v3.jpg`, `${G}wine-cabinet-glass-doors.jpg`], name: 'Kitchen with Island, Black & Wood', price: '₱1,020,000',
        alt: 'Black kitchen with wood wall cabinets, an island and two bar stools. Berco design proposal',
        specs: [['Color', 'Black, with wood wall cabinets'], ['Cabinet doors', 'Matte lacquered MDF and wood melamine, with a glass door cabinet'], ['Countertop', 'Quartz'], ['Backsplash', 'Quartz'], ['Seats', '2 at the island'], ['Hardware', 'BLUM hinges and drawer sliders'], ['Includes', 'LED lights'], ['Not included', 'Appliances']],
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
        id: 'k10', slug: 'walnut-kitchen-with-island', desc: "U-shaped kitchen in walnut with an island for three, pull-out baskets and LED lights.", gallery: [`${G}walnut-kitchen-with-island.jpg`, `${G}walnut-kitchen-with-island-v2.jpg`, `${G}walnut-kitchen-with-island-v3.jpg`, `${G}walnut-kitchen-with-island-v4.jpg`], name: "Kitchen with Island, Walnut", price: '₱440,000',
        alt: "U-shaped kitchen in walnut with an island for three, pull-out baskets and LED lights. Berco design proposal",
        specs: [["Color", "Walnut"], ["Cabinet doors", "Melamine on particle board"], ["Countertop", "Quartz, with a wood-look top on the island"], ["Seats", "3 at the island"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "Pull-out baskets and LED lights"]],
      },
      {
        id: 'k11', slug: 'green-wood-kitchen-with-island', desc: "Kitchen with green base cabinets, dark wood tall cabinets and beige wall cabinets. The island seats three.", gallery: [`${G}green-wood-kitchen-with-island.jpg`, `${G}green-wood-kitchen-with-island-v2.jpg`, `${G}green-wood-kitchen-with-island-v3.jpg`, `${G}green-wood-kitchen-with-island-v4.jpg`], name: "Kitchen with Island, Green & Wood", price: '₱1,380,000',
        alt: "Kitchen with green base cabinets, dark wood tall cabinets and beige wall cabinets. Berco design proposal",
        specs: [["Color", "Green, dark wood and beige"], ["Cabinet doors", "Melamine on particle board"], ["Countertop", "Quartz"], ["Seats", "3 at the island"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "Pull-out rack"], ["Not included", "Backsplash"]],
      },
      {
        id: 'k12', slug: 'white-oak-kitchen-breakfast-counter', desc: "White and light oak kitchen with tall cabinets for the refrigerator and oven, and a breakfast counter for four.", gallery: [`${G}white-oak-kitchen-breakfast-counter.jpg`, `${G}white-oak-kitchen-breakfast-counter-v2.jpg`, `${G}white-oak-kitchen-breakfast-counter-v3.jpg`], name: "Kitchen with Breakfast Counter, White & Oak", price: '₱660,000',
        alt: "White and light oak kitchen with tall cabinets for the refrigerator and oven, and a breakfast counter for four. Berco design proposal",
        specs: [["Size", "Base cabinets, about 6.1 meters in total"], ["Color", "Cream white and light oak"], ["Cabinet doors", "Melamine on particle board"], ["Cabinet body", "Plywood for base cabinets, particle board for wall and tall cabinets"], ["Countertop", "Quartz"], ["Seats", "4 at the counter"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Backsplash, sink, faucet and appliances"]],
      },
      {
        id: 'k13', slug: 'walnut-white-l-shaped-kitchen', desc: "L-shaped kitchen with walnut base cabinets and white wall cabinets. Quartz countertop and backsplash are included.", gallery: [`${G}walnut-white-l-shaped-kitchen.jpg`, `${G}walnut-white-l-shaped-kitchen-v2.jpg`, `${G}walnut-white-l-shaped-kitchen-v3.jpg`], name: "L-Shaped Kitchen, Walnut & White", price: '₱540,000',
        alt: "L-shaped kitchen with walnut base cabinets and white wall cabinets. Berco design proposal",
        specs: [["Size", "Base cabinets, about 6.1 meters in total"], ["Color", "Walnut and white"], ["Cabinet doors", "Melamine on particle board"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Sink, rangehood and appliances"]],
      },
      {
        id: 'k14', slug: 'light-oak-kitchen-island-glass-cabinets', desc: "Light oak and white kitchen with an island and tall glass cabinets with lights.", gallery: [`${G}light-oak-kitchen-island-glass-cabinets.jpg`, `${G}light-oak-kitchen-island-glass-cabinets-v2.jpg`, `${G}light-oak-kitchen-island-glass-cabinets-v3.jpg`, `${G}light-oak-kitchen-island-glass-cabinets-v4.jpg`], name: "Kitchen with Island & Glass Cabinets, Light Oak", price: '₱1,090,000',
        alt: "Light oak and white kitchen with an island and tall glass cabinets with lights. Berco design proposal",
        specs: [["Size", "Base cabinets, about 7.9 meters in total"], ["Color", "Light oak and white"], ["Cabinet doors", "Melamine on particle board, with glass doors"], ["Cabinet body", "Plywood for base cabinets, particle board for wall and tall cabinets"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Sink, faucet and appliances"]],
      },
      {
        id: 'k15', slug: 'dark-wood-kitchen-two-islands', desc: "Dark wood and white kitchen with a cooking island and a second island with seats.", gallery: [`${G}dark-wood-kitchen-two-islands.jpg`, `${G}dark-wood-kitchen-two-islands-v2.jpg`, `${G}dark-wood-kitchen-two-islands-v3.jpg`, `${G}dark-wood-kitchen-two-islands-v4.jpg`], name: "Kitchen with Two Islands, Dark Wood & White", price: '₱970,000',
        alt: "Dark wood and white kitchen with a cooking island and a second island with seats. Berco design proposal",
        specs: [["Size", "Base cabinets, about 11.6 meters in total"], ["Color", "Dark wood and cream white"], ["Cabinet doors", "Melamine on particle board"], ["Cabinet body", "Plywood for base cabinets, particle board for wall and tall cabinets"], ["Countertop", "Quartz"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Backsplash, sink, faucet and appliances"]],
      },
      {
        id: 'k16', slug: 'beige-oak-kitchen-with-island', desc: "Beige and oak kitchen with an island for two. Quartz countertop and backsplash are included.", gallery: [`${G}beige-oak-kitchen-with-island.jpg`, `${G}beige-oak-kitchen-with-island-v2.jpg`, `${G}beige-oak-kitchen-with-island-v3.jpg`], name: "Kitchen with Island, Beige & Oak", price: '₱490,000',
        alt: "Beige and oak kitchen with an island for two. Berco design proposal",
        specs: [["Color", "Beige and oak"], ["Cabinet doors", "Melamine on particle board"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Seats", "2 at the island"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Wine cabinet (sold separately) and appliances"]],
      },
      {
        id: 'k17', slug: 'light-wood-kitchen-curved-counter', desc: "Light wood kitchen with open shelves, a tall cabinet for the refrigerator and a curved counter for three.", gallery: [`${G}light-wood-kitchen-curved-counter.jpg`, `${G}light-wood-kitchen-curved-counter-v2.jpg`, `${G}light-wood-kitchen-curved-counter-v3.jpg`], name: "Kitchen with Curved Counter, Light Wood", price: '₱710,000',
        alt: "Light wood kitchen with open shelves, a tall cabinet for the refrigerator and a curved counter for three. Berco design proposal",
        specs: [["Size", "Base cabinets, about 5 meters in total"], ["Color", "Light wood"], ["Cabinet doors", "UV lacquer"], ["Cabinet body", "Plywood"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Seats", "3 at the counter"], ["Not included", "Sink and appliances"]],
      },
      {
        id: 'k18', slug: 'all-white-kitchen-cabinets', desc: "All-white kitchen with base and wall cabinets on three sides. Countertop, sink and faucet are included.", gallery: [`${G}all-white-kitchen-cabinets.jpg`, `${G}all-white-kitchen-cabinets-v2.jpg`, `${G}all-white-kitchen-cabinets-v3.jpg`, `${G}all-white-kitchen-cabinets-v4.jpg`], name: "Kitchen with Sink & Faucet, White", price: '₱600,000',
        alt: "All-white kitchen with base and wall cabinets on three sides. Berco design proposal",
        specs: [["Color", "White"], ["Cabinet doors", "Melamine and matte lacquer"], ["Countertop", "Quartz"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "Sink and faucet"], ["Not included", "Backsplash and appliances"]],
      },
      {
        id: 'k19', slug: 'black-kitchen-island-wood-table', desc: "Black kitchen with a large sintered stone island and a wood table for two. Pull-out organizers are included.", gallery: [`${G}black-kitchen-island-wood-table.jpg`, `${G}black-kitchen-island-wood-table-v2.jpg`, `${G}black-kitchen-island-wood-table-v3.jpg`], name: "Kitchen with Island & Wood Table, Black", price: '₱1,250,000',
        alt: "Black kitchen with a large sintered stone island and a wood table for two. Berco design proposal",
        specs: [["Size", "Base cabinets, about 8.8 meters in total"], ["Color", "Black wood grain"], ["Cabinet doors", "Melamine on particle board"], ["Countertop", "Sintered stone, with a wood-look table"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "Pull-out organizers and tall pantry organizer"], ["Not included", "Sink, faucet and appliances"]],
      },
      {
        id: 'k20', slug: 'walnut-gray-kitchen-pull-outs', desc: "Kitchen with walnut base cabinets, light gray wall and tall cabinets, and pull-out organizers.", gallery: [`${G}walnut-gray-kitchen-pull-outs.jpg`, `${G}walnut-gray-kitchen-pull-outs-v2.jpg`, `${G}walnut-gray-kitchen-pull-outs-v3.jpg`, `${G}walnut-gray-kitchen-pull-outs-v4.jpg`], name: "Kitchen with Pull-Out Organizers, Walnut & Gray", price: '₱670,000 to ₱920,000',
        alt: "Kitchen with walnut base cabinets, light gray wall and tall cabinets, and pull-out organizers. Berco design proposal",
        specs: [["Size", "Base cabinets, about 4 to 4.7 meters in total"], ["Color", "Walnut and light gray"], ["With countertop and backsplash", "₱920,000"], ["Without countertop and backsplash", "₱670,000"], ["Cabinet doors", "Melamine on particle board"], ["Cabinet body", "Plywood for base cabinets, particle board for wall and tall cabinets"], ["Countertop and backsplash", "Quartz"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Sink, faucet and appliances"]],
      },
      {
        id: 'k21', slug: 'black-white-kitchen-with-island', desc: "Black and white kitchen with wood accents, glass wall cabinets, a large island and pull-out baskets.", gallery: [`${G}black-white-kitchen-with-island.jpg`, `${G}black-white-kitchen-with-island-v2.jpg`, `${G}black-white-kitchen-with-island-v3.jpg`, `${G}black-white-kitchen-with-island-v4.jpg`], name: "Kitchen with Island, Black & White", price: '₱940,000',
        alt: "Black and white kitchen with wood accents, glass wall cabinets, a large island and pull-out baskets. Berco design proposal",
        specs: [["Color", "White and black, with wood"], ["Cabinet doors", "Melamine on particle board"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "Pull-out baskets"], ["Not included", "Appliances"]],
      },
      {
        id: 'k22', slug: 'gray-walnut-kitchen-with-island', desc: "Gray, white and walnut kitchen with an island for three and glass wall cabinets.", gallery: [`${G}gray-walnut-kitchen-with-island.jpg`, `${G}gray-walnut-kitchen-with-island-v2.jpg`, `${G}gray-walnut-kitchen-with-island-v3.jpg`, `${G}gray-walnut-kitchen-with-island-v4.jpg`], name: "Kitchen with Island, Gray & Walnut", price: '₱570,000',
        alt: "Gray, white and walnut kitchen with an island for three and glass wall cabinets. Berco design proposal",
        specs: [["Color", "Gray, white and walnut"], ["Cabinet doors", "Lacquered MDF and walnut melamine, with glass doors"], ["Cabinet body", "Particle board"], ["Seats", "3 at the island"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Countertop, backsplash, sink and appliances"]],
      },
      {
        id: 'k23', slug: 'walnut-light-gray-kitchen-with-island', desc: "Kitchen with light gray tall and wall cabinets and a walnut island that seats three.", gallery: [`${G}walnut-light-gray-kitchen-with-island.jpg`, `${G}walnut-light-gray-kitchen-with-island-v2.jpg`, `${G}walnut-light-gray-kitchen-with-island-v3.jpg`], name: "Kitchen with Island, Walnut & Light Gray", price: '₱590,000',
        alt: "Kitchen with light gray tall and wall cabinets and a walnut island that seats three. Berco design proposal",
        specs: [["Color", "Walnut and light gray"], ["Cabinet doors", "Melamine on particle board"], ["Countertop", "Quartz"], ["Seats", "3 at the island"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Backsplash and appliances"]],
      },
      {
        id: 'k24', slug: 'white-wood-kitchen-breakfast-bar', desc: "Kitchen with wood base cabinets, white wall cabinets, a ribbed glass cabinet and a breakfast bar for three.", gallery: [`${G}white-wood-kitchen-breakfast-bar.jpg`, `${G}white-wood-kitchen-breakfast-bar-v2.jpg`, `${G}white-wood-kitchen-breakfast-bar-v3.jpg`], name: "Kitchen with Breakfast Bar, White & Wood", price: '₱940,000',
        alt: "Kitchen with wood base cabinets, white wall cabinets, a ribbed glass cabinet and a breakfast bar for three. Berco design proposal",
        specs: [["Color", "White and wood"], ["Features", "Ribbed glass cabinet and lighted open shelves"], ["Seats", "3 at the bar"], ["Countertop", "Please inquire"], ["Not included", "Appliances"]],
      },
      {
        id: 'k25', slug: 'white-oak-kitchen-with-island', desc: "White kitchen with oak open shelves and an island for three. Quartz countertop and backsplash are included.", gallery: [`${G}white-oak-kitchen-with-island.jpg`, `${G}white-oak-kitchen-with-island-v2.jpg`, `${G}white-oak-kitchen-with-island-v3.jpg`, `${G}white-oak-kitchen-with-island-v4.jpg`], name: "Kitchen with Island, White & Oak", price: '₱700,000',
        alt: "White kitchen with oak open shelves and an island for three. Berco design proposal",
        specs: [["Color", "White and oak"], ["Cabinet doors", "Melamine on particle board"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Seats", "3 at the island"], ["Hardware", "BLUM hinges"], ["Not included", "Glass cabinet and wine cabinet (sold separately), and appliances"]],
      },
      {
        id: 'k26', slug: 'walnut-kitchen-sink-island', desc: "Walnut and gray kitchen with an island that has a sink and seats three. Quartz countertop and backsplash are included.", gallery: [`${G}walnut-kitchen-sink-island.jpg`, `${G}walnut-kitchen-sink-island-v2.jpg`, `${G}walnut-kitchen-sink-island-v3.jpg`], name: "Kitchen with Sink Island, Walnut & Gray", price: '₱540,000',
        alt: "Walnut and gray kitchen with an island that has a sink and seats three. Berco design proposal",
        specs: [["Size", "Base cabinets, about 4.5 meters in total"], ["Color", "Walnut and gray"], ["Cabinet doors", "Melamine on particle board"], ["Cabinet body", "Plywood for base and tall cabinets, particle board for wall cabinets"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Seats", "3 at the island"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "LED lights"], ["Not included", "Appliances"]],
      },
      {
        id: 'k27', slug: 'light-wood-white-kitchen-pull-outs', desc: "U-shaped kitchen in light wood and white with a sintered stone countertop, LED lights and pull-out organizers.", gallery: [`${G}light-wood-white-kitchen-pull-outs.jpg`, `${G}light-wood-white-kitchen-pull-outs-v2.jpg`, `${G}light-wood-white-kitchen-pull-outs-v3.jpg`, `${G}light-wood-white-kitchen-pull-outs-v4.jpg`], name: "Kitchen with Pull-Out Organizers, Light Wood & White", price: '₱830,000',
        alt: "U-shaped kitchen in light wood and white with a sintered stone countertop, LED lights and pull-out organizers. Berco design proposal",
        specs: [["Size", "Base cabinets, about 6 meters in total"], ["Color", "Light wood and white"], ["Cabinet doors", "Melamine on particle board"], ["Cabinet body", "Plywood for base cabinets, particle board for wall and tall cabinets"], ["Countertop", "Sintered stone"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "Pull-out organizers and LED lights"], ["Not included", "Backsplash, sink, faucet and appliances"]],
      },
      {
        id: 'k28', slug: 'dark-walnut-kitchen-breakfast-counter', desc: "Dark walnut kitchen with lighted glass cabinets and a breakfast counter for four. Quartz countertop and backsplash are included.", gallery: [`${G}dark-walnut-kitchen-breakfast-counter.jpg`, `${G}dark-walnut-kitchen-breakfast-counter-v2.jpg`, `${G}dark-walnut-kitchen-breakfast-counter-v3.jpg`, `${G}dark-walnut-kitchen-breakfast-counter-v4.jpg`], name: "Kitchen with Breakfast Counter, Dark Walnut", price: '₱830,000',
        alt: "Dark walnut kitchen with lighted glass cabinets and a breakfast counter for four. Berco design proposal",
        specs: [["Color", "Dark walnut"], ["Cabinet doors", "Melamine on particle board, with glass doors"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Seats", "4 at the counter"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "LED lights"], ["Not included", "Appliances"]],
      },
      {
        id: 'k29', slug: 'dark-gray-white-kitchen-with-island', desc: "Kitchen with dark gray base cabinets, white tall cabinets and an island for three. Quartz countertop and backsplash are included.", gallery: [`${G}dark-gray-white-kitchen-with-island.jpg`, `${G}dark-gray-white-kitchen-with-island-v2.jpg`, `${G}dark-gray-white-kitchen-with-island-v3.jpg`, `${G}dark-gray-white-kitchen-with-island-v4.jpg`], name: "Kitchen with Island, Dark Gray & White", price: '₱1,110,000',
        alt: "Kitchen with dark gray base cabinets, white tall cabinets and an island for three. Berco design proposal",
        specs: [["Color", "Dark gray and white"], ["Cabinet doors", "Matte lacquered MDF"], ["Cabinet body", "Plywood and particle board"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Seats", "3 at the island"], ["Hardware", "BLUM hinges"], ["Not included", "Appliances"]],
      },
    ],
  },
  {
    id: 'dirty-kitchens', name: 'Dirty Kitchens',
    items: [
      {
        id: 'k3', slug: 'dirty-kitchen-stainless-steel', desc: 'Dirty kitchen with stainless steel base cabinets, white wall cabinets and open shelves.', gallery: [`${K}cream-second-kitchen-corner-window-philippines.jpg`, `${K}cream-second-kitchen-corner-window-v3-philippines.jpg`], name: 'Dirty Kitchen, Stainless Steel', price: '₱1,280,000',
        alt: 'Second kitchen with cream base cabinets, white uppers and a steel sink under a corner window. Berco design proposal',
        href: '/collections/kitchens/cream-second-kitchen-corner-window',
        specs: [['Base cabinets', 'Stainless steel'], ['Wall cabinets', 'White, with open shelves'], ['Countertop', 'Please inquire']],
      },
      {
        id: 'd1', slug: 'dirty-kitchen-beige', desc: "L-shaped dirty kitchen in beige with open shelves. Quartz countertop and backsplash are included.", gallery: [`${G}dirty-kitchen-beige.jpg`, `${G}dirty-kitchen-beige-v2.jpg`, `${G}dirty-kitchen-beige-v3.jpg`], name: "Dirty Kitchen, Beige", price: '₱320,000',
        alt: "L-shaped dirty kitchen in beige with open shelves. Berco design proposal",
        specs: [["Color", "Beige"], ["Cabinet doors", "Melamine on particle board"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Appliances"]],
      },
      {
        id: 'd2', slug: 'dirty-kitchen-white-lacquer', desc: "Straight dirty kitchen with off-white base and wall cabinets up to the ceiling. Quartz countertop and backsplash are included.", gallery: [`${G}dirty-kitchen-white-lacquer.jpg`, `${G}dirty-kitchen-white-lacquer-v2.jpg`], name: "Dirty Kitchen, Off-White", price: '₱550,000 to ₱580,000',
        alt: "Straight dirty kitchen with off-white base and wall cabinets up to the ceiling. Berco design proposal",
        specs: [["Size", "Base cabinets, about 4.5 meters in total"], ["Color", "Off-white"], ["Cabinet doors", "Matte lacquered MDF"], ["Cabinet body", "Plywood"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Sink, faucet and appliances"]],
      },
      {
        id: 'd3', slug: 'dirty-kitchen-walnut', desc: "Walnut dirty kitchen with open shelves and a quartz countertop.", gallery: [`${G}dirty-kitchen-walnut.jpg`, `${G}dirty-kitchen-walnut-v2.jpg`, `${G}dirty-kitchen-walnut-v3.jpg`], name: "Dirty Kitchen, Walnut", price: '₱220,000',
        alt: "Walnut dirty kitchen with open shelves and a quartz countertop. Berco design proposal",
        specs: [["Color", "Walnut"], ["Cabinet doors", "Melamine on particle board"], ["Countertop", "Quartz"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Backsplash and appliances"]],
      },
    ],
  },
  {
    id: 'walk-in-closets', name: 'Walk-In Closets',
    items: [
      {
        id: 'w5', slug: 'walk-in-closet-dresser-light-wood', desc: "Walk-in closet in light wood with a dresser, drawers and lighted shelves for bags.", gallery: [`${G}walk-in-closet-dresser-light-wood.jpg`, `${G}walk-in-closet-dresser-light-wood-v2.jpg`, `${G}walk-in-closet-dresser-light-wood-v3.jpg`, `${G}walk-in-closet-dresser-light-wood-v4.jpg`], name: "Walk-In Closet with Dresser, Light Wood", price: '₱520,000',
        alt: "Walk-in closet in light wood with a dresser, drawers and lighted shelves for bags. Berco design proposal",
        specs: [["Color", "Light wood and white"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "LED lights"]],
      },
      {
        id: 'w6', slug: 'walk-in-closet-glass-cabinets-walnut', desc: "Walk-in closet in dark walnut with sliding doors, drawers and lighted glass cabinets on top.", gallery: [`${G}walk-in-closet-glass-cabinets-walnut.jpg`, `${G}walk-in-closet-glass-cabinets-walnut-v2.jpg`, `${G}walk-in-closet-glass-cabinets-walnut-v3.jpg`], name: "Walk-In Closet with Glass Cabinets, Walnut", price: '₱350,000',
        alt: "Walk-in closet in dark walnut with sliding doors, drawers and lighted glass cabinets on top. Berco design proposal",
        specs: [["Color", "Walnut"], ["Material", "Melamine on particle board"], ["Top cabinets", "Glass doors with aluminum frame"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'w7', slug: 'kids-walk-in-closet-walnut', desc: "Walk-in closet for a child's bedroom in dark walnut, with sliding doors and drawers.", gallery: [`${G}kids-walk-in-closet-walnut.jpg`, `${G}kids-walk-in-closet-walnut-v2.jpg`, `${G}kids-walk-in-closet-walnut-v3.jpg`], name: "Kids' Walk-In Closet, Walnut", price: '₱210,000',
        alt: "Walk-in closet for a child's bedroom in dark walnut, with sliding doors and drawers. Berco design proposal",
        specs: [["Color", "Walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'w8', slug: 'walk-in-closet-two-dressers', desc: "Walk-in closet with light gray doors, open shelves and two walnut dressers.", gallery: [`${G}walk-in-closet-two-dressers.jpg`, `${G}walk-in-closet-two-dressers-v2.jpg`, `${G}walk-in-closet-two-dressers-v3.jpg`], name: "Walk-In Closet with Two Dressers, Gray & Walnut", price: '₱280,000',
        alt: "Walk-in closet with light gray doors, open shelves and two walnut dressers. Berco design proposal",
        specs: [["Color", "Light gray and walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'w1', slug: 'walk-in-closet-led-wood-grain', desc: "Walk-in closet in wood grain with lighted open shelves, hanging rods, drawers and pull-out baskets.", gallery: [`${G}walk-in-closet-led-wood-grain.jpg`, `${G}walk-in-closet-led-wood-grain-v2.jpg`, `${G}walk-in-closet-led-wood-grain-v3.jpg`, `${G}walk-in-closet-led-wood-grain-v4.jpg`], name: "Walk-In Closet with LED Lights, Wood Grain", price: '₱270,000',
        alt: "Walk-in closet in wood grain with lighted open shelves, hanging rods, drawers and pull-out baskets. Berco design proposal",
        specs: [["Color", "Light wood grain"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM drawer sliders"], ["Includes", "Pull-out baskets, hanging rods and LED lights"]],
      },
      {
        id: 'w9', slug: 'master-walk-in-closet-glass-mirror-doors', desc: "Walnut walk-in closet with glass doors, mirror doors, a dresser and LED lights.", gallery: [`${G}master-walk-in-closet-glass-mirror-doors.jpg`, `${G}master-walk-in-closet-glass-mirror-doors-v2.jpg`, `${G}master-walk-in-closet-glass-mirror-doors-v3.jpg`], name: "Master's Walk-In Closet with Glass & Mirror Doors, Walnut", price: '₱390,000',
        alt: "Walnut walk-in closet with glass doors, mirror doors, a dresser and LED lights. Berco design proposal",
        specs: [["Color", "Walnut"], ["Material", "Melamine on particle board"], ["Doors", "Wood, glass and mirror doors"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "LED lights"]],
      },
      {
        id: 'w10', slug: 'walk-in-closet-walnut-open-shelves', desc: "Walk-in closet in walnut and gray with lighted open shelves, hanging space, drawers and a dresser.", gallery: [`${G}walk-in-closet-walnut-open-shelves.jpg`, `${G}walk-in-closet-walnut-open-shelves-v2.jpg`, `${G}walk-in-closet-walnut-open-shelves-v3.jpg`], name: "Walk-In Closet with Dresser, Walnut & Gray", price: '₱560,000',
        alt: "Walk-in closet in walnut and gray with lighted open shelves, hanging space, drawers and a dresser. Berco design proposal",
        specs: [["Color", "Walnut and gray"], ["Material", "Melamine on particle board"], ["Includes", "LED lights"]],
      },
      {
        id: 'w11', slug: 'walk-in-closet-glass-doors-white-walnut', desc: "Walk-in closet with white doors, lighted glass door cabinets, drawers and a walnut dresser.", gallery: [`${G}walk-in-closet-glass-doors-white-walnut.jpg`, `${G}walk-in-closet-glass-doors-white-walnut-v2.jpg`, `${G}walk-in-closet-glass-doors-white-walnut-v3.jpg`], name: "Walk-In Closet with Glass Doors, White & Walnut", price: '₱590,000',
        alt: "Walk-in closet with white doors, lighted glass door cabinets, drawers and a walnut dresser. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Doors", "White doors and glass doors"], ["Features", "Lighted shelves, drawers and dresser"]],
      },
      {
        id: 'w12', slug: 'walk-in-closet-dresser-white-walnut', desc: "Walk-in closet with white doors, drawers and a walnut dresser with open shelves.", gallery: [`${G}walk-in-closet-dresser-white-walnut.jpg`, `${G}walk-in-closet-dresser-white-walnut-v2.jpg`, `${G}walk-in-closet-dresser-white-walnut-v3.jpg`], name: "Walk-In Closet with Dresser, White & Walnut", price: '₱240,000',
        alt: "Walk-in closet with white doors, drawers and a walnut dresser with open shelves. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Features", "Drawers, open shelves and dresser"]],
      },
      {
        id: 'w13', slug: 'walk-in-closet-open-shelves-white-walnut', desc: "White closet with walnut open shelves for bags, drawers inside and LED lights.", gallery: [`${G}walk-in-closet-open-shelves-white-walnut.jpg`, `${G}walk-in-closet-open-shelves-white-walnut-v2.jpg`, `${G}walk-in-closet-open-shelves-white-walnut-v3.jpg`], name: "Walk-In Closet with Open Shelves, White & Walnut", price: '₱400,000',
        alt: "White closet with walnut open shelves for bags, drawers inside and LED lights. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "LED lights"]],
      },
    ],
  },
  {
    id: 'wardrobes', name: 'Closets & Wardrobes',
    items: [
      {
        id: 'w2', slug: 'built-in-closet-led-dark-oak', desc: "Built-in closet in dark oak on both sides of the door, with LED lights, hanging rods and drawers.", gallery: [`${G}built-in-closet-led-dark-oak.jpg`, `${G}built-in-closet-led-dark-oak-v2.jpg`, `${G}built-in-closet-led-dark-oak-v3.jpg`], name: "Built-In Closet with LED Lights, Dark Oak", price: '₱180,000',
        alt: "Built-in closet in dark oak on both sides of the door, with LED lights, hanging rods and drawers. Berco design proposal",
        specs: [["Color", "Dark oak"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM push-open hinges and drawer sliders"], ["Includes", "Hanging rods and LED lights"]],
      },
      {
        id: 'c1', slug: 'wardrobe-with-dresser-walnut', desc: "Walnut wardrobe with lighted open shelves, a dresser with drawers and a lift-down hanging rod.", gallery: [`${G}wardrobe-with-dresser-walnut.jpg`, `${G}wardrobe-with-dresser-walnut-v2.jpg`, `${G}wardrobe-with-dresser-walnut-v3.jpg`], name: "Wardrobe with Dresser, Walnut", price: '₱240,000',
        alt: "Walnut wardrobe with lighted open shelves, a dresser with drawers and a lift-down hanging rod. Berco design proposal",
        specs: [["Color", "Walnut"], ["Material", "Melamine"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "Lift-down hanging rod"]],
      },
      {
        id: 'c2', slug: 'bedroom-wardrobe-with-desk-white-walnut', desc: "White wardrobes with a walnut desk and open shelves beside the window.", gallery: [`${G}bedroom-wardrobe-with-desk-white-walnut.jpg`, `${G}bedroom-wardrobe-with-desk-white-walnut-v2.jpg`, `${G}bedroom-wardrobe-with-desk-white-walnut-v3.jpg`], name: "Master's Bedroom Wardrobe with Desk, White & Walnut", price: '₱130,000',
        alt: "White wardrobes with a walnut desk and open shelves beside the window. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'c3', slug: 'bedroom-wardrobe-open-shelves-white', desc: "White floor-to-ceiling wardrobe with drawers and walnut open shelves on the side.", gallery: [`${G}bedroom-wardrobe-open-shelves-white.jpg`, `${G}bedroom-wardrobe-open-shelves-white-v2.jpg`, `${G}bedroom-wardrobe-open-shelves-white-v3.jpg`], name: "Bedroom Wardrobe with Open Shelves, White & Walnut", price: '₱170,000',
        alt: "White floor-to-ceiling wardrobe with drawers and walnut open shelves on the side. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'c4', slug: 'kids-bedroom-wardrobe-study-desk', desc: "White wardrobe with walnut sides and a small study desk beside the bed.", gallery: [`${G}kids-bedroom-wardrobe-study-desk.jpg`, `${G}kids-bedroom-wardrobe-study-desk-v2.jpg`, `${G}kids-bedroom-wardrobe-study-desk-v3.jpg`], name: "Kids' Bedroom Wardrobe with Study Desk, White & Walnut", price: '₱120,000',
        alt: "White wardrobe with walnut sides and a small study desk beside the bed. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'c5', slug: 'bedroom-wardrobe-study-desk-white-walnut', desc: "White wardrobe with walnut sides and a desk by the window.", gallery: [`${G}bedroom-wardrobe-study-desk-white-walnut.jpg`, `${G}bedroom-wardrobe-study-desk-white-walnut-v2.jpg`, `${G}bedroom-wardrobe-study-desk-white-walnut-v3.jpg`], name: "Bedroom Wardrobe with Study Desk, White & Walnut", price: '₱120,000',
        alt: "White wardrobe with walnut sides and a desk by the window. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'c6', slug: 'two-door-bedroom-cabinet-walnut', desc: "Tall walnut bedroom cabinet with two doors and storage on top.", gallery: [`${G}two-door-bedroom-cabinet-walnut.jpg`, `${G}two-door-bedroom-cabinet-walnut-v2.jpg`, `${G}two-door-bedroom-cabinet-walnut-v3.jpg`], name: "Two-Door Bedroom Cabinet, Walnut", price: '₱70,000',
        alt: "Tall walnut bedroom cabinet with two doors and storage on top. Berco design proposal",
        specs: [["Color", "Walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'c7', slug: 'tall-bedroom-cabinet-walnut', desc: "Two-door walnut cabinet for a small bedroom, with storage on top.", gallery: [`${G}tall-bedroom-cabinet-walnut.jpg`, `${G}tall-bedroom-cabinet-walnut-v2.jpg`, `${G}tall-bedroom-cabinet-walnut-v3.jpg`], name: "Tall Bedroom Cabinet, Walnut", price: '₱70,000',
        alt: "Two-door walnut cabinet for a small bedroom, with storage on top. Berco design proposal",
        specs: [["Color", "Walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'c8', slug: 'bedroom-cabinet-with-desk-gray-walnut', desc: "Gray wardrobe with lighted walnut shelves, a built-in desk and overhead cabinets.", gallery: [`${G}bedroom-cabinet-with-desk-gray-walnut.jpg`, `${G}bedroom-cabinet-with-desk-gray-walnut-v2.jpg`, `${G}bedroom-cabinet-with-desk-gray-walnut-v3.jpg`], name: "Bedroom Cabinet with Desk, Gray & Walnut", price: '₱210,000',
        alt: "Gray wardrobe with lighted walnut shelves, a built-in desk and overhead cabinets. Berco design proposal",
        specs: [["Color", "Gray and walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "LED lights"]],
      },
      {
        id: 'c9', slug: 'bedroom-closet-with-desk-gray', desc: "Two gray closets with a walnut desk in the middle.", gallery: [`${G}bedroom-closet-with-desk-gray.jpg`, `${G}bedroom-closet-with-desk-gray-v2.jpg`], name: "Bedroom Closet with Desk, Gray", price: '₱260,000',
        alt: "Two gray closets with a walnut desk in the middle. Berco design proposal",
        specs: [["Color", "Gray and walnut"], ["Material", "Melamine"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Wall panels (sold separately)"]],
      },
      {
        id: 'c10', slug: 'bedroom-closet-green', desc: "Floor-to-ceiling bedroom closet with green doors.", gallery: [`${G}bedroom-closet-green.jpg`, `${G}bedroom-closet-green-v2.jpg`], name: "Bedroom Closet, Green", price: '₱130,000',
        alt: "Floor-to-ceiling bedroom closet with green doors. Berco design proposal",
        specs: [["Color", "Green"], ["Material", "Melamine"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'c11', slug: 'small-two-door-wardrobe-white', desc: "Small wardrobe with two white doors and wood sides, for condos and small bedrooms.", gallery: [`${G}small-two-door-wardrobe-white.jpg`, `${G}small-two-door-wardrobe-white-v2.jpg`, `${G}small-two-door-wardrobe-white-v3.jpg`], name: "Small Two-Door Wardrobe, White & Wood", price: '₱50,000',
        alt: "Small wardrobe with two white doors and wood sides, for condos and small bedrooms. Berco design proposal",
        specs: [["Color", "White and wood"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges"]],
      },
      {
        id: 'c12', slug: 'bedroom-wardrobe-glass-doors-white', desc: "Built-in wardrobe with gray-white doors, lighted glass doors, open shelves and drawers.", gallery: [`${G}bedroom-wardrobe-glass-doors-white.jpg`, `${G}bedroom-wardrobe-glass-doors-white-v2.jpg`], name: "Bedroom Wardrobe with Glass Doors, White & Wood", price: '₱270,000',
        alt: "Built-in wardrobe with gray-white doors, lighted glass doors, open shelves and drawers. Berco design proposal",
        specs: [["Color", "Gray and wood"], ["Material", "Melamine on particle board"], ["Doors", "Melamine doors and glass doors with aluminum frame"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'c13', slug: 'glass-door-wardrobe-black-frame', desc: "Three-door glass wardrobe with a black frame, lighted shelves and drawers.", gallery: [`${G}glass-door-wardrobe-black-frame.jpg`, `${G}glass-door-wardrobe-black-frame-v2.jpg`], name: "Glass Door Wardrobe, Black Frame", price: '₱150,000',
        alt: "Three-door glass wardrobe with a black frame, lighted shelves and drawers. Berco design proposal",
        specs: [["Color", "Wood grain, with black frame"], ["Material", "Melamine on particle board"], ["Doors", "Glass doors with aluminum frame"], ["Hardware", "BLUM drawer sliders"]],
      },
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
        id: 'p3', slug: 'pantry-cabinets-pull-out-organizer', desc: "Tall pantry cabinets with a pull-out organizer, lighted shelves and a coffee counter.", gallery: [`${G}pantry-cabinets-pull-out-organizer.jpg`, `${G}pantry-cabinets-pull-out-organizer-v2.jpg`, `${G}pantry-cabinets-pull-out-organizer-v3.jpg`], name: "Pantry Cabinets with Pull-Out Organizer, White & Wood", price: '₱520,000',
        alt: "Tall pantry cabinets with a pull-out organizer, lighted shelves and a coffee counter. Berco design proposal",
        specs: [["Color", "White, oak and walnut"], ["Cabinet doors", "Melamine on particle board, with glass doors"], ["Hardware", "BLUM hinges"], ["Includes", "Tall pull-out organizer and LED lights"], ["Not included", "Appliances"]],
      },
      {
        id: 'p4', slug: 'pantry-cabinets-with-sink-black-walnut', desc: "Pantry with black base cabinets, walnut wall cabinets and a counter for a sink. Quartz countertop and backsplash are included.", gallery: [`${G}pantry-cabinets-with-sink-black-walnut.jpg`, `${G}pantry-cabinets-with-sink-black-walnut-v2.jpg`], name: "Pantry Cabinets with Sink Counter, Black & Walnut", price: '₱360,000',
        alt: "Pantry with black base cabinets, walnut wall cabinets and a counter for a sink. Berco design proposal",
        specs: [["Color", "Black and walnut"], ["Cabinet doors", "Matte lacquered MDF"], ["Countertop", "Quartz"], ["Backsplash", "Quartz"], ["Hardware", "BLUM hinges"], ["Not included", "Appliances"]],
      },
      {
        id: 'p5', slug: 'sliding-door-pantry-white-walnut', desc: "Built-in pantry with three white sliding doors and a walnut frame.", gallery: [`${G}sliding-door-pantry-white-walnut.jpg`, `${G}sliding-door-pantry-white-walnut-v2.jpg`, `${G}sliding-door-pantry-white-walnut-v3.jpg`], name: "Pantry with Sliding Doors, White & Walnut", price: '₱95,000',
        alt: "Built-in pantry with three white sliding doors and a walnut frame. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Material", "Melamine on particle board"], ["Doors", "3 sliding doors"]],
      },
      {
        id: 'o2', slug: 'tall-wine-cabinet-walnut', desc: "Tall walnut cabinet for wine and glasses, with open shelves on the side.", gallery: [`${G}tall-wine-cabinet-walnut.jpg`, `${G}tall-wine-cabinet-walnut-v2.jpg`], name: "Tall Wine Cabinet, Walnut", price: '₱110,000',
        alt: "Tall walnut cabinet for wine and glasses, with open shelves on the side. Berco design proposal",
        specs: [["Color", "Walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges"], ["Features", "Open shelves"]],
      },
      {
        id: 'p6', slug: 'wine-cabinet-sliding-glass-doors', desc: "Tall oak wine cabinet with sliding glass doors and lighted shelves.", gallery: [`${G}wine-cabinet-sliding-glass-doors.jpg`, `${G}wine-cabinet-sliding-glass-doors-v2.jpg`], name: "Wine Cabinet with Sliding Glass Doors, Oak", price: '₱250,000',
        alt: "Tall oak wine cabinet with sliding glass doors and lighted shelves. Berco design proposal",
        specs: [["Color", "Oak"], ["Doors", "Sliding glass doors with aluminum frame"], ["Includes", "LED lights"]],
      },
      {
        id: 'p7', slug: 'refrigerator-cabinet-pantry-storage', desc: "Tall cabinets around the refrigerator, with lighted pantry shelves and drawers.", gallery: [`${G}refrigerator-cabinet-pantry-storage.jpg`, `${G}refrigerator-cabinet-pantry-storage-v2.jpg`], name: "Refrigerator Cabinet with Pantry Storage, Beige", price: '₱150,000',
        alt: "Tall cabinets around the refrigerator, with lighted pantry shelves and drawers. Berco design proposal",
        specs: [["Color", "Beige"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges"], ["Includes", "LED lights"], ["Not included", "Refrigerator"]],
      },
      {
        id: 'p8', slug: 'glass-display-cabinet-led', desc: "Tall display cabinet with two glass doors and lighted shelves for plates and glasses.", gallery: [`${G}glass-display-cabinet-led.jpg`, `${G}glass-display-cabinet-led-v2.jpg`], name: "Glass Cabinet with LED Lights, White", price: '₱80,000',
        alt: "Tall display cabinet with two glass doors and lighted shelves for plates and glasses. Berco design proposal",
        specs: [["Color", "White"], ["Doors", "2 glass doors"], ["Hardware", "BLUM hinges"], ["Features", "Lighted shelves"]],
      },
      {
        id: 'p9', slug: 'slim-wine-cabinet-glass-door', desc: "Slim wine cabinet with one glass door and lighted shelves, placed on top of the counter.", gallery: [`${G}slim-wine-cabinet-glass-door.jpg`, `${G}slim-wine-cabinet-glass-door-v2.jpg`], name: "Slim Wine Cabinet with Glass Door, White", price: '₱35,000',
        alt: "Slim wine cabinet with one glass door and lighted shelves, placed on top of the counter. Berco design proposal",
        specs: [["Color", "White"], ["Doors", "1 glass door"], ["Hardware", "BLUM hinges"], ["Features", "Lighted shelves"]],
      },
    ],
  },
  {
    id: 'tv', name: 'TV Consoles',
    items: [
      {
        id: 't2', slug: 'tv-console-with-dresser-walnut', desc: "Walnut TV console with a dresser on one side and lighted shelves on the other.", gallery: [`${G}tv-console-with-dresser-walnut.jpg`, `${G}tv-console-with-dresser-walnut-v2.jpg`, `${G}tv-console-with-dresser-walnut-v3.jpg`], name: "TV Console with Dresser & Shelves, Walnut", price: '₱95,000',
        alt: "Walnut TV console with a dresser on one side and lighted shelves on the other. Berco design proposal",
        specs: [["Color", "Walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"], ["Includes", "LED lights"], ["Not included", "TV and speakers"]],
      },
      {
        id: 't3', slug: 'floating-tv-console-side-cabinet-white', desc: "White wall-mounted TV console with lighted shelves and a tall cabinet.", gallery: [`${G}floating-tv-console-side-cabinet-white.jpg`, `${G}floating-tv-console-side-cabinet-white-v2.jpg`, `${G}floating-tv-console-side-cabinet-white-v3.jpg`], name: "Floating TV Console with Side Cabinet, White", price: '₱85,000',
        alt: "White wall-mounted TV console with lighted shelves and a tall cabinet. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "TV and speakers"]],
      },
      {
        id: 't4', slug: 'tv-console-wall-panels-walnut', desc: "TV console with walnut wall panels, lighted open shelves and a tall cabinet.", gallery: [`${G}tv-console-wall-panels-walnut.jpg`, `${G}tv-console-wall-panels-walnut-v2.jpg`], name: "TV Console with Wall Panels, Walnut", price: '₱120,000',
        alt: "TV console with walnut wall panels, lighted open shelves and a tall cabinet. Berco design proposal",
        specs: [["Color", "Walnut and gray"], ["Material", "Melamine on particle board"], ["Includes", "Wall panels and LED lights"], ["Hardware", "BLUM hinges"], ["Not included", "TV and speakers"]],
      },
      {
        id: 't5', slug: 'tv-wall-shelves-glass-cabinet-panels', desc: "Complete TV wall with a console, lighted open shelves, a tall glass door cabinet and vertical wood slat panels.", gallery: [`${G}tv-wall-shelves-glass-cabinet-panels.jpg`], name: "TV Wall with Shelves, Glass Cabinet & Wall Panels", price: '₱220,000',
        alt: "Complete TV wall with a console, lighted open shelves, a tall glass door cabinet and vertical wood slat panels. Berco design proposal",
        specs: [["Color", "Gray and wood"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM push-open hinges and drawer sliders"], ["Includes", "Wall panels and LED lights"], ["Not included", "TV"]],
      },
      {
        id: 't6', slug: 'tv-cabinet-overhead-storage-white', desc: "White TV cabinet with overhead cabinets, drawers, open shelves and a tall cabinet.", gallery: [`${G}tv-cabinet-overhead-storage-white.jpg`], name: "TV Cabinet with Overhead Storage, White & Dark Wood", price: '₱150,000',
        alt: "White TV cabinet with overhead cabinets, drawers, open shelves and a tall cabinet. Berco design proposal",
        specs: [["Color", "White and dark wood"], ["Cabinet doors", "Glossy lacquered MDF"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "TV"]],
      },
      {
        id: 't7', slug: 'floating-tv-console-white-wood', desc: "Wall-mounted TV console with drawers, for condos and small living rooms.", gallery: [`${G}floating-tv-console-white-wood.jpg`, `${G}floating-tv-console-white-wood-v2.jpg`], name: "Floating TV Console, White & Wood", price: '₱55,000',
        alt: "Wall-mounted TV console with drawers, for condos and small living rooms. Berco design proposal",
        specs: [["Color", "White and wood"], ["Cabinet doors", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "TV"]],
      },
    ],
  },
  {
    id: 'vanities', name: 'Bathroom Cabinets',
    items: [
      {
        id: 'v1', slug: 'double-sink-vanity-gray', desc: "Wall-mounted vanity for two sinks, with drawers and an open shelf for towels.", gallery: [`${G}double-sink-vanity-gray.jpg`, `${G}double-sink-vanity-gray-v2.jpg`, `${G}double-sink-vanity-gray-v3.jpg`], name: "Double-Sink Vanity, Gray", price: '₱65,000',
        alt: "Wall-mounted vanity for two sinks, with drawers and an open shelf for towels. Berco design proposal",
        specs: [["Color", "Gray"], ["Material", "MDF"], ["Countertop", "Quartz"], ["Hardware", "BLUM hinges"], ["Sink, faucet and mirror", "Please inquire"]],
      },
      {
        id: 'v2', slug: 'master-bathroom-vanity-two-sinks', desc: "Wall-mounted vanity with four drawers and space for two sinks.", gallery: [`${G}master-bathroom-vanity-two-sinks.jpg`, `${G}master-bathroom-vanity-two-sinks-v2.jpg`], name: "Master's Bathroom Vanity for Two Sinks, Beige", price: '₱80,000',
        alt: "Wall-mounted vanity with four drawers and space for two sinks. Berco design proposal",
        specs: [["Color", "Beige"], ["Cabinet body", "Plywood and MDF"], ["Countertop", "Quartz"], ["Sink, faucet and mirror", "Please inquire"]],
      },
      {
        id: 'v3', slug: 'powder-room-vanity-dark-gray', desc: "Dark gray wall-mounted vanity with an open shelf for towels.", gallery: [`${G}powder-room-vanity-dark-gray.jpg`], name: "Powder Room Vanity, Dark Gray", price: '₱65,000',
        alt: "Dark gray wall-mounted vanity with an open shelf for towels. Berco design proposal",
        specs: [["Color", "Dark gray"], ["Cabinet body", "Plywood and MDF"], ["Countertop", "Quartz"], ["Sink, faucet and mirror", "Please inquire"]],
      },
      {
        id: 'v4', slug: 'bathroom-vanity-two-drawers', desc: "Wall-mounted vanity with two wide drawers for a small bathroom.", gallery: [`${G}bathroom-vanity-two-drawers.jpg`], name: "Bathroom Vanity with Two Drawers, Beige", price: '₱50,000',
        alt: "Wall-mounted vanity with two wide drawers for a small bathroom. Berco design proposal",
        specs: [["Color", "Beige"], ["Cabinet body", "Plywood and MDF"], ["Countertop", "Quartz"], ["Sink, faucet and mirror", "Please inquire"]],
      },
      {
        id: 'v5', slug: 'bathroom-vanity-open-shelves-light-wood', desc: "Light wood vanity with drawers, towel shelves and a tall open shelf.", gallery: [`${G}bathroom-vanity-open-shelves-light-wood.jpg`], name: "Bathroom Vanity with Open Shelves, Light Wood", price: '₱110,000',
        alt: "Light wood vanity with drawers, towel shelves and a tall open shelf. Berco design proposal",
        specs: [["Color", "Light wood and beige"], ["Cabinet body", "Plywood and MDF"], ["Countertop", "Quartz"], ["Sink, faucet and mirror", "Please inquire"]],
      },
      {
        id: 'v6', slug: 'small-bathroom-vanity-two-doors', desc: "Small wall-mounted vanity with two doors.", gallery: [`${G}small-bathroom-vanity-two-doors.jpg`], name: "Small Bathroom Vanity, Two Doors", price: '₱25,000',
        alt: "Small wall-mounted vanity with two doors. Berco design proposal",
        specs: [["Color", "Beige"], ["Cabinet body", "Plywood and MDF"], ["Countertop", "Quartz"], ["Sink, faucet and mirror", "Please inquire"]],
      },
      {
        id: 'v7', slug: 'bathroom-mirror-cabinet', desc: "Wall-mounted bathroom cabinet with mirror doors.", gallery: [`${G}bathroom-mirror-cabinet.jpg`, `${G}bathroom-mirror-cabinet-v2.jpg`], name: "Bathroom Mirror Cabinet, White", price: '₱40,000',
        alt: "Wall-mounted bathroom cabinet with mirror doors. Berco design proposal",
        specs: [["Cabinet body", "White lacquered MDF"], ["Doors", "Mirror"], ["Not included", "Vanity, sink and faucet"]],
      },
      {
        id: 'v8', slug: 'bathroom-wall-cabinet-white', desc: "White wall cabinet with a lift-up door and side shelves, above the toilet.", gallery: [`${G}bathroom-wall-cabinet-white.jpg`, `${G}bathroom-wall-cabinet-white-v2.jpg`], name: "Bathroom Wall Cabinet, White", price: '₱45,000',
        alt: "White wall cabinet with a lift-up door and side shelves, above the toilet. Berco design proposal",
        specs: [["Color", "White"], ["Material", "MDF"], ["Hardware", "BLUM hinges"]],
      },
    ],
  },
  {
    id: 'other-cabinets', name: 'Other Cabinets',
    items: [
      {
        id: 'o3', slug: 'shoe-cabinet-with-dresser-white', desc: "Tall white shoe cabinet with a dresser and mirror.", gallery: [`${G}shoe-cabinet-with-dresser-white.jpg`, `${G}shoe-cabinet-with-dresser-white-v2.jpg`, `${G}shoe-cabinet-with-dresser-white-v3.jpg`], name: "Shoe Cabinet with Dresser, White", price: '₱80,000',
        alt: "Tall white shoe cabinet with a dresser and mirror. Berco design proposal",
        specs: [["Color", "White"], ["Cabinet doors", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'o4', slug: 'washing-machine-cabinet', desc: "Tall cabinet that hides the washing machine, with shelves on top.", gallery: [`${G}washing-machine-cabinet.jpg`], name: "Washing Machine Cabinet, White & Wood", price: '₱50,000',
        alt: "Tall cabinet that hides the washing machine, with shelves on top. Berco design proposal",
        specs: [["Color", "White and wood"], ["Cabinet doors", "Melamine on particle board"], ["Hardware", "BLUM hinges"], ["Includes", "LED light"], ["Not included", "Washing machine"]],
      },
      {
        id: 'o5', slug: 'aircon-cabinet-white-wood', desc: "Ceiling-level cabinet that covers the aircon, with storage on both sides.", gallery: [`${G}aircon-cabinet-white-wood.jpg`], name: "Aircon Cabinet, White & Wood", price: '₱30,000',
        alt: "Ceiling-level cabinet that covers the aircon, with storage on both sides. Berco design proposal",
        specs: [["Color", "White and wood"], ["Cabinet doors", "Melamine on particle board"], ["Hardware", "BLUM hinges"], ["Not included", "Aircon"]],
      },
      {
        id: 'o6', slug: 'tatami-bed-with-storage', desc: "Tatami bed with drawers and lift-up storage, plus tall cabinets and a desk.", gallery: [`${G}tatami-bed-with-storage.jpg`], name: "Tatami Bed with Storage & Desk, White & Dark Wood", price: '₱490,000',
        alt: "Tatami bed with drawers and lift-up storage, plus tall cabinets and a desk. Berco design proposal",
        specs: [["Color", "White and dark wood"], ["Cabinet doors", "Glossy lacquered MDF"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Chair and computer"]],
      },
      {
        id: 'o7', slug: 'display-storage-cabinet-with-table', desc: "Tall storage cabinets with open shelves, a side cabinet and a table.", gallery: [`${G}display-storage-cabinet-with-table.jpg`], name: "Display & Storage Cabinet with Table, White & Dark Wood", price: '₱260,000',
        alt: "Tall storage cabinets with open shelves, a side cabinet and a table. Berco design proposal",
        specs: [["Color", "White and dark wood"], ["Cabinet doors", "Glossy lacquered MDF"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'o8', slug: 'display-side-cabinet-white-walnut', desc: "Tall white cabinets with a walnut display shelf and drawers in the middle.", gallery: [`${G}display-side-cabinet-white-walnut.jpg`, `${G}display-side-cabinet-white-walnut-v2.jpg`], name: "Display Side Cabinet, White & Walnut", price: '₱85,000',
        alt: "Tall white cabinets with a walnut display shelf and drawers in the middle. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"]],
      },
      {
        id: 'o9', slug: 'laundry-cabinets-with-folding-counter', desc: "Laundry cabinets with a counter beside the washer and dryer, and storage above.", gallery: [`${G}laundry-cabinets-with-folding-counter.jpg`, `${G}laundry-cabinets-with-folding-counter-v2.jpg`, `${G}laundry-cabinets-with-folding-counter-v3.jpg`], name: "Laundry Cabinets with Counter, Light Gray", price: '₱180,000',
        alt: "Laundry cabinets with a counter beside the washer and dryer, and storage above. Berco design proposal",
        specs: [["Color", "Light gray"], ["Not included", "Washer and dryer"]],
      },
      {
        id: 'o10', slug: 'laundry-tower-cabinet-white-walnut', desc: "Tall cabinet for a stacked washer and dryer, with broom storage and shelves.", gallery: [`${G}laundry-tower-cabinet-white-walnut.jpg`, `${G}laundry-tower-cabinet-white-walnut-v2.jpg`], name: "Laundry Cabinet with Broom Storage, White & Wood", price: '₱60,000',
        alt: "Tall cabinet for a stacked washer and dryer, with broom storage and shelves. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges"], ["Not included", "Washer and dryer"]],
      },
      {
        id: 'o11', slug: 'laundry-room-cabinets-with-sink', desc: "White laundry base cabinets with drawers. Sink and faucet are included.", gallery: [`${G}laundry-room-cabinets-with-sink.jpg`, `${G}laundry-room-cabinets-with-sink-v2.jpg`, `${G}laundry-room-cabinets-with-sink-v3.jpg`], name: "Laundry Room Cabinets with Sink, White", price: '₱120,000',
        alt: "White laundry base cabinets with drawers. Berco design proposal",
        specs: [["Color", "White"], ["Material", "Melamine"], ["Includes", "Sink and faucet"], ["Not included", "Countertop, washer and dryer"]],
      },
      {
        id: 'o12', slug: 'linen-cabinet-white', desc: "White floor-to-ceiling linen cabinet with open shelves on both sides.", gallery: [`${G}linen-cabinet-white.jpg`, `${G}linen-cabinet-white-v2.jpg`, `${G}linen-cabinet-white-v3.jpg`], name: "Linen Cabinet with Open Shelves, White", price: '₱140,000',
        alt: "White floor-to-ceiling linen cabinet with open shelves on both sides. Berco design proposal",
        specs: [["Color", "White"], ["Material", "Melamine"]],
      },
      {
        id: 'o14', slug: 'slat-wall-panels-dark-gray', desc: "Floor-to-ceiling dark slat panels for bedroom walls.", gallery: [`${G}slat-wall-panels-dark-gray.jpg`, `${G}slat-wall-panels-dark-gray-v2.jpg`], name: "Slat Wall Panels, Dark Gray", price: '₱120,000',
        alt: "Floor-to-ceiling dark slat panels for bedroom walls. Berco design proposal",
        specs: [["Color", "Dark gray"], ["Not included", "Closet and desk"]],
      },
    ],
  },
  {
    id: 'whole-home', name: 'Whole Home',
    items: [
      {
        id: 'h2', slug: 'whole-home-cabinets-two-floors', desc: "Cabinets for a two-floor home: kitchen, dirty kitchen, laundry, walk-in closet, bedroom closets and bathroom vanities.", name: "Whole Home Cabinets, 2 Floors", price: '₱3,420,000',
        gallery: [`${G}light-wood-kitchen-curved-counter.jpg`, `${G}light-wood-kitchen-curved-counter-v2.jpg`, `${G}light-wood-kitchen-curved-counter-v3.jpg`, `${G}dirty-kitchen-white-lacquer.jpg`, `${G}walk-in-closet-walnut-open-shelves.jpg`, `${G}walk-in-closet-walnut-open-shelves-v2.jpg`, `${G}walk-in-closet-walnut-open-shelves-v3.jpg`, `${G}master-bathroom-vanity-two-sinks.jpg`, `${G}bedroom-closet-with-desk-gray.jpg`, `${G}bedroom-closet-green.jpg`, `${G}bathroom-vanity-open-shelves-light-wood.jpg`, `${G}bathroom-vanity-two-drawers.jpg`, `${G}powder-room-vanity-dark-gray.jpg`, `${G}laundry-cabinets-with-folding-counter.jpg`, `${G}laundry-cabinets-with-folding-counter-v2.jpg`, `${G}small-bathroom-vanity-two-doors.jpg`],
        alt: "Light wood kitchen with a curved counter, part of a whole home cabinet design. Berco design proposal",
        specs: [["Kitchens", "Main kitchen and dirty kitchen, with quartz countertop and backsplash"], ["Bedrooms", "Walk-in closet and 4 bedroom closets"], ["Bathrooms", "6 vanities and a maid's room vanity, with quartz countertop"], ["Also included", "Laundry cabinets, shoe cabinet, wall panels and maid's room closet"], ["Not included", "Sink and appliances"]],
        rooms: ['light-wood-kitchen-curved-counter', 'dirty-kitchen-white-lacquer', 'walk-in-closet-walnut-open-shelves', 'bedroom-closet-with-desk-gray', 'bedroom-closet-green', 'master-bathroom-vanity-two-sinks', 'bathroom-vanity-open-shelves-light-wood', 'bathroom-vanity-two-drawers', 'powder-room-vanity-dark-gray', 'laundry-cabinets-with-folding-counter', 'slat-wall-panels-dark-gray', 'small-bathroom-vanity-two-doors'],
      },
      {
        id: 'h3', slug: 'whole-home-cabinets-four-bedrooms-walnut', desc: "Walnut cabinets for a four-bedroom home: kitchen with island, TV console, walk-in closet and cabinets for three bedrooms.", name: "Whole Home Cabinets, 4 Bedrooms, Walnut", price: '₱1,380,000',
        gallery: [`${G}walnut-kitchen-sink-island.jpg`, `${G}walnut-kitchen-sink-island-v2.jpg`, `${G}walnut-kitchen-sink-island-v3.jpg`, `${G}tv-console-wall-panels-walnut.jpg`, `${G}master-walk-in-closet-glass-mirror-doors.jpg`, `${G}master-walk-in-closet-glass-mirror-doors-v2.jpg`, `${G}master-walk-in-closet-glass-mirror-doors-v3.jpg`, `${G}bedroom-cabinet-with-desk-gray-walnut.jpg`, `${G}bedroom-cabinet-with-desk-gray-walnut-v2.jpg`, `${G}bedroom-cabinet-with-desk-gray-walnut-v3.jpg`, `${G}two-door-bedroom-cabinet-walnut.jpg`, `${G}two-door-bedroom-cabinet-walnut-v2.jpg`, `${G}tall-bedroom-cabinet-walnut.jpg`, `${G}tall-bedroom-cabinet-walnut-v2.jpg`],
        alt: "Walnut and gray kitchen with an island, part of a whole home cabinet design. Berco design proposal",
        specs: [["Color", "Walnut and gray"], ["Kitchen", "Kitchen with sink island, with quartz countertop and backsplash"], ["Living room", "TV console with wall panels and LED lights"], ["Bedrooms", "Master's walk-in closet and cabinets for 3 bedrooms"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Appliances"]],
        rooms: ['walnut-kitchen-sink-island', 'tv-console-wall-panels-walnut', 'master-walk-in-closet-glass-mirror-doors', 'bedroom-cabinet-with-desk-gray-walnut', 'two-door-bedroom-cabinet-walnut', 'tall-bedroom-cabinet-walnut'],
      },
      {
        id: 'h4', slug: 'bedroom-living-room-cabinets-white-walnut', desc: "White and walnut cabinets for four bedrooms, the living room and the pantry.", name: "4 Bedrooms, Living Room & Pantry Cabinets, White & Walnut", price: '₱790,000',
        gallery: [`${G}floating-tv-console-side-cabinet-white.jpg`, `${G}floating-tv-console-side-cabinet-white-v2.jpg`, `${G}floating-tv-console-side-cabinet-white-v3.jpg`, `${G}bedroom-wardrobe-with-desk-white-walnut.jpg`, `${G}bedroom-wardrobe-with-desk-white-walnut-v2.jpg`, `${G}bedroom-wardrobe-with-desk-white-walnut-v3.jpg`, `${G}tv-console-with-dresser-walnut.jpg`, `${G}tv-console-with-dresser-walnut-v2.jpg`, `${G}tv-console-with-dresser-walnut-v3.jpg`, `${G}bedroom-wardrobe-open-shelves-white.jpg`, `${G}bedroom-wardrobe-open-shelves-white-v2.jpg`, `${G}bedroom-wardrobe-open-shelves-white-v3.jpg`, `${G}kids-bedroom-wardrobe-study-desk.jpg`, `${G}kids-bedroom-wardrobe-study-desk-v2.jpg`, `${G}bedroom-wardrobe-study-desk-white-walnut.jpg`, `${G}bedroom-wardrobe-study-desk-white-walnut-v2.jpg`, `${G}sliding-door-pantry-white-walnut.jpg`],
        alt: "White floating TV console with lighted shelves, part of a cabinet design for a four-bedroom home. Berco design proposal",
        specs: [["Color", "White and walnut"], ["Bedrooms", "Master's wardrobe with desk, and wardrobes for 3 bedrooms"], ["TV consoles", "Living room and master's bedroom"], ["Pantry", "Built-in pantry with 3 sliding doors"], ["Material", "Melamine on particle board"], ["Hardware", "BLUM hinges and drawer sliders"], ["Not included", "Kitchen, TV and furniture"]],
        rooms: ['floating-tv-console-side-cabinet-white', 'bedroom-wardrobe-with-desk-white-walnut', 'tv-console-with-dresser-walnut', 'bedroom-wardrobe-open-shelves-white', 'kids-bedroom-wardrobe-study-desk', 'bedroom-wardrobe-study-desk-white-walnut', 'sliding-door-pantry-white-walnut'],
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
]

// Flat list of what is on the site. `price` here is still the one stored figure, so nothing
// may show it. Pages show products(lowEnd), where every price is a range.
export const ITEMS = SECTIONS.flatMap((s) => s.items.filter((it) => !it.waiting).map((it) => ({ ...it, cat: s.id, catName: s.name, note: s.note })))
export const products = (lowEnd) => ITEMS.map((it) => ({ ...it, price: rangeText(it.price, lowEnd), specs: it.specs.map(([k, v]) => [k, rangeText(v, lowEnd)]) }))
