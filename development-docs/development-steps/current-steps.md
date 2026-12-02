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
883–889, 880, 895 (an element's language chosen at birth — Roma 2924). Roma's purchase test (881) waits until after this.

## Letter to my next session (2026-12-02 ~17:10, written at effort max with a 61 % window)

**Where it stands:** 893 closed and live (core dfe64393; custom v0.3.258 + native v0.1.95 released by Roma's own «Выполнить» from his
phone — the first live use; dqtfc on v0.3.258 proven). AFTER the close, Roma was furious (2902–2910): my card «Создайте Telegram-бота для
«Рома 2»» was a POINTER with «Я выполнил» — dropped. Fixed in code, NOT BUILT: 893-10 85300d8f (`--check bot:<id>` — the card's window IS
`botSetup` (839); closes when `asksTg.bot(ROOT,id)`; every custom birth puts `askElementBot` beside the admin card), prebuild
`logs/893d-prebuild.log` RC=0; the rule «a card holds the act, never points to it» is in skill `act-with-the-person` (f849f701) and both
templates' `ask-core` (custom b8d0819, native 4d18cf7 — AFTER the pins v0.3.258 / v0.1.95 → a release v0.3.259 / v0.1.96 is due, by a
`--run` card). Roma 2914: lessons go into skills/instruction for every clone, NEVER my personal memory (memory keeps only `clone-first`).
dqtfc still has NO bot — its bot card waits the 893-10 build.

