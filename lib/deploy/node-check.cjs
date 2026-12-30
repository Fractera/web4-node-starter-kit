'use strict'
// THE NODE'S LOOK AT ITSELF, NO MODEL (node step 873-2; the plan: development-steps/new-steps/873/873-2.md, item 1).
// Roma, 2026-11-29 (Telegram 2121): «как это пофиксить чтобы я в любой момент мог сделать обновление без безопасно». An update returns
// the whole node when the node, after it, does not answer as it did before — so «as before» is measured, never assumed:
//   look(root)                  the core (its pm2 process, /api/health → commit and build time, its page and every /_next/static/* asset
//                               the page names) and every element of the registry (off or on, its process, its health door from its
//                               stamp, its `/` below 500), all at once, each probe with its own limit;
//   verdict(before, after, opt) plain lines: the core on the expected commit with its page whole; every element that answered before
//                               answers again (before = null: every element that is on); a new element answers; none is gone;
//   settle(root, before, opt)   waits for cold starts, then a second look 30 s later: a restart count that grew between them is a crash
//                               loop — a failure for an app that was steady in the record, a note for one already growing there;
//   record(root)                the look plus which apps were already restarting (two pm2 lists 10 s apart).
//   newcomer(root, id)          1032: one new element apart, judged as the verdict judges a new one — while the rest of the node works on.
//   probe(url, ms, opt)         one question to one address, always answered within `ms`: a new connection every time, a timer of its own
//                               that holds the process.
// ✗ 1032 (fractera.ai, 2026-12-28; measured here the same day): `fetch` + `AbortSignal.timeout` lied both ways. It reuses connections the
// server has closed meanwhile (after 6 s of a synchronous call 56 of 120 questions to HEALTHY servers came back «no answer» — a good node would be
// returned), and neither holds the process, so a question with no answer let the updater end by itself in the middle of a return.
// Read-only: it starts, stops and writes nothing. ✗ Measurements that lied here (skill use-testing): pm2 «online» for a process in a
// restart loop — hence the counts; «200» from /api/health while a failed build left the page without its chunks — hence the assets.
const fs = require('node:fs')
const http = require('node:http')
const https = require('node:https')
const net = require('node:net')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const paths = require('../web4-items/paths.cjs')
const power = require('../web4-items/element-power.cjs')
const { readElementProps } = require('../web4-items/element-props.cjs')
const { cleanEnv, carriesCore } = require('../node/clean-env.cjs')

const isWindows = process.platform === 'win32'
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')) } catch { return null } }
const inside = (root, dir) => {
  if (typeof dir !== 'string' || !dir) return false
  const rel = path.relative(root, dir)
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))
}
const sameCommit = (a, b) => !!a && !!b && (a.startsWith(b) || b.startsWith(a))
const isOff = (s) => !!(s && s.off && typeof s.off === 'object' && s.off.reason)

/** The node's pm2 apps (by name and by a working folder inside the node — a person's other pm2 apps are not ours). */
function apps(root) {
  const r = spawnSync(isWindows ? 'pm2.cmd' : 'pm2', ['jlist'], { encoding: 'utf8', shell: isWindows, windowsHide: true, stdio: 'pipe', maxBuffer: 64 * 1024 * 1024, env: cleanEnv({ root }) })
  let list = []
  try { const out = String(r.stdout ?? ''); list = JSON.parse(out.slice(out.indexOf('['))) } catch { return null }
  const out = {}
  for (const a of Array.isArray(list) ? list : []) {
    if (!/^fractera-/.test(a?.name ?? '') || !inside(root, a.pm2_env?.pm_cwd ?? a.pm2_env?.cwd)) continue
    // 910-8 C: `since` — when the process last started (pm2's pm_uptime): a return starts again what the update started
    out[a.name] = { status: a.pm2_env?.status ?? 'unknown', restarts: Number(a.pm2_env?.restart_time) || 0, since: Number(a.pm2_env?.pm_uptime) || null, ...(carriesCore(a.pm2_env) ? { marked: true } : {}) }
  }
  return out
}

