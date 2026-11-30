"use client"
// @local — one button of the update banner (origin-notice): «Взять версию Fractera» with its confirmation; nothing else takes it

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { AppDialog } from "@/components/dialog/app-dialog.client"
import type { AppDialogUi } from "@/components/dialog/app-dialog.i18n"
import type { OriginNoticeWords } from "./origin-notice.i18n"

// 875 (Roma 2248: «да по фигу на мой привет космос давай будем последняя версия Fractera»; the mock 2288, his «Да» 2292): the files changed
// both here and in Fractera take Fractera's version — the person confirms in the one modal, seeing the files, where their edits go and
// that a failed update returns the node with them. The door does the rest (`POST /api/node/update { action: "update", take: true }`).
export function TakeFractera({ files, words, dialogUi, disabled, onConfirm }: {
  files: string[]
  words: OriginNoticeWords["take"]
  dialogUi: AppDialogUi
  disabled: boolean
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button type="button" size="sm" onClick={() => setOpen(true)} disabled={disabled} data-node-update-take>
        {words.button}
      </Button>
      <AppDialog
        open={open}
        onOpenChange={setOpen}
        title={words.title.replace("{n}", String(files.length))}
        ui={dialogUi}
        size="sm"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>{words.cancel}</Button>
            <Button type="button" onClick={() => { setOpen(false); onConfirm() }} data-node-update-take-confirm>{words.confirm}</Button>
          </>
        }
      >
        <div className="flex flex-col gap-3 text-sm" data-block="take-fractera">
          <ul className="flex flex-col gap-1 rounded-md bg-muted/40 p-2 font-mono text-xs" data-take-files>
            {files.map((f) => <li key={f}>{f}</li>)}
          </ul>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>{words.keep}</li>
            <li>{words.put}</li>
            <li>{words.back}</li>
          </ul>
        </div>
      </AppDialog>
    </>
  )
}
