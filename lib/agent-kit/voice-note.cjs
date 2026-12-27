#!/usr/bin/env node
// A VOICE NOTE OF THE PERSON IS THEIR WORDS (core step 1024; Roma, 2026-12-27, Telegram 5164: «Взаимодействие с делами и в основном чате и в чате дела должно происходить при помощи голосовых в том числе»; the drawing of
// the bot he agreed to, card 8b980b93). Until then a voice note went past the router and woke the HQ's agent: it downloaded the file, had it written down and only then read it.
// Now code does it, no model of Claude: the file by the bot's own token → the core's door `/api/transcribe` (OpenAI, the node's key, the person's language) → words, and the router reads them as if they were typed.
// 🔒 The sound stays in memory and is written nowhere; neither the token nor the key goes into a log or an answer. Nothing was heard (no key, no words, too long, Telegram silent) — `ok: false`, and the agent has the note.
const fs = require('node:fs')
const path = require('node:path')

/** A longer one is a story and no order: the agent hears it. Telegram's voice takes 3 to 6 KB a second, so these are ten minutes or so. */
const MOST = 3 * 1024 * 1024
const FILE_MS = 15_000
const WORDS_MS = 45_000
/** Telegram's own path of a file: «voice/file_12.oga». */
const PLACE = /^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+){1,3}$/

const portOf = (root) => { try { return Number(JSON.parse(fs.readFileSync(path.join(root, 'logs', 'runtime.json'), 'utf8')).port) || 24680 } catch { return 24680 } }

/** `voice` — { id, size } of a channel message → { ok, text } | { ok: false, why }. @param {any} [o] */
async function hear(root, element, voice, { token = null, lang = '', most = MOST, fetchImpl = fetch, keyFor = null } = {}) {
  if (!token) return { ok: false, why: 'no bot token' }
  if (voice.size > most) return { ok: false, why: 'too long' }
  try {
    const about = await (await fetchImpl(`https://api.telegram.org/bot${token}/getFile`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ file_id: voice.id }), signal: AbortSignal.timeout(FILE_MS) })).json()
    const place = String(about?.result?.file_path ?? '')
    if (!about?.ok || !PLACE.test(place) || place.includes('..')) return { ok: false, why: 'telegram gave no file' }
    const got = await fetchImpl(`https://api.telegram.org/file/bot${token}/${place}`, { signal: AbortSignal.timeout(FILE_MS) })
    if (!got.ok) return { ok: false, why: `telegram answered ${got.status}` }
    const sound = Buffer.from(await got.arrayBuffer())
    if (!sound.length || sound.length > most) return { ok: false, why: sound.length ? 'too long' : 'an empty file' }
    const form = new FormData()
    // Telegram names it .oga; the service knows the very same container as .ogg
    form.append('audio', new Blob([sound], { type: 'audio/ogg' }), 'voice.ogg')
    if (/^[a-z]{2}(?:-|$)/i.test(lang)) form.append('language', lang.slice(0, 2).toLowerCase())
    const key = (keyFor ?? require('../node/element-call-key.cjs').keyFor)(element, { root })
    const r = await fetchImpl(`http://localhost:${portOf(root)}/api/transcribe?item=${encodeURIComponent(element)}`, { method: 'POST', headers: { 'X-Node-Key': key }, body: form, signal: AbortSignal.timeout(WORDS_MS) })
    const b = await r.json().catch(() => null), text = String(b?.text ?? '').trim()
    return b?.ok && text ? { ok: true, text } : { ok: false, why: b?.ok ? 'no words in it' : `not written down: ${String(b?.reason ?? r.status).slice(0, 60)}` }
  } catch (e) { return { ok: false, why: `it broke off: ${e?.name ?? 'error'}` } } // its message may hold the address with the token
}

module.exports = { hear, MOST }
