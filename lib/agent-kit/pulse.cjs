// ПУЛЬС СЕССИИ (686-2) — как закончился каждый ход агента, записанное кодом, а не моделью.
//   как хук (мост узла даёт его каждой сессии):  node pulse.cjs <id элемента> <turn-start|turn-end|turn-error|session-end>  < JSON хука
// Пишет `data/services/<id>/pulse.json`: последнее событие и двадцать прежних. Вход сессии — «own» (своя папка Claude Code элемента,
// 689: `CLAUDE_CONFIG_DIR` в окружении) или «node». 🛑 Хук никогда не роняет сессию: любая ошибка — молча, код выхода 0.
const fs = require('fs')
const path = require('path')
const nodeLine = require('./node-line.cjs') // 698: шапка системного сообщения узла агенту

const ROOT = path.join(__dirname, '..', '..')
const [element, given] = process.argv.slice(2)
// 944-7: `turn-work` — a turn of an element's work session: the same pulse, never the element's conversation record
const event = given === 'turn-work' ? 'turn-start' : given
const SHAPE = /^[a-z][a-z0-9-]{0,39}$/

function main(raw) {
  if (!SHAPE.test(String(element)) || !['turn-start', 'turn-end', 'turn-error', 'session-end'].includes(event)) return
  let input = {}
  try { input = JSON.parse(raw || '{}') } catch { /* не JSON — пишем без него */ }
  const dir = path.join(ROOT, 'data', 'services', element)
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, 'pulse.json')
  let prev = {}
  try { prev = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { /* первый раз */ }
  const now = {
    at: new Date().toISOString(),
    event,
    session: typeof input.session_id === 'string' ? input.session_id : null,
    login: process.env.CLAUDE_CONFIG_DIR ? 'own' : 'node',
    ...(event === 'turn-error' ? { error: input.error ?? 'unknown', details: String(input.error_details ?? '').slice(0, 300) } : {}),
    ...(event === 'turn-error' || event === 'turn-end' ? { last: String(input.last_assistant_message ?? '').slice(0, 300) } : {}),
    // 1003-3: what still ran in the background when the turn ended — a build that stops this session kills it too (last-turn.cjs)
    ...(event === 'turn-end' && Array.isArray(input.background_tasks) ? { open: input.background_tasks.length + (Array.isArray(input.session_crons) ? input.session_crons.length : 0) } : {}),
    ...(event === 'session-end' && input.reason ? { reason: String(input.reason) } : {}),
  }
  const history = [now, ...(Array.isArray(prev.history) ? prev.history : [])].slice(0, 20)
  fs.writeFileSync(file + '.tmp', JSON.stringify({ last: now, history }, null, 2))
  fs.renameSync(file + '.tmp', file)
  if (event === 'turn-error' && now.error === 'rate_limit') resumeAtReset(now)
  accountState(event, now)
  tellPerson(event, now)
  if (event === 'turn-end' && element !== 'build') reportWake()
  if (event === 'turn-error') turnCut(now)
  if (event === 'turn-end') turnCutClear()
  if (event === 'turn-end' || event === 'turn-error') turnUsage(input)
  if (event === 'turn-start') cancelResume(now)
  if (given === 'turn-start') keepConversation(now)
  if (given === 'turn-start' && element !== 'build') menuFirst(input)
  // 686-6: конец сессии элемента, шедшей на одолженной подписке узла, — долг возвращён (запись снята, журнал со счётом).
  if (event === 'session-end') {
    try {
      const lending = require(path.join(ROOT, 'lib', 'agent-kit', 'lending.cjs'))
      // Только сессия, которая шла на входе узла после начала долга: перезапуск прежней сессии на своей подписке долг не гасит.
      const rec = lending.active(ROOT).find((r) => r.element === element)
      const ranOnLoan = rec && now.login === 'node' && history.some((h) => h.event === 'turn-start' && h.session === now.session && h.at >= rec.since)
      if (ranOnLoan) lending.giveBack(ROOT, element, 'returned at session end')
    } catch { /* хук не роняет сессию */ }
  }
}

