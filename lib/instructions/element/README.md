# lib/instructions/element — the sealed instruction of every element

One source, `element-instruction.src.md`, gives `CLAUDE.md` to the two templates (custom, native) and to every element of the node (root among them: since 915 it is born from the custom template).
Sections 1–10 are common and sealed: each repository carries `scripts/check-instruction.mjs` (copied from this folder) and
`scripts/instruction.seal`, and its `prebuild` refuses a changed common part. Section 11 «This element» is the element's own; section 12
«Evolution» holds its entries. Line labels of the source pick the variant: `@C` custom · `@N` native · `@Y` it speaks of `npm run
need` · `@T` every element · `@C+Y` both labels at once (step 752). A native's text is short on purpose (Roma, 2026-12-22, the card 5e4db708:
«по сути это же набор функций и апи»): it is read by the agent that BUILDS a service, never by its work — how to talk with a person, ideas,
the marketplace, checklists are the custom element's; a new common line is asked «does a service's builder need it?», else it is `@C`.
Skills travel with the instruction from the ONE source of shared skills, `lib/instructions/skills/` (here, in `element/skills`, until
step 910-1): a folder with its own `SKILL.md` goes to Build skills (`use-marketplace`, step 862-6); a folder without one is a group —
`skills/<group>/<name>/` goes to `.claude/skills/<group>/skills/<name>/` (`own-service-props-skills/repeated-work-to-scripts`, on in
every mode; step 879-2). A `SKILL.src.md` is one text for the core and the elements with line labels — `@K` the core's copy, `@E` every
element's, `@C` custom, `@N` native — written as `SKILL.md` into the templates and elements, and into the core's `.claude/skills/<core
name>/` by `npm run instruction:element -- core` (the core name: field `source` of `lib/instructions/skill-classes.json`). The class of
every skill of the core and the templates lives in that file; `npm run check:skill-classes` (the core's prebuild) refuses a skill
without its class and a one-source copy edited on one side (step 910-1).

It moved here from the federal development folder in federal step 621-4 (2026-10-30); the federal folder is no longer used.

## When
Only by the owner's word: sections 1–10 are fixed, and a change reaches every element of every node.

## How
1. Edit `element-instruction.src.md`.
2. `npm run instruction:element -- coverage` — every name the templates' current `CLAUDE.md` gives is still in the new text.
3. The templates: `npm run template -- clone <custom|native>` (working clones in `data/workshop/`), then
   `npm run instruction:element -- templates --dry`, then without `--dry`; commit in each workshop clone and release it
   (`npm run template -- release …`, `pin …`) — skill `release-template`. There is no root template since 915: root is an ordinary custom element.
4. The elements: `npm run template -- rollout <kind> <pinned template tag> --since <the same tag> --message "…" --dry`, then without `--dry`. No file differs
   between a tag and itself, so each element's clone in the workshop takes the common part alone, its own section 11 stays word for word; it is proven whole and
   goes out with its next patch tag and its pin (skill `release-template`, step 5). The element born here takes it with the template, by `offer`.
5. `npm run node:readiness` — every repository, one line each.

## Proven by
Federal step 621-4: from this folder `templates --dry` and `element --dry` over all twelve elements gave «nothing to change» (the move
changed nothing), `coverage` — `===COVERAGE_OK===`, `verify-elements` — `===ELEMENTS_OK===`; one changed line of the source made
`element … --dry` report `CLAUDE.md, scripts/instruction.seal`.
