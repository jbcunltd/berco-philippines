// Prices on this page show as a range (Jumbo, 2026-12-13): our computed price is
// the HIGHEST figure, and the lowest is LOW_END of it. data.js and list.js keep
// the one computed price; the range is made here. Change LOW_END to move every low.
// The low figure is rounded UP: 500 steps to 20,000, 1,000 steps to 100,000,
// 5,000 steps to 300,000, then 10,000 steps.
const LOW_END = 0.82

export const peso = (n) => `₱${n.toLocaleString('en-US')}`

export function low(n) {
  const v = Math.round(n * LOW_END)
  const step = v < 20000 ? 500 : v < 100000 ? 1000 : v < 300000 ? 5000 : 10000
  return Math.ceil(v / step) * step
}

// "₱540,000" becomes "₱450,000 to ₱540,000". A text that already holds two prices
// keeps its highest and takes the low figure of its lowest. Other text is unchanged.
export function rangeText(text) {
  const n = (text.match(/₱[\d,]+/g) || []).map((x) => Number(x.replace(/[₱,]/g, '')))
  if (!n.length || !/^₱[\d,]+( to ₱[\d,]+)?$/.test(text)) return text
  return `${peso(low(Math.min(...n)))} to ${peso(Math.max(...n))}`
}

// Installation is its own line, never hidden inside the price (Jumbo, 2026-12-14).
// Across our quotes it is 15% to 17.5% of the total, 17% in the middle. The two
// lines always add up to the total shown.
export const INSTALL_SHARE = 0.17

export function splitPrice(text) {
  const n = (text.match(/₱[\d,]+/g) || []).map((x) => Number(x.replace(/[₱,]/g, '')))
  if (n.length !== 2) return null
  const ins = n.map((v) => { const step = v < 100000 ? 500 : 1000; return Math.round((v * INSTALL_SHARE) / step) * step })
  return [
    ['Cabinets', `${peso(n[0] - ins[0])} to ${peso(n[1] - ins[1])}`],
    ['Installation', `${peso(ins[0])} to ${peso(ins[1])}`],
  ]
}
