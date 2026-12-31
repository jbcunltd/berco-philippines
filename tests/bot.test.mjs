// Gates for the Messenger assistant. Run: npm test (CI fails on any fail OR skip).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import * as C from '../lib/bot/copy.js'
import { decide } from '../lib/bot/flow.js'
import { safeAnswer, SYSTEM } from '../lib/bot/claude.js'
import { validSignature, parseEvents, toSendBody, BOT_TAG } from '../lib/bot/messenger.js'
import { botState, inTestScope } from '../lib/bot/config.js'

const AREAS = [...Object.keys(C.AREAS), 'cebu_island']
const ALL = () => {
  const out = [{ text: C.HELLO_CALM }, C.M1, C.M1B, C.M1L, C.M1C, C.M4, C.M4A, C.MISSING('email and project address'), C.M5, C.ASK, { text: C.HELLO }, C.M6O(true), C.M6O(false)]
  for (const a of AREAS) out.push(C.M2D(a), C.M2P(a), C.M3(a), C.M3B(a))
  for (const p of [true, false]) out.push(C.M3S(p))
  for (const hasPhone of [true, false]) for (const quote of [true, false]) out.push(C.M6({ hasPhone, quote }))
  for (const hasName of [true, false]) for (const hasPhone of [true, false]) out.push(C.M6C({ hasName, hasPhone }))
  return out
}
const ai = (o) => ({ intent: 'other', area: 'none', city: '', name: '', phone: '', answer: '', ...o })
const tap = (payload) => ({ kind: 'payload', payload })
const say = (o) => ({ kind: 'text', text: 'x', ai: ai(o) })
// Walks a conversation, applying each patch like the database would.
function walk(steps, start = {}) {
  let c = { status: 'bot', sent: [], ...start }
  const log = []
  for (const s of steps) {
    const out = decide(c, s)
    log.push(out)
    c = { ...c, ...out.patch }
  }
  return { c, log, ids: log.flatMap((o) => o.send.map((m) => m.id)), texts: log.flatMap((o) => o.send.map((m) => m.text)) }
}

test('copy: Messenger limits and brand law on every variant', () => {
  const all = ALL()
  assert.ok(all.length >= 50)
  for (const m of all) {
    assert.ok(m.text.length <= 640, m.text)
    assert.ok(!/[—–]/.test(m.text), 'em-dash: ' + m.text)
    for (const p of m.text.match(/₱\d{1,3}(?:,\d{3})*/g) || []) assert.ok(['₱1,000', '₱1,500', '₱2,500'].includes(p), p)
    assert.ok(!/discount|warranty|china|factory/i.test(m.text), m.text)
    if (m.quick) {
      assert.ok(m.quick.length <= 13)
      for (const q of m.quick) assert.ok(q.title.length <= 20, q.title)
    }
  }
})

test('copy: the fee comes last, in the same message that offers the visit', () => {
  for (const a of AREAS) for (const m of [C.M2D(a), C.M2P(a)]) {
    assert.match(m.text, /Would you like to book one\?$/)
    assert.ok(m.quick.some((q) => q.payload === 'B_VISIT'))
  }
  assert.match(C.M2D('metro_manila').text, /₱1,000 in Metro Manila, taken off your order/)
  assert.match(C.M2D('cebu_core').text, /₱1,000 in Cebu City and Mandaue/)
  assert.match(C.M2D('cebu_other').text, /₱1,500 to ₱2,500/)
  for (const a of ['near_metro_manila', 'davao', 'cdo', 'cebu_island']) assert.doesNotMatch(C.M2D(a).text, /₱/)
})

test('copy: the bot says it is automated in its first message', () => {
  assert.match(C.M1.text, /automated assistant/)
  assert.match(C.HELLO, /automated assistant/)
})

test('flow: design path, Metro Manila, through to booking hands over', () => {
  const r = walk([tap('GET_STARTED'), tap('P_KITCHEN'), tap('A_METRO_MANILA'), tap('C_DESIGN'), tap('B_VISIT'), say({ intent: 'details', name: 'Ana', phone: '0917 000 0000', email: 'ana@example.com', address: '12 Mabini St, Makati' })])
  assert.deepEqual(r.ids, ['M1', 'M1L', 'M1C', 'M2D', 'M3S', 'M3B'])
  assert.equal(r.c.status, 'human')
  assert.equal(r.log.at(-1).handover, 'visit_request')
  assert.equal(r.c.phone, '0917 000 0000')
  assert.equal(r.c.email, 'ana@example.com')
  assert.equal(r.c.address, '12 Mabini St, Makati')
  assert.match(r.texts[5], /confirm your visit with you by call or message\.$/)
})

