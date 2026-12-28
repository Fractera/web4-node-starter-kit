// ONE THOUGHT FOR AN ELEMENT'S ENGINE (core step 1011-3; Roma, 2026-12-24, Telegram 4151: «стабильную автономную проактивную архитектуру»). The engine of a matter is code: it
// asks a model only where words must be understood — what comes next (`planner`), what a letter from outside says (`reader`) and whom the person's own records name (`people`). Such a call is the router's bare one
// (router-run.cjs: no tools, no skills, no session, an empty folder, a form to fill in), so it goes past the one slot of the matters' runs and holds nobody up.
// 🔒 The element names a PACK, never a prompt or a folder: the packs and their models stand here; it may only pass on the model its person chose, one of three. 🔒 It runs on the element's own account; the account's limit is weighed first,
// and a limit met on the way comes back as «until when» — the engine keeps its fact and goes on then. 🔒 The journal has no words of the person: the pack, the seconds, the price.
const fs = require('node:fs')
const path = require('node:path')
const routerRun = require('./router-run.cjs')
const { limitHold } = require('./matter-run.cjs')

// 1011-14 (Roma 4448): the planner answers in text on LOW effort — 2–3 s instead of 6–10, its 82 samples as right as before
const PACKS = Object.freeze({ planner: { model: 'sonnet', effort: 'low' }, reader: { model: 'haiku', effort: 'medium' }, people: { model: 'haiku', effort: 'medium' }, 'mail-out': { model: 'haiku', effort: 'medium' }, 'mail-in': { model: 'haiku', effort: 'medium' }, 'mail-sort': { model: 'haiku', effort: 'medium' }, 'mail-ask': { model: 'sonnet', effort: 'low' }, 'mail-draft': { model: 'sonnet', effort: 'low' }, 'mail-rule': { model: 'sonnet', effort: 'low' }, 'mail-offers': { model: 'haiku', effort: 'medium' }, 'mail-gate': { model: 'haiku', effort: 'medium' }, 'mail-route': { model: 'sonnet', effort: 'low' } })
/** core step 1011-11 (Roma, 2026-12-24, Telegram 4252: the field of the planner's chat changes the model): the person's own choice takes the place of the pack's model — one of these, nothing else is heard; Sonnet and Haiku answer on low, as the pack does. */
const BY_PERSON = Object.freeze({ haiku: ['low'], sonnet: ['low'], opus: ['high', 'low', 'medium', 'xhigh', 'max'] })
const chosenOf = (model, effort) => (typeof model === 'string' && Object.hasOwn(BY_PERSON, model) ? { model, effort: BY_PERSON[model].includes(effort) ? effort : BY_PERSON[model][0] } : null)
const INPUT_MAX = 20_000
/** So many thoughts of one element at once; a slower model never makes a pile of processes. */
const AT_ONCE = 3
const TIMEOUT_MS = 90_000
const PAUSE_MS = 30 * 60_000

/** core step 1030, point 6: these calls read foreign letters and pages, so the program gets ONLY what it needs to run, to find its login and to reach the network — by an allow-list, never by the look of a name:
 *  a key of the node called in a new way stays outside by itself. The model has no tools as well (`BARE`); this is the second lock. */
const ENV_ALLOWED = /^(PATH|HOME|USER|LOGNAME|SHELL|TERM|LANG|LANGUAGE|LC_[A-Z]+|TZ|TMPDIR|TMP|TEMP|CLAUDE_CONFIG_DIR|XDG_(CONFIG|DATA|STATE|CACHE)_HOME|XDG_RUNTIME_DIR|(HTTP|HTTPS|ALL|NO)_PROXY|NODE_EXTRA_CA_CERTS|SSL_CERT_(FILE|DIR)|USERPROFILE|USERNAME|HOMEDRIVE|HOMEPATH|APPDATA|LOCALAPPDATA|PROGRAMDATA|PROGRAMFILES|PROGRAMFILES\(X86\)|PROGRAMW6432|COMMONPROGRAMFILES|SYSTEMROOT|SYSTEMDRIVE|WINDIR|COMSPEC|PATHEXT|OS|PROCESSOR_ARCHITECTURE|NUMBER_OF_PROCESSORS|CLAUDE_CODE_GIT_BASH_PATH)$/i
const headEnv = (env) => Object.fromEntries(Object.entries(env ?? {}).filter(([k, v]) => typeof v === 'string' && ENV_ALLOWED.test(k)))

