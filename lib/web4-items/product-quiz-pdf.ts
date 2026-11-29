// PDF OF THE PRODUCT QUIZ (node step 575). The owner 2026-10-23: «Для продуктов квиз добавь кнопку скачать PDF, должна быть версия дата
// если мы сохраняем её отдельной версии в GitHub то ещё и версия Git которая позволяет откатиться к этой версии позже или просто найти её
// снова»; «and pdf must have screen shots».
// One HTML page for printing, built on the server from the quiz (`readProductQuiz`), the element's git and the screens of its references'
// studies. 594-6: the screens are the image files the element's agent saved in the study folder a reference names
// (`references.products[].study` → `study/<folder>/`, REA's `capture-web-screenshot` among them); before 594 they came from the reports of
// the element `reverse`, which is gone. Screens are embedded as data URLs, so the printing browser needs no network. The door
// `GET /api/node/product-quiz/pdf` prints this page with Chrome without a window.
import { execFile } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { readdir, readFile, stat } from "node:fs/promises"
import { join } from "node:path"
import { promisify } from "node:util"

import type { ProductQuiz, QuizStageState, QuizTreeMark, QuizTreeNode } from "@/lib/web4-items/product-quiz"
import { entries, isPlanned, versionCounts } from "@/lib/web4-items/quiz-plan.mjs"

const run = promisify(execFile)
const FOLDER = /^[0-9A-Za-z][0-9A-Za-z._-]{0,120}$/
const IMAGE: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" }
/** A screen larger than this is skipped: the PDF is printed in one go, and one full-page capture of a long site can be tens of MB. */
const MAX_SCREEN_BYTES = 4 * 1024 * 1024

export type QuizGit = {
  commit: string | null
  date: string | null
  dirty: boolean
  remote: string | null
  pushed: boolean
}

async function git(dir: string, args: string[]): Promise<string> {
  try {
    // 852-5 (the 849 lesson, 811-6): behind the wall on a server the element's folder is fe-<id>'s — without safe.directory git refuses
    // «dubious ownership» and this helper answered "" without a word (the PDF's git line and the versions came out empty).
    const { stdout } = await run("git", ["-c", `safe.directory=${dir}`, "-C", dir, ...args], { windowsHide: true, timeout: 15_000 })
    return stdout.trim()
  } catch {
    return ""
  }
}

/** The commit where the quiz changed last, whether it is on GitHub, uncommitted edits. GitHub: the node's own upload of the element
 *  (`data/services/<id>/github/state.json`: `repo`, `lastCommit` — the button «Building → GitHub», 374) — the quiz commit is there when
 *  it is an ancestor of the last upload; an element cloned from a remote (built-in) — its remote-tracking branches as git last saw them. */
export async function quizGit(dir: string, id: string): Promise<QuizGit> {
  const last = await git(dir, ["log", "-1", "--format=%H|%cI", "--", "development-docs/product"])
  const [commit, date] = last ? last.split("|") : [null, null]
  const dirty = (await git(dir, ["status", "--porcelain", "--", "development-docs/product"])) !== ""
  let stored: { repo?: string; lastCommit?: string } = {}
  try { stored = JSON.parse(readFileSync(join(process.cwd(), "data", "services", id, "github", "state.json"), "utf8")) } catch { /* not uploaded by the node */ }
  const url = await git(dir, ["remote", "get-url", "origin"])
  const m = url.match(/github\.com[/:]([^/]+)\/([^/.]+?)(?:\.git)?$/)
  const repo = stored.repo && /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(stored.repo) ? stored.repo : m ? `${m[1]}/${m[2]}` : null
  const remote = repo ? `https://github.com/${repo}` : null
  let pushed = false
  if (commit && stored.lastCommit && /^[0-9a-f]{7,40}$/.test(stored.lastCommit)) {
    try { await run("git", ["-C", dir, "merge-base", "--is-ancestor", commit, stored.lastCommit], { windowsHide: true, timeout: 15_000 }); pushed = true } catch { /* not an ancestor */ }
  }
  if (commit && !pushed) pushed = (await git(dir, ["branch", "-r", "--contains", commit])) !== ""
  return { commit: commit || null, date: date || null, dirty, remote, pushed }
}

