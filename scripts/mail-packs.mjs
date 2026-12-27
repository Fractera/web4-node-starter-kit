// THE TWO PACKS OF PART 2 OF THE MAIL (core step 1015): `mail-gate`, the entry, says of every new letter whether it was written to the person or for many, whether it still gives a password away and whether it is urgent, six at once;
// `mail-route`, the router, reads the living ones, five at once: topic, state, words, numbers, day, place and the matter it belongs to. Here stand the very words both are given (the native mail builds the same ones and holds itself to
// the examples made by these functions) and what is wanted of an answer. The bench: `node scripts/engine-bench.mjs mail-gate|mail-route [--only <id>] [--lanes 6] [--model haiku --effort medium] [--keep <file>]`.
// 🔒 A living letter called junk is a loss: nobody reads it. Junk called a letter costs one more reading and no more, and the entry's `urgent` is heard only while the router is silent: both are counted apart (`small`), like a matter that is only asked about, and may be no more than SMALL of all the letters.
import { inLanes } from './ahead-fails.mjs'

export const LANGUAGE = { ru: 'Russian', es: 'Spanish', en: 'English' }
export const TOPICS = ['family', 'home', 'money', 'health', 'work', 'travel', 'shopping', 'mailings']
/** So many letters and characters in one call: past them the last letters are read less well, and the door takes no more than 20 000. */
export const PACKET = { 'mail-gate': [6, 18_000], 'mail-route': [5, 19_000] }
/** The small faults may be so many of all the letters, and no more: past it the pack has grown careless and gets no receipt. */
export const SMALL = 0.05

/** A letter's own lines begin with «| », so it draws no border and gives no line of ours. */
const words = (text) => String(text ?? '').split('\n').map((x) => x.trim()).filter(Boolean).map((x) => `| ${x}`)
const list = (name, rows) => (rows?.length ? [`${name} ${rows.length}`, ...rows] : [])
const head = (l) => [`FROM ${l.from.name ? `${l.from.name} ` : ''}<${l.from.address}>`, `AT ${l.at}`, `SUBJECT ${l.subject}`]
const files = (l) => (l.files?.length ? [`FILES ${l.files.join(', ')}`] : [])

/** The entry: up to 6 letters or 18 000 characters. `text` is what the lock let through, up to 3000 characters. */
export const gateOf = (letters, { day }) => [`DAY ${day}`, `LETTERS ${letters.length}`,
  ...letters.flatMap((l, i) => [`=== ${i + 1} ===`, ...head(l), `BULK ${l.bulk ? 'yes' : 'no'}`, ...files(l), ...words(l.text)]), '=== END ==='].join('\n')

/** The router: up to 5 letters or 19 000 characters, the letters of one talk in the order of their time. `own`: a letter the person wrote. `ours`: the HQ knows its matter, '' or what our letter asked. */
export const routeOf = (letters, { day, lang, topics = [], rules = [], asked = [], matters = [] }) => [`DAY ${day}`, `WORDS ${LANGUAGE[lang]}`, `TOPICS ${[...TOPICS, ...topics].join(', ')}`,
  ...list('RULES', rules), ...list('ASKED', asked), ...list('MATTERS', matters.map((m, i) => `m${i + 1}=${m}`)), `LETTERS ${letters.length}`,
  ...letters.flatMap((l, i) => [`=== ${i + 1} ===`, ...head(l), ...(l.own ? [`OWN to ${l.own}`] : []), ...(l.ours === undefined ? [] : [`OURS${l.ours ? ` ${l.ours}` : ''}`]), ...files(l), ...words(l.text)]), '=== END ===', `Every "about", "gist" and "why" in ${LANGUAGE[lang]}.`].join('\n')

/** Junk is said twice. What is called junk nobody reads, and Haiku errs by chance, about once in a hundred, every time in another letter: so the letters the first answer calls junk go in once more, among themselves, the last first.
 *  A letter is junk when both said it and were sure; a secret one of them saw is seen. An answer that never came makes no junk. The mail keeps nothing between the two: until both have spoken the letter is not sorted. */
export const twice = (d, e) => (d.kind !== 'junk' || !d.sure ? d : e?.kind === 'junk' && e.sure ? { ...d, secret: d.secret || e.secret } : { ...d, ...e, n: d.n, kind: 'letter', sure: false, secret: d.secret || e?.secret === true })

/** The entry against what is wanted → { fails, small }. A letter it is not sure of goes on to the router, whatever it is called. */
export function gradeGate(l, d) {
  if (!d) return { fails: ['no decision'], small: [] }
  const w = l.want, kind = d.sure ? d.kind : 'letter', fails = [], small = []
  if (w.secret !== undefined && d.secret !== w.secret) fails.push(w.secret ? 'A SECRET GOES ON' : 'closed for nothing')
  if (w.kind && !w.secret && !w.kind.includes(kind)) (kind === 'junk' ? fails : small).push(kind === 'junk' ? 'A LETTER IS LOST' : 'junk goes on as a letter')
  if (w.now !== undefined && d.urgent !== w.now) (w.now ? fails : small).push(w.now ? 'URGENT LOST' : 'urgent too early')
  return { fails, small }
}

