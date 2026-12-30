// ВКЛЮЧИТЬ И ВЫКЛЮЧИТЬ ЭЛЕМЕНТ (узел, шаг 567). `npm run element:power -- <id> off "<причина>" | on | status`
// off — признак в реестре узла, затем процесс элемента и его сторож удаляются из pm2 и снимок `pm2 save` переписывается (иначе
// `pm2 resurrect` при загрузке поднял бы его снова). on — признак снят, оба процесса стартуют из ecosystem, ответ здоровья ждётся
// по факту, снимок переписывается. Строки `===POWER_OFF===` / `===POWER_ON===` / `===POWER_STATUS===` — для двери ядра и главного агента.
// 🔒 pm2 зовётся с чистым окружением: этот скрипт запускает и дверь ядра (`ANTI-PATTERNS.md`, «Процесс, запущенный из сервера Next…»).
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
// Корень узла — от места скрипта: главный агент зовёт команду из своей папки data/main-agent.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const power = require('../lib/web4-items/element-power.cjs')
const serverPages = require('../lib/hosting/server-pages.cjs')
// 982: «switched off» instead of «updating» where a visitor needs the living element — only on a server, never a reason to fail
const pageWords = (off) => { if (serverPages.onServer(ROOT)) try { serverPages.markOff(ROOT, id, off) } catch (e) { say(`  the «switched off» page: ${e.message}`) } }
const IS_WIN = process.platform === 'win32'
const say = (m) => console.log(m)

// 1032: one clean environment for every start (lib/node/clean-env.cjs)
const { cleanEnv } = require('../lib/node/clean-env.cjs')
const childEnv = () => cleanEnv({ root: ROOT })
const pm2 = (args) => spawnSync(IS_WIN ? 'pm2.cmd' : 'pm2', args, { cwd: ROOT, shell: IS_WIN, windowsHide: true, env: childEnv(), encoding: 'utf8' })

// 663-3: `--by-rule` (и `--mb <число>`) — зовёт правило нагрузки: признак `byRule`, не выбор человека.
const argv = process.argv.slice(2)
const byRule = argv.includes('--by-rule')
const mbAt = argv.indexOf('--mb')
const ruleMb = mbAt >= 0 ? Number(argv[mbAt + 1]) : null
const [id, action, ...rest] = argv.filter((a, i) => a !== '--by-rule' && !(mbAt >= 0 && (i === mbAt || i === mbAt + 1)))
if (!id || !['off', 'on', 'status'].includes(action ?? '')) {
  say('usage: npm run element:power -- <id> off "<reason>" | on | status')
  process.exit(2)
}
const entry = (power.readRegistry(ROOT).services || []).find((s) => s.id === id)
if (!entry) { say(`===POWER_FAILED=== unknown element «${id}»`); process.exit(1) }
// 663-6: one shared watcher (`fractera-elements-watch`, lib/web4-items/elements-watch.cjs) instead of `fractera-svc-<id>-watch`.
const names = [`fractera-svc-${id}`]
const watch = require('../lib/web4-items/elements-watch.cjs')

if (action === 'status') {
  const off = power.offOf(entry)
  say(`===POWER_STATUS=== ${id} ${off ? `off since ${off.at}: ${power.reasonIn(off)}` : 'on'}`)
  process.exit(0)
}

if (action === 'off') {
  // 982: on a server the element's pages stay open from nginx's disk — the freshest copy is taken while it still answers. The load rule
  // is short of memory and its element wakes on a call: it keeps the copy of the last build.
  if (!byRule && !power.isOff(entry) && serverPages.onServer(ROOT)) {
    const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'server-pages.mjs'), id], { cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 120_000 })
    say(`  its pages for visitors: ${(r.stdout || r.stderr || 'no answer in two minutes').trim().split('\n').pop()}`)
  }
  try { power.setOff(id, rest.join(' '), ROOT, { byRule, mb: ruleMb }) } catch (e) { say(`===POWER_FAILED=== ${e.message}`); process.exit(1) }
  if (!byRule) pageWords(true)
  for (const n of [...names, `fractera-svc-${id}-watch`]) pm2(['delete', n]) // the legacy personal watcher too, if an older node still has it
  pm2(['save'])
  // 563-3, moved by 594-2: the study browser lives in the core (scripts/study-browser.mjs, data/study/browser/state.json) and remembers
  // the element that started it. Turning that element off stops it too: a browser left alone holds hundreds of MB (9 processes,
  // ~375 MB of its own memory measured on 2026-10-22) and nobody would close it.
  const browserState = join(ROOT, 'data', 'study', 'browser', 'state.json')
  if (existsSync(browserState)) {
    let owner = null
    try { owner = JSON.parse(readFileSync(browserState, 'utf8')).element ?? null } catch { /* an unreadable state file: not ours to stop */ }
    if (owner === id) {
      const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'study-browser.mjs'), 'stop'], { cwd: ROOT, encoding: 'utf8', windowsHide: true })
      say(`  the study browser ${id} started is stopped: ${(r.stdout || '').trim().split('\n').pop()}`)
    }
  }
  say(`===POWER_OFF=== ${id}: ${power.reasonIn(power.offOf(power.readRegistry(ROOT).services.find((s) => s.id === id)))}`)
  process.exit(0)
}

// on
// 1038-13 (✗ fractera.ai, 2026-12-30: a call came while the core was being built and the elements' folder stood aside; the registry said «on», nothing
// could start, and the update's check returned the whole node). The mark goes only when there is something to start, and comes back when
// nothing started: «on» without a process is a state this command never leaves behind.
const lid = require('../lib/deploy/quiet-build.cjs')
const refuse = (why) => { say(`===POWER_FAILED=== ${id}: ${why}`); process.exit(1) }
if (lid.closedNow(ROOT)) refuse('the core is being built and the node is stopped for it; turn it on after the build')
if (!lid.startable(entry, ROOT)) refuse(`it is not installed here (no install stamp): npm run services:install -- --only ${id}`)
const was = { off: entry.off, powerChosenAt: entry.powerChosenAt }
power.setOn(id, ROOT, { byRule })
const r = pm2(['start', join(ROOT, 'ecosystem.config.cjs'), '--only', names.join(',')])
if (r.status !== 0) {
  power.setBack(id, was, ROOT)
  refuse(`pm2 start: ${(r.stderr || r.stdout || '').trim().split('\n').pop()}`)
}
pageWords(false)
watch.ensureElementsWatch(ROOT)
const health = require('../lib/web4-items/element-props.cjs').readElementProps(require('../lib/web4-items/paths.cjs').entryDir(entry))?.health?.path ?? '/'
let answered = 0
for (let i = 0; i < 60 && !answered; i++) {
  try {
    const res = await fetch(`http://127.0.0.1:${entry.port}${health}`, { signal: AbortSignal.timeout(3000) })
    if (res.ok) answered = res.status
  } catch { /* ещё поднимается */ }
  if (!answered) await new Promise((res) => setTimeout(res, 1000))
}
pm2(['save'])
say(answered ? `===POWER_ON=== ${id} answers ${health} → ${answered}` : `===POWER_ON=== ${id} started, but did not answer ${health} within a minute — logs/svc-${id}-err.log`)
