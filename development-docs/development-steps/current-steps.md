# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before the trim
is commit `dc95a10c`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active steps:** **873-2…6 CLOSED, NOT RELEASED — the release window 46d7078b waits for Roma** — the proof on a real Linux (873-2 and 873-3 closed, not released: the whole node returns by itself, and an
update cut in the middle is taken over at the next start); then 873-5, 873-6, his release, his update of one server, my check, the other
server, and only then the tests. 868 — the Exa starter sold for $7 (new-steps/868/): 868-6 (the purchase on aifa.dev) after the servers are
updated (2176), then 868-7; 868-5c, 868-5d follow. 863 — 863-1 done, the rest queued. 871 — released with 873-1 (closes when 871-8 is summed
up). 872 — z8asv gets no Telegram messages, cause unknown. 866 — the one inbox, plus the questions on my own screen (2116–2117). Open
besides: 864-2, 862 (862-5 not built), 58 older plans — one review with Roma (1732).

**2026-11-30 08:52 UTC — FRACTERA 1.3.0 RELEASED:** `===RELEASE_DONE===`, Fractera main = the fork's main = workbench = 049d579d. Servers
before: architect.aifa.dev 4f0b65b0, architect.fractera.ai d2353e31 (/api/health of `architect.<domain>`; the bare domain is root's).
**aifa.dev UPDATED 09:05 UTC:** release 1.3.0, commit 06726d24 (built 09:03), root 200. Roma's screenshot 2258 (after ⌘R; 2253 was a
stale tab with the old bundle): the calm banner «Узел обновлён до Fractera 1.3.0 и проверил себя» — 873-5/873-6 SEEN on a real server.
**fractera.ai FAILED 09:12 UTC** (Roma 2262 screenshot): «сторожа сборки (npm run prebuild) не прошёл — узел возвращён как был и
проверил себя; копия logs/node-update/2026-11-30T09-12-22-838Z» = the safe return WORKED live; cause unknown (green on the Mac and
aifa.dev → something of fractera.ai's own). CAUSE (its agent's file 2268): `===QUIZ_PLAN_COPIES_FAIL===` — fractera.ai's own
`data/workshop/fractera-native-item-starter` at v0.1.82 (no scripts/quiz-plan*). Its agent ff'd it to v0.1.91 (= the core's copies) before
my read-only request and retried once (stopped by it). Fixed in the core 59d96cf0: check-quiz-plan-copies and node-key-split 847 compare
workshops only on the creator's node (knownOwner); proven both ways on the Mac. **fractera.ai UPDATED 09:31 UTC:** release 1.3.0, commit 2b7ea54f (built 09:27); fractera.ai, the store and the Exa entry 200. BOTH SERVERS ON 1.3.0. Its agent's report 2274 (run 3 started 09:19 by someone, done 09:32:58, failures []): (1) the workshop guard — already fixed 59d96cf0; (2) `saveElementToken` kept the old token's `expires` (f2f-marketplace «expired 01:35» is FALSE: the new …EZUJ has no end date) — fixed in a commit after 59d96cf0, NOT proven live: on fractera.ai after 1.3.1 save a token, the state shows its own date or none. **878 PLANNED, waits for Roma's yes (new-steps/878/878-main.md; Roma 2363 angry: 877's Telegram path is «чушь» — reports died in his chat; he wants: the sender's modal spinner → «Сервер создателя получил ваше обращение» → closes; at the creator a native element on the Mac only that queues appeals, an orange window and a quiet line, «В работу» → the main agent). After his yes: letter + `session -- clear --continue`, then build it in one update 1.3.3. 877-4 drill: aifa.dev's report reached fractera.ai's door (Roma's screenshot: «Отправлено разработчику Fractera»), the second closed by «Не отправлять»; his chat with fractera.ai's bot not confirmed. **FRACTERA 1.3.2 RELEASED (b64f7298) AND ON BOTH SERVERS** (aifa.dev f5f72efa 12:35, fractera.ai 1a67d135 12:40; sites, store 200; the door on architect.fractera.ai 404 = inbox off). 877-4 DRILL waiting: windows c2cfb1f0 (fractera.ai agent: `creator -- inbox on`) and 536dbefb (aifa.dev agent: two drill reports, drill-send / drill-drop) — Roma presses «Отправить» on one, «Не отправлять» on the other; proof = the first in his chat with fractera.ai's bot, the second nowhere. (was: MAC CORE BUILD for 1.3.2 started ~12:20 UTC (Roma 2325 «Давай сделаем сборку»; stand 25/25, prebuild RC=0 on 8608cd9d). AFTER IT: health release 1.3.2; eyes on the report window (stub a report: `npm run creator -- report …` on the Mac is skipped? — the Mac is the creator node: put a test report by hand into a scratch, or stub the doors in Playwright) and on the glossary; 877-5 (Roma 2327: behaviour defects — the person's command «сообщи разработчику Fractera», the main agent's rule, never the memory's content) as skill + commands.json; release window `logs/877-release-132.sh`; servers; then the drill (Roma 2325): fractera.ai `creator -- inbox on`, aifa.dev a drill report → «Отправить» → Roma's chat; a second → «Не отправлять».** **877 IN WORK (plan accepted 2319):** 877-1 b86c5d23 (door → architect.fractera.ai; `creator -- inbox on` via the node's own bot), 877-2/3 53851a83 + skill (every failed update queues; agent enriches why/result/fix; window «Открыть отчёт» → modal → «Отправить»/«Не отправлять»; creator-channel test ±, stand e/i ±). Also glossary (20692ed0, 9b651e4c: Глоссарий, element admin, wall, own computer/server, product quiz). NEXT: full stand alone, prebuild, ask Roma for the Mac build, eyes on the report modal (stub a report) and the glossary, RELEASE.json 1.3.2, his release, servers, then fractera.ai's agent runs `npm run creator -- inbox on` on Roma's forwarded word, a real report from aifa.dev → Roma's chat (877-4). **855 creator channel, measured 11:35 UTC (Roma 2307 asked the chain; answered 2309):** BROKEN twice — DOOR `https://fractera.ai/api/creator/report` hits root (401), the core `architect.fractera.ai` → 404 (no `data/node/creator-inbox.json` there); and only a failed core BUILD triggers a report (a guard refusal or a returned update — today's case — never). Offered a fix plan; waits for his word. **BOTH SERVERS ON 1.3.1:** fractera.ai 7eceb30a (built 11:14, up 11:20 — updated before aifa.dev, by Roma or its agent), aifa.dev 6967ac66 (11:32); site, store, Exa entry 200. After-update checks still open (need fractera.ai's agent via Roma): a token save shows its own date; «!» in an element's window. Next by my order: 876 (plan accepted 2285) or the 855 fix (offered 2309). **FRACTERA 1.3.1 RELEASED (===RELEASE_DONE=== 865bba6a = Fractera main = the fork's main = workbench). Window 8b2f3cc2: aifa.dev first (a watcher for release 1.3.1), then fractera.ai.** MAC BUILT 10:41 UTC on 1.3.1 (42079eae, /api/health release 1.3.1); SEEN: the banner row on one centre line (logs/eyes/2026-11-30T10-44-02-003Z.png, centres equal), the take modal (logs/eyes/875-take-dialog.png). RELEASE WINDOW for `bash logs/874-release-131.sh` (--check passed 10:47). After his «Готово»: ===RELEASE_DONE===, both mains, then aifa.dev then fractera.ai (fractera.ai: check the token date after a save; «!» in an element's window). Polish next build: a refused update's preflight line repeats the cause.** (was: MAC CORE BUILD STARTED ~10:50 UTC (Roma 2296 «Делай сборку»)** on the 1.3.1 code (stand 25/25 alone, prebuild RC=0 logs/prebuild-131.log; stage 0 kept frozen — take travels as FRACTERA_TAKE_FRACTERA=1). AFTER IT: serve:status; /api/health release 1.3.1; eyes on the banner row (architect page) and on the take dialog (a scratch Playwright with /api/node/update stubbed to a refused update with conflicts); screenshots to Roma; then the release window (a logs/*.sh like 873-release-2.sh, for 1.3.1) and the servers. **1.3.1 IN WORK (Roma 2287 «Вноси и продолжай работу»; the order is mine, 2285):** done on workbench — 874 «!» 42de3405, banner row 8c703aa5, workshop guards 59d96cf0, token date c76ca242 + fallback a7f7b639, queue b 70f4fe28 (core-guard ±), notice cause 0b57aa12 (case m ±), uncommitted native edit 03c9896b (stand case w ±), root rule in both skills 6b6c41b2. 875 BUILT after his «Да» 2292: updater --take-fractera (stand x, y; c stays the negative), the runner, the door `take: true`, the banner button + AppDialog (b4a42620); RELEASE.json 1.3.1 written. Left: Mac Stripe on v1.3.49 (done); the full stand ALONE (logs/node-update-stand-875.log — never run stand subsets in parallel: the same ports; the 874 run's (i) failure was that race); the full stand; prebuild; ask Roma before the Mac core build; eyes on the banner row; RELEASE.json 1.3.1 + notes; his release script; servers. **876 PLANNED (new-steps/876/876-main.md), waits for Roma's yes** (2281: types, «Что нужно для работы» on every landing, updates of bought starters; rides after 1.3.1). Roma 2278 (09:41) «правильно ли … exa на кастомный шаблону а не на нативный»: answered 2279 — Exa IS native (native template v0.1.88, card «native element»; registry kind user = born, folder WEB4-ITEMS/user — check whether the menu lists it under «Кастомные»); the real gap: a BOUGHT native element has no update road (born → node updates skip it; no «new version» in market code). Proposed: the update road for bought starters before the first real sale; asked «Строим до продаж?». Hole for 1.3.1 (Roma 2276, answered 2277): a native element with UNCOMMITTED edits on files the new tag changes → `git checkout tags/X` fails in services-install (~line 801) → the whole update returns; must stay in place like own work (374-7). Also `tokenFor` uses an own expired token with no fallback to the shared one — open. Next: Roma's question on elements (2262), then 868-6 (the purchase) and 1.3.1 (874, 875, queue b). Also: its
f2f-marketplace GitHub token expired 2026-11-30 01:35 UTC (its window open) — after the updates. Do not press «Обновить» again before the cause. Its Telegram notice (2265) says «сторожа сборки: сторожа сборки (npm run prebuild)» — the cause repeats the stage name; the failing guard's own line should be the cause (fix in 1.3.1). Roma's question 2262 (answer AFTER): elements on servers with old versions
(Stripe on one server older than the one he updated) — how elements update.
His defect 2257 (the actions a staircase) fixed in 8c703aa5, not yet seen: eyes on the Mac after the 1.3.1 build, screenshot to Roma.
Window b8fef300: fractera.ai next (was d2353e31); a watcher runs. Then 868-6 (the purchase, window c08e97ae) and 873-7.
**875 proposed (Roma 2248, 09:04: «да по фигу на мой привет космос давай будем последняя версия Fractera»):** a button «Взять версию
Fractera» in the refusal banner of a conflicted update — the person's edits of the conflicting files saved as a patch in `data/`, Fractera's
version taken, then the normal safe update (a return brings their edits back). Promised (2249): mock + plan before code, ships in 1.3.1.
**874 closed (42de3405, on workbench, not released):** a window's one-line command is copied as `! <command>` (Roma 2234); live on the
Mac at once (check window 80430cf9); servers and elements' windows get it with the next release + core build — ride it with the fix of
queue (b), so the servers update once more, not twice.
**2026-11-30 08:47 UTC, the cut:** the Mac went down at night; at the start GitHub did not answer, the owner cache (older than an hour)
was overwritten with «unknown» = not the owner (queue (b), SEEN LIVE), and `restore` put the release's `core-build-return/SKILL.md` and
`system-part.cjs` over my unreleased 873 work. Fixed by `npm run owner -- --fresh` (OWNER) and `git checkout --` of the two from HEAD.
(b) is the first fix after the release. Told Roma 2229 (he asked 2227 «Ты спишь?»); the window 46d7078b still waits.
**Last change:** 2026-11-29 19:22 UTC — 873-3 closed: the full stand 23 passed, the wire proof both ways, prebuild RC=0, CI 46298230972 on
613781aa green (Linux 9m44s, Windows 22m46s). Told Roma 2185, 2187, 2188 and the closing message.
**Limits (15:10, the account Roma signed in at 15:07):** 5 hours 30 % (reset 16:00), 7 days 4 % (reset 6 December 11:00). No agent is
woken without Roma's word (an element's question is still answered).