/** One request on a connection of its own; the timer is the question's, not the socket's: whatever the request does, this ends. */
function ask(url, ms, { headers = {}, body = false } = {}) {
  return new Promise((done) => {
    let req = null
    let status = 0
    let to = null
    const chunks = []
    const end = (r) => { clearTimeout(timer); done(r); try { req?.destroy() } catch { /* gone already */ } }
    const answer = () => ({ status, text: body ? Buffer.concat(chunks).toString('utf8') : '', to })
    // the headers came and the rest did not: the server answers — unless its page is what was asked for
    const timer = setTimeout(() => end(status && !body ? answer() : { status: 0, text: '', error: 'не ответил вовремя' }), Math.max(1, ms))
    try {
      req = (url.startsWith('https:') ? https : http).request(url, { agent: false, headers: { accept: '*/*', 'user-agent': 'node', ...headers } }, (res) => {
        status = res.statusCode ?? 0
        to = res.headers.location ?? null
        res.on('data', (c) => { if (body) chunks.push(c) }) // read to the end: an answer cut off is an error in the element's own log
        res.on('end', () => end(answer()))
        res.on('error', () => end(status && !body ? answer() : { status: 0, text: '', error: 'нет ответа' }))
      })
      req.on('error', () => end(status && !body ? answer() : { status: 0, text: '', error: 'нет ответа' }))
      req.end()
    } catch { end({ status: 0, text: '', error: 'нет ответа' }) }
  })
}

async function probe(url, ms, { follow = false, body = false, headers } = {}) {
  const until = Date.now() + ms
  let at = url
  for (let hop = 0; ; hop++) {
    const r = await ask(at, until - Date.now(), { headers, body })
    if (!follow || hop >= 5 || !r.to || ![301, 302, 303, 307, 308].includes(r.status)) return { status: r.status, text: r.text, ...(r.error ? { error: r.error } : {}) }
    try { at = new URL(r.to, at).href } catch { return { status: r.status, text: r.text } }
  }
}

