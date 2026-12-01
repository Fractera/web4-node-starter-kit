// THE PERSON'S INTERESTS — proactive care (node step 891-2/3; Roma 2026-12-01, Telegram 2714: «до 30 слов куда как теги будем складывать
// вещи вызывающие максимально интерес пользователя … если когда-либо что-то пересекалась с этими ключами мы активируем навык … про
// активность»; 2721: «чтобы у него … и проактивность и душа»). A key is 1–4 words, the whole list at most 30 words. The person's own words
// only; a sensitive topic (health, intimate life, religion, politics, money details) is kept only when the person said «запомни» (`kept`).
// WHERE (Roma 2757, 2026-12-01: «как зачем и почему интересы элемента попали в ядро?» — the first version kept them in the core's
// data/node/memory/interests/): the list lives with its agent — an element in ITS OWN folder, `data/interests.json` (outside git, written
// by the element's own `npm run interests`), the main agent in `data/main-agent/interests.json`. The core keeps no list of anyone.
// The match (`match`) runs inside the recall hook before a message, with no model; the hook finds the list by the session's folder (`cwd`
// of the hook input). The message is searched in the vector collection `interests-<agent>` (the node's own vectors, the data element's
// door) against the key, the person's words and up to three related phrases (`also`); the hook keeps those vectors in step with the list
// itself (`sync`: only what changed is sent; its index of ids and hashes lies beside the list, `interests-vectors.json`). A word
// of five letters or more shared with the key or a related phrase counts too. A key at or above MIN_SCORE, not paused and not hinted in
// the last three days, gives ONE line to the agent — skill `proactivity` says how it becomes one warm footnote.
//   npm run interests -- add "<key>" --said "<their words>" [--also "<a>; <b>; <c>"] [--kept] | list | forget <key> | pause <key> |
//   resume <key> | calibrate                                                (the main agent; an element has its own command in its folder)
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const MAX_WORDS = 30
const MAX_KEY_WORDS = 4
const MAX_ALSO = 3
const COOLDOWN_MS = 3 * 86_400_000
// Measured 2026-12-01 on the check set (`interests-sets.json`, «check»: related ≥ 0.484 but one, unrelated ≤ 0.395 but one — 20/20 hits,
// 1/20 false); the proof set, never tuned on: 16/20 hits, 1/20 false (misses: a brand, a place inside the island, an indirect wish). The
// agent is the last filter: a line it does not need costs ~40 tokens and is left unsaid. `npm run interests -- calibrate` repeats it.
const MIN_SCORE = 0.48

// Health, intimate life, religion, politics, money details (891, «Pros and cons»): never kept without «запомни».
const SENSITIVE = /(здоров|болез|болит|врач|лечен|диагноз|анализ|таблет|лекарств|косметолог|процедур|похуд|беремен|психолог|психиатр|депресс|секс|интим|знакомств|религ|церк|мечет|молитв|полити|выбор|партия|партии|долг|кредит|ипотек|зарплат|налог|health|illness|disease|doctor|clinic|therapy|diagnos|medic|pregnan|weight loss|cosmetic|dating|sex|religio|church|politic|election|debt|loan|mortgage|salary|tax)/i

const MAIN = 'build'
const defaultRoot = () => path.join(__dirname, '..', '..', '..')
/** The agent's own list: the main agent's in the core's data/main-agent, an element's in its own folder (`dir` — the session's folder). */
const fileFor = (agent, { root = defaultRoot(), dir = null } = {}) => (agent === MAIN ? path.join(root, 'data', 'main-agent', 'interests.json') : dir ? path.join(dir, 'data', 'interests.json') : null)
// What the vector store holds for this list (ids → hashes), beside the list itself: the core keeps nothing of an element's interests.
const ledgerOf = (file) => path.join(path.dirname(file), 'interests-vectors.json')
const okAgent = (a) => typeof a === 'string' && /^[a-z][a-z0-9-]{0,39}$/.test(a)
const fold = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()
const wordsOf = (s) => fold(s).split(' ').filter(Boolean)
const norm = (s) => fold(s).toLowerCase().replace(/ё/g, 'е')
const collectionOf = (agent) => `interests-${agent}`
const idOf = (agent, key) => `i${crypto.createHash('sha1').update(`${agent}\u0000${norm(key)}`).digest('hex').slice(0, 24)}`
const textsOf = (item) => [item.key, item.said, ...(item.also ?? [])].filter(Boolean)
const ownerOf = (id) => String(id).replace(/x\d+$/, '')
const hash = (t) => crypto.createHash('sha1').update(t).digest('hex').slice(0, 12)
const readJson = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, '')) } catch { return fallback } }

