// Node step 829: what stands on an agent's terminal screen, read from the stream its session printed. ✗ 2026-11-21 16:25–16:27, the new
// element j58fl: the node answered the folder-trust dialog, an idle Claude Code printed too little to push the dialog's words out of the
// last 4000 characters, «a question on the screen» stayed true for 120 s and the person's first message was never pasted.
// `npm run test:screen-trust`.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const screen = createRequire(import.meta.url)(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'screen.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

// Ink's way: colours, spaces drawn by moving the cursor (ESC[nC), lines erased and redrawn.
const ink = (line) => `\x1b[2K\x1b[38;5;246m${line.replace(/ /g, '\x1b[1C')}\x1b[39m\r\n`
const TRUST = [
  '╭──────────────────────────────────────────────────────────╮',
  '│ Accessing workspace:',
  '│ /Users/x/web4-node-starter-kit/WEB4-ITEMS/user/j58fl',
  '│ Quick safety check: Is this a project you created or one you trust?',
  '│ ❯ 1. Yes, I trust this folder',
  '│   2. No, exit',
  '│ Enter to confirm · Esc to exit',
  '╰──────────────────────────────────────────────────────────╯',
].map(ink).join('')
// ✗ 2026-11-22: the wording Claude Code prints now — «Is this a directory …», «No, exit» first, «Yes, add it»
const TRUST_DIR = [
  'Accessing workspace:',
  '/Users/x/web4-node-starter-kit/data/services/sgnou',
  'This directory is part of the repository at /Users/x/web4-node-starter-kit.',
  "This session hasn't worked here before. Is this a directory you created or one you trust?",
  '❯ No, exit    Yes, add it',
  'Enter to confirm · Esc to cancel',
].map(ink).join('')
// ✗ 2026-12-26: Claude Code 2.1.358 in a new folder, its screen word for word (`npm run test:claude-words`)
const TRUST_SHORT = [
  'Trust this folder?',
  '/Users/x/web4-node-starter-kit/WEB4-ITEMS/user/zz',
  'Files here can run code without asking. Learn more: https://code.claude.com/docs/en/permissions',
  '❯ No, exit',
  '  Yes, I trust this folder',
  'enter to confirm · esc to cancel',
].map(ink).join('')
const WELCOME = [
  '╭───╮ Claude Code v2.1.330',
  '│ Opus 5.5 with high effort · Claude Pro',
  '│ ~/web4-node-starter-kit/WEB4-ITEMS/user/j58fl',
  'Channels (experimental) messages from plugin:telegram@claude-plugins-official inject directly in this session',
  '> Try "fix lint errors"',
  '5 ч 26 % · 7 дн 55 %',
].map(ink).join('')
const PROMPT = [
  'Bash command: rm -rf build',
  'Do you want to proceed?',
  '❯ 1. Yes',
  '  2. No, and tell Claude what to do differently (esc)',
].map(ink).join('')

/** A session the way `session.cjs` keeps it: the buffer and `seen`, everything ever printed. */
const sessionOf = (...chunks) => { const buffer = chunks.join(''); return { buffer, seen: buffer.length } }

await t('the defect reproduced: after the trust is answered the raw tail still «shows» the dialog (the old reading)', () => {
  const s = sessionOf(TRUST, WELCOME)
  assert.ok(s.buffer.length < 4000, 'the welcome is too short to push the dialog out')
  assert.equal(screen.questionOnScreen(s.buffer), true)
})

await t('829: once Claude Code recorded the trust, the stream is read from the node\'s Enter — no question; the record is asked once', () => {
  const s = sessionOf(TRUST)
  s.trustEnterAt = s.seen
  s.buffer += WELCOME
  s.seen = s.buffer.length
  let asked = 0
  const trusted = () => { asked++; return true }
  assert.equal(screen.questionOnScreen(screen.liveStream(s, trusted)), false)
  assert.equal(screen.trustOnScreen(screen.liveStream(s, trusted)), false)
  assert.equal(asked, 1, 'the cut is fixed once — the file is not read again')
  assert.equal(s.trustCut, s.trustEnterAt)
})

