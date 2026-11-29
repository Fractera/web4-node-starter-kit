"use client"
// @local — the tree of one version of one element's product, on its quiz page (871); `npm run quiz:tree -- v <N>` prints the same

import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Label } from "@/components/ui/label"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { H3, Small } from "@/components/ui/typography"
import { aliveIn, entries, isPlanned, versionTree, versions, without, type Entry, type VersionNode } from "@/lib/web4-items/quiz-plan.mjs"
import type { ProductQuiz, QuizTreeMark } from "@/lib/web4-items/product-quiz"
import { cn } from "@/lib/utils"
import { QuizBranch } from "./quiz-branch.client"
import { CHANGE, SIGN, fill, growth, way, type QuizGrowthWords } from "./quiz-growth.words"

// ДЕРЕВО ВЕРСИИ (шаг 871-4; Рома 2026-11-29: «ваше полное дерево должно быть представлено … в виде деревьев предыдущего уровня»). Дерево
// одно, версия показывает только своё: новое и выросшее — в полный тон с текстом, прежнее — тихо, одними названиями. `version === null`
// — весь план. Модуль сворачивается; открыт, если в нём есть новое или всё дерево небольшое. Только чтение: квиз меняет агент.

/** A tree this small is open whole. */
const SMALL = 40

type Ctx = {
  quiz: ProductQuiz
  version: number | null
  /** The tree is cut into versions: only then a branch shows its way through them. */
  planned: boolean
  words: QuizGrowthWords
  all: Entry[]
  byNumber: Map<string, Entry>
  focus: string | null
  onFocus: (n: string | null) => void
  go: (n: string) => void
  onAsk: (line: string) => void
  onlyNew: boolean
  moving: () => boolean
}

const count = (node: VersionNode): { added: number; grown: number; dropped: number; all: number } =>
  node.children.map(count).reduce((s, c) => ({ added: s.added + c.added, grown: s.grown + c.grown, dropped: 0, all: s.all + c.all }),
    { added: node.change === "new" ? 1 : 0, grown: node.change === "grown" ? 1 : 0, dropped: 0, all: 1 })
const fresh = (node: VersionNode) => { const c = count(node); return c.added + c.grown > 0 }

function Row({ node, ctx, module = false }: { node: VersionNode; ctx: Ctx; module?: boolean }) {
  const { version, words, focus } = ctx
  const entry = ctx.byNumber.get(node.n)
  const open = focus === node.n
  const news = version !== null && node.change !== "same"
  const gone = entry?.gone ?? null
  const label = node.change !== "same" && version !== null ? `${words.signs[node.change]}, ` : ""
  return (
    <Popover open={open} onOpenChange={(o) => ctx.onFocus(o ? node.n : null)}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="bare"
          id={`quiz-branch-${node.n}`}
          aria-label={`${label}${words.marks[node.mark as QuizTreeMark] ?? ""}, ${node.n} ${node.title}`}
          className={cn("h-auto min-h-8 min-w-0 flex-1 scroll-mt-24 items-baseline justify-start gap-2 rounded-md px-1.5 py-1 text-left font-normal whitespace-normal", (module || news) && "font-medium", version !== null && !news && !module && "opacity-60 hover:opacity-100 aria-expanded:opacity-100")}
        >
          {version !== null && <span className={cn("w-3 shrink-0 text-center", node.change === "new" ? "text-success" : "text-primary")} aria-hidden>{CHANGE[node.change]}</span>}
          <span className="w-4 shrink-0 text-center text-muted-foreground" aria-hidden>{SIGN[node.mark as QuizTreeMark] ?? "?"}</span>
          <span className="shrink-0 font-mono text-muted-foreground tabular-nums">{node.n}</span>
          <span className="min-w-0 flex-1">{node.title}</span>
          {ctx.planned && (version === null || node.path.length > 1 || gone !== null) && (
            <span className="shrink-0 font-mono text-xs font-normal text-muted-foreground tabular-nums">{way(node.path) || words.noVersion}{gone === null ? "" : ` ✕v${gone}`}</span>
          )}
        </Button>
      </PopoverTrigger>
      {open && entry && <QuizBranch entry={entry} all={ctx.all} quiz={ctx.quiz} words={words} onGo={ctx.go} onAsk={ctx.onAsk} moving={ctx.moving} />}
    </Popover>
  )
}

