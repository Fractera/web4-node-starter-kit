// НАВЫКИ ДИЗАЙНА ДЛЯ ВКЛАДКИ «СТРОИТЕЛЬСТВО → ДИЗАЙН» ЭЛЕМЕНТА (узел, шаг 711-1). Владелец 2026-11-09: «Мне нужен нормальный поиск …
// когда пользователь будут добавлять туда свои навыки или когда будет обновляться этот граф мне надо чтобы … появлялись новые навыки а
// не те которые ты щас хард кодом вытащишь».
// 🔒 СПИСКА НАВЫКОВ ЗДЕСЬ НЕТ И НЕ БУДЕТ. Каждый вызов — живой поиск тем же двигателем, что у `skills_find`: коллекция человека
// (`data/node/skills/own/`, первой), база узла в графе (`graph-query`), проверенный каталог Fractera (`data/node/skills-catalog`). Что
// человек сохранил словами боту («смотри, интересный навык») или что пришло с обновлением графа и каталога, появляется само.
// Слова запроса — человека; без них — запрос о дизайне облика страниц, который он может переписать.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { findSkills } from '../agent-kit/skills/find.mjs'
import { findInCatalogFile } from '../agent-kit/skills/catalog-index.mjs'
import { designPreviews, previewKey, withPreviews } from './design-previews.mjs'
import { freshCards, freshCardsCopy } from '../agent-kit/skills/catalog-fresh.mjs'

// 715-1 (владелец 2026-11-10: «прямо написать что Fractera на текущий момент имеет в своем хранилище икс навыков созданных сторонними
// разработчиками … в каждом навыке сделать ссылку на репозитории GitHub чтобы пользователи могли открыть и изучить этот навык название
// ничего не дает»). Библиотека без запроса — найденное по смыслу дизайна первым, затем раздел «Design & UI» проверенного каталога целиком
// (без карточек «не для узла») по установкам самого навыка: звёзды — у репозитория, и большой чужой репозиторий поднимал наверх навык не
// о дизайне (замерено 2026-11-10: первым шёл grill-with-docs). Число — размер этого списка, посчитанный из тех же файлов, а не в коде. Репозиторий: у каталога — `source` (владелец/репозиторий), у
// базы узла — `url` её манифеста; у своей коллекции — ссылка, если она есть.
const LIBRARY_SECTION = 'Design & UI'
const libraries = new Map()
function library(root) {
  if (libraries.has(root)) return withFresh(root, libraries.get(root))
  const dir = join(root, 'lib', 'agent-kit', 'skills', 'catalog')
  let skip = new Set()
  try { skip = new Set((JSON.parse(readFileSync(join(dir, 'skip.json'), 'utf8')).skills ?? []).map((x) => String(x.id))) } catch { /* no short list */ }
  const list = []
  try {
    for (const line of readFileSync(join(dir, 'cards.jsonl'), 'utf8').split('\n')) {
      if (!line) continue
      const c = JSON.parse(line)
      if (c.subsection === LIBRARY_SECTION && !skip.has(String(c.id))) list.push(c)
    }
  } catch { /* the catalog is not on this node yet */ }
  list.sort((a, b) => (b.installs ?? -1) - (a.installs ?? -1) || (b.stars ?? -1) - (a.stars ?? -1))
  const out = list.map((c) => fromCard(c, 'catalog'))
  libraries.set(root, out)
  return withFresh(root, out)
}

// 958-5: Fractera's fresh cards (marked after this node's catalog) join the library from their disk copy; the copy is refreshed by
// `designLibrary` at most once an hour. A fresh card already in the catalog, a skipped one or one outside «Design & UI» is not added.
function withFresh(root, out) {
  const have = new Set(out.map((c) => c.mark.toLowerCase()))
  const fresh = freshCardsCopy(root).filter((c) => c.subsection === LIBRARY_SECTION && c.use !== 'skip' && !c.risks?.length && !have.has(String(c.id).toLowerCase()))
  return fresh.length ? [...out, ...fresh.map((c) => fromCard(c, 'catalog'))] : out
}

