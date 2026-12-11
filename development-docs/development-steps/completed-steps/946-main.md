# 946 — The agent hears the person while it waits (closed 2026-12-11)

## The person, verbatim
The source: the report of fractera.ai's main agent «главный агент глохнет, пока ждёт», forwarded by Roma 2026-12-11 02:30 (Telegram 415;
kept as data in `pre-steps/2026-12-10-deaf-while-waiting.md`). Roma's words there (Telegram 212 on fractera.ai): «Я тебе пишу уже 5 минут,
ты даже не моргаешь надпись thinking… Как будто умер». His decision, 2026-12-11 02:32–02:33 (Telegram 419, 420): «Нехорошо представь работу
работай сегодня без остановки я хочу завтра увидеть этого результат пока» · «Я ушел от этой работы без остановки».
On the live proof, 11:00 (Telegram 447, 448): «Да я видел но ты обещал что она исчезнет и она не исчезла после ответа» · «О а сейчас исчезну
значит хорошо». On the failed first build, 10:33 (Telegram 433): «И зачем мне причина в журнале?»

## Where it lives
Core of this node, `main`. The plan was `new-steps/946-the-agent-hears-the-person-while-it-waits.md`, deleted in the commit of this summary
(`git log --diff-filter=D -- development-docs/development-steps/new-steps/946-the-agent-hears-the-person-while-it-waits.md`).
Commits: 946-1 `85cd0d46` · 946-2 `56f1a724`, `5a183d77` · 946-3 `a4f84221` · 946-4 `0f9609cc` · the failed build's repair `6dbc0add`.
Built on this Mac 2026-12-11 10:56 (`58d8e199`, card e1790205). Released to the servers with 1.3.37.

## What was done
- **946-1 the wait guard** — `lib/agent-kit/guard-wait.cjs`, a PreToolUse hook (Bash | PowerShell) the bridge gives every session with a
  Telegram channel, the main agent and every element (behind a wall through the hook relay, name `guard-wait`): a foreground `timeout`
  over 60 s, a wait loop with `sleep`, a lone `sleep` over 30 s are refused with the way — `run_in_background: true` and end the turn; the
  named exception `# foreground: <why>` never covers a loop. Elements get it from the core's bridge: no template release was needed.
- **946-2 «busy»** — `lib/agent-kit/busy-line.cjs` + `watchBusy` in the bridge: every 5 s the node follows a channel session's transcript
  (read incrementally; only lines that can matter are parsed — a transcript holds megabytes of screenshots) and matches each queued
  Telegram message by its own chat_id and message_id against the conversation's `user` records and the queue's `remove`. A message unread
  for 20 s gets ONE line of the node in that chat (who, with what — the progress phrase — for how long), vanishing 30 s after the queue is
  read. Silent while the account stands (the stop line speaks) and behind a wall (the element's transcript is its own 0600 file — said,
  not hidden). The progress phrase no longer takes npm's `-s` for the script.
- **946-3** — a permission question denied by its timeout is said to the main agent in one line (`lib/agent-kit/permission.cjs`).
- **946-4** — an element's turn end with a fresh report for the main agent and no «done» wakes the main agent after a 45 s grace, once
  (`lib/agent-kit/report-wake.cjs`, started by the pulse; «done» marks it delivered in `mount.cjs`); a deployment the main agent started
  with the node's key wakes it at its end (`app/api/node/deploy/route.ts` → `scripts/deploy-elements.mjs`). Node line kinds `report`,
  `deploy` (`node-line.cjs`, `NODE-LINES.md`).

## Proof
1. **946-1 live, in my own session after the build:** `for i in 1 2; do sleep 1; done` in the foreground → «PreToolUse:Bash hook error:
   Blocked by the node: a wait loop with sleep in the foreground leaves the person in Telegram unheard…». Negative control: the same loop
   with `run_in_background: true` ran and ended (exit 0). Unit: `guard-wait` 5/5 (the real hook on Claude Code's input; short commands, a
   short sleep, words that only look like a loop pass).
2. **946-2 live with Roma, 10:58–10:59:** his message at 10:58:57 while I held a 60 s command; the log `2026-12-11T10:59:22: [busy] build:
   the person waits in the queue — the node said the agent is busy`; his screenshot (446) shows «⏳ Вижу ваше сообщение. Главный агент
   сейчас занят (запускаю -s) уже 50 с — ответит, как освободится…», and he saw it vanish (448). Replay of the real transcript of
   2026-12-10 16:02–16:09: sent at 16:02:30 (instead of seven minutes of silence), cleared at 16:09:40; a message queued in a session
   before a restart is ignored (negative). Unit: `busy-line` 5/5.
3. **946-3, 946-4 — by unit tests only (not seen live):** `permission-timeout` 2/2 (negative: answered in time — no line), `report-wake`
   4/4 (negatives: «done» delivered it, not led by the main agent, an old report, the main agent itself).

## Mistakes
- The first build (10:31) failed on stop-line's real-hook test: the 3 s repeat of the night (Roma 393) made a second stop more than 3 s
  later speak again on a machine slow after its boot; the test had passed at night. The repeat gap is settable and held out of reach for
  that one-outage part (`6dbc0add`). Lesson: a time threshold in code meets a test that never named time — look for it before the build.
- The node's failed-build line sent Roma to «the build log» (433) — rewritten: the main agent reads the cause and tells him.
- The busy line first counted dequeues FIFO; on the real transcript the queue drifted (enqueues without content, never-matched ones) —
  caught by replaying the real file before the build, then matched by ids.
- Claude Code itself refused my chained `sleep 25; sleep 25` for the live proof; a real 60 s check served instead.

## Evolution of skills
The deny reasons of the guard teach the rule in every session; the skill text needs no new line. Not done, owed: the button «Прервать и
ответить» (stopping one command without cutting the turn is unmeasured); «busy» for walled elements on a server.

## Parts born here
None (no interface).