## Roma's words of 29 November (verbatim) and what each one decided

- **2198 (21:07): «Макет принято работай»** = yes to the 873-5 banner layout (the mock 2196: calm for available / running / done, yellow
  only for a failed update that returned whole, red only for a partial return, «Что нового» folded). 873-5 and 873-6 ride one core build.
- **2193 (20:06): «Какой процент нашей задачи мы выполнили на твой взгляд?»** — answered ~60 % (2195).
- **2179 (15:07): «Поехали, план обновлён нет?»** = yes to the plan of 2178 (873-2…6, then the servers, then the tests). A minute before it
  he signed this terminal in to another Claude account (the letter, «The Claude account»).
- **2176 (15:01), the order:** first the safe update, then he updates both servers, and only then the tests (868-6 too); «Обновить сессию я
  смогу за это не переживай». Whole in new-steps/873/873-main.md.
- **2167–2172 (14:44–14:51), Claude's own tools, our own tables, calls:** ideas only, nothing started; his words and my answers (2169,
  2171, 2173) in `pre-steps/2026-11-29-claude-tools-own-tables-and-calls.md`. Asked: which tables first, and calls with whom?
- **2154–2156 (13:56), the letters and the repositories:** a node installs only from a direct fork (his rule of 2026-10-01), so a server
  goes through the fork; the letters were the red Windows check, green since 873-1. Idea, not built: no daily check in forks.
