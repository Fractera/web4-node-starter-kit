# 873 — A node's update is safe at any moment

**Roma 2121 (2026-11-29 13:02 UTC), verbatim:** «И непонятно почему ты не разрешаешь делать обновления? Согласись в реальной жизни у
пользователя не будет с тобой связи он увидит обновление нажмёт и сделает их. Так почему так получилось что ты мне говоришь что обновление
сломают проекты это же недопустимо, как это пофиксить чтобы я в любой момент мог сделать обновление без безопасно». **Related, his earlier
wish (2026-11-20 09:49):** a server's owner must be able to enter their own GitHub, not get the same repository as the Mac.

**Status: Roma 2132 (2026-11-29 13:17 UTC): «Давай с первой.» — substep 1 only (`873-1.md`), at max effort (2130); the release was his run: **substep 1 is closed, released as d93112fe** (`completed-steps/873-1.md`). 2–6 are planned anew, below (2176). **Substep 2 is closed
(2026-11-29 ~16:40, not released: `completed-steps/873-2.md`); substep 3 is closed (2026-11-29 19:21, not released, CI 46298230972 green:
`completed-steps/873-3.md`); 4, 5, 6 are closed (2026-11-30 01:45, not released: `completed-steps/873-4.md`, `873-5.md`, `873-6.md`) —
A 7/7, B 3/3, C 3/3 on GitHub's Linux as real servers. Next: Roma's release 1.3.0 (`logs/873-release-2.sh`), his update of one server, my check,
the other server; then the tests (868-6); 7 after them.**

## What was measured (29 November)
- `node-update.mjs` and its stage 0 fetch `origin` and take `origin/main`. Both servers have `origin` = aifa-agi/web4-node-starter-kit,
  the fork where I push unfinished work to `main` (each server's agent read its own remote; fractera.ai's was read at 12:40).
- A person with their own fork gets what «Sync fork» brings from Fractera main. Nothing in the update itself asks whether a commit was
  released, so the fault shows where a fork's `main` is also a workbench: here.
- Fractera main = e15d95b6. The fork is 55 commits ahead, 10 of them touch code (31 files): 871 and 863-1. The Mac already runs
  cf995f79 live, and almost all of that code is in that build. **No proof that an update breaks a server, and none that it does not:** my
  warning to Roma sounded stronger than my facts.
- **What protects a node today:** a trial merge, a backup of unsaved files, the guards (`npm run prebuild`) before the node is stopped, with
  a rollback up to there. A failed core build brings the old build back.
- **What does not:** elements move to their pins before the core build, past the last rollback. I found no check that sign-in, data,
  elements and pages work after a successful build, and no return of the whole node (the core and its elements) if they do not (the
  script's header and its rollback lines were read, not the whole file). Not looked at: data whose format changed, a lost power supply
  in the middle of an update, an update twice in a row.

## Roma's decision on the order (2176, 2026-11-29 15:01 UTC), verbatim
«Я не могу быть уверенным что если я например условно сейчас отдам сервер аифа другому пользователю, что он не захочет сделать это
обновление ведь существующую нас интерфейс скажем честно провоцирует? Если ты забыл у нас есть специальный баннер причём тревожного цвета.
Поэтому я бы всё-таки продолжил решение этой задачи и только после того как я выполню синхронизацию серверов только после этого буду
заниматься тестированием в противном случае всегда остается вероятность того что сервер в чем-то будет не совпадать с твоей версии а для
меня это критично. Обновить сессию я смогу за это не переживай». So: the safe update → he updates both servers → then the tests (868-6
too). It no longer waits for 4 December. **The plan below waits for his «да»; no code before it.**

## The whole of `node-update.mjs` read (15:02): where an update can leave a broken node
- Up to the guards every failure returns the files and the registry. Not returned: `node_modules` after `npm install`, and the migrations,
  which run before the guards.
- After the guards nothing returns the whole node. The elements move first; then the core is built. A failed core build brings the old
  build back, but the code and the elements stay new (the script says so itself).
- **After such a failure the update cannot be pressed again:** the code already has the new commits, so the answer is «обновлять нечего».
- An element that did not update, or the skills base, is only a warning: the result is still «done». Nothing checks sign-in, data, the
  elements or the pages after a successful build.
- A power cut or a kill in the middle is only shown as «interrupted»: nothing finishes or returns it, and a merge left open refuses the
  next update.
- Parts to build on: the copy of the core's build (`quiet-build.cjs`), the two build folders of an element (`.next-a`/`.next-b`),
  `previous-version.cjs`, the copy of the registry and of unsaved files. **Stage 0 runs the TARGET's updater, so the servers' very first
  update to this release is already the safe one** (except substep 3, which needs the new core's start).
- The servers (`/api/health`, 15:03): fractera.ai d2353e31, built 03:41; aifa.dev 4f0b65b0, built 03:38; neither has the release
  d93112fe (77 commits after e15d95b6, 19 of them not only documents). Nothing unfinished is in the fork's `main`. The banner that waits
  for an update is in the warning colour (`origin-notice.client.tsx:134`).

## The substeps in the new order (each with its own plan before its code)
2. **The whole node returns by itself.** Before: a record of the code, the registry, each element's version and build, what was on and
   what answered; copies by the parts above; room on the disk is checked first. After: the node checks itself against the record with no
   model (the core, sign-in, data, every element that was on, its pages, restarts that do not grow). Any failure after the guards, or a
   failed check, returns all of it: the files, `node_modules`, the registry, the elements, the core's build; then the same check again and
   one message in Telegram and the panel. Data is never rolled back: migrations only add, so the version before can still read it (a guard). A
   second press after a failure works.
3. **An update cut in the middle:** at its next start the node returns it or finishes it and says so. Works from the update after this one.
4. **The proof on a real Linux, for free:** GitHub's Linux machine in our public fork. From e15d95b6 and from an older release, with
   planned breaks: the guards, the core's build, an element's build, no network, a kill in the middle, a check that fails after a good build.
   Every time the node ends either new or as before. To find out first: how much of the wall and nginx can be raised there. Without all of
   them passing there is no release.
5. **A calm banner:** what the new version brings, in plain words, and that a failed update returns by itself; the alarm colour only
   after a failure. Its layout goes to Roma before the code.
6. **One version everywhere:** each node names the Fractera release it runs, so this Mac and both servers can be compared as «the same» or
   «different»; the Mac's core is built from that release too.
7. **A server has its own fork** (his wish of 20 November): after the tests, unless he says otherwise.

Substep 2 of the old plan («the update takes only a release») holds by discipline since 873-1: `main` of the fork takes only what Fractera
released (the hook), so both the update and the restored skills come from a release. A technical check of it on the server is not needed
for this road; it stays open.

**Order:** 2 → 3 → 4, with 5 and 6 in the same release → Roma's release → his update of one server, my check, then the other → the tests.
**Done when:** each planned break of substep 4 ends in a whole node, and the Mac and both servers run the same release.
**Not covered:** a fault of the machine itself (the disk, the host): only a copy of the whole server at the host helps there.
