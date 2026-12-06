# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-06 15:20 Canary — written at 57 % of the window, right after the 1.3.26 release)

**Where I stand.** **Fractera 1.3.26 RELEASED** (Fractera main = the fork's main = 967da222; custom template v0.3.268 = 127ac85, pinned
01ac1ea2; the core built and running 967da222). It carries all of 918 + 915-8b: 918-0 change Claude account, 918-1 place reminders
(table, near.mjs, `projects near|near-list|near-off`), 918-2 the check at every Mini App point, 918-3 the card's third face (timeline
1.4.1), 918-4 proactivity §3, 918-5 «Рядом» second press, 918-8 cards' standard form, 918-9 the Geo screen, 915-8b the agent's typewriter.
Summaries written: completed-steps/918-0,1,2,3,4,5,8,9.md (d96e1691); only 918-main owed, after the live proof 918-6. **916 and 917
CLOSED** (a0ba60eb: 916-main, 917-main, plans deleted).
**Waiting for Roma (cards, only he closes them):** 1176db20 servers update to 1.3.26 (fractera.ai, then aifa.dev, by the main bot «поставь
обновление Fractera»; check the version yourself after his answer); 1ed8f74c the build yes (answered in chat «Запускай сборку» 4139);
d697dc19 the first screen (he wrote «Да это идеально» 4129 in chat); 7e76764f the old 1.3.25 servers card.
**17:25 Roma started both servers' update to 1.3.26 (4162)** — check both versions when he says done. **4169** «как с точки зрения правильной поисковой оптимизации надо показать эти тексты … Я бы добавил это всё»: measured — lead and points are static HTML, the 27 phrases are client-only (aria-hidden), the face page is noindex (`awaitingDesign`); my pick (card d9ccd53d --answer): keep the face noindex (duplicates on every node), the texts as visible HTML on fractera.ai's own landing — a task for that element's agent.
**920 PLANNED — every native serves each caller on its own key** (Roma 4172, 4177 on max effort, 4180 «превращать в план?»): the plan `new-steps/920-every-native-serves-each-caller-on-its-key.md` (10 substeps; Exa terms 1.1 + 4.2(e) from exa.ai/terms: no sublicensing ⇒ an own app never on the buyer's key); **APPROVED in chat 4184** «Отличный план … перешлю тебе проблему от сервера … сделаешь коммит но пока не надо делать сборку. Сразу приступай после этого к работе над стандартом» — order: the server's problem (commit, NO build) → 920 from substep 1. Card 0fc8defa answered in chat (only he closes it). **The server's problem DONE — 56162cf2** (aifa.dev's report 4185: its agent sent Roma to the web's danger zone): a card with a danger-zone link is refused naming `--check delete:<id>` (person-asks.test 37, red control), CLAUDE.md §6 names the Telegram window, resealed; NOT built (Roma: no build). Offered for later: one «Telegram before web» guard for every act with a Pult window. **920-1 DONE** (core 69bdeb52: passport payerProblems + 22 samples; workshop native 2e0ecd3 local: README «Callers», skill serve-callers). **920-2 DONE** (workshop native 94c507d local: lib/callers paidCall/keyFor/mine + 24 samples; core 4366dbb7: ledger for/payer/costMicros in core+kit+templates, /api/node/elements `app` + `?id=`, NOT built). **920-3 DONE** (workshop native d73cb05 local: check:callers A key-one-reader · B card↔code · C no silent outside call, --spoil + 17 samples; tried on Exa → names search.mjs:109). **920-4 DONE** (core 403b6b9c: caller-vault.cjs, --for in person-secrets/door/save/words, Telegram form + Pult field; 0640 for the server ACL; NOT built). **920-5 DONE** (a797f37e: money by caller, --for). **920-6 DONE** (custom f940eaf, native 70778bc, core aa47a239: ask-person --for + test, secret-form row). **NOW: 920-7 Exa onto the standard** — the starter Fractera/fractera-exa-search-starter (workshop v0.1.2, born from the native template v0.1.91; the live element a7v66 «Веб-поиск Exa» own code ea21d53, registry v0.0.1): take the native template's new files (lib/callers, check-callers, serve-callers, README «Callers», the ledger, ask-person), its card integration (payer caller, fallback owner-for-project, keys dashboard.exa.ai), search/keep/history through paidCall/tagged/mine, the memory digest per caller (measure the memory starter's scoping first); then a new starter version and how a7v66 takes it → **920-7** Exa onto the standard.
**Roma's words this session (verbatim):** 4123 «шрифт … похожий на код … текст изначально появился бледно серый почти не читаемый … набор
текста просто позволяет эти буквам проявиться на том же самом месте … Увеличить … на 30% размер шрифта в описании на широком экране»;
4124 «горизонтальную палочку нижней подчёркивания … больше на 20% чем шрифт текста»; 4129 «Да это идеально»; 4132 «Нет всё-таки
продолжай сейчас»; 4139 «Запускай сборку».
**Next action, in order:** (1) DONE — three-os GREEN on Windows and Ubuntu (run 47671318446, check branch `new-step-919-windows-ci`), red since 1.3.24 after the last green 2026-12-01: three causes, all path spelling on Windows — root-birth's origin name 9483e6c7, two tool tests' bare «c:» imports 5a4d517f, check-env-writers' «scripts\…» a74b4b9a. They ride in the NEXT release (Fractera main untouched). (2) After Roma's servers answer: check both servers' version.
(3) The live proof 918-6 on dqtfc «Рома 2» with Roma: its agent takes v0.3.268 (template update) and deploys; Roma marks a place in a
matter, opens the Mini App there → the bot's message with the button; and «жаль, не успел …» in its bot → the agent sets a plan
(`near … --kind plan`). (4) Close 918: 918-main, delete its plan file in the same commit.
**Clues of today:** a core build runs the core's whole prebuild — run `npm run prebuild` BEFORE every serve:rebuild (two builds died:
TOOLS_PROTOCOL wants the template released+pinned first; check-steps wants «Surfaces seen: logs/eyes/<…>.png» on the SAME line of a
summary that names .tsx files). Release order when a tool changed: template release → pin → core prebuild → core build →
`logs/918-release-1326.sh`-style script. A take into a workshop: run its build:tools-map and build:parts-map first (else a false «fork»),
a changed tool body needs a new version; a dev stand keeps an old module after a take — restart it (`npx next dev -p 25601` in the
workshop; the stand is NOT running now). Proof scripts: logs/918-proof-near.mjs (`--load`, `--no-access`, `#tgWebAppVersion=8.0` in the
URL for location), logs/915-8-typewriter-proof.mjs. Closing a person's card myself is refused by the classifier — only Roma closes it.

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
