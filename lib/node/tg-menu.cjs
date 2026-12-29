'use strict'
// THE MAIN BOT'S MENU BUTTON OPENS «ПУЛЬТ УЗЛА» (node step 771-3). The owner, 2026-11-16 23:13, to «кнопка меню … сама переставляется,
// когда меняется временный адрес … даёшь слово на автоматическую перестановку?»: «Хорошо продолжай работать до конца». The button
// (Bot API `setChatMenuButton`) is a web_app pointing at the node's HTTPS address — its own domain, else the live temporary address;
// none — back to the bot's default menu, so a dead address never sits behind it. Set PER ALLOWED CHAT (the architect's): ✗ measured
// 2026-11-16 23:30 — the bot-wide default answered ok and still read back «commands»; the per-chat button holds and reads back.
// It moves by itself only where the address is written: the tunnel's one writer (`scripts/tunnel.mjs` saveAddress) and the command
// `npm run tg-app -- menu`. No model, no polling; the token never leaves this module.
const fs = require('node:fs')
const path = require('node:path')
const tg = require('./person-asks-telegram.cjs')

const LOG = (root) => path.join(root, 'logs', 'tg-menu.json')

function langOf(root) {
  try { const l = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', 'build', 'channel', 'telegram', 'person.json'), 'utf8')).lang; return typeof l === 'string' && l.startsWith('ru') ? 'ru' : 'en' } catch { return 'en' }
}

/** The address the button opens, or null — `{ url, text }`. */
function target(root) {
  const base = tg.httpsBase(root)
  if (!base) return null
  const lang = langOf(root)
  return { url: `${base}/api/node/tg-app?lang=${lang}`, text: lang === 'ru' ? 'Пульт' : 'Panel' }
}

async function call(token, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000),
  })
  const j = await r.json().catch(() => null)
  return j?.ok ? { ok: true, result: j.result } : { ok: false, why: j?.description ?? `HTTP ${r.status}` }
}

/** Set the main bot's menu button to the panel (or back to commands without an HTTPS address). Resolves `{ ok, state, url?, why? }`. */
async function refresh(root, { fetchImpl = null } = {}) {
  const b = tg.bot(root, 'build')
  if (!b) return { ok: false, state: 'no-bot' }
  const t = target(root)
  const menu = t ? { type: 'web_app', text: t.text, web_app: { url: t.url } } : { type: 'default' }
  let out = { ok: true }
  for (const chat of b.chats) {
    const chatId = /^-?\d+$/.test(chat) ? Number(chat) : chat
    let r
    try { r = fetchImpl ? await fetchImpl(b.token, menu, chatId) : await call(b.token, 'setChatMenuButton', { chat_id: chatId, menu_button: menu }) } catch (e) { r = { ok: false, why: e instanceof Error ? e.message : String(e) } }
    if (!r.ok) out = r
  }
  const rec = { at: new Date().toISOString(), ok: out.ok, state: t ? 'panel' : 'default', chats: b.chats.length, host: t ? new URL(t.url).host : null, why: out.ok ? null : out.why }
  try { fs.mkdirSync(path.dirname(LOG(root)), { recursive: true }); fs.writeFileSync(LOG(root), `${JSON.stringify(rec)}\n`) } catch { /* the record is a courtesy */ }
  return { ok: out.ok, state: rec.state, ...(t ? { url: t.url } : {}), ...(out.ok ? {} : { why: out.why }) }
}

// ── 778: AN ELEMENT'S BOT OPENS THE ELEMENT'S MINI APP ─────────────────────────────────────────────────────────────────────────
// The owner, 2026-11-17 (the plan of 778, «да» 18:19): «Ядро: кнопка меню бота элемента открывает его /tg». The address is the one the
// installer gave the element — `PROJECT_SITE_URL` in its own `.env.local` (its public HTTPS address on the node's own domain) — plus
// `/tg`, the branch of its template (closed by the element's admin role). No such address (no own domain yet, a loopback one) — the
// bot's default menu: a dead or local address never sits behind the button. Set PER ALLOWED CHAT, as the main bot's (771-3).
// It is set when the element's bot admits a person (the agent kit's `telegram.cjs`) and by `npm run tg-app -- menu <id>`.
const paths = require('../web4-items/paths.cjs')
const ELEMENT_LOG = (root) => path.join(root, 'logs', 'tg-menu-elements.json')

