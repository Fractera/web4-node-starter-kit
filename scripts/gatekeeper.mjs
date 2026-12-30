// ПРИВРАТНИК СПЯЩИХ ЭЛЕМЕНТОВ (узел, шаг 663-4). Процесс pm2 `fractera-gatekeeper` (~50 МБ — цена названа владельцу).
//
// 🎯 Владелец 2026-11-06: «кастомные элементы могли бы отключаться если памяти мало и при обращении к ним активироваться … не случится ли
// так что мы отключим этого агента а он не сможет принять заявку а2а»; выбор в окне — «Привратник (Рекомендую)».
// Соседи и A2A стучатся в элемент прямо на его порт (`127.0.0.1:<порт>`, двери `X-Node-Key`) — спящий отвечал бы «соединение
// отклонено». Привратник слушает порты СПЯЩИХ элементов (`power.asleep`: усыпило правило нагрузки или рождён спящим) и чей паспорт разрешает
// пробуждение (`power.wakeOnCall`): первое соединение он принимает и придерживает, отпускает порт, будит элемент
// (`element-power on --by-rule`), ждёт его двери здоровья и передаёт придержанное соединение элементу байт в байт.
// 🔒 Не трогает: элемент, выключенный человеком (его выбор), `never` и `manual` (у них нет `wakeOnCall`), работающий элемент.
// 🔒 Окно холодного старта: пока элемент поднимается (секунды), порт ничей — новое соединение в эти секунды получит отказ; придержанные
// дождутся. Это названо в навыке `element-power`.
// 1038-13 (✗ fractera.ai, 30 декабря 2026: вызов посреди сборки ядра вернул назад всё обновление). На время сборки привратника останавливает
// крышка (`lib/deploy/quiet-build.cjs`): будить некого, папки элементов нет. Кого не удалось разбудить, тот снова спит под сторожем: отказ
// `element-power` кончает ожидание сразу, придержанные вызовы закрываются, порт берётся снова через пять секунд. Паспорт или реестр, который не
// прочёлся, никого не отпускает.
// 🔒 Реестр читается по событию изменения его папки (запись — временный файл и переименование), не опросом.
import { spawn } from 'node:child_process'
import { watch, readFileSync } from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const require = createRequire(import.meta.url)
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(ROOT)
const power = require('../lib/web4-items/element-power.cjs')
const paths = require('../lib/web4-items/paths.cjs')
const { readElementProps } = require('../lib/web4-items/element-props.cjs')

const COLD_START_MS = 120_000
const RETRY_MS = Number(process.env.FRACTERA_GATE_RETRY_MS) || 1000 // shortened only by tests
const log = (m) => console.log(`[gatekeeper ${new Date().toISOString()}] ${m}`)
const guarded = new Map() // id → { port, server, waking, held: Socket[] }
let timer = null

// 1032: one clean environment for every start (lib/node/clean-env.cjs)
const { cleanEnv } = require('../lib/node/clean-env.cjs')
const childEnv = () => cleanEnv({ root: ROOT })
function healthPath(entry) {
  try { return JSON.parse(readFileSync(path.join(paths.entryDir(entry), '.install-stamp.json'), 'utf8')).health || '/' } catch { return '/' }
}
async function waitHealthy(port, health, over) {
  const until = Date.now() + COLD_START_MS
  while (Date.now() < until && !over.now) {
    try { if ((await fetch(`http://127.0.0.1:${port}${health}`, { signal: AbortSignal.timeout(3000) })).ok) return true } catch { /* ещё поднимается */ }
    await new Promise((r) => setTimeout(r, 500))
  }
  return false
}
/** Кого сторожить: спящие элементы с `wakeOnCall` — усыплённые правилом и рождённые спящими; null — реестр сейчас не читается. */
function sleepers() {
  let services = []
  try { services = power.readRegistry(ROOT).services || [] } catch { return null }
  const out = new Map()
  for (const s of services) {
    if (!power.asleep(s) || !Number.isInteger(s.port)) continue
    // a passport that is not there now says nothing: the one born asleep has its word in the registry, the one guarded stays guarded
    const props = readElementProps(paths.entryDir(s))
    if (props ? props.power?.wakeOnCall !== true : s.off.asleep !== true && !guarded.has(s.id)) continue
    out.set(s.id, s)
  }
  return out
}