/** What the branch is there, under its row: whole plan — its answer; a version — only what is new in it. */
function Text({ node, ctx }: { node: VersionNode; ctx: Ctx }) {
  const news = ctx.version !== null && node.change !== "same"
  if ((ctx.version !== null && !news) || !node.text) return null
  // Under the number of its row: the signs stand in a column of their own.
  return (
    <div className={cn("flex flex-col gap-0.5 pb-1.5", ctx.version === null ? "pl-7.5" : "pl-12.5")} data-block="quiz-tree-text">
      <Small className={news ? "text-foreground" : "text-foreground opacity-70"}>{node.whole ? "" : `${ctx.words.simpler}: `}{node.text}</Small>
      {node.before && <Small className="text-foreground opacity-60">{ctx.words.was}: {node.before}</Small>}
    </div>
  )
}

function Branches({ nodes, ctx }: { nodes: VersionNode[]; ctx: Ctx }) {
  return (
    <ul className="ml-3 flex flex-col border-l border-border pl-1" data-block="quiz-tree-branch">
      {nodes.filter((n) => !ctx.onlyNew || fresh(n)).map((n) => (
        <li key={n.n} className="flex flex-col" data-quiz-node={n.n} data-quiz-change={n.change} data-quiz-mark={n.mark}>
          <div className="flex" data-block="quiz-tree-row"><Row node={n} ctx={ctx} /></div>
          <Text node={n} ctx={ctx} />
          {n.children.length > 0 && <Branches nodes={n.children} ctx={ctx} />}
        </li>
      ))}
    </ul>
  )
}

