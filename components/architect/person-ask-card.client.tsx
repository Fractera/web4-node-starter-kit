"use client"
// @local — the card of the core panel's action request (761-16c, variant C): what one request shows inside the beacon's Popover

import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import { ChevronLeft, ChevronRight, Copy } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import type { PersonAskUi } from "./person-ask.i18n"
import { PersonAskSecret } from "./person-ask-secret.client"
import { PersonAskAdmin } from "./person-ask-admin.client"
import { PersonAskReport } from "./person-ask-report.client"
import { VoiceTextarea } from "@/components/form/voice-textarea.client"
import { PersonAskFiles, type AskFile } from "./person-ask-files.client"
import type { AppDialogUi } from "@/components/dialog/app-dialog.i18n"
import { useNodePlace } from "@/components/node-state/use-node-place.client"
import signIn from "@/lib/auth/sign-in-link.cjs"

export type AskSecret = { kind: "env" | "openai" | "github" | "server-root" | "element-admin" | "bot-factory"; name?: string; where?: string | null; host?: string; port?: number; element?: string; elementName?: string; role?: string; label?: string }
export type Ask = { id: string; text: string; href: string | null; why: string | null; hint?: string | null; copy?: string | null; byName?: string | null; secret?: AskSecret | null; signin?: "architect" | null; action?: "autostart" | null; report?: string | null; claimedAt?: string | null; again?: string | null; answer?: boolean; reply?: string | null; zone?: boolean; files?: AskFile[]
  // 945 (Roma 239): the checklist of linked steps this card is a step of, and how many of its asker's cards wait behind it
  checklist?: { title: string; step: number; of: number; steps: { text: string; done: boolean }[] } | null; more?: number
  // 944-7: a question of Claude Code standing in an agent's terminal — its options are the buttons
  options?: string[] | null }

type Props = {
  ask: Ask
  index: number
  total: number
  ui: PersonAskUi
  lang: string
  dialogUi: AppDialogUi
  busy: boolean
  url: string
  onStep: (delta: number) => void
  onCollapse: () => void
  onDone: (a: Ask, reply?: string) => void
  /** 940-2 (Roma 119/121): the card leaves at once, its asker is told */
  onCancel: (a: Ask) => void
  onSaved: (a: Ask) => void
  onHold: (id: string | null) => void
  /** 944-7: the person's option — the node presses it in the agent's terminal, checked on its screen */
  onOption: (a: Ask, n: number) => void
}

