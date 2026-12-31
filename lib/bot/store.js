// Postgres access for the bot. Parameters are always bound by the postgres tag.
import postgres from 'postgres'

let sql
const db = () => (sql ||= postgres(process.env.BERCO_BOT_DB_URL, { prepare: false, max: 3, ssl: 'require', idle_timeout: 5 }))

// 27 Dec 2026: the one connection hung three times and the function died after 60 seconds, so
// clients got no reply. Give up early, drop the connection and try once more on a new one.
export async function within(ms, work) {
  let t
  try {
    return await Promise.race([work, new Promise((_, no) => { t = setTimeout(() => no(new Error('db_timeout')), ms) })])
  } finally { clearTimeout(t) }
}
// Another chat may still be saving on the old connection (Mike's photo, 28 Dec 2026: closing it at
// once lost his record). New work gets a new connection; the old one has 45 seconds to finish.
export const retire = (old) => { old?.end({ timeout: 45 }).catch(() => {}) }
const drop = () => { const old = sql; sql = null; retire(old) }
async function run(query) {
  try { return await within(6_000, query(db())) } catch (err) {
    if (err.message !== 'db_timeout') throw err
    drop()
    return within(6_000, query(db()))
  }
}

// True only the first time a message id is seen.
export async function claimEvent(e) {
  const rows = await run((d) => d`insert into berco_bot.events (mid, psid, kind) values (${e.mid}, ${e.psid}, ${e.kind})
                          on conflict (mid) do nothing returning mid`)
  return rows.length === 1
}
export const finishEvent = (mid, error = null) =>
  run((d) => d`update berco_bot.events set processed_at = now(), error = ${error} where mid = ${mid}`)

const COLS = ['status', 'step', 'area', 'path', 'pending', 'name', 'phone', 'email', 'address', 'sent', 'last_bot', 'handover_reason', 'handed_over_at']

// Runs fn with the contact row locked, so two messages from one client cannot race.
// fn returns a patch; only known columns are written.
export async function withContact(psid, fn) {
  const work = db().begin(async (tx) => {
    await tx`insert into berco_bot.contacts (psid) values (${psid}) on conflict (psid) do nothing`
    const [c] = await tx`select * from berco_bot.contacts where psid = ${psid} for update`
    const patch = (await fn(c, tx)) || {}
    const set = Object.fromEntries(Object.entries(patch).filter(([k]) => COLS.includes(k)))
    if (Object.keys(set).length) {
      await tx`update berco_bot.contacts set ${tx(set, Object.keys(set))}, updated_at = now() where psid = ${psid}`
    }
  })
  work.catch(() => {})
  try { return await within(35_000, work) } catch (err) { if (err.message === 'db_timeout') drop(); throw err }
}

export const logMessage = (tx, psid, direction, ref, body, intent = null) =>
  tx`insert into berco_bot.messages (psid, direction, ref, body, intent) values (${psid}, ${direction}, ${ref}, ${body}, ${intent})`

// The reply went out but saving it failed: save it again on its own, or our own words would
// later look like a person on our team wrote them.
export async function saveReply(psid, sent, patch) {
  const set = Object.fromEntries(Object.entries(patch || {}).filter(([k]) => COLS.includes(k)))
  await run((d) => d`insert into berco_bot.messages ${d(sent.map((m) => ({ psid, direction: 'out', ref: m.id, body: m.text })))}`)
  if (Object.keys(set).length) await run((d) => d`update berco_bot.contacts set ${d(set, Object.keys(set))}, updated_at = now() where psid = ${psid}`)
}

// Per-client daily cap on Claude calls, counted in the database (a counter in memory
// does nothing on Vercel, where each request can land on a fresh instance).
export async function aiCallsToday(tx, psid) {
  const [r] = await tx`update berco_bot.contacts
      set ai_calls = case when ai_day = current_date then ai_calls + 1 else 1 end, ai_day = current_date
      where psid = ${psid} returning ai_calls`
  return r.ai_calls
}

