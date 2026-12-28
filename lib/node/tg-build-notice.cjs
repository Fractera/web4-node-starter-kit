'use strict'
// THE CORE BUILD SEEN FROM TELEGRAM (node step 771, the owner 2026-11-17 14:45: «как ты собираешься показывать мне что сейчас идёт сборка
// если в этот момент сервер недоступен»). During a core build the whole node is stopped (the closed lid, 553): «Пульт» cannot open, and a
// page on the core's port is forbidden — the tunnel looks at that port and Cloudflare serves the page copies while the home is silent
// (lib/deploy/build-reader.cjs). Telegram itself stays up, so the node speaks there, by code, no model:
//   start — the main bot's menu button reads «⏳ Ядро собирается» and one message says since when and how long it usually takes;
//   end   — that same message is EDITED to the result («✅ вернулось за N мин» or «🔴 сборка не удалась — работает прежняя»), and the menu
//           button is «Пульт» again (`tg-menu.refresh`).
// Never throws, never holds the build longer than its 10-second calls; the token never leaves this module.
const fs = require('node:fs')
const path = require('node:path')
const tg = require('./person-asks-telegram.cjs')
const menu = require('./tg-menu.cjs')

const FILE = (root) => path.join(root, 'data', 'node', 'tg-build.json')
const OWED = (root) => path.join(root, 'data', 'node', 'tg-build-owed.json')
const WORDS = {
  ru: { button: '⏳ Ядро собирается', start: '🔧 Ядро собирается с {time} — обычно 10–15 минут. «Пульт» и сайты этого компьютера на это время не отвечают; узел вернётся сам и допишет итог сюда.', ok: '✅ Ядро собрано и работает — вернулось в {time} (сборка {min} мин). «Пульт» снова открывается.', fail: '🔴 Сборка ядра не удалась ({time}, {min} мин) — узел вернул прежнюю версию, она работает. Главный агент уже читает причину и напишет вам, что сломалось и что он делает.',
    holdOk: '⏳ Ядро собрано ({min} мин) — узел проверяет себя: ядро, вход, данные и элементы. Итог обновления допишу сюда.', holdFail: '⏳ Сборка ядра не удалась ({min} мин) — узел возвращается к прежней версии целиком и проверит себя. Итог допишу сюда.' },
  en: { button: '⏳ The core is building', start: '🔧 The core is building since {time} — usually 10–15 minutes. «Panel» and this computer\'s sites do not answer meanwhile; the node comes back by itself and writes the result here.', ok: '✅ The core is built and running — back at {time} (the build took {min} min). «Panel» opens again.', fail: '🔴 The core build failed ({time}, {min} min) — the node brought the previous version back, it runs. The main agent is reading the cause now and will tell you what broke and what it does about it.',
    holdOk: '⏳ The core is built ({min} min) — the node is checking itself: the core, sign-in, data and the elements. The update\'s result comes here.', holdFail: '⏳ The core build failed ({min} min) — the node is returning whole to the previous version and will check itself. The result comes here.' },
}
// 873-2: the node update's last word — after its own check, one message (the build's, held, or a new one when it ended before the build)
const UPDATE = {
  ru: { done: '🟢 Узел обновлён: {changes} изменений Fractera, ядро {head}. Проверено: ядро, вход, данные и {n} элементов отвечают.', doneRelease: '🟢 Узел обновлён до Fractera {release}: {changes} изменений, ядро {head}. Проверено: ядро, вход, данные и {n} элементов отвечают.', returned: '🟠 Обновление не прошло на шаге «{stage}»: {cause}. Узел сам вернулся к прежней версии и проверил себя — ядро, вход, данные и {n} элементов работают как до обновления. Повторить можно в любой момент.', partial: '🔴 Обновление не прошло на шаге «{stage}»: {cause} — и узел вернулся не полностью: {what}. Главный агент уже разбирается.',
    // 873-3: an update cut in the middle (a power cut, a kill), taken over at the next start
    untouched: '🟠 Обновление оборвалось на шаге «{stage}» — компьютер выключился или процесс остановили — ещё до первой правки: узел не тронут и работает как прежде. Повторить можно в любой момент.', finished: '🟢 Узел обновлён: {changes} изменений Fractera, ядро {head}. Обновление оборвалось на шаге «{stage}», и узел довёл его сам — ядро, вход, данные и {n} элементов отвечают.', cutCause: 'оно оборвалось посередине — компьютер выключился или процесс остановили',
    // 1032: the new elements come after the core, one at a time — a line for each
    arrived: '🟢 Узел на последней версии Fractera, ядро {head}.', came: 'Новый элемент «{name}» поставлен и отвечает.', cameOff: 'Новый элемент «{name}» поставлен и выключен, пока не понадобится.', late: '🟠 Новый элемент «{name}» пока не встал: {cause}. Узел работает без него, следующее обновление принесёт его снова.' },
  en: { done: '🟢 The node is updated: {changes} changes from Fractera, the core {head}. Checked: the core, sign-in, data and {n} elements answer.', doneRelease: '🟢 The node is updated to Fractera {release}: {changes} changes, the core {head}. Checked: the core, sign-in, data and {n} elements answer.', returned: '🟠 The update did not go through at «{stage}»: {cause}. The node returned to the previous version by itself and checked itself — the core, sign-in, data and {n} elements work as before the update. You can try again at any moment.', partial: '🔴 The update did not go through at «{stage}»: {cause} — and the node did not return fully: {what}. The main agent is on it.',
    untouched: '🟠 The update was cut at «{stage}» — the computer went off or the process was stopped — before its first change: the node is untouched and works as before. You can try again at any moment.', finished: '🟢 The node is updated: {changes} changes from Fractera, the core {head}. The update was cut at «{stage}», and the node finished it by itself — the core, sign-in, data and {n} elements answer.', cutCause: 'it was cut in the middle — the computer went off or the process was stopped',
    arrived: '🟢 The node is on the latest version of Fractera, the core {head}.', came: 'The new element «{name}» is installed and answers.', cameOff: 'The new element «{name}» is installed and stays off until it is needed.', late: '🟠 The new element «{name}» did not come in yet: {cause}. The node works without it, the next update brings it again.' },
}
// 1032 (fractera.ai, 2026-12-28: an update of 82 minutes without a word; its agent: «Если шаг затянулся, узел сам пишет, на чём стоит»): from the
// tenth minute of one stage the person has ONE message, edited in place: the stage, the element, its step, the minutes. The message of a core
// build takes its place, then the update's last word. Never a stream.
const STILL = {
  ru: { update: '⏳ Обновление идёт: {stage}, уже {min} мин.{now} Ничего делать не нужно, итог допишу сюда.', back: '⏳ Обновление не прошло, узел возвращается к прежней версии: уже {min} мин. Ничего делать не нужно, итог допишу сюда.', recover: '⏳ Обновление оборвалось, узел доводит дело сам: уже {min} мин.{now} Ничего делать не нужно, итог допишу сюда.', core: '🔧 Ядро собирается уже {min} мин. «Пульт» и сайты этого компьютера на это время не отвечают; узел вернётся сам и допишет итог сюда.',
    now: ' Сейчас «{name}»{count}: {what}{for}.', count: ', {at} из {of}', for: ', {min} мин', what: { code: 'забираю код', deps: 'ставлю библиотеки', check: 'проверка {step}', build: 'сборка', start: 'первый запуск' } },
  en: { update: '⏳ The update goes on: {stage}, {min} min so far.{now} Nothing is needed from you, the result comes here.', back: '⏳ The update did not go through, the node is returning to the previous version: {min} min so far. Nothing is needed from you, the result comes here.', recover: '⏳ The update was cut, the node is putting it right by itself: {min} min so far.{now} Nothing is needed from you, the result comes here.', core: '🔧 The core has been building for {min} min. «Panel» and this computer\'s sites do not answer meanwhile; the node comes back by itself and writes the result here.',
    now: ' Now «{name}»{count}: {what}{for}.', count: ', {at} of {of}', for: ', {min} min', what: { code: 'taking the code', deps: 'installing the libraries', check: 'the check {step}', build: 'the build', start: 'the first start' } },
}
const STAGES = {
  // 873-3: the post-build check is `verify` (`check` is the first stage; a run of 873-2 that failed its post-build check said `check`)
  ru: { check: 'проверка', fetch: 'забираю форк', preflight: 'пробное слияние', room: 'место на диске', backup: 'копия несохранённого', local: 'разбор несохранённого', merge: 'слияние', registry: 'реестр', migrate: 'переходы версии', deps: 'зависимости', guards: 'сторожа сборки', elements: 'элементы', core: 'сборка ядра', verify: 'проверка после сборки', arrivals: 'новые элементы', after: 'после проверки', skills: 'база навыков', cleanup: 'уборка копий', recover: 'возврат после обрыва' },
  en: { check: 'the check', fetch: 'taking the fork', preflight: 'the trial merge', room: 'room on the disk', backup: 'the backup', local: 'local changes', merge: 'the merge', registry: 'the registry', migrate: 'the migrations', deps: 'dependencies', guards: 'the build guards', elements: 'the elements', core: 'the core build', verify: 'the check after the build', arrivals: 'the new elements', after: 'after the check', skills: 'the skills base', cleanup: 'removing the copies', recover: 'the return after a cut' },
}
const cut = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t }
/** A stage of the update in `lang` (its id when it has no word). */
const stageWord = (lang, stage) => STAGES[STAGES[lang] ? lang : 'en'][stage] ?? String(stage ?? '')
/** 874 (fractera.ai, 2026-11-30, Telegram 2265: «на шаге «сторожа сборки»: сторожа сборки (npm run prebuild).»): the cause never repeats
 * the stage it is said after — the stage's words and the command in brackets go; what is left is the cause (the failed guard's name). */
