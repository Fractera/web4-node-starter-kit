// АГЕНТЫ ВОЗВРАЩАЮТСЯ ПОСЛЕ СБОРКИ ЯДРА (узел, шаги 675-1, 675-3). Владелец 2026-11-07: «в самом идеальным вариантом было бы авто
// пробуждение после успешного завершения»; об агентах элементов — «b»: возвращать всех, кто работал. Каждый — ~300 МБ и ход разговора:
// мало памяти — мост сессию не родит (`reason: memory`), и главный агент узнаёт, кто не вернулся. Навык главного агента — `core-build-return`.
//
// 🔒 ЗАПИСЬ — ДО `closeLid`: процессы `claude` всех агентов — дети ядра, и закрытая крышка убивает его вместе с ядром. Пока ядро
// живо, оно говорит правду: дверь `/api/agents/session` (`action: "status"`) читает карту живых сессий. Запись — `data/node/agent-return.json`.
// 🔒 ВОЗВРАТ — ПОСЛЕ ЛЮБОГО КОНЦА СБОРКИ И ТОЛЬКО ТЕХ, КТО РАБОТАЛ: спал агент — спит и дальше (страница терминала предложит кнопки).
// 707 (владелец 2026-11-09: «можешь ли ты … с неудачным исходом автоматически поднимать себя так же как и удачным?») — прежний замок
// 675 «только после удачной» снят: удачная, упавшая и ОБОРВАННАЯ сборка (её процесс умер, крышка не открылась — ✗ узел владельца
// 2026-11-09 13:09: главный агент запустил обновление своим ребёнком, крышка убила обоих, и никто никого не вернул) возвращают всех
// записанных. Оборванную замечает ядро при следующем старте (`afterCutOff`, зовёт `instrumentation.ts`): записан процесс сборки
// (`builder`), а он мёртв. Возврат — дверь `/api/agents/wake` с `reason: "core-back"`: тот же разговор (`claude --continue`) и строка
// узла о том, чем кончилась сборка; дверь — само ядро, поэтому сначала ждём, пока оно ответит (`waitCore`).
// 🔒 ОБНОВЛЕНИЕ УЗЛА ДОЖИДАЕТСЯ ОТДЕЛЬНЫЙ ЖДУН: сборка внутри обновления — не последний его этап (каталог, навыки), а `node-update.mjs`,
// который принёс этот шаг, — прежний, уже загруженный в память. Поэтому `serve.mjs rebuild` при `FRACTERA_BUILD_WHAT=update` запускает
// вне дерева ядра `scripts/agent-return.mjs`: он ждёт итог `data/node/node-update.json` (не дольше 60 минут) и выходит. Событие, не таймер.
const fs = require('node:fs')
const nodeLine = require('../agent-kit/node-line.cjs') // 698: шапка системного сообщения узла агенту
const { lastTurn } = require('../agent-kit/last-turn.cjs')
const path = require('node:path')

const MAIN = 'build'
const file = (root) => path.join(root, 'data', 'node', 'agent-return.json')

function coreOf(root) {
  let port = 24680
  try { port = JSON.parse(fs.readFileSync(path.join(root, 'logs', 'runtime.json'), 'utf8')).port ?? port } catch { /* по умолчанию */ }
  let key = ''
  try { key = /^SETTINGS_SECRET=(.*)$/m.exec(fs.readFileSync(path.join(root, '.env.local'), 'utf8'))?.[1]?.trim() ?? '' } catch { /* ключа нет */ }
  return { base: process.env.FRACTERA_CORE_URL || `http://localhost:${port}`, key }
}

/** Запись моста о сессии главного агента (`_agent-kit/server/bridge.cjs` → `writeMode`): `running` до конца сессии. */
function modeSaysRunning(root) {
  try { return JSON.parse(fs.readFileSync(path.join(root, 'data', 'services', MAIN, 'session-mode.json'), 'utf8')).running === true } catch { return false }
}

