// @api clear an agent session, switch its model or read its state
import { NextRequest, NextResponse } from "next/server"
import { actsFor, callerOf, isNode, refusal } from "@/lib/node/caller"
import resume from "@/lib/agent-kit/resume.cjs"

// КОМАНДЫ СЕССИИ АГЕНТА (шаг 620; владелец 2026-10-30: «нужна команда очистки контекста … нужна команда для переключения на модель
// Opus … Sonnet … haiku»). POST `{ service, action: "clear" [, continue: true] }` или `{ service, action: "model", model: "opus" | "sonnet" | "haiku" }` с
// ключом узла (`X-Node-Key`). Зовёт её главный агент командой `npm run session` по слову человека. Дверь только ставит действие:
// мост выполняет его после конца хода, в котором агент ответил человеку (`_agent-kit/server/bridge.cjs` → `sessionCommand`).
// Заполнение контекста дверь не считает — его читает сама команда из журнала сессии.
export const dynamic = "force-dynamic"

const HEADERS = { "Cache-Control": "no-store" }

type SessionCommand = (service: string, opts: { action?: string; model?: string; effort?: string; continue?: boolean }) => Record<string, unknown> & { ok: boolean }

export async function POST(req: NextRequest) {
  const caller = callerOf(req.headers)
  if (!caller) {
    return NextResponse.json({ ok: false, reason: refusal(null).reason }, { status: 401, headers: HEADERS })
  }
  let body: { service?: unknown; action?: unknown; model?: unknown; effort?: unknown; continue?: unknown }
  try { body = await req.json() } catch {
    return NextResponse.json({ ok: false, reason: "invalid JSON" }, { status: 400, headers: HEADERS })
  }
  const service = typeof body.service === "string" ? body.service.trim() : ""
  if (!/^[a-z][a-z0-9-]{0,39}$/.test(service)) {
    return NextResponse.json({ ok: false, reason: "service must be an element id" }, { status: 400, headers: HEADERS })
  }
  // 818-7a (817 H6): an element's own key acts only for itself; the node key — for anyone.
  if (!actsFor(caller, service)) {
    const r = refusal(caller)
    return NextResponse.json({ ok: false, reason: r.reason }, { status: r.status, headers: HEADERS })
  }
  const action = typeof body.action === "string" ? body.action : ""
  // 675-1: `status` — работает ли сессия сейчас (карта живых сессий `_agent-kit/server/session.cjs`); его спрашивает сборка ядра
  // до закрытой крышки, чтобы после удачной сборки вернуть работавшего главного агента (`lib/deploy/agent-return.cjs`).
  // 675-3 (владелец 2026-11-07: «b» — возвращать всех, кто работал): `sessions` — все живые сессии узла, у каждой — родил ли её человек.
  if (action === "status") {
    const map = (globalThis as { __web4TerminalSessions?: Map<string, { startedAt?: string; byPerson?: boolean; mode?: { model?: string | null; effort?: string | null; ultracode?: boolean } }> }).__web4TerminalSessions
    const live = map?.get(service)
    // 821 (the red team's finding of 817/818): an element's own key sees only its own session — the list of every live session is the
    // node's composition, and the composition is never given to an element (CLAUDE.md §6). The node key sees them all (675-3).
    const sessions = [...(map?.entries() ?? [])]
      .filter(([key]) => isNode(caller) || key === service)
      // 1003-5: what each runs on — the core build's return starts it on the same model and effort (`agent-return.cjs` `modeOf`)
      .map(([key, s]) => ({ service: key, byPerson: s.byPerson !== false, model: s.mode?.model ?? null, effort: s.mode?.effort ?? null, ultracode: s.mode?.ultracode === true }))
    // 906 (the owner, 2026-12-03, Telegram 3413): the session's own model and effort — `tell-core --deep` keeps them, `--deep-back`
    // restores exactly them (the core's record of the session, `data/services/<id>/session-mode.json`; only the asker's own)
    const mode = resume.readMode(process.cwd(), service) as { model?: unknown; effort?: unknown } | null
    return NextResponse.json({ ok: true, service, running: Boolean(live), startedAt: live?.startedAt ?? null, sessions, model: typeof mode?.model === "string" ? mode.model : null, effort: typeof mode?.effort === "string" ? mode.effort : null }, { headers: HEADERS })
  }
  const model = typeof body.model === "string" ? body.model : undefined
  const effort = typeof body.effort === "string" ? body.effort : undefined
  const command = (globalThis as { __web4AgentSession?: SessionCommand }).__web4AgentSession
  if (typeof command !== "function") {
    return NextResponse.json({ ok: false, reason: "agent kits are not mounted in this process" }, { status: 503, headers: HEADERS })
  }
  // 700-3: `clear` with `continue: true` — the agent asked for its own reset: after /clear the bridge wakes the fresh session with
  // `⟦node · context-reset …⟧` and its letter; nobody is asked.
  // 772-0: `model` with `continue: true` — the agent switched its own model mid-task: the restarted session is woken with one line.
  const cont = (action === "clear" || action === "model") && body.continue === true
  const out = command(service, { action, model, ...(effort ? { effort } : {}), ...(cont ? { continue: true } : {}) })
  console.log(`[agents/session] ${service} ${action}${model ? ` ${model}` : ""}${cont ? " --continue" : ""} → ${out.ok ? `scheduled ${out.scheduled}` : out.reason}`)
  const status = out.ok ? 200 : out.reason === "no-agent-kit" ? 404 : out.reason === "no-session" ? 409 : 400
  return NextResponse.json(out, { status, headers: HEADERS })
}