/**
 * 787-2: the element's public HTTPS site, or null — no address, or a loopback one. 829-2 (✗ 2026-11-21, j58fl, the owner: «Telegram
 * приложение нету почему»): the node's own record comes first — its domain (`logs/domain.json`, `publicAuth`) and the element's address,
 * the installer's own formula for `PROJECT_SITE_URL` (services-install.mjs): the custom template never declares that variable, so no
 * custom element's bot ever got its «Приложение». The element's own `PROJECT_SITE_URL` stays the answer where the node has no such record.
 */
function elementSite(root, id, dirOf = (x) => paths.itemDir(x, 'user')) {
  let pub = null
  try { pub = require('../domain/public-auth.cjs').publicAuth(root) } catch { /* no domain record */ }
  if (pub && pub.architectHost) return id === 'root' ? `https://${pub.siteHost}` : `https://${paths.addressOf(id, root) ?? id}.${pub.zone}`
  let site = ''
  try {
    const dir = dirOf(id)
    site = (fs.readFileSync(path.join(dir, '.env.local'), 'utf8').match(/^PROJECT_SITE_URL=(.*)$/m)?.[1] ?? '').trim()
  } catch { /* no folder or no env — no address */ }
  return /^https:\/\//.test(site) ? site.replace(/\/+$/, '') : null
}

/** 1001 (✗ 2026-12-22: a card of «Личный Штаб» with `--href /ru/tg/…` opened the core's address — 404 on Roma's phone): a link an element
 *  gives without a host is a page of ITS OWN site. Two kinds stay the panel's: `architect` or a door of the core, and the element's pages in
 *  the panel (`/<lang>/<its address>/terminal`). No public address of the element — the link stays as it came. */
