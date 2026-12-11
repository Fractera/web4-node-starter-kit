// THE PERSON'S ACTION REQUESTS (node step 761-16). The owner, 2026-11-16: «я ожидал что как раз в таком кейсе должно было появиться
// уведомление на экране которое невозможно пропустить в котором ты меня призываешь совершить определённое действие и подтвердить о его
// завершении»; «вся верхняя часть экрана очень сильно занята … уведомление лучше показывать снизу». The main agent puts a request here
// (`npm run ask-person`) when a step needs the person's own hands — a password, a sign-in, a /start; every page of the panel shows it at
// the bottom until the person presses «Готово», and that press wakes the main agent in the same conversation
// (`/api/node/person-asks`, node line `person-done`). A file in `data/node/` — outside git, the person's part.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const secrets = require('./person-secrets.cjs')
const lists = require('./person-lists.cjs')

const KEEP = 50
const file = (root) => path.join(root, 'data', 'node', 'person-asks.json')

/** A place the request may send the person: a page of this node (`/…`) or an https address (Telegram Web, a registrar). */
function cleanHref(v) {
  if (typeof v !== 'string' || !v || v.length > 500) return null
  if (/^\/(?!\/)[^\s]*$/.test(v)) return v
  try { const u = new URL(v); return u.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(u.hostname) ? u.href : null } catch { return null }
}

function read(root) {
  try { const a = JSON.parse(fs.readFileSync(file(root), 'utf8')); return Array.isArray(a) ? a : [] } catch { return [] }
}
function write(root, list) {
  fs.mkdirSync(path.dirname(file(root)), { recursive: true })
  const tmp = `${file(root)}.tmp`
  fs.writeFileSync(tmp, `${JSON.stringify(list.slice(-KEEP), null, 2)}\n`)
  fs.renameSync(tmp, file(root))
}

// 781-5: `action` — a request whose button does the act on the person's press (today «autostart»: the core writes the LaunchAgent).
const ACTIONS = new Set(['autostart'])
const CHECK_CLAUDE = /^claude:[a-z0-9][a-z0-9-]{0,39}$/
const CHECK_TAG = /^tag:(custom|native):v\d+\.\d+\.\d+$/
// 893-10 (Roma 2902: «у меня должно быть интерфейс для того чтобы я все настроил»): `bot:<element id>` — the card's window IS the bot's
// setup (BotFather's steps, the token field); it closes when that element's bot has a token and an admitted chat
const CHECK_BOT = /^bot:[a-z][a-z0-9-]{0,39}$/
// 894-1 (Roma 2938): `factory` — the node's bot factory; its window IS the factory's setup (one bot by hand, once), and it closes when
// the node holds a factory with Bot Management Mode on (`lib/node/bot-factory.cjs` state)
const CHECK_FACTORY = /^factory$/
// 899-3 (Roma 3041): `start:<claude|telegram|element>` — one of the home's four actions to start; it closes when that action is done
// (`lib/node/start-cards.cjs`)
const CHECK_START = /^start:(claude|telegram|element)$/
// 902-2: `zone` — the person's time zone; the answer card closes when the node wrote a zone it knows (lib/node/person-zone.cjs)
const CHECK_ZONE = /^zone$/
// 903-2 (Roma 3265): `delete:<element id>` — the card's window IS the deletion: the name, the loss sheet, the typed name and «Удалить»
// inside Telegram (lib/node/tg-app/delete-door.ts); it closes when the element is gone
const CHECK_DELETE = /^delete:[a-z0-9][a-z0-9-]{0,39}$/
// 944-7: `term:<session key>` — a question of Claude Code standing in an agent's terminal; its options are the card's buttons, and it
// closes when the node pressed the person's option on that screen (lib/node/terminal-question.cjs)
const CHECK_TERM = /^term:[a-z0-9][a-z0-9-]{0,80}$/

// the Telegram twin carries the copy text in one message of at most 4096 characters, beside the request, why and hint
const COPY_MAX = 2800

/**
 * 874 (Roma, 2026-11-30, Telegram 2234: «в других случаях … ты мне предоставил команду без восклицательного знака. И я должен понимать
 * базовый синтаксис … а другой клиент нет»): a one-line command is copied ready for the prompt of Claude Code — `! <command>`; in a plain
 * shell `! cmd` runs too (it only negates the exit code). Already `!`, a slash command (`/mcp`) or several lines — as written; plain text
 * (a DNS value, a name) is put with `literal` (`--copy-text`).
 */
function asCommand(c) {
  if (!c || c.includes('\n') || /^[!/]/.test(c)) return c
  return `! ${c}`
}

