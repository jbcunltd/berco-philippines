// Gates for the simple assistant: at most two messages, one question, nothing asked twice over.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as S from '../lib/bot/simple.js'
import { parseEvents, someoneElse, typing, typingTime } from '../lib/bot/messenger.js'

const ai = (o) => ({ kind: 'info', topic: 'none', space: '', place: '', layout: '', when: '', choice: '', name: '', phone: '', answered: false, answer: '', ...o })
function walk(turns, start = {}) {
  let c = { status: 'bot', sent: [], ...start }
  const said = []; const alerts = []
  for (const t of turns) {
    const out = S.decide(c, t)
    assert.ok(out.send.length <= 2, 'more than two messages')
    assert.ok(out.send.map((m) => m.text).join(' ').split('?').length <= 2, 'more than one question')
    said.push(out.send.map((m) => m.text)); alerts.push(...out.alerts)
    c = { ...c, ...out.patch }
  }
  return { c, said, alerts }
}

test('simple: Jumbo\'s own test chat, answer then one question', () => {
  const r = walk([ai({ kind: 'question', topic: 'price' }), ai({ space: 'Whole house', answered: true }), ai({ place: 'Laguna', answered: true }),
    ai({ layout: 'no', answered: true }), ai({ when: 'March', answered: true }), ai({ choice: 'call', answered: true }), ai({ name: 'Ana', phone: '09170000000', answered: true })])
  assert.deepEqual(r.said, [
    [`${S.HELLO} ${S.ANSWERS.price}`, S.ASK.space], [S.ACK.space, S.ASK.place], [S.ACK.place, S.ASK.layout],
    [S.ACK.layout_no, S.ASK.when], [S.ACK.when, S.ASK.choice], [S.ACK.choice_call, S.ASK.contact], S.END.call])
  assert.deepEqual(r.alerts, ['call_request'])
  assert.equal(r.c.phone, '09170000000')
})
test('simple: what they already said is not asked again', () => {
  const r = walk([ai({ space: 'Kitchen', place: 'Laguna', when: 'March' })])
  assert.equal(r.said[0][1], S.ASK.layout)
})
test('simple: a question in the middle is answered, then we ask again', () => {
  const r = walk([ai({ kind: 'smalltalk' }), ai({ kind: 'question', topic: 'timeline' })])
  assert.deepEqual(r.said, [[S.HELLO, S.ASK.start], [S.ANSWERS.timeline, S.ASK.space]])
})
test('simple: nothing is asked more than twice, and "not sure" moves on', () => {
  const q = ai({ kind: 'question', topic: 'materials' })
  const asks = walk(Array(14).fill(q)).said.flat().filter((t) => t.includes('?'))
  for (const t of new Set(asks)) assert.ok(asks.filter((x) => x === t).length <= 2, t)
  assert.equal(walk([ai({ answered: true })], { step: 'when', sent: ['space=a', 'place=b', 'layout=no', 'ASK:when'] }).said[0][1], S.ASK.choice)
})
test('simple: a photo counts as the layout; more photos get no reply', () => {
  const r = walk([null, null, null], { step: 'layout', sent: ['space=a', 'place=b', 'ASK:layout'] })
  assert.deepEqual(r.said, [[S.ACK.photo, S.ASK.when], [], []])
  assert.deepEqual(r.alerts, ['plan_received'])
})
test('simple: a person, a complaint and an old quotation reach the team', () => {
  assert.deepEqual(walk([ai({ kind: 'person' })]).said[0], [`${S.HELLO} ${S.ACK.person}`, S.ASK.person])
  for (const kind of ['complaint', 'existing_quote']) assert.equal(walk([ai({ kind })]).c.status, 'human')
})
test('simple: China only when asked again', () => {
  const r = walk([ai({ kind: 'question', topic: 'made_where' }), ai({ kind: 'question', topic: 'made_where' })])
  assert.doesNotMatch(r.said[0].join(), /China/); assert.match(r.said[1].join(), /China/)
})
test('simple: wording law', () => {
  for (const t of [S.HELLO, ...Object.values(S.ANSWERS), ...Object.values(S.ACK), ...Object.values(S.ASK), ...Object.values(S.END).flat(), ...Object.values(S.SOFT)]) {
    assert.doesNotMatch(t, /[—–!]|\p{Extended_Pictographic}|\bnice\b|₱|nationwide|\d+ years/iu, t)
  }
})
test('simple: goes quiet when someone else replied', () => {
  const now = Date.parse('2026-12-27T05:00:00Z'), P = 'PAGE'
  const m = (id, message, t = '2026-12-27T04:59:00+0000') => ({ from: { id }, message, created_time: t })
  assert.equal(someoneElse([m('U', 'hi'), m(P, 'Hello po, this is Tess'), m(P, 'Got it.')], ['Got it.'], P, now), true)
  assert.equal(someoneElse([m('U', 'hi'), m(P, 'Got it.'), m(P, 'Hello po')], ['Got it.'], P, now), false)
  assert.equal(someoneElse([m('U', 'hi'), m(P, 'old', '2026-12-20T04:59:00+0000')], [], P, now), false)
  const ev = parseEvents({ object: 'page', entry: [{ id: P, standby: [{ sender: { id: P }, recipient: { id: 'U' }, message: { mid: 'z', is_echo: true, app_id: 9 } }] }] }, { appId: '1', pageId: P })
  assert.deepEqual([ev[0].kind, ev[0].psid], ['human_echo', 'U'])
})

