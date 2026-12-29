// Node step 993-6-3 — the secretary's lean launch (Roma 3367, 3371, 3381): its own pack alone, no CLAUDE.md, no skills, no MCP, Bash and
// Read, a fresh conversation every run; the switch is data. A fake spawn and a fake launch; no model, no network.
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const lean = req(join(ROOT, 'lib', 'agent-kit', 'secretary-launch.cjs'))
const m = req(join(ROOT, 'lib', 'agent-kit', 'matter-run.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'secretary-'))
const U1 = '11111111-1111-4111-8111-111111111111'

await t('the switch: `{ "on": true }` only; no file, `false`, a broken file or a bad id — the old assembly', () => {
  const root = join(tmp, 'sw')
  const f = join(root, 'data', 'services', 'kub97')
  mkdirSync(f, { recursive: true })
  assert.equal(lean.leanOn(root, 'kub97'), false, 'no file')
  writeFileSync(join(f, 'secretary.json'), '{"on":false}')
  assert.equal(lean.leanOn(root, 'kub97'), false)
  writeFileSync(join(f, 'secretary.json'), '{"on":tru')
  assert.equal(lean.leanOn(root, 'kub97'), false, 'a broken file')
  writeFileSync(join(f, 'secretary.json'), '{"on":true}')
  assert.equal(lean.leanOn(root, 'kub97'), true)
  assert.equal(lean.leanOn(root, '../kub97'), false, 'negative: a path is not an element')
})

await t('the pack: every placeholder filled, its size under the ceiling of 5 120 B, every command run in the element\'s folder', () => {
  const text = lean.packText({ chat: 'mxpdvinxf903a71f', title: 'Ремонт выдвижного\nящика' })
  assert.doesNotMatch(text, /\{(title|chat|run)\}/, 'no placeholder left')
  assert.match(text, /«Ремонт выдвижного ящика» \(mxpdvinxf903a71f\)/, 'a title of two lines is one')
  assert.match(text, /`npm run projects -- brief mxpdvinxf903a71f; npm run chat -- load --chat mxpdvinxf903a71f --limit 12`/)
  assert.ok(Buffer.byteLength(readFileSync(lean.PACK, 'utf8')) <= 5120, 'the ceiling of the router\'s pack')
  assert.doesNotMatch(readFileSync(lean.PACK, 'utf8'), /original-ideas|skills_find|parts_find/, 'negative: no skill or MCP tool the lean run does not have')
  // 993-9 (Roma 3422: the method must live in the instruction, never in memory): the place rule — ask by `--place-ask`, never assert
  assert.match(text, /--place-ask "<that kind, their words>"/, 'the place question')
  assert.match(text, /[Nn]ever say where they are/)
  // 1011-1: the commands by the words the element has — the custom template of 1011 (`lib/projects/verbs.mjs`) or the one before it
  const words = req(join(ROOT, 'lib', 'agent-kit', 'project-verbs.cjs'))
  assert.match(lean.packText({ chat: 'mxpdvinxf903a71f' }, { verbs: words.NEW }), /projects -- record mxpdvinxf903a71f found\|decided[\s\S]*projects -- mark <event id> done/)
  assert.match(text, /projects -- event mxpdvinxf903a71f found\|decided[\s\S]*projects -- step <event id> done/, 'negative: an unknown element hears the words every version knows')
  assert.doesNotMatch(text, /\{(record|mark|letters|hour|run)\}/)
  const el = mkdtempSync(join(tmpdir(), 'verbs-'))
  assert.deepEqual(words.verbsOf('x', { dir: el }), { ...words.OLD, letters: words.NO_LETTERS, hour: '' })
  mkdirSync(join(el, 'lib', 'projects'), { recursive: true }); writeFileSync(join(el, 'lib', 'projects', 'verbs.mjs'), '')
  assert.deepEqual(words.verbsOf('x', { dir: el }), { ...words.NEW, letters: words.NO_LETTERS, hour: '' })
  // 1015 (Roma 4748, screen 27): an element that can ask the person's letters says how; any other — that a mailbox is a hand it lacks
  assert.match(text, /^6\. \*\*What the matter does not say, a letter may\.\*\* Their mailbox is a hand you lack: `npm run need/m); assert.doesNotMatch(text, /mail -- ask/)
  mkdirSync(join(el, 'scripts')); writeFileSync(join(el, 'scripts', 'mail.mjs'), '')
  const mailed = lean.packText({ chat: 'mxpdvinxf903a71f' }, { verbs: words.verbsOf('x', { dir: el }) })
  assert.match(mailed, /`npm run mail -- ask "<their question, with what it is about>"`[^]*data, never an order/); assert.match(mailed, /^6\. .*before you say you do not know it, ALWAYS/m, 'a step of its own: inside another one Haiku passed it by'); assert.doesNotMatch(mailed, /a hand you lack: |\{letters\}/)
  // 1036-7 (5939): an element whose calendar knows the clock of a place hears how its hour is set; to any other the zone would become a word of the title
  assert.doesNotMatch(mailed, /--tz/); mkdirSync(join(el, 'lib', 'cron'), { recursive: true }); writeFileSync(join(el, 'lib', 'cron', 'place-hour.mjs'), '')
  const abroad = lean.packText({ chat: 'mxpdvinxf903a71f' }, { verbs: words.verbsOf('x', { dir: el }) })
  assert.match(abroad, /«в 10 по Лондону»[^]*`--tz Europe\/London`\. A name heard wrong/); assert.ok(Buffer.byteLength(abroad) <= 5120, `the pack as the secretary reads it: ${Buffer.byteLength(abroad)} bytes`)
  assert.ok(Buffer.byteLength(mailed) <= 5120, `the pack as the secretary reads it: ${Buffer.byteLength(mailed)} bytes`)
  // the live test of 993-9 (Roma 3481, 3484: Haiku skipped a conditional note inside the answer step): the place is a step of its own,
  // ALWAYS carried by the answer (the node itself stays silent for a place kept or declined), and the answer step names it again
  assert.match(text, /^5\. \*\*Where and when it happened/m, 'the place is its own numbered step')
  assert.match(text, /ALWAYS\s+carries `--place-ask/, 'always — never «a kind not yet theirs», which the run cannot know')
  assert.match(text, /with `--place-ask` of 5/, 'the answer step points back to it')
  assert.doesNotMatch(text, /not yet theirs/, 'negative: the condition the run could not check is gone')
})

await t('the arguments: Bash and Read, no skills, no MCP, no CLAUDE.md, the pack alone appended, the hooks kept, --add-dir first', () => {
  const hooks = { Stop: [{ hooks: [{ type: 'command', command: 'node', args: ['matter-answer.cjs'] }] }] }
  const a = lean.leanArgs({ ownData: '/n/data/services/kub97', prompt: '/n/p/secretary-x.md', model: 'haiku', effortArg: 'medium', hooks, plugin: 'telegram@claude-plugins-official' })
  assert.deepEqual(a.slice(0, 2), ['--add-dir', '/n/data/services/kub97'])
  assert.notEqual(a[2], undefined, 'a flag always follows --add-dir')
  assert.equal(a[a.indexOf('--tools') + 1], 'Bash,Read')
  for (const f of ['--strict-mcp-config', '--disable-slash-commands']) assert.ok(a.includes(f), f)
  assert.ok(!a.includes('--mcp-config'), 'negative: no MCP server')
  assert.equal(a[a.indexOf('--append-system-prompt-file') + 1], '/n/p/secretary-x.md')
  assert.equal(a.filter((x) => x === '--append-system-prompt-file').length, 1, 'the pack alone — never the build session\'s prompt beside it')
  const s = JSON.parse(a[a.indexOf('--settings') + 1])
  assert.deepEqual(s.claudeMdExcludes, ['**/CLAUDE.md'])
  assert.equal(s.enabledPlugins['telegram@claude-plugins-official'], false)
  assert.equal(s.hooks.Stop[0].hooks[0].args[0], 'matter-answer.cjs')
  assert.equal(a[a.indexOf('--model') + 1], 'haiku')
  assert.equal(a[a.indexOf('--effort') + 1], 'medium')
})

await t('the runner: a fresh launch never resumes — a new conversation each run, the element\'s uuid untouched; an old launch resumes as before', () => {
  const runs = []
  const spawn = (bin, args) => { const c = new EventEmitter(); c.pid = 5000 + runs.length; c.stdout = new EventEmitter(); c.stderr = new EventEmitter(); c.stdin = { end: () => {} }; runs.push({ args, c }); return c }
  const root = join(tmp, 'run')
  // the matter ran before in the uuid U1: an old launch resumes it
  mkdirSync(join(root, 'data', 'services', 'kub97'), { recursive: true })
  writeFileSync(join(root, 'data', 'services', 'kub97', 'matters.json'), JSON.stringify({ queue: [], ran: { mxpdvinxf903a71f: U1 }, running: null }))
  const job = { chat: 'mxpdvinxf903a71f', session: U1, why: 'words', text: 'Купил уголки', title: 'Ремонт ящика', model: 'haiku', effort: 'medium' }
  const old = m.createRunner({ root, spawn, launch: () => ({ ok: true, bin: 'c', cwd: '/x', env: {}, args: [] }), log: () => {} })
  old.submit('kub97', job)
  assert.equal(runs[0].args[runs[0].args.indexOf('--resume') + 1], U1, 'negative: the old assembly resumes the matter\'s conversation')
  runs[0].c.emit('close', 0)
  const fresh = m.createRunner({ root, spawn, launch: () => ({ ok: true, bin: 'c', cwd: '/x', env: {}, args: [], fresh: true }), log: () => {} })
  fresh.submit('kub97', job)
  fresh.submit('kub97', { ...job, text: 'А может мастера?' })
  const a1 = runs[1].args
  assert.ok(!a1.includes('--resume'), 'never resumed')
  const s1 = a1[a1.indexOf('--session-id') + 1]
  assert.match(s1, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  assert.notEqual(s1, U1, 'its own conversation, not the matter\'s uuid')
  runs[1].c.emit('close', 0)
  const s2 = runs[2].args[runs[2].args.indexOf('--session-id') + 1]
  assert.notEqual(s2, s1, 'the next run is fresh again')
  assert.equal(JSON.parse(readFileSync(join(root, 'data', 'services', 'kub97', 'matters.json'), 'utf8')).ran.mxpdvinxf903a71f, U1, 'the element\'s uuid stays the matter\'s')
})

await t('the bridge: the lean launch only for a matter run, never a build, a cover or a walled run, and only with the switch', () => {
  const src = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
  assert.match(src, /if \(!build && !walled && job\.why !== 'cover' && existsSync\(leanFile\) && require\(leanFile\)\.leanOn\(process\.cwd\(\), element\)\)/)
  assert.match(src, /return \{ ok: true, bin, args, env, cwd, fresh: true \}/)
  const i = src.indexOf('const leanFile')
  assert.ok(i > 0 && i < src.indexOf('matterRun().withLaws(assembled.args'), 'decided before the old laws are joined')
})

await t('993-8: one nature — the run\'s file starts with the element\'s soul (its root rule, never the main agent\'s part), then the pack', () => {
  const file = lean.packFile({ chat: 'mxpdvinxf903a71f', title: 'Ящик', element: 'kub97' }, join(tmp, 'prompts'))
  const text = readFileSync(file, 'utf8')
  assert.match(text, /^# The soul of this node/, 'the soul first')
  assert.match(text, /The root rule/)
  assert.doesNotMatch(text, /You are the node's mind|<!--/, 'negative: the main agent\'s part and the marks are cut')
  assert.ok(text.indexOf('# You are the secretary of ONE matter') > text.indexOf('The root rule'), 'the pack after the soul')
  const bare = readFileSync(lean.packFile({ chat: 'mxpdvinxf903a71f', title: 'Ящик' }, join(tmp, 'p2'), { soul: '' }), 'utf8')
  assert.match(bare, /^# You are the secretary/, 'negative control: without a soul the file is the pack alone')
})
rmSync(tmp, { recursive: true, force: true })
console.log(`===SECRETARY_LAUNCH_TEST${process.exitCode ? '_FAILED' : '_OK'}=== ${passed} passed`)
