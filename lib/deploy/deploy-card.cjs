'use strict'
// «РАЗВЕРНУТЬ» INSIDE TELEGRAM — what a deploy card shows, its press, its course and its end (node step 1008-1). Roma, 2026-12-23
// (fractera.ai, Telegram 1444): «у меня нет никакого выбора кроме как запустить развёртывание через сайт … это требует переход на сайт и
// совершенно другой пользовательский интерфейс недопустимо … решение которое возвращает кнопку и выполнение действия прямо из Telegram мини
// приложения». An agent's session in auto mode is rightly refused when it changes a live site: the act belongs to the person, so it stands
// where the person is. The card (`npm run ask-person -- --check deploy:<id>`) → its window in the Pult (lib/node/tg-app/deploy-window.cjs) →
// the press, signed by Telegram (lib/node/tg-app/deploy-door.ts) → the same deployment as the panel's button (scripts/deploy-elements.mjs).
// 🔒 WHAT WAS SHOWN IS WHAT GOES LIVE: the card holds a fingerprint — the element's code, committed and unsaved (1008-2: its records and the
//    person's items are not code); a press on another one changes nothing, the window shows the new list and asks again.
// 🔒 THE CARD CLOSES BY EFFECT: the running commit holds the card's one and the site answers — then the core closes it, never a word.
// Read by the door (the core's process) and by plain scripts — plain JS, the root always given. No model here.
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const asks = require('../node/person-asks.cjs')
const paths = require('../web4-items/paths.cjs')
const { pendingPreview } = require('./preview-lock.cjs')
const { git, codeEdits, differs, runningOf, printOf, COMPARED } = require('./element-code.cjs')
const { previousOf } = require('./previous-version.cjs')
const deployLock = require('./deploy-lock.cjs')
const liveLog = require('./live-log.cjs')

const LINES = 5
const LINE_MAX = 160
const SUBJECTS = 20
/** A press waits in the queue at most this long: later the person presses again. */
const PRESS_MS = 60 * 60_000
/** Between the press and the first record of the deployment's own process. */
const START_MS = 45_000

