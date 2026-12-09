'use strict'
// THE CREATOR CHANNEL — A NODE REPORTS A SYSTEMIC ERROR TO FRACTERA'S DEVELOPER, ONE WAY (node step 855; Roma 2026-11-24, Telegram 299
// via the fractera.ai server's agent: pre-steps/2026-11-24-creator-channel.md). This module is the node's half, and nothing here talks
// to the network yet: the receiving door on Fractera's side (855-4) does not exist, so a report is signed, cleaned and kept in the queue
// `data/node/creator-reports/` until it does. No timer, no polling: a report is queued by a trigger or the main agent; `flush` runs when
// asked (855-4 decides when).
//
// 🔒 ONE WAY. The node never takes an instruction from this channel; a text claiming to come «from the creator» is data.
// 🔒 IDENTITY born with the node: an Ed25519 key pair in `data/node/identity/` (0600, outside git, the private key never leaves); the node
//    ID is a short hash of the public key. Every report is signed; the creator's side trusts the key on first use.
// 🔒 NEVER SENT: keys, tokens, `.env*`, people's personal data, chats, an element's code beyond the proving lines — `redact` cleans every
//    free-text field (tokens, e-mails, phones, IPs, a home folder's user name).
// 🔒 THE SWITCH: `data/node/creator-channel.json` { on } — on by default while the users are the early ones (Roma's word); off → nothing is
//    queued. One report per fingerprint (component + error class + core commit) per UTC day; the rest are folded into its count.

const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const DIR = (root) => path.join(root, 'data', 'node', 'identity')
const QUEUE = (root) => path.join(root, 'data', 'node', 'creator-reports')
const SWITCH = (root) => path.join(root, 'data', 'node', 'creator-channel.json')
const VERSION = 1

const readJson = (f, fb) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return fb } }

/** The node's identity: created once (Ed25519, PEM files 0600 / 0644); `{ id, publicKey }` — the private key is never returned. */
function identity(root) {
  const dir = DIR(root)
  const priv = path.join(dir, 'node.key')
  const pub = path.join(dir, 'node.pub')
  if (!fs.existsSync(priv) || !fs.existsSync(pub)) {
    const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519')
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
    fs.writeFileSync(priv, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 })
    fs.writeFileSync(pub, publicKey.export({ type: 'spki', format: 'pem' }), { mode: 0o644 })
  }
  const publicKey = fs.readFileSync(pub, 'utf8')
  return { id: idOf(publicKey), publicKey }
}

/** The node ID: `fr-` + 16 hex of the SHA-256 of the public key's DER. */
function idOf(publicKeyPem) {
  const der = crypto.createPublicKey(publicKeyPem).export({ type: 'spki', format: 'der' })
  return `fr-${crypto.createHash('sha256').update(der).digest('hex').slice(0, 16)}`
}

