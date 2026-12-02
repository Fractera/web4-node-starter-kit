# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step 893 (+882) «a card is a window; two carousels; «Выполнить» from the phone» — FINAL plan
`new-steps/893-plan-waiting-cards-sideways.md` (approved, Roma 2874); intakes 893 (2827) and 882 (2548). 892 CLOSED — `completed-steps/892.md`.
Recorded, not planned: 882–889, 880; the diary lives in the core — Roma 2764 «Дневник в работу не берём».

## Letter to my next session (2026-12-02 ~12:00, written at effort high after a 60 % window)

**Where it stands — 892 CLOSED (12:20):** rebuild RC=0 (live 944a06eb); templates custom v0.3.257 + native v0.1.94 on GitHub and
pinned; dqtfc took v0.3.257 (4307fe2), deployed; live proofs passed (guard refused dqtfc; dqtfc offered the form first, «why safe» true);
the false refusal of an agent explaining its own open window fixed (`waitingOf`, live from source). Summary `completed-steps/892.md`.
Roma meanwhile asked about Mini Apps (2836–2844): answered — a custom element's `/tg` is its own code, only `_data/menu.json`'s format
ties it to the panel; data never conflicts, code conflicts only on the same lines, resolved by the element's agent.
**893 progress (12:30):** plan `new-steps/893-plan-waiting-cards-sideways.md`. 893-1 DONE c0dedeaf (Pult row; test 22 passed; the page
rendered in Chrome at 390 px: 3 cards [14,308],[330,308] — the next peeks 60 px, a 200 px swipe snaps to 316; 1 card full width 362, no
row; 0 → «Ждёт вас» + calm; screenshot `logs/893-pult-row.png`, sent to Roma 2851). 893-2 code in the custom workshop
(`tg-home-agent.client.tsx` + `tg-agent.i18n.ts` asksCount; tsc clean) — its prebuild → `logs/893-custom-prebuild.log`, then commit.
Roma 2852 «Всё давай в работу» = yes to the build. Core prebuild → `logs/893-prebuild.log`; RC=0 → `serve:rebuild:detached`.
**Rebuild 12:32 RC=0, live 57a05e48.** Window b8ead571 (`bash logs/893-templates.sh`, custom v0.3.258) put 12:33 — HOLD the release and
the dqtfc offer until Roma's question below is answered (he calls the current cards intermediate).
**ROMA 2860 (12:33, verbatim — answer at effort MAX, he asked for it):** «Стоп! Что это за карточки? Почему у них одна кнопка? Я не так
давно в одном предыдущих задании очень сильно с тобой ругался как раз из-за этого что значит кнопка готово как она связана с решением
задачи карточки она не несёт ту пользу которая должна нести должно быть кнопка которой вызывает то самое приложение в котором я ввожу
ключи и именно там в случае успешного повторяю только успешного ввода ключа внутри этого окна я закрываю кнопку и карточка исчезает. А то
что ты написал готово это интерфейс для обычного уведомления например если сработало уведомление Crоn выпить воды ты его показал здесь то
тогда до кнопка готова это то что нужно. Хотя даже в этом случае я должен открыть говая окно или мини приложений в котором я изучу
полностью всю информацию то есть стандарт к которому мы должны прийти с карточками это всегда во всех случаях открытия диалога в окно
внутри которого я совершаю действия и если если совершаются успехов это приложение закрывают карточку. Что строки / Скажи как ты понял
проблему? / Скажи на текущий момент карточки и Cron события синхронизированы? / Чтобы ответить на этот вопрос переходи в режим
максимальных усилий в размышлениях. / Текущее решение я даже смотреть не буду я считаю его промежуточным согласен со мной?»
**Found at max effort (12:45), sent to Roma as the answer to 2860:**
- Card kinds today (`lib/node/tg-app/page.cjs` askCard, `components/architect/person-ask-card.client.tsx`): key (env/openai) — a field +
  «Сохранить» INSIDE the card, closes only on a successful save (no window; in the chat the web_app button «Ввести здесь, в Telegram»);
  element-admin — e-mail+password inside; autostart — the button does the act, closes on success ✓; server-root in the Pult — text only,
  NO button 🔴; copy (a command), href, signin, plain — «Готово» by a press, nothing checks success 🔴 (except `check claude:<id>` 833-6
  and `market` 881-3, which closeAsk verifies); report — its own modal ✓ (panel). Custom `/tg` «Ждёт вас» — bare text, no button, no
  close 🔴 (`state.ts` l.141 gives only text+at).
