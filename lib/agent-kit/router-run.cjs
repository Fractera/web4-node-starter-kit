// THE ROUTERS' ONE START (node step 993-5; Roma, 2026-12-20, Telegram 3272: «я должен понимать что первый этап закрыт и ты готов её
// протестировать на Рома два»; 3271 — the router runs with no skills and no tools). Every call of a router and of the engine's packs — the
// benches (scripts/router-bench.mjs, scripts/engine-bench.mjs) and the element's live hook (lib/agent-kit/route-hook.cjs) — starts here, so
// what a bench proved is what the person gets:
//   · a headless `claude -p` that carries ONLY its pack (lib/instructions/element-v2/<pack>.md) as its whole system prompt;
//   · BARE — no tools, no MCP, no skills, no session kept (the lock below: `bareOk` refuses arguments without them);
//   · an empty folder of this very process as its place, so no CLAUDE.md is ever found, nobody's own nor one that was laid there.
// THE TWO ROUTERS (core step 1011-14; Roma, 2026-12-25, Telegram 4458: «с обычной и небольшой инструкции и просто её спросить это сообщение»; 4466: «новый умный маршрутизатор»):
//   · `quick` — one letter and one line for the person, in the first second or two; it reads nothing but the message, the open matters and the last lines;
//   · its letter L (core step 1015; Roma, 2026-12-26, Telegram 4748: «в том числе из общего чата в ответе на вопрос: кто-нибудь писал сегодня про инвестиции?») — a question to the person's own letters: the element asks the node's mail itself (route-hook.cjs);
//   · `ask` — not a router: an ordinary question, as people ask any AI, is answered by a bare head that knows nothing of the HQ (Roma, 4476: «без каких-либо инструкций лёгкую и быструю»);
//   · `route` — the thinking one: splits a message of several meanings, retells, dates. Only the letters M and S wake it. THE LADDER — a decision with `sure: false` (or none) goes
//     once to Opus on the same input, and that decision is final (Roma 3239, 3241).
// 🔒 A HEAD ANSWERS IN TEXT: one line of JSON by the form that stands in its instruction, never the form as a tool. ✗ 25 December, his 4448 «22 секунды и даже 10 секунд это … катастрофа»: with the form as a
// tool the planner thought for 2–7 s before every answer; the same pack and form in text gave the same decisions in 2–3 s. No switch stops the thinking (env, `--thinking disabled`, the setting: measured) — only a
// short task does. An answer that is not in the form is asked for once more through the tool.
// 🔒 THE WORDS GO IN BY THE PROGRAM'S OWN INPUT, never among its arguments (core step 1015): a command line is read by every process of the computer (`ps`), on a server by every element behind its wall, and
// here it held a person's message or a whole letter for as long as the head thought. No function below that builds arguments is given the words, so none can put them there.
// The account is the caller's environment: the element's face session runs on its own Claude home when it has one, and its hook passes
// that environment on unchanged. 🔒 Nothing is executed here: the decision is only returned.
const { spawn } = require('node:child_process')
const { createHash } = require('node:crypto')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const ROOT = path.join(__dirname, '..', '..')
const PACK_DIR = path.join(ROOT, 'lib', 'instructions', 'element-v2')
// 🔒 What makes the router bare. A start without any of these is refused (`bareOk`), whatever called it.
const BARE = ['--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence']
/** Nothing but the question goes out: without these the program closes for most of a second more. */
const QUIET = { CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1', DISABLE_TELEMETRY: '1', DISABLE_ERROR_REPORTING: '1', DISABLE_AUTOUPDATER: '1' }
const STREAM = ['--output-format', 'stream-json', '--verbose']
const FORM = 'Reply at once with the form alone: one line of JSON, nothing before it and nothing after it, a field nobody gave you left out. The form, as a JSON schema:'

let own = null
/** The folder of this process alone, gone with it: the empty place the heads run in, and the packs as they are given to them. */
function ownDir() {
  if (own && fs.existsSync(own)) return own
  if (!own) process.on('exit', () => { try { fs.rmSync(own, { recursive: true, force: true }) } catch { /* the system clears it */ } })
  own = fs.mkdtempSync(path.join(os.tmpdir(), 'fractera-router-'))
  return own
}
const empty = () => { const d = path.join(ownDir(), 'empty'); fs.mkdirSync(d, { recursive: true }); return d }

const readPack = (dir, name) => fs.readFileSync(path.join(dir, name), 'utf8')
const formOf = (pack, packDir = PACK_DIR) => JSON.parse(readPack(packDir, `${pack}.schema.json`))
/** The pack with its form, as one text. */
function packText(pack, packDir = PACK_DIR) { return `${readPack(packDir, `${pack}.md`).trim()}\n\n${FORM}\n${JSON.stringify(formOf(pack, packDir))}\n` }
function packFile(pack, packDir) {
  const text = packText(pack, packDir), file = path.join(ownDir(), `${pack}-${createHash('sha256').update(text).digest('hex').slice(0, 12)}.md`)
  if (!fs.existsSync(file)) fs.writeFileSync(file, text)
  return file
}

/** The arguments of one call, without its words. `pack` — whose text and form: the router's, the listener's of a matter's own chat (993-10 item 11), the engine's (decide-run.cjs). `form` — how it answers: `text`, or `tool` for the second try. */
function argsOf(model, effort, { packDir = PACK_DIR, pack = 'router', form = 'text' } = {}) {
  const head = ['-p', '--model', model, '--effort', effort]
  return form === 'tool' ? [...head, '--system-prompt-file', path.join(packDir, `${pack}.md`), ...BARE, ...STREAM, '--json-schema', readPack(packDir, `${pack}.schema.json`)] : [...head, '--system-prompt-file', packFile(pack, packDir), ...BARE, ...STREAM]
}

/** The lock of 3271: the router's arguments hold every bare flag, `--tools` with an empty list. */
function bareOk(args) {
  const i = args.indexOf('--tools')
  return i >= 0 && args[i + 1] === '' && ['--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence'].every((f) => args.includes(f)) && args.includes('--system-prompt-file')
}

/** What the router reads: the message, the time now, the last lines of the HQ's chat, the candidates code found in the tree by meaning and
 *  by words (with their place), and the memory's facts about the people and places named. */
function inputText({ message, now, recent = [], cands = [], memory = [] }) {
  return [
    `Message: «${message}»`,
    `Time now: ${now}`,
    'Last lines of this chat:',
    ...(recent.length ? recent.map((l) => `- ${l}`) : ['- (none)']),
    'Candidate matters:',
    ...(cands.length ? cands.map((m) => `- ${m.id} · ${m.place ? `${m.place} › ` : ''}«${m.title}»${m.state ? ` · ${m.state}` : ''}${m.next ? ` · next: ${m.next}` : ''}`) : ['- (none)']),
    ...(memory.length ? ['Facts from memory:', ...memory.map((l) => `- ${l}`)] : []),
  ].join('\n')
}

/** The days by their names under the time: a head that answers at once counts no calendar. Pure. */
function withDays(input) {
  const m = /^Time now: (\d{4})-(\d{2})-(\d{2})\b.*$/m.exec(input)
  if (!m) return input
  const day = (i) => { const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + i)); return `${d.toLocaleDateString('en', { weekday: 'short', timeZone: 'UTC' })} ${d.toISOString().slice(0, 10)}${['', ' (tomorrow)'][i] ?? ''}` }
  const end = m.index + m[0].length
  return `${input.slice(0, end)}\nThe days: ${Array.from({ length: 15 }, (_, i) => (i ? day(i) : `${day(0)} (today)`)).join(', ')}${input.slice(end)}`
}

