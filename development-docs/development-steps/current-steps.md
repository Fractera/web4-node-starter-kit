# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-07 ~10:00 Canary — written at 56 % of the window; releases 1.3.27–1.3.29 out, 1.3.30 at Roma's press)

**Where I stand.** Released since 6 Dec 19:45, each by Roma's «Выполнить»: **1.3.27** 55e498fd (step 920 the caller contract — native
v0.1.100, custom v0.3.269, Exa v0.1.3, the seven natives rolled and pinned 3450cb6d and deployed; 883 identity from CONFIG; 921; the
deletion card; 919), **1.3.28** 8b98a65e (921-2: custom v0.3.270 — next.test #4 was a time bomb, `quietFile(…, now)`), **1.3.29** 92205928
(915-9 the first screen: three lines, the genie 120 px up, phrases; custom v0.3.273). Both servers on 1.3.29 (09:20), CI green.
**NOW (11:50 Canary): 1.3.30 grew** — the old card a5ae5a8a dropped (Roma 4300: «всё оформляй … выпуска обновления»). It now carries
custom **v0.3.276** (workshop 7c0eddc: rewind ◀◀ / ▶▶ beside the pause, Roma 4296 — proven on the stand 1440/390: forward, back, wrap to
the last; 20 more phrases from Roma's list `data/main-agent/first-screen-ideas.md`, 75 in all; «Постройте …» for what the node lacks —
glasses, trading bot, voice answering machine, audio guide) and the core's **4a99c53e** (915-10: a card is the last message of its turn —
progress.cjs `cardsDown` + person-asks-telegram `rememberCard`, chat.md law; test:turn-keep 5 new checks green). Template v0.3.276 tagged + pinned 470908e8;
card-last proven live (4307→4309). Roma said «Давай» to the core build (card 7605ada8, 11:15 UTC) — built 11:20 UTC (d6e70102;
the first try died with my session — a build from my own shell must go through `node scripts/spawn-free.mjs scripts/serve.mjs rebuild`).
RELEASE_CHECK_OK; the card 6c5797bb with «Выполнить» (`bash logs/915-release-1330.sh`) waits for Roma — COMMIT NOTHING TO THE CORE until it ends.
After RELEASE_DONE: check `git ls-remote` both mains, CI, tell him to update the servers, forward the aifa.dev note (r5o5m offer
v0.3.276), look at his live caret (4296: «курсор пульсирует на втором импульсе» — he saw 1.3.29). Owed list: `data/main-agent/pending-after-1330.md`.
**v0.3.275 (inside v0.3.276) holds (proven):** a pause under the typed lead (shadcn Button Pause↔Play, aria-pressed; a press on the text toggles the
same — my reading of 4271 «кнопки при этом менять не нужно», told him, he may correct), holds 5 s / page 3.4 s, the caret never stands on
a wrapped space (Playwright probe: 26/26 wraps wrong before, 0 after, 1440 and 390), the dark theme by default (`.env.example`
NEXT_PUBLIC_DEFAULT_THEME=dark + code fallbacks) with DESIGN-CONFIG dark background #020834 = the stage's night (no seam); 55 phrases
(ru/en, humanized; my honest edits told to Roma: «больше 5 000» not 6000 — the catalog has 5 330 checked; no video claim — 913 queued;
«от десятков до тысяч шагов» — no bound in the quiz; «ваш аналог» — reverse engineering law; no voice replies claim — no TTS in the node;
«задача, которой нужна своя жизнь» — not every task becomes an element). Existing elements keep their own theme env (kind own).
**Roma's words today (verbatim):** 4254 (the face texts, «три строки», «картинку на 120 пикселей выше», «можно ли … обновить … шаблон
без обновления ядра?» → no: the core pins it, a node update rebuilds the core — I offered a «templates only» update, no answer yet);
4258 «Не пиши конкретно next 16.х, лучше 16+»; 4272 «Пока не собирай проект вместе целиком … потом попрошу тебя собрать»; 4276 «Теперь
всё пускай в работу» (→ v0.3.275 and this card).
**Owed after:** summaries completed-steps 920-10 + 920-main (delete plan 920), 921-2, 915-9; cards still open from before: 1176db20,
d9ccd53d, 0fc8defa, 7e76764f, 1ed8f74c, d697dc19 (only Roma closes). A step on Roma's word: the element's calendar reads the MACHINE's
clock (lib/cron/pen.mjs) — on a server in another zone «10:00» fires on the machine's 10:00. vectors, config, graph, memory are behind
the native template for weeks (their agents' own unreleased commits) — a step to propose. a7v66 should take Exa v0.1.3 (its agent),
then the live proof «two elements search, each its own history» and `npm run money -- --for`.
**Clues:** the node's token and keychain are aifa-agi's; Fractera pushes: `TEMPLATE_GITHUB_TOKEN="$(gh auth token)"` (allowed after
Roma's 4225) or `credential.helper=!gh auth git-credential`. Chain `pin` only after `grep TEMPLATE_RELEASED` (✗ today: `;` pinned a tag
that failed — undone with `reset --soft` + checkout of item-template.json + root's registry line). A template change that adds a part
needs `npm run build:parts-map` in the workshop. `npm run eyes` forces the LIGHT theme unless `--dark` — a dark-default page needs a
clean Playwright context (scratchpad/theme-probe.mjs). The workshop stand: `NEXT_PUBLIC_DEFAULT_THEME=dark npx next dev -p 25601`
(this shell exports …=light). Template releases now rerun the prebuild's tests with the clock 3 days ahead (scripts/clock-shift.mjs).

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
