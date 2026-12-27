# Berco Messenger assistant (draft, OFF)

Webhook: `POST /api/messenger` on bercohome.com. Answers 404 until every gate below is done.

## Now running: the simple style (27 Dec 2026)
`simple.js` replaced `flow.js` + `respond.js` + the answer writer in the route. Two short messages per turn: the answer, then one question. Needs collected: space, place, layout, when, name and number, call or visit. Old v3.5 files stay for rollback.
- Reads the real Facebook chat (last 60 messages) each turn. Someone who wrote before is continued; a client with a quotation or order goes to the team.
- Quiet if the Page's newest message is not ours (staff, ManyChat, Meta FAQ), until 7 days pass. This does not rely on Meta's echoes: on 27 Dec none arrived.
- `BOT_TEST_PSIDS` accounts can type "restart" to start clean.
- Before clients: the Meta FAQ auto answers must come off, or the assistant stays quiet after them.

## How it works (v3.5, old)
1. Meta posts each Messenger event. The route checks the signature (App Secret, raw body) and answers 200 at once.
2. After the response, each message id is claimed once in `berco_bot.events` (Meta retries).
3. The contact row is locked. Button taps go straight to `flow.js`. Typed text is read by Claude Haiku 5.5 (`claude.js`): intent, area, name, phone, and a 1-2 sentence answer for plain questions. The answer must pass `safeAnswer()` or the chat goes to a person.
4. `flow.js` picks the next v3.5 script line (`copy.js`, word for word) and the route sends it.
5. Handover (quote, complaint, booking details, architect, other area, unclear): the bot stops on that chat for good and emails the team.
6. Any Page reply that is not from this app (Meta inbox, Business Suite, ManyChat) also stops the bot on that chat.

## Env vars (Vercel, Production). Set by Jumbo, never in a file
| Name | What |
|---|---|
| `BOT_ENABLED` | `on` to run. Anything else = off |
| `BOT_TEST_PSIDS` | comma list of Messenger ids that get replies. Set to Jumbo's own test id first |
| `META_APP_ID`, `META_APP_SECRET` | the app that owns the webhook |
| `META_PAGE_ID` | Berco Page id |
| `MESSENGER_PAGE_TOKEN` | Page access token with pages_messaging |
| `MESSENGER_VERIFY_TOKEN` | any long random string, typed into the webhook setup too |
| `META_GRAPH_VERSION` | optional, default v21.0. Check it is still supported before launch |
| `BERCO_BOT_DB_URL` | connection string for the `berco_bot_app` role (see `db/berco_bot.sql`) |
| `ANTHROPIC_API_KEY` | from the Claude Console, with credits |
| `RESEND_API_KEY`, `BOT_NOTIFY_TO` | handover emails (falls back to INQUIRY_TO) |

## Go-live gates, in order
1. Jumbo OKs the script and the new lines flagged in `copy.js`.
2. Apply `db/berco_bot.sql` in jbc-ops, set the role password.
3. Set env vars with `BOT_TEST_PSIDS` = Jumbo's test account only, then `BOT_ENABLED=on`.
4. Meta app: subscribe the Page webhook to messages, messaging_postbacks, message_echoes, standby. In Business Suite, make this app the default for Messenger (Conversation Routing) and stop ManyChat's Default Reply.
5. Jumbo tests in his own Messenger, from an account with no role on the app.
6. Jumbo says yes. Clear `BOT_TEST_PSIDS`.
