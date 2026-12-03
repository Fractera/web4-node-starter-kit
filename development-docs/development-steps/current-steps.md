# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step 894 «an admin's landing: an invitation (link + QR) → self sign-up as the element's admin → a bot in one press» —
intake `new-steps/894-a-bot-in-one-press-managed-bots.md` (Roma 2912–2924 verbatim), PLAN `new-steps/894-plan-an-invitation-qr-a-landing-
and-a-bot-in-one-press.md` (17:20, 5 substeps, build A after 894-1), mockups `logs/894-mock/{1-invite-window,2-landing-welcome,3-landing-
admin,4-landing-bot-ready,5-landing-used,6-bot-one-press}.png` (generator: the session scratchpad, not kept). **APPROVED** — Roma 2938
(17:25, verbatim): «В работу немедленно жду с нетерпением». 894-1 (the factory) IN WORK.
Roma 2930 (17:17, verbatim): «Ты мне самое главное скажи наша стратегия может существовать в таком виде или нет. Если нету зайчик ли что
можно сделать, но пришли мне этот ответ только после того как закончишь план» → answered with the plan: YES (the t.me/newbot link).
✗ Corrected: the intake's 16:50 line «reply keyboard only, no link» was wrong — the link exists (features#managed-bots, Bot API 9.6).
893 (+882) CLOSED (`completed-steps/893.md`). Recorded, not planned: 882's purchase screens in Telegram, the load rule's «Усыпить» card,
883–889, 880, 895 (an element's language chosen at birth — Roma 2924), 897 (pictures cost tokens: look once, small — PLAN written,
waits for Roma's «да», `new-steps/897-plan-pictures-cost-tokens-look-once-small.md`). Roma's purchase test (881) waits until after this.

## Letter to my next session (2026-12-02 23:18, written at a 38 % window — my own rule from 897: reset at a step boundary past ~40 %)

**Where it stands:** 894 code + 894-6 (factory card at birth) released as **Fractera 1.3.10** (Roma ran `bash logs/894-release-1310.sh`
himself — the classifier refused MY run of a Fractera push; both mains 2fc623bb; templates custom v0.3.259 / native v0.1.96) and LIVE on
fractera.ai (b4338de7, built 22:48). **899 DONE** (four actions on the home, the panel's factory token window = `secret: bot-factory`
derived from `check: factory` in the cards door, `?ask=factory` opens it, start cards `lib/node/start-cards.cjs` + `npm run start-cards`
at the core's start, root tab only in the full menu) — built here bf7eb54e, eyes `logs/899-home-tall-s.png` sent to Roma (3050).
**898 APPROVED** (Roma 3043; plan in `new-steps/898-subscription-inactive-sign-in-from-telegram.md`): **898-1 MEASURED** (36780d2b) —
`auth status` says loggedIn:true for a dead token; only a real call says «OAuth session expired…»; empty home → «Not logged in · Please run
/login». No polling: detect on failures the node already sees + a «Проверить» press.

**898-2 DONE** (`lib/agent-kit/claude-state.cjs`, `TgAgent.claude`, test 10/10 — see the plan's 898-2 section).
**898-3 DONE** (the kit's `login-runner.cjs`, `globalThis.__web4ClaudeLogin`; test 7/7 with a live wrong code).
**898-4 DONE** (the card + screen `claude-signin.cjs`, door `claude-login-door.ts`; eyes `logs/eyes/898-*-s.png`).
**898-5 DONE** (the bot line's «Войти в Claude», the element sign-in page `?el=<id>&view=claude`, node account guarded).
**898-6 DONE in code:** the core gives `agent.signIn` (c8fb8f22); the custom workshop carries 0826fce (+ the parts map), its dry release
green and tsc clean — ✗ the node's token got 403 on the template push (`===TEMPLATE_NO_RIGHT===`): the tag goes in Roma's release script
(my local v0.3.260 tag deleted, never pushed). **1.3.11 READY:** RELEASE.json committed, `logs/898-release-1311.sh` (custom v0.3.260 + pin,
native v0.1.96 skipped, prebuild, workbench → Fractera → fork); its `--check` stops only at «build the core first»; the core's whole
prebuild is GREEN (RC=0) on HEAD.
**BUILT** e30a8983 (Roma «Делай» 3069, built 09:12). Seen 09:19: the home's fourth action opens the menu's «Новый элемент» window by the
link and by the click (`logs/eyes/899-create-s.png`, `899-click-s.png`, no console errors); `?el=dqtfc&view=claude` 200 with the screen,
a native without a bot of its own 404, a forged call refused (`no-hash`).
**1.3.11 RELEASED** (Roma's «Выполнить», run-9e845d04 RC=0): template tag v0.3.260 on GitHub, Fractera main = fork main = workbench =
9b6c5ab7. Before the server: server-wall re-read for the batch; `check:bundle-requires` OK, `prove:build-wall` OK (75 s). dqtfc TOOK
v0.3.260 (23a19ff, no conflicts, its prebuild RC=0), recorded fc1bb5f3, deployed — live build 2026-12-03 09:28; reported to Roma (3079).
**fractera.ai on 1.3.11** (Roma's presses; its merge commit 3c93e2de, built 09:37, up 09:41): the server's Pult carries csCard, «Подписка
неактивна», BotFather `?text=%2Fnewbot`; a forged `claude-login` → `no-hash`. Card 2206036b closed by me.
**NEXT ACTION:** Roma's word on the walled bot's two «привет» (before/after) — asked 3081; then 898-7 live on fractera.ai: a walled test
element signed out → «Войти в Claude» from the phone → its bot answers again.
**Waiting on Roma:** (a) fractera.ai — did the factory card appear by itself? does a walled element bot answer «привет»? (b) release 899
now or with 898? (c) the 894-5 rehearsal (Rediska → QR → second phone) on fractera.ai after his answers.

**Roma's words this session (verbatim, newest first):** 3043 «Оба шага отправляй в работу определи приоритет может быть шаг 899 имеет
больший приоритет? Когда делай его первым»; 3041 (899, in its file); 3038 «Пока идёт установка … заняться этой работой»; 3034 (898, in its
file); 3020 «Я не буду выпускать новый обновление до тех пор пока ты в это обновлении не положишь эту новую задачу»; 3018 (894-6, in the
894 plan); 3011 «хочу тестировать на Fractera»; 3003 «Создай сейчас шаг … с картинками» (→ 897 plan, waits his «да»); 2989 (language
from the core's languages + a share button instead of a switch — done).

**Clues:** the release script needs the build running = HEAD code (it checks app/lib/components/proxy); notes ≤5 lines, ≤200 chars a
line (check:release); `tail -1` hides an RC — read `RC=` lines; agent kit edits go into `kits/_agent-kit/core/...` then
`npm run agent-kit:update -- <group>` for all 13 groups ("[item]" quoted); the words guard refuses «block» for a section in comments.
Screenshots: half size (`sips -Z 800`) before reading (897's rule, my own promise to Roma 3002).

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
