# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step 901 «the test plan after 1.3.11: cards with an answer field, and the glossary of bots, apps and sites» — intake
`new-steps/901-the-test-plan-cards-with-an-answer-and-the-glossary.md` (Roma 3082 verbatim). 898 (all but 898-7 live), 899, 900 —
released as **Fractera 1.3.11** (9b6c5ab7; template custom v0.3.260), live here (e30a8983) and on fractera.ai (3c93e2de, 09:41);
dqtfc took v0.3.260. Recorded, not planned: 897 (waits his «да»), 895, 882, 883–889, 880; tests: 898-7, 894-5, 881.

## Letter to my next session (2026-12-03 ~09:58, written at a 42 % window — reset at the step boundary)

**What I answered Roma (3083):** agree with his plan + my additions (898-7, 894-5 rehearsal, 881 purchase); glossary gets SEVEN entries:
the bot factory, the native element's app and bot (the core's three parts), the root element's app and bot, the custom element's app
and bot (`/tg`), «Корневой адрес узла» (NOT «главный сайт» — CLAUDE.md §3: root is an ordinary custom element; the root address goes
to root by default and can go to any element — said to him), the element's own site or app (each custom element may build one per
person, its own domain, a subdomain by default). Where: fractera.ai is the main bench (walls, fresh fork, Telegram not blocked from
Spain); here in parallel I compare myself the bot instructions of root / native / custom templates against the node's width (no time of
his). Cards have NO answer field → build it (a textarea in a card's window — panel `person-ask*.tsx` and the Pult `page-window.cjs`,
the answer reaching me with person-done; text answer stored with the card), one build with the glossary (~1 h), then one card per item
of his list. Until then he answers in the chat. **Asked: «Собрать ядро, как только будет готово?» — his answer is the build's yes.**
**Waiting on Roma:** that answer; the walled bot's two «привет» around the 1.3.11 server update (asked 3081).
**Roma 3100 (11:18) «Собирай» — the core build started detached ~11:20, prebuild RC=0; on return: serve:status, then the proofs below.**
**903-1 (the fractera.ai bulk-delete report, Roma 3238/3240 «можешь запросто выполнить») — 6566ff8d: `loss-sheet.cjs`, the door's 409 live-element unless the panel window's same-origin press carries the sheet fingerprint, the window shows the sheet, CLAUDE.md §6 law (sealed); test 5/5; 1.3.16 notes + `logs/903-release-1316.sh`; prebuild RC=0; build ~17:40. Next 903-2: the delete card in Telegram (typed name, core deletes), 903-3: the 7-day trash. Test 1/11 closed (factory made on fractera.ai).**
**1.3.15 RELEASED ~16:45 — Fractera main = fork main = 8679b89d (901-8 + the before-a-build line; Roma 3226: release now, small steps). Roma updates fractera.ai and aifa.dev (3232).**
**901-5/901-7/901-8 PROVEN LIVE 16:27 — Roma held the Pult's 🎙: «Раз, два, три, четыре, пять вышел зайчик гулять.» transcribed; photo IMG_7309.jpeg (371 KB) attached and opened by me; no OpenAI refusal; card 378bd29b closed; build edbe130e. Next: summaries 901-5/7/8 + 902; answers of «Тест N/11»; the batch release (901-8 to fractera.ai) after the tests.**
**901-8 (Roma 3215: the key saved twice, the voice still used the dead one) — 0a… + ec97d8bd: the saved OpenAI key also goes into process.env at once (the voice tool and the kit translate.cjs read env first); the Pult transcription reads the file fresh. Prebuild RC=0; build ~15:30; then Roma retries 378bd29b. 11 test cards «Тест N/11» put (901-3, 87085ac0); answers: check at once, fix after all (Roma 3205, my 3206). Release of 901-8 rides the batch after the tests.**
**fractera.ai on 1.3.14 — proven by its own door 15:15 (architect.fractera.ai/api/health: release 1.3.14, builtAt 14:33, commit 20b897f0); card 8433685a closed. Waiting: OpenAI key c4a5bf83, then the voice/photo check 378bd29b (901-5/901-7 live proof). Next: summaries 901-5/901-7 and 902 (plans deleted), 901-3 cards of his test list; root template proposal waits his yes.**
**1.3.14 RELEASED ~14:25 — Fractera main = fork main = 5bac5c7e; tags custom v0.3.261 (ff7c87aa), native v0.1.97 (bb92b5df). Roma 3185: «Теперь интерфейс меня устраивает». Server card (1.3.14, --answer) and the voice check 378bd29b wait; the OpenAI key card c4a5bf83 first.**
**901-7 (Roma 3174 «Совершенно никуда не годится»: no equaliser in the Pult's voice; «502» hid the expired OpenAI key) — 87fefcd2: the held full-width bar with the sound's bars + time, `openai-key-card.cjs` (one card, the button opens it), the panel's /api/transcribe puts it too; notes 95ce7775; prebuild RC=0; build ~14:25 → release card 1.3.14 → Roma types a working OpenAI key → retries 08abd336.**
**901-5 (Roma 3145 «901-5 сделай», 3152 «не только для узла но и для кастомного элемента и нативного») — core d85cd74e: the Pult's 🎙 (transcribe through its signed door) + 📎 (≤5 files ≤7 MB, photo shrunk in the phone), the panel's clip; files in `data/services/<asker>/person-files/<card>/`; elements' door takes `answer`. Templates: custom 257b0c5, native 9ed0915 (`ask-person --answer`) → v0.3.261 / v0.1.97, dry releases GREEN; core prebuild RC=0 at f19508d5. Roma 3163 (12:52) «Выполнить» = build yes; the core build started ~12:53 detached. On return: serve:status → eyes (checks 4, 6) → release 1.3.14 script card (`logs/901-release-1314.sh`, pattern 898) → live check 7 with Roma (mic in the WebView unmeasured). Other native starters (auth, config, stripe, market, root) keep the old ask-person — said to Roma.**
**1.3.13 RELEASED 12:29 — Fractera main = fork main = 70868f28 (built here). Server card 0fc62f7a (--answer: what the server said after «обнови») waits. Next: 902 summary (completed-steps/902-main.md, delete the plan), 901-3 cards, 901-5 voice/file in the Pult; root template proposal waits his yes.**
**902-6 (Roma 3131: the Pult button stuck on «идёт сборка» after the network dropped at 12:03) — heal on the Pult/panel ask, 6a… committed; prebuild RC=0; 4th build ~12:30 then 1.3.13 release card (1d649da9 dropped, a new one after the build). Server reported 1.3.12 live (4d20fb58), card 58bc10a7 closed.**
**902 «time and updates» (Roma 3122 merged 902+903) — code a605f87a, 183760df; tests 7/7 + start-cards; prebuild green in two halves (check-steps fixed 1f2911af). 1.3.13 notes 48917107, script `logs/902-release-1313.sh`. Third core build ~12:20, then the release card, then the server card. Follow-ups NOT built: element-side zone card, «your fix arrived» to an element, element template-update offers.**
**1.3.12 RELEASED 11:40 — Fractera main = fork main = workbench = 4b753e37 (Roma pressed «Выполнить», rc 0).** Server card 58bc10a7 (--answer: «привет» before/after, «Проверить снова» → «Обновить сборку ядра») waits for Roma. 901-2 live proof DONE: his answer reached my wake line verbatim (card dff86bd1 closed); his wish → 901-5 queued (voice + file in the Pult field). Next after the server: 901-2 summary, 901-3 cards (with --answer), then 901-5.
**901 progress (2026-12-03 ~11:50):** plan `new-steps/901/` (d46aeae1; Roma 3093 «901 начинай»). 901-1 glossary 7cc576e4 (7 entries
en+ru; root has NO /tg — said honestly). 901-2 answer field aa90fe34 (`ask-person --answer`; panel VoiceTextarea, Pult «✍️ Вопрос»;
the reply rides claimText; tests 32/32). 901-4 report 2e1da5f6 (`reports/feature-the-bot-instructions-…`: custom/native in sync, root
v3.0.71 lags — no /tg, no 893 claim law, no secret-form law; proposal: root up to custom + release recipe line — waits Roma's yes).
Anonymous A2A refusal = one line 4a6006ac. **NEXT ACTION:** prebuild ran in background (scratchpad prebuild.log, read RC) → green: tell
Roma «собираю», `npm run serve:rebuild` → after: eyes on /ru/architect glossary + a test `ask-person --answer` card answered in the
Pult (901-1/901-2 proofs) → summaries `completed-steps/901-*` → 901-3 the cards (one per item of 3082 + 898-7, 894-5, 881). Fork push:
workbench only (origin-is-fork).
Skills for interface files: interface-design, use-primitives, use-shadcn (the hook demands them).

**Rides in 901's build (Roma 3091, 2026-12-03 11:03):** an anonymous A2A call refused for no node key now reaches Telegram as ONE line
«Попытка A2A-взаимодействия с <domain> из интернета. / Отклонено. Нет ключа.» (`lib/a2a/telegram-relay.ts`, proven by a tsx run; other
refusals keep the pair). He said he will not disturb me now — go on with 901.

**Clues:** the release script pattern `logs/898-release-1311.sh` (Roma presses «Выполнить» in the Pult: `ask-person --run … --check
tag:…`); the node's token cannot push Fractera repos (403) — templates ride in his script; template offers: only dqtfc is custom-born
(cck60/k9u76 native, a7v66 «starter»); my Chrome is NOT signed in to architect.fractera.ai — server presses are his; zsh: quote URLs
with «?»; never touch `.env.local` (I slipped once 2026-12-03 with a discarded grep — said so to him). Screenshots half size.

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

**Facts:** `claude auth status` → `email` (the agent's own Claude account; on a server each element its own); recall by meaning MIN_SCORE
0.4 (expected 0.451–0.692, unrelated ≤0.348), 0.12–0.19 s per message; working-process laws file = `.claude/modes/work.md` (32 lines);
the store's `forget` door erases a node's messages/bookmarks — never reuse that name.

## Measured — do not measure again (evergreen only)

- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account — prefer eyes/Playwright.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The node lives on its own domain throughsongs.com (the trycloudflare address died 2026-11-27); throughsongs.com times out from Vodafone
  Spain on match days (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.
- A browser tab opened before an update keeps the OLD bundle: ask for ⌘R before judging a banner (2253 vs 2258).
- At a start before the network, GitHub is silent: the owner verdict now holds (queue b, 70f4fe28); if the system part was restored over
  work anyway — `npm run owner -- --fresh`, then `git checkout --` the restored files from HEAD.
