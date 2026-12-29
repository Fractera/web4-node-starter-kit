'use strict'
// ONE PERSON, ONE CLOCK (core step 1036-8; Roma, 2026-12-29, Telegram 5894: «Синхронизация часов должна стать одним из важнейших шагов при запуске нового элемента»). Whoever has twenty elements on a node says
// once whose hour it is and is asked about a move once: the rest take it by the person, not by the element. The kept files themselves (`zone.json` of each bot) are the whole state: the newest word of a person wins.
//   toShare(list)          who is to take which clock; pure
//   clockTick(root)        the core's minute clock looks whether there is anything to give; only then a process of its own does it (`npm run zone -- share`), the core's server waits for nothing
//   shareClocks(root)      gives it, one element after another
// Never touched: another person's clock, an element of several people, and one whose person has not confirmed anything anywhere yet: the first clock is always asked (5896), the architect's old card is no answer to it.
// Without the core an element keeps its own file and lives on.
const fs = require('node:fs')
const path = require('node:path')
const { spawn } = require('node:child_process')
const zones = require('./person-zone.cjs')
const { peopleOf } = require('./person-side.cjs')

/** The roads by which a person themselves says in an element whose hour it is: the clock on a screen, their words. */
const SAID = new Set(['widget', 'words'])
const when = (e) => Date.parse(e?.kept?.at) || 0
/** Whose clock it is: the one person of the bot; of several — the one who pressed. */
const personOf = (e) => (e.people.length === 1 ? e.people[0] : e.people.includes(String(e.kept?.who)) ? String(e.kept.who) : null)

/** @typedef {{ id: string, native: boolean, people: string[], kept: Record<string, any> | null }} Clocked */
/** @param {Clocked[]} list @returns {{ id: string, tz: string, from: string, who: string | null, at: string }[]} */
function toShare(list) {
  const out = [], main = list.find((e) => e.id === 'build'), architect = main?.people.length === 1 ? main.people[0] : null
  const said = new Map() // a person → the element where they said it last
  for (const e of list) { const who = SAID.has(e.kept?.source) ? personOf(e) : null; if (who && when(e) > when(said.get(who))) said.set(who, e) }
  for (const e of list) {
    const who = e.people.length === 1 ? e.people[0] : null, nobody = e.native && !e.people.length
    if (!who && !nobody) continue
    let by = said.get(who ?? architect)
    // the architect's word to the main agent is a word too: for a native, which has no clock on a screen, and where a clock had been confirmed before
    if (main?.kept && (nobody || who === architect) && (e.native || e.kept) && when(main) > when(by)) by = main
    if (by && by !== e && e.kept?.tz !== by.kept.tz && when(e) < when(by)) out.push({ id: e.id, tz: by.kept.tz, from: by.id, who: who ?? architect, at: by.kept.at })
  }
  return out
}

const registry = (root) => { try { return require('../web4-items/element-power.cjs').readRegistry(root).services || [] } catch { return [] } }
/** @param {string} root @returns {Clocked[]} */
const clocksOf = (root) => [{ id: 'build', native: false }, ...registry(root).filter((s) => s?.id && s.id !== 'build').map((s) => ({ id: s.id, native: s.kind === 'core' }))]
  .map((e) => ({ ...e, people: peopleOf(root, e.id), kept: zones.own(root, e.id) }))

const tried = new Set()
/** @param {string} root @param {(root: string) => void} [start] @returns {string[]} what is being given; each clock is tried once in the life of this process */
function clockTick(root, start = begin) {
  const news = toShare(clocksOf(root)).map((c) => `${c.from} → ${c.id}: ${c.tz} · ${c.at}`).filter((k) => !tried.has(k))
  for (const k of news) tried.add(k)
  if (news.length) start(root)
  return news
}
function begin(root) {
  const { cleanEnv } = require('./clean-env.cjs')
  const child = spawn(process.execPath, [path.join(root, 'scripts', 'zone.mjs'), 'share'], { cwd: root, env: cleanEnv({ root }), detached: true, stdio: 'ignore', windowsHide: true })
  child.on('error', (e) => console.warn(`[clock-share] ${e.message}`))
  child.unref()
}

/** @param {string} root @returns {{ id: string, tz: string, from: string, ok: boolean, why?: string }[]} */
const shareClocks = (root, { list = clocksOf(root), take = takeClock } = {}) => toShare(list).map((c) => { try { return { ...c, ...take(root, c) } } catch (e) { return { ...c, ok: false, why: e.message } } })

/** Does its version know the word `take`. */
const knows = (dir) => { try { return /cmd === 'take'/.test(fs.readFileSync(path.join(dir, 'scripts', 'clock.mjs'), 'utf8')) } catch { return false } }
/** One element takes the clock. Its own command does it whole: the pages are drawn anew, what waited for the hour is taken up, a question that stands is let go. An element without the word gets the file. */
function takeClock(root, { id, tz, from, who, at }) {
  const s = registry(root).find((x) => x.id === id), dir = s ? require('../web4-items/paths.cjs').entryDir(s) : null
  if (!dir || !knows(dir)) return { ok: zones.set(root, id, tz, 'shared', { who, from, at }).ok }
  const r = require('../agent-kit/route-hook.cjs').runOwn(root, dir, ['scripts/clock.mjs', 'take', tz, '--from', from, ...(who ? ['--who', who] : [])], { timeout: 60_000 })
  return r.ok && /===CLOCK_TAKEN===/.test(r.out) ? { ok: true } : { ok: false, why: r.why ?? r.out }
}

module.exports = { toShare, clocksOf, clockTick, shareClocks, takeClock }
