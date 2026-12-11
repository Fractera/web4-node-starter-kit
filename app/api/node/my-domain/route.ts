// @api an element's own address readable name and attached domain
import { after, NextRequest, NextResponse } from "next/server"
import { callerOf, refusal } from "@/lib/node/caller"
import { domainState, renameCheck, renameNow, takeDomain } from "@/lib/web4-items/element-own-domain"

// «ДОМЕН» OF AN ELEMENT'S MINI APP (node step 951-4; Roma, Telegram 623, the mocks approved in 628). Only the element's OWN key
// (`X-Node-Key`), only itself — the key names the caller, no id is read. GET — where the site answers, whether it can be renamed now and
// why not, the node's domains it may take; `?name=` — is the name free. POST {act}: `rename` {name} — the answer goes out FIRST, with the
// new address, and the work follows it (`after`): the move takes the old address away and stops the very server that carries this answer;
// `attach` {name}, `detach` — the panel's own functions, a domain only on a dedicated server (809-1).
export const dynamic = "force-dynamic"

const HEADERS = { "Cache-Control": "no-store" }
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: HEADERS })
const own = (req: NextRequest) => {
  const c = callerOf(req.headers)
  return c && "element" in c ? c.element : null
}

export async function GET(req: NextRequest) {
  const id = own(req)
  if (!id) return json({ ok: false, reason: refusal(null).reason }, 401)
  const name = req.nextUrl.searchParams.get("name")
  if (name !== null) return json(renameCheck(id, name.trim().toLowerCase().slice(0, 64)))
  return json({ ok: true, ...domainState(id) })
}

export async function POST(req: NextRequest) {
  const id = own(req)
  if (!id) return json({ ok: false, reason: refusal(null).reason }, 401)
  const body = (await req.json().catch(() => null)) as { act?: unknown; name?: unknown } | null
  const name = typeof body?.name === "string" ? body.name.trim().toLowerCase().slice(0, 253) : ""
  if (body?.act === "rename") {
    const r = renameNow(id, name)
    if (!r.ok) return json(r, 409)
    after(r.follow)
    return json({ ok: true, url: r.url })
  }
  if (body?.act === "attach" || body?.act === "detach") {
    const r = await takeDomain(id, body.act, name)
    return json(r, r.ok ? 200 : 409)
  }
  return json({ ok: false, reason: "bad-act" }, 400)
}
