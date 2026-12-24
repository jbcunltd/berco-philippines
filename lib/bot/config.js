// Whether the bot runs at all, and for whom. Kept out of route.js because Next only
// allows GET/POST/config exports from a route file.
const REQUIRED = ['META_APP_ID', 'META_APP_SECRET', 'MESSENGER_VERIFY_TOKEN', 'MESSENGER_PAGE_TOKEN',
  'META_PAGE_ID', 'BERCO_BOT_DB_URL', 'ANTHROPIC_API_KEY']

// BOT_NEVER_SAY (the names the assistant may never send) is required once the writer is on.
export function botState(env = process.env) {
  if (env.BOT_ENABLED !== 'on') return 'off'
  return REQUIRED.every((k) => env[k]) ? 'on' : 'missing_env'
}

// While BOT_TEST_PSIDS is set, only those Messenger ids get replies (Jumbo's own
// test account first). Empty means everyone.
export function inTestScope(psid, env = process.env) {
  const list = (env.BOT_TEST_PSIDS || '').split(',').map((s) => s.trim()).filter(Boolean)
  return list.length === 0 || list.includes(psid)
}
