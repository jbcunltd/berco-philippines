// Gates for the simple assistant: at most two messages, one question, nothing asked twice over.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inTestScope, isTester } from '../lib/bot/config.js'
import { buildAlert } from '../lib/bot/notify.js'
import * as S from '../lib/bot/simple.js'
import { away, awayText } from '../lib/bot/away.js'
import { BACK_AT, asksAway, awayFact } from '../lib/bot/holiday.js'
import { parseEvents, toManyChatBody, whoAnswered, teamWasHere, isWaiting, isNoise, typing, typingTime, pickSubscriber, missed } from '../lib/bot/messenger.js'

const ai = (o) => ({ kind: 'info', topic: 'none', space: '', place: '', layout: '', when: '', choice: '', name: '', phone: '', answered: false, answer: '', ...o })
function walk(turns, start = {}) {
  let c = { status: 'bot', sent: [], ...start }
  const said = []; const alerts = []
  for (const t of turns) {
    const out = S.decide(c, t)
    assert.ok(out.send.length <= (out.patch.step === 'done' ? 3 : 2), 'too many messages')
    assert.ok(out.send.map((m) => m.text).join(' ').split('?').length <= 2, 'more than one question')
    said.push(out.send.map((m) => m.text)); alerts.push(...out.alerts)
    c = { ...c, ...out.patch }
  }
  return { c, said, alerts }
}