/** Put a request. `text` — what to do, in the person's language (≤ 400); `href` — where; `why` — why only the person can; `hint` — what
 * may pop up on the way and what to press.
 * @param {string} root
 * `secret` (768) — the person types a secret in the window: `{ kind: 'env', name, where? }` (an element's own key) or `{ kind:
 * 'server-root', host, port? }` (the main agent's server launch); only its name and place are kept — never a value.
 * `copy` — a command, copied as `! <command>` (874); `literal: true` — plain text, copied as written.
 * 945: `after` — a card id (or `factory`) this card waits for: not shown, not sent until then; `checklist` + `step` — the card of that
 * step of its asker's own checklist (person-lists.cjs).
 * @param {{ text?: unknown, href?: string | null, why?: string | null, hint?: string | null, copy?: string | null, literal?: boolean, by?: string, secret?: unknown, signin?: string | null, action?: string | null, check?: string | null, report?: string | null, market?: string | null, run?: any, answer?: boolean, quiet?: boolean, after?: string | null, checklist?: string | null, step?: number | string | null, options?: { label: string, match: string, re?: boolean }[] | null, question?: string | null }} [o] */
function add(root, { text, href = null, why = null, hint = null, copy = null, literal = false, report = null, by = 'build', secret = null, signin = null, action = null, check = null, market = null, run = null, answer = false, quiet = false, after = null, checklist = null, step = null, options = null, question = null } = {}) {
  const t = typeof text === 'string' ? text.trim() : ''
  if (!t || t.length > 400) throw new Error('person-asks: the text is 1–400 characters')
  const h = href == null || href === '' ? null : cleanHref(href)
  if (href && !h) throw new Error('person-asks: href is a page of this node (/…) or an https address')
  // 903-2, aifa.dev's report 2026-12-06 (Roma «тест для ромы пожалуйста удаляй» — its agent twice sent him to the web's danger zone, he
  // knew the Telegram window and insisted; anyone else would have gone to a computer): an element is deleted in its window inside
  // Telegram, never through a link — the words «never --href to the danger zone» held nothing until this refusal.
  const zone = h && /\/settings\/danger-zone(?:[/?#]|$)/.test(h) ? (/\/([a-z0-9][a-z0-9-]{0,39})\/settings\/danger-zone/.exec(h)?.[1] ?? '<id>') : null
  if (zone) throw new Error(`person-asks: the danger zone is never a link — the element is deleted in its window inside Telegram (name, loss sheet, the typed name): npm run ask-person -- --check delete:${zone} "<text>"`)
  const w = typeof why === 'string' && why.trim() ? why.trim().slice(0, 300) : null
  // the owner, 2026-11-16 (a screenshot of Chrome's «Открыть приложение "Telegram"?»): a request names what may pop up on the way and
  // what to press — in the window itself, not in a chat after the fact
  const hi = typeof hint === 'string' && hint.trim() ? hint.trim().slice(0, 300) : null
  // the owner, 2026-11-16: «я не смог выделить своем браузере тот текст … лучше выпал кнопка скопировать команду» — a command for the
  // person travels apart from the words, the window gives it a copy button
  // never cut: on 2026-11-29 a silent cut at 600 took the second half of an instruction away from a server's agent, mid-word
  const raw = typeof copy === 'string' && copy.trim() ? copy.trim() : null
  const c = literal ? raw : asCommand(raw)
  if (c && c.length > COPY_MAX) throw new Error(`person-asks: the copy text is ${c.length} characters, the limit is ${COPY_MAX} — shorten it or hand it over as a file; it is never cut`)
  const sec = secrets.describe(secret, by)
  // 777: «sign in as the architect» — the link is built by the node's one builder where it is shown (the window, Telegram), never stored
  // from an agent's words: an `href` beside it is dropped.
  const si = signin === 'architect' ? 'architect' : null
  if (action != null && !ACTIONS.has(action)) throw new Error(`person-asks: action is one of ${[...ACTIONS].join(', ')}`)
  const act = action && by === 'build' ? action : null
  // 833-6 (the server's main agent, handoff 2026-11-21: «Человек трижды нажал «Готово» … Окно закрывается по нажатию, а сам вход узел не
  // проверяет»): `check: "claude:<id>"` — «Готово» closes the window only when that element's own Claude account is signed in.
  // 893-3: `check: "tag:<custom|native>:<version>"` — the node closes it itself when the template's tag is on GitHub (a release card)
  const chk = typeof check === 'string' && (CHECK_CLAUDE.test(check) || CHECK_TAG.test(check) || CHECK_BOT.test(check) || CHECK_FACTORY.test(check) || CHECK_START.test(check) || CHECK_ZONE.test(check) || CHECK_DELETE.test(check) || CHECK_TERM.test(check)) ? check : null
  if (check != null && !chk) throw new Error('person-asks: check is claude:<element id>, tag:<custom|native>:<vX.Y.Z>, bot:<element id>, factory, start:<claude|telegram|element>, zone, delete:<element id> or term:<session key>')
  // 877-3: a creator report of THIS node's queue, by its file name only (never a path); only the core's main agent puts one
  const rep = by === 'build' && typeof report === 'string' && /^\d{4}-[0-9A-Za-z-]+\.json$/.test(report) ? report : null
  if (report != null && !rep) throw new Error('person-asks: report is a file name of data/node/creator-reports (the core only)')
  // 881-3: the payer's window of a marketplace order — «Готово» is checked by the core with the store (paid → the install), no agent is
  // woken; only the core's purchase puts it (an element's own request never carries it: its door passes no `market`)
  const mk = typeof market === 'string' && /^ord-[0-9a-f]{24}$/.test(market) ? market : null
  if (market != null && !mk) throw new Error('person-asks: market is an order id (ord- and 24 hex)')
  // 893-4: `run` — «Выполнить» from the phone: only the main agent's card, its shape and fingerprint made by `person-run.cjs` parse()
  const rn = run && typeof run === 'object' && typeof run.cmd === 'string' && typeof run.file === 'string' && /^[a-f0-9]{64}$/.test(String(run.sha256)) ? { cmd: run.cmd, file: run.file, sha256: run.sha256 } : null
  if (run != null && (!rn || by !== 'build')) throw new Error('person-asks: run is the main agent\'s own, made by person-run parse()')
  // 945-2 (Roma 140, 239): a card that cannot be finished before another waits for it — never shown, never sent until then
  const aft = after == null || after === '' ? null : String(after)
  if (aft && !/^(factory|[a-f0-9]{8})$/.test(aft)) throw new Error('person-asks: after is a card id (8 hex) or factory')
  // 944-7: the buttons of a terminal question — a label and the option's words on the screen
  const opts = Array.isArray(options) && chk && CHECK_TERM.test(chk) ? options.filter((o) => o && typeof o.label === 'string' && typeof o.match === 'string').slice(0, 9).map((o) => ({ label: o.label.slice(0, 120), match: o.match.slice(0, 200), ...(o.re ? { re: true } : {}) })) : null
  // 945-1: the card of a step of its asker's own open checklist
  let ref = null
  if (checklist != null && checklist !== '') {
    const l = lists.get(root, checklist)
    if (!l || l.by !== by || l.doneAt) throw new Error(`person-asks: ${checklist} is not an open checklist of ${by} (npm run ask-person -- checklist "<title>" --step … makes one)`)
    const n = Number(step)
    if (!Number.isInteger(n) || n < 1 || n > l.steps.length) throw new Error(`person-asks: --step is 1…${l.steps.length} of «${l.title}»`)
    if (l.steps[n - 1].doneAt) throw new Error(`person-asks: step ${n} of «${l.title}» is done already`)
    ref = { id: l.id, n }
  }
  const item = { id: crypto.randomBytes(4).toString('hex'), text: t, href: si ? null : h, why: w, hint: hi, copy: c, by, ...(quiet === true ? { quiet: true } : {}), ...(rn ? { run: rn } : {}), ...(rep ? { report: rep } : {}), ...(sec ? { secret: sec } : {}), ...(si ? { signin: si } : {}), ...(act ? { action: act } : {}), ...(chk ? { check: chk } : {}), ...(mk ? { market: mk } : {}), ...(answer === true ? { answer: true } : {}), ...(aft ? { after: aft } : {}), ...(ref ? { checklist: ref.id } : {}), ...(opts ? { options: opts } : {}), ...(typeof question === 'string' && question ? { question: question.slice(0, 600) } : {}), at: new Date().toISOString(), doneAt: null }
  write(root, [...read(root), item])
  if (ref) lists.attach(root, ref.id, { n: ref.n, card: item.id })
  return item
}

/** Requests still waiting for the person. */
const open = (root) => read(root).filter((a) => !a.doneAt && !a.droppedAt)
// 929 (Roma, Telegram 4537 — «Ввести» of an element's «Ключи»): a QUIET request is a form the person opened themselves from a Mini App —
// it carries the form's one-time entry and nothing else: never a card in the panel's window, the Pult or the element's «Ждёт
// подтверждения», never a Telegram line, and saving it wakes no agent. Every list the person or an agent reads takes `cards`.
/** Requests that are cards for the person — open and not quiet. */
const cards = (root) => open(root).filter((a) => a.quiet !== true)

/** The person pressed «Готово»: the request is closed once; a second press (another tab) returns null. */
function done(root, id) {
  const list = read(root)
  const a = list.find((x) => x.id === id)
  if (!a || a.doneAt || a.droppedAt) return null
  a.doneAt = new Date().toISOString()
  write(root, list)
  // 945: its step is ✅ (a close by the check or the asker's «done»), and the next card may show now
  try { lists.cardClosed(root, id, { done: true }) } catch { /* the card is closed either way */ }
  releaseSoon(root)
  tgCloseSoon(root, a, 'closed')
  return a
}

// 893-3 (Roma 2860: «только успешного … ввода … карточка исчезает»): a card whose success the node cannot check itself is never closed by
// a press. The press CLAIMS it — «Проверяю…» — and wakes the asker, who checks by effect and closes it (`done`) or gives it back with what
// is wrong (`again`). A second press claims again (and wakes again).
/** The person says the act is done: the card stays open with `claimedAt`; null — not open. */
function claim(root, id) {
  const list = read(root)
  const a = list.find((x) => x.id === id && !x.doneAt && !x.droppedAt)
  if (!a) return null
  a.claimedAt = new Date().toISOString()
  a.again = null
  write(root, list)
  return a
}

// 901-2 (Roma 3082: «создать в этих карточках … textArea контейнер куда я буду загружать ответ»): a card put with `answer` takes the
// person's text in its window (the panel, the Pult); the press keeps it here and the asker's wake line carries it. The text is the
// person's own — kept only in this file, outside git. 918-8 (Roma, Telegram 4102: «каждая подобное уведомление это стандартная форма»):
// EVERY open card without a secret takes the person's comment, voice and files — an answer card requires them, any other card takes them
// when given (an empty press is no comment); a secret card takes none (its value goes only through its own form).
const REPLY_MAX = 4000
/** Keep the person's answer on an open answer card; null — no such open card, or it takes no answer. 901-5: an empty text is an
 * answer when the card holds a file (a photo alone answers). */
function reply(root, id, text) {
  const t = typeof text === 'string' ? text.trim() : ''
  const list = read(root)
  const a = list.find((x) => x.id === id && !x.doneAt && !x.droppedAt && !x.secret)
  if (!a) return null
  if (!t && !(Array.isArray(a.files) && a.files.length)) return null
  a.reply = t ? t.slice(0, REPLY_MAX) : null
  a.replyAt = new Date().toISOString()
  write(root, list)
  return a
}

// 901-5 (Roma 3111: «нужна кнопка загрузки документы или изображения»): files the person attaches to an answer card — a photo, a PDF, a
// document — kept in the ASKER's own data, `data/services/<asker>/person-files/<card id>/` (outside git, the person's own): the main
// agent is `build`, an element reads its own `data/services/<id>` (Roma 3152: the cards of custom and native elements too; on a server its
// ACL makes a folder the core creates there the element's — skill server-wall §2); their absolute paths ride the asker's wake line. Any open card without a secret takes one (918-8); at most FILES_MAX files of at most FILE_MAX bytes (Next 16's proxy buffers 10 MB
// of a body, and the file rides it as base64).
const FILES_MAX = 5
const FILE_MAX = 7 * 1024 * 1024
const ASKER = /^[a-z0-9][a-z0-9-]{0,39}$/
function filesDir(root, id) {
  const a = read(root).find((x) => x.id === id)
  const by = a && typeof a.by === 'string' && ASKER.test(a.by) ? a.by : 'build'
  return path.join(root, 'data', 'services', by, 'person-files', id)
}
/** A file name safe on every system: no folders, no dots in front, at most 80 characters; the extension kept. */
function safeName(name) {
  const base = String(typeof name === 'string' ? name : '').split(/[\\/]/).pop() || ''
  const clean = base.normalize('NFC').replace(/[^\p{L}\p{N}._ -]+/gu, '_').replace(/^[.\s_-]+/, '').trim()
  if (!clean) return 'file'
  if (clean.length <= 80) return clean
  const ext = /\.[A-Za-z0-9]{1,8}$/.exec(clean)?.[0] ?? ''
  return clean.slice(0, 80 - ext.length) + ext
}
/** Attach a file to an open answer card. @returns {{ ok: true, file: { name: string, type: string, size: number, at: string } } | { ok: false, reason: string }} */
function attach(root, id, { name, type, data } = {}) {
  const list = read(root)
  const a = list.find((x) => x.id === id && !x.doneAt && !x.droppedAt && !x.secret)
  if (!a) return { ok: false, reason: 'gone' }
  if (!Buffer.isBuffer(data) || data.length === 0) return { ok: false, reason: 'file-empty' }
  if (data.length > FILE_MAX) return { ok: false, reason: 'file-too-big' }
  const files = Array.isArray(a.files) ? a.files : []
  if (files.length >= FILES_MAX) return { ok: false, reason: 'files-max' }
  let n = safeName(name)
  // the same name twice — «photo (2).jpg», never an overwrite
  const taken = new Set(files.map((f) => f.name))
  for (let i = 2; taken.has(n); i++) n = safeName(String(name)).replace(/(\.[^.]*)?$/, (ext) => ` (${i})${ext}`)
  const dir = filesDir(root, id)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, n), data)
  const file = { name: n, type: typeof type === 'string' && /^[\w.+-]+\/[\w.+-]+$/.test(type) ? type : 'application/octet-stream', size: data.length, at: new Date().toISOString() }
  a.files = [...files, file]
  write(root, list)
  return { ok: true, file }
}
/** Take an attached file back (the × beside it); false — no such open card or file. */
function unattach(root, id, name) {
  const list = read(root)
  const a = list.find((x) => x.id === id && !x.doneAt && !x.droppedAt && !x.secret)
  if (!a || !Array.isArray(a.files) || !a.files.some((f) => f.name === name)) return false
  a.files = a.files.filter((f) => f.name !== name)
  try { fs.rmSync(path.join(filesDir(root, id), safeName(name)), { force: true }) } catch { /* gone already */ }
  write(root, list)
  return true
}
/** The absolute path of a card's attached file (for the asker's wake line). */
const filePath = (root, id, name) => path.join(filesDir(root, id), safeName(name))

