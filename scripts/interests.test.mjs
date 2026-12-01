// Samples of the person's interests (node step 891-2/3, `lib/agent-kit/memory/interests.cjs`): exit code 1 on any miss. No network: the
// vector door is a stub that scores by a table; the live threshold is `npm run interests -- calibrate`.
import { createRequire } from 'node:module'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const require = createRequire(import.meta.url)
const I = require('../lib/agent-kit/memory/interests.cjs')
const root = mkdtempSync(join(tmpdir(), 'interests-'))
let bad = 0
const check = (name, ok, got) => { console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ` — got ${JSON.stringify(got)}`}`); if (!ok) bad += 1 }

// The stub: stored texts by id; a search scores 0.9 when the query holds the text's first word (3+ letters, a whole word), else 0.1.
const stored = new Map()
let puts = 0
const door = {
  put: async (id, collection, text) => { puts += 1; stored.set(id, { collection, text }) },
  drop: async (id) => { stored.delete(id) },
  search: async (collection, query) => [...stored.entries()].filter(([, v]) => v.collection === collection)
    .map(([id, v]) => { const w = v.text.toLowerCase().split(' ')[0]; return { id, score: w.length >= 3 && query.toLowerCase().split(/[^\p{L}\p{N}]+/u).includes(w) ? 0.9 : 0.1 } }),
}
const day = 86_400_000
const t0 = Date.parse('2026-12-01T12:00:00Z')
const element = join(root, 'WEB4-ITEMS', 'user', 'zkya7')
const file = I.fileFor('zkya7', { root, dir: element })
const ledgerFile = join(element, 'data', 'interests-vectors.json')
const m = (text, now, extra = {}) => I.match('zkya7', file, text, { root, door, now, ...extra })

try {
  check('an element\'s list lives in its own folder (Roma 2757), the main agent\'s in data/main-agent', file === join(element, 'data', 'interests.json') && I.fileFor('build', { root }) === join(root, 'data', 'main-agent', 'interests.json'), file)
  check('negative: an element with no folder has no list (never the core\'s)', I.fileFor('zkya7', { root }) === null)
  const a = I.add(file, 'отель на Лансароте', 'ищу отель на Лансароте на майские', { also: 'Канарские острова; Lanzarote hotel', now: t0 })
  check('add keeps the key, the words and the related phrases in the element\'s file', a.ok && a.item.also.length === 2 && a.words === 3 && existsSync(file), a)
  check('negative: the core holds no list of the element', !existsSync(join(root, 'data', 'node')))
  check('negative: a key of five words is refused', !I.add(file, 'один два три четыре пять', 'x').ok)
  check('negative: no words of the person — refused', !I.add(file, 'самокат', '').ok)
  check('negative: a sensitive topic without «запомни» is refused', !I.add(file, 'косметолог', 'ищу косметолога').ok)
  check('a sensitive topic with --kept is kept', I.add(file, 'косметолог', 'запомни: ищу косметолога', { kept: true }).ok)
  check('four-word key fits', I.add(file, 'ab cd ef gh', 'x').ok)
  for (const k of ['k1 k2 k3 k4', 'k5 k6 k7 k8', 'k9 k10 k11 k12', 'k13 k14 k15 k16', 'k17 k18 k19 k20', 'k21 k22 k23 k24']) I.add(file, k, 'x')
  const over = I.add(file, 'z1 z2 z3 z4', 'x')
  check('negative: the list never holds more than 30 words', !over.ok && I.list(file).words <= 30, { over, words: I.list(file).words })

  const hit = await m('что лучше Канарские пляжи или Мадейра?', t0)
  check('a message about the interest gets one line with the date and the words', hit && /interest: отель на Лансароте — the person said on 2026-12-01/.test(hit.line), hit)
  check('the hook put the list\'s vectors itself (sync)', [...stored.values()].filter((v) => v.collection === 'interests-zkya7').length > 4 && /"zkya7"/.test(readFileSync(ledgerFile, 'utf8')))
  const before = puts
  await m('почини форму входа', t0 + 9 * day)
  check('negative: an unchanged list sends no vector again', puts === before, { before, puts })
  check('negative: the same key waits three days (cooldown)', (await m('Канарские острова в мае', t0 + day)) === null)
  check('after three days it may come again', (await m('Канарские острова в мае', t0 + 3 * day + 1000))?.item.key === 'отель на Лансароте')
  check('negative: an unrelated message gets nothing', (await m('почини форму входа', t0 + 9 * day)) === null)
  I.pause(file, 'Лансароте', true)
  check('negative: a paused interest is never hinted', (await m('Канарские острова', t0 + 20 * day)) === null)
  I.pause(file, 'Лансароте', false)
  check('the words still match with no vector element', (await I.match('zkya7', file, 'посоветуй Канарские острова', { root, door: null, now: t0 + 30 * day }))?.item.key === 'отель на Лансароте')
  const f = I.forget(file, 'отель на Лансароте')
  await m('что-нибудь ещё', t0 + 40 * day)
  check('forget erases the key, and the next message drops its vectors («не напоминай про отели»)', f.ok && ![...stored.keys()].some((id) => id.startsWith(I.idOf('zkya7', 'отель на Лансароте'))), [...stored.keys()])
  check('negative: one agent never sees another\'s list', I.list(I.fileFor('build', { root })).items.length === 0)
} finally {
  rmSync(root, { recursive: true, force: true })
}
console.log(bad ? `===INTERESTS_TEST_FAIL=== ${bad}` : '===INTERESTS_TEST_OK===')
process.exit(bad ? 1 : 0)
