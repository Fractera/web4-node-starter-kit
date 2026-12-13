'use strict'
// A BORN ELEMENT BEHIND ITS TEMPLATE (node step 962-3/4/5). Roma, 2026-12-13, Telegram 974: «когда узел обновился элемент ведь не
// обновляется до тех пор пока в ручном режиме не будет принято решение … логично было бы внутри элемента показать аналогичной баннер с
// кнопкой скрыть … а если мы нажимают ту кнопку то происходит синхронизация»; the mocks approved 989. A born element's code is its agent's:
// the core never writes into it (step 859) — «Обновить» is the person's word that wakes its agent with `npm run template -- offer`, and
// when its commit «Take the <kind> template <tag>» stands, the core records `taken` and deploys it. One card per element and target,
// computed (never stored): its id is a hash of both, so the element's Mini App, the Pult and every press name the same card.
// No model; git only; the core reads an element's git log (as element-lag.cjs does), never its files.
const { spawnSync } = require('node:child_process')
const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const paths = require('./paths.cjs')

const DAY = 24 * 3600 * 1000
const PINS = { custom: 'item-template.json', native: 'native-template.json' }
// 915-4: a retired template whose elements take the custom one by `offer` (scripts/template.mjs reads the same map)
const RETIRED_INTO_CUSTOM = { 'fractera-root-starter': 'https://github.com/Fractera/fractera-root-starter.git' }
const SNOOZE = (root) => path.join(root, 'data', 'node', 'template-snooze.json')
const OFFERS = (root) => path.join(root, 'data', 'node', 'template-offers.json')

const readJson = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, '')) } catch { return fallback } }
const writeJson = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n') }
function git(dir, args) {
  const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', windowsHide: true, timeout: 20_000 })
  return r.status === 0 ? String(r.stdout ?? '').trim() : ''
}
const nameOf = (id, root) => { try { return require('./name-file.cjs').displayName(id, { root }) } catch { return id } }
const pinOf = (root, kind) => readJson(path.join(root, 'WEB4-ITEMS-REGISTRY', PINS[kind]), null)
const num = (v) => { const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(String(v ?? '')); return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null }
/** «v0.3.290» after «v0.3.285» */
function newer(a, b) {
  const x = num(a), y = num(b)
  if (!x || !y) return false
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]
  return false
}

/** The card's id — 8 hex of the element and the target: the same in the element's Mini App, the Pult and every press. */
const cardId = (id, target) => crypto.createHash('sha1').update(`962:${id}:${target}`).digest('hex').slice(0, 8)

/** The template kind a born element takes: its own template's, or custom for a retired root starter; null — none (a foreign starter). */
function kindOf(root, entry) {
  for (const kind of Object.keys(PINS)) { const pin = pinOf(root, kind); if (pin && entry.born.from === pin.from) return kind }
  if (!entry.templateTaken && RETIRED_INTO_CUSTOM[entry.born.from]) return 'custom'
  return null
}

/** A tag's note without the workshop's marks: «953: …», «(core step 945)», «TS5097». */
const plain = (t) => String(t).replace(/\s*\((?:core|node)\b[^)]*\)/gi, '').replace(/(^|;\s*|\.\s+)\d{3}(?:-\d+)?:\s*/g, '$1').replace(/;\s*TS\d+\b/g, '').trim()

/** The notes of the template's tags between base and target, newest first — from the workshop's annotated tags (none — []). */
function notes(root, kind, base, target) {
  const pin = pinOf(root, kind)
  const shop = pin && path.join(root, 'data', 'workshop', pin.from)
  if (!shop || !fs.existsSync(path.join(shop, '.git'))) return []
  const out = []
  for (const line of git(shop, ['tag', '-l', 'v*', '-n1']).split('\n')) {
    const m = /^(v\d+\.\d+\.\d+)\s+(.*)$/.exec(line.trim())
    if (!m || !newer(m[1], base) || newer(m[1], target)) continue
    out.push({ tag: m[1], text: plain(m[2].replace(new RegExp(`^${m[1].replace(/\./g, '\\.')}:\\s*`), '')) })
  }
  return out.sort((a, b) => (newer(a.tag, b.tag) ? -1 : 1))
}

/** How many versions lie between two tags of one line (v0.3.285 → v0.3.290 = 5); another minor or major — null. */
function distance(base, target) {
  const x = num(base), y = num(target)
  return x && y && x[0] === y[0] && x[1] === y[1] ? y[2] - x[2] : null
}

/** Every born element whose last taken tag is not its template's pin: [{ id, name, kind, base, target, card, offered, snoozed }]. */
function bornLagging(root = process.cwd(), { registry = null, now = Date.now() } = {}) {
  let services = []
  try { services = (registry ?? readJson(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), {})).services ?? [] } catch { return [] }
  const snooze = readJson(SNOOZE(root), {})
  const offers = readJson(OFFERS(root), {})
  const out = []
  for (const e of services) {
    if (!e?.born?.from) continue
    const kind = kindOf(root, e)
    const pin = kind && pinOf(root, kind)
    if (!pin?.version) continue
    const base = e.templateTaken?.version ?? e.born.version
    if (!base || base === pin.version || (pin.from === e.born.from && !newer(pin.version, base))) continue
    try { if (!fs.existsSync(path.join(paths.itemDirAt(root, e.id, e.kind), '.git'))) continue } catch { continue }
    const s = snooze[e.id]
    const o = offers[e.id]
    out.push({
      id: e.id, name: nameOf(e.id, root), kind, base, target: pin.version, card: cardId(e.id, pin.version),
      snoozed: !!s && s.target === pin.version && s.until > now,
      offered: !!o && o.target === pin.version ? o : null,
    })
  }
  return out
}

