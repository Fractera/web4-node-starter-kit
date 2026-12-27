// Node step 944-7 — a question of Claude Code in an agent's terminal: read from the screen, answered by looking (Roma, Telegram 296). The
// screens are the real ones of Claude Code 2.1.341, recorded 2026-12-10 at 120 and 60 columns on a throwaway conversation (e-mails
// replaced); the fake terminal moves the cursor like the real dialog and, like it, loses the first arrow. No network, no model.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const dialog = req(join(ROOT, 'lib', 'agent-kit', 'dialog.cjs'))
const move = req(join(ROOT, 'lib', 'agent-kit', 'account-move.cjs'))
const tq = req(join(ROOT, 'lib', 'node', 'terminal-question.cjs'))
const asks = req(join(ROOT, 'lib', 'node', 'person-asks.cjs'))
const { Terminal } = req('@xterm/headless')
const screen = req(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'screen.cjs'))

let passed = 0
const test = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.stack?.split('\n').slice(0, 4).join('\n    ') ?? e}`) } }

const WIDE = [
  '────────────────────────────────────────', '',
  '  This session belongs to another account', '',
  '  Started as    first@gmail.com', '  Logged in as  second@gmail.com', '',
  '  ❯ Exit Claude Code', '    Change login', '    Copy to second@gmail.com and continue',
  "    Continue, and don't ask again for first@gmail.com → second@gmail.com", '',
  '  enter to confirm · esc to exit',
]
const NARROW = [
  '  This session belongs to another account', '  Started as    first@gmail.com', '  Logged in as  second@gmail.com',
  '  ❯ Exit Claude Code', '    Change login', '    Copy to second@gmail.com and continue',
  "    Continue, and don't ask again for first@gmail.com", '    → second@gmail.com', '  enter to confirm · esc to', '  exit',
]
const TRUST = ['  Quick safety check: Is this a project you created or one you trust?', '  ❯ No, exit', '    Yes, I trust this folder', '  enter to confirm · esc to cancel']
const VALUE = [' Accessing settings', ' How should Claude ask for permissions?', '', ' ❯ 1. Ask every time', '   2. Accept edits', '   3. Plan mode', '', ' enter to confirm · esc to cancel']

await test('the real account question, wide and narrow: both accounts and the options (a wrapped option is its first line)', () => {
  for (const l of [WIDE, NARROW]) {
    const q = dialog.accountQuestion(l)
    assert.equal(q.from, 'first@gmail.com')
    assert.equal(q.to, 'second@gmail.com')
    assert.deepEqual(q.options.map((o) => o.text.replace(/ → second@gmail\.com$/, '')), ['Exit Claude Code', 'Change login', 'Copy to second@gmail.com and continue', "Continue, and don't ask again for first@gmail.com"])
    assert.deepEqual(q.options.map((o) => o.current), [true, false, false, false])
  }
})
await test('no question, no options; another question is read with its words — negative', () => {
  assert.equal(dialog.accountQuestion(['❯ hello', 'some text']), null)
  assert.equal(dialog.otherQuestion(['some output', 'esc to interrupt']), null)
  const o = dialog.otherQuestion(VALUE)
  assert.match(o.words, /How should Claude ask for permissions/)
  assert.deepEqual(o.options.map((x) => x.text), ['1. Ask every time', '2. Accept edits', '3. Plan mode'])
})
await test('944-7: the node sees «enter to confirm» in lower case — nothing of its own goes into a question (✗ 2.1.339+)', () => {
  assert.equal(screen.questionOnScreen(WIDE.join('\n')), true)
  assert.equal(screen.questionOnScreen(VALUE.join('\n')), true)
  assert.equal(screen.trustOnScreen(TRUST.join('\n')), true)
  assert.equal(screen.questionOnScreen('hello world'), false)
})

// a terminal that behaves like the dialog: the arrows move the cursor, the FIRST one is lost, Enter is recorded with where it stood
function fakeSession(screenLines, { loseFirst = true } = {}) {
  const opts = screenLines.map((x, i) => ({ i, o: /^\s*❯/.test(x) || /^\s{4}\S/.test(x) && !/^\s+→/.test(x) })).filter((x) => x.o).map((x) => x.i)
  let cur = opts.findIndex((i) => /^\s*❯/.test(screenLines[i]))
  let lost = loseFirst
  const entered = []
  const s = { cols: 120, rows: 32, vt: new Terminal({ cols: 120, rows: 32, scrollback: 0, allowProposedApi: true }) }
  const draw = () => {
    const l = screenLines.map((x, i) => (opts.includes(i) ? x.replace(/^(\s*)❯ /, '$1  ') : x))
    l[opts[cur]] = l[opts[cur]].replace(/^(\s*) {2}(\S)/, '$1❯ $2')
    s.vt.write('\x1b[2J\x1b[H' + l.join('\r\n'))
  }
  s.proc = { write: (k) => { if (k === '\r') { entered.push(screenLines[opts[cur]].replace(/^\s*❯?\s*/, '')); return } if (lost) { lost = false; return } cur = Math.max(0, Math.min(opts.length - 1, cur + (k === '\x1b[B' ? 1 : -1))); draw() } }
  draw()
  return { s, entered }
}
await test('chooses only by looking: the first arrow lost, the cursor checked, Enter on «Continue, and don\'t ask again» alone', async () => {
  const { s, entered } = fakeSession(WIDE)
  const r = await dialog.choose(s, /^Continue, and don't ask again/, { stepMs: 20 })
  assert.equal(r.ok, true)
  assert.equal(entered.length, 1)
  assert.match(entered[0], /^Continue, and don't ask again/)
})
await test('an option that is not there presses nothing — negative', async () => {
  const { s, entered } = fakeSession(WIDE)
  assert.deepEqual(await dialog.choose(s, /^Delete everything/, { stepMs: 20 }), { ok: false, reason: 'no-option' })
  assert.equal(entered.length, 0)
  const empty = { vt: new Terminal({ cols: 80, rows: 10, allowProposedApi: true }) }
  empty.vt.write('just text')
  assert.deepEqual(await dialog.choose(empty, /x/, { stepMs: 20 }), { ok: false, reason: 'not-waiting' })
})

const home = mkdtempSync(join(tmpdir(), 'tq-home-'))
process.env.CLAUDE_CONFIG_DIR = home
writeFileSync(join(home, '.claude.json'), JSON.stringify({ oauthAccount: { emailAddress: 'first@gmail.com' } }))
const root = () => mkdtempSync(join(tmpdir(), 'tq-'))

await test('the person\'s answer in the switch form covers exactly its pair of accounts, once the sign-in is proven', () => {
  const r = root()
  assert.equal(move.emailOf(r, 'build'), 'first@gmail.com')
  assert.equal(move.consentFor(r, 'build', 'first@gmail.com', 'second@gmail.com'), false)
  move.open(r, 'build', move.emailOf(r, 'build'))
  assert.equal(move.consentFor(r, 'build', 'first@gmail.com', 'second@gmail.com'), false, 'a form opened is not yet an answer')
  assert.equal(move.agree(r, 'build', 'second@gmail.com')?.to, 'second@gmail.com')
  assert.equal(move.consentFor(r, 'build', 'First@gmail.com', 'second@gmail.com'), true)
  assert.equal(move.consentFor(r, 'build', 'first@gmail.com', 'third@gmail.com'), false, 'another account is another answer')
  move.open(r, 'build', 'second@gmail.com')
  assert.equal(move.agree(r, 'build', 'second@gmail.com'), null, 'the same account needs no answer')
  rmSync(r, { recursive: true, force: true })
})

await test('a question without an answer: one urgent card with the option as a button; the press goes to the terminal; a failed press keeps the card', async () => {
  const r = root()
  const q = { kind: 'account', from: 'first@gmail.com', to: 'second@gmail.com', options: ['Exit Claude Code'] }
  const a = await tq.ask(r, 'build', q)
  const b = await tq.ask(r, 'build', q)
  assert.equal(b.already, true, 'the same question never puts a second card')
  const card = asks.open(r).find((x) => x.id === a.id)
  assert.equal(asks.rankOf(card), 1, 'urgent: the agent stands until it is answered')
  assert.match(card.why, /first@gmail\.com[\s\S]*second@gmail\.com/)
  assert.deepEqual(card.options.map((o) => o.label), ['Go on under second@gmail.com'])
  const pressed = []
  globalThis.__web4AnswerQuestion = async (key, want) => { pressed.push([key, String(want)]); return pressed.length === 1 ? { ok: false, reason: 'cursor' } : { ok: true } }
  assert.deepEqual(await tq.answer(r, a.id, 0), { ok: false, reason: 'cursor' })
  assert.equal(asks.open(r).length, 1, 'a press that failed keeps the card')
  assert.deepEqual(await tq.answer(r, a.id, 0), { ok: true })
  assert.deepEqual(pressed.map((p) => p[0]), ['build', 'build'])
  assert.match(pressed[0][1], /Continue, and don't ask again/)
  assert.equal(asks.open(r).length, 0)
  await tq.ask(r, 'build', q)
  await tq.gone(r, 'build')
  assert.equal(asks.open(r).length, 0, 'answered at the computer — the card goes')
  delete globalThis.__web4AnswerQuestion
  rmSync(r, { recursive: true, force: true })
})

// ✗ 2026-12-10 15:28 (Roma 321): the buttons lived in askCard, the window never called it for this card — «Я выполнил — проверить», «choose-option»
await test('the card\'s WINDOW draws the option buttons before the standard form — the person never meets «проверить» here', () => {
  const src = req(join(ROOT, 'lib', 'node', 'tg-app', 'page-window.cjs')).SOURCE
  const win = src.slice(src.indexOf('function askWin('), src.indexOf('function reportBox('))
  const at = win.indexOf('else if(a.options&&a.options.length)')
  assert.ok(at > 0, 'askWin has the options branch')
  assert.match(win.slice(at, at + 160), /askCard\(a\)/)
  assert.ok(at < win.indexOf('claimBtn('), 'before the form with «Я выполнил»')
})

// ✗ found 2026-12-10 15:47 on the way to the live proof: the restart hung on `if (st.clear(…))` — no stop, no restart, the old account
await test('a proven sign-in restarts the live sessions whether the account stood or not', () => {
  const src = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
  const at = src.indexOf('onSignedIn: (svc, email) => {')
  // 1007: the restart goes with the builds and matters the old limit held (`mount.cjs`), and without a mount — the sessions alone
  const call = 'void Promise.resolve((globalThis.__web4LimitRenewed ?? reviveLogin)(login, { all: true }))'
  const body = src.slice(at, src.indexOf(call, at) + call.length)
  assert.ok(src.indexOf(call, at) > at && /\n\s*void Promise\.resolve\(\(globalThis/.test(body))
  assert.doesNotMatch(body, /if \(st\.clear/)
  assert.match(body, /\['ok', 'limit'\]\.includes\([\s\S]*moves\(\)\.sameAccount[\s\S]*return 'same'[\s\S]*st\.clear/, 'the same account keeps its stop and restarts nobody')
})

// ✗ 2026-12-10 15:18: a conversation copied in the terminal got its own id, the record kept the old one — the build brought 12:00 back
await test('a turn names the conversation that really runs; a work session\'s turn and a stopped record change nothing', () => {
  const r = mkdtempSync(join(tmpdir(), 'pulse-keep-'))
  cpSync(join(ROOT, 'lib', 'agent-kit'), join(r, 'lib', 'agent-kit'), { recursive: true })
  const dir = join(r, 'data', 'services', 'shop')
  mkdirSync(dir, { recursive: true })
  const OLD = 'efd67451-9fdf-4021-b72c-f0ca0fbf9438'
  const NEW = '8631227e-dafe-4f3e-9780-58cf86c6748b'
  const rec = join(dir, 'session-mode.json')
  const turn = (event, running) => {
    writeFileSync(rec, JSON.stringify({ running, service: 'shop', conversation: OLD }))
    spawnSync(process.execPath, [join(r, 'lib', 'agent-kit', 'pulse.cjs'), 'shop', event], { input: JSON.stringify({ session_id: NEW }) })
    return JSON.parse(readFileSync(rec, 'utf8')).conversation
  }
  assert.equal(turn('turn-start', true), NEW)
  assert.equal(turn('turn-work', true), OLD, 'a work session never takes the record')
  assert.equal(JSON.parse(readFileSync(join(dir, 'pulse.json'), 'utf8')).last.event, 'turn-start', 'its pulse is kept all the same')
  assert.equal(turn('turn-start', false), OLD, 'a stopped record is not touched')
  rmSync(r, { recursive: true, force: true })
})

// ✗ 2026-12-10 16:09 (Roma 343): mount.cjs asked the kit for answerQuestion, entry.cjs never gave it — every press «Узел ещё не готов»
// ✗ 2026-12-18 03:17 (kub97, round 3 of 985): the same hole for `build` (983-4 wired it in the bridge, never in the entry) — every element with
// a builder refused its own code and its builder answered `no-agent-kit`; this test read only `typeof kit.X` and missed `kit?.build`: it
// now reads EVERY member mount.cjs takes from a kit, plain or optional.
await test('everything mount.cjs calls on a kit is exported by the kit\'s entry', () => {
  const mount = readFileSync(join(ROOT, 'lib', 'agent-kit', 'mount.cjs'), 'utf8')
  const entry = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'entry.cjs'), 'utf8')
  const out = entry.slice(entry.indexOf('module.exports')).match(/\w+/g)
  const used = [...new Set([...mount.matchAll(/\b(?:kit|main)\??\.(\w+)/g)].map((m) => m[1]))]
  assert.ok(used.includes('answerQuestion') && used.includes('build') && used.length > 5)
  assert.deepEqual(used.filter((n) => !out.includes(n)), [])
})

const LIMIT = ['  What do you want to do?', '', '  ❯ 1. Stop and wait for limit to reset', '    2. Wait here, then continue automatically shortly', '    3. Switch to usage credits', '    4. Upgrade your plan', '', '  enter to confirm · esc to cancel']
await test('the limit\'s menu: the node waits, never buys; another question is not it — negative', async () => {
  const q = dialog.otherQuestion(LIMIT)
  assert.equal(dialog.limitMenu(q), true)
  assert.equal(dialog.limitMenu(dialog.otherQuestion(VALUE)), false)
  const { s, entered } = fakeSession(LIMIT)
  assert.equal((await dialog.choose(s, dialog.limitWait(q), { stepMs: 20 })).ok, true)
  assert.deepEqual(entered, ['1. Stop and wait for limit to reset'], 'Stop: each later message is a refused turn the node answers')
  assert.deepEqual(q.options.map((o) => o.text).filter((t) => !dialog.PAID.test(t)).length, 2)
})

await test('the same account again is not a switch; another one is — negative', () => {
  const r = root()
  assert.equal(move.sameAccount(r, 'build', 'first@gmail.com'), false, 'no form was opened')
  move.open(r, 'build', 'first@gmail.com')
  assert.equal(move.sameAccount(r, 'build', 'First@gmail.com'), true)
  assert.equal(move.sameAccount(r, 'build', 'second@gmail.com'), false)
  rmSync(r, { recursive: true, force: true })
})

// ✗ 2026-12-11 01:28: the second confirmation of Claude Code 2.1.341 after the account question went to the phone as a card
const AGAIN = ['  Continue this session as second@gmail.com?', '  Continuing this conversation in a new account shares its history, including the files that Claude read, with that account.', '', '  ❯ Continue', '    Go Back', '', '  enter to confirm · esc to cancel']
await test('the second «Continue this session as B?» is the same answer: read, pressed only for the agreed account — negative', async () => {
  const r = root()
  const q = dialog.otherQuestion(AGAIN)
  assert.equal(/Continue this session as ([^\s?]+@[^\s?]+)\?/i.exec(q.words)?.[1], 'second@gmail.com')
  assert.equal(move.consentTo(r, 'build', 'second@gmail.com'), false, 'no answer yet')
  move.open(r, 'build', 'first@gmail.com'); move.agree(r, 'build', 'second@gmail.com')
  assert.equal(move.consentTo(r, 'build', 'Second@gmail.com'), true)
  assert.equal(move.consentTo(r, 'build', 'third@gmail.com'), false)
  const src = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
  assert.match(src, /consentFor\(process\.cwd\(\), id, q\.from, q\.to\) \|\| moves\(\)\.consentTo\(process\.cwd\(\), id, q\.to\)/, 'the account question started under an older account is the same answer')
  const { s, entered } = fakeSession(AGAIN)
  assert.equal((await dialog.choose(s, /^Continue$/, { stepMs: 20 })).ok, true)
  assert.deepEqual(entered, ['Continue'])
  rmSync(r, { recursive: true, force: true })
})

// ✗ 2026-12-11 01:33 (Roma 391): a session started on a used-up limit — the menu came before any turn, the chat saw «печатает» only
await test('the limit\'s menu is a stop: noted for the Pult and said in the bot, once per session', () => {
  const src = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
  const at = src.indexOf('if (o && dialog.limitMenu(o)) {')
  const body = src.slice(at, src.indexOf('dialog.choose(s, dialog.limitWait(o))', at))
  assert.match(body, /if \(!s\.limitTold\)/)
  assert.match(body, /st\.note\(process\.cwd\(\), login, 'limit'/)
  assert.match(body, /line\.run\(process\.cwd\(\), id, 'stop', \{ error: 'rate_limit'/)
  const sl = req(join(ROOT, 'lib', 'agent-kit', 'stop-line.cjs'))
  assert.equal(sl.kindOf('rate_limit'), 'limit')
})

// ✗ 2026-12-16 13:37 (Roma 1795): the node's spare Enter after a paste pressed «Exit Claude Code» in the account question
await test('981-1: a question of Claude Code on the lines stops the node\'s spare Enter; a plain prompt does not', () => {
  for (const l of [WIDE, NARROW, TRUST, VALUE]) assert.equal(dialog.questionStands(l), true)
  assert.equal(dialog.questionStands(['╭──────────╮', '│ > │', '╰──────────╯', '  ? for shortcuts']), false)
  const src = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
  assert.equal(/proc\.write\('\\r'\)/.test(src.replace(/async function spareEnter[\s\S]*?\n}\n/, '').replace(/function pressTrust[\s\S]*?\n}\n/, '')), false, 'every Enter of the node after a paste goes through spareEnter')
  const gate = /async function spareEnter[\s\S]*?\n}\n/.exec(src)?.[0] ?? ''
  assert.match(gate, /!dialog\.inputStands\(l\) && \(questionOnScreen\(asking\(s\)\) \|\| dialog\.questionStands\(l\)\)/) // 2026-12-27: the drawn screen; proven by the act in screen-now.test.mjs
})

await test('981-2: a press that finds no session closes the dead card', async () => {
  const r = root()
  const a = await tq.ask(r, 'kub97', { kind: 'account', from: 'first@gmail.com', to: 'second@gmail.com', options: [] })
  globalThis.__web4AnswerQuestion = async () => ({ ok: false, reason: 'no-session' })
  assert.deepEqual(await tq.answer(r, a.id, 0), { ok: false, reason: 'no-session' })
  assert.equal(asks.open(r).length, 0, 'the question left with its session — the card goes')
  delete globalThis.__web4AnswerQuestion
  rmSync(r, { recursive: true, force: true })
})

await test('981-3: one press on an account card answers every agent of that login standing on the same pair; another pair keeps its card', async () => {
  const r = root()
  const q = { kind: 'account', from: 'first@gmail.com', to: 'second@gmail.com', options: [] }
  const a = await tq.ask(r, 'build', q)
  await tq.ask(r, 'kub97', q)
  await tq.ask(r, 'memory', q)
  await tq.ask(r, 'cck60', { ...q, to: 'third@gmail.com' })
  const pressed = []
  globalThis.__web4AnswerQuestion = async (key, want) => { pressed.push([key, String(want)]); return key === 'memory' ? { ok: false, reason: 'cursor' } : { ok: true } }
  assert.deepEqual(await tq.answer(r, a.id, 0), { ok: true })
  assert.deepEqual(pressed.map((p) => p[0]).sort(), ['build', 'kub97', 'memory'])
  assert.ok(pressed.every((p) => /Continue, and don't ask again/.test(p[1])))
  assert.deepEqual(asks.open(r).map((x) => x.check).sort(), ['term:cck60', 'term:memory'], 'a failed press keeps its card; another pair is another answer')
  assert.equal(move.consentFor(r, 'kub97', 'first@gmail.com', 'second@gmail.com'), true, 'the next agent to start meets the answer already given')
  assert.equal(move.consentFor(r, 'kub97', 'first@gmail.com', 'third@gmail.com'), false)
  delete globalThis.__web4AnswerQuestion
  rmSync(r, { recursive: true, force: true })
})

// ✗ fractera.ai 2026-12-22, 21:54:39 → 21:55:40: the answer was kept only after Telegram had closed the card, and Claude Code's second screen
// («Continue this session as B?») had been looked at by then — a second, unreadable card a minute later, nine minutes of an agent standing
await test('1001-5: the press on an account card is kept before it reaches the terminal, so the second screen finds it — another account does not', async () => {
  const r = root()
  const a = await tq.ask(r, 'build', { kind: 'account', from: 'first@gmail.com', to: 'second@gmail.com', options: [] })
  assert.equal(move.consentTo(r, 'build', 'second@gmail.com'), false, 'a card shown is not yet an answer')
  const seen = []
  globalThis.__web4AnswerQuestion = async (key) => { seen.push([move.consentTo(r, key, 'second@gmail.com'), move.consentTo(r, key, 'third@gmail.com')]); return { ok: true } }
  assert.deepEqual(await tq.answer(r, a.id, 0), { ok: true })
  assert.deepEqual(seen, [[true, false]], 'kept at the moment of the press, for that account alone')
  delete globalThis.__web4AnswerQuestion
  rmSync(r, { recursive: true, force: true })
})
await test('1001-5: the frame of a dialog never eats the words of a card', () => {
  const q = dialog.otherQuestion(['▔'.repeat(120), '▏' + AGAIN[0], ...AGAIN.slice(1)])
  assert.match(q.words, /^Continue this session as second@gmail\.com\? Continuing this conversation/)
  assert.deepEqual(q.options.map((o) => o.text), ['Continue', 'Go Back'])
})

// ✗ 2026-12-16 13:42:23: the kept answer met a dialog still being drawn («no-option») — a card flew, the node answered it 6 s later
await test('981-4: with the person\'s answer kept, a failed press is tried again before any card', () => {
  const src = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'bridge.cjs'), 'utf8')
  const at = src.indexOf("const r = await dialog.choose(s, /^Continue, and don't ask again/)")
  const body = src.slice(at, src.indexOf("await questions().ask(process.cwd(), s.service, { kind: 'account'", at))
  assert.match(body, /const retry = !r\.ok && \(s\.accountTries \?\? 0\) < 2/)
  assert.match(body, /if \(retry\) \{[\s\S]*s\.questionKey = null[\s\S]*setTimeout\(\(\) => \{ void seeQuestion\(s\)[\s\S]*return\n/)
})

rmSync(home, { recursive: true, force: true })
console.log(`terminal-question: ${passed} passed${process.exitCode ? ' — FAILED' : ''}`)
