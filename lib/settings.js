// The prices Jumbo changes himself, from the back office (admin.rocketeerio.com).
// DEFAULTS is what the site shows when nothing is saved, when BERCO_SETTINGS_DB_URL is not
// set, or when the database does not answer. A dead database never breaks a page or a build.
// The saved values are one row in Supabase: db/berco_settings.sql. They are written only
// through app/api/owner. The 95 products and the full price list stay in app/prices.
import postgres from 'postgres'
import { unstable_cache } from 'next/cache.js'

export const DEFAULTS = {
  low_end: 0.72, // 28% below (Jumbo, 2026-12-21; was 21.5%, before that 18%)
  // Each range covers at least 7 in 10 of the pieces Berco has priced, at December 2026
  // prices. If pricing changes, recompute these and update priced_on with them.
  ranges: {
    kitchen: { low: 530000, high: 1100000 },
    pantry: { low: 80000, high: 580000 },
    built_in_closet: { low: 110000, high: 290000 },
    walk_in_closet: { low: 200000, high: 560000 },
    tv_console: { low: 40000, high: 190000 },
    vanity: { low: 30000, high: 125000 },
    whole_home: { low: 3200000, high: 8300000 },
  },
  priced_on: 'December 2026',
  budget_line: 'We can work around your budget.', // empty hides it
}

const NAMES = {
  kitchen: 'Kitchen', pantry: 'Pantry', built_in_closet: 'Built-in closet', walk_in_closet: 'Walk-in closet',
  tv_console: 'TV console or media wall', vanity: 'Bathroom vanity', whole_home: 'Whole home',
}
export class BadSetting extends Error {}
const bad = (m) => { throw new BadSetting(m) }
const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

function words(v, what, max) {
  if (typeof v !== 'string') bad(`${what} must be text.`)
  const s = v.replace(/\s+/g, ' ').trim()
  if (s.length > max) bad(`${what} is too long. The limit is ${max} characters.`)
  if (s.includes('\u2014')) bad(`${what} cannot have a long dash. Use a comma or a full stop.`)
  return s
}
function range(v, key) {
  const name = NAMES[key]
  if (!plain(v) || ![v.low, v.high].every((n) => Number.isInteger(n) && n >= 1000 && n <= 100000000)) bad(`${name}: enter whole pesos, from 1,000 to 100,000,000.`)
  if (v.low >= v.high) bad(`${name}: the low price must be below the high price.`)
  return { low: v.low, high: v.high }
}
const CHECK = {
  low_end(v) {
    if (typeof v !== 'number' || !(v >= 0.5 && v <= 0.95)) bad('The low end must be from 50% to 95%.')
    return Math.round(v * 10000) / 10000
  },
  priced_on: (v) => words(v, 'The priced on text', 40) || bad('Enter the priced on text.'),
  budget_line(v) {
    const s = words(v, 'The budget line', 160)
    return !s || /[.!?]$/.test(s) ? s : `${s}.` // another sentence follows it on the page
  },
}

// The current settings with these changes on top. Throws BadSetting on anything not allowed.
export function change(current, args) {
  if (!plain(args) || !Object.keys(args).length) bad('Nothing to save.')
  const next = { ...current, ranges: { ...current.ranges } }
  for (const [k, v] of Object.entries(args)) {
    if (k === 'ranges' && plain(v)) {
      for (const [r, x] of Object.entries(v)) {
        if (!Object.hasOwn(DEFAULTS.ranges, r)) bad('There is no such price range.')
        next.ranges[r] = range(x, r)
      }
    } else if (Object.hasOwn(CHECK, k)) next[k] = CHECK[k](v)
    else bad('There is no such setting.')
  }
  return next
}

// What the row holds, over the defaults. A value that is no longer allowed is left out.
export function merge(stored) {
  let out = DEFAULTS
  const put = (args) => { try { out = change(out, args) } catch (e) { console.error('settings: default used,', e.message) } }
  for (const [k, v] of Object.entries(plain(stored) ? stored : {})) {
    if (k === 'ranges' && plain(v)) for (const [r, x] of Object.entries(v)) put({ ranges: { [r]: x } })
    else put({ [k]: v })
  }
  return out
}

// ---- database ----
let sql
const local = (url) => { try { return ['localhost', '127.0.0.1'].includes(new URL(url).hostname) } catch { return false } }
const connect = () => (sql ||= postgres(process.env.BERCO_SETTINGS_DB_URL, {
  prepare: false, max: 2, connect_timeout: 3, idle_timeout: 5, onnotice: () => {},
  ssl: local(process.env.BERCO_SETTINGS_DB_URL) ? false : 'require',
}))
// One try, then one more on a new connection: a connection kept from an earlier visit can be
// dead without saying so (lib/bot/store.js, 27 Dec 2026).
export async function withDb(work, ms = 3000) {
  for (let last = false; ; last = true) {
    let t
    try {
      return await Promise.race([work(connect()), new Promise((_, no) => { t = setTimeout(() => no(new Error('db_timeout')), ms) })])
    } catch (e) {
      if (e instanceof BadSetting) throw e
      const old = sql; sql = null; old?.end({ timeout: 5 }).catch(() => {})
      if (last) throw e
    } finally { clearTimeout(t) }
  }
}

export const TAG = 'berco-settings'
let lastGood = null, atBuild = null
// { settings, ok }. Never throws.
export async function loadSettings() {
  if (!process.env.BERCO_SETTINGS_DB_URL) return { settings: DEFAULTS, ok: true }
  try {
    const rows = await withDb((d) => d`select value from berco_settings.settings where id = 1`)
    return { settings: (lastGood = merge(rows[0]?.value)), ok: true }
  } catch (e) {
    console.error('settings: database did not answer,', lastGood ? 'last saved prices used' : 'defaults used', e.code || e.message)
    return { settings: lastGood || DEFAULTS, ok: false }
  }
}

// For pages. The PAGE is what Next keeps, not the value: each rebuilt page reads the row
// itself, so it can never be rebuilt from an old copy. These two put the tag on the page.
// Good read: kept for a day, or until a save. Failed read: tried again after a minute.
const keep = unstable_cache(async () => 1, ['berco-settings-keep'], { tags: [TAG], revalidate: 86400 })
const retry = unstable_cache(async () => 1, ['berco-settings-retry'], { tags: [TAG], revalidate: 60 })
export async function getSettings() {
  if (!process.env.BERCO_SETTINGS_DB_URL) return DEFAULTS
  // One read for each build worker, not one for each of its pages.
  const { settings, ok } = await (process.env.NEXT_PHASE === 'phase-production-build' ? (atBuild ||= loadSettings()) : loadSettings())
  await (ok ? keep() : retry())
  return settings
}
