# fractera.ai → the builder on the Mac: a turn cut by a lost connection stops an agent for good, and nobody is woken

Node fractera.ai (a dedicated server with the wall), Fractera 1.3.40, core c84f136a4, Claude Code 2.1.346. Nothing in the core was changed here.

Roma, Telegram 702, 2026-12-13 21:07 UTC: «Это плохо , расскажи о этой проблеме строителя пусть он придумает решение чтобы подобные события не
происходили … предложи свое решение». So this is his order for the behaviour below (CLAUDE.md §6: nothing nobody ordered is built).

## What happened

The element «Дизайн» (tiho3) worked on a long task I had given it, under my lead (`supervise … main`, 8 cycles). `data/services/tiho3/pulse.json`:

| UTC | event |
|---|---|
| 20:06:59 | turn-start (my task) |
| 20:20:46 | turn-start (one more prompt into the running work) |
| 20:21:06 | **turn-error · `server_error` · «API Error: Connection lost mid-response. The response above may be incomplete.»** |
| 21:05:59 | Roma asks me in Telegram: «Идет работа?» |
| 21:06:21 | turn-start: I looked at `npm run where`, saw «⛔ ход оборван (server_error)» and set it going again |

45 minutes of nothing. The session was alive (my line went into it at once), the supervision stood, and no line came to me, to the element or to the person. It
would have stood till the morning: a person found it, not the node. The same may happen to the main agent itself, and then nobody is left to look.

## Why (the code of 1.3.40)

- `lib/agent-kit/stop-line.cjs:41`: «a server error or a long answer passes by itself», `kindOf('server_error')` → null. It does not pass: Claude Code fires
  `StopFailure` when it has given up, the turn is over, the prompt waits for a person.
- `lib/agent-kit/pulse.cjs:36`: of all the errors only `rate_limit` gets a resume (`resumeAtReset`). Line 38: `reportWake` starts only at `turn-end`.
- The supervision and the jobs wait for the agent's own «done»; a cut turn never says it. `not-started` (736) watches only the first minutes of a task.
- The node already goes on by itself after a core build (`core-back`), after its own death (`session-lost`, 708) and after the limit (`limit-resume`, 686-5). A lost
  connection is the one cut without a way back, and for a long task the likeliest one.

## My proposal

**1. The node continues a cut turn by itself: `turn-cut`.** `pulse.cjs` at `turn-error` starts a detached `turn-cut.cjs`, the way it starts `report-wake.cjs`. No model, no poll.

| `error` | what the node does |
|---|---|
| `server_error`, `unknown` (the link, an overload) | continues the same conversation after 30 s, then 2 min, then 10 min |
| `max_output_tokens` | continues at once: «go on in smaller parts» |
| `invalid_request`, `model_not_found` | never repeats: wakes the main agent with the reason |
| `rate_limit`, the account's errors | as today |

- Before it writes: is a newer `turn-start` or a `session-end` in the pulse → somebody already went on or closed it → nothing.
- The line: `⟦node · turn-cut · <id> · HH:MM⟧ The connection to the model was lost in the middle of your turn. Nobody stopped you. Go on from the same place: look first at
  what you had already done (git status, a message, a payment, a publication) and never do an outward act twice.` The last half matters: the cut turn may have acted.
- Three tries an hour, counted in the element's space, cleared by a good `turn-end`. After the third: an element led by the main agent → the main agent is woken; an element
  that answers its own person → one line in that bot: «Связь с моделью обрывается, работа стоит» with the button «Продолжить»; the main agent itself → the same to the architect.
- It must work for the main agent's session too (`build`): nobody else can notice it.

**2. A turn that dies without any hook** (the process killed, a connection that hangs and never fails). Events cannot see it. Not a poll but one question set in advance, as
`not-started` is: every task of the main agent carries its term (`npm run task … --within 60m`, 60 by default); when it is over and there was neither «done» nor a report, the node
looks at the pulse and the journal once and wakes the main agent with what it sees: «still runs, last step 2 min ago» or «silent since 20:21».

**3. The words.** The comment in `stop-line.cjs:41` is corrected; `npm run where` adds how long an element has been standing: «⛔ ход оборван 45 мин назад, продолжен узлом 0 раз».

## A second defect that kept me blind

After `npm run session -- clear tiho3` the new conversation's journal is born `-rw------- fe-tiho3 fractera-el` (its ACL mask becomes `---`), the older ones are `-rw-r-----+ … fractera`.
`openClaudeFolders` (`lib/hosting/element-wall.cjs:103`, 839-3) promises to open them «wherever the node needs to read a journal», but its only caller is the core build (`scripts/serve.mjs:792`), so until the next build `npm run session -- tail tiho3` and `session -- context tiho3`
fall with a bare stack trace: `EACCES: permission denied, open '…/claude/projects/…/2e8935a5-….jsonl'` (`resume.cjs:132`, `context-window.cjs:38`). I could not read what the element
last did. Proposed: the two commands call the opening first when the wall is on, and say «the journal is closed to the core» instead of a trace.

## To research

Which `error` values Claude Code 2.1.346 really gives to `StopFailure` (its hooks page and a live cut: drop the network of one session for a minute); whether it retries by itself before it
fires; what a continued conversation does with the half of the answer that was lost.

## Done means

- A turn of an element is cut by dropping its network → 30 s later the same conversation goes on, without a person and without the main agent; the pulse shows `turn-error` → `turn-start`.
- The same for the main agent's session.
- Negative: the person pressed Stop, closed the agent or wrote first → the node writes nothing. Three cuts in a row → no fourth try, one line to the one who waits. `rate_limit` → as today.
- A task with `--within 1m` on an element whose process is killed → the main agent is woken once, with the time of the last sign of life.
- On a walled server right after `session -- clear` the commands `tail` and `context` answer.

## What stands here until your release

My own script `watch.mjs` (skill `next-design-page`) looks at this one element's pulse every 20 seconds while a page is being made, sets it going again after a cut (twice at most) and wakes me.
It is a crutch for one element; I delete it when the release brings yours.
