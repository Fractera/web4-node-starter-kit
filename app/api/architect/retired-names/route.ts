// @api the old names of renamed elements: list who still redirects, release one now (node step 957)
import { NextRequest, NextResponse } from "next/server"
import { requireRoles } from "@/lib/auth/require-roles"
import { isTemporaryPublicAddress } from "@/lib/auth/temporary-address"
import { callerOf, isNode } from "@/lib/node/caller"
import { activeRetired } from "@/lib/web4-items/retired-names.mjs"
import { dropRetiredName } from "@/lib/web4-items/element-subdomain"

// THE OLD NAMES OF RENAMED ELEMENTS (957). GET `?id=` — the old names of this element that still redirect, where to, until when (the
// element's address page shows them); POST `{ release: "<old host>" }` — «Освободить сейчас»: the record, the tunnel route and the DNS
// record go together (`dropRetiredName`). Who: the node key (`npm run retired-names -- release`) or the architect/admin; never on a
// temporary public address.

export const dynamic = "force-dynamic"

const noStore = { headers: { "Cache-Control": "no-store" } }

async function gate(req: NextRequest) {
  if (isNode(callerOf(req.headers))) return null
  if (isTemporaryPublicAddress(req)) return NextResponse.json({ ok: false, error: "temporary-address" }, { status: 403 })
  return requireRoles(req, ["architect", "admin"])
}

export async function GET(req: NextRequest) {
  const g = await gate(req)
  if (g) return g
  const id = (req.nextUrl.searchParams.get("id") ?? "").trim()
  const all = Object.entries(activeRetired(process.cwd()) as Record<string, { id: string; to: string; until: string }>)
  const names = all.filter(([, r]) => !id || r.id === id).map(([host, r]) => ({ host, id: r.id, to: r.to, until: r.until }))
  return NextResponse.json({ ok: true, names }, noStore)
}

export async function POST(req: NextRequest) {
  const g = await gate(req)
  if (g) return g
  const body = (await req.json().catch(() => null)) as { release?: unknown } | null
  const host = typeof body?.release === "string" ? body.release.trim().toLowerCase() : ""
  if (!host) return NextResponse.json({ ok: false, error: "release-needs-a-host" }, { status: 400, ...noStore })
  const r = await dropRetiredName(host)
  return NextResponse.json({ ok: r.released, ...r }, { status: r.released ? 200 : 404, ...noStore })
}
