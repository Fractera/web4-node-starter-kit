// A2A STANDARD OF THE NODE — Google A2A v1.0 AgentCard + the Fractera extension (node step 406-3). Read `STANDARD.md`.
// Field names follow `a2a.proto` in camelCase. Plain node module, no dependencies.

import { createHash } from 'node:crypto'

export const EXTENSION_URI = 'https://fractera.ai/a2a/ext/node/v1'
// Raised from 20 skills and 1500 characters on 27 December 2026: the mail element does 24 things and had to hide four of them. A search shows five
// entries at most, so the length of one is no cost of a model.
export const CARD_LIMIT = 3000
export const SKILLS_LIMIT = 40
// 654-4: `X-Element-Key` — a door of the node's stores that an element opens with its own key (the graph's doors).
const KEYS = ['none', 'session', 'X-Data-Secret', 'X-Settings-Key', 'node-key', 'X-Element-Key']
const WRITES = ['POST', 'PUT', 'PATCH', 'DELETE']
const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
const text = (v) => typeof v === 'string' && v.trim() !== ''
const list = (v) => Array.isArray(v) && v.length > 0 && v.every(text)

/** The Fractera extension params of a card, or null. */
export function extensionOf(card) {
  const ext = (card?.capabilities?.extensions ?? []).find((e) => e?.uri === EXTENSION_URI)
  return ext?.params ?? null
}

// 663-1 (the owner, 2026-11-06: «каждый элемент должен иметь в своем own service props json эти характеристики» — on or off by default,
// and whether it may be switched with the load; «данные и авторизацию категорически запрещено включать и отключать»): the passport's
// `power`. `switch`: never — the node never turns it off (auth, data, root, storage); manual — only a person's word (stripe); auto — the
// load rule may put it to sleep (663-3). `wakeOnCall` — a call wakes it (the gatekeeper, 663-4). No field — manual, the old behaviour.
// `asleep: true` beside `default: "off"` — born asleep: it waits for the first call, not for a person's word (element-power.cjs).
const SWITCHES = ['never', 'manual', 'auto']
export function powerProblems(power) {
  if (power === undefined) return []
  if (!isObj(power)) return ['power must be an object { default, switch, wakeOnCall, asleep, reason }']
  const out = []
  if (power.default !== undefined && !['on', 'off'].includes(power.default)) out.push('power.default must be on or off')
  if (power.switch !== undefined && !SWITCHES.includes(power.switch)) out.push(`power.switch must be one of ${SWITCHES.join(', ')}`)
  if (power.wakeOnCall !== undefined && typeof power.wakeOnCall !== 'boolean') out.push('power.wakeOnCall must be true or false')
  if (power.asleep !== undefined && typeof power.asleep !== 'boolean') out.push('power.asleep must be true or false')
  if (power.asleep === true && (power.default !== 'off' || power.wakeOnCall !== true)) out.push('power.asleep needs default "off" and wakeOnCall true: an element born asleep is woken by a call')
  if (power.switch === 'never' && power.default === 'off') out.push('power: an element that is never switched cannot be off by default')
  if (power.switch === 'never' && power.wakeOnCall) out.push('power: wakeOnCall means nothing for an element that never sleeps')
  if (power.default === 'off' && !(text(power.reason) || (isObj(power.reason) && text(power.reason.en)))) out.push('power.reason is required when default is off')
  return out
}

// 920-1 — WHOSE KEY PAYS (Roma, 2026-12-06, Telegram 4172: «каждый кастомный элемент сам платил за свои поиски»; Exa's terms 1.1 and
// 4.2(e): an API licence is «non-sublicensable», no «resell, lease or sublicense the Services to any third party»). An integration of
// `process` declares who pays its provider: `payer: "caller"` — every caller with its OWN key (the person types it once in the window
// «on behalf of» that element; `keys` — the https page where a person gets one); `payer: "owner"` — this element's owner pays, and only
// for callers of the same project: a caller of another owner never runs on the owner's key. `fallback`, with payer caller only:
// `refuse` (no key of its own — refused with the window; the default) or `owner-for-project` (the owner's key for a project caller
// without one). A door that pays names what it spends: `spends` — the env NAMES of those integrations, never a value (the card is
// published). Who calls is never a field: the door names it from the key (lib/node-key.ts of the templates).
const PAYERS = ['caller', 'owner']
const FALLBACKS = ['refuse', 'owner-for-project']
const ENV_NAME = /^[A-Z][A-Z0-9_]{1,63}$/
const integrationsOf = (x) => (Array.isArray(x?.process) ? x.process : []).filter((p) => isObj(p) && p.kind === 'integration')

