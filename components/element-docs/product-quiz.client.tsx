"use client"

import { useEffect, useState } from "react"
import { MessageSquareText } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { BlockTask } from "@/_tools/block-task/client/block-task.client"
import type { BlockTaskUi } from "@/_tools/block-task/types/block-task"
import { TerminalDrawer } from "@/_tools/terminal-drawer/client/terminal-drawer.client"
import type { TerminalKit } from "@/_tools/terminal-drawer/types/terminal-drawer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { P, Small } from "@/components/ui/typography"
import type { ProductQuiz, QuizLedgers, QuizStatus } from "@/lib/web4-items/product-quiz"
import type { ProductQuizWords } from "./product-quiz.words"
import { QuizGrowth } from "./quiz-growth.client"
import { fill } from "./quiz-growth.words"
import { Dot, QuizItems } from "./quiz-items.client"
import { QuizNotes, QuizVision } from "./quiz-notes"
import { QuizFeedback } from "./quiz-feedback.client"
import { QuizVersions } from "./quiz-versions.client"
import { QuizWishNotice, type QuizWishResult } from "./quiz-wish-notice.client"
import type { QuizVersion } from "@/lib/web4-items/product-quiz-pdf"

// ISLAND OF THE PRODUCT QUIZ (node step 536-1). The person, 2026-10-18: «А вверху инструкция если хотите что-то добавить перейдите
// (ссылка на терминал) (ссылка на Telegram если он есть) и скажите что вы хотите продолжить развитие продуктового квизы».
// The page is prerendered and the agent edits the quiz at any minute, so the quiz is asked from `GET /api/node/product-quiz` when the
// page opens. The page only reads: the quiz changes in a conversation with the element's agent, never by a button here.
// Four states: loading · the quiz · no quiz yet (an invitation to plan) · refused (a refusal means «unknown», not «no quiz»).
// 556-10 (the person, 2026-10-23: «реальное назначение этой кнопки называется запустить Quiz»): «Start the quiz», «Continue the quiz»
// and «Send» of the 💬 window open the element's terminal on the right (`_tools/terminal-drawer`, as the Preview does); the Telegram
// phrase and the bot link are gone — the terminal works on the node's own domain, it is closed only on the temporary address.

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

/** 536-3: the window of a quiz task — the block-task tool in its note mode, with the quiz's own words; the server picks them. */
export type QuizTaskKit = TerminalKit & { ui: BlockTaskUi }

type Read = { quiz: ProductQuiz | null; problems: string[]; ledgers: QuizLedgers; versions: QuizVersion[] }

// 861-4: the quiz's language by name in the page's language («русский»), the code when the browser does not know it.
const langName = (code: string, lang: string) => { if (!code) return "—"; try { return new Intl.DisplayNames([lang], { type: "language" }).of(code) || code } catch { return code } }