const logFile = (root, element) => path.join(root, 'logs', `decides-${element}.jsonl`)

/**
 * @param {{ root: string, launch: (element: string) => { ok: true, env: object, bin: string } | { ok: false, reason: string }, limits?: (element: string) => any,
 *   decide?: typeof routerRun.decide, now?: () => number }} hands
 */
function createDecider({ root, launch, limits = () => null, decide = routerRun.decide, now = () => Date.now() }) {
  const live = new Map()
  const note = (element, row) => { try { fs.mkdirSync(path.join(root, 'logs'), { recursive: true }); fs.appendFileSync(logFile(root, element), `${JSON.stringify({ at: new Date(now()).toISOString(), ...row })}\n`) } catch { /* a journal never stops a thought */ } }
  const limitOf = (element) => { try { return limits(element) } catch { return null } }

  /** → { ok, decision, model, ms, usd } | { ok: false, reason: 'pack' | 'input' | 'busy' | 'limit' | 'failed' | a launch's own, until? } */
  return async function think(element, { pack, input, model = null, effort = null } = {}) {
    const own = Object.hasOwn(PACKS, String(pack)) ? PACKS[pack] : null, how = own && { ...own, ...chosenOf(model, effort) }
    if (!how) return { ok: false, reason: 'pack', detail: `the pack is one of ${Object.keys(PACKS).join(', ')}` }
    const text = typeof input === 'string' ? input.trim() : ''
    if (!text || text.length > INPUT_MAX) return { ok: false, reason: 'input', detail: `the input is 1 to ${INPUT_MAX} characters` }
    const hold = limitHold(limitOf(element), 'matter', now())
    if (hold) return { ok: false, reason: 'limit', until: hold.until }
    if ((live.get(element) ?? 0) >= AT_ONCE) return { ok: false, reason: 'busy' }
    const l = launch(element)
    if (!l.ok) return { ok: false, reason: l.reason }
    live.set(element, (live.get(element) ?? 0) + 1)
    try {
      const r = await decide(text, { ...how, pack, env: headEnv(l.env), bin: l.bin, timeoutMs: TIMEOUT_MS })
      const cost = { pack, model: r.model, ms: r.ms, ...(Number.isFinite(r.usd) ? { usd: r.usd } : {}), tokens: r.tokens }
      if (r.decision && !r.err) { note(element, { ok: true, ...cost }); return { ok: true, decision: r.decision, model: r.model, ms: r.ms, usd: r.usd ?? null } }
      const limited = /hit your [\w\s-]*limit|usage limit reached/i.test(`${r.err ?? ''} ${r.said ?? ''}`)
      note(element, { ok: false, why: limited ? 'limit' : String(r.err ?? 'no decision').slice(0, 160), ...cost })
      if (!limited) return { ok: false, reason: 'failed', detail: r.err ? 'the call failed' : 'no decision' }
      const l2 = limitOf(element), renewed = ['fiveHour', 'sevenDay'].filter((k) => l2?.[k]?.used >= 95).map((k) => Date.parse(String(l2[k].resetsAt ?? ''))).filter((t) => t > now())
      return { ok: false, reason: 'limit', until: renewed.length ? Math.max(...renewed) : now() + PAUSE_MS }
    } finally { live.set(element, live.get(element) - 1) }
  }
}

module.exports = { createDecider, PACKS, headEnv, chosenOf, AT_ONCE, INPUT_MAX, logFile }
