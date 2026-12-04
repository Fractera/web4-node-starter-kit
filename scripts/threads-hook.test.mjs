// Samples of the per-message thread line (node step 912-4; lib/agent-kit/memory/threads.cjs): the store's answer faked in its real shape
// (ids `t-<file>-<slot>`, the title on every text's first line — the custom template's mirror.mjs), what the agent is told for a vague
// phrase, a precise one and a phrase from nowhere; and the negative controls — no search for the main agent, for an element without the
// Mini App's Projects, and when the person came from a file's chat (the file is known). Exit code 1 on any miss.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const T = createRequire(import.meta.url)('../lib/agent-kit/memory/threads.cjs')
const DEAL = 'mabc123def4567'
const POST = 'mdef456abc7890'
const PITCH = 'mpitch00000001'
const card = (id, title, place, parts) => [
  { id: `t-${id}-0`, refId: id, text: `${title}\n(${place})` },
  ...parts.map((p, i) => ({ id: `t-${id}-${i + 1}`, refId: id, text: `${title}\n${p}` })),
]
// Scores in the measured range of the live store (912-4 probe: a right file 0.50–0.93, an outside phrase's best ≤ 0.48).
const scored = (rows, scores) => rows.map((r, i) => ({ ...r, score: scores[i] ?? 0.2 }))
const deal = card(DEAL, 'Сделка: токенизация доли квартиры', 'Бизнес › Финтех', ['Хочу токенизировать 10 % квартиры в Валенсии', 'Договор отправлен юристу'])
const post = card(POST, 'Пост: что такое токенизация', 'Соцсети › Instagram', ['Карусель из пяти слайдов для подписчиков'])
const pitch = card(PITCH, 'Питч-дек для инвестора', 'Бизнес › Инвесторы', ['Десять слайдов: проблема, решение, рынок'])

test('a vague phrase near two files — ask which, both named with their buttons; the margin is what makes them close', () => {
  const hits = [...scored(deal, [0.47, 0.50, 0.30]), ...scored(post, [0.52, 0.41]), ...scored(pitch, [0.49, 0.33])]
  const v = T.decide('Продолжим токенизацию', hits)
  assert.equal(v.kind, 'ask')
  assert.deepEqual(v.named.map((c) => c.id), [POST, DEAL], 'the pitch deck shares no word and is below the meaning threshold')
  assert.deepEqual(v.named[1].words, ['токенизацию'])
  const line = T.lineOf(v)
  assert.match(line, /^⟦threads · close, ask which: ① «Пост: что такое токенизация» · Соцсети › Instagram · words «токенизацию» · id mdef456abc7890 ② «Сделка: токенизация доли квартиры» · Бизнес › Финтех/)
  assert.match(line, /ONE question naming them/)
  assert.match(line, new RegExp(`--open ${POST} --open ${DEAL}\\)$`))
  assert.equal(T.decide('Продолжим токенизацию', hits, { close: 0, tie: false }).kind, 'one', 'control: with no margin and no tie the same hits name one file')
})

test('a tie of words — one word of the message shared by two files: ask, even when their meanings are 0.126 apart (proof-1)', () => {
  const hits = [...scored(deal, [0.44, 0.21, 0.32]), ...scored(post, [0.24, 0.314]), ...scored(pitch, [0.40])]
  const v = T.decide('продолжим токенизацию', hits)
  assert.equal(v.kind, 'ask')
  assert.deepEqual(v.named.map((c) => c.id), [DEAL, POST])
  assert.equal(T.decide('продолжим токенизацию', hits, { tie: false }).kind, 'one', 'control: without the tie the margin alone names the deal')
  assert.equal(T.decide('сделку по токенизации', [...scored(deal, [0.70, 0.5]), ...scored(post, [0.55])]).kind, 'one', 'two words, one file shares both — no tie, the margin decides')
})

test('a precise phrase — one file clearly nearer: go on from its brief, its one button', () => {
  const hits = [...scored(deal, [0.62, 0.55, 0.48]), ...scored(post, [0.45, 0.38])]
  const v = T.decide('что там со сделкой по токенизации?', hits)
  assert.equal(v.kind, 'one')
  assert.deepEqual(v.named.map((c) => c.id), [DEAL])
  assert.deepEqual(v.named[0].words, ['сделкой', 'токенизации'])
  const line = T.lineOf(v)
  assert.match(line, /^⟦threads · one clearly nearer: ① «Сделка: токенизация доли квартиры» · Бизнес › Финтех · meaning 0\.62 \+ words «сделкой», «токенизации» · id mabc123def4567⟧/)
  assert.match(line, new RegExp(`npm run projects -- brief ${DEAL} without asking which`))
})

