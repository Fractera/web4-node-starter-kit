// THE MATTER'S EXECUTOR — one headless Claude Code run per matter, started by the core (node step 968-C1).
//
// Roma, 2026-12-14 (Telegram 1121), the law of CLAUDE.md §3: «a matter's work runs in that matter's own session — its clock entry, its
// runnable steps and the person's words in it go to an agent session keyed by the matter's chat; the element's interactive agent, the one
// its person talks to, is never interrupted by them». Until now an element's clock pasted the matter into the face within 120 s, mid-turn.
//
// 🔒 HEADLESS, NOT A SECOND PTY SESSION (968-main «C1's shape»): `claude -p` ends with its work (the slot frees by itself), skips the
// trust dialog, reads its task from stdin (no list flag eats it) and keeps its transcript under `--session-id`; the next run of the same
// matter is `--resume <the same uuid>` — its memory is the matter, and only the matter.
// 🔒 THE RULES OF A START ARE ONE: the bridge's `agentArgs` assembles settings, hooks, prompts, tools, model and effort for the face and for
// this run alike; this file adds only what a matter's run is (print mode, its conversation, its laws — `matter.md`) and never repeats a rule.
// 🔒 ONE SLOT PER ELEMENT BY DEFAULT: every run spends the element's subscription; a second matter waits in the queue, ordered by why it
// was started — its clock first (time was promised), then the person's words, then a runnable step. Two calls for the same waiting matter
// become one run with both texts.
// 🔒 THE CORE NEVER TOUCHES THE ELEMENT'S DATA: the element keeps the uuid in its own chat store and sends it with every call.
// 971-4 (Roma, 2026-12-15, Telegram 1322: «Пусть это происходит в момент создания дела»; 1340, 1344): `why: 'cover'` — the matter's cover
// is drawn by the element's own agent in a run of its own with NO conversation (`--no-session-persistence`, never `--session-id` nor
// `--resume`): it never reads nor writes the matter's talk. Its laws are `cover.md`; its model is the core's choice by the weekly
// REMAINDER of the account the element runs on (`coverModel`), on medium; it waits behind every other run and is never merged with one.

// 983-4 (Roma, 2026-12-17, Telegram 2004–2006: the chat, ONE build and ONE matter at the same time, each with its own memory): the same engine
// runs a second LANE — the builder. A lane is a runner of its own: its slot, its queue, its record (`matters.json` · `builds.json`), its laws
// (`matter.md` · `builder.md`). A build first gets its copy of the code (`prepare`, up to a minute — the slot is held), after its end no process
// may stay in that copy (`after`). Its conversation's id is DERIVED from the file's own (`buildSession`): one file may have its executor and its
// builder, and neither `--resume` ever touches the other; no second id is kept anywhere. Opus on maximum, always (Roma 1628).

const crypto = require('node:crypto')
const { EventEmitter } = require('node:events')
const fs = require('node:fs')
const path = require('node:path')