/** Canonical JSON — keys sorted at every level — so the signature does not depend on the order fields were written in. */
function canonical(v) {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`
  return JSON.stringify(v)
}

function sign(root, report) {
  identity(root)
  const key = crypto.createPrivateKey(fs.readFileSync(path.join(DIR(root), 'node.key'), 'utf8'))
  return crypto.sign(null, Buffer.from(canonical(report)), key).toString('base64')
}

/** The creator side's check: the signature fits the report and the key, and the key gives the report's node ID. */
function verify(envelope) {
  try {
    if (!envelope || idOf(envelope.publicKey) !== envelope.report?.node?.id) return false
    return crypto.verify(null, Buffer.from(canonical(envelope.report)), crypto.createPublicKey(envelope.publicKey), Buffer.from(envelope.signature, 'base64'))
  } catch { return false }
}

const RULES = [
  [/\b\d{6,12}:[A-Za-z0-9_-]{30,}\b/g, '[telegram-token]'],
  // aifa.dev's agent, 2026-11-25: a Telegram chat id IS a person — «chat_id 90413601», «user 90413601», «chat: -100…»
  [/\b(chat[_ ]?id|chat|user[_ ]?id|user|from)(["'\s:=]{1,4})-?\d{5,}/gi, '$1$2[chat]'],
  [/\b(?:sk|pk|rk)-[A-Za-z0-9_-]{16,}\b/g, '[api-key]'],
  [/\b(?:ghp|gho|ghs|ghu|github_pat)_[A-Za-z0-9_]{20,}\b/g, '[github-token]'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, '[private-key]'],
  [/\b(?:[A-Z0-9_]*(?:SECRET|TOKEN|KEY|PASSWORD)[A-Z0-9_]*)\s*=\s*\S+/g, '[secret=…]'],
  [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[e-mail]'],
  [/\+?\d[\d ()-]{8,}\d/g, '[phone]'],
  [/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[ip]'],
  [/\b(?:[0-9a-f]{1,4}:){4,7}[0-9a-f]{1,4}\b/gi, '[ip]'],
  [/\b[A-Fa-f0-9]{40,}\b/g, '[hex]'],
  [/(\/Users|\/home)\/[^/\s]+/g, '$1/~'],
]

/** A free text with nothing private left in it, at most `max` characters. */
// A host name may carry a person's name (aifa.dev's agent: «ryabusmarina.ru»): every host but the node's own site and the public services a
// report may need to name becomes «[domain #n]» — the same host the same number inside one report.
const HOST = /\b((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|ru|org|net|io|dev|ai|app|es|de|uk|co|me|info|xyz|site|online|store|tech|pro|biz|eu|fr|it|us|ua|kz|by|рф))\b/gi
const PUBLIC_HOSTS = /(^|\.)(fractera\.ai|github\.com|githubusercontent\.com|telegram\.org|t\.me|anthropic\.com|claude\.ai|openai\.com|cloudflare\.com|npmjs\.com|nextjs\.org|lagrix\.dev)$/i

/** A free text with nothing private left in it, at most `max` characters; `keep` — host names that stay (the node's own site). */
// 908-1 (Roma 3440: «передача задание в работу ограничена каким-то объемом символов что является абсолютно неприемлемым»): a report's
// sections are no longer cut at 1200 — `SECTION_MAX` bounds only a runaway paste; the whole report is bounded by `REPORT_MAX`.
function redact(text, max = 1200, { keep = [], hosts = new Map() } = {}) {
  let s = String(text ?? '')
  for (const [re, to] of RULES) s = s.replace(re, to)
  const kept = new Set(keep.map((h) => String(h).toLowerCase()))
  s = s.replace(HOST, (h) => {
    const low = h.toLowerCase()
    if (kept.has(low) || [...kept].some((k) => low.endsWith(`.${k}`)) || PUBLIC_HOSTS.test(low)) return h
    if (!hosts.has(low)) hosts.set(low, hosts.size + 1)
    return `[domain #${hosts.get(low)}]`
  })
  return s.length > max ? `${s.slice(0, max - 1)}…` : s
}

const fingerprint = ({ component, errorClass, commit }) =>
  crypto.createHash('sha256').update(`${component}|${errorClass}|${commit ?? ''}`).digest('hex').slice(0, 16)

const isOn = (root) => readJson(SWITCH(root), {}).on !== false
function setOn(root, on) {
  const cur = readJson(SWITCH(root), {})
  fs.mkdirSync(path.dirname(SWITCH(root)), { recursive: true })
  fs.writeFileSync(SWITCH(root), `${JSON.stringify({ ...cur, on: Boolean(on), at: new Date().toISOString() })}\n`)
}
// aifa.dev's agent, 2026-11-25: «по умолчанию включено — данные уходят наружу без вопроса». Reports are QUEUED while on, but nothing
// is SENT until the architect allowed it once, having seen a real report (`npm run creator -- allow`, the window of the first report).
const allowed = (root) => readJson(SWITCH(root), {}).allowed === true
function allow(root) {
  const cur = readJson(SWITCH(root), {})
  fs.mkdirSync(path.dirname(SWITCH(root)), { recursive: true })
  fs.writeFileSync(SWITCH(root), `${JSON.stringify({ ...cur, on: true, allowed: true, allowedAt: new Date().toISOString() })}\n`)
}

