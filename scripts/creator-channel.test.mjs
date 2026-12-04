// The creator channel's node half (node step 855-2/3, lib/node/creator-channel.cjs): identity, signature, redaction, fingerprint, the
// switch. Every check has its negative: a tampered report or a foreign key fails, a second report of the same fault folds, the switch off
// queues nothing, a secret never reaches the queue.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const cc = createRequire(import.meta.url)(join(dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'node', 'creator-channel.cjs'))
let failed = 0
const t = (name, fn) => { try { fn(); console.log(`  ✓ ${name}`) } catch (e) { failed += 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const root = mkdtempSync(join(tmpdir(), 'creator-channel-'))
const other = mkdtempSync(join(tmpdir(), 'creator-channel-b-'))

t('the identity is born once, the private key 0600, the ID from the public key', () => {
  const a = cc.identity(root)
  const b = cc.identity(root)
  assert.equal(a.id, b.id)
  assert.match(a.id, /^fr-[0-9a-f]{16}$/)
  // 873-1: Windows has no such modes (it answers 0666) — ✗ the line stopped the build's guards there since step 855
  if (process.platform !== 'win32') assert.equal(statSync(join(root, 'data', 'node', 'identity', 'node.key')).mode & 0o777, 0o600)
  assert.notEqual(cc.identity(other).id, a.id, 'another node — another ID')
})

const fault = { component: 'core-build', errorClass: 'prebuild-failed', summary: 'The build stopped at check:static', by: 'trigger' }
let env = null
t('a report is queued, signed and verifies', () => {
  const r = cc.report(root, fault, { commit: 'abc1234', site: 'https://example.org' })
  assert.ok(r.queued, JSON.stringify(r))
  env = JSON.parse(readFileSync(r.queued, 'utf8'))
  assert.equal(cc.verify(env), true)
  assert.equal(env.report.node.id, cc.identity(root).id)
})
t('negative: a changed word or another node\'s key does not verify', () => {
  assert.equal(cc.verify({ ...env, report: { ...env.report, summary: 'something else' } }), false)
  assert.equal(cc.verify({ ...env, publicKey: cc.identity(other).publicKey }), false)
})
t('the same fault the same day folds into one report; another fault is its own', () => {
  const again = cc.report(root, fault, { commit: 'abc1234' })
  assert.equal(again.count, 2)
  assert.ok(cc.report(root, { ...fault, errorClass: 'guard-refused-twice' }, { commit: 'abc1234' }).queued)
  assert.equal(cc.waiting(root).length, 2)
})
t('nothing private reaches the queue (tokens, keys, e-mail, phone, IP, the home folder)', () => {
  const dirty = 'bot 123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsawQ sk-proj-abcdefghijklmnop1234 ghp_abcdefghijklmnopqrstuvwxyz1234 SETTINGS_SECRET=xyz roma@example.com +34 612 345 678 10.0.0.12 /Users/romanbolshiyanov/web4'
  const r = cc.report(root, { ...fault, errorClass: 'leak-test', summary: dirty }, { commit: 'abc1234' })
  const s = JSON.parse(readFileSync(r.queued, 'utf8')).report.summary
  for (const bad of ['AAHdqTcv', 'sk-proj', 'ghp_', 'xyz', 'roma@', '612 345', '10.0.0.12', 'romanbolshiyanov']) assert.ok(!s.includes(bad), `${bad} leaked: ${s}`)
})
t('a Telegram chat id and a host with a person\'s name are cleaned; the node\'s own site and public services stay (aifa.dev 2026-11-25)', () => {
  const r = cc.report(root, { ...fault, errorClass: 'hosts-test', summary: 'chat_id 90413601 user: 5551234; ryabusmarina.ru and shop.ryabusmarina.ru failed, ryabusmarina.ru again; fractera.ai and github.com fine; example.org is ours; file quiz.json' }, { commit: 'abc1234', site: 'https://example.org' })
  const s = JSON.parse(readFileSync(r.queued, 'utf8')).report.summary
  assert.ok(!s.includes('90413601') && !s.includes('5551234'), s)
  assert.ok(!/ryabus/.test(s), s)
  assert.match(s, /\[domain #1\] and \[domain #2\] failed, \[domain #1\] again/)
  assert.match(s, /fractera\.ai and github\.com fine; example\.org is ours; file quiz\.json/)
})
t('the switch off — nothing is queued; on again — it is', () => {
  cc.setOn(root, false)
  assert.deepEqual(cc.report(root, { ...fault, errorClass: 'while-off' }), { off: true })
  cc.setOn(root, true)
  assert.ok(cc.report(root, { ...fault, errorClass: 'while-on' }).queued)
})
t('negative: a report without its component, class or summary is refused', () => {
  assert.ok(cc.report(root, { component: 'core-build', summary: 'x' }).refused)
  assert.ok(cc.report(root, { component: 'bad component!', errorClass: 'x', summary: 'x' }).refused)
})
t('Roma\'s shape of the text', () => {
  const s = cc.text(env.report, 'ru')
  assert.match(s, /^Я Fractera с ID: fr-[0-9a-f]{16}, мой сайт: https:\/\/example\.org, обнаружил потенциальную системную ошибку/)
  assert.match(s, /Кратко:\nThe build stopped/)
  assert.equal(cc.humanText(env.report, 'ru'), `Узел ${env.report.node.id} (https://example.org): The build stopped at check:static`, '908-1: an old report without `human` — its summary')
})

t('855-5: a failed build on an ordinary node queues one report; on the creator\'s own node it is skipped (negative)', () => {
  const out = cc.onBuildFailed(other, { what: 'core', summary: 'the core build FAILED: check:static refused 2 pages', facts: { commit: 'def5678' } })
  assert.ok(out.queued, JSON.stringify(out))
  const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
  const owner = createRequire(import.meta.url)(join(ROOT, 'lib', 'agent-kit', 'system-part.cjs')).knownOwner(ROOT)
  if (owner) assert.deepEqual(cc.onBuildFailed(ROOT, { what: 'core', summary: 'x' }), { skipped: 'creator-node' })
})

const inbox = createRequire(import.meta.url)(join(dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'node', 'creator-inbox.cjs'))
const fractera = mkdtempSync(join(tmpdir(), 'creator-inbox-'))
t('855-4: the door is inert without the inbox settings (every node but Fractera\'s)', () => {
  assert.equal(inbox.config(fractera), null)
})
t('878-2: «inbox on» needs no bot; the 877-1 setting still means on; «off» — inert (negative)', () => {
  const box = mkdtempSync(join(tmpdir(), 'creator-own-'))
  assert.equal(inbox.setInbox(box, true), true, 'on with no bot at all: the mailbox keeps reports, nothing is forwarded')
  assert.deepEqual(inbox.config(box), { on: true })
  writeFileSync(join(box, 'data', 'node', 'creator-inbox.json'), JSON.stringify({ own: true }))
  assert.deepEqual(inbox.config(box), { on: true }, 'fractera.ai switched on by 877-1 stays on')
  assert.equal(inbox.setInbox(box, false), false); assert.equal(inbox.config(box), null)
  assert.equal(cc.DOOR, 'https://architect.fractera.ai/api/creator/report', 'the door is Fractera\'s core, never the bare domain (root)')
  assert.equal(inbox.MAILBOX, 'https://architect.fractera.ai/api/creator/inbox')
  rmSync(box, { recursive: true, force: true })
})
t('855-4: the door — accepts a signed report once, folds the repeat, refuses a forgery and a changed key (negatives)', () => {
  const e = JSON.parse(readFileSync(join(other, 'data', 'node', 'creator-reports', cc.waiting(other)[0]), 'utf8'))
  const ok = inbox.accept(fractera, e)
  assert.equal(ok.status, 202)
  assert.deepEqual(inbox.waiting(fractera), [ok.name], '878-2: an accepted report is KEPT in the mailbox\'s queue')
  assert.match(ok.name, inbox.NAME)
  assert.equal(inbox.accept(fractera, e).status, 200, 'the same fingerprint folds')
  assert.equal(inbox.accept(fractera, { ...e, report: { ...e.report, summary: 'forged' } }).status, 401)
  const stranger = cc.identity(root)
  const forgedKey = { report: { ...e.report, fingerprint: 'ffffffffffffffff' }, publicKey: stranger.publicKey, signature: cc.sign(root, { ...e.report, fingerprint: 'ffffffffffffffff' }) }
  assert.equal(inbox.accept(fractera, forgedKey).status, 401, 'another key cannot speak for this node ID')
  assert.equal(inbox.accept(fractera, { nope: 1 }).status, 400)
  const sly = { ...e.report, fingerprint: '../../../x' }
  assert.equal(inbox.accept(fractera, { report: sly, publicKey: e.publicKey, signature: cc.sign(other, sly) }).status, 400, '878-2: a fingerprint is never a path')
})
await (async () => {
  const before = cc.waiting(other).length
  let out = await cc.flush(other, { fetchImpl: async () => ({ status: 404 }) })
  assert.equal(out.waiting, before, 'the door not there yet — everything waits')
  cc.setOn(other, false)
  let called = 0
  out = await cc.flush(other, { fetchImpl: async () => { called += 1; return { status: 202 } } })
  assert.equal(called, 0, 'off — not one call')
  cc.setOn(other, true)
  out = await cc.flush(other, { fetchImpl: async () => { called += 1; return { status: 202 } } })
  assert.equal(called, 0, 'on but never allowed by the architect — not one call (aifa.dev 2026-11-25)')
  cc.allow(other)
  out = await cc.flush(other, { fetchImpl: async () => ({ status: 202 }) })
  assert.equal(out.sent, before)
  assert.equal(cc.waiting(other).length, 0)
  console.log('  ✓ 855-4: flush — 404 keeps waiting, off or not yet allowed sends nothing, allowed + 202 moves to sent/')
})().catch((e) => { failed += 1; console.log(`  ✗ flush\n    ${e.message}`) })
t('the way back: a sent report whose fingerprint Fractera\'s core lists as fixed shows as closed; an unlisted one does not (negative)', () => {
  const sent = cc.closed(other)
  assert.deepEqual(sent, [], 'no creator-fixed.json in this root — nothing closed')
  const { mkdirSync: mk, writeFileSync: wr, readdirSync: rd } = createRequire(import.meta.url)('node:fs')
  const one = JSON.parse(readFileSync(join(other, 'data', 'node', 'creator-reports', 'sent', rd(join(other, 'data', 'node', 'creator-reports', 'sent'))[0]), 'utf8'))
  mk(join(other, 'lib', 'node'), { recursive: true })
  wr(join(other, 'lib', 'node', 'creator-fixed.json'), JSON.stringify({ [one.report.fingerprint]: { commit: 'f00dcafe', step: '855' }, ffff: { commit: 'x' } }))
  const c = cc.closed(other)
  assert.equal(c.length, 1)
  assert.equal(c[0].commit, 'f00dcafe')
})
// 878-2/878-3 (Roma 2363): the mailbox gives its queue ONLY to the creator's signed, fresh, never-replayed request; ack removes for good
await (async () => {
  const creator = mkdtempSync(join(tmpdir(), 'creator-mac-'))
  const { mkdirSync: mk } = createRequire(import.meta.url)('node:fs')
  mk(join(fractera, 'lib', 'node'), { recursive: true })
  writeFileSync(join(fractera, 'lib', 'node', 'creator-key.pem'), cc.identity(creator).publicKey)
  mk(join(creator, 'lib', 'node'), { recursive: true })
  writeFileSync(join(creator, 'lib', 'node', 'creator-key.pem'), cc.identity(creator).publicKey)
  assert.equal(inbox.isCreatorKey(creator), true); assert.equal(inbox.isCreatorKey(fractera), false, 'the mailbox\'s own node is not the creator')
  let last = null
  const box = async (_url, opts) => { last = JSON.parse(opts.body); const out = inbox.serve(fractera, last); return { status: out.status, json: async () => out.body } }
  const pulled = await inbox.ask(creator, 'pull', { fetchImpl: box })
  assert.equal(pulled.status, 200, JSON.stringify(pulled.body))
  assert.equal(pulled.body.appeals.length, 1); assert.equal(pulled.body.appeals[0].report.node.id, cc.identity(other).id)
  assert.equal(inbox.serve(fractera, last).status, 401, 'negative: the same request again is a replay')
  assert.equal(inbox.serve(fractera, last).body.reason, 'replayed')
  assert.equal((await inbox.ask(other, 'pull', { fetchImpl: box })).status, 401, 'negative: another node\'s key — not the creator')
  const stale = await inbox.ask(creator, 'pull', { fetchImpl: box, now: new Date(Date.now() - 6 * 60_000) })
  assert.equal(stale.status, 401); assert.equal(stale.body.reason, 'stale')
  await inbox.ask(creator, 'pull', { fetchImpl: async (_u, o) => { last = JSON.parse(o.body); return { status: 0, json: async () => null } } })
  const forged = { ...last, body: { ...last.body, action: 'ack', names: [pulled.body.appeals[0].name] } }
  assert.equal(inbox.serve(fractera, forged).body.reason, 'forged', 'negative: a body changed after signing does not fit its signature')
  assert.equal((await inbox.ask(creator, 'ack', { names: ['../../identity/node.key'], fetchImpl: box })).status, 400, 'negative: an ack names only appeals')
  assert.equal(inbox.waiting(fractera).length, 1, 'nothing left the queue before a good ack')
  const acked = await inbox.ask(creator, 'ack', { names: [pulled.body.appeals[0].name], fetchImpl: box })
  assert.equal(acked.body.acked, 1)
  assert.equal((await inbox.ask(creator, 'pull', { fetchImpl: box })).body.appeals.length, 0, 'an acked appeal never comes again')
  assert.equal(readdirSync(join(fractera, 'data', 'node', 'creator-inbox', 'delivered')).length, 1, 'kept in delivered/, never deleted')
  rmSync(creator, { recursive: true, force: true })
  console.log('  ✓ 878-2/878-3: the creator pulls once, acks for good; a replay, a stranger, a stale or changed request and a path are refused')
})().catch((e) => { failed += 1; console.log(`  ✗ 878-2/878-3: ${e.message}`) })
rmSync(fractera, { recursive: true, force: true })

// 908 (Roma 3440): a thin report never reaches the person; a long one arrives whole; Markdown sections by the template; 413 waits
t('908-2: a thin main-agent report is refused with the missing sections named; nothing is queued (negative first)', () => {
  const n = mkdtempSync(join(tmpdir(), 'creator-908-'))
  const r = cc.report(n, { component: 'memory', errorClass: 'recall-miss', summary: 'a phrase is not found', why: 'x', by: 'main-agent' }, {})
  assert.equal(r.refused, 'thin')
  for (const id of ['human', 'symptom', 'timeline', 'expected', 'got', 'why']) assert.ok(r.missing.some((m) => m.includes(`(${id},`)), `${id} named: ${r.missing}`)
  assert.equal(cc.waiting(n).length, 0)
  rmSync(n, { recursive: true, force: true })
})
t('908-1: a 20 000-character section arrives whole (no 1200 cut), signed; a report over 200 KB is refused (negative)', () => {
  const n = mkdtempSync(join(tmpdir(), 'creator-908b-'))
  const long = `${'The recall answered nothing for a phrase kept the same day. '.repeat(330)}END-OF-SECTION`
  assert.ok(long.length > 19_000)
  const full = { human: 'The deep memory does not find a phrase it kept an hour ago when asked in other words.', summary: 'recall misses a phrase kept today', symptom: long, timeline: 'npm run remember -- "…" at 10:00, then npm run remind -- "<other words>" at 11:00 — nothing found.', expected: 'the kept phrase with its date', got: '«nothing found» with score 0.31', why: 'the memory is a native element every node runs; the miss comes from its threshold, not from this node\'s data or settings.', by: 'main-agent' }
  const r = cc.report(n, { component: 'memory', errorClass: 'recall-miss', ...full }, {})
  assert.ok(r.queued, JSON.stringify(r))
  const env2 = JSON.parse(readFileSync(r.queued, 'utf8'))
  assert.ok(env2.report.symptom.endsWith('END-OF-SECTION'), 'the section arrived whole')
  assert.equal(cc.verify(env2), true)
  const huge = cc.report(n, { component: 'memory', errorClass: 'huge', ...full, symptom: 'word '.repeat(7_800), accompanied: 'line '.repeat(7_800), watch: 'look '.repeat(7_800), guesses: 'mayb '.repeat(7_800), fix: 'mend '.repeat(7_800), result: 'gain '.repeat(7_800) }, {})
  assert.match(String(huge.refused), /too big/)
  rmSync(n, { recursive: true, force: true })
})
t('908-1: the Markdown template parses back into its sections; an unknown heading is named, never dropped silently (negative)', () => {
  const md = cc.template('ru').replace('## Для человека\n', '## Для человека\nКоротко для человека.\n').replace('## Кратко\n', '## Кратко\nСуть.\n')
  const p = cc.parseMarkdown(md)
  assert.equal(p.sections.human, 'Коротко для человека.'); assert.equal(p.sections.summary, 'Суть.')
  assert.equal(cc.parseMarkdown(cc.template('en')).sections.why, '')
  assert.deepEqual(cc.parseMarkdown('## Something else\ntext').unknown, ['Something else'])
})
await (async () => {
  const n = mkdtempSync(join(tmpdir(), 'creator-908c-'))
  const q = cc.report(n, { component: 'core-build', errorClass: 'build-failed', summary: 'x', by: 'trigger' }, {})
  const nm = q.queued.split(/[\\/]/).pop()
  const s413 = await cc.sendOne(n, nm, { fetchImpl: async () => ({ status: 413 }) })
  assert.equal(s413.to, null, '413 — the receiving door is older: the report waits'); assert.equal(cc.waiting(n).length, 1)
  assert.equal((await cc.sendOne(n, nm, { fetchImpl: async () => ({ status: 400 }) })).to, 'refused', 'negative: 400 is still a refusal')
  rmSync(n, { recursive: true, force: true })
  console.log('  ✓ 908-1: a 413 keeps the report waiting for the receiver\'s update; a 400 is refused (negative)')
})().catch((e) => { failed += 1; console.log(`  ✗ 908-1 413: ${e.message}`) })

t('908-4: «Выпустить решение» marks a fingerprint fixed and the sender sees it closed; a bad fingerprint or commit writes nothing (negative)', () => {
  const n = mkdtempSync(join(tmpdir(), 'creator-908d-'))
  mkdirSync(join(n, 'lib', 'node'), { recursive: true })
  assert.equal(cc.markFixed(n, '../../x', { commit: 'abc1234' }), null)
  assert.equal(cc.markFixed(n, '0123456789abcdef', { commit: 'not a sha' }), null)
  assert.equal(cc.markFixed(n, '0123456789abcdef', { commit: 'abc1234', step: '908' }).commit, 'abc1234')
  assert.equal(JSON.parse(readFileSync(join(n, 'lib', 'node', 'creator-fixed.json'), 'utf8'))['0123456789abcdef'].step, '908')
  rmSync(n, { recursive: true, force: true })
})

// 877-2/877-3 (Roma 2316): the main agent ENRICHES a waiting trigger report; one report — one decision: «Отправить» or «Не отправлять»
await (async () => {
  const rd = createRequire(import.meta.url)('node:fs').readdirSync
  const n = mkdtempSync(join(tmpdir(), 'creator-877-'))
  const facts = { commit: 'abc12345', site: 'https://example.test' }
  const q = cc.report(n, { component: 'node-update', errorClass: 'update-failed', summary: 'guards: quiz-plan-copies', by: 'trigger' }, facts)
  assert.ok(q.queued, JSON.stringify(q))
  const name = q.queued.split(/[\\/]/).pop()
  const e = cc.report(n, { component: 'node-update', errorClass: 'update-failed', summary: 'guards: quiz-plan-copies', human: 'Every node update stops on a stale template copy kept in the server\'s workshop; the node goes back to its old core.', symptom: 'npm run node:update ended with UPDATE_FAILED; the guard quiz-plan-copies named three files of the workshop as stale.', timeline: 'The architect pressed «Обновить» on the server; the fork was pulled, the prebuild ran, the guard stopped it before the build.', expected: 'the new core built and running', got: 'the update failed; the previous core runs again', why: 'a stale workshop of the server stops every update — every server that ever released a template carries one, so it is the core\'s defect, not this node\'s', result: 'no node stops on an old template copy', fix: 'compare workshops on the creator node only', by: 'main-agent' }, facts)
  assert.ok(e.enriched, `877-2: the agent's words enrich the waiting report, never fold: ${JSON.stringify(e)}`)
  assert.equal(cc.waiting(n).length, 1, 'still one report')
  const one = cc.readOne(n, name, 'ru')
  assert.ok(cc.verify(JSON.parse(readFileSync(join(n, 'data', 'node', 'creator-reports', name), 'utf8'))), 'the enriched report is signed again')
  assert.ok(one.text.indexOf('Для человека') < one.text.indexOf('Кратко') && one.text.indexOf('Кратко') < one.text.indexOf('Почему это важно'), '908-1: the human layer leads, then the standard\'s order')
  assert.match(one.human, /stale template copy/, '908-1: the human layer for the window')
  assert.match(one.text, /Что исправление даст всем узлам:\nno node stops/); assert.match(one.text, /Как это применится: исправление выходит релизом Fractera/)
  assert.equal(cc.readOne(n, '../../data/node/identity/node.key'), null, 'negative: never a path, only a name of the queue')
  // «Не отправлять» — nothing posted, the report in dropped/
  let posted = 0
  const fake = async () => { posted += 1; return { status: 202 } }
  assert.equal(cc.dropOne(n, name), true); assert.equal(posted, 0); assert.equal(cc.waiting(n).length, 0)
  assert.equal(rd(join(n, 'data', 'node', 'creator-reports', 'dropped')).length, 1)
  // «Отправить» — this one report is posted once, without the old blanket «allow»
  const q2 = cc.report(n, { component: 'core-build', errorClass: 'build-failed', summary: 'next build failed', by: 'trigger' }, facts)
  const name2 = q2.queued.split(/[\\/]/).pop()
  assert.equal(cc.allowed(n), false, 'no blanket allow was given')
  const s = await cc.sendOne(n, name2, { fetchImpl: fake })
  assert.equal(s.to, 'sent'); assert.equal(posted, 1)
  assert.equal((await cc.sendOne(n, name2, { fetchImpl: fake })).status, 404, 'negative: a sent report cannot be sent twice'); assert.equal(posted, 1)
  // after it was sent, a repeat only folds
  assert.ok(cc.report(n, { component: 'core-build', errorClass: 'build-failed', summary: 'again', why: 'x', by: 'main-agent' }, facts).folded, 'a sent report is never enriched — it folds')
  rmSync(n, { recursive: true, force: true })
  console.log('  ✓ 877-2/877-3: enrich a waiting report, the human part first, «Не отправлять» posts nothing, «Отправить» posts once')
})().catch((e) => { failed += 1; console.log(`  ✗ 877-2/877-3: ${e.message}`) })

rmSync(root, { recursive: true, force: true }); rmSync(other, { recursive: true, force: true })
if (failed) { console.log(`===TEST_CREATOR_CHANNEL_FAILED=== ${failed}`); process.exit(1) }
console.log('===TEST_CREATOR_CHANNEL_OK===')
