"use client"
// @local — the creator report inside the core panel's action request (877-3, 878-1): «Открыть отчёт» → the one modal → «Отправить» / «Не отправлять»; after «Отправить» the same modal shows the creator server's answer

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { CircleAlert, CircleCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { AppDialog } from "@/components/dialog/app-dialog.client"
import type { AppDialogUi } from "@/components/dialog/app-dialog.i18n"
import type { PersonAskUi } from "./person-ask.i18n"
import type { Ask } from "./person-ask-card.client"

// read — the text; sending — the door is asked; received — the creator's server answered 202; failed — no answer, the report waits in the
// node's queue («Повторить»); refused — the creator's server said no, or the report is gone (the request is closed by the door)
type Phase = "read" | "sending" | "received" | "failed" | "refused"
const CLOSE_AFTER_MS = 3000

type Props = { ask: Ask; ui: PersonAskUi; dialogUi: AppDialogUi; lang: string; onSaved: (a: Ask) => void; onHold: (id: string | null) => void }

// Roma 2316: «кнопку открыть которая покажет модельное окно с полным текстом сообщений и кнопкой отправить … кнопка отменить отправку».
// Roma 2363: «индикатор загрузки ожидания ответа затем подтверждение сервер создателя получил ваше обращение спасибо за обращение окно
// закрывается». The text is exactly what Fractera's developer will read (the human part first); nothing leaves before «Отправить».
export function PersonAskReport({ ask, ui, dialogUi, lang, onSaved, onHold }: Props) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState<string | null>(null)
  // 908-3 (Roma 3440): the human layer leads the window; the full report by the standard follows, scrolled by the dialog's body
  const [human, setHuman] = useState<string | null>(null)
  const [phase, setPhase] = useState<Phase>("read")
  const [reason, setReason] = useState("")
  const [dropping, setDropping] = useState(false)
  const timer = useRef<number | null>(null)

  // while the modal is open the window's list stands still: a refresh or a fresh request never pulls it out from under the person
  useEffect(() => { onHold(open ? ask.id : null) }, [open, ask.id, onHold])
  useEffect(() => () => { onHold(null); if (timer.current) window.clearTimeout(timer.current) }, [onHold])

  const finish = () => {
    if (timer.current) window.clearTimeout(timer.current)
    setOpen(false)
    onSaved(ask)
  }
  const show = async () => {
    setPhase("read")
    setReason("")
    setOpen(true)
    if (text) return
    const r = await fetch(`/api/node/creator-report?name=${encodeURIComponent(ask.report ?? "")}&lang=${lang}`, { cache: "no-store", credentials: "include" }).catch(() => null)
    const d = r ? ((await r.json().catch(() => null)) as { ok?: boolean; text?: string; human?: string; reason?: string } | null) : null
    setHuman(d?.ok && d.human ? d.human : null)
    setText(d?.ok && d.text ? d.text : ui.report.failed.replace("{reason}", d?.reason ?? (r ? String(r.status) : "—")))
  }
  const post = async (action: "send" | "drop") => {
    const r = await fetch("/api/node/creator-report", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: ask.report, action, ask: ask.id }) })
    const d = (await r.json().catch(() => null)) as { ok?: boolean; reason?: string; closed?: boolean } | null
    return { ok: r.ok && d?.ok === true, closed: d?.closed === true, reason: d?.reason ?? String(r.status) }
  }
  const send = async () => {
    setPhase("sending")
    try {
      const out = await post("send")
      if (out.ok) {
        setPhase("received")
        timer.current = window.setTimeout(finish, CLOSE_AFTER_MS)
        return
      }
      setReason(out.reason)
      setPhase(out.closed ? "refused" : "failed")
    } catch (e) {
      setReason(e instanceof Error ? e.message : String(e))
      setPhase("failed")
    }
  }
  const drop = async () => {
    setDropping(true)
    try {
      const out = await post("drop")
      if (!out.ok && !out.closed) throw new Error(out.reason)
      if (out.ok) toast.success(ui.report.dropped)
      finish()
    } catch (e) {
      toast.error(ui.report.failed.replace("{reason}", e instanceof Error ? e.message : String(e)))
    } finally {
      setDropping(false)
    }
  }
  const onOpenChange = (v: boolean) => {
    if (v) { setOpen(true); return }
    if (phase === "sending" || dropping) return
    if (phase === "received" || phase === "refused") { finish(); return }
    setOpen(false)
  }

  const footer = phase === "read" || phase === "sending"
    ? (
      <>
        <Button type="button" variant="outline" disabled={phase === "sending" || dropping || !text} onClick={() => { void drop() }} data-person-ask-report-drop>{ui.report.drop}</Button>
        <Button type="button" disabled={phase === "sending" || dropping || !text} onClick={() => { void send() }} data-person-ask-report-send>{ui.report.send}</Button>
      </>
    )
    : (
      <>
        <Button type="button" variant={phase === "failed" ? "outline" : "default"} onClick={() => onOpenChange(false)} data-person-ask-report-close>{ui.report.close}</Button>
        {phase === "failed" && <Button type="button" onClick={() => { void send() }} data-person-ask-report-retry>{ui.report.retry}</Button>}
      </>
    )

  return (
    <>
      <Button type="button" size="sm" onClick={() => { void show() }} data-person-ask-report-open>{ui.report.open}</Button>
      <AppDialog open={open} onOpenChange={onOpenChange} title={ui.report.title} ui={dialogUi} size="md" footer={footer}>
        {phase === "read"
          ? (
            <div className="flex flex-col gap-4" data-block="person-ask-report">
              {human && <p className="text-base font-medium text-pretty" data-person-ask-report-human>{human}</p>}
              <div className="whitespace-pre-wrap text-sm text-pretty opacity-80" data-person-ask-report-text>
                {text ?? ui.report.loading}
              </div>
            </div>
          )
          : (
            // the receipt replaces the letter: one focal line per phase, the quiet line under it by opacity (the core's muted ≈ its text)
            <div aria-live="polite" className="flex flex-col items-center gap-2 py-8 text-center text-sm" data-block="person-ask-report-status" data-person-ask-report-phase={phase}>
              {phase === "sending" && (
                <>
                  <Spinner className="size-7 text-muted-foreground" />
                  <span className="font-medium">{ui.report.sending}</span>
                </>
              )}
              {phase === "received" && (
                <>
                  <CircleCheck aria-hidden className="size-9 text-success" />
                  <span className="text-base font-semibold text-balance">{ui.report.received}</span>
                  <span className="opacity-70">{ui.report.thanks}</span>
                </>
              )}
              {(phase === "failed" || phase === "refused") && (
                <>
                  <CircleAlert aria-hidden className={phase === "failed" ? "size-9 text-warning" : "size-9 text-destructive"} />
                  <span className="text-base font-semibold text-balance">{phase === "failed" ? ui.report.notReceived : ui.report.refused}</span>
                  <span className="break-words opacity-70" data-person-ask-report-reason>{reason}</span>
                </>
              )}
            </div>
          )}
      </AppDialog>
    </>
  )
}
