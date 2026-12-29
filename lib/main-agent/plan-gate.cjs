// THE PLAN GATE OF AN ELEMENT'S CODE (node step 999).
//
// Roma, 2026-12-22, Telegram 3662: «он должен был на первом этапе рассказать … что он собирается сделать а ты должен был дать оценку может
// он это делать или не может»; 3663: «ты как главный агент оркестра всей системы должен принимать на себя ответственность за каждый
// потраченные токен движет ли у нас к цели или наоборот»; 3665: «ты гарантируешь что теперь разработка любого другого элемента или внесения
// в него изменения будет проходить через согласование плана с тобой». ✗ The same day: «install the open street maps into yourself» — the main
// agent's task said «code now», and about $27 by the list went into a door and a wrong picture; no map was installed.
//
// The road: the element's PLAN with no code → the main agent's assessment (can it be done here · is everything agreed inside, nothing else ·
// how many tokens) → the person's «да» to what they have not seen yet → `approve` → the code. Two locks hold it, not a promise:
//   · `npm run task` (scripts/main-agent-cli.mjs) sends no build task without an approved plan;
//   · the elements' guard (scripts/element-boundary-hook.mjs) refuses a code write in the element's folder, its builder's copy included.
// 🔒 The record is the core's (data/node/plans.json, outside git): an element reads the refusal, never opens the gate itself.
// 🔒 An app of its own (registry `app: "own"`) answers to its own person — the gate leaves it alone.
// 🔒 The lock on the elements' side is on only where the record says `on: true` (`npm run plan -- on`); the task's lock is always on.
// 🔒 THE TWO PLACES (core step 1036; Roma, 2026-12-29, 5905, 5939): the node stands in one place, the element's person lives in another, and
//    three layers part them — time, place, things. A plan that never says which side a fact comes from takes the machine's, the nearest one
//    (✗ «tomorrow 14:00» of Vladivostok kept as 14:00 of Madrid; the browser of a server without a Chrome). So no plan is assessed without its
//    table: `lib/main-agent/two-places.cjs`, the same reading for the elements' plans and for the core's own (`check:steps`).
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const twoPlaces = require('./two-places.cjs')
const { itemDirAt } = require('../web4-items/paths.cjs')

const DEFAULT_HOURS = 24
const MAX_HOURS = 24 * 14
const file = (root) => path.join(root, 'data', 'node', 'plans.json')
const journal = (root) => path.join(root, 'data', 'node', 'plans.jsonl')
const line = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)

/** The element's working data and its own laws — never code: written at any time, plan or no plan (the list of the builder's law 983-5, plus
 *  its CLAUDE.md: section 11 is kept with its person). */
const WORK = [/^development-docs(\/|$)/, /^data(\/|$)/, /^logs(\/|$)/, /^tmp(\/|$)/, /^study(\/|$)/, /^\.claude(\/|$)/, /^\.env\.local$/,
  /^own-service-props(\/|\.json$|$)/, /^(app|platform|design)-config(\/|$)/, /^test-results(\/|$)/, /^claude\.md$/, /\/tg\/_projects\/(.+\/)?items\.json$/]
/** Is this path (inside the element's folder, `/` between names) code? */
const isCode = (inside) => Boolean(inside) && !WORK.some((re) => re.test(inside.toLowerCase()))

function read(root) {
  try {
    const j = JSON.parse(fs.readFileSync(file(root), 'utf8'))
    return { on: j?.on === true, elements: j?.elements && typeof j.elements === 'object' ? j.elements : {} }
  } catch { return { on: false, elements: {} } }
}