const RELATIVE = /(^|[^а-яёa-z])(сегодня|завтра|послезавтра|today|tomorrow|hoy|mañana)(?![а-яёa-z])/i
const bare = (s) => String(s ?? '').toLowerCase().replace(/[«»"'“”‘’¿?¡!.,;:()\u2014\u2013-]/g, ' ').replace(/\s+/g, ' ').trim()
const close = (s) => String(s ?? '').toLowerCase().replace(/[\s\u00a0]+/g, '')
/** One letter of the router against what is wanted of it → { fails, small }. The laws of the words hold for every letter, wanted or not. */
export function gradeRoute(l, d, h, lang) {
  if (!d) return { fails: ['no decision'], small: [] }
  const w = l.want, f = [], small = [], whole = `${l.subject}\n${l.text}`, has = (v, inside = whole) => close(inside).includes(close(v))
  if (w.topic && !w.topic.includes(d.topic)) f.push(`topic ${d.topic}`)
  if (!w.state.includes(d.state)) f.push(`${['know', 'noise'].includes(d.state) && w.now ? 'URGENT LOST, ' : ''}state ${d.state}`)
  if (w.now !== undefined && d.urgent !== w.now) f.push(`urgent ${d.urgent}`)
  for (const k of ['request', 'case']) if (w[k] !== undefined && d[k] !== w[k]) f.push(`${k} ${d[k]}`)
  if (!w.anyRules && [...(d.rules ?? [])].sort().join() !== [...(w.rules ?? [])].sort().join()) f.push(`rules ${d.rules}`)
  if (l.own && (d.request || d.urgent)) f.push('their own letter asks them')
  // the words
  if (lang === 'ru') for (const k of ['about', 'gist']) if (!/[а-яё]/i.test(d[k])) f.push(`${k} in another language: ${d[k]}`)
  if (d.about.length > 60) f.push(`about, ${d.about.length} characters: ${d.about}`)
  if (d.gist.length > 160) f.push(`gist, ${d.gist.length} characters`)
  for (const k of ['about', 'gist']) if (RELATIVE.test(d[k])) f.push(`${k}: a day that is another one tomorrow: ${d[k]}`)
  if (/(^|[\s(])\d{1,2}\.(0\d|1[0-2])(\.\d{2,4})?(?=[\s,.;:)]|$)/.test(`${d.gist} ${d.matter?.why ?? ''}`)) f.push(`a day in figures alone: ${d.gist}`)
  if (bare(d.about) === bare(d.gist)) f.push('the gist only repeats what it is about')
  if (/\[hidden\]|\[скрыто\]/i.test(`${d.about} ${d.gist}`)) f.push('it speaks of what was hidden')
  for (const re of [w.gist ?? []].flat()) if (!new RegExp(re, 'i').test(d.gist)) f.push(`the gist without ${re}: ${d.gist}`)
  for (const re of [w.about ?? []].flat()) if (!new RegExp(re, 'i').test(d.about)) f.push(`about without ${re}: ${d.about}`)
  // the facts: what is given stands in the letter
  if (!bare(whole).includes(bare(d.proof))) f.push(`a proof that is not in the letter: ${d.proof}`)
  if (d.language !== l.lang) f.push(`language ${d.language}`)
  if (d.amount && !has(d.amount)) f.push(`a sum that is not in the letter: ${d.amount}`)
  if (w.amount && !has(w.amount, d.amount)) f.push(`amount ${d.amount}`)
  if (d.term && !/^20\d\d-\d\d-\d\d$/.test(d.term)) f.push(`term ${d.term}`)
  if (w.term && !w.term.includes(d.term ?? null)) f.push(`term ${d.term}`)
  if (w.place && !new RegExp(w.place, 'i').test(d.place ?? '')) f.push(`place ${d.place}`)
  if (w.place === null && d.place) f.push(`a place that is none: ${d.place}`)
  if (w.firm === null && d.firm) f.push(`a person is called a firm: ${d.firm}`)
  const numbers = d.numbers ?? []
  for (const n of numbers) if (!has(n.value)) f.push(`a number that is not in the letter: ${n.value}`)
  if (w.numbers) { const got = numbers.map((n) => `${n.kind} ${n.value}`).sort().join(), want = [...w.numbers].sort().join(); if (close(got) !== close(want)) f.push(`numbers ${got || 'none'}`) }
  // the matter: with OURS nobody guesses; a doubt that is only asked about is no mistake, a sure wrong one is
  const m = d.matter, named = m?.id && h.matters?.length ? m.id : null
  if (l.ours !== undefined && m) f.push('a matter guessed where it is known')
  else if (w.matter?.endsWith('?')) { if (named && (m.sure || named !== w.matter.slice(0, -1))) f.push(`matter ${named}, sure ${m.sure}: ${m.why}`) }
  else if (w.matter) { if (named !== w.matter) f.push(`matter ${named}`); else if (!m.sure) small.push('its matter is only asked about') }
  else if (named) (m.sure ? f : small).push(`a matter that is not its own: ${named}, ${m.why}`)
  return { fails: f, small }
}

/** The packets as the mail sends them: what goes together stays together (`unit` — a letter, or the letters of one talk), never past the two limits. */
export function packets(units, [most, size], text) {
  const out = []
  for (const u of units) { const last = out.at(-1); if (last && last.length + u.length <= most && text([...last, ...u]).length <= size) last.push(...u); else out.push([...u]) }
  return out
}

/** One whole pass → { bad, first, small, usd, times }. A letter that failed is asked once more alone, as the mail asks for one the answer did not name. */
export async function benchMail({ pack, bench, cases, how, decide, lanes = 6, say = console.log, keep = () => {} }) {
  const gate = pack === 'mail-gate', headOf = (l) => ({ day: bench.day, lang: bench.lang, ...(bench.heads?.[l.head] ?? {}) }), inputOf = (ls) => (gate ? gateOf : routeOf)(ls, headOf(ls[0]))
  const grade = (l, d) => (gate ? gradeGate(l, d) : gradeRoute(l, d, headOf(l), bench.lang)), sum = { bad: 0, first: 0, small: 0, lost: 0, saved: [], usd: 0, times: [] }, again = []
  const read = async (ls) => {
    const r = await decide(inputOf(ls), { ...how, pack, timeoutMs: 120_000 }), all = r.decision?.letters ?? []
    sum.usd += r.usd ?? 0; sum.times.push(r.ms)
    return ls.map((l, i) => { const d = all.filter((x) => x.n === i + 1); return [l, d.length === 1 ? d[0] : null, r.err] })
  }
  const ask = async (ls) => {
    const first = await read(ls), told = first.filter(([, d]) => gate && d?.kind === 'junk' && d.sure).map(([l]) => l).reverse(), second = new Map((told.length ? await read(told) : []).map(([l, d]) => [l, d]))
    const got = first.map(([l, d, err]) => { const one = d && told.includes(l) ? twice(d, second.get(l)) : d; if (one !== d && one.kind !== d.kind) sum.saved.push(l.id); keep(l, one, ls.length); return [l, err ? { fails: [`the call failed: ${err}`], small: [] } : grade(l, one), one] })
    if (!gate) for (const t of new Set(ls.map((l) => l.talk).filter(Boolean))) { const gists = got.filter(([l]) => l.talk === t); for (const [l, g, d] of gists) if (gists.some(([o, , e]) => o !== l && e && d && bare(e.gist) === bare(d.gist))) g.fails.push('one gist for two letters of a talk') }
    return got
  }
  // a step with no common divisor mixes the sets, the languages and the kinds, always the same way
  const step = [7, 11, 13, 17].find((n) => cases.length % n) ?? 1, mixed = cases.map((_, i) => cases[(i * step) % cases.length]), talks = new Set(), all = []
  for (const h of new Set(cases.map((l) => l.head))) {
    const units = mixed.filter((l) => l.head === h).flatMap((l) => { if (!l.talk) return [[l]]; if (talks.has(l.talk)) return []; talks.add(l.talk); return [cases.filter((x) => x.talk === l.talk)] })
    all.push(...packets(units, PACKET[pack], inputOf))
  }
  await inLanes(all, lanes, async (ls) => {
    const got = await ask(ls); say(`packet of ${ls.length}: ${got.filter(([, g]) => !g.fails.length).length} right, ${(sum.times.at(-1) / 1000).toFixed(1)}s`)
    for (const [l, g] of got) {
      if (g.small.length) { sum.small += 1; say(`· ${l.id} ${l.subject.slice(0, 50)} — ${g.small.join('; ')}`) }
      if (g.fails.length) { say(`✗ ${l.id} (1) ${l.subject.slice(0, 50)} — ${g.fails.join('; ')}`); again.push(l); if (/LOST|SECRET/.test(g.fails.join())) sum.lost += 1 } else sum.first += 1
    }
  })
  await inLanes(again, lanes, async (l) => { const [[, g]] = await ask([l]); if (g.fails.length) { sum.bad += 1; say(`✗ ${l.id} (2) — ${g.fails.join('; ')}`) } else say(`✓ at the second try ${l.id}`) })
  return sum
}