/** A value by its form: a needless field that does not fit it is left out, a needed one breaks the whole. Pure. → the value, or undefined */
function fit(v, s) {
  if (v === null || v === undefined) return undefined
  if (s.enum) return s.enum.includes(v) ? v : undefined
  if (s.type === 'object') {
    if (typeof v !== 'object' || Array.isArray(v)) return undefined
    const out = {}
    for (const [k, p] of Object.entries(s.properties ?? {})) { const x = fit(v[k], p); if (x !== undefined) out[k] = x }
    return (s.required ?? []).every((k) => Object.hasOwn(out, k)) ? out : undefined
  }
  if (s.type === 'array') {
    if (!Array.isArray(v) || v.length < (s.minItems ?? 0)) return undefined
    const out = v.slice(0, s.maxItems ?? v.length).map((x) => fit(x, s.items ?? {}))
    return out.includes(undefined) ? undefined : out
  }
  if (s.type === 'integer') { const n = typeof v === 'string' && /^-?\d{1,9}$/.test(v.trim()) ? Number(v) : v; return Number.isInteger(n) ? n : undefined }
  if (s.type === 'boolean') return typeof v === 'boolean' ? v : undefined
  if (s.type === 'string') return typeof v === 'string' ? v : typeof v === 'number' ? String(v) : undefined
  return v
}
/** The one JSON object of an answer in text, or null. */
function jsonIn(text) { const s = String(text ?? ''), a = s.indexOf('{'), b = s.lastIndexOf('}'); if (a < 0 || b < a) return null; try { return JSON.parse(s.slice(a, b + 1)) } catch { return null } }