function wake(id, entry, g) {
  if (g.waking) return
  g.waking = true
  const t0 = Date.now()
  g.server.close() // отпустить порт: элементу он нужен для старта; придержанные сокеты живут дальше
  log(`${id}: вызов на порт ${entry.port} — бужу`)
  const child = spawn(process.execPath, [path.join(ROOT, 'scripts', 'element-power.mjs'), id, 'on', '--by-rule'], { cwd: ROOT, env: childEnv(), stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true })
  let said = ''
  child.stdout.on('data', (d) => { said = `${said}${d}`.slice(-2000) })
  const refused = new Promise((done) => {
    child.on('error', (e) => done(e.message))
    child.on('exit', (code) => { if (code !== 0) setTimeout(() => done(said.trim().split('\n').pop() || `код ${code}`), 50) })
  })
  const over = { now: false }
  Promise.race([waitHealthy(entry.port, healthPath(entry), over).then((ok) => ({ ok })), refused.then((why) => ({ ok: false, why }))]).then(({ ok, why }) => {
    over.now = true
    if (ok) log(`${id}: проснулся за ${((Date.now() - t0) / 1000).toFixed(1)} с — передаю ${g.held.length} соединений`)
    else log(`${id}: ${why ? `не разбужен (${why})` : 'не ответил за 2 минуты'} — закрываю ${g.held.length} соединений`)
    for (const sock of g.held) {
      if (!ok || sock.destroyed) { sock.destroy(); continue }
      const up = net.connect(entry.port, '127.0.0.1', () => {
        if (sock.heldBytes?.length) for (const chunk of sock.heldBytes) up.write(chunk)
        sock.removeAllListeners('data')
        sock.pipe(up).pipe(sock)
        sock.resume()
      })
      up.on('error', () => sock.destroy())
      sock.on('error', () => up.destroy())
    }
    g.held = []
    guarded.delete(id)
    if (why) setTimeout(refresh, RETRY_MS * 5) // it sleeps on: guarded again, and a caller that knocks without end does not start a process a second
    else refresh()
  })
}

function guard(id, entry) {
  const g = { port: entry.port, server: null, waking: false, held: [] }
  g.server = net.createServer((sock) => {
    sock.heldBytes = []
    sock.on('data', (chunk) => sock.heldBytes.push(chunk)) // придержать байты запроса до пробуждения
    sock.on('error', () => {})
    g.held.push(sock)
    wake(id, entry, g)
  })
  let tries = 0
  g.server.on('error', (e) => {
    // Процесс элемента ещё отпускает порт (его только что усыпили). ✗ 1038-12, fractera.ai, 30 декабря 2026: установщик записал сон Почте и
    // Браузеру и лишь через 27 секунд остановил их; двадцати попыток по секунде не хватило шести секунд, и разбудить их стало некому.
    // Поэтому порт ждут, пока элемент спит: двадцать попыток по секунде, дальше раз в пять секунд.
    if (e.code !== 'EADDRINUSE') return log(`${id}: порт ${entry.port} не взят: ${e.code || e.message}`)
    if (guarded.get(id) !== g || g.waking) return
    if (++tries === 20) log(`${id}: порт ${entry.port} ещё занят прежним процессом — жду, пока освободится`)
    setTimeout(() => { if (guarded.get(id) === g && !g.waking) g.server.listen(entry.port, '127.0.0.1') }, tries < 20 ? RETRY_MS : RETRY_MS * 5)
  })
  g.server.on('listening', () => log(`${id}: сплю — слушаю порт ${entry.port}, разбужу на первый вызов`))
  g.server.listen(entry.port, '127.0.0.1')
  guarded.set(id, g)
}

function refresh() {
  const want = sleepers()
  if (!want) { clearTimeout(timer); timer = setTimeout(refresh, RETRY_MS); return } // it is being written: look again
  for (const [id, g] of guarded) {
    if (!want.has(id) && !g.waking) { g.server.close(); guarded.delete(id); log(`${id}: больше не сплю — порт отпущен`) }
  }
  for (const [id, entry] of want) if (!guarded.has(id)) guard(id, entry)
}

log('привратник пущен: сторожит порты спящих элементов (wakeOnCall)')
refresh()
// 1038-13 (✗ 30 December 2026, a restart of the computer: the system closed its own watcher of files first, the error nobody caught ended this process
// thirty times in two seconds, and pm2 kept it stopped after the boot): a watch that broke is said and set again, the ports stay guarded.
function observe() {
  const again = (e) => { log(`реестр не наблюдается: ${e.message} — смотрю снова через минуту`); setTimeout(() => { refresh(); observe() }, RETRY_MS * 60) }
  try {
    const w = watch(path.dirname(paths.REGISTRY_FILE), (_, file) => {
      if (file && !String(file).startsWith('web4-items.json')) return
      clearTimeout(timer)
      timer = setTimeout(refresh, 500)
    })
    w.on('error', (e) => { try { w.close() } catch { /* closed already */ } again(e) })
  } catch (e) { again(e) }
}
observe()
setInterval(() => {}, 1 << 30) // with nobody asleep and no watch it still lives
