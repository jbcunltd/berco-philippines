// Gates for the prices Jumbo changes from the back office: lib/settings.js and the door, app/api/owner.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BadSetting, DEFAULTS, change, getSettings, loadSettings, merge } from '../lib/settings.js'
import { handle } from '../lib/owner-door.js'
import { pricesFor, rangeLabel } from '../app/collections/prices.js'
import { ITEMS, products } from '../app/prices/data.js'
import { priceGroups } from '../app/prices/groups.js'

const numbers = (text) => (text.match(/₱[\d,]+/g) || []).map((x) => Number(x.replace(/[₱,]/g, '')))

test('settings: the defaults are the prices that were typed into the site', () => {
  assert.equal(DEFAULTS.low_end, 0.72); assert.equal(DEFAULTS.priced_on, 'December 2026')
  assert.equal(DEFAULTS.budget_line, 'We can work around your budget.')
  const show = (slug) => pricesFor(slug, DEFAULTS).map((r) => `${r.name}: ${r.range}`)
  const closets = ['Built-in closet: ₱110,000 to ₱290,000', 'Walk-in closet: ₱200,000 to ₱560,000']
  assert.deepEqual(show('kitchens'), ['Kitchen: ₱530,000 to ₱1,100,000', 'Pantry: ₱80,000 to ₱580,000'])
  assert.deepEqual(show('wardrobes'), closets); assert.deepEqual(show('bedrooms'), closets)
  assert.deepEqual(show('living'), ['TV console or media wall: ₱40,000 to ₱190,000'])
  assert.deepEqual(show('bathrooms'), ['Bathroom vanity: ₱30,000 to ₱125,000'])
  assert.deepEqual(show('whole-home'), ['Whole home: ₱3.2 million to ₱8.3 million'])
  assert.equal(pricesFor('doors', DEFAULTS), null)
  assert.deepEqual(merge({}), DEFAULTS); assert.deepEqual(merge(undefined), DEFAULTS)
})
test('settings: a price in the millions is never rounded to look short', () => {
  assert.equal(rangeLabel({ low: 3250000, high: 8000000 }), '₱3.25 million to ₱8 million')
  assert.equal(rangeLabel({ low: 3255500, high: 8000000 }), '₱3,255,500 to ₱8,000,000')
  assert.equal(rangeLabel({ low: 900000, high: 2000000 }), '₱900,000 to ₱2,000,000')
})
test('settings: a bad value is refused', () => {
  const r = (low, high) => ({ ranges: { kitchen: { low, high } } })
  for (const args of [{ low_end: 0.49 }, { low_end: 0.96 }, { low_end: '0.7' }, { low_end: NaN }, { low_end: null }, r(500000, 500000), r(600000, 500000),
    r(500000.5, 600000), r('500000', 600000), r(-1, 600000), r(1000, 1e12), { ranges: { garage: { low: 1000, high: 2000 } } }, { ranges: { __proto__x: 1 } }, { ranges: [] }, { ranges: { kitchen: null } },
    { priced_on: '' }, { priced_on: '  ' }, { priced_on: 5 }, { priced_on: 'x'.repeat(41) }, { budget_line: 'x'.repeat(161) }, { budget_line: 'Small budget \u2014 no problem' },
    { visit_fee: 1 }, { constructor: 1 }, {}, null, [], 'x', undefined]) assert.throws(() => change(DEFAULTS, args), BadSetting, JSON.stringify(args))
})
test('settings: a good value is kept, the others stay, and the defaults are never changed', () => {
  const before = structuredClone(DEFAULTS)
  const s = change(DEFAULTS, { low_end: 0.8, ranges: { pantry: { low: 90000, high: 600000 } }, budget_line: ' Tell us  your budget ' })
  assert.deepEqual(s, { ...DEFAULTS, low_end: 0.8, ranges: { ...DEFAULTS.ranges, pantry: { low: 90000, high: 600000 } }, budget_line: 'Tell us your budget.' })
  assert.equal(change(DEFAULTS, { budget_line: '' }).budget_line, '')
  assert.deepEqual(DEFAULTS, before)
})
test('settings: one spoiled value in the database does not lose the good ones', () => {
  const s = merge({ low_end: 7, priced_on: 'January 2027', ranges: { kitchen: { low: 9, high: 1 }, vanity: { low: 35000, high: 130000 } }, old: 1 })
  assert.equal(s.low_end, 0.72); assert.equal(s.priced_on, 'January 2027')
  assert.deepEqual(s.ranges.kitchen, DEFAULTS.ranges.kitchen); assert.deepEqual(s.ranges.vanity, { low: 35000, high: 130000 })
})
test('settings: no database address, or a dead database, gives the defaults', async () => {
  delete process.env.BERCO_SETTINGS_DB_URL
  assert.deepEqual(await getSettings(), DEFAULTS)
  process.env.BERCO_SETTINGS_DB_URL = 'postgres://nobody:x@127.0.0.1:1/none'
  const t = Date.now()
  assert.deepEqual(await loadSettings(), { settings: DEFAULTS, ok: false })
  assert.ok(Date.now() - t < 7000)
  delete process.env.BERCO_SETTINGS_DB_URL
})
test('settings: at every low end allowed, no price shows a low above its high', () => {
  assert.equal(ITEMS.length, 95)
  for (let p = 50; p <= 95; p++) {
    for (const it of products(p / 100)) { const [a, b] = numbers(it.price); assert.ok(a < b, `${p}% ${it.name}: ${it.price}`) }
    for (const g of priceGroups(p / 100)) for (const r of g.rows) assert.ok(r.min < r.max, `${p}% ${r.name}`)
  }
})