function write(root, j, event) {
  fs.mkdirSync(path.dirname(file(root)), { recursive: true })
  const tmp = `${file(root)}.${process.pid}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(j, null, 2) + '\n', 'utf8')
  fs.renameSync(tmp, file(root))
  fs.appendFileSync(journal(root), JSON.stringify({ at: new Date().toISOString(), ...event }) + '\n', 'utf8')
}

/** Its own person decides there — an app of its own is never gated by the project's main agent. */
function ownApp(root, id) {
  try {
    const reg = JSON.parse(fs.readFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8'))
    return (reg.services ?? []).find((s) => s.id === id)?.app === 'own'
  } catch { return false }
}

/** The element's plan as it stands, or null. `open` — approved and in its term, or a template's release is being taken (`release`, beside the
 *  plan: it never touches a plan that waits). */
function planOf(root, id, now = Date.now()) {
  const p = read(root).elements[id]
  if (!p) return null
  const release = Date.parse(p.release?.until ?? '') > now
  return { ...p, state: p.state ?? 'none', byRelease: release, open: release || (p.state === 'approved' && Date.parse(p.until) > now) }
}

function put(root, id, patch, event) {
  const j = read(root)
  j.elements[id] = { ...(j.elements[id] ?? {}), ...patch }
  write(root, j, { element: id, event, ...patch })
  return j.elements[id]
}

/** A plan was asked for: whatever stood before is over — an old approval never covers a new goal. */
const ask = (root, id, goal) => put(root, id, { state: 'asked', goal: line(goal, 600), askedAt: new Date().toISOString(), can: null, tokens: null, assessment: null, said: null, by: null, until: null }, 'asked')

/** The folder of an element by the registry, or null. */
function folderOf(root, id) {
  try {
    const one = (JSON.parse(fs.readFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')).services ?? []).find((s) => s.id === id)
    return one ? itemDirAt(root, id, one.kind) : null
  } catch { return null }
}

/** The plans an element keeps (`development-docs/steps-new/`), the freshest first: `[{ name, text, at }]`; `name` — only that one. */
function plansOf(dir, name = null) {
  const from = dir && path.join(dir, 'development-docs', 'steps-new')
  let names
  try { names = fs.readdirSync(from, { recursive: true }).map(String).filter((f) => f.endsWith('.md') && path.basename(f) !== 'README.md') } catch { return [] }
  return names.filter((f) => !name || f === name || path.basename(f) === path.basename(name)).flatMap((f) => {
    try { const full = path.join(from, f); return [{ name: f.split(path.sep).join('/'), text: fs.readFileSync(full, 'utf8'), at: fs.statSync(full).mtimeMs }] } catch { return [] }
  }).sort((a, b) => b.at - a.at)
}

/**
 * The main agent's assessment of the plan that came back. `file` — the plan's name in the element's `steps-new/`; without it the freshest one.
 * `dir` — the element's folder (the registry's when it is not given). 🔒 «Cannot» needs no table: it opens nothing.
 */
function assess(root, id, { can, tokens, words, file = null, dir = folderOf(root, id) }) {
  if (!['yes', 'partly', 'no'].includes(can)) return { ok: false, error: '--can yes|partly|no — may this plan be done here, by primary sources, on this machine AND for a person who lives elsewhere: another hour, another country, their own phone' }
  if (line(tokens, 200).length < 2) return { ok: false, error: '--tokens "<how much it will cost>" — the price is a part of the assessment' }
  if (line(words, 2000).length < 20) return { ok: false, error: 'the assessment in words: is everything agreed inside, is nothing else, what is impossible and why' }
  let plan = null
  if (can !== 'no') {
    plan = plansOf(dir, file)[0] ?? null
    if (!plan) return { ok: false, error: `${id} keeps no plan${file ? ` «${file}»` : ''} in development-docs/steps-new/ — the plan is a file, and its table «## Two places» is read there; ask it to write one: npm run task -- ${id} --plan-only "…"` }
    const places = twoPlaces.read(plan.text)
    if (!places.ok) return { ok: false, error: `${plan.name}: ${places.why} — not assessed. Send it back: npm run task -- ${id} --plan-only "Add to your plan the table «## Two places»: ${twoPlaces.HEAD}"` }
  }
  return { ok: true, plan: put(root, id, { state: 'assessed', can, tokens: line(tokens, 200), assessment: line(words, 2000), file: plan?.name ?? null, assessedAt: new Date().toISOString() }, 'assessed') }
}

/**
 * The gate opens. `said` — the person's own words (a plan that shows them something new); `mine` — why the main agent's yes is enough (the
 * plan only carries out what the person already ordered). A plan never assessed, or assessed «no», opens nothing.
 */
function approve(root, id, { said = '', mine = '', hours = DEFAULT_HOURS } = {}) {
  const p = read(root).elements[id]
  if (!p || !['assessed', 'approved'].includes(p.state)) return { ok: false, error: `${id} has no assessed plan — first: npm run task -- ${id} --plan-only "…", then npm run plan -- assess ${id} …` }
  if (p.can === 'no') return { ok: false, error: `${id}: the assessment says this plan cannot be done here — a new plan first` }
  if (line(said, 600).length < 2 && line(mine, 600).length < 15) return { ok: false, error: '--said "<the person\'s words>" or --mine "<why the order they already gave covers it>"' }
  const term = Math.min(MAX_HOURS, Math.max(1, Number(hours) || DEFAULT_HOURS))
  return { ok: true, plan: put(root, id, { state: 'approved', said: line(said, 600) || null, by: line(said, 600) ? 'the person' : 'the main agent', mine: line(mine, 600) || null,
    approvedAt: new Date().toISOString(), until: new Date(Date.now() + term * 3_600_000).toISOString() }, 'approved') }
}

