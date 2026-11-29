// @local — the texts of one element's product quiz on its quiz page (536, 556-4): vision, people, questions, references, decisions
import type { ReactNode } from "react"
import { H2, P, Small } from "@/components/ui/typography"
import type { ProductQuiz, QuizLedgers, QuizReferences, QuizStatus } from "@/lib/web4-items/product-quiz"
import type { ProductQuizWords } from "./product-quiz.words"
import { anchor } from "./quiz-items.client"
import { fill } from "./quiz-growth.words"

type Ask = (line: string, id: string) => ReactNode

/** Who the product is for and what it is: above the items. */
export function QuizVision({ quiz, words, status, ask }: { quiz: ProductQuiz; words: ProductQuizWords; status: (s: QuizStatus) => ReactNode; ask: Ask }) {
  return (
    <>
  <section className="flex flex-col gap-3" data-block="quiz-vision" data-quiz-vision>
    <div className="flex items-center gap-2" data-block="quiz-vision-head">
      <H2 variant="ui">{words.vision}</H2>
      {status(quiz.vision.status)}
      {ask(words.askVision, "vision")}
    </div>
    <P>{quiz.vision.text}</P>
  </section>
  {quiz.actors.length > 0 && (
    <section className="flex flex-col gap-3" data-block="quiz-actors" data-quiz-actors>
      <H2 variant="ui">{words.actors}</H2>
      <ul className="flex flex-col gap-2">
        {quiz.actors.map((a) => (
          <li key={a.id} id={anchor(a.id)} className="flex flex-col gap-0.5">
            <Small className="font-medium"><span className="font-mono text-muted-foreground">{a.id}</span> {a.name}</Small>
            <Small className="text-muted-foreground">{a.text}</Small>
          </li>
        ))}
      </ul>
    </section>
  )}
    </>
  )
}

/** Below the items: what is still open, the references, what is not now and what was decided. */
export function QuizNotes({ quiz, ledgers, words, ask }: { quiz: ProductQuiz; ledgers: QuizLedgers; words: ProductQuizWords; ask: Ask }) {
  return (
    <>
  {quiz.openQuestions.length > 0 && (
    <section className="flex flex-col gap-3" data-block="quiz-questions" data-quiz-questions>
      <H2 variant="ui">{words.openQuestions}</H2>
      <ul className="flex flex-col gap-2">
        {quiz.openQuestions.map((o) => (
          <li key={o.id} id={anchor(o.id)} className="flex flex-col gap-0.5">
            <div className="flex items-start gap-1" data-block="quiz-question">
              <Small><span className="font-mono text-muted-foreground">{o.id}</span> {o.text}</Small>
              {ask(fill(words.askQuestion, { id: o.id, text: o.text }), o.id)}
            </div>
            {o.about.length > 0 && (
              <Small className="text-muted-foreground">
                {o.about.map((d, i) => <span key={d}>{i > 0 && ", "}<a href={`#${anchor(d)}`} className="underline underline-offset-4">{d}</a></span>)}
              </Small>
            )}
          </li>
        ))}
      </ul>
    </section>
  )}
      {quiz.references && <References refs={quiz.references} ledgers={ledgers} words={words} />}
  {quiz.slices.length > 0 && (
    <section className="flex flex-col gap-3" data-block="quiz-slices" data-quiz-slices>
      <H2 variant="ui">{words.slices}</H2>
      <ul className="flex flex-col gap-1">
        {quiz.slices.map((s) => <li key={s.id}><Small><span className="font-mono text-muted-foreground">{s.id}</span> {s.name}: {s.items.join(", ")}</Small></li>)}
      </ul>
    </section>
  )}
  {quiz.notNow.length > 0 && (
    <section className="flex flex-col gap-3" data-block="quiz-not-now" data-quiz-not-now>
      <H2 variant="ui">{words.notNow}</H2>
      <ul className="flex flex-col gap-1">
        {quiz.notNow.map((n) => <li key={n.id}><Small><span className="font-mono text-muted-foreground">{n.id}</span> {n.text}</Small></li>)}
      </ul>
    </section>
  )}
  {quiz.decisions.length > 0 && (
    <section className="flex flex-col gap-3" data-block="quiz-decisions" data-quiz-decisions>
      <H2 variant="ui">{words.decisions}</H2>
      <ul className="flex flex-col gap-2">
        {quiz.decisions.map((d) => (
          <li key={`${d.date}-${d.said}`} className="flex flex-col gap-0.5">
            <Small className="text-muted-foreground">{d.date}</Small>
            <Small>{d.said}</Small>
            {d.gist && <Small className="text-muted-foreground">{d.gist}</Small>}
          </li>
        ))}
      </ul>
    </section>
  )}
    </>
  )
}