async function post(root, door, body, ms = 15_000) {
  const { base, key } = coreOf(root)
  const r = await fetch(`${base}${door}`, { method: 'POST', headers: { 'X-Node-Key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) })
  return { status: r.status, body: await r.json().catch(() => ({})) }
}

/**
 * До `closeLid`: кто из агентов работает сейчас — главный и агенты элементов (675-3, владелец 2026-11-07: «b» — возвращать всех, кто
 * работал). Ядро не ответило — ничего не записано, возвращать некого.
 */
async function noteBefore(root, what = 'core', say = console.log, { keep = false } = {}) {
  // 873-3: `keep` — a recovery of a cut update closes the lid again: whom the cut build had stopped (its record) come back too
  const kept = keep ? (read(root)?.sessions ?? []) : []
  fs.rmSync(file(root), { force: true })
  let sessions = []
  try {
    const r = await post(root, '/api/agents/session', { service: MAIN, action: 'status' })
    // Ядро прежнего выпуска ещё не знает `status` (400) — то обновление, что приносит этот шаг: тогда запись сессии самого моста,
    // только главный агент (у прежнего ядра списка сессий нет).
    if (r.status === 400) sessions = modeSaysRunning(root) ? [{ service: MAIN, byPerson: true }] : []
    else sessions = Array.isArray(r.body?.sessions) ? r.body.sessions : r.body?.running ? [{ service: MAIN, byPerson: true }] : []
  } catch { /* ядро молчит */ }
  for (const k of kept) if (k?.service && !sessions.some((x) => x.service === k.service)) sessions.push(k)
  if (!sessions.length) { say('Ни один агент не запущен — после сборки будить некого.'); return false }
  fs.mkdirSync(path.dirname(file(root)), { recursive: true })
  fs.writeFileSync(file(root), JSON.stringify({ what, at: new Date().toISOString(), builder: process.pid, sessions }, null, 2) + '\n')
  say(`Работают агенты: ${sessions.map((x) => x.service).join(', ')} — сборка их остановит; после её конца, удачного или нет, они вернутся в те же разговоры.`)
  return true
}

const read = (root) => { try { return JSON.parse(fs.readFileSync(file(root), 'utf8')) } catch { return null } }
const drop = (root) => fs.rmSync(file(root), { force: true })
/** Дверь `core-back` будит только того, кого записала сборка (запись старой формы — только главного). */
const listed = (root, service) => {
  const rec = read(root)
  return Boolean(rec && (Array.isArray(rec.sessions) ? rec.sessions.some((x) => x.service === service) : rec.service === service))
}
// Сессия рабочего процесса (`<id>--work`) не продолжается: у папки один «последний разговор», и `--continue` взял бы чужой.
const isWork = (key) => key.includes('--')

/** Текст узла для вернувшегося агента: английский, как все строки узла агенту; ответ человеку — на его языке. */
const textOf = (summary, others = '') => `${nodeLine.head('core-back', MAIN)}Node: the core build has finished — ${summary}. It stopped your session at the build; this is your conversation with the person, continued by the node, not a task from the node: do not close yourself. Check the result (npm run serve:status), go on from where you stopped and tell the person in their language.${others}`
const elementText = (summary, id = '') => `${nodeLine.head('core-back', id)}Node: the core build stopped your session; it has finished — ${summary}. This is the same conversation, continued by the node: go on from where you stopped.`

// 696 (владелец 2026-11-08: «если в тот момент когда ты будешь собирать своё ядро к тебе постучится элемент чтобы отчитаться завершение
// работы что произойдёт»). Два окна, где отчёт терялся: (1) «закончил» элемента между записью «кто работает» и закрытой крышкой будил
// главного агента, которого крышка тут же убивала, а в списке возврата его не было; (2) после сборки главного агента, если он до неё
// не работал, никто не будил — оборванные рабочие сессии и невернувшиеся агенты оставались строкой журнала. Теперь, пока идёт сборка
// (запись `agent-return.json` есть), слова для главного агента ОТКЛАДЫВАЮТСЯ в `data/node/held-for-main.json`; после сборки — удачной
// или упавшей — они приходят ему вместе с оборванным, даже если до сборки он спал. Событие, не таймер.
const heldFile = (root) => path.join(root, 'data', 'node', 'held-for-main.json')
/** Идёт ли сейчас сборка, остановившая агентов (запись сделана до закрытой крышки, стирается после). */
const building = (root) => { try { return Date.now() - fs.statSync(file(root)).mtimeMs < 2 * 3600_000 } catch { return false } } // запись старше 2 ч — след оборванной сборки
/** Отложить слова для главного агента до конца сборки. */
function hold(root, text, from) {
  let list = []
  try { list = JSON.parse(fs.readFileSync(heldFile(root), 'utf8')) } catch { /* первый */ }
  list.push({ at: new Date().toISOString(), from: String(from ?? ''), text: String(text ?? '').slice(0, 4000) })
  fs.mkdirSync(path.dirname(heldFile(root)), { recursive: true })
  fs.writeFileSync(heldFile(root), JSON.stringify(list, null, 2) + '\n')
}
function takeHeld(root) {
  let list = []
  try { list = JSON.parse(fs.readFileSync(heldFile(root), 'utf8')) } catch { /* нет */ }
  fs.rmSync(heldFile(root), { force: true })
  return Array.isArray(list) ? list : []
}
const heldText = (held) => held.length ? ` While the build ran, these came for you and were held until now: ${held.map((h, i) => `(${i + 1}) from ${h.from || 'the node'} at ${h.at.slice(11, 16)} UTC: ${h.text}`).join(' ')}` : ''
/** Главный агент до сборки не работал — разбудить его словом узла (дверь `alarm`, служба build: без вопроса в Telegram). */
/** 1008-1: `service` — the element whose agent asked, for a word that is not the main agent's. */
async function wakeMainByNode(root, text, service = MAIN) {
  try {
    const r = await post(root, '/api/agents/wake', { service, reason: 'alarm', from: 'node', text }, 60_000)
    return r.body?.ok ? null : String(r.body?.reason ?? r.status)
  } catch (e) { return `core-silent: ${e instanceof Error ? e.message : e}` }
}
const nodeText = (summary, rest, kind = 'core-back') => `${nodeLine.head(kind, MAIN)}Node: the core build has finished — ${summary}.${rest} Do what each line asks (read npm run state -- <id> for a report, hand a cut job again with npm run task -- <id> --work); when it is done, npm run done -- --close.`
/** Сборка упала — агентов не возвращаем, но отложенное главному агенту отдаём: прежняя сборка снова работает. */
async function deliverHeld(root, summary, say = console.log) {
  const held = takeHeld(root)
  if (!held.length) return { delivered: 0 }
  for (let i = 0; i < 20; i++) {
    const why = await wakeMainByNode(root, nodeText(summary, heldText(held), 'build-failed'))
    if (!why) { say(`===AGENT_HELD=== главному агенту отдано отложенного: ${held.length}`); return { delivered: held.length } }
    if (!/core-silent|ECONNREFUSED|fetch failed/.test(why)) { hold(root, `(not delivered: ${why})`, 'node'); for (const h of held) hold(root, h.text, h.from); return { delivered: 0, why } }
    await new Promise((r) => setTimeout(r, 3000))
  }
  for (const h of held) hold(root, h.text, h.from)
  return { delivered: 0, why: 'core-silent' }
}

/** 707: дверь возврата — само ядро; после открытой крышки оно поднимается не сразу (прежняя сборка — тоже). Ждём его ответа. */
async function waitCore(root, ms = 180_000) {
  const { base } = coreOf(root)
  const end = Date.now() + ms
  while (Date.now() < end) {
    try { if ((await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(3000) })).ok) return true } catch { /* поднимается */ }
    await new Promise((r) => setTimeout(r, 3000))
  }
  return false
}

/** Жив ли процесс (EPERM — жив, но чужой). */
function alive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false
  try { process.kill(pid, 0); return true } catch (e) { return e?.code === 'EPERM' }
}