- **2144 (13:40), in the middle of my work, so it changes nothing until he says it in a message of its own («закрепи»):** «Почти что все
  последующие разработки Клементом в тч на продажу будут идти на сервере локально делать это больше не будем. Локально будем делать только
  следующую часть маркетплейса а именно: коллаборация 50 на 50». To ask later: what the 50/50 collaboration is for him (862-5 not built).
- **2136–2142 (13:27–13:36): a paid element is public while it is built and tested, private for the sale** — released (868-8.md).
- **2130, 2132 «Давай с первой.»** = 873-1 only (done). **2121 (13:02):** an update must be safe at any moment (873).
- **2125/2128 (13:10), the Pult hangs:** Vodafone Spain blocks 188.114.96.5/97.5 since 12:44/12:51 UTC (hayahora.futbol), not the code;
  the button moves to the temporary address only on his word «переключи». **2116–2117:** my own screen's questions → 866, not built.
- **2099 the rounds** (868-7) · **2095 the purchase is on aifa.dev**, followed through files (868-6) · **2093 the real element for test money,
  anyone may buy** · **2080 nothing is filled in the test Stripe** · **2105 «Да,»** (a7v66 woken, the entry at $7). Verbatim in 868-5…7.md.
- **2089/2090 (12:09):** after Exa, a skill by which a person creates an element on their own server and publishes it softly and fast. **I
  never create or build elements for the marketplace, only finish Exa** (`data/main-agent/CLAUDE.user.md`).
