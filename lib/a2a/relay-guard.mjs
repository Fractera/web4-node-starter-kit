// WHAT OF AN A2A CALL MAY REACH A PERSON'S TELEGRAM (node step 924; Roma, Telegram 4430, 2026-12-07: «в Telegram начинает сыпаться сотни
// подобных сообщений. Меня щас заблокируют Telegram … отсекай на самом раннем уровне»). Used by `telegram-relay.ts`.
// 1. A call refused for having no key, from nobody this node knows, never reaches Telegram: anyone on the internet could flood the
//    person's bot with them (it was the main agent's own probe of 16 doors — 31 messages in one second). Journal and feed keep it.
// 2. Every bot gets at most RELAY_LIMIT relayed messages a minute; past it the rest of that minute goes to the journal only.
export const RELAY_LIMIT = 6
export const RELAY_WINDOW_MS = 60_000
const shared = (globalThis.__web4RelayBudget ??= new Map())

/** True when bot `token` may send one more relayed message at `now` (and counts it); false past RELAY_LIMIT in the last minute. */
export function relayAllowed(token, now = Date.now(), store = shared) {
  const recent = (store.get(token) ?? []).filter((t) => now - t < RELAY_WINDOW_MS)
  if (recent.length >= RELAY_LIMIT) { store.set(token, recent); return false }
  recent.push(now)
  store.set(token, recent)
  return true
}

/** A call refused for having no key, from nobody this node knows: journal only, never Telegram. */
export function refusedAnonymous(call) {
  return !call?.fromId && (call?.reason === 'UNAUTHENTICATED' || call?.httpStatus === 401 || call?.httpStatus === 403)
}
