// ELEMENTS BEHIND THEIR PIN (node step 939-1). fractera.ai's report, 2026-12-09 (development-docs/reports/from-fractera-ai-elements-behind-
// pin-2026-12-09.md): «Маркетплейс» stood on v0.1.0 under the pin v0.1.13 and Stripe on v1.3.49 under v1.3.55, and the node said nothing
// until a call failed with a bare 404. An element with its agent's own work never gets a new tag silently (lib/web4-items/element-update.ts:
// a merge is the person's press); one without own work takes it at its next deploy. This module only names the first kind — the ones
// that wait for the person's «Обновить» — for the Pult's tiles, the update's last word and the main agent's start. No model, git only.
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const paths = require('./paths.cjs')

function git(dir, args) {
  const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', windowsHide: true, timeout: 20_000 })
  return r.status === 0 ? String(r.stdout ?? '').trim() : ''
}
const nameOf = (id, root) => { try { return require('./name-file.cjs').displayName(id, { root }) } catch { return id } }

/** [{ id, name, base, target, merging }] — every element of the registry with its own work whose base tag is not its pin. */
function lagging(root = process.cwd(), { registry = null } = {}) {
  let services = []
  try { services = (registry ?? JSON.parse(fs.readFileSync(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8'))).services ?? [] } catch { return [] }
  const out = []
  for (const e of services) {
    if (!e || e.born || !e.version) continue
    let dir
    try { dir = paths.itemDirAt(root, e.id, e.kind) } catch { continue }
    if (!fs.existsSync(path.join(dir, '.git'))) continue
    const base = git(dir, ['describe', '--tags', '--abbrev=0', 'HEAD'])
    if (!base || base === e.version) continue
    if (Number(git(dir, ['rev-list', '--count', 'HEAD', '--not', '--tags']) || '0') === 0) continue // no own work: it takes the tag at its deploy
    out.push({ id: e.id, name: nameOf(e.id, root), base, target: e.version, merging: fs.existsSync(path.join(dir, '.git', 'MERGE_HEAD')) })
  }
  return out
}

/** The person's words for a list — one line per element, the same in the update's last word and the main agent's line. */
function words(list, lang = 'ru') {
  if (!list.length) return ''
  const ru = lang !== 'en'
  const head = ru ? 'Эти элементы отстали от своей версии и ждут вашего «Обновить» — агент делал в них свою работу, поэтому сами они не обновились:' : 'These elements are behind their version and wait for your «Update» — their agent did its own work in them, so they did not update by themselves:'
  const lines = list.map((l) => `• ${l.name}: ${l.base} → ${l.target}${l.merging ? (ru ? ' (слияние открыто — конфликт ждёт агента)' : ' (a merge is open — a conflict waits for the agent)') : ''}`)
  return [head, ...lines, ru ? 'Карточки «Обновить» ждут в Пульте, в «Ждёт вас».' : 'Their «Update» cards wait in the Pult, in «Waiting for you».'].join('\n')
}

module.exports = { lagging, words }