function causeAfterStage(stage, cause) {
  const c = String(cause ?? '').trim()
  if (!stage || !c.toLowerCase().startsWith(stage.toLowerCase())) return c
  return c.slice(stage.length).replace(/^\s*\([^)]*\)/, '').replace(/^\s*[—:-]\s*/, '').trim()
}

/** The update's last word in `lang` — `{ kind: done|returned|partial|untouched|finished|arrived, stage, cause, cut, what, n, changes, head }`;
 * 873-3: `cut` — the cause is the cut itself. 873-6: `release` — a done word names the Fractera release the node is on now. 1032: `arrived`
 * [{ name, off }] and `late` [{ name, detail }] — the new elements, a line each. */
function updateWords(lang, info) {
  const l = UPDATE[lang] ? lang : 'en'
  const key = info.release && UPDATE[l][`${info.kind}Release`] ? `${info.kind}Release` : info.kind
  const news = [...(info.arrived ?? []).map((a) => UPDATE[l][a.off ? 'cameOff' : 'came'].replace('{name}', () => a.name)), ...(info.late ?? []).map((a) => UPDATE[l].late.replace('{name}', () => a.name).replace('{cause}', () => cut(a.detail, 200)))]
  return [UPDATE[l][key]
    .replace('{release}', () => String(info.release ?? ''))
    .replace('{stage}', () => stageWord(l, info.stage))
    .replace('{cause}', () => cut(info.cut ? UPDATE[l].cutCause : causeAfterStage(stageWord(l, info.stage), info.cause), 300) || (l === 'ru' ? 'причина в журнале обновления' : 'the cause is in the update log'))
    .replace('{what}', () => cut(info.what, 400))
    .replace('{n}', () => String(info.n ?? 0)).replace('{changes}', () => String(info.changes ?? 0)).replace('{head}', () => String(info.head ?? '')), ...news].join('\n')
}