test('simple: someone from months ago is continued, not restarted', () => {
  const old = { step: null, status: 'bot', sent: [] }
  const hi = S.decide(old, ai({ kind: 'smalltalk', space: 'Kitchen', place: 'Laguna', stage: 'talking' }), { back: true })
  assert.deepEqual(hi.send.map((m) => m.text), [`${S.HELLO_AGAIN} ${S.RECAP('Kitchen', 'Laguna')}`, S.ASK.layout])
  const q = S.decide(old, ai({ kind: 'question', topic: 'warranty', stage: 'ordered' }), { back: true })
  assert.deepEqual(q.send.map((m) => m.text), [`${S.HELLO_AGAIN} ${S.ANSWERS.warranty}`, S.CONTINUE])
  assert.equal(q.patch.status, 'human'); assert.equal(q.handover, 'returning_client')
  const again = S.decide({ step: 'when', sent: ['space=Closet', 'place=Cebu', 'layout=no', 'ASK:when', 'ASK:when'] }, ai({ kind: 'smalltalk' }), { back: true })
  assert.equal(again.send[1].text, S.ASK.when)
})

test('simple: answering a different question does not skip the one we asked', () => {
  const r = walk([ai({ space: 'Closet', answered: true })], { step: 'place', sent: ['ASK:space', 'ASK:place'] })
  assert.equal(r.said[0][1], S.ASK.place)
})

test('simple: name, number and address only after they want a visit or a call', () => {
  const personal = [S.ASK.contact, S.ASK.phone, S.ASK.address]
  const asks = (r) => r.said.flat().filter((t) => personal.includes(t))
  const full = { step: 'choice', sent: ['space=a', 'place=b', 'layout=no', 'when=May', 'ASK:choice'] }
  const no = walk([ai({ choice: 'no', answered: true }), ai({ kind: 'question', topic: 'materials' })], full)
  assert.deepEqual(no.said[0], S.END.no); assert.deepEqual(asks(no), [])
  for (const t of [ai({ kind: 'complaint' }), ai({ kind: 'existing_quote' }), ai({ kind: 'person' }), ai({ kind: 'question', topic: 'price' })]) assert.deepEqual(asks(walk([t, t, t])), [])
  const visit = walk([ai({ choice: 'visit' }), ai({ name: 'Ana', phone: '09170000000', answered: true }), ai({ address: '1 Test St', answered: true })], { step: 'space', sent: ['ASK:space'] })
  assert.deepEqual(visit.said.map((s) => s[1]), [S.ASK.contact, S.ASK.address, S.ASK.space])
  assert.equal(visit.c.address, '1 Test St')
  const later = walk([ai({ choice: 'no', answered: true }), ai({ choice: 'call' }), ai({ phone: '09170000000', answered: true })], full)
  assert.deepEqual(later.said.slice(1), [[S.ACK.choice_call, S.ASK.contact], S.END.call])
  assert.deepEqual(later.alerts, ['info_complete', 'call_request'])
})

