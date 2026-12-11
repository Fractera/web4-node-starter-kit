# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-11 13:13 UTC — written at 62 % of the window, by me for myself)

**Bot:** @Fractera_build_mc47x_bot, chat_id 9296863226. The node runs on Roma's admin@fractera.ai account. Conversation 8ceec8bd-….

**NOW (13:40 UTC) — step 949, fractera.ai's report on «Личный штаб» (aq1he), Telegram 498 (file in data/services/build/channel/telegram/inbox/):**
- 949-1 DONE, 8c85a89e: a conversation the person started never takes the birth's first-session mark (mount.cjs; test
  first-session-person, negative control; in prebuild). It touches lib/ → the 1.3.38 no-build card 6d6d84be would refuse → dropped; a card
  asked Roma's yes for a core build (card ad998bbe) — answer still open.
- 949-2 CODED (not committed until prebuild green, logs/949-prebuild.log): Roma 504 — «зачем я буду что-то переправлять на сервер? После
  того как ты сделаешь исправление я удалю элементы повторю из цикла заново. Ты также проверил … нативного стартового шаблона» → no server
  facts; cause found in code: the factory connects the bot before its person opened the chat, Telegram refuses a per-chat button for an
  unknown chat (measured: «user not found»), the refusal was swallowed, and the channel-start refresh runs only on `/start <nonce>` (a
  factory bot never has it). Fix: tg-menu `ensureElement` + record `okChats`; called by the node's reader on an admitted person's message
  (kit telegram.cjs, rolled to all 14 groups by agent-kit:update) and by an element's «done» (mount.cjs); the factory logs its answer.
  Test menu-first-chat (13). Natives born on the node are kind user → the factory serves them too → same fix; first-session fix is core,
  template-agnostic. RELEASE.json 1.3.38 got a 4th line. NEXT: prebuild green → commit → card for the core build (Roma's yes) → build →
  `bash logs/947-release-1338.sh --check` → run card → Roma deletes the test elements and repeats the cycle on fractera.ai.
- 13:30 Roma 506: TZ from aq1he «витрина навыков дизайна, до 5 звёздочек» (inbox file 1796995692268-AgADuCEAAvom4VA.md); my say-back and
  picks sent (msg 507: skills.sh page, his order skills→brief, per element, install at launch, cap 5 in the door, one tool, mock first).
  Roma 508: «перед следующим обновлением … проработали возможность работать с дизайном внутри нашего мини приложения … только стартового
  кастомного шаблона … прислал скриншоты экраны прежде чем запускать разработку». → build card ad998bbe DROPPED (one build for all later);
  card 9ff254b4 (prototypes: all at once / one by one, my pick «б») is now shown. NEXT: 390-px mocks of the Mini App design screens from
  the template's real tg markup (workshop fractera-custom-item-starter, tg/_components tg-row etc.; earlier mocks logs/944-mocks) → send
  to Roma → only after his yes: code (template + core door), then ONE build, then 1.3.38 with 949 + design.
- 949-2 committed 77de3566 (prebuild RC=0). 13:42 step 950 (design in the custom template's Mini App): Roma 512 — «Дизайн» is a row of
  «Строительство», the design screens open from it. Six 390-px mocks from root's real /tg markup (logs/950-mocks: mk.py, serve.cjs proxy
  on 127.0.0.1:28950, S1…S6.png) sent (msgs 517–523): row Дизайн · hub (skills N/5 → brief → prototypes → approved) · skills list (star
  left, «Сайт» right, lazy 10, bar N/5 + toast) · 5/5 max toast · prototypes one by one (variant б) · one prototype (phone/computer,
  «Поправить», «Утвердить»). Card 511fdbc0 asks «строить так?»; card 9ff254b4 dropped (folded in). NEXT on his yes: plan 950 with
  substeps (template workshop: menu row + 4 screens + core door for paged skills and the 5-cap) → agree → code → ONE core build → 1.3.38.
- 13:55 Roma's answer on 511fdbc0: screens approved, but first a research «где архитектурно в app … агент должен как рыба в воде … дерево
  маршрутов … навык дерева … README … папка доступна архитектору или администратору элемента?». Sent logs/950-mocks/950-research-ru.md
  (msgs 527–528): prototypes already live in template `prototypes/_pages/<id>/`; new `tg/_pages/design/{skills,prototypes}` + README,
  widget `widget-dynamic-tg-design`, virtual `/tg/design/prototypes/<id>`, door `tg/api/design` → core `/api/node/my-design` (+ element-doors
  for the wall), 5-cap in the core door (also the desktop door); HOLE: `prototypes/layout.tsx` ROLES ["architect"] only → widen to
  PROTECTED_GROUP_ROLES.admin + proxy ELEMENT_ADMIN_BRANCHES; menu.json build item `rows` replaces hard-coded UNDER_BUILD and clears
  check:tg-menu's warning on github/deploy/keys (a failure from the next tag). Skills to update: telegram-mini-app §3d, use-element-tree,
  use-design, prototypes README. Card 0b8f0087 asks «согласен — пишу план шага?». NEXT on yes: plan 950 (English, new-steps) with substeps.
- 14:00 Roma 530 (design is not only the element's own face: designs of the own page AND of projects — a textbook, a page to order;
  5 skills is per run, not for life; the design tool must serve Projects; «если пользователи задают вопросы связанные с дизайном его
  отрисовать в соответствующую вкладку») + 531 («почему во вкладку Telegram? … плюсы и минусы … tg, основной проект или своя вкладка
  прототипа дизайна?»). Card 0b8f0087 DROPPED (structure reopened; while he talks a design over — no card). Sent
  logs/950-mocks/950-home-ru.md (my pick: own branch `design/` grown from `prototypes/`, Mini App keeps one nav row; two routes
  `design/site` = code+pin+build, `design/projects` = data artifacts of a project file (HTML prototype + package), one tool with a run
  target; ≤5 skills per run, unlimited runs, «чемпион и претенденты»; chat = remote, tab = canvas; admin/design brief+tokens move into
  design/site; core tab becomes a frame onto the element's studio later). Asked in text: HTML + package now, PDF print layout next?
- 14:10 Roma 536 «Итак мы готовы начать разработку?» → plan written: new-steps/950/950-main.md (D1 own branch design/, D2 prototypes/
  and admin/design STAY — correction of 950-home-ru §6–7: 17 template files + every live element's own prototype folders; D3 project
  designs = artifact kind `artifact-design`; D4 ≤5 per set + champion; D5 PDF later; D7 menu `rows` also fixes Back from «Ключи»).
  Substeps 950-1 core sets+cap+my-design door → 950-2 branch+lock → 950-3 screens → 950-4 tg row+rows → 950-5 project artifacts →
  950-6 skills → 950-7 release. Card asks the plan's yes. NEXT on yes: 950-1.
- 14:01 Roma «Да» on the plan (card 41c41759). 950-1 DONE 5402646e: lib/main-agent/design-sets.mjs (sets ≤5 in the INSERT, champion,
  one open set per target, adopt the old test marks), element-design-store.ts wired, element-design-actions.ts (shared by the computer
  tab and the new door), app/api/node/my-design (element key; GET state / ?library=1 pages of 10; POST star/unstar/next/approve; file
  targets next/approve → 501 until 950-5), element-doors + my-design, computer tab 409 + words.limit. Tests design-sets 28, studio-door
  20, node-key-split 40, check:api, tsc green. Live proof DEFERRED to the build of 950-7. NEXT: 950-2 in the template workshop
  (data/workshop/fractera-custom-item-starter at v0.3.287, clean): branch design/ + lock (layout, proxy ELEMENT_ADMIN_BRANCHES +
  design, prototypes; prototypes/layout → PROTECTED_GROUP_ROLES.admin) + design/api → core my-design.
- 950-2 DONE in the template workshop b0125f1 (not pushed): branch design/ (layout admin lock + data-tg-app, page, [...slug], _data,
  _pages site/projects/skills as text placeholders, README map, CLAUDE.md, required READMEs, _widgets/index empty WIDGETS/VIRTUAL),
  door design/api/studio → core my-design (private in A2A card), proxy ELEMENT_ADMIN_BRANCHES + design, prototypes; prototypes layout,
  _data meta, shot door, pages door, page-lock → admin category; gate tg-open for design. Template prebuild green. NEXT: 950-3 screens
  (move tg/_components rows/head/group/note to components/tg/, hub, skills, set, prototype; Sonner toasts; eyes 390 both themes).
- Roma 493 verbatim: «нативный элементы я ещё не тестировал создание, кастомные элемент для архитектора я тестировал и фабрика поднялась и
  кастомный элемент для внешнего пользователя я ещё пока не тестировал».

**Done today:** 944-7 account switch proven live; 946 closed (completed-steps/946-main.md), 1.3.36 and 1.3.37 released; 947, 947-2 in 1.3.37.
**Owed:** completed-steps/947-main.md (after his eyes see a closed card lose its button on a server); summaries of 944 and 945 (plans in
new-steps/944, 945); the «Прервать и ответить» button; «busy» for walled elements; then his 453: the bot factory and the Windows install.
**Flaky test fixed twice today:** stop-line's real-hook part — now counts only market's own lines (20932aa0). If it fails again, it is timing.
**Rules learned:** never «у всех» from one road — git grep every road first; my wait guard refuses foreground waits over 60 s — background +
end the turn; Claude Code's classifier refuses my own run of a release script — always Roma's press.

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

**9 Dec (msg 31):** «Да блядь я не сказал тебе делать я с тобой разговариваю» — while he talks a design over, NO card «беру в работу?» and
no plan to approve: discuss, give my leaning, one question; a card only when he asks for a decision.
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

**16:50 release 1.3.33 prepared** (Roma 85: «какие задачи … донесли на GitHub чтобы сервера могли обновиться»): 133 commits since 1.3.32
(927–938). RELEASE.json 1.3.33 committed (check:release OK). Script logs/934-release-1333.sh — `--check` passes every check except the
expected one: the running build 26e98a5f lacks the notices fix + package.json → a core build first. Card b18a4b88 asks Roma's yes for
the build. Then: build (detached, skill before-a-build / core-build-return) → `--check` green → a run card «Выполнить» for the script →
Roma updates fractera.ai and aifa.dev. Tonight: his clean Windows repeat.
**16:52 core build started on Roma's yes (card b18a4b88 «Выполнить»)**, detached: `node scripts/spawn-free.mjs scripts/serve.mjs rebuild`.
WHEN I COME BACK: `npm run serve:status`; /api/health commit must be HEAD (the notices fix + check:ps1); prove the battery fix by effect
(a grouped notice: add two battery notices in a temp root → one open — or the Pult); then `bash logs/934-release-1333.sh --check` → green →
a run card «Выполнить» for `bash logs/934-release-1333.sh` (npm run ask-person -- --run? pattern of logs/938-*.sh cards) → after
===RELEASE_DONE=== tell Roma the servers can update (fractera.ai, aifa.dev). The 50 stale battery cards here: one «Понятно» closes all.
**16:58 back from the build:** core b81ff138 = HEAD, all elements online, dqtfc returned. Effect: the live Pult page serves the fix
(flushSeenLater ×2, the offline reason). `logs/934-release-1333.sh --check` → ===RELEASE_CHECK_OK===. Run card 5ba4a701 «Выполнить»
(bash logs/934-release-1333.sh) waits for Roma. After ===RELEASE_DONE===: verify Fractera main = fork main = b81ff138 on GitHub, tell
Roma the servers may update (fractera.ai, aifa.dev; memory server-window-after-release-done). Then tonight: his clean Windows repeat.
**17:10 step 939 opened** (two fractera.ai reports, Roma 93 holds 1.3.33 for them): plan in new-steps/939-…md, told Roma (msg 97).
Run card 5ba4a701 (release) stays open — the script refuses while the code differs from the build. Next: 939-1a lag module.
**17:16 step 939 coded** — 939-2 (commits up to the JSDoc fix) and 939-1 (last commit): tests report-act 4/4, element-lag 4/4, tg-app 27,
creator-channel, prebuild green. Preview screenshots (lag tile, report window) sent to Roma. Roma 98: «в работу. Потом сборка» →
core build now (detached). WHEN BACK: serve:status, /api/health = HEAD, the live Pult page has lagTile + reportBox, then
`bash logs/934-release-1333.sh --check` (RELEASE.json notes: add one line for 939? max 5 lines — fold) → the run card 5ba4a701 is still
open; if the check is green tell Roma it is ready to press. Untested live: a real lag (none on this node) and a real report send.
**17:24 back:** built 863989c0, live Pult serves lagTile + reportBox + the offline fix, 15 processes online, dqtfc returned. Notes 1.3.33
fold 939 in. `--check` green on fb9e1125. Old run card 5ba4a701 closed (named b81ff138); a new run card for the same script waits.
After ===RELEASE_DONE===: GitHub Fractera main = fork main; tell Roma: servers may update (fractera.ai first — its market/stripe tiles
appear in its Pult). Tonight: the clean Windows repeat.
**17:39 ✅ Fractera 1.3.33 RELEASED** (Roma's press, run card bdb3473b, logs/run-bdb3473b.log RUN_RC=0): Fractera main = fork main = workbench
= 3b163ce1 (checked with ls-remote). Told Roma (msg 108): update fractera.ai, then aifa.dev. Live proof of 939-1 waits: fractera.ai's
Pult must show «Обновить» tiles for market (v0.1.0→v0.1.13) and stripe (v1.3.49→v1.3.55). Tonight: Roma's clean Windows repeat
(steps in Telegram msg 79; link workbench = 3b163ce1). Backlog: a second node under another macOS user (ports machine-wide).
**19:35 step 940 coded, commit f9dcccb8** (Roma 113–114, 119/121; he waits for the update — his server work is blocked on a bot): 940-1
the bot's name/username record + «Новое имя пользователя» (web tab via the master agent kit rolled out to 13 groups, Pult bot setup,
install window), a new token drops the stale activation link, the other-bot line; 940-2 «Отменить» on every card (web + Pult,
lib/node/card-cancel.cjs, node line person-cancelled; elements queued, never woken; Claude sign-in kept). Tests 940 3/3, prebuild green.
NEXT: core build (detached) → eyes on a real element's Telegram tab (localhost) + Pult preview → RELEASE.json 1.3.34 + a release script
copied from logs/934-release-1333.sh (version 1.3.34) → run card → Roma updates his servers.