/** 1032: a long stage in words — `{ stage, min, returning, now: { name, what, step, min, at, of } | null }`. */
function stillWords(lang, info) {
  const l = STILL[lang] ? lang : 'en'
  const w = STILL[l]
  const n = info.now
  const now = n && w.what[n.what] ? w.now
    .replace('{name}', () => n.name)
    .replace('{count}', () => n.of ? w.count.replace('{at}', String(n.at)).replace('{of}', String(n.of)) : '')
    .replace('{what}', () => w.what[n.what].replace('{step}', () => cut(n.step, 80)).trim())
    .replace('{for}', () => n.min >= 2 ? w.for.replace('{min}', String(n.min)) : '') : ''
  return w[info.returning ? 'back' : ['core', 'recover'].includes(info.stage) ? info.stage : 'update'].replace('{stage}', () => stageWord(l, info.stage)).replace('{min}', () => String(info.min)).replace('{now}', () => now)
}

function langOf(root) {
  try { const l = JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', 'build', 'channel', 'telegram', 'person.json'), 'utf8')).lang; return typeof l === 'string' && l.startsWith('ru') ? 'ru' : 'en' } catch { return 'en' }
}
const hm = (d, lang) => d.toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC'

// ✗ 2026-11-17 14:54 (the first live run): the end's calls met «fetch failed» right after the core started — the button stayed «⏳». One
// more try after 5 s; still nothing — the tunnel's writer resets the button with the next address.
async function call(token, method, body) {
  const once = await callOnce(token, method, body)
  if (once) return once
  await new Promise((r) => setTimeout(r, 5000))
  return callOnce(token, method, body)
}

async function callOnce(token, method, body) {
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) })
    const j = await r.json().catch(() => null)
    return j?.ok ? j.result : null
  } catch { return null }
}

