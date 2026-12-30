---
name: before-a-build
description: "Work skill for the main agent. Weigh a build before it starts — a core build (npm run serve:rebuild), a template release, a deploy you run in a task pipeline, or asking the owner to update a server: which cases the change touches and how each is proven, what else should ride in the same build, and whether to build now, later, or ask the architect first. Load it before every one of those, and when the owner says «опять побежал вперёд паровоза», «ты не протестировал», «сколько можно пересобирать»."
---

# Before a build — weigh it, then build once

The owner, 2026-11-22 (Telegram 856): «для пользователя критически важно решить задачу с минимальным расходом токенов и времени … перед
запуском сборки обязательно нужно проанализировать а при необходимости и провести дополнительную консультацию с администратором или
архитектором: важно понять будет ли оптимально сборку провести прямо сейчас или выгоднее её отложить чтобы добавить к задаче несколько
дополнительных под шагов или Тестов». Paid for by 837-0b…0e: six server updates in one day, each «fixed» on the Mac and broken on the
server, half the owner's working day on one screen.

A build is never a proof (CLAUDE.md §6) — and it is the most expensive moment of the work: a core build stops every agent, a server
update takes the person's hands and minutes, a template release reaches elements of other nodes. So the thinking happens before it.

## 1. The case matrix — which cells the change touches

Write it into the step's plan as a table before the build; every touched cell gets a proof, an untouched one a word why.

| Plane | What differs there |
|---|---|
| the node's own machine at home (localhost) | the owner at the machine passes gates a server refuses; no wall; no nginx |
| a server | the wall per element (skill `server-wall`), nginx in front (`fromInternet`), next.config redirects before the proxy |

| The server and the person | What differs there |
|---|---|
| in one room (a home node) | every fault of two places is green here: it proves nothing about the row below |
| nine hours apart: the server in Madrid, the person in Vladivostok | the hour and the day on their wall, «tomorrow», a reminder, a date on a screen; their device, its zone, their Chrome, files and Claude account (CLAUDE.md §2) |

| Address of an element | What differs there |
|---|---|
| its cuid address (`<cuid>.<zone>`) | the address it was born with — the registry, the wall record, nginx and the certificate all agree |
| a renamed address (`<name>.<zone>`) | the folder, the wall user, nginx, the certificate and every saved link must follow the new name |
| its own domain | another zone: sign-in through the centre, its own certificate, cookies of another site |

| Caller | What differs there |
|---|---|
| the person's browser | a session, the page gate, cookies of that host |
| an element's keyed call | loopback, its own `X-Node-Key`, no session, a POST over a redirect loses its body |
| the internet | `cf-*` or `x-fractera-edge`: no key is honoured |

| Element's life | What differs there |
|---|---|
| just born | no sessions yet: its Claude folders are empty |
| after its agent's first session | `claude` made `projects/`, `sessions/` 0700 as fe-<id> — the node cannot list them (✗ 2026-11-22: the core build died on them; fixed by 839-3 — the build opens them first) |
| deleted | its wall user and record are gone — a check of its wall proves nothing (✗ 2026-11-22 17:20) |

| The machine's clock and speed | What differs there |
|---|---|
| another time zone | «today», the edge of a day and a test's «now» fall on another day (✗ 2026-12-28, the mail: green here, red in Berlin and Tokyo); an hour a person named rings by the server's wall (✗ every release up to v0.3.344) → `npm run proofs:zones` with the stand «Madrid–Vladivostok», below §2 |
| slower cores | a limit measured here ends a good test or a good wait there (✗ the same day: 240 s given, 303 s needed) → in a test `limit(ms)` of `scripts/proof-limit.mjs`, the node times its machine and gives the factor; elsewhere the limit comes from that machine, or the step says where it stands instead |

| The machine's system and size | What differs there |
|---|---|
| Windows | a command of package.json goes through `cmd.exe`, 8191 characters at most (✗ 1.3.48 to 1.3.53: the line of checks had 9112, for days nobody could install Fractera there) → `npm run check:ps1` holds every command under 8000; there is no Windows here, so after a release its job on GitHub is read (`gh run list`), not only the Linux one |
| a server of 8 GB | an update is silence for its visitors, about 13 minutes on fractera.ai, and its sleeping elements want memory after it → the person hears the price at once, together with the button (Roma, 2026-12-30) |

