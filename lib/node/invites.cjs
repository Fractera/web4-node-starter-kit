'use strict'
// FREE ELEMENTS AND THEIR ONE INVITATION (node step 894-2). Roma, 2026-12-02 — 2922: «одноразовую ссылку … или по QR-коду (лучше …
// и то и другое)»; 2924: «один элемент один QR-код верно?»; 2966: «кнопка отложить активацию … эти элементы появятся внизу списка … с
// бейдж … При нажатии … откроется … QR-код либо ссылка».
// An element whose admin card got «Отложить активацию» is FREE: it waits for a person. Its invitation is ONE code at a time — the link
// `<core>/join#<code>` and its QR; the first person who signs in through it takes the element's admin role and the code burns; «Выпустить
// новую» kills the old code. A printed QR never dies by a timer (a brochure), only by its use or a new code.
// 🔒 `data/node/invites.json` (0600, outside git): the person's part of the node. The code is a capability: 16 random bytes; compared in
// constant time; never logged. No model.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const file = (root) => path.join(root, 'data', 'node', 'invites.json')
const lockFile = (root) => path.join(root, 'data', 'node', 'invites.lock')
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/
const CODE = /^[A-Za-z0-9_-]{22}$/

function read(root) {
  try { const j = JSON.parse(fs.readFileSync(file(root), 'utf8')); return j && typeof j.elements === 'object' && j.elements ? j : { elements: {} } } catch { return { elements: {} } }
}
function write(root, j) {
  fs.mkdirSync(path.dirname(file(root)), { recursive: true })
  const tmp = `${file(root)}.${process.pid}.tmp`
  fs.writeFileSync(tmp, `${JSON.stringify(j, null, 2)}\n`, { mode: 0o600 })
  try { fs.chmodSync(tmp, 0o600) } catch { /* Windows */ }
  fs.renameSync(tmp, file(root))
}
const newCode = () => crypto.randomBytes(16).toString('base64url')
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b))

/** «Отложить активацию»: the element waits for a person. A taken element stays taken (its admin exists). */
function free(root, id) {
  if (!ID.test(String(id))) return { ok: false, reason: 'bad-element' }
  const j = read(root)
  const cur = j.elements[id]
  if (cur?.state === 'taken') return { ok: false, reason: 'taken' }
  j.elements[id] = { state: 'free', code: cur?.code ?? null, codeAt: cur?.codeAt ?? null, freedAt: cur?.freedAt ?? new Date().toISOString(), ...(cur?.lang ? { lang: cur.lang } : {}), ...(cur?.nodeSub ? { nodeSub: true } : {}) }
  write(root, j)
  return { ok: true }
}

/** The element is no longer free: its admin was set by hand, or it was deleted. */
function unfree(root, id) {
  const j = read(root)
  if (!j.elements[id]) return { ok: true, was: false }
  delete j.elements[id]
  write(root, j)
  return { ok: true, was: true }
}

