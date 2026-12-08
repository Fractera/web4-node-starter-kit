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

export type ElementKey = { name: string; help: string; where: string | null; set: boolean; tail: string | null; stripe: boolean }

const WHERE = /(?:^|\s)where:\s*(https:\/\/\S+)/i

/** The third-party keys this element declares, with their state. Unknown element or no example — an empty list. */
export function elementKeys(id: string): ElementKey[] {
  return listVars(id)
    .filter((v) => v.group === "foreign")
    .map((v) => {
      const value = readVar(id, v.name)
      const where = WHERE.exec(v.help)?.[1] ?? null
      const help = v.help.replace(WHERE, " ").replace(/\s+/g, " ").trim()
      // 929 (the re-check Roma asked for, 4550): the state is the ELEMENT's own file, nothing else — its translations read only its own
      // key (the template's lib/openai-key.ts); «the node's key» here would promise a translation that answers «no key»
      return { name: v.name, help, where, set: value !== "", tail: (secrets.tail(value) as string | null) ?? null, stripe: v.name.startsWith("STRIPE_") }
    })
}

const WORDS = {
  ru: { text: "Введите ключ {name} для «{who}»", openai: "Введите ключ OpenAI для «{who}» — его собственные запросы к OpenAI", github: "Введите свой ключ GitHub для «{who}» — только для его репозитория" },
  en: { text: "Type the key {name} for «{who}»", openai: "Type the OpenAI key of «{who}» — its own calls to OpenAI", github: "Type the own GitHub key of «{who}» — for its repository only" },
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
    ask = asks.add(ROOT, { text, by: element, quiet: true, secret: openai ? { kind: "openai", element } : { kind: "env", name, ...(key.where ? { where: key.where } : {}) } }) as Ask
  }
  const { token, entry } = webapp.issue() as { token: string; entry: unknown }
  if (!asks.setEntry(ROOT, ask.id, entry)) return no("gone", 410)
  console.log(`[node/my-keys] ${element} «Ввести» ${name} → card ${ask.id}${mine ? " (reused)" : ""}`)
  return { status: 200, body: { ok: true, id: ask.id, url: `${base}/api/node/secret-entry?t=${token}&lang=${lang}` } }
}

/** 938-5 (Roma 4872, mocks approved on card 7684a62f: «Это то что нужно»): «Свой ключ элемента» of the Mini App's GitHub screen — the
 *  element's OWN GitHub key, never the node's: a quiet request of the kind github naming this element and a fresh one-time address of
 *  the core's form; GitHub checks the key there before it is written (lib/node/github-key-verdict.cjs, saveElementToken). */
export function githubKeyEntry(element: string, lang: "ru" | "en", who: string): Out {
  const base = (asksTg as { httpsBase: (root: string) => string | null }).httpsBase(ROOT)
  if (!base) return no("no-https", 409)
  const mine = (asks.open(ROOT) as Ask[]).find((a) => a.by === element && a.secret?.kind === "github" && a.secret.element === element)
  let ask = mine ?? null
  if (!ask) {
    const secret = secrets.describe({ kind: "github", element }, element)
    ask = asks.add(ROOT, { text: WORDS[lang].github.replace("{who}", who), by: element, quiet: true, secret }) as Ask
  }
  const { token, entry } = webapp.issue() as { token: string; entry: unknown }
  if (!asks.setEntry(ROOT, ask.id, entry)) return no("gone", 410)
  console.log(`[node/my-build] ${element} «Ввести» its own GitHub key → card ${ask.id}${mine ? " (reused)" : ""}`)
  return { status: 200, body: { ok: true, id: ask.id, url: `${base}/api/node/secret-entry?t=${token}&lang=${lang}` } }
}