const json = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null } }
const entryOf = (root, id) => (json(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'))?.services ?? []).find((s) => s.id === id) ?? null
const cleanLines = (list) => (Array.isArray(list) ? list : []).filter((x) => typeof x === 'string').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, LINES).map((x) => (x.length > LINE_MAX ? `${x.slice(0, LINE_MAX - 1).trimEnd()}…` : x))

/** How long the last deployment of this element took: its record, else its log (the first line carries the start). */
function usual(root, id) {
  try {
    const lines = fs.readFileSync(path.join(root, 'logs', 'deploy-history.jsonl'), 'utf8').split(/\r?\n/).filter(Boolean)
    for (let i = lines.length - 1; i >= 0; i--) { const e = JSON.parse(lines[i]); if (e.id === id && e.ok && e.seconds > 5) return e.seconds }
  } catch { /* no record yet */ }
  try {
    const log = liveLog.logPath(root, 'deploy', id)
    const from = Date.parse(/^▶ (\S+)/.exec(fs.readFileSync(log, 'utf8'))?.[1] ?? '')
    const s = Math.round((fs.statSync(log).mtimeMs - from) / 1000)
    return s > 5 && s < 3600 ? s : null
  } catch { return null }
}

/** The public address of an element, or null. */
const siteOf = (root, id, dir) => { try { return require('../node/tg-menu.cjs').elementSite(root, id, () => dir) } catch { return null } }
function nameOf(root, id, dir) {
  let passportName = null
  try { const p = require('../web4-items/element-props.cjs').readElementProps(dir); passportName = typeof p?.name === 'string' ? p.name : null } catch { /* the address then */ }
  return require('../web4-items/name-file.cjs').displayName(id, { root, passportName, address: paths.addressOf(id, root) ?? id })
}

/** The agent's own report on this very commit (TASK-REPORT.json written in it) — an older report says nothing of a newer commit. */
function reported(dir, head) {
  if ((git(dir, ['log', '-1', '--format=%H', '--', 'TASK-REPORT.json']) ?? '').trim() !== head) return []
  try { return cleanLines(JSON.parse(git(dir, ['show', 'HEAD:TASK-REPORT.json']) ?? '{}').done) } catch { return [] }
}

/**
 * What would go live now. `lines` — what changes for a visitor in the asker's words; none — the report on the commit, else the commits.
 * → { ok: true, id, name, site, commit, running, count, subjects, lines, more, dirty, settings, seconds, print } | { ok: false, reason }
 * @param {string} root @param {string} id @param {{ lines?: string[] }} [o]
 */
function facts(root, id, { lines = [] } = {}) {
  const entry = entryOf(root, id)
  if (!entry) return { ok: false, reason: 'no-element' }
  const dir = paths.itemDirAt(root, id, entry.kind)
  const stamp = json(path.join(dir, '.install-stamp.json'))
  if (!stamp) return { ok: false, reason: 'not-installed' }
  const commit = git(dir, ['rev-parse', 'HEAD'])?.trim() || null
  if (!commit) return { ok: false, reason: 'no-code' }
  const running = runningOf(dir)
  const range = running ? `${running}..${commit}` : null
  // 1008-2: the commits that touch the site's code — a record of the agent or an added item is nothing new for a visitor
  const subjects = range ? (git(dir, ['log', '--no-merges', '--format=%s', '-n', String(SUBJECTS), range, ...COMPARED]) ?? '').split('\n').filter(Boolean) : []
  const count = range ? Number((git(dir, ['rev-list', '--count', '--no-merges', range, ...COMPARED]) ?? '0').trim()) : null
  const changed = codeEdits(dir)
  // the settings the element owns are newer than its last build — a rebuild carries them (the panel's page counts it the same way)
  const builtAt = Date.parse(stamp.builtAt ?? stamp.at ?? '')
  let props = null
  try { props = require('../web4-items/element-props.cjs').readElementProps(dir) } catch { /* none */ }
  const owns = props?.settings?.owns ?? []
  const settings = owns.some((f) => ['design-config.json', 'app-config.json', 'platform-config.json'].some((n) => { try { return fs.statSync(path.join(dir, f, n)).mtimeMs > builtAt } catch { return false } }))
  const said = cleanLines(lines)
  const report = said.length ? said : reported(dir, commit)
  const shown = report.length ? report : cleanLines(subjects)
  return {
    ok: true, id, name: nameOf(root, id, dir), site: siteOf(root, id, dir), commit, running, count, subjects: subjects.map((s) => s.slice(0, LINE_MAX)),
    lines: shown, said: said.length > 0, more: report.length ? 0 : Math.max(0, (count ?? 0) - shown.length), dirty: changed.length, settings, seconds: usual(root, id),
    // the installer builds beside the running version only where the passport names `runtime.distDirEnv`; any other element stops for its build
    open: !!props?.runtime?.distDirEnv,
    print: printOf(dir, commit, changed), nothing: !!running && !differs(dir, running, commit) && changed.length === 0 && !settings,
  }
}

/** The card's own words of refusal at its birth (English — an agent reads them), or null. */
function refusal(f, id) {
  if (f.ok) return f.nothing ? `«${f.name}» already serves the code of its last commit ${f.commit.slice(0, 7)} — there is nothing to deploy; say so to the person` : null
  return f.reason === 'no-element' ? `no element ${id} on this node` : f.reason === 'not-installed' ? `${id} is not installed yet` : `${id} has no commit`
}

const find = (root, id) => asks.read(root).find((a) => a.id === id && typeof a.check === 'string' && a.check.startsWith('deploy:')) ?? null
const isOpen = (a) => !!a && !a.doneAt && !a.droppedAt
const busy = (a) => a?.deployRun?.state === 'running' || a?.deployRun?.state === 'queued'

/** The deployment of the panel's button, for this card — outside the core's process tree (spawn-free), its end known by the card. */
function launch(root, id, card) {
  spawnSync(process.execPath, [path.join(root, 'scripts', 'spawn-free.mjs'), path.join(root, 'scripts', 'deploy-elements.mjs'), id], { cwd: root, env: { ...process.env, FRACTERA_DEPLOY_CARD: card }, windowsHide: true, stdio: 'ignore', timeout: 10_000 })
}

/**
 * The person's press. `print` — the fingerprint the window showed; `by` — who pressed (Telegram's signed id).
 * → { ok: true, already?, queued? } | { ok: false, reason, sheet? }. A second quick press finds the first and starts nothing.
 * @param {string} root @param {string} cardId @param {{ print?: string | null, by?: string | null, start?: Function, now?: number }} [o]
 */
function press(root, cardId, { print = null, by = null, start = launch, now = Date.now() } = {}) {
  const a = find(root, cardId)
  if (!isOpen(a)) return { ok: false, reason: 'gone' }
  if (busy(a) && status(root, cardId, { now, start }).state !== 'failed') return { ok: true, already: true }
  const id = a.check.slice('deploy:'.length)
  const f = facts(root, id, { lines: a.deploy?.said ? a.deploy.lines : [] })
  if (!f.ok) return { ok: false, reason: f.reason }
  if (print !== f.print) { asks.setDeploy(root, cardId, { deploy: f }); return { ok: false, reason: 'changed', sheet: f } }
  if (pendingPreview(root, id)) return { ok: false, reason: 'preview-pending' }
  const lock = deployLock.readState()
  const at = new Date(now).toISOString()
  const run = { by, print, commit: f.commit, pressedAt: at }
  if (lock?.running) { asks.setDeploy(root, cardId, { deployRun: { ...run, state: 'queued' } }); return { ok: true, queued: true } }
  asks.setDeploy(root, cardId, { deployRun: { ...run, state: 'running', startedAt: at } })
  start(root, id, cardId)
  return { ok: true }
}

/** The version that was live before the one that runs now — «Вернуть прежнюю версию» of the window's end; an element on a tag of Fractera — null.
 *  Its words: what its own deploy card told the person, else the commit's. */
async function backTo(root, id) {
  const entry = entryOf(root, id)
  const p = entry ? await previousOf(root, id, paths.itemDirAt(root, id, entry.kind)) : null
  if (!p?.commit) return null
  const told = p.card ? find(root, p.card)?.deploy : null
  return { version: p.version, subject: cleanLines([told?.said ? told.lines.join(' · ') : p.subject || p.version])[0] ?? p.version, at: p.at ?? null }
}

/**
 * 1008-3 (R7): the person's press of «Вернуть» in the window of a deployment that is over. `to` — the version the window showed: another one now —
 * nothing is started, the window shows it. The code comes back by a new commit (version-back.mjs) and goes live as a card of its own — `text` its
 * words — so the course is watched, closed and answered as any deployment. → { ok: true, card, already? } | { ok: false, reason, back? }
 * @param {string} root @param {string} cardId @param {{ to?: unknown, by?: string | null, text: string, start?: Function, now?: number }} o
 */
async function bringBack(root, cardId, { to, by = null, text, start = launch, now = Date.now() }) {
  const a = find(root, cardId)
  if (!a || a.deployRun?.state !== 'done') return { ok: false, reason: 'gone' }
  const id = a.check.slice('deploy:'.length)
  const prev = await backTo(root, id)
  const { versionBack } = await import('../web4-items/version-back.mjs')
  // from here to the card nothing waits: a second press that came meanwhile finds the first one's card and starts nothing
  const going = asks.open(root).find((x) => x.check === a.check && busy(x))
  if (going) return { ok: true, card: going.id, already: true }
  if (!prev) return { ok: false, reason: 'no-previous' }
  if (prev.version !== to) return { ok: false, reason: 'changed', back: prev }
  if (pendingPreview(root, id)) return { ok: false, reason: 'preview-pending' }
  if (deployLock.isRunning()) return { ok: false, reason: 'already-running' }
  const r = versionBack(paths.itemDirAt(root, id, entryOf(root, id)?.kind), prev.version)
  if (!r.ok) return { ok: false, reason: r.error }
  const f = facts(root, id, { lines: [prev.subject] })
  if (!f.ok) return { ok: false, reason: f.reason }
  const at = new Date(now).toISOString()
  const card = asks.add(root, { text, check: a.check, by: a.by ?? 'build', deploy: f })
  asks.setDeploy(root, card.id, { deployRun: { by, print: f.print, commit: f.commit, pressedAt: at, state: 'running', startedAt: at, back: { ...prev, left: a.deploy.commit.slice(0, 7) } } })
  start(root, id, card.id)
  return { ok: true, card: card.id }
}

/** The other deployment has ended: the oldest waiting press starts now — its version unchanged and the press not older than an hour. */
function startNext(root, { start = launch, now = Date.now() } = {}) {
  if (deployLock.isRunning()) return null
  const waiting = asks.open(root).filter((a) => a.deployRun?.state === 'queued').sort((x, y) => (x.deployRun.pressedAt < y.deployRun.pressedAt ? -1 : 1))
  for (const a of waiting) {
    const id = a.check.slice('deploy:'.length)
    const f = facts(root, id, { lines: a.deploy?.said ? a.deploy.lines : [] })
    if (!f.ok || f.print !== a.deployRun.print || now - Date.parse(a.deployRun.pressedAt) > PRESS_MS) { asks.setDeploy(root, a.id, { ...(f.ok ? { deploy: f } : {}), deployRun: { state: 'again', reason: f.ok && f.print === a.deployRun.print ? 'late' : 'changed' } }); continue }
    asks.setDeploy(root, a.id, { deployRun: { ...a.deployRun, state: 'running', startedAt: new Date(now).toISOString() } })
    start(root, id, a.id)
    return a.id
  }
  return null
}

/** Where the card stands: ask · again · queued · building · switching · checking · done · failed — read from the records at every question. */
function status(root, cardId, { now = Date.now(), start = launch } = {}) {
  const a = find(root, cardId)
  if (!a) return { state: 'gone' }
  const id = a.check.slice('deploy:'.length)
  const run = a.deployRun ?? null
  const base = { id, name: a.deploy?.name ?? id, site: a.deploy?.site ?? null, usual: a.deploy?.seconds ?? null, open: a.deploy?.open !== false, ...(run?.back ? { returned: run.back.subject } : {}) }
  if (a.droppedAt) return { ...base, state: 'gone' }
  if (!run) return { ...base, state: a.doneAt ? 'done' : 'ask' }
  if (run.state === 'done' || run.state === 'failed') return { ...base, state: run.state, seconds: run.seconds ?? null, seen: run.seen ?? null, cause: run.cause ?? null, previousUp: run.previousUp ?? null, log: run.state === 'failed' ? liveLog.tail(liveLog.logPath(root, 'deploy', id), 40) : [] }
  if (run.state === 'again') return { ...base, state: 'again', reason: run.reason ?? 'changed' }
  const lock = deployLock.readState()
  if (run.state === 'queued') {
    // the one it waited for is gone and its end told nobody (a killed process): the person's own window starts what they pressed
    if (!lock?.running) { startNext(root, { start, now }); const b = find(root, cardId); if (b?.deployRun?.state !== 'queued') return status(root, cardId, { now, start }) }
    const other = lock?.current ?? lock?.queue?.[0] ?? null
    return { ...base, state: 'queued', behind: other ? nameOf(root, other, paths.itemDirAt(root, other, entryOf(root, other)?.kind)) : null }
  }
  const since = Date.parse(run.startedAt)
  const elapsed = Math.max(0, Math.round((now - since) / 1000))
  const mine = !!lock && Date.parse(lock.startedAt) >= since - 2000 && (lock.queue ?? []).includes(id)
  if (mine && lock.running) {
    const log = liveLog.tail(liveLog.logPath(root, 'deploy', id), 400)
    const from = log.findLastIndex((l) => l.startsWith('▶ '))
    const own = from >= 0 && Date.parse(/^▶ (\S+)/.exec(log[from])?.[1] ?? '') >= since - 2000 ? log.slice(from) : []
    const has = (re) => own.some((l) => re.test(l))
    return { ...base, state: has(/^■ готово/) ? 'checking' : has(/^\s*собран( в |$)/) ? 'switching' : 'building', elapsed, retry: has(/^↻ /), log: own.slice(-14) }
  }
  if (now - since < START_MS && !mine) return { ...base, state: 'building', elapsed, log: [] }
  // its process is gone and nobody wrote the end — the lock's own reading has marked it cut
  const cut = { ...run, state: 'failed', seconds: elapsed, cause: { kind: 'cut', detail: '' }, previousUp: true, endedAt: new Date(now).toISOString() }
  asks.setDeploy(root, cardId, { deployRun: cut })
  return status(root, cardId, { now, start })
}

/** The site from outside; the network itself silent — the element on this computer. → { ok, how: 'outside' | 'here' | null, code } */
async function probe(root, id, site, { fetchImpl = fetch, tries = 4, pause = 3000 } = {}) {
  const port = entryOf(root, id)?.port
  const look = async (url) => { try { return (await fetchImpl(url, { signal: AbortSignal.timeout(8000), redirect: 'follow', headers: { 'cache-control': 'no-cache' } })).status } catch { return 0 } }
  let code = 0
  for (let i = 0; site && i < tries; i++) {
    code = await look(site)
    // a closed site answers its guest with a sign-in or a refusal — it answers; only silence and 5xx are not an answer
    if (code > 0 && code < 500) return { ok: true, how: 'outside', code }
    if (i < tries - 1) await new Promise((r) => setTimeout(r, pause))
  }
  if (site && code >= 500) return { ok: false, how: 'outside', code }
  const here = port ? await look(`http://127.0.0.1:${port}/`) : 0
  return { ok: here > 0 && here < 500, how: here > 0 ? 'here' : null, code: here }
}

/** Does the element serve this commit now (or one that came after it)? */
function isLive(root, a) {
  const id = String(a?.check ?? '').slice('deploy:'.length)
  const entry = entryOf(root, id)
  if (!entry || !a?.deploy?.commit) return false
  const dir = paths.itemDirAt(root, id, entry.kind)
  const running = runningOf(dir)
  return !!running && (running === a.deploy.commit || spawnSync('git', ['-C', dir, 'merge-base', '--is-ancestor', a.deploy.commit, running], { windowsHide: true, timeout: 10_000 }).status === 0)
}

/**
 * A deployment of `id` has ended (scripts/deploy-elements.mjs, whoever started it): every open card of that element learns it.
 * Good and the site answers → the card closes; else a pressed card keeps «Повторить» with the cause. → [{ card, by, ok, text }] — whom to wake.
 */
async function settle(root, id, { ok, seconds = null, cause = null, previousUp = null }, opts = {}) {
  const cards = asks.open(root).filter((a) => a.check === `deploy:${id}`)
  if (!cards.length) return []
  const seen = ok ? await probe(root, id, cards[0].deploy?.site ?? null, opts) : null
  const out = []
  for (const a of cards) {
    const pressed = a.deployRun?.state === 'running'
    const live = ok && isLive(root, a)
    const end = { ...(a.deployRun ?? {}), seconds, endedAt: new Date().toISOString() }
    const what = `card ${a.id} «${a.text}»`
    const back = a.deployRun?.back ?? null
    const pressedWhat = back ? `The person pressed «Вернуть» — the version «${back.subject}» (${back.version}) that was live before ${back.left}` : 'The person pressed «Развернуть»'
    if (live && seen.ok) {
      asks.setDeploy(root, a.id, { deployRun: { ...end, state: 'done', seen: seen.how } })
      asks.done(root, a.id)
      out.push({ card: a.id, by: a.by ?? 'build', ok: true, commit: a.deploy.commit.slice(0, 7), text: `${pressed ? pressedWhat : 'It was deployed from elsewhere'} (${what}): ${id} serves ${a.deploy.commit.slice(0, 7)}, ${a.deploy.site ?? 'no public address'} answers${seen.how === 'here' ? ' on the node’s machine (the network outside was silent — look again)' : ''}, ${seconds ?? '?'} s. The card is closed. ${back ? `The code of ${back.left} is off the site and stays in the element's history: ask the person what was wrong before you offer it again, and tell the element's agent — its folder holds the earlier code now.` : 'Look at the site yourself (npm run eyes), then tell the person in one line.'}` })
    } else if (pressed) {
      const why = ok ? { kind: live ? 'silent' : 'other-commit', detail: live ? `HTTP ${seen.code || '—'}` : '' } : cause ?? { kind: 'unknown', detail: '' }
      asks.setDeploy(root, a.id, { deployRun: { ...end, state: 'failed', cause: why, previousUp } })
      out.push({ card: a.id, by: a.by ?? 'build', ok: false, commit: a.deploy.commit.slice(0, 7), text: `${pressedWhat} (${what}) and it did NOT go live — ${why.kind}${why.detail ? `: ${why.detail}` : ''}; the previous version ${previousUp === false ? 'does NOT answer' : 'keeps serving'}. The window says so and offers «Повторить»; its log — logs/deploy-${id}.log. Find the cause; a new commit is shown to the person anew before their next press.` })
    }
  }
  return out
}

module.exports = { facts, refusal, press, backTo, bringBack, startNext, status, probe, isLive, settle, find, launch, LINES, PRESS_MS }
