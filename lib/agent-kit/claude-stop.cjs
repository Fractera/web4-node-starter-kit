// WHY AN AGENT STOPPED — ONE ANSWER FOR THE BOT, THE PULT AND THE MINI APPS (node step 944-1). Roma, 2026-12-10 (Telegram 204): «ваша
// подписка бла-бла-бла лимит пятичасовой сессии, или лимит недельный, или отменена … Вы можете: откройте приложение … нажмите кнопку
// изменить аккаунт … подсказка о том что ваш тариф например Pro вы можете увеличить его»; 206: elements on the node's subscription are
// sent to the main agent, «все связанные … элементы синхронно обновлены».
//   kind     five (the 5-hour limit) · week (the weekly limit) · inactive (Claude refuses the account) · none (no account)
//   until    the reset of a limit (its window in the login's limits record, else the state's own `until`)
//   login    node — the node's subscription (the main agent, the natives, root, elements on it) · own — the element's own account
//   plan     the account's plan from Claude Code's own file (`oauthAccount.organizationType`: claude_pro → pro), or null
//   together every agent standing on that login — the main agent first
// Read from files only (`claude-state.cjs`, `data/node/limits/<login>.json`, `.claude.json`): a Pult polled every few seconds never spawns
// `claude` (claude-account.cjs's law). No model, no network.
'use strict'
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const claudeState = require('./claude-state.cjs')
const account = require('./claude-account.cjs')

const PLANS = new Set(['free', 'pro', 'max', 'ultra', 'team', 'enterprise'])
const FIVE_MS = 5 * 3600_000

const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } }

/** The plan of a login's account, from the file Claude Code writes at sign-in. Null when the file is not ours to read (a walled element). */
function planOf(root, login) {
  const files = login === 'node'
    ? [process.env.CLAUDE_CONFIG_DIR ? path.join(process.env.CLAUDE_CONFIG_DIR, '.claude.json') : null, path.join(os.homedir(), '.claude.json')]
    : ['.claude.json', '.config.json'].map((f) => path.join(root, 'data', 'services', String(login).replace(/^own-/, ''), 'claude', f))
  for (const f of files.filter(Boolean)) {
    const t = readJson(f)?.oauthAccount?.organizationType
    const m = typeof t === 'string' ? /^claude_([a-z]+)$/.exec(t) : null
    if (m && PLANS.has(m[1])) return m[1]
  }
  return null
}

/** Which limit holds: the login's measured windows first (a window at 100 % whose reset is ahead), else the length of the wait. */
function limitKind(root, login, until, now) {
  const l = readJson(path.join(root, 'data', 'node', 'limits', `${login}.json`))
  const full = (w) => w && typeof w.used === 'number' && w.used >= 100 && w.resetsAt && Date.parse(w.resetsAt) > now
  if (full(l?.sevenDay)) return { kind: 'week', until: l.sevenDay.resetsAt }
  if (full(l?.fiveHour)) return { kind: 'five', until: l.fiveHour.resetsAt }
  if (until && Date.parse(until) - now > FIVE_MS) return { kind: 'week', until }
  return { kind: 'five', until: until ?? null }
}

/** Every agent on a login: the node's — the main agent and every element running on the node's account; an own login — its element. */
function together(root, login) {
  if (login !== 'node') return [String(login).replace(/^own-/, '')]
  const reg = readJson(path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'))
  const ids = (reg?.services ?? []).map((s) => s?.id).filter((id) => typeof id === 'string' && id !== 'build')
  return ['build', ...ids.filter((id) => { try { return account.accountOf(root, id) === 'node' } catch { return false } })]
}

/**
 * Why the agent `id` (`build` — the main agent) cannot work now, or null when its account works.
 * @param {string} root @param {string} id @param {{ now?: number }} [o]
 * @returns {null | { kind: 'five' | 'week' | 'inactive' | 'none', until: string | null, login: 'node' | 'own', key: string | null, plan: string | null, together: string[] }}
 */
function stopOf(root, id, { now = Date.now() } = {}) {
  const st = claudeState.stateOf(root, id, { now })
  if (!st || st.state === 'ok') return null
  const key = st.login ?? null
  const login = key && key.startsWith('own-') ? 'own' : st.state === 'none' && id !== 'build' ? 'own' : 'node'
  const lim = st.state === 'limit' ? limitKind(root, key ?? 'node', st.until, now) : { kind: st.state, until: null }
  return { kind: lim.kind, until: lim.until, login, key, plan: key ? planOf(root, key) : null, together: key ? together(root, key) : [String(id)] }
}

/** 944-5: the agents to bring back after a sign-in ended a stop — every one on that login with a live session (`current(id)` → session). */
function liveOn(root, login, current) {
  return together(root, login).filter((id) => { try { return Boolean(current(id)) } catch { return false } })
}

module.exports = { stopOf, planOf, limitKind, together, liveOn, PLANS }
