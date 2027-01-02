import { PRICE_LIST } from './list.js'
import { ITEMS } from './data.js'
import { low } from './range.js'

// The price list shows one line per TYPE of cabinet, lowest to highest (Jumbo,
// 2026-12-13: "group all small kitchens and range them from lowest to highest.
// Too many lines"). list.js keeps every single quoted price; this file only says
// which line each one belongs to. First match wins, tested on "name | design page".
// A price that matches nothing stops the build, so nothing drops off the page.
const GROUPS = {
  'list-kitchens': [
    ['Small Kitchen', /^Small Kitchen/],
    ['Outdoor Kitchen', /^Outdoor/],
    ['L-Shaped Kitchen', /l-shaped/i],
    ['Kitchen with Breakfast Bar or Counter', /breakfast/],
    ['Kitchen with Island', /island/i],
    ['Other Kitchen Layouts', /./],
  ],
  'list-dirty-kitchens': [
    ['Dirty Kitchen, Stainless Steel', /Stainless/i],
    ['Dirty Kitchen', /./],
  ],
  'list-pantry': [
    ['Tall Pantry Cabinet', /^Tall/],
    ['Buffet Cabinet', /Buffet/],
    ['Pantry Cabinets', /^Pantry/],
  ],
  'list-walk-in-closets': [
    ["Kids' Walk-In Closet", /^Kids/],
    ["Master's Walk-In Closet", /^Master/],
    ['Walk-In Closet', /./],
  ],
  'list-closets': [
    ['Small Wardrobe', /^Small/],
    ["Maid's Room Closet", /^Maid/],
    ["Master's Bedroom Closet", /^Master/],
    ['Closet with TV Console', /TV Console/],
    ['Bathroom Closet', /^Bathroom/],
    ['Bedroom Closet with Desk', /desk/i],
    ['Bedroom Cabinet', /^Bedroom Cabinet/],
    ['Bedroom Closet or Wardrobe', /./],
  ],
  'list-tv': [
    ['TV Ledge', /Ledge/],
    ['Living Room Cabinets', /^Living Room Cabinets/],
    ['Media Wall or Large TV Console', /Wall( Cabinet)? \|/, 500000],
    ['TV Console', /^TV/],
  ],
  'list-vanities': [
    ["Maid's Room Vanity", /^Maid/],
    ['Powder Room Vanity', /^Powder/],
    ["Master's Bathroom Vanity", /^Master/],
    ['Bathroom Vanity', /./],
  ],
  'list-other': [
    ['Work Desk', /Desk \|/],
    ['Foldable Table', /^Foldable/],
    ['Shoe Cabinet or Rack', /^Shoe/],
    ['Wine Cabinet', /^Wine/],
    ['Laundry Cabinets', /^(Laundry|Washing)/],
    ['Linen Cabinet', /^Linen/],
    ['Wall Cabinet', /Wall Cabinet/],
    ['Aircon Cabinet', /^Aircon/],
    ['Walk-In Closet Dresser', /Dresser \|/],
    ['Appliance or Counter Cabinet', /^(Appliance|Counter)/],
    ['Foyer or Family Room Cabinets', /^(Foyer|Family)/],
    ['Coffee Nook', /^Coffee/],
    ['Tatami Bed with Storage', /^Tatami/],
    ['Wall Panels', /^Wall Panels/],
    ['Display or Storage Cabinet', /Display|Storage|Glass|^Side/],
  ],
  'list-home': [
    ['4 Bedrooms, Living Room & Pantry', /^4 Bedrooms/],
    ['Set of Cabinets', /^Set/],
    ['Whole Home, 3 Floors', /3 Floors/],
    ['Whole Home', /^Whole/],
  ],
}

const NOTES = {
  'Small Kitchen': 'With or without sink',
  'Set of Cabinets': '6 cabinets, an island counter and a vanity mirror',
  'Whole Home': 'Kitchen and bedroom cabinets, some with bathrooms',
  'Whole Home, 3 Floors': 'Kitchen, pantry, living areas, office, bedrooms and bathrooms',
}

export const priceGroups = (lowEnd) => PRICE_LIST.map((g) => {
  const lines = new Map(GROUPS[g.id].map(([name]) => [name, { name, note: NOTES[name], prices: [], designs: new Set() }]))
  for (const [price, name, inc, design] of g.items) {
    const text = `${name} | ${design || ''} ${g.id === 'list-dirty-kitchens' ? inc : ''}`
    const hit = GROUPS[g.id].find(([, re, over]) => re.test(text) || (over && price >= over))
    if (!hit) throw new Error(`Price list: no line for "${name}" in ${g.id}`)
    const line = lines.get(hit[0])
    line.prices.push(price)
    if (design) line.designs.add(design)
  }
  const rows = [...lines.values()].filter((l) => l.prices.length).map((l) => {
    const designs = [...l.designs]
    // One design opens its page. Several open the products above, on that category.
    const cat = designs.length > 1 && ITEMS.find((p) => p.slug === designs[designs.length - 1]).cat
    return {
      name: l.name, note: l.note, count: l.prices.length,
      min: low(Math.min(...l.prices), lowEnd), max: Math.max(...l.prices),
      href: designs.length === 1 ? `/prices/${designs[0]}` : cat ? `#${cat}` : null,
      link: designs.length === 1 ? 'View design' : 'View designs',
    }
  }).sort((a, b) => a.max - b.max)
  return { id: g.id, name: g.name, rows, min: Math.min(...rows.map((r) => r.min)), max: Math.max(...rows.map((r) => r.max)) }
})
