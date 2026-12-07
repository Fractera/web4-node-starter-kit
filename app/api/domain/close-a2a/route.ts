// @api close the A2A door of every name in the node's tunnel
import { NextRequest, NextResponse } from "next/server"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { requireRoles } from "@/lib/auth/require-roles"
import { isTemporaryPublicAddress } from "@/lib/auth/temporary-address"
import { accountOfZone, CLOSED_A2A_PATH, getIngress, listZones, setIngress } from "@/lib/domain/cloudflare"
import { envValue } from "@/lib/web4-items/element-delete"

// THE A2A DOOR CLOSED IN THE TUNNEL (node step 924; Roma, Telegram 4430, 4432, 2026-12-07: «в Telegram начинает сыпаться сотни подобных
// сообщений … просто пока блокирую доступ и всё молча потом вернёмся»). POST re-writes the named tunnel's rules through `setIngress`,
// which puts a twin «/api/a2a… → 404» before every name: such a request from the internet never reaches this computer — no process,
// no journal, no Telegram. Every later `setIngress` keeps the twins by itself; this door applies them to a tunnel written before 924.
// The names themselves are not changed. The architect only; the Cloudflare key stays inside this process.

export const dynamic = "force-dynamic"

const ROLES = ["architect"] as const
const noStore = { headers: { "Cache-Control": "no-store" } }
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status, ...noStore })

export async function POST(req: NextRequest) {
  if (isTemporaryPublicAddress(req)) return fail("temporary-address", 403)
  const denied = await requireRoles(req, ROLES)
  if (denied) return denied
  let domain: { zone?: string; tunnelId?: string } | null = null
  try { domain = JSON.parse(readFileSync(join(process.cwd(), "logs", "domain.json"), "utf8")) } catch { /* no own domain */ }
  if (!domain?.zone || !domain.tunnelId) return NextResponse.json({ ok: true, closed: 0, reason: "no-tunnel" }, noStore)
  const key = envValue("CLOUDFLARE_API_TOKEN")
  if (!key) return fail("no-cloudflare-key", 409)
  const zones = await listZones(key)
  const zone = zones.ok ? zones.result.find((z) => z.name === domain.zone) : null
  const account = zone ? await accountOfZone(key, zone.id) : null
  if (!account?.ok) return fail("cloudflare-unreachable", 502)
  const rules = await getIngress(key, account.result, domain.tunnelId)
  if (!rules.ok) return fail(`tunnel-rules: ${rules.reason}`, 502)
  const put = await setIngress(key, account.result, domain.tunnelId, rules.result)
  if (!put.ok) return fail(`tunnel-refused: ${put.reason}`, 502)
  console.log(`[domain/close-a2a] ${rules.result.length} name(s): ${CLOSED_A2A_PATH} → 404 in the tunnel`)
  return NextResponse.json({ ok: true, closed: rules.result.length, names: rules.result.map((r) => r.hostname) }, noStore)
}
