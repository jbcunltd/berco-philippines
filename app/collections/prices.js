// Public price guide. Jumbo approved showing ranges on the website on 2026-12-13,
// which replaces the old no-price rule FOR THIS SITE ONLY (posts and ads keep it).
//
// Ranges live here. Single priced pieces live in app/prices/data.js, under its rules.
// Never a client name, a cost or a margin in either.
// Each range covers at least 7 in 10 of the pieces Berco has priced, at December
// 2026 prices. If pricing changes, recompute these and update PRICED_ON with them.
export const PRICED_ON = 'December 2026'

const KITCHEN = { name: 'Kitchen', range: '₱530,000 to ₱1,100,000', line: 'Most kitchens we have priced fall here. A larger kitchen with an island and more pull-outs can go higher.' }
const PANTRY = { name: 'Pantry', range: '₱90,000 to ₱380,000', line: 'From a single tall unit to a full wall of storage, priced with the kitchen.' }
const FITTED = { name: 'Fitted wardrobe', range: '₱110,000 to ₱290,000', line: 'One bedroom. Width and inside fittings decide where it lands.' }
const WALKIN = { name: 'Walk-in wardrobe', range: '₱200,000 to ₱560,000', line: 'One dressing room, from a compact run to a full room.' }
const TV = { name: 'TV console or media wall', range: '₱40,000 to ₱190,000', line: 'Priced as part of a larger project. A full media wall can go higher.' }
const VANITY = { name: 'Bathroom vanity', range: '₱30,000 to ₱125,000', line: 'One bathroom, priced as part of a larger project.' }
const HOME = { name: 'Whole home', range: '₱3.2 million to ₱8.3 million', line: 'The range across the four whole homes we have priced.' }

export const PRICES = {
  kitchens: [KITCHEN, PANTRY],
  wardrobes: [FITTED, WALKIN],
  living: [TV],
  bedrooms: [FITTED, WALKIN],
  bathrooms: [VANITY],
  'whole-home': [HOME],
}
