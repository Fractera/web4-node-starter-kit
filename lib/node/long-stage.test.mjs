// A LONG STAGE OF AN UPDATE IN THE PERSON'S CHAT (node step 1032, part 4; fractera.ai, 28 Dec 2026: 82 minutes without a word). A stand-in for
// Telegram keeps the chat as the person sees it: what was sent, edited and removed. The law: one message alive at any moment, the last word is the
// result, and a result that no build message waits for comes as a NEW message, heard. Run: node lib/node/long-stage.test.mjs
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const notice = createRequire(import.meta.url)('./tg-build-notice.cjs')
const base = mkdtempSync(join(tmpdir(), 'long-stage-'))
let chat = new Map()
let last = 0
let deaf = false
const calls = []
globalThis.fetch = async (url, init) => {
  const method = String(url).split('/').pop()
  const b = JSON.parse(init?.body ?? '{}')
  if (deaf) throw new Error('fetch failed')
  calls.push(method)
  // 639: исчезает — a stand-in of Telegram, nothing is sent
  if (method === 'sendMessage') { chat.set(++last, { text: b.text, quiet: !!b.disable_notification }); return { json: async () => ({ ok: true, result: { message_id: last } }) } }
  if (method === 'editMessageText') { const m = chat.get(b.message_id); if (!m || m.text === b.text) return { json: async () => ({ ok: false }) }; m.text = b.text; return { json: async () => ({ ok: true, result: { message_id: b.message_id } }) } }
  if (method === 'deleteMessage') { chat.delete(b.message_id); return { json: async () => ({ ok: true, result: true }) } }
  return { json: async () => ({ ok: true, result: true }) }
}
let n = 0
/** A node whose main bot speaks to one person; a fresh chat. */
function node(lang = 'ru') {
  const root = join(base, `n${++n}`)
  const tg = join(root, 'data', 'services', 'build', 'channel', 'telegram')
  mkdirSync(tg, { recursive: true }); mkdirSync(join(root, 'logs'), { recursive: true })
  writeFileSync(join(tg, '.env'), 'TELEGRAM_BOT_TOKEN=T-build\n'); writeFileSync(join(tg, 'access.json'), '{"allowFrom":["7"]}'); writeFileSync(join(tg, 'person.json'), JSON.stringify({ lang }))
  chat = new Map(); calls.length = 0
  return root
}
const alive = () => [...chat.values()].map((m) => m.text)
const only = () => { assert.equal(chat.size, 1, `one message alive, not ${chat.size}: ${alive().join(' | ')}`); return [...chat.entries()][0] }
const file = (root) => join(root, 'data', 'node', 'tg-build.json')
const mail = { name: 'Почта', what: 'check', step: 'scripts/check-i18n.mjs', min: 3, at: 8, of: 13 }
let passed = 0
const t = async (name, fn) => { await fn(); passed++; console.log(`  ✓ ${name}`) }

