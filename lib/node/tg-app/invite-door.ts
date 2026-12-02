// A FREE ELEMENT'S INVITATION — THE PULT'S DOOR HALF (node step 894-2; Roma 2922, 2924, 2966). The window (lib/node/tg-app/invite-window.cjs)
// asks for the element's ONE live link `<the node's HTTPS address>/join#<code>` and its QR; «Выпустить новую» makes a new code (the old one
// dies); «Для печати» is a sheet — the big QR, the element's name and one line in English and the node's language — behind a signed link
// that lives an hour (Telegram's downloader has no session), the same HMAC as the bot guide (839). No model; the code is never logged.
import { createHmac, timingSafeEqual } from "node:crypto"
import { encode } from "uqr"
import invites from "@/lib/node/invites.cjs"
import asksTg from "@/lib/node/person-asks-telegram.cjs"
import { elementName } from "@/lib/web4-items/dashboard-rows"
import { SUPPORTED_LANGUAGES } from "@/config/translations/translations.config"

type Lang = "en" | "ru"
type Out = { ok: true; [k: string]: unknown } | { ok: false; reason: string; status: number }
const PRINT_TTL_MS = 60 * 60 * 1000
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/

const WORDS = {
  en: { scan: "Scan with your phone's camera — and this element is yours: you become its admin in Fractera." },
  ru: { scan: "Наведите камеру телефона — и элемент ваш: вы станете его администратором в Fractera." },
} as const

/** The link of a free element — `null` when the node has no HTTPS address of its own (a temporary or local one: no invitation there). */
function linkOf(root: string, id: string, fresh = false): { ok: true; link: string; host: string } | { ok: false; reason: string } {
  const base = asksTg.httpsBase(root) as string | null
  if (!base) return { ok: false, reason: "no-domain" }
  const c = invites.code(root, id, { fresh }) as { ok: boolean; code?: string; reason?: string }
  if (!c.ok || !c.code) return { ok: false, reason: c.reason ?? "not-free" }
  return { ok: true, link: `${base}/join#${c.code}`, host: new URL(base).host }
}

/** The QR as one SVG path in a size×size box (a quiet zone of one cell) — the window draws it with the DOM, never as markup. */
function qrPath(link: string): { size: number; d: string } {
  const m = encode(link, { ecc: "M", border: 1 }) as { size: number; data: boolean[][] }
  let d = ""
  m.data.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x},${y}h1v1h-1z` }))
  return { size: m.size, d }
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const sign = (key: string, id: string, lang: Lang, exp: number) => createHmac("sha256", key).update(`invite-print|${id}|${lang}|${exp}`).digest("hex")

/** POST {action:'invite', id, do: 'state'|'reissue'|'print'} — the architect's own Pult (the main bot's signature proved him). */
export function inviteAction(root: string, id: string, what: unknown, lang: Lang, signKey: string): Out {
  if (!ID.test(id)) return { ok: false, reason: "bad-element", status: 400 }
  if (!invites.isFree(root, id)) return { ok: false, reason: "not-free", status: 409 }
  if (what === "state" || what === "reissue") {
    const l = linkOf(root, id, what === "reissue")
    if (!l.ok) return { ok: false, reason: l.reason, status: 409 }
    if (what === "reissue") console.log(`[node/invites] ${id}: a new invitation — the old link is dead`)
    return { ok: true, name: elementName(id, lang), link: l.link, where: l.host, qr: qrPath(l.link), langs: [...SUPPORTED_LANGUAGES], ...(invites.settings(root, id, [...SUPPORTED_LANGUAGES]) as { lang: string; nodeSub: boolean }) }
  }
  // Roma 2978: the person's language and the node-subscription trial switch, kept with the invitation
  if (what === "set") return { ok: false, reason: "use-setInvite", status: 400 }
  if (what === "print") {
    const exp = Date.now() + PRINT_TTL_MS
    const q = new URLSearchParams({ invitePrint: id, lang, exp: String(exp), sig: sign(signKey, id, lang, exp) })
    return { ok: true, url: `/api/node/tg-app?${q}`, file: `invite-${id}.svg` }
  }
  return { ok: false, reason: "unknown-action", status: 400 }
}

/** POST {action:'invite', id, do:'set', lang?, nodeSub?} */
export function setInvite(root: string, id: string, lang: unknown, nodeSub: unknown): Out {
  if (!ID.test(id)) return { ok: false, reason: "bad-element", status: 400 }
  const r = invites.setSettings(root, id, { ...(typeof lang === "string" ? { lang } : {}), ...(typeof nodeSub === "boolean" ? { nodeSub } : {}) }, [...SUPPORTED_LANGUAGES]) as { ok: boolean; reason?: string; lang?: string; nodeSub?: boolean }
  return r.ok ? { ok: true, lang: r.lang, nodeSub: r.nodeSub } : { ok: false, reason: r.reason ?? "refused", status: 409 }
}

/** GET ?invitePrint=<id>&lang&exp&sig — the print sheet (SVG, A6 proportions), while its signed link lives. */
export function invitePrint(root: string, q: URLSearchParams, signKey: string): { ok: true; svg: string; file: string } | { ok: false; status: number } {
  const id = q.get("invitePrint") ?? ""
  const lang: Lang = q.get("lang") === "ru" ? "ru" : "en"
  const exp = Number(q.get("exp"))
  const sig = q.get("sig") ?? ""
  if (!ID.test(id) || !Number.isFinite(exp) || exp < Date.now() || !/^[0-9a-f]{64}$/.test(sig)) return { ok: false, status: 410 }
  if (!timingSafeEqual(Buffer.from(sign(signKey, id, lang, exp), "hex"), Buffer.from(sig, "hex"))) return { ok: false, status: 403 }
  if (!invites.isFree(root, id)) return { ok: false, status: 409 }
  const l = linkOf(root, id)
  if (!l.ok) return { ok: false, status: 409 }
  const m = encode(l.link, { ecc: "M", border: 0 }) as { size: number; data: boolean[][] }
  const W = 1050, H = 1480, side = 760, x0 = (W - side) / 2, y0 = 300, cell = side / m.size
  let d = ""
  m.data.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${(x0 + x * cell).toFixed(2)},${(y0 + y * cell).toFixed(2)}h${cell.toFixed(2)}v${cell.toFixed(2)}h-${cell.toFixed(2)}z` }))
  const name = esc(elementName(id, lang))
  const lines = lang === "en" ? [WORDS.en.scan] : [WORDS.en.scan, WORDS.ru.scan]
  const text = lines.map((t, i) => `<text x="${W / 2}" y="${1180 + i * 64}" text-anchor="middle" font-size="30" fill="#4a4d55">${esc(t)}</text>`).join("")
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="105mm" height="148mm" font-family="-apple-system, Helvetica, Arial, sans-serif">`
    + `<rect width="${W}" height="${H}" fill="#fff"/>`
    + `<text x="${W / 2}" y="150" text-anchor="middle" font-size="30" font-weight="700" letter-spacing="6" fill="#8a8d94">${lang === "ru" ? "ПРИГЛАШЕНИЕ · АДМИНИСТРАТОР" : "INVITATION · ADMIN"}</text>`
    + `<text x="${W / 2}" y="235" text-anchor="middle" font-size="76" font-weight="800" fill="#15171c">${name}</text>`
    + `<path d="${d}" fill="#15171c"/>`
    + text
    + `<text x="${W / 2}" y="${H - 70}" text-anchor="middle" font-size="26" fill="#8a8d94">${esc(l.host)} · Fractera</text></svg>`
  return { ok: true, svg, file: `invite-${id}.svg` }
}