/** The problems of the payer contract (920-1): integrations' `payer`, `keys`, `fallback` and doors' `spends`. */
export function payerProblems(x) {
  const out = []
  const byEnv = new Map()
  for (const p of integrationsOf(x)) {
    const at = `process integration «${text(p.service) ? p.service : '?'}»`
    if (text(p.env)) byEnv.set(String(p.env), p)
    if (p.payer === undefined) {
      if (p.keys !== undefined || p.fallback !== undefined) out.push(`${at}: keys and fallback need payer (caller or owner)`)
      continue
    }
    if (!PAYERS.includes(p.payer)) { out.push(`${at}: payer is caller or owner`); continue }
    if (!text(p.env)) out.push(`${at}: payer needs env — the NAME of the key's variable (e.g. EXA_API_KEY)`)
    if (p.payer === 'caller') {
      if (!/^https:\/\/\S+$/.test(String(p.keys ?? ''))) out.push(`${at}: payer caller needs keys — the https page where a person gets a key of their own`)
      if (p.fallback !== undefined && !FALLBACKS.includes(p.fallback)) out.push(`${at}: fallback is refuse or owner-for-project`)
    } else if (p.fallback !== undefined) out.push(`${at}: fallback is only for payer caller — the owner already pays`)
  }
  ;(Array.isArray(x?.doors) ? x.doors : []).forEach((d, i) => {
    if (d?.spends === undefined) return
    const at = `doors[${i}] ${d?.method ?? ''} ${d?.path ?? ''}`.trim()
    if (!Array.isArray(d.spends) || d.spends.length === 0 || !d.spends.every((n) => ENV_NAME.test(String(n)))) {
      out.push(`${at}: spends lists the env NAMES of the integrations this door pays (e.g. ["EXA_API_KEY"]), never a key`)
      return
    }
    for (const n of d.spends) {
      const p = byEnv.get(n)
      if (!p) out.push(`${at}: spends ${n}, and no integration of process names that env`)
      else if (p.payer === undefined) out.push(`${at}: spends ${n}, whose integration declares no payer`)
    }
  })
  return out
}

/** Integrations that declare a payer while no door spends them — a promise nobody keeps (a warning, not a refusal). */
export function deadPayers(x) {
  const spent = new Set((Array.isArray(x?.doors) ? x.doors : []).flatMap((d) => (Array.isArray(d?.spends) ? d.spends : [])))
  return integrationsOf(x).filter((p) => p.payer !== undefined && text(p.env) && !spent.has(p.env)).map((p) => p.env)
}

/** { problems, warnings } of `a2a.card`; problems empty = the card is right. */
/**
 * 920-11 (Roma, Telegram 4202, «Да» 4208: «важно в описании элементы где-то хранить предназначено для поддержания этого протокола или нет»):
 * the author's declaration whether the element is BUILT to serve outside agents through Lagrix (a2a) — passport `network: { a2a, why }`.
 * `visibility` says where it is now (the architect's switch); this says what it is made for. The store shows it on every starter and lists
 * no starter without it (standard v1.6). Here a malformed one is a problem; a native without one is a warning only — a hard fail would turn
 * every native born before it red (a rollout never patches a passport); a custom element is never in the network (Roma 3486).
 * @param {unknown} network @param {string | undefined} elementType @returns {{ problems: string[], warnings: string[] }}
 */
export function networkProblems(network, elementType) {
  if (network === undefined) {
    return { problems: [], warnings: elementType === 'native' ? ['network is not declared: add `network: { a2a: true|false, why }` to the passport — is this element built to serve outside agents (a2a, Lagrix)? The store lists no starter without it'] : [] }
  }
  if (!isObj(network)) return { problems: ['network must be an object { a2a: true|false, why }'], warnings: [] }
  const problems = []
  if (typeof network.a2a !== 'boolean') problems.push('network.a2a must be true or false: is the element built to serve outside agents (a2a)?')
  if (!text(network.why)) problems.push('network.why is required: one line why it is or is not built for a2a')
  else if (network.why.trim().length > 200) problems.push('network.why is one line of at most 200 characters')
  if (network.a2a === true && elementType === 'custom') problems.push('network.a2a: a custom element is never in the network (Roma 3486)')
  return { problems, warnings: [] }
}

