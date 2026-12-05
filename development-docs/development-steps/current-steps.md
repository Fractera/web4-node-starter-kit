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

## Letter to my next session (2026-12-05 ~00:20 Canary — written at 910-7's close)

**Where I stand:** 910-7 closed (`completed-steps/910-7.md`): the say-back on card 5ca52c05 — his «Похоже это то что я ожидаю но
можешь показать скрин скриншоты»; the screens sent (3767–3770); his 3771 «Для Quiz … какой версии мы разрабатываем» → the version being
built went into the head of «Строительство» (3773/3775); his «Ок» 3774 and «Отлично» 3777. Nothing uncommitted of mine; the core = this
letter's commit. The stand (dev 25601 in the custom workshop) may still run — stop it: `pkill -f "next dev -p 25601"`.
**Next action — 910-8** (read `new-steps/910/910-8.md` first): the proof on a FRESH element (the same requests through me and it, before
and after; the «Перейти в чат» bot line and the session log of «Строительство» — not provable on the stand) and ONE release of the
templates for 910 + 912 + 914 (skill `release-template`, `before-a-build`), then the core build — ask him «Ухожу на сборку, 10–20 минут —
можно?» and wait for the explicit yes (3319). Weigh the cases first; reuse `logs/914-live/README.md` for a live minute.
**Clues:** `instruction:element -- templates` needs `ROOT_TEMPLATE_DIR=$PWD/data/workshop/fractera-root-starter`, `--dry` first;
budgets — the main agent's skill listing 38 419 of 38 500 (a new skill's description ≤ 200 characters), the custom design pass 27 727
of 28 000 (910-7); the core's CLAUDE.md is sealed (`check:instruction -- --seal` after an owner-approved edit); workshop tsc has 5 stale errors in
`.next/types/validator.ts` — count only the changed files.
**LESSONS (keep):** a law that asks for an act names its exact command and where its data lies (910-6); an outside product he never
named is a question, never a plan line (912-6); every hand to the outside world is a native element (3720); a skill or law goes to the
node AND the elements in the same step; a summary naming interface files carries «Surfaces seen»; a store is MEASURED before a design
rests on it; a sample for a surface carries EVERY state it has (910-7: a quiz without versions hid the version block — 3771); a sample on a fixed clock has every row born on that clock (914: the real clock made every check look answered); zsh never
word-splits `$VAR` — arrays; workshop commits carry the co-author line; a shared skill is edited only in its `SKILL.src.md`; a
question to him is a CARD; follow his LAST decision; late at night five lines (3732).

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