/**
 * 1003-5 (✗ 2026-12-27 18:53: Roma had put the HQ's agent on Opus at max in its Mini App; the build brought it back on Sonnet, and «Почта»
 * from high to medium): a returned agent runs on the model and effort it had before the lid. A record of an older core has no model — the
 * agent starts on its folder's own, as before. The door reads it from the node's record, never from the request: ultracode is the person's
 * own «yes», and nobody may ask for it with a key.
 */
const modeOf = (x) => ({
  ...(['opus', 'sonnet', 'haiku'].includes(x?.model) ? { model: x.model } : {}),
  ...(['low', 'medium', 'high', 'xhigh', 'max'].includes(x?.effort) ? { effort: x.effort } : {}),
  ...(x?.ultracode === true ? { ultracode: true } : {}),
})
const recorded = (root, service) => modeOf(read(root)?.sessions?.find?.((x) => x.service === service))

/** После конца сборки — любого (707): агенты элементов, затем главный — с итогом о них. Запись стирается в любом случае. */
async function wakeAfter(root, summary, say = console.log) {
  const rec = read(root)
  if (!rec) return { woke: false, reason: 'was-asleep', back: [], refused: [], work: [] }
  if (!(await waitCore(root))) say('Ядро не ответило за 3 минуты — пробую вернуть агентов всё равно.')
  const list = Array.isArray(rec.sessions) ? rec.sessions : [{ service: rec.service ?? MAIN, byPerson: true }]
  const one = async (x, text) => {
    try {
      const r = await post(root, '/api/agents/wake', { service: x.service, reason: 'core-back', text, ...(x.byPerson === false ? { from: 'node' } : {}) }, 60_000)
      return r.body?.ok ? null : String(r.body?.reason ?? r.status)
    } catch (e) { return `core-silent: ${e instanceof Error ? e.message : e}` }
  }
  const back = []
  const refused = []
  const work = list.filter((x) => isWork(x.service)).map((x) => x.service)
  for (const x of list.filter((y) => y.service !== MAIN && !isWork(y.service))) {
    // 1003-3: a finished agent comes back with no words — a line pasted to it makes it read its whole conversation again for nothing
    const why = await one(x, lastTurn(root, x.service).how === 'ended' ? undefined : elementText(summary, x.service))
    if (why) refused.push(`${x.service} (${why})`)
    else back.push(x.service)
  }
  let woke = false
  let reason = 'was-asleep'
  const main = list.find((x) => x.service === MAIN)
  const others = [
    back.length ? ` The build also stopped these element agents, and they are back in their conversations: ${back.join(', ')}.` : '',
    refused.length ? ` These did not come back: ${refused.join('; ')} — wake them with npm run wake -- <id> when memory allows.` : '',
    work.length ? ` These work sessions were stopped and are not continued: ${work.join(', ')} — hand their job again with npm run task -- <id> --work if it was not finished.` : '',
  ].join('')
  if (main) {
    // `core-back` пускает только записанных — запись снимается ПОСЛЕ этого пробуждения.
    const why = await one(main, textOf(summary, others))
    woke = !why
    reason = why ?? 'woke'
  }
  // 696: запись снята — с этой минуты «закончил» элементов будит главного агента сам; отложенное за сборку отдаётся ему сейчас (живому
  // — вставкой в разговор), а если он спал и его ждёт оборванное — его будит узел.
  drop(root)
  const held = takeHeld(root)
  if (main && held.length) await wakeMainByNode(root, `${nodeLine.head('held-during-build', MAIN)}Node:${heldText(held)} Read npm run state -- <id> for each report.`)
  else if (!main && (refused.length || work.length || held.length)) {
    const why = await wakeMainByNode(root, nodeText(summary, others + heldText(held)))
    woke = !why
    reason = why ?? 'woke-by-node'
  }
  say(`===AGENT_RETURN=== главный: ${main ? (woke ? 'вернулся' : `нет — ${reason}`) : 'не работал'} · элементы вернулись: ${back.join(', ') || '—'} · не вернулись: ${refused.join('; ') || '—'} · рабочие сессии: ${work.join(', ') || '—'}`)
  return { woke, reason, back, refused, work }
}