export function passportProblems(props) {
  const problems = [...powerProblems(props?.power)]
  const warnings = []
  const net = networkProblems(props?.network, props?.elementType)
  problems.push(...net.problems)
  warnings.push(...net.warnings)
  const card = props?.a2a?.card
  if (!isObj(card)) return { problems: ['no `a2a.card` (A2A AgentCard)'], warnings }
  // AgentCard — required by a2a.proto
  for (const f of ['name', 'description', 'version']) if (!text(card[f])) problems.push(`card.${f} is required`)
  if (!isObj(card.capabilities)) problems.push('card.capabilities is required')
  if (!list(card.defaultInputModes)) problems.push('card.defaultInputModes is required (media types)')
  if (!list(card.defaultOutputModes)) problems.push('card.defaultOutputModes is required (media types)')
  if (!Array.isArray(card.skills) || card.skills.length === 0) problems.push('card.skills is required')
  else if (card.skills.length > SKILLS_LIMIT) problems.push(`card.skills holds ${card.skills.length}, at most ${SKILLS_LIMIT}: join the small ones, a skill is one thing a neighbour asks for`)
  if ('supportedInterfaces' in card) problems.push('card.supportedInterfaces is filled when served, not written in the passport')
  const ids = new Set()
  ;(card.skills ?? []).forEach((s, i) => {
    const at = `skills[${i}]`
    if (!text(s?.id) || !/^[a-z0-9][a-z0-9-]*$/.test(s.id)) problems.push(`${at}.id must be kebab-case`)
    else ids.add(s.id)
    if (!text(s?.name)) problems.push(`${at}.name is required`)
    if (!text(s?.description)) problems.push(`${at}.description is required`)
    if (!list(s?.tags)) problems.push(`${at}.tags is required`)
    if (s?.inputModes !== undefined && !list(s.inputModes)) problems.push(`${at}.inputModes must be media types`)
    if (s?.outputModes !== undefined && !list(s.outputModes)) problems.push(`${at}.outputModes must be media types`)
    if (s?.examples !== undefined && !list(s.examples)) problems.push(`${at}.examples must be strings`)
  })
  // Fractera extension
  const x = extensionOf(card)
  if (!x) { problems.push(`no extension ${EXTENSION_URI} in card.capabilities.extensions`); return { problems, warnings } }
  if (!['node', 'network'].includes(x.visibility)) problems.push('extension.visibility must be node or network')
  ;(x.doors ?? []).forEach((d, i) => {
    const at = `doors[${i}] ${d?.method ?? ''} ${d?.path ?? ''}`.trim()
    if (!ids.has(d?.skill)) problems.push(`${at}: skill «${d?.skill}» is not in card.skills`)
    if (!['http', 'mcp'].includes(d?.protocol)) problems.push(`${at}: protocol must be http or mcp`)
    if (!text(d?.path)) problems.push(`${at}: path is empty`)
    if (d?.protocol === 'http' && !/^(GET|POST|PUT|PATCH|DELETE)$/.test(d?.method ?? '')) problems.push(`${at}: method`)
    if (!KEYS.includes(d?.key)) problems.push(`${at}: key must be one of ${KEYS.join(', ')}`)
    if (!('output' in (d ?? {}))) problems.push(`${at}: output example is missing`)
    if (WRITES.includes(d?.method) && !('input' in d)) problems.push(`${at}: input example is missing for a writing door`)
    if (!Array.isArray(d?.callers) || d.callers.length === 0) problems.push(`${at}: callers is empty (use ["*"])`)
  })
  ;(x.consumes ?? []).forEach((c, i) => { if (!text(c?.skill) || !text(c?.why)) problems.push(`consumes[${i}] needs skill and why`) })
  // 412-7 (owner 2026-10-06: «какие внешние инструменты интегрированы, например … exa.ai … его API … крон»): the element's
  // process carries its outside integrations and its cron. An integration names the KEY'S VARIABLE, never the key — the
  // passport is published; a value here would be a leaked secret. Cron is added only after the person's «yes».
  if (x.process !== undefined && !Array.isArray(x.process)) problems.push('extension.process must be a list')
  ;(Array.isArray(x.process) ? x.process : []).forEach((p, i) => {
    const at = `process[${i}]`
    if (!text(p?.kind) || !text(p?.what)) { problems.push(`${at} needs kind and what`); return }
    if (p.kind === 'integration') {
      if (!text(p.service)) problems.push(`${at}: integration needs service (e.g. exa.ai)`)
      if (p.env !== undefined && !/^[A-Z][A-Z0-9_]{1,63}$/.test(String(p.env))) problems.push(`${at}: env is the NAME of the key's variable (e.g. EXA_API_KEY), never the key itself`)
      if (p.docs !== undefined && !/^https:\/\/\S+$/.test(String(p.docs))) problems.push(`${at}: docs must be an https link to the service's API documentation`)
    }
    if (p.kind === 'cron' && !/^(\S+\s+){4}\S+$/.test(String(p.schedule ?? '').trim())) problems.push(`${at}: cron needs schedule — five fields, e.g. "0 9 * * 1"`)
  })
  problems.push(...payerProblems(x))
  const dead = deadPayers(x)
  if (dead.length) warnings.push(`payer declared and no door spends it: ${dead.join(', ')}`)
  if (x.catalog !== null && x.catalog !== undefined && (!isObj(x.catalog) || !text(x.catalog.find) || !text(x.catalog.get))) problems.push('extension.catalog needs find and get (or null)')
  if (x.private !== undefined && !Array.isArray(x.private)) problems.push('extension.private must be a list')
  if (x.a2aEndpoint === undefined) warnings.push('no A2A endpoint: supportedInterfaces will be empty (only the extension doors are offered)')
  else if (!text(x.a2aEndpoint) || !x.a2aEndpoint.startsWith('/')) problems.push('extension.a2aEndpoint must be a path like /api/a2a')
  if (x.a2aSkills !== undefined && (!Array.isArray(x.a2aSkills) || x.a2aSkills.some((id) => !ids.has(id)))) problems.push('extension.a2aSkills must list skill ids of card.skills')
  if (card.securitySchemes !== undefined && typeof card.securitySchemes !== 'object') problems.push('card.securitySchemes must be a map')
  // 406-5: `describe:publish` уносит в реестр верхние `summary` и `provides` — они обязаны совпадать с визиткой.
  if (props.summary !== card.description) problems.push('top-level summary must equal card.description (describe:publish carries it)')
  const prov = Array.isArray(props.provides) ? [...props.provides].sort().join(',') : ''
  if (prov !== [...ids].sort().join(',')) problems.push('top-level provides must list exactly the skill ids of card.skills')
  return { problems, warnings }
}

