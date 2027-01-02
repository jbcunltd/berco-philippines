// Prices on this page show as a range (Jumbo, 2026-12-13): our computed price is
// the HIGHEST figure, and the lowest is `low_end` of it. data.js and list.js keep
// the one computed price; the range is made here. low_end is in lib/settings.js.
// The low figure is rounded UP: 500 steps to 20,000, 1,000 steps to 100,000,
// 5,000 steps to 300,000, then 10,000 steps.
export const peso = (n) => `₱${n.toLocaleString('en-US')}`

export function low(n, lowEnd) {
  const v = Math.round(n * lowEnd)
  const step = v < 20000 ? 500 : v < 100000 ? 1000 : v < 300000 ? 5000 : 10000
  return Math.ceil(v / step) * step
}

// "₱540,000" becomes "₱450,000 to ₱540,000". A text that already holds two prices
// keeps its highest and takes the low figure of its lowest. Other text is unchanged.
export function rangeText(text, lowEnd) {
  const n = (text.match(/₱[\d,]+/g) || []).map((x) => Number(x.replace(/[₱,]/g, '')))
  if (!n.length || !/^₱[\d,]+( to ₱[\d,]+)?$/.test(text)) return text
  return `${peso(low(Math.min(...n), lowEnd))} to ${peso(Math.max(...n))}`
}