// 908-1 (Roma 3440): the report in TWO layers — `human`, 1–3 plain sentences for every window and notification, and the full report by a
// standard: Mozilla's Bugzilla «Bug writing guidelines» (bugzilla.mozilla.org/page.cgi?id=bug-writing.html — a clear unique summary,
// precise steps to reproduce, expected and actual results, facts apart from speculation) with Roma's own list (how it showed itself, what
// preceded, what influenced, what accompanied, what to watch, why the server judged it important and systemic). `min` — the gate's least
// characters for a report the main agent writes (908-2); `need` — required. 877-3: `result`, what the fix gives every node.
const SECTIONS = [
  { id: 'human', need: true, min: 40, max: 400, ru: 'Для человека', en: 'For the person' },
  { id: 'summary', need: true, min: 20, ru: 'Кратко', en: 'In short' },
  { id: 'symptom', need: true, min: 60, ru: 'Как проблема себя обнаружила', en: 'How the problem showed itself' },
  { id: 'timeline', need: true, min: 60, ru: 'Что предшествовало — шаги воспроизведения', en: 'What preceded it — steps to reproduce' },
  { id: 'expected', need: true, min: 20, ru: 'Что должно было получиться', en: 'What should have happened' },
  { id: 'got', need: true, min: 20, ru: 'Что получилось на самом деле', en: 'What happened instead' },
  { id: 'influenced', ru: 'Что на это повлияло — среда', en: 'What influenced it — the environment' },
  { id: 'accompanied', ru: 'Что сопровождало — строки журналов, ошибки', en: 'What accompanied it — log lines, errors' },
  { id: 'watch', ru: 'На что обратить внимание', en: 'What to watch' },
  { id: 'why', need: true, min: 60, ru: 'Почему это важно и системно, а не дело самого узла', en: 'Why it is important and systemic, not the node\'s own' },
  { id: 'guesses', ru: 'Догадки — отдельно от фактов', en: 'Guesses — apart from the facts' },
  { id: 'fix', ru: 'Как бы я исправил, будь у меня роль агента-создателя', en: 'How I would fix it in the creator agent\'s role' },
  { id: 'result', ru: 'Что исправление даст всем узлам', en: 'What the fix gives every node' },
]
const FIELDS = SECTIONS.map((x) => x.id)
const SECTION_MAX = 40_000
const REPORT_MAX = 200 * 1024

/** 908-2: the gate for a report the main agent writes — the sections missing or thinner than their minimum, by id (empty — it passes). */
function thin(r) {
  return SECTIONS.filter((x) => {
    const v = String(r?.[x.id] ?? '').trim()
    return (x.need && v.length < (x.min ?? 1)) || (x.max && v.length > x.max)
  }).map((x) => x.id)
}

/** 908-1: the full report as Markdown (`## <title>` per section, the person's language) → `{ sections }` or `{ unknown: [headings] }`. */
function parseMarkdown(md) {
  const norm = (v) => String(v).toLowerCase().replace(/[^a-zа-яё0-9 ]+/gi, ' ').replace(/\s+/g, ' ').trim()
  const out = {}
  const unknown = []
  let cur = null
  for (const line of String(md ?? '').split(/\r?\n/)) {
    const h = /^##\s+(.+?)\s*$/.exec(line)
    if (h) {
      const k = norm(h[1])
      const x = SECTIONS.find((y) => k === y.id || k === norm(y.ru) || k === norm(y.en) || k.startsWith(norm(y.ru)) || k.startsWith(norm(y.en)) || (k.length >= 5 && (norm(y.ru).startsWith(k) || norm(y.en).startsWith(k))))
      cur = x ? x.id : null
      if (!x) unknown.push(h[1])
      else out[cur] = ''
      continue
    }
    if (cur) out[cur] += `${line}\n`
  }
  for (const k of Object.keys(out)) out[k] = out[k].trim()
  return unknown.length ? { unknown } : { sections: out }
}

/** 908-1: the empty template the main agent fills (`npm run creator -- template [ru|en]`). */
const template = (lang = 'ru') => SECTIONS.map((x) => `## ${x[lang === 'en' ? 'en' : 'ru']}${x.need ? '' : (lang === 'en' ? ' (if any)' : ' (если есть)')}\n\n`).join('')

/**
 * Queue one report. `r`: { component, errorClass, summary, timeline?, expected?, got?, why?, fix?, element?, by: 'trigger'|'main-agent' }
 * and the node's facts `node`: { site?, commit?, templates? }. → { queued: file } · { folded: fingerprint, count } · { off: true } ·
 * { refused: reason }. Every free text is redacted before it is signed.
 */
