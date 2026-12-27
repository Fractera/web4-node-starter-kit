// The night of 2026-12-27: the clock's «go on» was dropped, for the node saw on the main agent's screen a menu it had answered two hours before.
// The screen is the real output of that night (scripts/fixtures/limit-menu.json); the bridge is the real one with a session whose keyboard is
// kept here. No model, no network. Each law has its negative. `npm run test:screen-now`.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
const { menu, answered } = JSON.parse(readFileSync(join(REPO, 'scripts', 'fixtures', 'limit-menu.json'), 'utf8'))
const tmp = mkdtempSync(join(tmpdir(), 'screen-now-'))
const root = join(tmp, 'root'), home = join(tmp, 'home')
for (const d of [home, join(root, 'data', 'services', 'build'), join(root, 'data', 'services', 'tst'), join(root, 'WEB4-ITEMS-REGISTRY')]) mkdirSync(d, { recursive: true })
writeFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), JSON.stringify({ services: [{ id: 'tst', kind: 'user' }] }))
symlinkSync(join(REPO, 'lib'), join(root, 'lib'), 'junction')
Object.assign(process.env, { HOME: home, USERPROFILE: home, AGENT_PASTE_MAX_MS: '1200', AGENT_SETTLE_MS: '2200' })
process.chdir(root)
const req = createRequire(import.meta.url)
const KIT = join(REPO, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server')
const bridge = req(join(KIT, 'bridge.cjs')), session = req(join(KIT, 'session.cjs')), screen = req(join(KIT, 'screen.cjs'))
const dialog = req(join(REPO, 'lib', 'agent-kit', 'dialog.cjs'))

const alive = setInterval(() => {}, 500) // the bridge's own clocks do not hold a process
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const until = async (fn, ms) => { for (const end = Date.now() + ms; Date.now() < end; await pause(50)) if (fn()) return true; return false }
const print = (s, data) => { session.remember(s, data); dialog.feed(s, data) }
/** A live session with this on its screen; what the node types into it is kept. */
function live(service, ...output) {
  const s = session.register({ service, pid: 0, cwd: root, channel: true, proc: { write: (d) => { s.typed += String(d) }, kill() {} } })
  s.typed = ''
  for (const o of output) print(s, o)
  return s
}
const RESUME = { text: 'Continue from where your record says you stopped.', from: 'cron', confirmed: true, settle: true }
const PASTED = /\x1b\[200~Continue from where your record says you stopped\.\x1b\[201~/
const BOX = ['─'.repeat(100), '❯ ', '─'.repeat(100), '  окно 13 %', '  ⏵⏵ auto mode on (shift+tab to cycle)'].join('\r\n')

await t('the real screen: the menu stands, then the input line; the raw output says «a question» of both, which was the defect', async () => {
  const s = { cols: 120, rows: 32 }
  dialog.feed(s, menu); let l = await dialog.lines(s)
  assert.equal(dialog.inputStands(l), false, 'an echo of a command above the rule is no input line')
  assert.equal(dialog.limitMenu(dialog.otherQuestion(l)), true)
  dialog.feed(s, answered); l = await dialog.lines(s)
  assert.equal(dialog.inputStands(l), true)
  assert.equal(screen.questionOnScreen(menu + answered), true, 'the raw tail still holds the words of the menu')
})
await t('the night itself: the menu was answered, the session is silent, and the clock\'s words go in at once and are sent', async () => {
  const s = live('build', menu, answered)
  await pause(50)
  assert.deepEqual(await bridge.wake('build', RESUME), { ok: true, already: true, held: false })
  assert.match(s.typed, PASTED)
  assert.equal(await until(() => /201~\r/.test(s.typed), 1500), true, 'Enter is typed too: it asked the same raw words')
  session.stop('build', 'test-end')
})
await t('a menu that really stands: nothing is typed into it, the words are held and the clock says so; they go in when it is gone', async () => {
  const s = live('build', menu)
  await pause(50)
  assert.deepEqual(await bridge.wake('build', RESUME), { ok: true, already: true, held: true })
  assert.equal(s.typed, '', 'negative: neither words nor an Enter into the menu')
  print(s, answered)
  assert.equal(await until(() => PASTED.test(s.typed), 2500), true)
  session.stop('build', 'test-end')
})
await t('negative: a permission that stands on the drawn screen holds the words too', async () => {
  const s = live('build', '\x1b[2J\x1b[H' + ['─'.repeat(100), ' Bash command', '   git push', ' Do you want to proceed?', ' ❯ 1. Yes', '   2. No, and tell Claude what to do differently (esc)', '', ' Esc to cancel · Tab to amend'].join('\r\n'))
  await pause(50)
  assert.equal((await bridge.wake('build', RESUME)).held, true)
  assert.equal(s.typed, '')
  session.stop('build', 'test-end')
})
await t('an element is told, not held: its task is given up after the same wait, and the answer says so', async () => {
  const s = live('tst', menu)
  await pause(50)
  const r = await bridge.wake('tst', { ...RESUME, from: 'node' })
  assert.equal(r.ok, false); assert.match(r.reason, /not pasted/)
  assert.equal(s.typed, '')
  session.stop('tst', 'test-end')
})
await t('a talk about a menu above the input line is no menu', async () => {
  const s = live('build', '\x1b[2J\x1b[H' + ['⏺ The menu was:', '  ❯ 1. Stop and wait for limit to reset', '    2. Wait here, then continue automatically', '  enter to confirm · esc to cancel', '', BOX].join('\r\n'))
  await pause(50)
  assert.equal((await bridge.wake('build', RESUME)).held, false)
  assert.match(s.typed, PASTED)
  session.stop('build', 'test-end')
})
await t('the clock asks for the truth, and no question is looked for in the raw output any more', () => {
  assert.match(readFileSync(join(REPO, 'lib', 'main-agent-cron', 'runner.ts'), 'utf8'), /from: "cron", confirmed: true, settle: true/)
  assert.doesNotMatch(readFileSync(join(KIT, 'bridge.cjs'), 'utf8'), /(trust|prompt|question)OnScreen\(liveScreen\(/)
})

clearInterval(alive)
process.chdir(REPO)
rmSync(tmp, { recursive: true, force: true })
console.log(`${process.exitCode ? '===SCREEN_NOW_TEST_FAILED===' : '===SCREEN_NOW_TEST_OK==='} ${passed}`)
process.exit(process.exitCode ?? 0)
