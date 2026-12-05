# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step **910** — 910-1 … 910-7, 910-10, 910-11 DONE; **910-8 IN WORK** (2026-12-05, Canary):
- **The proof DONE** (00:30–01:40): 12 requests × core/new/old on Sonnet (`logs/910-8-probe.mjs`, `910-8-run.sh`, `910-8-table.mjs`,
  results `logs/910-8-live/`; $5.66 in all; 7 runs cut by the 5-hour limit at ~01:00 and rerun after Roma's /login to a second account).
  New = me on all 12 (skills on 8 rows vs my 6, 1046 vs 1240 characters); old worse on 6 (mail, reminder, key wrong, skill, chatgpt,
  price). Defect fixed: «Build process 🛠» in English on a say-back → the label in the person's language, none on a say-back (src +
  workshops custom f793a36, native b3b3228, root 6125385; core 0d3ded9b; rerun: plain Russian). Findings for Roma, not fixed: I tried to
  curl-scrape a search engine (my own law forbids it); neither of us filed «ищу отель» as a matter; the element's say-back has jargon.
- **The release READY:** templates dry green (custom v0.3.264, native v0.1.99, root prebuild RC=0), core prebuild RC=0 on 1f2c230c,
  RELEASE.json 1.3.20 (1f2c230c), the rollout's `--remove` (9a1d3cea, proof `logs/910-8-remove.test.sh`: the natives kept
  messenger-skills and their skill guard went red — measured on the native template's v0.1.98), the script `logs/910-release-1320.sh`
  (`--check` stops only on «build the core first»). Root moves to v3.0.74 after it by `services:install -- --only root`.
- **BUILT and RELEASED (08:05–08:20):** the core build good (health 436b972c); `===RELEASE_DONE===` Fractera 1.3.20, Fractera main =
  the fork's main = b7cca2e6; templates custom v0.3.264, native v0.1.99, root v3.0.74; natives auth v2.4.53, data v2.2.41, storage
  v1.1.61, embeddings v0.1.40, cache v0.1.54, stripe v1.3.53, market v0.1.11 (product-quiz and use-element-tree's tree-manifest.json left
  out of the rollout: auth's own edits conflict — its agent merges). Left with their own work: memory (the generator's files lie
  uncommitted there — its agent commits), vectors, config, graph, root (v3.0.69 + 5 own commits → «Обновить», its agent merges v3.0.74),
  the 4 born customs (offer, with the price). `prove:build-wall` RC=0 on b7cca2e6.
- **WAITS:** Roma's server update — card 694a9f4d (fractera.ai first, a walled bot's «привет» before and after, then aifa.dev).
- **1.3.21 RELEASED** (68874587, built here 08:45) — fractera.ai's guard and invites fixes. **1.3.22 RELEASED** (cca5f565, scripts only,
  no build): my 1.3.21 test case failed on every non-owner node (Roma 3801/3803 «Совесть не мучает?») — each case now sets its mode.
- **1.3.23 READY, waits the build yes (card 749eeefc):** the core's `.env.local` went 0644 through `lib/env-file.ts` (tmp+rename under
  umask 022) — readable to walled elements (fractera.ai file 2, Telegram 3802); fixed by `lib/env-file-write.cjs` (a7a20cc3, test with a
  negative control, wired in prebuild 5cb7f368); RELEASE.json 1.3.23, `logs/910-release-1323.sh`, prebuild RC=0.
- **OPEN from fractera.ai (3801/3802):** embeddings 401 → vectors 503 after every rollback (904-7 not enough, on 1.3.19); a born native's
  subscription from the phone; a bought third-party starter's agent beside its token; a home computer has no wall (warn before a
  third-party starter); qdrbl's admin role; the instruction line «a native born or bought on a node is kind user» (his word).
- **Servers:** fractera.ai and aifa.dev to 1.3.22 now (card 694a9f4d), then 1.3.23 after its build.
- **THE BATCH 1.3.23 (Roma 3808 «один заход»; his scheme 3813 verbatim: «в Telegram приложении ты должен рисовать такую же точно форму
  какая существует у нас веб браузере … я в Telegram копирую код и ухожу из Telegram в браузер … возвращаюсь с ключом … вставляю в
  Telegram»; 3812 «Я тебя не просил никакого решения с браузером!!!»; 3824 «Форма прекрасная»). Committed, proven:
  - the form (8e85871e): claude-signin.cjs — the link to copy, no web_app_open_link, auto start (the same live link), remembered 10 min
    (localStorage 'fr-claude-signin' — a literal: the Pult's start reads it first), a card with check claude:<id> draws it (page-window
    askWin); `npm run claude-signin -- <id>`; act-with-the-person line. Proofs: eyes logs/eyes/910-8-form-ru.png, logs/910-8-form-reload.mjs.
  - the key leak (a7a20cc3, 5cb7f368): lib/env-file-write.cjs; the embeddings mend at a return (lib/deploy/embed-mend.mjs, node-update);
    no admin role for natives (element-admin-role.cjs + services-install isNative); the payer window's no-wall line (market-purchase).
  - DROPPED (not his scheme): the chat-code road, the login-screen hand-over. RELEASE.json still says 1.3.23 notes of the leak — add the
    form, the mend, the role, the warning before the build.