async function corePart(root, procs) {
  const rt = readJson(path.join(root, 'logs', 'runtime.json'))
  const base = rt?.port ? `http://${rt.hostname || 'localhost'}:${rt.port}` : null
  const app = procs?.['fractera-web4'] ?? null
  if (!base) return { app, base: null, health: { ok: false, status: 0, error: 'no logs/runtime.json' }, page: { ok: false, status: 0, assets: 0, bad: [] } }
  const [h, p] = await Promise.all([probe(`${base}/api/health`, 5000, { body: true }), probe(`${base}/`, 15000, { follow: true, body: true })])
  let j = null
  try { j = JSON.parse(h.text) } catch { /* not JSON — the status says it */ }
  const health = { ok: h.status === 200 && j?.ok !== false, status: h.status, error: h.error, commit: j?.commit ?? null, builtAt: j?.builtAt ?? null, release: j?.release ?? null }
  const urls = [...new Set((p.text.match(/\/_next\/static\/[^"'\s)<>\\]+/g) ?? []).map((u) => u.replace(/&amp;/g, '&')))].slice(0, 40)
  const got = await Promise.all(urls.map(async (u) => ({ u, s: (await probe(`${base}${u}`, 8000)).status })))
  const bad = got.filter((g) => g.s !== 200).map((g) => `${g.u} → ${g.s || 'нет ответа'}`)
  return { app, base, health, page: { ok: p.status > 0 && p.status < 500, status: p.status, error: p.error, assets: urls.length, bad } }
}

/** Does anybody hold this port? Asked by trying to take it: a connection would wake the one who sleeps behind it. */
const held = (port) => new Promise((done) => {
  const s = net.createServer()
  s.once('error', (e) => done(e.code === 'EADDRINUSE'))
  s.listen({ port, host: '127.0.0.1', exclusive: true }, () => s.close(() => done(false)))
})

async function elementPart(root, s, procs) {
  const dir = paths.itemDirAt(root, s.id, s.kind)
  const stamp = readJson(path.join(dir, '.install-stamp.json'))
  const app = procs?.[`fractera-svc-${s.id}`] ?? null
  const out = { id: s.id, kind: s.kind ?? null, born: !!s.born, off: isOff(s), port: Number.isInteger(s.port) ? s.port : null, installed: !!stamp, app, health: null, page: null }
  // 1038-12: one that sleeps until a call answers nobody by itself, so its word is the gatekeeper on its port. ✗ fractera.ai, 30 December 2026:
  // the mail and the browser slept with nobody at their ports, and the update said «checked».
  if (out.port && stamp && power.asleep(s) && readElementProps(dir)?.power?.wakeOnCall === true) out.guarded = await held(out.port)
  if (out.off || !out.port || !stamp) return out
  const base = `http://127.0.0.1:${out.port}`
  const [h, p] = await Promise.all([
    stamp.health ? probe(`${base}${stamp.health}`, 5000) : null,
    probe(`${base}/`, 10000),
  ])
  if (h) out.health = { path: stamp.health, ok: h.status === 200, status: h.status, error: h.error }
  out.page = { ok: p.status > 0 && p.status < 500, status: p.status, error: p.error }
  return out
}

/** One look at the whole node, every probe at once. */
async function look(root) {
  const procs = apps(root)
  const reg = readJson(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'))
  const services = Array.isArray(reg?.services) ? reg.services : []
  const [core, ...elements] = await Promise.all([corePart(root, procs), ...services.map((s) => elementPart(root, s, procs))])
  return { at: new Date().toISOString(), pm2: procs !== null, apps: procs ?? {}, core, elements }
}

const answered = (e) => !!e && !e.off && e.health?.ok === true && e.page?.ok !== false
const why = (r) => (r ? `${r.status || r.error || 'нет ответа'}` : 'не проверялась')

/** What is wrong with an element that must answer, in lines; `b` — the same element in the record. */
function wrongWith(e, b = null) {
  if (!e.installed) return [`${e.id}: не установлен (нет отметки установки)`]
  // a door that does not answer says it all — the page of the same silent server is not a second line
  if (e.health && !e.health.ok) return [`${e.id}: дверь ${e.health.path} не отвечает (${why(e.health)})`]
  return [
    ...(!e.health && b?.health ? [`${e.id}: дверь здоровья пропала`] : []),
    ...(e.page && !e.page.ok ? [`${e.id}: страница / отвечает ${why(e.page)}`] : []),
  ]
}

async function newcomer(root, id) {
  const s = (readJson(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'))?.services ?? []).find((x) => x.id === id)
  if (!s) return [`${id}: пропал из реестра`]
  const e = await elementPart(root, s, apps(root))
  return e.off ? [] : wrongWith(e)
}

/**
 * The verdict of `after` against `before` (null — every element that is on and has a health door must answer).
 * @param {{ commit?: string|null, builtAt?: string|null, builtAfter?: string|null, allowGone?: string[], knownOnly?: boolean }} [opt] the commit the core must run, the build it must run (exact) or a build newer than a moment; ids that may leave the registry; only what the record knew is judged (an element born since is not the update's)
 */
function verdict(before, after, opt = {}) {
  const failures = []
  const c = after.core
  // a core that did not answer in the record is not demanded after (an update started by hand on a broken node); everything else is
  if (before && !before.core?.health?.ok) { /* the core is judged by the elements' answers only */ }
  else if (!c.health.ok) failures.push(`ядро не отвечает: /api/health → ${why(c.health)}`)
  else {
    if (opt.commit && !sameCommit(String(c.health.commit ?? ''), String(opt.commit))) failures.push(`ядро работает на сборке ${c.health.commit ?? '?'}, а должно на ${opt.commit}`)
    // the build itself (its time is baked in at `next build`): the old one after a return, a newer one after an update
    if (opt.builtAt && c.health.builtAt !== opt.builtAt) failures.push(`ядро работает на сборке от ${c.health.builtAt ?? '?'}, а должно на прежней от ${opt.builtAt}`)
    if (opt.builtAfter && !(Date.parse(c.health.builtAt ?? '') > Date.parse(opt.builtAfter))) failures.push(`ядро работает на сборке от ${c.health.builtAt ?? '?'} — она не новее начала обновления (${opt.builtAfter})`)
  }
  // the page and its assets — demanded as the record had them (a page already broken before is not the update's to answer for)
  if (!c.page.ok && (!before || before.core?.page?.ok)) failures.push(`страница ядра не открывается: / → ${why(c.page)}`)
  if (c.page.bad.length && (!before || before.core?.page?.ok && !before.core.page.bad?.length)) failures.push(`у страницы ядра не отвечают ${c.page.bad.length} из ${c.page.assets} файлов /_next/static (первый: ${c.page.bad[0]})`)
  const was = new Map((before?.elements ?? []).map((e) => [e.id, e]))
  for (const e of after.elements) {
    if (e.off) continue
    const b = was.get(e.id)
    if (before && !b && opt.knownOnly) continue
    const expected = before ? (b ? answered(b) : true) : !!e.health
    if (expected) failures.push(...wrongWith(e, b))
  }
  const now = new Set(after.elements.map((e) => e.id))
  for (const b of before?.elements ?? []) {
    if (!now.has(b.id) && !(opt.allowGone ?? []).includes(b.id)) failures.push(`${b.id}: пропал из реестра`)
  }
  return { ok: failures.length === 0, failures }
}

/** Apps whose restart count grew from one pm2 list to the next. */
function grown(a, b) {
  return Object.entries(b ?? {}).filter(([n, x]) => a?.[n] && x.restarts > a[n].restarts).map(([n, x]) => ({ name: n, from: a[n].restarts, to: x.restarts }))
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/** The record before a change: one look, and which apps were already restarting over `gapMs`. */
async function record(root, { gapMs = 10_000 } = {}) {
  const first = apps(root)
  await wait(gapMs)
  const l = await look(root)
  return { ...l, growing: grown(first, l.apps).map((g) => g.name) }
}

/**
 * After a change: looks until the verdict is green or `waitMs` passed (cold starts), then a second look after `gapMs` — still green, and
 * no restart count grew (an app already growing in the record is a note). Returns { ok, failures, notes, after, waitedMs }.
 */
async function settle(root, before, opt = {}) {
  const { waitMs = 240_000, everyMs = 3000, gapMs = 30_000 } = opt
  const t0 = Date.now()
  let first = await look(root)
  let v = verdict(before, first, opt)
  while (!v.ok && Date.now() - t0 < waitMs) {
    await wait(everyMs)
    first = await look(root)
    v = verdict(before, first, opt)
  }
  if (!v.ok) return { ok: false, failures: v.failures, notes: [], after: first, waitedMs: Date.now() - t0 }
  await wait(gapMs)
  const second = await look(root)
  const v2 = verdict(before, second, opt)
  const steady = new Set(before?.growing ?? [])
  const loops = grown(first.apps, second.apps)
  const failures = [...v2.failures, ...loops.filter((g) => !steady.has(g.name)).map((g) => `${g.name} перезапускается по кругу (${g.from} → ${g.to} за ${Math.round(gapMs / 1000)} с)`)]
  const notes = [
    ...loops.filter((g) => steady.has(g.name)).map((g) => `${g.name} перезапускался и до перемены (${g.from} → ${g.to})`),
    ...second.elements.filter((e) => e.guarded === false).map((e) => `${e.id} ${UNGUARDED}`),
  ]
  return { ok: failures.length === 0, failures, notes, after: second, waitedMs: Date.now() - t0 }
}

const UNGUARDED = 'спит, но разбудить его некому: первый вызов останется без ответа'

/** The look in words, one line for the core and one per element (the CLI and the update's log). */
function words(l) {
  const c = l.core
  const lines = [`ядро: процесс ${c.app?.status ?? 'не в pm2'}${c.app ? `, перезапусков ${c.app.restarts}` : ''} · /api/health ${why(c.health)}${c.health.release ? `, Fractera ${c.health.release}` : ''}${c.health.commit ? `, сборка ${c.health.commit}` : ''}${c.health.builtAt ? ` от ${c.health.builtAt}` : ''} · страница ${why(c.page)}, файлов /_next/static ${c.page.assets}, не отвечают ${c.page.bad.length}`]
  for (const e of l.elements) {
    if (e.guarded !== undefined) { lines.push(`  ${e.id} — ${e.guarded ? 'спит, первый вызов его разбудит' : `⚠ ${UNGUARDED}`}`); continue }
    if (e.off) { lines.push(`  ${e.id} — выключен, не проверяется`); continue }
    if (!e.installed) { lines.push(`  ${e.id} — не установлен`); continue }
    const parts = [`процесс ${e.app?.status ?? 'не в pm2'}${e.app ? `, перезапусков ${e.app.restarts}` : ''}`]
    parts.push(e.health ? `дверь ${e.health.path} ${why(e.health)}` : 'двери здоровья нет')
    if (e.page) parts.push(`страница / ${why(e.page)}`)
    lines.push(`  ${e.id} — ${parts.join(' · ')}`)
  }
  return lines
}

module.exports = { probe, look, newcomer, verdict, settle, record, words, apps, grown, answered, sameCommit }
