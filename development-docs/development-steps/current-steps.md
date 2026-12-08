# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-07 ~23:10 Canary — written at 47 % of the window; 1.3.32 out, 925 closed, 927 next)

**Where I stand.** Today shipped: **1.3.32** (Fractera main = fork main = 3067f6bd; custom v0.3.280: 922-1 apex canonical + 923 the
starter-page letter; memory v2.2.59; 924 A2A closed at the edge — tunnel twin «^/+api/+a2a → 404» applied here 20:00, 17 names, proven
from the internet; refused anonymous A2A never relayed, ≤6 relays/min per bot), then **925** (native v0.1.101 + Exa v0.1.4 on GitHub,
native pinned b5f68a2: a native's public page = no header, no sign-in, only the Fractera mark; store standard v1.7 «Просмотр» in a new
tab; note for fractera.ai sent to Roma to forward). Roma does NOT want a server update for every small change (4477) — they ride the next
release. Commits after 1.3.32 are on `workbench` only (pins b5f68a2, standard v1.7, state).
**NOW: 927** (plan `new-steps/927/927-main.md`). Core BUILT 23:34 and PROVEN (my-keys 401 vs 404 before; native page has `tg-element-keys`;
elementKeys on root/memory/market/a7v66 → OPENAI_API_KEY core:true; undeclared / DATA_SECRET → not-declared). Roma pressed the run card
00:03: custom v0.3.281 (tag 04fa7d65) and native v0.1.102 on GitHub, RC=0. Pins 3bd4600a, 05f7696b, pushed main:workbench. Rollout
left root and dqtfc alone (both ahead of their pins). root's offer = 687 paths from the retired root-starter — NOT now (a big task of
its own). dqtfc («Рома 2», the test bench) OFFERED v0.3.267 → v0.3.281 at ~00:06: its agent merges, prebuild, commit, reply-core.
dqtfc took it: 2098e94, prebuild RC=0, no conflicts; taken recorded 6ecc56e (pushed workbench); deployed 00:07 (builtAt 00:06:33).
EYES `http://localhost:24692/ru/tg/keys` (logs/eyes/2026-12-08T00-07-52-249Z.png): OPENAI_API_KEY «работает ключ узла» + «Ввести», no console
errors — the second plane (the element's own door → the core's my-keys with its real element key). Defects: the key's help is English
(the `.env.example` comment) — a small follow-up; check:tree's stale `sort-tabs.client.tsx` in the template's start tree (pre-existing).
Roma 00:11 (Telegram 4511), verbatim: «Это просто ужас проблема дизайна которая не заслуживает никаких оправданий … На первой картинке ты можешь
видеть как все скомкано и наехала друг на друга позор это даже не то слово. А на второй картинкеу меня не работает кнопка вернуться назад».
My error: eyes only at 1440, never at a phone width. Reproduced at 390 (logs/eyes/2026-12-08T00-13-46-742Z.png). His 2nd screenshot PROVES
927-6's road: the form opened from «Рома 2»'s Mini App, named the element, refused «осос» (bad-format). Fixes: custom workshop 56faf42
(name wraps at underscores, state under it, only «Ввести» on the right, OPENAI_API_KEY's purpose in ru), dry v0.3.282 GREEN; core 9a8dac2c
(the form answers Telegram's back_button_pressed). **928** (Roma 4516: «кнопку влево … не работает … проверь все вкладки назад на всех вкладках»; plan new-steps/928-…): cause — Telegram keeps
the back button across a whole-page navigation; pages with no listener. Core 7d7ac577 (`lib/node/tg-app/back.cjs` in the key form and the
Claude sign-in page, a native's first page hides it; test:tg-back 9/9 in prebuild, negative control); custom workshop c4d49b1
(`app/[lang]/_components/tg-back-anywhere.client.tsx` in the language layout: inside Telegram and outside /tg — back or the Mini App's home;
restores /tg bridge receivers). Custom prebuild GREEN at c4d49b1.
**929** (Roma 4517, 4539; mocks APPROVED 00:46 card b9a43714: «Наконец-то ты сделал красиво как я ожидал. Строй именно так»). Roma
00:58 (4550): «прежде чем я соглашусь на сборку попрошу тебя перепроверить все в режиме максимальных усилий». RE-CHECK DONE ~01:20, found
and fixed: (1) «Ввести» left an orange card in the panel and woke the element's agent on save → QUIET requests (`asks.cards`, every list,
no wake, «Назад» drops it via `window.tgBeforeBack` + secret-entry `cancel`); (2) after «Сохранить» the form closed the whole Mini App → goes
back; (3) «ключ узла» was untrue (the template's translations read only the element's own key) → the state is the element's file; (4) the
native «Ключи» had a button and descriptions → chevron rows (mock logs/eyes/2026-12-08T01-04-20-185Z.png); (5) cache-restored pages kept a
stale state → pageshow re-read; (6) «на сайте с» showed the COMMIT time → the build's (stamp); (7) uncommitted edits were invisible → counted;
(8) a press could be pressed twice into «already running» → 20 s watch; (9) GitHub connect never refreshed → polls; (10) refusals were codes
→ words; (11) the Pult said «Ключ OpenAI узла» for an element's key, the panel showed an id → names; (12) the back island would take the
bridge's «Назад» on a one-language site → MINI_APP regex 10/10; (13) Build rows still said «скажите в чате». Commits: core 726d4f8f,
b01fc540, 528d442f; custom 5ebd859, 6a2c726, 36aa582. Proofs: tests tg-back 10/10, person-asks 39/39 (negative controls); the REAL key form
rendered from its route for a quiet request (script parses, back + drop hook, names «Рома 2») and dropped; elementBuildState on dqtfc
(deployedAt 00:35:49 = the build). Prebuilds core + custom GREEN. NEXT: Roma's press on card 129abeef (`logs/929-release-custom-0283-and-
core-build.sh`, unchanged → valid) → pin v0.3.283 → offer dqtfc → deploy → eyes 390 of /tg/keys, /tg/github, /tg/deploy → Roma. Then a NEW
root card (the old 0896b53a dropped: the script now also moves root's GitHub link aside — none exists today).
**927 redesign** (Roma 4537: «вместо компактной … карточки … кнопку ввести … стрелочку вправо … нельзя мне сначала показать скриншот»):
custom workshop 7e2ff27 — one TgRow per key (tile, name, short state, chevron; the row opens the form); mock shown 4538; NOT released.
**930** (Roma 4533): run card 0896b53a waits (`bash logs/930-root-reborn-from-custom.sh`: old root → data/backups, root born from v0.3.282).
LESSON (all three today): a screen goes to Roma as a SCREENSHOT at 390 px BEFORE any release — mock from the real markup when the code
cannot run yet.
**Then queue:** 926 (the farewell written at 80 % weekly by the agent into its file, sent by a script at the weekly hit; limit-resume waits
for the later reset — shape said back, Roma's general «делай»), the node's GitHub token 403 on Fractera repos (every template release now
needs Roma's press with `TEMPLATE_GITHUB_TOKEN="$(gh auth token)"` inside a `logs/*.sh` run card — the classifier refuses me using his
key; the ssh key here is aifa-agi's — pushes to Fractera go over https), the keyed a2a probe (deferred: every passing call relays to his
Telegram), born natives cck60/k9u76 not offered v0.1.101, the stores' old a2a doors (BACKLOG).
**Roma's words today (verbatim):** 4430 «в Telegram начинает сыпаться сотни подобных сообщений. Меня щас заблокируют» (my own probe — I
apologised; 924 fixed it); 4432 «просто пока блокирую доступ и всё молча потом вернёмся»; 4456 «Ты меня просто завалил карточками … удалил
все и передавал мне задания в точности по одному» (memory one-card-one-task — always `ask-person -- list` first, at most ONE open card);
4477 «нету желания каждое маленькое обновление запускать отдельно сборкой сервера»; 4487 «Твой выбор твое решение твое ответственность».
**Clues:** a run card = `npm run ask-person -- "<what>" --run "bash logs/<file>.sh" [--check tag:<kind>:<v>]`; its log `logs/run-<id>.log`;
a failed run card cannot be re-run — `done` it and make a new one. A local tag left by a 403 run blocks the next release: check
`git ls-remote --tags` and delete only an unpushed local tag. Native workshop dev for eyes: `npx next dev -p 25602` in
data/workshop/fractera-native-item-starter, stop with `lsof -tiTCP:25602`. Element deploy: `POST localhost:24680/api/node/deploy {ids}`,
result in `logs/deploy-history.jsonl`, reason in `logs/deploy-<id>.log`.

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
