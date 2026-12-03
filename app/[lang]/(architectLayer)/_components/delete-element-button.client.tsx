"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AppDialog } from "@/components/dialog/app-dialog.client"
import type { AppDialogUi } from "@/components/dialog/app-dialog.i18n"
import { sameName } from "@/lib/web4-items/name-match.mjs"
import type { ElementSettingsUi } from "../_i18n/element-settings.i18n"

// «УДАЛИТЬ ЭЛЕМЕНТ» НАСОВСЕМ (325-5). Окно: что потеряется (коммиты, которых нет в GitHub — спрашивается у двери при открытии),
// ввод НАЗВАНИЯ элемента, кнопка неактивна до совпадения; дверь сверяет название ещё раз сама. Удалено — переход в слой;
// сбой — список этапов, какие не прошли.
// 749-1 (владелец 2026-11-15: «вместо того чтобы показать его название ты показываешь его идентификатор»): окно называет элемент его
// именем для людей (`elementLabel`) и ждёт это имя (`sameName`: пробелы и регистр не важны); адрес в интернете — строкой ниже и только
// когда у узла есть домен — без домена адрес совпадал с идентификатором. Пустое поле, без подсказки: подсказка читалась как ввод (746-3).

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

type Sheet = { serves: string[]; rootDomain: boolean; dataBytes: number; databases: string[]; app: string; provides: string[]; live: boolean; why: string[]; fingerprint: string }
type Risk = { commits: number; unexported: number | null; sheet?: Sheet }

export function DeleteElementButton({ lang, id, name, internet, ui, dialogUi }: {
  lang: string
  id: string
  /** Имя элемента для людей (`elementLabel`). */
  name: string
  /** Адрес в интернете (`<адрес>.<зона>`) — только у узла со своим доменом; иначе `null`. */
  internet: string | null
  ui: ElementSettingsUi
  dialogUi: AppDialogUi
}) {
  const w = ui.removeDialog
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState("")
  const [busy, setBusy] = useState(false)
  const [risk, setRisk] = useState<Risk | null>(null)
  const [error, setError] = useState<string | null>(null)
  const match = sameName(typed, name)

  async function openDialog() {
    setTyped("")
    setError(null)
    setOpen(true)
    try {
      const r = await fetch(`${BASE}/api/architect/items/${id}`, { cache: "no-store" })
      if (r.ok) setRisk((await r.json()) as Risk)
    } catch { /* без оценки риска окно всё равно работает */ }
  }

  async function remove() {
    setBusy(true)
    setError(null)
    try {
      const r = await fetch(`${BASE}/api/architect/items/${id}`, {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        // 903-1: a live element — the window sends back the fingerprint of the loss sheet it showed
        body: JSON.stringify({ confirm: typed.trim(), sheet: risk?.sheet?.fingerprint ?? null }),
      })
      const d = (await r.json().catch(() => null)) as { ok?: boolean; steps?: Array<{ step: string; ok: boolean; detail?: string }> } | null
      const err = (d as { error?: string } | null)?.error
      if (r.status === 409) { setError(err === "live-element" ? w.sheetChanged : w.mismatch); setBusy(false); return }
      if (!d?.ok) {
        const failed = (d?.steps ?? []).filter((s) => !s.ok).map((s) => `${s.step}${s.detail ? ` (${s.detail})` : ""}`).join(", ")
        setError(failed ? `${w.failed} ${failed}` : `${w.failed} ${r.status}`)
        setBusy(false)
        return
      }
      // 325-6: ПОЛНЫЙ переход, а не `router.push`: страница удалённого элемента больше не существует, слой перерисован
      // дверью, и мягкий переход ждал бы перерисовки под открытым окном. Окно не закрывается до ухода страницы (2026-10-01: закрытое
      // окно над прежней страницей читалось как «удаление не сработало»).
      window.location.assign(`${BASE}/${lang}/architect`)
    } catch {
      setError(`${w.failed} —`)
      setBusy(false)
    }
  }

  const riskLine = risk
    ? (risk.unexported === null ? w.riskNever.replace("{n}", String(risk.commits)) : risk.unexported > 0 ? w.riskAhead.replace("{n}", String(risk.unexported)) : w.riskNone)
    : null

  return (
    <>
      <Button type="button" variant="destructive" size="sm" className="w-fit gap-1.5" onClick={openDialog} data-delete-element>
        <Trash2 className="size-4" aria-hidden />
        {ui.remove.action}
      </Button>
      <AppDialog
        open={open}
        onOpenChange={(v) => !busy && setOpen(v)}
        title={w.title.replace("{name}", name)}
        titleClassName="text-destructive"
        description={w.text}
        ui={dialogUi}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={busy}>{w.cancel}</Button>
            <Button variant="destructive" onClick={remove} disabled={!match || busy} data-delete-element-confirm>
              {busy ? w.deleting : w.confirm}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-2">
          {riskLine && <p className="text-sm font-medium text-destructive" data-delete-risk>{riskLine}</p>}
          {risk?.sheet?.live && <LossSheet sheet={risk.sheet} w={w} />}
          {/* ✗ 2026-11-19 (the owner): «форма явно показывает что я должен ввести адрес … Ты должен явно написать введите слово Марина» —
              the word to type is named in the label itself; the address line is gone */}
          <Label htmlFor={`confirm-element-${id}`}>{w.label.replace("{name}", name)}</Label>
          <Input id={`confirm-element-${id}`} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} />
          {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
        </div>
      </AppDialog>
    </>
  )
}

// 903-1: what a live element takes with it — read before the name is typed
function LossSheet({ sheet, w }: { sheet: Sheet; w: ElementSettingsUi["removeDialog"] }) {
  const lines = [
    ...(sheet.why.includes("root-site") ? [w.sheetRoot] : sheet.serves.map((u) => w.sheetServes.replace("{url}", u))),
    ...(sheet.app === "own" ? [w.sheetOwn] : []),
    ...(sheet.provides.length ? [w.sheetProvides.replace("{list}", sheet.provides.join(", "))] : []),
    ...(sheet.databases.length ? [w.sheetDbs.replace("{list}", sheet.databases.join(", "))] : []),
    ...(sheet.dataBytes >= 1048576 ? [w.sheetData.replace("{mb}", String(Math.round(sheet.dataBytes / 1048576)))] : []),
  ]
  return (
    <div className="flex flex-col gap-1 rounded-md border border-destructive/40 p-3 text-sm" data-block="delete-loss-sheet" data-delete-loss-sheet>
      <p className="font-medium text-destructive">{w.sheetLive}</p>
      <ul className="flex list-disc flex-col gap-0.5 pl-5 text-muted-foreground" data-block="delete-loss-sheet-list">
        {lines.map((l) => <li key={l}>{l}</li>)}
      </ul>
    </div>
  )
}
