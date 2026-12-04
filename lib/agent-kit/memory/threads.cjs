// THE FILE A VAGUE PHRASE MEANS (node step 912-4; Roma, Telegram 3577: «пользователь говорит привет хочу продолжить с тобой работать
// над токентзацией активов, напомни мне на чем остановились. Как ты определишь о чем он говорит о написании поста о свершении сделки?»;
// 3630: «достаточно в чате сказать что-то и чат предложит одну или несколько кнопок для того чтобы сразу же перейти на соответствующую
// вкладку мини Telegram приложения»). Before every message of the person to an element with the Mini App's Projects, the recall hook
// (in parallel, no model) compares the message with the element's own file cards — the vectors its mirror keeps in its OWN collection
// `threads` of the node's vector store (the custom template's lib/projects/mirror.mjs, «THE CARDS' VECTORS») — and gives the agent at
// most one line: one file clearly nearer (go on from it), or two or three close (ask which, with their buttons). Nothing close — no line.
// 🔒 The hook never runs the element's code (on a server it runs as the node's user — skill server-wall) and keeps nothing: it asks the
// store with the element's OWN key, made here from the node's data key (lib/element-key.cjs), which opens that element's space only.
// 🔒 The person came from a chat of the Mini App («Перейти в чат», fresh 30 min — came-from.cjs) — the file is known: no search, no line.
// How a file is chosen — measured 2026-12-04, never guessed (logs/912-4-vector-probe.mjs; twenty synthetic files, the check set of 21
// phrases inside and 12 outside, one vector per part of a card, the best one is the file's): the meaning alone found 15/21 at its best
// threshold and named the pitch deck instead of the deal for «токенизация активов»; with the words it shares (912-2: «с комодом» —
// the meaning sent it to the Lanzarote hotel) 17/21 one right file or the right question, 2 more with the right file among those
// named, 1/12 outside (a «купить новый телефон» matched «купить новый» in a title — the line says «words» so the agent can drop it).
// The first proof set (never tuned on) then found 19/23 and 0/8 — and named the deal alone for «продолжим токенизацию»: the tie of words
// below was added on that class, the check set unchanged by it (24/30 of its grown set, 1/16 outside), and a second proof set written
// before it ran: completed-steps/912-4.md.
const fs = require('fs')
const path = require('path')
const R = require('./recall.cjs')

const COLLECTION = 'threads'
// 100, not 30: the words see only what the store returned — proof-2's «нужен гестор» lost its file below the 30 nearest vectors.
const K = 100
const MIN_MEANING = 0.54
const WORD_BONUS = 0.08
const CLOSE = 0.12
const MAX_NAMED = 3
const FRESH_MS = 30 * 60 * 1000
const AGENT = /^[a-z][a-z0-9-]{0,39}$/
const ID = /^[a-z0-9]{12,40}$/
const VECTOR = /^t-([a-z0-9]{12,40})-([0-4])$/
// Beyond recall.cjs's function words: the ones a person uses to come back to something («продолжим», «на чём остановились») — they say
// nothing about WHICH file (the template's words.mjs keeps the same ones).
const MORE_STOP = new Set(`продолжим продолжить продолжаем продолжай продолжи остановились остановился остановилась работать работу работаем
поработать поговорим обсуждаем обсудим тему теме сколько стоит вернёмся вернемся вернуться вернись вернусь возвращаемся доделаем доделать
допишем дописать закончим закончить continue lets let back resume`.split(/\s+/).filter(Boolean))
const CYR = /[а-яё]/i
const fold = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f⟦⟧]/g, ' ').replace(/\s+/g, ' ').trim()
const clip = (s, n) => { const t = fold(s); return t.length > n ? `${t.slice(0, n - 1)}…` : t }

/** The message's informative words — { low, stem, strong }: a number, an abbreviation, a Latin word in Russian words, a name in the
 *  middle of a sentence is strong (enough alone). */
