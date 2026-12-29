'use strict'
// THE ENVIRONMENT A PROCESS OF THE NODE IS STARTED WITH (node step 1032, part 1).
// pm2 gives a process it starts the whole environment of whoever called it, and keeps it for every later start. ✗ fractera.ai, 2026-12-28: an
// update started from the core returned the node, and its vector store answered 503 «EMBEDDINGS_URL is empty»: it carried the core's
// `__NEXT_PROCESSED_ENV`, with which an element's Next takes its own `.env.local` for read already and never opens it. The same class:
// 351, 446-1, 904-7, 910-8. The filter had ~25 copies, each a little different, and was missing in the five files that return a node.
//   cleanEnv({ root, env, keep })  the environment without: the marks of a Next server and of the core's own process, the marks of ONE run of
//                                  the node (a log, a step of a build), another Claude session's marks, and every NAME the core's own
//                                  `.env.local` sets — an element reads those from its own file. `keep`: names a caller hands on knowingly.
//                                  And with no clock of a person (1036-8): an agent's session lives by it and names the machine's beside it, `TZ_GIVEN`;
//                                  what it starts on the node is no part of their day, and pm2 would keep it after they have gone
//   carriesCore(pm2_env)           does this live process carry the core's mark (what `pm2 jlist` shows of it)?
// Read-only; only names are read from the file, never a value.
const fs = require('node:fs')
const path = require('node:path')

const MARKS = /^(__NEXT|NEXT_|AGI_|WEB4_)/
const ONE_RUN = new Set(['PORT', 'HOSTNAME', 'NODE_ENV', 'TURBOPACK', 'FRACTERA_LIVE_LOG', 'FRACTERA_BUILD_LOG', 'FRACTERA_BUILD_WHAT', 'FRACTERA_KEEP_NEXT_BACKUP', 'FRACTERA_SHORT_GUARDS', 'FRACTERA_SPAWN_FREE_PID', 'FRACTERA_TAKE_FRACTERA'])
const SESSION = /^(CLAUDECODE|CLAUDE_CODE_.*|CLAUDE_PID|CLAUDE_EFFORT)$/i
/** What any program needs, whatever a file says. */
const ALWAYS = /^(PATH|HOME|USER|LOGNAME|SHELL|LANG|LC_.*|TMPDIR|TEMP|TMP|PM2_HOME|USERPROFILE|APPDATA|LOCALAPPDATA|SYSTEMROOT|COMSPEC|PATHEXT)$/i

/** The names the core's own environment file sets. */
function ownNames(root) {
  let text = ''
  try { text = fs.readFileSync(path.join(root, '.env.local'), 'utf8') } catch { return new Set() }
  return new Set(text.split(/\r?\n/).map((l) => /^\s*(?:export\s+)?([A-Za-z_][\w.-]*)\s*=/.exec(l)?.[1]).filter(Boolean))
}

/** @param {{ root?: string, env?: Record<string, string | undefined>, keep?: string[] }} [opt] @returns {NodeJS.ProcessEnv} */
function cleanEnv({ root = process.cwd(), env = process.env, keep = [] } = {}) {
  const own = ownNames(root)
  const out = {}
  for (const [k, v] of Object.entries(env)) {
    if (v === undefined) continue
    if (!keep.includes(k) && !ALWAYS.test(k) && ((/^TZ(_GIVEN)?$/.test(k) && env.TZ_GIVEN) || MARKS.test(k) || ONE_RUN.has(k) || SESSION.test(k) || own.has(k))) continue
    out[k] = v
  }
  return out
}

const carriesCore = (e) => ({ ...(e ?? {}), ...(e?.env ?? {}) }).__NEXT_PROCESSED_ENV !== undefined

module.exports = { cleanEnv, carriesCore }