await t('829 negative: a question printed AFTER the trust is still seen (a permission prompt)', () => {
  const s = sessionOf(TRUST)
  s.trustEnterAt = s.seen
  s.buffer += WELCOME + PROMPT
  s.seen = s.buffer.length
  const live = screen.liveStream(s, () => true)
  assert.equal(screen.questionOnScreen(live), true)
  assert.match(screen.questionLine(live), /^Do you want to proceed\?$/)
})

await t('829 negative: while Claude Code has NOT recorded the trust (or the record is unknown) the dialog counts as on the screen', () => {
  for (const answer of [false, null]) {
    const s = sessionOf(TRUST, WELCOME)
    assert.equal(screen.questionOnScreen(screen.liveStream(s, () => answer)), true, String(answer))
    assert.equal(s.trustCut, undefined)
  }
})

await t('829: the person answered the dialog by hand (no Enter of the node) — the cut is the read that found the record', () => {
  const s = sessionOf(TRUST, WELCOME)
  assert.equal(screen.questionOnScreen(screen.liveStream(s, () => true)), false)
  assert.equal(s.trustCut, s.seen)
  s.buffer += PROMPT
  s.seen = s.buffer.length
  assert.equal(screen.questionOnScreen(screen.liveStream(s, () => { throw new Error('asked again') })), true, 'a new question after the cut')
})

await t('829: a full 256 KB buffer (seen far past its length) — only what was printed after the cut is read', () => {
  const s = { buffer: 'x'.repeat(2000) + TRUST + WELCOME, seen: 1_000_000 }
  s.trustCut = s.seen - WELCOME.length
  assert.equal(screen.liveStream(s, () => true), WELCOME)
  s.trustCut = s.seen - 10 * s.buffer.length
  assert.equal(screen.liveStream(s, () => true), s.buffer, 'a cut before the buffer\'s start — the whole buffer')
})

await t('the new wording of the trust question («Is this a directory …», «Yes, add it») is a trust question too', () => {
  assert.equal(screen.trustOnScreen(TRUST_DIR), true)
})
await t('the third wording («Trust this folder?») is a trust question, with spaces and glued, and is named to the main agent in its own words', () => {
  assert.equal(screen.trustOnScreen(TRUST_SHORT), true)
  assert.equal(screen.trustOnScreen(TRUST_SHORT.replace(/\x1b\[1C/g, '')), true)
  assert.equal(screen.questionLine(TRUST_SHORT), 'Trust this folder?')
  assert.match(screen.questionLine(TRUST_DIR), /^Is this a directory you created or one you trust\?$/)
  assert.equal(screen.trustOnScreen(ink('Files you trust in this folder?') + ink('enter to confirm · esc to cancel')), false)
})
await t('negative: a screen with «Yes, add it» but no trust question is not one', () => {
  assert.equal(screen.trustOnScreen(ink('Yes, add it') + ink('Enter to confirm · Esc to cancel')), false)
})
// ✗ 2026-12-05 (aifa.dev, Roma's Telegram 3949): behind the wall the screen comes with no spaces at all — the Chrome dialog read «Entertoconfirm»
const glued = (line) => `\x1b[2K${line.replace(/ /g, '')}\r\n`
await t('a dialog of Claude Code with no spaces on the screen (behind the wall) is a question', () => {
  assert.equal(screen.questionOnScreen(glued('Claude in Chrome') + glued('❯ 1. Yes') + glued('Enter to confirm · Esc to cancel')), true)
})
await t('a permission with no spaces is a permission, a running turn with no spaces is a turn, «Not logged in» glued is said', () => {
  assert.equal(screen.promptOnScreen(glued('Do you want to proceed?') + glued('❯ 1. Yes') + glued("2. Yes, and don't ask again")), true)
  assert.equal(screen.turnOnScreen(glued('✻ Thinking… (esc to interrupt)')), true)
  assert.equal(screen.loginOnScreen(glued('Not logged in · Please run /login')), 'none')
})
await t('negative: a glued screen with no dialog is no question, no turn, no account word', () => {
  const plainText = glued('Here is the plan for the page') + glued('> ')
  assert.equal(screen.questionOnScreen(plainText), false)
  assert.equal(screen.turnOnScreen(plainText), false)
  assert.equal(screen.loginOnScreen(plainText), null)
})
console.log(process.exitCode ? `===SCREEN_TRUST_FAILED=== ${passed} passed` : `===SCREEN_TRUST_OK=== ${passed} passed`)