function elementHref(root, id, href, dirOf = undefined) {
  if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//') || !id || id === 'build') return href
  const parts = href.split(/[?#]/)[0].split('/').slice(1)
  const at = /^[a-z]{2}(?:-[a-z]{2})?$/i.test(parts[0]) ? parts[1] : parts[0]
  if (['architect', 'api', id, paths.addressOf(id, root)].includes(at)) return href
  const site = elementSite(root, id, dirOf)
  return site ? `${site}${href}` : href
}

/** 968-B4-7 (Roma 1209's screenshots — a Russian person met an English Mini App: a bare `/tg` lets the element's proxy pick by the
 *  phone's language): the language «Приложение» opens in — the person's of the element's own bot (`person.json`, { lang }) when the
 *  element speaks it (the installer's `NEXT_PUBLIC_SUPPORTED_LANGUAGES` line of its `.env.local`, read like `PROJECT_SITE_URL` above);
 *  else null — the bare `/tg`, as before. Behind a server's wall the file may be closed to the core: null, never a guess. */
function elementLang(root, id, dirOf = (x) => paths.itemDir(x, 'user')) {
  let theirs = null
  try { theirs = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', id, 'channel', 'telegram', 'person.json'), 'utf8')).lang } catch { return null }
  const short = typeof theirs === 'string' ? theirs.toLowerCase().slice(0, 2) : ''
  if (!/^[a-z]{2}$/.test(short)) return null
  let speaks = []
  try { speaks = (fs.readFileSync(path.join(dirOf(id), '.env.local'), 'utf8').match(/^NEXT_PUBLIC_SUPPORTED_LANGUAGES=(.*)$/m)?.[1] ?? '').split(',').map((l) => l.trim()) } catch { /* closed or absent */ }
  return speaks.includes(short) ? short : null
}

/** 824: whether the element HAS a Mini App — its template's menu `app/[lang]/(protectedLayer)/tg/_data/menu.json`. The owner,
 *  2026-11-21 (Telegram 484): «на корни у нас не будет мини Apple … Мини приложения это часть относящиеся только к основному шаблону …
 *  не относится к нативным» — root and native elements work through the chat; asked by the file, never by an id. */
function hasMiniApp(id, dirOf = (x) => paths.itemDir(x, 'user')) {
  try { return fs.existsSync(path.join(dirOf(id), 'app', '[lang]', '(protectedLayer)', 'tg', '_data', 'menu.json')) } catch { return false }
}

/**
 * 853: a native element — its Mini App is drawn by the core (lib/node/tg-app/element-page.cjs). Decided by the PASSPORT, the way the core
 * decides it everywhere (`elementType: native`, lib/a2a/element-passport.ts isNativeElement): a preinstalled native lives under kind
 * `core`, but a native BORN on the node (the fractera.ai marketplace, cck60 here) is registered as kind `user` — ✗ 2026-11-25 12:37, Roma:
 * «Маркетплейс … так и не получил кнопку»: the first version asked the registry's kind and turned every born native away.
 */
function isNative(id, root = path.join(__dirname, '..', '..')) {
  try {
    const entry = (JSON.parse(fs.readFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')).services || []).find((e) => e.id === id)
    if (!entry) return false
    if (entry.kind === 'core') return true
    const props = require('../web4-items/element-props.cjs').readElementProps(paths.itemDirAt(root, id, entry.kind))
    return props?.elementType === 'native'
  } catch { return false }
}

/** The element's Mini App address, or null: `{ url, text }` — null without an HTTPS site or without a Mini App of its own (824).
 *  853 (Roma 2026-11-24, approved 1296 — it replaces his 484 «не относится к нативным» for natives): a native element's button opens the
 *  core's three parts on the node's HTTPS address, `/api/node/tg-app?el=<id>`; root and a custom element without `/tg` keep the chat. */
function elementTarget(root, id, dirOf = (x) => paths.itemDir(x, 'user'), native = isNative) {
  if (native(id, root)) {
    const base = tg.httpsBase(root)
    if (!base) return null
    const lang = langOf(root)
    return { url: `${base}/api/node/tg-app?lang=${lang}&el=${encodeURIComponent(id)}`, text: lang === 'ru' ? 'Приложение' : 'App' }
  }
  if (!hasMiniApp(id, dirOf)) return null
  const site = elementSite(root, id, dirOf)
  if (!site) return null
  const lang = langOf(root)
  const own = elementLang(root, id, dirOf)
  return { url: `${site}${own ? `/${own}` : ''}/tg`, text: lang === 'ru' ? 'Приложение' : 'App' }
}

/** Set an element bot's menu button to the element's Mini App (or back to commands without an HTTPS address). */
async function refreshElement(root, id, { fetchImpl = null, dirOf = undefined } = {}) {
  if (!id || id === 'build') return { ok: false, state: 'not-an-element' }
  const b = tg.bot(root, id)
  if (!b) return { ok: false, state: 'no-bot' }
  const t = elementTarget(root, id, dirOf)
  const menu = t ? { type: 'web_app', text: t.text, web_app: { url: t.url } } : { type: 'default' }
  let out = { ok: true }
  const okChats = []
  for (const chat of b.chats) {
    const chatId = /^-?\d+$/.test(chat) ? Number(chat) : chat
    let r
    try { r = fetchImpl ? await fetchImpl(b.token, menu, chatId) : await call(b.token, 'setChatMenuButton', { chat_id: chatId, menu_button: menu }) } catch (e) { r = { ok: false, why: e instanceof Error ? e.message : String(e) } }
    if (!r.ok) out = r
    else okChats.push(String(chat))
  }
  const rec = { at: new Date().toISOString(), ok: out.ok, state: t ? 'mini-app' : 'default', chats: b.chats.length, okChats, host: t ? new URL(t.url).host : null, why: out.ok ? null : out.why }
  try {
    let all = {}
    try { all = JSON.parse(fs.readFileSync(ELEMENT_LOG(root), 'utf8')) } catch { /* first record */ }
    all[id] = rec
    fs.mkdirSync(path.dirname(ELEMENT_LOG(root)), { recursive: true })
    fs.writeFileSync(ELEMENT_LOG(root), `${JSON.stringify(all, null, 2)}\n`)
  } catch { /* the record is a courtesy */ }
  return { ok: out.ok, state: rec.state, ...(t ? { url: t.url } : {}), ...(out.ok ? {} : { why: out.why }) }
}

// 949-2 (✗ 2026-12-11, fractera.ai, «Личный штаб» aq1he: a bot from the bot factory, no «Приложение» button): the factory connects the
// bot the moment it is made — before the person ever opened a chat with it — and Telegram refuses a per-chat button for a chat that does
// not exist yet (measured here: getChatMenuButton for a user the bot never met → «Bad Request: user not found»). Nothing set it later:
// the channel-start refresh runs only on a `/start <nonce>` admission, which a factory bot never has. Now the node's own reader of the
// bot asks this on every message of an admitted person: the button is set for THAT chat unless the record says it already holds there.
const RETRY_MS = 60_000
function recordOf(root, id) {
  try { return JSON.parse(fs.readFileSync(ELEMENT_LOG(root), 'utf8'))[id] ?? null } catch { return null }
}
/**
 * `chat` — the chat that just spoke; null — every admitted chat of the bot (an element's «done», its channel coming up).
 * 955 (✗ 2026-12-12 09:07, fractera.ai, «Витрина дизайнов»: a factory bot, still no «Приложение» after 949-2): two holes. 1) The retry
 * window swallowed the person's own first messages — the factory's refused connect was seconds old, so /start and «Привет» were
 * «retry-later»; a chat that just spoke EXISTS now, so the window is only for calls no chat asked for. 2) «held» trusted the chats of
 * any old record, even one that set the default menu (no target then) or another host — now it holds only for the same target.
 */
async function ensureElement(root, id, chat = null, opts = {}) {
  if (!id || id === 'build') return { ok: false, state: 'not-an-element' }
  const want = chat != null ? [String(chat)] : (tg.bot(root, id)?.chats ?? [])
  if (!want.length) return { ok: false, state: 'no-bot', skipped: true }
  const rec = recordOf(root, id)
  const t = elementTarget(root, id, opts.dirOf)
  const same = rec && rec.state === (t ? 'mini-app' : 'default') && (rec.host ?? null) === (t ? new URL(t.url).host : null)
  if (same && Array.isArray(rec.okChats) && want.every((c) => rec.okChats.includes(c))) return { ok: true, state: 'held', skipped: true }
  if (chat == null && same && !rec.ok && Date.now() - Date.parse(rec.at) < (opts.retryMs ?? RETRY_MS)) return { ok: false, state: 'retry-later', skipped: true }
  const r = await refreshElement(root, id, opts)
  // 1036-8: their first word here, whoever heard it — whose hour is it (`clock-share.cjs`)
  if (chat != null && !rec?.okChats?.includes(String(chat))) try { require('./clock-share.cjs').askFirst(root, id, chat, opts.clock) } catch (e) { console.warn(`[clock] ${id}: not asked — ${e.message}`) }
  return r
}

/** What Telegram holds now for the first allowed chat (getChatMenuButton) — for the command's status, never the token. */
async function status(root) {
  const b = tg.bot(root, 'build')
  if (!b) return { ok: false, state: 'no-bot' }
  const chat = b.chats[0]
  const r = await call(b.token, 'getChatMenuButton', { chat_id: /^-?\d+$/.test(chat) ? Number(chat) : chat }).catch((e) => ({ ok: false, why: String(e) }))
  return r.ok ? { ok: true, button: r.result } : { ok: false, why: r.why }
}

// 843 (the aifa.dev server's agent, 2026-11-23, Telegram 1164): the HTTPS address appears or changes when a domain is turned on —
// every bot's button follows it at once (the main bot's «Пульт», each element's Mini App), not only at the next build or deploy.
async function refreshAll(root, opts = {}) {
  const main = await refresh(root, opts).catch((e) => ({ ok: false, state: 'error', why: String(e) }))
  return { main: main.state, elements: await refreshElements(root, opts) }
}

// 853 (✗ 2026-11-25 09:15, Roma on fractera.ai: «получил обновление никакую кнопку не увидел»): a new core may change what an element's
// button opens (853 gave natives the core's Mini App), but the build refreshed only the main bot's «Пульт» — an element's button changed
// only when its bot admitted someone or a domain came. The build's end now refreshes every element's button too (tg-build-notice.end).
async function refreshElements(root, opts = {}) {
  let ids = []
  try { ids = (JSON.parse(fs.readFileSync(paths.REGISTRY_FILE, 'utf8')).services || []).map((e) => e.id) } catch { /* no registry */ }
  const elements = {}
  for (const id of ids) {
    const r = await refreshElement(root, id, opts).catch((e) => ({ ok: false, state: 'error', why: String(e) }))
    if (r.state !== 'no-bot') elements[id] = r.state
  }
  return elements
}

module.exports = { refresh, refreshAll, refreshElements, status, target, refreshElement, ensureElement, elementTarget, elementSite, elementHref, elementLang, hasMiniApp, isNative }