/**
 * Ждун обновления: итог `node-update.json` новее `since` — done будит, иначе запись стирается. 873-3: the updater died before its end (a
 * power cut, a kill) — `onDead(state)` takes it over (scripts/agent-return.mjs launches its recovery, lib/deploy/update-cut.cjs), and the
 * recovery brings the agents back itself; a run that began after `since` (that recovery, or a next update) owns the state — this waiter leaves.
 */
async function afterUpdate(root, since, { every = 3000, limitMs = 60 * 60_000, say = console.log, onDead = null } = {}) {
  const state = path.join(root, 'data', 'node', 'node-update.json')
  const end = Date.now() + limitMs
  while (Date.now() < end) {
    let u = null
    try { u = JSON.parse(fs.readFileSync(state, 'utf8')) } catch { /* ещё нет */ }
    if (u && Date.parse(u.startedAt ?? '') > since) { say(`итог обновления — дело другого прохода (${u.stage === 'recover' ? 'возврат после обрыва' : 'следующее обновление'}, начат ${u.startedAt}): ждун выходит`); return { woke: false, reason: 'later-run', back: [], refused: [], work: [] } }
    if (u && u.state === 'running' && onDead && !u.claimedAt && !alive(u.pid) && !alive(u.child)) {
      const r = await onDead(u)
      say(`процесс обновления умер до своего итога — ${r?.launched ? 'возврат после обрыва запущен, агентов вернёт он' : `возврат не запущен (${r?.reason ?? '?'})`}`)
      if (r?.launched) return { woke: false, reason: 'recovering', back: [], refused: [], work: [] }
    }
    if (u && u.state !== 'running' && u.finishedAt && Date.parse(u.finishedAt) >= since) {
      if (u.state === 'done') return wakeAfter(root, `the node update is done (${u.summary ?? 'no summary'})`, say)
      // 707: без успеха — агенты возвращаются тоже, с причиной.
      say(`Обновление закончилось без успеха (${u.state}) — агенты возвращаются с причиной.`)
      // 873-2: the update returns the whole node and checks it; `returned` says how that ended
      const back = u.returned === true ? 'the node returned whole to the version before and checked itself'
        : u.returned === false ? 'the node did NOT return fully — the failed lines are `check` in data/node/node-update.json'
          : 'the previous build runs again'
      const summary = `the node update ended WITHOUT success (${u.state}: ${u.reason ?? 'no reason'}${u.cause?.detail ? `; cause: ${u.cause.detail}` : ''}); ${back} — the full log is logs/node-update.log`
      const r = await wakeAfter(root, `${summary}.${toldOf(u) || TELL}`, say)
      // 839-5: nobody was working — the failure still reaches the main agent, and through it the person
      if (!r.woke) { const f = await afterBuildFailed(root, summary, 'logs/node-update.log', say, toldOf(u)); return { ...r, woke: f.woke, reason: f.woke ? 'woke-by-failure' : f.reason } }
      return r
    }
    await new Promise((r) => setTimeout(r, every))
  }
  return wakeAfter(root, 'the node update did not report its end within 60 minutes; look at logs/node-update.log and npm run serve:status', say)
}

