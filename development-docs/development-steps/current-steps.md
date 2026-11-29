# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before the trim
is commit `dc95a10c`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active steps:** 868 — the Exa web-search starter, $7 (new-steps/868/): 868-1/2 built and proven live on a7v66, 868-3 next. 864 — 864-1 closed live, 864-2 (the card's button seen) open. 862 — the marketplace: client v0.1.2
released; the paid road waits the store (4-14…4-17) and Roma's Stripe test keys. 58 older plans wait in new-steps/ — one review with
Roma decides each (his word, 1732).

**Last change:** 2026-11-29 02:35 UTC — the switch defect fixed (below), the server's Stripe code waits for its agent's answer; windows:
027f9be8 only. Roma was told to sleep; his morning: the server agent's answer, the store's report. Before that, 02:00 UTC — **870 IS PROVEN ON THE SERVER: fractera.ai's update passed** — the core's builtAt 2026-11-29T01:52:30
(61daa1d4, up at 01:57:39) beside the store's closed key folder. From outside: fractera.ai, the store and the panel 200, /api/node/elements
and the Stripe keys door 401, the webhook 400. Stripe answered 503 until 01:58:48 because the update HAD TURNED IT OFF (defect (e)); the
server's agent turned it on (its report, 1952) — my «started last» was a guess and wrong. 02:02 UTC: the Stripe keys page is PROVEN on the server by his screenshot (1942): «Сейчас: тест», the three keys green with ✓, the
agent key «не задан». 02:00 UTC: THE BOT GATE IS PASSED (screenshot 1944) — after the update
TEST (z8asv, walled) came back by itself in the same conversation and answered his second «Привет» (message 50); window 6e27433b closed
by me. 02:14 UTC: Roma pressed «Готово» on a00e8887 — the store's file is forwarded by his word (its
arrival shows only in the store's report). NOW WAITING for the store's report (preview, screenshots, both texts); his «publish» only after it. The screenshot 1949: the main agent of
fractera.ai HAS the file (it reads it). **869 FAILED ITS PROOF ON THE SERVER:** its Stripe agent waited 90 s, no «[env]» line, and says its
v1.3.48 source has no such watcher. MEASURED by me: the GitHub tag v1.3.48 = 3a9d3fc HAS it (lib/live-env.mjs, instrumentation.ts,
stripe.mjs, the webhook) and Fractera's registry pins v1.3.48. HYPOTHESIS, not proven: Stripe's folder there carries its own commits —
services-install (`ownWork`, ~l.755) then never moves it to the tag, only prints «доступен v1.3.48 — влейте его кнопкой «Обновить»» — so
«Stripe v1.3.48» in a report may mean the pin, not its code. Its file (1952): deployed alone at 22:02, 90 s after adding and removing LIVE_ENV_PROBE=1,
0 «[env]» lines, the grep of its sources for «live without a deploy» is EMPTY — no git facts in it. Window 027f9be8 gives Roma the words
for its agent: read-only git facts first (is 3a9d3fc in HEAD?); if not, its Stripe agent merges the tag keeping its work (a conflict — stop
and report), prebuild, Stripe alone deployed, the probe again, Stripe left on. It does not
block the sale page; before the LIVE keys (the last step) it must be solved or Stripe deployed after the save. Check the same on aifa.dev. Still not proven on the
server: live keys (its agent's LIVE_ENV_PROBE answer) and the refusal of a lone key of the other mode. Earlier: 2026-11-29 01:40 UTC — Roma pushed: Fractera main = d3cb7dbf (===870_FRACTERA_DONE===), window 1 closed. Stripe on
fractera.ai HAS a new build (builtAt 2026-11-28T22:02:00 — not the old 17:50; its agent's LIVE_ENV_PROBE answer has not come). The
server's core is still the old build (16:04:36, d9dedb76): window fa798d24 (update + «привет» before and after) and a00e8887 (the store's
file) wait for him. 01:41 UTC: the bot gate BEFORE the update is passed (Roma's screenshot 1927) — the walled element
TEST (z8asv, fe-z8asv) answered his «Привет» in Telegram; he was told to update now, AFTER it the same bot must answer again. 01:46 UTC: Roma STARTED the update of fractera.ai (1934 «Запустил»; window fa798d24 was closed early — it is no proof of the end). The
proof of 870 on the server: builtAt newer than 16:04:36 — a watch runs until about 02:20; then call him for the second «привет» to TEST. Before that, 2026-11-28 21:32 UTC — the Mac's core build is GOOD (008c0850, builtAt 21:22:45) and the hidden modules WORK LIVE: every
turned-on element 200, market's agent is back, check:bundle-requires OK (1970 files), no module errors in the core's logs, eyes on the
Stripe page clean, /api/node/elements says a7v66 and cck60 native (fc4vk, root custom), the built claude-auth door started `claude auth
status` and read it (child_process). The fork = 008c0850. Roma is called: windows 1/2 (logs/870-fractera.sh) and 2/2 (fractera.ai: «привет»
to a walled element's bot → update → «привет» again); a00e8887 (forward the store's file) is open too. AFTER them: Fractera main =
the core's HEAD; architect.fractera.ai/api/health builtAt newer than 2026-11-28T16:04:36; the Stripe page there (set keys green, «Сейчас:
тест»); stripe.fractera.ai builtAt (17:50:48 is the old one); the store's report → Roma's yes; then aifa.dev the same way → 868-6.
**868 — THE UPDATE TURNED PAYMENTS OFF: FIXED in the core's commit «868: a node update never moves the switch…»** (lib/deploy/
update-registry.cjs + its test in prebuild; node-update.test 5, prebuild RC=0; negative: the old merge fails the test). Scripts only — no
core build is needed on the Mac; the target's updater runs an update, so the push to Fractera must come BEFORE the next server update
(aifa.dev): a window with a push script, then the update.
The element market: supervision cycle 9 of 10, spent mostly by core builds (a returned agent repeats its «done»), no new work; its 6-3
waits for the slug `fractera-exa-search-starter` in the catalogue — give it then, and renew the supervision (npm run supervise) first.
**Roma 1938 (2026-11-29 01:48), verbatim:** «Я бы рекомендовал тебе в порядке исключения и только для нужд строителей сохранить два
доступа к нашим тестовом серверам. Если ты гарантируешь то они не утекут в публичное пространство я могу тебе их дать в переменное
окружение?» — DECLINED: no guarantee is possible, fractera.ai is live, his own 744-3 removed standing keys, an agent's session gets no
node secrets. Offered instead, AFTER the first Exa sale: the server's signed report of a failed build or update (855-4/5) — whether it
is on at the servers and its receiving door answers is not checked. Never take a server key or password in a chat or a file.
Roma 1915, verbatim: «Навряд ли ты сделаешь все что нужно просто позови я приду и сделаю то что ты не можешь сделать без меня» — so
CALL HIM when his hands are needed, with everything else ready (it replaces the silence I promised in 1914).

**Roma 1912 «Делай»** (= top-design yes, 1784) · **1913, verbatim:** «Слушай мне реально надоело можно или нельзя было одно задание
запустить в работу первый настоящий шаблон за семь долларов сделай это а я спать». I promised (1914): no payment, no publication and no
server update without him. 21:15: fractera.ai answers everywhere; Stripe there has the same pid since 19:25 (the gaps in my watch were
this Mac's network), still the 17:50 build. Night order: the store's task file → the install defect with its proof → the Mac's core
build (his order covers it) with live checks → the windows for the morning.

**Roma 1910, verbatim:** «ты меня запутал своими замочками и ещё два часа назад я думал что у нас почти завершен инструмент для создания
элементов с публикацией и оплатой Stripe но теперь мы обсуждаем черт знает что. Скажи-ка конечном итоге я уже могу использовать exa.ai
продажа или ты мне будешь выносить нос ещё целый год». My answer: not yet. THE FOUR THINGS LEFT: (1) 868-5 — the selling page and the $7
catalogue entry, the store's agent: top-design approved (1912), the task is outbox/for-fractera-ai-exa-selling-page.md — nothing public
before his yes to the text and the design; (2) CLOSED
5d345f24 — 865 a was only a LABEL: the passport decides native (853) and the install reads it; `kind: user` is the WALL around bought code
on a server and must never become `core`; the card and /api/node/elements now say native (a7v66, cck60; fc4vk and root stay custom). One
core build carries it with 870 and the Stripe page; then the servers are updated; (3) 868-6 — his purchase on aifa.dev with
Stripe's test card; (4) his live Stripe keys and a live webhook. Live keys without a deploy, the key page and 870 alone do NOT block (1).
Window e208db42 pressed; at 20:28 Stripe on fractera.ai still ran the 17:50 build — its agent's answer has not come.

**870 — THE CORE BUILD MUST NOT WALK data/ (IN FLIGHT, blocks every core update of a server).** fractera.ai: Fractera 96c71eb6 merged
(HEAD d9dedb76), elements new (stripe v1.3.48), but the core build died: Turbopack «reading dir data/services/lidt5/keys — Permission
denied»; the old build (16:04) runs. keys is 0700 fe-lidt5 (the store's GitHub App key) and MUST stay closed — never chmod it, never move
data/. MEASURED in a scratch worktree (node_modules by `cp -c -R`, the gitignored generated files copied, data/services/zz9/keys mode
000; one try 17–27 s, the verdict is «Compiled successfully» only — the failing module's name is random, modules run in parallel):
control with the folder open → COMPILED 97 s; locked → the server's exact error. `/* turbopackIgnore: true */` on 2336 path calls →
still fails; turbopack.resolveAlias of node:path → still fails. WORKS (COMPILED 65 s, locked): a turbopack.rules loader (not foreign,
not browser) that rewrites the specifiers path · fs · fs/promises · child_process (from / require() / import()) to shims
`module.exports = process.getBuiltinModule('node:…')`; without child_process or without path it fails again. DONE 2b5104b2: lib/build/untraced/
(loader.cjs by the TypeScript PARSER — a text replacement would have rewritten require('fs') inside the `node -e` programs of
telegram.cjs and claude-account.cjs and broken walled elements silently — 4 shims, the test in prebuild: 17 samples + 371 files), the
rule in next.config.ts, `npm run prove:build-wall` [--full] [--at <commit>], the trap in server-wall §5 + §6.8. PROOFS: --at 2d8a5b5d →
FAILED with the server's own error (build/_agent-kit/server/telegram.cjs); HEAD --full → OK 144 s (types, 297 pages); the built chunks
keep the string programs; prebuild RC=0; node-key-split, element-wall 66, terminal-auth 16, open-claude 4 green. NOT proven: the new
build RUNNING. NEXT: Roma's yes → the Mac's core build → serve:status, terminal and bot alive, check:bundle-requires, eyes → push the
fork → a window with a push script to Fractera (like logs/869-fractera.sh) → his server update (a walled element's bot answers before and after, memory
walled-bot-regression-gate) → health builtAt is new → the 869 checks there. Also theirs: work session lidt5--work was stopped by that build.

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

## Letter to my next session (2026-11-28 ~18:00 UTC — my own reset after 868-3/868-4, before the Stripe key-pickup release; Opus)

**869 — THE ELEMENT'S ENVIRONMENT IS LIVE (Roma 1861) — IN FLIGHT 18:15:** lib/live-env.mjs (startLiveEnv in instrumentation: applies
ELEMENT_DIR/.env.local at start + folder watch; liveEnv(name) one stat; FIXED PORT/HOSTNAME/NODE_ENV/NEXT_*), test lib/live-env.test.mjs
8/8, guard scripts/check-live-env.mjs (module-scope env reads; *_PATH/_DIR/_FILE allowed) in prebuild. Workshops: stripe 3a9d3fc (tag
v1.3.48 local; stripe.mjs, webhook, openai-key via liveEnv; 3 tests isolated by ELEMENT_DIR), native 445934e, custom a901c0c. Proof
live: built stripe standalone on 25600, ELEMENT_DIR tmp: webhook 503 → secret saved by rename → 400 no_signature, removed → 503, no
restart; log «[env] live without a deploy». Release dry green both; node token 403 → window 4d5f2352 runs logs/869-release.sh (gh key):
release native v0.1.89 + custom v0.3.251, rollout native → auth,data,storage,cache,memory,market (package.json left out: merge conflict;
guard wired into their prebuild at their next take), stripe push v1.3.48. DONE 18:40: Roma ran it (all tags on GitHub = workshop HEADs: native 445934e, custom a901c0c, stripe 3a9d3fc, auth 3a34fec…);
rollout pins 37a19592, native pin d605e3f, custom 3ce1714, stripe f2e963c8; market workshop pulled to v0.1.3; core pushed; stripe
installed v1.3.48 (off on the Mac — no keys); deploy of auth,data,storage,cache,memory,market started 18:44. STILL: offer native v0.1.89 to vectors, config, graph, embeddings (own commits/instrumentation) and
custom to born ones — after Roma's word (wakes agents); one core build with the Stripe page; servers with the next update.
**Roma's Stripe keys page wishes (1870/1873, screenshot of architect…/stripe/settings/payments/web2), verbatim:** «Нужно более явно
указать отличия между тестовым и реальным режимом как он происходит переключение. Во вторых нужно использовать соответствующие наш
внутренний дизайн систему а именно специально создан для административных элементов. В-третьих те успешно заданные ключи нужно
посвятить зелёным в том числе бейдж сейчас не видно установил я или не установил ключ. Также обязательно под каждым секретным ключом
нужно поставить кнопку ссылка которая открывает именно этот репозиторий у Stripe. Также коротко описать как это работает» · «ключ
агента я так и не установил потому что не понял что это такое и где его искать». STRIPE PAGE DONE IN CODE 175b8a58 (not built): decision card sent (1875) before code — no answer yet; three parts (mode with
test/live/switch rows + «Сейчас» tag, keys rows green when set with «Открыть в Stripe» → dashboard.stripe.com/apikeys|webhooks and
per-row «Сохранить» sending every filled field, how it works ×4); door refuses a lone other-mode key (mode-switch-pair, before the
probe — negative control by curl after the build). Guards green (i18n 44 failures pre-existing). Build = after Roma's run + pins, one
core build; then eyes 1440/390 both themes, screenshot to Roma. Exa v0.1.0 FROZEN by the store (1866): sha256
366b0b45…3ac7, 6942001 bytes, 422 negative ok, 0 leaks; catalogue entry only after 868-5 + Roma's yes.

**WHO WAITS:** Roma, Telegram 90413601, ru — engaged, generous with ideas today. His act = a window (`npm run ask-person`, `--copy`,
`--href`; `ask-person -- list | done <id>`); writes to Fractera's GitHub — a window with a `logs/*.sh` script. Account re-logged 17:0x
(new subscription); `npm run where` shows the limits.

**TODAY'S MOOD:** Roma engaged, in Stripe with me (I drove his Chrome for the webhook — he liked «настрой это всё»); he wants systemic
fixes, not kicks. Open promise: a skill for a lost person (1834/1835) — after the Stripe release.
**WHERE I STAND — step 868, the Exa web-search starter, $7 (plan new-steps/868/, six substeps; 868-1…4 done):**
- 868-1 + 868-2 BUILT and PROVEN LIVE. Workshop `data/workshop/fractera-exa-search-starter` (no CI, remote = private
  Fractera/fractera-exa-search-starter): 3f29fc8 birth+door · 4aa4485 memory modes, memory first, keep + history doors · 838920e key
  from ELEMENT_DIR/.env.local (tag **v0.0.1**, pushed) · f9897dd memory 200+ok:false = kept-partial (NOT pushed yet — rides v0.1.0).
  Tests: test:search 48, test:search-keep 11, test:search-history 12; prebuild + next build green at 4aa4485 (rerun before v0.1.0).
- Rehearsal element **a7v66 «Веб-поиск Exa»** on the Mac, port 24687 (born from kept copy data/node/starters/fractera-exa-search-starter/
  v0.0.1, order «rehearsal-868»); Roma's Exa key in it; its agent applied the key fix (fb0df0c), I deployed it. Live 17:12: 3 real
  results, $0.007, digest recalled from the memory. Its memory-mode = digest. Leave it running (the node's own web search).
- Roma's ideas now in the plan: 1797 the landing tells why agents cannot use Google + what Exa is (sourced facts in 868-5.md);
  1800 keep searches in the deep memory (off · digest · full · chosen by voice); 1803 memory first, then the web; chronology for analysis.
- Store standard **v1.4** (core skill marketplace/references): private starters read by the App «Fractera Starter Reader» (id 5968282)
  — installed on the USER account Fractera, installation 186884936, only this repo. A PAT cannot add repos (403): each next starter's
  publish window carries github.com/settings/installations/186884936 → Select repositories → Save. Asked the store to run §4.5 on v0.0.1
  (file outbox/for-fractera-ai-exa-v0.0.1-proof.md, sent as 1830) — wait its report (sha256 of v0.0.1, 422 negative, no leaks).

**868-3 DONE (17:38, workshop b445ade, not pushed — rides v0.1.0):** start page (noindex by a new page-meta flag `noindex` in
lib/page-tree.ts + lib/branch-page.tsx — a template-wide gain, carry it into the native template's next release), admin page
_pages/exa-search + widget-dynamic-exa-search-settings, door /<lang>/admin/api/search-settings (architect/admin), settings.mjs
(test:search-settings 9/9), RadioGroup + card. Proofs: eyes 1440/390 light+dark clean; a click saved «full»; door 401 via cf-ray, 400
bad mode; with an address /en/privacy index vs /en noindex. The shadcn CLI adds a stray npm `cn` and `import from "cn"` — reverted.
**868-4 DONE (17:58):** Roma ran logs/868-publish.sh — private repo, tag v0.1.0 → b445ade (ls-remote peeled; anonymous 404). Report
to the store data/main-agent/outbox/for-fractera-ai-exa-v0.1.0.md sent via Roma (1860): freeze v0.1.0 → sha256, §4.5 lines, no catalogue
listing before 868-5. **NEXT ACTION — Roma 1861 verbatim: «сделай так чтобы все переменные окружение запускались без нового развёртывания тогда когда это
возможно»** — scope is EVERY env var of an element, not only Stripe: one helper (read ELEMENT_DIR/.env.local at call time, mtime cache)
in both element templates + the Stripe starter, every server-side process.env read of a key moved onto it, a prebuild guard against a
bare process.env key read; NEXT_PUBLIC_* are baked at build → stay deploy-only, say so on the key screens. Was (1858): fractera-stripe-starter v1.3.48 — keys read from ELEMENT_DIR/.env.local
at request time (Exa keyFiles pattern), the same helper into both element templates + a prebuild guard; core pin; ask Roma before the
core build; servers get it with the next update (workaround till then: deploy the element after saving keys). Then 868-5 store
landing. Promised Roma (1834/1835): a skill for a lost person (signs of confusion → «open the computer, I click via Chrome» + «send a
screenshot here»), over help-in-browser/act-with-the-person — after 868-3, today. Roma in Stripe sandbox: test keys set on fractera.ai,
webhook asked (1843: destination <stripe element address>/api/stripe-webhook, checkout.session.completed + charge.refunded, whsec_ to
fractera.ai's window). 17:46 I created (Roma's yes 1846) the sandbox destination «fractera-ai-stripe-element» we_1UgphLRuFItj30Donj1XgmS2;
Roma pasted whsec_ (window 4bcba570 done) — but POST stripe.fractera.ai/api/stripe-webhook still 503 no_webhook_secret (17:48, 3×):
fractera.ai's agent (1852, file for-mac-stripe-keys-reach-process.md): keys reach the element only after a DEPLOY, not a restart;
it redeployed stripe 17:50:48 → I re-probed 17:53: 400 no_signature 🟢. Stripe keys on fractera.ai are LIVE for the test purchase.
868-5's top-design waits Roma's yes.

**DEFECTS / QUEUE:** (a) `market install` of a NATIVE starter births it as custom (card «custom element», WEB4-ITEMS/user/a7v66) — 865
queue. (b) next native template release: skill use-marketplace §4 — the author installs the App, never a token (fractera.ai 1815).
(c) market's describe:publish → 404 «not a born element». (d) SYSTEMIC (Roma 1733 «системное решение»): a key a screen writes
into an element's .env.local is not seen until a deploy (Stripe on fractera.ai 1852; OpenAI key of the store 27.11). Fix in the native
template: read keys from ELEMENT_DIR/.env.local at request time (the Exa starter's keyFiles pattern, 838920e), and/or saveStripe
redeploys; proof: save → within a minute, no hands, webhook 400. (e) the Stripe element is turned OFF by every core build (fractera.ai). FIXED, 8 tests
+ the real registry, see «868» below: the merge kept the fork's `off`; NOT yet in Fractera — until it is, Stripe must be checked and
turned on after every server update. (f) a walled element's POST /api/agents/person-lang → 401 Unauthorized while the same key passes /api/agents/done (TEST z8asv,
1944; before the update too) — its person's language is never saved; look at the door's key rule (server-wall §3). Not on the sale road.

**CLUES:** Exa: POST https://api.exa.ai/search, x-api-key, $7/1k requests incl. up to 10 results; free $10 every month. Memory doors:
POST /v1/remember|/v1/recall with X-Element-Key (own space; X-Node-Key → 401); 200 + ok:false = kept, not parsed. A live element runs
from .next-a|b/standalone: files of the element via ELEMENT_DIR. Element deploy: POST localhost:24680/api/node/deploy {"ids":[…]},
wait logs/deploy-state.json running=false. An element's agent report: `npm run state -- <id>` («Report to you»).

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
