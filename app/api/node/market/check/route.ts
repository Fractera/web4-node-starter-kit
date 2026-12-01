// @api the payer's Telegram button checks a marketplace payment once
// @local — a door's own plain page opened from a Telegram URL button on the phone (the 768-4 secret-entry pattern); no other door shows it
import { NextRequest, NextResponse } from "next/server"

import asks from "@/lib/node/person-asks.cjs"
import asksTg from "@/lib/node/person-asks-telegram.cjs"
import { panelOf, payerDone, readOrders } from "@/lib/web4-items/market-purchase.mjs"

// «Я ОПЛАТИЛ — ПРОВЕРИТЬ» (core step 881-6). Round 2 on aifa.dev, 2026-12-01: «В Telegram была одна кнопка «Готово», и она ничего не
// сделала». The payer's window goes to Telegram with two URL buttons; this door is the second one. A URL button needs no bot update, so
// it works while an agent session reads the bot. The phone opens it with no session: the lock is the one-time token of ONE open payer's
// window (only its sha256 is kept, it dies with the window or after a day). The door asks the store itself (`payerDone`, no model):
// paid → the window closes, Telegram hears «Оплата получена», the install starts; not yet → a NEW Telegram message «оплаты пока нет, ссылка
// действует до HH:MM» — a press never changes nothing visible. Nothing here moves money or reads a key; a leaked token can only ask.
export const dynamic = "force-dynamic"

const ROOT = process.cwd()
const TOKEN = /^[A-Za-z0-9_-]{16,64}$/
const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer", "Content-Type": "text/html; charset=utf-8" }

const WORDS = {
  en: {
    title: "Payment check", paid: "Payment received", paidLead: "The starter is being installed in the project by itself. Its progress is in «Купленные» of the marketplace and in the panel.",
    notYet: "No payment yet", notYetLead: "The store has not seen the payment for this order. If you paid, wait a minute and press the button in Telegram again. The payment link works until {until} UTC.",
    gone: "This check is no longer valid", goneLead: "The payment window is closed — the order is paid or replaced — or a day has passed.",
    pay: "Pay", panel: "Open the project panel",
  },
  ru: {
    title: "Проверка оплаты", paid: "Оплата получена", paidLead: "Стартер сам ставится в проект. Ход установки — в «Купленных» маркетплейса и в панели.",
    notYet: "Оплаты пока нет", notYetLead: "Магазин ещё не видит оплату этого заказа. Если вы оплатили — подождите минуту и нажмите кнопку в Telegram ещё раз. Ссылка на оплату действует до {until} UTC.",
    gone: "Эта проверка больше не действует", goneLead: "Окно оплаты закрыто — заказ оплачен или заменён новым — или прошли сутки.",
    pay: "Оплатить", panel: "Открыть панель проекта",
  },
}
type Words = (typeof WORDS)["en"]
type PayerAsk = { id: string; text: string; href: string | null; by?: string; market?: string; tg?: { via: string; sent: number } | null }

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const langOf = (req: NextRequest): "en" | "ru" => (req.nextUrl.searchParams.get("lang") === "ru" ? "ru" : "en")

function page(w: Words, lang: string, head: string, lead: string, link: { href: string; text: string } | null): string {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${esc(w.title)}</title>
<style>
:root{color-scheme:light dark;--bg:#fff;--fg:#111;--hint:#6b7280;--btn:#2481cc;--btnfg:#fff}
@media (prefers-color-scheme:dark){:root{--bg:#17212b;--fg:#f5f5f5;--hint:#8b9aa7}}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 -apple-system,system-ui,sans-serif}
main{max-width:420px;margin:0 auto;padding:32px 20px}
h1{font-size:22px;margin:0 0 8px}
p{color:var(--hint);margin:0 0 24px}
a{display:block;text-align:center;padding:12px 16px;border-radius:10px;background:var(--btn);color:var(--btnfg);text-decoration:none;font-weight:600}
</style></head><body data-block="market-check"><main data-block="market-check-main"><h1>${esc(head)}</h1><p>${esc(lead)}</p>${link ? `<a href="${esc(link.href)}">${esc(link.text)}</a>` : ""}</main></body></html>`
}

const answer = (html: string, status = 200) => new NextResponse(html, { status, headers: HEADERS })

export async function GET(req: NextRequest) {
  const lang = langOf(req)
  const w = WORDS[lang]
  const panel = panelOf(ROOT, lang)
  const goneLink = panel ? { href: panel, text: w.panel } : null
  const token = req.nextUrl.searchParams.get("t") ?? ""
  const ask = (TOKEN.test(token) ? asks.byCheckToken(ROOT, token) : null) as PayerAsk | null
  if (!ask?.market) return answer(page(w, lang, w.gone, w.goneLead, goneLink), 410)
  const r = await payerDone(ROOT, { market: ask.market })
  if (r.paid) {
    // the payment seen first here closed the window and told Telegram (`settlePaid`); one seen before — the window closes now
    const done = asks.done(ROOT, ask.id)
    if (done) await asksTg.closed(ROOT, done, "paid").catch(() => null)
    console.log(`[node/market-check] ${ask.id} order ${ask.market} paid · installing ${r.started?.join(", ") || "nothing"} · no agent woken`)
    return answer(page(w, lang, w.paid, w.paidLead, goneLink))
  }
  const until = String(readOrders(ROOT).find((o: { order?: string }) => o.order === ask.market)?.expiresAt ?? "").slice(11, 16) || "—"
  const tg = await asksTg.note(ROOT, ask, "notPaidYet", { until }).catch((e: unknown) => String(e))
  console.log(`[node/market-check] ${ask.id} order ${ask.market} not paid yet (${r.reason}) · telegram: ${tg}`)
  return answer(page(w, lang, w.notYet, w.notYetLead.replace("{until}", until), ask.href ? { href: ask.href, text: w.pay } : null))
}