function load(file) {
  const j = file ? readJson(file, {}) : {}
  return { items: Array.isArray(j.items) ? j.items : [] }
}
function save(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(`${file}.tmp`, `${JSON.stringify(data, null, 2)}\n`)
  fs.renameSync(`${file}.tmp`, file)
}
const totalWords = (items) => items.reduce((s, i) => s + wordsOf(i.key).length, 0)

/**
 * Adds (or renews) a key in a list file: { ok, item?, words?, why? }. The same rules the element's own command keeps in its folder.
 * @param {string} file @param {string} key @param {string} said
 * @param {{ also?: string[] | string, kept?: boolean, now?: number }} [opts]
 */
function add(file, key, said, { also = [], kept = false, now = Date.now() } = {}) {
  const k = fold(key)
  const w = wordsOf(k)
  if (!w.length || w.length > MAX_KEY_WORDS) return { ok: false, why: `a key is 1–${MAX_KEY_WORDS} words` }
  if (!fold(said)) return { ok: false, why: '--said: the person\'s own words are required' }
  if (!kept && (SENSITIVE.test(k) || SENSITIVE.test(said))) return { ok: false, why: 'a sensitive topic (health, intimate life, religion, politics, money details) is kept only when the person said «запомни» — then --kept' }
  const data = load(file)
  const had = data.items.find((i) => norm(i.key) === norm(k))
  const rest = data.items.filter((i) => i !== had)
  if (totalWords(rest) + w.length > MAX_WORDS) return { ok: false, why: `the list holds at most ${MAX_WORDS} words (now ${totalWords(rest)}): forget one first (npm run interests -- list)` }
  const rel = (Array.isArray(also) ? also : String(also ?? '').split(';')).map(fold).filter((a) => a && wordsOf(a).length <= MAX_KEY_WORDS).slice(0, MAX_ALSO)
  const item = { key: k, said: fold(said).slice(0, 300), also: rel, at: new Date(now).toISOString(), paused: false, hinted: had?.hinted ?? null, kept: Boolean(kept) }
  data.items = [...rest, item]
  save(file, data)
  return { ok: true, item, words: totalWords(data.items) }
}

function list(file) {
  const data = load(file)
  return { items: data.items, words: totalWords(data.items), max: MAX_WORDS }
}

const find = (items, key) => items.find((i) => norm(i.key) === norm(key)) ?? items.find((i) => norm(i.key).includes(norm(key)))

function forget(file, key) {
  const data = load(file)
  const hit = fold(key) ? find(data.items, key) : null
  if (!hit) return { ok: false, why: `no interest «${fold(key)}»` }
  data.items = data.items.filter((i) => i !== hit)
  save(file, data)
  return { ok: true, item: hit }
}

function pause(file, key, on = true) {
  const data = load(file)
  const hit = fold(key) ? find(data.items, key) : null
  if (!hit) return { ok: false, why: `no interest «${fold(key)}»` }
  hit.paused = Boolean(on)
  save(file, data)
  return { ok: true, item: hit }
}

