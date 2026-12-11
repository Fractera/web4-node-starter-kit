// THE RULES OF «ДОМЕН» IN AN ELEMENT'S MINI APP (node step 951-4; Roma, 2026-12-11, Telegram 623: «подключение к тому домену который уже был
// ранее добавлен в панели управления … либо смена имени … например вместо идентификатора поставить человека читаемые названия»; the mocks
// approved in 628). Pure, no I/O: the door `/api/node/my-domain` asks them, `scripts/my-domain.test.mjs` runs them.

/** Why the element cannot be renamed at this minute; null — it can. The order is what the person can do about it. */
export function renameRefusal({ id, zone, agentOn, deploying, preview, moving }) {
  if (id === 'root') return 'root' // it answers on the node's domain itself: there is no name to change
  if (!zone) return 'no-zone' // the node has no domain yet
  if (moving) return 'moving'
  if (deploying) return 'deploy-running'
  if (preview) return 'preview-open'
  // the move renames the folder the agent works in: a live agent would lose the ground under its feet
  if (agentOn) return 'agent-on'
  return null
}

/**
 * The node's domains as THIS element may see them. Part of the project — every domain of the elements' section with its state, a taken one
 * without saying by whom; an app of its own has another owner — only its own domain and the free ready ones, never the node's composition.
 * @param {{ name: string, state: string, holder: string | null, section: string }[]} list
 */
export function domainRows(list, { id, app }) {
  const rows = list.filter((d) => d.section === 'element').map((d) => ({
    name: d.name,
    state: d.holder === id ? 'current' : d.holder ? 'taken' : d.state === 'active' ? 'ready' : 'waiting',
  }))
  return app === 'own' ? rows.filter((r) => r.state === 'current' || r.state === 'ready') : rows
}