/** Runs the program and gives its answer back the moment it stands there: it goes on closing for most of a second, and nobody waits for that. The shape is execFile's, so a test gives its own.
 *  `input` — what the head is asked, on its input; `onText` — every piece of the answer as it comes. */
function streamed(bin, args, { cwd, env, timeout = 300_000, input = '', onText = null } = {}, done) {
  let buf = '', err = '', over = false, timer = null
  const p = spawn(bin, args, { cwd, env, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true })
  const end = (e, out = '') => { if (over) return; over = true; clearTimeout(timer); try { p.kill() } catch { /* gone already */ } done(e, out, err) }
  timer = setTimeout(() => end(new Error(`no answer in ${Math.round(timeout / 1000)} s`)), timeout)
  p.on('error', (e) => end(e))
  p.stdin.on('error', () => { /* it ended before it read */ })
  p.stdin.end(input)
  p.stderr.on('data', (d) => { if (err.length < 4000) err += d })
  p.stdout.setEncoding('utf8')
  p.stdout.on('data', (d) => {
    buf += d
    for (let i = buf.indexOf('\n'); i >= 0; i = buf.indexOf('\n')) {
      const line = buf.slice(0, i)
      buf = buf.slice(i + 1)
      let j = null
      try { j = JSON.parse(line) } catch { continue }
      if (onText && j.event?.delta?.type === 'text_delta') onText(j.event.delta.text)
      if (j.type === 'result') return end(null, line)
    }
  })
  p.on('close', (code) => end(new Error(err.trim().slice(0, 300) || `it ended with ${code} and no answer`)))
  return p
}

const tokensOf = (u = {}) => ({ in: u.input_tokens ?? 0, cw: u.cache_creation_input_tokens ?? 0, cr: u.cache_read_input_tokens ?? 0, out: u.output_tokens ?? 0 })
const NO_TOKENS = { in: 0, cw: 0, cr: 0, out: 0 }
const startOf = (t) => t.in + t.cw + t.cr
// 993-12: the CLI's own price of the call (`total_cost_usd`), kept in the router's journal — never a price list of ours
const usdOf = (out) => (Number.isFinite(out?.total_cost_usd) ? out.total_cost_usd : null)
/** A call that was turned away (the account's limit, a sign-in that ended) comes back whole, with an error's flag and the reason as its words: said as an error, or it looks like a model that knew no answer
 *  (✗ 2026-12-29: 121 sentences of a bench «failed» in half a minute, and each of them had never been read). */
