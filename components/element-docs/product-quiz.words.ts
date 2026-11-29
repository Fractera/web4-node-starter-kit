import type { TerminalDrawerWords } from "@/_tools/terminal-drawer/types/terminal-drawer"
import type { QuizItem, QuizStepState, QuizWork } from "@/lib/web4-items/product-quiz"
import type { QuizFeedbackWords } from "./quiz-feedback.client"
import type { QuizGrowthWords } from "./quiz-growth.words"
import type { QuizVersionsWords } from "./quiz-versions.client"
import type { QuizWishWords } from "./quiz-wish-notice.client"

// The words of the product quiz page; the server picks them (`_i18n/product-quiz.i18n.ts`).

export type ProductQuizWords = {
  loading: string
  failed: string
  instructionTitle: string
  instructionText: string
  /** 556-10: the button of an existing quiz — the element's terminal opens on the right with «askContinue». */
  continueQuiz: string
  /** «{confirmed}», «{total}», «{questions}» are replaced. */
  counters: string
  /** «{lang}» is replaced. */
  language: string
  vision: string
  actors: string
  openQuestions: string
  notNow: string
  slices: string
  /** 556-4: the references of a product like an existing one (skill `product-clone`). «{covered}», «{areas}», «{assigned}», «{total}»,
   *  «{later}» and «{count}» are replaced. */
  references: string
  referencesLead: string
  coverage: string
  stageParity: string
  seenIn: string
  stageShort: string
  /** 594-6: REA obligations of a scenario of the references — with the ledgers of this machine («{total}», «{verified}») and without
   *  («{total}»); the line said once when no ledger is here; a stage's required open ones and those the person accepted («{ids}»). */
  obligations: string
  obligationsCount: string
  noLedger: string
  stageOpen: string
  stageAccepted: string
  unknowns: string
  referenceRules: Record<string, string>
  referenceSources: Record<string, string>
  decisions: string
  draft: string
  /** «{date}» is replaced. */
  confirmed: string
  kinds: Record<QuizItem["kind"], string>
  acceptance: string
  dependsOn: string
  /** «{where}» is replaced. */
  builtBefore: string
  problems: string
  emptyTitle: string
  emptyText: string
  start: string
  /** 536-2: the legend under the instruction and the words of the dot. */
  legend: Record<QuizWork, string>
  /** 852-2: the tree's numbers — «{depth}», «{freedom}», «{version}» (the revision) and «{level}», «{nodes}». */
  tree: { meta: string; level: string }
  /** 871: how the product grows by versions. */
  growth: QuizGrowthWords
  /** 852-4: «Загрузить результаты команды». */
  feedback: QuizFeedbackWords
  /** 852-5: the revisions — the approved copies quiz-v<N> — and «вернуться к редакции N». */
  versions: QuizVersionsWords
  /** What the dot says in words (its label and the head of the hover). «{step}» is replaced by the step numbers. */
  work: Record<QuizWork, string>
  stepState: Record<QuizStepState, string>
  stepsTitle: string
  noSteps: string
  /** «{commit}» is replaced. */
  commit: string
  /** 536-3: the 💬 of an item and the task line it puts in the window. «{id}», «{title}», «{text}» are replaced. */
  ask: string
  askItem: string
  askVision: string
  askQuestion: string
  askContinue: string
  askStart: string
  /** 861-1: the task line of the window «Continue the quiz» opens, and the notice after a wish. */
  continueLine: string
  wish: QuizWishWords
  /** 556-10: the drawer with the element's terminal. */
  drawer: TerminalDrawerWords
  /** 575: the PDF of the quiz with its version, dates, git commit and the screens of its references. */
  pdf: string
}