try {
  await t('the words: the stage, the element, its step, the minutes; the return, a cut run and the core in their own words', () => {
    const w = (lang, x) => notice.stillWords(lang, { stage: 'elements', min: 12, now: null, ...x })
    assert.equal(w('ru', { now: mail }), '⏳ Обновление идёт: элементы, уже 12 мин. Сейчас «Почта», 8 из 13: проверка scripts/check-i18n.mjs, 3 мин. Ничего делать не нужно, итог допишу сюда.')
    assert.equal(w('ru', { stage: 'arrivals', now: { name: 'Почта', what: 'deps', min: 1 } }), '⏳ Обновление идёт: новые элементы, уже 12 мин. Сейчас «Почта»: ставлю библиотеки. Ничего делать не нужно, итог допишу сюда.')
    assert.equal(w('ru', { stage: 'guards' }), '⏳ Обновление идёт: сторожа сборки, уже 12 мин. Ничего делать не нужно, итог допишу сюда.')
    assert.match(w('ru', { returning: true, stage: 'core' }), /^⏳ Обновление не прошло, узел возвращается к прежней версии: уже 12 мин\./)
    assert.match(w('ru', { stage: 'recover' }), /^⏳ Обновление оборвалось, узел доводит дело сам: уже 12 мин\./)
    assert.match(w('ru', { stage: 'core' }), /^🔧 Ядро собирается уже 12 мин\./)
    assert.equal(w('en', { now: { ...mail, name: 'Mail' } }), '⏳ The update goes on: the elements, 12 min so far. Now «Mail», 8 of 13: the check scripts/check-i18n.mjs, 3 min. Nothing is needed from you, the result comes here.')
    for (const lang of ['ru', 'en']) for (const x of [{}, { now: mail }, { stage: 'core' }, { stage: 'recover' }, { returning: true }]) assert.doesNotMatch(w(lang, x), /[{}]|undefined|null/, `${lang} ${JSON.stringify(x)}`)
    assert.match(w('ru', { now: { ...mail, name: 'A$&B' } }), /«A\$&B»/, 'a name is never read as a pattern')
  })
  await t('a long stage that ends before the build: one message, edited in place; the result comes as a new one, heard, and the old one goes', async () => {
    const r = node()
    assert.equal(await notice.still(r, { stage: 'elements', min: 10, now: mail }), 1)
    const [first, m] = only(); assert.ok(m.quiet, 'where it stands does not ring')
    await notice.still(r, { stage: 'elements', min: 12, now: mail }); await notice.still(r, { stage: 'elements', min: 14, returning: true })
    const [same, text] = only(); assert.equal(same, first); assert.match(text.text, /возвращается к прежней версии: уже 14 мин/)
    const out = await notice.updateEnd(r, { kind: 'returned', stage: 'elements', cause: 'Почта: проверка', n: 12 })
    assert.equal(out.told, 1)
    const [id, end] = only(); assert.notEqual(id, first, 'a new message'); assert.ok(!end.quiet, 'it rings'); assert.match(end.text, /^🟠 Обновление не прошло на шаге «элементы»/)
    assert.equal(existsSync(file(r)), false)
  })
  await t('a whole update: the build\'s message takes the place of the first one, says its own minutes, then the new elements, then the result', async () => {
    const r = node()
    await notice.still(r, { stage: 'elements', min: 10, now: mail }); const [first] = only()
    assert.equal(await notice.start(r), 1)
    const [build, b] = only(); assert.notEqual(build, first); assert.match(b.text, /^🔧 Ядро собирается с /); assert.ok(!b.quiet)
    await notice.still(r, { stage: 'core', min: 16 }); assert.match(only()[1].text, /^🔧 Ядро собирается уже 16 мин/)
    await notice.end(r, true, { hold: true }); assert.match(only()[1].text, /^⏳ Ядро собрано/)
    await notice.still(r, { stage: 'core', min: 18 }); assert.match(only()[1].text, /^⏳ Ядро собрано/, 'a built core is never «building» again')
    await notice.still(r, { stage: 'arrivals', min: 11, now: { name: 'Браузер', what: 'build', min: 5 } }); assert.match(only()[1].text, /новые элементы, уже 11 мин\. Сейчас «Браузер»: сборка, 5 мин/)
    await notice.updateEnd(r, { kind: 'done', changes: 4, head: 'abc', n: 13 })
    const [id, end] = only(); assert.equal(id, build, 'the build\'s message takes the result, as before'); assert.match(end.text, /^🟢 Узел обновлён/); assert.equal(existsSync(file(r)), false)
  })
  await t('while the core builds nothing new is sent, not even over what an earlier stage said', async () => {
    const r = node()
    assert.equal(await notice.still(r, { stage: 'core', min: 12 }), 0); assert.equal(chat.size, 0)
    await notice.still(r, { stage: 'elements', min: 10 }); const was = only()[1].text
    assert.equal(await notice.still(r, { stage: 'core', min: 12 }), 0); assert.equal(only()[1].text, was)
  })
  await t('Telegram does not answer: nothing is written, nothing thrown, and the next word is sent', async () => {
    const r = node(); deaf = true
    assert.equal(await notice.still(r, { stage: 'elements', min: 10 }), 0); assert.equal(existsSync(file(r)), false)
    deaf = false
    assert.equal(await notice.still(r, { stage: 'elements', min: 12 }), 1); assert.match(only()[1].text, /уже 12 мин/)
    assert.equal(JSON.parse(readFileSync(file(r), 'utf8')).still, true)
  })
  await t('a node without a bot stays silent', async () => { const r = join(base, 'nobody'); mkdirSync(r); chat = new Map(); assert.equal(await notice.still(r, { stage: 'elements', min: 10 }), 0); assert.equal(chat.size, 0) })
} finally { rmSync(base, { recursive: true, force: true }) }
console.log(`${passed} passed`)
