"use client"
// @local — the clip of an answer card in the core panel (901-5, Roma 3111): files the person attaches to the answer, kept by the card's door

import { useRef, useState } from "react"
import { FileText, ImageIcon, Paperclip, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { PersonAskUi } from "./person-ask.i18n"

export type AskFile = { name: string; type: string; size: number }
type Props = { id: string; url: string; files: AskFile[]; ui: PersonAskUi; disabled?: boolean; onChange: (files: AskFile[]) => void }

// the same bounds as the store (`lib/node/person-asks.cjs`): 5 files, 7 MB each — the proxy buffers 10 MB of a body and base64 adds a third
const MAX = 5
const FILE_MAX = 7 * 1024 * 1024
const ACCEPT = "image/*,application/pdf,text/*,.doc,.docx,.xls,.xlsx,.csv,.md,.txt,.rtf,.odt"

async function base64(f: Blob): Promise<string> {
  const a = new Uint8Array(await f.arrayBuffer())
  let s = ""
  for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768))
  return btoa(s)
}
const sizeOf = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

export function PersonAskFiles({ id, url, files, ui, disabled, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const post = (body: object) =>
    fetch(url, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...body }) })
      .then((r) => r.json().catch(() => ({ ok: false, reason: String(r.status) })) as Promise<{ ok?: boolean; reason?: string; file?: AskFile }>)
      .catch((e: unknown) => ({ ok: false, reason: String((e as Error)?.message ?? e), file: undefined }))
  const said = (reason?: string) => ui.fileErrors[reason ?? ""] ?? ui.fileFailed.replace("{reason}", reason ?? "?")

  const pick = async (list: FileList | null) => {
    if (!list?.length) return
    setBusy(true)
    setError(null)
    let now = files
    for (const f of Array.from(list)) {
      if (now.length >= MAX) { setError(said("files-max")); break }
      if (f.size > FILE_MAX) { setError(said("file-too-big")); continue }
      const d = await post({ attach: { name: f.name, type: f.type || "application/octet-stream", data: await base64(f) } })
      if (d.ok && d.file) { now = [...now, d.file]; onChange(now) } else setError(said(d.reason))
    }
    setBusy(false)
    if (input.current) input.current.value = ""
  }
  const remove = async (name: string) => {
    const d = await post({ unattach: name })
    if (d.ok) onChange(files.filter((f) => f.name !== name))
    else setError(said(d.reason))
  }

  return (
    <div className="flex flex-col gap-2" data-block="person-ask-files">
      <Input ref={input} type="file" multiple accept={ACCEPT} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { void pick(e.target.files) }} />
      <Button type="button" variant="outline" size="xs" className="self-start" disabled={disabled || busy || files.length >= MAX} onClick={() => input.current?.click()} data-person-ask-attach>
        <Paperclip data-icon aria-hidden />{busy ? ui.attaching : ui.attach}
      </Button>
      {files.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" data-block="person-ask-file-list">
          {files.map((f) => (
            <li key={f.name} className="max-w-full">
              <Badge variant="secondary" className="max-w-full gap-1 pr-0.5">
                {f.type.startsWith("image/") ? <ImageIcon data-icon aria-hidden /> : <FileText data-icon aria-hidden />}
                <span className="truncate">{f.name}</span>
                <span className="text-muted-foreground tabular-nums">{sizeOf(f.size)}</span>
                <Button type="button" variant="ghost" size="icon-xs" aria-label={ui.fileRemove} disabled={disabled || busy} onClick={() => { void remove(f.name) }}><X data-icon aria-hidden /></Button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
      {error && <span className="text-xs text-destructive text-pretty" role="alert">{error}</span>}
    </div>
  )
}
