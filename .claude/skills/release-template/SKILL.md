---
name: release-template
description: "Build process. Release a new version of an element template (custom or native) and roll its files out to the node's elements: a working clone in the core's workshop, the template's whole prebuild, a tag on GitHub, the pin in the core, then the same files into every element of that kind with its next patch tag and pin. Load it only when the owner asks to change a template or to bring a template's change into the existing elements; never on your own initiative."
---

# Release a template and roll it out to the elements

**Process: build** — templates, elements and the core change on GitHub; every release and pin is a commit.

A hint, not a law: models of late 2026 work worse under rigid step-by-step instructions. The laws below are not hints.

## When
Only by the owner's word: «change the custom template so that …», «bring X into all native elements». A template is what every new
element of every node is born from — a change here reaches people you will never see. Name what changes and in which repositories,
and wait for the owner's «yes» before the first commit.

## How (commands of the core)
1. `npm run template -- clone <custom|native> --install` — a working clone in `data/workshop/<repository>` on `main` (outside the core's
   git), with `npm ci`; `npm run template -- status <kind>` shows it against the pin.
2. Edit in the workshop and commit there in English (the person's words only inside quotes). Files a release generates (a tree
   snapshot, a map) — regenerate and commit too: a release stops when its own prebuild changes a file.
2b. A tool of the core that the template holds at an older version: `npm run template -- take <kind> <tool id>` (the clone has no element key, its own `tool:take`
   cannot ask), then the commit; `node scripts/tools-protocol.test.mjs <kind> HEAD` says whether a newborn could take every tool.
2a. 910-1: the shared skills come from their one source (`lib/instructions/skills`) — `npm run instruction:element -- templates`, then
   `npm run check:skill-classes -- --strict`: every template skill classed and no copy behind its source, before the tag.