const drop = async (token, sent) => { for (const s of sent ?? []) await callOnce(token, 'deleteMessage', { chat_id: s.chat, message_id: s.id }) }

/**
 * 1032: a stage of the update that takes long — one message in place. The first word is sent, every later one edits it, or edits the core build's own
 * message when that one is there. While the core builds nothing new is sent: the message is the build's. `still` in the record: this module may
 * remove it, because whatever comes next (the build, the result) comes as a new message, heard. Resolves the number of chats.
 */
async function still(root, info) {
  const b = tg.bot(root, 'build')
  if (!b) return 0
  let rec = null
  try { rec = JSON.parse(fs.readFileSync(FILE(root), 'utf8')) } catch { /* the first word */ }
  const has = Array.isArray(rec?.sent) && rec.sent.length > 0
  if (info.stage === 'core' && !info.returning && (!has || rec.held)) return 0
  const text = stillWords(langOf(root), info)
  if (has) {
    // an edit Telegram does not take (the same text, a message the person removed) changes nothing: the next one speaks, or the result
    for (const s of rec.sent) await callOnce(b.token, 'editMessageText', { chat_id: s.chat, message_id: s.id, text })
    return rec.sent.length
  }
  const sent = []
  for (const chat of b.chats) {
    const chatId = /^-?\d+$/.test(chat) ? Number(chat) : chat
    const m = await callOnce(b.token, 'sendMessage', { chat_id: chatId, text, disable_notification: true }) // 639: исчезает — the update's end removes it
    if (m?.message_id) sent.push({ chat: chatId, id: m.message_id })
  }
  const at = new Date().toISOString()
  if (sent.length) try { fs.mkdirSync(path.dirname(FILE(root)), { recursive: true }); fs.writeFileSync(FILE(root), JSON.stringify({ at, sent, held: at, still: true })) } catch { /* a courtesy */ }
  return sent.length
}

/** The lid closes: the menu button and one message. Resolves the number of chats told. */
async function start(root) {
  const b = tg.bot(root, 'build')
  if (!b) return 0
  let earlier = null
  try { earlier = JSON.parse(fs.readFileSync(FILE(root), 'utf8')) } catch { /* nothing before it */ }
  const lang = langOf(root)
  const w = WORDS[lang]
  const t = menu.target(root)
  const now = new Date()
  const sent = []
  for (const chat of b.chats) {
    const chatId = /^-?\d+$/.test(chat) ? Number(chat) : chat
    if (t) await call(b.token, 'setChatMenuButton', { chat_id: chatId, menu_button: { type: 'web_app', text: w.button, web_app: { url: t.url } } })
    const m = await call(b.token, 'sendMessage', { chat_id: chatId, text: w.start.replace('{time}', hm(now, lang)) }) // 639: остаётся — this message is edited into the build's result
    if (m?.message_id) sent.push({ chat: chatId, id: m.message_id })
  }
  try { fs.mkdirSync(path.dirname(FILE(root)), { recursive: true }); fs.writeFileSync(FILE(root), JSON.stringify({ at: now.toISOString(), sent })) } catch { /* a courtesy */ }
  if (earlier?.still && sent.length) await drop(b.token, earlier.sent) // 1032: the long stage before this build has nothing more to say
  return sent.length
}