/** The asker checked and the act is NOT done: the claim is cleared, its words shown in the card's window. */
function again(root, id, why) {
  const list = read(root)
  const a = list.find((x) => x.id === id && !x.doneAt && !x.droppedAt)
  if (!a) return null
  a.claimedAt = null
  a.again = typeof why === 'string' && why.trim() ? why.trim().slice(0, 300) : null
  write(root, list)
  return a
}

/** Whether the node itself can tell success (the card closes by that check, never by a claim). */
const nodeChecked = (a) => !!(a?.secret || a?.action || a?.report || a?.market || (typeof a?.check === 'string' && a.check))
// (a `run` card without a check is still claimed: the run's exit code is not the act's success — the asker looks at the effect)

/** The agent takes its request back (the step went another way); `by: 'person'` — the person's «Отменить» (940-2). Its checklist step
 * is never ✅ by this (945 proof 8): it waits for a new card. */
function drop(root, id, { by: who = 'asker' } = {}) {
  const list = read(root)
  const a = list.find((x) => x.id === id && !x.doneAt && !x.droppedAt)
  if (!a) return null
  a.droppedAt = new Date().toISOString()
  if (who === 'person') a.cancelledAt = a.droppedAt
  write(root, list)
  try { lists.cardClosed(root, id, { done: false }) } catch { /* dropped either way */ }
  releaseSoon(root)
  tgCloseSoon(root, a, 'dropped')
  return a
}