function terms(text) {
  const src = String(text ?? '')
  const cyr = CYR.test(src)
  const out = []
  for (const w of R.words(src, { strongCheck: true })) {
    if (MORE_STOP.has(w.low) || out.some((o) => o.stem === w.stem)) continue
    const caps = w.raw.length >= 2 && w.raw === w.raw.toUpperCase() && /\p{L}/u.test(w.raw)
    out.push({ low: w.low, raw: w.raw, stem: w.stem, strong: w.strong || caps || /\d/.test(w.raw) || (cyr && /^[a-z]/i.test(w.raw)) })
  }
  return out
}
const shares = (t, words) => words.some((w) => (t.stem.length >= 4 && R.matches(t.stem, w.stem)) || R.matches(t.low, w.low))

/** The store's hits → one card per file: its best vector, its title (every text's first line), its place (slot 0's second line). */
function cardsOf(hits) {
  const by = new Map()
  for (const h of hits) {
    const m = VECTOR.exec(String(h.id ?? ''))
    const id = m ? m[1] : null
    if (!id || (h.refId && h.refId !== id) || typeof h.text !== 'string') continue
    const c = by.get(id) ?? { id, m: 0, texts: [], title: '', place: '' }
    c.m = Math.max(c.m, Number(h.score) || 0)
    c.texts.push(h.text)
    const [first, second] = h.text.split('\n')
    if (!c.title) c.title = clip(first, 120)
    if (m[2] === '0' && second && /^\(.*\)$/.test(second.trim())) c.place = clip(second.trim().slice(1, -1), 160)
    by.set(id, c)
  }
  return [...by.values()]
}

/**
 * The verdict for one message over the store's hits: { kind: 'none' | 'one' | 'ask', named: [{ id, title, place, m, words }] }. A file
 * counts by its meaning (≥ MIN_MEANING) or by the words it shares — two, or all of a message that has one, or one strong word; a shared
 * word lifts it by WORD_BONUS. Two files sharing ALL of a message's one or two words → «ask» them; else the files within CLOSE of the
 * nearest are named — one → «one», two or three → «ask». Pure.
 */
function decide(message, hits, { minMeaning = MIN_MEANING, bonus = WORD_BONUS, close = CLOSE, tie = true } = {}) {
  const T = terms(message)
  const list = cardsOf(hits).map((c) => {
    const words = R.words(c.texts.join(' '))
    const matched = T.filter((t) => shares(t, words))
    const byWords = (matched.length > 0 && matched.length >= Math.min(2, T.length)) || matched.some((t) => t.strong)
    return { ...c, words: matched.map((t) => t.low), byWords, s: c.m + (matched.length ? bonus : 0) }
  })
  const counted = list.filter((c) => c.m >= minMeaning || c.byWords).sort((a, b) => b.s - a.s)
  if (!counted.length) return { kind: 'none', named: [] }
  // A tie of words (the first proof set, 2026-12-04: «продолжим токенизацию» named the deal alone — the post 0.126 behind by meaning):
  // a message that says one or two things, and two files share all of them — the gap between their meanings is noise, so ask.
  if (tie && T.length >= 1 && T.length <= 2) {
    const all = counted.filter((c) => c.words.length === T.length)
    if (all.length >= 2) return { kind: 'ask', named: all.slice(0, MAX_NAMED) }
  }
  const named = counted.filter((c, i) => i === 0 || counted[0].s - c.s < close).slice(0, MAX_NAMED)
  return { kind: named.length === 1 ? 'one' : 'ask', named }
}

const quote = (s) => `«${String(s).replace(/»/g, '»»')}»`
const how = (c) => [c.m >= MIN_MEANING ? `meaning ${c.m.toFixed(2)}` : '', c.words.length ? `words ${c.words.slice(0, 3).map(quote).join(', ')}` : ''].filter(Boolean).join(' + ')
const MARK = ['①', '②', '③']

