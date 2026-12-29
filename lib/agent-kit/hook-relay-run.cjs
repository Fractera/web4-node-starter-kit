// THE CORE'S SIDE OF THE HOOK RELAY (node step 811-5a). `lib/agent-kit/hook-relay.cjs` (run by a walled element's session as `fe-<id>`)
// posts a hook event here through the door `/api/node/hook-relay`; this file runs the REAL hook — a script of the core — as the node's
// user, exactly as the bridge would have run it in that element's session on a home computer.
// 🔒 A FIXED LIST: a name maps to one script of the core; nothing else ever runs. The element id passed to the script is the caller's —
// proved by its own key at the door — never a word of the request; the one free argument (the pulse's event) is checked against its list.
// 🔒 The script runs in the element's own folder (the hooks and the skills server read the session's folder from `cwd`), with the node's
// environment (its own scripts, as before) and the element's own Claude folder as CLAUDE_CONFIG_DIR when it has one (limits, pulse).
const path = require('node:path')
const fs = require('node:fs')
const { spawn } = require('node:child_process')

const PULSE_EVENTS = new Set(['turn-start', 'turn-end', 'turn-error', 'session-end', 'turn-work'])
const PROGRESS_KINDS = new Set(['build', 'work', 'messenger'])
const MAX_OUT = 1024 * 1024

/** name → how to run it: script (from the node's root) and its arguments for the caller `id`. */
function planOf(root, name, id, arg, dir = null) {
  const lib = (...p) => path.join(root, 'lib', 'agent-kit', ...p)
  const coreHook = (f) => path.join(root, '.claude', 'hooks', f)
  switch (name) {
    // 839-7 (the owner, Telegram 929: a walled element's agent blocked — «Cannot find module …/shadcn-skills.mjs», the boundary hook not
    // found): the element's OWN gates of its settings.local.json are scripts of the core too; on a server they come through the relay and
    // the core runs them for the caller — the boundary gate with the caller's own folder and data (from its key, never from the request).
    case 'boundary': return dir ? { script: path.join(root, 'scripts', 'element-boundary-hook.mjs'), args: ['--dir', dir, '--data', path.join(root, 'data', 'services', id), '--root', root], gate: true } : null
    case 'shadcn-skills': return { script: coreHook('shadcn-skills.mjs'), args: [] }
    case 'parts-gate': return { script: coreHook('parts-gate.mjs'), args: [] }
    case 'design-start': return { script: coreHook('interface-design-start.mjs'), args: [] }
    case 'record': return { script: lib('memory', 'record.cjs'), args: [id] }
    // 968-A4: the element's chat from its session — the script runs the element's own `scripts/chat.mjs` AS the element (asElement)
    case 'chat-keep': return { script: lib('memory', 'chat-keep.cjs'), args: [id] }
    case 'brief': return { script: lib('memory', 'brief.cjs'), args: [id] }
    case 'recall': return { script: lib('memory', 'recall.cjs'), args: [id] }
    case 'window': return { script: lib('window.cjs'), args: [id] }
    case 'limits': return { script: lib('limits.cjs'), args: [id] }
    // 989-2: the session's kind rides as its one argument (`work` — the draft alone); any other word is dropped, never passed on
    case 'progress': return { script: lib('progress.cjs'), args: [root, id, ...(PROGRESS_KINDS.has(arg) ? [arg] : [])] }
    // 1012-1: the fence of the person's Chrome — only the fence; the main agent's own check never runs for an element
    case 'chrome-fence': return { script: lib('chrome-lock.cjs'), args: ['fence'] }
    case 'guard-wait': return { script: lib('guard-wait.cjs'), args: [] }
    // 1036-6: a key of «whose hour is it» is taken without a model behind the wall as well; the router itself stands aside there, so its hook is relayed as this hand
    case 'clock-press': return { script: lib('clock-press.cjs'), args: [id] }
    // 989-1: who speaks — the voice line on the reply; the session kind rides as its one argument («work», «work+matter»)
    case 'voice': { const m = /^(build|work|messenger)(\+matter)?$/.exec(String(arg || '')); return m ? { script: lib('voice.cjs'), args: [root, id, m[1], ...(m[2] ? ['matter'] : [])] } : null }
    // 983-6: the person's words into a build that runs — after a tool call, or holding its end
    case 'build-words': return ['post', 'stop'].includes(arg) ? { script: lib('build-words.cjs'), args: [id, arg] } : null
    case 'pulse': return PULSE_EVENTS.has(arg) ? { script: lib('pulse.cjs'), args: [id, arg] } : null
    case 'github-push': return { script: path.join(root, 'scripts', 'element-github-push.mjs'), args: [id] }
    case 'mcp:skills': return { script: lib('skills', 'mcp.mjs'), args: [], mcp: true }
    default: return null
  }
}