const WHY = ['clock', 'words', 'step', 'cover']
const MODELS = ['opus', 'sonnet', 'haiku']
const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max']
const CHAT = /^[A-Za-z0-9_-]{4,64}$/
// 970-1 (Roma 1625, 1632: «идеальный результат дёшево»): what kind of work a run is and who chose its model — recorded with the run, so the
// week's table can say which rung was enough for which work. The router (970-3) sends them; an older caller sends none.
// 989-14: `review` — the secretary's morning review of the open matters (its own row in the template's routing.json, Haiku medium)
// 993-16: `element` — a matter of «Разработка элементов» designs a hand of its own (the template's runMatter sends it, Opus max)
const KINDS = ['talk', 'hint', 'text', 'plan', 'research', 'build', 'review', 'element']
const BY = ['person', 'router', 'default']
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const PASSES = ['main', 'design', 'texts', 'study']
/** What differs between the two lanes by name; everything else of a run is one code. */
const LANES = {
  matter: { state: 'matters.json', ledger: 'matters', laws: 'matter', tag: 'matters', why: WHY },
  // `order` — a build begins; `words` — the person said more about it; `go` — it goes on after a stop
  build: { state: 'builds.json', ledger: 'builds', laws: 'builder', tag: 'builds', why: ['order', 'words', 'go'] },
}
/** The builder's own conversation of a file: a uuid made from the file's one and the pass (a pass has other laws — a conversation of its own). */
function buildSession(session, pass = 'main') {
  const h = crypto.createHash('sha1').update(`build:${pass}:${String(session).toLowerCase()}`).digest('hex')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${((parseInt(h[16], 16) & 3) | 8).toString(16)}${h.slice(17, 20)}-${h.slice(20, 32)}`
}
const MAX_TEXT = 20_000
const MAX_SAID = 2_000
const MAX_QUEUE = 20
// 983-1 (measured on Claude Code 2.1.351, and code.claude.com/docs/en/headless, «Background tasks at exit»): a command a headless run starts
// with `run_in_background` holds the process open after its answer — ten minutes by default, up to two hours — and costs one more turn:
// the slot stood taken by a forgotten server. A run has nobody to come back to: every command of it is in the foreground.
const RUN_ENV = Object.freeze({ CLAUDE_CODE_DISABLE_BACKGROUND_TASKS: '1' })
// 983-4: one command of a build may take minutes — the node's own check of its copy, an `npm ci` on a slow server: Claude Code's limits of one
// Bash call, its default and its ceiling (ten and thirty minutes instead of two and ten)
const BUILD_ENV = Object.freeze({ ...RUN_ENV, BASH_DEFAULT_TIMEOUT_MS: '600000', BASH_MAX_TIMEOUT_MS: '1800000' })

const rank = (why) => { const i = WHY.indexOf(why); return i < 0 ? WHY.length : i }
const clip = (s, n) => (String(s ?? '').length > n ? `${String(s).slice(0, n - 1)}…` : String(s ?? ''))

/** A call of the door → a job, or the reason it is refused. The element names its matter; the core checks only the shape. `held` — the effort of
 *  the node's mode of building while one holds (core step 1000, `build-mode.cjs`). */
function jobOf(body, now = Date.now(), lane = 'matter', held = null) {
  const b = body && typeof body === 'object' ? body : {}
  const chat = typeof b.chat === 'string' ? b.chat.trim() : ''
  if (!CHAT.test(chat)) return { ok: false, reason: 'chat must be the id of the matter\'s chat' }
  const whys = LANES[lane].why
  const why = whys.includes(b.why) ? b.why : null
  const cover = why === 'cover'
  const session = typeof b.session === 'string' ? b.session.trim().toLowerCase() : ''
  if (!cover && !UUID.test(session)) return { ok: false, reason: 'session must be the uuid kept in the matter\'s chat' }
  const text = typeof b.text === 'string' ? b.text.trim() : ''
  if (!text) return { ok: false, reason: 'text is the run\'s task — empty' }
  if (text.length > MAX_TEXT) return { ok: false, reason: `text is longer than ${MAX_TEXT} characters` }
  if (!why) return { ok: false, reason: `why must be one of ${whys.join(', ')}` }
  // a cover has no conversation, and its model is chosen when it starts (`coverModel`), whatever was asked
  if (cover) return { ok: true, job: { chat, session: null, text, why, model: null, effort: null, title: clip(typeof b.title === 'string' ? b.title.replace(/\s+/g, ' ').trim() : '', 160), at: now } }
  // the node's rule (840-4): Opus with its effort; Sonnet and Haiku run on medium
  const model = MODELS.includes(b.model) ? b.model : null
  const effort = model && model !== 'opus' ? 'medium' : EFFORTS.includes(b.effort) ? b.effort : null
  const title = clip(typeof b.title === 'string' ? b.title.replace(/\s+/g, ' ').trim() : '', 160)
  if (lane === 'build') {
    const pass = PASSES.includes(b.pass) ? b.pass : 'main'
    // 992 (Roma, card 5dd95b87, 2026-12-20: «Если пользователь сам переключит на максимальный режим — пусть так и будет, по дефолту на
    // высоком»): a build is Opus on high; the effort the person chose themselves in the matter (`by: person`) wins, max included
    const own = b.by === 'person' && EFFORTS.includes(b.effort) ? b.effort : null
    return { ok: true, job: { lane, chat, session: buildSession(session, pass), pass, text, why, model: 'opus', effort: own ?? held ?? 'high', title, at: now, kind: 'build', by: BY.includes(b.by) ? b.by : 'default' } }
  }
  const kind = KINDS.includes(b.kind) ? b.kind : null
  const by = BY.includes(b.by) ? b.by : model ? null : 'default'
  // 993-10 item 11: the person's own words and the last lines of the talk, for the ears beside the run (`matter-listen.cjs`) — never its task
  const said = why === 'words' && typeof b.said === 'string' ? clip(b.said.trim(), MAX_SAID) : ''
  const recent = said && Array.isArray(b.recent) ? b.recent.filter((l) => typeof l === 'string').slice(-6).map((l) => clip(l, 240)) : []
  return { ok: true, job: { chat, session, text, why, model, effort, title, at: now, ...(kind ? { kind } : {}), ...(by ? { by } : {}), ...(said ? { said } : {}), ...(recent.length ? { recent } : {}) } }
}

/** One queue place per matter's conversation; a cover has its own — it is never merged into the matter's run, nor asked twice. */
const placeOf = (job) => (job.why === 'cover' ? `cover:${job.chat}` : job.pass && job.pass !== 'main' ? `${job.pass}:${job.chat}` : job.chat)
/** The queue after one more job: the same waiting matter takes the new words into its run; the order is why, then time. */
function enqueue(list, job) {
  const same = list.find((j) => placeOf(j) === placeOf(job))
  if (same && job.why === 'cover') return order(list)
  if (same) {
    const why = job.lane === 'build' ? (same.why === 'order' ? 'order' : job.why) : rank(job.why) < rank(same.why) ? job.why : same.why
    const merged = { ...same, text: `${same.text}\n\n${job.text}`, why, ...(job.force || same.force ? { force: true } : {}), model: job.model ?? same.model, effort: job.effort ?? same.effort, title: job.title || same.title, ...(job.said ? { said: [same.said, job.said].filter(Boolean).join('\n').slice(-MAX_SAID) } : {}), ...((job.kind ?? same.kind) ? { kind: job.kind ?? same.kind } : {}), ...((job.by === 'person' || same.by === 'person') ? { by: 'person' } : (job.by ?? same.by) ? { by: job.by ?? same.by } : {}) }
    return order(list.map((j) => (j === same ? merged : j)))
  }
  if (list.length >= MAX_QUEUE) return null
  return order([...list, job])
}
const order = (list) => [...list].sort((a, b) => Number(Boolean(b.force)) - Number(Boolean(a.force)) || (a.lane === 'build' ? 0 : rank(a.why) - rank(b.why)) || a.at - b.at)

/**
 * The matter's laws — `matter.md` with the matter's id, joined to the element's own appended prompt (its soul, mode laws, memory) in one
 * file. 🔒 Only what never changes: Claude Code records a conversation's system prompt at its first request and every `--resume` sends
 * that record as it was (`--system-prompt-snapshot`, 2.1.347) — why THIS run started stands in its task, never here.
 */
function withLaws(args, job, promptDir) {
  const kind = job.why === 'cover' ? 'cover' : LANES[job.lane ?? 'matter'].laws
  const words = require('./project-verbs.cjs') // 1011-1: the names of the commands this element has
  const own = job.element ?? job.service ?? null
  const laws = `${words.fill(fs.readFileSync(path.join(__dirname, `${kind}.md`), 'utf8'), words.verbsOf(own)).trimEnd()}\n${kind === 'matter' ? words.growthLaw(own) : ''}`.replaceAll('{run}', 'npm run').replaceAll('{chat}', job.chat)
  const i = args.indexOf('--append-system-prompt-file')
  const base = i >= 0 ? `${fs.readFileSync(args[i + 1], 'utf8').trimEnd()}\n\n` : ''
  fs.mkdirSync(promptDir, { recursive: true })
  const file = path.join(promptDir, `${kind}-${job.chat}.md`)
  fs.writeFileSync(file, `${base}${laws}`)
  return i >= 0 ? [...args.slice(0, i + 1), file, ...args.slice(i + 2)] : [...args, '--append-system-prompt-file', file]
}

/** The run's task: why it started and when, the matter's title, then the element's words — on stdin, where no flag eats it. */
function taskText(job, at = new Date(), note = '') {
  const why = { clock: 'its clock entry fell due', words: 'the person wrote in its chat', step: 'a runnable step of it is due', cover: 'its cover is to be drawn' }[job.why]
  const hhmm = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`
  if (job.lane === 'build') {
    const said = { order: 'build this', words: 'the person said more about it', go: 'it goes on' }[job.why]
    return `⟦node · build-run · ${job.why} · ${hhmm}⟧ The build «${job.title || job.chat}» (${job.chat}): ${said}.\n${job.text}${note ? `\n\n${note}` : ''}`
  }
  return `⟦node · matter-run · ${job.why} · ${hhmm}⟧ The matter «${job.title || job.chat}» (${job.chat}): ${why}.\n${job.text}`
}