// 944-7 (✗ 2026-12-10 15:18: «Copy to <account> and continue», pressed in the terminal at 14:33, made a conversation with its own id; the
// record kept the old one, and the core build brought the main agent back to 12:00 — three hours of talk with the person unseen): the
// conversation a live session really runs is named by its own turn. Only a running session's record is corrected (`resume.cjs`).
function keepConversation(now) {
  try {
    const resume = require('./resume.cjs')
    const rec = resume.readMode(ROOT, element)
    if (rec?.running === true && now.session && rec.conversation !== now.session) resume.recordConversation(ROOT, element, now.session)
  } catch { /* the hook never fails the session */ }
}

// 898-2: the state of the account this turn ran on — a refused turn notes none · inactive · limit, a good turn clears it
// (`claude-state.cjs`; the Pult and the element's Mini App read it). The words of the session are never kept, only the state.
function accountState(event, now) {
  try {
    const st = require('./claude-state.cjs')
    const login = now.login === 'own' ? `own-${element}` : 'node'
    if (event === 'turn-end') { st.clear(ROOT, login); return }
    if (event !== 'turn-error') return
    const state = st.ofError(now.error, `${now.details ?? ''} ${now.last ?? ''}`)
    if (!state) return
    let until = null
    if (state === 'limit') {
      let lim = null
      try { lim = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'node', 'limits', `${now.login === 'own' ? `own-${element}` : 'node'}.json`), 'utf8')) } catch { /* no measure */ }
      const r = resetOf(now, lim, Date.now())
      until = r ? new Date(r).toISOString() : null
    }
    st.note(ROOT, login, state, { from: 'turn', error: now.error, until })
  } catch { /* the hook never fails the session */ }
}

// 946-4: an element's turn ended — a report saved for the main agent without «done» still wakes it, after a grace (lib/agent-kit/report-wake.cjs)
function reportWake() {
  try {
    if (!fs.existsSync(path.join(ROOT, 'data', 'services', element, 'core-report.json'))) return
    const child = require('child_process').spawn(process.execPath, [path.join(__dirname, 'report-wake.cjs'), ROOT, element], { detached: true, stdio: 'ignore', windowsHide: true })
    child.on('error', () => { /* the hook never fails the session */ })
    child.unref()
  } catch { /* the hook never fails the session */ }
}

// 960 (fractera.ai 2026-12-13: tiho3 stood 45 minutes after «Connection lost mid-response», nobody woken): a turn cut by the connection, an
// overload or a too long answer goes on by itself in the same conversation — `turn-cut.cjs`, detached, one sleeper per cut; a good turn
// clears its count. A limit and the account's errors keep their own roads (resumeAtReset, stop-line).
function turnCut(now) {
  try {
    const cut = require('./turn-cut.cjs')
    if (!cut.planOf(now.error)) return
    const child = require('child_process').spawn(process.execPath, [path.join(__dirname, 'turn-cut.cjs'), ROOT, element, process.cwd()], { detached: true, stdio: 'ignore', windowsHide: true })
    child.on('error', () => { /* the hook never fails the session */ })
    child.unref()
  } catch { /* the hook never fails the session */ }
}
function turnCutClear() {
  try { require('./turn-cut.cjs').clear(ROOT, element) } catch { /* the hook never fails the session */ }
}

// 863: a turn Claude refused (the subscription not accepted, its limit used up) is said to the person in Telegram, once per outage, and
// «answers again» after the first good turn — `stop-line.cjs`, a process of its own: the hook never waits for the network.
function tellPerson(event, now) {
  try {
    const line = require('./stop-line.cjs')
    const what = event === 'turn-error' && line.kindOf(now.error) ? 'stop' : event === 'turn-end' && line.anyOpen(ROOT) ? 'works' : null
    if (!what) return
    const child = require('child_process').spawn(process.execPath,
      [path.join(__dirname, 'stop-line.cjs'), ROOT, element, what, JSON.stringify({ error: now.error, last: now.last, login: now.login })],
      { detached: true, stdio: 'ignore', windowsHide: true })
    child.on('error', () => { /* the hook never fails the session */ })
    child.unref()
  } catch { /* the hook never fails the session */ }
}

