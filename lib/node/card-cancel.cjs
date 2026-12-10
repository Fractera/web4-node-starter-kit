// «ОТМЕНИТЬ» ON A CARD (node step 940-2). Roma, Telegram 119/121, 2026-12-09: on his servers old cards piled up; «Скрыть» only put them
// off. The card's window now has «Отменить»: the card leaves the person's screens at once and its asker hears it — the main agent at
// once (a wake), an element through its sleeping bot's queue (935: the line comes with its next session, no session is started for it).
// The asker puts the card anew only when the work truly stands without it. A card the work cannot live without (an element's own Claude
// sign-in — its agent cannot work at all) is not cancelled: the node says why, no model. Each cancel is one line of
// `data/node/cancelled-cards.jsonl`. No model in this file.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const asks = require('./person-asks.cjs')

/** A card that must not be cancelled — and why, in the person's words. */
function keeps(card) {
  return typeof card?.check === 'string' && card.check.startsWith('claude:') ? 'claude' : null
}

/** The element's line in its sleeping bot's queue (the same file the bot's «включить» carries into the session — 935/937). */
function queueFor(root, id, text) {
  const file = path.join(root, 'data', 'services', id, 'wake', 'pending.json')
  let p = null
  try { p = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { /* nothing waits */ }
  p = p && Array.isArray(p.items) ? p : { id: crypto.randomBytes(6).toString('hex'), createdAt: new Date().toISOString(), items: [], asked: [] }
  p.items.push({ kind: 'call', text, from: 'node', about: 'person-cancelled', declineUrl: '', at: new Date().toISOString() })
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(p, null, 2))
}

/**
 * @param {string} root @param {string} id the card @param {{ head?: (kind: string, who: string) => string, wake?: Function | null }} o
 * → { ok: true, who, told: 'woken' | 'queued' | 'not-woken' } | { ok: false, reason: 'gone' | 'card-keeps-claude' }
 */
async function cancel(root, id, { head = () => '', wake = null } = {}) {
  const card = asks.open(root).find((a) => a.id === id)
  if (!card) return { ok: false, reason: 'gone' }
  if (keeps(card)) return { ok: false, reason: 'card-keeps-claude' }
  // 945: a cancel is never «done» — its checklist step stays 🔴 and waits for a new card; the next card of the queue shows
  asks.drop(root, id, { by: 'person' })
  const who = typeof card.by === 'string' && card.by ? card.by : 'build'
  const text = `${head('person-cancelled', who)}The person cancelled your card ${id} (${card.at}): «${String(card.text).slice(0, 300)}». Put it anew with npm run ask-person only when your work truly stands without it — its first words say why; otherwise note in your records: «the old task was cancelled by the person».`
  let told = 'not-woken'
  if (who === 'build') {
    if (typeof wake === 'function') { try { const r = await wake('build', { text, from: 'node', confirmed: true }); told = r?.ok ? 'woken' : 'not-woken' } catch { /* the log names it */ } }
  } else {
    try { queueFor(root, who, text); told = 'queued' } catch { /* the log names it */ }
  }
  try { fs.appendFileSync(path.join(root, 'data', 'node', 'cancelled-cards.jsonl'), `${JSON.stringify({ at: new Date().toISOString(), id, by: who, text: String(card.text).slice(0, 300), told })}\n`) } catch { /* the card is closed either way */ }
  return { ok: true, who, told }
}

module.exports = { cancel, keeps }
