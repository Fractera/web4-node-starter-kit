"use client"
// @local — one branch of one element's product quiz, opened from the tree of its quiz page (871); it reads this quiz only

import { MessageSquareText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PopoverContent } from "@/components/ui/popover"
import { Small } from "@/components/ui/typography"
import { byKey, versions, type Entry } from "@/lib/web4-items/quiz-plan.mjs"
import type { ProductQuiz } from "@/lib/web4-items/product-quiz"
import { fill, way, type QuizGrowthWords } from "./quiz-growth.words"

// ОДНА ВЕТКА (шаг 871-4): её вопрос, чем она была и станет по версиям, без чего не работает, кому нужна, какие проверки её изменили и
// «Обсудить ветку». Номера связанных веток — кнопки: страница открывает ту ветку сама, человек не ищет её глазами.

type Props = {
  entry: Entry
  all: Entry[]
  quiz: ProductQuiz
  words: QuizGrowthWords
  /** Open another branch by its number. */
  onGo: (n: string) => void
  onAsk: (line: string) => void
  /** Another branch takes over: the keyboard focus stays with it. */
  moving: () => boolean
}

function Links({ title, list, words, onGo }: { title: string; list: Entry[]; words: QuizGrowthWords; onGo: (n: string) => void }) {
  if (!list.length) return null
  return (
    <div className="flex flex-col items-start gap-0.5" data-block="quiz-branch-links">
      <Small className="font-medium text-foreground">{title}</Small>
      {list.map((e) => (
        <Button key={e.node.n} type="button" variant="link" size="bare" className="h-auto min-h-6 justify-start p-0 text-left font-normal whitespace-normal" onClick={() => onGo(e.node.n ?? "")} data-quiz-go={e.node.n}>
          {e.node.n} {e.node.title} · {way(e.forms.map((f) => f.v)) || words.noVersion}
        </Button>
      ))}
    </div>
  )
}

export function QuizBranch({ entry, all, quiz, words, onGo, onAsk, moving }: Props) {
  const { node, forms, gone } = entry
  const map = byKey(all)
  const needed = [...new Set([...(node.needs ?? []), ...forms.flatMap((f) => f.needs)])].map((k) => map.get(k)).filter((e): e is Entry => !!e)
  const key = node.key
  const users = key ? all.filter((e) => (e.node.needs ?? []).includes(key) || e.forms.some((f) => f.needs.includes(key))) : []
  const proofs = versions(quiz).flatMap((s) => (s.proofs ?? []).filter((p) => (key && (p.about ?? []).includes(key)) || (node.why ?? []).includes(p.id)).map((p) => ({ ...p, v: s.n })))
  const path = way(forms.map((f) => f.v))
  return (
    <PopoverContent
      align="start"
      className="flex max-h-[min(28rem,var(--radix-popover-content-available-height))] w-[min(24rem,calc(100vw-2rem))] flex-col gap-3 overflow-y-auto"
      onCloseAutoFocus={(e) => { if (moving()) e.preventDefault() }}
      data-block="quiz-branch"
      data-quiz-branch={node.n}
    >
      <div className="flex flex-col gap-0.5" data-block="quiz-branch-head">
        <Small className="font-medium text-foreground"><span className="font-mono text-muted-foreground">{node.n}</span> {node.title}</Small>
        <Small className="text-muted-foreground tabular-nums">{path || words.noVersion}{gone === null ? "" : ` · ${fill(words.gone, { v: gone })}`}</Small>
      </div>
      {node.q && <Small className="text-foreground opacity-70">{node.q}</Small>}
      {forms.length > 1 ? (
        <ul className="flex flex-col gap-1" data-block="quiz-branch-forms">
          {forms.map((f) => <li key={f.v}><Small><span className="font-mono text-muted-foreground">v{f.v}</span> {f.a}</Small></li>)}
        </ul>
      ) : node.a && <Small>{node.a}</Small>}
      <Links title={words.needs} list={needed} words={words} onGo={onGo} />
      <Links title={words.neededBy} list={users} words={words} onGo={onGo} />
      {proofs.length > 0 && (
        <div className="flex flex-col gap-1" data-block="quiz-branch-proofs">
          <Small className="font-medium text-foreground">{words.proofs}</Small>
          {proofs.map((p) => (
            <Small key={p.id}><span className="font-mono text-muted-foreground">v{p.v}</span> {p.text} — {words.results[p.result === "confirmed" || p.result === "refuted" ? p.result : "none"]}</Small>
          ))}
        </div>
      )}
      <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => onAsk(fill(words.askBranch, { n: node.n ?? "", title: node.title ?? "" }))} data-quiz-ask-branch={node.n}>
        <MessageSquareText data-icon="inline-start" aria-hidden /> {words.discussBranch}
      </Button>
    </PopoverContent>
  )
}