test('flow: plan path asks for a photo of the plan', () => {
  const r = walk([tap('P_CLOSET'), tap('A_CEBU_CORE'), tap('C_PLAN'), tap('B_VISIT')], { step: 'm1' })
  assert.deepEqual(r.ids, ['M1L', 'M1C', 'M2P', 'M3S'])
  assert.match(r.texts[3], /photo of your plan/)
})

test('flow: other Cebu area gets the range and the confirm-first thank-you', () => {
  const r = walk([tap('P_KITCHEN'), tap('A_CEBU_OTHER'), tap('C_DESIGN'), tap('B_VISIT'), say({ intent: 'details' }), say({ intent: 'details' })], { step: 'm1' })
  assert.match(r.texts[2], /₱1,500 to ₱2,500/)
  assert.match(r.texts[4], /name, mobile number, email and project address/)
  assert.match(r.texts[5], /send you the visit fee for your address by call or message/)
})

test('flow: Other area hands over with M6o; a typed city skips the city question', () => {
  const a = walk([tap('A_OTHER')], { step: 'm1l' })
  assert.deepEqual(a.ids, ['M6O'])
  assert.match(a.texts[0], /Which city or town/)
  assert.equal(a.c.status, 'human')
  const b = walk([say({ area: 'other', city: 'Iloilo' })], { step: 'm1l' })
  assert.match(b.texts[0], /photo or plan of the space/)
})

test('flow: typed island town takes the confirm-first line', () => {
  const r = walk([say({ area: 'cebu_island', city: 'Bantayan' }), tap('C_DESIGN')], { step: 'm1l' })
  assert.deepEqual(r.ids, ['M1C', 'M2D'])
  assert.doesNotMatch(r.texts[1], /₱/)
})

test('flow: a question is answered once with M5, never M5 twice', () => {
  const r = walk([say({ intent: 'question', answer: 'Yes, we make vanities.' }), say({ intent: 'question', answer: 'It takes 45 to 90 days, depending on the project.' })], { step: 'm1c' })
  assert.deepEqual(r.ids, ['ANSWER', 'M5', 'ANSWER'])
})

