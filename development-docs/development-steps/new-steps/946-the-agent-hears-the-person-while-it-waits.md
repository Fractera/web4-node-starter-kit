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

NEXT: the plan with substeps (skill use-development-steps §4), then Roma's yes — not tonight (Roma 413: «это уже не сегодня»).
