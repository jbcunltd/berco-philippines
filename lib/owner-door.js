// The owner's door: what the back office may ask this site. Used by app/api/owner/route.js.
import { createHash, timingSafeEqual } from 'node:crypto'
import { BadSetting, DEFAULTS, change, merge, withDb } from './settings.js'

const say = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const hash = (s) => createHash('sha256').update(s).digest()
function allowed(req) {
  const key = process.env.BERCO_DOOR_KEY
  const got = req.headers.get('authorization') || ''
  return !!key && timingSafeEqual(hash(got), hash(`Bearer ${key}`))
}

// Everything that touches the database, so the tests can give their own.
export const store = {
  async settings() {
    const [row] = await withDb((d) => d`select value, updated_at from berco_settings.settings where id = 1`, 6000)
    return { settings: merge(row?.value), defaults: DEFAULTS, updated_at: row?.updated_at ?? null }
  },
  // The row is locked first, so two saves cannot cross and the same request id is one change.
  save: ({ request_id, actor, args }) => withDb((d) => d.begin(async (tx) => {
    const [row] = await tx`select value from berco_settings.settings where id = 1 for update`
    if (!row) throw new Error('settings row is missing')
    const [seen] = await tx`select 1 from berco_settings.log where request_id = ${request_id}`
    if (seen) return { ok: true, repeated: true }
    const before = merge(row.value), after = change(before, args)
    await tx`update berco_settings.settings set value = ${tx.json(after)}, updated_at = now() where id = 1`
    await tx`insert into berco_settings.log (request_id, actor, action, before, after)
             values (${request_id}, ${actor}, 'save_settings', ${tx.json(before)}, ${tx.json(after)})`
    return { ok: true, repeated: false }
  }), 6000),
  activity: () => withDb((d) => d`select id::text, actor, action, before, after, at from berco_settings.log order by berco_settings.log.id desc limit 100`, 6000),
}

export async function handle(req, { db = store, refresh }) {
  if (!allowed(req)) return say(401, { error: 'unauthorized' })
  let b = null
  try { const raw = await req.text(); if (raw.length <= 20000) b = JSON.parse(raw) } catch {}
  const id = b?.request_id, actor = typeof b?.actor === 'string' ? b.actor.trim() : ''
  if (typeof id !== 'string' || !/^[\w-]{8,100}$/.test(id) || !actor || actor.length > 200) return say(400, { error: 'bad request' })
  if (!['settings', 'save_settings', 'activity'].includes(b.action)) return say(400, { error: 'unknown action' })
  if (db === store && !process.env.BERCO_SETTINGS_DB_URL) return say(503, { error: 'The price settings are not connected yet.' })
  try {
    if (b.action !== 'save_settings') return say(200, { data: await db[b.action]() })
    const done = await db.save({ request_id: id, actor, args: b.args })
    await refresh() // on a repeat too: the first try may have stopped before this line
    return say(200, { data: done })
  } catch (e) {
    if (e instanceof BadSetting) return say(422, { error: e.message })
    console.error('owner door:', b.action, e.code || e.message)
    return say(502, { error: 'The website did not answer. Try again.' })
  }
}
