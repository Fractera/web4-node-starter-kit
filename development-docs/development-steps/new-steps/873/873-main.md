# 873 — A node's update is safe at any moment

**Roma 2121 (2026-11-29 13:02 UTC), verbatim:** «И непонятно почему ты не разрешаешь делать обновления? Согласись в реальной жизни у
пользователя не будет с тобой связи он увидит обновление нажмёт и сделает их. Так почему так получилось что ты мне говоришь что обновление
сломают проекты это же недопустимо, как это пофиксить чтобы я в любой момент мог сделать обновление без безопасно». **Related, his earlier
wish (2026-11-20 09:49):** a server's owner must be able to enter their own GitHub, not get the same repository as the Mac.

**Status: Roma 2132 (2026-11-29 13:17 UTC): «Давай с первой.» — substep 1 only (`873-1.md`), at max effort (2130); the release was his run: **substep 1 is closed, released as d93112fe** (`completed-steps/873-1.md`). 2–5 wait.**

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

## The substeps (each with its own plan before its code)
1. **The workbench is apart from what is released.** Unfinished work goes to its own branch. A fork's `main` holds only what Fractera
   released. The 55 commits already there are checked and released to Fractera by Roma's run. Pushed history is never rewritten.
   871 waited for the test purchase so that aifa.dev would not take it, and that reason is void: aifa.dev takes the fork.
2. **The update takes only a release.** A release is a marked commit of Fractera main. The button appears only for a new one and says in
   plain words what it brings. Anything else on `main` is refused before a file changes. How a person's own commits in their fork stay
   allowed is settled first. The same for `lib/agent-kit/system-part.cjs`: at every session start it restores the instruction, the soul
   and the skills from `origin/main` and calls that «the last release» (found in 873-1, read in the code).
3. **After the update the node checks itself, with no model:** the core, sign-in, data, each element that was on, its public pages and its
   switch, compared with the record made before. A failure returns the whole node by itself, the core and the elements, and tells the
   person in Telegram and the panel. Data formats only ever change so that the version before can still read them.
4. **No release without its update test:** on a throwaway copy of a node and on a real Linux machine (the wall, nginx), from the
   previous release and an older one, with planned breaks: the guards, the build, one element, the network, the power in the middle. Every
   time the node is whole, either new or as before. Skills `before-a-build` and `server-wall`.
5. **A server has its own fork** (his wish of 20 November), or a source with releases only for those who have none.

**Done when:** Roma presses the update on both servers at any moment, without asking me; each planned break of substep 4 ends in a whole
node. **Proof:** the break tests and the two servers; negative: an unreleased commit on `main` is refused and nothing changes.
**Order:** 1 first (small, but it ends in a release by Roma). 2–5 are large: after the weekly limit renews (4 December, 11:00 UTC) and the
first round of 868-7, unless he says otherwise. **Until 1 is done:** nobody has to update a server, the purchase does not need it.
