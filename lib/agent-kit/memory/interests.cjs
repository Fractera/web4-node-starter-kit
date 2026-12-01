// THE PERSON'S INTERESTS — proactive care (node step 891-2/3; Roma 2026-12-01, Telegram 2714: «до 30 слов куда как теги будем складывать
// вещи вызывающие максимально интерес пользователя … если когда-либо что-то пересекалась с этими ключами мы активируем навык … про
// активность»; 2721: «чтобы у него … и проактивность и душа»). Per agent (the main agent `build`, every element its own id), outside git:
// data/node/memory/interests/<agent>.json. A key is 1–4 words, the whole list at most 30 words. The person's own words only; a sensitive
// topic (health, intimate life, religion, politics, money details) is kept only when the person said «запомни» (`kept`).
// The match (`match`) runs inside the recall hook before a message, with no model: the message's text is searched in the vector
// collection `interests-<agent>` (the node's own vectors, the data element's door) against the key, the person's words and up to three
// related phrases the agent wrote at `add` (`--also`: «Канарские острова», «Lanzarote hotel» — the model is in its turn anyway); a word of
// five letters or more shared with them counts too. A key at or above MIN_SCORE, not paused and not hinted in the last three days, gives
// ONE line to the agent — skill `proactivity` says how it becomes one warm footnote.
//   npm run interests -- add "<key>" --said "<their words>" [--also "<a>; <b>; <c>"] [--kept] [--agent <id>] | list | forget <key> |
//   pause <key> | resume <key> | calibrate
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const MAX_WORDS = 30
const MAX_KEY_WORDS = 4
const COOLDOWN_MS = 3 * 86_400_000
// Measured 2026-12-01 on the check set (`interests-sets.json`, «check»: related ≥ 0.484 but one, unrelated ≤ 0.395 but one — 20/20 hits,
// 1/20 false); the proof set, never tuned on: 16/20 hits, 1/20 false (misses: a brand, a place inside the island, an indirect wish). The
// agent is the last filter: a line it does not need costs ~40 tokens and is left unsaid. `npm run interests -- calibrate` repeats it.
const MIN_SCORE = 0.48
const MAX_ALSO = 3

// Health, intimate life, religion, politics, money details (891, «Pros and cons»): never kept without «запомни».
const SENSITIVE = /(здоров|болез|болит|врач|лечен|диагноз|анализ|таблет|лекарств|косметолог|процедур|похуд|беремен|психолог|психиатр|депресс|секс|интим|знакомств|религ|церк|мечет|молитв|полити|выбор|партия|партии|долг|кредит|ипотек|зарплат|налог|health|illness|disease|doctor|clinic|therapy|diagnos|medic|pregnan|weight loss|cosmetic|dating|sex|religio|church|politic|election|debt|loan|mortgage|salary|tax)/i

const defaultRoot = () => path.join(__dirname, '..', '..', '..')
const dirOf = (root) => path.join(root, 'data', 'node', 'memory', 'interests')
const fileOf = (root, agent) => path.join(dirOf(root), `${agent}.json`)
const okAgent = (a) => typeof a === 'string' && /^[a-z][a-z0-9-]{0,39}$/.test(a)
const fold = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()
const wordsOf = (s) => fold(s).split(' ').filter(Boolean)
const norm = (s) => fold(s).toLowerCase().replace(/ё/g, 'е')
const collectionOf = (agent) => `interests-${agent}`
const idOf = (agent, key) => `i${crypto.createHash('sha1').update(`${agent}\u0000${norm(key)}`).digest('hex').slice(0, 24)}`
const textsOf = (item) => [item.key, item.said, ...(item.also ?? [])].filter(Boolean)
const vectorIds = (agent, item) => textsOf(item).map((_, j) => `${idOf(agent, item.key)}x${j}`)
const ownerOf = (id) => String(id).replace(/x\d+$/, '')

function load(root, agent) {
  try {
    const j = JSON.parse(fs.readFileSync(fileOf(root, agent), 'utf8').replace(/^﻿/, ''))
    return { items: Array.isArray(j.items) ? j.items : [] }
  } catch { return { items: [] } }
}
function save(root, agent, data) {
  fs.mkdirSync(dirOf(root), { recursive: true })
  const f = fileOf(root, agent)
  fs.writeFileSync(`${f}.tmp`, `${JSON.stringify(data, null, 2)}\n`)
  fs.renameSync(`${f}.tmp`, f)
}
const totalWords = (items) => items.reduce((s, i) => s + wordsOf(i.key).length, 0)

