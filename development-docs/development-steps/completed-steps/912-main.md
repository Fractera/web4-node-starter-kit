# 912 — the projects tree goes deep as chats, mirrored into the graph, threads on the clock — DONE (2026-12-04)

Born from Roma's 3565–3570 before 910-6 (his order 3587: the deep memory → routes × graph → proactivity → the instruction LAST);
approved 3630 «Да это именно то что я ожидаю увидеть.». The plan folder `new-steps/912/` (the plan, seven substep files and the intake
with every word of Roma 3565–3676 verbatim) is deleted in the commit of this summary — recover it with
`git log --diff-filter=D --format=%H -1 -- development-docs/development-steps/new-steps/912/912-main.md` and
`git show <that hash>^:development-docs/development-steps/new-steps/912/<file>`.

## What the capability does today (in the custom template's workshop; live in elements after 910-8's release)
- **A tree of any depth below an item** of the Mini App's Projects (Instagram → an account → Reels → its files): one screen for every
  level, three numbers on top (records · with tasks · today), sorts «Новые · Активные · Срочные», ten rows a page — 912-2.
- **A file is a chat (a thread)** with a timeline newest on top: every step with its status (planned · in progress · done), one open at
  a time, folding open into task · got · result, «Перейти в чат» inside every step carrying the chat's brief; a fork deeper than one
  level is a gray card «Схема ветки» opening React Flow over the whole screen — 912-3 (core tools `thread-timeline`, `flow-view`).
- **The graph mirror by functions**: every change into the element's own graph space and the cards' vectors; `npm run projects --
  find` by meaning and words; before every message the core's hook names the file a vague phrase means, or asks which — 912-2, 912-4.
- **The clock**: a file's next step and a planned step hold their calendar entry (the calendar is time's one truth — 3602); at the
  minute the nudge with the file's button, «Напоминание» on the timeline, the step «в процессе»; «что просрочено / сегодня / завтра»
  by functions with buttons into the Mini App — 912-5.
- **Artifacts**: a file's result at its own address drawn by an artifact tool (the kit's `artifact-markdown`, pictures in the element's
  storage); a new kind is a tool and a build — 912-7.
- **Outside answers**: a branch's answer comes back as the person forwards or retells it to the element's bot — no reading of the
  person's own chats (Telegram Business turned down, Roma 3717); a channel that acts by itself is a native element born on a need
  (3720); how an agent thinks about automating a case — the shared skill `automate-a-case` (3724, 3725) — 912-6.

## The substeps and where they landed
| Substep | Summary | Commits |
|---|---|---|
| 912-1 the graph measured | `912-1.md` | core `5345dfc1` |
| 912-2 the tree, the mirror, find | `912-2.md` | workshop `89b2161` `0ed5ac6` `2ee2f4b` `47175b9`; native `c1893c1`; root `9108e93`; core `1b36a149` `b7ea2055` |
| 912-3 the timeline, the chat's brief | `912-3.md` | core `c7b36924`; workshop `f416d95` `acdd2c6` |
| 912-4 a vague phrase finds its file | `912-4.md` | core `56f91ccc`; workshop `ca6fe29` |
| 912-5 a file's step on the clock | `912-5.md` | workshop `ed93c15` `c2fefc1`; root `1d1499c`; core `02948800` |
| 912-7 artifacts | `912-7.md` | core `c50acb10` `b2deb26d` `76509742` `ef30723d`; workshop `91700a9` |
| 912-6 outside answers (narrowed) + the skill `automate-a-case` | `912-6.md` | workshop `b6b8b23` `d6c397b` `045ad1c`; native `27231a8`; root `b1429fd`; core — this summary's commit |

## The owner's decisions (verbatim in the deleted intake; the key lines)
3571 the mirror «должны делать функции а не искусственный интеллект» · 3583 «лучше напрямую взаимодействовать с элементом граф» · 3602
the calendar primary, proactivity secondary · 3614 a tree of any depth, one screen per level, artifacts as tools · 3624 statuses,
events folding open · 3635 ten a page · 3650/3655/3656 the chat button in every step, one step open, the gray card · 3660 «Мне кажется
это выглядит потрясающе» · 3661 skills that teach an element to make its own artifact kinds · 3676 912-5 accepted · 3717 no Telegram
Business: «У нас система в которой обычный телеграмм бот взаимодействует с приложением» · 3720 every channel to the world is its own
native element: «каждый кусок этой схемы будет доступен только в том случае если он будет решен при помощи своего нативного элемента»
· 3722 the secretary — «претендент ещё на один нативный элемент» (BACKLOG).

## What it cannot do yet, what stays owed
- Nothing of 912 runs in an element yet: the workshops are local until **910-8** — ONE template release for 910 + 912 and its live
  proof on a fresh element; the core's parts (hooks `came-from`, `threads.cjs`, the tools) wait for that release's core build (Roma's
  explicit yes, law 3319). Root lags custom — 910-9, his choice after the release.
- Items still live in `items.json` (a debt kept in 912's plan); a graph entity cannot be deleted (the probes' marks stay).
- Before it: **910-6** — the instruction, with Roma's draft 3569 and his comparison request carried into `new-steps/910/910-6.md`.
