# 1032 — the update of a node: no proofs at an install, new elements after the core, a return that always ends

Roma, 28 Dec 2026 (Telegram 5700): «Исправление ошибки сервер так и не может поставить. Ошибка системная о будущем она будет проявляться
и на других элементах поэтому зафиксируй её в том числе». His yes and MAX effort: 5704. The report of the server (whole, with its numbers):
`data/main-agent/handout/2026-12-28-from-server-1.3.48-failed.md`. fractera.ai stands on 1.3.45 (2adb12329), 1.3.48 did not install.

## What is proven
1. `lib/mail/meaning.test.mjs` (workshop `fractera-mail-starter`, = the live 63af62c = v0.2.0): green in UTC, red in Europe/Berlin and
   Asia/Tokyo. The SAME class was paid on 6 Dec (step 921, aifa.dev): then only the custom template got `scripts/test-zones.mjs`; the
   native template and the mail have none. So the cure belongs to the core's release command, not to one template.
2. `scripts/test-mail.mjs:8` kills a file at 240 s; the server needs 303 s for `read.test.mjs`, 694 s for the set.
3. `scripts/services-install.mjs`: `npm run build` runs the element's whole `prebuild` (mail 63 steps, native 59, custom 141, tests with
   them) on the person's machine for code already proven at its release; 1175 and 1216 build again whatever the cause; 1182 and 1223 show
   the last 8 lines, no name of the failed test.
4. `scripts/node-update.mjs` step 7: the second pass («сбой сети бывает») after ANY failure; a NEW element is installed together with the
   known ones and BEFORE the core, its failure → `returnWhole` for the whole node.
5. The return died: «Detected unsettled top-level await … node-update.mjs:724», the state stayed `running`, nobody was told. Everything
   `returnAll` does before its look is synchronous, so the death lies in `check.settle` (look every 3 s up to 240 s while something answers
   wrong; `vectors` did, see 6). Tried 28 Dec 14:17 on Node 22.19 (the server has 22.23.2): nine loops of the look against Node servers, a
   block of 1, 2 and 6 s before each look, waits of 1, 3 and 4 s: exit 13 NOT reproduced, its exact cause stays unknown. `creator.mjs` is no
   import cycle (read). The cure does not depend on the cause: the CLASS is reproduced by a stub (`--import`) whose `fetch` never settles
   and holds nothing: the old code ends 13 with `running`, the new one must end `failed` and told.
   🔴 FOUND ON THE WAY: with a block of 6 s (a slow `pm2 jlist` on a busy server) 56 of 120 probes of HEALTHY servers answered ECONNRESET:
   `fetch` reuses sockets the server had closed (keep-alive 5 s). A false «does not answer» returns a good node. So the probe is
   `node:http` with `agent: false` (a new connection each time) and a timer of its own that holds the process; never `fetch` + `AbortSignal.timeout`.
6. 🟢 CAUSE PROVEN BY EXPERIMENT (28 Dec 14:25, `logs/1032/run-build2.sh`: our `vectors` v1.2.36 built in the scratchpad, one build started twice): a
   clean environment → it read its file («fetch failed» at the address I gave it); with `__NEXT_PROCESSED_ENV=true` → 503 «EMBEDDINGS_URL is empty — the node
   has no embeddings element», word for word the server's. The environment file is BAKED into the build (`.next-a/standalone/.env.local`): the
   root file written back by a return does not reach a running build, the old build folder has its own copy. The whole `npm run build` of a native here: 132 s.
   `vectors` 503 `EMBEDDINGS_URL is empty` = a process that never read its `.env.local`. pm2 gives a started app the
   environment of whoever calls it; `__NEXT_PROCESSED_ENV` in it makes the element's Next skip its own file. `node-return.cjs:34` `pm2run`,
   `quiet-build.cjs:27`, `node-check.cjs:32`, `embed-mend.mjs:24`, `serve.mjs:106` call pm2 with the raw `process.env` of the updater. An update started from
   an agent's terminal carries that mark: the bridge (`kits/_agent-kit/core/server/bridge.cjs:117` `shellEnv`) takes off secrets, not the
   core's marks (my own session has it and all `NEXT_PUBLIC_*`). The button's door cleans (`update-state.ts` `childEnv`): WHO started the update at
   12:12, the button or the agent, is not known. It fits everything: `vectors` is the only native whose `/health` builds the store before it answers,
   the others say 200 while they work without their keys; `power on` cleans only its own call, pm2 keeps the old environment; the
   installer deletes and starts anew with a clean one. The same class was 910-8 (embeddings 401 after a return, «cause not proven») and 904-7.
   LIVE HERE: `npm run check:process-env` → RC 1, `fractera-svc-mail` carries the core's environment since 10:31 UTC (started by hand in
   1030), `fractera-web4-domain` too. The filter is copied into ~25 files, each a little different, and is missing in these five.