/** Stable fingerprint of the card: changes exactly when the element's promises change. */
export function fingerprintOf(props) {
  const sort = (v) => (Array.isArray(v) ? v.map(sort) : isObj(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort(v[k])])) : v)
  return createHash('sha256').update(JSON.stringify(sort(props?.a2a?.card ?? null))).digest('hex').slice(0, 16)
}

/** The AgentCard as published at /.well-known/agent-card.json. `interfaces` — real A2A endpoints only (none yet). */
export function publishedCard(props, { origin } = {}) {
  const x = extensionOf(props.a2a.card) ?? {}
  const interfaces = origin && x.a2aEndpoint ? [{ url: origin + x.a2aEndpoint, protocolBinding: 'JSONRPC', protocolVersion: '1.0' }] : []
  return { ...props.a2a.card, supportedInterfaces: interfaces }
}

/** Step 472 (owner 2026-10-13): the ways of talking the element has — H2A, H2H, A2A as true/false (`messengers` of the passport). */
export function messengersOf(props) {
  const m = props?.messengers ?? {}
  return { h2a: m.h2a === true, h2h: m.h2h === true, a2a: m.a2a === true }
}

/** Level-1 registry entry derived from the card. */
export function registryEntryOf(props, { address, cardUrl } = {}) {
  const c = props.a2a.card
  const x = extensionOf(c) ?? {}
  return {
    address: address ?? props.id,
    name: c.name,
    description: c.description,
    skills: (c.skills ?? []).map((s) => ({ id: s.id, tags: s.tags })),
    hasCatalog: Boolean(x.catalog),
    messengers: messengersOf(props),
    visibility: x.visibility,
    fingerprint: fingerprintOf(props),
    card: cardUrl ?? null,
  }
}

