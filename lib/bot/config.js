// Whether the bot runs at all, and for whom. Kept out of route.js because Next only
// allows GET/POST/config exports from a route file.
const REQUIRED = ['META_APP_ID', 'META_APP_SECRET', 'MESSENGER_VERIFY_TOKEN', 'MESSENGER_PAGE_TOKEN',
  'META_PAGE_ID', 'BERCO_BOT_DB_URL', 'ANTHROPIC_API_KEY']

// BOT_NEVER_SAY (the names the assistant may never send) is required once the writer is on.
export function botState(env = process.env) {
  if (env.BOT_ENABLED !== 'on') return 'off'
  return REQUIRED.every((k) => env[k]) ? 'on' : 'missing_env'
}

// Who gets replies: BOT_TEST_PSIDS holds Messenger ids, or the word "everyone" (launched
// 27 Dec 2026). Empty, or any other word such as "pending", means nobody.
export function inTestScope(psid, env = process.env) {
  const list = (env.BOT_TEST_PSIDS || '').split(',').map((s) => s.trim()).filter(Boolean)
  return list.includes('everyone') || list.includes(psid)
}
// Our own test accounts, the only ones that can type "restart".
export const isTester = (psid, env = process.env) =>
  `${env.BOT_TESTERS || ''},${env.BOT_TEST_PSIDS || ''}`.split(',').map((s) => s.trim()).includes(psid)
