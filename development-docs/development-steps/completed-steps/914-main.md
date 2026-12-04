# 914 — a matter never goes silent: every file that is not closed always holds a time on the calendar, kept by code (DONE)

**Roma 3744 (2026-12-04 22:55):** «что нам гарантирует тот факт что сегодня Юля скажет сломался ящик помоги починить, а завтра ей никто
не напомнит…». **3748 (23:00):** «…лучше как говорится перестраховаться и поставить на будущее дату понимаешь? Нет критического угрозы
если в эту дату произойдёт повторное проверка…». **Approved — the card 12ecf0d0 (23:02): «Прекрасно,»** — the five points below.

## What was built (914-1, the custom workshop `e1d9f0e`; root `4b71fa7`; core — the commit of this summary)
- **The invariant:** a file that is not closed always holds a time; code keeps it, never the model. Silent only: done, cancelled
  (912-5's gate) or quiet.
- **At birth:** `projects add` arms the file's first check — tomorrow 10:00, a nudge, `check: 0` in the entry, name `🔔 «<title>»`;
  the words are made at the minute in the person's language (`personLang`). The agreed `next … --at` replaces it (`planNext` drops
  the unfired one).
- **The safety line** (`keepTimes` → `keepEveryTime`, rides the minute — law 465): a file whose next entry fired, was missed (the
  computer asleep), ended or is gone gets its next check — after a fired check with nothing new 1 → 3 → 7 → 30 days at its hour (then
  every 30; anything new in the file since that entry was set → 1 day again); otherwise tomorrow 10:00; never a minute behind now. It
  runs right after a minute where a file's entry was due, at the top of every hour and at the first minute after a start. An entry
  the person switched off by hand in the calendar is respected. The calendar first (read fresh, saved with no await between), the file
  second — only while it still holds what was read (`setNext … holding`), else the new entry leaves the plan.
- **One message a minute:** the bound nudges of a minute go together (`togetherAtMinute`, `nudgeTogether`) — the own bot with a
  `web_app` button per file (at most 8), the main chat through the core's door with each file's link, budgeted to its 1500
  characters; one file keeps 912-5's form. `noticeCore` split out of `noticeMainChat`.
- **Quiet:** `projects quiet <id> ["<their words>"]` — the file `waiting`, every entry off, no next entry; `next … --at` or
  `state <id> open` brings the checks back; `next --clear` gives way to the check; a waiting file with a time keeps its checks.
- **The law:** the element instruction's «Proactivity» line (core's one source, `instruction:element -- core|templates`), the shared
  skill `proactivity` §3/§4 (its rule «never a nudge they did not agree to» changed for the default check by Roma's 3748), the
  template skill `telegram-mini-app`. Root has no `npm run projects`: its agent sets the first check itself (`calendar -- add`).

## Proofs (two planes)
1. **Samples** (`node --test` on a fixed clock, a real SQLite in memory): `clock.test.mjs` 18/18, `projects.test.mjs` 19/19 — birth
   check tomorrow 10:00 replaced by the agreed time; the backoff `[1, 3, 7, 30, 30]` at 10:00, an answer between two checks → 1 day;
   an agreed time that fired → the next day at its hour; the safety line re-arms a removed entry, a waiting file with a time, a file
   born before 914, a check the computer slept past (the first day ahead, the same day when its hour is ahead); the agent's time set
   while the minute arms → the file keeps the agent's (`skipped`); one `send` for a minute, a cancelled file left out, nobody reached
   → no timeline; the words in ru/en, 8 named, the main text ≤ 1500; the own bot 8 buttons a row each. **Negative controls:** a done
   and a cancelled file, a quiet file, an entry the person switched off, a time ahead → nothing armed; a done file's entry switched on
   by hand → `send` 0 times. **Red control:** the quiet rule removed and the backoff flattened → `not ok 13`, `not ok 14`, RC=1;
   restored → 18/18. `tsc` — 0 errors in the changed files (5 in the stale `.next/types/validator.ts`, as in 912-5). The custom and
   root templates' whole prebuild — `PREBUILD RC=0` each; the core's `check:skill-classes`, `check:instruction` — OK; `coverage` lost 0.
2. **Live, on the real clock** (the workshop's dev server :25601, scratch element folder, database and service folder, the core's
   notice door replaced by a recording stub :25602 — the workshop is no element of the node): five files born by the real command,
   each `its first check is on the clock: 2026-12-05 10:00 (tomorrow)`; C cancelled (`calendar entries off`), D quiet, E's entry removed
   by hand. **The first minute (23:34):** `keep-time … «Потерянная запись» → 2026-12-05 10:00 · gone` — E only. A and B `next --at
   23:37` (`replaced …-1000`), C's entry switched on by hand at 23:37. **At 23:37:01:** C — `not fired — the file «Отменённое дело» is
   cancelled`; A and B — `main chat: stub: recorded · one message for 2 files · the file's timeline: a reminder`; the stub got ONE
   `POST /api/node/notice` with the node key: «Пора вспомнить о делах: • «Сломался ящик комода»: … — https://probe-914.example.com/ru/
   tg/projects/home/renovation/mx9mey4018d582f7 • «Доставка на Тенерифе»: Компания А ответила…? — …»; `keep-time`: both →
   `2026-12-05 23:37 (check 1) · behind`; `brief A`: `last: reminder 23:37`, `next … (calendar entry …-20261205-2337)`; D — `0 with
   tasks`. The stand stopped, both ports free, everything in the scratchpad.
- **Not proven here, said:** the minute's message in Telegram from an element's own bot with its buttons pressed, the real core door
  with a registered element, the backoff across real days, the run at the top of an hour (the same call as the first minute) — at
  910-8's fresh element after the release.

## Seen on the way
- The Mini App's «с задачами» now counts every open file (each holds its check), and «сегодня» counts the checks of the day — true
  to the invariant; left as it is, said to Roma.
- An agreed nudge without `--say` reads the step's words to the person (912-5's rule, unchanged).

## Mistakes
- The backoff sample first mixed the samples' fixed clock with the real one (the file born «after» its first check → every check
  looked answered); the file is now born on the samples' clock.