7. 🔴 THE NEXT UPDATE OF THAT SERVER IS IN DANGER: its state is still `running` with a dead pid → `deadAtStart` → `recoverCut` → `returnCut`:
   the registry and the tree go back to the record of 12:12, hours after its agent mended the node by hand (ports, switches, newborns
   made since are lost), the lid is closed, a «partial» return ends the update. Needed: a dead run whose node stands on the record's
   HEAD and answers as the record says (`check.settle`, one look) is «healed»: said, written `failed`, copies dropped, nothing returned.
   The updater that runs is the TARGET's (stage 0), so this fix works in the very update that brings it. Look too at whether 1.3.45's own
   door lets the press through with that state (`git show 2adb12329:app/api/node/update/route.ts`, `update-cut.cjs` `lives`).

## What is built (the core alone; every element old or new gains without a release of its own)
A. **The short check at an install** (`lib/deploy/install-check.cjs`, pure part tested): the installer reads `scripts.prebuild`, cuts it at
   `&&`, leaves out the proofs (`*.test.mjs`, `test-*.mjs`, `test:*`, `--self`, `--spoil`), keeps generators and checks, runs them ONE BY ONE
   through the installer's own `run` (the wall!) with `node_modules/.bin` in PATH, then `npm run build --ignore-scripts`. A prebuild it cannot
   cut safely (quotes with &&, `||`, `;`) → the whole `npm run build` as today. WHEN: the element stands on its pinned tag with no work of
   its own, or its version equals the stamp's (only the environment changed), or it is born right now from the pinned template. NEVER for
   somebody's new code (deploy of an element's own commits keeps the whole prebuild).
B. **A failure names itself**: the step's name in the last line, the whole output in `logs/install/<id>.log`, a report of the pass for
   the updater (`--report <file>`: id, step, name, network yes or no, log).
C. **A repeat only where it helps**: a failed check or a compile error: no repeat; the network (clone, `npm ci`, fonts) or a broken
   worker (EPERM, EBUSY, SIGKILL): one repeat. The updater's second pass only when every failure is the network's.
D. **New elements after the core**: the registry is merged without the news; known elements → the core → the look of the node → then each
   new one apart: its entry, install, power, its door answers → stays; else its entry and process leave (a native comes again by
   itself with the next update: `isNews`, kind core), the node stays updated, the person gets one line with the name and the cause.
   Reason for «after»: a new element may need the new core (`keys: own` of 1.3.48 did). A known element's failure → the whole node back, as today.
   Then the known ones whose environment names the new neighbour (`<ID>_URL`) take it.
E. **The return always ends**: every probe has a timer of its own that holds the process; a keep-alive timer for the whole run; `process.on
   ('exit')` with the state still `running` → written, and the recovery started outside (`update-cut.cjs launch`); the launcher
   (`node-update-run.mjs`) looks after its child: ended with `running` → the same recovery (a kill −9 too). The person is told in every way.
F. **A long step says where it stands**: from the tenth minute one message, edited in place (stage, element, step, minutes); the result
   takes its place. No stream.
G. **At a release, the proofs in three zones** (`scripts/template.mjs release` and the core's own prebuild): UTC, Europe/Berlin, Asia/Tokyo (and
   Los Angeles): for the core, both templates and every starter. A test that knows the machine's zone stops the RELEASE, never a server.
H. The lesson into `before-a-build`, `release-template`, `ANTI-PATTERNS.md`; `scripts/test-zones.mjs` into the native template.

I. **An element never starts with the core's environment**: one module `lib/node/clean-env.cjs` (drops `__NEXT*`, `NEXT_*`, `AGI_*`, `WEB4_*`, `TURBOPACK`,
   PORT, HOSTNAME, NODE_ENV, a Claude session's marks and every NAME of the core's `.env.local`, as the installer's `childEnv`), used by the five files of
   6 and by the others that start an element (power, watch, gatekeeper, load, birth, move, import, preview); the bridge's `shellEnv` drops the
   marks too, so no agent's terminal hands them on; the look after a return or an update reads pm2: an element with the mark is started again clean, and
   it is said; a static guard refuses a pm2 start without the clean environment (`--spoil`).