/** The arguments of one run on top of the shared assembly: print mode, the stream, the matter's own conversation — a cover none. */
function runArgs(base, job, { resume = false } = {}) {
  const talk = job.why === 'cover' ? ['--no-session-persistence'] : resume ? ['--resume', job.session] : ['--session-id', job.session]
  return [...base, '-p', '--output-format', 'stream-json', '--verbose', ...talk]
}

/**
 * 971-4 (Roma 1340: «если остаток подписки недельный больше 50% то ты рисуешь опус … меньше 50% … sonnet»; 1344: «если недельный бюджет
 * меньше 20 используем хайку»): a cover's model by the weekly REMAINDER of the account its element runs on — the status line's record
 * `data/node/limits/<login>.json` (`limits.cjs`). More than 50 % left → Opus, 20–50 % → Sonnet, below 20 % → Haiku. No fresh record (none,
 * no week in it, older than a day) → Sonnet; the week reset since the record → all of it is left. → { model, left, basis }
 */
const FRESH_MS = 24 * 60 * 60 * 1000
function coverModel(record, now = Date.now()) {
  const used = record?.sevenDay?.used
  const at = Date.parse(String(record?.at ?? ''))
  if (typeof used !== 'number' || !Number.isFinite(used) || !Number.isFinite(at) || now - at > FRESH_MS) return { model: 'sonnet', left: null, basis: 'none' }
  const reset = Date.parse(String(record.sevenDay.resetsAt ?? ''))
  const renewed = Number.isFinite(reset) && reset <= now
  const left = renewed ? 100 : Math.max(0, Math.min(100, 100 - used))
  return { model: left > 50 ? 'opus' : left >= 20 ? 'sonnet' : 'haiku', left, basis: renewed ? 'week-renewed' : 'fresh' }
}

/**
 * 983-8 (Roma, 2026-12-17, Telegram 2006: near the end of the limit the build waits first, then the matter, the chat goes silent last): may a
 * run start on this account now? The lines are percents used of the five hours and of the week; a window whose reset is behind is empty again;
 * no record, no reset time — nothing to wait for, it starts. → null | { why, used, until }
 */
const GIVE_WAY = { build: { fiveHour: 85, sevenDay: 95 }, matter: { fiveHour: 95, sevenDay: 98 } }
function limitHold(record, lane = 'matter', now = Date.now()) {
  let hold = null
  for (const [why, edge] of Object.entries(GIVE_WAY[lane])) {
    const w = record?.[why]
    const until = Date.parse(String(w?.resetsAt ?? ''))
    if (typeof w?.used === 'number' && w.used >= edge && until > now && until > (hold?.until ?? 0)) hold = { why, used: w.used, until }
  }
  return hold
}

/** 970-1: a run's `modelUsage` → { <model>: { in, cw, cr, out, usd } } (null when the stream gave none). */
function tokensOf(usage) {
  if (!usage || typeof usage !== 'object') return null
  const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0)
  const out = {}
  for (const [model, u] of Object.entries(usage)) {
    if (!u || typeof u !== 'object') continue
    out[String(model).slice(0, 60)] = { in: n(u.inputTokens), cw: n(u.cacheCreationInputTokens), cr: n(u.cacheReadInputTokens), out: n(u.outputTokens), usd: Math.round(n(u.costUSD) * 1e6) / 1e6 }
  }
  return Object.keys(out).length ? out : null
}