/** The names the bridge may give a walled session (and the door accepts). */
const NAMES = ['record', 'chrome-fence', 'chat-keep', 'brief', 'recall', 'window', 'limits', 'progress', 'pulse', 'github-push', 'mcp:skills', 'boundary', 'shadcn-skills', 'parts-gate', 'design-start', 'guard-wait', 'build-words', 'voice', 'clock-press']

/** Which relay name a hook script of the core is — by its file (the bridge maps a session's hooks with it). */
const BY_FILE = { 'clock-press.cjs': 'clock-press', 'route-hook.cjs': 'clock-press', 'record.cjs': 'record', 'chrome-lock.cjs': 'chrome-fence', 'chat-keep.cjs': 'chat-keep', 'brief.cjs': 'brief', 'recall.cjs': 'recall', 'window.cjs': 'window', 'limits.cjs': 'limits', 'progress.cjs': 'progress', 'pulse.cjs': 'pulse', 'guard-wait.cjs': 'guard-wait', 'voice.cjs': 'voice', 'build-words.cjs': 'build-words' }

/**
 * 818-3 (the red team 817 H2, measured 2026-11-20: an element posted `record` with the MAIN agent's transcript as `transcript_path`, and
 * the node — reading as its own user — copied 9 lines of that conversation into the diary as the element's and into its vectors).
 * A session's own conversation is the one file whose folder is named EXACTLY after the element's folder (Claude Code names a project by
 * its cwd: every character but a letter or a digit → «-»), inside `projects/` of a Claude home; links resolved first. Exact, never a prefix: «…-user-root» is a
 * prefix of «…-user-root-shop». No path — nothing to read, allowed.
 * @returns {string|null} why it is refused, or null
 */
function transcriptRefusal(dir, stdin) {
  let input = null
  try { input = JSON.parse(stdin || '{}') } catch { return null }
  const p = input && typeof input.transcript_path === 'string' ? input.transcript_path : ''
  if (!p) return null
  let real = ''
  try { real = fs.realpathSync(p) } catch { return 'the transcript does not exist' }
  let own = dir
  try { own = fs.realpathSync(dir) } catch { /* the folder as given */ }
  const project = own.replace(/[^a-zA-Z0-9]/g, '-')
  if (!real.endsWith('.jsonl')) return 'not a transcript'
  if (path.basename(path.dirname(real)) !== project) return "the transcript is not this element's own session"
  if (path.basename(path.dirname(path.dirname(real))) !== 'projects') return "the transcript is not in a Claude home's projects"
  return null
}

/**
 * Run one relayed event for the element `id` (already proved by its key).
 * @param {{ root: string, id: string, dir: string, name: string, arg?: string|null, stdin?: string, timeoutMs?: number, env?: object }} o
 * @returns {Promise<{ ok: boolean, stdout?: string, stderr?: string, code?: number, error?: string }>}
 */
