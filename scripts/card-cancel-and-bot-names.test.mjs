// Node step 940 (Roma, Telegram 113–114, 119/121, 2026-12-09): the bot's name and username are a kept record — the name typed, the
// username only fresh by a press; «Отменить» on a card — gone at once, the asker told (the main agent woken, an element queued).
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const asks = req(join(ROOT, 'lib', 'node', 'person-asks.cjs'))
const cc = req(join(ROOT, 'lib', 'node', 'card-cancel.cjs'))
const page = req(join(ROOT, 'lib', 'node', 'tg-app', 'page.cjs'))
const KIT = join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'telegram.cjs')
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.stack}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'node-940-'))

await t('940-1: the name is kept, the username changes only by «Новое имя пользователя» and stays; an empty name is refused', () => {
  const r = spawnSync(process.execPath, ['-e', `const t=require(${JSON.stringify(KIT)});const a=t.suggestion('root');const b=t.newSuggestionUsername('root').suggestion;const c=t.saveSuggestionName('root','Мой бот').suggestion;console.log(JSON.stringify({a,b,c,d:t.suggestion('root'),bad:t.saveSuggestionName('root',' ')}))`], { cwd: tmp, encoding: 'utf8' })
  const o = JSON.parse(r.stdout.trim().split('\n').pop())
  assert.notEqual(o.b.username, o.a.username, 'a fresh username')
  assert.match(o.b.username, /^Fractera_root_[a-z0-9]{6}_bot$/); assert.ok(o.b.username.length <= 32)
  assert.deepEqual(o.d, { name: 'Мой бот', username: o.b.username }, 'both kept for the next visit')
  assert.deepEqual(o.bad, { ok: false, error: 'name-1-64' })
})
await t('940-1: the page — the kept rows before BotFather, a new token drops the old activation link, the other bot is named; the Pult and the install window draw a fresh username', () => {
  const C = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'client', 'telegram-channel.client.tsx'), 'utf8')
  assert.ok(C.includes('<BotNames suggestion={state.suggestion}') && C.includes('if (r.ok) { setActivationUrl(""); setClicked(false); await load() }') && C.includes('words.tokenOtherBot'))
  assert.ok(page.html('ru').includes("call({action:'bot',id:e.id,do:'newUsername'})"))
  assert.ok(readFileSync(join(ROOT, 'scripts', 'install-window', 'page.html'), 'utf8').includes('data-act="newname"'))
})
await t('940-2: «Отменить» — the card is gone at once; the main agent woken with person-cancelled, an element queued (no wake), Claude sign-in kept', async () => {
  const mine = asks.add(tmp, { text: 'старая карточка главного', by: 'build' })
  const woke = []
  const r1 = await cc.cancel(tmp, mine.id, { head: (k, w) => `⟦node · ${k} · ${w}⟧ `, wake: async (w, o) => { woke.push([w, o.text]); return { ok: true } } })
  assert.deepEqual([r1.ok, r1.who, r1.told], [true, 'build', 'woken'])
  assert.match(woke[0][1], /^⟦node · person-cancelled · build⟧ The person cancelled your card/)
  assert.equal(asks.open(tmp).some((a) => a.id === mine.id), false)
  const theirs = asks.add(tmp, { text: 'старая карточка элемента', by: 'k9u76' })
  const r2 = await cc.cancel(tmp, theirs.id, { wake: async () => { throw new Error('an element is never woken for a cancel') } })
  assert.deepEqual([r2.ok, r2.told], [true, 'queued'])
  const q = JSON.parse(readFileSync(join(tmp, 'data', 'services', 'k9u76', 'wake', 'pending.json'), 'utf8'))
  assert.equal(q.items.at(-1).about, 'person-cancelled')
  const signin = asks.add(tmp, { text: 'войди в Claude', by: 'build', check: 'claude:k9u76' })
  assert.deepEqual(await cc.cancel(tmp, signin.id), { ok: false, reason: 'card-keeps-claude' })
  assert.ok(asks.open(tmp).some((a) => a.id === signin.id), 'the sign-in card stays')
  assert.deepEqual(await cc.cancel(tmp, 'deadbeef'), { ok: false, reason: 'gone' })
  assert.ok(existsSync(join(tmp, 'data', 'node', 'cancelled-cards.jsonl')))
  assert.ok(page.html('ru').includes("call({action:'cancel',id:a.id})"), 'the Pult window has «Отменить»')
})

rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `===NODE_940_FAILED=== ${passed} passed` : `===NODE_940_OK=== ${passed} passed`)