// 686-5 (владелец 2026-11-08: «он может просто выключиться. Передаст агенту регистратору таймер на пробуждение и будет пробу жден к
// моменту возобновления лимита подписки после чего продолжит работу»; его постоянное «да» — в плане 686). Ход оборван лимитом подписки —
// ОДНА запись `agent-task` в часах главного агента (`data/main-agent/data/cron.json`, вне git, видна в его календаре) на минуту сброса
// лимита + 2: часы будят главного агента, он смотрит `npm run where` и будит элемент «продолжи по своей записи». Код будит только агента
// ядра — элемент будит агент (CLAUDE.md §6). Время сброса — из записи лимитов этого входа (`data/node/limits/`, строка состояния, 686-2):
// окно, израсходованное на 100 %, иначе ближайший будущий сброс; неизвестно — записи нет, `where` назовёт остановку.
function resumeAtReset(now) {
  const login = now.login === 'own' ? `own-${element}` : 'node'
  let lim = null
  try { lim = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'node', 'limits', `${login}.json`), 'utf8')) } catch { /* замера нет */ }
  const reset = resetOf(now, lim, Date.now())
  if (!reset) return
  // 1036-8: a reset is a moment, not an hour of somebody's wall; the wall beside it is the architect's
  const { wallAt } = require('../node/moment.cjs'), zones = require('../node/person-zone.cjs')
  const when = reset + 2 * 60_000, tz = zones.own(ROOT, 'build')?.tz ?? zones.machine(), { start, time } = wallAt(when, tz)
  const file = path.join(ROOT, 'data', 'main-agent', 'data', 'cron.json')
  let plan = { repeatsPaused: false, schedules: [] }
  try { plan = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { /* расписания ещё нет */ }
  const schedules = Array.isArray(plan.schedules) ? plan.schedules : []
  const id = `resume-${element}-${start}T${time.replace(':', '')}`
  if (schedules.some((s) => s.id === id)) return
  const stopped = new Date(now.at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  const message = nodeLine.head('limit-resume', element === 'build' ? '' : element, new Date(now.at)) + (element === 'build'
    ? `The subscription limit stopped your turn at ${stopped}; it has reset. Continue from where your record (current-steps.md) says you stopped (this wake is the node's step 686-5, not your step).`
    : `The subscription limit stopped the turn of element ${element} at ${stopped}; it has reset. Run npm run where, then wake it: npm run task -- ${element} "Continue from your record (development-docs/current-step.md): your last turn was stopped by the subscription limit." (step 686-5, the owner's standing yes).`)
  plan.schedules = [...schedules, { id, event: 'agent-task', name: `Resume ${element} after the limit`, message, saidAt: now.at, at: new Date(when - (when % 60_000)).toISOString(), time, repeat: 'once', start, tz, enabled: true, from: element }]
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file + '.tmp', JSON.stringify(plan, null, 2) + '\n')
  fs.renameSync(file + '.tmp', file)
}

// 744 wishes (✗ 2026-11-14 18:32: a session working since a 16:36 reset was woken with «the limit stopped your turn at 16:12»): a new turn of
// the same element means it already goes on — a pending resume written before this turn is moot and is taken out of the clock.
function cancelResume(now) {
  const file = path.join(ROOT, 'data', 'main-agent', 'data', 'cron.json')
  let plan
  try { plan = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return }
  const schedules = Array.isArray(plan.schedules) ? plan.schedules : []
  const keep = schedules.filter((s) => !(typeof s.id === 'string' && s.id.startsWith(`resume-${element}-`) && s.from === element && s.saidAt && s.saidAt < now.at))
  if (keep.length === schedules.length) return
  plan.schedules = keep
  fs.writeFileSync(file + '.tmp', JSON.stringify(plan, null, 2) + '\n')
  fs.renameSync(file + '.tmp', file)
}