// 910-8 (fractera.ai 2026-12-05: l31ak, deleted 03.12, still listed): an element the registry no longer has is no invitation — its record
// is dropped where it is met (an element deleted before deletion learned `unfree`). An unreadable registry drops nothing.
function alive(root, id) {
  try { return JSON.parse(fs.readFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')).services.some((s) => s.id === id) } catch { return true }
}
function prune(root) {
  const j = read(root)
  const gone = Object.keys(j.elements).filter((id) => j.elements[id]?.state === 'free' && !alive(root, id))
  if (gone.length) { for (const id of gone) delete j.elements[id]; write(root, j) }
  return j
}
const isFree = (root, id) => prune(root).elements[id]?.state === 'free'
/** Every free element's id, oldest first. */
const freeList = (root) => Object.entries(prune(root).elements).filter(([, e]) => e?.state === 'free').sort((a, b) => String(a[1].freedAt).localeCompare(String(b[1].freedAt))).map(([id]) => id)

/** The element's live code — made on the first need; `fresh` — a new one, the old dies («Выпустить новую»). */
function code(root, id, { fresh = false } = {}) {
  const j = read(root)
  const e = j.elements[id]
  if (e?.state !== 'free') return { ok: false, reason: e?.state === 'taken' ? 'taken' : 'not-free' }
  if (!e.code || fresh) { e.code = newCode(); e.codeAt = new Date().toISOString(); write(root, j) }
  return { ok: true, code: e.code, codeAt: e.codeAt }
}

/** What a code opens: `open` (free, this code is the live one), `taken` (it was used), `unknown` (never, or replaced). */
function byCode(root, c) {
  if (!CODE.test(String(c ?? ''))) return { state: 'unknown' }
  for (const [id, e] of Object.entries(prune(root).elements)) {
    if (e?.state === 'free' && same(e.code, c)) return { state: 'open', element: id }
    if (e?.state === 'taken' && same(e.usedCode, c)) return { state: 'taken', element: id, by: e.takenBy ?? null }
  }
  return { state: 'unknown' }
}

function withLock(root, fn) {
  fs.mkdirSync(path.dirname(lockFile(root)), { recursive: true })
  for (let i = 0; i < 50; i++) {
    try {
      fs.writeFileSync(lockFile(root), String(Date.now()), { flag: 'wx' })
      try { return fn() } finally { fs.rmSync(lockFile(root), { force: true }) }
    } catch (e) {
      if (e?.code !== 'EEXIST') throw e
      try { if (Date.now() - Number(fs.readFileSync(lockFile(root), 'utf8')) > 10_000) fs.rmSync(lockFile(root), { force: true }) } catch { /* gone */ }
      const until = Date.now() + 20
      while (Date.now() < until) { /* a short spin: two scans at once are rare */ }
    }
  }
  return { ok: false, reason: 'busy' }
}

/** The first person through the live code takes the element: the code burns, the element is no longer free. Two at once — one wins. */
function take(root, c, email) {
  return withLock(root, () => {
    const b = byCode(root, c)
    if (b.state !== 'open') return { ok: false, reason: b.state === 'taken' ? 'taken' : 'unknown' }
    const j = read(root)
    const keep = settings(root, b.element)
    j.elements[b.element] = { state: 'taken', usedCode: c, takenBy: String(email ?? '').slice(0, 200), takenAt: new Date().toISOString(), lang: keep.lang, nodeSub: keep.nodeSub }
    write(root, j)
    return { ok: true, element: b.element }
  })
}

// 904-6 (fractera.ai, Roma 3323: «создаю ввожу пароль получаю ошибку»): the admin of an APP OF ITS OWN is one of the app's people, never a
// node account — the core's session never sees them. So the page that took the element keeps a ticket (16 random bytes, kept here, 0600)
// and comes back with it for step 3 (the bot); a ticket is the same capability as the burned code, for that element and person only.
/** A fresh ticket for the person who took element `id`; `null` — not taken. */
function issueTicket(root, id) {
  const j = read(root)
  const e = j.elements[id]
  if (e?.state !== 'taken') return null
  e.ticket = newCode()
  write(root, j)
  return e.ticket
}
/** The taker of element `id` when `t` is its live ticket, else `null`. */
function byTicket(root, id, t) {
  if (!ID.test(String(id)) || !CODE.test(String(t ?? ''))) return null
  const e = read(root).elements[id]
  return e?.state === 'taken' && same(e.ticket, t) ? (e.takenBy ?? null) : null
}

/** Undo a take whose grant the sign-in refused — the element is free again with the same code. */
function untake(root, id, c) {
  const j = read(root)
  const e = j.elements[id]
  if (e?.state !== 'taken' || !same(e.usedCode, c)) return { ok: false }
  j.elements[id] = { state: 'free', code: c, codeAt: new Date().toISOString(), freedAt: new Date().toISOString(), lang: e.lang, nodeSub: e.nodeSub }
  write(root, j)
  return { ok: true }
}

// Roma 2978 (2026-12-02 21:34): «должен быть ещё выбор языка … и должен быть ещё переключатель использовать подписку узла … это только
// промежуточный пробный этап». The invitation carries the person's language (English is always there; this one is theirs: the landing
// opens in it, the element's bot speaks it) and whether the element's agent runs on the node's own Claude subscription (a trial switch).
// Roma 2989: the choice is the languages the core has connected (`langs`, the door passes SUPPORTED_LANGUAGES); English when it is among
// them, else the first; with no list (a script, a test) any two- or three-letter code.
const fits = (l, langs) => typeof l === 'string' && (Array.isArray(langs) && langs.length ? langs.includes(l) : /^[a-z]{2,3}$/.test(l))
function settings(root, id, langs) {
  const e = read(root).elements[id]
  const def = Array.isArray(langs) && langs.length && !langs.includes('en') ? langs[0] : 'en'
  return { lang: fits(e?.lang, langs) ? e.lang : def, nodeSub: e?.nodeSub === true }
}
function setSettings(root, id, { lang, nodeSub } = {}, langs) {
  const j = read(root)
  const e = j.elements[id]
  if (e?.state !== 'free') return { ok: false, reason: 'not-free' }
  if (lang !== undefined) { if (!fits(lang, langs)) return { ok: false, reason: 'bad-lang' }; e.lang = lang }
  if (nodeSub !== undefined) e.nodeSub = nodeSub === true
  write(root, j)
  return { ok: true, ...settings(root, id, langs) }
}

/** Who took the element (for the landing's «you are its admin» on a second visit). */
const takenBy = (root, id) => { const e = read(root).elements[id]; return e?.state === 'taken' ? e.takenBy ?? null : null }

const settingsOf = settings
module.exports = { free, unfree, isFree, freeList, code, byCode, take, untake, takenBy, issueTicket, byTicket, settings: settingsOf, setSettings, file }
