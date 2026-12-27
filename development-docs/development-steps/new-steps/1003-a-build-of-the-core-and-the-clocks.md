# 1003 — A build of the core never eats a reminder, never gives a false order, never asks the person what the node knows

**Why:** 2026-12-23. The build of 09:58–10:05 stood over 10:00: four entries of kub97 did not run, one of them Roma's own (the wardrobe), and the
node said «его процесс не работал (упал …)». After it the node showed him a card for Claude Code's own question about Geochron's old talk. At 10:24
«обновлять нечего» came to me with «fix the cause and start the update again». Found by me, told to him (3902); his standing word 3607.

1. **The clocks — DONE.** The element: `lib/cron/late.mjs` (template custom, 342de64f, branch `w-1003-late-minutes`): a beat every minute (the time of the
   empty file `data/cron-beat`); at the start the minutes since the beat are gone through, an hour back at most, when the computer was on all that time;
   the computer was off — skipped (his decision in 465). A late reminder: «Опоздало из-за перезапуска, было на 10:00.» above its words.
   The core (b88c6f973, branch `new-step-1003-a-build-covers-a-reminder`): the lid keeps its times (`data/node/lids.json`), the watcher waits three minutes after the
   core's start and names the build. Proofs: `late.test` 7/7, `clock-watch.test` 5/5; the element's real server: a beat seven minutes old → the entry ran, no beat → nothing.
   OWED: the native template has the same `lib/cron/runner.ts` — the same file and edits with its next release; live proof — the next core build over an entry.
2. **An update with nothing new — DONE** (b88c6f973): `afterUpdateStopped('done')` wakes nobody. `update-wake.test` 5/5.
3. **Claude Code's «Resume this conversation?» and the words after a build — DONE 2026-12-26** (rides in the next core build). `lib/agent-kit/last-turn.cjs`: how
   the last turn of an agent's own conversation ended, from its pulse (`open`: background work left at its end, by the Stop hook's own fields). After a build only a cut
   turn hears «go on»; a finished agent comes back with no words (✗ that day 14:50, «Браузер»: 360 thousand tokens to say its work was finished). The question is
   answered by the node: ended and the state record written in that turn → «Start a new conversation», else «Resume»; two tries, then the card as before.
   Proof: `npm run test:last-turn` 5/5, the old code red. OWED: the live proof at the next build — `logs/turns-<id>.jsonl` of a finished agent gets no line.
4. **A restart of a live session never leaves its agent standing — DONE 2026-12-27** (rides in the next core build). ✗ That day, 15:47: Roma chose Opus · max in the Mini App of
   «Личный Штаб» while the whole run of its checks went on in the background; the node applied it at the end of the turn (15:50:01), the run died with the old process, Claude Code
   2.1.358 only noted that in the conversation and began no turn: the agent stood until I looked at it by chance (15:52). Three restarts had the hole: another model by the
   person's press, the Telegram channel brought back, another account signed in. Now `restartLine` (`lib/agent-kit/last-turn.cjs`), asked by the kit's bridge before the old process
   ends: something still ran (`open`), or, at a change of the model, the turn itself had been cut → one line `⟦node · session-restarted⟧`; a finished agent, one with its own
   `--continue` line, a worker, a turn the limit cut (`renewed.cjs` speaks to it) → no line. Proof: `npm run test:restart-wakes` 8/8 on the real bridge, three red on the old copy.
   ✗ The first run of that test put the last release's CLAUDE.md, settings and 23 skills over mine (its lesson is in ANTI-PATTERNS): all 26 files brought back from HEAD, nothing lost.
   OWED: the live proof after the build: a background command in an agent's session, its turn ended, another model in its Mini App → the line in its conversation within half a minute.
