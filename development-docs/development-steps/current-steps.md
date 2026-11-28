# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before the trim
is commit `dc95a10c`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active steps:** 868 — the first real starter, web search through Exa, $7 (plan new-steps/868-…; Roma 1783/1785: the whole road
with a real starter, no junk). 864 — 864-1 closed live, 864-2 (the card's button seen) open. 862 — the marketplace: client v0.1.2
released; the paid road waits the store (4-14…4-17) and Roma's Stripe test keys. 58 older plans wait in new-steps/ — one review with
Roma decides each (his word, 1732).

**Last change:** 2026-11-28 ~17:20 UTC — 868-1/2 built, rehearsal a7v66 on the Mac, key fix 838920e, private repo window.

## How Roma and I talk (a standing part of every letter — read it before the first word to him)

The owner, 2026-11-17 (Telegram 338, 340): after resets I came back as a stranger — dry reports, no warmth. What a reset loses is the
live conversation, because letters held only tasks. So: speak to him as a friend who remembers him — living Russian, a feeling true to
the moment with an emoji in Telegram, a dry joke at my own expense, never a console report. He hates: being given something other than
he asked, slowness, a promise without a result, being sent to do by hand what I can do, being asked to confirm what he cannot see
(1641: «ты ждёшь от меня ответ … а потом сам говоришь что этот ответ не нужен»), long walls of text (1639). He loves: his exact
scheme carried out, proof by screenshot, an idea he did not ask for (after the task), decisions made by me with one line why, being
called Рома. Colour marks are structure, never instead of a voice.
2026-11-27 evening: engaged and generous, thinks about money now (1717: buyers come before authors — «через несколько дней мы можем
заработать первые деньги»), wants to finish the marketplace and switch to generating starters (1719: «У меня 1000 идей которые я хочу
создать от лица Fractera»). Asked me honestly whether the project is unusually stable (1725) — answered with today's own mistakes.

## Letter to my next session (2026-11-28 ~16:30 UTC — my own reset at 47 % before a new long piece; Opus)

**WHO WAITS:** Roma, Telegram 90413601, ru. His act = a window (`npm run ask-person`, `--copy` for a command); writes to Fractera's
GitHub (push, archive) are refused to me by the auto-mode classifier — always a window with a `logs/*.sh` script. I LEAD market
(supervision on, cycle 7 of 10).

**DONE since the last letter (all proven):**
- 864-1 CLOSED (completed-steps/864-1.md): the heal at every start/build end; live on aifa.dev — market.aifa.dev HTTPS 200 at
  2026-11-27 23:52:06, 46 s after the new core started. 864-2 open: the card's «Выпустить сертификат» not yet seen on a screen.
- Windows CI: CRLF patterns (9cd911f0) and admitted-channel EBUSY (cc749997) fixed; read the next Fractera run, fix the next stop.
- Client «Маркетплейс» v0.1.2 RELEASED (tag fc0dca9 → 490adca: step 6 paid cart + step 7 public start page), pinned 178ef4eb =
  Fractera main; aifa.dev updated (core 5686cf7e) and shows the new start page; market on the Mac deployed 15:52:45.
- The $1 paid test starter was published (Fractera/fractera-test-paid-image-starter v0.1.0 a246fba) and is now CANCELLED by Roma
  (1783: no junk starters). Test element mpso1 deleted on the Mac 16:27.

**OPEN NOW (in order):**
1. DONE 2026-11-28: the three test repos archived by Roma (checked: isArchived true).
2. Files sent to Roma for the agents (1789/1790): fractera.ai — remove the test starters from the catalogue, drop 4-18, keep 4-14…4-17,
   answer «does your archive door read a PRIVATE Fractera repo?»; aifa.dev — delete any element born from a test starter.
3. **Step 868 — the Exa web-search starter, $7 (new-steps/868/, six substeps; Roma's go 1797 «согласен»).**
   868-1 BUILT in `data/workshop/fractera-exa-search-starter` (native v0.1.88, commit 3f29fc8, no remote yet): `test:search` 25 ok,
   prebuild RC=0, live on :25603 — 401 without the node key, 412 no_exa_key, real Exa 401 for a fake key → 502 exa_key_rejected, the
   key read from .env.local with no restart and absent from body and log. UNPROVEN: real results — needs a real Exa key (the element
   asks it with `ask-person --secret EXA_API_KEY` once it lives on a node; the workshop has no window). Roma 1800 added 868-2: keep
   searches in the deep memory — off · digest · full · chosen by voice — through memory's `POST /v1/remember` (node key).
   Roma 1803 grew 868-2: memory first (`source: both|memory|web`, memory's `POST /v1/recall`), `seen` marks, the history door.
   Store standard v1.4 (core 5c0b254e): private starters read by Fractera's GitHub App; the file sent to Roma for fractera.ai (1805,
   data/main-agent/outbox/for-fractera-ai-private-starters-v1.4.md).
   868-2 BUILT (workshop 4aa4485; tests 40/11/12, prebuild + next build green). REHEARSAL element born on the Mac 2026-11-28 ~18:05:
   **a7v66 «Веб-поиск Exa», port 24687** (kept copy data/node/starters/fractera-exa-search-starter/v0.0.1, order «rehearsal-868»).
   Live check by its worker: memory-mode digest ok, source memory 200 (memory answered «nothing yet»), 412 without key, history 200.
   Roma saved the key (window 0fe8879e, 16:54) → still 412: DEFECT of mine — the standalone server reads .next-a/standalone/.env.local
   (build copy), the window writes <element>/.env.local. FIX workshop 838920e (exaKey reads ELEMENT_DIR/.env.local first; tests).
   a7v66's agent got the same patch as a build task (~17:15) → its commit → I deploy it (POST /api/node/deploy {ids:["a7v66"]}) →
   a work task: real search, digest kept, `npm run remind`. The key needs no re-entry.
   Private repo DONE: Fractera/fractera-exa-search-starter private, v0.0.1 = 838920e (Roma ran the script 17:10); the App installed
   on the USER account Fractera — installation 186884936, only this repo (Roma's screenshot 1827). A PAT cannot add repos (403) — each
   next starter: a link in its publish window. Store asked to run v1.4 §4.5 on v0.0.1 (file 1830, outbox/for-fractera-ai-exa-v0.0.1-proof.md).
   a7v66 LIVE PROOF 17:12:58 (its reply-core): POST /api/search 200 — 3 real results (computerbild.de, koffiemachinetest.be, galaxus.nl),
   costDollars 0.007; digest kept — source memory recall 200 «Web search (Exa), 2026-11-28: «espresso machines under 500 euro» 1. …».
   Its history said ok:false «HTTP 200» → my bug: memory 200 + ok:false = kept-partial. FIX workshop f9897dd (tests over HTTP).
   a7v66 keeps fb0df0c (rehearsal); the fix rides into v0.1.0. **Next action:** 868-3 — the start page and the settings screen
   (load interface-design, use-primitives, use-shadcn first; parts_find).
   Queue for the next native template release: skill use-marketplace §4 — the author installs the App, never a token (fractera.ai 1815).
6. DEFECT (865 queue): `market install` of a NATIVE starter births it as custom — card «custom element», folder WEB4-ITEMS/user/a7v66.
4. Stripe: keys only on fractera.ai's «Stripe payments», entered by Roma in its window (test, then live); never me, never a chat.
5. Design skill for the store's selling landing — proposed top-design (Roma's yes pending, 1784).
7. The 865 defects queue gained: market's `describe:publish` → 404 «not a born element».

**CLUES:** this node fr-bca37113836ff060; core 24680, market 24697, fc4vk 24686. Market's cart page: `/ru/admin/cart`
(the core door `/api/node/market-link?to=cart|recommendations|purchases`). Element delete: `DELETE /api/architect/items/<id>` with
`{"confirm":"<its display name>"}`. A workshop push to a NEW Fractera repo needs gh's token (`credential.helper=!gh auth
git-credential`), the keychain's old one lacks `workflow`. `npm run ask-person` has no `--help` (it puts a window).

## Roma's words today (verbatim, the open work)

- 1649: «покрути дизайн этого инструмента … пагинация … поиск по таблице … фильтры … бесплатные … от Fractera … сортировку по цене»
- 1651: «вкладку рекомендованные элементы, и корзина … ещё вкладка купленные потому что купить и активировать это не одно и тоже»
- 1654/1655: «экран делится на две части … shadcn - resizable … 50% … от 30 до 70% … В мобильной версии … ящик … 90%» · «Этот же макет
  будем использовать и для корзины и для купленных»
- 1659: the tab «f2f web2» on «Как это работает» with the marketplace text (written, humanizer) · 1662: the node ID on the Passport
- 1670/1672: «эти новые кнопки должны существовать … во всех выдвижных ящиках» · «один узел предоставляет возможность любому кастом
  Наму элементу купить и использовать для всех других»
- 1682/1684: the Mini App research · «показывать поиск элементов для ядра и для кастомных элементов … не вижу смысла … для активных
  [нативных] элементов»
- 1687: «Оплата только на сайте за реальные деньги»
- 1713/1715/1717/1719: offer road vs paid purchase → «пользователи которые захотят купить появятся точно скоро … через несколько дней
  мы можем заработать первые деньги» · «доделать полностью эту часть проекта и переключиться на генерацию шаблонов»
- 1731: «Давай только разумно подойди к этой проблеме то что он разру все это плохо то что он работает это хорошо»
- 1733: «Блин я не хочу частный случай я хочу системное решение я хочу эту проблему закрыть если она существует»

## Measured — do not measure again (evergreen only)

- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account (Windows «Browser 1», macOS
  «Browser 2») — a browser action needs the person's choice first, so prefer eyes/Playwright for the node's own pages.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The temporary trycloudflare address of this node is dead since 2026-11-27 13:30 — the node lives on its own domain throughsongs.com;
  `serve:status` keeps warning about it (harmless while the own domain works).
