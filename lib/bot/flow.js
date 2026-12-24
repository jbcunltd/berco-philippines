// Decides what the bot sends next. Pure: no network, no database, so every path is
// tested in tests/bot.test.mjs. The route does the I/O around it.
//
//   decide(contact, input) -> { send: [{id, text, quick?}], patch: {...}, handover: null | reason }
//
// contact: { step, status, area, path, pending, name, phone, sent: [ids] }
// input:   { kind: 'payload', payload } | { kind: 'text', text, ai }
//          ai is Claude's reading of a typed message (lib/bot/claude.js).
import * as C from './copy.js'

const msg = (id, m) => ({ id, ...m })

// Buttons work from any step: a client can scroll up and tap an old one.
function onPayload(c, p) {
  if (p === 'P_KITCHEN' || p === 'P_CLOSET') return go(c, 'm1l', msg('M1L', C.M1L))
  if (p === 'P_OTHER') return go(c, 'm1b', msg('M1B', C.M1B))
  if (p === 'P_QUOTE') return handover(c, 'existing_quote', msg('M6', C.M6({ hasPhone: !!c.phone, quote: true })))
  if (p.startsWith('A_')) return onArea(c, p.slice(2).toLowerCase(), false)
  if (p === 'C_PLAN') return go(c, 'm2', msg('M2P', C.M2P(c.area)), { path: 'plan' })
  if (p === 'C_DESIGN') return alertOnce(c, 'design_request', go(c, 'm2', msg('M2D', C.M2D(c.area)), { path: 'design' }))
  if (p === 'B_VISIT') return onVisit(c)
  if (p === 'B_ARCH') return go(c, 'm4', msg('M4', C.M4))
  if (p === 'B_CALL') return go(c, 'mcall', msg('CALLQ', C.CALLQ))
  if (p === 'B_ASK') return go(c, 'm2', msg('ASK', C.ASK))
  // Old call/chat buttons still sitting in chats: both now lead to the phone consultation.
  if (p === 'R_CALL' || p === 'R_CHAT') return go(c, 'm4', msg('M4', C.M4))
  if (p === 'GET_STARTED') return c.step ? none() : go(c, 'm1', msg('M1', C.M1))
  return none()
}

function onArea(c, area, typedCity) {
  if (!area || !(area in C.AREAS || area === 'cebu_island')) area = 'other'
  if (area === 'other') return handover(c, 'other_area', msg('M6O', C.M6O(typedCity)), { area })
  if (c.pending === 'm3') return go(c, 'm3', msg('M3', C.M3(area)), { area, pending: null })
  return go(c, 'm1c', msg('M1C', C.M1C), { area })
}

function onVisit(c) {
  // From M2 the fee was already shown, so M3s asks for details only.
  if (c.step === 'm2') return go(c, 'm3s', msg('M3S', C.M3S(c.path === 'plan')))
  if (!c.area) return go(c, 'm1l', msg('M1L', C.M1L), { pending: 'm3' })
  return go(c, 'm3', msg('M3', C.M3(c.area)))
}

// A typed question: Claude's short answer, then M5 the first time only.
function onQuestion(c, ai, extra = []) {
  const send = [...extra, { id: 'ANSWER', text: ai.answer }]
  if (!(c.sent || []).includes('M5')) send.push(msg('M5', C.M5))
  return { send, patch: { step: 'm5' }, handover: null }
}