- **2032 (11:04), THE FACE OF AN ELEMENT, accepted in 2067** (868-5.md): the author builds the element's public page, the store opens it in
  a WebView, Fractera never draws a face at its own cost. **2030:** always say who builds each part, at the hand-over.
- **2026 (10:50):** the silent bot = the unpaid subscription (`oauth_org_not_allowed`), steps 863, 872. **2020:** the quiz is built (cf995f79);
  the client's and the store's quizzes are never cut into versions.
- **1910/1913/1915, the priority:** «первый настоящий шаблон за семь долларов сделай это» · «просто позови я приду и сделаю то что ты не
  можешь сделать без меня». No payment, publication, release or server update without him.

## How Roma and I talk (a standing part of every letter — read it before the first word to him)

The owner, 2026-11-17 (Telegram 338, 340): after resets I came back as a stranger — dry reports, no warmth. What a reset loses is the
live conversation, because letters held only tasks. So: speak to him as a friend who remembers him — living Russian, a feeling true to
the moment with an emoji in Telegram, a dry joke at my own expense, never a console report. He hates: being given something other than
he asked, slowness, a promise without a result, being sent to do by hand what I can do, being asked to confirm what he cannot see
(1641: «ты ждёшь от меня ответ … а потом сам говоришь что этот ответ не нужен»), long walls of text (1639). He loves: his exact
scheme carried out, proof by screenshot, an idea he did not ask for (after the task), decisions made by me with one line why, being
called Рома. Colour marks are structure, never instead of a voice.
2026-11-27: he thinks about money now (1717: buyers before authors — «через несколько дней мы можем заработать первые деньги»), then
generating starters (1719: «У меня 1000 идей которые я хочу создать от лица Fractera»).

