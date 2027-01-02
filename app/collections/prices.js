// Public price guide. Jumbo approved showing ranges on the website on 2026-12-13,
// which replaces the old no-price rule FOR THIS SITE ONLY (posts and ads keep it).
//
// The figures live in lib/settings.js and Jumbo changes them from the back office. The names
// and lines live here. Single priced pieces live in app/prices/data.js, under its rules.
// Never a client name, a cost or a margin in any of them.
import { peso } from '../prices/range.js'

const ROWS = {
  kitchen: { name: 'Kitchen', line: 'Larger kitchens with an island or more organizers may cost more.' },
  pantry: { name: 'Pantry', line: 'From one tall cabinet to a full wall of storage.' },
  built_in_closet: { name: 'Built-in closet', line: 'For one bedroom. Price depends on the size and accessories.' },
  walk_in_closet: { name: 'Walk-in closet', line: 'From small to large walk-in closets.' },
  tv_console: { name: 'TV console or media wall', line: 'When ordered with other cabinets. Full media walls may cost more.' },
  vanity: { name: 'Bathroom vanity', line: 'For one bathroom, when ordered with other cabinets.' },
  whole_home: { name: 'Whole home', line: 'Cabinets for the kitchen, bedrooms, bathrooms and living areas.' },
}
const SHOWN = {
  kitchens: ['kitchen', 'pantry'],
  wardrobes: ['built_in_closet', 'walk_in_closet'],
  living: ['tv_console'],
  bedrooms: ['built_in_closet', 'walk_in_closet'],
  bathrooms: ['vanity'],
  'whole-home': ['whole_home'],
}

// "₱530,000 to ₱1,100,000", or "₱3.2 million to ₱8.3 million" when both are in the millions
// and nothing is lost by writing them that way.
export function rangeLabel({ low, high }) {
  const short = low >= 1e6 && low % 10000 === 0 && high % 10000 === 0
  const show = (n) => (short ? `₱${n / 1e6} million` : peso(n))
  return `${show(low)} to ${show(high)}`
}

// The price cards of one collection, or null when it shows no range.
export const pricesFor = (slug, settings) =>
  Object.hasOwn(SHOWN, slug) ? SHOWN[slug].map((k) => ({ ...ROWS[k], range: rangeLabel(settings.ranges[k]) })) : null
