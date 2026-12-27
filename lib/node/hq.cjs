'use strict'
// THE NODE KNOWS ITS «ЛИЧНЫЙ ШТАБ» AND HANDS IT THE PERSON'S MATTERS (core steps 974-1, 974-4). Roma, 2026-12-15, Telegram 1531: «не просто
// рекомендовал бы перейти а настойчиво требовал … и рисует кнопку перейти в личный штаб … чтобы у нас не было потерянных заданий»;
// 2026-12-19, 3002: «вся наша конструкции должна работать только через чат элемента Личный Штаб. Любая попытка начать диалог с ядром
// отработает кнопкой на переадресацию». The Personal HQ is a custom element whose Projects answer the HQ door (template 974-3:
// `POST /api/hq {do: probe|find|propose}`, the core's key only). Which one — a record of THIS node, `data/main-agent/hq.json`
// `{ id, at, by }` (outside git): never an id in the code or a text — all elements are equal (CLAUDE.md §3), a server has no root.
// The main agent hands a matter there itself — the door files a PROPOSAL (972) — and answers with ONE message of its own bot whose URL button
// opens that very matter in the HQ's Mini App (`https://t.me/<its bot>?startapp=p_<id>` / `f_<id>`, template 974-2): never a `web_app`
// button of the main bot, which would sign the launch with the wrong bot.
// 🔒 No model. «Ready» is the outside world's word: a candidate counts only with its door answering now and its bot alive (bot-alive.cjs).
const fs = require('node:fs')
const path = require('node:path')

const DOOR_MS = 4000
/** Its search asks the graph too, and one question to the graph takes about 3.5 s: with four seconds `find` answered nothing on a busy minute (27 December 2026). */
const FIND_MS = 20_000
const fileOf = (root) => path.join(root, 'data', 'main-agent', 'hq.json')
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } }

/** The node's record, or null. */
function read(root) {
  const r = readJson(fileOf(root))
  return r && typeof r.id === 'string' && /^[a-z0-9][a-z0-9-]{0,63}$/.test(r.id) ? r : null
}

/** Write the record (the person's word, or the one candidate found). */
function write(root, id, by) {
  fs.mkdirSync(path.dirname(fileOf(root)), { recursive: true })
  const rec = { id, at: new Date().toISOString(), by }
  fs.writeFileSync(fileOf(root), `${JSON.stringify(rec, null, 2)}\n`)
  return rec
}

