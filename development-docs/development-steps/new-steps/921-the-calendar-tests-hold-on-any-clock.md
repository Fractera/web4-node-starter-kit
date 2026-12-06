# 921 — the calendar's tests hold on any clock (CODE DONE — custom template workshop 945c6a4; released in 920-10)

**Roma, Telegram 4213 (2026-12-06 19:18 UTC):** «у меня две ошибки на сервере когда закончишь работать над этим заказом перед сборкой их
надо будет исправить»; 4217 — aifa.dev's report «template-timezone» (data, judged on the code).

**The defect.** Custom template v0.3.268, `lib/projects/near.test.mjs` #7: «now» counted in UTC (`T0 + H` = 09:00 UTC), the step «10:00»
read on the machine's clock (`lib/cron/pen.mjs` `firstMinute`). On a CET server «10:00» is 09:00 UTC = now → «already passed» → the
prebuild of every custom element there failed; Yulia's r5o5m on aifa.dev stayed on its old build. Passed here: this Mac is UTC+0.
**Measured:** all seven `lib/projects` tests under UTC, Berlin, Los Angeles, Kiritimati — only near.test fails, in Berlin and Kiritimati.

**The fix.** #7 counts «now» on the machine's own clock (`new Date(2027, 0, 15, 9, 0)`); `scripts/test-zones.mjs` (new, in the prebuild)
runs the calendar's tests again in Berlin, Kiritimati and Los Angeles as child processes with their own TZ (no shell; a machine that
cannot take a zone says so and skips). **Proofs:** near.test green in six zones (UTC, Berlin, Los Angeles, Kiritimati, Pago Pago,
Kolkata); the guard's red control — the old test → «✗ … in Europe/Berlin», «✗ … in Pacific/Kiritimati», RC=1; restored → OK; the
template's whole prebuild RC=0 (`===TEST_ZONES_OK=== 4 files × 3 zones`, 2 s).

**Not in this step — said to Roma:** the element's calendar reads the MACHINE's clock everywhere (`pen.mjs`, `runner.ts`): on a server
whose zone differs from the person's, «напомни в 10:00» fires at the machine's 10:00. A step of its own on Roma's word (the core has the
person's zone: `lib/node/person-zone.cjs`). **Owed:** the custom template release in 920-10; then aifa.dev offers it to r5o5m, its agent
merges, aifa.dev deploys and looks at its first screen.
