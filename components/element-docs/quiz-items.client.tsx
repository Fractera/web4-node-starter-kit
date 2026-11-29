"use client"
// @local — the items of one element's product quiz on its quiz page (536), each with the dot of its work; it reads this quiz only

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { H2, H3, P, Small } from "@/components/ui/typography"
import type { QuizItem, QuizModule, QuizStatus, QuizWork } from "@/lib/web4-items/product-quiz"
import type { ProductQuizWords } from "./product-quiz.words"
import { fill } from "./quiz-growth.words"

// 🔒 Colours are the core theme's tokens, light and dark: done — success, in progress — warning, planned — tone-reach, none — an empty
// ring. The colour is never the only carrier: the dot has its words as the label and in the hover.
const DOT: Record<QuizWork, string> = {
  done: "bg-success",
  "in-progress": "bg-warning",
  planned: "bg-tone-reach",
  none: "border border-muted-foreground bg-transparent",
}

export function Dot({ work }: { work: QuizWork }) {
  return <span className={`inline-block size-2.5 shrink-0 rounded-full ${DOT[work]}`} aria-hidden />
}

// 🔒 HOVER FOR A MOUSE, A PRESS FOR A FINGER (536-2, measured): with plain mouse handlers the hover opened the window and the click
// that followed toggled it shut — and a phone sends a compatibility hover before every tap, so a tap closed it at once. Hover reacts
// only to `pointerType === "mouse"`; a mouse click keeps it open; a tap and the keyboard (click with `detail === 0`) toggle it. Closing
// on leave waits a moment, so the pointer can cross the gap from the dot to the window.
function ItemWork({ it, words }: { it: QuizItem; words: ProductQuizWords }) {
  const [open, setOpen] = useState(false)
  const pointer = useRef("mouse")
  const closing = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stay = () => {
    if (closing.current) clearTimeout(closing.current)
    closing.current = null
  }
  const hoverIn = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return
    stay()
    setOpen(true)
  }
  const hoverOut = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return
    stay()
    closing.current = setTimeout(() => setOpen(false), 150)
  }
  useEffect(() => stay, [])
  const numbers = it.steps.filter((s) => s.state === it.work).map((s) => s.number).join(", ")
  const label = fill(words.work[it.work], { step: numbers })
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-full hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        aria-label={label}
        onPointerDown={(e) => { pointer.current = e.pointerType }}
        onPointerEnter={hoverIn}
        onPointerLeave={hoverOut}
        onClick={(e) => {
          e.preventDefault()
          const byMouse = e.detail > 0 && pointer.current === "mouse"
          setOpen((o) => (byMouse ? true : !o))
        }}
        data-quiz-dot={it.work}
      >
        <Dot work={it.work} />
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-80 flex-col gap-2" onPointerEnter={hoverIn} onPointerLeave={hoverOut} data-quiz-steps={it.id}>
        <Small className="font-medium">{label}</Small>
        {it.steps.length > 0 ? (
          <>
            <Small className="text-muted-foreground">{words.stepsTitle}</Small>
            <ul className="flex flex-col gap-1">
              {it.steps.map((s) => (
                <li key={`${s.number}-${s.state}`} className="flex items-start gap-2" data-quiz-step={s.number}>
                  <span className="pt-1"><Dot work={s.state} /></span>
                  <Small>
                    <span className="font-mono">{s.number}</span> · {s.title} · {words.stepState[s.state]}
                    {s.commit ? ` · ${fill(words.commit, { commit: s.commit })}` : ""}
                  </Small>
                </li>
              ))}
            </ul>
          </>
        ) : !it.builtBefore && <Small className="text-muted-foreground">{words.noSteps}</Small>}
        {it.builtBefore && <Small className="text-muted-foreground">{fill(words.builtBefore, { where: it.builtBefore })}</Small>}
      </PopoverContent>
    </Popover>
  )
}

/** The address of an item, an actor or a question on this page. */
export const anchor = (id: string) => `quiz-${id}`

export function QuizItems({ modules, words, status, ask }: {
  modules: QuizModule[]
  words: ProductQuizWords
  status: (s: QuizStatus, date?: string) => ReactNode
  ask: (line: string, id: string) => ReactNode
}) {
  return modules.map((m) => (
    <section key={m.slug} className="flex flex-col gap-3" data-block="quiz-module" data-quiz-module={m.slug}>
      <H2 variant="ui">{m.title}</H2>
      {m.text && <Small className="text-muted-foreground">{m.text}</Small>}
      <ul className="flex flex-col">
        {m.items.map((it) => (
          <li key={it.id} id={anchor(it.id)} className="flex flex-col gap-1.5 border-b border-border py-3 last:border-b-0" data-quiz-item={it.id}>
            <div className="flex flex-wrap items-center gap-2" data-block="quiz-item-head">
              <ItemWork it={it} words={words} />
              <span className="font-mono text-[length:var(--fs-small)] text-muted-foreground">{it.id}</span>
              <H3 variant="ui">{it.title}</H3>
              <Badge variant="outline">{words.kinds[it.kind]}</Badge>
              {status(it.status, it.confirmed?.date)}
              {ask(fill(words.askItem, { id: it.id, title: it.title }), it.id)}
            </div>
            {it.text && <P className="my-0">{it.text}</P>}
            {it.acceptance && <Small className="text-muted-foreground">{words.acceptance}: {it.acceptance}</Small>}
            {it.dependsOn.length > 0 && (
              <Small className="text-muted-foreground">
                {words.dependsOn}:{" "}
                {it.dependsOn.map((d, i) => (
                  <span key={d}>{i > 0 && ", "}<a href={`#${anchor(d)}`} className="underline underline-offset-4">{d}</a></span>
                ))}
              </Small>
            )}
            {it.builtBefore && <Small className="text-muted-foreground" data-quiz-built-before>{fill(words.builtBefore, { where: it.builtBefore })}</Small>}
          </li>
        ))}
      </ul>
    </section>
  ))
}