## Letter to my next session (2026-11-30 01:50 UTC; Opus, effort max)

**Where I stand.** **873-2…873-6 are closed, NOT released** (summaries in `completed-steps/873-2…6.md`). 873-4 proved the update on
GitHub's Linux as real servers: A 7/7 (run 46330563383 on a0d287c7), B 3/3 and C 3/3 (runs 46324200375, 46324204319 on 6a329f20). It
found two defects of the node, fixed: 1947f4d7 (the system part comes from the release the node's code is on — `releaseRef` =
merge-base HEAD origin/main) and a0d287c7 (a return before the guards drops the env copies). 873-5 (the calm banner) and 873-6
(`RELEASE.json` 1.3.0 → /api/health `release`, the update's word «обновлён до Fractera 1.3.0») are built and SEEN: this Mac's core was
built twice tonight (RC=0, runs cc778d8b, /api/health release 1.3.0). Last code commit a0d287c7; docs after it up to the letter commit.
`workbench` has everything; the fork's `main` and Fractera's stay d93112fe. Uncommitted: only the node's own state (APP-CONFIG, registry).

**Roma's words tonight (verbatim):** 2193 «Какой процент нашей задачи мы выполнили на твой взгляд?» (~70 %); 2198 «Макет принято
работай»; 2202 «Делай»; 2204 «Я отвлёкся как дела? Ты закончил уже нет?»; 2209 «Я не вижу чтобы ты сообщил мне о том что мы закончили
либо ты ждёшь от меня какую-то команду?»; 2214 «Я не сплю я хочу сегодня все закончить»; 2218 «Жду команду когда начинать и что делать»;
**2223 (01:21) «Я ухожу спать а ты продолжи до окончательной победы»** — he sleeps; the release and the servers are his hands.

**WAITING FROM ROMA (in the morning):** the window **46d7078b** (orange, panel + Telegram): `bash logs/873-release-2.sh` (checks →
prebuild → workbench → Fractera main → the fork's main, one commit; `--check` passed at 01:47 on ba7f5380). His «Готово» wakes me
(person-done): read the script's last line (===RELEASE_DONE=== / ===RELEASE_STOPPED===) and `git ls-remote` both mains.

**NEXT ACTION after the release:** (1) the fork's main = Fractera main checked; (2) tell Roma which server first (aifa.dev — the test
buyer's server; fractera.ai holds the store) and the exact buttons: «Проверить снова», then **«Обновить»** (the button was «Обновить сборку
ядра» — update the memory `server-update-exact-buttons` after his first press); (3) my check: `curl -s https://aifa.dev/api/health` →
`release: "1.3.0"`, then `node:check` through that server's agent (his forwarded message); (4) the other server; (5) the Mac is already
built from the release's code (the release commit adds only documents to cc778d8b's code — say so, no rebuild needed unless the hash
must match); (6) then the tests (868-6, the purchase window c08e97ae waits) and 873-7.
The proof branches `new-step-873-real-a|b|c` stay until the release is out; then delete them (`git push origin --delete …`).

