'use strict'
// THE NODE'S OPENAI KEY CARD — ONE, PUT WHEN A KEY IS MISSING OR DEAD (node step 901-7). Roma, 2026-12-03, Telegram 3174: «если расшифровка
// записей не проходит по вине отсутствие ключа OpenAI то об этом нужно прямо сказать и вывести карточку для ввода ключа OpenAI». The
// same card `npm run openai-key` puts (the form, the live check with OpenAI, only a working key kept); never two at once. No model.
const fs = require('node:fs')
const path = require('node:path')
const asks = require('./person-asks.cjs')
const tg = require('./person-asks-telegram.cjs')

const WORDS = {
  ru: { text: 'Введите ключ OpenAI узла — без него не работают голосовые, переводы и глубокая память', why: 'ключ вашего аккаунта OpenAI вводите только вы; узел проверит его у OpenAI и сохранит только рабочий' },
  en: { text: 'Type the node\'s OpenAI key — voice notes, translations and the deep memory need it', why: 'only you type the key of your OpenAI account; the node checks it with OpenAI and keeps only a working one' },
}
// the refusals a new key cures, and the ones only money at OpenAI cures
const KEY = new Set(['no-key', 'bad-key'])
const MONEY = new Set(['no-funds', 'spend-limit', 'usage-limit'])

function lang(root) {
  try { return String(JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', 'build', 'channel', 'telegram', 'person.json'), 'utf8')).lang ?? 'ru').startsWith('ru') ? 'ru' : 'en' } catch { return 'ru' }
}

/** The open OpenAI key card, put now if none waits (announced in Telegram once). Resolves its id. */
async function ensure(root) {
  const waiting = asks.open(root).find((a) => a.secret?.kind === 'openai' && !a.secret.element)
  if (waiting) return waiting.id
  const w = WORDS[lang(root)]
  const a = asks.add(root, { text: w.text, why: w.why, by: 'build', secret: { kind: 'openai' } })
  const t = await tg.announce(root, a).catch(() => ({ sent: 0 }))
  if (t.sent) asks.setTg(root, a.id, { via: t.via, sent: t.sent })
  return a.id
}

/** A refusal of OpenAI in the person's words: `{ reason: 'openai-key', card }` (a key cures it), `{ reason: 'openai-money' }`, or null. */
async function forRefusal(root, reason) {
  if (KEY.has(reason)) return { reason: 'openai-key', card: await ensure(root) }
  if (MONEY.has(reason)) return { reason: 'openai-money' }
  return null
}

module.exports = { ensure, forRefusal, KEY, MONEY }
