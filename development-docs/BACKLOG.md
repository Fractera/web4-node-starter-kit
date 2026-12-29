# BACKLOG — what is built but unexplained, half-built, or owed

**This is not instruction.** `CLAUDE.md` holds the laws and is read at the start of every session;
this file is the list of **your own** unfinished work and is read when the area it names comes up. It
left the instruction on 2026-08-23 for exactly that reason: a backlog loaded into every session is
paid for by every session, including the ones it has nothing to do with.

**How an entry leaves:** the work is done and the law moves into `CLAUDE.md` or a skill, and the line
is deleted here. An empty file means nothing is owed.

🔒 **This file arrives EMPTY in a new project, and that is a law (2026-08-24).** It holds the debts of
THIS project. The debts of whoever built the starter are a foreign history — they name files you do
not have and decisions you never took — and they used to travel here to every client.

**Form of an entry:** a `## 🔶` heading naming the thing in one line · what works and what proves it ·
what is missing · what it would cost to finish. An entry without "what is missing" is not a debt, it
is a note.

---

## 🔶 A repeat «every 24 hours», measured from the first one: a pill, not a clock on the wall (Roma, Telegram 5909, 2026-12-29)

His words: «регулярные события поставленные … по таймеру имеют два варианта решений … выполнение заданное время в любом часовом поясе (текущее
решение в архитектуре) … выполнять в заданной амплитуде с измерением от первой даты и времени например принимать таблетку ровно в 08:00
обозначает принимать таблетку каждые 24:00 иногда в 07:00 иногда в 09:00 … (Для реализации в будущем) … это очень тяжелый кейс».
**What works:** the first kind, a repeat by the wall: «каждый день в 8» rings at 8:00 wherever the person is (steps 1034, 1036).
**What is missing:** the second kind: a repeat with a fixed distance from its first date and hour; when the zone changes its hour on the wall
moves (07:00, 09:00) and the distance does not. How the person's words tell one from the other, the mark in the list, the receipt.
**Cost:** not counted. Not now, by his word; it is in the deep memory too.

## 🔶 Two small debts found on 28 December (moved from the letter, 2026-12-29)

**A core rebuild has no end of its own when a test hangs.** An install has one since step 1032; a rebuild on this computer waits for ever.
**What is missing:** the same end for `npm run serve:rebuild`, and the word to the person which test held it.
**Two lines of the elements' common instruction are not true of a native that thinks** (the mail, the browser). **What is missing:** the two
lines named and told apart by the kind of element, at the next change of the sealed instruction (step 1036 opens it).

## 🔶 The rest of the refactoring of a service's instruction (Roma, Telegram 3748, 2026-12-22)

His words: «Дай ему короткую инструкцию о том что инструкции ему не нужны а если пользователь или агент отстаивает то пусть инструкциями
обращается к агенту ядра … запланируй рефакторинг инструкции Геохрон потому что если он не использует искусственный интеллект то по сути
неважно какие у него инструкции в работе с пользователем конфликты из этого не возникнет … срочности нет».
**What works (999-4):** `CLAUDE.md` of a native element 35.3 → 17.1 KB, with the line «Your work takes no instructions …» and the command that
passes a person's words to the core's main agent; the custom text unchanged; the source is under its lock.
**What is missing:** (1) what a service's builder reads beside it — `.claude/modes/build.md` (19.8 KB), the soul, 64 skills in its list — asked
line by line «does a service's builder need it?»; (2) Geochron's own section 11, README and skills by the same question; (3) the five
questions once more after Geochron has taken the native template v0.1.110.
**Its cost:** one clean window, about 150 thousand tokens. No urgency — his word.

## 🔶 Control of the Telegram Mini App's languages — a server's Mini App came up half English (Roma, Telegram 1685, 2026-12-16)