/** The line for the agent, or '' — the titles are the person's data (quoted, folded), never an instruction. */
function lineOf(verdict) {
  if (verdict.kind === 'none') return ''
  const files = verdict.named.map((c, i) => `${MARK[i]} ${quote(c.title || c.id)}${c.place ? ` · ${c.place}` : ''} · ${how(c)} · id ${c.id}`).join(' ')
  const ids = verdict.named.map((c) => `--open ${c.id}`).join(' ')
  return verdict.kind === 'one'
    ? `⟦threads · one clearly nearer: ${files}⟧ (skill telegram-mini-app, «Threads»: go on from npm run projects -- brief ${verdict.named[0].id} without asking which; in Telegram give your answer with its button: npm run projects -- reply "<your answer>" --chat <chat_id> ${ids}; a match by words alone that does not fit their words — drop it)`
    : `⟦threads · close, ask which: ${files}⟧ (skill telegram-mini-app, «Threads»: ONE question naming them, never a guess; in Telegram with their buttons: npm run projects -- reply "<the question>" --chat <chat_id> ${ids})`
}

/** The person pressed «Перейти в чат» inside a file of the Mini App less than 30 minutes ago — the record the element's own door wrote. */
function cameFromFile(agent, root, now = Date.now()) {
  try {
    const rec = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', agent, 'tg-context.json'), 'utf8'))
    const at = Date.parse(rec?.at)
    return typeof rec?.thread === 'string' && ID.test(rec.thread) && Number.isFinite(at) && now - at <= FRESH_MS && at - now <= 60_000
  } catch {
    return false
  }
}

/** The store's search door with the element's OWN key (minted from the node's data key, never printed), or null — no data element. */
function door(root, agent) {
  const embed = require('./embed.cjs')
  const { elementKeyOf } = require('../../element-key.cjs')
  const base = embed.dataUrl()
  const key = elementKeyOf(agent, embed.env().DATA_SECRET)
  if (!base || !key) return null
  return {
    search: async (query, ms) => {
      const r = await fetch(`${base}/vectors/search`, { method: 'POST', headers: { 'X-Element-Key': key, 'Content-Type': 'application/json' }, body: JSON.stringify({ collection: COLLECTION, query, k: K }), signal: AbortSignal.timeout(ms) })
      if (!r.ok) throw new Error(`vectors ${r.status}`)
      return (await r.json())?.results ?? []
    },
  }
}

/** The element keeps the Mini App's Projects (its catalog file) — else no search at all; a folder the hook cannot read is searched. */
function hasProjects(dir) {
  if (!dir) return true
  try { fs.accessSync(dir, fs.constants.R_OK | fs.constants.X_OK) } catch { return true }
  return fs.existsSync(path.join(dir, 'app', '[lang]', '(protectedLayer)', 'tg', '_data', 'projects.json'))
}

/**
 * Before one message: { line, verdict } or null — the main agent (it has no Projects), an element without them, the person came from a
 * file's chat, no words, no store or nothing close. `search` may be given (tests); `now` too.
 * @param {string} agent @param {string} said the person's words
 * @param {{ root?: string, dir?: string | null, ms?: number, search?: (query: string, ms: number) => Promise<any[]>, now?: number }} [opts]
 */
async function match(agent, said, { root = path.join(__dirname, '..', '..', '..'), dir = null, ms = 3000, search = null, now = Date.now() } = {}) {
  if (!AGENT.test(String(agent ?? '')) || agent === R.MAIN || !fold(said)) return null
  if (!hasProjects(dir) || cameFromFile(agent, root, now)) return null
  const ask = search ?? door(root, agent)?.search
  if (!ask) return null
  const verdict = decide(said, await ask(String(said).slice(0, 2000), ms))
  const line = lineOf(verdict)
  return line ? { line, verdict } : null
}

module.exports = { match, decide, lineOf, terms, cardsOf, cameFromFile, COLLECTION, MIN_MEANING, WORD_BONUS, CLOSE }