const refusalOf = (out) => (out?.is_error ? { err: `refused: ${String(out.result ?? out.subtype ?? '').replace(/\s+/g, ' ').trim().slice(0, 260)}`, refused: true } : {})

/** One call → { model, effort, decision, err, tokens, start, ms }. `run` and `bin` may be given (tests). */
function once(input, { model, effort, bin, env, timeoutMs, run, packDir, pack, form }) {
  const t0 = Date.now(), args = argsOf(model, effort, { packDir, pack, form })
  if (!bareOk(args)) return Promise.resolve({ model, effort, decision: null, err: 'not bare', tokens: { ...NO_TOKENS }, start: 0, ms: 0 })
  return new Promise((resolve) => {
    run(bin, args, { cwd: empty(), env: { ...env, ...QUIET }, maxBuffer: 8 * 1024 * 1024, timeout: timeoutMs, input: withDays(input) }, (e, stdout) => {
      let out = null, err = e ? String(e?.message ?? e).slice(0, 300) : null
      if (!e) { try { out = JSON.parse(stdout) } catch { err = 'not JSON' } }
      const decision = fit(out?.structured_output ?? jsonIn(out?.result), formOf(pack, packDir)) ?? null, tokens = tokensOf(out?.usage)
      // 1011-3: with no decision — what the program said instead (the account's limit comes as its words), for the caller alone
      const said = decision ? undefined : String(out?.result ?? stdout ?? '').slice(0, 300)
      resolve({ model, effort, decision, err, tokens, start: startOf(tokens), ms: Date.now() - t0, usd: usdOf(out), ...(out?.is_error ? { refused: true } : {}), ...(said ? { said } : {}) })
    })
  })
}
/** One decision of a pack. An answer out of the form is asked for once more, the form as a tool: slower, and sure to come in it. */
async function decide(input, { model = 'sonnet', effort = 'low', bin = 'claude', env = process.env, timeoutMs = 300_000, run = streamed, packDir = PACK_DIR, pack = 'router' } = {}) {
  const how = { model, effort, bin, env, timeoutMs, run, packDir, pack }, first = await once(input, { ...how, form: 'text' })
  if (first.decision || first.err || first.refused) return first
  const more = await once(input, { ...how, form: 'tool' }), tokens = Object.fromEntries(Object.keys(NO_TOKENS).map((k) => [k, first.tokens[k] + more.tokens[k]]))
  return { ...more, tokens, start: startOf(tokens), ms: first.ms + more.ms, usd: first.usd === null && more.usd === null ? null : (first.usd ?? 0) + (more.usd ?? 0), again: true }
}

/** The ladder of the thinking router: Sonnet first; unsure (or no decision) → once the top model; → { first, top, decision, unsure }.
 *  `trust` — a second witness: the quick router read the same thing, and the doubt of the first decision asks nobody more. @param {any} [o] */
async function route(input, { model = 'sonnet', effort = 'low', top = 'opus', topEffort = 'high', ladder = true, trust = () => false, ...o } = {}) {
  const first = await decide(input, { model, effort, ...o })
  const unsure = !first.decision || (first.decision.sure !== true && !trust(first.decision))
  const second = ladder && unsure ? await decide(input, { model: top, effort: topEffort, ...o }) : null
  // the top model's decision is final — it failed, there is none, and the caller falls back (the hook: the face answers as before)
  const decision = second ? second.decision : first.decision
  return { first, top: second, decision, unsure }
}