export type QuizShot = { product: string; folder: string; name: string; data: string }

/** Screens of the references' studies: the image files of each study folder a reference names (`references.products[].study`), in
 *  name order, embedded as data URLs. `dir` is the element's folder; the folder name comes from the quiz and is checked before use. */
export async function quizShots(quiz: ProductQuiz, dir: string, max = 24): Promise<QuizShot[]> {
  const out: QuizShot[] = []
  for (const p of quiz.references?.products ?? []) {
    const folder = String(p.study ?? "").trim()
    if (!FOLDER.test(folder) || folder.includes("..")) continue
    const root = join(dir, "study", folder)
    if (!existsSync(root)) continue
    let files: { name: string; parentPath?: string; path?: string; isFile(): boolean }[] = []
    try {
      files = await readdir(root, { recursive: true, withFileTypes: true })
    } catch {
      continue
    }
    const images = files
      .filter((f) => f.isFile() && IMAGE[f.name.slice(f.name.lastIndexOf(".")).toLowerCase()])
      .map((f) => join(f.parentPath ?? f.path ?? root, f.name))
      .sort()
    for (const file of images) {
      if (out.length >= max) return out
      try {
        if ((await stat(file)).size > MAX_SCREEN_BYTES) continue
        const type = IMAGE[file.slice(file.lastIndexOf(".")).toLowerCase()]
        const name = file.slice(root.length + 1).replace(/\\/g, "/")
        out.push({ product: p.name || p.url || folder, folder, name, data: `data:${type};base64,${(await readFile(file)).toString("base64")}` })
      } catch { /* a missing screen is skipped; the others still print */ }
    }
  }
  return out
}

const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export type QuizPdfWords = {
  title: string
  element: string
  exported: string
  changed: string
  commit: string
  onGithub: string
  notPushed: string
  notSaved: string
  dirty: string
  restore: string
  /** 871: with a revision — the safe way back («{n}») and the way to find the printed state. */
  restoreRevision: string
  find: string
  vision: string
  actors: string
  modules: string
  stages: string
  /** 871: one version of the product, its states, its numbers, what it proves; a branch with no version and one that leaves («{v}»). */
  stage: string
  states: Record<QuizStageState, string>
  branches: string
  fresh: string
  grown: string
  proves: string
  results: Record<"confirmed" | "refuted" | "none", string>
  noVersion: string
  gone: string
  references: string
  openQuestions: string
  notNow: string
  decisions: string
  screens: string
  screensNote: string
  draft: string
  confirmed: string
  tree: string
  language: string
  depth: string
  version: string
  level: string
  total: string
  answered: string
  agent: string
  open: string
  question: string
  answer: string
}

