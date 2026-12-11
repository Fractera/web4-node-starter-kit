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
2a. 910-1: the shared skills come from their one source (`lib/instructions/skills`) — `npm run instruction:element -- templates`, then
   `npm run check:skill-classes -- --strict`: every template skill classed and no copy behind its source, before the tag.
3. `npm run template -- release <kind> <vX.Y.Z> --dry` — every prebuild guard one by one; then the same without `--dry` with
   `--message "<what changed>"`: annotated tag, `main` and the tag to GitHub with the node's token.
4. `npm run template -- pin <kind> <vX.Y.Z>` — the core's pin, one file in one commit through its own index; then `git push origin
   main:workbench`. The fork's `main` moves only with a release: Fractera's `main` first, then the same commit (`.githooks/pre-push`).
5. Existing elements do not change by themselves. To bring files in: `npm run template -- rollout <kind> <vX.Y.Z> <path…> --dry`, read
   the list, then without `--dry`. `--keep-own-rows <previous tag>` keeps an element's own rows of a Markdown table (anti-patterns);
   `--also <path>` adds a file the element itself already changed; `--remove <path,…>` takes out a file or folder the template DROPPED
   (a skill group, a script — ✗ 910-8: the natives kept `messenger-skills`, which their regenerated instruction no longer names, and
   their skill guard went red); `--elements a,b` narrows it. With `--merge-base <the tag the elements were rolled from>` a file equal to
   any earlier template version is only behind and taken whole, a skills row both sides changed merges by its entries, and
   `--leave-conflicts` leaves a real conflict to that element's agent (`===TEMPLATE_LEFT===`, give it with `npm run task`) instead of
   stopping everyone; `--with-own-commits <id>` releases a named element's own commits made on your task in the same tag (920-10). Each element gets one commit of only those paths, its next patch tag, a
   push, and its pin; the node's state in the element stays uncommitted.
6. `npm run node:readiness` — every repository of the node, one line each; a `✗` names its reason.

## A born element takes the pinned template itself (859)
An element born on a node is never rolled into (the rollout leaves an element ahead of its pin alone, the Update button is only for
preinstalled ones) and the core never writes into its code. After a release is pinned: `npm run template -- offer <kind> <id> --dry`
(what it would take: its last taken tag → the pin, the paths, the releases' subjects), then without `--dry` — its agent wakes with the
merge task (its own commits stay, its prebuild, a commit, no deploy, `reply-core`). After its report: `npm run template -- taken <kind>
<id> <tag>` (registry `templateTaken`, one commit), push the core, deploy it (`POST /api/node/deploy {ids}`) and prove it live. On a
server without a workshop — `npm run template -- clone <kind>` first (the public template needs no token).

## Laws (each was paid for)
- A tag is never moved; a broken release gets the next patch. Guards run after `git add` — they read the index.
- A test that fixes a date against the real clock is green on the release day and red later on every server (✗ 2026-12-07, custom
  v0.3.269: «Не стыдно?»): `release` runs the prebuild's tests again with every process's clock 3 days ahead (`scripts/clock-shift.mjs`);
  a red there is fixed in the template, never skipped.
- An element's guards read its working tree: a file there the commit does not carry made 1.3.18's natives green here and red on both
  servers (secret-form, proactivity). The rollout now stops on such a file by name — carry it with `--also`, never delete it to pass.
- A pin commits only its own file: someone's staged work and the node's state never ride along.
- A change of an element's code needs that element rebuilt (`npm run services:install -- --only <id>` — the id, not the address);
  documents and skills do not.
- Instructions of elements are generated, never edited by hand in an element: the generator and the sealed source live in the core.
- No force push. lagrix and other elements outside the template's kind — only when the owner names them.
- Without write access the release stops at the dry push with `===TEMPLATE_NO_RIGHT===`, before the prebuild and the tag — say so, do not
  look for another key. On the owner's node the node's token gets 403 on Fractera's repositories: the release rides in his run card with
  `TEMPLATE_GITHUB_TOKEN="$(gh auth token)"` for that one run, his press is his word (pattern `logs/945-release-templates-and-core-build.sh`).