// 947-3 (✗ fractera.ai 2026-12-11 12:06, Roma 460: «поймал тебя на лжи сразу же на первой секунде» — the delete card of «Аня» closed by
// the delete door kept its live button): fifteen roads close a card (the delete door, the start cards, a secret saved, a terminal
// question, the market check…), and only the panel's «Готово» edited its Telegram message. The close itself does it now, whoever closed:
// the card's message loses its button (person-asks-telegram `closed`, once per card — `tgClaim`); an explicit call after it does nothing.
function tgCloseSoon(root, a, kind) {
  if (!a?.tg?.via) return
  setImmediate(() => { try { void require('./person-asks-telegram.cjs').closed(root, a, kind).catch(() => null) } catch { /* the card is closed either way */ } })
}
/** The Telegram side of a card's close runs once: true — this caller does it. */
function tgClaim(root, id) {
  const list = read(root)
  const a = list.find((x) => x.id === id)
  if (!a || a.tgClosedAt) return false
  a.tgClosedAt = new Date().toISOString()
  write(root, list)
  return true
}

/** Where the request also went in Telegram (761-16b): `{ via, sent }` — kept so «Готово» in the panel can close it there too. */
function setTg(root, id, tg) {
  const list = read(root)
  const a = list.find((x) => x.id === id)
  if (!a) return null
  // 947: the card's own messages (setTgMsg) survive the caller's { via, sent }
  a.tg = { ...(a.tg?.msgs ? { msgs: a.tg.msgs, html: a.tg.html } : {}), ...tg }
  write(root, list)
  return a
}