## The design by file (28 Dec 14:30, written after reading all of it: trust it, open only the lines named)
**Four parts, each: tests first, a commit, a reset.** Part 1 = E and I · part 2 = A, B, C · part 3 = D · part 4 = F, G, H.
**Part 1 — ✅ DONE 28 Dec (its commit is named in `current-steps.md`).** E and I are built as written below. What differs from the design: how far a return went
is in the state (`files`: `back`, then `all`), so a return killed between two elements gives back only what is left (`healedNode` reads the stamps on the disk);
the claim is written before the copy is made; the agents' waiter holds itself too. The stand has seven new cases, A to G: 34 of 34 green, A to F red on
`1adace242` (G has no old control: its trap needs the new mark). `NODE_UPDATE_TREE=<tree or commit>` builds the stand's nodes from another version: every
later part proves its negative with it. Lanes: `node logs/1032/stand.mjs <tree> A,B/C`, the core's checks: `node logs/1032/prebuild-lanes.mjs` (3 minutes).
**Part 1, the design.**
- `lib/node/clean-env.cjs`: `cleanEnv({ root, env })` (I). In `node-return.cjs` `pm2run`, `quiet-build.cjs` `pm2run`, `node-check.cjs` `apps`, `embed-mend.mjs` `install`,
  `serve.mjs:106`; then the other copies of the filter one by one. `bridge.cjs:117` is generated into every element's folder from `kits/` (its generator, never the copies).
- `node-check.cjs` `probe` on `node:http`, `agent: false`, its own ref'd `setTimeout`, redirects followed by hand (5 at most) for `/`. `embed-mend.mjs` asks through it (needs a header).
- `node-update.mjs`: one ref'd interval for the whole run; `within(promise, ms)` around `notice.updateEnd` (60 s), the report (30 s), `mendEmbeddings`. So every wait is bounded and the loop is never empty.
- `process.on('exit')`: the state still `running` with my pid → `cut.launch` (it is synchronous) with a counter in `cut.tries`, two at most; then `failed` is written and the word goes by a synchronous child. A signal gives no `exit`: `node-update-run.mjs` looks at the state after its child and launches the same.
- **A healed node (7):** in `recoverCut`, before `decide`: stage ≥ `registry`, HEAD = the record's head, no MERGE_HEAD → one look against the record (`builtAt`, `allowGone` = whoever left the registry since, wait 20 s, gap 3 s): green → «healed»: said, copies and env copies dropped, nothing returned. Not green → the return, but WITHOUT `filesBack` when the files are already back: the same three signs and not (registry on the disk = HEAD's while the backup's differs). So ports, switches and newborns made since are never lost.
- After a return or an update: pm2 list → an element with `__NEXT_PROCESSED_ENV` is deleted and started clean, one line says it.
- Tests: `node-update.test.mjs` and `node-update-real.test.mjs` are the stands (pm2 stub `KIT/pm2-stub.mjs`); the stub of `fetch` by `NODE_OPTIONS=--import`; each with its negative on the old code.
**Part 2 — ✅ DONE 28 Dec (its commit is named in `current-steps.md`).** A, B, C are built, the core's own guards too.
- `lib/deploy/install-check.cjs` (pure): the line of `prebuild` cut into steps, a proof told from a check, what passes by itself, a failure in words. `build-failure.cjs`
  knows the network in the words of git, npm and Next's fonts and reads `===STEP_FAILED=== <kind> · <name — first words>` back, so a deploy, the panel and an update name the step.
- The installer: `provenCode` (released code: the pinned tag, the version built here before, a birth not touched since), `act` (one program, one repeat where it helps),
  `fail` (every refusal, `logs/install/<id>.log`, `--report <file>`). The updater's second pass: only when every failure is the network's, or the pass died without a word; its word to the
  person names the element by its menu name and the step. `npm run guards:short` = 73 of the core's 241 steps, at the stage `guards` and in the core build of an update (`FRACTERA_SHORT_GUARDS`).
- Unlike the design: BOTH kinds of code go step by step (a deploy names its failed test too), an element with one build folder is checked while it still works, a line only a shell can
  read stays npm's. NOT built: a limit of time for a step (behind the wall a root sudo cannot be signalled) → part 4 says where a long step stands.
- Proof: `scripts/install-steps.test.mjs` 7 of 7 (13 elements in one pass, each with the test that stopped the server); under the installer of `aa1b3ea01` the same world: every element
  failed, each built twice, no test named. The stand's new cases H (the server of 28 Dec), I (a failed check: whole return, once, named), J (the network: a second pass).