// 1038-13: who waits for a running update's end, by its pid. The build's own end starts the waiter; a build killed before that end (memory, a
// hand) starts nobody, and then the update does it itself (`scripts/node-update.mjs` wakeIfStopped).
const waiterFile = (root) => path.join(root, 'data', 'node', 'agent-waiter.json')
const waiterAlive = (root) => { try { return alive(JSON.parse(fs.readFileSync(waiterFile(root), 'utf8')).pid) } catch { return false } }

/**
 * 707-2: ядро стартует — не осталась ли запись сборки, чей процесс умер (оборванная сборка: её крышка не открылась, её конец никто не
 * записал). Живой процесс сборки доведёт дело сам; запись старой формы без `builder` не трогаем.
 */
async function afterCutOff(root, say = console.log) {
  const rec = read(root)
  if (!rec) return { woke: false, reason: 'no-record' }
  if (!Number.isInteger(rec.builder)) return { woke: false, reason: 'old-record' }
  if (alive(rec.builder)) return { woke: false, reason: 'build-alive' }
  const state = path.join(root, 'data', 'node', 'node-update.json')
  // 873-3: an update cut in the middle is being taken over (lib/deploy/update-cut.cjs, launched by server.js before this): its recovery
  // closes the lid again and brings the agents back itself — waking them now would only have them stopped once more
  // 1038-13 (✗ fractera.ai, 2026-12-30: «the core build was CUT OFF … run the build again» came in the middle of a normal return — an obedient
  // agent would have started a second build over it): an update that lives brings the agents back itself, at its own end
  try {
    const u = JSON.parse(fs.readFileSync(state, 'utf8'))
    if (u.state === 'running' && u.stage === 'recover') return { woke: false, reason: 'update-recovering' }
    if (u.state === 'running' && alive(u.pid)) return { woke: false, reason: 'update-alive' }
  } catch { /* no update */ }
  try {
    const u = JSON.parse(fs.readFileSync(state, 'utf8'))
    if (u.state === 'running' && !alive(u.pid)) fs.writeFileSync(state, JSON.stringify({ ...u, state: 'interrupted', reason: 'the update process died before its end (the core build was cut off)', finishedAt: new Date().toISOString() }, null, 2) + '\n')
  } catch { /* обновления не было */ }
  say(`Сборка оборвана (процесс ${rec.builder} мёртв) — возвращаю записанных агентов.`)
  return wakeAfter(root, `the core build was CUT OFF before its end (its process ${rec.builder} died, the lid was not opened by it); the core runs its previous build. Check npm run serve:status, start stopped services with npm run serve:start, and run the build again detached (node scripts/spawn-free.mjs …)`, say)
}