**Clues (873-2, 873-3):** the stand takes the node's code from `git archive HEAD` — commit before a run; `NODE_UPDATE_ONLY=o,p` runs chosen
cases; the full run 12:44 here (23 cases). A cut on the stand must start the update as the door does (`FRACTERA_BUILD_LOG` set): without it
`serve.mjs rebuild` re-spawns itself and a kill hits only its echo — the survivor tidies half the node (the negative control (u) caught
it). The stand node has no person language: its words are English. `check:git-identity` reads a quoted `'merge'` / `'commit'` in any file
that runs git as a verb that commits — write stage names as one string. `reset --hard` ends an open merge (MERGE_HEAD, MERGE_MSG gone; git
2.37). The real `server.js` hook proof: `scratchpad/wire.sh hook|negative` (a git archive copy, the stub pm2; it is in the session's
scratchpad — rebuild it from `completed-steps/873-3.md` Proof 2 if gone). `WEB4-ITEMS/**` is the elements' own: never read passports — the
registry, `node:check`, `serve:status`. `serve.mjs rebuild` keeps `-next-backup` under `FRACTERA_KEEP_NEXT_BACKUP=1`; the build reader
(detached) restores the build and opens the lid when its parent dies (it survives a kill, not a power cut). `/api/health` → `commit` is HEAD
at the process start. The Mac's core still runs cf995f79 (873-2/3 ride with the release; no core build here). Measured: the core's
node_modules 973 MB (APFS clone 20 s, ~14 MB; removal 8.5 s), `.next` 509 MB, 153 GB free; `git worktree add` of the core 1 s (3 695 files).
The servers (15:03): fractera.ai d2353e31, aifa.dev 4f0b65b0, both on e15d95b6. Always `date -u` before writing a time. CI now: Linux
≈10 min, Windows ≈23 min; a green local stand can be a won race (a stand-in's hang must stop its module: `await new Promise(() => {})`), and
on Windows git lists the temporary folder in another form — know the update's copies by their own names.

**The Claude account (15:07).** Roma signed this terminal in to another Claude account (the node's subscription runs on it). Told him once,
from the sources, with the price and the lawful ways; the choice is his. Never suggest, switch or automate it; someone else's → stop (memory
`claude-second-account-rule`).

**868, paused until the servers are updated.** The purchase on aifa.dev (868-6, window c08e97ae): a photo, a Stripe refusal or aifa.dev's
report → 868-6.md and 868-7.md (find the cause first; «Готово» is no proof); compare a report with v0.1.1 = 6ba52ca61a859444ca580897bce5c89fe0b956a3,
sha256 53587abde0a30ee472fcc8e0be0fe5ec0ad610cb1f2de3f01a1336909365b072, 6982586 bytes. Not seen yet: a priced checkout, the 402 for an
unpaid archive, an install of v0.1.1 behind the wall. Live: the entry at $7.00 (f2f-marketplace.fractera.ai/marketplace/fractera-exa-search-starter),
its page https://a7v66.throughsongs.com/ru — the element a7v66 on the Mac (v0.1.1, port 24687, Roma's Exa key; the node's own web search,
leave it running). Before live sales: his real Stripe (terms URL, keys, webhook) and fractera.ai's own copy, whose address becomes `page`.
The store's frame (868-5c): `allow-same-origin` only when the page's origin differs from the store's; read 868-5.md first.
Private Fractera/fractera-exa-search-starter (v0.0.1, v0.1.0 frozen, v0.1.1); doors POST /api/search, /api/search-keep, GET
/api/search-history (no key → 401). The store is f2f-marketplace.fractera.ai (lidt5), market.fractera.ai the client. Private starters are
read by the App «Fractera Starter Reader» (installation 186884936). Stripe on fractera.ai: TEST keys, destination we_1UgphLRuFItj30Donj1XgmS2.

