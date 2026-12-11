// THE NODE SAYS «BUSY» WHILE THE AGENT CANNOT READ (node step 946-2). The report of fractera.ai's main agent (2026-12-10, forwarded by
// Roma 2026-12-11, Telegram 415): the person wrote «Ну и?», «Ну ?», «Что за хрень опять почему не отвечаешь?», «Короче ты завис?» for five
// minutes and saw nothing — the agent was inside one long command, the «thinking» draft had died after its 30 s, the node said nothing.
// A message of the person reaches a busy session only between its tool calls; until then Claude Code keeps it in a queue and writes the
// queue into the session's transcript (measured 2026-12-11 on Claude Code 2.1.341): `{"type":"queue-operation","operation":"enqueue",
// "content":"<channel source=\"plugin:telegram:telegram\" chat_id=… message_id=…>…"}`, then `dequeue` (taken as the next prompt, FIFO, no
// content) or `remove` (absorbed mid-turn, with its content).
// The bridge calls `tick` every few seconds for a live session with a Telegram channel: a message of the person waiting longer than
// WAIT_MS gets ONE line of the node in that chat — who is busy, with what (the progress line's own words), for how long — one per busy
// stretch, whatever the number of «Ну?»; the line vanishes 30 s after the queue is read (the node's service messages, 639). No model.
// 🔒 Never the text of a message, a command or a path: only the progress phrase (its dictionary words) and minutes.
// 🔒 Not for a walled element: its transcript is fe-<id>'s 0600 file — the bridge does not start it there.
'use strict'
const fs = require('node:fs')
const path = require('node:path')

const WAIT_MS = 20_000
const TAIL = 8 * 1024 * 1024
const CHANNEL = 'source="plugin:telegram:telegram"'

const WORDS = {
  ru: {
    main: 'Главный агент', agent: (n) => `Агент «${n}»`, work: 'работает',
    line: (who, what, t) => `⏳ Вижу ваше сообщение. ${who} сейчас занят (${what}) уже ${t} — ответит, как освободится. Это сообщение узла, агент его не писал.`,
    min: (n) => `${n} мин`, sec: (n) => `${n} с`,
  },
  en: {
    main: 'The main agent', agent: (n) => `The agent «${n}»`, work: 'working',
    line: (who, what, t) => `⏳ I see your message. ${who} is busy (${what}) for ${t} — it answers as soon as it is free. This is a message of the node, not of the agent.`,
    min: (n) => `${n} min`, sec: (n) => `${n} s`,
  },
}

const readJson = (f, fb) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return fb } }

/** The transcript of a session: <Claude home>/projects/<cwd, every character but a letter or a digit → «-»>/<conversation>.jsonl. */
function transcriptOf(home, cwd, conversation) {
  if (!home || !cwd || !/^[0-9a-f-]{36}$/.test(String(conversation ?? ''))) return null
  for (const name of [String(cwd).replace(/[^a-zA-Z0-9]/g, '-'), String(cwd).replace(/[:\\/]/g, '-')]) {
    const f = path.join(home, 'projects', name, `${conversation}.jsonl`)
    if (fs.existsSync(f)) return f
  }
  return null
}

const attr = (content, name) => new RegExp(`${name}="([^"]*)"`).exec(String(content ?? ''))?.[1] ?? null
const keyOf = (content) => { const c = attr(content, 'chat_id'); const m = attr(content, 'message_id'); return c && m ? `${c}:${m}` : null }
const keysIn = (text) => [...String(text).matchAll(/chat_id=\\?"(\d+)\\?"[^>]*?message_id=\\?"(\d+)\\?"/g)].map((m) => `${m[1]}:${m[2]}`)

/** A fresh reading state of one transcript. */
const fresh = () => ({ file: null, offset: 0, rest: '', enq: new Map(), read: new Set(), lastAssistant: null })

/** One record into the state. A message is read once its words reach the conversation (a `user` record carrying its chat_id and
 *  message_id) or the queue absorbed it (`remove` with its content). ✗ Counting dequeues FIFO drifted on the real transcript: Claude Code
 *  writes enqueues without content (a local command) and their dequeues — a message is matched by its own ids, never by position. */
function feedRecord(st, r) {
  if (!r || typeof r !== 'object') return
  if (r.type === 'assistant' && r.timestamp) st.lastAssistant = Date.parse(r.timestamp)
  else if (r.type === 'user') for (const k of keysIn(JSON.stringify(r.message ?? ''))) st.read.add(k)
  else if (r.type === 'queue-operation') {
    const k = keyOf(r.content)
    if (!k) return
    if (r.operation === 'remove') st.read.add(k)
    else if (r.operation === 'enqueue' && String(r.content ?? '').includes(CHANNEL) && !st.enq.has(k)) {
      const at = Date.parse(r.timestamp)
      if (Number.isFinite(at)) st.enq.set(k, { at, chat: attr(r.content, 'chat_id'), message: attr(r.content, 'message_id') })
    }
  }
}

/** One raw line: a transcript holds screenshots of megabytes — only the lines that can matter are parsed. */
function feedLine(st, line) {
  if (!line) return
  if (line.includes('"type":"assistant"')) { const t = /"timestamp":"([^"]+)"/.exec(line)?.[1]; if (t) st.lastAssistant = Date.parse(t); return }
  if (!line.includes('message_id=')) return
  try { feedRecord(st, JSON.parse(line)) } catch { /* torn */ }
}

