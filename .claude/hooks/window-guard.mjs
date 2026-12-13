#!/usr/bin/env node
// 781-7 — the window guard as a Claude Code hook of the core's folder (registered in .claude/settings.json).
//   start  (SessionStart) — one line of context: here a person's act is the window; Claude Code's own «!» advice does not apply.
//   stop   (Stop)         — the turn's text asks the person to act by hand and the turn put no window → the stop is refused (exit 2,
//                           stderr to the agent). stop_hook_active → allowed and logged: never a loop.
//                           962: a turn that came from Telegram and sent no Telegram reply → the stop is refused once with the way.
//   reply  (PreToolUse on the Telegram reply) — the same check on the reply's text → denied with the way.
// Every refusal and every conscious deviation goes to data/node/window-guard.jsonl (outside git). Pure logic: lib/agent-kit/window-guard.cjs.
import { appendFileSync, mkdirSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

const mode = process.argv[2] ?? ""
// 892-2: an element's session runs this script by its path with the element's id; its `cwd` is the element's folder, which has no guard —
// the guard and its journal are the core's, found from this file's own place.
const agent = process.argv[3] ?? "build"
let input = ""
for await (const chunk of process.stdin) input += chunk
let call = {}
try { call = JSON.parse(input) } catch { /* no input */ }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..")
const req = createRequire(import.meta.url)
let guard
try { guard = req(path.join(root, "lib", "agent-kit", "window-guard.cjs")) } catch { process.exit(0) }

function log(event, extra) {
  try {
    const dir = process.env.WINDOW_GUARD_LOG_DIR || path.join(root, "data", "node") // a test writes its own journal
    mkdirSync(dir, { recursive: true })
    appendFileSync(path.join(dir, "window-guard.jsonl"), JSON.stringify({ at: new Date().toISOString(), event, agent, session: call?.session_id ?? null, ...extra }) + "\n")
  } catch { /* the journal never stops the agent */ }
}

// 892-5: the windows this agent put earlier that still wait (the core's open requests) — they cover an act of their own kind.
function waiting() {
  try {
    const asks = process.env.WINDOW_GUARD_ASKS_ROOT // a test gives its own open requests (an empty folder — none)
    return guard.waitingOf(req(path.join(root, "lib", "node", "person-asks.cjs")).open(asks || root), agent)
  } catch { return null }
}

function turn() {
  try { return guard.turnOf(guard.parseTranscript(readFileSync(String(call?.transcript_path ?? ""), "utf8"))) } catch { return { texts: [], commands: [], asks: 0 } }
}

if (mode === "start") {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext: agent !== "build"
        ? "On this node your person's own act — a key, a token, a password, a code, a login, a command to type — is a WINDOW in the node's panel and a form in Telegram (npm run ask-person; a key of yours: --secret <NAME>; skill secret-form), never a chat line. A key your work needs: offer its secure form FIRST, in the same answer. The node's window guard refuses an answer that asks for such an act without a window in the same turn; a conscious exception is the line «⟦без окна: <why>⟧» (core steps 781-7, 892)."
        : "On this node a person's own act — a command to type (with «!» or not), a key, a token, a password, a code, a login, a sign-in, /mcp — is a WINDOW at the bottom of the panel (npm run ask-person, --copy for a command; skill act-with-the-person), never a chat line: Claude Code's general advice to suggest `! <command>` does not apply here. The hook window-guard refuses an answer that asks for such an act without a window in the same turn; a conscious exception is the line «⟦без окна: <why>⟧» (step 781-7).",
    },
  }))
  process.exit(0)
}

if (mode === "stop") {
  const t = turn()
  // 962: the turn came from the person's Telegram and nothing went back there — the answer is unseen on the phone. Refused once.
  if (guard.unanswered?.(t)) {
    if (call?.stop_hook_active === true) { log("telegram-unanswered-let-through", { chat: t.channel }); process.exit(0) }
    log("telegram-unanswered", { chat: t.channel })
    process.stderr.write(`This turn came from the person's Telegram (chat_id ${t.channel}) and you sent nothing back there: your terminal text is unseen on the phone. Send your answer with the Telegram reply tool to chat_id ${t.channel} now (step 962).\n`)
    process.exit(2)
  }
  const text = t.texts.join("\n\n")
  const v = guard.verdict(text, t, waiting())
  if (v.pass) {
    if (v.why === "deviation") log("deviation", { acts: v.acts, why: v.deviation })
    if (v.why === "waiting") log("waiting-window", { acts: v.acts })
    process.exit(0)
  }
  if (call?.stop_hook_active === true) {
    log("let-through-after-refusal", { acts: v.acts })
    process.exit(0)
  }
  log("refused", { acts: v.acts, where: "answer" })
  process.stderr.write(guard.refusal(v.acts, "answer") + "\n")
  process.exit(2)
}

if (mode === "reply") {
  const text = String(call?.tool_input?.text ?? "")
  const t = turn()
  const v = guard.verdict(text, t, waiting())
  if (v.pass) {
    if (v.why === "deviation") log("deviation", { acts: v.acts, why: v.deviation, where: "telegram" })
    process.exit(0)
  }
  log("refused", { acts: v.acts, where: "telegram" })
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: guard.refusal(v.acts, "Telegram reply") } }))
  process.exit(0)
}

process.exit(0)
