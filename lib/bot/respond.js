// One turn of the assistant, without any I/O of its own beyond the two Claude calls:
// read the message, decide with flow.js, and (when the writer is on) have Claude write
// the reply in place of the scripted line. Used by the webhook and by the trial route.
import { decide } from './flow.js'
import { readMessage } from './claude.js'
import { planWrite, writeReply } from './write.js'

const BLANK = { intent: 'human_needed', area: 'none', city: '', name: '', phone: '', email: '', address: '', answer: '' }
// The writer never runs without its never-say list.
export const writerOn = (env = process.env) => env.BOT_WRITER === 'on' && !!env.BOT_NEVER_SAY

// event: { kind: 'text', text } | { kind: 'payload', payload }
// history: what was said before this message, oldest first.
// Returns { out, send, ai, wrote } where send is what actually goes to the client.
export async function respond(c, event, history, { capped = false, writer = writerOn() } = {}) {
  let input = { kind: 'payload', payload: event.payload }
  if (event.kind === 'text') {
    const ai = capped ? BLANK : await readMessage({ text: event.text, lastBotLine: c.last_bot, area: c.area })
    input = { kind: 'text', text: event.text, ai }
  }
  const out = decide(c, input)
  let send = out.send
  let wrote = null
  const plan = writer && !capped ? planWrite(out) : null
  if (plan) {
    wrote = await writeReply({
      clientText: event.kind === 'text' ? event.text : `(tapped a button: ${event.payload})`,
      history, script: plan.script, area: out.patch.area || c.area, justSent: plan.fixed.map((m) => m.text),
    })
    if (wrote.text) send = [...plan.fixed, { id: 'AI:' + plan.rest.map((m) => m.id).join('+'), text: wrote.text, quick: plan.quick }]
  }
  // A question nobody could answer from the fact sheet: tell the team once, keep going.
  const unanswered = wrote?.text ? wrote.needsTeam : !!input.ai?.generic
  // Not when the chat is already heading to a call booking: that sends its own alert.
  const toCall = out.patch.step === 'mcall' || c.step === 'mcall'
  if (unanswered && !toCall && !out.handover && !(c.sent || []).includes('ALERT:team_question')) {
    out.alerts = [...out.alerts, 'team_question']
    out.patch.sent = [...(out.patch.sent || c.sent || []), 'ALERT:team_question']
  }
  return { out, send, ai: input.ai || null, wrote }
}
