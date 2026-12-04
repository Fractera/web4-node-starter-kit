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

## Letter to my next session (2026-12-04 ~00:47, written at a 58 % window)

**910 — THE NEXT BIG STEP (Roma 3484: «полный и фундаментальная переработка архитектура элемента»; intake + principle
`new-steps/910-one-agent-in-a-custom-element.md`):** the element is the main agent in miniature. My 3485 waits his «начинаю с карты?»:
910-0 the map (model-free) → 910-1 one source + a guard (a core skill born with its class) → 910-2 one agent (no build/work split in
custom + root) → 910-3 shared skills brought over (browser first) → 910-4 interface parity → 910-5 the comparison proof. Start 910-0 in a
CLEAN window. 909's workshop commits (custom 8433501, root 5cca9d1) fold into 910 — NOT released alone; 1.3.20 = 907 + 908, core only,
waits Roma's explicit build yes.

**909 (Roma 3448–3460):** DONE in the workshops — custom 8433501, root 5cca9d1 (root got the skill; its design list 23 988/24 000), the
law's source 129d2eda. Proven on this Mac (workshop trusted by Roma's «Выполнить», card a9b8af31): old template + Sonnet → no skill, 11 s
(the defect); new → Skill original-ideas, «24 posts under your name — deep», the max-thinking offer; negative «пирог с яблоками» → answered
at once, 8 s; build session + Opus → loads it too. Releases ride 1.3.20 (custom + root templates, core). Probe script: the scratchpad's
probe909/probe.mjs (not kept in the core yet). Roma 3462 parity: 4 gaps proposed in 3464 — waits his «берём все четыре?».

**908 (Roma 3440, intake+plan `new-steps/908-a-defect-report-that-can-be-fixed.md`) — «до нового выпуска»:** 908-1..3 DONE e78578b1
(two layers, sections by Mozilla's guidelines + his list, no 1200 cut, the gate, door 256 KB, 413 waits, window/bot lead with the human
line, `creator -- template|fixed`); creator-channel.test green (6 new cases with negatives). 908-4 DONE by the desk k9u76 (4aa090d, e6ccc8b; drill on a stub), deployed by me 01:38, seen live 01:49: stages, human lines, gated buttons, expanded card ≈ 597 px (logs/eyes/2026-12-04T01-49-02-223Z.png); its door POST localhost:24688/api/appeal-stage {name, stage, verdict, severity, resume, commit} X-Node-Key. Was: the desk k9u76 got its task at ~01:17
(stages, 4 buttons, card ≤ 600 px with inner scroll, door POST /api/appeal-stage) — check `npm run state -- k9u76` and never go quiet.
Then: one core build for 907 + 908 after his explicit yes (asked in 3439, he answered with 908 instead — ask again when the desk
reports), release 1.3.20, fractera.ai updates FIRST (its mailbox door must take 256 KB).

**Where I stand.** Released 2026-12-03: 1.3.16–1.3.19. **1.3.19** (6f52d5a2) = the fix of 1.3.18's server failure (natives carry
secret-form/proactivity/use-marketplace: auth v2.4.52 … market v0.1.10; the return restores every env file; a rollout stops on a loose
file; templates name only their own skills) + «Взять себе»/«Поделиться» + the own app's invitation (e-mail+password on its page) + the
skill **original-ideas** (custom v0.3.263; root v3.0.73 has the law without the skill). Servers card **8a96dbfd** (answer card) — Roma
updated at least fractera.ai: he made «Сосиска» there, «Взять себе» shows, the factory made its bot ✓.
**Roma 3434 (verbatim): «Хорошо молодец в работу»** — his yes to **907** (intake `new-steps/907-take-it-is-the-architects-element.md`):
1. «Взять себе» by the architect = his element: NO admin card; the Claude sign-in card «Войди в Claude тем же аккаунтом» (the Pult's
   sign-in window, 898-4), the bot card (the factory) — two cards, not three. Where: `lib/node/element-admin-ask.cjs` `takeElement`
   (today it asks admin + bot; the Pult draws the sign-in itself via `claudeOut` once the element is not free) — drop the admin ask
   there; the sign-in words «тем же аккаунтом» in the Pult's no-Claude card for a taken own app.
2. The element bot's `noAccount` reply (`app/[lang]/(architectLayer)/architect/[item]/_agent-kit/server/telegram.cjs:967` and its copy
   under `auth/_agent-kit/`) sends a LINK to /subscription — replace by an inline button opening the Pult's sign-in window for that
   element (`?open=claude:<id>` — see `asksTg.pultOpenUrl(ROOT, lang, 'claude', id)` style used by invite.mjs).
   Never copy the core's Claude credentials into an element (law 837-0e, the wall).
**907 code DONE (2026-12-04 ~01:10, commit below):** takeElement puts only the bot card; Pult card `sameAccountAsk` (state `shared`); the element bot's no-account reply = web_app button `?el=<id>&view=claude` (master kits/_agent-kit/core + agent-kit:update [item], auth); invites/tg-app/stop-line tests green. server-telegram.test 907-2 green (the button, its words, 4 negatives). Next: ASK Roma about the build, then: ASK Roma «Ухожу на сборку, 10–20 минут — можно?», build by spawn-free, a release
script like `logs/906-release-1319.sh` but core only (copy `logs/904-release-1317.sh`, sed the version to 1.3.20), card, watch, servers card.
**Also open:** 905 intake (pins:verify on clean clones; the instruction travels whole) — the next update; born customs take new templates
by `template -- offer`; LinkedIn's terms unread (original-ideas sends sites to site-rules).
**Clues:** a core build ONLY via `node scripts/spawn-free.mjs scripts/serve.mjs rebuild` and only after Roma's explicit yes (law 3319);
uncommitted core code stops every release script; work inside an element folder (WEB4-ITEMS) is refused to me — it rides inside Roma's
release script; a Telegram reply's quoted message never reaches me; watch every release card to RELEASE_DONE with a background loop on
`require('./lib/node/person-run.cjs').status(root, <card>)`.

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