/** The lid opened: the same message gets the result, the button is «Пульт» again. `hold` (873-2, inside a node update): the message
 * says the node checks itself and stays on record for `updateEnd`. */
async function end(root, ok, { hold = false } = {}) {
  try { await mainEnd(root, ok, hold) } finally {
    // 853: every element bot's button follows the new core too (a native's «Приложение», a custom element's /tg)
    try { await menu.refreshElements(root) } catch { /* `npm run tg-app -- menu <id>` sets one again */ }
  }
}

async function mainEnd(root, ok, hold = false) {
  let rec = null
  try { rec = JSON.parse(fs.readFileSync(FILE(root), 'utf8')) } catch { /* no start — only the button */ }
  try { fs.rmSync(FILE(root), { force: true }) } catch { /* gone */ }
  const b = tg.bot(root, 'build')
  if (b && rec?.sent?.length) {
    const lang = langOf(root)
    const now = new Date()
    const min = String(Math.max(1, Math.round((now - new Date(rec.at)) / 60_000)))
    const text = WORDS[lang][hold ? (ok ? 'holdOk' : 'holdFail') : (ok ? 'ok' : 'fail')].replace('{time}', hm(now, lang)).replace('{min}', min)
    const sent = []
    const owed = []
    for (const s of rec.sent) {
      const edited = await call(b.token, 'editMessageText', { chat_id: s.chat, message_id: s.id, text })
      const m = edited ? null : await call(b.token, 'sendMessage', { chat_id: s.chat, text }) // 639: остаётся — the result
      sent.push(m?.message_id ? { chat: s.chat, id: m.message_id } : s)
      if (!edited && !m?.message_id) owed.push({ chat: s.chat, id: s.id })
    }
    // 902-6 (Roma 3131, the internet gone at the build's end): the result Telegram did not take is owed — `heal` delivers it on the next
    // sign of the network (the Pult or the panel asking), no timer, no model
    if (owed.length && !hold) try { fs.writeFileSync(OWED(root), JSON.stringify({ text, owed, at: now.toISOString() })) } catch { /* a courtesy */ }
    if (hold) try { fs.writeFileSync(FILE(root), JSON.stringify({ ...rec, sent, held: now.toISOString() })) } catch { /* the update then sends a new one */ }
  }
  // ✗ 2026-11-17 15:51: the tunnel's watcher judged the stopped core as a dead address during the build, so the end found no HTTPS
  // address and set the default menu. A verdict that fell after this build began is the lid's, not the tunnel's: the button goes back to
  // «Пульт» at the tunnel's own address (the watcher clears the verdict itself at its next check).
  if (!menu.target(root) && rec?.at) {
    try {
      const t = JSON.parse(fs.readFileSync(path.join(root, 'logs', 'tunnel.json'), 'utf8'))
      if (t.dead && t.deadSince && Date.parse(t.deadSince) >= Date.parse(rec.at) && typeof t.url === 'string' && t.url.startsWith('https://') && b) {
        const lang = langOf(root)
        const button = { type: 'web_app', text: lang === 'ru' ? 'Пульт' : 'Panel', web_app: { url: `${t.url.replace(/\/+$/, '')}/api/node/tg-app?lang=${lang}` } }
        for (const chat of b.chats) await call(b.token, 'setChatMenuButton', { chat_id: /^-?\d+$/.test(chat) ? Number(chat) : chat, menu_button: button })
        return
      }
    } catch { /* no tunnel record — the refresh below decides */ }
  }
  try {
    const r = await menu.refresh(root)
    if (!r.ok) { await new Promise((ok) => setTimeout(ok, 5000)); await menu.refresh(root) }
  } catch { /* the tunnel's writer moves it next time */ }
}

/**
 * 873-2: the node update's last word, after its check — written into the build's held message, or a new message when the update ended
 * before its core build (or the held one is gone). Resolves `{ told, text }`; no bot — `{ told: 0, text }`, the text still goes to the panel.
 */
