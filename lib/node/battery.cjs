'use strict'
// THE BATTERY OF THE NODE'S OWN COMPUTER (node step 933). Roma, 2026-12-08, Telegram 4654/4660: «нарисовать традиционную батарейку … зелёную
// либо жёлтую либо красную с процентом зарядки если это ноутбук … Если это выделенный сервер то рисовать ничего не надо … только для своего
// собственного сервера на котором находится пульт узла … соседствовала с кнопкой дашборд»; 4665: «уведомления если заряд ноутбука стал
// меньше 20%, 10% и 5% … Push уведомления … в Telegram для этого бота»; «В работу» (card 96b1f658).
// One reading, no model: macOS `pmset -g batt` (measured 13 ms), Linux /sys/class/power_supply/BAT*; Windows and a computer with no battery
// (a dedicated server, a desktop) — null, and nothing is drawn or sent. The Pult reads it with its 30-s «live» call while it is on the
// screen; the core's health watcher (scripts/health-watch.mjs) reads it once a minute for the three thresholds, each sent once per discharge.
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const LEVELS = [20, 10, 5]

/** @returns {{ percent: number, charging: boolean, minutesLeft: number | null } | null} */
function read() {
  try {
    if (process.platform === 'darwin') {
      const out = execFileSync('pmset', ['-g', 'batt'], { encoding: 'utf8', timeout: 3000, stdio: ['ignore', 'pipe', 'ignore'] })
      const m = out.match(/InternalBattery[^\n]*?(\d{1,3})%;\s*([a-z ]+);\s*(?:(\d+):(\d\d) remaining)?/i)
      if (!m) return null
      const state = m[2].trim().toLowerCase()
      return { percent: Math.min(100, Number(m[1])), charging: state === 'charging' || state === 'charged' || state === 'finishing charge' || /AC Power/.test(out.split('\n')[0]),
        minutesLeft: m[3] != null && !/AC Power/.test(out.split('\n')[0]) ? Number(m[3]) * 60 + Number(m[4]) : null }
    }
    if (process.platform === 'linux') {
      const base = '/sys/class/power_supply'
      const bat = fs.readdirSync(base).find((n) => /^BAT/.test(n))
      if (!bat) return null
      const percent = Number(fs.readFileSync(path.join(base, bat, 'capacity'), 'utf8').trim())
      if (!Number.isFinite(percent)) return null
      const status = fs.readFileSync(path.join(base, bat, 'status'), 'utf8').trim().toLowerCase()
      return { percent: Math.min(100, percent), charging: status !== 'discharging', minutesLeft: null }
    }
  } catch { /* no battery, no pmset — nothing to show */ }
  return null
}

const stateFile = (root) => path.join(root, 'data', 'node', 'battery-alerts.json')

/** The thresholds crossed now that were not told in this discharge; charging clears them. Pure — the caller sends and saves.
 * @param {{ percent: number, charging: boolean } | null} b @param {number[]} told @returns {{ send: number | null, told: number[] }} */
function step(b, told) {
  if (!b) return { send: null, told }
  if (b.charging) return { send: null, told: [] }
  const crossed = LEVELS.filter((l) => b.percent < l && !told.includes(l))
  if (!crossed.length) return { send: null, told }
  // one message for the lowest level crossed (a jump from 25 % to 8 % says 10 %, and 20 % is counted as told)
  return { send: Math.min(...crossed), told: [...new Set([...told, ...crossed])].sort((a, z) => z - a) }
}

function words(lang, level, b) {
  const ru = lang !== 'en'
  const m = b.minutesLeft, hm = m == null ? '' : m >= 60 ? (ru ? `${Math.floor(m / 60)} ч ${m % 60} мин` : `${Math.floor(m / 60)} h ${m % 60} min`) : (ru ? `${m} мин` : `${m} min`)
  const left = hm ? (ru ? ` Осталось примерно ${hm}.` : ` About ${hm} left.`) : ''
  const head = ru ? `Заряд ноутбука ${b.percent} % — ниже ${level} %.` : `The laptop's battery is at ${b.percent} % — below ${level} %.`
  const tail = level <= 5
    ? (ru ? ' Подключите зарядку сейчас: когда ноутбук сядет, узел, боты и сайты остановятся.' : ' Plug in the charger now: when the laptop dies, the node, its bots and sites stop.')
    : (ru ? ' Подключите зарядку — узел работает, пока работает ноутбук.' : ' Plug in the charger — the node runs while the laptop does.')
  return head + left + tail
}

// the person's language — the main bot's person.json, as the notice door's own (lib/main-agent-cron/notice.ts `noticeLang`)
function lang(root) {
  try { const l = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', 'build', 'channel', 'telegram', 'person.json'), 'utf8')).lang; if (typeof l === 'string') return l.startsWith('ru') ? 'ru' : 'en' } catch { /* no bot yet */ }
  return 'ru'
}

/** One tick of the core's health watcher: read, decide, send through `send(text)` (true when the door took it), keep what was told. */
async function tick(root, send) {
  const b = read()
  if (!b) return null
  let told = []
  try { told = JSON.parse(fs.readFileSync(stateFile(root), 'utf8')).told || [] } catch { /* first time */ }
  const r = step(b, told)
  if (r.send != null && !(await send(words(lang(root), r.send, b)))) return b // not delivered — the same level is tried on the next tick
  if (JSON.stringify(r.told) !== JSON.stringify(told)) {
    fs.mkdirSync(path.dirname(stateFile(root)), { recursive: true })
    fs.writeFileSync(stateFile(root), JSON.stringify({ told: r.told, at: new Date().toISOString() }) + '\n')
  }
  return b
}

module.exports = { LEVELS, read, step, words, tick }