/**
 * 708 (владелец 2026-11-09, «b»): сессия главного агента умерла вместе с ядром (питание, убитое ядро) — старт ядра пометил её `lost`
 * (`lib/agent-kit/resume.cjs` `markLost`), и главный агент возвращается в тот же разговор сам. Агенты элементов — кнопкой и /on.
 */
async function afterLost(root, say = console.log) {
  const resume = require('../agent-kit/resume.cjs')
  const rec = resume.readMode(root, MAIN)
  if (rec?.why !== 'lost') return { woke: false, reason: 'not-lost' }
  if (!(await waitCore(root))) return { woke: false, reason: 'core-silent' }
  const text = `${nodeLine.head('session-lost', MAIN)}Node: your session was cut off together with the core (the computer or the node went down; it was running since ${rec.lostFrom ?? 'unknown'}). The node continued this same conversation. Check npm run serve:status, re-read your state record (development-docs/development-steps/current-steps.md) if the last steps are unclear, go on from where you stopped, and tell the person in their language in one line that you are back after a cut. This is the conversation with the person, not a task from the node: do not close yourself.`
  try {
    const r = await post(root, '/api/agents/wake', { service: MAIN, reason: 'session-lost', text }, 60_000)
    return r.body?.ok ? { woke: true, reason: 'woke' } : { woke: false, reason: String(r.body?.reason ?? r.status) }
  } catch (e) { return { woke: false, reason: `core-silent: ${e instanceof Error ? e.message : e}` } }
}

