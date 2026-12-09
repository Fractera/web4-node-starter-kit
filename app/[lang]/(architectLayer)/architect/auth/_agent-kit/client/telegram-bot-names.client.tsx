// @local — the bot page's own rows (telegram-channel.client.tsx); nothing else names a bot before BotFather
"use client"

// THE BOT'S NAME AND USERNAME BEFORE BOTFATHER (core step 940). Roma, Telegram 114 (2026-12-09): «кнопка сгенерировать новое имя
// пользователя»; 133 (the screen): «слева … название, а справа просто иконку скопировать и просто иконку Reload … для имени … справа
// маленькая иконка копия, имя нет смысла давать редактировать — пользователь сам отредактирует, когда захочется, в Telegram». So: two
// read-only fields, each with icon buttons inside it; the username's reload draws a fresh one, kept on the node
// (server/telegram.cjs `newSuggestionUsername`). One line each — a long username is cut, the copy takes it whole.
import { useState } from "react"
import { Check, Copy, RefreshCw } from "lucide-react"
import { Label } from "@/components/ui/label"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Spinner } from "@/components/ui/spinner"
import type { TelegramChannelWords } from "../words/telegram-channel.i18n"

type Post = (action: string, extra?: Record<string, unknown>) => Promise<{ ok?: boolean; error?: string }>

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <InputGroupButton type="button" size="icon-sm" aria-label={label} onClick={onClick} disabled={disabled}>{children}</InputGroupButton>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

function Row({ id, label, value, words, extra }: { id: string; label: string; value: string; words: TelegramChannelWords; extra?: React.ReactNode }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setDone(true); window.setTimeout(() => setDone(false), 1500) } catch { /* the text is selectable by hand */ }
  }
  return (
    <div data-block="tgbn2" className="mt-3 flex flex-col gap-1">
      <Label htmlFor={id}>{label}</Label>
      <InputGroup>
        <InputGroupInput id={id} readOnly value={value} className="truncate font-mono text-sm" />
        <InputGroupAddon align="inline-end">
          <IconButton label={done ? words.copied : words.copy} onClick={() => void copy()}>
            {done ? <Check aria-hidden /> : <Copy aria-hidden />}
          </IconButton>
          {extra}
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

export function BotNames({ suggestion, words, post, onSaved }: { suggestion: { name: string; username: string }; words: TelegramChannelWords; post: Post; onSaved: () => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  async function newUsername() {
    setBusy(true)
    await post("suggestion-new")
    await onSaved()
    setBusy(false)
  }
  return (
    <TooltipProvider>
      <div data-block="tgbn1" className="flex flex-col">
        <Row id="tg-name" label={words.nameLabel} value={suggestion.name} words={words} />
        <Row id="tg-username" label={words.usernameLabel} value={suggestion.username} words={words}
          extra={<IconButton label={words.newUsername} onClick={() => void newUsername()} disabled={busy}>{busy ? <Spinner /> : <RefreshCw aria-hidden />}</IconButton>} />
      </div>
    </TooltipProvider>
  )
}
