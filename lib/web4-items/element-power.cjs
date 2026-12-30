// ЭЛЕМЕНТ ВЫКЛЮЧЕН (узел, шаг 567). Владелец 2026-10-22: «архитектура должна понимать что они есть но они выключены». Признак живёт
// в записи реестра узла — `off: { reason, at }` в рабочей копии `WEB4-ITEMS-REGISTRY/web4-items.json` (состояние этой машины, как версии:
// на сервере тот же элемент может быть включён, поэтому в паспорт элемента и в коммит ядра признак не идёт).
// Выключенный элемент есть в реестре, меню и Паспорте, но его процесс и сторож не запускаются: `ecosystem.config.cjs` их не строит, а
// каждое место запуска узла спрашивает `isOff`. Включает и выключает только человек (кнопка «Опасной зоны», `npm run element:power`).
const fs = require('node:fs')
const path = require('node:path')

const registryFile = (root) => path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json')

function readRegistry(root = process.cwd()) {
  return JSON.parse(fs.readFileSync(registryFile(root), 'utf8'))
}

// Причина — строка (её пишет человек) или `{ en, ru, … }` (умолчание из паспорта элемента).
const reasonOk = (r) => (typeof r === 'string' && r.trim() !== '') || (r && typeof r === 'object' && typeof r.en === 'string')

/** Признак выключения записи реестра или null. */
function offOf(entry) {
  const off = entry && entry.off
  return off && typeof off === 'object' && reasonOk(off.reason) ? off : null
}

// ASLEEP OR SWITCHED OFF — one answer for the whole node (26 Dec 2026). Asleep means it wakes by itself: on a call (the gatekeeper), two
// minutes before its calendar entry, and what memory took away comes back with memory. Two ways lead there: the load rule put it to bed
// (`byRule`), or it was BORN asleep: its passport says `power.asleep: true` beside `default: "off"` (Geochron until a person plans a day).
// ✗ Every reader looked at `byRule` alone, so an element born asleep was switched off for good: no call woke it, no neighbour saw it.
// 🔒 `wakeOnCall` is not that word: the cache is off by default and has it, it says how the cache sleeps once a person turned it on.
// `load-rule.mjs` goes on asking `byRule` itself: free memory brings back only what memory took away.
/** Asleep: a call or a clock wakes it. */
function asleep(entry) {
  const off = offOf(entry)
  return off !== null && (off.byRule === true || off.asleep === true)
}

/** Off by a person's word, or by a default that waits for one: no call and no clock wakes it. */
function switchedOff(entry) {
  return isOff(entry) && !asleep(entry)
}

/** Причина на языке `lang` (запасной — английский). */
function reasonIn(off, lang = 'en') {
  if (!off) return ''
  return typeof off.reason === 'string' ? off.reason : off.reason[lang] || off.reason.en
}

function isOff(entry) {
  return offOf(entry) !== null
}

/** Выключен ли элемент по id (реестр читается заново — признак меняется без перезапуска читателя). */
function isOffById(id, root = process.cwd()) {
  try {
    return isOff((readRegistry(root).services || []).find((s) => s.id === id))
  } catch {
    return false
  }
}

function write(root, mutate) {
  const file = registryFile(root)
  const raw = fs.readFileSync(file, 'utf8')
  const nl = raw.includes('\r\n') ? '\r\n' : '\n'
  const reg = JSON.parse(raw)
  mutate(reg)
  const tmp = `${file}.${process.pid}.tmp`
  fs.writeFileSync(tmp, (JSON.stringify(reg, null, 2) + '\n').replace(/\n/g, nl), 'utf8')
  fs.renameSync(tmp, file)
}

function entryOf(reg, id) {
  const e = (reg.services || []).find((s) => s.id === id)
  if (!e) throw new Error(`unknown-element:${id}`)
  return e
}