- **GREEN (20:52):** full prebuild RC=0 on 42a86136 (after two fixes: the stop-line test's pinned words d5433baf, claude-signin's 639
  mark 42a86136); `prove:build-wall` RC=0 on 42a86136; RELEASE.json 1.3.23 (ba658fdd).
- **fractera.ai's review (3835, forwarded 21:09) — A-F DONE:** B c8a019ff (closeCoreEnvs at the update's start, a birth's end, an install;
  services-install + domain doors through writeEnvAtomic; check:env-writers + --spoil in prebuild); C 02a659f8 (freshAfterRecord: every
  fractera-svc-* started after the record → delete + start; ensureOnline the same); D-F 6d893a69 (retiredAdminRoles; the bench
  --ask-claude = card 6056cbf7 → the window is the form, logs/eyes/910-8-card-6056cbf7.png; tsconfig exclude logs). A — answered: the
  only tmp+rename env writer is lib/env-file.ts; the native-birth caller not proven in code; B closes it from every side. This Mac's
  .env.local was 0644 too (no wall here). Proof on an installed NON-OWNER copy (logs/launch.json started, no owner key): every changed
  test green, check:env-writers + spoil, check:skill-classes. Full prebuild RC=0 (HEAD after 6d893a69); custom v0.3.265 dry OK;
  `logs/910-release-1323.sh` (custom v0.3.265 + pin + core; natives nothing new; root not released) — `--check` stops only on «build
  the core first». Roma 3837 «Вперед» (to «делаю все шесть») — NOT the build's yes: the card asks it.
- **RELEASED 1.3.23 (21:31):** built 62f5f1ef (health = HEAD); `===RELEASE_DONE===` Fractera main = the fork's main = ba550fe2, custom v0.3.265
  pinned. WAITS: Roma updates fractera.ai then aifa.dev (card 694a9f4d, same buttons); fractera.ai's own checks after: invite --list
  without l31ak, test -r → 1, vectors 200, card 6056cbf7's window. Then: offer v0.3.265 to the 4 born customs (price first); 910-8 summary.
