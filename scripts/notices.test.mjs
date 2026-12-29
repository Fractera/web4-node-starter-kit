// Node step 893-2: the notices the core's bot said are kept with their words until the person marks them «Понятно».
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const n = createRequire(import.meta.url)(join(ROOT, 'lib', 'node', 'notices.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'notices-'))

await t('a reminder is kept with its words and shown open, newest first', () => {
  const a = n.add(tmp, { kind: 'reminder', from: 'dqtfc', who: 'Рома 2', text: 'Выпить воды' })
  const b = n.add(tmp, { kind: 'missed', from: 'a7v66', text: 'Утренний отчёт не запустился' })
  assert.match(a.id, /^[a-f0-9]{8}$/)
  assert.deepEqual(n.open(tmp).map((x) => x.id), [b.id, a.id])
  assert.equal(n.open(tmp)[1].text, 'Выпить воды')
})
await t('«Понятно» marks it once and it leaves the carousel (negative: a second press, an unknown id → null)', () => {
  const [first] = n.open(tmp)
  assert.ok(n.seen(tmp, first.id))
  assert.equal(n.seen(tmp, first.id), null)
  assert.equal(n.seen(tmp, 'deadbeef'), null)
  assert.ok(!n.open(tmp).some((x) => x.id === first.id))
})
await t('an element marks only its own notice', () => {
  const [own] = n.open(tmp)
  assert.equal(n.seen(tmp, own.id, { from: 'k9u76' }), null)
  assert.ok(n.seen(tmp, own.id, { from: own.from }))
})
await t('account is an act with its own card, not a notice; load is kept until its action card exists; empty words are not kept', () => {
  assert.equal(n.add(tmp, { kind: 'account', from: 'build', text: 'x' }), null)
  assert.ok(n.add(tmp, { kind: 'load', from: 'build', text: 'усыпить cck60?' }))
  assert.equal(n.add(tmp, { kind: 'reminder', from: 'build', text: '   ' }), null)
})
await t('933-fix: three battery signals → ONE open battery card (the newest); another kind and another element untouched', () => {
  const other = n.add(tmp, { kind: 'reminder', from: 'build', text: 'Позвонить' })
  const foreign = n.add(tmp, { kind: 'battery', from: 'k9u76', text: 'чужая батарея' })
  for (const p of [9, 8, 4]) n.add(tmp, { kind: 'battery', from: 'build', text: `Заряд ноутбука ${p} %` })
  const mine = n.open(tmp).filter((x) => x.kind === 'battery' && x.from === 'build')
  assert.deepEqual(mine.map((x) => x.text), ['Заряд ноутбука 4 %'])
  assert.ok(n.open(tmp).some((x) => x.id === other.id) && n.open(tmp).some((x) => x.id === foreign.id))
  assert.ok(n.read(tmp).filter((x) => x.kind === 'battery' && x.from === 'build' && x.replacedBy).length === 2, 'the old two are marked replaced')
})
await t('933-fix: «Понятно» on a grouped card closes every open card of its group (negative: a reminder stays open)', () => {
  const list = n.read(tmp)
  // two open of one group, as an old file written before the fix holds them
  const stamp = new Date().toISOString()
  list.push({ id: 'aaaa0001', at: stamp, from: 'build', who: null, kind: 'battery', text: 'старая 1', seenAt: null })
  list.push({ id: 'aaaa0002', at: stamp, from: 'build', who: null, kind: 'battery', text: 'старая 2', seenAt: null })
  writeFileSync(n.file(tmp), JSON.stringify(list))
  assert.ok(n.seen(tmp, 'aaaa0002'))
  assert.equal(n.open(tmp).filter((x) => x.kind === 'battery' && x.from === 'build').length, 0)
  assert.ok(n.open(tmp).some((x) => x.kind === 'reminder' && x.text === 'Позвонить'))
  assert.ok(n.open(tmp).some((x) => x.kind === 'battery' && x.from === 'k9u76'), 'another element\'s group is not closed')
})
await t('only the last 50 are kept', () => {
  for (let i = 0; i < 60; i++) n.add(tmp, { kind: 'reminder', from: 'k9u76', text: `n${i}` })
  assert.equal(n.read(tmp).length, 50)
  assert.equal(n.open(tmp)[0].text, 'n59')
})

// 1002 (Roma 3855): what the elements say of their work — a room of its own, read as a list, closed by one press
await t('1002: 700 words of ten elements leave every open reminder where it is and stop at the 500 of their own room', () => {
  const before = n.open(tmp).map((x) => x.id)
  for (let i = 0; i < 700; i++) n.add(tmp, { kind: 'words', from: `el${i % 10}`, who: `Элемент ${i % 10}`, text: `слова ${i}` })
  assert.deepEqual(n.open(tmp).filter((x) => !x.quiet).map((x) => x.id), before, 'not one reminder was pushed out')
  assert.equal(n.quietOpen(tmp).length, n.KEEP_QUIET)
  assert.equal(n.quietOpen(tmp)[0].text, 'слова 699')
  assert.ok(n.quietOpen(tmp).every((x) => x.kind === 'words'))
})
await t('1002: the clock\'s words are quiet only when their sender says so (negative: a reminder never is, an old entry has no mark)', () => {
  assert.equal(n.add(tmp, { kind: 'work', from: 'el1', text: 'сводка готова', quiet: true }).quiet, true)
  assert.equal(n.add(tmp, { kind: 'missed', from: 'el1', text: 'напоминание не пришло' }).quiet, undefined)
  assert.equal(n.add(tmp, { kind: 'reminder', from: 'el1', text: 'Позвонить', quiet: true }).quiet, undefined)
  assert.equal(n.add(tmp, { kind: 'battery', from: 'el1', text: '9 %', quiet: true }).quiet, undefined)
})
await t('1002: «Прочитано всё» marks what the list showed; what came after it stays (negative: a moment that is no date marks nothing)', async () => {
  const upto = n.quietOpen(tmp)[0].at
  await new Promise((r) => setTimeout(r, 5))
  const later = n.add(tmp, { kind: 'words', from: 'el3', text: 'уже после' })
  const loud = n.open(tmp).filter((x) => !x.quiet).length
  assert.equal(n.seenQuiet(tmp, 'вчера'), 0)
  assert.equal(n.seenQuiet(tmp, undefined), 0)
  assert.equal(n.seenQuiet(tmp, upto), n.KEEP_QUIET - 1, 'the whole list but the one that came after')
  assert.deepEqual(n.quietOpen(tmp).map((x) => x.id), [later.id])
  assert.equal(n.open(tmp).filter((x) => !x.quiet).length, loud, 'no reminder was closed by it')
  assert.equal(n.seenQuiet(tmp, upto), 0, 'a second press finds nothing')
})

// 967-1 (Roma, Telegram 1064): a reminder's card — «Отложить» with six times, «Выполнено», its words without a bare address
const { addReminder, listReminders } = await import(join(ROOT, 'lib', 'main-agent-cron', 'reminders.mjs'))
const win = createRequire(import.meta.url)(join(ROOT, 'lib', 'node', 'tg-app', 'reminder-window.cjs'))
const talk = createRequire(import.meta.url)(join(ROOT, 'lib', 'node', 'notice-talk.cjs'))
await t('967-1: «Отложить» times — six, each the moment itself, nobody\'s wall (negative: 45 minutes, a string → refused)', () => {
  const now = new Date(2026, 11, 14, 15, 20, 45)
  assert.deepEqual(n.SNOOZE, [30, 60, 240, 1440, 10080, 43200])
  assert.equal(n.snoozeAt(30, now), now.getTime() + 30 * 60_000)
  assert.equal(n.snoozeAt(240, now), now.getTime() + 240 * 60_000)
  assert.equal(n.snoozeAt(1440, now), now.getTime() + 1440 * 60_000)
  assert.equal(n.snoozeAt(43200, now), now.getTime() + 43200 * 60_000, 'a month is 30 days')
  assert.equal(n.snoozeAt(45, now), null)
  assert.equal(n.snoozeAt('30', now), null)
})
await t('967-1: the window offers the same six times the door accepts', () => {
  assert.ok(win.SOURCE.includes(`var SNOOZE=[${n.SNOOZE.join(',')}]`))
})
await t('967-1: find gives an open notice only (negative: a closed one, an unknown id → null)', () => {
  const a = n.add(tmp, { kind: 'reminder', from: 'tinhp', who: 'Личный штаб', text: 'Узнать у ядра' })
  assert.equal(n.find(tmp, a.id).who, 'Личный штаб')
  n.seen(tmp, a.id)
  assert.equal(n.find(tmp, a.id), null)
  assert.equal(n.find(tmp, 'ffffffff'), null)
})
await t('967-1: a reminder put off keeps its element and name for the minute it comes back (negative: a bad element id is not kept)', () => {
  const ms = n.snoozeAt(30)
  const r = addReminder(tmp, { ms, text: 'Узнать у ядра', notice: { from: 'tinhp', who: 'Личный штаб' } })
  assert.equal(r.ok, true)
  const e = listReminders(tmp).find((x) => x.id === r.id)
  assert.deepEqual(e.notice, { from: 'tinhp', who: 'Личный штаб' })
  assert.equal(e.message, 'Узнать у ядра')
  const bad = addReminder(tmp, { ms, text: 'x', notice: { from: '../core', who: 'x' } })
  assert.equal(listReminders(tmp).find((x) => x.id === bad.id).notice, undefined)
})
await t('967-1: the card\'s words lose a bare address and keep the rest', () => {
  const src = win.SOURCE
  const body = src.slice(src.indexOf('function plainText'), src.indexOf('function dayOf'))
  const plainText = new Function(`${body}; return plainText`)()
  const text = 'Узнать у ядра, кто «Дизайн»\n💬 «SEO элемента «Дизайн»: первые шаги» — https://tinhp.fractera.ai/en/tg/projects/product/fractera/mxn9ur214f8a69f7'
  assert.equal(plainText(text), 'Узнать у ядра, кто «Дизайн»\n💬 «SEO элемента «Дизайн»: первые шаги»')
  assert.equal(plainText('https://a.b/c'), '', 'a line of a bare address alone goes')
  assert.equal(plainText('Выпить воды'), 'Выпить воды')
})
await t('967-1 (Roma 1072): the matter\'s address becomes «Desktop» and «Telegram Mini App» — the start_param is the matter id (negative: no address → null, a strange last part → no start_param)', () => {
  const src = win.SOURCE
  const body = src.slice(src.indexOf('function plainText'), src.indexOf('function dayOf'))
  const matterLink = new Function(`${body}; return matterLink`)()
  assert.deepEqual(matterLink('Узнать\n💬 «SEO» — https://tinhp.fractera.ai/en/tg/projects/product/fractera/mxn9ur214f8a69f7'), { url: 'https://tinhp.fractera.ai/en/tg/projects/product/fractera/mxn9ur214f8a69f7', param: 'mxn9ur214f8a69f7' })
  assert.equal(matterLink('Выпить воды'), null)
  assert.equal(matterLink('см. https://a.b/c/x.y').param, null, 'a dot is not allowed in start_param')
  assert.ok(src.includes("post('web_app_open_tg_link',{path_full:'/'+bot+(ml&&ml.param?'?startapp='+ml.param:'')})"))
})

// 967-2 (Roma 1075, 1080, 1082): the talk behind a reminder — Telegram only, that element only, 10 at a time, another owner's refused
const box = mkdtempSync(join(tmpdir(), 'notice-talk-'))
mkdirSync(join(box, 'data', 'node', 'memory', 'episodes'), { recursive: true })
mkdirSync(join(box, 'WEB4-ITEMS-REGISTRY'), { recursive: true })
writeFileSync(join(box, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [{ id: 'shtab', kind: 'user', app: 'project' }, { id: 'yulia', kind: 'user', app: 'own' }] }))
const row = (min, who, text, { agent = 'shtab', via = 'telegram', session = 's1' } = {}) => JSON.stringify({ t: new Date(Date.UTC(2026, 11, 10, 9, min)).toISOString(), agent, session, who, via, text })
const rows = []
for (let i = 0; i < 14; i++) rows.push(row(i * 2, i % 2 ? 'agent' : 'person', i % 2 ? `Рабочий процесс Ответ про погоду ${i}` : `Какая погода сегодня ${i}`))
rows.push(row(30, 'person', 'Подключи Google Analytics с тегами на сайт дизайна'), row(31, 'agent', 'Строительный процесс Подключил Google Analytics: теги стоят на всех страницах.'))
rows.push(row(40, 'person', 'А что с отпуском в марте?'), row(41, 'agent', 'Отпуск: билеты смотрю.'))
rows.push(row(32, 'agent', 'возьму значок корзины из готовых частей', { via: 'terminal' }), row(33, 'person', 'чужой разговор', { agent: 'other' }), row(34, 'node', '⟦node · task⟧', { via: 'core' }))
rows.push(row(35, 'person', 'Секрет Юли', { agent: 'yulia' }))
writeFileSync(join(box, 'data', 'node', 'memory', 'episodes', '2026-12.jsonl'), rows.join('\n') + '\n')
const at = new Date(Date.UTC(2026, 11, 14, 12, 0)).toISOString()
await t('967-2: only that element\'s Telegram words — no terminal, no other element, no node lines; the process word is not shown', () => {
  const r = talk.rowsOf(box, 'shtab')
  assert.equal(r.length, 18)
  assert.ok(r.every((x) => x.agent === 'shtab' && x.via === 'telegram' && (x.who === 'person' || x.who === 'agent')))
  assert.ok(r.some((x) => x.shown === 'Подключил Google Analytics: теги стоят на всех страницах.' && x.text.startsWith('Строительный процесс')), 'the row stays as the diary keeps it (its vector id)')
})
await t('967-2: the first page opens where the matter was talked about and ends with its answer; older above, newer below', async () => {
  const r = await talk.talk(box, { from: 'shtab', text: 'Узнать у ядра, кто «Дизайн», и подключить Google Analytics с тегами', at })
  assert.equal(r.ok, true)
  assert.equal(r.found, 'found')
  assert.equal(r.lines.length, 10)
  assert.equal(r.lines.at(-1).text, 'Подключил Google Analytics: теги стоят на всех страницах.')
  assert.equal(r.more, true)
  assert.equal(r.newer, true, 'the March talk lies below the first page')
  const up = await talk.talk(box, { from: 'shtab', text: 'x' }, { before: r.lines[0].t })
  assert.equal(up.lines.length, 6)
  assert.equal(up.more, false)
  const down = await talk.talk(box, { from: 'shtab', text: 'x' }, { after: r.lines.at(-1).t })
  assert.deepEqual(down.lines.map((l) => l.text), ['А что с отпуском в марте?', 'Отпуск: билеты смотрю.'])
  assert.equal(down.newer, false)
})
await t('967-2: nothing found — the last words before the reminder (negative: another owner\'s app, a bad id, a bad cursor are refused)', async () => {
  const r = await talk.talk(box, { from: 'shtab', text: 'Купить велосипед', at })
  assert.equal(r.found, 'last')
  assert.equal(r.lines.at(-1).text, 'Отпуск: билеты смотрю.')
  assert.deepEqual(await talk.talk(box, { from: 'yulia', text: 'Секрет', at }), { ok: false, reason: 'own-app' })
  assert.deepEqual(await talk.talk(box, { from: '../core', text: 'x', at }), { ok: false, reason: 'no-agent' })
  assert.deepEqual(await talk.talk(box, { from: 'shtab', text: 'x' }, { before: 'yesterday' }), { ok: false, reason: 'bad-cursor' })
})
rmSync(box, { recursive: true, force: true })

rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `===NOTICES_FAILED=== ${passed} passed` : `===NOTICES_OK=== ${passed} passed`)
