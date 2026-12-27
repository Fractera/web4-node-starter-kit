'use strict'
// A QUESTION OF CLAUDE CODE ON AN AGENT'S TERMINAL — READ AND ANSWERED LIKE A PERSON WOULD (node step 944-7). Roma, 2026-12-10 (Telegram
// 253, 269, 296): after a change of the Claude account the agent went silent for hours — «печатает» and nothing: its terminal stood on
// Claude Code's own question «This session belongs to another account. Started as A. Logged in as B.» and nobody on the phone could answer
// it. «Значит … функциями должны все это переключить? Как?» — so: the node sees the question on the screen, brings it to the person (or
// uses the answer they gave in the switch form), and presses the very option they chose.
// The session's output is fed to a headless xterm of the same size (@xterm/headless, the web terminal's own engine): Claude Code's renderer
// draws only what changed, so the raw stream cannot tell what stands on the screen now. An option is chosen only by looking: an arrow, a
// look, again while the cursor is elsewhere, Enter only when the cursor stands on the wanted option — measured on Claude Code 2.1.341 at
// 120 and 60 columns (a wrapped option keeps its first line), 2026-12-10; the first arrow may fall before the dialog listens.
let Terminal = null
function terminal() {
  if (!Terminal) ({ Terminal } = require('@xterm/headless'))
  return Terminal
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** A session's headless screen, made at its first output; `cols`/`rows` — the pty's size (the kit spawns 120 × 32). */
function feed(s, data) {
  try {
    if (!s.vt) s.vt = new (terminal())({ cols: s.cols ?? 120, rows: s.rows ?? 32, scrollback: 0, allowProposedApi: true })
    s.vt.write(String(data))
  } catch { /* a screen that cannot be drawn only means the question is not seen */ }
}
/** The terminal window of a person resized the pty — the same size here, or lines would be read in the wrong place. */
function resize(s, cols, rows) {
  s.cols = Number(cols) || s.cols
  s.rows = Number(rows) || s.rows
  try { s.vt?.resize(s.cols, s.rows) } catch { /* the next output draws it */ }
}
/** The lines on the screen now (after everything printed so far is drawn). */
function lines(s) {
  return new Promise((resolve) => {
    if (!s.vt) return resolve([])
    try {
      s.vt.write('', () => {
        const b = s.vt.buffer.active
        const out = []
        for (let i = 0; i < b.length; i++) out.push(b.getLine(i)?.translateToString(true) ?? '')
        resolve(out)
      })
    } catch { resolve([]) }
  })
}

/** The lines as they are drawn by now, at once; null — nothing was drawn yet. The last milliseconds may be missing: asked on a quiet screen. */
function drawn(s) {
  try {
    if (!s.vt) return null
    const b = s.vt.buffer.active
    return Array.from({ length: b.length }, (_, i) => b.getLine(i)?.translateToString(true) ?? '')
  } catch { return null }
}

const END = /\b(enter|return) to confirm\b/i
const MARK = /^\s*[❯›]\s+/
const lastIndex = (l, re) => { for (let i = l.length - 1; i >= 0; i--) if (re.test(l[i])) return i; return -1 }
const emailIn = (line) => /[^\s<>()«»"']+@[^\s<>()«»"']+/.exec(line ?? '')?.[0] ?? null

// 2026-12-27: the person's input line stands at the bottom — «❯ …» with a rule right under it. Claude Code draws it OR a question, never both,
// so while it stands nothing is asked, whatever words of an old question are still on the screen (or in the talk above it). A question has its
// rule ABOVE it and its last line under that rule; an echo of a command («❯ /rate-limit-options») has a blank line before the rule.
const RULE = /^\s*[\u2500\u2501]{20,}\s*$/
const FOOT = /(enter|return) to (confirm|select)|esc to (cancel|exit|go back)/i
function inputStands(l) {
  const rule = lastIndex(l, RULE)
  if (rule < 1 || l.slice(rule + 1).some((x) => FOOT.test(x))) return false
  let i = rule - 1
  while (i > 0 && l[i].trim() && !/^\s*[❯›](\s|$)/.test(l[i])) i -= 1
  return /^\s*[❯›](\s|$)/.test(l[i])
}

/**
 * The options of the question that ends with «enter to confirm»: the lines around the cursor (❯) that start in the same column, up to a blank
 * line. → [{ text, current }]; a wrapped option is its first line (its rest starts with «→» or in lower case).
 */
function optionsOf(l) {
  const end = lastIndex(l, END)
  if (end < 0) return []
  const body = l.slice(0, end)
  const at = lastIndex(body, MARK)
  if (at < 0) return []
  const col = body[at].replace(MARK, (m) => ' '.repeat(m.length)).search(/\S/)
  const same = (x) => x.trim() && (MARK.test(x) || x.search(/\S/) === col)
  let from = at
  while (from > 0 && same(body[from - 1])) from -= 1
  let to = at
  while (to + 1 < body.length && same(body[to + 1])) to += 1
  return body.slice(from, to + 1)
    .map((x) => ({ text: x.replace(MARK, '').trim(), current: MARK.test(x) }))
    .filter((o, i) => i === 0 || o.current || !/^(→|[a-zа-я])/.test(o.text))
}

/** Claude Code's question after a change of account, as it stands on the screen: → { from, to, options } or null. */
function accountQuestion(l) {
  const i = lastIndex(l, /This session belongs to another account/i)
  if (i < 0 || lastIndex(l, END) < i) return null
  const seg = l.slice(i)
  return { from: emailIn(seg.find((x) => /Started as/i.test(x))), to: emailIn(seg.find((x) => /Logged in as/i.test(x))), options: optionsOf(l) }
}
/** Any other question standing on the screen: its words (the lines above the options) and its options; null — none. */
function otherQuestion(l) {
  const options = optionsOf(l)
  if (options.length < 2) return null
  const end = lastIndex(l, END)
  const first = l.slice(0, end).findLastIndex((x) => MARK.test(x) || x.trim() === options[0].text)
  const top = Math.max(0, first - 12)
  // frames of any kind go before the cut (✗ 2026-12-22: 120 «▔» of a dialog's top edge ate the reason of a card)
  const words = l.slice(top, first).map((x) => x.replace(/[\u2500-\u259F]+/g, ' ').trim()).filter(Boolean).slice(-6).join(' ')
  return { words: words.slice(0, 400), options }
}

// The menu Claude Code opens when a message meets a used-up limit (2.1.341, Roma's screen 2026-12-10): 1. Stop and wait for limit to reset ·
// 2. Wait here, then continue automatically at 4pm | shortly · 3. Switch to usage credits · 4. Upgrade your plan. The last two cost money:
// never pressed by the node, never a button on a phone card.
const PAID = /usage credits|upgrade your plan/i
const WAIT = /^(\d+\.\s*)?Wait here, then continue automatically/i
const STOP = /^(\d+\.\s*)?Stop and wait for limit to reset/i
const limitMenu = (q) => !!q && q.options.some((o) => STOP.test(o.text))
// ✗ 2026-12-11 01:33 (Roma 393: «тут опять я пишу просто в никуда»): «Wait here» holds every new message unread until the reset — no turn,
// no refusal, nobody answers. «Stop» returns to the prompt: each message he writes is a turn Claude refuses at once, and the node answers it
const limitWait = (q) => (q.options.some((o) => STOP.test(o.text)) ? STOP : WAIT)

// 1003-3: what Claude Code asks when a long idle conversation is continued (2.1.354, 2026-12-23): «Resume this conversation? This conversation
// has been inactive for 8h 58m and is 403.6k tokens long. Resuming it will use about 4% of your 5-hour usage limit.» · Resume · Start a new
// conversation. The node answers it by how the last turn ended (last-turn.cjs) — ✗ that day a card with these English words went to the person.
const RESUME = /^(\d+\.\s*)?Resume\b/i
const FRESH = /^(\d+\.\s*)?Start a new conversation/i
const resumeQuestion = (q) => !!q && q.options.some((o) => FRESH.test(o.text)) && q.options.some((o) => RESUME.test(o.text))

/**
 * Choose an option by looking: `want` — a regex or the option's exact text. Presses the arrows until the cursor stands on it, then Enter.
 * → { ok: true, text } or { ok: false, reason: 'not-waiting' | 'no-option' | 'cursor' } — nothing is pressed blindly.
 */
async function choose(s, want, { stepMs = 350, tries = 14 } = {}) {
  const hit = (t) => (want instanceof RegExp ? want.test(t) : t === want)
  let seen = false
  for (let n = 0; n < tries; n++) {
    const o = optionsOf(await lines(s))
    if (!o.length) return { ok: false, reason: seen ? 'gone' : 'not-waiting' }
    seen = true
    const t = o.findIndex((x) => hit(x.text))
    const c = o.findIndex((x) => x.current)
    if (t < 0) return { ok: false, reason: 'no-option' }
    if (c === t) {
      try { s.proc.write('\r') } catch { return { ok: false, reason: 'gone' } }
      return { ok: true, text: o[c].text }
    }
    try { s.proc.write(c < t ? '\x1b[B' : '\x1b[A') } catch { return { ok: false, reason: 'gone' } }
    await sleep(stepMs)
  }
  return { ok: false, reason: 'cursor' }
}

/** 981-1 (✗ 2026-12-16 13:37, Roma 1795): a question of Claude Code stands on these lines — the account question or any menu with
 * options. The node's spare Enter is never typed then: in the account question the cursor stands on «Exit Claude Code». */
function questionStands(l) {
  return Boolean(accountQuestion(l) || otherQuestion(l))
}

module.exports = { feed, resize, lines, drawn, inputStands, optionsOf, accountQuestion, otherQuestion, questionStands, limitMenu, limitWait, resumeQuestion, RESUME, FRESH, PAID, choose, END }
