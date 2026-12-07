// THE PROJECT'S IDENTITY ON THE ARCHITECT'S PAGES (node step 883). Roma, Telegram 2573 (2026-12-01): «я использовал элемент CONFIG для
// того чтобы изменить название и обнаружил что корень, и другие страницы все получили … за исключением страницы архитектора». The cause,
// found by aifa.dev's main agent (2026-12-06, forwarded by Roma, Telegram 4216): the elements take the project's identity from CONFIG, the
// core's pages read only the core's own `APP-CONFIG/app-config.json` — two sources of one name.
//
// One source now: CONFIG (the element that provides `project-settings`, found by that word — `project-settings-source.mjs`) is asked at
// the core's start and on its signal after the architect saves (the same road every element takes: `lib/project-settings.ts` of the
// templates). The last answer is a copy in `data/node/project-settings.json` (outside git, kept when CONFIG is silent). Of it the core
// takes ONLY the identity — the name, the short name, the description, the author, the logo, the icons, the title template, the
// keywords, the social links, the site name and their translations — never its own address (`url`) or anything else of a site.
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'
import { projectSettingsCopy, projectSettingsProvider } from './project-settings-source.mjs'

const { keyFor } = createRequire(import.meta.url)('../node/element-call-key.cjs')

const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
const TOP = ['name', 'short_name', 'description', 'author', 'logo', 'iconMark', 'icons']
const BRANCH = { seo: ['titleTemplate', 'keywords', 'socialLinks'], og: ['siteName'] }
const I18N = ['name', 'description', 'seo.titleTemplate', 'seo.keywords', 'og.siteName']

export const identityCopyPath = (root) => join(root, 'data', 'node', 'project-settings.json')

/** The identity part of CONFIG's `app` patch: what the architect decided about the project's name and face — nothing else. */
export function identityOf(app) {
  if (!isObj(app)) return {}
  const out = {}
  for (const k of TOP) if (app[k] !== undefined) out[k] = app[k]
  for (const [branch, keys] of Object.entries(BRANCH)) {
    if (!isObj(app[branch])) continue
    const b = {}
    for (const k of keys) if (app[branch][k] !== undefined) b[k] = app[branch][k]
    if (Object.keys(b).length) out[branch] = b
  }
  if (isObj(app.i18n)) {
    const i = {}
    for (const k of I18N) if (isObj(app.i18n[k])) i[k] = app.i18n[k]
    if (Object.keys(i).length) out.i18n = i
  }
  return out
}

function readCopy(root) {
  try {
    const c = JSON.parse(readFileSync(identityCopyPath(root), 'utf8'))
    return isObj(c) && isObj(c.patches) ? c : null
  } catch { return null }
}

/** The identity from the last copy, or null — CONFIG never answered here, and the core's own file stands alone. */
export function projectIdentity(root) {
  const c = readCopy(root)
  return c ? identityOf(c.patches.app) : null
}

const registryOf = (root) => { try { return JSON.parse(readFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')) } catch { return null } }

/**
 * Ask CONFIG and keep its answer (written whole at once, so a reader never sees half a file). A silent CONFIG keeps the previous copy.
 * @param {string} root
 * @param {{ registry?: any, timeoutMs?: number }} [o]
 * @returns {Promise<{ ok: true, changed: boolean, version: string } | { ok: false, changed?: undefined, reason: string }>}
 */
export async function pullProjectIdentity(root, { registry = registryOf(root), timeoutMs = 10000 } = {}) {
  const r = await projectSettingsCopy({ root, registry, timeoutMs })
  if (!r.ok || !r.copy) return { ok: false, reason: String(r.reason ?? 'bad-answer') }
  const before = readCopy(root)
  const changed = JSON.stringify(identityOf(before?.patches?.app)) !== JSON.stringify(identityOf(r.copy.patches.app))
  const file = identityCopyPath(root)
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  try {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(tmp, JSON.stringify(r.copy, null, 2) + '\n', 'utf8')
    renameSync(tmp, file)
  } catch (err) {
    if (existsSync(tmp)) try { unlinkSync(tmp) } catch { /* gone */ }
    return { ok: false, reason: `write-failed: ${err instanceof Error ? err.message : err}` }
  }
  return { ok: true, changed, version: String(r.copy.version) }
}

/**
 * Tell CONFIG where the core's door listens (`/api/settings/changed`): after the architect saves, CONFIG posts there with the same key,
 * and the door asks again. The node key may subscribe any loopback door (CONFIG's `subscribe`).
 * @param {string} root @param {number} port @param {{ registry?: any, timeoutMs?: number }} [o]
 * @returns {Promise<{ ok: true, reason?: undefined } | { ok: false, reason: string }>}
 */
export async function subscribeCore(root, port, { registry = registryOf(root), timeoutMs = 10000 } = {}) {
  if (!Number.isInteger(Number(port)) || Number(port) <= 0) return { ok: false, reason: 'no-port' }
  return settingsTool(root, registry, 'subscribe', { url: `http://127.0.0.1:${Number(port)}/api/settings/changed`, who: 'core' }, timeoutMs)
}

/**
 * 922-3 (the fractera.ai report, 2026-12-07): a deleted element leaves CONFIG's list of subscribers — the core tells CONFIG with the
 * node key (`unsubscribe {who}`). Best effort: a silent CONFIG is a reason, never a failed deletion.
 * @param {string} root @param {string} id @param {{ registry?: any, timeoutMs?: number }} [o]
 */
export async function unsubscribeElement(root, id, { registry = registryOf(root), timeoutMs = 5000 } = {}) {
  if (typeof id !== 'string' || !id) return { ok: false, reason: 'no-id' }
  return settingsTool(root, registry, 'unsubscribe', { who: id }, timeoutMs)
}

/** True when `id` is the element that provides project-settings here (CONFIG) — the one caller of the core's signal door besides the node. */
export function isSettingsProvider(root, id, registry = registryOf(root)) {
  return typeof id === 'string' && id !== '' && projectSettingsProvider(registry)?.id === id
}

/** One MCP tool of the project-settings provider, called with ITS key on loopback. */
async function settingsTool(root, registry, name, args, timeoutMs) {
  const provider = projectSettingsProvider(registry)
  if (!provider) return { ok: false, reason: 'no-provider' }
  const key = keyFor(provider.id, { root })
  if (!key) return { ok: false, reason: 'no-settings-key' }
  try {
    const res = await fetch(`http://127.0.0.1:${provider.port}/mcp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'x-settings-key': key },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
      signal: AbortSignal.timeout(timeoutMs),
    })
    const text = await res.text()
    const line = text.trimStart().startsWith('{') ? text : text.split('\n').find((l) => l.startsWith('data:'))?.slice(5) ?? ''
    const msg = JSON.parse(line || '{}')
    if (!res.ok || msg.error || msg.result?.isError) return { ok: false, reason: `refused: ${res.status} ${msg.error?.message ?? msg.result?.content?.[0]?.text ?? ''}`.trim() }
    return { ok: true }
  } catch (err) {
    return { ok: false, reason: `unreachable: ${err instanceof Error ? err.message : err}` }
  }
}
