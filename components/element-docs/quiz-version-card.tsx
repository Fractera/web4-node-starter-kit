// @local — one version of one element's product on its quiz page (871): what works in it, what it must prove, what its test showed
import { CircleCheck, CircleDashed, CircleX, MessageSquareText, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Small } from "@/components/ui/typography"
import type { ProductQuiz, QuizProof, QuizStage, QuizStageState, QuizStepState, QuizTreeMark, QuizTreeNode } from "@/lib/web4-items/product-quiz"
import { isPlanned, versionCounts, type VersionCount } from "@/lib/web4-items/quiz-plan.mjs"
import { SIGN, fill, growth, type QuizGrowthWords } from "./quiz-growth.words"

// КАРТОЧКА ВЕРСИИ (шаг 871-4; Рома 2026-11-29: «какие первые версии продукта должны появиться и себя доказать»). Главное — что версия
// должна доказать и что показала проверка словами человека. Этап разработки и версия — одно: здесь и то, что раньше стояло в «Этапах».

const PROOF: Record<"confirmed" | "refuted" | "none", { icon: LucideIcon; tone: string }> = {
  confirmed: { icon: CircleCheck, tone: "text-success" },
  refuted: { icon: CircleX, tone: "text-destructive" },
  none: { icon: CircleDashed, tone: "text-muted-foreground" },
}
const STATE: Record<QuizStageState, "default" | "secondary" | "outline"> = { done: "secondary", testing: "default", current: "default", later: "outline" }

function Proof({ proof, words }: { proof: QuizProof; words: QuizGrowthWords }) {
  const result = proof.result ?? "none"
  const { icon: Icon, tone } = PROOF[result]
  return (
    <li className="flex gap-2" data-quiz-proof={proof.id} data-quiz-result={result}>
      <Icon className={`mt-0.5 size-4 shrink-0 ${tone}`} role="img" aria-label={words.results[result]} />
      <div className="flex min-w-0 flex-col gap-0.5" data-block="quiz-proof-text">
        <Small className="text-foreground">{proof.text}</Small>
        {proof.said && <Small className="border-l-2 border-border pl-2 text-muted-foreground">{proof.said}</Small>}
        {proof.effect && <Small className="text-muted-foreground"><span className="font-medium text-foreground">{words.effect}:</span> {proof.effect}</Small>}
      </div>
    </li>
  )
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1" data-block="quiz-version-part">
      <Small className="font-medium text-foreground">{title}</Small>
      {children}
    </div>
  )
}

export type VersionNotes = { lines: { id: string; text: string }[] }