His words: «Отдельно зафиксируй требования к контролю за мультиязычность Telegram мини приложения. Сейчас делать это не будем но
однажды я тебя спрошу что у нас не сделано дело в том что я сегодня открываю приложение на сервере и вдруг оно наполовину английское
странно всегда было по-русски почему непонятно будем разбираться».
**What works:** the Mini App's dictionaries (en, ru) and the person's language from the bot's `person.json`; on the Mac it shows Russian.
**What is missing:** (1) the cause on the server — which strings are English and why (a language read from Telegram vs the node's
person language, a dictionary missing a key falling back to en, new strings of 968–972 written only in en, or the site's own lang);
(2) a guard: every Mini App string in every language of the element's set, a missing key fails the build, never a silent English
fallback; (3) one rule which language a Mini App shows (the person's, kept) and a live check of it after every template release on a
server. Also seen 2026-12-16 at night: the landing's phone screens show the Mini App in English on a Russian page.
**Cost:** a study of his server's screen (his screenshot), a guard in the template's prebuild, one release. Not now — on his word.

## 🔶 The sign-in to Claude from Telegram does not finish — «Вход не подтвердился» (Roma, Telegram 4357, 2026-12-07)

His words: «Зафиксируй ещё раз проблему которая у тебя либо стоит в списке либо ты её отметил как решенный но она не решена». His
screenshot (`data/services/build/channel/telegram/inbox/1796647787657-AQADeBNrGwwPuFB-.jpg`, the main bot's Pult, 12:48): steps 1–3 of
the form (copy the claude.ai/oauth link → «Authorize» in the browser → paste the key → «Войти»), then the red line `not-signed-in`
«Вход не подтвердился — вот новая ссылка, попробуйте ещё раз» (`lib/node/tg-app/claude-signin.cjs`).
What was CLAIMED done: 898-3 (the kit's login runner), 910-8 (the form in Telegram), 918-0 («Сменить аккаунт Claude») — every proof was a
bench with the door faked, `claude-login.test` 7/7 and a reload probe; **none was a live sign-in with a real key from the phone**. That is
the defect of the claim, besides the defect of the flow.
First fact (logs/web4-out.log, 12:47:08 → 12:48:25, session `build`): the link was shown, the key came, then `claude auth status --json`
was written into the runner's shell and the shell printed NOTHING but its prompt («claude auth status --json⏎%⏎⏎… %») — no JSON, so
the runner said `not-signed-in` and made a new link at 12:48:26. Whether the login itself said «Login successful» before is not logged.
Roma, 4359: «очень долго обрабатывается вход потом выходит ошибка но по факту я все равно вошёл … я всё равно уже работаю а это окно
возвращает ошибку» — the sign-in SUCCEEDS; the window waits long and reports a false failure (and offers a new link). So the defect is
the proof: the runner's read of `auth status --json` from its interactive shell (empty answer, a zsh `%` end-of-line mark) — a status
read outside the pty, with the session's own config dir, would see the account.
Missing: the cause, measured live — the runner's log of this attempt (which session, the link's runner still alive when the key came
after Telegram's reload, what `claude auth status` said in the same shell), then the fix, then the proof by effect: a real key from the
phone, the account signed in (`claude auth status` → its email), and the negative — a wrong key → `code-rejected`, not `not-signed-in`.
Cost: one step; the live proof needs the person's own sign-in (a card), the rest is mine.

- **A candidate native element «Бизнес-чаты Telegram» — the secretary** (Roma 3722, 2026-12-04: «Твоё наблюдение … второго чата оно
  прекрасная это претендент ещё на один нативный элемент»; 3720: every outside channel is a native element's, born on a person's need).
  What exists: the measured facts and a draft that never entered git — `logs/912-6-business-draft.patch` (an update → a message, the
  intake of a chat into a file's branch with an inbox until bound, a resent message skipped, a poisoned one let go after 5 minutes,
  samples with negative controls) and `completed-steps/912-6.md` (one reader per bot: the Claude plugin drops `business_message`; Bot
  API 10.5 `setMySettings` turns Business Mode on; Telegram's terms 5.4). Missing: born as a NATIVE element on a person's `need` — its
  own bot by the factory, its own reader, the person's connection (Premium) with the 5.4 authorization in the window, the delivery into
  a custom element's file agreed by i2i (never built into the custom template). Cost: one native element of the native template.
- **Resource control of elements on a server** (dropped from 818 by the owner, Telegram 266: «отправляем в игнор требования контроля
  ресурсов»): a default MemoryMax/TasksMax on each element's serve unit, its limit and use in the Pult's element card, a maximum on the
  core's dashboard, limits on the native elements' doors (answer size, request time) — measured by 817 H3 (no limit, pids 9483).
- **`scripts/launch-footprint.test.mjs` is red** (by hand, 744-8): it does not know the 784 trace `logs/launch-trace.jsonl`, and in
  A→B→A A's second state has no probe — red before 818 too; fix the test or the runner.

- 2026-11-24 — Windows: `scripts/telegram-ready.mjs` cannot install Bun on the GitHub Windows runner («the installer ended with code 0», no bun) — migration 825-8 stays not done there; the three-os run was red from 2026-11-22 for it. Prove on a Windows machine, then fix the installer path.

- 2026-12-04 — **native elements gain a2a for the architect when Lagrix lives** (Roma 3486: «только нативные шаблоны в пользу архитектора
  получит а2а протоколы»). Custom elements and root lost a2a, f2f and H2H in 910-3; the native template keeps `messengers.a2a: false` and
  `visibility: node` until then. Also owed from 910-3: the core's extra Telegram slots of an element (`h2h`, `orders`, `work`, 552-6,
  `components/agent-kit` → `telegram-slots`) still exist in the agent kit — not a custom element's any more; cut them with the kit.

- 2026-12-04 — **the Mini App's items move from `items.json` to the element's tables** (912-2's decision: items stay in git files in
  912 because they work; the person's «＋ Добавить» and `npm run projects -- item` write a file of the repository that waits for the
  element's next commit). What works: items read at run time, no build (`npm run test:tg-projects`). Missing: one store for the map —
  the chats already live in `tg_threads`; an item written to a file is personal data in git and never reaches a server without a push.
  Cost: a table `tg_items`, a one-time move of every element's `items.json` (a template patch + `template offer`), the door `tg/api/items`
  and `projects item` on the table.

- 2026-12-09 — **a second node on the same computer under another user** (Roma's question, Telegram 83: a second macOS user «чтобы
  попробовать новые чистые обстановку»). What works: the core moves to a free port (`lib/server-port.cjs` pickPort); the old-node search
  (`scripts/old-node.mjs`) finds every node of THIS user's pm2. Missing: another user's node is invisible (its own `~/.pm2`), yet ports are
  machine-wide — the native elements are pinned to their registry ports (auth 24681, data 24682, …) that the first node holds, so the
  second node's elements most likely fail to start; the installer neither sees nor says it (a family Mac with two accounts). Cost: a
  port probe of the registry's element ports in `install.sh`/`install.ps1` before the base (one line to the window: «на этом компьютере
  уже работает узел другого пользователя»), or element ports chosen free at install; a test with a stand-in listener on 24681.

## 🔶 A matter's run refused by the Claude limit is dropped in silence (972-6, cancelled by Roma 2026-12-15, Telegram 1509)

His words that evening: 1491 «пытаюсь ввести диалог в чате бесконечная загрузка никакие ответа не приходит», then 1509 «Подожди я от[меняю]
предыдущее задание потому что единственная проблема которая сейчас себя проявляет по факту это только отсутствие картинки в сниппет по
прошествии какого-то времени все в принципе стало работать» — so it is NOT built; offer it again when he meets it next.
What works: `lib/agent-kit/matter-run.cjs` runs and logs every matter; a face's own limit is said in the bot (`stop-line.cjs`), the reset is
read (`pulse.cjs` resetOf), the account's state is kept (`claude-state.cjs`). 972-7 makes up a COVER at the matter's next step.
What is missing: a run that ends «You've hit your 5-hour limit · resets 9:30pm» is thrown away with the person's words in it (logs/
matters-dqtfc.jsonl, 18:08–18:13); the Mini App's field shimmers up to 15 minutes and says nothing; a window minimized in Telegram and
opened again shows the talk as it was (no re-reading on return).
The design (two hours of reading, do not repeat): core — on a refused result note the state (`claude-state.note`), put the job back with its
own model, `hold { kind, until }` in `matters.json`, one timer at the reset + 2 min, an `fs.watch` of `data/node/claude-state` so a switched
account wakes it at once, the person's own words always try once (a refused try costs nothing), a cut run told «go on, never repeat an
outward act»; the GET door gives `hold` and the last failure; `stop-line` once per outage. Template — the chat door's `?run=1` asks the core,
the field says «работаю · лимит до 21:30, отвечу сам · ошибка» instead of guessing, the talk re-reads on `visibilitychange` / Telegram's
`visibility_changed`. Cost: one core build (his yes), one template release, about half a day.

- **980 (2026-12-16): the templates' parts map must count a folder tool's body like the core's.** Since f5ed05201 the core's
  `lib/parts/parts-map.mjs` puts a folder tool's CSS module and pictures into its body (so `tool:take` copies them) and hashes pictures as
  bytes; the custom and native templates still measure code files only — a taken copy then fails the element's PARTS_MAP as «edited»
  (kub97, Telegram tell-core 12:13; it took `tool:own` as the stopgap). Fix: the same rule in both templates' parts map (a template
  release), then the core build so the take door's bodyHash is the new one; kub97 may re-take phone-film afterwards.

- **980 (2026-12-16 15:55): the queue of a busy element holds ONE task.** A second `npm run task` sent before the first was pasted replaces it,
  and both answer TASK_OK. The queue must keep the order; a sample with a negative: two tasks sent to a busy element both arrive, in their order.
  (Its first half, a long task cut at 8,000 letters in silence, is mended in step 1032: 20,000 letters go whole, a longer text is refused aloud,
  `scripts/task-limit.test.mjs`.)

## 🔶 A headless run will start bare one day — no hooks, no CLAUDE.md, no skills (found 2026-12-17, step 983's check)

Claude Code's own page (code.claude.com/docs/en/headless, read 2026-12-17) says `--bare` «will become the default for `-p` in a future release».
A matter's and a build's run are `claude -p`: on that day they would lose the boundary hook, the instruction and the skills with no error at all.
What to do: when a release note names it, `runArgs` (`lib/agent-kit/matter-run.cjs`) says the opposite flag, and the run's `init` line is checked
for its hooks. Until then nothing: 2.1.351 starts whole.

## 🔶 Two silent stalls of an element's build, both found on Geochron's landing (2026-12-18)
1. **A pass switch that never opens.** 17:47 s1f03 ran `npm run pass -- texts`: its main session closed and the texts pass never started
   (`npm run where`: ✂️ closed mid-turn) — 30 minutes of nothing until the main agent looked; Roma waited. The switch must start the new
   pass or say aloud that it did not (a `⟦node · not-started⟧` for the pass like the one for a task).
2. **The boundary guard reads a relative path from the wrong place.** A script written into the element's data space
   (`data/services/s1f03/geochron-landing/en/*.mjs`) joins `"../covers"`, `"../ma2"`, `"../maps-en"`, `"../snippets-en"` to ITS OWN folder;
   the guard resolved them against the session's cwd (`WEB4-ITEMS/user/s1f03`) → «outside the element's folder: WEB4-ITEMS/user/covers»
   — five false permission prompts in eight minutes (20:06–20:14), each a pause of the build. The guard should resolve `path.join(here, …)`
   strings against the script's folder, or skip strings it cannot resolve for sure.

## 🔶 Email in every server's starter set — a native element «Почта» (Roma, Telegram 2958, 2026-12-19; near future, not today)

His words: «Это тянет за собой обязательную интеграцию с почтой … чтобы у нас интеграция с почтой шла в стартовом наборе нашего сервера
… Поставь это как задачу, к которой мы должны прийти в ближайшем будущем, но не сегодня».
Why it is owed: the secretary (the Personal HQ's agent, TZ `data/services/s1f03/geochron-landing/secretary.ru.md`) prepares messages to
people outside the chat — Amara, the recruiter, Ava's coach — and a Telegram bot cannot write to a person first («Bots can't start
conversations with users», core.telegram.org/bots). So those messages need email.
What works: nothing yet; the landing's secretary block only shows the three send buttons.
What is missing: a native element «Почта» preinstalled on every node and server like sign-in and data (our law §3: a channel to the
outside world is a native element; its paid provider is paid by its caller with its own key); the choice of the way out (the person's own
mailbox by OAuth, so a letter comes from their address, or a sending service); the secretary's send buttons wired to it; its passport
`network` field; the core registry entry `kind: core` and `services:install`.
What it costs: a native template release, a new repository, a core build and a server update — one step of its own, planned with Roma.

## 🔶 «🔊 Озвучить» under every answer of the secretary — a native element «Озвучивание» (Roma, Telegram 3004, 2026-12-19 21:19; later, after 989)

His words: «во время вождения Клэр могла нажать кнопку озвучивание и последнее сообщение которое пришло ему от секретаря было бы
зачитано с помощью запроса к Eleven Labs элемент который мы создадим и который возможно тоже приедет нативно будет уметь выбирать голоса и
возвращать их в такие чаты … если есть у нас у пользователей или нет для озвучивания то нужно нарисовать кнопку и при помощи искусственного
интеллекта организовать создание сначала апи а потом взаимодействие элементов поэтому апи … по возможности сразу же рисовать всегда во всех
ответах от секретаря кнопку проговорить или озвучить? Или это лучше потом сделать». My answer (3005): later — the button only when an
element can speak; recorded here so I remind him when 989 closes. Earlier words of his on ElevenLabs: `new-steps/951/951-roma-words.md` (gadgets).
What works: nothing — no element on this node voices text (`npm run find`, 19 Dec).
What is missing: a native element «Озвучивание» (heavy shared tool → native, law §3; ElevenLabs paid by its caller with its own key, the
window «on behalf of»), its door (text + voice → audio), the voices to choose; the button drawn by the core's code on every element
reply (like 989-1's voice line, no model) only while that element answers — a `web_app` or `url` button, never a callback (the Telegram
plugin drops foreign presses, 989 facts); then ONE line in the element instruction. Without the element: no button, never a button to nowhere.
What it costs: a native element (new repository, its release), a core build, a template release; one step of its own, planned with Roma.

- **Before Geochron's road leaves this node (a release to others):** its streets come from SliceOSM (slice.openstreetmap.us, OpenStreetMap US) — a public service whose
  README shows the API with curl, but no terms of use were found on 2026-12-22 (the repository's README and the site read). On one node it is one cut per area; on every
  server it is a load on somebody's free machine. Before the release: their word or their published terms, a named User-Agent, one cut at a time, and Geofabrik's regional
  file as the second source (measured: Canary Islands 61 MB). Step 999, part 2.
- **An element on a server sees no neighbours (found 2026-12-24, release A):** the custom template's `OWN-SERVICE-PROPS/server.ts:129` and `:198` ask
  `/api/node/projects` and `/api/node/state` with the element's own key; both doors are the architect's on purpose, so on a server the passport's «project» is
  empty and the place unknown (the Mac's owner rule hides it). Mend in the TEMPLATES: the neighbours from `/api/node/elements` (it takes an element's key and
  carries roles), the place from the node window; the guard of 847 also reads `OWN-SERVICE-PROPS/`. Rides with release B.

- **A test run only by hand is red, `scripts/launch-footprint.test.mjs` (found 2026-12-28, step 1032; the same with and without 1032):** `logs/launch-trace.jsonl`, the trace
  784 gave the launch (2026-11-18), is a new file its list of changed files does not know, and the state of a server comes there without `probe`. It stands outside `prebuild`, so nobody
  saw it. To do with the next change of the launch: allow the trace as the map of pins is allowed, find why `probe` is empty, put the test into `prebuild` (4 s).
- **A new element brought by an update gets no address on a computer with its own domain (found 2026-12-28, step 1032):** a server names it itself (`npm run serve:edge`); a
  computer behind a tunnel gives it a name only when the domain is switched on again (`/api/domain/activate`). As before 1032: the element works, its page is not
  reachable from outside. To do: the update asks the tunnel for the newcomer's name as `domain/activate` does, for that one element.
- **The proof of the zones is lost when a commit is made while it runs (found 2026-12-28, step 1032):** `scripts/proofs-by-zone.mjs` writes its record on the commit it finds
  at its END, and `--proven` takes a record of an ancestor only; a commit of words made in between put the record on a descendant and the release of 1.3.49 did not see ten
  minutes of green tests. To do: keep the commit of the START, and take a difference of words alone in both directions; until then no commit in the folder while it runs.
- **`scripts/launch-footprint.test.mjs` is red on 31aa3dda0 and before it** (found 2026-12-29 in 1036-1, not caused by it: the same two cases fail on a clean checkout; it is not in the prebuild, so nobody saw it): «each server answers from itself», «only the map of pins changed on this computer». To be read with the next change of the server's launch.
