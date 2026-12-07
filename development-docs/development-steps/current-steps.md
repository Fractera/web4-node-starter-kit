# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-07 ~14:30 Canary — written at 55 % of the window; 1.3.31 out, step 922 half done)

**Where I stand.** **1.3.31 is OUT** (4e14068e = Fractera main = the fork's main; custom v0.3.279: the iPhone on the first screen level
with the genie, a choice under it «Core app» (the core's Pult rendered with sample data, `scratchpad/pult-mock.mjs` approach: route the
POST state) / «Project app» (the Mini App drawer over «Projects»), plus rewind, twenty of Roma's phrases, card-last). Roma said «Выглядит
отлично». 1.3.30 had gone out TWICE under one number — `ask-person drop` now refuses a run card whose `logs/run-<id>.log` exists
(922-0, d87f28ec). CI of 4e14068e was running (`gh run list -R aifa-agi/web4-node-starter-kit`) — check it, tell Roma. Roma updates the
servers himself (fractera.ai first); forward `data/main-agent/outbox/for-aifa-dev-1.3.27-r5o5m.md` when he does aifa.dev.
**Step 922** (`new-steps/922-the-fractera-ai-reports-of-december-seven.md`; the fractera.ai reports in the build inbox):
- 922-1 DONE and LIVE: core 2bd1e3a1, template workshop 64bb5a3 (test:own-site 6/6, not in prebuild), root f1540b6 (7/7) deployed
  13:3x — canonical https://throughsongs.com on :24683 and from the internet (was root.throughsongs.com). Watch in check-addresses — not built.
- STEP 923 CONFIRMED by Roma («Да», card 4204a90f): `new-steps/923-the-starter-page-letter.md` — template work after 922.
- 922-5 DONE 07a21aa1 (eyes: theme cookie only on --dark/--light; proven root 35 / --light 242 / panel 244).
- 922-6 DONE in code 43d564ba + fe33edeb (login runner waits for the login program to end — marker echoed by the shell, an Enter once —
  then asks `auth status`; claude-login.test 10/10, the two new checks red on the old runner; 13 agent-kit copies updated). Live proof =
  Roma's real sign-in from the phone after the core build.
- 922-2 DONE in code e9ae635f (lib/logo-icons.ts + icon-<size> door + favicon + head + manifest; iconMark in schema, type and CONFIG's
  identity TOP). Live proof after the core build: CONFIG logo → the core's head icon URLs /api/config-image/icon-*; empty → F8.
- 922-3 DONE: core b43110c6 (deletion → unsubscribe) + 1f3bac62 (pair-key answers «core» with key null; signal door takes CONFIG's
  own key — node-key-split 40/40, red 39 on the old rule); CONFIG cce5828 deployed: unsubscribe j58fl/sgnou/mpso1 → removed 1, again → 0.
  lidt5 was never subscribed (CONFIG's journal). Live proof of the core's signal after the core build: save in CONFIG → core log «[settings] сигнал».
- 922-4 code done by the elements: config f9b795e, root be7cd16, stripe 1428315, market 13fa810, memory fdab5d2, auth eb6a70c (all
  tests with negatives); deploy of all six started 13:53. Probe (`scratchpad/pair-probe.cjs`) ONLY after the core build — a keyed probe
  relays to Telegram until 924 is live. cck60/k9u76 (born natives) not offered; stores not tasked → BACKLOG.
- 924 DONE in code bd28ac9c (refused anonymous A2A → journal only; ≤6 relays/min per bot) + c9ad5ede (Roma 4432 «блокирую доступ и всё
  молча»: tunnel twin «^/+api/+a2a → 404» per name in setIngress; nginx 444, no log). AFTER the build: POST localhost:24680/api/domain/close-a2a
  (architect session), then prove: curl https://root.throughsongs.com/api/a2a → 404 from Cloudflare, and no Telegram line.
- 922-4 deploys: config, root, stripe, market, auth live; memory FAILED (old check:dev-docs vs multi-line quotes) — tasked 14:1x.
- 923 DONE in template workshop 997c359 (test 14/14 in prebuild) — rides v0.3.280 with own-site 64bb5a3.
- Core BUILT d753b922 (19:40). close-a2a applied 20:00: 17 names, https://throughsongs.com/api/a2a → 404 from Cloudflare, home 200.
- Roma 4456: ONE card, ONE task at a time (memory one-card-one-task; belongs in skill act-with-the-person too).
- 1.3.32 RELEASED 20:21 (Roma's press 896cf0db): Fractera main = fork main = 3067f6bd; custom v0.3.280; memory v2.2.59 on GitHub.
  (first press failed: the ssh key here is aifa-agi's — pushes to Fractera go over https/gh.) NEXT, one at a time in words: servers
  update (Roma), then 925 shape, 926 shape, the node token 403. Keyed a2a probe deferred (relays to Telegram).
- 925 IN WORK (Roma 4487/4489 «Твой выбор … делай»): native workshop 8671c87 + 5df7b54 (header/footer move into the protected layer
  and the guest branch; the public layer's own layout = the Fractera mark only; test:public-face 4/4, red with a header; live dev: /en
  no header, /en/admin keeps it; release --dry GREEN). Exa e78e52e (same files; prebuild RC=0). ONE card next:
  `bash logs/925-release-native-0101-exa-014.sh` (native v0.1.101 with his gh key + Exa v0.1.4 over https). After it: pin native
  v0.1.101; outbox note for fractera.ai: «Просмотр» opens a new tab (store standard v1.6) + Exa's new tag v0.1.4. Then 927.
- Exa road OPEN since ~21:05 (fractera.ai fixed its expired OpenAI key; my signed search passes). Its 4 holes folded into 927.
- 925 / 926 shapes said back (Roma 4442/4443, 4440/4441): card baec0293 waits. memory re-tasked 20:0x (skill guard, 910-8).
**Roma's words today (verbatim):** 4281 «сохраняй их где-нибудь в памяти … Рома записал теперь у нас этих идей например 15» (the list
`data/main-agent/first-screen-ideas.md`, done — 20 built in); 4290 «ответ который содержит кнопку должен приходить самый последним»
(done: card-last; across turns a card stays above — offered to move it too, no answer); 4296 «не пиши мне про запрещенные или очень
опасные темы такие как медицина»; 4343 «вычисляли середину экрана»; 4348 «по умолчанию будет чекбокс на приложении ядра»; 4357
«Зафиксируй ещё раз проблему … ты её отметил как решенный но она не решена»; 4359 «по факту я все равно вошёл … а это окно возвращает
ошибку»; 4362 «прежде чем соглашаться пришли мне два скриншота». Open card a2e68d6e: count dots in the Mini App drawer too? (no answer —
shipped without).
**Clues:** the workshop stand: `NEXT_PUBLIC_DEFAULT_THEME=dark npx next dev -p 25601` in data/workshop/fractera-custom-item-starter; stop
it after (`lsof -tiTCP:25601`). Sample matters for screenshots: `npm run projects -- item/add/event … reminder` (red = last event a
reminder), then `state … cancelled` and `git checkout -- app/[lang]/(protectedLayer)/tg/_projects` — items ride git otherwise. Playwright
from the core's node_modules with `channel: 'chrome'`. Root's canonical check: `curl -s localhost:24683/en | grep canonical`.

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

**4 Dec night (912-6):** a product he never named (Telegram Business) rode into a plan line from MY reading of his words — «какого черта»
(3717); it is a question of the say-back, never a plan line, and nothing of it is built until he answers. A channel to the outside
world is a native element born on a need (3720) — our own law §3, which I forgot.
**4 Dec lessons:** he wants the foundation, not tips (3484: «верхушки какой-то одной проблемы мне это не интересно»); every skill or
law I make goes to the node AND to the elements in the same step — «займусь потом» is how the elements fell behind; say his scheme back
hop by hop before building (3488's Mini App groups); on the phone he cannot paste into a terminal — a card with «Выполнить» (3466).

**Facts:** `claude auth status` → `email` (the agent's own Claude account; on a server each element its own); recall by meaning MIN_SCORE
0.4 (expected 0.451–0.692, unrelated ≤0.348), 0.12–0.19 s per message; working-process laws file = `.claude/modes/work.md` (32 lines);
the store's `forget` door erases a node's messages/bookmarks — never reuse that name.

## Measured — do not measure again (evergreen only)

- The storage and an element's picture, 912-7 (`logs/912-7-media-probe.mjs`): `visibility=private` is unreadable even by its owner
  (`/media/<id>/file` 404, no other door); the default `public` is read ONLY by the owner's key (another element 404, no key 401, not
  in another's list) — and the element's open route `/api/media/<id>/file` serves it to anyone holding the id.

- The thread search on the live graph, 912-2 (`logs/912-2-graph-probe.mjs`, space `probe-9122b`): the graph alone 10/13 paraphrases,
  bare «STO» → nothing even when the thread says STO, «с комодом» → the Lanzarote hotel; merged with the words layer 12/13 (miss: an
  English paraphrase of a Russian thread), outside 1/8 («рецепт борща» → graph noise, g2+w0 like true English hits — no clean cut);
  a card change re-sent with the same anchor: +0 chunks, a new event +1; the query answer's mark is `file_path` (`origin` = «node»).

- The graph (LightRAG 1.5.7, MiniLM-L12) on this node, 912-1: a query ≈ 3.5 s (p50 3529 ms, p95 3632 ms — a process per call); a
  repeated insert REPLACES an entity's description, CHUNKS accumulate; threshold 0.45: 11/12 paraphrases, 1/8 leaks (0.4: 11/12, 2/8;
  0.5: 10/12, 0/8); `graph-status` with the node data key lists no named spaces — count in `data/services/graph/spaces/<space>/`.

- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account — prefer eyes/Playwright.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The node lives on its own domain throughsongs.com (the trycloudflare address died 2026-11-27); throughsongs.com times out from Vodafone
  Spain on match days (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.
- A browser tab opened before an update keeps the OLD bundle: ask for ⌘R before judging a banner (2253 vs 2258).
- At a start before the network, GitHub is silent: the owner verdict now holds (queue b, 70f4fe28); if the system part was restored over
  work anyway — `npm run owner -- --fresh`, then `git checkout --` the restored files from HEAD.