async function updateEnd(root, info) {
  let rec = null
  try { rec = JSON.parse(fs.readFileSync(FILE(root), 'utf8')) } catch { /* no build message — a new one */ }
  // 873-3: a build cut in the middle never ended its message («🔧 Ядро собирается») — the update's word takes it as a held one, and the
  // menu button goes back to «Пульт»
  const unended = !!rec && !rec.held && Array.isArray(rec.sent) && rec.sent.length > 0
  if (rec?.held || unended) try { fs.rmSync(FILE(root), { force: true }) } catch { /* gone */ }
  const lang = langOf(root)
  // 939-1 (fractera.ai's report 2026-12-09): the update's last word names the elements its tags could not reach — their agent's own work
  // waits for the person's «Обновить» (their tiles are in the Pult)
  let behind = ''
  try { behind = require('../web4-items/element-lag.cjs').words(require('../web4-items/element-lag.cjs').lagging(root), lang) } catch { /* a courtesy */ }
  const text = behind ? `${updateWords(lang, info)}\n\n${behind}` : updateWords(lang, info)
  const b = tg.bot(root, 'build')
  if (!b) return { told: 0, text }
  let told = 0
  const held = (rec?.held || unended) && !rec.still && Array.isArray(rec.sent) ? rec.sent : []
  for (const s of held) {
    if (await call(b.token, 'editMessageText', { chat_id: s.chat, message_id: s.id, text })) told++
    else if (await call(b.token, 'sendMessage', { chat_id: s.chat, text })) told++ // 639: остаётся — the update's result
  }
  if (!held.length) {
    for (const chat of b.chats) {
      if (await call(b.token, 'sendMessage', { chat_id: /^-?\d+$/.test(chat) ? Number(chat) : chat, text })) told++ // 639: остаётся — the update's result
    }
  }
  if (rec?.still && told) await drop(b.token, rec.sent) // 1032: the result is here as a new message, «where it stands» goes
  if (unended) try { await menu.refresh(root) } catch { /* the tunnel's writer moves it next time */ }
  return { told, text }
}

/**
 * 902-6 (Roma 3131: «название кнопки пульт до сих пор горит: идёт сборка ядра … решить на уровне функций чтоб без искусственного
 * интеллекта»): the network came back after a build ended without it. Called where the network is proven by the person's own act — the
 * Pult's state, the panel's poll of the cards; at most once a minute. The main bot's button whose last set failed is set again; a result
 * Telegram did not take is delivered (the old «идёт сборка» edited, else a new message). No timer, no polling of its own, no model.
 */
let lastHeal = 0
async function heal(root, { force = false } = {}) {
  if (!force && Date.now() - lastHeal < 60_000) return { skipped: 'recent' }
  lastHeal = Date.now()
  if (fs.existsSync(FILE(root))) return { skipped: 'build-running' } // a build is under way — its own end sets everything
  const out = { button: null, result: null }
  let rec = null
  try { rec = JSON.parse(fs.readFileSync(path.join(root, 'logs', 'tg-menu.json'), 'utf8')) } catch { /* never set */ }
  if (rec && rec.ok === false) { const r = await menu.refresh(root).catch(() => ({ ok: false })); out.button = r.ok ? 'set' : 'still-failing' }
  let owed = null
  try { owed = JSON.parse(fs.readFileSync(OWED(root), 'utf8')) } catch { /* nothing owed */ }
  const b = tg.bot(root, 'build')
  if (owed && b) {
    const left = []
    for (const o of owed.owed ?? []) {
      const edited = await call(b.token, 'editMessageText', { chat_id: o.chat, message_id: o.id, text: owed.text })
      const m = edited ? null : await call(b.token, 'sendMessage', { chat_id: o.chat, text: owed.text }) // 639: остаётся — the build's result
      if (!edited && !m?.message_id) left.push(o)
    }
    try { if (left.length) fs.writeFileSync(OWED(root), JSON.stringify({ ...owed, owed: left })); else fs.rmSync(OWED(root), { force: true }) } catch { /* next time */ }
    out.result = left.length ? 'still-owed' : 'delivered'
  }
  return out
}

module.exports = { start, end, updateEnd, updateWords, still, stillWords, langOf, stageWord, heal }
