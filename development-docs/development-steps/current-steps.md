# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-11 18:16 UTC — after the core build c2fd8919, by me for myself)

**Bot:** @Fractera_build_mc47x_bot, chat_id 9296863226 (Roma, the owner). **The subscription: the 7-day window is at 96 % (18:13, reset 14 Dec
21:00), the 5-hour one at 22 % (reset 22:40)** — the session runs on another Claude account since 17:47 (the rule was told on 29 Nov, never
again). Told Roma at 18:16. Work short: check `npm run where` before each wake of an agent; the main work first, polish never.

**NOW — 950-7 + 951, the release 1.3.38** (plans new-steps/950/950-main.md §950-7, new-steps/951/951-main.md; Roma's words verbatim in
new-steps/951/951-roma-words.md; the shape approved in 608, «Домен» in 628 «Отлично»).
- DONE: custom v0.3.289 on GitHub (= 1b2cb0c), pinned, core c2fd8919 = HEAD built and live, workbench = it; card 3dbd1286 closed. In the
  build: the design studio's core (950), the door `/api/node/my-domain`, my-keys and my-build let through a server's gate (a defect of
  927/929 read in the code, not measured on a server). The studio proven live on root (v0.3.288): stars, the cap, locks.
- **18:15 `offer custom root` sent** (v0.3.288 → v0.3.289, 52 paths): its «done» wakes me (supervision) → `npm run state -- root` → its prebuild
  RC=0 → `npm run close -- root` → `npm run template -- taken custom root v0.3.289` → push workbench → `node scripts/deploy-elements.mjs root` (in the
  background, ~2 min).
- THEN live on root, http://localhost:24683/ru/<screen> (the owner at this machine passes without sign-in), `npm run eyes -- … --width 390 --height 844
  --telegram` with `--dark` AND `--light`: tg, tg/build, tg/domain (root must say why it has no name), tg/settings, tg/settings?soon=glasses,
  tg/apps-telegram. DARK WAS NEVER SEEN for 951. Two or three pictures to Roma in ONE message.
- THEN `bash logs/951-release-1338.sh --check` → green → ONE run card «Выполнить» `bash logs/951-release-1338.sh` (commit nothing to the core while
  it waits) → after ===RELEASE_DONE=== tell Roma: fractera.ai (he deletes the test elements, repeats the «Личный штаб» cycle), then aifa.dev.
- Owed, after that: dqtfc («Рома 2») takes v0.3.289 the same way; the rename FOR REAL on it (ask Roma the name; its agent asleep): the new
  address answers, the old does not, the bot's button follows — promised to him in 629. On a server: an own domain attached, «Ключи»,
  «GitHub», «Развёртывание» open. 950's filled prototype screens and 950-6's behaviour run — a model's work, the price to Roma first, not
  while the week stands at 96 %. «Назад» in the real Telegram — Roma's phone.
- Facts: `lib/tg-apps.mjs` `placeOf` moves a kind of apps home with its first app (apps cannot be made yet); «Добавить» and gadgets open
  `?soon=<id>`; Roma writes the «Скоро» texts further himself (592). Proof with a stub core — logs/951-proof/{core,click}.mjs (dev 25611,
  stub 25612, env NODE_DOMAIN_FILE / SETTINGS_SECRET=stub-key); mocks over live markup — Playwright page.evaluate, then a screenshot.
  Bash here: a foreground wait is refused by the node — run_in_background and end the turn.
- No open cards of mine.

**Clues paid for today:** a substep closes on the core's WHOLE prebuild, never the guards it touched (950-8 found it red since morning: `check:steps` wants «Surfaces seen:» with logs/eyes/*.png in a summary naming a .tsx; the words guard refuses «block» for a code fence; template `check:skill-process` — a description ≤ 440, the design pass's list ≤ 28 000). The workshop's live proof: NODE_DOMAIN_FILE=<dir>/data/x.json with <dir>/logs/runtime.json {port} points its door at a stub; APP_DB_PATH and SERVICE_DATA_DIR keep the tree and pictures in the scratchpad. the template's Button is Base UI — no `asChild`; a link as a button = `buttonVariants(...)` on `<Link>`/`<a>`.
Raw `<button>` is refused (check:shadcn-parts) → `Button`; a bare `<header>` is refused (raw-page-header). A new branch door must be in
`private` of OWN-SERVICE-PROPS/A2A-CARD.json; app/api/pages/pages.test.mjs has its own branch table; `npm run build:parts-map` after a
new layout or part. Long runs (prebuild, tsc, eyes loops) — always background, never a foreground wait over 60 s. Before a core build:
ask «Ухожу на сборку, 10–20 минут — можно?» and wait.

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