test('flow: book from M5 with no area asks the area, then sends M3', () => {
  const r = walk([say({ intent: 'question', answer: 'We make closets.' }), tap('B_VISIT'), tap('A_DAVAO')], { step: 'm1' })
  assert.deepEqual(r.ids, ['ANSWER', 'M5', 'M1L', 'M3'])
  assert.match(r.texts[3], /We'll confirm the site visit fee for your area before we book/)
})

test('flow: existing clients go to a person, never a visit pitch', () => {
  const q = walk([tap('P_QUOTE')], { step: 'm1' })
  assert.deepEqual(q.ids, ['M6'])
  assert.match(q.texts[0], /mobile number/)
  const q2 = walk([tap('P_QUOTE')], { step: 'm1', phone: '0917' })
  assert.match(q2.texts[0], /What name is on your quote\?/)
  const first = walk([say({ intent: 'complaint' })])
  assert.deepEqual(first.ids, ['HELLO', 'M6C'])
  assert.match(first.texts[1], /name and mobile number/)
  assert.doesNotMatch(first.texts[0], /!/)
  assert.equal(first.c.status, 'human')
  for (const t of first.texts) assert.doesNotMatch(t, /site visit/)
})

test('flow: once a person has the chat, the bot is silent', () => {
  for (const s of [tap('P_KITCHEN'), say({ intent: 'question', answer: 'Yes.' }), say({ intent: 'complaint' })]) {
    assert.deepEqual(decide({ status: 'human', step: 'm2' }, s).send, [])
  }
})

test('flow: architect consultation is phone only: name and mobile, then a person', () => {
  const ok = walk([tap('B_ARCH'), say({ intent: 'details', name: 'Ben', phone: '+63 917 123 4567' })], { step: 'm2', area: 'metro_manila' })
  assert.deepEqual(ok.ids, ['M4', 'M4A'])
  assert.equal(ok.log.at(-1).handover, 'architect_call')
  assert.equal(ok.c.name, 'Ben')
  const partial = walk([tap('B_ARCH'), say({ intent: 'details', name: 'Ben' }), say({ intent: 'details', phone: '09171234567' })], { step: 'm2' })
  assert.deepEqual(partial.ids, ['M4', 'MISSING', 'M4A'])
  assert.match(partial.texts[1], /^Can you also send your mobile number\?$/)
  // An old Chat here button in a chat now leads to the phone consultation.
  assert.deepEqual(walk([tap('R_CHAT')], { step: 'm4' }).ids, ['M4'])
})

test('flow: a bad mobile or email counts as missing, asked once only', () => {
  const r = walk([tap('B_VISIT'), say({ intent: 'details', name: 'Cy', phone: '12345', email: 'cy@', address: 'Lot 4 Banilad, Cebu City' }), say({ intent: 'details' })], { step: 'm2', area: 'cebu_core' })
  assert.deepEqual(r.ids, ['M3S', 'MISSING', 'M3B'])
  assert.match(r.texts[1], /mobile number and email/)
  assert.equal(r.c.status, 'human')
})

test('flow: a design request raises one alert and the bot carries on to the visit', () => {
  const r = walk([tap('C_DESIGN'), tap('C_DESIGN')], { step: 'm1c', area: 'cebu_core' })
  assert.deepEqual(r.log[0].alerts, ['design_request'])
  assert.deepEqual(r.log[1].alerts, [])
  assert.notEqual(r.c.status, 'human')
  assert.ok(r.c.sent.includes('ALERT:design_request'))
})

test('alert: booking subjects name the client and area', async () => {
  const { buildAlert } = await import('../lib/bot/notify.js')
  assert.equal(buildAlert({ reason: 'visit_request', contact: { name: 'Ana', area: 'cebu_core' } }).subject, '🔔 SITE VISIT: Ana. Number not given yet')
  assert.equal(buildAlert({ reason: 'architect_call', contact: { name: 'Ben' } }).subject, '🔔 ARCHITECT CONSULTATION: Ben. Number not given yet')
  assert.equal(buildAlert({ reason: 'plan_received', contact: { name: 'Ana', area: 'metro_manila' } }).subject, 'Plan or photo received: Ana, Metro Manila')
  assert.equal(buildAlert({ reason: 'design_request', contact: {} }).subject, 'Design request (site visit still needed): no name given, area not given')
  assert.equal(buildAlert({ reason: 'design_request', contact: { area: 'metro_manila' }, fbName: 'Jumbo Climaco' }).subject, 'Design request (site visit still needed): Jumbo Climaco, Metro Manila')
})

test('flow: unclear text goes to a person; smalltalk gets nothing', () => {
  assert.equal(walk([say({ intent: 'other' })], { step: 'm2' }).log[0].handover, 'unclear')
  assert.deepEqual(walk([say({ intent: 'smalltalk' })], { step: 'm2' }).ids, [])
})

test('flow: a line is never sent twice', () => {
  const r = walk([tap('P_KITCHEN'), tap('P_KITCHEN')], { step: 'm1' })
  assert.deepEqual(r.ids, ['M1L'])
})

test('claude: answer guard', () => {
  assert.ok(safeAnswer('A site visit is ₱1,000 in Metro Manila, taken off your order.'))
  assert.ok(safeAnswer('You can call us on 0917 800 0730.'))
  assert.ok(safeAnswer('It is ₱1,500 to ₱2,500, depending on the distance.'))
  assert.ok(safeAnswer('It takes 45 to 90 days from design approval and down payment.'))
  for (const bad of ['P45,000 for a kitchen.', 'About 50k.', 'Around 1000 for the visit.', 'Sure! We make closets.',
    'Great question, yes.', 'We offer comprehensive service.', 'Want to book a visit?', 'It costs ₱45,000.', 'About 50,000 pesos.', 'We can give a 10% discount.', 'Call 0918 123 4567.',
    'Made in China.', 'Yes — we do.', 'x'.repeat(400), '']) assert.equal(safeAnswer(bad), false, bad)
  assert.ok(!/[—–]/.test(SYSTEM))
  assert.ok(SYSTEM.length > 2000, 'system prompt must stay over the 512-token cache minimum')
})

test('messenger: signature check over the raw body', () => {
  const raw = '{"object":"page"}'
  const sig = 'sha256=' + createHmac('sha256', 's3cret').update(raw).digest('hex')
  assert.ok(validSignature(raw, sig, 's3cret'))
  assert.ok(!validSignature(raw + ' ', sig, 's3cret'))
  assert.ok(!validSignature(raw, sig, 'other'))
  assert.ok(!validSignature(raw, null, 's3cret'))
  assert.ok(!validSignature(raw, sig, ''))
})

test('messenger: our echoes are ignored, anyone else typing hands over', () => {
  const body = { object: 'page', entry: [{
    id: 'PAGE',
    messaging: [
      { sender: { id: 'PAGE' }, recipient: { id: 'U1' }, message: { mid: 'a', is_echo: true, app_id: 111, text: 'hi' } },
      { sender: { id: 'PAGE' }, recipient: { id: 'U1' }, message: { mid: 'b', is_echo: true, app_id: 263902037430900, text: 'hello po' } },
      { sender: { id: 'PAGE' }, recipient: { id: 'U1' }, message: { mid: 'c', is_echo: true, metadata: BOT_TAG } },
      { sender: { id: 'U2' }, recipient: { id: 'PAGE' }, message: { mid: 'd', text: 'magkano?' } },
      { sender: { id: 'U2' }, recipient: { id: 'PAGE' }, message: { mid: 'e', text: 'Kitchen', quick_reply: { payload: 'P_KITCHEN' } } },
      { sender: { id: 'U2' }, recipient: { id: 'PAGE' }, message: { mid: 'f', attachments: [{ type: 'image' }] } },
    ],
    standby: [{ sender: { id: 'U3' }, message: { mid: 'g', text: 'x' } }],
  }] }
  const ev = parseEvents(body, { appId: '111', pageId: 'PAGE' })
  const by = Object.fromEntries(ev.map((e) => [e.mid, e]))
  assert.equal(by.a.kind, 'skip')
  assert.equal(by.b.kind, 'human_echo')
  assert.equal(by.b.psid, 'U1')
  assert.equal(by.c.kind, 'skip')
  assert.equal(by.d.kind, 'text')
  assert.equal(by.e.payload, 'P_KITCHEN')
  assert.equal(by.f.kind, 'attachment')
  assert.equal(by.g.kind, 'skip')
  assert.deepEqual(parseEvents({ object: 'instagram' }, {}), [])
})

test('messenger: messages to other JBC Pages are ignored', () => {
  const body = { object: 'page', entry: [
    { id: 'SKYBASS', messaging: [{ sender: { id: 'U9' }, recipient: { id: 'SKYBASS' }, message: { mid: 'x', text: 'awning price?' } }] },
    { id: 'PAGE', messaging: [{ sender: { id: 'U2' }, recipient: { id: 'PAGE' }, message: { mid: 'y', text: 'kitchen' } }] },
  ] }
  const ev = parseEvents(body, { appId: '111', pageId: 'PAGE' })
  assert.deepEqual(ev.map((e) => e.mid), ['y'])
})

test('messenger: send body carries quick replies and our tag', () => {
  const b = toSendBody('U1', C.M1L)
  assert.equal(b.message.metadata, BOT_TAG)
  assert.equal(b.message.quick_replies.length, 7)
  assert.equal(b.messaging_type, 'RESPONSE')
})

test('config: off unless switched on with every credential', () => {
  assert.equal(botState({}), 'off')
  assert.equal(botState({ BOT_ENABLED: 'true' }), 'off')
  assert.equal(botState({ BOT_ENABLED: 'on' }), 'missing_env')
  const full = { BOT_ENABLED: 'on', META_APP_ID: 1, META_APP_SECRET: 1, MESSENGER_VERIFY_TOKEN: 1, MESSENGER_PAGE_TOKEN: 1, META_PAGE_ID: 1, BERCO_BOT_DB_URL: 1, ANTHROPIC_API_KEY: 1 }
  assert.equal(botState(full), 'on')
  assert.ok(!inTestScope('A', {})) // empty means nobody since launch, 27 Dec 2026
  assert.ok(inTestScope('A', { BOT_TEST_PSIDS: 'A, B' }))
  assert.ok(!inTestScope('C', { BOT_TEST_PSIDS: 'A,B' }))
})

test('security: shipped bot code has no console.log, no sampling params, no raw HTML', () => {
  const files = [...readdirSync('lib/bot').map((f) => 'lib/bot/' + f), 'app/api/messenger/route.js']
  assert.ok(files.length >= 8)
  for (const f of files) {
    const s = readFileSync(f, 'utf8')
    assert.ok(!/console\.log/.test(s), f)
    assert.ok(!/temperature|top_p|top_k|budget_tokens/.test(s), f)
    assert.ok(!/dangerouslySetInnerHTML/.test(s), f)
    assert.ok(!/sk-ant-|EAA[A-Za-z0-9]{20}/.test(s), 'secret-like string in ' + f)
  }
  const route = readFileSync('app/api/messenger/route.js', 'utf8')
  const exported = [...route.matchAll(/^export (?:async )?(?:const|function) (\w+)/gm)].map((m) => m[1]).sort()
  assert.deepEqual(exported, ['GET', 'POST', 'dynamic', 'maxDuration', 'runtime'])
  assert.match(route, /validSignature\(raw,/)
})

test('copy: the closing lines before a person takes over ask nothing', () => {
  for (const a of AREAS) assert.doesNotMatch(C.M3B(a).text, /\?/)
  assert.doesNotMatch(C.M4A.text, /\?/)
})

test('flow: a call request books name and mobile, then a person', () => {
  const tapd = walk([tap('B_CALL'), say({ intent: 'details', name: 'Dee', phone: '09171234567' })], { step: 'm2', area: 'metro_manila' })
  assert.deepEqual(tapd.ids, ['CALLQ', 'M4A'])
  assert.equal(tapd.log.at(-1).handover, 'call_request')
  // Asking for a person, a price or a date leads to the same booking, not a dead end.
  const asked = walk([say({ intent: 'human_needed' }), say({ intent: 'details', name: 'Dee' }), say({ intent: 'details', phone: '09171234567' })], { step: 'm1c' })
  assert.deepEqual(asked.ids, ['CALLQ', 'MISSING', 'M4A'])
  assert.equal(asked.c.status, 'human')
})

test('flow: a first message that names the project skips "what are you planning"', () => {
  const r = walk([say({ intent: 'project' })])
  assert.deepEqual(r.ids, ['HELLO', 'M1L'])
  assert.equal(r.c.step, 'm1l')
})

test('writer: the checker blocks what the assistant may never say', async () => {
  process.env.BOT_NEVER_SAY = 'acme kitchens, acmé'
  const { safeReply, writes, ANSWER_ONLY } = await import('../lib/bot/write.js')
  const fee = C.M2D('metro_manila').text
  const good = 'No problem, we can design it for you. We visit and measure, then you get your first 3D design and your quote within 7 working days. Price ranges are at bercohome.com/prices. A site visit is ₱1,000 in Metro Manila, taken off your order. Would you like to book one?'
  assert.equal(safeReply(good, { script: fee }), null)
  const bad = {
    supplier: 'They are made by Acme Kitchens. Would you like to book one?',
    price: 'A kitchen like that is ₱350,000. Would you like to book one?',
    number: 'Most kitchens run about 350k. Would you like to book one?',
    years: 'You get a 10 year warranty. Would you like to book one?',
    date: 'We can install it by March. Would you like to book one?',
    china_too_early: 'They are made in China. Would you like to book one?',
    dash: 'We design it — you approve it. Would you like to book one?',
    banned_word: 'We offer a discount this month. Would you like to book one?',
    link: 'See www.example.com for more. Would you like to book one?',
    two_questions: 'Is it a kitchen? Would you like to book one?',
    closing_question: 'We can design it for you.',
  }
  for (const [why, text] of Object.entries(bad)) assert.equal(safeReply(text, { script: 'Would you like to book one?' }), why, text)
  assert.equal(safeReply('Other number 0917 123 4567. Shall we book?', { script: 'x?' }), 'number')
  // The fee must be there, exact, and last.
  assert.equal(safeReply('We can design it. See bercohome.com/prices. Would you like to book a visit?', { script: fee }), 'fee_missing')
  assert.equal(safeReply('A site visit is ₱1,000 in Metro Manila, taken off your order. We visit and measure. Then you get a 3D design. See bercohome.com/prices. Would you like to book one?', { script: fee }), 'fee_not_last')
  assert.equal(safeReply('A site visit is ₱1,000. Shall we book?', { script: 'Shall we book?' }), 'fee_not_in_script')
  // China only after "overseas" has been said.
  assert.equal(safeReply('They are made by our manufacturing partner in China, on German machinery.', { script: ANSWER_ONLY, said: 'We make your cabinets overseas.' }), null)
  // Only a question turn is written; booking and handover lines stay fixed.
  assert.equal(writes({ handover: 'visit_request', send: [{ id: 'M3B', text: 'x' }] }), false)
  assert.equal(writes({ handover: null, send: [{ id: 'M2D', text: 'x' }] }), false)
  assert.equal(writes({ handover: null, send: [{ id: 'ANSWER', text: 'a' }, { id: 'M5', ...C.M5 }] }), true)
})

test('writer: every scripted line passes its own checker, and the fact sheet never names the supplier', async () => {
  const { safeReply } = await import('../lib/bot/write.js')
  const { FACTS } = await import('../lib/bot/facts.js')
  for (const a of AREAS) {
    // (M2P and M3S open with Great and Sure, which the writer may not; they are sent as scripted.)
    for (const m of [C.M2D(a), C.M3(a), C.M1C, C.M1L, C.M4, C.CALLQ, C.M5]) {
      assert.equal(safeReply(m.text, { script: m.text }), null, m.text)
    }
  }
  // No company named on the fact sheet beyond Berco, JBC and the hardware brands.
  assert.doesNotMatch(FACTS.replace(/Berco|JBC UNLTD CORP|Blum|Hettich|Kesseböhmer|Peka/g, ''), /\b(Co\.|Inc|Ltd|Corp|Group)\b/)
  assert.doesNotMatch(FACTS, /[—–]/)
})

test('flow: a first message that already gives the area or the goal skips what it answered', () => {
  const a = walk([say({ intent: 'project', area: 'metro_manila', city: 'Makati' })])
  assert.deepEqual(a.ids, ['HELLO', 'M1C'])
  assert.equal(a.c.area, 'metro_manila')
  assert.deepEqual(walk([say({ intent: 'wants_architect' })]).ids, ['HELLO', 'M4'])
  const v = walk([say({ intent: 'wants_visit', area: 'cebu_core', city: 'Cebu City' })])
  assert.deepEqual(v.ids, ['HELLO', 'M3'])
  assert.equal(v.c.step, 'm3')
  const far = walk([say({ intent: 'project', area: 'other', city: 'Tuguegarao' })])
  assert.equal(far.log.at(-1).handover, 'other_area')
  // "no plan yet" after the area is known goes to the design path from any step.
  assert.deepEqual(walk([say({ intent: 'needs_design' })], { step: 'm5', area: 'metro_manila' }).ids, ['M2D'])
})

test('writer: English only, no hint of finished projects', async () => {
  const { safeReply } = await import('../lib/bot/write.js')
  assert.equal(safeReply('Salamat po. Hindi kami nagbibigay ng presyo sa chat.', { script: 'x' }), 'not_english')
  assert.equal(safeReply('Our team can show you more of our work during a visit.', { script: 'x' }), 'implied_projects')
  assert.equal(safeReply('The pictures are sample designs, not finished projects.', { script: 'x' }), null)
  assert.equal(safeReply('For awnings there is Skybass, a sister brand.', { script: 'x' }), 'banned_word')
})

test('writer: fee only with the visit offer, one first step, no repeated tail', async () => {
  const { safeReply } = await import('../lib/bot/write.js')
  const q = 'Would you like us to visit and measure, or talk to our architect first?'
  assert.equal(safeReply(`Yes, we serve Davao, though the site visit fee there is discussed case by case. ${q}`, { script: q, asked: 'Do you serve Davao?' }), 'fee_not_in_script')
  assert.equal(safeReply(`The site visit fee there is discussed case by case. ${q}`, { script: q, asked: 'how much is the visit in Davao?' }), null)
  assert.equal(safeReply('Our process starts with a site visit where we measure your space.', { script: 'x' }), 'step_order')
  assert.equal(safeReply('Our team can confirm that, so we will confirm that for you here.', { script: 'x' }), 'repeats_itself')
})
