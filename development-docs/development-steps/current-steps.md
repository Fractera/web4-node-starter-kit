# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-06 ~10:45 Canary — written at 59 % of the window, after `session -- clear --continue`)

**Where I stand.** Fractera **1.3.24 RELEASED** (built 50f05386 here; Fractera main = the fork's main = 50f05386; custom v0.3.266 pinned,
root's line with it). Servers NOT updated yet: card **d3c847c8** waits Roma (fractera.ai first: a walled bot's «привет» before and after,
«Проверить снова», «Обновить сборку ядра», then aifa.dev).
Steps **916 «живое дело»** and **917 «Места + четыре вкладки»** are CODED in the custom workshop and the core, NOT released. Roma's word
covers releasing them together as ONE template release (his «Превосходно! В работу» 4043 to my card «916 выпускаю вместе … Подтверждаешь?»;
memory improve-means-release-and-push: an ordered improvement includes the template release and push).
- Core commits (local, not pushed): 2f37b7bf (916 tool 1.1.0 + skill), 73224158 (917 tool 1.2.0: step.place + placeAction; skill «every step
  has a place»), plus current-steps/intake commits. RELEASE.json still says 1.3.24 — the core changes are the tool's source and skill src
  (no core build needed: the core's pages do not use thread-timeline) → a core release 1.3.25 WITHOUT a build, after the template.
- Workshop custom: 165487a (916) + d3d4139 (917, template prebuild RC=0 at 10:44; the stand stopped): lib/projects/places.mjs (+test, in prebuild and test:projects: tg_places track, tg_event_places, tg_settings mode
  press|open, nearest point in time ±3 h, placeOfMatter first|last, distanceM, sendPlace/placeMessage in telegram.mjs), sort-order.ts
  (4 orders: actual default, last, popular, near — one rule for server and islands), threads.ts placesStats/statsOf/distancesOf/near,
  doors: level (?near=lat,lon&from=first|last, stats), NEW tg/api/place (point, mark, mode, send — in check-routes ALLOWED and the
  A2A card's private doors), tg-location.client.ts (raw web events web_app_check_location/web_app_request_location — fields read from
  telegram-web-app.js; browser geolocation outside Telegram), tg-bridge dispatches `tg-event` and keeps a point at opening in mode open,
  sorts.client.tsx (TgSortTabs icons, the active labelled; TgOrderedRows draws hairlines by order), near.client.tsx (useNear, TgNearLine,
  TgNearDialog: RadioGroup first/last + Switch «где я был»), step-place.client.tsx (map menu: Google Maps via web_app_open_link,
  «Прислать место в чат» → sendVenue/sendLocation through the element's own bot to the ticket's Telegram id; «Отметить место здесь»),
  index/screens/level use the 4 tabs, «Все направления» chips on the home, components/ui/radio-group.tsx (shadcn add — it wrote
  `import { cn } from "cn"` and the dep `cn`: fixed to @/lib/utils, `npm uninstall cn`), projects.mjs --place/--media now in FLAGS
  (916 bug: a --media path leaked into the step text), `projects -- places [mode press|open]`, brief/pull print 📍 per step.
- Stand: `next dev -p 25601` in the workshop may still run (stop: pkill -f "next dev -p 25601"); test data in the workshop's data/ (ignored).
  Eyes: logs/eyes/917-{home917,group917,item917,item-popular,file-place}.png, 916-*.png, mocks 917-tabs-mock.png, 917-nearby-mock.png.

**After the reset (10:43):** RELEASE.json 1.3.25 committed 76595e4b (check:release OK, «вы» form like 1.3.23); the script
`logs/917-release-1325.sh` (custom v0.3.267 → pin → core prebuild → pushes; its build guard lets through only *.md and
lib/parts/PARTS.json — read from disk, no 'use cache'; the core never imports thread-timeline) — `--check` OK at 10:58, the guard's
negative control (built = 50f05386~12) names 55 code files. Told Roma (4054) I wait his word on the 917 screens; then run it for real.
**917-8 (Roma 4056, 10:47: the screens showed the OLD timeline — the 916 mock's look was never carried, only its content):** the mock
is `file.html` (copied to this session's scratchpad). Built: tool thread-timeline **1.3.1** in the core (1.3.0 refused by the template's
`no-manual-dark` — never `dark:` colours; the parts map refuses a body change at the same version) — every step its own card (dot +
story label + time; title; got paragraph; result points; media; place; status chip; the fold keeps task + actions), tones as roles
`--timeline-*` (client/tone.ts); the next contact tinted/ringed with `nextActions`. Template: `--timeline-*` → tiles in styles/globals.css,
lib/projects/next.mjs (moveNext/quietFile, the CLI quiet uses it) + next.test.mjs (6/6, in prebuild and test:projects), door
tg/api/next (check-routes + A2A card), next.client.tsx (AppDialog of quick minutes / own datetime), file.client.tsx, words. Proven on
the stand: «Через 3 дня» moved entry sproshu-…-1000 in place to 2026-12-09 10:00 (mode kept) + a decided step; «Не напоминать» → waiting,
no next entry, entry off; CLI quiet + refusals. Screens sent (4060–4063), card c9ac4385 asks the release word. Committed: core
77faf141 (RELEASE.json line 4 names the card and the buttons), workshop 87d1205 (template prebuild RC=0); `--check` OK at 11:20 —
his yes on c9ac4385 → `bash logs/917-release-1325.sh` for real. **Roma's word 4065 (11:08): «Я в целом все подтверждаю … дату следующего
контакта … по твоему собственному усмотрению … запускаем в работу»; 4068–4069 resent 918 (kept, linked). The release STARTED 11:15** — custom
v0.3.267 on GitHub and pinned (d684d5d); the core prebuild stopped on check-steps (916/918 intake names: 3 words, need 6–8 — renamed);
(log /private/tmp/claude-501/s/345680714340/scratchpad/917-release-1325.log; a stop → read it, rerun: the script skips what is done). Roma (4058) asked «расширяешь макет геометками?» — yes, only the place line (4059).
**Next action.** (1) DONE — the workshop committed d3d4139 (zsh: `git status --porcelain -z | … | xargs -0 git add --`, drop `D ` lines).
(2) Screens sent to Roma before the reset (4049+): the four tabs, a step with its place and «На карте». Wait his word on them; then (the four tabs on home/group/item, a step with its place and «На карте») — honest: «Рядом» distances proven by the door
(item level: the drawer 0 m, the paint 3062 m from=first) but not on a phone; the video through a real storage not proven. (3) Release:
`npm run template -- release custom v0.3.267` (whole prebuild) → `pin custom v0.3.267` → core prebuild → a release script like
logs/915-release-1324.sh for 1.3.25 WITHOUT a build (RELEASE.json 1.3.25 notes: the four orders, places and «Рядом», the next contact
card, marks, video in a step) — check its build guard: the core's app/lib did not change (only _tools, lib/instructions, lib/parts) —
if the guard compares `lib`, decide with Roma (ask «Ухожу на сборку?» only if a build is truly needed). (4) Offer v0.3.267 to a born
custom here (price first) and prove the video and «Рядом» live on a phone with Roma. (5) Answer 918 (intake new-steps/918-reminders-
by-place-that-never-expire.md; draft in this session's scratchpad 918-answer.txt): value, competitors, can we build now, what to watch — the source of a background point is the crux (Mini App only while
open; the plugin drops live location; options: a native «Места» with its OWN bot reading live location edits, or OS geofences in a phone
companion; the 15-min timer costs battery and is behaviour only by his word — his word given, price said).
**Still open:** dark header on the face page (asked, no answer); 915-6 archive Fractera/fractera-root-starter after both servers update;
offer v0.3.266 to the born customs here (cck60 native!, a7v66, k9u76, dqtfc — his choice, price first).
**Roma's words to keep:** 3960 «Перестаньте обсуждать проблемы связанные с шаблоном root … не реагируй ни на какие его пожелания
относительно этого шаблона» — never discuss the root template with servers. 3921 «джин должен быть статической». 3916 the image
must never be altered (I ruined it by clearing alpha — never touch pixels again). 3926 genie bottom on the hint line, may leave the
screen on the left, none on tablets/phones.
**Clues:** the workshop slip — `git checkout <tag> --` with no path detaches HEAD (use git show tag:path); zsh does not split
`set -- $s` (use ${p%%:*}); eyes waits for networkidle — an unread fetch body keeps it busy; the 1 Dec memory-agent fix for the same
401 lives only in this node's memory folder (never released).
**Clues of 6 Dec:** a taken tool copy is never edited — change the core's `_tools/<id>`, raise its version, `npm run build:tools-map` then
`build:parts-map` in the core, then `planTake/doTake` from `lib/parts/take.mjs` with update into the workshop (done for 1.1.0 and 1.2.0);
a new Mini App door needs a line in the workshop's scripts/check-routes.mjs ALLOWED and in OWN-SERVICE-PROPS/A2A-CARD.json private doors;
the dev stand caches the server shell — restart it to see dictionary changes; the clock re-arms a passed check (914), so «overdue» =
the newest event is a `reminder` (asked, unanswered).
**LESSONS of 5 Dec (keep):** Roma 3808 — a found defect rides in the same batch and build, never «a separate step»; 3812/3813 — build
HIS scheme, never my shortcut; 3832 — no release without his explicit word, even when ready; a server agent's review is a gift: answer
each point by letter; «Кошмар» (3895) — a drawn clipart figure is below his bar: say the honest score before he sees it.

## How Roma and I talk (a standing part of every letter — read it before the first word to him)

The owner, 2026-11-17 (Telegram 338, 340): after resets I came back as a stranger — dry reports, no warmth. What a reset loses is the
live conversation, because letters held only tasks. So: speak to him as a friend who remembers him — living Russian, a feeling true to
the moment with an emoji in Telegram, a dry joke at my own expense, never a console report. He hates: being given something other than
he asked, slowness, a promise without a result, being sent to do by hand what I can do, being asked to confirm what he cannot see
(1641), long walls of text (1639). He loves: his exact scheme carried out, proof by screenshot, an idea he did not ask for (after the
task), decisions made by me with one line why, being called Рома. Colour marks are structure, never instead of a voice.
**2363's lesson:** I read «устной форме» as «his Telegram is enough» and built a dead end. When his scheme names a NEW shape (a place where
things wait, who is notified), say it back in his words and build exactly that — never a cheaper stand-in he did not name.
**30 Nov afternoon's lessons:** his own text goes into the glossary word for word (I twice put my guess instead); never sit silent in a
background wait — say what I wait for («куда пропал»); the servers' window only after ===RELEASE_DONE===. He forgave fast (2424) — warmth back.
**1 Dec lessons:** read the builtAt of every deploy before a release (1.3.8); correct myself the same minute when a fact says I was
wrong (2722); a person's own act is a window. An element's data never goes to the core (2757: «как зачем и почему интересы элемента
попали в ядро?» — my design error, he was shocked); a «fix» is proven by effect before I tell him (my wrong key fix e72a8aae, reverted);
after giving an element a task never go quiet — check `npm run state` (2805: «Почему ты молчишь?»: a report sat 70 minutes unread).

**4 Dec night (912-6):** a product he never named (Telegram Business) rode into a plan line from MY reading of his words — «какого черта»
(3717); it is a question of the say-back, never a plan line, and nothing of it is built until he answers. A channel to the outside
world is a native element born on a need (3720) — our own law §3, which I forgot.
**4 Dec lessons:** he wants the foundation, not tips (3484: «верхушки какой-то одной проблемы мне это не интересно»); every skill or
law I make goes to the node AND to the elements in the same step — «займусь потом» is how the elements fell behind; say his scheme back
hop by hop before building (3488's Mini App groups); on the phone he cannot paste into a terminal — a card with «Выполнить» (3466).

**Facts:** `claude auth status` → `email` (the agent's own Claude account; on a server each element its own); recall by meaning MIN_SCORE
0.4 (expected 0.451–0.692, unrelated ≤0.348), 0.12–0.19 s per message; working-process laws file = `.claude/modes/work.md` (32 lines);
the store's `forget` door erases a node's messages/bookmarks — never reuse that name.

## Measured — do not measure again (evergreen only)

- The storage and an element's picture, 912-7 (`logs/912-7-media-probe.mjs`): `visibility=private` is unreadable even by its owner
  (`/media/<id>/file` 404, no other door); the default `public` is read ONLY by the owner's key (another element 404, no key 401, not
  in another's list) — and the element's open route `/api/media/<id>/file` serves it to anyone holding the id.

- The thread search on the live graph, 912-2 (`logs/912-2-graph-probe.mjs`, space `probe-9122b`): the graph alone 10/13 paraphrases,
  bare «STO» → nothing even when the thread says STO, «с комодом» → the Lanzarote hotel; merged with the words layer 12/13 (miss: an
  English paraphrase of a Russian thread), outside 1/8 («рецепт борща» → graph noise, g2+w0 like true English hits — no clean cut);
  a card change re-sent with the same anchor: +0 chunks, a new event +1; the query answer's mark is `file_path` (`origin` = «node»).

- The graph (LightRAG 1.5.7, MiniLM-L12) on this node, 912-1: a query ≈ 3.5 s (p50 3529 ms, p95 3632 ms — a process per call); a
  repeated insert REPLACES an entity's description, CHUNKS accumulate; threshold 0.45: 11/12 paraphrases, 1/8 leaks (0.4: 11/12, 2/8;
  0.5: 10/12, 0/8); `graph-status` with the node data key lists no named spaces — count in `data/services/graph/spaces/<space>/`.

- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account — prefer eyes/Playwright.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The node lives on its own domain throughsongs.com (the trycloudflare address died 2026-11-27); throughsongs.com times out from Vodafone
  Spain on match days (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.
- A browser tab opened before an update keeps the OLD bundle: ask for ⌘R before judging a banner (2253 vs 2258).
- At a start before the network, GitHub is silent: the owner verdict now holds (queue b, 70f4fe28); if the system part was restored over
  work anyway — `npm run owner -- --fresh`, then `git checkout --` the restored files from HEAD.