function onText(c, ai) {
  const isNew = !c.step
  const hello = isNew ? [msg('HELLO', { text: C.HELLO })] : []
  const facts = {}
  if (ai.name) facts.name = ai.name.trim()
  if (validPhone(ai.phone)) facts.phone = ai.phone.trim()
  if (validEmail(ai.email)) facts.email = ai.email.trim()
  if (ai.address && ai.address.trim().length >= 6) facts.address = ai.address.trim()
  const area = ai.area && ai.area !== 'none' ? ai.area : null
  const hasName = !!(c.name || ai.name)
  const hasPhone = !!(c.phone || ai.phone)

  // Existing clients go to a person, never a site-visit pitch.
  const calm = isNew ? [msg('HELLO', { text: C.HELLO_CALM })] : []
  if (ai.intent === 'complaint') return handover(c, 'complaint', [...calm, msg('M6C', C.M6C({ hasName, hasPhone }))], facts)
  if (ai.intent === 'existing_quote') return handover(c, 'existing_quote', [...hello, msg('M6', C.M6({ hasPhone, quote: true }))], facts)
  // Anything that needs a person becomes a call booking: name and mobile, then the team calls.
  if (ai.intent === 'human_needed' && c.step !== 'mcall') {
    return { send: [...hello, msg('CALLQ', C.CALLQ)], patch: { step: 'mcall', ...facts }, handover: null }
  }

  if (isNew) {
    if (ai.intent === 'question' && ai.answer) return onQuestion(c, ai, hello)
    // They already said what they want, so skip the questions they have answered.
    let o = null
    if (ai.intent === 'wants_architect') o = onPayload(c, 'B_ARCH')
    else if (ai.intent === 'wants_visit' && area && area !== 'other') o = go(c, 'm3', msg('M3', C.M3(area)), { area })
    else if (['project', 'has_plan', 'needs_design', 'wants_visit'].includes(ai.intent)) {
      o = area ? onArea(c, area, !!ai.city) : go(c, 'm1l', msg('M1L', C.M1L), ai.intent === 'wants_visit' ? { pending: 'm3' } : {})
    }
    if (o) return withFacts({ ...o, send: [...hello, ...[].concat(o.send)] }, facts)
    return go(c, 'm1', msg('M1', C.M1), facts)
  }

  switch (c.step) {
    case 'm1b':
      return go(c, 'm1l', msg('M1L', C.M1L), facts)
    case 'm1l':
      if (ai.area && ai.area !== 'none') return onArea(c, ai.area, !!ai.city)
      if (ai.city) return onArea(c, 'other', true)
      break
    case 'm3':
    case 'm3s':
      if (ai.intent !== 'question') {
        return collect(c, facts, VISIT_FIELDS, () => handover(c, 'visit_request', msg('M3B', C.M3B(c.area)), facts))
      }
      break
    case 'm4':
      if (ai.intent !== 'question') {
        return collect(c, facts, CALL_FIELDS, () => handover(c, 'architect_call', msg('M4A', C.M4A), facts))
      }
      break
    case 'mcall':
      if (ai.intent !== 'question') {
        return collect(c, facts, CALL_FIELDS, () => handover(c, 'call_request', msg('M4A', C.M4A), facts))
      }
      break
  }

  if (ai.intent === 'wants_visit') return withFacts(onVisit(c), facts)
  if (ai.intent === 'wants_architect') return withFacts(onPayload(c, 'B_ARCH'), facts)
  if (ai.intent === 'has_plan' && c.area) return withFacts(onPayload(c, 'C_PLAN'), facts)
  if (ai.intent === 'needs_design' && c.area) return withFacts(onPayload(c, 'C_DESIGN'), facts)
  if (ai.intent === 'project' && c.step === 'm1') return withFacts(area ? onArea(c, area, !!ai.city) : go(c, 'm1l', msg('M1L', C.M1L)), facts)
  if (ai.intent === 'question' && ai.answer) return withFacts(onQuestion(c, ai), facts)
  if (ai.intent === 'smalltalk') return withFacts(none(), facts)
  // Anything the script does not cover goes to a person rather than a guess.
  return handover(c, 'unclear', msg('M6', C.M6({ hasPhone, quote: false })), facts)
}

export function decide(contact, input) {
  const c = { sent: [], ...contact }
  if (c.status === 'human') return none()
  const out = input.kind === 'payload' ? onPayload(c, input.payload) : onText(c, input.ai)
  // Never repeat a line. ANSWER and HELLO are exempt (an answer differs each time).
  out.send = out.send.filter((m) => m.id === 'ANSWER' || !c.sent.includes(m.id))
  const ids = out.send.map((m) => m.id).filter((id) => id !== 'ANSWER')
  const base = out.patch.sent || c.sent
  if (ids.length) out.patch.sent = [...base, ...ids]
  out.alerts = out.alerts || []
  return out
}

// Booking details. A booking needs every field; missing ones are asked for once, and
// after that the chat goes to a person with what we have rather than asking again.
const VISIT_FIELDS = ['name', 'phone', 'email', 'address']
const CALL_FIELDS = ['name', 'phone']
const LABEL = { name: 'name', phone: 'mobile number', email: 'email', address: 'project address' }
export const validPhone = (s) => /^(\+?63|0)9\d{9}$/.test(String(s || '').replace(/[\s().-]/g, ''))
export const validEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim())

function collect(c, facts, fields, done) {
  const have = { ...c, ...facts }
  const missing = fields.filter((k) => !have[k])
  if (!missing.length || (c.sent || []).includes('MISSING')) return done()
  const words = missing.map((k) => LABEL[k])
  const list = words.length === 1 ? words[0] : words.slice(0, -1).join(', ') + ' and ' + words.at(-1)
  return { send: [msg('MISSING', C.MISSING(list))], patch: { ...facts }, handover: null }
}

// Goal alerts that do not stop the bot (Jumbo, 25 Dec 2026: a notification for each goal
// met). Each fires once per contact; the id is kept in sent so it never repeats.
function alertOnce(c, kind, out) {
  const id = 'ALERT:' + kind
  if ((c.sent || []).includes(id)) return out
  out.alerts = [...(out.alerts || []), kind]
  out.patch.sent = [...(out.patch.sent || c.sent || []), id]
  return out
}

function go(c, step, m, extra = {}) { return { send: [m], patch: { step, ...extra }, handover: null } }
function handover(c, reason, m, extra = {}) {
  return { send: [].concat(m), patch: { status: 'human', step: 'handed_over', ...extra }, handover: reason }
}
function none() { return { send: [], patch: {}, handover: null } }
function withFacts(out, facts) { out.patch = { ...facts, ...out.patch }; return out }