// 536-3 (the person, 2026-10-18): «напротив каждого абзаца иконка и инструкция например если хотите обратить внимание на этот часть
// инструкции нажмите на иконку! Агент из искусственного интеллекта уточнит что вы имели в виду». The 💬 opens the block-task window in
// its note mode: the task line names the item, the person adds words or voice; «Send» opens the drawer with the element's terminal.
export function ProductQuizIsland({ item, lang, words, task }: { item: string; lang: string; words: ProductQuizWords; task: QuizTaskKit }) {
  const [read, setRead] = useState<Read | null>(null)
  const [failed, setFailed] = useState(false)
  const [askLine, setAskLine] = useState<string | null>(null)
  // A new number is a new drawer: the terminal reconnects with the new task, the agent's session keeps running.
  const [drawer, setDrawer] = useState<{ n: number; text: string } | null>(null)

  // 861-1 (Roma 2026-11-27, Telegram 1467: «добавляю задание и не вижу его ожидания»): a wish no longer goes into a terminal the person
  // may not see (a phone) — the node keeps it and the main agent gives it to the element's agent; the notice says where it goes on.
  const [wish, setWish] = useState<{ result: QuizWishResult; text: string } | null>(null)
  const openTerminal = (text: string) => setDrawer((d) => ({ n: (d?.n ?? 0) + 1, text }))
  async function send(text: string) {
    setAskLine(null)
    try {
      const r = await fetch(`${BASE}/api/node/product-quiz/wish`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ item, text }) })
      const j = (await r.json().catch(() => null)) as { ok?: boolean; error?: string; woke?: boolean; chat?: string | null } | null
      setWish({ text, result: j?.ok ? { ok: true, chat: j.chat ?? null, woke: j.woke === true } : { ok: false, error: j?.error ?? String(r.status) } })
    } catch {
      setWish({ text, result: { ok: false, error: "network" } })
    }
  }
  const notice = (
    <QuizWishNotice result={wish?.result ?? null} words={words.wish} dialogUi={task.dialogUi} onClose={() => setWish(null)} onTerminal={() => wish && openTerminal(wish.text)} />
  )
  const askButton = (line: string, id: string) => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button type="button" variant="ghost" size="icon-xs" aria-label={words.ask} onClick={() => setAskLine(line)} data-quiz-ask={id}>
            <MessageSquareText aria-hidden />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{words.ask}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
  const dialog = (
    <BlockTask
      note
      open={askLine !== null}
      onOpenChange={(o) => { if (!o) setAskLine(null) }}
      address={askLine ?? ""}
      lang={lang}
      ui={task.ui}
      dialogUi={task.dialogUi}
      voiceApiUrl={`${BASE}/api/transcribe?item=${encodeURIComponent(item)}`}
      keyHref={task.keyHref}
      onSend={send}
    />
  )
  const terminal = drawer && (
    <TerminalDrawer key={drawer.n} service={item} lang={lang} words={words.drawer} kit={task} text={drawer.text} start onCollapse={() => setDrawer(null)} />
  )

  useEffect(() => {
    let live = true
    fetch(`${BASE}/api/node/product-quiz?item=${encodeURIComponent(item)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((b: { ok?: boolean; quiz?: ProductQuiz | null; problems?: string[]; ledgers?: QuizLedgers; versions?: QuizVersion[] }) => {
        if (!live) return
        if (b.ok) {
          setRead({
            quiz: b.quiz ?? null,
            problems: Array.isArray(b.problems) ? b.problems : [],
            ledgers: b.ledgers ?? { studies: 0, ledgers: 0, obligations: [] },
            versions: Array.isArray(b.versions) ? b.versions : [],
          })
        } else setFailed(true)
      })
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [item])

  const continueButton = (
    <Button type="button" onClick={() => setAskLine(words.continueLine)} data-quiz-terminal>
      {words.continueQuiz}
    </Button>
  )

  if (failed) return <P className="text-muted-foreground" data-product-quiz="failed">{words.failed}</P>
  if (!read) return <P className="text-muted-foreground" data-product-quiz="loading">{words.loading}</P>

  const quiz = read.quiz
  if (!quiz) {
    return (
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start" data-block="product-quiz" data-product-quiz="empty">
        <Card className="min-w-0 max-w-3xl flex-1">
          <CardHeader>
            <CardTitle>{words.emptyTitle}</CardTitle>
            <CardDescription>{words.emptyText}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button type="button" onClick={() => send(words.askStart)} data-quiz-start>
              {words.start}
            </Button>
          </CardContent>
          {dialog}
          {notice}
        </Card>
        {terminal}
      </div>
    )
  }

  const items = quiz.modules.flatMap((m) => m.items)
  const confirmedCount = items.filter((i) => i.status === "confirmed").length
  const statusBadge = (s: QuizStatus, date?: string) =>
    s === "confirmed"
      ? <Badge variant="secondary">{fill(words.confirmed, { date: date ?? "" })}</Badge>
      : <Badge variant="outline" data-quiz-draft>{words.draft}</Badge>

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start" data-block="product-quiz-page">
    <div className="flex min-w-0 max-w-6xl flex-1 flex-col gap-8" data-block="product-quiz" data-product-quiz="quiz">
      <Card className="max-w-4xl" data-quiz-instruction>
        <CardHeader>
          <CardTitle>{words.instructionTitle}</CardTitle>
          <CardDescription>{words.instructionText}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2" data-block="quiz-actions">
            {continueButton}
            {/* 575: «Скачать PDF» — версия, даты, git-коммит квиза и экраны образцов (дверь `/api/node/product-quiz/pdf`). */}
            <a
              href={`${BASE}/api/node/product-quiz/pdf?item=${encodeURIComponent(item)}&lang=${encodeURIComponent(lang)}`}
              download
              className={buttonVariants({ variant: "outline" })}
              data-quiz-pdf
            >
              {words.pdf}
            </a>
            <QuizFeedback item={item} words={words.feedback} dialogUi={task.dialogUi} />
          </div>
          <Small className="text-muted-foreground" data-quiz-counters>
            {fill(words.counters, { confirmed: confirmedCount, total: items.length, questions: quiz.openQuestions.length })}
            {" · "}
            {fill(words.language, { lang: langName(quiz.language, lang) })}
          </Small>
          <ul className="flex flex-wrap gap-x-4 gap-y-1" data-quiz-legend>
            {(["done", "in-progress", "planned", "none"] as const).map((w) => (
              <li key={w} className="flex items-center gap-1.5"><Dot work={w} /><Small className="text-muted-foreground">{words.legend[w]}</Small></li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {read.problems.length > 0 && (
        <div className="flex max-w-4xl flex-col gap-1 rounded-lg border border-destructive p-3" role="alert" data-block="quiz-problems" data-quiz-problems>
          <Small className="font-medium text-destructive">{words.problems}</Small>
          <ul className="flex flex-col gap-0.5">
            {read.problems.map((p) => <li key={p}><Small className="font-mono">{p}</Small></li>)}
          </ul>
        </div>
      )}

      <QuizGrowth
        quiz={quiz}
        ledgers={read.ledgers}
        words={words.growth}
        meta={words.tree.meta}
        level={words.tree.level}
        notesWords={{ parity: words.stageParity, open: words.stageOpen, accepted: words.stageAccepted }}
        stepState={words.stepState}
        onAsk={setAskLine}
      />

      <div className="flex max-w-4xl flex-col gap-8" data-block="quiz-texts">
        <QuizVision quiz={quiz} words={words} status={statusBadge} ask={askButton} />
        <QuizItems modules={quiz.modules} words={words} status={statusBadge} ask={askButton} />
        <QuizNotes quiz={quiz} ledgers={read.ledgers} words={words} ask={askButton} />
        <QuizVersions item={item} versions={read.versions} words={words.versions} lang={lang} />
      </div>
      {dialog}
      {notice}
    </div>
    {terminal}
    </div>
  )
}
