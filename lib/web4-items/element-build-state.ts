import "server-only"
// AN ELEMENT'S GITHUB AND DEPLOY FOR ITS OWN TELEGRAM MINI APP (node step 929). Roma, 2026-12-08, Telegram 4517: «на вкладке … строительство
// есть вкладка GitHub есть вкладка развёртывания они не работают. Пожалуйста посмотри как это сделано на основном проекте и реализуй»; the
// mocks approved on card b9a43714: «Наконец-то ты сделал красиво как я ожидал. Строй именно так».
// 🔒 THE SAME FUNCTIONS AS THE PANEL'S PAGES, NEVER A SECOND COPY: GitHub — `element-github.ts` (the panel's «GitHub» of an element: its
// state, «Отправить в GitHub», «Забрать», the repository made by `startReposJob`); deploy — `element-versions.ts` (the facts: the element's
// own commits, the one on the site from its install stamp) and `element-rollback.ts` (back to a version by a NEW commit); «Выкатить» goes
// through the deploy door itself with the element's own key. Only THIS element — its key names it at the door (`/api/node/my-build`).
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { checkElementRemote, elementDir, elementGithubState, pullElement, pushElement, tokenFor } from "@/lib/web4-items/element-github"
import { githubKeyEntry } from "@/lib/node/element-keys"
import { elementVersions } from "@/lib/web4-items/element-versions"
import { rollbackElement } from "@/lib/web4-items/element-rollback"
import { readReposJob, startReposJob } from "@/lib/web4-items/element-repos-job"
import deployLock from "@/lib/deploy/deploy-lock.cjs"

type Version = { hash: string; at: string; subject: string }
export type ElementBuildState = {
  github: { repo: string | null; ahead: number | null; behind: number | null; dirty: number; lastPushedAt: string | null; canConnect: boolean; connecting: boolean; key: GithubKeyState }
  deploy: { onSite: (Version & { deployedAt: string | null }) | null; waiting: Version[]; uncommitted: number; previous: Version[]; running: boolean }
}

const short = (v: { hash: string; at: string; subject: string }): Version => ({ hash: v.hash.slice(0, 7), at: v.at, subject: v.subject })

// 938-5 (Roma 4872, card 7684a62f): the row «Свой ключ элемента» — the element's OWN GitHub key (its GitHub account and end date, as
// GitHub said when it was saved), and whether the node's shared key stands in for it; never a token, never its tail here
export type GithubKeyState = { own: boolean; login: string | null; expires: string | null; expired: boolean; node: boolean }

/** What the Mini App's GitHub and «Развёртывание» show, from the facts of the node — no network (GitHub is asked only by a press). */
export function elementBuildState(id: string): ElementBuildState {
  const gh = elementGithubState(id)
  const remote = gh.repo ? checkElementRemote(id, false) : null
  const r = remote && remote.ok ? remote : null
  const job = readReposJob() as { running?: boolean }
  const versions = elementVersions(id) ?? []
  const at = versions.findIndex((v) => v.running)
  const lock = deployLock.readState() as { running?: boolean; queue?: string[] } | null
  // 929 re-check: «на сайте с …» is the moment of the BUILD that runs (the install stamp, as the deploy board reads it), never the commit's
  let deployedAt: string | null = null
  try {
    const dir = elementDir(id)
    const stamp = dir ? (JSON.parse(readFileSync(join(dir, ".install-stamp.json"), "utf8")) as { at?: string; builtAt?: string | null }) : null
    deployedAt = stamp?.builtAt ?? stamp?.at ?? null
  } catch { /* never installed */ }
  return {
    github: {
      repo: gh.repo, ahead: r ? r.ahead : null, behind: r ? r.behind : null, dirty: gh.dirty, lastPushedAt: gh.lastPushedAt,
      // 938-5: the repository is made with the element's own key first, then the node's (the job's own tokenFor) — never «no node key»
      canConnect: !gh.repo && Boolean(tokenFor(id).token),
      connecting: !gh.repo && job.running === true,
      key: {
        own: gh.tokenTail !== null, login: gh.tokenTail !== null ? gh.login : null, expires: gh.tokenTail !== null ? gh.expires : null,
        expired: gh.tokenTail !== null && Number.isFinite(Date.parse(gh.expires ?? "")) && Date.parse(gh.expires ?? "") < Date.now(),
        node: gh.tokenSource === "node",
      },
    },
    deploy: {
      onSite: at >= 0 ? { ...short(versions[at]), deployedAt } : null,
      // newest first: what stands above the running commit waits; below it — the versions it can go back to
      waiting: (at >= 0 ? versions.slice(0, at) : versions).slice(0, 10).map(short),
      // edits not committed yet go out with «Выкатить» too (the build takes the folder as it is) — the panel counts them the same way
      uncommitted: gh.dirty,
      previous: at >= 0 ? versions.slice(at + 1, at + 6).map(short) : [],
      running: lock?.running === true && (lock.queue ?? []).includes(id),
    },
  }
}

type Out = { status: number; body: Record<string, unknown> }
const fail = (reason: string, status = 409): Out => ({ status, body: { ok: false, reason } })

/** The Mini App's acts on its own element: `push`, `pull`, `connect`, `rollback` (to a version), `key` (938-5: its own GitHub key's
 *  form). «Выкатить» is the deploy door's own. */
export async function elementBuildAct(id: string, act: string, commit: string, lang: "ru" | "en" = "ru", who = id): Promise<Out> {
  if (act === "key") return githubKeyEntry(id, lang, who)
  if (act === "push") {
    const r = pushElement(id, true) as { ok: boolean; error?: string }
    return r.ok ? { status: 200, body: { ok: true } } : fail(r.error ?? "push-failed")
  }
  if (act === "pull") {
    const check = checkElementRemote(id, true)
    if (!check.ok) return fail(check.error)
    if (check.behind === 0) return { status: 200, body: { ok: true, behind: 0 } }
    const r = pullElement(id) as { ok: boolean; error?: string }
    return r.ok ? { status: 200, body: { ok: true, behind: check.behind } } : fail(r.error ?? "pull-failed")
  }
  if (act === "connect") {
    if (elementGithubState(id).repo) return fail("already-connected")
    if (!tokenFor(id).token) return fail("no-token")
    startReposJob(id)
    return { status: 200, body: { ok: true, connecting: true } }
  }
  if (act === "rollback") {
    const r = rollbackElement(id, commit) as { ok: boolean; error?: string }
    return r.ok ? { status: 200, body: { ok: true } } : fail(r.error ?? "rollback-failed")
  }
  return fail("bad-act", 400)
}