// 686-10 (✗ показ владельцу 2026-11-08 19:05: замер root был в 18:36, его пятичасовой сброс 19:00 уже прошёл — код взял недельное окно и
// поставил пробуждение на 13 ноября вместо сегодняшнего вечера). Время сброса — по порядку: из текста ошибки самого Claude Code
// («… reset at 7pm», «… at 19:00», ISO); окно, израсходованное на 100 % (будущий сброс); пятичасовое с будущим сбросом; прошедший
// пятичасовой сброс — значит, идёт НОВОЕ пятичасовое окно: сейчас + 5 ч. Недельное — только когда само на 100 %.
function resetOf(now, lim, nowMs) {
  const d = String(now.details ?? '')
  const iso = /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)/.exec(d)
  if (iso && Date.parse(iso[1]) > nowMs) return Date.parse(iso[1])
  const at = /reset[s]?\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i.exec(d)
  if (at) {
    let h = Number(at[1]) % 24
    if (at[3]) h = (h % 12) + (at[3].toLowerCase() === 'pm' ? 12 : 0)
    const n = new Date(nowMs)
    let t = new Date(n.getFullYear(), n.getMonth(), n.getDate(), h, Number(at[2] ?? 0)).getTime()
    if (t <= nowMs) t += 24 * 3600_000
    return t
  }
  const future = (w) => w && w.resetsAt && Date.parse(w.resetsAt) > nowMs
  const full = [lim?.fiveHour, lim?.sevenDay].filter((w) => future(w) && w.used >= 100)
  if (full.length) return Math.max(...full.map((w) => Date.parse(w.resetsAt)))
  if (future(lim?.fiveHour)) return Date.parse(lim.fiveHour.resetsAt)
  return nowMs + 5 * 3600_000
}

let raw = ''
// 970-1 (Roma 1625, 1630): where this turn's tokens went — read from the transcript by a detached child (`turn-usage.cjs`), never in the
// hook's own time; a turn the hook cannot read is simply not counted.
function turnUsage(input) {
  try {
    const t = typeof input.transcript_path === 'string' ? input.transcript_path : ''
    if (!t) return
    const child = require('child_process').spawn(process.execPath, [path.join(__dirname, 'turn-usage.cjs'), ROOT, element, t, typeof input.session_id === 'string' ? input.session_id : ''], { detached: true, stdio: 'ignore', windowsHide: true })
    child.unref()
  } catch { /* the ledger never breaks a turn */ }
}

// 979 (Roma 1598): a turn that came from a Telegram chat of the element's bot — the «App» button is set once for that chat, whoever polled
// the message (`menu-first.cjs`). The record answers first, so a chat that holds its button costs no process.
function menuFirst(input) {
  try {
    const m = String(input.prompt ?? '').match(/<channel source="[^"]*telegram[^"]*" chat_id="(-?\d{1,20})"/)
    if (!m) return
    let rec = null
    try { rec = JSON.parse(fs.readFileSync(path.join(ROOT, 'logs', 'tg-menu-elements.json'), 'utf8'))[element] } catch { /* no record yet */ }
    if (rec && rec.ok && Array.isArray(rec.okChats) && rec.okChats.includes(m[1])) return
    const child = require('child_process').spawn(process.execPath, [path.join(__dirname, 'menu-first.cjs'), ROOT, element, m[1]], { detached: true, stdio: 'ignore', windowsHide: true })
    child.unref()
  } catch { /* a convenience — `npm run tg-app -- menu <id>` sets it again */ }
}

process.stdin.on('data', (d) => { raw += d })
process.stdin.on('end', () => { try { main(raw) } catch { /* хук не роняет сессию */ } process.exit(0) })
setTimeout(() => { try { main(raw) } catch { /* — */ } process.exit(0) }, 3000).unref()