- ✗ THE STAND CAUGHT A TRAP: an update keeps the old packages beside the new ones (`node_modules.old-<time>`), 12 of 13 repositories do not ignore that folder, so a version fresh from
  its tag looked like somebody's unsaved work and got the whole set again. `node-writes.cjs` `TRACES` leaves these folders out for everybody who asks «is this somebody's work».
- All of it: the stand 37 of 37, the core's 241 checks green, both negatives red (the old installer; the new one without `TRACES`).
- Times here: the custom template 186 s → 26 s, the mail 32 s (its whole set: 694 s on the server), a native 20 → 17 s, the core's guards 70 s.
**Part 3 — ✅ DONE 28 Dec (its commit is named in `current-steps.md`).** D is built: `lib/deploy/arrivals.cjs` (split · enter · leave · askers · neededBy), in
`node-update.mjs` `installPass`, `arrive`, `bring`, `sendAway`, `comings`; the stage `arrivals` after `verify` (in `ORDER`, `decide` → forward, `forwardCut` goes on with those not finished).
- The order: the registry without the newcomers → the known elements → the core → the node's look → each newcomer apart (entry, install, power, its door within two minutes) → who asks for its
  address (`<ID>_URL`, derived) takes it → a server's names (`npm run serve:edge`: nginx, the certificates; a core build asks for both only at a start and at its end) → the core's pages → the whole
  node looked at once more: whoever spoils it leaves too. One that fails: its process, entry and folder go, its data folder and logs stay; the state says `arrived`, `late`, the person's word has a
  line for each, one report for Fractera's developer waits for the person's «Отправить».
- Unlike the design: (1) A KNOWN ELEMENT MAY BE SILENT WITHOUT THE NEWCOMER (an old node over several releases: `vectors` without `embeddings`), and every native is `required: true` in the registry,
  so nothing there tells them apart: when the look fails and a silent known element names a newcomer, that one comes first, and only then the node is judged. (2) The next press brings a late one
  though the fork has nothing new; one that is no native is remembered in the state (`owed`). (3) An install cut twice together with the node is not tried a third time in that update.
  (4) No room for one more element → it is late, never the node. (5) The installer waited a minute for a new element nobody had started yet (`catalog-notify` `waitPort`): only for one that runs now;
  inside an update the known ones' pass sends no catalog at all: one silent element cost it two minutes (seen on case P: 120 of 187 s), and the update sends it itself after the core.
- NOT done, said here: on a computer with its own domain (a tunnel) a newcomer gets no address by an update, as before: the domain is switched on again (`/api/domain/activate`) → BACKLOG.
- Proof: `lib/deploy/arrivals.test.mjs`; the stand's cases K to R green (28 Dec 16:28; the 37 older ones green over the commit, 16:45, six lanes, 617 s), their negative on `73bff67c5`; the core's guards with a registry that lacks `mail` and `browser`: the same 71 of 73 green as with
  them (`logs/1032/guards-news.mjs`; the two red ones belong to the copy it ran in).
**Part 4 — F, G, H are written and proven (28 Dec 17:07); left: the zones over the core and both templates, the whole stand over the last commit.**
- **F ✅ written, its own test green (6 of 6, three spoils red), proven on the stand: the case S (below, «LEFT of F»: both points are done).** The installer writes `data/node/install-now.json` { pid, id, what: code · deps · check · build · start, step,
  since, at, of } (`nowAt`), gone with its process. `lib/node/tg-build-notice.cjs`: `stillWords`, `still` (one message, silent, edited; `still: true` in `data/node/tg-build.json` = this module may remove it), `start`
  removes it once the build's own message is out, `updateEnd` sends the result as a NEW message (heard) and removes it; a build's held message takes the result as before. The updater: `tellLong` in the
  watch of part 1, from the tenth minute of a stage, every two minutes; `wordOut()` before the core build and before the last word, so two messages never stay. Knobs for tests: `FRACTERA_LONG_STAGE_MS`,
  `FRACTERA_WATCH_MS`. Test: `lib/node/long-stage.test.mjs` (in `prebuild`).
- **Found on the way and mended:** the warm-up of a new build waited three minutes for an element that runs and answers 503 because a neighbour or a key is missing (seen on case P): now 30 s of its own
  errors (`WARM_ERROR_MS`, knob `FRACTERA_WARM_ERROR_MS`), then the node's look decides. And a cause or a name with `$&` in it no longer spoils the person's message (`updateWords`).