test('simple: one question, then the site visit, then the free call if they say no, then we stop', () => {
  const r = walk([ai({ kind: 'question', topic: 'materials' }), ai({ space: 'Kitchen', place: 'Quezon City', answered: true }), ai({ choice: 'no', answered: true }), ai({ choice: 'call', answered: true }), ai({ name: 'Ana', phone: '09170000000', answered: true })])
  assert.deepEqual(r.said, [
    [`${S.HELLO} ${S.ANSWERS.materials}`, S.ASK.place],
    [`Kitchen in Quezon City. ${S.OFFER_VISIT}`, S.ASK.visit], ['No problem.', S.ASK.layout],
    ['Sure.', S.ASK.phone], [S.END.call[0], S.ASK.call_time]])
  assert.deepEqual(r.alerts, ['call_request', 'call_request_ready'])
  assert.equal(r.c.phone, '09170000000'); assert.equal(r.c.step, 'call_time')
})
test('simple: a no to the call ends with the site visit link and no more questions', () => {
  const r = walk([ai({ choice: 'no', answered: true }), ai({ kind: 'question', topic: 'materials' }), ai({ build: 'new', answered: true })], { step: 'choice', sent: ['space=a', 'place=b', 'ASK:choice'] })
  assert.deepEqual(r.said, [S.END.no, [S.ANSWERS.materials], [S.ACK.build]])
  assert.deepEqual(walk([ai({ choice: 'no', answered: true })], { step: 'choice', sent: ['ASK:choice'] }).said[0], S.END.no)
})
test('simple: a chat from the old long list goes on to the offer', () => {
  for (const [step, a] of [['photos', { photos: 'no' }], ['layout', { layout: 'yes' }], ['build', { build: 'renovation' }], ['design', {}], ['budget', {}]]) {
    const r = walk([ai({ ...a, answered: true })], { step, sent: ['space=Kitchen', 'place=b', 'ASK:' + step] })
    assert.ok(r.said[0].at(-1).endsWith(step === 'layout' ? S.ASK.choice : S.ASK.visit), step); assert.ok(r.said[0].join(' ').includes(step === 'layout' ? S.OFFER('Kitchen') : step === 'budget' ? S.OFFER_VISIT_PRICE : S.OFFER_VISIT), step)
  }
})
test('simple: someone asking for a survey, a quotation or how to order gets the offer at once', () => {
  for (const topic of ['visit_fee']) {
    const r = walk([ai({ kind: 'question', topic })])
    assert.deepEqual(r.said[0], [`${S.HELLO} ${S.ANSWERS[topic]}`, `${S.OFFER_VISIT} ${S.ASK.visit}`], topic)
  }
  assert.equal(S.OFFER('A drawer organiser'), 'Our architect can call you for free to talk about your project.')
})
test('simple: a price question gets the price ranges, then the plan, then a site visit', () => {
  const start = { step: 'place', sent: ['space=Kitchen', 'ASK:space', 'ASK:place'] }
  const q = (topic, o = {}) => ai({ kind: 'question', topic, ...o })
  for (const topic of ['own_price', 'price']) { // Genelle, 28 Dec 2026: "Alabang. May i know the estimate amount?"
    const r = walk([q(topic, { place: 'Alabang', answered: true, topic2: 'price' }), ai({ layout: 'no', answered: true }), ai({ choice: 'visit', answered: true })], start)
    assert.deepEqual(r.said, [[S.ANSWERS.price, S.ASK.layout], [`Kitchen in Alabang. ${S.OFFER_VISIT_PRICE}`, S.ASK.visit], ['Sure. The site visit in Muntinlupa is ₱1,000, deducted from your order. You can book here: https://bercohome.com/site-visit', S.ASK.contact]], topic)
    assert.deepEqual(r.alerts, ['visit_request'])
  }
  const yes = walk([q('own_price', { place: 'Alabang' }), ai({ layout: 'yes', answered: true })], start)
  assert.deepEqual(yes.said[1], [`${S.ACK.layout_yes} ${S.OFFER('Kitchen')}`, S.ASK.choice])
  const twice = walk([q('own_price', { place: 'Alabang' }), q('price')], start)
  assert.equal(twice.said[1][0], S.ANSWERS.own_price); assert.ok(twice.said[1][1].endsWith(S.ASK.visit))
  assert.deepEqual(walk([q('price')]).said[0], [`${S.HELLO} ${S.ANSWERS.price}`, S.ASK.place])
  assert.deepEqual(walk([q('own_price')], { step: 'choice', sent: ['space=a', 'place=b', 'link:price', 'ASK:choice', 'offer=visit'] }).said[0], [S.ANSWERS.own_price, S.ASK.visit]) // never the plan twice in one reply
  assert.ok(walk([q('own_price')], { step: 'choice', sent: ['space=a', 'place=b', 'photos=file sent'] }).said[0][1].endsWith(S.ASK.choice))
  assert.deepEqual(walk([ai({ choice: 'no', answered: true })], { step: 'choice', sent: ['space=a', 'place=b', 'layout=no', 'ASK:layout', 'ASK:choice'] }).said[0], S.END.no)
})
test('simple: "do you plan and install?" gets a yes, then the next question', () => {
  const r = walk([ai({ kind: 'question', topic: 'services', space: 'Corner pull-out', answered: true }), ai({ place: 'Pasig', answered: true })], { step: 'space', sent: ['ASK:space'] })
  assert.deepEqual(r.said[0], ['Yes, we do.', S.ASK.place])
  assert.ok(r.said[1][0].includes(S.OFFER_VISIT))
})
test('simple: a question stopped before sending can still be asked', () => {
  assert.deepEqual(S.unsent(['ASK:space', 'space=a', 'ASK:place'], [{ id: 'ASK:place', text: 'x' }]), ['ASK:space', 'space=a'])
  assert.deepEqual(S.unsent(['ASK:space'], [{ id: 'END', text: 'x' }]), ['ASK:space'])
})
test('simple: every call asks for the number, twice at most (Jumbo, 30 Dec 2026)', () => {
  const at = (step, more = []) => ({ step, sent: ['space=Kitchen', 'ASK:choice', ...more] })
  for (const t of [ai({ choice: 'call', answered: true }), ai({ kind: 'person', choice: 'call' }), ai({ choice: 'consult' })]) { // Maria, 28 Dec 2026
    const r = walk([t, ai({ choice: 'call' })], at('choice'))
    assert.deepEqual(r.said, [['Sure.', S.ASK.phone], ['Sure.', S.ASK.phone]]); assert.equal(r.alerts.filter((k) => k === 'call_request').length, 1)
    assert.equal(r.c.step, 'contact')
  }
  assert.deepEqual(walk([ai({ kind: 'question', topic: 'timeline' })], at('contact', ['choice=call', 'ASK:contact'])).said[0], [S.TIMELINE(['space=Kitchen']), S.ASK.phone])
  // They would rather not give it: we call in this chat, and stop asking.
  assert.deepEqual(walk([ai({ answered: true })], at('contact', ['choice=call', 'ASK:contact'])).said[0], [S.CALL_HERE, S.ASK.call_time])
  assert.deepEqual(walk([ai({ kind: 'question', topic: 'consultation', choice: 'consult' })], at('choice')).said[0], [S.ANSWERS.consultation, S.ASK.phone])
  assert.equal(buildAlert({ reason: 'call_request', contact: { sent: ['space=Kitchen'], address: 'Pasig' }, fbName: 'Ana' }).subject, '🔔 CALL REQUEST: Ana, Kitchen, Pasig. Please call in Messenger')
})
test('simple: a good time to call is asked once and goes in the call request email', () => {
  const r = walk([ai({ choice: 'call', answered: true }), ai({ call_time: 'tomorrow 3 pm', answered: true })], { step: 'choice', sent: ['space=Kitchen', 'ASK:choice'] })
  assert.deepEqual(r.said[1], ['Noted on the time.', S.ASK.phone]); assert.deepEqual(r.alerts, ['call_request', 'call_request_time'])
  assert.equal(buildAlert({ reason: 'call_request_time', contact: { ...r.c, address: 'Pasig' }, fbName: 'Ana' }).subject, '🔔 CALL REQUEST: Ana, Kitchen, Pasig. Please call in Messenger. Good time: tomorrow 3 pm')
  const one = walk([ai({ choice: 'call', call_time: 'now', answered: true })], { step: 'choice', sent: ['ASK:choice'] })
  assert.deepEqual(one.alerts, ['call_request']); assert.deepEqual(one.said[0], ['Noted on the time.', S.ASK.phone])
  const start = { step: 'call_time', sent: ['choice=call', 'ALERT:call_request', 'ASK:call_time'] }
  assert.deepEqual(walk([ai({ answered: true })], start).said[0], ['Sure.', S.ASK.phone]) // "ok" is not a time: never asked twice. A chat from before gets the number question
  assert.deepEqual(walk([ai({ kind: 'question', topic: 'timeline' }), ai({ call_time: '5 pm' })], start).alerts, ['call_request_time'])
  const change = walk([ai({ call_time: '5 pm' })], { step: 'done', sent: [...start.sent, 'call_time=3 pm', 'ALERT:call_request_time'] })
  assert.equal(S.details(change.c).call_time, '5 pm'); assert.deepEqual(change.alerts, ['call_request_time'])
})
test('simple: "ok" after "May we call you?" is a yes', () => {
  const offer = `${S.OFFER('Kitchen')} ${S.ASK.choice}`
  for (const x of ['ok', 'Ok po', 'okay sure', 'yes please', 'Sige po', 'opo', 'Sure!']) assert.equal(S.saidYes(x, ai({ kind: 'smalltalk' }), offer).choice, 'call', x)
  assert.equal(S.saidYes('yes', ai({}), S.ASK.visit).choice, 'visit')
  for (const x of ['ok noted, will think about it', 'thank you', 'no', 'ok bye']) assert.equal(S.saidYes(x, ai({ kind: 'smalltalk' }), offer).choice, '', x)
  assert.equal(S.saidYes('ok', ai({ kind: 'smalltalk' }), S.ASK.space).choice, '')
  assert.equal(S.saidYes('ok', ai({ choice: 'no' }), offer).choice, 'no')
})
test('simple: no minimum order, with the price ranges once', () => {
  const q = ai({ kind: 'question', topic: 'min_order' })
  const r = walk([q, q], { step: 'place', sent: ['space=Kitchen', 'ASK:place'] })
  assert.deepEqual(r.said, [[S.ANSWERS.min_order, S.ASK.place], [S.ANSWERS.min_order_again, `${S.OFFER_VISIT_PRICE} ${S.ASK.visit}`]])
})
test('simple: a client outside our areas is told so, with no questions, offer or alarm', () => {
  const start = { step: 'place', sent: ['space=Kitchen', 'ASK:place'] }
  const said = (p) => [S.OUTSIDE(p), S.ANSWERS.coverage]
  const r = walk([ai({ place: 'Calbayog', area: 'outside', answered: true }), ai({ kind: 'smalltalk' }), ai({ kind: 'question', topic: 'timeline' })], start)
  assert.deepEqual(r.said, [said('Calbayog'), [], [S.TIMELINE(['space=Kitchen'])]]); assert.deepEqual(r.alerts, [])
  assert.equal(S.OUTSIDE('Calbayog'), "Thank you for letting us know. We're sorry, we don't serve Calbayog yet.")
  assert.deepEqual(walk([ai({ kind: 'question', topic: 'coverage', place: 'Albay', area: 'outside' })]).said[0], [`${S.HELLO} ${S.OUTSIDE('Albay')}`, S.ANSWERS.coverage])
  for (const area of ['served', 'unsure', '']) assert.ok(walk([ai({ place: 'San Jose', area, answered: true })], start).said[0][1].endsWith(S.ASK.visit), area)
  const back = walk([ai({ place: 'Calbayog', area: 'outside' }), ai({ place: 'Makati', area: 'served' })], start)
  assert.ok(back.said[1].join(' ').endsWith(S.ASK.visit)); assert.ok(back.c.sent.includes('place=Makati'))
  assert.ok(!S.decide(start, ai({ place: 'Davao', area: 'outside' }), { takeover: true }).send.some((m) => m.id === 'AREA'))
})
test('simple: "proces" is the price; the answer comes first, then the plan', () => {
  for (const x of ['Kitchen cabinets proces pls', 'pirce po', 'prices?', 'how much prizes']) assert.equal(S.fixPrice(x, ai({ kind: 'question', topic: 'process' })).topic, 'price', x)
  for (const x of ['what is your process', 'how is the process po']) assert.equal(S.fixPrice(x, ai({ kind: 'question', topic: 'process' })).topic, 'process', x)
  const start = { step: 'space', sent: ['link:catalogue', 'ASK:space'] }
  const r = walk([S.fixPrice('Kitchen cabinets proces pls', ai({ kind: 'question', topic: 'process', space: 'Kitchen' })), ai({ layout: 'no', answered: true }), ai({ place: 'Pasig', answered: true })], start)
  assert.deepEqual(r.said, [[S.ANSWERS.price, S.ASK.layout], [S.ACK.other, S.ASK.place], [`Kitchen in Pasig. ${S.OFFER_VISIT_PRICE}`, S.ASK.visit]])
  assert.deepEqual(walk([ai({ kind: 'question', topic: 'process' })], start).said[0], [S.ANSWERS.process, S.ASK.layout])
})
test('simple: the site visit comes first; the call needs a plan, a no, or an unbuilt house', () => {
  const at = (...more) => ({ step: 'place', sent: ['space=Kitchen', 'ASK:place', ...more] })
  const last = (start) => walk([ai({ place: 'Pasig', answered: true })], start).said[0][1]
  assert.equal(last(at()), S.ASK.visit); assert.equal(last(at('layout=no')), S.ASK.visit); assert.equal(last(at('photos=yes')), S.ASK.visit)
  for (const k of ['layout=yes', 'layout=file sent', 'photos=file sent']) assert.equal(last(at(k)), S.ASK.choice, k)
  assert.equal(last(at('build=new construction')), S.ASK.layout)
  const no = ai({ choice: 'no', answered: true })
  // Jumbo, 31 Dec 2026: the plan question comes before the call offer.
  const r = walk([ai({ place: 'Pasig', answered: true }), no, ai({ layout: 'no', answered: true }), no, ai({ kind: 'question', topic: 'timeline' })], at())
  assert.deepEqual(r.said.slice(1), [['No problem.', S.ASK.layout], [`${S.ACK.other} ${S.OFFER('Kitchen')}`, S.ASK.choice], S.END.no, [S.TIMELINE(['space=Kitchen'])]])
  const plan = walk([ai({ place: 'Pasig', answered: true }), no, ai({ layout: 'yes', answered: true })], at())
  assert.deepEqual(plan.said[2], [`${S.ACK.layout_yes} ${S.OFFER('Kitchen')}`, S.ASK.choice])
  assert.deepEqual(r.alerts, ['info_complete'])
  const yes = walk([ai({ place: 'Pasig', answered: true }), ai({ choice: 'visit', answered: true })], at())
  assert.deepEqual(yes.said[1], ['Sure. The site visit in Pasig is ₱1,000, deducted from your order. You can book here: https://bercohome.com/site-visit', S.ASK.contact]); assert.deepEqual(yes.alerts, ['visit_request'])
  assert.deepEqual(walk([ai({ kind: 'question', topic: 'consultation' })], { step: 'choice', sent: ['space=a', 'place=b'] }).said[0], [S.ANSWERS.consultation, S.ASK.layout])
  const changed = walk([no], { step: 'choice', sent: ['space=a', 'place=b', 'choice=visit', 'offer=visit', 'ASK:choice'] })
  assert.ok(changed.c.sent.includes('space=a') && changed.c.sent.includes('ASK:choice'))
})
test('simple: an answer typed together with the catalogue button is answered', () => {
  assert.deepEqual(S.typed('kitchen\nView the catalogue'), { text: 'kitchen', tapped: true })
  assert.deepEqual(S.typed('View the catalogue 📖\nHow much'), { text: 'How much', tapped: true })
  assert.deepEqual(S.typed('View the catalogue'), { text: 'View the catalogue', tapped: false })
  assert.equal(S.typed('View the catalogue\nView the catalogue').tapped, false)
  assert.deepEqual(S.typed('kitchen\nPasig'), { text: 'kitchen\nPasig', tapped: false })
  const r = walk([ai({ space: 'Kitchen', answered: true, tapped: true })], { step: 'space', sent: ['ASK:space'] })
  assert.deepEqual(r.said[0], [S.ACK.space, S.ASK.place]); assert.ok(r.c.sent.includes('link:catalogue'))
})
test('simple: a client waiting for a quotation goes to the team without the price ranges', () => {
  const out = S.decide({ status: 'bot', sent: [] }, ai({ kind: 'question', topic: 'own_price', stage: 'quoted' }), { back: true })
  assert.deepEqual(out.send.map((m) => m.text), [S.HELLO_AGAIN, S.CONTINUE]); assert.equal(out.handover, 'returning_client')
  assert.equal(S.decide({ status: 'bot', sent: [] }, ai({ kind: 'question', topic: 'timeline', stage: 'quoted' }), { back: true }).send[0].text, `${S.HELLO_AGAIN} ${S.ANSWERS.timeline}`)
  assert.ok(walk([ai({ kind: 'question', topic: 'hours' })]).said[0][0].includes('Monday to Friday, 9am to 6pm'))
})
test('simple: someone asking where we are is invited to the showroom once, with an alarm on yes', () => {
  const q = (topic) => ai({ kind: 'question', topic })
  const r = walk([q('location'), ai({ showroom: 'yes', answered: true }), ai({ call_time: 'Saturday', answered: true }), q('timeline')])
  assert.deepEqual(r.said.slice(1), [[S.ACK.showroom_yes, S.ASK.showroom_day], S.END.showroom, [S.ANSWERS.timeline]])
  assert.deepEqual(r.alerts, ['showroom_visit', 'showroom_visit_time'])
  const once = walk([ai({ showroom: 'yes', call_time: 'Friday' })]); assert.deepEqual(once.alerts, ['showroom_visit']); assert.equal(once.c.step, 'done')
  const no = walk([q('showroom'), ai({ showroom: 'no', answered: true }), ai({ place: 'Pasig', answered: true })])
  assert.deepEqual(no.said.slice(1), [[`${S.ACK.showroom_no} ${S.OFFER_VISIT}`, S.ASK.place], [S.ACK.place, S.ASK.visit]]); assert.deepEqual(no.alerts, [])
  assert.deepEqual(walk([q('location'), q('address')]).said[1], [S.ANSWERS.address, S.ASK.place])
  assert.notEqual(walk([q('address')], { step: 'done', sent: ['choice=visit', 'place=Pasig'] }).said[0].at(-1), S.ASK.showroom)
  assert.equal(S.saidYes('yes po', ai({ kind: 'smalltalk' }), S.ASK.showroom).showroom, 'yes')
  const wrong = S.saidYes('Yes, I would like to visit', ai({ choice: 'visit' }), S.ASK.showroom); assert.equal(wrong.choice, ''); assert.equal(wrong.showroom, 'yes')
  assert.equal(buildAlert({ reason: 'showroom_visit_time', contact: { name: 'Ana', sent: ['call_time=Saturday'] } }).subject, '🔔 SHOWROOM VISIT: Ana. Please set the schedule in Messenger. Good time: Saturday')
})
test('simple: one follow-up to a client who went quiet, never to the others', () => {
  const at = (step, ...sent) => ({ status: 'bot', step, sent })
  const f = S.followUp(at('place', 'offer=visit', 'ASK:place'))
  assert.equal(f.text, S.FOLLOW_VISIT); assert.equal(S.followUp({ status: 'bot', ...f.patch }), null)
  assert.equal(S.followUp(at('choice', 'space=Kitchen', 'offer=visit', 'ASK:choice')).text, `Hi, this is Jan from Berco. ${S.ASK.layout}`)
  // Jumbo, 31 Dec 2026: "most important goal of all is always the site visit". They went quiet, they did not say no:
  // no plan leads back to the visit, a plan leads to the call.
  const fq = { status: 'bot', ...S.followUp(at('choice', 'space=Kitchen', 'place=Pasig', 'offer=visit', 'ASK:choice')).patch }
  assert.equal(walk([ai({ layout: 'no', answered: true })], fq).said[0].at(-1), S.ASK.visit)
  assert.equal(walk([ai({ layout: 'yes', answered: true })], fq).said[0].at(-1), S.ASK.choice)
  assert.ok(S.followUp(at('choice', 'space=Kitchen', 'layout=no', 'ASK:layout', 'offer=visit', 'ASK:choice')).text.endsWith(`${S.OFFER('Kitchen')} ${S.ASK.choice}`))
  assert.ok(S.followUp(at('place', 'layout=yes')).text.endsWith(S.ASK.choice))
  assert.equal(S.followUp(at('choice', 'offer=visit', 'offer=call', 'ASK:choice')), null)
  for (const x of ['outside', 'declined', 'later', 'person', 'choice=visit', 'choice=no', 'showroom=yes']) assert.equal(S.followUp(at('place', x)), null, x)
  for (const step of ['done', 'handed_over', 'contact', 'address', 'call_time', 'showroom_day', null]) assert.equal(S.followUp(at(step)), null, String(step))
  assert.equal(S.followUp({ ...at('place'), status: 'human' }), null)
  const yes = S.saidYes('yes', ai({ kind: 'smalltalk' }), S.FOLLOW_VISIT); assert.equal(yes.choice, 'visit')
  const r = walk([yes, ai({ place: 'Leyte', area: 'outside', answered: true })], { step: 'choice', sent: f.patch.sent })
  assert.deepEqual(r.said, [[S.ACK.choice_visit, S.ASK.place], [S.OUTSIDE('Leyte'), S.ANSWERS.coverage]])
  const utc = (h, m = 0) => Date.UTC(2026, 11, 30, h, m)
  assert.deepEqual([utc(0, 59), utc(1), utc(9, 59), utc(10)].map((t) => S.daytime(t)), [false, true, true, false])
  assert.ok(!S.FOLLOW_VISIT.includes('—'))
})
test('simple: a catalogue asked for twice is sent twice, never just "Okay."', () => {
  const t = (x, o = {}) => S.shortAsks(x, ai(o))
  const r = walk([t('how do I see 2026 catalog?'), t('please send a catalogue')])
  assert.ok(r.said[0][0].includes(S.ANSWERS.catalogue)); assert.equal(r.said[1][0], S.ANSWERS.catalogue_again)
  for (const x of ['I want to see first your product.. / .', 'catalogue po', 'Can you send me your catalogues?']) assert.equal(t(x, { kind: 'question', topic: 'showroom' }).topic, 'catalogue', x)
  for (const x of ['I already saw the catalogue', 'thanks for the catalogue you sent', 'can I see your products in person?', 'Do you have a showroom?']) assert.notEqual(t(x, { kind: 'question', topic: 'showroom' }).topic, 'catalogue', x)
  for (const x of ['Located', 'loc', 'location po']) assert.equal(t(x, { kind: 'smalltalk' }).topic, 'location', x)
  assert.equal(t('Quezon City', { place: 'Quezon City' }).kind, 'info')
})
test('simple: what they already said is not asked again', () => {
  assert.equal(walk([ai({ space: 'Kitchen', place: 'Laguna', photos: 'yes' })]).said[0][1], S.ASK.visit)
})
test('simple: a question in the middle is answered, then we ask again', () => {
  const r = walk([ai({ kind: 'smalltalk' }), ai({ kind: 'question', topic: 'timeline' })])
  assert.deepEqual(r.said, [[`${S.HELLO} ${S.OFFER_VISIT}`, S.ASK.place], [S.ANSWERS.timeline, S.ASK.place]])
})
test('simple: nothing is asked more than twice, and "not sure" moves on', () => {
  const q = ai({ kind: 'question', topic: 'materials' })
  const asks = walk(Array(24).fill(q)).said.flat().filter((t) => t.includes('?'))
  for (const t of new Set(asks)) assert.ok(asks.filter((x) => x === t).length <= 2, t)
  assert.equal(walk([ai({ answered: true })], { step: 'layout', sent: ['space=a', 'place=b', 'photos=no', 'ASK:layout'] }).said[0][1], S.ASK.visit)
})
test('simple: photos sent together get one reply; a plan later is thanked too', () => {
  const start = { status: 'bot', step: 'photos', sent: ['space=a', 'place=b', 'ASK:photos'] }
  const one = S.decide(start, null, { now: 1_000_000 })
  assert.deepEqual(one.send.map((m) => m.text), [`${S.ACK.photo} ${S.OFFER('a')}`, S.ASK.choice]); assert.deepEqual(one.alerts, ['plan_received'])
  const c = { ...start, ...one.patch }
  assert.deepEqual(S.decide(c, null, { now: 1_010_000 }).send, [])
  assert.deepEqual(S.decide(c, null, { now: 1_200_000 }).send.map((m) => m.text), [S.ACK.photo, S.ASK.choice])
  const late = S.decide({ status: 'bot', step: 'layout', sent: ['space=a', 'place=b', 'photos=yes', 'ASK:layout'] }, null, { now: 1 })
  assert.equal(late.send[1].text, S.ASK.visit)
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
  for (const t of [S.HELLO, ...Object.values(S.ANSWERS), ...Object.values(S.ACK), ...Object.values(S.ASK), ...Object.values(S.END).flat(), ...Object.values(S.SOFT), S.FILES, S.OFFER('Kitchen'), S.OFFER_VISIT, S.CALL_HERE, S.CALL_THEN, S.OUTSIDE('Tacurong')]) {
    assert.doesNotMatch(t, /[—–!]|\p{Extended_Pictographic}|\bnice\b|₱|nationwide|\d+ years/iu, t)
  }
})
test('simple: staff replies keep it quiet; greetings and automatic replies do not', () => {
  const now = Date.parse('2026-12-27T04:20:00Z'), P = 'PAGE', G = 'Hi Ana! Please let us know how we can help you.'
  const m = (id, message, sec, day = 27) => ({ from: { id }, message, created_time: new Date(Date.parse(`2026-12-${day}T04:00:00Z`) + sec * 1000).toISOString() })
  const who = (rows, ours = ['Got it.']) => whoAnswered([...rows].reverse(), ours, P, now)
  const staff = m(P, 'Hello po, this is Tess', 300)
  assert.equal(who([m('U', 'hi', 0), m(P, 'Got it.', 5), staff, m('U', 'ok', 400)]), 'human')
  assert.equal(who([staff, m('U', 'hi', 400), m(P, 'Got it.', 405), m('U', 'ok', 500)]), 'clear')
  assert.equal(who([m('U', 'hi', 0, 19), m(P, 'Hello po', 300, 19), m('U', 'hi', 500)]), 'clear')
  // A new client from an ad: Facebook's lines and greeting, before or after their message.
  assert.equal(who([m(P, 'Ana Cruz replied to an ad.', 0), m(P, G, 0), m(P, '', 0), m('U', 'hm', 1)]), 'clear')
  assert.equal(who([m('U', 'hm', 0), m(P, 'Ana Cruz replied to your automated welcome message.', 1), m(P, G, 2)]), 'clear')
  // ManyChat or a page answer: silent on that message, free on the next, and staff behind it still count.
  const cat = m(P, 'Here you go! Read the catalogue right here: x', 402)
  assert.equal(who([m('U', 'View the catalogue', 400), cat]), 'answered')
  assert.equal(who([m('U', 'View the catalogue', 400), cat, m('U', 'hm', 500)]), 'clear')
  assert.equal(who([m('U', 'a', 0), staff, m('U', 'View the catalogue', 400), cat, m('U', 'hm', 500)]), 'human')
  assert.equal(who([m('U', 'menu', 400), m(P, 'Any new automatic text', 403)]), 'answered')
  // A photo sent by staff is a reply, an empty Facebook card is not.
  assert.equal(isNoise({ from: { id: P }, message: '', attachments: { data: [{ id: 1 }] } }, P), false)
  const ev = parseEvents({ object: 'page', entry: [{ id: P, standby: [{ sender: { id: P }, recipient: { id: 'U' }, message: { mid: 'z', is_echo: true, app_id: 9 } }] }] }, { appId: '1', pageId: P })
  assert.deepEqual([ev[0].kind, ev[0].psid], ['human_echo', 'U'])
})
test('simple: someone from months ago is continued, not restarted', () => {
  const old = { step: null, status: 'bot', sent: [] }
  const hi = S.decide(old, ai({ kind: 'smalltalk', space: 'Kitchen', place: 'Laguna', stage: 'talking' }), { back: true })
  assert.deepEqual(hi.send.map((m) => m.text), [`${S.HELLO_AGAIN} ${S.RECAP('Kitchen', 'Laguna')}`, `${S.OFFER_VISIT} ${S.ASK.visit}`])
  const q = S.decide(old, ai({ kind: 'question', topic: 'warranty', stage: 'ordered' }), { back: true })
  assert.deepEqual(q.send.map((m) => m.text), [`${S.HELLO_AGAIN} ${S.ANSWERS.warranty}`, S.CONTINUE])
  assert.equal(q.patch.status, 'human'); assert.equal(q.handover, 'returning_client')
  const again = S.decide({ step: 'build', sent: ['space=Closet', 'place=Cebu', 'photos=no', 'layout=no', 'choice=no', 'ASK:choice', 'ASK:choice'] }, ai({ kind: 'smalltalk' }), { back: true })
  assert.equal(again.send[1].text, `${S.OFFER_VISIT} ${S.ASK.visit}`)
})