/** 947 (Roma 2026-12-11, Telegram 450): the card's message in a chat — its id and its text, so its close edits THAT message (the button goes,
 *  the question stays with its outcome) instead of leaving a live button in the feed. `from` — a card moved down (progress.cjs cardsDown). */
function setTgMsg(root, id, chat, messageId, html = null) {
  const list = read(root)
  const a = list.find((x) => x.id === id)
  if (!a || !Number.isInteger(messageId)) return null
  a.tg = { ...(a.tg ?? {}), msgs: { ...(a.tg?.msgs ?? {}), [String(chat)]: messageId }, ...(html ? { html: String(html).slice(0, 4000) } : {}) }
  write(root, list)
  return a
}
/** 947: a card's message moved down in its chat (resent, the old one deleted) — its record follows it. */
function movedTgMsg(root, chat, from, to) {
  const list = read(root)
  const a = list.find((x) => x.tg?.msgs?.[String(chat)] === from)
  if (!a || !Number.isInteger(to)) return null
  a.tg.msgs[String(chat)] = to
  write(root, list)
  return a.id
}

/** 768-4: the one-time Telegram entry of a request (`{ hash, until }`, telegram-webapp.cjs) — only its sha256, never the token. */
function setEntry(root, id, entry) {
  const list = read(root)
  const a = list.find((x) => x.id === id && !x.doneAt && !x.droppedAt)
  if (!a) return null
  a.tgEntry = entry
  write(root, list)
  return a
}

