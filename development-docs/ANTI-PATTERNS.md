# ANTI-PATTERNS — dead ends this node has already paid for

Read «All systems» and the section of your operating system **before a core rebuild, before moving or renaming folders, before work with
processes, ports and pm2**. One entry: what happens → why → what to do. «Guard:» names the check that already holds the lesson — then the
entry is a reminder, not a duty. A new entry is written after a measured failure, never as a precaution, with the sign that would have
warned earlier. The section stays short: a lesson that a guard or the code now holds for good may leave it.

## All systems

- **A test that starts an agent's session through the real bridge works on the REAL node** (2026-12-27): `lib` is a link in its temporary root, and
  the modules know the node by their own folder. At the start of a session the bridge brings the system part back from the last release (a temporary
  home has no owner's key) and runs the load rule: the first run of `restart-wakes.test.mjs` put the old CLAUDE.md, the settings and 23 skills over the
  owner's. Stand in for `lib/agent-kit/system-part.cjs` and the load rule before the bridge is loaded; the sign: `git status` grows after a test. Undo: the
  list is in `logs/system-part.jsonl`, `git checkout HEAD -- <exactly these>`.
- **A silent session is asked by what it printed last, not by what stands on its screen** (2026-12-27): the raw tail kept a menu answered two
  hours before, both «go on» of the clock were dropped, the journal said «ok», eight hours stood. Ask the drawn screen (`asking`, `dialog.drawn`),
  hold a line that has nobody to be told, write «ok» only of what happened. The same night: a sleeping session's status line carries OLD
  numbers (`renewed.heard`): a number counts from the last answer of its session, never from the minute it was drawn.
- **A hotfix released from its own branch is merged back into `main` the same day** (2026-12-23): 1.3.46 went to Fractera and the fork as three commits, `main` got the same fixes as others — the update button counted this node three behind, Roma pressed it, and the trial merge stopped on two files. `git merge origin/main`, never the same fix twice.
- **A dev server left running writes into a folder the node moved** (982, 2026-12-17): the lid stops only pm2 processes; an element's `next dev` made a new `WEB4-ITEMS` during the core build and the real one stayed aside — no element started. `itemsBack` now returns the real one always; before a core build look for `next dev` of elements (`lsof -d cwd`). And `npm run serve:start` from an agent's session restarts the core and kills that agent — start the elements alone.
- **The core rebuild closes the lid.** `npm run serve:rebuild` stops every node process except the tunnels (the sites answer from their
  Cloudflare copies), moves `WEB4-ITEMS` aside during `next build` (a big neighbour inside the build root costs gigabytes) and keeps the old
  `.next` outside the project to return it if the build fails. Run `npm run prebuild` alone first — a guard failing at minute ten costs ten
  minutes offline. The main agent is a child of the core: the rebuild ends its session, the person wakes it again.
- **«Built» is `builtAt`, not `commit`.** `/api/health` → `commit` is the commit the process started on; `builtAt` is when the build was made.
  After a rebuild also count the page's `/_next/static/*` files that do not answer 200 — a site without a single style still answers 200.
- **The exit code of a build is npm's.** `npm run build | tail` prints tail's 0. Log to a file and take `RC=$?` right after npm.
- **esbuild and `next dev` do not check types.** A new `.mjs` that a TypeScript door imports: run a narrow `tsc` over the changed files before a
  build (a default `= null` becomes the type `null` — give it a JSDoc `@param`).
- **A module a door imports takes only relative `require('./…')`.** `require(path.join(process.cwd(), …))` breaks Turbopack with dozens of
  errors. Guard: `check:agent-kits`.
- **A child of the core's Next server inherits `__NEXT_PROCESSED_ENV`, `NEXT_*`, `PORT`** and then never reads its own `.env.local`. Every
  pm2 or npm call gets a cleaned environment, whoever may start it, a door or an agent's terminal (✗ again 2026-12-28: five files called pm2 raw, after a
  return `vectors` answered 503 «EMBEDDINGS_URL is empty»): only through `lib/node/clean-env.cjs`. Guard: `check:pm2-env`; the live node: `npm run check:process-env`.
