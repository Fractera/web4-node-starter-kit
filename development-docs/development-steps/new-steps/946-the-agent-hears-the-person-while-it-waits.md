# 946 — the agent hears the person while it waits (intake, plan not yet agreed)

Registered 2026-12-11 02:35 UTC. Source: the report of fractera.ai's main agent «главный агент глохнет, пока ждёт», forwarded by Roma
(Telegram 415) — kept as data in `pre-steps/2026-12-10-deaf-while-waiting.md`. Roma's own words there (Telegram 212 on fractera.ai): «Я тебе
пишу уже 5 минут, ты даже не моргаешь надпись thinking… Как будто умер». Earlier: 2026-11-27 «А ты что уснул что ли»
(`pre-steps/2026-11-27-waiting-sign-of-life.md`).

Not the same capability as 944 (the account switch) — a new step (route C). Checked against 944, 945: no link but the stop line.

The report's asks, to be weighed in the plan (each is a hypothesis until measured here):
1. A session with a Telegram channel never holds a foreground Bash longer than ~60 s; a wait loop (`for`/`while`/`until` with `sleep`) in the
   foreground is refused with the way: background + end the turn (a PreToolUse hook; both templates too).
2. While a tool runs, the «thinking» line stays alive with how long; a message queued > 20 s gets ONE node line «вижу, занят: …» (no model);
   a button «Прервать и ответить» — unmeasured whether one command can be stopped without cutting the turn.
3. A permission question to a busy main agent: its 8 minutes count from when the agent saw it, with an upper bound; a timeout deny is said.
4. «Done» wakes reliably: an element's `reply-core` report wakes the main agent by itself; `done` of a walled element needs no permission;
   the end of `POST /api/node/deploy` wakes whoever started it.
Proofs proposed by the report: §5 of the intake. Unchecked by it: the draft's 30 s life, stopping one command, a hook moving a command to the
background.

## Roma's decision (2026-12-11 02:32–02:33, Telegram 419, 420, verbatim)
«Нехорошо представь работу работай сегодня без остановки я хочу завтра увидеть этого результат пока» · «Я ушел от этой работы без остановки».
Read as: build all of it tonight, show it in the morning. The core build stays his press (the law: a build only after his explicit yes).

## Plan — substeps (code in the core; walled elements through the hook relay)
- **946-1 the wait guard.** `lib/agent-kit/guard-wait.cjs`, PreToolUse Bash|PowerShell of every session with a Telegram channel (the main
  agent and every element; behind a wall through the relay, name `guard-wait`): refuses a foreground command with `timeout` > 60 s or a
  wait loop (`for`/`while`/`until` with `sleep`) or a lone `sleep` > 30 s; the reason names the way — `run_in_background: true`, end the
  turn, the notification wakes you. A named exception: `# foreground: <why>` at the end (never for a wait loop). Done = the hook in the
  session's settings and the refusal on a real Claude Code hook input. Proof: unit test with negatives (a background loop passes, a short
  command passes) + the settings the bridge gives a session carry it (and the relay's twin).
- **946-2 the node says «busy».** `lib/agent-kit/busy-line.cjs` + a timer in the bridge for a live session with a channel: the session's
  transcript (`queue-operation` enqueue / dequeue / remove — measured 2026-12-11 on Claude Code 2.1.341) shows a Telegram message waiting
  > 20 s → ONE line from the node in that bot: «Вижу сообщение. <кто> занят: <the progress phrase> уже N мин — ответит, как освободится»;
  it vanishes 30 s after the agent's next answer (639); one per busy stretch. No model. Not for a walled element (its transcript is
  fe-<id>'s 0600 — said, not hidden). Proof: unit test on recorded queue lines (pending / absorbed / dequeued — negatives) + one run on a
  scratch transcript sending through a fake Telegram.
- **946-3 the permission question is not lost.** `permission.cjs`: a timeout deny is said to the main agent in one line (it saw the asked
  line late); the deadline is kept to the element hook's own 600 s limit (measured in its settings) — no longer promise than the element
  waits. Proof: unit test with a short WAIT_MS.
- **946-4 «done» wakes.** An element's `reply-core` report for a task of the main agent wakes the main agent by itself; the end of `POST
  /api/node/deploy` wakes whoever started it with «выложено» / «не удалось: …». Proof: unit tests on the doors' code paths.
Not in it: the «Прервать и ответить» button (stopping one command without cutting the turn is unmeasured — a later step after a probe).