/** 942: a waiting card's words change with what the node learned (the factory card names the dead bot and who waits) — never doubled.
 * @param {string} root @param {string} id @param {{ text?: string, why?: string | null }} w */
function setWords(root, id, { text, why } = {}) {
  const list = read(root)
  const a = list.find((x) => x.id === id && !x.doneAt && !x.droppedAt)
  if (!a) return null
  if (typeof text === 'string' && text.trim()) a.text = text.trim().slice(0, 400)
  if (why !== undefined) a.why = typeof why === 'string' && why.trim() ? why.trim().slice(0, 300) : null
  write(root, list)
  return a
}

// ── 945-2: ONE CARD AT A TIME ──────────────────────────────────────────────────────────────────────────────────────────────────────
// Roma, 2026-12-10 (fractera.ai, Telegram 140: «почему ты мне кинул три карточки какая из них первая … давай работать по очереди … один
// ответ одна задача с кнопкой»; 239: «будет выдавать по одной карточке соответствии со степенью важности»). Each asker (the main agent with
// the node's own cards, every element's agent) shows its person ONE card: the one they are in (claimed «Проверяю…», given back) keeps
// showing and nothing new comes while it is checked; urgent ones — a build to run, a payment — come at once and the queue is kept; then the
// agent's own card (a question in a live conversation never hides behind an old start card), then the node's own (the first steps, the
// factory, the bots), each in its checklist's order, else by time. A card that waits for another — a bot card for the factory by its
// nature, `after` for a card — is never shown until then. The rest wait, unseen and unsent; a close lets the next one show and go.

/** The node's own cards — put by its code, not by an agent's turn. */
const nodeOwn = (a) => (a?.by ?? 'build') === 'build' && ((typeof a?.check === 'string' && /^(start:|bot:|zone$|factory$)/.test(a.check)) || a?.secret?.kind === 'element-admin')
/** 0 — the person is in it · 1 — urgent (a build, a payment, a question that stops an agent) · 2 — an agent's · 3 — the node's own. */
// 944-7: a terminal question stops its agent whole — urgent
const rankOf = (a) => (a.claimedAt || a.again ? 0 : a.run || a.market || (typeof a.check === 'string' && a.check.startsWith('term:')) ? 1 : nodeOwn(a) ? 3 : 2)
const before = (x, y) => { for (let i = 0; i < x.length; i++) { if (x[i] < y[i]) return -1; if (x[i] > y[i]) return 1 } return 0 }

/** The person's view, per asker: `shown` — the cards on their screens and in Telegram; `waiting` — the rest, in the order they come.
 * @param {string} root @param {{ by?: string | null }} [o] */
function queue(root, { by = null } = {}) {
  const all = cards(root).filter((a) => by == null || (a.by ?? 'build') === by)
  if (!all.length) return { shown: [], waiting: [] }
  const openIds = new Set(open(root).map((a) => a.id))
  let ready = null
  const factoryReady = () => {
    if (ready === null) { try { ready = require('./bot-factory.cjs').state(root).ready === true } catch { ready = false } }
    return ready
  }
  const blocked = (a) => ((typeof a.check === 'string' && a.check.startsWith('bot:')) || a.after === 'factory') ? !factoryReady() : (typeof a.after === 'string' && openIds.has(a.after))
  const place = lists.places(root)
  const key = (a) => { const p = place.get(a.id); return [rankOf(a), p ? p.at : a.at, p ? p.i : 0, a.at] }
  const sorted = [...all].sort((x, y) => before(key(x), key(y)))
  const shown = new Set()
  const askers = [...new Set(sorted.map((a) => a.by ?? 'build'))]
  for (const who of askers) {
    const mine = sorted.filter((a) => (a.by ?? 'build') === who && !blocked(a))
    const inIt = mine.some((a) => rankOf(a) === 0)
    for (const a of mine) if (rankOf(a) <= 1) shown.add(a.id)
    const front = inIt ? null : mine.find((a) => rankOf(a) >= 2)
    if (front) shown.add(front.id)
  }
  return { shown: sorted.filter((a) => shown.has(a.id)), waiting: sorted.filter((a) => !shown.has(a.id)) }
}
/** Is this open card shown now? */
const isShown = (root, a) => queue(root, { by: a?.by ?? 'build' }).shown.some((x) => x.id === a?.id)

