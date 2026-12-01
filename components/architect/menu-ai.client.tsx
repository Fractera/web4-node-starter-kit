"use client"

import { useId, useState } from "react"
import { Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { InputGroupButton } from "@/components/ui/input-group"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Spinner } from "@/components/ui/spinner"
import { EmptyState } from "@/components/ui/empty-state"
import { AppDialog } from "@/components/dialog/app-dialog.client"
import type { AppDialogUi } from "@/components/dialog/app-dialog.i18n"
import { VoiceControl } from "@/components/form/voice-control.client"
import { ElementRow } from "@/components/architect/element-row"
import type { MenuStateKind } from "@/components/workspace/menu-state-dot"
import type { MenuSearchWords } from "@/components/architect/menu-search.i18n"

// КНОПКА «ИИ» ПОИСКА МЕНЮ (722-4; окно пересобрано из готовых частей в 722-8). Слово владельца 2026-11-11: «Если модель OpenAI
// отсутствует переадресация на добавление ключа. Если ключ присутствует то интерфейс для голосового ввода с комментарием расскажите
// какой компонент вы ищете … модель в этом окне показывает результаты какие совпадают может быть дают комментарии может быть оставляют
// просто кнопки». Нажатие спрашивает узел, есть ли ключ, и открывает одно окно проекта (`AppDialog`). 888-3 (D4, Рома 2625 «В работу»):
// без ключа окно открывается всё равно и ищут векторы узла (им ключ не нужен), а строка под полем говорит, что с ключом поиск понимает
// точнее, со ссылкой на ключ. ✗ 722-4 отправляло на страницу ключа вместо поиска (R2-2 на aifa.dev).
// ✗ 722-4 собрало тело окна руками (`Textarea` и голая кнопка микрофона в одну строку) — на узле владельца поле сжалось до одной буквы;
// владелец: «ты по какой-то причине полез создавать новый и создал говно». Теперь только готовые части: область с голосом —
// `VoiceControl variant="textarea"` (как в «Реверс-инжиниринге»: микрофон под областью во всю ширину, подсказка про ключ), состояния —
// `Spinner` и `EmptyState`, строки — `ElementRow`. Фокус окна — область запроса; под ней одна строка: что происходит слева, единственное
// действие «Искать» справа; результаты — строки без рамок, имя и «почему» под ним, точка состояния. Подбирает модель OpenAI, когда она
// отвечает; не ответила — векторы узла (закон двери), и окно говорит, кто подобрал.
// 729 → 730-0: кнопка — `InputGroupButton` с `Tooltip` в рамке поиска шапки, справа от лупы; `seed` — слова, уже набранные в поле поиска, переходят в окно; `onOpenChange` говорит
// шапке, что окно открыто (щелчки по нему не закрывают строку поиска).

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ""
type Row = { id: string; label: string; href: string; state: { kind: MenuStateKind; label: string }; why: string; said: string }

