# 937 — the sleeping bot's queue no longer outlives the session

Repository: the core (Fractera/web4-node-starter-kit, this node). Commits: f6e2ea76, 01d8e07f (both labelled «935» by a numbering slip —
935 is the queued «Pult on Telegram Serverless»; the comments and test names were renumbered to 937 in the commit of this summary).
Not built yet: rides the next core build, after Roma's yes.

## What happened

2026-12-08 15:41 Canary the main agent woke with 28 of Roma's Telegram messages from 2026-11-16 on, all pasted as «пока ты был
выключен», as if new. Cause: while an agent is off, its bot keeps the person's messages in `data/services/<id>/wake/pending.json`, and
only the question's buttons («Запустить» / «Не сейчас») cleared it. A session started any other way — a bare «включить», the terminal,
a core build's return, a wake — left the queue to grow for weeks; one press of «Запустить» poured all of it in.

## What was done

- A bare «включить» (and «/opus», «/sonnet», «/haiku») carries what waits into the start and clears the queue, like the button.
- Every road that starts an element's session with its bot (`spawnAgent` in the bridge: terminal, core-back, wake) takes the queue
  (`telegram.takeQueue`): its texts go into the first prompt, the file goes, the question's buttons come off; the bot's own starts pass
  `fromQueue` and carry it themselves, so nothing is pasted twice.
- Every waiting message carries its own time: «(написано YYYY-MM-DD HH:MM UTC)»; the diary (`lib/agent-kit/memory/record.cjs`) reads
  both the old and the dated form.
- All 13 kit copies updated (`agent-kit:update` per group), `check:agent-kits` OK.

## Proofs

1. `npm run test:wake-button` — `===WAKE_BUTTON_OK=== 10 passed`, three negative controls (nothing waits — no task; the start failed —
   the queue stays; nothing waits — `takeQueue` touches no message).
2. The same tests against the old code (the build copy before the fix): `✗ 937: a bare «включить» carries…`, `✗ 937: a message that
   waits carries its own time…` — `===WAKE_BUTTON_FAILED=== 6 passed`.
Owed: a live proof after the core build — a message to the sleeping main agent, «включить», the agent gets it with its time and
`wake/pending.json` is gone.

## Mistakes

- The step number: «935» was taken from my head, not from `new-steps/` — 935 and 936 were already queued. Next time: `ls new-steps`
  before the first commit message.
- The first fix covered only the bare word; Roma had to ask («вычти это») for the terminal road the summary itself named as open.

## Evolution of skills

Nothing to change in a skill: `use-development-steps` already says the step is numbered from the queue; the slip was mine.

## Parts born here

None (no interface).