function runRelayed({ root, id, dir, name, arg = null, stdin = '', timeoutMs = 60_000, env = process.env }) {
  const plan = planOf(root, name, id, arg, dir)
  if (!plan) return Promise.resolve({ ok: false, error: `not a relayed hook: ${String(name).slice(0, 40)}` })
  if (!fs.existsSync(plan.script)) return Promise.resolve({ ok: false, error: 'the hook is not in this core' })
  // 968-A4: the chat writer reads the same session log — the same refusal of another folder's conversation (818-3)
  if (name === 'record' || name === 'chat-keep') {
    const why = transcriptRefusal(dir, stdin)
    if (why) return Promise.resolve({ ok: false, error: `${name} refused: ${why}` })
  }
  const own = path.join(root, 'data', 'services', id, 'claude')
  const childEnv = { ...env }
  delete childEnv.CLAUDE_CONFIG_DIR
  if (fs.existsSync(own)) childEnv.CLAUDE_CONFIG_DIR = own
  return new Promise((resolve) => {
    let stdout = ''
    let stderr = ''
    let done = false
    const child = spawn(process.execPath, [plan.script, ...plan.args], { cwd: dir, env: childEnv, stdio: ['pipe', 'pipe', 'pipe'] })
    const end = (r) => { if (done) return; done = true; clearTimeout(timer); resolve(r) }
    // a gate that ran out of time holds the call (exit 2); any other hook simply ends
    const timer = setTimeout(() => { try { child.kill('SIGKILL') } catch { /* gone */ } end(plan.gate ? { ok: true, stdout, stderr: `${stderr}The boundary gate did not decide in time — the call is held.\n`, code: 2 } : { ok: true, stdout, stderr, code: 0 }) }, timeoutMs)
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    // An MCP request: the answer is the line with the request's id; a notification has none — the server is closed at once.
    let wantId
    if (plan.mcp) { try { wantId = JSON.parse(stdin).id } catch { wantId = undefined } }
    child.stdout.on('data', (c) => {
      if (stdout.length < MAX_OUT) stdout += c
      if (plan.mcp && wantId !== undefined && stdout.split('\n').some((l) => { try { return JSON.parse(l).id === wantId } catch { return false } })) child.stdin.end()
    })
    child.stderr.on('data', (c) => { if (stderr.length < MAX_OUT) stderr += c })
    child.on('error', (e) => end({ ok: false, error: e.message }))
    child.on('close', (code) => end({ ok: true, stdout, stderr, code: code ?? 0 }))
    child.stdin.on('error', () => { /* the hook did not read its input */ })
    child.stdin.write(plan.mcp ? `${stdin.trim()}\n` : stdin)
    if (!plan.mcp || wantId === undefined) child.stdin.end()
  })
}

/**
 * The bridge's side: a walled session's hooks (the object of `--settings` `hooks`) with every core script replaced by the relay. A hook
 * of the core not in the list is dropped — an element user could not read it anyway — and named in `dropped`.
 * @param {object|null} hooks  @param {{ node: string, relay: string }} at
 */
function relayHooks(hooks, at) {
  const dropped = []
  if (!hooks) return { hooks: null, dropped }
  const out = {}
  for (const [event, groups] of Object.entries(hooks)) {
    const list = []
    for (const g of groups) {
      const hs = (g.hooks || []).map((h) => relayOne(h, at)).filter((h) => h || (dropped.push(event), false))
      if (hs.length) list.push({ ...g, hooks: hs })
    }
    if (list.length) out[event] = list
  }
  return { hooks: Object.keys(out).length ? out : null, dropped }
}

/** One hook (exec form `{command, args}` or shell form `node <script> <args>`) → its relay twin, or null. */
function relayOne(h, at) {
  if (!h || h.type !== 'command') return null
  const exec = Array.isArray(h.args)
  const words = exec ? h.args : String(h.command || '').trim().split(/\s+/).slice(1)
  const file = path.basename(String(words[0] || ''))
  const name = BY_FILE[file]
  if (!name) return null
  // the pulse and the build's words keep their event (the last word); every other relayed hook needs nothing but the caller, which the door knows
  const arg = name === 'pulse' || name === 'build-words' ? words[words.length - 1] : name === 'voice' ? `${words[3] || 'build'}${words[4] === 'matter' ? '+matter' : ''}`
    : name === 'progress' && PROGRESS_KINDS.has(words[3]) ? words[3] : null
  const tail = arg ? [name, arg] : [name]
  const { args: _a, command: _c, ...rest } = h
  return exec ? { ...rest, command: at.node, args: [at.relay, ...tail] } : { ...rest, command: [q(at.node), q(at.relay), ...tail].join(' ') }
}

const q = (s) => (/^[A-Za-z0-9_./@+-]+$/.test(s) ? s : `'${String(s).replace(/'/g, `'\\''`)}'`)

/** The statusLine of a walled session: the limits line through the relay. */
function relayLine(line, at) {
  if (!line) return null
  const r = relayOne(line, at)
  return r ? { ...r, type: 'command' } : null
}

module.exports = { NAMES, planOf, runRelayed, relayHooks, relayOne, relayLine, transcriptRefusal }
