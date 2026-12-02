# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** none — 893 (+882) CLOSED (`completed-steps/893.md`). Roma goes back to testing the purchase path (881), maybe tied to these
notifications (2874). Recorded, not planned: 882's purchase flow screens in Telegram, the load rule's «Усыпить» card, 883–889, 880.

## Letter to my next session (2026-12-02 ~12:00, written at effort high after a 60 % window)

**Where it stands — 893 CLOSED (16:40):** a card is a window, two carousels, «Выполнить» from the phone — live in the core (dfe64393),
custom v0.3.258 + native v0.1.95 released by Roma's own «Выполнить» (the first live use), dqtfc on v0.3.258 proven live (its reminder →
main chat + store → its carousel → «Понятно» closed it in the core). Summary `completed-steps/893.md`.
**893-10 (after the close, Roma very angry 16:38–16:41, Telegram 2902/2905/2906/2907/2910, verbatim core):** «Третий день подряд тебе
говорю сука не ставь ни одну кнопку сука говорю у меня должно быть интерфейс для того чтобы я все настроил сука где это»; «Как такой
интерфейс мне помогает настроить Telegram?»; «раньше все сука работала … я на что сука потратил целый день»; «пользователь должен ввести
логин пароль активировать Telegram бот до сих пор пока это не сделано тревожные карточки должны оставаться разве у тебя нет этого навыка?»
Cause: my card 0acad653 was a POINTER («Пульт → Ваши → Рома 2 → Telegram-бот агента» + «Я выполнил») — dropped. Checked: the old path
(element row → «Telegram-бот агента», `botSetup(e)`) is untouched and works. Fix 85300d8f: `--check bot:<id>` — the card's window IS
`botSetup` (839), closes when `asksTg.bot(ROOT,id)` (token + admitted chat), the Pult's `state` settles such cards; every custom birth
puts `askElementBot` beside the admin card (`lib/node/element-admin-ask.cjs`, `scripts/item-birth.mjs`); tests 30 + 23; eyes
`bot-window.png` (sent 2908/2909). Memory `card-holds-the-act`. Asked «собирать сейчас?» (2908, 2911) — prebuild → `logs/893d-prebuild.log`.
**Roma 2914 (16:43):** «Ты ничего не должен записывать себе в память мы не тебя делаем а мы делаем из тебя образцовый клон который
приедет на каждый сервер … нужно … сделать правильную инструкцию либо навык». Done: memory note deleted, the rule in skill
`act-with-the-person` (f849f701) + both templates' `ask-core` (custom b8d0819, native 4d18cf7 — AFTER the pins v0.3.258 / v0.1.95: a
release v0.3.259 / v0.1.96 is due, by a `--run` card); personal memory keeps only `clone-first`.
**894 intake** `new-steps/894-a-bot-in-one-press-managed-bots.md` (16:55): Telegram's managed bots researched — the admin's path IS
possible (owner = who pressed; the node gets the token; access restricted by Telegram); our obstacle — the main bot is read by the
Claude Code plugin → a per-server «Фабрика ботов» read only by the node. Asked Roma (2921) «Ставим опыт?» (≈15 min, a test manager bot
+ a press from another account). The 893-10 core build still waits his «собирай» (prebuild `logs/893d-prebuild.log` RC=0).
**Roma 2922 (16:54):** the ideal admin landing — invitation link + QR → self sign-up as the element's admin → «Получить Telegram-бота»
in one press (verbatim in `new-steps/894-…md`). Said back hop by hop in 2923, proposed: plan + mockups at effort MAX in a fresh session
before code; substep 1 = the live factory experiment; the 893-10 build rides with 894. Waiting his «так».
**NEXT ACTION:** on his yes → `npm run session -- model opus --effort max --continue` (or clear + continue) → plan 894 with mockups
(QR card, the invitation page, the bot button) → show him → code. Else (a) «собирай» → `serve:rebuild:detached` → after it: `node -e` askElementBot(ROOT,'dqtfc',{name:'Рома 2'})
(or via a tiny script) to put the bot card for «Рома 2» → he sets the bot up inside the card → the card closes itself → a reminder from
dqtfc → push from ITS bot with «📲 Открыть» → `?open=notice:` in its /tg. Then his purchase test (881).
**Open:** the OpenAI key form c4a5bf83 waits Roma (on save: `npm run remind` path / memory parses facts again). Tails: the permission guard
judged an element's own folder «outside» 6 times on 1 Dec (`data/node/permissions.jsonl`, the reason shows the parent folder); «$» eaten in
a7v66's a2a price text; memory element does not switch an expired OpenAI key to Claude (it says «by design», the soul says Claude when no
key) — look later; the memory element's own repo carries 03c87d5 + fba5f63 (its push later).
**Benches:** «Рома» zkya7 DELETED by Roma (2824). «Рома 2» = dqtfc, born from custom v0.3.256 at 23:47, four green readiness lines at
23:52, its Q-01 «which option first» passed to Roma (2813) — my pick sent 2816: memory → Exa search → a reminder. «Веб-поиск Exa» = a7v66
(native born from the Exa starter, reads pair keys since 20:47). Templates now: custom v0.3.256, native v0.1.93, Exa starter v0.1.2.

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