export function QuizVersionCard({ stage, count, total, notes, words, stepState, onAsk }: {
  stage: QuizStage
  /** null — the branches have no versions yet, or the quiz has no tree. */
  count: VersionCount | null
  total: number
  /** Short lines about the references and their obligations (556-4, 594-6). */
  notes: VersionNotes
  words: QuizGrowthWords
  stepState: Record<QuizStepState, string>
  onAsk: (line: string) => void
}) {
  const named = { n: stage.n, name: stage.name }
  const changes = count ? growth(count) : ""
  return (
    <Card data-block="quiz-version-card" data-quiz-stage={stage.n}>
      <CardHeader className="gap-2">
        <CardTitle>{fill(words.version, { n: stage.n })} · {stage.name}</CardTitle>
        <div className="flex flex-wrap gap-1.5" data-block="quiz-version-state">
          <Badge variant={STATE[stage.state]} data-quiz-stage-state={stage.state}>{fill(words.states[stage.state], { date: stage.done?.date ?? "" })}</Badge>
          {stage.state !== "done" && (stage.status === "confirmed"
            ? <Badge variant="outline">{fill(words.agreed, { date: stage.confirmed?.date ?? "" })}</Badge>
            : <Badge variant="outline" data-quiz-draft>{words.draft}</Badge>)}
        </div>
        {count && (
          <Small className="text-muted-foreground tabular-nums" data-quiz-version-count>
            {fill(words.count, { alive: count.alive, total })}{changes && count.alive !== count.added ? ` (${changes})` : ""}
          </Small>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {stage.works && <Part title={words.works}><Small className="text-foreground">{stage.works}</Small></Part>}
        {stage.ready && <Part title={words.ready}><Small className="text-foreground">{stage.ready}</Small></Part>}
        {/* A quiz from before the versions is built as it was: only a cut tree owes its proofs. */}
        {(stage.proofs.length > 0 || (count && stage.state !== "done")) && (
          <Part title={words.proves}>
            {stage.proofs.length > 0
              ? <ul className="flex flex-col gap-2" data-block="quiz-proofs">{stage.proofs.map((p) => <Proof key={p.id} proof={p} words={words} />)}</ul>
              : <Small data-quiz-no-proofs>{words.noProofs}</Small>}
          </Part>
        )}
        {(stage.steps.length > 0 || stage.state === "current") && (
          <Part title={words.steps}>
            {stage.steps.length > 0 ? (
              <ul className="flex flex-col gap-0.5" data-quiz-stage-steps={stage.n}>
                {stage.steps.map((st) => <li key={st.number} data-quiz-stage-step={st.number}><Small><span className="font-mono">{st.number}</span> · {st.title} · {stepState[st.state]}</Small></li>)}
              </ul>
            ) : <Small className="text-muted-foreground">{words.noSteps}</Small>}
          </Part>
        )}
        {stage.items.length > 0 && <Small className="text-muted-foreground">{words.items}: {stage.items.join(", ")}</Small>}
        {notes.lines.map((l) => <Small key={l.id} className="text-muted-foreground" data-quiz-stage-note={l.id}>{l.text}</Small>)}
        <div className="flex flex-wrap gap-2" data-block="quiz-version-actions">
          {stage.proofs.length > 0 && (stage.state === "testing" || stage.state === "current") && (
            <Button type="button" size="sm" variant={stage.state === "testing" ? "default" : "outline"} onClick={() => onAsk(fill(words.askTest, named))} data-quiz-tell-test={stage.n}>
              {words.tellTest}
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => onAsk(fill(words.askVersion, named))} data-quiz-ask-version={stage.n}>
            <MessageSquareText data-icon="inline-start" aria-hidden /> {words.discussVersion}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

type Level = Record<QuizTreeMark | "nodes", number>
function levels(tree: QuizTreeNode[], depth = 1, out: Record<number, Level> = {}) {
  for (const n of tree) {
    const c = (out[depth] ??= { nodes: 0, answered: 0, agent: 0, open: 0 })
    c.nodes += 1
    c[n.mark] += 1
    levels(n.children, depth + 1, out)
  }
  return out
}

/** The whole plan: how big it is and how far it is filled; while it is not cut into versions — the way to do it. */
export function QuizPlanCard({ quiz, words, meta, level, onAsk }: {
  quiz: ProductQuiz
  words: QuizGrowthWords
  /** «{depth}», «{freedom}», «{version}» */
  meta: string
  /** «{level}», «{nodes}» */
  level: string
  onAsk: (line: string) => void
}) {
  const per = levels(quiz.tree)
  const planned = isPlanned(quiz)
  const { total, unplanned } = versionCounts(quiz)
  // What the last version holds; a branch a test took away is in the tree for history only.
  const nodes = planned ? total + unplanned : Object.values(per).reduce((sum, c) => sum + c.nodes, 0)
  const silent = quiz.stages.filter((s) => !s.done && !s.proofs.length).map((s) => s.n)
  return (
    <Card data-block="quiz-plan-card" data-quiz-planned={planned}>
      <CardHeader className="gap-2">
        <CardTitle>{planned ? words.whole : words.cutTitle}</CardTitle>
        <Small className="text-muted-foreground tabular-nums" data-quiz-plan-count>{fill(words.planCount, { branches: nodes, versions: quiz.stages.length })}</Small>
        <Small className="text-muted-foreground tabular-nums" data-quiz-tree-meta>
          {fill(meta, { depth: quiz.depth, freedom: quiz.freedom, version: quiz.version ? `${quiz.version.n}${quiz.version.date ? ` · ${quiz.version.date}` : ""}` : "—" })}
        </Small>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!planned && <Small className="text-foreground" data-quiz-cut-text>{words.cutText}</Small>}
        {planned && unplanned > 0 && <Small data-quiz-unplanned>{fill(words.unplanned, { count: unplanned })}</Small>}
        {planned && silent.length > 0 && <Small data-quiz-silent>{fill(words.silent, { list: silent.join(", ") })}</Small>}
        <ul className="flex flex-col gap-0.5" data-quiz-tree-levels>
          {Object.keys(per).map(Number).sort((a, b) => a - b).map((l) => (
            <li key={l}>
              <Small className="text-muted-foreground tabular-nums">
                {fill(level, { level: l, nodes: per[l].nodes })} · {SIGN.answered} {per[l].answered} · {SIGN.agent} {per[l].agent} · {SIGN.open} {per[l].open}
              </Small>
            </li>
          ))}
        </ul>
        {!planned && (
          <Button type="button" size="sm" className="self-start" onClick={() => onAsk(words.askCut)} data-quiz-cut>
            {words.cut}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
