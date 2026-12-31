// The team is on holiday (Jumbo, 30 Dec 2026: "our team resumes work on January 4. So we won't be
// able to plan scheduling site visits until then"). Applied to what Jan is about to send, so the
// normal wording in simple.js stays as it is. It ends by itself: after BACK_AT nothing changes.
// The dates are in holiday.js. The date goes BEFORE a question, never after it,
// because simple.js knows a "yes" by how our last message ends.
import { ACK, ANSWERS, ASK, END, FOLLOW_VISIT } from './simple.js'
import { BACK_DAY, isAway } from './holiday.js'

const NOTE = `Our team resumes work on ${BACK_DAY}.`

const SET = END.visit[1] // the same line ends a visit and a showroom request
const SWAPS = [
  [ASK.visit, `${NOTE} ${ASK.visit}`],
  [SET, `Our team resumes work on ${BACK_DAY} and will message you here to set the schedule.`],
  [ACK.showroom_yes, `Sure. ${NOTE} Showroom visits are by appointment.`],
  [ANSWERS.site_visit, ANSWERS.site_visit.replace('Yes. ', `Our team resumes work on ${BACK_DAY}, so we can visit from then. `)],
  [ANSWERS.hours, `${NOTE} ${ANSWERS.hours}`],
  [ANSWERS.available, `${ANSWERS.available} ${NOTE}`],
  [FOLLOW_VISIT, FOLLOW_VISIT.replace('Berco. ', `Berco. ${NOTE} `)],
]

// Jumbo, 30 Dec 2026: "we tell them we message/call them January 4 onwards". Every promise carries
// the date, also when they were just told it.
const FROM = `from ${BACK_DAY} onwards`
const PROMISES = [
  ['Our team will call you here in Messenger.', `Our team will call you here in Messenger on ${BACK_DAY}.`],
  ['Our team will call you to set the time.', `Our team will call you on ${BACK_DAY} to set the time.`],
  ['Our team will call you then.', `Our team will call you on ${BACK_DAY}.`],
  ['Our team will message you here.', `Our team will message you here ${FROM}.`],
  ['Our team will check this and message you here.', `Our team will check this and message you here ${FROM}.`],
  ['Our team will continue with you here.', `Our team will continue with you here ${FROM}.`],
]
const promise = (text) => PROMISES.reduce((t, [from, to]) => t.replace(from, to), text)

export function awayText(text, now = Date.now()) {
  if (!isAway(now)) return text
  for (const [from, to] of SWAPS) if (text.includes(from)) return text.replace(from, to)
  return text
}

// said: our last message. The date is not repeated in the very next one, except when we close.
export function away(out, said = '', now = Date.now()) {
  if (!isAway(now)) return out
  let told = said.includes(BACK_DAY)
  const send = out.send.map((m) => {
    let text = m.text
    if (promise(text) !== text) text = promise(text)
    else if (text.includes('Yes. The site visit in ')) text = text.replace('Yes. ', `Our team resumes work on ${BACK_DAY}, so we can visit from then. `)
    else if (text.includes(ACK.choice_visit) || text.includes('Sure. The site visit in ')) text = told ? text : text.replace('Sure. ', `Sure. ${NOTE} `)
    else if (!told || text.includes(SET)) text = awayText(text, now)
    if (text.includes(BACK_DAY)) told = true
    return { ...m, text }
  })
  return { ...out, send }
}