test('simple: answering a different question does not skip the one we asked', () => {
  const r = walk([ai({ space: 'Closet', answered: true })], { step: 'place', sent: ['ASK:space', 'ASK:place'] })
  assert.equal(r.said[0][1], S.ASK.place)
})

test('simple: name, number and address only after they want a visit or a call', () => {
  const personal = [S.ASK.contact, S.ASK.phone, S.ASK.address]
  const asks = (r) => r.said.flat().filter((t) => personal.includes(t))
  const full = { step: 'choice', sent: ['space=a', 'place=b', 'photos=no', 'layout=no', 'build=new', 'design=x', 'budget=y', 'ASK:choice'] }
  const no = walk([ai({ choice: 'no', answered: true }), ai({ kind: 'question', topic: 'materials' })], full)
  assert.deepEqual(no.said[0], S.END.no); assert.deepEqual(asks(no), [])
  for (const t of [ai({ kind: 'complaint' }), ai({ kind: 'existing_quote' }), ai({ kind: 'person' }), ai({ kind: 'question', topic: 'price' })]) assert.deepEqual(asks(walk([t, t, t])), [])
  const visit = walk([ai({ choice: 'visit' }), ai({ name: 'Ana', phone: '09170000000', answered: true }), ai({ address: '1 Test St', answered: true })], { step: 'space', sent: ['ASK:space', 'place=Pasig'] })
  assert.deepEqual(visit.said.map((s) => s[1]), [S.ASK.contact, S.ASK.address, S.ASK.space])
  assert.equal(visit.c.address, '1 Test St')
  const later = walk([ai({ choice: 'no', answered: true }), ai({ choice: 'call' }), ai({ phone: '09170000000', answered: true })], full)
  assert.deepEqual(later.said.slice(1), [['Sure.', S.ASK.phone], [S.END.call[0], S.ASK.call_time]])
  assert.deepEqual(later.alerts, ['info_complete', 'call_request', 'call_request_ready'])
})

