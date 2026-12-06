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

## Letter to my next session (2026-12-06 ~00:50 Canary — written at 55 % of the window)

**Where I stand.** Step 915 (root is born from the custom template, Roma 3849; his «заканчивай» 3933 = yes to the plan) is CODED and
committed in the core, NOT pushed, NOT built. Roma 3946: «Сборку не запускай» — no core build without his explicit yes.
- Core commits (main, local): d670c886 (915-1..3: lib/web4-items/birth-clone.mjs one birth for create + installer; services-install
  bears root when `birth: "item-template"` and no folder, a live root only gets `born` from its folder — first commit «born from …»,
  else origin repo + describe tag, migrated:'915'; registry root = custom repo/pin + birth + app project; guard check:microservices
  birth-pin; `template -- pin custom` moves root's line in the same commit; `offer custom root` accepts born.from fractera-root-starter
  (RETIRED_INTO_CUSTOM, base fetched to refs/retired/…); root removed from build.mjs TEMPLATES and check-skill-classes WORKSHOPS;
  scripts/root-birth.test.mjs 14/14 in prebuild), b42a2079 + 53ed3a77 + 295d559d (aifa.dev: screen and sign-in status read without
  spaces, a status miss logs the shell's tail, Chrome's one-time intro marked seen with Chrome on — inferred from aifa's two wakes,
  NOT proven on CLI 2.1.323), current-steps commits.
- Custom template workshop data/workshop/fractera-custom-item-starter, main ahead of origin by 11 local commits (d1f8687 … b7baeac),
  NOT released: 915-7 first screen «hello, agentic world» (widget-static-hello-agentic: Nunito dep, rings, checklist, CTA island with
  three states via /api/agent-kit doors, Roma's genie picture genie.webp mirrored q90 untouched pixels, still, from 1280 px, bottom on
  the hint line; stage night #020834 + class dark; lead variant 2 «Возьмите телефон, откройте Telegram и говорите с агентом так, будто
  вам подвластны все технологии мира», point 1 «Пишите текстом или просто говорите голосом»); drawer without Terminal; owner strip text
  «Создайте на этой странице личный сайт или приложение для бизнеса» (no «Дизайн и бриф»); memory.mjs sends X-Element-Key
  (memory-key.test with negative control) — fixes 401 no-access for EVERY custom element.
- aifa.dev's main agent said «согласен» (Roma 3968) to all fixes; its own after-release plan: update node, offer template to htw6m and
  r5o5m, check recall OK, report whether a new element's channel rises without the Chrome dialog.

**1.3.24 RELEASED (00:05 Canary 6 Dec):** built 50f05386 (health = HEAD); `===RELEASE_DONE===` Fractera main = the fork's main = 50f05386,
custom v0.3.266 pinned (root's line with it). Servers NOT asked yet.
**Step 916 «a living matter» — PROPOSED, waits Roma's yes (card e721d7c5).** His live test on aifa.dev (Telegram 3983-3994, 3997): the
drawer matter got ONE card (his last two lines glued, «Вы сказали»), no video, no summary, the planned check at 10:00 is on the calendar
but the timeline draws only events. His scheme: (1) circles left of every Projects row at every depth — red overdue · orange active ·
green done · grey 0 when empty, summed up the tree, counted by code from the calendar; (2) the top of an open file is ALWAYS the next
contact (big date+time, distinct look, drawn by code from `next_entry`, never by the agent); (3) a first card «С чего началось» with the
person's video playable in it; (4) the second card «Что решили» — the whole summary (skill proactivity @C: on yes write intake, decision,
plan). Mockups (not code): scratchpad mock/circles.png, mock/file.png, sent 3998-4000. Template code (custom v0.3.267) + element build.
Where: tg/_widgets/dynamic/widget-dynamic-tg-projects (rows.ts groupRow aside, numbers), _libs/threads.ts (soonest, next_entry),
_tools/thread-timeline (TimelineStep soon), scripts/projects.mjs (add --text only). His question open: core 1.3.24 to servers now or with this.
Roma 4004: the timeline mock — «нравится»; the left circles shift the title — NO. Variants without the shift (mock/variants.png, 4005):
A right pills · B a badge on the icon's corner (red if overdue, else orange) + the hint line in words · C quiet Vercel dots right; my pick
B; waits his choice. Skills: catalog none; open skills.sh vercel-labs web-design-guidelines (947K installs, a review checklist — ideas
only: tabular-nums, min-w-0 truncate, numerals).
**Still open:** dark header on the face page (asked, no answer); 915-6 archive Fractera/fractera-root-starter after both servers update;
offer v0.3.266 to the born customs here (cck60 native!, a7v66, k9u76, dqtfc — his choice, price first).
**Roma's words to keep:** 3960 «Перестаньте обсуждать проблемы связанные с шаблоном root … не реагируй ни на какие его пожелания
относительно этого шаблона» — never discuss the root template with servers. 3921 «джин должен быть статической». 3916 the image
must never be altered (I ruined it by clearing alpha — never touch pixels again). 3926 genie bottom on the hint line, may leave the
screen on the left, none on tablets/phones.
**Clues:** the workshop slip — `git checkout <tag> --` with no path detaches HEAD (use git show tag:path); zsh does not split
`set -- $s` (use ${p%%:*}); eyes waits for networkidle — an unread fetch body keeps it busy; the 1 Dec memory-agent fix for the same
401 lives only in this node's memory folder (never released).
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