/** «Пропустить на сутки» — hidden for 24 h; a newer pin shows it again at once (its target differs). */
function skip(root, id, target, now = Date.now()) {
  const s = readJson(SNOOZE(root), {})
  s[id] = { target, until: now + DAY, at: new Date(now).toISOString() }
  writeJson(SNOOZE(root), s)
}

/** «Обновить» — the person's word: the offer to the element's own agent runs detached (a workshop clone first when the node has none). */
function go(root, item, via) {
  const o = readJson(OFFERS(root), {})
  o[item.id] = { target: item.target, base: item.base, kind: item.kind, at: new Date().toISOString(), via, state: 'offering' }
  writeJson(OFFERS(root), o)
  spawnSync(process.execPath, [path.join(root, 'scripts', 'spawn-free.mjs'), path.join(root, 'scripts', 'template-offer-run.mjs'), item.kind, item.id, item.target], { cwd: root, windowsHide: true, stdio: 'ignore', timeout: 10_000 })
}

/** The offer's own record, written by scripts/template-offer-run.mjs and by `settle`. */
function mark(root, id, patch) {
  const o = readJson(OFFERS(root), {})
  if (!o[id]) return
  o[id] = { ...o[id], ...patch }
  writeJson(OFFERS(root), o)
}

/** The element took the template: its commit «Take the <kind> template <target>» stands → [{ id, target, kind }] to record and deploy. */
function settled(root = process.cwd(), { registry = null } = {}) {
  const offers = readJson(OFFERS(root), {})
  const services = (registry ?? readJson(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), {})).services ?? []
  const out = []
  for (const [id, o] of Object.entries(offers)) {
    if (o.state !== 'offered') continue
    const e = services.find((x) => x.id === id)
    if (!e) continue
    let dir
    try { dir = paths.itemDirAt(root, id, e.kind) } catch { continue }
    if (git(dir, ['log', '-n', '30', '--format=%s', `--grep=Take the ${o.kind} template ${o.target}`, '--fixed-strings'])) out.push({ id, target: o.target, kind: o.kind })
  }
  return out
}

/** The elements whose template is taken and whose deploy waits for a free deploy. */
const deployWaits = (root = process.cwd()) => Object.entries(readJson(OFFERS(root), {})).filter(([, o]) => o.state === 'deploy-waits').map(([id]) => id)

/** The card for the element's own Mini App («Ждёт вас»): text, why, two options; its window reads them as they are. */
function card(root, item, lang = 'ru') {
  const ru = lang !== 'en'
  const list = notes(root, item.kind, item.base, item.target)
  const n = distance(item.base, item.target)
  const head = ru ? `Готова версия ${item.target} — у вас ${item.base}` : `Version ${item.target} is ready — you have ${item.base}`
  const shown = list.slice(0, 5).map((x) => `• ${x.text.length > 160 ? `${x.text.slice(0, 157)}…` : x.text}`)
  const rest = (n ?? list.length) - shown.length
  const more = rest > 0 ? [ru ? `• и ещё ${rest}` : `• and ${rest} more`] : []
  const lead = shown.length ? [ru ? 'Что нового:' : 'What is new:'] : []
  return {
    id: item.card, at: item.offered?.at ?? new Date().toISOString(),
    // an element on a custom template older than v0.3.287 draws no options: its one button is read as «Обновить» (own-card-act.ts)
    text: [head, ...lead, ...shown, ...more, ...(item.kind === 'custom' && !newer(item.base, 'v0.3.286') ? [ru ? 'Чтобы обновить, нажмите кнопку внизу окна — элемент обновится сам.' : 'To update, press the button at the bottom of the window — the element updates itself.'] : [])].join('\n'),
    why: ru
      ? 'Работа агента сохраняется: новое вливается поверх. Если правки пересекутся, агент элемента сведёт их сам — это его время на подписке; затем элемент выложится заново.'
      : 'The agent\'s work stays: the new version merges over it. If edits overlap, the element\'s agent resolves them itself — its time on the subscription; then the element deploys again.',
    hint: null, href: null, copy: null, secret: null, claimedAt: null, again: null, answer: false, reply: null, files: [], checklist: null, more: 0,
    options: ru ? ['Обновить', 'Пропустить на сутки'] : ['Update', 'Skip for a day'],
    update: { base: item.base, target: item.target },
  }
}

module.exports = { RETIRED_INTO_CUSTOM, cardId, bornLagging, notes, distance, card, skip, go, mark, settled, deployWaits, newer }
