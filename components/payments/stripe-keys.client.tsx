"use client"

import { useEffect, useState } from "react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Spinner } from "@/components/ui/spinner"
import { H2, Small } from "@/components/ui/typography"
import type { StripeKeyName, StripeRow, StripeWords } from "./payments.i18n"
import { StripeKeyRow } from "./stripe-key-row.client"

// «ПЛАТЕЖИ → WEB2» (530-1): ключи Stripe элемента Stripe. Состояние (какие заданы, режим) спрашивается у двери `/api/node/stripe` при
// открытии; «Сохранить» шлёт все заполненные поля, дверь проверяет их у Stripe и пишет в `.env.local` элемента. Значения на страницу не
// возвращаются никогда — поля после сохранения пустые. Опроса нет.
// 869 (the owner, 2026-11-28, Telegram 1870/1873): the architect panel's own style (.interface-design/system.md — the «Сервер» page):
// three parts 48 px apart, each a subheading, one muted line and a bordered accordion card, nothing open until the person opens it.
// The mode first — what test and live are and how the switch happens; then a row per key, green when set; then how it works. A saved
// key works at once: the element reads its .env.local live (lib/live-env.mjs of the element, 869).

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ""
const NAMES: StripeKeyName[] = ["STRIPE_SECRET_KEY", "STRIPE_PUBLISHABLE_KEY", "STRIPE_WEBHOOK_SECRET", "STRIPE_AGENT_API_KEY"]
const FIELD: Record<StripeKeyName, "secretKey" | "publishableKey" | "webhookSecret" | "agentKey"> = {
  STRIPE_SECRET_KEY: "secretKey",
  STRIPE_PUBLISHABLE_KEY: "publishableKey",
  STRIPE_WEBHOOK_SECRET: "webhookSecret",
  STRIPE_AGENT_API_KEY: "agentKey",
}
const EMPTY: Record<StripeKeyName, string> = { STRIPE_SECRET_KEY: "", STRIPE_PUBLISHABLE_KEY: "", STRIPE_WEBHOOK_SECRET: "", STRIPE_AGENT_API_KEY: "" }
const TAG = "rounded-md border px-1.5 text-[length:var(--fs-small)]"
type State = { set: StripeKeyName[]; mode: "test" | "live" | null }

function Part({ id, title, line, aside, children }: { id: string; title: string; line: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3" data-block={`stripe-part-${id}`}>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2"><H2 variant="ui">{title}</H2>{aside}</div>
        <Small className="text-muted-foreground">{line}</Small>
      </div>
      {children}
    </div>
  )
}

function Rows({ id, rows }: { id: string; rows: StripeRow[] }) {
  return (
    <Accordion type="single" collapsible className="rounded-lg border border-border bg-card" data-block={`stripe-rows-${id}`}>
      {rows.map((r, i) => (
        <AccordionItem key={r.title} value={String(i)} data-block={`stripe-rows-${id}-${i}`}>
          <AccordionTrigger className="px-4 py-3 hover:no-underline">{r.title}</AccordionTrigger>
          <AccordionContent className="px-4"><Small className="text-foreground">{r.text}</Small></AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

export function StripeKeys({ target, words }: { target: string; words: StripeWords }) {
  const [state, setState] = useState<State | "loading" | "failed">("loading")
  const [values, setValues] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    fetch(`${BASE}/api/node/stripe?target=${encodeURIComponent(target)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { ok?: boolean } & Partial<State>) => setState(j.ok ? { set: j.set ?? [], mode: j.mode ?? null } : "failed"))
      .catch(() => setState("failed"))
  }, [target])

  async function save() {
    setBusy(true)
    setNote(null)
    try {
      const body: Record<string, string> = { target }
      for (const n of NAMES) body[FIELD[n]] = values[n]
      const r = await fetch(`${BASE}/api/node/stripe`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      const j = (await r.json().catch(() => null)) as ({ ok?: boolean; error?: string; mcp?: "on" | "off" | "failed" | "no-script" } & Partial<State>) | null
      if (j?.ok) {
        setState({ set: j.set ?? [], mode: j.mode ?? null })
        setValues(EMPTY)
        const mcp = j.mcp === "on" ? ` ${words.mcpOn}` : j.mcp === "no-script" ? ` ${words.mcpNoScript}` : j.mcp === "failed" ? ` ${words.mcpFailed}` : ""
        setNote({ ok: j.mcp !== "failed" && j.mcp !== "no-script", text: words.saved + mcp })
      } else setNote({ ok: false, text: `${words.failed} ${words.errors[j?.error ?? ""] ?? j?.error ?? r.status}` })
    } catch {
      setNote({ ok: false, text: words.failed })
    }
    setBusy(false)
  }

  const ready = state !== "loading" && state !== "failed"
  const mode = ready ? state.mode : null
  const modeTag = ready ? (
    <span className={`${TAG} ${mode === "live" ? "border-success/50 text-success" : mode === "test" ? "border-warning/50 text-warning" : "border-border text-muted-foreground"}`} data-stripe-mode={mode ?? "none"}>
      {words.modeNow[mode ?? "none"]}
    </span>
  ) : null
  const filled = NAMES.some((n) => values[n].trim())

  return (
    <div className="flex flex-col gap-12" data-block="stripe-keys" data-stripe-keys={target}>
      <Part id="mode" title={words.modeTitle} line={words.modeLine} aside={modeTag}>
        <Rows id="mode" rows={[words.modeRows.test, words.modeRows.live, words.modeRows.switch]} />
      </Part>
      <Part id="keys" title={words.keysTitle} line={words.keysLine}>
        {state === "loading" ? (
          <Small className="inline-flex items-center gap-2 text-muted-foreground"><Spinner /> {words.loading}</Small>
        ) : state === "failed" ? (
          <Small className="text-destructive" role="alert">{words.loadFailed}</Small>
        ) : null}
        <Accordion type="single" collapsible className="rounded-lg border border-border bg-card" data-block="stripe-keys-rows">
          {NAMES.map((n) => (
            <StripeKeyRow
              key={n}
              name={n}
              words={words.keys[n]}
              set={ready && state.set.includes(n)}
              value={values[n]}
              onValue={(v) => setValues((x) => ({ ...x, [n]: v }))}
              onSave={save}
              busy={busy}
              canSave={filled}
              isSet={words.isSet}
              notSet={words.notSet}
              open={words.openInStripe}
              save={words.save}
              saving={words.saving}
            />
          ))}
        </Accordion>
        {note ? <Small className={note.ok ? "text-success" : "text-destructive"} role={note.ok ? "status" : "alert"} data-stripe-note={note.ok ? "ok" : "failed"}>{note.text}</Small> : null}
      </Part>
      <Part id="how" title={words.howTitle} line={words.howLine}>
        <Rows id="how" rows={words.how} />
      </Part>
    </div>
  )
}