// 719 (владелец 2026-11-11: «почему работа останавливается и ты не можешь проснуться автоматически … мне нужно чтоб таких проблем
// больше не было»): обновление, кончившееся ДО сборки ядра (отказ, слияние, сторожа сборки, нечего собирать), раньше не будило никого —
// ждун ставит только `serve.mjs rebuild`. ✗ Узел владельца 2026-11-11 13:05 и 13:47: два отката подряд, главный агент спал, пока
// человек не спросил. Теперь `node-update.mjs` при таком конце будит главного агента сам: ядро живо (до сборки его не останавливали).
async function afterUpdateStopped(root, state, reason, say = console.log) {
  // 1003 (✗ 2026-12-23 10:24: «done: узел уже на версии форка — обновлять нечего» came with «fix the cause and start the update again» — an
  // obedient agent would have gone round in circles): a good end before a build means nothing new was there; the page says it to the person
  if (state === 'done') { say('Обновлять было нечего — главного агента не бужу.'); return { woke: false, reason: 'nothing-new' } }
  if (!(await waitCore(root))) say('Ядро не ответило за 3 минуты — бужу главного агента всё равно.')
  let u = null
  try { u = JSON.parse(fs.readFileSync(path.join(root, 'data', 'node', 'node-update.json'), 'utf8')) } catch { /* no record — the words above */ }
  const told = toldOf(u)
  const text = `${nodeLine.head('update-stopped', MAIN)}Node: the node update ended before the core build — ${state}: ${reason}. The node runs as it was${u?.returned === false ? ' — except what the check names in data/node/node-update.json (`check`)' : ''}. This is your conversation with the person, continued by the node, not a new task: read logs/node-update.log, fix the cause and start the update again detached (node scripts/spawn-free.mjs scripts/node-update-run.mjs), and ${told ? `tell the person what you do.${told}` : 'tell the person in their language what happened and what you do.'}`
  for (let i = 0; i < 20; i++) {
    const why = await wakeMainByNode(root, text)
    if (!why) return { woke: true }
    if (!/core-silent|ECONNREFUSED|fetch failed/.test(why)) return { woke: false, reason: why }
    await new Promise((r) => setTimeout(r, 15_000))
  }
  return { woke: false, reason: 'core-silent' }
}

// 839-5 (the owner, 2026-11-22, Telegram 920–924: «если бы у меня не было внешнего агента то я бы вообще не смог запустить ничего?» → «Да»
// to: on a failed build the main agent gets the error lines, finds the cause and writes to the person in Telegram). A failed core build or
// node update used to wake the main agent only when it had been working before the build; asleep, it slept on, and the person saw a grey
// «причина — в журнале» line at most (✗ the server, 2026-11-22 18:30: only an outside agent found the cause). Now the node wakes it with
// the summary and where the log is; it reads the cause itself and tells the person what broke, why and what it does. Held messages ride along.
const TELL = ' Tell the person in Telegram, in their language: what broke, why, and what you do about it.'
// 873-2: the update tells the person its outcome itself, no model (lib/node/tg-build-notice.cjs updateEnd) — the agent adds the cause
const toldOf = (u) => (u?.told?.text ? ` The node already told the person in Telegram: «${String(u.told.text).slice(0, 600)}». Never repeat it: add only the cause you find and what you do, in one message.` : '')
async function afterBuildFailed(root, summary, log, say = console.log, told = '') {
  if (!(await waitCore(root))) say('Ядро не ответило за 3 минуты — бужу главного агента о провале сборки всё равно.')
  const held = takeHeld(root)
  const text = `${nodeLine.head('build-failed', MAIN)}Node: ${summary}. Nobody was working when it failed, so the node wakes you. Read the end of ${log} and find the cause (a wall cause — skill server-wall; how a build is weighed — before-a-build), fix it by the standard process.${told || TELL}${heldText(held)} When it is done, npm run done -- --close.`
  for (let i = 0; i < 20; i++) {
    const why = await wakeMainByNode(root, text)
    if (!why) { say('===BUILD_FAILED_TOLD=== главный агент разбужен с причиной провала'); return { woke: true } }
    if (!/core-silent|ECONNREFUSED|fetch failed/.test(why)) { for (const h of held) hold(root, h.text, h.from); return { woke: false, reason: why } }
    await new Promise((r) => setTimeout(r, 15_000))
  }
  for (const h of held) hold(root, h.text, h.from)
  return { woke: false, reason: 'core-silent' }
}

module.exports = { waiterFile, waiterAlive, afterBuildFailed, TELL, afterUpdateStopped, afterLost, noteBefore, wakeAfter, afterUpdate, afterCutOff, waitCore, alive, drop, read, listed, modeOf, recorded, file, textOf, building, hold, takeHeld, deliverHeld, wakeMainByNode }