test('simple: a call request from someone who asked for a person, and no second visit offer', () => {
  const r = walk([ai({ kind: 'person', choice: 'call' })])
  assert.deepEqual(r.said[0], [`${S.HELLO} ${S.ACK.choice_call}`, S.ASK.contact])
  const v = walk([ai({ layout: 'no', answered: true })], { step: 'layout', phone: '09170000000', sent: ['choice=visit', 'address=x', 'space=a', 'ASK:layout'] })
  assert.deepEqual(v.said[0], [S.ACK.other, S.ASK.when])
})

test('simple: when they are not ready, one line and no question', () => {
  for (const kind of ['declined', 'later']) {
    const r = walk([ai({ kind }), ai({ kind }), ai({ kind: 'question', topic: 'materials' })], { step: 'when', sent: ['space=Kitchen', 'ASK:when'] })
    assert.deepEqual(r.said, [[S.SOFT[kind]], [S.END.no.join(' ')], [S.ANSWERS.materials]])
    assert.deepEqual(r.alerts, ['still_deciding'])
  }
})

test('simple: where are you located is followed by where is your project', () => {
  assert.deepEqual(walk([ai({ kind: 'question', topic: 'location' })]).said[0], [`${S.HELLO} ${S.ANSWERS.location}`, S.ASK.place])
})

test('simple: the greeting is short, and we are honest when asked if this is a bot', () => {
  assert.doesNotMatch(S.HELLO + S.HELLO_AGAIN, /automated|assistant/i)
  assert.match(walk([ai({ kind: 'question', topic: 'are_you_bot' })]).said[0][0], /automated/)
})

test('simple: "hm" always means how much', () => {
  for (const t of ['Hm', 'hm?', 'Hm are your cabinets', 'HM po kitchen', 'closet hm', 'mgkno po', 'tagpila']) {
    for (const g of [ai({ kind: 'question', topic: 'custom' }), ai({ kind: 'smalltalk' }), ai({})]) assert.equal(S.fixPrice(t, g).topic, 'price', t)
  }
  for (const t of ['Hmm ok', 'hmm', 'ahm wait']) assert.equal(S.fixPrice(t, ai({ kind: 'smalltalk' })).topic, 'none', t)
  assert.equal(S.fixPrice('hm is the site visit', ai({ kind: 'question', topic: 'visit_fee' })).topic, 'visit_fee')
  assert.deepEqual(S.decide({ step: 'done', status: 'bot', sent: ['choice=call'] }, S.fixPrice('Hm', ai({ kind: 'smalltalk' }))).send.map((m) => m.text), [S.ANSWERS.price])
})
test('simple: the time they give for the call is kept', () => {
  const r = walk([ai({ choice: 'call', call_time: 'tomorrow', answered: true }), ai({ phone: '09170000000', answered: true })], { step: 'choice', sent: ['space=a', 'place=b', 'layout=no', 'when=May', 'ASK:choice'] })
  assert.deepEqual(r.said, [[S.ACK.call_time, S.ASK.contact], S.END.call_time])
  assert.equal(S.details(r.c).call_time, 'tomorrow')
})

test('simple: typing dots are sent, and a failure never stops a reply', async () => {
  const real = globalThis.fetch; const bodies = []
  try {
    globalThis.fetch = async (_, o) => { bodies.push(JSON.parse(o.body)); return { ok: true } }
    await typing('U'); await typing('U', false)
    assert.deepEqual(bodies.map((b) => b.sender_action), ['typing_on', 'typing_off'])
    globalThis.fetch = async () => { throw new Error('down') }
    await typing('U')
  } finally { globalThis.fetch = real }
  assert.ok(typingTime('ok') < typingTime('a'.repeat(60)) && typingTime('a'.repeat(900)) === 3_500)
})