export function MenuAi({ lang, words, dialogUi, seed = "", onOpenChange }: { lang: string; words: MenuSearchWords; dialogUi: AppDialogUi; seed?: string; onOpenChange?: (open: boolean) => void }) {
  const id = useId()
  const [open, setOpenState] = useState(false)
  const [text, setText] = useState("")
  const [rows, setRows] = useState<Row[] | null>(null)
  const [by, setBy] = useState<"model" | "vectors" | null>(null)
  const [model, setModel] = useState("")
  const [key, setKey] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const keyHref = `${BASE}/${lang}/architect/build/environment#OPENAI_API_KEY`
  const setOpen = (v: boolean) => { setOpenState(v); onOpenChange?.(v) }

  async function start() {
    const r = (await fetch(`${BASE}/api/architect/menu/ai`, { cache: "no-store" }).then((x) => x.json()).catch(() => null)) as { ok?: boolean; key?: boolean } | null
    setKey(r?.ok ? r.key !== false : true)
    if (seed.trim() && !text.trim()) setText(seed.trim())
    setOpen(true)
  }

  async function search() {
    const t = text.trim()
    if (!t || busy) return
    setBusy(true)
    setError(null)
    // 888-3 (R2-3): while it searches the window shows only the spinner — never the last answer or «ничего нет».
    setRows(null)
    setBy(null)
    try {
      const r = await fetch(`${BASE}/api/architect/menu/ai`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: t, lang }) })
      const j = (await r.json()) as { ok?: boolean; rows?: Row[]; reason?: string; by?: "model" | "vectors"; model?: string }
      if (!r.ok || !j.ok || !Array.isArray(j.rows)) { setError(j?.reason === "no-vectors" ? words.aiNoVectors : words.failed); return }
      setRows(j.rows)
      setBy(j.by ?? null)
      setModel(j.model ?? "")
      if (j.model === "no-key") setKey(false)
    } catch {
      setError(words.failed)
    } finally {
      setBusy(false)
    }
  }

  // The key line: no key — before and after a search; a key OpenAI refused — after the search that met it. A link, like the voice's hint.
  const keyLine = by !== "model" && (!key || model === "no-key") ? [words.aiNoKey, words.aiKeyAdd] : by === "vectors" && model === "bad-key" ? [words.aiBadKey, words.aiKeyRenew] : null
  const status = busy
    ? <span className="inline-flex items-center gap-2"><Spinner className="size-3.5" />{words.aiSearching}</span>
    : keyLine ? <>{keyLine[0]}{" "}<a href={keyHref} target="_blank" rel="noopener" className="underline" data-menu-ai-key>{keyLine[1]}</a></>
    : rows && by ? (by === "model" ? words.byModel : words.byVectors) : null

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <InputGroupButton size="icon-xs" onClick={() => void start()} data-menu-ai aria-label={words.aiTitle}>
            <Sparkles aria-hidden />
          </InputGroupButton>
        </TooltipTrigger>
        <TooltipContent side="bottom">{words.aiTitle}</TooltipContent>
      </Tooltip>
      <AppDialog open={open} onOpenChange={setOpen} title={words.aiTitle} description={words.aiLead} ui={dialogUi} size="md">
        {/* 888-3 (R2-3): the window is a portal inside the header's search form, and React carries a submit up the component tree —
            «Искать» also ran the header's name search, whose «Элемента с таким названием нет» opened before the answer. It stops here. */}
        <form data-block="menu-ai" className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); void search() }}>
          <label htmlFor={id} className="sr-only">{words.aiLead}</label>
          <VoiceControl
            id={id}
            variant="textarea"
            rows={3}
            value={text}
            onChange={setText}
            lang={lang}
            placeholder={words.aiPlaceholder}
            disabled={busy}
            apiUrl={`${BASE}/api/transcribe`}
            keyHint={{ href: keyHref, label: words.voiceKey }}
          />
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 text-[length:var(--fs-small)] text-muted-foreground" role="status" data-menu-ai-by={by ?? undefined}>{status}</p>
            <Button type="submit" disabled={busy || !text.trim()}>{words.aiFind}</Button>
          </div>
        </form>
        {error && <p className="mt-3 text-[length:var(--fs-small)] text-destructive" role="alert">{error}</p>}
        {rows && rows.length === 0 && !busy && <EmptyState className="mt-4 py-8" title={words.aiNone} hint={words.aiNoneHint} />}
        {rows && rows.length > 0 && (
          <ul data-block="menu-ai-result" className="mt-3 flex flex-col gap-0.5 border-t border-border pt-3">
            {rows.map((r) => (
              <li key={r.id}><ElementRow href={r.href} label={r.label} state={r.state} note={r.said ? `${r.why} — «${r.said}»` : r.why} /></li>
            ))}
          </ul>
        )}
      </AppDialog>
    </>
  )
}