/** 945-3: a card put while another shows waits to be sent — `tgWait` until it shows (person-asks-telegram release); false takes the mark
 * off before the send (one send per card). → the card, or null when nothing changed. */
function setTgWait(root, id, on = true) {
  const list = read(root)
  const a = list.find((x) => x.id === id && !x.doneAt && !x.droppedAt)
  if (!a || !!a.tgWait === !!on) return null
  if (on) a.tgWait = true
  else delete a.tgWait
  write(root, list)
  return a
}

/** 945-5: a node chain takes a card it did not put with `checklist` (the step holds the card's id, person-lists attach). */
function setChecklist(root, id, listId) {
  const list = read(root)
  const a = list.find((x) => x.id === id && !x.doneAt && !x.droppedAt)
  if (!a) return null
  a.checklist = listId
  write(root, list)
  return a
}

// 945-3: a close lets the next card show — it goes to Telegram at once; the close itself is the trigger (no timer), and every read of the
// panel and the Pult releases again (a safety net)
function releaseSoon(root) {
  setImmediate(() => {
    try { require('./person-asks-telegram.cjs').release(root).catch(() => {}) } catch { /* no Telegram here */ }
  })
}

/** 768-4: the open request a Telegram token opens, or null. @param {string} root @param {string} token */
function byToken(root, token) {
  const webapp = require('./telegram-webapp.cjs')
  return open(root).find((a) => TELEGRAM_FORM.has(a.secret?.kind) && webapp.tokenOk(a.tgEntry, token)) ?? null
}

/** 881-6: the open payer's window whose Telegram button «Я оплатил — проверить» carries this one-time token (only its sha256 is kept, it
 * dies with the window or after a day), or null. @param {string} root @param {string} token */
function byCheckToken(root, token) {
  const webapp = require('./telegram-webapp.cjs')
  return open(root).find((a) => typeof a.market === 'string' && webapp.tokenOk(a.tgEntry, token)) ?? null
}

/** The secret kinds a Telegram form may take (768-4, 768-6, 778-3); a server's root password — only the window on the computer. */
const TELEGRAM_FORM = new Set(['env', 'openai', 'github', 'element-admin'])

/** The words the main agent gets when the person confirms. */
// 893-3: the asker's words for a claimed card — the card stays «Проверяю…» until the asker's verdict
// 901-5: the files the person attached ride the wake line by absolute path — the asker opens them with its Read tool
const filesLine = (a, root) => Array.isArray(a.files) && a.files.length ? `The person ATTACHED ${a.files.length} file(s) to the answer — open each: ${a.files.map((f) => `${filePath(root, a.id, f.name)} (${f.type}, ${Math.max(1, Math.round(f.size / 1024))} KB)`).join('; ')}. ` : ''
const claimText = (a, root = process.cwd()) => `${a.reply ? `The person ANSWERED your request «${a.text}» (id ${a.id}, asked ${a.at.slice(11, 16)} UTC) in the card's window: «${a.reply}». ` : ''}${filesLine(a, root)}The person says the act is done for your request «${a.text}» (id ${a.id}, asked ${a.at.slice(11, 16)} UTC); the card shows «Проверяю…» and stays open until YOUR verdict. Check the result by its effect, then: done — \`npm run ask-person -- done ${a.id}\` (the card disappears), not done — \`npm run ask-person -- again ${a.id} "<what is wrong, the person's language>"\` (the card shows it). Then go on and tell the person in one line.`
const doneText = (a) => `The person pressed «Готово» on the screen for your request «${a.text}» (asked ${a.at.slice(11, 16)} UTC). Check the result yourself before you rely on it, then go on with the step and tell the person in one line.`

