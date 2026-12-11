// РАЗВЁРТЫВАНИЕ ЭЛЕМЕНТОВ УЗЛА ПО ОДНОМУ (280-11b).
//
// Слово владельца 2026-09-24: «кнопку повторить развёртывание … перечисление всех сервисов и выборочно
// сделать развёртывание либо одного из сервисов либо сразу всех одной кнопкой». Зовёт его дверь
// `POST /api/node/deploy`; вручную — `node scripts/deploy-elements.mjs root auth`.
//
// 🔒 ПО ОДНОМУ, А НЕ РАЗОМ. Каждая сборка Next съедает процессор и память машины человека; две
// параллельные на домашнем компьютере делают обе медленнее и чаще падают (`kill EPERM`, 2026-09-24).
// Каждый элемент пересобирается установщиком (`--only <id> --rebuild`): элемент со сборкой в соседнюю
// папку (280-9) не гаснет, прочие — гаснут на время сборки и откатываются при провале.
//
// 🔒 ХОД ПИШЕТСЯ В ФАЙЛ, А НЕ ПОМНИТСЯ. `logs/deploy-state.json` читает дверь — страница спрашивает её
// раз в несколько секунд. Файл держит и замок: пока `running`, вторая кнопка получает отказ.

import { spawnSync } from 'node:child_process'
import { writeFileSync, mkdirSync, appendFileSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
const { startStaticCopy } = createRequire(import.meta.url)('../lib/web4-items/static-copy-start.cjs')
const { pendingPreview } = createRequire(import.meta.url)('../lib/deploy/preview-lock.cjs')
const liveLog = createRequire(import.meta.url)('../lib/deploy/live-log.cjs')
// 829-2: the bots' «Приложение» / «Пульт» buttons follow the addresses a deploy changes.
const tgMenu = createRequire(import.meta.url)('../lib/node/tg-menu.cjs')
// 642-4: причина отказа простыми словами; проходящая (память, сеть) — один повтор, названный до него.
const { causeOf } = createRequire(import.meta.url)('../lib/deploy/build-failure.cjs')
const RETRY_PAUSE_MS = Number(process.env.FRACTERA_RETRY_PAUSE_MS) || 20_000

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const STATE = join(ROOT, 'logs', 'deploy-state.json')
const LOG = join(ROOT, 'logs', 'deploy.log')
// 460-3: человек называет элемент адресом (lagrix), реестр знает его по id (rtyhh). Адрес переводится в id; неизвестное имя —
// отказ с понятной строкой и кодом выхода 1. ✗ До этого неизвестное имя «собиралось» за секунду с ok: true и ничего не делало
// (замер 2026-10-12: deploy-elements lagrix → seconds: 1, ok: true).
const { addressOf } = createRequire(import.meta.url)('../lib/web4-items/paths.cjs')
const known = (() => { try { return JSON.parse(readFileSync(join(ROOT, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')).services || [] } catch { return [] } })()
const unknown = []
const ids = process.argv.slice(2).filter((a) => /^[a-z][a-z0-9-]{0,31}$/.test(a)).map((a) => {
  if (known.some((s) => s.id === a)) return a
  const byAddress = known.find((s) => addressOf(s.id) === a)
  if (byAddress) return byAddress.id
  unknown.push(a)
  return null
}).filter(Boolean)

/** 576-1: копия элемента в Cloudflare удалась после `t0` — её снял установщик с прогрева. */
function copiedSince(id, t0) {
  try {
    const c = JSON.parse(readFileSync(join(ROOT, 'data', 'services', id, 'static-copy.json'), 'utf8'))
    return c.ok === true && Date.parse(c.at) >= t0
  } catch {
    return false
  }
}

mkdirSync(join(ROOT, 'logs'), { recursive: true })
// 337-1: `pid` — по нему читающий узнаёт, жив ли этот процесс (`lib/deploy/deploy-lock.cjs`).
const state = { running: true, pid: process.pid, startedAt: new Date().toISOString(), finishedAt: null, queue: ids, current: null, results: [] }
const save = () => writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n')
for (const a of unknown) state.results.push({ id: a, ok: false, seconds: 0, note: `нет элемента «${a}» ни по id, ни по адресу — развёртывание не начато` })
save()

for (const id of ids) {
  state.current = id
  save()
  // 353-1: тот же запрет, что у двери, — и для запуска из терминала (✗ 2026-09-30 предпросмотр собрал агент, дверь о нём не знала).
  if (pendingPreview(ROOT, id)) {
    state.results.push({ id, ok: false, seconds: 0, note: 'предпросмотр ждёт «Принять» или «Отклонить» — развёртывание не начато' })
    save()
    continue
  }
  const t0 = Date.now()
  // 353-3: ход — в `logs/deploy-<id>.log` по мере работы (установщик пишет туда же сборку); страница читает его хвост.
  const live = liveLog.logPath(ROOT, 'deploy', id)
  liveLog.startLog(live, `▶ ${new Date().toISOString()} — развёртывание ${id} начато`)
  const install = () => liveLog.runLive(process.execPath, [join(ROOT, 'scripts', 'services-install.mjs'), '--only', id, '--rebuild'], {
    cwd: ROOT, windowsHide: true, env: { ...process.env, FRACTERA_LIVE_LOG: live },
  }, live)
  let r = install()
  let out = r.out
  let ok = r.rc === 0 && !/ОШИБКА/.test(out)
  let cause = causeOf(out, { failed: !ok })
  let retried = null
  if (!ok && cause?.passing) {
    // Повтор — один и названный: человек видит, почему, до того как он начнётся.
    retried = cause
    appendFileSync(live, `↻ Повторяю один раз: ${cause.kind === 'memory' ? 'не хватило памяти' : 'оборвалась сеть'} (${cause.detail}). Жду ${Math.round(RETRY_PAUSE_MS / 1000)} с и собираю снова — попытка 2 из 2.\n`)
    spawnSync(process.execPath, ['-e', `setTimeout(()=>{}, ${RETRY_PAUSE_MS})`])
    r = install()
    out = `${out}\n${r.out}`
    ok = r.rc === 0 && !/ОШИБКА/.test(r.out)
    cause = causeOf(r.out, { failed: !ok })
  }
  appendFileSync(LOG, `\n=== ${new Date().toISOString()} ${id}\n${out}`)
  // Отказ: работает ли прежняя версия — проверяется ответом процесса, а не предполагается.
  let previousUp = null
  if (!ok) {
    const port = known.find((s) => s.id === id)?.port
    previousUp = port ? await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(5000), redirect: 'manual' }).then((x) => x.status < 500).catch(() => false) : null
  }
  appendFileSync(live, ok ? '■ готово\n' : `■ не удалось — ${previousUp === false ? 'прежняя версия НЕ отвечает' : 'работает прежняя версия'}\n`)
  state.results.push({
    id,
    ok,
    seconds: Math.round((Date.now() - t0) / 1000),
    note: (out.match(/собран[^\n]*|ОШИБКА[^\n]*|прежняя сборка[^\n]*/g) || []).join(' · ').slice(0, 300),
    ...(ok ? {} : { cause, previousUp }),
    ...(retried ? { retried: retried.kind } : {}),
  })
  save()
  // 287: журнал развёртываний — откат берёт из него последнюю УСПЕШНУЮ версию элемента.
  let version = null
  try {
    version = (JSON.parse(readFileSync(join(ROOT, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')).services || []).find((s) => s.id === id)?.version ?? null
  } catch { /* реестр не прочитан — версия неизвестна */ }
  appendFileSync(join(ROOT, 'logs', 'deploy-history.jsonl'), JSON.stringify({ id, version, ok, at: new Date().toISOString() }) + '\n')
  // 344-3: развёрнутая версия уходит и в копию публичных страниц в Cloudflare (только у элемента со своим доменом).
  // 576-1: установщик уже снял её с прогрева новой сборки; второй раз — только если его копия не удалась.
  if (ok && !copiedSince(id, t0)) startStaticCopy(ROOT, id)
  // 829-2 (✗ 2026-11-21 16:24, j58fl, the owner: «Telegram приложение нету почему»): the element's Mini App button was set only when its
  // bot was connected — that minute the element still waited in this queue to move onto the node's new domain, its address was not
  // HTTPS yet, and the button stayed the default menu for good. A deploy may change the element's address; its bot's button follows it.
  if (ok) {
    const m = await tgMenu.refreshElement(ROOT, id).catch((e) => ({ ok: false, state: 'error', why: e instanceof Error ? e.message : String(e) }))
    if (m.state !== 'no-bot' && m.state !== 'not-an-element') appendFileSync(live, `Кнопка бота: ${m.state === 'mini-app' ? `«Приложение» → ${m.url}` : 'обычное меню — у элемента нет HTTPS-адреса или своего приложения'}${m.ok ? '' : ` (Telegram не принял: ${m.why})`}\n`)
  }
}
// 829-2: the main bot's «Пульт» follows the node's own address too (✗ 2026-11-21: after the domain moved to throughsongs.com at 16:17 it
// still opened the temporary address, set at 15:30) — the activation of a domain ends in this very deploy of every element.
if (state.results.some((r) => r.ok)) await tgMenu.refresh(ROOT).catch(() => null)

state.running = false
state.current = null
state.finishedAt = new Date().toISOString()
save()
// 553: развёрнутые главные — в каталог «Все проекты» (одним пересчётом на всё развёртывание, после последнего элемента).
if (state.results.some((r) => r.ok)) {
  const last = [...state.results].reverse().find((r) => r.ok)
  const port = (JSON.parse(readFileSync(join(ROOT, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')).services || []).find((s) => s.id === last.id)?.port ?? null
  await createRequire(import.meta.url)('../lib/web4-items/catalog-notify.cjs').notifyCatalog('deploy', ROOT, { waitPort: port })
}
// 460-3: хоть один отказ — код выхода 1 (вызывающий — дверь или человек в терминале — видит провал, а не «готово»).
if (state.results.some((r) => !r.ok)) process.exitCode = 1
// 946-4 (fractera.ai 2026-12-10: «конец выкладки приходится высматривать опросом»): started by the main agent — its end wakes it
if (process.env.FRACTERA_DEPLOY_BY === 'build') {
  const req = createRequire(import.meta.url)
  const nodeLine = req('../lib/agent-kit/node-line.cjs')
  const said = state.results.map((r) => `${r.id} ${r.ok ? 'deployed' : `failed: ${String(r.note ?? 'see logs/deploy-live.log').slice(0, 160)}`}`).join('; ')
  await req('../lib/deploy/agent-return.cjs').wakeMainByNode(ROOT, `${nodeLine.head('deploy', 'build')}Node: the deployment you started has ended — ${said || 'nothing ran'}. Look at it (npm run eyes) before you report.`).catch(() => null)
}