/** Выключить: причина обязательна (человек видит её в ядре). Возвращает признак. */
// 663-3: `{ byRule, mb }` — выключило правило нагрузки (`scripts/load-rule.mjs`), не человек: признак `byRule` и вес в памяти `mb`, по
// ним правило вернёт элемент, когда памяти станет больше 1 ГБ; выбором человека (`powerChosenAt`) это не считается.
function setOff(id, reason, root = process.cwd(), { byRule = false, mb = null } = {}) {
  const text = typeof reason === 'string' ? reason.trim().replace(/\s+/g, ' ') : ''
  if (!text || text.length > 200) throw new Error('reason-1-200')
  let off
  write(root, (reg) => {
    const e = entryOf(reg, id)
    off = { reason: text, at: new Date().toISOString(), ...(byRule ? { byRule: true, ...(Number.isFinite(mb) ? { mb } : {}) } : {}) }
    e.off = off
    // Выбор человека: умолчание паспорта (`seedPower`) его больше не перебивает.
    if (!byRule) e.powerChosenAt = off.at
  })
  return off
}

/** Включить: снять признак. Возвращает, был ли он. */
function setOn(id, root = process.cwd(), { byRule = false } = {}) {
  let was = false
  write(root, (reg) => {
    const e = entryOf(reg, id)
    was = isOff(e)
    delete e.off
    if (!byRule) e.powerChosenAt = new Date().toISOString()
  })
  return was
}

/** 1038-13: the two marks of power as they were before a turning on that started nobody — the one that slept goes on sleeping. */
function setBack(id, was, root = process.cwd()) {
  write(root, (reg) => {
    const e = entryOf(reg, id)
    for (const k of ['off', 'powerChosenAt']) { if (was?.[k] === undefined) delete e[k]; else e[k] = was[k] }
  })
}

// WORK THAT GOES ON BY ITSELF (core step 1030). An element born asleep that the person has given standing work — «Почта» with a connected
// box reads it every ten minutes by its own clock — writes `stay-on.json` `{ "why": "<a few words>" }` into its OWN data folder and removes
// it when the work ends. An install then does not put it back to sleep, so an update never stops the letters in silence. It speaks only
// against the passport's default: a person's word (`powerChosenAt`) and the load rule stand above it. A broken file is nothing.
function staysOn(id, root = process.cwd()) {
  try {
    const why = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', id, 'stay-on.json'), 'utf8'))?.why
    return typeof why === 'string' && why.trim() !== ''
  } catch { return false }
}

// УМОЛЧАНИЕ ЭЛЕМЕНТА (владелец 2026-10-22: «некоторые элементы приходят по дефолту выключенные такие как редис … а некоторые …
// включенные такие как обычные например кастомные элемент»). Поле паспорта `power: { default: "off", reason }` — свойство элемента,
// едет с его кодом; нет поля — включён. Засев при установке и рождении: применяется, только пока человек не выбирал сам
// (`powerChosenAt`). Возвращает true, если элемент только что выключен умолчанием. `asleep: true` in the passport (with `wakeOnCall`): born
// asleep, not switched off; a default seeded before the passport said so takes the word at the next install.
function seedPower(id, passport, root = process.cwd()) {
  const p = passport && passport.power
  if (!p || p.default !== 'off' || !reasonOk(p.reason)) return false
  const born = p.asleep === true && p.wakeOnCall === true
  const working = born && staysOn(id, root)
  let seeded = false
  write(root, (reg) => {
    const e = entryOf(reg, id)
    if (e.powerChosenAt) return
    if (working) {
      if (e.off?.byDefault) delete e.off
      return
    }
    if (isOff(e)) {
      if (e.off.byDefault && born) e.off.asleep = true
      else if (e.off.byDefault) delete e.off.asleep
      return
    }
    e.off = { reason: p.reason, at: new Date().toISOString(), byDefault: true, ...(born ? { asleep: true } : {}) }
    seeded = true
  })
  return seeded
}

/** Причина выключения словами на двух языках (её видит человек в ядре) — для выключения правилом узла. */
function setOffReason(id, reason, root = process.cwd()) {
  write(root, (reg) => {
    const e = entryOf(reg, id)
    if (e.off && reasonOk(reason)) e.off.reason = reason
  })
}

module.exports = { offOf, reasonIn, asleep, switchedOff, isOff, isOffById, setOff, setOn, setBack, seedPower, staysOn, readRegistry, setOffReason }