| A node that takes an update | What only it shows |
|---|---|
| one release behind | the ordinary path |
| several releases behind | a known element may be silent without a newcomer of a release between (`vectors` without `embeddings`): the newcomer first, then the node is judged |
| the release brings a new native element | it comes after the core, alone; it fails → only it stays out, the person hears its name, the next press brings it |
| its last update died (`running`, a dead process) | the next press meets a node mended since: nothing set since then may be rolled back |
| an element started by a hand from the core's process or an agent's terminal | it carries the core's environment and never reads its own (`npm run check:process-env`) |
| an element sleeps, and somebody calls it while the elements or the core are being built | the call woke it into folders that stood aside, and the whole update went back (✗ 2026-12-30, fractera.ai, 1.3.52) → the stand's cases T, U, W, X |
| its machine restarts in the middle of a core build, or a helper of the node comes back from a boot «stopped» | the core would start over half a build; nobody would wake the sleeping → `npm run test:boot`, `npm run test:wake-refused` |

The update's own stand holds every row of the last table as a case: `scripts/node-update.test.mjs` (its head names them by letter); a new kind of node gets its case there first.
Every state an element can be in (works · asleep · off · being built) × whatever can come from outside in those minutes (a call · a clock · the load rule) is a
case of the stand, or it is named to the person as not proven. ✗ 2026-12-30: 46 cases of 46 were green, and not one of them had a sleeping element.
GitHub runs that stand after every push of the core to Fractera's main. Read its answer before a server is updated, as you read the starter's: `gh run list -R
Fractera/web4-node-starter-kit --branch main -L 1`. Red → the reason is found, and the stand runs here first, its cases side by side (`NODE_UPDATE_ONLY`,
`NODE_UPDATE_PORTS`, six lanes at most). ✗ 2026-12-30: it was red from 1.3.49 to 1.3.52 for a control of our own test, nobody looked, and no case of it ran there.

## 2. Prove before the build what can be proven before it

- Tests with a negative control for each touched cell (`use-testing`); a routing rule — on a scratch app, never in the core root
  (`server-wall` §6.3, every command behind the `pwd -P` check).
- The live address: `curl -s -o /dev/null -D -` the exact path on the live server and follow every redirect — the rule must match what
  the gate really sees.
- The tests in other places: `npm run proofs:zones` (the core) or `npm run proofs:zones -- <the clone>`: every test in Madrid, Vladivostok, Kolkata and Los
  Angeles, and for a folder with a calendar a day of its life with the server and the person apart. Released code is not tested again where it is installed
  (1032), so what the release missed nobody catches later: git takes no unproven commit of the core or of a workshop's clone into a repository of Fractera.
- What only the live server can prove is named in the plan as «after the update», with the exact check and who presses what.

- The types of the whole core, before every core build and in every script that starts one: `npm run check:types` → RC=0, in the
  background. The prebuild does NOT run it, and `next build` finds the first type error only with the lid already closed
  (✗ 2026-12-22: a door calling a `.cjs` helper whose default was `null`; every test green, the build lost, the agents stopped).
- The words of the installed Claude Code: `npm run test:claude-words` → 3 of 3 (two seconds, no model). It updates itself between our
  builds and its questions change: an agent of a new element stands on a question the node does not know (✗ 11-22, 12-10, 2026-12-26).

## 3. Batch — what else rides in this build

- Read the open substeps of the current step, `BACKLOG.md` and the defects found on the way: anything touching the same files or the
  same surface goes into this build, with its own test.
- Small edits wait for one build at the end of the queue (memory «ask before a core build»); a release carries every change of its
  template that is ready.

## 4. Now, later, or ask

- **Now** — the person waits on a live fix, every touched cell is proven or named, nothing ready waits to ride along.
- **Later** — more substeps or tests are due in the same surface: finish them first, then one build.
- **A Fractera release is never held back** (the owner, 2026-12-03, Telegram 3226: «Я не хочу говорить если. Лучше выпускай сейчас лучше
  эти маленькими шагами зато потом ничего не забыть»): a fix proven on this node goes out at once as its own small release (notes, its
  script, `--check`, the owner's «Выполнить» card). Never keep a server's freshness hanging on a condition the owner must remember
  («if you type a new key there, tell me»). Batching is for core BUILDS on this node, not for releases. The release script keeps the commit its checks saw and stops when HEAD moved before the
  push; while its card waits or runs (`logs/run-<id>.log` without `===RUN_RC=`), commit nothing to the core (✗ 2026-12-07: 1.3.28
  went out with a tool commit made during its prebuild — proven green only afterwards).
- **Ask the architect** (or the administrator of that element) — only when the choice is theirs: the wait costs them, a server update
  needs their hands, money or a publication rides on it. One message: the matrix in words, what is proven, what only the live server
  shows, and your pick with why.

## 5. After the build

The same matrix, cell by cell, on the live surface (`npm run eyes`, the Claude in Chrome extension for the element's own pages), then
ONE report: each cell with what it showed, what was not checked and why. A cell that failed is a new trap: into `server-wall` §5 when it
is the wall's, and into this matrix when it is a new kind of case.
