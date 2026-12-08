// @api the Pult's «Сбросить контекст»: the main agent's window cleared soft (with its letter) or hard (core step 932-2)
// THE RESET FROM THE PULT (node step 932-2). Roma, 2026-12-08, Telegram 4600: «кнопку сбросить контекст … внутри нашей карточки которая
// показывает исполнение контекста … два режима сброса: Жёсткое и мягко … жёсткий … без письма для будущей сессии мягкий сброс содержит
// письмо агенты самому себе»; the mock approved 4622 («Отлично в роботу»). The same acts as the node's commands, never a second copy:
// hard — «очисти контекст» (`/api/agents/session` clear: the fresh session waits for the person's words); soft — «подготовь к сбросу» and
// the agent's own reset: the agent is told to write its letter and run `npm run session -- clear --continue`, and the node wakes the
// fresh session with that letter (bridge `resetLine`). Only a live session can be cleared — an agent that is off has nothing to clear.
import nodeLine from "@/lib/agent-kit/node-line.cjs"
import { list as sessions } from "@/app/[lang]/(architectLayer)/architect/[item]/_agent-kit/server/session.cjs"

type Out = { ok: true; mode: "soft" | "hard" } | { ok: false; reason: string; status: number }
type Session = (service: string, opts: Record<string, unknown>) => { ok: boolean; reason?: string }
type Wake = (service: string, opts: Record<string, unknown>) => Promise<{ ok: boolean; reason?: string; already?: boolean }>

const live = () => ((sessions() as { service: string; running?: boolean }[]) ?? []).some((s) => s.service === "build" && s.running)

export async function resetAction(mode: unknown): Promise<Out> {
  if (mode !== "soft" && mode !== "hard") return { ok: false, reason: "mode-soft-or-hard", status: 400 }
  if (!live()) return { ok: false, reason: "reset-no-session", status: 409 }
  const g = globalThis as { __web4AgentSession?: Session; __web4AgentWake?: Wake }
  if (mode === "hard") {
    if (typeof g.__web4AgentSession !== "function") return { ok: false, reason: "no-agent-kit", status: 503 }
    const out = g.__web4AgentSession("build", { action: "clear" })
    console.log(`[node/tg-app] reset hard from Telegram → ${out.ok ? "scheduled" : out.reason}`)
    return out.ok ? { ok: true, mode } : { ok: false, reason: out.reason === "no-session" ? "reset-no-session" : String(out.reason ?? "refused"), status: out.reason === "no-session" ? 409 : 400 }
  }
  if (typeof g.__web4AgentWake !== "function") return { ok: false, reason: "no-agent-kit", status: 503 }
  const line = `${nodeLine.head("pult-reset", "build")}The person pressed «Мягкий сброс» in the Pult: finish the step you are on only if it is one command from done, then write your state record and your letter to your next session (the node's command «подготовь к сбросу»), commit it, and run npm run session -- clear --continue. Say nothing to the person but one line that you reset with a letter.`
  const out = await g.__web4AgentWake("build", { text: line, confirmed: true })
  console.log(`[node/tg-app] reset soft from Telegram → ${out.ok ? (out.already ? "into the running session" : "the main agent started") : out.reason}`)
  return out.ok ? { ok: true, mode } : { ok: false, reason: String(out.reason ?? "refused"), status: 400 }
}
