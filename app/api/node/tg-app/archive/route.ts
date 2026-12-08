// @api download one element or the system data by a one-time link
import { NextRequest, NextResponse } from "next/server"
import { archiveStream, takeTicket } from "@/lib/node/tg-app/archive"
import { ownIds } from "@/lib/node/tg-app/system-door"

// THE DOWNLOAD OF THE PULT'S «ВЫГРУЗИТЬ ДАННЫЕ» (node step 932-4). The phone's browser opens it with no session and no Telegram signature:
// the door stands on a one-time ticket the Pult's SIGNED door gave a minute ago (lib/node/tg-app/archive.ts — 10 minutes, one use). What
// goes into the file and what never does (`.env.local`) — that file's head. Open through the gate by the prefix `/api/node/tg-app`.
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  const what = takeTicket(req.nextUrl.searchParams.get("t") ?? "")
  if (!what) return NextResponse.json({ ok: false, reason: "link-expired" }, { status: 410, headers: { "Cache-Control": "no-store" } })
  const out = archiveStream(what, ownIds(), req.signal)
  if (!out) return NextResponse.json({ ok: false, reason: "nothing" }, { status: 404, headers: { "Cache-Control": "no-store" } })
  return new Response(out.stream, { headers: { "Content-Type": "application/gzip", "Content-Disposition": `attachment; filename="${out.name}"`, "Cache-Control": "no-store" } })
}