// 938: what GitHub said of the saved key — the login, the write right to the bound repository, the end date
const githubSaid = (g) => g ? `GitHub knows it as ${g.login ?? '?'}${g.repo ? `; ${g.canWrite === true ? 'it may write to' : g.canWrite === false ? 'it may NOT write to' : 'no answer about'} ${g.repo}` : ''}; ${g.expires ? `it ends ${g.expires}` : 'it has no end date'}` : 'GitHub accepted it'
/** 768: the words the asker gets when the person saved its secret — the name and, for a long value, its last four characters only.
 * @param {any} a @param {{ tail?: string | null, restarted?: boolean | null, via?: string, admin?: string | null,
 *   github?: { login: string | null, canWrite: boolean | null, repo: string | null, expires: string | null } | null }} [o] */
const secretDoneText = (a, { tail = null, restarted = null, via = 'window', admin = null, github = null } = {}) => a.secret?.kind === 'github'
  ? `The person saved ${a.secret.element ? `the own GitHub key of «${a.secret.element}»` : "the node's GitHub key"} ${via === 'telegram' ? 'in the Telegram form' : 'in the window'} for your request «${a.text}» (asked ${a.at.slice(11, 16)} UTC)${tail ? `, ends …${tail}` : ''}: ${githubSaid(github)}. Check by its effect (a push or the repository's creation), then go on.`
  : a.secret?.kind === 'element-admin'
  ? (admin === 'skipped'
    ? `The person skipped the admin of the element ${a.secret.element} (${a.secret.role}) for the request «${a.text}»: the role stays the architect's alone; another admin later on the Users tab («Админ элемента»).`
    : `The person named the admin of the element ${a.secret.element} (${a.secret.role}) ${via === 'telegram' ? 'in the Telegram form' : 'in the window'}: ${admin === 'created' ? 'a new account was created with that role' : 'an existing account got the role, its password unchanged'}. The e-mail and the password never reach you.`)
  : a.secret?.kind === 'openai' && a.secret.element
  // 927-2: an element's own OpenAI key — in its key file, the element restarted
  ? `The person saved the OpenAI key of «${a.secret.element}» ${via === 'telegram' ? 'in the Telegram form' : 'in the window'} for your request «${a.text}» (asked ${a.at.slice(11, 16)} UTC)${tail ? `, ends …${tail}` : ''}: OpenAI accepted it in a live check, it lies in that element's key file${restarted ? ', the element restarted' : ''}. The value never reaches you. Tell the person in one line.`
  : a.secret?.kind === 'openai'
  ? `The person saved the node's OpenAI key ${via === 'telegram' ? 'in the Telegram form' : 'in the window'} for your request «${a.text}» (asked ${a.at.slice(11, 16)} UTC)${tail ? `, ends …${tail}` : ''}: OpenAI accepted it in a live check, the core keeps it — voice, translations and the deep memory work again. The value never reaches you. Tell the person in one line; a voice note waiting — transcribe it now.`
  : a.secret?.kind === 'env' && a.secret.for
  // 920-4: the key went into the native's vault, the asker's own cell — nothing restarted, the native reads it at its next call
  ? `The person saved ${a.secret.name} ${via === 'telegram' ? 'in the Telegram form' : 'in the window'} for your request «${a.text}» (asked ${a.at.slice(11, 16)} UTC)${tail ? `, ends …${tail}` : ''}: it lies in the vault of «${a.secret.for}», in your own cell — your next call to it pays with your own key, nothing restarted. The value never reaches you — never ask for it in a chat. Call it once to check, then tell the person in one line.`
  : a.secret?.kind === 'server-root'
  ? `The person typed the root password of ${a.secret.host} in the window for your request «${a.text}» (asked ${a.at.slice(11, 16)} UTC): the launch door opened a visit of a day in their browser — the password was stored nowhere. Check the server's state yourself (the page's «Проверить сервер» with an empty password), then go on and tell the person in one line.`
  : `The person saved ${a.secret?.name} ${via === 'telegram' ? 'in the Telegram form' : 'in the window'} for your request «${a.text}» (asked ${a.at.slice(11, 16)} UTC): it is in your key file (.env.local)${tail ? `, ends …${tail}` : ''}; ${restarted === false ? 'your process did NOT restart — say so, the node restarts it: npm run power' : 'your process restarted and reads it now'}. The value never reaches you — never ask for it in a chat. Check that your job works with it, then go on and tell the person in one line.`

module.exports = { add, asCommand, open, cards, done, drop, claim, again, reply, REPLY_MAX, attach, unattach, filePath, safeName, FILES_MAX, FILE_MAX, nodeChecked, claimText, CHECK_TAG, read, setTg, setTgMsg, movedTgMsg, tgClaim, setEntry, setWords, byToken, byCheckToken, cleanHref, doneText, secretDoneText, file, TELEGRAM_FORM, queue, isShown, nodeOwn, rankOf, setTgWait, setChecklist }
