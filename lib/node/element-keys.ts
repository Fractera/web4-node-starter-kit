import "server-only"
// AN ELEMENT'S KEYS, ENTERED FROM ITS TELEGRAM MINI APP (node step 927-1). Roma, 2026-12-07, Telegram 4483: «У нас на ядре сделаны формы
// ввода чтобы вводить например ключи опен аи а вот в елемента такого нет и ввод ключа только через сайт. Нужно сделать»; the shape said
// back in 4484, «делай» 4489.
// 🔒 THE LIST — WHAT THE ELEMENT DECLARES, never what it asks at run time: the third-party keys of its `.env.example` under
// `# kind: foreign` (the same declaration the installer reads, scripts/services-install.mjs parseExample); the comment right above a
// variable is «what for», a line `# where: https://…` is «where to take it». THE STATE — its `.env.local`: set or not, and for a long
// value its last four characters; a value never leaves this file.
// 🔒 «Ввести» puts (or reuses) the element's OWN key card and gives a one-time address of the core's form (`/api/node/secret-entry`,
// 768-4) — the same road as `ask-person --secret` (893-9): the key never passes the element's code, a chat or an agent. A name the
// element did not declare, a node key or a Stripe key is refused here (negative control of 927).
import asks from "@/lib/node/person-asks.cjs"
import asksTg from "@/lib/node/person-asks-telegram.cjs"
import secrets from "@/lib/node/person-secrets.cjs"
import webapp from "@/lib/node/telegram-webapp.cjs"
import { listVars, readVar } from "@/lib/env-file"
import { type Ask } from "@/lib/node/person-secret-save"

const ROOT = process.cwd()

export type ElementKey = { name: string; help: string; where: string | null; set: boolean; tail: string | null; core: boolean; stripe: boolean }

const WHERE = /(?:^|\s)where:\s*(https:\/\/\S+)/i

/** The third-party keys this element declares, with their state. Unknown element or no example — an empty list. */
export function elementKeys(id: string): ElementKey[] {
  return listVars(id)
    .filter((v) => v.group === "foreign")
    .map((v) => {
      const value = readVar(id, v.name)
      const where = WHERE.exec(v.help)?.[1] ?? null
      const help = v.help.replace(WHERE, " ").replace(/\s+/g, " ").trim()
      // the OpenAI key is taken from the core first (CLAUDE.md §2): an empty element key is served by the node's own
      const core = v.name === "OPENAI_API_KEY" && !value && Boolean(readVar("core", "OPENAI_API_KEY") || process.env.OPENAI_API_KEY)
      return { name: v.name, help, where, set: value !== "", tail: (secrets.tail(value) as string | null) ?? null, core, stripe: v.name.startsWith("STRIPE_") }
    })
}

const WORDS = {
  ru: { text: "Введите ключ {name} для «{who}»", openai: "Введите ключ OpenAI для «{who}» — его собственные запросы к OpenAI" },
  en: { text: "Type the key {name} for «{who}»", openai: "Type the OpenAI key of «{who}» — its own calls to OpenAI" },
}

type Out = { status: number; body: Record<string, unknown> }
const no = (reason: string, status = 400): Out => ({ status, body: { ok: false, reason } })

/** «Ввести» of the element's Mini App: the element's own key card for a DECLARED name (an open one is reused) and a fresh one-time
 *  address of the core's form. `who` — the element's name for the person. */
export function keyEntry(element: string, name: string, lang: "ru" | "en", who: string): Out {
  const key = elementKeys(element).find((k) => k.name === name)
  if (!key) return no("not-declared")
  if (key.stripe) return no("own-screen-stripe", 409)
  const openai = name === "OPENAI_API_KEY"
  if (!openai && secrets.nameRefusal(name)) return no(String(secrets.nameRefusal(name)))
  const base = (asksTg as { httpsBase: (root: string) => string | null }).httpsBase(ROOT)
  if (!base) return no("no-https", 409)
  const mine = (asks.open(ROOT) as Ask[]).find((a) => a.by === element && (openai ? a.secret?.kind === "openai" && a.secret.element === element : a.secret?.kind === "env" && a.secret.name === name && !a.secret.for))
  let ask = mine ?? null
  if (!ask) {
    const w = WORDS[lang]
    const text = (openai ? w.openai : w.text).replace("{name}", name).replace("{who}", who)
    ask = asks.add(ROOT, { text, by: element, secret: openai ? { kind: "openai", element } : { kind: "env", name, ...(key.where ? { where: key.where } : {}) } }) as Ask
  }
  const { token, entry } = webapp.issue() as { token: string; entry: unknown }
  if (!asks.setEntry(ROOT, ask.id, entry)) return no("gone", 410)
  console.log(`[node/my-keys] ${element} «Ввести» ${name} → card ${ask.id}${mine ? " (reused)" : ""}`)
  return { status: 200, body: { ok: true, id: ask.id, url: `${base}/api/node/secret-entry?t=${token}&lang=${lang}` } }
}