test('simple: a call request from someone who asked for a person, and no second visit offer', () => {
  const r = walk([ai({ kind: 'person', choice: 'call' })])
  assert.deepEqual(r.said[0], [`${S.HELLO} Sure.`, S.ASK.phone])
  const v = walk([ai({ layout: 'no', answered: true })], { step: 'layout', phone: '09170000000', sent: ['choice=visit', 'address=x', 'space=a', 'photos=no', 'ASK:layout'] })
  assert.deepEqual(v.said[0], [...S.END.visit, S.FILES])
})

test('simple: when they are not ready, one line and no question', () => {
  for (const kind of ['declined', 'later']) {
    const r = walk([ai({ kind }), ai({ kind }), ai({ kind: 'question', topic: 'materials' })], { step: 'photos', sent: ['space=Kitchen', 'ASK:photos'] })
    assert.deepEqual(r.said, [[S.SOFT[kind]], [S.SOFT.again], [S.ANSWERS.materials]])
    assert.deepEqual(r.alerts, ['still_deciding'])
  }
})

test('simple: where are you located is followed by an invitation to our showroom', () => {
  assert.deepEqual(walk([ai({ kind: 'question', topic: 'location' })]).said[0], [`${S.HELLO} ${S.ANSWERS.location}`, S.ASK.showroom])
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
  const r = walk([ai({ choice: 'call', call_time: 'tomorrow', answered: true }), ai({ phone: '09170000000', answered: true })], { step: 'choice', sent: ['space=a', 'place=b', 'photos=no', 'layout=no', 'build=new', 'design=x', 'budget=y', 'ASK:choice'] })
  assert.deepEqual(r.said, [['Noted on the time.', S.ASK.phone], [...S.END.call_time, S.FILES]])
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

test('simple: replies go to everyone only when it says so, and only testers restart', () => {
  assert.equal(inTestScope('1', { BOT_TEST_PSIDS: 'everyone' }), true)
  for (const v of ['', 'pending', '2']) assert.equal(inTestScope('1', { BOT_TEST_PSIDS: v }), false)
  assert.equal(isTester('1', { BOT_TEST_PSIDS: 'everyone', BOT_TESTERS: '1' }), true)
  assert.equal(isTester('2', { BOT_TEST_PSIDS: 'everyone', BOT_TESTERS: '1' }), false)
})

test('simple: a reply through ManyChat keeps the full Messenger id', () => {
  const b = toManyChatBody('24680135791234567', { text: 'Okay. "Sure"' })
  assert.ok(b.startsWith('{"subscriber_id":24680135791234567,'))
  assert.deepEqual(JSON.parse(b).data, { version: 'v2', content: { messages: [{ type: 'text', text: 'Okay. "Sure"' }] } })
})

test('simple: takes over from the team without a greeting, and asks only what is missing', () => {
  const c = { status: 'bot', step: null, sent: S.seen([], [{ who: 'assistant', text: 'Here: https://www.bercohome.com/catalogues' }, { who: 'client', text: '[attachment]' }]) }
  const out = S.decide(c, ai({ space: 'Kitchen' }), { takeover: true })
  assert.deepEqual(out.send.map((m) => m.text), [S.ACK.space, S.ASK.place])
  assert.ok(out.patch.sent.includes('photos=file sent') && out.patch.sent.includes('link:catalogue'))
  const two = S.decide(c, ai({ kind: 'question', topic: 'coverage', topic2: 'materials' }), { takeover: true })
  assert.deepEqual(two.send.map((m) => m.text), [S.ANSWERS.coverage, S.ANSWERS.materials, S.ASK.place])
  const quoted = S.decide(c, ai({ stage: 'quoted' }), { takeover: true })
  assert.equal(quoted.patch.status, 'human'); assert.equal(quoted.send.length, 1)
})
test('simple: knows when the team was here and when the client is waiting', () => {
  const P = 'PAGE', m = (id, message, t) => ({ from: { id }, message, created_time: `2026-12-27T04:${t}:00Z` })
  const rows = [m('U', 'Kitchen set.', '20'), m(P, 'Which space?', '10'), m('U', 'hi', '00')]
  assert.equal(teamWasHere(rows, [], P), true); assert.equal(teamWasHere(rows, ['Which space?'], P), false)
  assert.equal(isWaiting(rows, P), true); assert.equal(isWaiting(rows.slice(1), P), false)
  const now = Date.parse('2026-12-27T04:21:00Z')
  assert.equal(whoAnswered(rows, [], P, now), 'human'); assert.equal(whoAnswered(rows, [], P, now, 0), 'clear')
  assert.equal(whoAnswered(rows, [], P, now + 30 * 60_000), 'clear')
})

test('simple: alarms for the three goals, when they ask and again with the number', () => {
  const start = { status: 'bot', step: 'choice', sent: ['space=Kitchen', 'ASK:choice'] }
  const call = S.decide(start, ai({ choice: 'call', answered: true }))
  assert.deepEqual(call.alerts, ['call_request'])
  assert.deepEqual(S.decide({ ...start, ...call.patch }, ai({ name: 'Ana', phone: '09170000000', answered: true })).alerts, ['call_request_ready'])
  const arch = S.decide(start, ai({ kind: 'question', topic: 'consultation', choice: 'consult', phone: '09170000000' }))
  assert.deepEqual(arch.alerts, ['call_request_ready']); assert.equal(arch.patch.step, 'call_time')
  const visit = S.decide(start, ai({ choice: 'visit' }))
  assert.deepEqual(visit.alerts, ['visit_request']); assert.equal(visit.send[1].text, S.ASK.place)
  const a = buildAlert({ reason: 'call_request_ready', contact: { name: 'Ana', phone: '09170000000', address: 'Pasig', sent: ['space=Kitchen'] } })
  assert.equal(a.subject, '🔔 CALL REQUEST: Ana, Kitchen, Pasig. Mobile 09170000000')
})

test('simple: "pwede po site visit?" is a site visit request, asking the fee is not', () => {
  const ask = (topic) => S.decide({ status: 'bot', step: null, sent: [] }, ai({ kind: 'question', topic, space: 'Closet', place: 'Makati' }))
  assert.deepEqual(ask('site_visit').alerts, ['visit_request']); assert.equal(ask('site_visit').send[1].text, S.ASK.contact)
  assert.deepEqual(ask('visit_fee').alerts, [])
})

test('simple: "hm po site visit" is the fee question', () => {
  const v = ai({ kind: 'question', topic: 'site_visit', choice: 'visit' })
  assert.equal(S.visitFee('hm po site visit sa Pasig?', v).topic, 'visit_fee'); assert.equal(S.visitFee('hm po site visit', v).choice, '')
  assert.equal(S.visitFee('pwede po site visit?', v).topic, 'site_visit')
})

test('simple: a client who does not want plywood hears about the other materials', () => {
  for (const t of ['Modular cabinet Peru ayaw konsa plywood', 'I don\'t like plywood', 'aside from plywood po?']) assert.equal(S.noPlywood(t, ai({})).topic, 'other_materials', t)
  assert.equal(S.noPlywood('Is it plywood?', ai({ kind: 'question', topic: 'materials' })).topic, 'materials')
  const out = S.decide({ status: 'bot', step: 'space', sent: ['ASK:space'] }, S.noPlywood('ayaw ko ng plywood', ai({})))
  assert.deepEqual(out.send.map((m) => m.text), [S.ANSWERS.other_materials, S.ASK.place])
})

test('simple: the first question is the location, with what we do, then the visit', () => {
  const r = walk([ai({ kind: 'smalltalk' }), ai({ place: 'Pasig', answered: true })])
  assert.deepEqual(r.said, [[`${S.HELLO} ${S.OFFER_VISIT}`, S.ASK.place], [S.ACK.place, S.ASK.visit]])
})

test('simple: taking over with the space and place known, we offer the visit', () => {
  const out = S.decide({ status: 'bot', step: null, sent: [] }, ai({ space: 'Kitchen', place: 'Goa, Camarines Sur' }), { takeover: true })
  assert.deepEqual(out.send.map((m) => m.text), [`Kitchen in Goa, Camarines Sur. ${S.OFFER_VISIT}`, S.ASK.visit])
})

test('simple: a client who says no does not get a link they already have', () => {
  for (const [kind, url] of [['declined', 'prices'], ['later', 'catalogues']]) {
    const sent = S.seen([], [{ who: 'client', text: 'hm' }, { who: 'assistant', text: `See https://www.bercohome.com/${url}` }])
    const had = S.decide({ status: 'bot', step: null, sent }, ai({ kind }), { takeover: true })
    assert.deepEqual(had.send.map((m) => m.text), [S.SOFT[kind + '_short']]); assert.ok(!had.send[0].text.includes('http'))
    assert.deepEqual(S.decide({ status: 'bot', step: 'space', sent: [] }, ai({ kind })).send.map((m) => m.text), [S.SOFT[kind]])
  }
})

test('simple: after they tap View the catalogue, we ask the first question', () => {
  const tap = S.catalogueTap('View the catalogue 📖', ai({ kind: 'question', topic: 'catalogue' }))
  assert.equal(tap.kind, 'tap'); assert.equal(S.catalogueTap('can I view the catalogue of kitchens?', ai({ kind: 'question' })).kind, 'question')
  const first = S.decide({ status: 'bot', step: null, sent: [] }, tap)
  assert.deepEqual(first.send.map((m) => m.text), [`${S.HELLO} ${S.OFFER_VISIT}`, S.ASK.place]); assert.deepEqual(first.alerts, [])
  assert.ok(first.patch.sent.includes('link:catalogue'))
  assert.deepEqual(S.decide({ status: 'bot', ...first.patch }, tap).send, [], 'a second tap is quiet')
  assert.deepEqual(S.decide({ status: 'bot', step: null, sent: ['space=Kitchen'] }, tap, { takeover: true }).send.map((m) => m.text), [S.ASK.place])
})

test('simple: ManyChat sending the link after a tap does not keep us quiet', () => {
  const row = (id, message, created_time) => ({ from: { id }, message, created_time })
  const rows = [row('P', 'Here you go! Read the Interior Systems catalogue right here: https://www.bercohome.com/catalogues/interior-systems', '2026-12-27T08:56:57+0000'),
    row('C', 'View the catalogue 📖', '2026-12-27T08:56:55+0000'), row('P', 'What area are you planning to improve?', '2026-12-14T06:49:31+0000'), row('C', 'guide', '2026-12-13T22:44:01+0000')]
  const who = whoAnswered(rows, [], 'P', Date.parse('2026-12-27T08:57:02Z'))
  assert.equal(who, 'answered')
  assert.equal(S.alreadyAnswered(who, 'View the catalogue 📖'), false)
  assert.equal(S.alreadyAnswered(who, 'Where is your showroom?'), true)
  assert.equal(S.alreadyAnswered('clear', 'hm'), false)
})

test('simple: FITOUT typed in Messenger gets the catalogues and a question', () => {
  const out = S.decide({ status: 'bot', step: null, sent: [] }, S.catalogueTap('FITOUT', ai({ kind: 'smalltalk' })))
  assert.ok(out.send[0].text.includes('bercohome.com/catalogues')); assert.equal(out.send[1].text, S.ASK.place)
  assert.notEqual(S.catalogueTap('do you do fitout for offices?', ai({ kind: 'question', topic: 'other' })).topic, 'catalogue')
})

test('simple: a commenter is found in ManyChat only when there is no doubt who it is', () => {
  const now = Date.parse('2026-12-28T09:20:00+08:00')
  const s = (id, name, last, status = 'active') => ({ id, name, status, last_interaction: last })
  const a = s('111', 'Ana Cruz', '2026-12-28T09:13:00+08:00')
  assert.equal(pickSubscriber([a], 'ana  cruz', now), '111')
  assert.equal(pickSubscriber([a, s('222', 'Ana Cruz', '2026-12-28T08:00:00+08:00')], 'Ana Cruz', now), null)
  assert.equal(pickSubscriber([a, s('222', 'Ana Cruz', '2026-11-01T08:00:00+08:00')], 'Ana Cruz', now), '111')
  assert.equal(pickSubscriber([s('333', 'Ana Cruz Reyes', '2026-12-28T09:13:00+08:00')], 'Ana Cruz', now), null)
  assert.equal(pickSubscriber([s('444', '', '2026-12-28T09:13:00+08:00')], '', now), null)
  assert.equal(pickSubscriber([], 'Ana Cruz', now), null)
})
test('simple: the safety check sees only clients waiting 3 to 30 minutes', () => {
  const now = Date.parse('2026-12-28T01:30:00Z')
  const c = (from, min, message = 'Kitchen') => ({ messages: { data: [{ id: `m${min}`, from: { id: from }, message, created_time: new Date(now - min * 60_000).toISOString() }] } })
  assert.deepEqual(missed([c('9', 5), c('9', 1), c('9', 45), c('1', 5), { }], '1', now), [{ mid: 'm5', psid: '9', kind: 'text' }])
  assert.equal(missed([c('9', 6, '')], '1', now)[0].kind, 'attachment')
})

test('simple: a house not built yet is never offered measuring', () => {
  assert.equal(walk([ai({ layout: 'no', answered: true })], { step: 'layout', sent: ['space=Kitchen', 'place=b', 'build=new construction'] }).said[0][0], `${S.ACK.other} ${S.OFFER('Kitchen')}`)
})
test('store: an old connection may finish its work before it closes', async () => {
  const { retire } = await import('../lib/bot/store.js')
  let given
  retire({ end: async (o) => { given = o.timeout } })
  assert.ok(given >= 35, 'longer than the longest reply')
})

test('holiday: visits are scheduled from January 4, a yes is still a yes, and it ends by itself', () => {
  const before = BACK_AT - 1
  const start = { status: 'bot', step: 'place', sent: ['ASK:place'] }
  const ask = away(S.decide(start, ai({ place: 'Pasig', answered: true })), '', before)
  const last = ask.send.at(-1).text
  assert.ok(last.includes('January 4') && last.endsWith(S.ASK.visit), last)
  assert.equal(S.saidYes('yes po', ai({ kind: 'smalltalk' }), last).choice, 'visit')
  const yes = S.decide({ ...start, ...ask.patch }, ai({ choice: 'visit', answered: true }))
  assert.equal(away(yes, last, before).send[0].text, 'Sure. The site visit in Pasig is ₱1,000, deducted from your order. You can book here: https://bercohome.com/site-visit') // told in the message just before
  assert.ok(away(yes, '', before).send[0].text.includes('January 4'))
  for (const t of [S.END.visit[1], S.END.showroom[1], S.ACK.showroom_yes, S.ANSWERS.site_visit, S.ANSWERS.hours, S.ANSWERS.available]) {
    assert.ok(awayText(t, before).includes('January 4'), t); assert.equal(awayText(t, BACK_AT), t)
  }
  assert.ok(!awayText(S.ANSWERS.site_visit, before).startsWith('Yes')) // "Can you visit this week?"
  const f = awayText(S.FOLLOW_VISIT, before)
  assert.ok(f.includes('January 4')); assert.equal(S.saidYes('yes', ai({ kind: 'smalltalk' }), f).choice, 'visit')
  assert.deepEqual(away(yes, '', BACK_AT), yes)
  assert.ok(awayFact(before).includes('January 4')); assert.equal(awayFact(BACK_AT), '')
  assert.ok(!/[\u2014\u2013]/.test(awayFact(before) + f + last))
})

test('holiday: when they ask if we are away or when the architect is back, the date is the answer', () => {
  const before = BACK_AT - 1
  const q = (topic) => ai({ kind: 'question', topic })
  for (const [t, topic] of [['Are you on holiday?', 'other'], ['Is the architect available this week?', 'consultation'], ['When is your architect available?', 'available'], ['When can you call me?', 'hours'], ['kailan po kayo babalik sa work', 'hours']]) {
    const r = asksAway(t, q(topic), before)
    assert.equal(r.answer, 'Our team resumes work on January 4.', t)
    const out = S.decide({ status: 'bot', sent: [] }, r)
    assert.ok(out.send[0].text.includes('January 4'), t); assert.ok(!out.alerts.includes('team_question'))
    assert.equal(asksAway(t, q(topic), BACK_AT).answer, '')
  }
  for (const [t, a] of [['Is the consultation free?', q('consultation')], ['How much po', q('price')], ['Can your architect call me tomorrow?', ai({ kind: 'person', choice: 'call' })]]) assert.deepEqual(asksAway(t, a, before), a, t)
})

test('when the quotation comes: 7 working days after measuring, not the project time', () => {
  const q = (o) => ai({ kind: 'question', topic: 'timeline', ...o })
  for (const t of ['When can I get the quotation if I send my plan today?', 'How long is the quotation po', 'kailan po makukuha ang quote']) {
    const r = S.quoteTime(t, q()); assert.equal(r.topic, 'quote_time', t)
    assert.ok(S.decide({ status: 'bot', sent: [] }, r).send[0].text.endsWith(S.ANSWERS.quote_time))
  }
  assert.equal(S.quoteTime('How long does it take to build?', q()).topic, 'timeline')
  // Someone already waiting for theirs goes to the team.
  assert.equal(S.quoteTime('When will I get my quotation?', q({ kind: 'existing_quote', topic: 'none' })).kind, 'existing_quote')
})

test('holiday: every promise to message or call says January 4 onwards', () => {
  const before = BACK_AT - 1
  const one = (text, now) => away({ send: [{ id: 'END', text }] }, 'Our team resumes work on January 4.', now).send[0].text
  const said = [S.CALL_HERE, S.CALL_THEN, S.CONTINUE, S.ACK.person, S.ACK.complaint, S.ACK.existing_quote, S.END.call[1], S.END.call_time[1], S.END.person[1], S.END.visit[1], S.END.showroom[1]]
  for (const t of said) { assert.ok(one(t, before).includes('January 4'), t); assert.equal(one(t, BACK_AT), t) }
  // A new promise in the script must be added here too.
  const all = [S.CALL_HERE, S.CALL_THEN, S.CONTINUE, ...Object.values(S.ACK), ...Object.values(S.END).flat(), ...Object.values(S.ANSWERS)]
  for (const t of all.filter((x) => /Our team will/.test(x))) assert.ok(one(t, before).includes('January 4'), t)
  const call = one(`${S.CALL_HERE} ${S.ASK.call_time}`, before)
  assert.ok(call.endsWith(S.ASK.call_time))
})

test('holiday: a call takes the number, then we say January 4, with no question about the time', () => {
  let c = { status: 'bot', step: 'choice', sent: ['space=Kitchen', 'place=Pasig', 'offer=call', 'ASK:choice'] }
  const said = []
  for (const t of [ai({ choice: 'call', answered: true }), ai({ phone: '09170000000', answered: true })]) {
    const out = away(S.decide(c, t, { away: true }), '', BACK_AT - 1)
    said.push(out.send.map((m) => m.text)); c = { ...c, ...out.patch }
  }
  assert.deepEqual(said, [['Sure.', 'May I have your mobile number?'], ['Okay, thank you.', 'Our team will call you on January 4.', S.FILES]])
  assert.equal(c.step, 'done')
  // "Can you call me tomorrow?" is not a yes to tomorrow.
  assert.equal(S.decide({ status: 'bot', step: 'choice', sent: ['ASK:choice'] }, ai({ choice: 'call', call_time: 'tomorrow' }), { away: true }).send[0].text, 'Sure.')
})

test('next day: one last message, then the goals start again when they reply (Jumbo, 31 Dec 2026)', () => {
  const at = (step, ...sent) => ({ status: 'bot', step, sent })
  const quiet = at('choice', 'space=Kitchen', 'place=Pasig', 'offer=visit', 'ASK:choice', 'FOLLOWUP', 'offer=call', 'ASK:choice')
  const f = S.nextDay(quiet)
  assert.equal(f.text, S.NEXT_DAY); assert.equal(S.nextDay({ status: 'bot', ...f.patch }), null); assert.equal(S.followUp({ status: 'bot', ...f.patch }), null)
  for (const x of ['outside', 'declined', 'later', 'person', 'choice=visit', 'choice=no', 'showroom=yes', 'NEXTDAY']) assert.equal(S.nextDay(at('place', x)), null, x)
  for (const step of ['done', 'handed_over', 'planning', null]) assert.equal(S.nextDay(at(step)), null, String(step))
  assert.equal(S.nextDay({ ...at('place'), status: 'human' }), null)
  const reply = (text, o = {}) => S.stillPlanning(text, ai({ kind: 'smalltalk', ...o }), S.NEXT_DAY)
  const start = { step: 'planning', sent: f.patch.sent }
  for (const t of ['Yes', 'opo', 'Yes po, still planning', 'oo naman', 'Still planning']) {
    const r = walk([reply(t, { kind: 'later' }), ai({ choice: 'visit', answered: true })], start)
    assert.deepEqual(r.said[0], [`Kitchen in Pasig. ${S.OFFER_VISIT}`, S.ASK.visit], t); assert.ok(r.alerts.includes('visit_request'), t)
  }
  // After a no to the visit: the plan question, then the free call again.
  const again = walk([reply('yes'), ai({ choice: 'no', answered: true }), ai({ layout: 'no', answered: true })], start)
  assert.equal(again.said[1].at(-1), S.ASK.layout); assert.equal(again.said[2].at(-1), S.ASK.choice)
  for (const t of ['No', 'not yet po', 'hindi na po', 'wala pa']) {
    const r = walk([reply(t, { choice: 'no' })], start); assert.deepEqual(r.said, [[S.NOT_YET]], t); assert.equal(r.c.step, 'done'); assert.deepEqual(r.alerts, [])
  }
  assert.equal(reply('Maybe next year', { kind: 'later' }).planning, 'no')
  // A question is answered first, then we continue. The rule never touches other chats.
  assert.deepEqual(walk([ai({ kind: 'question', topic: 'timeline' })], start).said[0], [S.TIMELINE(['space=Kitchen']), `${S.OFFER_VISIT} ${S.ASK.visit}`])
  assert.deepEqual(walk([ai({ kind: 'question', topic: 'timeline' })], { step: 'planning', sent: ['ASK:place', 'ASK:place', 'NEXTDAY'] }).said[0], [S.ANSWERS.timeline, S.ASK.place])
  assert.equal(S.stillPlanning('no', ai({ choice: 'no' }), S.ASK.visit).planning, undefined)
})
test('next day: always inside 24 hours and between 9 am and 6 pm', () => {
  const H = 3_600_000; const day = Date.UTC(2026, 11, 30) - 8 * H // midnight in the Philippines
  for (let h = 0; h < 24; h += 0.25) {
    const theirs = day + h * H
    const due = []
    for (let t = theirs; t < theirs + 30 * H; t += 60_000) if (S.nextDayDue(theirs, t)) due.push(t)
    if (h >= 10.25 || h <= 3) assert.ok(due.length > 0, `never sent for ${h}`)
    for (const t of [due[0], due.at(-1)].filter(Boolean)) { assert.ok(t - theirs < 23 * H && t - theirs >= 14 * H, String(h)); assert.ok(S.daytime(t), String(h)) }
  }
})

test('simple: the repeat-back needs a known room and a short place (Jumbo, 31 Dec 2026)', () => {
  assert.equal(S.SUMMARY(['space=my kitchen', 'place=Pasig']), 'Kitchen in Pasig.')
  assert.equal(S.SUMMARY(['space=Kitchen', 'place=Pasig', 'layout=no']), 'Kitchen in Pasig.')
  for (const sent of [['space=cabinets', 'place=Pasig'], ['space=cabinets for the whole house', 'place=Pasig', 'layout=no'], ['space=Kitchen'], ['space=Kitchen', 'place=Blk 5 Lot 2 Pasig'], ['space=Kitchen', 'place=' + 'x'.repeat(31)]]) assert.equal(S.SUMMARY(sent), '', sent.join())
})

test('simple: the timeline follows the space they told us (Jumbo, 31 Dec 2026)', () => {
  const t = (space) => walk([ai({ kind: 'question', topic: 'timeline', space })]).said[0][0].replace(S.HELLO + ' ', '')
  assert.ok(t('my kitchen').startsWith('From 45 days for a kitchen, after')); assert.ok(t('Closets').startsWith('From 45 days for a closet, after'))
  assert.ok(t('whole house').startsWith('About 90 days for a whole home, after'))
  for (const x of ['', 'kitchen and closet', 'office']) assert.equal(t(x), S.ANSWERS.timeline, x)
})
test('simple: a yes to the visit gets the fee for their city, never a guess (Jumbo, 31 Dec 2026)', async () => {
  const { PLACES, feeFor, feeLine } = await import('../lib/bot/visitFees.js')
  const { readFileSync } = await import('node:fs')
  const page = JSON.parse(readFileSync(new URL('../app/site-visit/visit-places.json', import.meta.url)))
  assert.deepEqual(PLACES, page.map((x) => [x.p, x.c]))
  // Every city on the page gives its own fee when the province is named; 0 gives none.
  for (const { p, c } of page) for (const [city, fee] of c) { const f = feeFor(`${city}, ${p}`); if (f) assert.equal(f.fee, fee, `${city}, ${p}`); else if (fee) assert.ok(page.some((x) => x.p === city), `${city}, ${p}`) }
  for (const x of ['', 'Cavite', 'Rizal', 'Cebu', 'Quezon', 'San Juan', 'Talisay', 'Makati or Taguig', 'Davao']) assert.equal(feeFor(x), null, x)
  assert.equal(feeFor('qc').city, 'Quezon City'); assert.equal(feeFor('Baliuag, Bulacan').city, 'Baliwag')
  assert.ok(!feeLine(feeFor('Bacoor')).includes('deducted'))
  // Yes first, city after: the amount comes with the city, once.
  const r = walk([ai({ choice: 'visit' }), ai({ place: 'Bacoor, Cavite', answered: true })])
  assert.ok(r.said[0][0].endsWith(S.ACK.choice_visit)); assert.deepEqual(r.said[1], ['The site visit in Bacoor is ₱1,500.', S.ASK.contact])
  // We already have their number and address: the amount is still said.
  const all = walk([ai({ choice: 'visit', answered: true })], { step: 'choice', phone: '09170000000', name: 'Ana', sent: ['space=Kitchen', 'place=Pasig', 'address=1 A St, Pasig', 'ASK:choice'] })
  assert.ok(all.said[0].join(' ').includes('₱1,000'))
})