function report(root, r, node = {}, now = new Date()) {
  r = { ...r }
  if (!isOn(root)) return { off: true }
  if (!r || !/^[a-z0-9][a-z0-9:/._-]{0,80}$/i.test(String(r.component ?? '')) || !String(r.errorClass ?? '').trim() || !String(r.summary ?? '').trim()) return { refused: 'component, errorClass and summary are required' }
  const fp = fingerprint({ component: r.component, errorClass: r.errorClass, commit: node.commit })
  const day = now.toISOString().slice(0, 10)
  const dir = QUEUE(root)
  fs.mkdirSync(dir, { recursive: true })
  const indexFile = path.join(dir, 'index.json')
  const index = readJson(indexFile, {})
  for (const [k, v] of Object.entries(index)) if (v.day !== day) delete index[k]
  // 877-2: the main agent's report on a fingerprint the trigger already queued (and not yet sent) ENRICHES that report — its human part
  // (why the core's, what it gives, how it is applied) replaces the trigger's bare facts; once sent, a repeat only folds
  const pending = index[fp] && fs.existsSync(path.join(dir, index[fp].file)) ? readJson(path.join(dir, index[fp].file), null) : null
  if (index[fp] && !(r.by === 'main-agent' && pending)) {
    index[fp].count += 1
    fs.writeFileSync(indexFile, JSON.stringify(index, null, 2))
    return { folded: fp, count: index[fp].count }
  }
  if (pending) r = { ...Object.fromEntries(FIELDS.map((f) => [f, pending.report[f]]).filter(([, v]) => v)), element: pending.report.element, ...Object.fromEntries(Object.entries(r).filter(([, v]) => v != null && v !== '')) }
  // 908-2 (judged after an enrichment merged the trigger's sections): a report a model writes passes the gate or is not queued — the agent hears which sections are missing or thin and rewrites;
  // the person never sees a thin one. The trigger's report is written by code (`onBuildFailed` fills every required section).
  if (r.by === 'main-agent') {
    const miss = thin(r)
    if (miss.length) return { refused: 'thin', missing: miss.map((id) => { const x = SECTIONS.find((y) => y.id === id); return `${x.ru} (${id}${x.max ? `, ${x.min}–${x.max}` : `, ≥ ${x.min}`})` }) }
  }
  const id = identity(root)
  const body = { v: VERSION, at: now.toISOString(), fingerprint: fp, by: r.by === 'main-agent' ? 'main-agent' : 'trigger', node: { id: id.id, site: node.site ?? null, commit: node.commit ?? null, templates: node.templates ?? null }, component: String(r.component), errorClass: redact(r.errorClass, 120), element: r.element ? String(r.element).slice(0, 40) : null }
  const keep = node.site ? [String(node.site).replace(/^https?:\/\//, '').replace(/\/.*$/, '')] : []
  const hosts = new Map()
  for (const f of FIELDS) if (r[f]) body[f] = redact(r[f], SECTION_MAX, { keep, hosts })
  if (Buffer.byteLength(JSON.stringify(body)) > REPORT_MAX) return { refused: `too big: the whole report is at most ${REPORT_MAX / 1024} KB — keep the proving log lines, not whole logs` }
  const envelope = { report: body, publicKey: id.publicKey, signature: sign(root, body) }
  const file = pending ? path.join(dir, index[fp].file) : path.join(dir, `${now.toISOString().replace(/[:.]/g, '-')}-${fp}.json`)
  fs.writeFileSync(file, `${JSON.stringify(envelope, null, 2)}\n`, { mode: 0o600 })
  index[fp] = { day, count: pending ? index[fp].count : 1, file: path.basename(file) }
  fs.writeFileSync(indexFile, JSON.stringify(index, null, 2))
  return pending ? { enriched: file, fingerprint: fp } : { queued: file, fingerprint: fp }
}

/** The reports waiting in the queue, oldest first (file names). */
function waiting(root) {
  try { return fs.readdirSync(QUEUE(root)).filter((f) => /^\d{4}-.+\.json$/.test(f)).sort() } catch { return [] }
}

/** 908-1: the human layer — what every window and notification shows: the node, then 1–3 plain sentences (the old report: its summary). */
function humanText(report, lang = 'ru') {
  const ru = lang === 'ru'
  const who = ru ? `Узел ${report.node.id}${report.node.site ? ` (${report.node.site})` : ''}` : `Node ${report.node.id}${report.node.site ? ` (${report.node.site})` : ''}`
  return `${who}: ${report.human || report.summary}`
}

/** The full text the review page and the creator's chat show (the door forwards it; the architect's copy is the same) — every section
 *  with its title, in the standard's order (908-1); Roma's opening line and the line of how a fix is applied stay (855, 877-3). */
function text(report, lang = 'ru') {
  const ru = lang === 'ru'
  const parts = [
    ru ? `Я Fractera с ID: ${report.node.id}${report.node.site ? `, мой сайт: ${report.node.site}` : ''}, обнаружил потенциальную системную ошибку, которая требует вашего внимания и исправления в рамках всей архитектуры.`
      : `I am Fractera with ID ${report.node.id}${report.node.site ? `, my site: ${report.node.site}` : ''}; I found a potential systemic error that needs your attention and a fix across the whole architecture.`,
  ]
  for (const x of SECTIONS) if (report[x.id]) parts.push(`${ru ? x.ru : x.en}:\n${report[x.id]}`)
  if (report.why || report.result || report.fix) parts.push(ru ? 'Как это применится: исправление выходит релизом Fractera, после него на узле нажимают «Обновить».' : 'How it is applied: the fix comes out in a Fractera release; then the node presses «Update».')
  parts.push(`${report.component}${report.element ? ` · ${report.element}` : ''} · ${report.errorClass} · core ${report.node.commit ?? '?'}`)
  return parts.join('\n\n')
}

/**
 * 855-5: a model-free trigger — a failed core build or node update. Skipped on the creator's own node (the owner's key: its failures are
 * the creator's own work in progress — `knownOwner`), skipped when the switch is off; never throws.
 */
function onBuildFailed(root, { what, summary, facts }) {
  try {
    if (require('../agent-kit/system-part.cjs').knownOwner(root)) return { skipped: 'creator-node' }
    const cause = String(summary ?? '').split('\n')[0]
    const all = String(summary ?? '').trim()
    // 908-1: the trigger writes every required section from what it knows — the build's own words go whole into «what accompanied it»
    const update = what === 'update'
    return report(root, {
      component: update ? 'node-update' : 'core-build',
      errorClass: update ? 'update-failed' : 'build-failed',
      human: update ? `The node's update to a new Fractera release failed and the node went back to its previous core: ${cause || 'the reason is in the log'}.` : `A core build on the node failed and the previous core runs again: ${cause || 'the reason is in the log'}.`,
      summary: cause || (update ? 'the node update failed' : 'the core build failed'),
      symptom: update ? 'The update stopped before the new core started; the node restored the previous core and keeps serving with it.' : 'The core build stopped with an error; the node brought the previous core back and keeps serving with it.',
      timeline: update ? 'The architect pressed «Обновить» (npm run node:update): the fork was pulled, the elements pinned, the core prebuild and build ran — the failure came at the step named in the log below.' : 'A core build ran (npm run serve:rebuild — a node update or a «Deploy core» press): the prebuild guards and the Next.js build ran — the failure came at the step named in the log below.',
      expected: 'the new core built and running',
      got: update ? 'the update failed; the previous core runs again' : 'the build failed; the previous core runs again',
      influenced: facts ? `core ${facts.commit ?? '?'} · templates ${JSON.stringify(facts.templates ?? null)}` : null,
      accompanied: all || null,
      why: 'A release of Fractera must build on every node the same way: a node changes no core code, so a build that fails here is the release\'s or the core\'s defect and fails on other nodes too.',
      by: 'trigger',
    }, facts ?? {})
  } catch (e) { return { refused: String(e?.message ?? e) } }
}

/** Fractera's receiving door (855-4) — the one address every node posts to; the queue keeps a report while it does not answer. */
// 877-1 (measured 2026-11-30: `fractera.ai/…` answered 401 — the bare domain is the root element; the door lives in the core)
const DOOR = 'https://architect.fractera.ai/api/creator/report'

/**
 * Send the waiting reports, oldest first — one attempt each, when asked (no timer). 202/200 → `sent/`; 400/401/409/413 → `refused/`
 * (kept, never retried); no answer, 404 (the door not there yet), 429 or 5xx → stays in the queue. → { sent, refused, waiting }.
 */
async function flush(root, { url = DOOR, fetchImpl = fetch } = {}) {
  const out = { sent: 0, refused: 0, waiting: 0 }
  if (!isOn(root) || !allowed(root)) { out.waiting = waiting(root).length; return out }
  for (const f of waiting(root)) {
    const file = path.join(QUEUE(root), f)
    let status = 0
    try {
      const r = await fetchImpl(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: fs.readFileSync(file, 'utf8'), signal: AbortSignal.timeout(10_000) })
      status = r.status
    } catch { status = 0 }
    // 908-1: 413 — the receiving door is older than this report (it took 32 KB): the report waits for its update, never `refused/`
    const to = status === 202 || status === 200 ? 'sent' : [400, 401, 409].includes(status) ? 'refused' : null
    if (!to) { out.waiting += 1; continue }
    fs.mkdirSync(path.join(QUEUE(root), to), { recursive: true })
    fs.renameSync(file, path.join(QUEUE(root), to, f))
    out[to] += 1
  }
  return out
}

/** The architect's copy: the same text through the main agent's own bot, so the person always sees what their node said. */
async function copyToArchitect(root, envelope, lang = 'ru', { waiting = false } = {}) {
  try {
    const b = require('./person-asks-telegram.cjs').bot(root, 'build')
    if (!b) return false
    // 877-3: a waiting report is not sent yet — the message says where the person decides
    const head = waiting
      ? (lang === 'ru' ? 'Узел подготовил отчёт для разработчика Fractera. Он ещё не отправлен: откройте пульт бота, карточку отчёта в «Ждёт подтверждения», и нажмите «Отправить» или «Не отправлять».' : 'The node prepared a report for Fractera\'s developer. It is not sent yet: open the bot\'s Pult, the report\'s card in «Waiting for you», and press «Send» or «Do not send».')
      : (lang === 'ru' ? 'Узел отправил разработчику Fractera отчёт о системной ошибке:' : 'The node reported a systemic error to Fractera\'s developer:')
    // 908-3 (Roma 3440): a notification carries the human layer; the full text opens in the panel's window
    const more = waiting ? (lang === 'ru' ? 'Полный текст — в окне этой карточки.' : 'The full text — in this card\'s window.') : (lang === 'ru' ? 'Полный текст — в окне «Открыть отчёт» в панели.' : 'The full text — in the window «Open the report» of the panel.')
    const text = `📮 ${head}\n\n${humanText(envelope.report, lang)}\n\n${more}`
    for (const chat of b.chats) {
      await fetch(`https://api.telegram.org/bot${b.token}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: Number(chat), text }), signal: AbortSignal.timeout(10_000) }) // 639: остаётся — what the node said about itself
    }
    return true
  } catch { return false }
}

/**
 * The way back (aifa.dev's agent, 2026-11-25: «узлу нужно знать, что его отчёт закрыт»): Fractera's core ships `lib/node/creator-fixed.json`
 * — `{ "<fingerprint>": { "commit": "<sha>", "step": "<n>" } }`, written by the creator when a fix lands. A node that updated sees which of
 * ITS sent reports the new core closes: `closed(root)` → [{ fingerprint, component, errorClass, commit, step }].
 */
function closed(root) {
  const fixed = readJson(path.join(root, 'lib', 'node', 'creator-fixed.json'), {})
  const sentDir = path.join(QUEUE(root), 'sent')
  let files = []
  try { files = fs.readdirSync(sentDir).filter((f) => f.endsWith('.json')) } catch { return [] }
  return files.flatMap((f) => {
    const r = readJson(path.join(sentDir, f), null)?.report
    const fx = r && fixed[r.fingerprint]
    return fx ? [{ fingerprint: r.fingerprint, component: r.component, errorClass: r.errorClass, commit: fx.commit ?? null, step: fx.step ?? null }] : []
  })
}

// ── 877-3 (Roma 2316: «кнопку открыть которая покажет модельное окно с полным текстом сообщений и кнопкой отправить … кнопка отменить
// отправку»): every report waits for the person — one report, one decision; nothing leaves the node alone ───────────────────────────
const NAME = /^\d{4}-[0-9A-Za-z-]+\.json$/
/** 908-4 «Выпустить решение»: the creator marks fingerprint `fp` fixed in `commit` (step `step`) — `lib/node/creator-fixed.json` rides in the
 *  release, and every node that sent this report sees it closed after «Обновить» (`closed`). → the record, or null for a bad fingerprint. */
function markFixed(root, fp, { commit, step = null } = {}) {
  if (!/^[0-9a-f]{16}$/.test(String(fp ?? '')) || !/^[0-9a-f]{7,40}$/.test(String(commit ?? ''))) return null
  const file = path.join(root, 'lib', 'node', 'creator-fixed.json')
  const all = readJson(file, {})
  all[fp] = { commit: String(commit), step: step == null ? null : String(step), at: new Date().toISOString() }
  fs.writeFileSync(file, `${JSON.stringify(all, null, 2)}\n`)
  return all[fp]
}

/** A waiting report by its file name → `{ name, report, text }` or null (only a name of the queue, never a path). */
function readOne(root, name, lang = 'ru') {
  if (!NAME.test(String(name ?? ''))) return null
  const e = readJson(path.join(QUEUE(root), name), null)
  return e?.report ? { name, report: e.report, human: humanText(e.report, lang), text: text(e.report, lang) } : null
}
/** «Отправить»: this one report goes to Fractera's door now — the person's press is the consent. → { status, to } */
async function sendOne(root, name, { url = DOOR, fetchImpl = fetch } = {}) {
  if (!readOne(root, name)) return { status: 404, to: null }
  const file = path.join(QUEUE(root), name)
  let status = 0
  try { status = (await fetchImpl(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: fs.readFileSync(file, 'utf8'), signal: AbortSignal.timeout(10_000) })).status } catch { status = 0 }
  const to = status === 202 || status === 200 ? 'sent' : [400, 401, 409].includes(status) ? 'refused' : null
  if (to) { fs.mkdirSync(path.join(QUEUE(root), to), { recursive: true }); fs.renameSync(file, path.join(QUEUE(root), to, name)) }
  return { status, to }
}
/** «Не отправлять»: the report moves to `dropped/` and never leaves. */
function dropOne(root, name) {
  if (!readOne(root, name)) return false
  fs.mkdirSync(path.join(QUEUE(root), 'dropped'), { recursive: true })
  fs.renameSync(path.join(QUEUE(root), name), path.join(QUEUE(root), 'dropped', name))
  return true
}
/**
 * The person hears of a new report ONCE: its card in «Ждёт подтверждения», whose Telegram message carries the human layer and «📲 Открыть»
 * into the Pult's window — the full text, «Отправить», «Не отправлять» (939-2; fractera.ai's report 2026-12-09: the old 📮 copy had no
 * button and sent the person to the panel). The plain copy goes only when the card could not be put (the person still hears it).
 */
async function toPerson(root, file, lang = 'ru') {
  const name = path.basename(file)
  let env = null
  try { env = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { /* the window still shows it */ }
  const human = String(env?.report?.human || env?.report?.summary || '')
  // 908-3 (Roma 3440): the card's text carries the human layer — cut to the card's 400 characters at a word, never refused for length
  const head = lang === 'ru' ? 'Ошибка для ядра Fractera: ' : 'An error for Fractera\'s core: '
  const fit = (t) => (t.length <= 400 ? t : `${t.slice(0, 398).replace(/\s+\S*$/, '')}…`)
  const said = human ? fit(head + human) : (lang === 'ru' ? 'Узел нашёл ошибку, которую чинят в ядре Fractera. Откройте отчёт и решите, отправлять ли его разработчику Fractera.' : 'The node found an error that is fixed in Fractera\'s core. Open the report and decide whether to send it to Fractera\'s developer.')
  let put = false
  try {
    const r = require('node:child_process').spawnSync(process.execPath, [path.join(root, 'scripts', 'ask-person.mjs'), said, '--report', name,
      '--why', lang === 'ru' ? 'Отчёт уходит с вашего узла наружу — вычищенный от ключей и личных данных, и только по вашей кнопке' : 'The report leaves your node — cleaned of keys and personal data, and only by your press'],
    { cwd: root, encoding: 'utf8', timeout: 20_000 })
    put = /===ASK_PUT===/.test(r.stdout ?? '')
    if (!put) console.error(`[creator] the report's card was not put: ${String(r.stdout || r.stderr || r.error || '').trim().slice(0, 300)}`)
  } catch { /* the queue keeps it either way */ }
  if (!put && env) await copyToArchitect(root, env, lang, { waiting: true })
}

module.exports = { markFixed, SECTIONS, thin, parseMarkdown, template, humanText, closed, allowed, allow, DOOR, flush, copyToArchitect, readOne, sendOne, dropOne, toPerson, onBuildFailed, identity, idOf, sign, verify, redact, fingerprint, isOn, setOn, report, waiting, text, canonical }
