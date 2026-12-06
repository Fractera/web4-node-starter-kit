// @api list every element of the node with its role and power
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { NextRequest, NextResponse } from "next/server"
import { callerOf } from "@/lib/node/caller"
import { requireRoles } from "@/lib/auth/require-roles"
import { listServices } from "@/lib/microservices/registry"
import { isNativeElement } from "@/lib/a2a/element-passport"
import power from "@/lib/web4-items/element-power.cjs"
import elementApp from "@/lib/web4-items/element-app.cjs"

// ВЕСЬ УЗЕЛ ОДНИМ СПИСКОМ ДЛЯ ПРОДУКТОВОГО КВИЗА (шаг 563-4). Квиз элемента прежде чем планировать читает узел: что уже построено и
// кем, чтобы не планировать заново то, что делает сосед (владелец 2026-10-22: квиз «должен понимать архитектуру проекта а значит умеет
// читать узел и все существующие элементы»). В отличие от реестра A2A (`/api/node/a2a`, выключенных там нет — закон 567) здесь есть и
// выключенные — с причиной: встроенный инструмент, который узел включает на задачу (`reverse`), — тоже способность узла.
// Кто вправе: элемент узла с ключом узла (`X-Node-Key`) или архитектор/админ. Портов нет: квизу они не нужны.
export const dynamic = "force-dynamic"

function nodeRoles(): Record<string, string> {
  // Те же два файла, что читают поиск A2A и сводка проектов: умолчания служб в git и назначенные на узле.
  const read = (p: string) => { try { return JSON.parse(readFileSync(p, "utf8")) as Record<string, unknown> } catch { return {} } }
  const all = { ...read(join(process.cwd(), "WEB4-ITEMS-REGISTRY", "roles.json")), ...read(join(process.cwd(), "data", "node", "roles.json")) }
  return Object.fromEntries(Object.entries(all).filter(([k, v]) => !k.startsWith("_") && typeof v === "string" && v.trim()).map(([k, v]) => [k, String(v).trim()]))
}

type Row = { id: string; kind?: string; address?: string; summary?: string; a2a?: { address?: string; description?: string } }

export async function GET(req: NextRequest) {
  if (!callerOf(req.headers)) {
    const denied = await requireRoles(req, ["architect", "admin"])
    if (denied) return denied
  }
  const lang = req.nextUrl.searchParams.get("lang") === "ru" ? "ru" : "en"
  // 920-2: `?id=<id>` — one element only; a native asks it when it must know whether a caller is part of the project (the owner's key
  // pays only for the project's own callers — Exa's terms 1.1, 4.2(e)), and the whole list is not needed for that
  const only = (req.nextUrl.searchParams.get("id") ?? "").trim()
  const roles = nodeRoles()
  const registry = elementApp.readRegistry(process.cwd()) // read once for every row's `app`
  const elements = (listServices() as unknown as Row[]).filter((s) => !only || s.id === only).map((s) => {
    const off = power.offOf(s)
    return {
      id: s.id,
      address: s.a2a?.address ?? s.address ?? s.id,
      kind: s.kind === "user" && !isNativeElement(s.id) ? "custom" : "native", // the passport decides (853); the registry's kind is the wall
      role: roles[s.id] ?? null,
      does: s.a2a?.description ?? s.summary ?? null,
      on: !off,
      offReason: off ? power.reasonIn(off, lang) : null,
      // 920-2: what it is — part of the project or an app of its own (another owner), fixed at its birth (804)
      app: elementApp.appOf(s.id, process.cwd(), registry) as "project" | "own",
    }
  })
  return NextResponse.json({ ok: true, elements }, { headers: { "Cache-Control": "no-store" } })
}