function References({ refs, ledgers, words }: { refs: QuizReferences; ledgers: QuizLedgers; words: ProductQuizWords }) {
  // 594-6: the ledgers of REA on this machine beside the quiz. Only shown here — the element's guard `check:product` reconciles them.
  const byObligation = new Map(ledgers.obligations.map((o) => [o.id, o]))
  const checked = ledgers.ledgers > 0
  const obligationsOf = (ids: string[]) => checked
    ? fill(words.obligations, { total: ids.length, verified: ids.filter((id) => byObligation.get(id)?.status === "verified").length })
    : fill(words.obligationsCount, { total: ids.length })
  return (
<section className="flex flex-col gap-3" data-block="quiz-references" data-quiz-references>
  <H2 variant="ui">{words.references}</H2>
  <Small className="text-muted-foreground">{words.referencesLead}</Small>
  <Small data-quiz-parity>
    {fill(words.coverage, {
      covered: refs.areas.filter((a) => refs.scenarios.some((o) => o.area === a.id)).length,
      areas: refs.areas.length,
      assigned: refs.scenarios.filter((o) => o.stage !== null).length,
      total: refs.scenarios.length,
      later: refs.scenarios.filter((o) => o.notNow).length,
    })}
  </Small>
  {!checked && (refs.products.some((p) => p.study) || refs.scenarios.some((o) => o.obligations.length > 0)) && (
    <Small className="text-muted-foreground" data-quiz-no-ledger>{words.noLedger}</Small>
  )}
  <ul className="flex flex-col gap-1">
    {refs.products.map((p) => (
      <li key={p.id} data-quiz-reference={p.id}>
        <Small>
          <span className="font-mono text-muted-foreground">{p.id}</span> {p.name} · {words.referenceRules[p.rules] ?? p.rules} ·{" "}
          {words.referenceSources[p.source] ?? p.source}
        </Small>
      </li>
    ))}
  </ul>
  {refs.areas.map((a) => (
    <div key={a.id} className="flex flex-col gap-1" data-block="quiz-reference-area">
      <P className="font-medium">{a.name}</P>
      <ul className="flex flex-col gap-1">
        {refs.scenarios.filter((o) => o.area === a.id).map((o) => (
          <li key={o.id}>
            <Small>
              <span className="font-mono text-muted-foreground">{o.id}</span> {o.name} — {words.seenIn} {o.seenIn.join(", ")} ·{" "}
              {o.stage !== null ? `${words.stageShort} ${o.stage}` : o.notNow ? words.notNow : "—"}
              {o.obligations.length > 0 && <span data-quiz-obligations={o.id}> · {obligationsOf(o.obligations)}</span>}
            </Small>
          </li>
        ))}
      </ul>
    </div>
  ))}
  {refs.unknowns.length > 0 && (
    <div className="flex flex-col gap-1" data-block="quiz-unknowns">
      <P className="font-medium">{words.unknowns}</P>
      <ul className="flex flex-col gap-1">
        {refs.unknowns.map((u) => (
          <li key={u.id}>
            <Small><span className="font-mono text-muted-foreground">{u.id}</span> {u.text} → {u.question || u.decision}</Small>
          </li>
        ))}
      </ul>
    </div>
  )}
</section>
  )
}
