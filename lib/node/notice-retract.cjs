// THE REPEATS OF A SIGNAL LEAVE THE CHAT TOGETHER (node step 947-2). Roma, 2026-12-11 (Telegram 452): «информация о разряде батареи
// приходит многократно и когда оно исчезает в ленте все сообщения должны исчезать что они друг друга понимаем?» A grouped notice (the
// battery, the load — lib/node/notices.cjs GROUPED) keeps the ids of its Telegram messages; when a newer one replaces it, or «Понятно»
// closes the group, its messages are deleted. Telegram lets a bot delete its own message for 48 hours only — an older one loses its button
// instead (it can no longer be pressed by mistake). A reminder or a scheduled message is never retracted (636-8). No model.
'use strict'

/** @param {string} root @param {Array<{ msgs?: Array<{ bot: string, chat: string, id: number }> }>} items @param {{ fetchFn?: typeof fetch }} [o]
 *  @returns {Promise<{ deleted: number, unbuttoned: number, failed: number }>} */
async function retract(root, items, { fetchFn = fetch } = {}) {
  const out = { deleted: 0, unbuttoned: 0, failed: 0 }
  const tg = require('./person-asks-telegram.cjs')
  const call = async (token, method, body) => {
    try {
      const r = await fetchFn(`https://api.telegram.org/bot${token}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) })
      return (await r.json().catch(() => null)) ?? { ok: false }
    } catch { return { ok: false } }
  }
  for (const it of items ?? []) {
    for (const m of it?.msgs ?? []) {
      const b = tg.bot(root, m.bot)
      if (!b || !Number.isInteger(m.id)) { out.failed += 1; continue }
      if ((await call(b.token, 'deleteMessage', { chat_id: m.chat, message_id: m.id })).ok) { out.deleted += 1; continue }
      if ((await call(b.token, 'editMessageReplyMarkup', { chat_id: m.chat, message_id: m.id, reply_markup: { inline_keyboard: [] } })).ok) out.unbuttoned += 1
      else out.failed += 1
    }
  }
  return out
}

module.exports = { retract }
