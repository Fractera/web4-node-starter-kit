// SIGN IN TO CLAUDE FROM TELEGRAM — THE DOORS' HALF (node step 898-4). The Pult's door (the main bot's signature) and a native element's
// Mini App door (its own bot's signature) call it after their own lock; the runner itself is the agent kit's (`login-runner.cjs`, 898-3),
// reached through `globalThis.__web4ClaudeLogin`. No model.
// 🔒 One account, one runner: every agent on the node's subscription (the main agent, the natives, elements on the node's login) signs in
// as `build` — the node's own Claude home; an element with an account of its own (or one that may run only on its own) — as itself, in
// its folder. The link and the code pass through and are never logged.
import claudeAccount from "@/lib/agent-kit/claude-account.cjs"
import claudeState from "@/lib/agent-kit/claude-state.cjs"
import elementApp from "@/lib/web4-items/element-app.cjs"
import accountMove from "@/lib/agent-kit/account-move.cjs"

type Out = { ok: true; status?: never; [k: string]: unknown } | { ok: false; reason: string; status: number }
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/
const DO = new Set(["start", "code", "cancel", "state"])

/** The runner's key for an agent: `build` for the node's account, the element's id for its own. */
export function loginKey(root: string, id: string): string {
  if (id === "build") return "build"
  let acc = "node"
  try { acc = claudeAccount.accountOf(root, id) as string } catch { /* the node's */ }
  return acc === "node" ? "build" : id
}

/** 898-5: may a sign-in started from THIS element's own bot touch this account? Its own account — yes; the node's — only a native's bot
 *  (natives are the architect's); a custom element's bot may admit other people (a family, a team), and the node's subscription is the
 *  architect's — never theirs to replace (CLAUDE.md: one element = one Claude account). */
export function elementMaySignIn(root: string, id: string): boolean {
  if (loginKey(root, id) === id) return true
  const e = ((elementApp.readRegistry(root) as { services?: { id?: string; kind?: string }[] }).services ?? []).find((x) => x?.id === id)
  return Boolean(e && e.kind !== "user")
}

export async function claudeLoginAction(root: string, id: string, what: unknown, code: unknown, { from = "pult" }: { from?: "pult" | "element" } = {}): Promise<Out> {
  if (!ID.test(id)) return { ok: false, reason: "bad-id", status: 400 }
  if (id !== "build" && !((elementApp.readRegistry(root) as { services?: { id?: string }[] }).services ?? []).some((e) => e?.id === id)) return { ok: false, reason: "unknown-element", status: 404 }
  if (from === "element" && !elementMaySignIn(root, id)) return { ok: false, reason: "node-account", status: 403 }
  const act = typeof what === "string" && DO.has(what) ? what : null
  if (!act) return { ok: false, reason: "bad-action", status: 400 }
  const run = (globalThis as { __web4ClaudeLogin?: (service: string, opts: Record<string, unknown>) => Promise<Record<string, unknown> & { ok: boolean; reason?: string }> }).__web4ClaudeLogin
  if (typeof run !== "function") return { ok: false, reason: "no-agent-kit", status: 503 }
  const key = loginKey(root, id)
  const out = await run(key, act === "code" ? { do: "code", code: typeof code === "string" ? code : "" } : { do: act })
  console.log(`[node/tg-app] claude sign-in ${act} for ${id}${key !== id ? ` (as ${key})` : ""} → ${out.ok ? "ok" : out.reason}`)
  if (!out.ok) return { ok: false, reason: String(out.reason ?? "refused"), status: out.reason === "no-agent-kit" ? 503 : 400 }
  // 944-7 (Roma 296): Claude Code asks in the terminal whether a conversation begun under another account goes on under the new one — the
  // form says it in plain words before «Войти» (`from`), and that press, once the new sign-in is proven, is the person's answer
  const movesFrom = act === "start" ? (accountMove.open(root, key, accountMove.emailOf(root, key)) as string | null) : null
  if (act === "code" && typeof out.email === "string") accountMove.agree(root, key, out.email)
  // after a checked sign-in the state reads again: the card closes by itself
  const after = act === "code" ? (claudeState.stateOf(root, id) as { state: string }).state : undefined
  return { ...out, ok: true, ...(movesFrom ? { from: movesFrom } : {}), ...(after ? { state: after } : {}) }
}
