// Core step 1011-14 — how the routers and the engine's packs ask a head (lib/agent-kit/router-run.cjs): one line of text by the form, its check, the second try through the tool, the letter of the quick router.
// No model: the program is a stand-in.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const R = createRequire(import.meta.url)('../lib/agent-kit/router-run.cjs')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const answers = (...list) => { const calls = []; return { calls, run: (bin, args, opts, done) => { calls.push({ args, opts }); const a = list[Math.min(calls.length, list.length) - 1]; done(a instanceof Error ? a : null, a instanceof Error ? '' : JSON.stringify({ type: 'result', total_cost_usd: 0.001, usage: { input_tokens: 2, output_tokens: 10 }, ...a })) } } }
const GOOD = '{"parts":[{"desk":"answer","text":"Привет","reply":"Привет!"}],"displeased":false,"sure":true}'

await t('the form is asked in text: no tool, bare, nothing but the question goes out, in a folder of this process', async () => {
  const w = answers({ result: GOOD }), r = await R.decide('Message: «Привет»', { run: w.run }), { args, opts } = w.calls[0]
  assert.equal(r.decision.parts[0].reply, 'Привет!')
  assert.ok(R.bareOk(args) && !args.includes('--json-schema') && opts.env.DISABLE_TELEMETRY === '1' && opts.cwd.endsWith('empty') && existsSync(opts.cwd))
  assert.equal(w.calls.length, 1)
})
await t('out of the form — once more through the tool, both are paid for; a limit or a failure is not asked again', async () => {
  for (const broken of ['I think it is a plan', '{"parts":[{"desk":"nowhere","text":"x"}],"displeased":false,"sure":true}', '{"parts":[],"displeased":false,"sure":true}', '{"parts":[{"desk":"answer","text":"x"}],"sure":true}']) {
    const w = answers({ result: broken }, { structured_output: JSON.parse(GOOD) }), r = await R.decide('x', { run: w.run })
    assert.deepEqual([w.calls.length, w.calls[1].args.includes('--json-schema'), r.decision?.sure, r.again, r.tokens.out, r.usd], [2, true, true, true, 20, 0.002], broken)
  }
  const limit = answers({ is_error: true, result: 'You\'ve hit your limit' }), r = await R.decide('x', { run: limit.run })
  assert.deepEqual([limit.calls.length, r.decision, /hit your limit/.test(r.said)], [1, null, true])
  const failed = answers(new Error('gone')), f = await R.decide('x', { run: failed.run })
  assert.deepEqual([failed.calls.length, f.decision, f.err], [1, null, 'gone'])
})
await t('🔒 code believes no field: a needless one out of its form is dropped, a needed one breaks the whole', () => {
  const form = { type: 'object', required: ['a', 'list'], properties: { a: { type: 'boolean' }, b: { type: 'string', enum: ['x', 'y'] }, n: { type: 'integer' }, list: { type: 'array', maxItems: 2, items: { type: 'object', required: ['k'], properties: { k: { type: 'string' } } } } } }
  assert.deepEqual(R.fit({ a: true, b: 'z', n: '12', list: [{ k: 'q', odd: 1 }], more: 1 }, form), { a: true, n: 12, list: [{ k: 'q' }] })
  assert.deepEqual(R.fit({ a: false, b: null, list: [] }, form), { a: false, list: [] })
  assert.equal(R.fit({ a: false, list: [{ k: 'q' }, { no: 1 }] }, form), undefined)
  assert.equal(R.fit({ list: [] }, form), undefined)
  assert.deepEqual([R.fit('text', form), R.fit([], form), R.fit(null, form)], [undefined, undefined, undefined])
  assert.deepEqual([R.jsonIn('so: {"a":1} — that'), R.jsonIn('{"a":'), R.jsonIn('none')], [{ a: 1 }, null, null])
})
await t('the days stand by their names under the time, over the end of a year too; an input with no time is left as it is', () => {
  const s = R.withDays('Time now: 2026-12-30 09:00, Wednesday. About them.\nThe matter')
  assert.match(s, /^Time now: 2026-12-30 09:00, Wednesday\. About them\.\nThe days: Wed 2026-12-30 \(today\), Thu 2026-12-31 \(tomorrow\), Fri 2027-01-01, .*Wed 2027-01-13\nThe matter$/)
  assert.equal(R.withDays('The letter came on 2026-12-30'), 'The letter came on 2026-12-30')
})
await t('the ladder: doubt goes to the top once; a second witness of the same matter is enough', async () => {
  const doubt = '{"parts":[{"desk":"matter","matter":"m1","text":"x"}],"displeased":false,"sure":false}'
  const w = answers({ result: doubt }, { result: GOOD }), r = await R.route('x', { run: w.run })
  assert.deepEqual([w.calls.length, w.calls[1].args[w.calls[1].args.indexOf('--model') + 1], r.unsure, r.decision.sure], [2, 'opus', true, true])
  const two = answers({ result: doubt }), q = await R.route('x', { run: two.run, trust: (d) => d.parts[0].matter === 'm1' })
  assert.deepEqual([two.calls.length, q.unsure, q.decision.parts[0].matter], [1, false, 'm1'])
})
await t('the letter: read as soon as it can be no other, its number, one line without quotes; a word is no letter', () => {
  assert.deepEqual(R.letterOf('M2 «The gasket is here.»\nmore'), { letter: 'M', m: 2, moved: null, line: 'The gasket is here.' })
  assert.deepEqual([R.letterOf('H')?.letter, R.letterOf('**P** — Отлично')?.line, R.letterOf('Hello there'), R.letterOf('План готов'), R.letterOf('')], ['H', 'Отлично', null, null, null])
  assert.deepEqual([R.letterOf('L')?.letter, R.letterOf('L ', { whole: false })?.letter, R.letterOf('Let me see'), R.letterOf('L', { whole: false })], ['L', 'L', null, null])
  assert.deepEqual([R.letterOf('S', { whole: false }), R.letterOf('M', { whole: false }), R.letterOf('M1', { whole: false }), R.letterOf('S ', { whole: false })?.letter, R.letterOf('M12 T', { whole: false })?.m], [null, null, null, 'S', 12])
})
await t('the quick one: its letter is told before the line is whole; no letter, a failure, a limit — null, and nothing is guessed', async () => {
  const heard = [], run = (result, more = {}) => (bin, args, opts, done) => { for (const p of ['M', '1', ' Кран', ' готов']) opts.onText?.(p); heard.push(args); done(null, JSON.stringify({ type: 'result', result, usage: {}, ...more })) }, at = []
  const r = await R.quick('x', { run: run('M1 Кран готов'), onLetter: (l) => at.push(l) })
  assert.deepEqual([r.letter, r.m, r.line, at.length, at[0].letter, at[0].m], ['M', 1, 'Кран готов', 1, 'M', 1])
  assert.ok(R.bareOk(heard[0]) && heard[0].includes('--include-partial-messages') && /quick\.md$/.test(heard[0][heard[0].indexOf('--system-prompt-file') + 1]))
  assert.equal((await R.quick('x', { run: run('Конечно, помогу!') })).letter, null)
  const away = await R.quick('x', { run: run('P You\'ve hit your limit', { is_error: true }) }), alone = await R.ask('x', { run: run('You\'ve hit your limit', { is_error: true }) })
  assert.deepEqual([away.letter, away.refused, away.err, alone.text, alone.refused], [null, true, 'refused: P You\'ve hit your limit', null, true], 'a call turned away says why: it is no answer of a model')
  // 1036-6: they are in another place now — the mark before the letter, and nothing is told while it still comes
  const L = R.letterOf
  assert.deepEqual([L('[Europe/London] T С прибытием!'), L('T [Europe/London] С прибытием!'), L('[America/Argentina/Buenos_Aires] M2 Уже там'), L('[Etc/GMT+5] P ok').moved, L('[Токио] P Напомню').moved, L('T С прибытием!').moved],
    [{ letter: 'T', m: null, moved: 'Europe/London', line: 'С прибытием!' }, { letter: 'T', m: null, moved: 'Europe/London', line: 'С прибытием!' }, { letter: 'M', m: 2, moved: 'America/Argentina/Buenos_Aires', line: 'Уже там' }, 'Etc/GMT+5', 'Токио', null])
  for (const part of ['[', '[Europe/Lon', '[Europe/London]', '[Europe/London] ', '[Europe/London] T']) assert.equal(L(part, { whole: false }), null, part)
  assert.equal(L('[Europe/London] T ', { whole: false }).moved, 'Europe/London', 'the place is there with the letter: the work starts knowing it')
  assert.equal((await R.quick('x', { run: run('[Asia/Tokyo] P Запланирую!') })).moved, 'Asia/Tokyo')
  assert.deepEqual([(await R.quick('x', { run: (b, a, o, done) => done(new Error('no answer in 12 s')) })).letter], [null])
})
await t('what the quick one reads: the talk, the numbered matters, its own lines, the message, the language', () => {
  const s = R.quickText({ message: 'Готово', recent: ['HQ: Кран?'], cands: [{ title: 'Кран', place: 'Дом', state: 'open', next: 'мастер' }, { title: 'Ящик', state: 'waiting' }], lines: ['Рад!'] })
  assert.equal(s, 'The talk before:\n- HQ: Кран?\nOpen matters:\n1 «Кран» · Дом · next: мастер\n2 «Ящик» · waiting\nYour lines before: «Рад!»\nThe message: «Готово»\nThe line — in the language this message is written in, and that is not English.')
  assert.match(R.quickText({ message: 'x' }), /Open matters:\nnone\n/)
  // 1015: code says which language the message is not; of a number or a sign alone it says nothing
  assert.match(R.quickText({ message: 'Quiero una página', cands: [{ title: 'Reforma' }] }), /written in, and that is not Russian\.$/)
  assert.match(R.quickText({ message: 'Открой Mercadona' }), /written in, and that is not English\.$/)
  for (const m of ['77', '👍']) assert.match(R.quickText({ message: m }), /written in\.$/)
})
await t('the program is read as it speaks: the answer is taken while it still closes; a silent and a broken one are errors in their time', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'router-run-')), fake = (name, code) => { const f = join(dir, name); writeFileSync(f, `#!/usr/bin/env node\n${code}\n`); chmodSync(f, 0o755); return f }
  try {
    const slow = fake('slow', `console.log('{"type":"system"}'); console.log(JSON.stringify({ type: 'result', result: ${JSON.stringify(GOOD)}, usage: {} })); setTimeout(() => {}, 20000)`), from = Date.now(), r = await R.decide('x', { bin: slow })
    assert.ok(r.decision?.sure === true && Date.now() - from < 5000, `${Date.now() - from} ms`)
    assert.match((await R.decide('x', { bin: fake('mute', 'setTimeout(() => {}, 20000)'), timeoutMs: 700 })).err, /no answer in 1 s/)
    assert.match((await R.decide('x', { bin: fake('bad', 'console.error("no such model"); process.exit(3)') })).err, /no such model/)
    assert.ok((await R.decide('x', { bin: join(dir, 'absent') })).err)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
await t('🔒 the words of a person or of a letter go in by the program\'s own input: no command line of the computer shows them', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'router-words-')), log = join(dir, 'seen.jsonl'), SECRET = 'Код 4417 от сейфа, квартира Марины'
  // a stand-in that writes down what the whole computer sees of it, and what came in by its input
  const file = join(dir, 'claude')
  writeFileSync(file, `#!/usr/bin/env node
const { execFileSync } = require('node:child_process'), fs = require('node:fs')
let ps = null
try { ps = execFileSync('ps', ['-ww', '-o', 'args=', '-p', String(process.pid)], { encoding: 'utf8' }) } catch { /* no ps here: the arguments themselves are looked at */ }
const input = fs.readFileSync(0, 'utf8')
fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify({ argv: process.argv.slice(2), ps, input }) + '\\n')
console.log(JSON.stringify({ type: 'result', result: process.argv.includes('--json-schema') ? '' : 'Q', structured_output: undefined, usage: {} }))\n`)
  chmodSync(file, 0o755)
  const seen = () => readFileSync(log, 'utf8').trim().split('\n').map((x) => JSON.parse(x)), shows = (row) => [...row.argv, row.ps ?? ''].some((x) => x.includes('4417') || x.includes('Марины'))
  try {
    await R.decide(SECRET, { bin: file }) // the form in text, then the form as a tool: both
    await R.quick(SECRET, { bin: file })
    await R.ask(SECRET, { bin: file })
    assert.deepEqual(seen().map((x) => [x.input, shows(x), x.argv[0]]), Array(4).fill([SECRET, false, '-p']))
    // the days are put into the input too, never lost on the way
    await R.decide(`Time now: 2026-12-30 09:00\n${SECRET}`, { bin: file })
    assert.match(seen().at(-1).input, /The days: Wed 2026-12-30 \(today\)[\s\S]*4417/)
    // negative control: the old way, the words as an argument, is seen by the same look
    execFileSync(file, ['-p', SECRET], { input: '' })
    assert.equal(shows(seen().at(-1)), true)
    // a head that ends before it read a long letter is an answer or an error of its own, never a broken pipe of ours
    const deaf = join(dir, 'deaf'); writeFileSync(deaf, '#!/usr/bin/env node\nprocess.stdin.destroy(); console.error("no such model"); process.exit(3)\n'); chmodSync(deaf, 0o755)
    assert.match((await R.decide('x'.repeat(400_000), { bin: deaf })).err, /no such model/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
console.log(`${passed} passed`)
