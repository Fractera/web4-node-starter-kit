// Samples of the person's interests (node step 891-2/3, `lib/agent-kit/memory/interests.cjs`): exit code 1 on any miss. No network: the
// vector door is a stub that scores by a table; the live threshold is `npm run interests -- calibrate`.
import { createRequire } from 'node:module'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const require = createRequire(import.meta.url)
const I = require('../lib/agent-kit/memory/interests.cjs')
const root = mkdtempSync(join(tmpdir(), 'interests-'))
let bad = 0
const check = (name, ok, got) => { console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ` — got ${JSON.stringify(got)}`}`); if (!ok) bad += 1 }

// The stub: stored texts by id; a search scores 0.9 when the query holds the text's first word (3+ letters, a whole word), else 0.1.
const stored = new Map()
const door = {
  put: async (id, collection, text) => { stored.set(id, { collection, text }) },
  drop: async (id) => { stored.delete(id) },
  search: async (collection, query) => [...stored.entries()].filter(([, v]) => v.collection === collection)
    .map(([id, v]) => { const w = v.text.toLowerCase().split(' ')[0]; return { id, score: w.length >= 3 && query.toLowerCase().split(/[^\p{L}\p{N}]+/u).includes(w) ? 0.9 : 0.1 } }),
}
const day = 86_400_000
const t0 = Date.parse('2026-12-01T12:00:00Z')

try {
  const a = await I.add('zkya7', 'отель на Лансароте', 'ищу отель на Лансароте на майские', { also: 'Канарские острова; Lanzarote hotel', root, door, now: t0 })
  check('add keeps the key, the words and the related phrases', a.ok && a.item.also.length === 2 && a.words === 3, a)
  check('add stores a vector per text (key, said, two related)', [...stored.values()].filter((v) => v.collection === 'interests-zkya7').length === 4, [...stored.values()])
  check('negative: a key of five words is refused', !(await I.add('zkya7', 'один два три четыре пять', 'x', { root, door })).ok)
  check('negative: no words of the person — refused', !(await I.add('zkya7', 'самокат', '', { root, door })).ok)
  check('negative: a sensitive topic without «запомни» is refused', !(await I.add('zkya7', 'косметолог', 'ищу косметолога', { root, door })).ok)
  check('a sensitive topic with --kept is kept', (await I.add('zkya7', 'косметолог', 'запомни: ищу косметолога', { kept: true, root, door })).ok)
  const many = await I.add('zkya7', 'ab cd ef gh', 'x', { root, door })
  check('four-word key fits', many.ok, many)
  for (const k of ['k1 k2 k3 k4', 'k5 k6 k7 k8', 'k9 k10 k11 k12', 'k13 k14 k15 k16', 'k17 k18 k19 k20', 'k21 k22 k23 k24']) await I.add('zkya7', k, 'x', { root, door })
  const over = await I.add('zkya7', 'z1 z2 z3 z4', 'x', { root, door })
  check('negative: the list never holds more than 30 words', !over.ok && I.list('zkya7', { root }).words <= 30, { over, words: I.list('zkya7', { root }).words })

  const hit = await I.match('zkya7', 'что лучше Канарские пляжи или Мадейра?', { root, door, now: t0 })
  check('a message about the interest gets one line with the date and the words', hit && /interest: отель на Лансароте — the person said on 2026-12-01/.test(hit.line), hit)
  check('negative: the same key waits three days (cooldown)', (await I.match('zkya7', 'Канарские острова в мае', { root, door, now: t0 + day })) === null)
  const later = await I.match('zkya7', 'Канарские острова в мае', { root, door, now: t0 + 3 * day + 1000 })
  check('after three days it may come again', later?.item.key === 'отель на Лансароте', later)
  check('negative: an unrelated message gets nothing', (await I.match('zkya7', 'почини форму входа', { root, door, now: t0 + 9 * day })) === null)
  I.pause('zkya7', 'Лансароте', true, { root })
  check('negative: a paused interest is never hinted', (await I.match('zkya7', 'Канарские острова', { root, door, now: t0 + 20 * day })) === null)
  I.pause('zkya7', 'Лансароте', false, { root })
  check('the words still match with no vector element', (await I.match('zkya7', 'посоветуй Канарские острова', { root, door: null, now: t0 + 30 * day }))?.item.key === 'отель на Лансароте')
  const f = await I.forget('zkya7', 'отель на Лансароте', { root, door })
  check('forget erases the key and its vectors («не напоминай про отели»)', f.ok && ![...stored.keys()].some((id) => id.startsWith(I.idOf('zkya7', 'отель на Лансароте'))), [...stored.keys()])
  check('negative: one agent never sees another\'s interests', I.list('build', { root }).items.length === 0)
} finally {
  rmSync(root, { recursive: true, force: true })
}
console.log(bad ? `===INTERESTS_TEST_FAIL=== ${bad}` : '===INTERESTS_TEST_OK===')
process.exit(bad ? 1 : 0)