3. `npm run template -- release <kind> <vX.Y.Z> --dry` — every prebuild guard one by one, to the release's last step; no other check stands in for it, and a
   card with this release refuses to be put until it is green on this very commit (✗ 2026-12-23, v0.3.329: skipped, the owner's press lost). Then the same without `--dry`:
   annotated tag, `main` and the tag to GitHub with the node's token. Both runs take two texts: `--message "<what changed>"`, English, and `--ru "<what the person gets>"`,
   one Russian line of at most 160 characters — the card «Готова версия» shows only it (962-6; ✗ 2026-12-26: English subjects cut in the middle of a word).
4. `npm run template -- pin <kind> <vX.Y.Z>` — the core's pin, one file in one commit through its own index; then `git push origin
   main:workbench`. A release that carries a newer tool of the core: the core's branch with that tool goes into `main` first, then the pin —
   it compares with the core's own copy (✗ 2026-12-26, v0.3.340: released, the pin refused). The fork's `main` moves only with a release: Fractera's `main` first, then the same commit (`.githooks/pre-push`).
5. Existing elements do not change by themselves. A preinstalled one takes a release IN ITS CLONE in the workshop, never in its live folder:
   `npm run template -- rollout <kind> <vX.Y.Z> --since <the tag they were rolled from> --dry` in the background (`--elements a,b` narrows it, paths may be named
   instead of `--since`). The clone comes to GitHub's `main`, takes what changed between the two tags, the instruction from its generator, the new steps of the
   prebuild and the first debt of `check:two-places`; then its whole prebuild, four zones and the days on the stand, two elements at a time, `logs/rollout/<id>.log`.
   A file only behind the template is taken whole, one the element changed is merged, one it has lived without stays away and is named. A `✗` is mended by hand in
   the clone, in one commit there, then again with `--with-own-commits <id>` (its own commits go out only by that name); `--remove <path,…>` takes out what the
   template dropped before `--since`. Without `--dry`, by the owner's press: the next patch tag, the push through the lock, the pin of each at once. Then the live
   folders, one by one: `npm run services:install -- --only <id>`.
6. `npm run node:readiness` — every repository of the node, one line each; a `✗` names its reason.

## A born element takes the pinned template itself (859)
An element born on a node is never rolled into (the rollout leaves an element ahead of its pin alone, the Update button is only for
preinstalled ones) and the core never writes into its code. After a release is pinned: `npm run template -- offer <kind> <id> --dry`
(what it would take: its last taken tag → the pin, the paths, the releases' subjects), then without `--dry` — its agent wakes with the
merge task (its own commits stay, its prebuild, a commit, no deploy, `reply-core`). After its report: `npm run template -- taken <kind>
<id> <tag>` (registry `templateTaken`, one commit), push the core, deploy it (`POST /api/node/deploy {ids}`; 409 `loose-edits` — its agent commits first) and prove it live. On a
server without a workshop — `npm run template -- clone <kind>` first (the public template needs no token).

## Laws (each was paid for)
- **Windows says its word BEFORE the tag** (✗ 24–26 December 2026: `three-os` red on Windows sixteen pushes in a row, Linux green, nobody looked; a test
  imported a bare path): the release's script pushes the commit to a trial branch `new-step-<N>`, which GitHub builds on Linux and Windows, and tags only when
  both are green — pattern `logs/release-1024-343.sh`. In a test and in code: a module is imported by `pathToFileURL(…).href`, a script is started by
  `fileURLToPath(…)`, never by `new URL(…).pathname`.
- A tag is never moved; a broken release gets the next patch. Guards run after `git add` — they read the index.
- A screen of the Mini App you change in the workshop is drawn only from ITS set — read the template's skill `telegram-mini-app` («The
  look») before the first line: `TgHead` (the large title, ☰), `TgGroup` cards, `TgRow` tiles, `TgNote`, the field as on «Домен», one
  blue button (✗ 2026-12-21, «Новое место» from bare fields on a sheet, Roma 3447–3448: «решил по-быстрому на скорую руку»). Its mock is
  cut from a live screen of the same set (`/tg/settings`), never from a sheet.
- A new or changed SCREEN is opened on a real build before the release card — guards and tests never render a page: build the workshop
  into its own folder (`NEXT_DIST_DIR=.next-probe npx next build`, no prebuild hook), `next start` on a free port, curl the screen's
  address (a dynamic one too, with an id) and read 200 (✗ 2026-12-21, v0.3.317: «Новое место» answered 500 on «Рома 2» —
  `useSearchParams()` without its `Suspense` bails the whole page out; mocks and a green prebuild had hidden it).
- A test that fixes a date against the real clock is green on the release day and red later on every server (✗ 2026-12-07, custom
  v0.3.269: «Не стыдно?»): `release` runs the prebuild's tests again with every process's clock 3 days ahead (`scripts/clock-shift.mjs`);
  a red there is fixed in the template, never skipped.
- A test that knows this machine's clock is green here and red on a server in another zone (✗ 2026-12-06, custom v0.3.268; ✗ 2026-12-28, the mail: fractera.ai
  could not install it and the whole node went back): `release` runs every test again in Madrid, Vladivostok, Kolkata and Los Angeles, and a folder that
  keeps a calendar lives through its days with its server in one place and its person in another (`scripts/proofs-by-zone.mjs`, `scripts/stand-two-places.mjs`;
  the last line says whose fault a red is; what the dry run proved of a commit holds for its release). Every clone of the workshop is locked on the way out
  (`npm run workshop:lock`): git refuses a push of a commit without that proof, a native's and a site's too → `npm run proofs:zones -- <the clone>` first. Nobody
  tests released code again where it is installed (1032).
- A native starter is proven by a WHOLE birth with `scripts/item-birth.mjs` in a copy of the node whose git leaves WEB4-ITEMS out: once with a
  description and a vector in Russian, once bare, as the button does it. ✗ 30 Dec 2026: my rehearsal took the clone with its own .git, was green, and
  Fractera 1.3.51 bore no native element.
- An element is proven in a clean clone: a file in its live folder that the commit did not carry made 1.3.18's natives green here and red on both servers
  (secret-form, proactivity). What its prebuild writes past the commit is red too.
- A pin commits only its own file: someone's staged work and the node's state never ride along.
- A change of an element's code needs that element rebuilt (`npm run services:install -- --only <id>` — the id, not the address);
  documents and skills do not.
- Instructions of elements are generated, never edited by hand in an element: the generator and the sealed source live in the core.
- No force push. lagrix and other elements outside the template's kind — only when the owner names them.
- Without write access the release stops at the dry push with `===TEMPLATE_NO_RIGHT===`, before the prebuild and the tag — say so, do not
  look for another key. On the owner's node the node's token gets 403 on Fractera's repositories: the release rides in his run card with
  `TEMPLATE_GITHUB_TOKEN="$(gh auth token)"` for that one run, his press is his word (pattern `logs/945-release-templates-and-core-build.sh`).