- **pm2 keeps a process's environment.** A variable removed from the config stays in the live process; `--update-env` does not remove it —
  `pm2 delete` and `pm2 start`.
  1032: it keeps the CALLER's, of any call (the first one starts its daemon): every call of pm2 names `env: cleanEnv({ root })` of
  `lib/node/clean-env.cjs` — ✗ 2026-12-28, the five files that return a node had no filter and the vector store answered 503 for hours with
  its own file right; guard `check:pm2-env`. An element's settings are also baked into its build (`standalone/.env.local`).
- **A script with a top-level `await` ends by itself when nothing holds it** (code 13, «Detected unsettled top-level await»): a `fetch` whose
  connection went away and `AbortSignal.timeout` hold nothing. ✗ 1032: the updater died so at the last look of a return, its state
  `running` for good, nobody told. A long script holds itself (one ref'd interval), bounds every wait (`within`), and its end is looked
  after from outside (`update-cut.cjs` takeOver, `node-update-run.mjs`).
- **`fetch` calls a healthy server dead after a long synchronous call** (`spawnSync`, `pm2 jlist` on a busy machine): it writes into a
  connection the server closed meanwhile — half of the questions (1032, measured). A look at the node asks by `probe` of `node-check.cjs`.
- **Alive is not answering.** pm2 says `online` while every page is 500. A watcher asks the capability over HTTP and is patient (a cold start
  takes up to 40 s); a dependency on someone else's service is asked about the service, not about its process.
- **A heavy synchronous call inside a door stops the whole site,** and the watcher restarts the core in the middle of it. In a door — only
  asynchronous work; a big folder is renamed into a trash and deleted without waiting.
- **Guards read the git index.** A new file is invisible to `git ls-files` until `git add`: run guards after `git add`, before the tag. A tag is
  never moved — a broken release gets the next patch. Guard: `npm run template -- release`.
- **A `.gitignore` line without a leading slash** hides that name at every depth (`icons/` once hid a template's own files). A root folder is
  `/icons/`. After a commit on a new template tag, compare the template's file list with the tag.
- **One file of a shared registry.** `git add` of `WEB4-ITEMS-REGISTRY/web4-items.json` carries the node's state into git; a pin is committed
  through its own index. Guard: `npm run template -- pin|rollout`.
- **A Claude Code check inside an element's folder** (`claude -p …`) runs without
  `--settings {"enabledPlugins":{"telegram@claude-plugins-official":false}}` only at a price: the Telegram plugin fails without a token, and the
  machine-wide cache of MCP failures silences the channel in every session for 15 minutes.
- **Waking an agent whose folder Claude Code does not trust** stops on the trust question, and the bridge sends that question to the person in
  Telegram. Look at `~/.claude.json` (`hasTrustDialogAccepted` of that folder) before a «free» probe.
- **`--add-dir` takes a list:** every argument after it up to the next flag. The task given last disappears into it. Put it first, followed by
  another flag; check the agent's screen (`npm run agent:screen -- <id>`), not the wake door's answer.
- **A pasted `/model` saves the model as the person's default for new sessions.** Switch a node session's model by restarting it with
  `--continue --model` (`npm run session -- model …`). A session woken without a single message then resumes its folder's previous conversation.
- **A «session end» hook does not run when the bridge kills the session.** A writer that must not lose anything is the Stop hook.
- **A second checkout on a computer with a live node shares its pm2.** `services:install` run in a clone saw the live element running
  and restarted it from the clone (`pm2 delete` + `start` + `save`) — the live element stopped serving (2026-11-03, vectors). A clone's
  installer runs only with its own `PM2_HOME`. The clone's core server too: at its start (`instrumentation.ts`) it runs
  `scripts/memory-by-free.mjs`, which turns the deep memory on or off by its pm2 name — the live node's (found by reading, 631).
- **A copy of `.ts`/`.tsx` files inside the project is code to the core's build.** A backup of a node update put in
  `logs/update-…/` (gitignored, but not outside `tsconfig`) failed `next build` with «Cannot find module» from the copy (2026-11-03): a
  backup is an archive (`tar`) or lives outside the project.
- **Code that reaches around an agent is a catastrophic error.** 2026-11-03, step 630: to deliver an element's reminder I built a door
  through which an element wrote into the core's calendar, and proposed a «relay» door through which an element's clock would send the
  person a message from the main agent's bot — both bypass the agents (never shipped; the owner stopped it). The law (the instruction,
  section 6): code speaks only to its own agent; agents talk to agents, the first contact through the orchestrator; only an API the
  agents agreed is called directly.
- **Search by meaning always returns the nearest neighbour.** «Nothing found» needs a similarity threshold or a filter, never a nonsense query.
- **A probe of an element on a spare port subscribes to CONFIG and Design with its own port** and steals the live element's signals: run it
  with `CONFIG_SERVICE_URL` and `DESIGN_SERVICE_URL` empty. The installer's warm-up is such a probe (2026-11-06: it also pulled the design
  from a «Дизайн» with no decisions and stripped every element's theme to `{}` — 13 files, one per install step). Guard: `warmUp` env, step 668.
- **A document that names a path is checked from the place that reads it.** A path inside a file a hook reads is relative to that file, not to
  the process; a relative data path of a standalone server ends up inside the build and dies with the next build — data paths are absolute.
- **A fix to the updater that the old updater runs.** 2026-11-14, step 743: the 741-8 identity fix sat in the target while every node
  ran its own old `node-update.mjs` — the test server rolled back at the merge again. The update is done by the version it updates to:
  frozen stage 0 (`scripts/node-update-stage0.mjs`, sealed) hands it to the target's own updater; a change to the update goes into
  `node-update.mjs` and is proven by `scripts/node-update.test.mjs`, never by a run of the old one.
- **A transition hung on one entry point.** 2026-11-14: the place migration of 741-2 sat in `serve.mjs start`; the update runs `rebuild`,
  so it was missed — and «fixed» by a second copy (8f165354). A one-time transition is a file in `lib/migrations/`, run by the ledger
  from every entry point (`check:migrations`).
- **A git identity written by hand.** 2026-11-14: 10 places, 4 emails, 2 policies, and a commit with none on a server. Every commit the
  node's code makes is signed through `lib/deploy/git-identity.mjs` (`check:git-identity`); a fallback is found by a census, not added.
- **A collision found minutes into an update.** Until 743 a node's own commit that met Fractera's surfaced at the merge, after the backup,
  and ended in a rollback. The update's dry merge in a throwaway worktree outside the project answers in seconds, before anything is
  touched — and the page shows it before the button.
- **Tests at an install.** 2026-12-28, fractera.ai, step 1032: the installer ran a new element's whole `prebuild` on the person's server. One test knew the
  time zone of the machine it was written on, another needed 303 s where its runner gave 240; the code was good, the node went back. Released code is
  proven where it is released, in other zones too (`npm run proofs:zones`); an install runs its generators and checks (`lib/deploy/install-check.cjs`).
- **One failed newcomer takes the whole node back.** The same day. A new element comes after the core, one at a time, and leaves alone
  (`lib/deploy/arrivals.cjs`); only a known element's failure returns the node.
- **A failed step tried again «because the network happens».** The same build ran four times to the same end. A repeat only for what passes by itself
  (`passingIn`: the network, a held file, a killed worker), that step alone; and the last line names the step that failed.
- **`fetch` as a probe of a server.** It takes a socket the server has closed already (keep-alive 5 s): with 6 s between two looks 56 of 120 probes of healthy
  servers said ECONNRESET, and a good node would have gone back. A probe is `node:http` with `agent: false` (`lib/deploy/node-check.cjs`).
- **`AbortSignal.timeout` holds no process.** Its timer lets the process end: with nothing else alive the updater left with code 13 («unsettled top-level
  await») in the middle of a return, its state `running` for good, nobody told. A wait keeps a timer of its own, and whoever starts a long process looks at how it ended.

## Windows

- **A folder some process works in cannot be renamed** (EPERM) — that includes a terminal that once did `cd` into it and a background search
  over the node (`grep -r .`). Before moving folders or a rebuild: no background command reads the node's folders; ask the person about open
  terminals and Explorer windows inside `WEB4-ITEMS`.
- **node does not start `.cmd` or `.bat` without a shell** (EINVAL, silently). `npm` and `pm2` from code — `shell: true` on Windows only and
  only with constant arguments.
- **Every process a background service starts needs `windowsHide: true`,** or a console window blinks over the person's screen.
- **PowerShell 5.1 writes UTF-8 with a BOM** (`Out-File`, `>`, `Set-Content -Encoding utf8`); `JSON.parse` fails and a reader's `catch` returns
  its default as if the file were absent. Strip `^\uFEFF` before parsing any file a person may edit; write test files from node.
- **Git Bash rewrites an argument that looks like a root path** (`/api/x` → `C:/Program Files/Git/api/x`) when it calls a Windows program.
  Normalise it in the receiving program, or set `MSYS_NO_PATHCONV=1`.
- **Backslashes, `$` and backticks pass through a shell badly** (`node -e`, heredocs): `\b` and `\s` vanish, backticks run. Write such a
  script to a file.
- **`grep` in Git Bash lies.** `grep -c $'\r'` counts every line, `grep -P` fails on the locale and reads as 0, `grep -i` does not fold
  Cyrillic case. Count bytes and match text with node; give every search a known positive and a known negative.
- **Under `core.autocrlf=true` a file rewritten with the same text and other line endings shows «M» in `git status`.** Ask whether content
  changed with `git add` and `git diff --cached HEAD`, not with `git status`.
- **The account name** comes from `USERDOMAIN`, not `os.hostname()` (NetBIOS cuts it to 15 characters). Autostart at login is the Startup
  folder: the Task Scheduler needs an administrator.
- **A process's command line quotes an argument only when it has spaces** — a reader of command lines handles both forms.
- **`os.kill(pid, 0)` in Python on Windows ends the process.** Ask the operating system whether a pid is alive.

## macOS

- **Autostart at login is launchd** (a LaunchAgent), not systemd and not a Startup folder. No failure of this node on macOS has been measured
  yet: the first entry here comes from a measured one.

## Linux

- **Outgoing connections take ports 32768–60999** (Windows from 49152): a permanent listener in that range fails unreproducibly. The node's
  ports stay in 24680–25679; 3000 is never taken — the person's own projects live there.
- **Autostart is systemd;** `pm2 startup` needs sudo.

## Server: the wall and the element bots (Linux, dedicated server)

- **A core update reached the server and new elements' Telegram bots stopped answering — five times** (2026-11-18 … 2026-11-23, the owner
  without sleep for four nights): each fix of a walled element's bot was followed by a core update that was never checked against the bot
  — 839-6…8 (sign-in read as the node, `.env` chmod EPERM), 839-10/11 (the node's `claude plugin install` wrote over the element's
  `.claude.json`), 839-12 (per-session trust question), 839-13 (the wall check `=== true` → the node overwrote the element's own file),
  2026-11-23 the 842 update shipped unchecked and the new element cmdfc's bot was silent. Why: the traps lived only in the skill
  `server-wall`, read after the failure, never before the update. What to do: before ANY core update bound for a server — read
  `server-wall` §5–6 against every file of the batch, and a test element's bot behind the wall answers «привет» BEFORE the update and
  AFTER it; without both answers the update is not proven and «готово» is never said. A batch that touches Telegram, an agent's start,
  an element's Claude home or the channel is named to the owner file by file before he presses «Обновить». Guard: none yet — the step
  that builds one is owed.