// ── the quick router ──
/** Sonnet and not Haiku: on 236 phrases neither had seen (his own real messages among them) Sonnet erred past the thinking router 4 times, Haiku 11. */
const QUICK = Object.freeze({ model: 'sonnet', effort: 'low' })
const LETTER = /^[\s*"«`]*(?:\[(\p{L}[\p{L}\d_+\-/ .']{1,59})\]\s*)?(S|B|D|H|L|Q|P|T|M\s?(\d{1,2}))(?![\p{L}\d])[\s*`:.—–-]*/u
/** The mark of a place put after the letter all the same. A zone is asked for; a city in its stead is understood by the element's command too. */
const PLACE = /\[(\p{L}[\p{L}\d_+\-/ .']{1,59})\]\s*/u
/** «M2 The gasket is here…» → { letter: 'M', m: 2, moved: null, line }, or null: no letter stands there. «[Europe/London] T …» — `moved`: they say that they are there now (1036-6); the mark stands before the letter, for the
 *  letter starts the work. `whole` — the answer is over. Pure. */
function letterOf(text, { whole = true } = {}) {
  const m = LETTER.exec(String(text ?? ''))
  // while it still comes «M» may be «M2» and «S» the beginning of a word
  if (!m || (!whole && m[0].length === text.length && !/\s$/.test(text))) return null
  const line = String(text).slice(m[0].length).split('\n')[0]
  return { letter: m[2][0], m: m[3] ? Number(m[3]) : null, moved: m[1] ?? PLACE.exec(line)?.[1] ?? null, line: line.replace(PLACE, '').replace(/^[«"]+|[»"]+$/g, '').trim().slice(0, 300) }
}
const CYR = /[а-яё]/i
/** What the quick router reads. `lines` — its own of before: the next one begins another way. Code says which language the message is not: «Quiero una página» beside matters in Spanish got a Russian line five times of
 *  five once the text grew by a paragraph, and a Russian question a name in English. */
function quickText({ message, recent = [], cands = [], memory = [], lines = [] }) {
  const not = CYR.test(message) ? 'English' : /\p{L}/u.test(message) ? 'Russian' : null
  return [
    ...(memory.length ? [`Known: ${memory.join('; ')}`] : []),
    ...(recent.length ? ['The talk before:', ...recent.map((l) => `- ${l}`)] : []),
    'Open matters:',
    ...(cands.length ? cands.map((c, i) => `${i + 1} «${c.title}»${c.place ? ` · ${c.place}` : ''}${c.state && c.state !== 'open' ? ` · ${c.state}` : ''}${c.next && c.next !== '—' ? ` · next: ${c.next}` : ''}`) : ['none']),
    ...(lines.length ? [`Your lines before: ${lines.map((l) => `«${l}»`).join(' ')}`] : []),
    `The message: «${message}»`,
    `The line — in the language this message is written in${not ? `, and that is not ${not}` : ''}.`,
  ].join('\n')
}
const quickArgs = ({ model, effort, packDir = PACK_DIR }) => ['-p', '--model', model, '--effort', effort, '--system-prompt-file', path.join(packDir, 'quick.md'), ...BARE, ...STREAM, '--include-partial-messages']
/** → { letter, m, moved, line, … } the moment it is read; no letter in time — `letter: null`, and the thinking router reads the message as it always did. `onLetter` — called before the line is whole. */
function quick(input, { model = QUICK.model, effort = QUICK.effort, onLetter = null, bin = 'claude', env = process.env, timeoutMs = 12_000, run = streamed, packDir = PACK_DIR } = {}) {
  const t0 = Date.now(), args = quickArgs({ model, effort, packDir })
  if (!bareOk(args)) return Promise.resolve({ model, effort, letter: null, m: null, line: '', err: 'not bare', tokens: { ...NO_TOKENS }, start: 0, ms: 0 })
  let text = '', at = null
  const onText = (piece) => { text += piece; if (at !== null) return; const l = letterOf(text, { whole: false }); if (l) { at = Date.now() - t0; onLetter?.(l) } }
  return new Promise((resolve) => {
    run(bin, args, { cwd: empty(), env: { ...env, ...QUIET }, maxBuffer: 1024 * 1024, timeout: timeoutMs, input, onText }, (e, stdout) => {
      let out = null, err = e ? String(e?.message ?? e).slice(0, 300) : null
      if (!e) { try { out = JSON.parse(stdout) } catch { err = 'not JSON' } }
      const read = out && !out.is_error ? letterOf(out.result) : null, tokens = tokensOf(out?.usage)
      resolve({ model, effort, letter: read?.letter ?? null, m: read?.m ?? null, moved: read?.moved ?? null, line: read?.line ?? '', err, tokens, start: startOf(tokens), ms: Date.now() - t0, first: at, usd: usdOf(out), ...refusalOf(out) })
    })
  })
}

// ── an ordinary question ──
/** All a bare head is told: how long, and what it cannot know (then the HQ's own agent answers, as before). 🔒 Never a word of the HQ here. */
const PLAIN = 'Answer the question of a friend in the language it is asked in: plainly, to the point, at most 120 words, plain text with no markup. If it cannot be answered without their own records or without what is new today (news, weather, prices, hours), reply with one word: PASS'
/** `talk` — the last ordinary words before it, so that «а детям?» is understood: [{ who, text }]. Pure. */
function askText({ message, now = '', talk = [] }) {
  return [...(now ? [`Now: ${now}`] : []), ...(talk.length ? ['The talk before:', ...talk.map((l) => `- ${l.who === 'person' ? 'the friend' : 'you'}: ${l.text}`), 'The question:'] : []), message].join('\n')
}
/** An answer as it is shown: the marks of a markup nobody asked for are taken off. Pure. */
const plainOf = (text) => String(text ?? '').replace(/\*\*(.+?)\*\*/gs, '$1').replace(/^#{1,6}\s+/gm, '').replace(/^(\s*)[*-]\s+/gm, '$1• ').replace(/`+/g, '').trim()
/** → { text, … }; `text: null` — it passed the question back or did not answer. `onText` — the whole answer so far, each time it grows; nothing is shown while it may still be PASS. */
function ask(input, { model = QUICK.model, effort = QUICK.effort, onText = null, bin = 'claude', env = process.env, timeoutMs = 30_000, run = streamed } = {}) {
  const file = path.join(ownDir(), 'plain.md')
  if (!fs.existsSync(file)) fs.writeFileSync(file, PLAIN)
  const t0 = Date.now(), args = ['-p', '--model', model, '--effort', effort, '--system-prompt-file', file, ...BARE, ...STREAM, '--include-partial-messages']
  if (!bareOk(args)) return Promise.resolve({ model, effort, text: null, err: 'not bare', tokens: { ...NO_TOKENS }, start: 0, ms: 0 })
  let text = '', at = null
  const passes = (t) => /^\W*PASS\b/.test(t)
  const grows = (piece) => { text += piece; at ??= Date.now() - t0; if (text.trim().length > 6 && !passes(text)) onText?.(plainOf(text)) }
  return new Promise((resolve) => {
    run(bin, args, { cwd: empty(), env: { ...env, ...QUIET }, maxBuffer: 1024 * 1024, timeout: timeoutMs, input, onText: grows }, (e, stdout) => {
      let out = null, err = e ? String(e?.message ?? e).slice(0, 300) : null
      if (!e) { try { out = JSON.parse(stdout) } catch { err = 'not JSON' } }
      const said = out && !out.is_error ? plainOf(out.result) : '', tokens = tokensOf(out?.usage)
      resolve({ model, effort, text: said && !passes(said) ? said.slice(0, 3000) : null, ...(passes(said) ? { passed: true } : {}), err, tokens, start: startOf(tokens), ms: Date.now() - t0, first: at, usd: usdOf(out), ...refusalOf(out) })
    })
  })
}

module.exports = { argsOf, bareOk, inputText, decide, route, quick, quickText, quickArgs, letterOf, ask, askText, plainOf, PLAIN, withDays, fit, jsonIn, packText, BARE, PACK_DIR, QUICK }