const WORDS: Record<"en" | "ru", QuizPdfWords> = {
  en: {
    title: "Product quiz", element: "Element", exported: "Exported", changed: "Quiz last changed", commit: "Git commit of the quiz",
    onGithub: "on GitHub", notPushed: "not on GitHub yet: send the element to GitHub to keep this state", notSaved: "not saved in git",
    dirty: "There are unsaved edits after this commit", restore: "Return to this state", restoreRevision: "Go back to revision {n}", find: "Find this state again", vision: "Vision", actors: "Who uses it",
    modules: "Modules", stages: "Versions of the product", stage: "Version",
    states: { done: "works", testing: "being tried", current: "being built", later: "later" },
    branches: "Branches", fresh: "New", grown: "Grown", proves: "Must prove",
    results: { confirmed: "confirmed", refuted: "refuted", none: "not tried yet" }, noVersion: "no version", gone: "gone from v{v}",
    references: "Products like this one", openQuestions: "Open questions", notNow: "Not now",
    decisions: "Decisions", screens: "Screens of the studied products",
    screensNote: "Screens of a studied product, only to understand how it works. Not for copying its design.",
    draft: "draft", confirmed: "confirmed",
    tree: "The quiz tree", language: "Language of the quiz", depth: "depth {d} · freedom {f}%", version: "revision {n} · {date}",
    level: "Level", total: "Items", answered: "decided by the person", agent: "filled by the agent", open: "open",
    question: "Question", answer: "Answer",
  },
  ru: {
    title: "Продуктовый квиз", element: "Элемент", exported: "Выгружено", changed: "Квиз последний раз менялся", commit: "Git-коммит квиза",
    onGithub: "есть на GitHub", notPushed: "ещё не на GitHub: отправьте элемент в GitHub, чтобы сохранить это состояние", notSaved: "не сохранено в git",
    dirty: "После этого коммита есть несохранённые правки", restore: "Вернуться к этому состоянию", restoreRevision: "Вернуться к редакции {n}", find: "Найти это состояние снова", vision: "Замысел", actors: "Кто пользуется",
    modules: "Модули", stages: "Версии продукта", stage: "Версия",
    states: { done: "работает", testing: "проверяется", current: "строится", later: "позже" },
    branches: "Веток", fresh: "Новых", grown: "Выросло", proves: "Что должна доказать",
    results: { confirmed: "подтвердилось", refuted: "не подтвердилось", none: "ещё не проверено" }, noVersion: "без версии", gone: "нет с v{v}",
    references: "Похожие продукты", openQuestions: "Открытые вопросы", notNow: "Не сейчас",
    decisions: "Решения", screens: "Экраны разобранных продуктов",
    screensNote: "Экран образца, только для понимания устройства — не для копирования оформления.",
    draft: "черновик", confirmed: "подтверждено",
    tree: "Дерево квиза", language: "Язык квиза", depth: "глубина {d} · свобода {f}%", version: "редакция {n} · {date}",
    level: "Уровень", total: "Пунктов", answered: "решено человеком", agent: "заполнено агентом", open: "открыто",
    question: "Вопрос", answer: "Ответ",
  },
}

/** 861-4: the quiz's language by name in the reader's language («русский»), the code when the name is unknown. */
function langName(code: string, reader: string): string {
  if (!code) return "—"
  try { return new Intl.DisplayNames([reader], { type: "language" }).of(code) ?? code } catch { return code }
}

export function quizPdfWords(lang: string): QuizPdfWords {
  return lang === "ru" ? WORDS.ru : WORDS.en
}