// The last few lines of a chat, oldest first, for the reply writer. Rejected drafts
// (ref AI_REJECTED) are kept for review but are not part of what the client saw.
export async function recentMessages(tx, psid, n = 9) {
  const rows = await tx`select direction, body from berco_bot.messages
      where psid = ${psid} and (ref is null or ref not like 'AI_REJECTED%') order by id desc limit ${n}`
  return rows.reverse().map((r) => ({ who: r.direction === 'in' ? 'client' : 'assistant', text: r.body }))
}

// Clients whose last message has waited for our team for 1 minute (and under 12 hours).
// Jumbo, 28 Dec 2026: "Jan can handle all chats while i take care of calls."
export async function waitingForTeam() {
  return run((d) => d`select e.mid, e.psid, e.kind from berco_bot.events e join berco_bot.contacts c on c.psid = e.psid
      where c.status = 'human' and c.handover_reason = 'person_replied' and e.kind in ('text', 'payload', 'attachment')
        and e.mid not like '%:takeover' and e.received_at between now() - interval '12 hours' and now() - interval '1 minute'
        and not exists (select 1 from berco_bot.events n where n.psid = e.psid and n.received_at > e.received_at and n.kind in ('text', 'payload', 'attachment'))
      order by e.received_at limit 6`)
}

// Clients who stopped answering 3 to 23 hours ago and were never followed up. Facebook lets us
// write to them only within 24 hours of their last message.
export async function goneQuiet() {
  return run((d) => d`select c.* from berco_bot.contacts c
      join lateral (select max(at) filter (where direction = 'in') as theirs, max(at) as latest from berco_bot.messages m where m.psid = c.psid) t on true
      where c.status = 'bot' and c.step is not null and c.step not in ('done', 'handed_over')
        and t.theirs > now() - interval '23 hours' and t.latest < now() - interval '3 hours'
        and not exists (select 1 from berco_bot.events e where e.mid = 'followup:' || c.psid)
      order by t.theirs limit 40`)
}

// Still quiet the next day, for the last message. nextDayDue in simple.js picks the exact time.
export async function quietNextDay() {
  return run((d) => d`select c.*, t.theirs from berco_bot.contacts c
      join lateral (select max(at) filter (where direction = 'in') as theirs, max(at) as latest from berco_bot.messages m where m.psid = c.psid) t on true
      where c.status = 'bot' and c.step is not null and c.step not in ('done', 'handed_over', 'planning')
        and t.theirs between now() - interval '23 hours' and now() - interval '14 hours' and t.latest < now() - interval '3 hours'
        and not exists (select 1 from berco_bot.events e where e.mid = 'nextday:' || c.psid)
      order by t.theirs limit 40`)
}

// True when the client has already sent something newer: that message answers for both.
export async function hasNewer(mid, psid) {
  const r = await run((d) => d`select 1 from berco_bot.events e join berco_bot.events me on me.mid = ${mid}
      where e.psid = ${psid} and e.received_at > me.received_at and e.kind in ('text', 'payload') limit 1`)
  return r.length > 0
}
export async function ourTexts(tx, psid) {
  const r = await tx`select body from berco_bot.messages where psid = ${psid} and direction = 'out'
      and (ref is null or ref not like 'AI_REJECTED%') order by id desc limit 40`
  return r.map((x) => x.body)
}
// Before the chat is locked: is the assistant the one answering here, and what has it sent.
export async function glance(psid) {
  const [c] = await run((d) => d`select status from berco_bot.contacts where psid = ${psid}`)
  return { status: c?.status || 'bot', ours: await run((d) => ourTexts(d, psid)) }
}

// Of these message ids, the ones we finished without an error. The rest were lost on the way.
export async function finished(mids) {
  if (!mids.length) return []
  return (await run((d) => d`select mid from berco_bot.events where mid in ${d(mids)} and processed_at is not null and error is null`)).map((r) => r.mid)
}
