# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-11 16:19 UTC — 950-7 under way, by me for myself)

**Bot:** @Fractera_build_mc47x_bot, chat_id 9296863226 (Roma, the owner; his node runs on admin@fractera.ai).

**NOW — 950-7, the release of the design studio** (plan new-steps/950/950-main.md §950-7: its case matrix and checklist, marked).
Roma's words for 950: 506, 508, 530, 531, 536 → «Да» (card 41c41759); card 2eec9ecd «Утверждаю» (the two file screens). DONE 950-1 … 950-6,
950-8 (summaries completed-steps/950-*.md); template workshop main 0911b77 (b0125f1 … d459420, 0911b77).
- DONE 16:12–16:19: the template's dry release v0.3.288 green (29 tests again 3 days ahead); skill classes strict OK. The node's token gets
  403 on Fractera's template repository (as in 938–945) → `scripts/template.mjs` proves the right BEFORE the prebuild and the tag, a
  refused push takes back a tag GitHub never got (fb735770; the leftover local tag dd6483e deleted, never published). RELEASE.json 1.3.38
  has the studio's 5th line; `logs/950-7-release-1338.sh` = the 947 script with custom v0.3.288. Core prebuild green on fb735770.
- WAITS (16:19; Roma 560 «Это финальная сборка?» → 561: the one core build of 950; a second only if a live check finds a defect in the core's half): Roma's run card **23febaeb** «Выполнить» = `bash logs/950-7-release-custom-and-core-build.sh` — v0.3.288 with his gh key, the pin, the
  workbench push, the core build detached (the press is his yes to the build).
- **16:28 BACK from the build:** core b326077f = HEAD (the pin), release 1.3.38 in /api/health, every element online (cache, stripe off
  as before); v0.3.288^{} on GitHub = 0911b77; workbench = b326077f; run card 23febaeb closed (RUN_RC=0). 16:29 `offer custom root`
  (v0.3.283 → v0.3.288, 136 paths) — its agent merges; dqtfc waits (the 5-hour window 85 % at 16:28, reset 20:10). Roma 562 asked about
  «a few empty screens» in the Mini App's design; my 563: template screens → v0.3.289 after mocks at 390; asked where — no answer yet.
- **WHEN I COME BACK from the build** (the node's line):
  1. `npm run serve:status`; /api/health commit = HEAD (the pin commit); `logs/run-<card>.log` — `===PUSH_LATER===` → `git push origin
     main:workbench`; `git ls-remote …custom-item-starter.git 'refs/tags/v0.3.288^{}'` = 0911b77….
  2. root first («Личный штаб»): `npm run template -- offer custom root --dry` → read → without `--dry` (its agent merges, `reply-core`)
     → `npm run template -- taken custom root v0.3.288` → push the core → `POST /api/node/deploy {ids:["root"]}` → live. Then dqtfc («Рома
     2») the same. One at a time: the node's 5-hour window was 76 % at 16:13 (reset 20:10) — check `npm run where` before each.
  3. The live checks owed (plan: 950-1, 950-3, 950-4, 950-5, 950-8 lines «after 950-7») on root; S1–S6 + the two file screens at 390 in
     both themes → ONE message to Roma with the screenshots; 950-6's behaviour run only after naming its price.
  4. `bash logs/950-7-release-1338.sh --check` → green → a run card «Выполнить» → after ===RELEASE_DONE=== tell Roma: fractera.ai (deletes
     the test elements, repeats the «Личный штаб» cycle), then aifa.dev (memory server-window-after-release-done).
- **16:35 root live** (plan §950-7 marked): stars, the 5-cap with Roma's toast, locks — proven; dqtfc after 20:10 (5-hour window 96 % at 16:44).
- **NEW SHAPE from Roma (Telegram 562, 578, 580) — the element's Mini App, template v0.3.289:** 580 verbatim core: «вкладка элемент по сути
  вообще не нужна … место вкладки элемент нужно сделать вкладку например пользователя … CONFIG … перенести на вкладку строительство …
  Telegram … вынести в отдельную группу Telegram боты … Сайт или приложения: Telegram мини приложения – заглушка, iOS – заглушка, Android –
  заглушка … Гаджеты: Умные очки, Наушники, Телефон – заглушки … Telegram боты — раскрывашка, единственный бот … Пользователи … в левом
  ящике. Представь мне два дизайна экранов». My mocks (583): logs/eyes/950-9-mock-drawer.png, 950-9-mock-build.png (scratchpad mock/*.js
  on root's live markup); asked «Так строим?». Also open: the home's «Нативные элементы» block — remove or rows that open (my 579).
  Nothing built until his yes; then a plan (step 951?) → template v0.3.289 (with the tree snapshot fix 45e6043) → release 1.3.38.
- **17:00 CONFIRMED SHAPE (my say-back 590, Roma 591 «Да, архитектуру построим сразу правильно включая кнопку добавить. Нажать на кнопку
  добавить может выводить стандартные интерфейс с текстом скоро»):** drawer = home 1:1, in order: (1) «Ваш сайт • Приложение» — ONE, fold:
  «Открыть сайт», «Строительство» (quiz, reverse, design, site settings = CONFIG moved here from «Элемент», GitHub, deploy); (2)
  «Telegram-приложения» — MANY (a shop, a booking…), fold: the list + «Добавить»; one app → its screen: «Открыть в Telegram» + its OWN
  «Строительство» (same spirit as the site's); (3) «Android», (4) «iOS» — the same (list + «Добавить», each app: open + its building);
  (5) «Проекты» with Cron, Geo; «Гаджеты» (очки, наушники, телефон — stubs); «Telegram-боты» (fold, one bot); «Пользователи»;
  «Настройки». «Элемент» gone; the home's «Нативные элементы» removed (my proposal 579/588, not objected). «Добавить» → the standard
  screen «скоро». NEXT: mocks at 390 of home + drawer + «Telegram-приложения» opened + «Добавить» (scratchpad mock/*.js, root's live markup)
  → his yes → a plan (step 951) → template v0.3.289 (+ tree snapshot 45e6043) → offer root/dqtfc → release 1.3.38. The node's 5-hour
  window hit 100 % at 17:00 (reset 20:10) — I may be cut off; resume from here.
- **17:25 SHAPE v3 after Roma 597/602 (verbatim: new-steps/951/951-roma-words.md):** home = drawer: «Ваш сайт • Приложение» ONE row → a
  screen with two blocks («Открыть сайт»; «Строительство»: quiz, reverse, design, site settings, GitHub, deploy) → «Проекты», Cron, Geo →
  «Telegram-боты» → «Пользователи», «Настройки». Settings get two groups: «Приложения» (Telegram, Android, iOS — while a kind has no app it
  lives here; with its first app it moves to home/drawer under the site, row → «Открыть» + its «Строительство») and «Гаджеты» (очки,
  наушники, телефон-автоответчик — each opens a window «Скоро» with Roma's text; also his hint for Telegram apps). No «Добавить» on home.
  Mocks sent 603–607 (logs/eyes/950-9-mock-{home,drawer,settings,modal}.png); asked «Так строим?».
- **17:50 STEP 951 CODED** (Roma 608 «Одобряю полностью пожалуйста работу»; plan new-steps/951/951-main.md): workshop f401337, whole
  prebuild RC=0, dry release custom v0.3.289 green, real screens seen at 390 light (logs/eyes/951-*.png, sent 614–618; dark not yet).
  WAITS: Roma's run card = `bash logs/951-release-custom-0289.sh` (his gh key, the pin, the workbench push; NO core build). THEN: `offer
  custom root` → `taken` → deploy (`node scripts/deploy-elements.mjs root`, background) → live eyes light + dark, drawer, Back →
  dqtfc after 20:10 → `logs/950-7-release-1338.sh`: its custom pin check must become v0.3.289, RELEASE.json 1.3.38 names the new Mini App
  (5 lines at most — fold) → `--check` → run card. The session restarted at ~17:47 on another Claude account (the rule was told 29 Nov).
- **18:00 951-4 «ДОМЕН» asked (Roma 621–624), the run card 18b1181d WITHDRAWN** — nothing of v0.3.289 is published; one release with the domain.
  Measured in the code: rename = `POST /api/architect/items/<id>/address` (checkAddress/setAddress → moveSubdomain, repo, folder by
  element-move.mjs, the bots' buttons by tg-menu.cjs); own domain = `/api/architect/items/<id>/domain` + `/api/domain/list` (server only,
  809-1 `extraDomainsAllowed`). Both want the panel's session; an element's key has NO door → a new core door (list ELEMENT_DOORS, guard
  node-key-split) → ONE more core build (told him, I had promised none). Open risks to prove: the rename moves the folder and stops the
  element that asked; an open agent terminal refuses the move. Mocks sent (logs/eyes/951-mock-site-domain.png, 951-mock-domain.png), asked
  «Строим так?»; no code until his yes. root: no rename (it stands at the node's domain).
- **18:07 951-4 «ДОМЕН» DONE IN CODE** (Roma 628 «Отлично»): template 1b2cb0c (dry release v0.3.289 green), core 8897596c (prebuild RC=0, tsc
  0 errors). Live with a stub core 12 ✓ (scratchpad/stub/{core,click}.mjs). DEFECT fixed on the way: my-keys and my-build stood in no list
  of the gate (a server stopped «Ключи», «GitHub», «Развёртывание»; read in the code, not measured on a server). RELEASE.json 1.3.38 folded.
  WAITS: Roma's card = `bash logs/951-release-custom-and-core-build.sh` (release + pin + core build).
  **WHEN I COME BACK:** serve:status; /api/health = HEAD; the tag v0.3.289^{} = 1b2cb0c → `npm run template -- offer custom root` → after its
  report `close`, `taken custom root v0.3.289`, `node scripts/deploy-elements.mjs root` (background) → eyes `--dark` AND `--light` at 390
  (DARK NOT SEEN YET: my own Playwright shots came out light): tg, tg/build, tg/domain (root says why no name), tg/settings, the window
  «Скоро», tg/apps-telegram → dqtfc the same after 20:10 → the rename FOR REAL on dqtfc, the name with Roma first: the new address answers,
  the old does not, the bot's button follows, the agent asleep. → `bash logs/951-release-1338.sh --check` → a run card → the servers.
- Proof scripts to reuse: logs/950-mocks/950-4-back-proof.mjs (Telegram stub, Back), 950-8-file-proof.mjs (workshop next dev + a stub
  core computed by the core's real design-sets.mjs + a seeded tree) — after the build the stub is replaced by the real core.
- Open cards: the node's own «Фабрика ботов не работает» checklist (45d322f7, c10b5947 since 2026-12-09) — real, Roma's act; not mine.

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
