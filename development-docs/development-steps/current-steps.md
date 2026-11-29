# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before the trim
is commit `dc95a10c`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active steps:** **873-3 NEXT** — an update cut in the middle (873-2 closed: the whole node returns by itself, not released yet); then
873-4…6, his release, his update of one server, my check, the other server, and only then the tests. 868 — the Exa starter sold for
$7 (new-steps/868/): 868-6 (the purchase on aifa.dev) after the servers are updated (2176), then 868-7; 868-5c, 868-5d follow. 863 —
863-1 done, the rest queued. 871 — released with 873-1 (closes when 871-8 is summed up). 872 — z8asv gets no Telegram messages, cause
unknown. 866 — the one inbox, plus the questions on my own screen (2116–2117). Open besides: 864-2, 862 (862-5 not built), 58 older
plans — one review with Roma (1732).

**Last change:** 2026-11-29 18:40 UTC — 873-3 coded, proven and pushed to `workbench` + `new-step-873` (CI running): plan 27a07c52 · a
4e064f3a · b 87c043e2, 714a971f · c f9e35844 · d 564b1b6f · e 4152c29d, 339a80b2, a16cd9b1, 4f877f33 · guard 1dcfeac7. The full stand 23 passed
(12:44, RC=0); the wire proof green both ways; prebuild RC=0. Summary `completed-steps/873-3.md` (CI line to fill). Told Roma 2185, 2187, 2188.
**Limits (15:10, the account Roma signed in at 15:07):** 5 hours 30 % (reset 16:00), 7 days 4 % (reset 6 December 11:00). No agent is
woken without Roma's word (an element's question is still answered).

## Roma's words of 29 November (verbatim) and what each one decided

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

## Letter to my next session (2026-11-29 ~16:40 UTC; Opus, effort max)

**Where I stand.** **873-2 is closed, not released** — the safe update: room → the record `before.json` → copies kept until the check →
the whole node returns on any failure past the guards → the check after the build → one word (`completed-steps/873-2.md`; the plan with
its marked result `new-steps/873/873-2.md`). Commits in `workbench`: ee49e862 1c605293 170bd751 df019b0f 258a6ccf 02b6a5de + the closing
docs commit and aed3e568 (CRLF in two source checks). CI on `new-step-873` for aed3e568, run 46285991787: Linux ✓, Windows ✓ (Linux after a
rerun: GitHub's rate limit in `check-origin`, not the code).
Keep the branch `new-step-873` until the release, delete it after. Uncommitted: the node's own state only (APP-CONFIG, the registry) —
never commit them. Nothing runs. Roma wrote nothing this session; mine: 2181 (back after the reset), 2183 (the plan in five points, «от
тебя сейчас ничего не нужно — позову на релиз»), and the closing message of 873-2.

**NEXT ACTION — 873-3, an update cut in the middle** (a power cut or a kill: today only shown as «interrupted»):
1. Skills `use-development-steps`, `before-a-build`, `use-testing`, `core-build-return`, `server-wall`.
2. Read `873-main.md` (item 3), `completed-steps/873-2.md`, then what lies on disk mid-update: `data/node/node-update.json` (running, pid,
   stage), `logs/node-update/<time>/` (`head.txt`, `tracked.diff`, `files.tar`, `web4-items.json`, `before.json` with the ledger,
   `kept.jsonl`), `data/node/quiet-build.json` (serve start opens the lid), `data/node/agent-return.json` (`afterCutOff` at the core's
   start, `instrumentation.ts`), `<root>-next-backup`, `<root>-node_modules-before`, `<root>-WEB4-ITEMS-aside` (`itemsBack`), a left
   MERGE_HEAD (refuses the next update today), the worktrees `fractera-update-*` / `fractera-dry-*`.
3. Plan `new-steps/873/873-3.md` before code: at the core's next start and at the next press, a dead update in state `running` is decided by
   its stage — before the record: clean up only; after it: return the whole node from the backup folder (`returnAll` with a `filesBack` that
   reads it); past the check: finish forward (drop the copies, `done`); then the same look and one word. The start code needs a core build
   (Roma's update brings it: «works from the update after this one»). The stand: kill the update mid-stage, then the start hook or a second
   press → the node as before. Two proofs, one negative.
4. Then 873-4 (real core build and planned breaks on GitHub's Linux; measure the node_modules copy there), 873-5 (the calm banner: layout to
   Roma before code; interface skills), 873-6 (one version everywhere); one release by Roma's run (`logs/873-release.sh` pattern); his
   update of one server, my check (`npm run node:check` through that server's agent), the other; then the tests (868-6).

**Clues (873-2):** the stand takes the node's code from `git archive HEAD` — commit before a run; `NODE_UPDATE_ONLY=i,j` runs chosen cases,
a full run ≈ 400 s here. gh's token has no `workflow` scope — never edit `.github/workflows/*` (memory `no-workflow-push`). `WEB4-ITEMS/**`
is the elements' own: a script of mine reading passports is refused — the registry, `node:check`, `serve:status`. `serve.mjs rebuild`: keeps
`-next-backup` under `FRACTERA_KEEP_NEXT_BACKUP=1`, holds the Telegram message during an update, spawns the update's waiter for every update
build, ends early under `FRACTERA_NO_WAKE=1`. `/api/health` → `commit` is HEAD at the process start — after a return expect the old
`builtAt`, not a commit. The Mac's core still runs cf995f79; 873-2 needs no core build here (it rides with the release). Measured: the core's
node_modules 973 MB (APFS clone 20 s, ~14 MB; removal 8.5 s), `.next` 509 MB, 153 GB free. The servers (15:03): fractera.ai d2353e31,
aifa.dev 4f0b65b0, both on e15d95b6.

**The Claude account (15:07).** Roma signed this terminal in to another Claude account: the node's subscription (every agent without its
own) runs on it now. My words in 2178 «не через другой аккаунт … по нашим правилам нельзя» were stronger than the sources. Read at 15:10:
the Consumer Terms forbid sharing an account with another person; the Usage Policy (effective 2026-11-12) forbids creating multiple
accounts to get around product guardrails and bypassing restrictions in the products without Anthropic's authorization; a person's own
second paid account is not named. Told him once with the price and the lawful ways (my answer to 2179); the choice is his and I go on.
Never suggest another account, never switch or automate it; if he says it is someone else's, stop. Memory `claude-second-account-rule`.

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