/** The page for printing: a header with the version, then the quiz, then the screens. Plain HTML and CSS, nothing from the site's shell. */
export function quizPdfHtml(args: { item: string; name: string; lang: string; quiz: ProductQuiz; git: QuizGit; shots: QuizShot[]; at: Date }): string {
  const { item, name, quiz, git: g, shots, at } = args
  const w = quizPdfWords(args.lang)
  const day = (iso: string | null) => (iso ? iso.slice(0, 10) : "—")
  const badge = (s: string) => `<span class="badge ${s === "confirmed" ? "ok" : ""}">${esc(s === "confirmed" ? w.confirmed : w.draft)}</span>`
  const list = (title: string, rows: string[]) => (rows.length ? `<h2>${esc(title)}</h2><ul>${rows.join("")}</ul>` : "")
  const gitBlock = g.commit
    ? `<p><b>${esc(w.commit)}:</b> <code>${esc(g.commit)}</code> · ${g.pushed && g.remote
        ? `${esc(w.onGithub)}: <a href="${esc(`${g.remote}/tree/${g.commit}/development-docs/product`)}">${esc(`${g.remote}/tree/${g.commit.slice(0, 12)}/development-docs/product`)}</a>`
        : `<span class="warn">${esc(w.notPushed)}</span>`}</p>
       ${quiz.version
        // 871: a checkout by hand would erase what the tests of the product's versions showed; the element's command refuses that.
        ? `<p><b>${esc(w.restoreRevision.replace("{n}", String(quiz.version.n)))}:</b> <code>npm run quiz:version -- restore ${quiz.version.n}</code></p>
       <p><b>${esc(w.find)}:</b> <code>git show ${esc(g.commit)}:development-docs/product/quiz.json</code></p>`
        : quiz.stages.some((s) => s.done)
          ? `<p><b>${esc(w.find)}:</b> <code>git show ${esc(g.commit)}:development-docs/product/quiz.json</code></p>`
          : `<p><b>${esc(w.restore)}:</b> <code>git checkout ${esc(g.commit)} -- development-docs/product</code></p>`}
       ${g.dirty ? `<p class="warn">${esc(w.dirty)}</p>` : ""}`
    : `<p class="bad"><b>${esc(w.commit)}:</b> ${esc(w.notSaved)}</p>`
  const modules = quiz.modules.map((m) => `<h3>${esc(m.title)}</h3>${m.text ? `<p>${esc(m.text)}</p>` : ""}<ul>${m.items
    .map((i) => `<li><b>${esc(i.id)}</b> ${esc(i.title)} ${badge(i.status)}${i.text ? `<br><span class="muted">${esc(i.text)}</span>` : ""}</li>`).join("")}</ul>`).join("")
  const stages = quiz.stages.map((s) => `<li><b>${esc(w.stage)} ${s.n}. ${esc(s.name)}</b> ${badge(s.status)}<br>${esc(s.works)}${s.ready ? `<br><span class="muted">${esc(s.ready)}</span>` : ""}</li>`)
  const refs = (quiz.references?.products ?? []).map((p) => `<li><b>${esc(p.name)}</b> ${esc(p.url)}${p.study ? ` · <code>study/${esc(p.study)}</code>` : ""}</li>`)
  const shotsBlock = shots.length
    ? `<h2 class="page">${esc(w.screens)}</h2><p class="muted">${esc(w.screensNote)}</p>${shots.map((s) =>
        `<figure><img src="${s.data}" alt="${esc(s.name)}"><figcaption>${esc(s.product)} · ${esc(s.name)}</figcaption></figure>`).join("")}`
    : ""
  // 861-2 (lidt5 via Roma 1468–1470: «невозможно ориентироваться что сделано что нет»): the tree with every node's mark. A mark is a SHAPE,
  // not a glyph — a server's fonts may lack ✓ ◇ ○, and a shape survives black-and-white print: a filled circle (the person decided), a
  // diamond (the agent filled it), a hollow circle (open). An open node prints its question (the agent's recommendation inside), a filled
  // one its answer. The counts per level are the line `npm run quiz:tree` prints.
  const mk = (m: QuizTreeMark) => `<span class="mk ${m}" aria-label="${esc(w[m])}"></span>`
  const levels: Record<QuizTreeMark, number>[] = []
  const count = (list: QuizTreeNode[], l: number) => { for (const t of list) { (levels[l] ??= { answered: 0, agent: 0, open: 0 })[t.mark] += 1; count(t.children, l + 1) } }
  count(quiz.tree, 0)
  // 871: the product grows by versions — a table of them, and beside every branch its way («v1–v3»). Words and an en dash, no arrows: a
  // server's fonts may lack them.
  const planned = isPlanned(quiz)
  const grows = versionCounts(quiz)
  const at871 = new Map<unknown, string>(planned ? entries(quiz).map((e) => [e.node,
    `${e.forms.map((f) => `v${f.v}`).join("–") || w.noVersion}${e.gone === null ? "" : `, ${w.gone.replace("{v}", String(e.gone))}`}`]) : [])
  const versionsBlock = planned
    ? `<h3>${esc(w.stages)}</h3><table class="vs"><tr><th>${esc(w.stage)}</th><th>${esc(w.branches)}</th><th>${esc(w.fresh)}</th><th>${esc(w.grown)}</th><th>${esc(w.proves)}</th></tr>${quiz.stages.map((s) => {
        const c = grows.versions.find((x) => x.n === s.n)
        const proofs = s.proofs.map((p) => `<div>${esc(p.text)} — <b>${esc(w.results[p.result ?? "none"])}</b>${p.said ? ` ${esc(p.said)}` : ""}${p.effect ? `<br><span class="muted">${esc(p.effect)}</span>` : ""}</div>`)
        return `<tr><td><b>${s.n}. ${esc(s.name)}</b><br><span class="muted">${esc(w.states[s.state])}</span></td><td>${c?.alive ?? 0} / ${grows.total}</td><td>${c?.added ?? 0}</td><td>${c?.grown ?? 0}</td><td class="pr">${proofs.join("") || "—"}</td></tr>`
      }).join("")}</table>`
    : ""
  const nodeHtml = (t: QuizTreeNode): string => {
    const body = t.mark === "open" ? (t.q ? `<div class="qa"><b>${esc(w.question)}:</b> ${esc(t.q)}</div>` : "") : (t.a ? `<div class="qa"><b>${esc(w.answer)}:</b> ${esc(t.a)}</div>` : "")
    return `<li class="node">${mk(t.mark)}<b>${esc(t.n)}</b> ${esc(t.title)}${at871.has(t) ? ` <span class="way">${esc(at871.get(t))}</span>` : ""}${body}${t.children.length ? `<ul class="tree">${t.children.map(nodeHtml).join("")}</ul>` : ""}</li>`
  }
  const treeBlock = quiz.tree.length
    ? `<h2>${esc(w.tree)}</h2>
<p class="muted">${esc(w.depth.replace("{d}", String(quiz.depth)).replace("{f}", String(quiz.freedom)))}${quiz.version ? ` · ${esc(w.version.replace("{n}", String(quiz.version.n)).replace("{date}", quiz.version.date))}` : ""}</p>
<p class="legend">${(["answered", "agent", "open"] as QuizTreeMark[]).map((m) => `${mk(m)}${esc(w[m])}`).join(" &nbsp; ")}</p>
<table class="lv"><tr><th>${esc(w.level)}</th><th>${esc(w.total)}</th><th>${mk("answered")}</th><th>${mk("agent")}</th><th>${mk("open")}</th></tr>${levels.map((c, i) =>
  `<tr><td>L${i + 1}</td><td>${c.answered + c.agent + c.open}</td><td>${c.answered}</td><td>${c.agent}</td><td>${c.open}</td></tr>`).join("")}</table>
${versionsBlock}<ul class="tree root">${quiz.tree.map(nodeHtml).join("")}</ul>`
    : ""
  return `<!doctype html><html lang="${esc(args.lang)}"><head><meta charset="utf-8"><title>${esc(`${name} · ${w.title}`)}</title><style>
  @page { size: A4; margin: 16mm 14mm; }
  body { font: 11pt/1.45 "Segoe UI", system-ui, -apple-system, sans-serif; color: #111; }
  h1 { font-size: 20pt; margin: 0 0 4pt; } h2 { font-size: 14pt; margin: 18pt 0 6pt; } h3 { font-size: 12pt; margin: 12pt 0 4pt; }
  .head { border: 1px solid #ccc; border-radius: 6pt; padding: 8pt 10pt; margin: 8pt 0 12pt; } .head p { margin: 2pt 0; }
  code { font: 9.5pt Consolas, monospace; background: #f3f3f3; padding: 0 2pt; } a { color: #1a4fd6; word-break: break-all; }
  .warn { color: #a15c00; } .bad { color: #b00020; } .muted { color: #555; } ul { padding-left: 16pt; } li { margin: 3pt 0; }
  .badge { font-size: 8.5pt; border: 1px solid #999; border-radius: 8pt; padding: 0 5pt; color: #444; } .badge.ok { border-color: #2e7d32; color: #2e7d32; }
  .page { break-before: page; } figure { margin: 0 0 12pt; break-inside: avoid; } figure img { max-width: 100%; max-height: 230mm; border: 1px solid #ddd; }
  figcaption { font-size: 9pt; color: #555; margin-top: 3pt; }
  .mk { display: inline-block; width: 8pt; height: 8pt; margin-right: 5pt; vertical-align: -0.5pt; border-radius: 50%; box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .mk.answered { background: #2e7d32; } .mk.agent { background: #d98e04; border-radius: 1pt; transform: rotate(45deg) scale(.85); } .mk.open { border: 1.5pt solid #888; }
  .legend { margin: 4pt 0 6pt; } table.lv { border-collapse: collapse; margin: 4pt 0 10pt; font-variant-numeric: tabular-nums; }
  table.lv th, table.lv td { border: 1px solid #ddd; padding: 2pt 8pt; text-align: center; } table.lv th .mk { margin: 0; }
  table.vs { border-collapse: collapse; margin: 4pt 0 12pt; width: 100%; font-variant-numeric: tabular-nums; font-size: 10pt; } .way { font-size: 9pt; color: #555; white-space: nowrap; }
  table.vs th, table.vs td { border: 1px solid #ddd; padding: 3pt 6pt; text-align: left; vertical-align: top; } table.vs tr { break-inside: avoid; } .pr div + div { margin-top: 3pt; }
  ul.tree { list-style: none; padding-left: 14pt; } ul.tree.root { padding-left: 0; } li.node { margin: 3pt 0; break-inside: avoid; }
  .qa { color: #444; font-size: 10pt; margin: 1pt 0 0 13pt; }
</style></head><body>
<h1>${esc(w.title)}</h1>
<div class="head">
  <p><b>${esc(w.element)}:</b> ${esc(name)} (<code>${esc(item)}</code>)</p>
  <p><b>${esc(w.exported)}:</b> ${esc(at.toISOString().replace("T", " ").slice(0, 16))} UTC · <b>${esc(w.changed)}:</b> ${esc(day(g.date))}</p>
  <p><b>${esc(w.language)}:</b> ${esc(langName(quiz.language, args.lang))}</p>
  ${gitBlock}
</div>
${treeBlock}
${quiz.vision.text ? `<h2>${esc(w.vision)}</h2><p>${esc(quiz.vision.text)} ${badge(quiz.vision.status)}</p>` : ""}
${list(w.actors, quiz.actors.map((a) => `<li><b>${esc(a.name)}</b>${a.text ? ` — ${esc(a.text)}` : ""}</li>`))}
${quiz.modules.length && !quiz.tree.length ? `<h2>${esc(w.modules)}</h2>${modules}` : ""}
${list(w.stages, stages)}
${list(w.references, refs)}
${list(w.openQuestions, quiz.openQuestions.map((q) => `<li>${esc(q.text)}</li>`))}
${list(w.notNow, quiz.notNow.map((n) => `<li>${esc(n.text)}</li>`))}
${list(w.decisions, quiz.decisions.map((d) => `<li><b>${esc(d.date)}</b> ${esc(d.gist || d.said)}</li>`))}
${shotsBlock}
</body></html>`
}

/** 852-5: an approved version of the quiz is the element's commit tagged `quiz-v<N>` (its skill product-quiz); the newest first. */
export type QuizVersion = { n: number; tag: string; date: string; subject: string; commit: string }
export async function quizVersions(dir: string): Promise<QuizVersion[]> {
  const out = await git(dir, ["for-each-ref", "refs/tags/quiz-v*", "--format=%(refname:short)|%(creatordate:iso-strict)|%(if)%(*objectname)%(then)%(*objectname:short)%(else)%(objectname:short)%(end)|%(contents:subject)"])
  return out.split("\n").filter(Boolean).map((line) => {
    const [tag, date, commit, ...subject] = line.split("|")
    return { n: Number(/^quiz-v(\d+)$/.exec(tag)?.[1] ?? NaN), tag, date, commit: commit.slice(0, 7), subject: subject.join("|").slice(0, 200) }
  }).filter((v) => Number.isInteger(v.n)).sort((a, b) => b.n - a.n)
}