// 983-1: behind the wall a run speaks through a terminal (`systemd-run --pty`): its lines end with \r\n and a terminal's own sequences may
// stand around them (systemd ≥ 256 paints the background). Neither ever stands raw inside a line of JSON — both go before it is read.
// eslint-disable-next-line no-control-regex
const TERMINAL = /\x1b\[[0-?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[@-Z\\-_]|\r/g

/** One line of the stream into the run's record: the init names the conversation, the result says how it ended; a line that is not JSON is
 *  kept as the run's last words (`noise`) — behind the wall there is no separate stderr to say why it failed. */
function readLine(raw, rec) {
  const line = String(raw).replace(TERMINAL, '')
  let m
  try { m = JSON.parse(line) } catch { if (line.trim()) rec.noise = `${rec.noise ?? ''}${line.trim()}\n`.slice(-400); return rec }
  if (m?.type === 'system' && m.subtype === 'init') rec.started = true
  // 983-8: the account's limit refused this run — Claude Code says until when (`rate_limit_event`, seconds of Unix time)
  if (m?.type === 'rate_limit_event' && m.rate_limit_info?.status === 'rejected') rec.limit = { until: Number(m.rate_limit_info.resetsAt) * 1000 || null }
  if (m?.type === 'result') {
    rec.result = { ok: m.subtype === 'success' && !m.is_error, subtype: m.subtype ?? null, turns: m.num_turns ?? null, costUsd: m.total_cost_usd ?? null, ms: m.duration_ms ?? null, last: clip(m.result ?? '', 300) }
    // 970-1: where the money went — per model: fresh input, cache written, cache read, output, its price (the run's own `modelUsage`)
    const tokens = tokensOf(m.modelUsage)
    if (tokens) rec.result.tokens = tokens
    if (rec.result.ok) delete rec.limit
    else if (!rec.limit && /hit your [\w\s-]*limit|usage limit reached/i.test(String(m.result ?? ''))) rec.limit = { until: null }
  }
  return rec
}

/** Where an element's runs are remembered: the queue and the matters that already have a transcript (survives a core restart). */
const stateFile = (root, element, lane = 'matter') => path.join(root, 'data', 'services', element, LANES[lane].state)
function readState(root, element, lane = 'matter') {
  try {
    const s = JSON.parse(fs.readFileSync(stateFile(root, element, lane), 'utf8'))
    return { queue: Array.isArray(s.queue) ? s.queue : [], ran: s.ran && typeof s.ran === 'object' ? s.ran : {}, running: s.running ?? null, ...(s.waiting ? { waiting: s.waiting } : {}) }
  } catch { return { queue: [], ran: {}, running: null } }
}
function writeState(root, element, state, lane = 'matter') {
  const f = stateFile(root, element, lane)
  fs.mkdirSync(path.dirname(f), { recursive: true })
  fs.writeFileSync(f, JSON.stringify(state, null, 2))
}
/**
 * 970-1 (found live 2026-12-16 03:00 on kub97): a RESUMED `claude -p` reports `total_cost_usd` and `modelUsage` for the WHOLE conversation
 * so far, not for this run — a Haiku run of a matter showed the Sonnet usage of the run before it, number for number. The run's own share
 * is its result minus the previous result of the same conversation (the last record of this chat that is not a cover — a cover has no
 * conversation). A fresh run is its own share; a chain that does not add up (a negative difference) → null, never a guess.
 * @param {{ result?: { costUsd?: number, tokens?: Record<string, { in: number, cw: number, cr: number, out: number, usd: number }> } } | null} prev
 * @param {{ resume?: boolean, result?: { costUsd?: number, tokens?: Record<string, { in: number, cw: number, cr: number, out: number, usd: number }> } }} cur
 */
function ownOf(prev, cur) {
  const r = cur?.result
  if (!r || !Number.isFinite(r.costUsd)) return null
  if (!cur.resume) return { costUsd: r.costUsd, ...(r.tokens ? { tokens: r.tokens } : {}) }
  const p = prev?.result
  if (!p || !Number.isFinite(p.costUsd)) return null
  const cost = Math.round((r.costUsd - p.costUsd) * 1e6) / 1e6
  if (cost < 0) return null
  let tokens = null
  if (r.tokens && p.tokens) {
    tokens = {}
    for (const [m, u] of Object.entries(r.tokens)) {
      const q = p.tokens[m] ?? { in: 0, cw: 0, cr: 0, out: 0, usd: 0 }
      const d = { in: u.in - q.in, cw: u.cw - q.cw, cr: u.cr - q.cr, out: u.out - q.out, usd: Math.round((u.usd - q.usd) * 1e6) / 1e6 }
      if (Object.values(d).some((v) => v < 0)) { tokens = null; break }
      if (Object.values(d).some((v) => v > 0)) tokens[m] = d
    }
  }
  return { costUsd: cost, ...(tokens ? { tokens } : {}) }
}

/** The last record of this chat's conversation in the ledger (not a cover), or null. */
function previousOf(file, chat) {
  let lines = []
  try { lines = fs.readFileSync(file, 'utf8').trim().split('\n') } catch { return null }
  for (let i = lines.length - 1; i >= 0; i--) {
    let r = null
    try { r = JSON.parse(lines[i]) } catch { continue }
    if (r?.chat === chat && r.why !== 'cover' && r.result) return r
  }
  return null
}

function logRun(root, element, rec, lane = 'matter') {
  const f = path.join(root, 'logs', `${LANES[lane].ledger}-${element}.jsonl`)
  fs.mkdirSync(path.dirname(f), { recursive: true })
  // 970-1: the run's own share beside the conversation's running total (a resumed run reports the whole conversation)
  const own = rec.result && rec.why !== 'cover' ? ownOf(previousOf(f, rec.chat), rec) : null
  const out = own ? { ...rec, result: { ...rec.result, own } } : rec
  fs.appendFileSync(f, `${JSON.stringify(out)}\n`)
}

/**
 * 983-1: a run behind the wall lives on a terminal (node-pty), like the chat — the one road the root helper's `agent` verb was proven on.
 * This gives the runner what a child of `child_process` gives: `pid`, `stdout` with its data, `close` with the exit code (node-pty says
 * `exit` only after the last data), `kill`. No stdin and no stderr: the task is a file, everything printed is one stream.
 * @param {{ spawn: Function }} pty  @param {string} cmd  @param {string[]} args  @param {{ cwd: string, env: object }} opts
 */
function terminalChild(pty, cmd, args, { cwd, env }) {
  const term = pty.spawn(cmd, args, { cols: 200, rows: 50, cwd, env, name: 'dumb' })
  const child = new EventEmitter()
  child.pid = term.pid
  child.stdout = new EventEmitter()
  child.stdin = null
  child.stderr = null
  child.kill = (signal) => { try { term.kill(signal) } catch { /* gone */ } }
  term.onData((d) => child.stdout.emit('data', d))
  term.onExit(({ exitCode }) => child.emit('close', exitCode))
  return child
}

/**
 * 983-4 (measured 2026-12-17, logs/983/bench-lanes-2.result: a core killed with -9 leaves its run's `claude` alive, and the restarted run shared
 * its conversation with it — two programs writing one memory): the run the dead core left ends first — only while it is alive AND its command
 * line holds that conversation's uuid (after a reboot a pid may be anybody's). Behind the wall it is root's and cannot be signalled: the root
 * helper stops the unit of the same name before it starts the next run. → whether it was ended
 */
function endStale(pid, session) {
  if (!Number.isInteger(pid) || pid <= 1 || !UUID.test(String(session ?? ''))) return false
  let line = ''
  try { line = process.platform === 'linux' ? fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8').replace(/\0/g, ' ') : require('node:child_process').execFileSync('ps', ['-o', 'args=', '-p', String(pid)], { encoding: 'utf8', timeout: 5000 }) } catch { return false }
  if (!line.includes(session)) return false
  const alive = () => { try { process.kill(pid, 0); return true } catch { return false } }
  try { process.kill(pid, 'SIGTERM') } catch { return false }
  for (let i = 0; i < 40 && alive(); i++) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100)
  if (alive()) try { process.kill(pid, 'SIGKILL') } catch { /* gone */ }
  return true
}

/**
 * The runner of ONE LANE of a node: `submit` starts a job or queues it, `status` says what runs and waits, `stop` ends it. Its hands are given
 * to it — `launch(element, job, { task, ctx })` assembles the command (the bridge: one assembly with the face, the wall on a server;
 * `terminal: true` — the task is already on the program's stdin, the run speaks through a terminal), `spawn` starts it,
 * `transcript(element, job)` says whether the conversation is on disk, `prepare(element, job)` → `{ ok, note, … }` makes its place first (a
 * build's copy of the code; the slot is held meanwhile), `after(element, job, rec)` cleans it before the slot is free — so the test runs it
 * with fakes and the node with the real ones.
 * 983-8, NOTHING IS LOST: a job the account's limit or the machine's memory holds back stays first in its queue with `waiting`; one timer to
 * the minute the limit is renewed starts it (set again at a core start), memory is tried when any run ends (`freed`). `force` — the person's
 * «строй всё равно». A run the limit itself cut goes on first, in its own conversation, after the reset.
 */
function createRunner({ root, launch, spawn, transcript = () => false, limits = () => null, onEnd = () => {}, reported = (r, id) => require('./report-wake.cjs').start(r, id), onWait = () => {}, onStart = () => {}, now = () => Date.now(), log = (s) => console.log(s),
  lane = 'matter', prepare = null, after = null, timer = setTimeout, stale = endStale, hear = null, unheard = null,
  listen = lane === 'matter' ? (q) => require('./matter-listen.cjs').listen(q) : null,
  settle = lane === 'matter' ? (element, chat) => require('./route-hook.cjs').afterMatter(root, element, chat) : null }) {
  const { tag } = LANES[lane]
  const live = new Map()
  const timers = new Map()
  const hungry = new Set()
  const load = (element) => readState(root, element, lane)
  const save = (element, state) => writeState(root, element, state, lane)
  const later = (ms, fn) => { const t = timer(fn, Math.max(0, ms)); t?.unref?.(); return t }

  function wait(element, job, state, { why, until = null, used = null }, was = null) {
    const same = job.why === 'cover' ? null : state.queue.find((j) => placeOf(j) === placeOf(job))
    const again = was?.chat === job.chat && was.why === why && was.until === until
    state.queue = [same ? { ...job, text: `${job.text}\n\n${same.text}`, ...(same.force ? { force: true } : {}) } : job, ...state.queue.filter((j) => placeOf(j) !== placeOf(job))]
    state.running = null
    state.waiting = { chat: job.chat, title: job.title, why, until, ...(used === null ? {} : { used }), since: again ? was.since : now() }
    save(element, state)
    clearTimeout(timers.get(element))
    if (until) timers.set(element, later(until - now() + 20_000, () => { timers.delete(element); poke(element) }))
    else hungry.add(element)
    log(`[${tag}] ${element}: ${job.chat} waits — ${why}${until ? ` until ${new Date(until).toISOString()}` : ''}`)
    if (!again) try { onWait(element, job, state.waiting) } catch { /* the caller's hand */ }
    return { ok: true, waits: { why, until }, queued: 1 }
  }
  /** A job out of the queue: whatever refuses its start (memory, a signed-out account), it stays first and is tried again — never dropped. */
  function startQueued(element, job, state) {
    const was = state.waiting ?? null
    const r = start(element, job, state)
    return r.ok ? r : wait(element, job, state, { why: r.reason }, was)
  }

  function start(element, queued, state) {
    const cover = queued.why === 'cover'
    const was = state.waiting ?? null
    delete state.waiting
    hungry.delete(element)
    let account = null
    try { account = limits(element) } catch { /* no record — nothing to wait for */ }
    const hold = queued.force ? null : limitHold(account, lane, now())
    if (hold) return wait(element, queued, state, hold, was)
    // 971-4: the cover's model is chosen now, by the remainder at its start (it may have waited in the queue)
    const pick = cover ? coverModel(account, now()) : null
    const job = pick ? { ...queued, model: pick.model, effort: 'medium' } : queued
    const rec = { element, chat: job.chat, why: job.why, model: job.model, effort: job.effort, ...(job.pass ? { pass: job.pass } : {}), ...(job.kind ? { kind: job.kind } : {}), ...(job.by ? { by: job.by } : {}), resume: false, ...(pick ? { weekLeft: pick.left, basis: pick.basis } : {}), startedAt: new Date(now()).toISOString(), started: false, result: null }
    const slot = { job, rec, phase: prepare ? 'preparing' : 'running', child: null, halt: null, stopped: false }
    const running = { chat: job.chat, session: job.session, why: job.why, model: job.model, effort: job.effort, title: job.title, ...(job.pass ? { pass: job.pass } : {}), text: job.text, startedAt: rec.startedAt, pid: null }

    const go = (ctx, resume = null) => {
      const s = ctx || resume !== null ? load(element) : state // while the copy was made, the queue may have grown
      rec.resume = !cover && (resume ?? Boolean(s.ran[job.chat] === job.session || transcript(element, job)))
      const task = taskText(job, new Date(now()), ctx?.note)
      // 1011-1: the job names its element — by it the packs take its words of the commands
      const cmd = launch(element, { ...job, element }, { task, ...(ctx ? { ctx } : {}) })
      if (!cmd?.ok) return { ok: false, reason: cmd?.reason ?? 'no-launch' }
      // 993-6-3: the secretary's lean launch begins a NEW conversation every run (its memory is the matter's talk, read by its brief): the
      // element's uuid stays the matter's, this run gets its own — never resumed, so the price of an answer does not grow with time
      if (cmd.fresh === true) { rec.resume = false; rec.fresh = true }
      const runJob = cmd.fresh === true ? { ...job, session: crypto.randomUUID() } : job
      let child
      try {
        child = spawn(cmd.bin, runArgs(cmd.args, runJob, { resume: rec.resume }), { cwd: cmd.cwd, env: cmd.env, stdio: ['pipe', 'pipe', 'pipe'], ...(cmd.terminal ? { terminal: true } : {}) })
      } catch (e) { return { ok: false, reason: `spawn: ${e instanceof Error ? e.message : e}` } }
      slot.child = child
      slot.phase = 'running'
      // 993-11-2, round 2: this run's own conversation (a lean launch has a fresh one) — the status shows only the steps of it
      slot.session = runJob.session
      // 983-4: the port a build looks at its own pages on (the eyes door asks for it)
      if (ctx?.port) slot.port = ctx.port
      slot.halt = () => { try { cmd.stop?.() } catch { /* no unit */ } try { child.kill?.('SIGTERM') } catch { /* gone */ } }
      live.set(element, slot)
      s.running = { ...running, pid: child.pid ?? null }
      save(element, s)
      // 993-10 item 11: beside the run, never before it — what the person's words tell (a place, a time, displeasure) for code at its one answer
      if (job.said && listen && !cmd.terminal && !slot.listened) {
        slot.listened = true
        Promise.resolve().then(() => listen({ root, element, dir: cmd.cwd, body: job, env: cmd.env, alive: () => live.get(element) === slot })).catch(() => { /* the answer goes as before */ })
      }
      log(`[${tag}] ${element}: ${job.chat} started (${job.why}${rec.resume ? ', resumed' : ''}${pick ? `, ${job.model} — ${pick.left ?? '?'} % of the week left` : ''})`)
      // 983-8: a job that waited is said to run again — its card no longer «ждёт»
      if (was) try { onStart(element, job, was) } catch { /* the caller's hand */ }
      let buf = ''
      child.stdout?.on('data', (d) => {
        buf += String(d)
        const lines = buf.split('\n')
        buf = lines.pop() ?? ''
        const was = rec.started
        for (const l of lines) readLine(l, rec)
        // 983-4: remembered from its first word — a core that dies in the middle of the run leaves nobody to write it at the end
        if (!cover && !was && rec.started) { const now = load(element); now.ran[job.chat] = job.session; save(element, now) }
      })
      let err = ''
      child.stderr?.on('data', (d) => { err = clip(err + String(d), 2000) })
      child.on('close', (code) => {
        if (buf) readLine(buf, rec)
        // 983-4: whether the conversation exists the program knows best (behind the wall its folder is closed to the core): its refusal turns
        // the start the other way, once
        const said = `${err}\n${rec.noise ?? ''}`, other = rec.resume ? /No conversation found/i.test(said) ? false : null : /Session ID \S+ is already in use/i.test(said) ? true : null
        if (code !== 0 && !cover && !rec.started && !slot.stopped && resume === null && other !== null) {
          delete rec.noise
          log(`[${tag}] ${element}: ${job.chat} — ${other ? 'its conversation exists: it goes on' : 'no such conversation: it begins'}`)
          if (go(ctx, other).ok) return
        }
        finish(element, slot, code, err)
      })
      if (!cmd.terminal) child.stdin?.end(task)
      return { ok: true }
    }

    if (!prepare) {
      const r = go(null)
      if (r.ok) return { ok: true, started: true }
      return r.reason === 'memory' ? wait(element, queued, state, { why: 'memory' }, was) : r
    }
    live.set(element, slot)
    state.running = running
    save(element, state)
    log(`[${tag}] ${element}: ${job.chat} — its place is being made`)
    Promise.resolve().then(() => prepare(element, job)).catch((e) => ({ ok: false, reason: 'error', detail: e?.message ?? String(e) })).then((ctx) => {
      if (slot.stopped) return finish(element, slot, null)
      const r = ctx?.ok ? go(ctx) : { ok: false, reason: ctx?.reason ?? 'not-prepared', detail: ctx?.detail }
      if (r.ok) return undefined
      if (r.reason === 'memory') { live.delete(element); return wait(element, queued, load(element), { why: 'memory' }, was) }
      rec.failed = { reason: r.reason, ...(r.detail ? { detail: clip(r.detail, 400) } : {}) }
      return finish(element, slot, null)
    })
    return { ok: true, started: true, preparing: true }
  }

  function finish(element, slot, code, err = '') {
    const { job, rec } = slot
    const done = (more) => {
      live.delete(element)
      const s = load(element)
      if (job.why !== 'cover' && (rec.started || code === 0)) s.ran[job.chat] = job.session
      s.running = null
      const { noise, limit, ...said } = rec
      const why = err || noise || ''
      const ended = { ...said, endedAt: new Date(now()).toISOString(), code, ...(why && (code !== 0 || !rec.result) ? { stderr: clip(why.trim(), 400) } : {}), ...(slot.stopped ? { stopped: true } : {}), ...(limit ? { limit: true } : {}), ...more }
      logRun(root, element, ended, lane)
      log(`[${tag}] ${element}: ${job.chat} ended (${rec.failed ? `not started — ${rec.failed.reason}` : `code ${code}`}${rec.result ? `, ${rec.result.subtype}` : ''}${slot.stopped ? ', stopped' : ''})`)
      if (limit && !slot.stopped && job.why !== 'cover') {
        const note = '⟦node · limit⟧ The limit of the account stopped your run; it is renewed now. Go on from where you stopped: your conversation holds what you already did — never repeat a message, a payment or a publication.'
        const renewed = [limit.until, ...['fiveHour', 'sevenDay'].map((k) => { try { return Date.parse(String(limits(element)?.[k]?.resetsAt ?? '')) } catch { return NaN } })].find((t) => t > now())
        wait(element, rec.started ? { ...job, text: note } : job, s, { why: 'limit', until: renewed ?? now() + 30 * 60_000 })
        try { onEnd(element, ended) } catch { /* the caller's hand */ }
        return
      }
      // 983-6: what the person said for this run and nobody took by its end goes on first, in its own conversation (a stopped run keeps it
      // for its next start: its hook gives it then)
      let left = null
      if (unheard && !slot.stopped && job.why !== 'cover') try { left = unheard(element, job) } catch { /* nothing is lost: the file keeps it */ }
      if (left) {
        const same = s.queue.find((j) => placeOf(j) === placeOf(job))
        const head = { ...(same ?? job), why: same?.why === 'order' ? 'order' : 'words', text: same ? `${left}\n\n${same.text}` : left, at: 0 }
        s.queue = [head, ...s.queue.filter((j) => j !== same)]
        log(`[${tag}] ${element}: ${job.chat} — words came at its very end: they go on first`)
      }
      const next = s.queue.shift()
      save(element, s)
      // 1011-1 (Roma 4188): the run may have moved or closed its matter — the reminder that still stands in the chat leaves it
      if (settle && job.why !== 'cover') Promise.resolve().then(() => settle(element, job.chat)).catch(() => { /* the next reply looks again */ })
      try { onEnd(element, ended) } catch { /* the caller's hand */ }
      // 1011-7: a builder's report wakes the main agent that ordered the work; a run that goes on with more words says nothing yet
      if (lane === 'build' && !next) reported(root, element)
      if (next) startQueued(element, next, s)
    }
    if (!after) return done({})
    slot.phase = 'ending'
    return Promise.resolve().then(() => after(element, job, rec)).then((more) => done(more ?? {}), () => done({}))
  }

  /** The head of the queue, when nothing runs: after a reset of the limit, after a drop. */
  function poke(element) {
    if (live.has(element)) return { ok: true, busy: true }
    const state = load(element)
    const next = state.queue.shift()
    return next ? startQueued(element, next, state) : { ok: true, idle: true }
  }
  /** 1007: the limit of the element's account is fresh (another account, a raised plan) — what it holds back is weighed again now, never forced;
   *  a job that waits for memory has its own road. */
  function renewed(element) {
    const held = load(element).waiting
    return held && held.why !== 'memory' && !live.has(element) ? poke(element) : { ok: true, idle: true }
  }
  /** A run ended somewhere on this machine: who waited for memory tries again. */
  function freed() { for (const element of [...hungry]) { hungry.delete(element); poke(element) } }

  function submit(element, body) {
    const j = jobOf(body, now(), lane, lane === 'build' ? require('./build-mode.cjs').read(root, now())?.effort ?? null : null)
    if (!j.ok) return j
    if (body.force === true) j.job.force = true
    const state = load(element)
    // a queue left by an earlier process, or one that waits, goes first: the new job joins it and the head starts
    if (!live.has(element) && state.queue.length) {
      const queue = enqueue(state.queue, j.job)
      if (!queue) return { ok: false, reason: `the queue holds ${MAX_QUEUE} matters already` }
      const head = queue.shift()
      state.queue = queue
      const r = startQueued(element, head, state)
      return r.ok && placeOf(head) !== placeOf(j.job) ? { ok: true, queued: queue.findIndex((x) => placeOf(x) === placeOf(j.job)) + 1 + (r.waits ? 1 : 0), ...(r.waits ? { waits: r.waits } : {}) } : r
    }
    // 983-6: more words for the build that runs reach it between its steps (its session's hooks), never after its end
    const slot = live.get(element)
    if (hear && slot?.phase === 'running' && !slot.stopped && j.job.why === 'words' && placeOf(slot.job) === placeOf(j.job)) {
      try { if (hear(element, slot.job, j.job.text)) { log(`[${tag}] ${element}: ${j.job.chat} — words given to the run that works`); return { ok: true, heard: true } } } catch { /* the queue, as before */ }
    }
    if (live.has(element)) {
      const queue = enqueue(state.queue, j.job)
      if (!queue) return { ok: false, reason: `the queue holds ${MAX_QUEUE} matters already` }
      state.queue = queue
      save(element, state)
      log(`[${tag}] ${element}: ${j.job.chat} queued (${j.job.why}, ${queue.length} waiting)`)
      return { ok: true, queued: queue.findIndex((x) => placeOf(x) === placeOf(j.job)) + 1 }
    }
    return start(element, j.job, state)
  }

  /** 983-6: «останови» — the run ends with its processes, its conversation and its files stay; a waiting one leaves the queue. */
  function stop(element, chat = null) {
    const slot = live.get(element)
    if (slot && (!chat || slot.job.chat === chat)) {
      if (!slot.stopped) {
        slot.stopped = true
        slot.halt?.()
        later(10_000, () => { if (live.get(element) === slot) try { slot.child?.kill?.('SIGKILL') } catch { /* gone */ } })
      }
      return { ok: true, stopped: { chat: slot.job.chat, title: slot.job.title } }
    }
    const state = load(element)
    const gone = state.queue.filter((j) => (chat ? j.chat === chat : state.waiting?.chat === j.chat))
    if (!gone.length) return { ok: false, reason: 'nothing-to-stop' }
    state.queue = state.queue.filter((j) => !gone.includes(j))
    delete state.waiting
    hungry.delete(element)
    clearTimeout(timers.get(element))
    timers.delete(element)
    save(element, state)
    if (!slot) poke(element)
    return { ok: true, dropped: gone.map((j) => ({ chat: j.chat, title: j.title })) }
  }

  /** 993-11-2 (Roma 3499, the mock 3564–3567): what the run does now — one key of the progress dictionary, kept by its own hook — or null */
  const actOf = (element, since) => { try { return require('./progress.cjs').runAct(root, element, lane, since) } catch { return null } }

  /** 993-11-2, round 2 (Roma 3595, 3596: «полную зеркальную копию»): the lines Telegram's draft of THIS run drew — `[{ t, key }]`, words are the
   *  element's; none before its first step, none for a cover or a build */
  const stepsOf = (element, run, since) => { try { return lane === 'matter' && run.job.why !== 'cover' ? require('./matter-answer.cjs').stepsOfRun(root, element, run.job.chat, run.session, since) : [] } catch { return [] } }

  function status(element) {
    const run = live.get(element)
    const state = load(element)
    const since = run ? Date.parse(run.rec.startedAt) || 0 : 0
    const act = run ? actOf(element, since) : null
    const steps = run ? stepsOf(element, run, since) : []
    return { ok: true, running: run ? { chat: run.job.chat, why: run.job.why, startedAt: run.rec.startedAt, ...(act ? { act } : {}), ...(steps.length ? { steps } : {}), ...(lane === 'build' ? { title: run.job.title, pass: run.job.pass, phase: run.stopped ? 'stopping' : run.phase, ...(run.port ? { port: run.port } : {}) } : {}) } : null,
      queue: state.queue.map((j) => ({ chat: j.chat, why: j.why, at: j.at, ...(lane === 'build' ? { title: j.title } : {}) })), ...(state.waiting && !run ? { waiting: state.waiting } : {}) }
  }

  /** The core started again (a build, a crash): a run it left «running» died with it — the same matter goes on first, in its own
   *  conversation, told why (never a repeated outward act) and what it was doing: the words that started it may not have reached the
   *  conversation; then what was queued. A run cut before its program began (no pid — its copy was being made) starts anew. */
  function restart(element) {
    const state = load(element)
    const cut = state.running
    if (cut?.pid) try { if (stale(cut.pid, cut.session)) log(`[${tag}] ${element}: ${cut.chat} — the run the stopped core left was still alive: ended`) } catch { /* the next start decides */ }
    if (cut?.chat && UUID.test(String(cut.session ?? ''))) {
      const note = `⟦node · run-cut⟧ The core restarted in the middle of your run (started ${cut.startedAt}). Go on from where you stopped: your conversation holds what you already did — never repeat a message, a payment or a publication.`
      const began = !cut.text || (cut.pid && (state.ran[cut.chat] === cut.session || transcript(element, cut)))
      const text = !began ? cut.text : cut.text ? `${note} Its task was:\n${cut.text}` : note
      // first, whatever its why: it was already running; words queued for the same matter ride in the same run
      const same = state.queue.find((j) => placeOf(j) === placeOf(cut))
      const head = { ...(lane === 'build' ? { lane, pass: cut.pass ?? 'main', kind: 'build' } : {}), chat: cut.chat, session: cut.session, why: cut.why ?? 'step', model: cut.model ?? null, effort: cut.effort ?? null, title: cut.title ?? '', text: same ? `${text}\n\n${same.text}` : text, at: 0 }
      state.queue = [head, ...state.queue.filter((j) => j !== same)]
      log(`[${tag}] ${element}: ${cut.chat} was running when the core stopped — it goes on first, in its own conversation`)
    } else if (cut?.why === 'cover') {
      // 971-4: a cover has no conversation to go on in — dropped; the matter asks for it again at its next answer (an hour later)
      log(`[${tag}] ${element}: ${cut.chat}'s cover run was cut by the core's stop — dropped, the matter asks again`)
    }
    state.running = null
    const next = state.queue.shift()
    save(element, state)
    return next && !live.has(element) ? startQueued(element, next, state) : { ok: true, idle: true }
  }

  return { submit, status, stop, restart, poke, renewed, freed, busy: (element) => live.has(element) }
}

module.exports = { endStale, WHY, LANES, PASSES, BUILD_ENV, GIVE_WAY, buildSession, limitHold, MODELS, EFFORTS, KINDS, BY, RUN_ENV, tokensOf, ownOf, jobOf, enqueue, withLaws, taskText, runArgs, coverModel, readLine, readState, stateFile, terminalChild, createRunner }