- Cron ↔ cards: NOT synchronized. Every clock event (element clocks via `/api/node/notice`, my calendar `runner.ts`, deep-memory reminders,
  `missed`, `load`, `account`, `work`) is only a Telegram message «⏰ … · <agent>» (`lib/main-agent-cron/notice.ts`, no reply_markup);
  no card anywhere; `data/node/notices.jsonl` keeps no words (11 lines: at/from/kind/ok/sent).
- The same pain = intake 882 (Roma 2548, 1 Dec: «только одну кнопку готово что в принципе уничтожает уведомления») — recorded, never
  planned; today I slid the old cards into a row.
**Proposed to Roma:** 893 + 882 → ONE step «a card = a window»: one main button named by the act opens its window (Telegram: a Mini App
screen / the web_app form; panel: AppDialog) with the full text and the act; success checked by the node closes the card; no «Готово» for
acts; Cron events become cards of kind «notice» (tap → window → «Понятно»), one source for the Pult, the panel and element Mini Apps; the
same in the custom template. First proof on the live key cards (OpenAI c4a5bf83, Exa ca4f8d25). Plan + a mockup before code. Asked ONE
question: a Cron event — the chat message (it pings the phone) with a button to the same window PLUS the card — yes?
**Roma 2864 (12:47):** Cron stays in the chat feed with the clock, AND a SECOND carousel «Уведомления» in the Mini App — «две карусели это
нормально». **Roma 2865 (12:49):** can the Mini App push when a Cron event fires on a sleeping phone? — Telegram's own doc (core.telegram.org/
bots/webapps, read 12:50): «Like bots, Mini Apps support … delivering tailored push notifications to users» = the bot's message is the
push; `sendNotice` sends without `disable_notification` → a push with sound already today (unless the chat is muted).
**Plan rewritten** `new-steps/893-plan-waiting-cards-sideways.md` (893+882 merged, 8 substeps, 893-1 done); mockup `logs/893-mock/1..4.png`
(home with two carousels, the key window, the command window with «Проверяю…», the notice window). Window b8ead571 DROPPED (the release
will carry the whole step).
**Plan + mockups + push answer sent 12:53 (2867–2871), asked «Начинаю по этому плану?» — no answer yet.**
**Roma 2872 (12:53, verbatim):** «Скажи а выполнить команду с восклицательным знаком из терминала мы не сможем отправлять? Сейчас это
требует мне находиться всегда в зоне видимости компьютера это очень ограничивает свободу особенно если я использую компьютер без экрана
например Mac mini». Facts: my releases with his gh key are refused by Claude Code's auto-mode classifier (857-main, 868-main, 881-tz), so
they are his «!» runs; this session is spawned by the core (`server.js` → claude, pm2), and the panel's page «Терминал» of the main agent
(`/ru/build/terminal`, 200 on https://architect.throughsongs.com) is THIS session — so «!» works from the phone today, clumsy.
Proposed (893-9, if he says yes): «Выполнить» in the command card's window — the node runs exactly the card's script on his signed tap
(Telegram signature + a one-time token, like the key form), output live in the window, the card's check closes it; only the main agent's
cards; only `bash logs/<file>.sh` with its content shown and its sha256 fixed at the card's birth (changed → refused); no sudo, nothing
interactive; never pressed by an agent. Not a bypass of the classifier: the same human decision, moved from the keyboard to the phone.
**Roma 2874 (12:57): the plan APPROVED, in work today** — the FINAL plan is `new-steps/893-plan-waiting-cards-sideways.md` (9 substeps,
893-1 done; «Выполнить» is 893-4; his purchase test (881) comes right after this stage — keep the market card working). He re-asked about
push (missed my 2871) — answered again in plain words.
**Done (13:20):** 893-2 eeb76684 (notices store, test 5), 893-3 2092432a (claim/again/`--check tag:`; tests 27; the real tag check
v0.3.257 ok / v0.3.999 «no … yet»; a flag as a window's title refused), 893-4 59f64ad5 («Выполнить»: `lib/node/person-run.cjs`,
`--run`, Pult door `run`/`runStatus` with a launch ≤ 1 h; test 5 with a real detached run; DEVIATION: no «Выполнить» in the panel —
localhost opens it without sign-in). Nothing built yet — all of it waits for the ONE core build after 893-8.
**893-5 DONE 7c00881f (13:15):** `page-window.cjs` (askTile / noticeTile / askWin / noticeWin / runBox / claim / Back / `?open=`),
state passes href/check/market/report/run(+script)/claimedAt/again and `notices`; door `seen`; `load` kept as a notice (DEVIATION: its
«Усыпить» card is a step of its own); eyes on the real page with a fake door: every window, run → closed, claim → «Проверяю…», Back,
«Понятно» → «Уведомления · 1», `?open=notice:` — 0 page errors (`logs/893-eyes/*`, sent to Roma 2876–2879). Lesson: `.tile` was taken
by the element icon — my class is `.wt`.
**Done 13:25:** 893-6 25d2d4d9 (chat «📲 Открыть»), 893-7 a05625ec (panel claim), 893-8 core part d1126639 (act-with-the-person +
element law SOURCE — templates not rendered yet), 893-9 core part a038a073 (element door `my-agent` POST {act: done|seen|entry, id}
via `own-card-act.ts`; `ownAgentOf` passes full asks + its notices; an element's notice ALSO to its own bot with «Открыть» →
`<site>/tg?open=notice:<id>`; its ask messages from its own bot → `<site>/tg?open=ask:<id>`). Roma 2880: parity for custom elements is
a condition of «done»; 2882 «полностью согласен» with: its events to its own bot + duplicated in the main Pult, «Понятно» closes both.
**13:40:** the core prebuild failed once on my own line (an element-bot send without the 639 mark) — fixed (commit «639 «остаётся»»),
rerun → `logs/893c-prebuild.log`. The custom workshop (uncommitted yet): `tg/api/agent/route.ts` (notices + POST {act,id} → core),
`tg-wait.client.tsx` + `tg-wait.i18n.ts` (two carousels, AppDialog window: key → the core's form with the launch kept by the bridge in
sessionStorage `tg-init`; claim; «Понятно»; `?open=`), `tg-home-agent.client.tsx` uses it, `widget-static-tg-home` passes waitUi +
appDialogUi, `tg-bridge` keeps the launch; both workshops: `scripts/ask-person.mjs` `again`, ask-core / act-for-the-person /
use-marketplace words, CLAUDE.md + seal rendered. Template prebuilds → `logs/893-custom-prebuild2.log`, `logs/893-native-prebuild.log`.
`logs/893-templates.sh` written (custom v0.3.258 + native v0.1.95).
**13:55:** all green — core (893c failed only on the words guard: `display='block'` → `''`, 55b6cb76; every later step run alone: RC 0),
custom workshop 8de24b7 (prebuild RC 0 after widget ids + parts map), native 0a27370 (RC 0); `bash logs/893-templates.sh --check` OK.
Roma warned (2883). Core rebuild started ~13:56.
**Rebuild 13:28 RC=0, live dfe64393.** Release card dcf7c299 put 13:30 (`--run bash logs/893-templates.sh`, sha d657741b…, `--check
tag:custom:v0.3.258`); the live panel door lists claimedAt/again. ask-person's printed line fixed 124b7c51. Roma told 2886; by 13:52 he
had not pressed (no `logs/run-dcf7c299.log`).
**RELEASED by Roma's «Выполнить» from the phone (proof, `logs/web4-out.log`):** 13:59:01 `[node/tg-app] run dcf7c299 by 90413601 →
started`; 13:59:27 `not yet — tag:custom:v0.3.258: no custom v0.3.258 on GitHub yet` (the negative, live); 14:00:09 `dcf7c299 done
(telegram)`; `logs/run-dcf7c299.log` ends `===RUN_RC=0===`; tags custom v0.3.258 = ce715051, native v0.1.95 = 765ef296, both pinned.
Roma back 16:22 (2891), told 2892. `template offer custom dqtfc` 16:24 (14 paths).
**NEXT ACTION:** dqtfc's report → `taken custom dqtfc v0.3.258` → deploy → eyes on dqtfc /tg (the owner's local entry) → task dqtfc
«Working process: put a node-notice calendar reminder in 2 minutes» → the main chat «⏰ … · Рома 2» with «📲 Открыть» + the Pult's
«Уведомления» + dqtfc /tg notices → completed-steps/893.md → summary.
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