// The card is the one thing the person came for: the request's words lead (medium, foreground), the by-line and the reason are muted,
// the hint carries the warning stripe — the only orange inside the card besides the «!», so the colour keeps its meaning.
export function PersonAskCard({ ask, index, total, ui, lang, dialogUi, busy, url, onStep, onCollapse, onDone, onCancel, onSaved, onHold, onOption }: Props) {
  // 781-5: a request whose button does the act — the core turns the autostart on, and only then the request closes (it wakes the agent)
  const [acting, setActing] = useState(false)
  // 901-2 (Roma 3082): an answer card — the person's text, dictated or typed, goes with the press; the last answer stands in the field
  // 902-2: the zone card starts with this browser's zone — the person checks it and sends
  const [reply, setReply] = useState(ask.reply ?? (ask.zone && typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "" : ""))
  // 901-5: the files attached to the answer — a photo or a document alone answers too
  const [files, setFiles] = useState<AskFile[]>(ask.files ?? [])
  const act = async () => {
    setActing(true)
    try {
      const r = await fetch("/api/node/autostart", { method: "POST", credentials: "include" })
      const d = (await r.json().catch(() => null)) as { ok?: boolean; reason?: string; missing?: string[] } | null
      if (!r.ok || !d?.ok) throw new Error(`${d?.reason ?? r.status}${d?.missing?.length ? ` — ${d.missing.join(", ")}` : ""}`)
      toast.success(ui.autostartOn)
      onDone(ask)
    } catch (e) {
      toast.error(ui.secretFailed.replace("{reason}", e instanceof Error ? e.message : String(e)))
    } finally {
      setActing(false)
    }
  }
  const copy = () => {
    void navigator.clipboard.writeText(ask.copy ?? "").then(() => toast.success(ui.copied), () => toast.error(ui.failed))
  }
  // 777 (the owner, 2026-11-17: «кнопка открыть она должна иметь специальных хвост … решено на уровне статической функцией»): a sign-in
  // request's «Открыть» is built here by the node's one builder — the sign-in form with the way back to this same panel page on the
  // node's own domain (without a domain — here); the agent gave no address at all.
  const place = useNodePlace()
  const href = ask.signin === "architect"
    ? (place?.signIn && typeof window !== "undefined"
      ? signIn.architectSignIn(place.signIn, `${window.location.pathname}${window.location.search}`, window.location.origin)
      : null)
    : ask.href
  return (
    <div className="flex flex-col gap-3" data-block="person-ask-card" data-person-ask={ask.id}>
      <div className="flex items-center gap-2" data-block="person-ask-head">
        <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-warning text-sm font-bold text-warning">!</span>
        <span className="flex-1 text-sm font-semibold">{ui.title}</span>
        {total > 1 && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums" data-block="person-ask-counter" data-person-ask-counter>
            <Button type="button" variant="ghost" size="icon-xs" aria-label={ui.prev} onClick={() => onStep(-1)}><ChevronLeft data-icon aria-hidden /></Button>
            {ui.counter.replace("{i}", String(index + 1)).replace("{n}", String(total))}
            <Button type="button" variant="ghost" size="icon-xs" aria-label={ui.next} onClick={() => onStep(1)}><ChevronRight data-icon aria-hidden /></Button>
          </span>
        )}
      </div>
      {/* 945 (Roma 239, the mock he accepted 245): ✅ done, 🔴 not yet, the current step in bold — one card at a time */}
      {ask.checklist && (
        <div className="flex flex-col gap-1 rounded-md bg-muted px-3 py-2 text-sm" data-block="person-ask-checklist" data-person-ask-checklist>
          <span className="text-xs font-medium text-muted-foreground">📋 {ask.checklist.title} · {ui.stepOf.replace("{n}", String(ask.checklist.step)).replace("{of}", String(ask.checklist.of))}</span>
          <ol className="flex flex-col gap-0.5" data-block="person-ask-checklist-steps">
            {ask.checklist.steps.map((s, i) => (
              <li key={i} data-block="person-ask-checklist-step" className={i + 1 === ask.checklist?.step ? "font-semibold text-foreground" : "text-foreground"}>{s.done ? "✅" : "🔴"} {i + 1}. {s.text}</li>
            ))}
          </ol>
        </div>
      )}
      <div className="flex flex-col gap-1.5 text-sm" data-block="person-ask-body">
        {ask.byName && <span className="text-xs text-muted-foreground" data-person-ask-by>{ui.from.replace("{name}", ask.byName)}</span>}
        <span className="font-medium text-foreground text-pretty">{ask.text}</span>
        {ask.why && <span className="text-muted-foreground text-pretty">{ask.why}</span>}
        {ask.hint && <span className="border-l-2 border-warning pl-2 text-muted-foreground text-pretty" data-person-ask-hint>{ui.hint} {ask.hint}</span>}
        {ask.again && <span className="text-destructive text-pretty" data-person-ask-again>{ui.againWas}: {ask.again}</span>}
        {ask.claimedAt && !ask.again && <span className="text-muted-foreground text-pretty" data-person-ask-claimed>{ui.claimedNote.replace("{who}", ask.byName ?? ui.mainName)}</span>}
        {ask.copy && (
          <span className="flex flex-col gap-1" data-block="person-ask-copy" data-person-ask-copy>
            <code className="select-all break-all rounded-sm bg-muted px-2 py-1 font-mono text-xs text-foreground">{ask.copy}</code>
            <Button type="button" variant="outline" size="xs" className="self-start" onClick={copy}><Copy data-icon aria-hidden />{ui.copy}</Button>
          </span>
        )}
      </div>
      {ask.answer && (
        <div className="flex flex-col gap-2" data-block="person-ask-answer" data-person-ask-answer>
          <VoiceTextarea title={ui.answerTitle} hint={ui.answerHint} value={reply} onChange={setReply} lang={lang} rows={4} disabled={busy} />
          {!ask.zone && <PersonAskFiles id={ask.id} url={url} files={files} ui={ui} disabled={busy} onChange={setFiles} />}
        </div>
      )}
      {/* 768: a secret is typed here and «Сохранить» closes the request — no «Готово» without it */}
      {/* 778-3: a newborn element's admin — e-mail, password and «Пропустить» */}
      {ask.secret && (ask.secret.kind === "element-admin"
        ? <PersonAskAdmin ask={ask} ui={ui} url={url} onSaved={onSaved} />
        : <PersonAskSecret ask={ask} ui={ui} url={url} onSaved={onSaved} />)}
      <div className="flex flex-wrap items-center justify-end gap-2" data-block="person-ask-actions">
        <Button type="button" variant="ghost" size="sm" className="mr-auto text-muted-foreground" disabled={busy} onClick={() => onCancel(ask)} data-person-ask-cancel>{ui.cancel}</Button>
        {ask.more ? <span className="basis-full order-last text-xs text-muted-foreground" data-person-ask-more>{ui.moreAfter.replace("{n}", String(ask.more))}</span> : null}
        <Button type="button" variant="ghost" size="sm" onClick={onCollapse}>{ui.collapse}</Button>
        {href && (
          href.startsWith("/")
            ? <Link href={href} className={buttonVariants({ variant: "outline", size: "sm" })}>{ui.open}</Link>
            : <a href={href} target={ask.signin ? undefined : "_blank"} rel="noreferrer" className={buttonVariants({ variant: "outline", size: "sm" })} data-person-ask-open={ask.signin ? "signin" : undefined}>{ui.open}</a>
        )}
        {ask.action === "autostart" && <Button type="button" size="sm" disabled={busy || acting} onClick={() => { void act() }} data-person-ask-action="autostart">{acting ? ui.secretChecking : ui.autostart}</Button>}
        {/* 877-3: a creator report closes by «Отправить» / «Не отправлять» in its modal — no «Готово» */}
        {ask.report && <PersonAskReport ask={ask} ui={ui} dialogUi={dialogUi} lang={lang} onSaved={onSaved} onHold={onHold} />}
        {/* 893-7 (Roma 2860): only a checked success closes a card — the press claims it, the asker checks («Проверяю…») */}
        {ask.options?.map((o, i) => <Button key={i} type="button" size="sm" variant={i ? "outline" : "default"} disabled={busy} onClick={() => onOption(ask, i)} data-person-ask-option={i}>{o}</Button>)}
        {!ask.secret && !ask.action && !ask.report && !ask.options?.length && <Button type="button" size="sm" disabled={busy || (ask.answer === true && !reply.trim() && files.length === 0)} onClick={() => onDone(ask, ask.answer ? reply.trim() : undefined)} data-person-ask-done>{ask.claimedAt ? ui.checking : ask.answer ? ui.answerSend : ui.done}</Button>}
      </div>
    </div>
  )
}
