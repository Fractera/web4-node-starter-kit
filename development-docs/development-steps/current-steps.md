# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-06 ~13:55 Canary — written at 58 % of the window, before the 918 build)

**Where I stand.** Fractera 1.3.25 is the release on GitHub (da41856b; custom v0.3.267). Since then an UNRELEASED batch: the core's commits
on `workbench` (92cc8319 account change, e1b0b9cc cards' form, 9d3b3bca voice-control 1.1.3 + the state commits), the template's on the
workshop's LOCAL main, not pushed (c74a3f7 «Рядом» second press, 9b2d948 brief media mark, 86c6842 account change, d91a296 cards' form,
bf8c5a1 voice-control 1.1.3 taken, 2ed0fe8 915-8 typewriter, a10df94 drawer without «4», **b4a875f 918-1** place reminders (table,
near.mjs, `projects near|near-list|near-off`), **46984a9 915-8b** the agent's typewriter, **e8ecd2c 918-2** the check at every point, **31cea1f 918-9** the Geo screen + home row + drawer, **642fd71 918-3** the card's
third face (tool 1.4.1 taken), **127ac85 918-4** proactivity §3). Core since 1.3.25: + **33717ba1** thread-timeline 1.4.1, **1fbff77b**
the proactivity source. ALL 918 CODE IS DONE — left: 918-6 (prebuilds → Roma's word → release → servers → live proof on dqtfc). Release = both + 918 + 915-8 with Roma's word.
Plan file: `new-steps/918-reminders-by-place-that-never-expire.md` (substeps 0 and 8 done; 5 done = the second-press fix).
**Proven today on dqtfc «Рома 2»** (template v0.3.267 taken by its agent, 34911c3, deployed): a step's video plays, «Отметить место»,
«Рядом» 370 m / 1 053 km, «Не напоминать» — screenshots sent (Telegram 4091). Its test matter mxbs28m437d46eec is quiet.
**Roma's words of this session (verbatim, keep):**
- card 7e76764f (11:31 UTC): «А что ты уже собрал? Уже все на гит? … если ты ошибаешься я потеряю час времени это очень много для меня
  сегодня» → answered; the card now says «можно обновлять» (servers still 1.3.23 — his hands, the phone path is new).
- 4088: my stages 1+2 «просто твоё мнение»; his scheme: the server alone, a point only while the Mini App is open («сам виноват»), the
  catch-up at every opening, 150 m, no model = free; battery and 20 geofences unacceptable → no live location, no native «Места».
- 4098/4100 «сменить аккаунт» (done), 4102 «каждая подобное уведомление это стандартная форма … нативных и кастомных» (done).
- 4103 «Geo»: a section like Cron, «провалимся внутрь … малый средний большой и огромный радиус»; the mock (Telegram 4106–4110,
  logs/eyes/918-geo-mock-*.png, `logs/918-geo-mock.mjs`) → **4113: «Я полностью поддерживаю»** (card 2295b7ad closed); same message:
  the drawer's «4» removed (done); a cached total of projects only if it costs nothing (not done — said why).
- 4112: the first screen's lead (915-8) → 4123 (13:01 UTC): «шрифт … похожий на код … пишет не человек а именно компьютер или агент …
  текст изначально появился бледно серый почти не читаемый … набор текста просто позволяет эти буквам проявиться на том же самом месте …
  на мобильной версии четыре строки это хорошо но принцип тот же самый. Увеличить … на 30% размер шрифта в описании на широком экране»;
  4124: «горизонтальную палочку нижней подчёркивания … больше на 20% чем шрифт текста» → 915-8b done (46984a9), videos sent 4126–4128,
  **card d697dc19 re-asked (again) — waits**. Proof script: `logs/915-8-typewriter-proof.mjs <url> <w> <h> <s> <out>`.
**Next action — the 918 build, in the workshop (stand `next dev -p 25601` running; stop: pkill -f "next dev -p 25601"):**
(1) 918-1 DONE b4a875f: note (outlives done/cancelled) · plan = the matter's next contact by place (placeNext in next.mjs drops the
unfired time entry; keepTimes skips a file with an armed plan; moveNext/next --at/--clear/done/cancelled end it; quiet ends all);
`checkPoint(sql, point, send, {now, lang})` + `nearText(items, lang)` are ready for the door.
(2) 918-2 DONE e8ecd2c (tests 11/11; live: due counted, nothing written without delivery — the delivered path proven only by unit
tests until 918-6 on dqtfc). Stand data: test note mxbvfl4kbef29677 at 28.0997,-15.452 on file mxbqfng672f2a5a6 — off it at the end.
(4b) 15:02 the second build FAILED at check-steps (918-9's summary lacked «Surfaces seen» with logs/eyes/*.png) — fixed; the core's
whole prebuild RC=0 BEFORE the third build (~15:15). LESSON: run the core's prebuild before every serve:rebuild.
(4a) 14:57 the first build FAILED at TOOLS_PROTOCOL (pin still v0.3.267) — my order error; the previous build back, dqtfc returned.
Then: custom v0.3.268 RELEASED on GitHub (127ac85), pinned in the core 01ac1ea2, tools protocol 16/16. The second build starts ~15:05
detached. ON RETURN: serve:status, `bash logs/918-release-1326.sh` (steps 1–2 see the tag and the pin done and skip), servers card.
(4) Roma's yes came (Telegram 4139, 14:53 UTC: «Запускай сборку»; card 1ed8f74c still open — only he closes it). The core build
started ~14:56 UTC detached (`node scripts/spawn-free.mjs scripts/serve.mjs rebuild`). ON RETURN: `npm run serve:status`, then
`bash logs/918-release-1326.sh` (its --check must pass first: the build running here = HEAD), then the servers card after
===RELEASE_DONE===, then the live proof on dqtfc. Restart the workshop stand if needed (`npx next dev -p 25601`, log in scratchpad).
(4-old) waiting for Roma's yes on the build card. Done: the template prebuild RC=0 (tree clean); the core prebuild stops only at
TOOLS_PROTOCOL (the pin is still v0.3.267: thread-timeline 1.3.1, voice-control 1.1.1 — the release's pin fixes it, the script runs the
core prebuild after the pin); RELEASE.json 1.3.26 committed (check:release OK); `logs/918-release-1326.sh --check` passes everything
but «the code differs from the build running here (50f05386) — build the core first». On his yes: `npm run serve:rebuild` (skill
core-build-return), then `bash logs/918-release-1326.sh` (template v0.3.268 → pin → core prebuild → workbench, Fractera, fork), then the
servers card (fractera.ai, aifa.dev) only after ===RELEASE_DONE===, then the live proof on dqtfc (its agent takes v0.3.268). The stand was restarted 13:5x with its log in the scratchpad
(stand.log): a dev stand keeps an old module after a take — restart it before judging words (measured on 918-3).
(3) 918-9 the Geo screen DONE 31cea1f (screenshots sent to Roma; stand test reminders: mxbxzpjjbefece13, mxbxzpo95adc572d,
mxbxzpt78fe1a92d too — off them at the end). Shared parts born: tg/_components/tg-numbers.tsx, tg-pill-tabs.client.tsx,
tg-geo-hint.client.tsx; lib/projects/geo.mjs (pure). Proof scripts: logs/918-proof-near.mjs (--load, --no-access, place door bodies).
(2-old) 918-2: the check in `tg/api/place` POST (every point) + a silent point at the opening only while an armed reminder exists; the
element's bot sends the words with the file's button (lib/projects/telegram.mjs sendWithButtons); a `reminder` event in the file.
(3) The Geo screen exactly as the mock: a `geo` slug in tg/_data/menu.json (after Cron), its home row (pink tile `--tg-tile-pink`,
«N напоминаний · ближайшее в X м»), the screen with «Ты здесь», four radius tabs (TgSortTabs look) and rows; a tap opens the matter;
no «Добавить». (4) 918-3 the card's third face (core `_tools/thread-timeline` 1.4.0 → take). (5) 918-4 the skill (proactivity).
(6) Template prebuild, core prebuild, Roma's word, release; then the servers.
**Clues of today:** an interface edit in the template needs `use-primitives`, `use-shadcn`, `interface-design` loaded first (hook);
a part changed in the core → raise its version, `build:tools-map` + `build:parts-map`, the recipe cascade
(scratchpad `cascade2.py` lost on reboot: set each holder's recipe to the new version, bump the holder once against HEAD), then take
into the workshop with `planTake/doTake(update)`; restore the copy first if it was stamped (a stamped copy = «fork»). A template file
that imports a core part makes `check:widget-ids` scan that part. `logs/918-proof-*.mjs` drive the Mini App with Telegram's location
events stubbed (`--geo`), fake the core's answers (`--fake-agent`) and press cards (`logs/918-8-proof-card.mjs`). `claude auth login`
over a signed-in home starts a new sign-in and keeps the old credential until the code is accepted (measured, Claude Code 2.1.337).
The Pult's claude window closes itself when the account is fine — a deliberate change carries `sw` (openWin 3rd arg).
**LESSON of 6 Dec (4088):** a «Хорошо» in the chat after a card is NOT the card's answer — my pick stays my opinion until he answers
THAT card. And only the turn's LAST Telegram reply stays (files stay): one summary per turn.
**Still open:** dark header on the face page (asked, no answer); 915-6 archive Fractera/fractera-root-starter after both servers update.
**Roma's older words to keep:** 3960 never discuss the root template with servers; 3916 the genie image is never altered.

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
