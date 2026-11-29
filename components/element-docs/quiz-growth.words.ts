import type { QuizStageState, QuizTreeMark } from "@/lib/web4-items/product-quiz"

// Words and small shared pieces of the block «How the product grows» of the quiz page (core step 871). Types only and pure functions: the
// dictionary picks the words on the server (`_i18n/product-quiz.i18n.ts`).

export type QuizGrowthWords = {
  title: string
  lead: string
  /** Added to the lead once the tree is cut. */
  widths: string
  /** What the tones of the band mean. */
  legend: Record<QuizStageState, string>
  whole: string
  /** «{n}» */
  version: string
  /** «{date}» in `done`. */
  states: Record<QuizStageState, string>
  draft: string
  /** «{date}» */
  agreed: string
  /** «{alive}», «{total}» */
  count: string
  works: string
  ready: string
  proves: string
  noProofs: string
  results: Record<"confirmed" | "refuted" | "none", string>
  effect: string
  steps: string
  noSteps: string
  items: string
  discussVersion: string
  tellTest: string
  discussBranch: string
  cutTitle: string
  cutText: string
  cut: string
  /** «{branches}», «{versions}» */
  planCount: string
  /** «{count}» */
  unplanned: string
  /** «{list}» */
  silent: string
  noTree: string
  /** «{n}» */
  treeTitle: string
  onlyNew: string
  nothingNew: string
  was: string
  simpler: string
  noVersion: string
  /** «{v}» */
  gone: string
  leaves: string
  lacks: string
  signs: Record<"new" | "grown", string>
  marks: Record<QuizTreeMark, string>
  needs: string
  neededBy: string
  proofs: string
  /** «{n}», «{title}» — the fold of a module. */
  fold: string
  /** The lines the window of a wish opens with: «{n}», «{title}», «{name}». */
  askBranch: string
  askVersion: string
  askTest: string
  askCut: string
}

export const SIGN: Record<QuizTreeMark, string> = { answered: "✓", agent: "◇", open: "○" }
export const CHANGE: Record<"new" | "grown" | "same", string> = { new: "+", grown: "↑", same: "" }

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all))

/** «+31 ↑1 −2», the parts that are there. */
export const growth = (c: { added: number; grown: number; dropped: number }) =>
  [c.added ? `+${c.added}` : "", c.grown ? `↑${c.grown}` : "", c.dropped ? `−${c.dropped}` : ""].filter(Boolean).join(" ")

/** A branch's way through the versions: «v1→v3». */
export const way = (path: number[]) => path.map((v) => `v${v}`).join("→")
