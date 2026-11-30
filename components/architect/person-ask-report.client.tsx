"use client"
// @local — the creator report inside the core panel's action request (877-3): «Открыть отчёт» → the one modal → «Отправить» / «Не отправлять»

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { AppDialog } from "@/components/dialog/app-dialog.client"
import type { AppDialogUi } from "@/components/dialog/app-dialog.i18n"
import type { PersonAskUi } from "./person-ask.i18n"
import type { Ask } from "./person-ask-card.client"

// Roma 2316: «кнопку открыть которая покажет модельное окно с полным текстом сообщений и кнопкой отправить … кнопка отменить отправку».
// The text is exactly what Fractera's developer will read (the human part first); nothing leaves before «Отправить».
export function PersonAskReport({ ask, ui, dialogUi, lang, onSaved }: { ask: Ask; ui: PersonAskUi; dialogUi: AppDialogUi; lang: string; onSaved: (a: Ask) => void }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const show = async () => {
    setOpen(true)
    if (text) return
    const r = await fetch(`/api/node/creator-report?name=${encodeURIComponent(ask.report ?? "")}&lang=${lang}`, { cache: "no-store", credentials: "include" }).catch(() => null)
    const d = r ? ((await r.json().catch(() => null)) as { ok?: boolean; text?: string; reason?: string } | null) : null
    setText(d?.ok && d.text ? d.text : ui.report.failed.replace("{reason}", d?.reason ?? (r ? String(r.status) : "—")))
  }
  const decide = async (action: "send" | "drop") => {
    setBusy(true)
    try {
      const r = await fetch("/api/node/creator-report", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: ask.report, action, ask: ask.id }) })
      const d = (await r.json().catch(() => null)) as { ok?: boolean; reason?: string } | null
      if (!r.ok || !d?.ok) throw new Error(d?.reason ?? String(r.status))
      toast.success(action === "send" ? ui.report.sent : ui.report.dropped)
      setOpen(false)
      onSaved(ask)
    } catch (e) {
      toast.error(ui.report.failed.replace("{reason}", e instanceof Error ? e.message : String(e)))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Button type="button" size="sm" onClick={() => { void show() }} data-person-ask-report-open>{ui.report.open}</Button>
      <AppDialog
        open={open}
        onOpenChange={(v) => !busy && setOpen(v)}
        title={ui.report.title}
        ui={dialogUi}
        size="md"
        footer={
          <>
            <Button type="button" variant="outline" disabled={busy || !text} onClick={() => { void decide("drop") }} data-person-ask-report-drop>{ui.report.drop}</Button>
            <Button type="button" disabled={busy || !text} onClick={() => { void decide("send") }} data-person-ask-report-send>{ui.report.send}</Button>
          </>
        }
      >
        <div className="whitespace-pre-wrap text-sm text-pretty" data-block="person-ask-report" data-person-ask-report-text>
          {text ?? ui.report.loading}
        </div>
      </AppDialog>
    </>
  )
}