/** A template's release is taken into the element: its files were agreed with the release itself. Beside the plan, never instead of it. */
const openForRelease = (root, id, goal, hours = 6) => put(root, id, { release: { goal: line(goal, 200), until: new Date(Date.now() + hours * 3_600_000).toISOString() } }, 'release')
const endRelease = (root, id) => (read(root).elements[id]?.release ? put(root, id, { release: null }, 'release-taken') : null)

/** The gate closes: the work is done, or it left the goal. */
const close = (root, id, why, state = 'closed') => put(root, id, { state, why: line(why, 600), until: null, closedAt: new Date().toISOString() }, state)

/** The lock on the elements' side, on or off for this node. */
function turn(root, on) {
  const j = read(root)
  j.on = Boolean(on)
  write(root, j, { event: on ? 'on' : 'off' })
  return j.on
}

const WAY = 'Write the plan first, no code: the goal in the person\'s own words · what they will see and do, screen by screen — every agreed one, nothing added · what is reused · the table «## Two places» (what is needed | whose it is, the machine\'s or the person\'s | by which road it comes) · what may be impossible here, for a person who lives elsewhere too, each checked · the order with a proof for each part · the price in calls and tokens · what you will not do. Keep it in development-docs/steps-new/, send it: npm run ask-core -- "PLAN: …" (at most 1500 characters, the person\'s language), and end your turn: the core\'s main agent assesses it and opens the gate.'

/** May this element's session write this code now? `{ ok: true }` or the words of the refusal. `inside` — the path inside its folder. */
function mayWrite(root, id, inside, now = Date.now()) {
  if (!id || !isCode(inside)) return { ok: true }
  if (!read(root).on || ownApp(root, id)) return { ok: true }
  const p = planOf(root, id, now)
  if (p?.open) return { ok: true }
  const state = !p || p.state === 'none' ? 'no plan was agreed for this work' : p.state === 'approved' ? `the approved plan's term ended (${p.until.slice(0, 16).replace('T', ' ')} UTC)` : p.state === 'asked' ? 'a plan was asked of you — it is not agreed yet' : p.state === 'assessed' ? 'your plan is assessed and waits for the yes' : `the plan is ${p.state}${p.why ? `: ${p.why}` : ''}`
  return { ok: false, why: `No code without an agreed plan (node step 999, the owner's law of 2026-12-22): ${state}. ${WAY}` }
}

/**
 * A message that starts no new work goes without a plan: the core's answer to the element's own question, «continue from your record» after a stop,
 * a study pass (it writes only its notes), a skill the person agreed to hand over. The elements' lock stands behind it all the same: whatever
 * comes of such a message, no code is written without the agreed plan.
 */
const MESSAGES = [/^answer from the core to «/i, /^continue from your record/i, /^build process, study:/i, /^take the look waiting in your intake/i, /^да, делай\.?$/i]
const isMessage = (text) => MESSAGES.some((re) => re.test(String(text ?? '').trim()))

/** The task that asks for a plan and nothing else — the words the element's agent gets before the goal. */
const PLAN_ONLY = `PLAN ONLY — no code in this task (node step 999; the guard refuses a code write until the plan is agreed). Read what you need, then one plan of at most 50 lines in development-docs/steps-new/ and its short form by npm run reply-core (at most 1500 characters, the person's language): 1) the goal in the person's own words «…»; 2) what they will see and do, screen by screen — every screen named below, none left out, none added; 3) what already exists and is reused; 4) the table «## Two places» — ${twoPlaces.HEAD} — a row for every fact the work rests on (the hour and the day, the country and the language, the device, the browser, the files, the account); nothing of the person's side is used — one line instead of it: «${twoPlaces.NOTHING} — <why>» (without either the plan is not assessed); 5) what may be impossible here or for a person who lives elsewhere, each point checked in a primary source or on this machine, with what you found; 6) the order, each part with its proof; 7) the price in calls and tokens, the heaviest part first; 8) what you will not do. Then done. The core's main agent assesses it, the person says yes, only then the code.`

module.exports = { isMessage, read, planOf, plansOf, folderOf, ask, assess, approve, openForRelease, endRelease, close, turn, mayWrite, isCode, ownApp, PLAN_ONLY, file, journal }
