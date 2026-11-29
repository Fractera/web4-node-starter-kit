"use client"
// @local — how one element's product grows by versions, the first thing on its quiz page (871): the band, the tree and the version's card

import { useMemo, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { H2, Small } from "@/components/ui/typography"
import type { ProductQuiz, QuizLedgers, QuizStageState, QuizStepState } from "@/lib/web4-items/product-quiz"
import { currentVersion, isPlanned, versionCounts } from "@/lib/web4-items/quiz-plan.mjs"
import { cn } from "@/lib/utils"
import { fill, growth, type QuizGrowthWords } from "./quiz-growth.words"
import { QuizPlanCard, QuizVersionCard, type VersionNotes } from "./quiz-version-card"
import { QuizVersionTree } from "./quiz-version-tree.client"

// КАК РАСТЁТ ПРОДУКТ (шаг 871-4; Рома 2026-11-29: «сначала на основе огромного дерева квиз появляется минимальное … пока … не дойдём до
// окончательного плана»). Лента — как годичные кольца на срезе: ширина полосы — сколько веток версия добавляет, высота — сколько их уже
// живёт, тон — состояние. Она и есть выбор версии (вкладки shadcn: стрелки клавиатуры). Под ней дерево выбранной версии и её карточка;
// на узком экране карточка первой. Открывается версия, которая строится; версий ещё нет — весь план и приглашение разрезать его.

const WHOLE = "whole"
const TONE: Record<QuizStageState, string> = { done: "bg-success", testing: "bg-warning", current: "bg-primary", later: "bg-muted-foreground/30" }
const BAR = { low: 6, grow: 26 }

function Ring({ value, weight, height, tone, short, more = "", name, label }: {
  value: string; weight: number; height: number; tone: string; short: string; more?: string; name: string; label: string
}) {
  return (
    <TabsTrigger
      value={value}
      aria-label={label}
      style={{ flexGrow: weight, flexBasis: 0 }}
      className="h-auto min-w-8 flex-col items-stretch justify-end gap-1.5 px-1 py-1.5 text-left data-[state=active]:bg-muted data-[state=active]:shadow-none dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-muted @2xl:min-w-24 @2xl:px-2"
      data-quiz-ring={value}
    >
      <span className={cn("block w-full rounded-sm", tone)} style={{ height }} aria-hidden />
      <span className="tabular-nums">{short}<span className="hidden @2xl:inline">{more}</span></span>
      {/* Two lines are kept for every name: the bars stand on one line and no name is cut short. */}
      <span className="hidden min-h-[2lh] w-full font-normal whitespace-normal text-muted-foreground @2xl:line-clamp-2">{name}</span>
    </TabsTrigger>
  )
}

export function QuizGrowth({ quiz, ledgers, words, meta, level, notesWords, stepState, onAsk }: {
  quiz: ProductQuiz
  ledgers: QuizLedgers
  words: QuizGrowthWords
  meta: string
  level: string
  /** «{count}», «{total}» · «{ids}» · «{ids}» (556-4, 594-6). */
  notesWords: { parity: string; open: string; accepted: string }
  stepState: Record<QuizStepState, string>
  onAsk: (line: string) => void
}) {
  const hasTree = quiz.tree.length > 0
  const planned = isPlanned(quiz)
  const { versions: counts, total, unplanned } = useMemo(() => versionCounts(quiz), [quiz])
  const now = currentVersion(quiz) ?? quiz.stages.at(-1)?.n ?? null
  const [picked, setPicked] = useState(now !== null && (planned || !hasTree) ? String(now) : WHOLE)
  const [focus, setFocus] = useState<string | null>(null)

  if (!hasTree && !quiz.stages.length) return null
  const stage = quiz.stages.find((s) => String(s.n) === picked) ?? null
  const countOf = (n: number) => (planned ? counts.find((c) => c.n === n) ?? null : null)
  const show = (value: string, branch: string | null = null) => { setPicked(value); setFocus(branch) }

  const scenarios = quiz.references?.scenarios ?? []
  const byId = new Map(ledgers.obligations.map((o) => [o.id, o]))
  const notesOf = (n: number, accepted: string[]): VersionNotes => {
    const mine = scenarios.filter((o) => o.stage === n)
    const open = [...new Set(mine.flatMap((o) => o.obligations))].filter((id) => {
      const o = byId.get(id)
      return !!o && o.required && !["verified", "blocked", "out-of-scope"].includes(o.status) && !accepted.includes(id)
    })
    return { lines: [
      ...(scenarios.length ? [{ id: "parity", text: fill(notesWords.parity, { count: mine.length, total: scenarios.length }) }] : []),
      ...(open.length ? [{ id: "open", text: fill(notesWords.open, { ids: open.join(", ") }) }] : []),
      ...(accepted.length ? [{ id: "accepted", text: fill(notesWords.accepted, { ids: accepted.join(", ") }) }] : []),
    ] }
  }

  // Without versions in the branches every version shows the whole plan beside its card: the tree does not know them yet.
  const treeVersion = stage && planned ? stage.n : null
  return (
    <section className="@container flex flex-col gap-4" aria-labelledby="quiz-growth" data-block="quiz-growth" data-quiz-planned={planned}>
      <div className="flex flex-col gap-1" data-block="quiz-growth-head">
        <H2 variant="ui" id="quiz-growth">{words.title}</H2>
        <Small className="max-w-3xl text-muted-foreground">{words.lead}{planned ? ` ${words.widths}` : ""}</Small>
      </div>
      {!hasTree && <Small className="text-muted-foreground" data-quiz-tree="empty">{words.noTree}</Small>}
      <Tabs value={picked} onValueChange={(v) => show(v)} className="gap-5" data-block="quiz-growth-tabs">
        {quiz.stages.length > 0 && <TabsList className="h-auto w-full items-end justify-start gap-1 overflow-x-auto rounded-none bg-transparent p-0 @2xl:overflow-visible" aria-label={words.title}>
          {hasTree && <Ring value={WHOLE} weight={0.001} height={BAR.low + BAR.grow} tone="border border-border bg-muted" short={String(planned ? total + unplanned : countAll(quiz.tree))} name={words.whole} label={words.whole} />}
          {quiz.stages.map((s) => {
            const c = countOf(s.n)
            const share = c && total ? c.alive / total : s === quiz.stages.at(-1) ? 1 : (quiz.stages.indexOf(s) + 1) / quiz.stages.length
            const state = fill(words.states[s.state], { date: s.done?.date ?? "" })
            return (
              <Ring
                key={s.n}
                value={String(s.n)}
                weight={c ? Math.max(1, c.added + c.grown) : 1}
                height={BAR.low + Math.round(BAR.grow * share)}
                tone={TONE[s.state]}
                short={`v${s.n}`}
                more={c && growth(c) ? ` ${growth(c)}` : ""}
                name={s.name}
                label={`${fill(words.version, { n: s.n })}, ${s.name}, ${state}${c ? `, ${fill(words.count, { alive: c.alive, total })}` : ""}`}
              />
            )
          })}
        </TabsList>}
        {quiz.stages.length > 0 && <ul className="flex flex-wrap gap-x-4 gap-y-1" data-block="quiz-growth-legend">
          {(["done", "testing", "current", "later"] as const).filter((st) => quiz.stages.some((s) => s.state === st)).map((st) => (
            <li key={st} className="flex items-center gap-1.5"><span className={cn("size-2.5 rounded-sm", TONE[st])} aria-hidden /><Small className="text-muted-foreground">{words.legend[st]}</Small></li>
          ))}
        </ul>}
        <TabsContent key={picked} value={picked} className={cn("flex min-w-0 flex-col gap-6", hasTree && "@3xl:grid @3xl:grid-cols-[minmax(0,1fr)_20rem] @3xl:items-start")}>
          <div className="min-w-0 @3xl:order-2" data-block="quiz-growth-card">
            {stage
              ? <QuizVersionCard stage={stage} count={countOf(stage.n)} total={total} notes={notesOf(stage.n, stage.done?.openObligations ?? [])} words={words} stepState={stepState} onAsk={onAsk} />
              : <QuizPlanCard quiz={quiz} words={words} meta={meta} level={level} onAsk={onAsk} />}
          </div>
          {hasTree && <QuizVersionTree quiz={quiz} version={treeVersion} words={words} focus={focus} onFocus={setFocus} onAway={(n) => show(WHOLE, n)} onAsk={onAsk} />}
        </TabsContent>
      </Tabs>
    </section>
  )
}

const countAll = (tree: ProductQuiz["tree"]): number => tree.reduce((sum, n) => sum + 1 + countAll(n.children), 0)
