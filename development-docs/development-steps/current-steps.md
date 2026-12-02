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

## Letter to my next session (2026-12-02 ~21:45, written at a 56 % window — Roma 2982: tokens burn 5–10× because my window was huge)

**Where it stands:** step 894 (plan `new-steps/894-plan-an-invitation-qr-a-landing-and-a-bot-in-one-press.md`, Roma's «да» 2938 and
2966 in its §6–7). **894-1 LIVE** (build A, core 6bc81b59): the factory @throughsongs_factory_bot (`data/node/bot-factory.json`, Roma
made it 17:54); «Рома 2» (dqtfc) got @roma_2_b634_bot by ONE press, agent answers, menu button set. Later fixes on top (NOT built):
4950baf7 (the node waits for a made bot itself ≤10 min — the Mini App closes when Telegram's window opens), 23c13955 (the factory
window's «Что это и зачем?», Roma 2951).
**894-2..4 CODE DONE, NOT BUILT** (commits 33e5ef7e … the @api-name fix after 0fb77cd1): «Отложить активацию» in the admin card (Pult
`page.cjs` adminAsk + panel `person-ask-admin.client.tsx`; core `person-secret-save.ts` defer → `lib/node/invites.cjs` free, the bot card
dropped); the Pult: badge «свободен» at the bottom of «Ваши», tap → `lib/node/tg-app/invite-window.cjs` (QR by `uqr` drawn by the DOM,
«Поделиться в Telegram», «Для печати» SVG sheet, «Выпустить новую» behind Telegram's popup, language EN/RU, the node-subscription trial
switch — Roma 2978), door `invite-door.ts`; the landing `/join#<code>` → proxy rewrite (`proxy/common.ts` beforeDoors) → `app/api/
node/join/route.ts` (`lib/node/join/page.cjs` + `door.ts`: welcome → the sign-in element's /register|/login → back `?signed-in=1` →
auto take → grantElementAdmin → «Администратор» stamp → «Получить Telegram-бота» = the factory link, the page polls `botState`);
notice kinds `bot`, `admin`; `npm run invite -- --list | --any | <id> [--free]` (≤3 web_app buttons «Активировать «…»» in the chat);
skill `integrator` has the road; the invited admin's no-subscription words in the agent kit's telegram.cjs. Tests green (invites 5,
bot-factory 13, tg-app 23, person-asks 30, notices 5), narrow tsc RC=0, benches `logs/894-mock/bench/*.png` looked at.
**The prebuild GREEN** (22:20, dfd1260f). Roma 2989 (22:46, verbatim): «Да пожалуйста сделай сразу выбор языка. Для выбора языка
используется диапазон тех возможных языков которые на этот момент подключены к ядру … если только английский то выбор показывать не
нужно … Переключатель в виде switch … на мобильной версии не очень удобно? Лучше бы какой-то кнопочкой поделиться подпиской … дизайн на
тебе» → DONE: the door passes SUPPORTED_LANGUAGES (`langs`), 1 → no row, 2 → segment, 3+ → select, autonyms; the switch → a wide button
«Поделиться подпиской узла» / «✓ … поделена · отменить». Benches `logs/894-mock/bench/8-invite-langs-{1,2,3}.png` sent. ✗ Gap: the /join
landing has only en/ru words — another core language falls back to English there (a translation pass, later). Prebuild GREEN 23:05 (RC=0) → build B LIVE: core 0e5144b7, builtAt 21:54Z; served Pult has the language list and the share button, /join 200 locally. Domain
still times out from here (Spain block). Next: Roma's live run from his phone (no free element yet — create «Редиска» on his word).
then build B at once (his «Да» is the yes).
**NEXT ACTION (22:30):** Roma 3011 «хочу тестировать на Fractera»; 3020 «Я не буду выпускать … пока ты … не положишь эту новую задачу»
→ 894-6 DONE in code 89ec6487 (the factory card at birth: instrumentation `bot-factory card --if-bot`, the panel's cards door, the Pult
state; step 1, launch welcome, dedicated-server skill; test). The old release card 6b3444ff DROPPED. Now: prebuild `logs/894-6-prebuild.log`
→ core build C here → `bash logs/894-release-1310.sh --check` → a NEW card `npm run ask-person … --run "bash logs/894-release-1310.sh"
--check tag:native:v0.1.96` (my own run of the release was REFUSED by the classifier; the Pult is blocked from Spain — Roma presses it in the
panel on the Mac or says «выпускай сам») → after ===RELEASE_DONE=== the servers' window (fractera.ai first; walled-bot gate before/after)
→ on fractera.ai: the factory card must appear by itself (894-6 live proof) → Rediska → QR → second phone (894-5).
**Roma's words this session (verbatim):** 2938 «В работу немедленно жду с нетерпением»; 2951 «опиши … в диалоговом окне … добавь туда
кнопку что это такое зачем нужно»; 2959 (blocked domain → step 896 intake, he said 2961 «пропускаю … возвращаемся к тестированию»);
2964 «никто мне не предложил ввести логин и пароль … мне никто не отвечал» (the admin of dqtfc was set 2026-12-01 23:51; the bot waited
for a drain); 2966 (free elements, deferred activation, ≤3 buttons — in the plan §7); 2978 «должен быть ещё выбор языка … и должен быть
ещё переключатель использовать подписку узла. Не надо меня предупреждать … промежуточный пробный этап» (done; I said the provider rule in
ONE line, the switch is OFF by default; on a server it needs the wall 811 — not built); 2979 «увидеть я смогу только если мы обновим сервер
… большую часть можно пройти здесь?»; 2982 «расход токена … в пять или 10 раз больше чем вчера» → answered: my 560k window + a cold cache
after 3 h silence; this reset is the cure — keep the next session small.

**Clues:** a one-off drain from the terminal: `node <scratchpad>/drain-once.cjs` pattern (bot-factory.drain with saveToken + access +
restrict) works because the core already runs every born element's idle reader; the menu button then needs `npm run tg-app -- menu <id>`.
The Pult forbids `innerHTML` (tg-app test) and needs `\\/` in regexes inside template-literal SOURCE. Test tokens: 35 chars after the
colon. `getMe.can_manage_bots` proves management; `getManagedBotAccessSettings` → `added_users`. ✗ My session went silent 18:13–21:21.
Open from before: the OpenAI key form c4a5bf83; the Exa key card ca4f8d25; step 895 (language at birth), 896 (blocked domain → chat).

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