- **THE BUILD (21:22):** Roma «go» in card b863b53c (21:20) — the build, the release and the instruction line (CLAUDE.md §3, committed,
  sealed). The build starts detached; after it: serve:status, health = HEAD, `bash logs/910-release-1323.sh --check`, then the run.
  Was: Then: build detached → `--check` → run → RELEASE_DONE
  → servers once (fractera.ai first: its checks — invite --list without l31ak, test -r → 1, vectors 200, card 6056cbf7's window).

**910-12 DONE IN CODE (21:10, Roma 3829 «Обновляй инструкцию и навык … Узла? И кастомного элемента?», «Про элемент руут сейчас вообще
забудь … его место навсегда займёт стандартный кастомный шаблон»; 3832 «я тебе не дал ещё право на выпуск … Прямо сейчас ты решаешь проблему
с расширением проактивности и только!»):** the bridge (answer → ONE offer «хочешь, возьму это в дело…» → yes a matter / «спасибо» an
interest) and the real-world steps in the one source `proactivity` (@K node, @C custom; natives have no §3), one sentence in the element
law (src), one bullet in my CLAUDE.md §4 (sealed 0edfce3d). Commits LOCAL: core d0740c4e, custom e8986e3, root e4e25be (root only to keep
the strict guard green — no root release, his word). Proof: probes `logs/910-8-live/{core,new}-{wardrobe,fact}.json` — both end the
wardrobe with the offer, neither offers on «сколько весит кубометр ДСП» (control); the 910-8 hotel row before had no offer. 1.3.23's
script must add the custom template patch v0.3.265 + its pin (natives: nothing new). NO release, NO push until Roma forwards fractera.ai.
**910-9** (root lags custom) — his choice after the release.
**914 DONE**, **912 DONE**. **913** queued (material the person sends → our own skill, shared to all four — Roma 3738, 3740, 3741).
Workshops LOCAL until 910-8 — heads: custom `6afc91c`, native `1ed60c5`, root `c10dc4d`. Waiting a release: 907, 908, 911 and the core
parts of 910, 912 and 914 (910-7: the panel's `build/product-design`).

## State at 2026-12-06 00:28 Canary (step 915 in progress — read this before the letter below)
- Roma said «заканчивай» (3933) = yes to the 915 plan. Core commits, NOT pushed, NOT built (Roma 3946: «Сборку не запускай»):
  d670c886 (915-1..3: birth-clone.mjs, installer bears/migrates root, registry root birth:item-template + guard birth-pin, pin moves
  root's line, offer takes root from the retired template, root out of build.mjs/check-skill-classes, root-birth.test 14/14) and
  b42a2079 (aifa.dev's report: screen + login status read without spaces, 13 kit copies, tests with negative control).
- Custom template workshop (data/workshop/fractera-custom-item-starter), local commits d1f8687…cf9c700, NOT released: 915-7 face
  «hello, agentic world» (Nunito, rings, checklist, CTA three states, Roma's genie picture mirrored on night #020834 from 1280 px,
  lead variant 2, drawer without Terminal, strip text «Создайте на этой странице личный сайт или приложение для бизнеса»).
- aifa.dev round 2 (Roma 3962): memory 401 no-access = the template's memory.mjs never sent X-Element-Key (workshop b7baeac,
  memory-key.test with negative control); Chrome dialog = Claude Code's one-time Chrome intro, the node now marks
  hasCompletedClaudeInChromeOnboarding with Chrome on (core 295d559d; inferred from aifa's two wakes, not proven on 2.1.323); core
  53ed3a77 logs a status miss. Answer: logs/2026-12-06-for-aifa-dev.md. Roma 3960: never discuss the root template with servers.
- Waiting: aifa.dev's «согласен». Then: prebuild WHOLE, template release v0.3.266 + pin (moves root's line), core release on Roma's word,
  ask before any build. Open: 915-4 this node's root (installer migration + offer to root's agent, price first), dark header on the
  face page (asked, no answer), 915-6 archive fractera-root-starter after both servers update.

## Letter to my next session (2026-12-05 ~21:50 Canary — written at 72 % of the window, before step 915)

**Where I stand:** released today 1.3.20 → 1.3.23 (Fractera main = the fork's main = ba550fe2; custom v0.3.265, native v0.1.99, root
v3.0.74; natives auth v2.4.53 … market v0.1.11). The servers are updating NOW by Roma's hands (card 694a9f4d; fractera.ai first, then
aifa.dev). fractera.ai's agent will check: no l31ak in `invite --list`, `test -r` of the core's .env.local as an element → 1, vectors 200,
card 6056cbf7's window = the form. Roma forwards its answer → I close 910-8 and 910-12 with summaries (all proofs are in the Active block
above and in `logs/910-8-*`; the 910-8 table: `node logs/910-8-table.mjs`).
**Next action — step 915** (`new-steps/915-root-is-born-from-the-custom-template.md`, Roma 3849 verbatim): retire the root starter template,
root is born from the standard custom template (the name stays). Do the inventory (21 files in the core name it — list there), answer the 5
questions of the intake, write the plan with substeps (skill use-development-steps §4) and put it to Roma as ONE card before any code. He
said «включаю режим размышления и перепроверять» — he thinks too; be thorough: launch of a new node, a dedicated server, node:update,
services-install, the live root here and on both servers (their own work and site), the guards (check-skill-classes WORKSHOPS.root,
build.mjs TEMPLATES.root), release scripts. Tell him in one line that the plan is coming.
**Also open (told Roma 3846):** offer v0.3.265 to the 4 born customs cck60, a7v66, k9u76, dqtfc (4 agent sessions — his choice, price
first); 913 queued; 908-4/5 not started; the Marketplace element's no-wall line for free starters (its agent's task); closing summaries for
907, 908-1..3, 911 (released in 1.3.20); one pass over ~100 old plans in new-steps (offered).
**Clues:** a template's strict guard reads EVERY workshop (root's too) — keep root's workshop in sync until 915 retires it; zsh never splits
`$VAR` (use bash for the release scripts); a Telegram send in a script needs «639: остаётся/исчезает» in its line; `ask-person` text ≤ 400;
the prebuild stops at its first failure — after a fix run it WHOLE again; prove on an installed NON-OWNER copy (logs/launch.json started,
node_modules linked) — 1.3.21's test failed on every non-owner node; my reload proof caught a var read before its line.
**LESSONS of today (keep):** Roma 3808 — never «a separate step» for a found defect: one batch, one build; 3812/3813 — build HIS scheme
(the sign-in form IN Telegram, copy the link, the key back into the same form), never my shortcut; 3832 — no release without his explicit
word, even when ready; a server agent's review is a gift: take every point, answer each by letter.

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