- **LEFT of F, the proof:** (1) `scripts/install-steps.test.mjs`: the program text `step(...)` also appends `../node/data/node/install-now.json` (from `T1032`) to `<id>.now`; assert for one element the `what`s in
  order (check, check, build, build), `at`/`of`, and that the file is gone after the pass; one more native whose server answers 503, `FRACTERA_WARM_ERROR_MS=1500`: the log says «отвечает 503», the pass goes on, under a
  minute. (2) `scripts/node-update.test.mjs`, a new case S (only when no stand runs): a bot in the model node (`data/services/build/channel/telegram/.env` + `access.json`), a new kit file `scripts/test-kit/tg-stub.mjs` loaded by
  `NODE_OPTIONS=--import` that answers `api.telegram.org` and writes every call into a JSONL file (it must leave every other fetch alone), `FRACTERA_LONG_STAGE_MS=1000 FRACTERA_WATCH_MS=200`: a good update and one whose element fails →
  replay the calls: never two messages alive, the last alive is the result. In the stand `FRACTERA_NO_WAKE=1` skips the build's `end`; `start` (serve.mjs:792) runs.
- **G, the design (nothing written yet).** After part 2 a person's machine runs tests in two cases only: its own commits of an element (the TEMPLATES' tests ride there) and a core build by hand (the CORE's tests). So the zones
  belong to the release of the two templates and of the core; `scripts/test-zones.mjs` is NOT brought into the native template (one cure, in the core's command).
  `scripts/proofs-by-zone.mjs [<folder>]` (`npm run proofs:zones`): the steps of the folder's `prebuild` by `install-check.cjs` `stepsOf`, only the tests (`proof`, without `--self` and `--spoil`), each under `TZ` Europe/Berlin, Asia/Tokyo and
  America/Los_Angeles (first the probe of `test-zones.mjs`: does this machine take a zone from TZ), four lanes over the pairs, never the same test twice at once, `cleanEnv()` + `node_modules/.bin`; a red one once more alone; red
  twice → also in UTC, so the last line can say «green in UTC, red in Europe/Berlin: it reads the machine's clock» or «red everywhere here: not the zone». Everything green on a clean tree → a line in
  `data/workshop/.proofs-by-zone.json` { "<commit>": { at, proofs, zones, s } }. `scripts/template.mjs release` calls it after its guards (dry run too). `.githooks/pre-push`, the push to FRACTERA's main: refused without a record of
  that commit, or of an ancestor from which only `RELEASE.json`, `*.md` and `development-docs/` differ (its test `scripts/pre-push.test.mjs`). A native with a hand-made tag (the mail): `npm run proofs:zones <its clone>` before the tag: a law of the
  skill. Test: a scratch folder with one good test, one that knows the zone (`new Date(2026, 11, 28).toISOString().slice(0, 10)`), one red everywhere.
- **H.** `before-a-build` §1: a row «the machine's clock and speed» (zone, slower cores) and a table row «an update»: what only a new node, an old node over several releases and a node with a dead `running` show; `release-template`: the law of the zones; `ANTI-PATTERNS.md` «All systems»: tests at an install,
  `fetch` keep-alive as a probe (56 of 120 false refusals), `AbortSignal.timeout` does not hold a process, `pm2 start` with the core's environment (`__NEXT_PROCESSED_ENV`), a step after a failed one built twice, one failed newcomer rolling the node back. BACKLOG: on a computer with
  its own domain a newcomer gets no address by an update.

## Proof (the server's own list, plus mine)
- the mail: the whole set green in the zones; the time of the short check measured in the workshop for mail, native, custom;
- a model node (`scripts/node-update.test.mjs`, `node-update-real.test.mjs`): a new element that fails → the node is updated, the word names it,
  the next update brings it again; a known one that fails → whole return, `failed`, told; a cut return → taken over by itself; an old
  `running` on a healed node → the registry is NOT rolled back; each with its negative control on the old code;
- a failed test is named in the last line and nothing is built twice;
- then his «да» to the build here, release 1.3.49, the server's window (memory: Проверить снова is mine, Обновить is his), the time of the
  mail and of the whole update written down.

## Who
The mail has its part (plan asked 14:14: whose midnight counts, zones, the limit of 240 s): its `reply-core` wakes me → `npm run plan -- assess mail …`,
`approve mail --mine "his 5704"`, `npm run task`. The core is mine. No build, no release, no push without his own yes.
