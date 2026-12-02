# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step 893 «the waiting cards of every Mini App scroll sideways with their count» — intake
`new-steps/893-waiting-cards-scroll-sideways-with-a-count.md` (Roma 2827 verbatim); plan next. 892 CLOSED — `completed-steps/892.md`.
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
**What I know already:** my screenshot 2851 used TEST asks WITHOUT `secret`, so every card drew only «Готово» — the real OpenAI card
(`secret.kind openai`) draws a masked field + «Сохранить» inside the card (`page.cjs` askCard l.139-142), `server-root` a text only,
`element-admin` its own form, `copy` a «Скопировать», `action autostart` a button. So the screenshot misled him; still his standard is
new: EVERY card = a button that opens its window (a Telegram Mini App screen / dialog) where the act happens; only a SUCCESS there closes
the card; «Готово» only for a plain notice (a Cron «выпей воды») — and even then a window with the full text first.
**NEXT ACTION (max effort):** (1) read every ask kind in `page.cjs` askCard + `person-asks.cjs` + the custom /tg card (text only, no
action at all!) and the panel's bottom window; (2) check Cron ↔ cards: does `/api/node/notice` (an element's clock) create a card in
the Pult / panel, or only a chat line «⏰»? (grep notice in app/api/node/notice, lib/node); (3) answer Roma: how I understood (his
words back, hop by hop), the sync answer with proof, «yes, intermediate» + the standard as a short plan for 893 (or a new step), one
question at most. Do not release v0.3.258 before his yes.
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