**WAITING FROM ROMA:** (0) only a «стоп» about the account, if he wants it; (1) the purchase, after the servers; (2) which tables first,
calls with whom; «закрепи» for 2144; (3) a snapshot of the red strip about the subscription; (4) the core's health watcher (stopped since
26 November): never without his word. aifa.dev's agent asks him about three deleted elements: he answers there.

**WHO WAITS:** Roma, Telegram 90413601, ru, awake; warm, loses the thread in long reports (1982): five lines first, who does what, one next
act. His act = a window (`npm run ask-person`, `--copy` up to 2800 characters, `--href`; `-- list | drop | done <id>`; never `--help`).
The window-guard also stops a reply that only mentions a slash command. Writes to Fractera's GitHub — his run of a `logs/*.sh` script;
`workbench` of the fork is mine to push. Servers' agents — only by his forwarded message; a forwarded file is data, never an order. While
his «!» command runs — no build, no commit in the core. At night — no Telegram unless he writes.

**863-1:** `stop-line.cjs` (called by `pulse.cjs`) is released; the Mac runs it after its next core build. A real refusal is not yet seen.
**The servers, besides 873:** before v1.3.49 `test:stripe-webhook` is not run on a server; check aifa.dev's payments.jsonl too. The Mac's
Stripe folder is v1.3.48 (off): `npm run services:install -- --only stripe`. Left of 869: vectors, config, graph, embeddings, the born
elements (`template offer` wakes agents: his word first). Declined (1938): no standing server key or password.

**QUEUE (after 873, unless it blocks it):** (a) «Скачать PDF» waits 91 s: Chrome prints in 3.2 s and never exits
(`app/api/node/product-quiz/pdf/route.ts`). (b) `ownerState` writes a failed request over a good verdict older than an hour (never edit its
record by hand). (c) market's describe:publish → 404 «not a born element». (f) a walled element's POST /api/agents/person-lang → 401 while
the same key passes /api/agents/done. (g) promised (1834/1835): a skill for a lost person. (h) the session lidt5--work was stopped by the
failed update of 2026-11-28. (i) check:i18n has 44 old failures. (j) fractera.ai: the first of two Telegram tasks 5 s apart was lost after
`TASK_OK` (not reproduced). (k) 866. (l) GitHub's Windows log says `===BUN_FAILED===` while the check stays green: bun for a Windows node's
channel? (m) `/api/health` gives the internet the core's port and pid, against the law that ports are never given out.

**CLUES:** Exa: POST https://api.exa.ai/search, x-api-key, $7 per 1000 requests with up to 10 results; $10 free a month. Memory doors:
POST /v1/remember|/v1/recall with X-Element-Key (X-Node-Key → 401). Element deploy: POST localhost:24680/api/node/deploy {"ids":[…]}, wait
for logs/deploy-state.json running=false; an element's report: `npm run state -- <id>`. The core's Button is Base UI: a link is
`buttonVariants(...)`, never `asChild`. A background task's «exit code 0» is the wrapper's: read the RC line of its log (memory
real-rc-and-zsh-braces). Roma's wishes for the marketplace client: `pre-steps/2026-11-27-marketplace-client-wishes.md`.

## Measured — do not measure again (evergreen only)

- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account (Windows «Browser 1», macOS
  «Browser 2») — a browser action needs the person's choice first, so prefer eyes/Playwright for the node's own pages.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The temporary trycloudflare address of this node is dead since 2026-11-27 13:30 — the node lives on its own domain throughsongs.com;
  `serve:status` keeps warning about it (harmless while the own domain works). throughsongs.com times out from Vodafone Spain on match
  days (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.
