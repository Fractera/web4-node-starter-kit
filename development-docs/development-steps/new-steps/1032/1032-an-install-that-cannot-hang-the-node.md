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
5. The return died: «Detected unsettled top-level await … node-update.mjs:724», the state stayed `running`, nobody was told. Only a pending
   promise with an EMPTY event loop gives that. The steps of `returnAll` before its look are synchronous; the first real waits are
   `check.settle` (look every 3 s up to 240 s while something answers wrong), then `mendEmbeddings`, `notice.updateEnd`, the report
   (`import('./creator.mjs')`, only on a node that is not the owner's). CAUSE NOT PROVEN. Suspects: `fetch` + `AbortSignal.timeout`
   (its timer does not hold the process) on a keep-alive socket after a blocking `spawnSync` (the same class gave ECONNRESET in 1030's
   `move.mjs`). Reproduce first: a server that closes idle sockets after 5 s, a loop of `look()` with a block of 6 s.
6. `vectors` answered 503 `EMBEDDINGS_URL is empty` while its copy in `update-before/` is right, `power on` did not help, the installer
   did: so the file on the disk was empty after the return. CAUSE NOT PROVEN. `derivedValue` (services-install ~470) gives '' when the
   neighbour is not in the registry or has no port; pm2 holds no such name here (looked). Look at: what the return wrote, `envOf`'s name of the file
   (props.env.file against `.env.local`), a second writer after it.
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