let baseManifest = null
/** Репозиторий навыка на GitHub или `null`, когда его не знает ни карточка, ни манифест базы. */
export function githubOf(root, origin, source, name, url = null) {
  if (typeof url === 'string' && /^https:\/\/github\.com\//.test(url)) return url
  if (origin === 'catalog' && /^[\w.-]+\/[\w.-]+$/.test(String(source ?? ''))) return `https://github.com/${source}`
  if (origin === 'base') {
    try { baseManifest ??= JSON.parse(readFileSync(join(root, 'lib', 'agent-kit', 'skills', 'base', 'manifest.json'), 'utf8')).skills ?? [] } catch { baseManifest = [] }
    const hit = baseManifest.find((x) => x.source === source && x.skill === name)
    if (hit?.url) return String(hit.url)
  }
  return null
}

export const DEFAULT_QUERY = 'design the look of web pages and interfaces: visual direction, typography, colour, layout, motion and polish'
const REPHRASINGS = [
  'build a distinctive visual style for a landing page or a site from a brief',
  'choose fonts, colours and spacing and write them as design tokens',
]

/** Один навык в ответе вкладки: метка, по которой его потом передают элементу, и то, что о нём знает источник. */
function fromCard(c, origin) {
  return {
    mark: String(c.id),
    name: String(c.skill ?? c.id),
    origin,
    source: String(c.source ?? ''),
    summary: String(c.summary ?? '').slice(0, 600),
    why: String(c.why ?? '').slice(0, 400),
    licence: c.licence ?? null,
    stars: typeof c.stars === 'number' ? c.stars : null,
    installs: typeof c.installs === 'number' ? c.installs : null,
    scripts: Array.isArray(c.scripts) ? c.scripts.length : 0,
    url: c.url ?? null,
    github: githubOf(null, origin, c.source, c.skill ?? c.id, c.url),
  }
}

/**
 * Живой поиск навыков дизайна: { own, base, catalog, notes }. `own` — коллекция человека, `base` — база узла (граф), `catalog` —
 * проверенный каталог. Ни один источник не обязателен: молчит — пустой список и строка в `notes`.
 */
export async function searchDesignSkills(root, query) {
  const asked = String(query ?? '').replace(/\s+/g, ' ').trim().slice(0, 300)
  const q = asked || DEFAULT_QUERY
  const words = q.split(' ').filter((w) => w.length > 3).slice(0, 8)
  const [graph, catalog] = await Promise.all([
    // Слова человека уточняют поиск ДИЗАЙНА, а не заменяют его: его фраза — главная, цель вкладки — переформулировка рядом (так же
    // `skills_find` складывает фразу и переформулировки). Замерено 2026-11-09: одна русская фраза о портфолио без цели дала каталогу
    // «media-use, image-generation».
    findSkills(root, { query: q === DEFAULT_QUERY ? q : `${q}. ${DEFAULT_QUERY}`, terms: words, maxSkills: 40 }).catch((e) => ({ found: false, error: String(e?.message ?? e), fragments: [] })),
    findInCatalogFile(root, { query: q, rephrasings: q === DEFAULT_QUERY ? REPHRASINGS : [DEFAULT_QUERY, REPHRASINGS[0]], n: 30, ownN: 30 }).catch((e) => ({ ok: false, error: String(e?.message ?? e), found: [] })),
  ])
  const notes = []
  if (graph.error) notes.push(`graph: ${graph.error}`)
  if (graph.notice) notes.push(graph.notice)
  if (catalog.error) notes.push(`catalog: ${catalog.error}`)
  if (catalog.ownNote) notes.push(catalog.ownNote)
  const found = Array.isArray(catalog.found) ? catalog.found : []
  const own = found.filter((c) => c.own).map((c) => fromCard(c, 'own'))
  const relevant = found.filter((c) => !c.own).map((c) => fromCard(c, 'catalog'))
  // Без слов человека — вся библиотека, подходящее по смыслу первым; со словами — поиск по смыслу, как прежде.
  const seen = new Set(relevant.map((c) => c.mark))
  const cat = asked ? relevant : [...relevant, ...library(root).filter((c) => !seen.has(c.mark))]
  const base = (graph.fragments ?? []).map((f) => ({
    mark: String(f.mark ?? `skill:${f.source}:${f.skill}`),
    name: String(f.skill),
    origin: 'base',
    source: String(f.source ?? ''),
    summary: String(f.description || (f.sections ?? []).slice(0, 3).join(' · ')).slice(0, 600),
    why: '',
    licence: f.licence ?? null,
    stars: null,
    installs: null,
    scripts: 0,
    url: null,
    github: githubOf(root, 'base', String(f.source ?? ''), String(f.skill)),
  }))
  return { query: asked, own, base, catalog: cat, library: asked ? null : cat.length + base.length, notes }
}

// ── 950-1: THE LIBRARY AS ONE LIST, BY PAGES OF TEN (Roma 506: «навыки подгружаются лениво, например по 10») ─────────────────────
// The studio of an element pages through the same live search: its own collection first, then the node's base, then the catalog — one
// list, each skill once. The search asks the graph (≈3.5 s, measured 912-1), so a list is kept 10 minutes per query and the pages are
// slices of it. «Сайт» of a skill (Roma 506 §2.3: «ведёт на официальную страницу навыка») — its author's GitHub, else none (958: never skills.sh, Roma 913).
const LIST_TTL_MS = 10 * 60_000
const lists = new Map()

/** The page a skill's «Сайт» opens, or null: its author's repository on GitHub. 958 (Roma, Telegram 913, 2026-12-12: «Убрать выход в
 *  сайт skill.sh!») — skills.sh is a catalog page with an install command and the skill's text, not the author's; it is never opened. */
export function siteOf(skill) {
  if (typeof skill?.github === 'string' && /^https:\/\/github\.com\//.test(skill.github)) return skill.github
  return null
}

/** One list of `searchDesignSkills`' three sources, each skill once, in their order. Once by its mark AND by owner + name (958: the
 *  base's `skill:leonxlnx:design-taste-frontend` and the catalog's `leonxlnx/taste-skill@design-taste-frontend` are one skill). */
export function oneList(found) {
  const seen = new Set()
  const out = []
  for (const s of [...(found?.own ?? []), ...(found?.base ?? []), ...(found?.catalog ?? [])]) {
    const key = previewKey(s?.source, s?.name)
    if (!s?.mark || seen.has(s.mark) || (key && seen.has(key))) continue
    seen.add(s.mark)
    if (key) seen.add(key)
    out.push({ ...s, site: siteOf(s) })
  }
  return out
}

/** 958: the skills with a living page on the showcase first (people look first at what can be seen), each list's order kept. */
export function previewsFirst(list) {
  return [...list.filter((s) => s.preview), ...list.filter((s) => !s.preview)]
}

/** A page of the list: `cursor` — where it starts; `next` — where the next one starts, or null at the end. Marks: starred, tried.
 *  @param {Array<Record<string, any>>} list @param {number} [cursor] @param {number} [limit]
 *  @param {{ starred?: string[], tried?: Record<string, { set: number, won: boolean }> }} [marks] */
export function pageOf(list, cursor = 0, limit = 10, { starred = [], tried = {} } = {}) {
  const at = Math.max(0, Math.floor(Number(cursor) || 0))
  const n = Math.min(50, Math.max(1, Math.floor(Number(limit) || 10)))
  const mine = new Set(starred)
  const items = list.slice(at, at + n).map((s) => ({ ...s, starred: mine.has(s.mark), tried: tried[s.mark] ?? null }))
  return { total: list.length, items, next: at + n < list.length ? at + n : null }
}

/** The library for the studio: the live search kept 10 minutes per query, as one list; the showcase's pages joined on every ask (958 —
 *  its own copy is kept an hour), the skills with a page first. */
export async function designLibrary(root, query = '', { search = searchDesignSkills, now = Date.now, previews = designPreviews, fresh = freshCards } = {}) {
  const key = `${root}\n${String(query ?? '').replace(/\s+/g, ' ').trim().toLowerCase()}`
  const hit = lists.get(key)
  let list = hit && now() - hit.at < LIST_TTL_MS ? hit.list : null
  if (!list) {
    await fresh(root).catch(() => [])
    list = oneList(await search(root, query))
    lists.set(key, { at: now(), list })
  }
  const map = await previews(root).catch(() => ({}))
  return previewsFirst(withPreviews(list, map))
}
