# 914 — a matter never goes silent: every open file always holds a time on the calendar, set by code (PLAN — APPROVED)

**Roma 3744 (2026-12-04 22:55), verbatim:** «… что нам гарантирует тот факт что сегодня Юля скажет сломался ящик помоги починить, а
завтра ей никто не напомнит о том что у неё открыто такая проблема ведь моё понимание про активность это гарантия того что проблема
которые обсуждались будут держаться за счёт чего? Про активности + крон так? Так расскажи как у нас»
**Roma 3748 (2026-12-04 23:00), verbatim:** «Страховочная сетка согласен особенно если она не зависит от искусственного интеллекта? Ну и
сама архитектура не должна пропускать возможность создать дополнительный шаг пойми даже если ты создашь шаг который по ошибке вызовет
процесс после завершения или отмены кейса то страшного не произойдёт ничего агент очнётся прочтёт что уже все завершено и скажи
окейздесь не о чем беспокоиться поэтому лучше как говорится перестраховаться и поставить на будущее дату понимаешь? Нет критического
угрозы если в эту дату произойдёт повторное проверка понимаешь о чем я? Куда нам можно такую дату поставить? Кто её поставить и когда?
Или это плохая идея? Пок критикуй»
**My answer 3750** (the critique) and card **12ecf0d0** (the design below). **APPROVED — Roma, the card's window (2026-12-04 23:02),
verbatim: «Прекрасно,»** — for the card's five points: the code sets the check at a file's birth (tomorrow 10:00), the agreed time
replaces it; fired with no answer it re-arms 1 → 3 → 7 → 30 days; one message with all the files, each with its button; a closed
file is silent (912-5's gate); «не напоминай про …» — the file goes to «ждёт» (quiet).

## 1. Retelling and decisions
The guarantee is the calendar (Roma 3602: «крон первичным»), so the invariant is: **an open file always holds an active entry**.
- **Where:** the file's own calendar entry (`next_entry`), the calendar time's one truth.
- **Who:** code, never the model — `npm run projects -- add` writes a default check (tomorrow 10:00 on this computer's clock, a nudge,
  no model); the time the person agreed (`next … --at`) replaces it.
- **When again:** a check fired and nobody set a newer time → it re-arms itself: 1 → 3 → 7 → 30 days.
- **Closed is silent:** the 912-5 gate already refuses an entry of a done or cancelled file — nothing sent, nobody woken, no tokens
  (cheaper than Roma's «агент очнётся прочтёт что уже все завершено»).
- **No noise:** the checks of one minute go out as ONE message per person (each file with its button into the Mini App).
- **«Не напоминай про …»:** the file's checks go quiet until a time is set again; the safety line of the minute skips a quiet file.
- **Safety line:** the same minute tick finds an open, not quiet file with no active entry (an entry removed by hand) and re-arms it.
- I assume that the default hour 10:00 and the backoff 1/3/7/30 are good first values; his word can change them.
- This changes 912-5's rule «never a nudge they did not agree to» for the default check only — by his word 3748.

## 2. Reused (paths that open — the custom workshop)
`lib/projects/clock.mjs` (`planNext`, `gate`, `atMinute`, `fired`, `switchOff`), `lib/cron/events/thread-bound.ts` (`runBound`,
`nudgeOwnBot`), `lib/cron/pen.mjs` (the calendar's one pen), `scripts/projects.mjs` (`add`, `next`, `state`), the samples
`lib/projects/clock.test.mjs`; the skill `proactivity` §3 (its one source in the core) and the element's instruction §2.

## 3. Known limits
Law 465 — the element's one timer is the minute check: nothing new ticks, the re-arm and the safety line ride it. No model anywhere in
the path. The person's own words only through the element's own bot. A template change rides 910-8's release (a build after his yes).

## 4. Observable results
1. A file added with no agreed time holds an entry for tomorrow 10:00; an agreed time replaces it.
2. At the minute: one message with every due file; a fired check with no newer time is re-armed (+1, +3, +7, +30 days).
3. A done or cancelled file's entry does not fire (the gate's line in the run log); a quiet file is skipped.

## 5. Substeps
One substep — 914-1: the invariant in `clock.mjs` (default check, re-arm with backoff, quiet), the runner's one message per minute and
the safety line, the commands (`add` default, `quiet`), the skill `proactivity` §3 and the instruction's line; samples with negative
controls; a live minute on the workshop's dev server with the stub of the core's door (912-5's road).

## 6. Proof (named in advance)
1. Samples (`node --test`): add → an entry for tomorrow 10:00; agreed `next --at` replaces it; a fired check with nothing newer →
   re-armed +1 day, then +3, +7, +30; **negative controls:** a done file's entry does not fire; a quiet file is not re-armed.
2. Live minute (912-5's road): two due files → ONE message to the stub with both buttons; the run log shows the re-arm.
