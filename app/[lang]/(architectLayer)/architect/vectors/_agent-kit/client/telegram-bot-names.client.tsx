// @local — the bot page's own rows (telegram-channel.client.tsx); nothing else names a bot before BotFather
"use client"

// THE BOT'S NAME AND USERNAME BEFORE BOTFATHER (core step 940). Roma, Telegram 113–114, 2026-12-09: «никакая кнопка сохранить не
// появляется … я снова и снова отправляю в Telegram старый идентификатор»; «кнопка сгенерировать новое имя пользователя … исправлять
// руками я позволил бы только имя». The name is typed and kept on the node («Сохранить имя»); the username is never typed — «Новое имя
// пользователя» draws a fresh one there. Both come back from the node's record on every visit (server/telegram.cjs `suggestion`).
import { useEffect, useState } from "react"
import { Check, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Small } from "@/components/ui/typography"
import { CopyRow } from "@/components/auth/setup-ladder.client"
import type { TelegramChannelWords } from "../words/telegram-channel.i18n"

type Post = (action: string, extra?: Record<string, unknown>) => Promise<{ ok?: boolean; error?: string }>

export function BotNames({ suggestion, words, post, onSaved }: { suggestion: { name: string; username: string }; words: TelegramChannelWords; post: Post; onSaved: () => Promise<void> }) {
  const [name, setName] = useState(suggestion.name)
  const [busy, setBusy] = useState<"name" | "username" | null>(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => { setName(suggestion.name) }, [suggestion.name])
  const changed = name.trim() !== suggestion.name

  async function saveName() {
    setBusy("name"); setError(null)
    const r = await post("suggestion-name", { name })
    setBusy(null)
    if (!r.ok) { setError(words.nameError); return }
    await onSaved()
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2000)
  }
  async function newUsername() {
    setBusy("username"); setError(null)
    await post("suggestion-new")
    await onSaved()
    setBusy(null)
  }

  return (
    <div data-block="tgbn1" className="flex flex-col">
      <div data-block="tgbn2" className="mt-3 flex flex-col gap-1">
        <Label htmlFor="tg-name">{words.nameLabel}</Label>
        <div data-block="tgbn3" className="flex gap-2">
          <Input id="tg-name" value={name} maxLength={64} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && changed) void saveName() }} className="font-mono" spellCheck={false} />
          {changed ? (
            <Button type="button" onClick={() => void saveName()} disabled={busy !== null || !name.trim()}>
              {busy === "name" && <Spinner className="size-4" />}
              {words.saveName}
            </Button>
          ) : saved ? (
            <span data-block="tgbn4" className="flex items-center gap-1 text-muted-foreground text-sm" role="status"><Check className="size-4" aria-hidden />{words.nameSaved}</span>
          ) : null}
        </div>
        {error && <Small data-block="tgbn5" className="text-destructive" role="alert">{error}</Small>}
      </div>
      <CopyRow id="tg-username" label={words.usernameLabel} value={suggestion.username} copy={words.copy} copied={words.copied} />
      <div data-block="tgbn6" className="mt-2 flex flex-col items-start gap-1">
        <Button type="button" variant="outline" onClick={() => void newUsername()} disabled={busy !== null}>
          {busy === "username" ? <Spinner className="size-4" /> : <RefreshCw className="size-4" aria-hidden />}
          <span className="ml-2">{words.newUsername}</span>
        </Button>
        <Small data-block="tgbn7" className="text-muted-foreground">{words.usernameHint}</Small>
      </div>
    </div>
  )
}
