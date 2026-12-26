// Node step 788: the context window — one reading for the CLI and the Telegram Pult, and the gauge's colour (the owner, 2026-11-18:
// «максимально красный цвет достигается на отметке 75% … дальше … тёмно бордовым»). No model, no network.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const { contextColor, SOURCE } = req(join(ROOT, 'lib', 'node', 'tg-app', 'context-color.cjs'))
const cw = req(join(ROOT, 'lib', 'agent-kit', 'context-window.cjs'))
const page = req(join(ROOT, 'lib', 'node', 'tg-app', 'page.cjs'))
let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }
const hue = (c) => Number(/^hsl\((\d+)/.exec(c)?.[1])

t('the colour walks from green toward red and is the brightest red exactly at 75 %', () => {
  assert.equal(hue(contextColor(0)), 140)
  assert.ok(hue(contextColor(10)) < 140 && hue(contextColor(10)) > hue(contextColor(50)), 'redder as it fills')
  assert.equal(hue(contextColor(74)), 2)
  assert.equal(contextColor(75), 'hsl(0, 72%, 42%)')
})
t('past 75 % — dark bordeaux, the same for every value above (negative: never the bright red)', () => {
  for (const p of [76, 80, 100, 140]) assert.equal(contextColor(p), '#6e0b1e')
  assert.notEqual(contextColor(76), contextColor(75))
})
t('nonsense in — the calm start, never a thrown error', () => {
  for (const p of [undefined, null, 'x', -5, NaN]) assert.equal(contextColor(p), 'hsl(140, 72%, 48%)')
})
t('the page inlines the very same function (one source)', () => {
  const html = page.html('ru')
  assert.ok(html.includes(SOURCE), 'the page carries context-color.cjs SOURCE as it is')
  assert.ok(SOURCE.startsWith('function contextColor('), 'a named function — the page calls it by name')
  const script = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'))
  new Function(script) // the whole page script parses (✗ 14:08: a minified nameless function broke it)
  assert.ok(html.includes("data-block','tg-app-context"), 'the gauge has its data-block')
})

// The reading: a journal folder in a scratch home, as Claude Code writes it.
const home = mkdtempSync(join(tmpdir(), 'ctx-'))
const folder = '/work/john.smith/my_node'
const dir = join(home, 'projects', folder.replace(/[^a-zA-Z0-9]/g, '-'))
mkdirSync(dir, { recursive: true })
const line = (o) => JSON.stringify(o)
writeFileSync(join(dir, 'aaaa1111.jsonl'), [
  line({ type: 'user', message: { content: 'hi' } }),
  line({ type: 'assistant', timestamp: '2026-11-18T13:00:00Z', message: { model: 'claude-opus-5-5', usage: { input_tokens: 10, cache_creation_input_tokens: 90, cache_read_input_tokens: 249_900, output_tokens: 0 } } }),
  'not json',
].join('\n'))

t('the newest assistant answer gives used, window, percent (250 000 of 1 000 000 = 25 %)', () => {
  const c = cw.read(folder, { ownConfigDir: home })
  assert.deepEqual({ used: c.used, window: c.window, percent: c.percent, model: c.model }, { used: 250_000, window: 1_000_000, percent: 25, model: 'claude-opus-5-5' })
})
t('an unknown model — the used tokens, the window and percent null (never a guessed number)', () => {
  writeFileSync(join(dir, 'aaaa1111.jsonl'), line({ type: 'assistant', message: { model: 'some-other', usage: { input_tokens: 5 } } }))
  const c = cw.read(folder, { ownConfigDir: home })
  assert.equal(c.used, 5); assert.equal(c.window, null); assert.equal(c.percent, null)
})
t('no journal folder or no answer yet — null (negative)', () => {
  assert.equal(cw.read('/nowhere/at/all', { ownConfigDir: home }), null)
  writeFileSync(join(dir, 'aaaa1111.jsonl'), line({ type: 'user', message: { content: 'only a question' } }))
  assert.equal(cw.read(folder, { ownConfigDir: home }), null)
})
rmSync(home, { recursive: true, force: true })

// 1020: the line to the agent is told by TOKENS — every call re-reads the window (Roma, 2026-12-26, Telegram 4924, 4926).
const win = req(join(ROOT, 'lib', 'agent-kit', 'window.cjs'))
t('a window of a million: silent at 249 thousand, asks at 250, «NOW» at 400 (it was silent until 550)', () => {
  const rec = (tokens) => ({ used: Math.floor(tokens / 10_000), size: 1_000_000, tokens })
  assert.equal(win.line('build', rec(249_999)), '')
  assert.match(win.line('build', rec(250_000)), /re-reads all of it\. Decide/)
  assert.doesNotMatch(win.line('build', rec(399_999)), /reset NOW/)
  assert.match(win.line('build', rec(400_000)), /reset NOW.*session -- clear --continue/)
  assert.match(win.line('cyj9t', rec(400_000)), /reset NOW.*npm run reset/)
})
t('a small window keeps its shares; a record without tokens is counted by its share; no size — by the share', () => {
  assert.equal(win.level({ used: 54, size: 200_000, tokens: 108_000 }), '')
  assert.equal(win.level({ used: 55, size: 200_000, tokens: 110_000 }), 'ask')
  assert.equal(win.level({ used: 85, size: 200_000, tokens: 170_000 }), 'now')
  assert.equal(win.level({ used: 25, size: 1_000_000 }), 'ask')
  assert.equal(win.level({ used: 30 }), '')
  assert.equal(win.line('build', null), '')
})

// 1020 (Roma 4929): the hook itself, as Claude Code runs it — a copy of the file in a scratch node, so its root is the scratch.
const node = mkdtempSync(join(tmpdir(), 'win-'))
mkdirSync(join(node, 'lib', 'agent-kit'), { recursive: true }); mkdirSync(join(node, 'data', 'services', 'shop'), { recursive: true })
for (const f of ['window.cjs', 'node-line.cjs']) copyFileSync(join(ROOT, 'lib', 'agent-kit', f), join(node, 'lib', 'agent-kit', f))
const full = (tokens, session = 's1') => writeFileSync(join(node, 'data', 'services', 'shop', 'context.json'), JSON.stringify({ used: Math.floor(tokens / 10_000), size: 1_000_000, tokens, session }))
const hook = (event, session = 's1') => spawnSync(process.execPath, [join(node, 'lib', 'agent-kit', 'window.cjs'), 'shop'], { input: JSON.stringify({ hook_event_name: event, session_id: session }), encoding: 'utf8' })
t('a long turn: silent below 250 thousand, one line at 250, silent till 300, then one more; valid JSON of a PostToolUse hook', () => {
  full(249_000); assert.equal(hook('PostToolUse').stdout, '')
  full(251_000)
  const first = JSON.parse(hook('PostToolUse').stdout).hookSpecificOutput
  assert.equal(first.hookEventName, 'PostToolUse'); assert.match(first.additionalContext, /npm run reset/)
  assert.equal(hook('PostToolUse').stdout, '')
  full(299_000); assert.equal(hook('PostToolUse').stdout, '')
  full(301_000); assert.match(hook('PostToolUse').stdout, /additionalContext/)
  full(405_000); assert.match(hook('PostToolUse').stdout, /reset NOW/)
})
t('a message gets the line every time, as plain text; a fresh conversation starts anew; a foreign record says nothing', () => {
  full(260_000, 's2')
  assert.match(hook('UserPromptSubmit', 's2').stdout, /^⟦node · context-window/)
  assert.match(hook('UserPromptSubmit', 's2').stdout, /^⟦node · context-window/)
  assert.equal(hook('PostToolUse', 's2').stdout, '', 'the message has just said it')
  assert.equal(hook('PostToolUse', 's3').stdout, '', 'the record of another conversation')
  const broken = spawnSync(process.execPath, [join(node, 'lib', 'agent-kit', 'window.cjs'), 'shop'], { input: 'not json', encoding: 'utf8' })
  assert.equal(broken.status, 0)
})
t('the bridge gives it to every session after a tool call', () => {
  const h = req(join(ROOT, 'lib', 'agent-kit', 'modes.cjs')).pulseHooks('shop')
  assert.match(JSON.stringify(h.PostToolUse), /window\.cjs shop/)
  assert.match(JSON.stringify(h.UserPromptSubmit), /window\.cjs shop/)
})
rmSync(node, { recursive: true, force: true })

console.log(process.exitCode ? '===CONTEXT_WINDOW_FAILED===' : `===CONTEXT_WINDOW_OK=== ${passed} passed`)
