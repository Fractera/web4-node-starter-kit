# 919 — three-os green again on Windows: three path spellings (DONE)

**Why.** Fractera's `three-os` workflow was red on `windows-latest` from 1.3.24 on (the last green run 2026-12-01, «Pin the client
«Маркетплейс» v0.1.6»); nodes were not touched — only the check. Found from the letter of 2026-12-06 after the 1.3.26 release; Roma asked
«А что это такое то чинишь почему?» (Telegram 4151) and got the answer in plain words (4152).

## What was done (each cause was the next one the run reached)
1. `9483e6c7` — root-birth: `repoName()` in `lib/web4-items/birth-clone.mjs` reads a repository's name from a URL, an ssh address or a
   local path on any system; the old pattern split only on «/», so a Windows clone origin `C:\…\fractera-root-starter` gave `template`.
2. `5a4d517f` — `scripts/thread-timeline.test.mjs` and `scripts/artifact-markdown.test.mjs` import their transpiled file by
   `pathToFileURL(file).href`: the ESM loader refuses a bare `c:` path (ERR_UNSUPPORTED_ESM_URL_SCHEME — the same error stood in the
   1.3.22 run).
3. `a74b4b9a` — `scripts/check-env-writers.mjs` spells every relative path with «/» (`relOf`): on Windows `scripts\repo-element.mjs` and
   its own `--spoil` probe missed `ALLOW`.

## Proofs (two planes)
1. Local: `root-birth.test` (a new case — the four shapes of an origin, `C:\a\fractera-root-starter` among them), `thread-timeline.test`,
   `artifact-markdown.test`, `check-env-writers` OK and `--spoil` refused. Negative control: the old pattern on the Windows path returns
   `template` — exactly the value the CI printed.
2. GitHub, the fork's check branch `new-step-919-windows-ci` (Fractera's and the fork's `main` untouched): run 47666095706 — root-birth
   OK on Windows, stopped at the ESM import; run 47668584673 — stopped at check-env-writers; run 47671318446 — **ubuntu-latest ✓ and
   windows-latest ✓**, the whole prebuild chain.

**Rides in the next release** (no release of its own). **Mistakes.** 23 scripts of the chain were added or changed after the last green
run with nobody watching Windows: a red CI on `main` was carried in four letters before it was opened. **Evolution of skills.** None.
**Parts born here:** none.