/** Read what the transcript gained since the last look (the first look — its last 8 MB). */
function follow(st, file) {
  if (!file) return st
  if (st.file !== file) Object.assign(st, fresh(), { file })
  let fd = null
  try {
    const size = fs.statSync(file).size
    if (size < st.offset) Object.assign(st, fresh(), { file })
    if (!st.offset && size > TAIL) { st.offset = size - TAIL; st.rest = null }
    if (size === st.offset) return st
    fd = fs.openSync(file, 'r')
    const buf = Buffer.alloc(size - st.offset)
    fs.readSync(fd, buf, 0, buf.length, st.offset)
    st.offset = size
    const parts = (st.rest === null ? '' : st.rest + buf.toString('utf8')).split('\n')
    if (st.rest === null) { parts.length = 0; parts.push(...buf.toString('utf8').split('\n').slice(1)) }
    st.rest = parts.pop() ?? ''
    for (const l of parts) feedLine(st, l)
  } catch { /* unreadable now — the next look */ } finally { if (fd !== null) try { fs.closeSync(fd) } catch { /* closed */ } }
  return st
}

/** The person's Telegram messages still waiting, oldest first: [{ at, chat, message }]. */
const pendingIn = (st) => [...st.enq.entries()].filter(([k]) => !st.read.has(k)).map(([, v]) => v).sort((a, b) => a.at - b.at)
/** The same from parsed records (tests). */
function pendingOf(lines) { const st = fresh(); for (const r of lines) feedRecord(st, r); return pendingIn(st) }
/** When the agent's current action began: the last assistant record. */
function busySince(lines) { const st = fresh(); for (const r of lines) feedRecord(st, r); return st.lastAssistant }

/** The progress line's own words for this chat (data/node/progress/<bot>-<chat>.json), or null. */
function phraseOf(root, bot, chat) {
  const s = readJson(path.join(root, 'data', 'node', 'progress', `${bot}-${chat}.json`), null)
  const l = Array.isArray(s?.lines) ? s.lines[s.lines.length - 1] : null
  return typeof l?.what === 'string' && l.what ? l.what.slice(0, 80) : null
}

function nameOf(root, element) {
  try { return require('../web4-items/name-file.cjs').displayName(element, { root }) || element } catch { return element }
}

/** The line for a chat: who, with what, how long. */
function lineFor({ lang, element, name, what, since, now }) {
  const w = WORDS[lang] ?? WORDS.en
  const who = element === 'build' ? w.main : w.agent(name || element)
  const s = Math.max(1, Math.round((now - since) / 1000))
  return w.line(who, what || w.work, s >= 60 ? w.min(Math.round(s / 60)) : w.sec(s))
}

/**
 * One look. `send(chat, text)` → message id or null; `vanish(chat, id)` — remove it 30 s later.
 * @returns {Promise<'none' | 'waiting' | 'sent' | 'already' | 'cleared' | 'no-bot'>}
 */
async function tick({ root, element, file, now = Date.now(), send, vanish, bot, since = 0, state = fresh(), stopped = false }) {
  const rec = path.join(root, 'data', 'node', 'progress', `busy-${element}.json`)
  const st = follow(state, file)
  // ✗ measured 2026-12-11: «Привет» and «А чего ты не отвечаешь» of 01:33 were queued in a session that a sign-in restarted — never read,
  // they stay unmatched forever; only what this live session queued counts
  const pending = (file ? pendingIn(st) : []).filter((x) => x.at >= since)
  const was = readJson(rec, null)
  if (!pending.length) {
    if (was) {
      try { fs.unlinkSync(rec) } catch { /* gone */ }
      if (was.id && was.chat) await vanish(was.chat, was.id)
      return 'cleared'
    }
    return 'none'
  }
  if (was) return 'already'
  // the account stands (a limit, a refused sign-in): the stop line of the node (stop-line.cjs) says that — never «busy» on top of it
  if (stopped) return 'stopped'
  const first = pending[0]
  if (now - first.at < WAIT_MS) return 'waiting'
  if (!bot || !first.chat || !bot.chats.includes(String(first.chat))) return 'no-bot'
  const from = Math.min(st.lastAssistant ?? first.at, first.at)
  const text = lineFor({ lang: bot.lang, element, name: nameOf(root, element), what: phraseOf(root, bot.service, first.chat), since: from, now })
  fs.mkdirSync(path.dirname(rec), { recursive: true })
  fs.writeFileSync(rec, JSON.stringify({ at: now, chat: String(first.chat), id: null }))
  const id = await send(String(first.chat), text)
  fs.writeFileSync(rec, JSON.stringify({ at: now, chat: String(first.chat), id: id ?? null }))
  return 'sent'
}

/** The bridge's real `send` / `vanish` through the agent's own bot (the node's copy of its token). */
function telegramOf(root, element) {
  const tg = require('../node/person-asks-telegram.cjs')
  const b = tg.bot(root, element)
  if (!b) return null
  const call = async (method, body) => {
    try {
      const r = await fetch(`https://api.telegram.org/bot${b.token}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) })
      return await r.json()
    } catch { return null }
  }
  return {
    bot: { ...b, lang: tg.langOf(root, element) },
    send: async (chat, text) => (await call('sendMessage', { chat_id: chat, text }))?.result?.message_id ?? null, // 639: исчезает — после ответа агента
    vanish: async (chat, id) => {
      const t = setTimeout(() => { void call('deleteMessage', { chat_id: chat, message_id: id }) }, 30_000)
      t.unref?.()
    },
  }
}

module.exports = { tick, pendingOf, busySince, follow, fresh, lineFor, transcriptOf, telegramOf, WAIT_MS, WORDS }