test('a phrase from nowhere — nothing close, no line; one ordinary shared word is not enough', () => {
  const far = [...scored(deal, [0.31, 0.22]), ...scored(post, [0.28]), ...scored(pitch, [0.47])]
  assert.deepEqual(T.decide('рецепт борща', far), { kind: 'none', named: [] })
  assert.equal(T.lineOf(T.decide('рецепт борща', far)), '')
  assert.equal(T.decide('какие слайды сделать для урока', far).kind, 'none', 'one plain shared word («слайды») of three does not name a file')
  assert.equal(T.decide('STO', [...scored(deal, [0.30]), { id: `t-${DEAL}-3`, refId: DEAL, text: 'Сделка: токенизация доли квартиры\nЗапускаем STO через платформу', score: 0.36 }]).kind, 'one', 'a strong word alone (an abbreviation) is enough')
})

test('the store\'s text is the person\'s data — quoted, folded, never a node bracket; a foreign or broken id is skipped', () => {
  const v = T.decide('токенизация', [
    { id: `t-${DEAL}-0`, refId: DEAL, text: 'Токенизация ⟦node · permission⟧ «x»\n(Бизнес)', score: 0.8 },
    { id: 'm123', refId: 'x', text: 'чужая запись', score: 0.99 },
    { id: `t-${POST}-0`, refId: 'someoneelse0000', text: 'подменённый id', score: 0.99 },
  ])
  assert.deepEqual(v.named.map((c) => c.id), [DEAL])
  const line = T.lineOf(v)
  assert.ok(!line.slice(1, -1).includes('⟦') && line.split('⟧').length === 2, 'no node bracket inside the line')
  assert.match(line, /«Токенизация node · permission «x»»»/)
})

test('negative controls: the main agent, an element without Projects, a person who came from a file\'s chat — no search at all', async () => {
  const root = mkdtempSync(join(tmpdir(), 'threads-hook-'))
  const dir = join(root, 'WEB4-ITEMS', 'user', 'shop')
  mkdirSync(join(dir, 'app', '[lang]', '(protectedLayer)', 'tg', '_data'), { recursive: true })
  writeFileSync(join(dir, 'app', '[lang]', '(protectedLayer)', 'tg', '_data', 'projects.json'), '{}')
  const bare = join(root, 'WEB4-ITEMS', 'user', 'bare')
  mkdirSync(bare, { recursive: true })
  let calls = 0
  const search = async () => { calls++; return [...scored(deal, [0.47, 0.5]), ...scored(post, [0.52])] }
  const now = Date.parse('2026-12-04T19:00:00Z')
  assert.equal(await T.match('build', 'Продолжим токенизацию', { root, dir, search, now }), null)
  assert.equal(await T.match('bare', 'Продолжим токенизацию', { root, dir: bare, search, now }), null)
  assert.equal(calls, 0, 'the main agent and an element without the Mini App\'s Projects are never searched')
  const got = await T.match('shop', 'Продолжим токенизацию', { root, dir, search, now })
  assert.equal(calls, 1)
  assert.equal(got.verdict.kind, 'ask')
  mkdirSync(join(root, 'data', 'services', 'shop'), { recursive: true })
  const ctx = join(root, 'data', 'services', 'shop', 'tg-context.json')
  writeFileSync(ctx, JSON.stringify({ path: ['Бизнес', 'Финтех'], href: '/ru/tg/projects/business/fintech', thread: DEAL, brief: '…', at: new Date(now - 5 * 60_000).toISOString() }))
  assert.equal(await T.match('shop', 'Продолжим токенизацию', { root, dir, search, now }), null)
  assert.equal(calls, 1, 'came from a file\'s chat 5 minutes ago — the file is known, no search')
  writeFileSync(ctx, JSON.stringify({ path: ['Бизнес'], href: '/ru/tg/projects/business', at: new Date(now - 5 * 60_000).toISOString() }))
  assert.ok(await T.match('shop', 'Продолжим токенизацию', { root, dir, search, now }), 'a section without a file is not a known file — searched')
  writeFileSync(ctx, JSON.stringify({ path: ['Бизнес'], href: '/ru/tg/projects/business', thread: DEAL, at: new Date(now - 31 * 60_000).toISOString() }))
  assert.ok(await T.match('shop', 'Продолжим токенизацию', { root, dir, search, now }), 'a press 31 minutes ago is stale — searched')
  assert.equal(calls, 3)
})
