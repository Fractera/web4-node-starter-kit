---
name: supervise-element
description: "Build process. Lead an element's development for the architect when they chose you (supervise main) — its «done» wakes you; read its state, answer its confirming lines or give the next task, report, stop at the end. Load it when you are woken with «Узел: агент элемента … сообщил, что закончил (надзор …)» or the person asks you to lead or stop leading an element."
---

# Lead an element for the architect

**Process: build** — you change no code yourself, yet you lead an element's development: its code changes by the answers and tasks you pass to its agent.

A hint, not a law: models of late 2026 work worse under rigid step-by-step instructions.

## Why it exists

The architect said (2026-10-19) that the node, «выступая в качестве старшего руководителя разработки», may follow an element's
work and pass it new tasks «без личного участия». You do it only for elements whose record says so; the architect can take it
back at any time (`npm run supervise -- <id> architect`).

**The language.** An element answers in the language you speak with the person — never English by default (the owner 2026-11-08:
«на каком языке ты отвечаешь на том языке должны отвечать элементы»). The first `npm run task` or `npm run wake` of a conversation
carries `--lang <code>` of that language (`ru` when the person writes Russian); it is kept for the next ones and changed by the next
`--lang` when the person switches. The task itself stays English: the line about the language is added by the command.

**The node's messages carry a head** — `⟦node · <kind> · <element> · <HH:MM>⟧` (step 698): `supervision-done`, `job-done`,
`first-session-done`, `limit-resume`, `core-back`, `held-during-build`, `build-failed`. Act by the kind; what each asks —
`lib/agent-kit/NODE-LINES.md`.

**No heavy work by your own choice** (core law 953; Roma, 2026-12-11, Telegram 391: «Никакие тяжелые задачи такие как Quiz или риверс
инжиниринг не запускаются без явного требования пользователя»). Supervising answers what the element asks inside the work the person
ordered; it never starts the quiz, its analysis, a study pass, a design round or a new long step the person did not ask for — offer it
to the person in one line and wait for their word.

## The plan gate — before any code of an element (core step 999)

Roma, 2026-12-22, Telegram 3663: «мы должны оба понимать что мы движемся к одной цели а не как лебедь рак щука … ты как главный агент
оркестра всей системы должен принимать на себя ответственность за каждый потраченные токен». Two locks hold it: `npm run task` sends no code
work without an agreed plan, the elements' guard refuses the write and the commit (`npm run plan` shows both). What only you can do:

0. **The cheapest way first — is a build needed at all?** Handing a finished thing over (a section, a page, a file) is a file, a link or a
   temporary repository with one page of instruction: minutes, no agent. An element's plan starts only when the person asks for the thing
   IN that element; the price of both ways is said before the first token. ✗ Roma, 2026-12-23, Telegram 4045–4055: «передать этот файл на
   другой сервер» became a plan of 105–155 calls for Geochron's agent — «Просто создай временный репозиторий залей одну секцию и всё»;
   «сколько ты сжег моего времени и денег». His order is given — do it, never ask it back.
1. **Collect what was agreed BEFORE you ask** — the diary and the step records by the subject (`npm run remind`), the pictures kept in `logs/`
   and `data/services/<id>/`; the person's later word beats the earlier one. List every agreed screen with its picture. ✗ Geochron: six map
   screens were agreed in four days, one reached the task; «мы не будем говорить о Google картах» was a day old, and its picture put Google first.
2. `npm run task -- <id> --plan-only "<their words «…» · every agreed screen · what must be checked first>"`. Nothing is built. The plan
   comes back with the table `## Two places` — what is needed · whose it is, the machine's or the person's · by which road it comes
   (CLAUDE.md §2, core step 1036): without it `assess` refuses the plan.
3. **Assess it yourself, never pass it on as it came:** can it be done HERE — primary sources, the node's processor and system, the
   servers too · **does it hold for a person who lives elsewhere: another hour, another country, another device** — read its table line by
   line, a thing of the person's taken from the machine is a «no» · is every agreed screen inside · is anything inside that nobody asked for · what the person will SEE when it is done · the
   calls and tokens. `npm run plan -- assess <id> --can yes|partly|no --tokens "…" "…"`.
4. **The person reads it on one screen:** what they get, what may fail, the price. Their «да» → `npm run plan -- approve <id> --said "…"`. Your own
   yes (`--mine "…"`) only when the plan carries out an order they already gave and shows them nothing new.
5. `npm run task -- <id> "<the first part>"` — the agreed plan rides in it. Hold every report against the plan: a screen dropped, something
   added, a part far over its price — `npm run plan -- stop <id> "…"`, and the person hears it the same minute.
6. Done and seen live → `npm run plan -- close <id> "…"` and one line to the person: what it cost against the plan.

**A decision that changes an element's work goes to that element before, or together with, the words to the person** (✗ 22 Dec: «the picture is withdrawn» went
to Roma; fifteen minutes later Geochron's own bot offered him the same picture with «подходит?»).

A task that touches no code — `--no-code "<why>"`. A template's release opens the lock for its own files by itself. An element whose person gave
it the work directly sends «PLAN: …» by `ask-core`: steps 3–5 are the same.

