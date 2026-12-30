# 1040 — a press of the effort in the Pult is never lost, and the Pult says when it is done

**His words** (6303, 30 December, 15:20, came in the middle of my turn, with a screenshot of the Pult: «Opus · усилие high», the state «ждёт», the line «Переключусь на Opus · усилие max, …»): «Много-много уже ловлю себя на том, что при переключении усилия она сохраняется. Раньше я думал что переключиться тогда вода очередной шаг закончится но дело в том что сейчас я уже много раз себя ловил даже когда модель ничего не делает всё равно усилия остается на предыдущем состоянии и переключается только с голосовых командах что с этим можно сделать? По-быстрому можно?»

Answered in 6304: the two causes, the fix, 15–20 minutes of work and then a build of the core, 10–20 minutes; «Напиши «чини и собирай», и я начну». **No code before his word in a turn of his own; that word is the yes to the build too.**

## Two places
| What is needed | Whose it is | By which road it comes |
|---|---|---|
| The model and the effort they chose | the person's | their press in the Pult, or their words to the agent |
| When the agent's turn is over | the machine's | the screen of the session is quiet (`whenIdle`) |
| Whether the switch is done | the machine's | `data/services/<id>/session-mode.json`, read by the state of the Pult |

## Measured (`logs/web4-out.log`, since 15 November)
- An agent at rest: 6, 7, 6, 11 and 6 seconds from the press to «модель →» (29 December 12:02 and 12:21; 30 December 10:32, 10:33 and 15:18:54 → 15:19:00).
- 30 December 10:32:51 and again 10:33:03: a second press twelve seconds later, for the Pult still showed the old effort; the session was restarted twice.
- 27 December 18:31:13 → 18:41:13 «смена модели не выполнена»: ten minutes to the second. Seven such lines in the log, and nobody was told.

## The two causes
1. `whenIdle(s, { maxMs = 10 * 60_000 })` in `_agent-kit/server/bridge.cjs` (line 1287; the switch calls it at 1444): a turn longer than ten minutes throws the wish away with one line in the log. `clear` does the same (1401).
2. `lib/node/tg-app/page.cjs:256`: after the press the Pult looks ONCE, 20 seconds later, though it already holds `target`. `element-page.cjs:85` never looks again.

Why the voice works: the agent then schedules the switch itself, at the end of its own answer, and that turn is over at once.

## The fix (about 40 lines)
1. The wish of a switch waits as long as the session lives, and so does the clear. The session is gone → the wish goes with it, and the Pult says so.
2. The state of the Pult carries the pending wish (`live.pendingModel` → `lib/node/tg-app/state.ts`), so it is seen after the Pult was closed and opened again.
3. The Pult looks every 3 seconds until `target` is there (for a minute, then every 15): «Готово: Opus · усилие max»; an agent at work: «Занят, переключу сразу после ответа». The same in the Mini App of an element. A second press of the same choice restarts nothing.
4. The bridge has 21 copies under `app/[lang]/(architectLayer)/architect/*/_agent-kit/`: find the original of the agent kit first and roll it out by `agent-kit:update`, never by hand.

**Proof, named before the work.** (a) The bridge's test with a clock of its own: a turn of 25 minutes, then quiet → one switch; NEGATIVE: with the old limit the same test is red. (b) The page's test (`scripts/tg-app.test.mjs`): the state changes 6 seconds after the press → the words change within 3; NEGATIVE: the old single look is red. (c) Live after the build: a press at rest and a press in a long turn, the log beside the screen.

**What rides in the same build:** the node's main holds 1.3.51 already, the running core was built before it (`2f13aa11b`).