**Roma 2924 (17:03, verbatim — the shape of 894; he switched me to max thinking for it):** «на сервере архитектор лично сидит в кафе и
говорит: хочешь попробовать новое приложение? – Давай говорит друг – предварительно архитектор уже создал несколько элементов впрок – он
говорит … посмотри у меня есть кажется элемент редиска он ещё пока свободен я хочу пользователя пригласить. – Агент архитектор говорит
отлично открой Telegram мини приложение по этой кнопке, – агент оркестратор открывает внутри есть QR-код и кнопка поделиться ссылкой –
пользователь друг сканирует QR-код на своем телефоне видит приветственное сообщение придумывает логин и пароль а ещё лучше авторизуется
через Google получай информацию о том что он встал администратором элемента в архитектуре Fractera, ему предлагается скопировать ссылку
чтобы не потерять и нажать кнопку чтобы получить Telegram бот, друг нажимает получает Telegram бот. … QR-кода я могу распечатать и на
брошюре у каждого свой то есть один элемент один QR-код верно? … очень внимательно относись к тому что у нас главный язык английский русский
язык мы добавляем по умолчанию … английский главный во всех кейсах … если нам нужно чтобы созданы элемент поддерживал любой из 82 языков
как это меняет нашу архитектуру … при создании элемента мы спросим пользователя выбери язык … сейчас … русский и английский а в будущем
мы расширим переводы?»
**Answered (2925):** the own domain fits; Spain's LaLiga match-day blocks hit every Cloudflare IP (memory spain-cloudflare-ip-blocks) and
the Mac must be on — a dedicated server has neither (DNS straight to its IP) → the café scene is the server case. One element = one QR =
one admin; first scan takes it, the QR burns, the next sees «уже занят»; lost → the architect reissues. English is the base everywhere
(sources, fallback, development), Russian is in the node's config. 82 languages: platform chrome already has 82
(`components/dialog/app-dialog.i18n.ts`), languages are per element (`NEXT_PUBLIC_SUPPORTED_LANGUAGES` in its env); missing — the birth
question «на каком языке приложение?» (English always + the chosen one) and the template's own texts in it: I recommended LANGUAGE PACKS
(Fractera translates the template's texts once per release, clone-first) + the element's agent translates what it builds later
(skill `translate-pending`, a separate pass, Roma's 2026-09-20 decision). Not yet decided by Roma.

**NEXT ACTION (21:45):** 894-1 LIVE (build A 6bc81b59): factory @throughsongs_factory_bot (can_manage_bots true, Roma's act 17:54);
«Рома 2» got @roma_2_b634_bot by ONE press (17:58) — connected by a one-off drain script (the Mini App closed → fix 4950baf7 «the node
waits itself ≤10 min»), menu button set by `npm run tg-app -- menu dqtfc`; `check dqtfc`: managed · restricted · admitted (architect).
894-2..4 CODE DONE, committed 33e5ef7e + the last commit (free elements: «Отложить активацию» in the admin card (Pult + panel) →
`lib/node/invites.cjs`; Pult: badge «свободен» at the bottom of «Ваши», tap → invite window (QR by `uqr` drawn by the DOM, share, print
sheet, new link, language EN/RU, node-subscription trial switch — Roma 2978); landing `/join` → `/api/node/join` (`lib/node/join/
page.cjs` + `door.ts`, proxy rewrite in beforeDoors, public prefix); notice kinds `bot`, `admin`; `npm run invite -- --list|--any|<id>
[--free]`; integrator skill). Tests: invites 5, bot-factory 13, tg-app 23, person-asks 30, notices 5; narrow tsc RC=0; benches seen
(`logs/894-mock/bench/*`). NOW: prebuild `logs/894-2-prebuild.log` → warn Roma → BUILD B → live run when the domain answers.
🔴 21:30 the own domain is BLOCKED from Spain (Cloudflare proxy IPs 104.21.16.1/32.1 time out; the named tunnel registers fine at mad05/
mad08; the temporary trycloudflare address is dead since 20:47 — «Tunnel not found»). Not the node's fault (memory spain-cloudflare-ip-
blocks); never restart the tunnel for it (the domain watchdog restarts cloudflared every 3 min anyway). Live run: here when the domain is
back, or on a server (its DNS points straight to its IP).
Roma 2978 (21:34) verbatim: «Также помню что здесь у нас должен быть ещё выбор языка ты его не нарисовал и должен быть ещё переключатель
использовать подписку узла. Не надо меня предупреждать … это только промежуточный пробный этап» — done; told the provider rule in ONE
line (system part wins), the switch is off by default. On a server the switch needs the wall (811) — not built.
Defect seen, not mine: the Pult's errors merge lets the bot words override 'bad-format' — a wrong OpenAI key in the Pult would read «Токена в
тексте нет» (bot-setup ERRORS over words.cjs errors). ✗ My session went silent 18:13–21:21 mid-work (Roma 2973 «Ты спишь еще?»).
**The brief (done):** his shape hop by hop → what exists (element admin role
`lib/web4-items/element-admin-role.cjs`, `lib/node/element-admin-ask.cjs`, `lib/auth/element-admin.ts`, sign-in element; Google provider
ready, keys needed — skill `use-auth-providers`; 893-10 bot card; the Pult's cards/windows `page-window.cjs`) → new: (1) LIVE EXPERIMENT
FIRST — a test manager bot (`setMySettings can_manage_bots`), `request_managed_bot` from a second Telegram account: does a non-Premium
user get the dialog, is the bot theirs, does `getManagedBotToken` give the token (fail fast); (2) a one-time invitation per element (link +
QR, burns on use, reissue) as a main-agent card «Пригласить администратора «<элемент>»» whose window shows the QR + «Поделиться»; (3)
the public landing page (on the element? on the core's domain? — decide; English base + ru) — welcome, login/password or Google → the
element's admin (the role), «вы администратор элемента в Fractera», «скопируйте ссылку», «Получить Telegram-бота»; (4) «Фабрика ботов» —
a per-server manager bot read only by the node (no plugin) → `managed_bot` → token → the element's bot connected → access restricted
(`setManagedBotAccessSettings`: the admin owns, + the architect); (5) the languages question as its own substep or step. Mockups (the
Pult's styles, 390 px) of: the invitation card's window with the QR, the landing page, «you are the admin», the bot button. Show Roma →
his yes → code. The 893-10 build + the template release ride with 894's first build.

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