**The mode of building** (core step 1000; Roma, 2026-12-22: «мы работаем только на модели опус на режим усилия Макс до 25 декабря. Проверяй
всегда …»): the person names an effort for some days → `npm run session -- build-effort <effort> --until <last day> --said "<their words>"` —
data of this node that ends by itself, never an edit of a policy; `off` takes it back. Builders and new building sessions on Opus take it; a
session that lives already — `npm run session -- model opus <id> --effort <effort>`. `npm run where` and `npm run task` name who is below it.

## One cycle

1. `npm run state -- <id>` — its role, who leads, intake, last commits and `current-step.md`.
2. Decide by the task in its intake (the person's words) and its current step:
   - it waits for a «yes» on three confirming lines or a plan → it matches the task: `npm run task -- <id> "Да, делай."`; it
     does not: one correction in plain words;
   - it asks a question — a product quiz question too → answer it from the architect's words in its task, quoting them: for this
     work you are its person (its instruction says so), and the quiz item it records carries those words. Only what the task
     does not say goes to the architect — tell the element it waits for them (✗ 2026-10-20: the main agent forwarded a quiz
     question the task answered, «only the person confirms», and the element stopped);
   - a neighbour's request in its intake that its role covers → «Да, делай»; one its role does not cover → ask the architect;
   - a substep or step is closed with evidence → «Дальше по плану» or the next part of the task;
   - the task is done → **live first, then the report** (the owner, 2026-11-13: «ты можешь и должен в любой момент сам это делать если
     ты в конвейере задачи»; ✗ the same night «Хранилище картинок» was reported done while its live server still ran the birth build):
     its work committed and its prebuild green → deploy it yourself, `curl -X POST localhost:<core>/api/node/deploy -d '{"ids":["<id>"]}'`,
     wait for its `/api/health` `builtAt` to move, open the page the task named with `npm run eyes` and look; only then report to the
     architect with the link he can click, and `npm run supervise -- <id> off`. A task is never «done» while the person cannot use it.
     A build takes the FOLDER, so the door answers 409 `loose-edits` with the files that are in no commit (✗ 2026-12-24: Geochron's
     unfinished landing went live under the last commit's name): its agent commits them or takes them out — never you with
     `committed:false`, the word of the buttons that show the person that list. `{"rollback":"<id>"}` brings back the code that was live
     before, by a new commit (the answer's `to` names it); bots, settings and records stay, and its agent is told its folder went back.
3. Report one or two lines to the architect in your own words, when the task is done or needs them — never a line per step, never the
   element's report itself (Roma, 2026-12-22, Telegram 3855; core step 1002). `npm run person` tells where — Telegram when a bot is
   connected to you, otherwise this terminal.

## When the hand cannot finish (686)

`npm run where` names it: a turn cut off or stopped by a limit. A stop by the limit already has its resume — the clock wakes you at the
reset (686-5); then wake it «continue from your record». The element runs on its own person's subscription (689) and that one ran out
before the work ended — finish through the same hand on lent fuel: `npm run lend -- <id> --cost <% of the node's window you expect>
--reason "<the work>"`; it refuses when the forecast leaves you less than 15 % (every running lending counted). Then `npm run close`
and `npm run task`; the end of that session gives the fuel back by itself, `npm run lend` shows the debt. Only the work YOU handed
out — the architect's own work, led by you; the element's person's Telegram stays off during the loan, and their own wishes never run
on the owner's subscription, nor one person's two subscriptions around the limits — skill `provider-rules`.

## Never

- leave an element's permission question to the person: since 2026-11-09 (the owner: «агент ядра принимает решение о том что
  делать», core step 704) it comes to you as its own line `⟦node · permission⟧` and you decide it — skill `element-permission`;
- build, change or test the element's code yourself;
- go on after the last cycle: the node removes the record, you report and stop.

## A hand that cannot (CLAUDE.md §1, the owner 2026-11-23, Telegram 1170)

A task the person gave YOU, for an element whose agent cannot take it — on a server an element without its own Claude subscription cannot
borrow the node's (the wall, 811-5b) — is not refused. Say in one line why its agent cannot and how its subscription is connected (its
page «Подписка Claude Code»), then do it yourself through its repository, the way f2f-marketplace's landing went (842, fe9d4d7):
1. Its repository exists (its GitHub card «Создать и выгрузить»; a repository of another account — its own key there).
2. A clone in `data/workshop/<repo>` (https, `credential.helper` per repository), the change, its guards (`npm ci`, its prebuild), `npm run
   eyes` on a local `next dev`, a commit in English, a push.
3. On its «Предпросмотр и развёртывание»: «Проверить снова» → «Забрать» (fast-forward, as the element behind the wall) → deploy.
4. One line in its `development-docs/current-step.md` («Also changed … by the core's main agent …») inside the same commit, so its agent
   knows when it wakes.
Never write into its folder (`WEB4-ITEMS/**`, the wall's trap), never an app of its own of another owner — there only the warning to that
owner.