/** The HQ door of an element: `{ status, json }`, or null — no port or key, a timeout. */
async function call(root, element, body) {
  const door = require('./notice-talk.cjs').doorOf(root, element)
  if (!door) return null
  try {
    const res = await fetch(`${door.base}/api/hq`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-node-key': door.key }, body: JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(body?.do === 'find' ? FIND_MS : DOOR_MS) })
    return { status: res.status, json: await res.json().catch(() => null) }
  } catch { return null }
}

/** The elements that may be the HQ: custom ones (registry kind `user`), running — named as the menu names them. */
function elementsOf(root) {
  let rows = []
  try { rows = require('../web4-items/menu-state.cjs').menuElements(root) } catch { return [] }
  let reg = null
  try { reg = JSON.parse(fs.readFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')) } catch { return [] }
  const user = new Set((reg.services ?? []).filter((s) => s && s.kind === 'user').map((s) => s.id))
  return rows.filter((r) => user.has(r.id) && r.state === 'running').map((r) => ({ id: r.id, name: r.name }))
}

/** Its bot, asked of Telegram now: `{ username, token }` alive; `{ dead: true }` without a bot or a dead one; null — Telegram silent. */
async function botOf(root, id, alive) {
  const b = require('./person-asks-telegram.cjs').bot(root, id)
  if (!b) return { dead: true, why: 'no-bot' }
  const a = await alive(root, b.token)
  if (a?.state === 'alive' && a.me?.username) return { username: a.me.username, token: b.token }
  return a?.state === 'dead' ? { dead: true, why: 'token-dead' } : null
}

const defaultAlive = (root, token) => require('./bot-alive.cjs').check(root, token, { fresh: true })

/**
 * Which element is the Personal HQ now. The record first, while its element runs, answers the door and has a living bot; else the
 * candidates — one is taken and written, several or none are said, one without a living bot asks for its bot first.
 * @param {{ door?: typeof call, alive?: typeof defaultAlive, elements?: Array<{ id: string, name: string }> }} [o]
 * @returns {Promise<{ ok: true, id: string, name: string, bot: string, link: string, by: string, map: Record<string, Array<[string, string]>> }
 *   | { ok: false, reason: 'none' | 'several' | 'no-bot' | 'silent', candidates?: Array<{ id: string, name: string }>, name?: string, id?: string }>}
 */
async function resolve(root, { door = call, alive = defaultAlive, elements = null } = {}) {
  const all = elements ?? elementsOf(root)
  const maps = new Map()
  const probe = async (e) => {
    const r = await door(root, e.id, { do: 'probe' })
    const yes = !!r && r.status === 200 && r.json?.ok === true && r.json.projects === true
    if (yes) maps.set(e.id, r.json.map && typeof r.json.map === 'object' ? r.json.map : {})
    return yes
  }
  const rec = read(root)
  const known = rec ? all.find((e) => e.id === rec.id) : null
  let pick = known && (await probe(known)) ? { e: known, by: rec.by } : null
  if (!pick) {
    const hits = []
    for (const e of all) if (await probe(e)) hits.push(e)
    if (!hits.length) return { ok: false, reason: 'none' }
    if (hits.length > 1) return { ok: false, reason: 'several', candidates: hits }
    pick = { e: hits[0], by: 'found' }
  }
  const bot = await botOf(root, pick.e.id, alive)
  if (!bot) return { ok: false, reason: 'silent', id: pick.e.id, name: pick.e.name }
  if (bot.dead) return { ok: false, reason: 'no-bot', id: pick.e.id, name: pick.e.name }
  if (!rec || rec.id !== pick.e.id) write(root, pick.e.id, pick.by)
  // the map of its Projects (group → [item slug, title]) — where `propose --project <group>/<item>` may put a matter
  return { ok: true, id: pick.e.id, name: pick.e.name, bot: bot.username, link: `https://t.me/${bot.username}`, by: pick.by, map: maps.get(pick.e.id) ?? {} }
}

/** The address that opens a proposal (`p_`) or a file (`f_`) in the HQ's Mini App — Telegram passes `startapp` as its start parameter. */
function startLink(bot, kind, id) {
  if (!/^[A-Za-z0-9_]{5,32}$/.test(String(bot)) || !/^[A-Za-z0-9_-]{1,60}$/.test(String(id))) return null
  return `https://t.me/${bot}?startapp=${kind === 'file' ? 'f' : 'p'}_${id}`
}

const WORDS = {
  ru: { why: 'Это дело для Личного Штаба: там оно не потеряется и тратит меньше токенов, а я занят координацией узла.', go: '🏠 Перейти в Личный Штаб' },
  en: { why: 'This matter belongs to the Personal HQ: it won\'t get lost there and costs fewer tokens, while I coordinate the node.', go: '🏠 Open the Personal HQ' },
}
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The one message of the main bot: the short answer, the reason in one line and — with a link — the URL button into the HQ. */
function messageOf(say, link, lang = 'ru') {
  const w = WORDS[lang === 'en' ? 'en' : 'ru']
  return { text: `${esc(String(say ?? '').trim())}\n\n<i>${esc(w.why)}</i>`, parse_mode: 'HTML', link_preview_options: { is_disabled: true },
    ...(link ? { reply_markup: { inline_keyboard: [[{ text: w.go, url: link }]] } } : {}) }
}

module.exports = { read, write, call, elementsOf, resolve, startLink, messageOf, fileOf, WORDS }
