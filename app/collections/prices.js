// Public price guide. Jumbo approved showing ranges on the website on 2026-12-13,
// which replaces the old no-price rule FOR THIS SITE ONLY (posts and ads keep it).
//
// Ranges live here. Single priced pieces live in app/prices/data.js, under its rules.
// Never a client name, a cost or a margin in either.
// Each range covers at least 7 in 10 of the pieces Berco has priced, at December
// 2026 prices. If pricing changes, recompute these and update PRICED_ON with them.
export const PRICED_ON = 'December 2026'

const KITCHEN = { name: 'Kitchen', range: '₱530,000 to ₱1,100,000', line: 'Larger kitchens with an island or more organizers may cost more.' }
const PANTRY = { name: 'Pantry', range: '₱90,000 to ₱380,000', line: 'From one tall cabinet to a full wall of storage.' }
const FITTED = { name: 'Built-in closet', range: '₱110,000 to ₱290,000', line: 'For one bedroom. Price depends on the size and accessories.' }
const WALKIN = { name: 'Walk-in closet', range: '₱200,000 to ₱560,000', line: 'From small to large walk-in closets.' }
const TV = { name: 'TV console or media wall', range: '₱40,000 to ₱190,000', line: 'When ordered with other cabinets. Full media walls may cost more.' }
const VANITY = { name: 'Bathroom vanity', range: '₱30,000 to ₱125,000', line: 'For one bathroom, when ordered with other cabinets.' }
const HOME = { name: 'Whole home', range: '₱3.2 million to ₱8.3 million', line: 'Cabinets for the kitchen, bedrooms, bathrooms and living areas.' }

export const PRICES = {
  kitchens: [KITCHEN, PANTRY],
  wardrobes: [FITTED, WALKIN],
  living: [TV],
  bedrooms: [FITTED, WALKIN],
  bathrooms: [VANITY],
  'whole-home': [HOME],
}