// The vector door of the node's data element — the same one the diary's vectors use (embed.cjs), read from `root` so a bundled route works.
function vectorDoor(root) {
  const env = {}
  try {
    for (const line of fs.readFileSync(path.join(root, '.env.local'), 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  } catch { /* no keys — no vectors */ }
  let base = null
  try {
    const reg = JSON.parse(fs.readFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8').replace(/^﻿/, ''))
    const data = (reg.services ?? []).find((s) => s.id === 'data')
    base = data?.port && !data.off ? `http://localhost:${data.port}` : null
  } catch { /* no registry */ }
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

/**
 * Adds (or renews) a key: { ok, item?, words?, why?, vector? }.
 * @param {string} agent @param {string} key @param {string} said
 * @param {{ also?: string[] | string, kept?: boolean, root?: string, now?: number, door?: any }} [opts]
 */
async function add(agent, key, said, { also = [], kept = false, root = defaultRoot(), now = Date.now(), door } = {}) {
  if (!okAgent(agent)) return { ok: false, why: 'agent: an element id of this node or build' }
  const k = fold(key)
  const w = wordsOf(k)
  if (!w.length || w.length > MAX_KEY_WORDS) return { ok: false, why: `a key is 1–${MAX_KEY_WORDS} words` }
  if (!fold(said)) return { ok: false, why: '--said: the person\'s own words are required' }
  if (!kept && (SENSITIVE.test(k) || SENSITIVE.test(said))) return { ok: false, why: 'a sensitive topic (health, intimate life, religion, politics, money details) is kept only when the person said «запомни» — then --kept' }
  const data = load(root, agent)
  const had = data.items.find((i) => norm(i.key) === norm(k))
  const rest = data.items.filter((i) => i !== had)
  if (totalWords(rest) + w.length > MAX_WORDS) return { ok: false, why: `the list holds at most ${MAX_WORDS} words (now ${totalWords(rest)}): forget one first (npm run interests -- list)` }
  const rel = (Array.isArray(also) ? also : String(also ?? '').split(';')).map(fold).filter((a) => a && wordsOf(a).length <= MAX_KEY_WORDS).slice(0, MAX_ALSO)
  const item = { key: k, said: fold(said).slice(0, 300), also: rel, at: new Date(now).toISOString(), paused: false, hinted: had?.hinted ?? null, kept: Boolean(kept) }
  data.items = [...rest, item]
  save(root, agent, data)
  let vector = 'kept without vectors (no vector element now) — only its words match until it is added again'
  const d = door === undefined ? vectorDoor(root) : door
  if (d) {
    try {
      if (had) for (const id of vectorIds(agent, had)) await d.drop(id).catch(() => null)
      const texts = textsOf(item)
      const ids = vectorIds(agent, item)
      for (let j = 0; j < texts.length; j += 1) await d.put(ids[j], collectionOf(agent), texts[j])
      vector = `${texts.length} vector(s) stored`
    } catch (e) { vector = `no vector: ${e instanceof Error ? e.message : e}` }
  }
  return { ok: true, item, words: totalWords(data.items), vector }
}

function list(agent, { root = defaultRoot() } = {}) {
  const data = load(root, agent)
  return { items: data.items, words: totalWords(data.items), max: MAX_WORDS }
}

const find = (items, key) => items.find((i) => norm(i.key) === norm(key)) ?? items.find((i) => norm(i.key).includes(norm(key)))

async function forget(agent, key, { root = defaultRoot(), door } = {}) {
  const data = load(root, agent)
  const hit = fold(key) ? find(data.items, key) : null
  if (!hit) return { ok: false, why: `no interest «${fold(key)}»` }
  data.items = data.items.filter((i) => i !== hit)
  save(root, agent, data)
  const d = door === undefined ? vectorDoor(root) : door
  // A stray vector never matches: the match keeps only ids of keys still in the list.
  if (d) for (const id of vectorIds(agent, hit)) await d.drop(id).catch(() => null)
  return { ok: true, item: hit }
}

function pause(agent, key, on = true, { root = defaultRoot() } = {}) {
  const data = load(root, agent)
  const hit = fold(key) ? find(data.items, key) : null
  if (!hit) return { ok: false, why: `no interest «${fold(key)}»` }
  hit.paused = Boolean(on)
  save(root, agent, data)
  return { ok: true, item: hit }
}

/**
 * Before a message: at most one key this text is about — { line, item, score } or null. Writes `hinted` so the same key waits three days.
 * `door` may be given (tests); `minScore` too (the calibration).
 */
async function match(agent, text, { root = defaultRoot(), now = Date.now(), ms = 3000, door, minScore = MIN_SCORE, mark = true } = {}) {
  if (!okAgent(agent) || !fold(text)) return null
  const data = load(root, agent)
  const live = data.items.filter((i) => !i.paused && !(i.hinted && now - Date.parse(i.hinted) < COOLDOWN_MS))
  if (!live.length) return null
  const byId = new Map(live.map((i) => [idOf(agent, i.key), i]))
  let item = null
  let score = 0
  const d = door === undefined ? vectorDoor(root) : door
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
  if (mark) { item.hinted = new Date(now).toISOString(); save(root, agent, data) }
  const line = `⟦interest: ${item.key} — the person said on ${item.at.slice(0, 10)}: «${item.said.replace(/»/g, '»»')}»⟧ (skill proactivity: at most one warm footnote at the end of your answer, only if it truly moves them; never a sale; «не напоминай про ${item.key}» erases it)`
  return { line, item, score }
}

module.exports = { add, list, forget, pause, match, vectorDoor, idOf, vectorIds, collectionOf, MAX_WORDS, MAX_KEY_WORDS, MAX_ALSO, COOLDOWN_MS, MIN_SCORE, SENSITIVE }