// ---- the door ----
const KEY = 'test-door-key-only-for-this-file'
const ask = (body, auth) => new Request('http://x/api/owner', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: auth ? { authorization: auth } : {} })
const save = (args, request_id = 'request-0001') => ({ request_id, actor: 'owner@example.test', action: 'save_settings', args })
// Holds the row and the log in memory, with the same order of steps as the database one.
function fake() {
  const m = { value: {}, log: [], refreshed: 0, calls: 0 }
  m.db = {
    settings: async () => { m.calls++; return { settings: merge(m.value), defaults: DEFAULTS, updated_at: null } },
    activity: async () => { m.calls++; return m.log },
    save: async ({ request_id, actor, args }) => {
      m.calls++
      if (m.log.some((l) => l.request_id === request_id)) return { ok: true, repeated: true }
      const before = merge(m.value), after = change(before, args)
      m.value = after; m.log.push({ request_id, actor, before, after }); return { ok: true, repeated: false }
    },
  }
  m.send = (body, auth = `Bearer ${KEY}`) => handle(ask(body, auth), { db: m.db, refresh: () => { m.refreshed++ } })
  return m
}
test('door: no key, a wrong key and a door with no key set are all refused with no detail', async () => {
  const m = fake()
  process.env.BERCO_DOOR_KEY = KEY
  for (const auth of ['', 'Bearer ', KEY, `Bearer ${KEY}x`, `Bearer ${KEY.slice(1)}`, 'Bearer undefined', `Basic ${KEY}`]) {
    const r = await m.send(save({ low_end: 0.8 }), auth)
    assert.equal(r.status, 401, auth); assert.deepEqual(await r.json(), { error: 'unauthorized' })
  }
  for (const unset of ['', undefined]) {
    if (unset === undefined) delete process.env.BERCO_DOOR_KEY; else process.env.BERCO_DOOR_KEY = unset
    for (const auth of ['', 'Bearer ', 'Bearer undefined', `Bearer ${KEY}`]) assert.equal((await m.send(save({ low_end: 0.8 }), auth)).status, 401)
  }
  assert.equal(m.calls, 0)
})
test('door: the same request id twice is one change', async () => {
  process.env.BERCO_DOOR_KEY = KEY
  const m = fake()
  assert.deepEqual(await (await m.send(save({ low_end: 0.8 }))).json(), { data: { ok: true, repeated: false } })
  assert.deepEqual(await (await m.send(save({ low_end: 0.9 }))).json(), { data: { ok: true, repeated: true } })
  assert.equal(m.value.low_end, 0.8); assert.equal(m.log.length, 1); assert.equal(m.refreshed, 2)
})
test('door: a bad save changes nothing, and says why in plain words', async () => {
  process.env.BERCO_DOOR_KEY = KEY
  const m = fake()
  const r = await m.send(save({ low_end: 0.2 }))
  assert.equal(r.status, 422); assert.deepEqual(await r.json(), { error: 'The low end must be from 50% to 95%.' })
  for (const body of ['{', '[]', 'null', '"x"', 'x'.repeat(20001), save({ low_end: 0.8 }, 'short'), { ...save({ low_end: 0.8 }), actor: ' ' }, { ...save({}), action: 'drop' }, { ...save({}), action: 'constructor' }]) assert.equal((await m.send(body)).status, 400)
  assert.equal(m.log.length, 0); assert.equal(m.refreshed, 0)
})
test('door: with no database address it says so and does not pretend to save', async () => {
  process.env.BERCO_DOOR_KEY = KEY; delete process.env.BERCO_SETTINGS_DB_URL
  const r = await handle(ask(save({ low_end: 0.8 }), `Bearer ${KEY}`), { refresh: () => assert.fail() })
  assert.equal(r.status, 503)
})