export function QuizVersionTree({ quiz, version, words, focus, onFocus, onAway, onAsk }: {
  quiz: ProductQuiz
  version: number | null
  words: QuizGrowthWords
  focus: string | null
  onFocus: (n: string | null) => void
  /** A branch that does not live in this version was asked for: the page shows the whole plan. */
  onAway: (n: string) => void
  onAsk: (line: string) => void
}) {
  const [folds, setFolds] = useState<Record<string, boolean>>({})
  const [onlyNew, setOnlyNew] = useState(false)
  // ✗ 871-4, found by logs/871/keys.mjs: the window of the first branch gave the keyboard focus back to its row AFTER the second one had
  // opened, and that closed the second. The give-back is skipped for a moment after a link — the flag must outlive the render.
  const movedAt = useRef(0)
  const all = useMemo(() => entries(quiz), [quiz])
  const byNumber = useMemo(() => new Map(all.map((e) => [e.node.n ?? "", e])), [all])
  const nodes = useMemo(() => versionTree(quiz, version), [quiz, version])
  const first = version !== null && versions(quiz)[0]?.n === version
  const small = nodes.reduce((sum, n) => sum + count(n).all, 0) <= SMALL

  // The asked branch is brought into view once its module is open.
  useEffect(() => {
    if (focus) document.getElementById(`quiz-branch-${focus}`)?.scrollIntoView({ block: "nearest" })
  }, [focus])

  const go = (n: string) => {
    movedAt.current = Date.now()
    const e = byNumber.get(n)
    if (version !== null && e && !aliveIn(e, version)) return onAway(n)
    setFolds((f) => ({ ...f, [n.split(".")[0]]: true }))
    onFocus(n)
  }
  const ctx: Ctx = { quiz, version, planned: isPlanned(quiz), words, all, byNumber, focus, onFocus, go, onAsk: (line) => { onFocus(null); onAsk(line) }, onlyNew: onlyNew && !first, moving: () => Date.now() - movedAt.current < 400 }
  const shown = nodes.filter((n) => !ctx.onlyNew || fresh(n))
  const leaves = version === null ? [] : all.filter((e) => e.node.gone === version)
  const lacks = version === null ? [] : without(quiz, version)

  return (
    <section className="flex min-w-0 flex-col gap-3" aria-label={version === null ? words.whole : fill(words.treeTitle, { n: version })} data-block="quiz-version-tree" data-quiz-tree={version ?? "whole"}>
      <div className="flex flex-wrap items-center justify-between gap-2" data-block="quiz-version-tree-head">
        <H3 variant="ui">{version === null ? words.whole : fill(words.treeTitle, { n: version })}</H3>
        {version !== null && !first && (
          <div className="flex items-center gap-2" data-block="quiz-only-new">
            <Switch id="quiz-only-new" checked={onlyNew} onCheckedChange={setOnlyNew} />
            <Label htmlFor="quiz-only-new" className="font-normal text-muted-foreground">{words.onlyNew}</Label>
          </div>
        )}
      </div>
      {shown.length === 0 && <Small className="text-muted-foreground">{words.nothingNew}</Small>}
      <ul className="flex flex-col divide-y divide-border border-y border-border" data-block="quiz-tree-modules">
        {shown.map((n) => {
          const c = count(n)
          const open = folds[n.n] ?? (small || (version !== null && !first && fresh(n)) || focus?.split(".")[0] === n.n)
          const numbers = version === null ? String(c.all) : `${growth(c)}${c.all > c.added ? ` · ${c.all}` : ""}`
          return (
            <li key={n.n} className="py-1" data-quiz-node={n.n} data-quiz-change={n.change} data-quiz-mark={n.mark}>
              <Collapsible open={open} onOpenChange={(o) => setFolds((f) => ({ ...f, [n.n]: o }))}>
                <div className="flex items-center gap-1" data-block="quiz-tree-module">
                  <CollapsibleTrigger asChild disabled={!n.children.length}>
                    <Button type="button" variant="ghost" size="icon" className="group/fold aria-expanded:bg-transparent disabled:opacity-0 dark:aria-expanded:bg-transparent" aria-label={fill(words.fold, { n: n.n, title: n.title })}>
                      <ChevronRight className="transition-transform group-data-[state=open]/fold:rotate-90" aria-hidden />
                    </Button>
                  </CollapsibleTrigger>
                  <Row node={n} ctx={ctx} module />
                  <Small className="shrink-0 pr-1 font-mono text-muted-foreground tabular-nums" data-quiz-module-count={n.n}>{numbers}</Small>
                </div>
                <div className="pl-9" data-block="quiz-tree-module-text"><Text node={n} ctx={ctx} /></div>
                <CollapsibleContent className="pl-5"><Branches nodes={n.children} ctx={ctx} /></CollapsibleContent>
              </Collapsible>
            </li>
          )
        })}
      </ul>
      {leaves.length > 0 && <Small data-quiz-leaves>{words.leaves}: {leaves.map((e) => `${e.node.n} ${e.node.title}${e.node.why?.length ? ` (${e.node.why.join(", ")})` : ""}`).join(" · ")}</Small>}
      {lacks.length > 0 && <Small className="text-muted-foreground" data-quiz-lacks>{words.lacks}: {lacks.map((x) => `${x.n} ${x.title}${x.from === null ? "" : ` (v${x.from})`}`).join(" · ")}</Small>}
      <ul className="flex flex-wrap gap-x-4 gap-y-1" data-block="quiz-tree-legend">
        {version !== null && (["new", "grown"] as const).map((c) => <li key={c}><Small className="text-muted-foreground">{CHANGE[c]} {words.signs[c]}</Small></li>)}
        {(["answered", "agent", "open"] as const).map((m) => <li key={m}><Small className="text-muted-foreground">{SIGN[m]} {words.marks[m]}</Small></li>)}
      </ul>
    </section>
  )
}