// The vector door of the node's data element — the same one the diary's vectors use (embed.cjs), read from `root`.
function vectorDoor(root = defaultRoot()) {
  const env = readEnv(root)
  let base = null
  const reg = readJson(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), {})
  const data = (reg.services ?? []).find((s) => s.id === 'data')
  base = data?.port && !data.off ? `http://localhost:${data.port}` : null
  if (!base || !env.DATA_SECRET) return null
  const call = async (url, init, ms) => {
    const r = await fetch(`${base}${url}`, { ...init, headers: { 'X-Data-Secret': env.DATA_SECRET, 'Content-Type': 'application/json', ...(init.headers ?? {}) }, signal: AbortSignal.timeout(ms) })
    const body = await r.json().catch(() => null)
    if (!r.ok) throw new Error(`vectors ${r.status} ${body?.error?.message ?? body?.error ?? ''}`.trim())
    return body
  }
  return {
    put: (id, collection, text, ms = 8000) => call('/vectors', { method: 'POST', body: JSON.stringify({ id, collection, text, refTable: 'interests', refId: id }) }, ms),
    drop: (id, ms = 8000) => call(`/vectors/${id}`, { method: 'DELETE' }, ms),
    search: async (collection, text, k = 5, ms = 4000) => ((await call('/vectors/search', { method: 'POST', body: JSON.stringify({ collection, query: text, k }) }, ms))?.results ?? []).map((x) => ({ id: x.id, score: x.score })),
  }
}
function readEnv(root) {
  const env = {}
  try {
    for (const line of fs.readFileSync(path.join(root, '.env.local'), 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  } catch { /* no keys — no vectors */ }
  return env
}

/** The vectors of an agent's list in step with the list: new or changed texts are put, gone ones dropped. Returns how many calls it made. */
async function sync(agent, items, door, { ledgerFile } = {}) {
  const ledger = readJson(ledgerFile, {})
  const had = ledger[agent] ?? {}
  const want = {}
  for (const item of items) textsOf(item).forEach((t, j) => { want[`${idOf(agent, item.key)}x${j}`] = { t, h: hash(t) } })
  let calls = 0
  for (const id of Object.keys(had)) if (!want[id]) { await door.drop(id).catch(() => null); calls += 1 }
  const now = {}
  for (const [id, { t, h }] of Object.entries(want)) {
    if (had[id] === h) { now[id] = h; continue }
    try { await door.put(id, collectionOf(agent), t); now[id] = h } catch { /* the next message tries again */ }
    calls += 1
  }
  if (calls) { ledger[agent] = now; fs.mkdirSync(path.dirname(ledgerFile), { recursive: true }); fs.writeFileSync(ledgerFile, JSON.stringify(ledger)) }
  return calls
}

/**
 * Before a message: at most one key this text is about — { line, item, score } or null. Writes `hinted` so the same key waits three days.
 * `file` — the agent's list (`fileFor`); `door` may be given (tests); `minScore` too (the calibration).
 */
async function match(agent, file, text, { root = defaultRoot(), now = Date.now(), ms = 3000, door, minScore = MIN_SCORE, mark = true, ledgerFile } = {}) {
  if (!okAgent(agent) || !file || !fold(text)) return null
  const data = load(file)
  const live = data.items.filter((i) => !i.paused && !(i.hinted && now - Date.parse(i.hinted) < COOLDOWN_MS))
  const d = door === undefined ? vectorDoor(root) : door
  if (d) { try { await sync(agent, data.items, d, { ledgerFile: ledgerFile ?? ledgerOf(file) }) } catch { /* the words still can */ } }
  if (!live.length) return null
  const byId = new Map(live.map((i) => [idOf(agent, i.key), i]))
  let item = null
  let score = 0
  if (d) {
    try {
      const hits = (await d.search(collectionOf(agent), fold(text), 10, ms)).filter((h) => h.score >= minScore && byId.has(ownerOf(h.id))).sort((a, b) => b.score - a.score)
      if (hits.length) { item = byId.get(ownerOf(hits[0].id)); score = hits[0].score }
    } catch { /* no vectors now — the words still can */ }
  }
  if (!item) {
    // A shared word of five letters or more (its stem): «самокат» in «электрический самокат» — the vectors missed it on the check set.
    // The key and the related phrases only: the person's sentence holds plain words («работу») that matched «не работает деплой».
    const R = require('./recall.cjs')
    const q = R.words(text).filter((w) => w.stem.length >= 5)
    item = live.find((i) => R.words([i.key, ...(i.also ?? [])].join(' ')).some((w) => w.stem.length >= 5 && q.some((a) => R.matches(a.stem, w.stem)))) ?? null
    if (!item) return null
  }
  if (mark) { item.hinted = new Date(now).toISOString(); save(file, data) }
  const line = `⟦interest: ${item.key} — the person said on ${item.at.slice(0, 10)}: «${item.said.replace(/»/g, '»»')}»⟧ (skill proactivity: at most one warm footnote at the end of your answer, only if it truly moves them; never a sale; «не напоминай про ${item.key}» erases it)`
  return { line, item, score }
}

module.exports = { add, list, forget, pause, match, sync, fileFor, vectorDoor, idOf, collectionOf, MAIN, MAX_WORDS, MAX_KEY_WORDS, MAX_ALSO, COOLDOWN_MS, MIN_SCORE, SENSITIVE }
