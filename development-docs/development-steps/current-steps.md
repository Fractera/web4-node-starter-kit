# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-06 19:45 Canary — written at 39 % of the window, on max effort; 920 coded whole, 920-10 next)

**Where I stand.** Fractera 1.3.26 is out (967da222); NOTHING built or released since. **Step 920 «every native serves each caller on
its own key» — substeps 1–9 and 11 CODED, proven by samples with red controls; 920-10 (releases + the one build) is next.** Riding the
same build — Roma's «two server errors» (aifa.dev's reports, Telegram 4216, 4217), CODE DONE: **883** (the architect's pages take the
project's identity from CONFIG; plan file has the status) and **921** (the calendar's tests hold on any clock; plan file). Plan 920:
`new-steps/920-every-native-serves-each-caller-on-its-key.md`; summaries completed-steps/920-1…920-9, 920-11.
- core (39 commits not on origin/workbench at 19:44 — push `main:workbench` after the green prebuild): 920-1..6 (69bdeb52, 4366dbb7,
  403b6b9c, a797f37e, aa47a239), 54eaa75d (920-8 note in the payer's window, 920-11 passport `network`, store standard v1.6), 68b16772
  (920-9 laws: CLAUDE.md §3 sealed d40488caddb0, the native instruction's source), ccb7714a (883 project-identity.mjs + app-config +
  the signal door + instrumentation; APP-CONFIG/app-config.json in git = {} — my working copy keeps my url, uncommitted), and the
  «block → note» words fix (commit it when the prebuild below is RC=0).
- native workshop (after v0.1.99): 2e0ecd3, 94c507d, d73cb05, 70778bc, 8c4bc0c, 1c91dbb (passport `network: false` + README row),
  5176817 (920-9 instruction). custom workshop (after v0.3.268): a4a7d90, f940eaf, 945c6a4 (921: near.test #7 + scripts/test-zones.mjs in
  the prebuild, prebuild RC=0). Exa workshop (after v0.1.2): 8bed757, fe7f3b2 (`network: false`, exa.ai/terms 4.2(e)). The client
  `market` folder: 36d1da5 by its agent (the note on «Рекомендации»/«Корзина», the a2a line per row) — rides the native rollout.
**The core prebuild after all of it: RC=0** (19:5x, the real RC line; PROJECT_IDENTITY, MARKET_PURCHASE, WORDS OK);
the first one was RC=1 only on the words guard (fixed). Read the RC line, never the wrapper's «exit code 0».
**Roma's words this session (verbatim, the rest in the plan files):** 4200 «Стоп … маркетплейс вообще не должен претерпеть никаких
изменений»; 4202 (the fixed note, the a2a flag — verbatim in plan 920 §8/§11); 4208 «Да»; 4213 «Так как сейчас идёт футбол и у меня
заблокирован пульт я тебе голосом даю команду разрешение. Но сборку не начинай потому что у меня две ошибки на сервере когда закончишь
работать над этим заказом перед сборкой их надо будет исправить»; 4216, 4217 — the two reports. My last word to him — 4218 (both fixed,
the calendar-on-the-machine's-clock defect named, «на сборку отдельно спрошу твоё «да»»).
**20:45 Canary — 920-10 in progress, Roma's word 4225 «даю явное добро здесь в тексте» (the classifier refused the gh key before it;
card 12fbba60 he could not open — football blocks the Pult).** RELEASED: native v0.1.100 (5176817), custom v0.3.269 (945c6a4), Exa
v0.1.3 (fe7f3b2, main+tag, prebuild RC=0); PINNED 45f7db2d, 59fb63bd (pushed to workbench). Tool fixed a93709f4 (--with-own-commits,
«behind» files taken whole, skills-row merge, --leave-conflicts; test:skill-rows with a control). The node's token and keychain are
aifa-agi's: every Fractera push needs `TEMPLATE_GITHUB_TOKEN="$(gh auth token)"` / `credential.helper=!gh auth git-credential`.
**ROLLED OUT (both runs, logs/920-10-rollout{1,2}.log):** pins 3b69933c then 3450cb6d — auth v2.4.55, data v2.2.43, storage v1.1.63,
embeddings v0.1.42, cache v0.1.56, stripe v1.3.55, market v0.1.13 (v0.1.12 carried its own 36d1da5). Run 1: 14 paths; add-door,
OWN-SERVICE-PROPS/README.md, ask-person.mjs were only BEHIND the template (taken whole), build.md merged by its skills row; run 2:
README «## Callers» + the regenerated CLAUDE.md and seal. CI green: native 5176817, custom 945c6a4, Exa fe7f3b2 (47694645808).
Exa note for fractera.ai: data/main-agent/outbox/for-fractera-ai-exa-v0.1.3.md (Roma forwards). NOT rolled (HEAD ahead of the pin by
their agents' own commits, as for weeks): vectors, config, graph, memory; the natives lack before-a-build (element-power: auth, data,
storage) — the generator leaves them out. market: readiness names 2 product docs its index lacks (its agent's).
**DEPLOYED the 7** (21:11–21:22 UTC, each built beside the running one, RC=0): auth, data, storage, embeddings, market answer
/api/health 200 with today's builtAt; cache, stripe built but OFF by default (registry `off.byDefault`, since 15 Nov) — expected.
**Core prebuild RC=0** (logs/920-10-core-prebuild.log: SKILL_ROWS, PROJECT_IDENTITY, MARKET_PURCHASE, WORDS, INSTRUCTION).
**THE CORE BUILT 2026-12-07 00:28 (6109399a, running; all elements 200, cache/stripe off by default).** Live after the build:
`/api/node/elements?id=` names `app` (unknown id → [], an internet caller → 401); 883's road — at the start CONFIG timed out, 7 s
later the build's signal pulled it («то же»; CONFIG's `app` patch is {} here, so the visible name proof waits for aifa.dev, where
the names differ); `/api/settings/changed` without the key → 401. NOT run here (named): the window «on behalf of» for a7v66 and the
payer's window eyes (would send Roma real forms at night); money by caller has no a7v66 line yet (a7v66 still on Exa v0.1.2).
**RELEASE 1.3.27:** RELEASE.json 74a8d06e (check:release OK); `logs/920-release-1327.sh --check` OK (built 6109399a = HEAD code);
**RELEASED 00:35 by Roma's «Выполнить» (card dd3e1455, closed): ===RELEASE_DONE=== Fractera main = fork main = 55e498fd**; fork CI 47723460091 (three-os) running — check it.
r5o5m; a7v66 takes Exa v0.1.3; summaries 920-10 + 920-main; the plan deleted. **Both servers on 1.3.27 at 01:03 UTC** (card 1f952837 closed); aifa.dev's core pages read «… | AIFA» (883 proven on a server; this
node's core with no CONFIG name reads «… | Fractera» — the control). Fork CI of 55e498fd: ubuntu green, windows red on check-origin's
unauthenticated GitHub API (rate limit) — rerun started. **921-2 (aifa.dev's report 01:00, Roma 4241):** custom v0.3.269 red on every
server — next.test #4 had a fixed 2026-12-07 10:00 against the real clock (quietFile ignored `now`); fixed in custom v0.3.270 (19095b7,
CI to check), pin ab624cfa, RELEASE.json 1.3.28 4824c058, `logs/921-release-1328.sh --check` OK; **1.3.28 RELEASED 01:07 (card 3b96409d, closed): Fractera main = fork main = 8b98a65e** — it carried my release-tool commit made during its prebuild (the clock-shift stage); the full core prebuild on 8b98a65e afterwards RC=0; the guard against it: before-a-build bb5ea067 + logs/921-release-1328.sh (CHECKED vs REL). Roma's second press 01:07:28 → «it is running already» (the window's error);
then aifa.dev updates and offers v0.3.270 to r5o5m (note: data/main-agent/outbox/for-aifa-dev-1.3.27-r5o5m.md, Roma forwards).
**915-9 (Roma 4254, 4256, 02:18–02:25): the first screen** — three lines on a wide screen, the genie 120 px higher, 11 new phrases
(humanized; «6000 навыков» → «больше 5 000»: the catalog has 5 330 checked; video links wait for 913); custom v0.3.271 (2e166ce) and
v0.3.272 (c44ae2e), v0.3.273 (1be4d6b, «Next.js 16+», Roma 4258; the first card d8d661a8 dropped unpressed), pins 9e582ee5, e180c392, d7a6e9b; RELEASE.json 1.3.29 3205767d; **1.3.29 RELEASED 02:30 by one press (card 05cccef7, closed): Fractera main = fork main = 92205928**; CI 1.3.28 8b98a65e green, 1.3.29 run 47736359789 — check it; custom v0.3.272/273 CI green. Both servers on 1.3.29 (09:20), its CI green. **Roma 4268 (09:27): four more phrases** → custom v0.3.274 (4b40957, pin 5c7fb29), RELEASE.json 1.3.30, `logs/915-release-1330.sh`, its card («2000 шагов» → «от десятков до тысяч»: no bound in the quiz; «получите такой же» → «ваш аналог»: the law of reverse engineering). **Roma 4272: «Пока не собирай проект вместе целиком … потом попрошу тебя собрать»** — the 1.3.30 card 39f58f19 dropped unpressed; v0.3.274 is tagged and pinned (5c7fb29), RELEASE.json says 1.3.30 — NOTHING more is released until his word. In the workshop since v0.3.274 (d791011, not tagged): the pause (Pause/Play, a press on the text), holds 5 s / 3.4 s, the caret at a wrap (probe: 26/26 wrong before, 0 after), 5 phrases (4274) — 47 phrases; proofs in scratchpad probes, logs/eyes/face-paused-1440.png. On his «собирай»: v0.3.275 → pin → RELEASE.json (rewrite 1.3.30's notes to cover all) → script → card. NEXT after: Roma updates aifa.dev (+ forwards the outbox note for r5o5m → v0.3.273) and fractera.ai when he likes; then summaries 920-10, 920-main, 921-2, 915-9. Eyes:
logs/eyes/face-3lines-1440-full.png, face-phone-390.png (the workshop stand `npx next dev -p 25601`, running). Roma asked: a template
without a core update on a server — no (the core pins it; a node update always rebuilds the core); offered a «templates only» update.
**Lesson (Roma 4242, 4243 «Не стыдно?»):** a template test with a fixed date against the real clock passes on release day and fails
later — before a template release run its whole prebuild with every process's clock shifted (NODE_OPTIONS --import a Date shift).
**Next action, in order — 920-10, one build for all:**
(1) Native template: `npm run template -- release native v0.1.100 --dry`, then real with `--message`; `npm run template -- pin native
v0.1.100`; push the core `main:workbench`. (2) Native rollout (skill release-template): paths = `git -C data/workshop/fractera-native-
item-starter diff --name-only v0.1.99 v0.1.100`, NEVER `OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json` (each element's own passport); the
instruction: `npm run instruction:element -- element <dir>` per element, then `--also CLAUDE.md,scripts/instruction.seal`; `--dry`
first and read it; natives of this template: auth, data, storage, embeddings, cache, stripe, market (the client's 36d1da5 goes out under
its new tag). (3) Custom template v0.3.269 the same way; rollout to root; born custom elements take it by `template -- offer`. (4) Exa
tag v0.1.3 (the store's archive changes → the entry to fractera.ai by Roma's forwarding, the v0.1.1 way: data/main-agent/outbox/;
standard v1.6 reaches the store with fractera.ai's core update). (5) Core prebuild RC=0 → skill before-a-build → ASK Roma «Ухожу на
сборку, 10–20 минут — можно?» (a card) → `npm run serve:rebuild` → live proofs: /api/node/elements?id= `app`; a custom element's
`ask-person --secret EXA_API_KEY --for a7v66` → the Telegram form names a7v66 → the cell 0640; a7v66 on v0.1.3 (its agent, my deploy):
two elements search, each sees its own history, `npm run money -- --for`; eyes on the payer's window note; 883: a name changed in CONFIG
shows on the architect's page without a rebuild, and back; eyes on the client's pages. (6) RELEASE.json 1.3.27 (919, the deletion fix,
920, 883, 921) → Fractera first, then the fork's main → the servers (Roma's window after ===RELEASE_DONE===); then aifa.dev offers custom
v0.3.269 to r5o5m (Yulia), its agent merges, aifa.dev deploys and looks at its first screen. (7) Close 918 after 918-6 (with Roma).
**CI:** the fork runs three-os on `main` and check branches only (not workbench); the last main run 967da222 failed (Windows, fixed by 919 — a74b4b9a green on the check branch) — check the run of the 1.3.27 release push. **Open:** on Roma's word, a step — the element's calendar reads the MACHINE's clock (lib/cron/pen.mjs, runner.ts): on a server whose zone
differs from the person's, «10:00» fires on the machine's 10:00. Cards waiting: 1176db20, d9ccd53d, 0fc8defa, 7e76764f, 1ed8f74c,
d697dc19 (stale; only Roma closes).
**Clues of today:** the words guard (`migrate-sections --check`) refuses «block» meaning a section — even inside a quote: write «note»;
the core's settings deny entering WEB4-ITEMS/** (an element's tests and git are its agent's or the rollout tool's — never mine); keyFor
reads a root's registry and .env.local (a test makes a scratch root); CONFIG's `subscribe` takes the node key for any loopback door;
`check:instruction-skills` refuses a template skill named in the core's CLAUDE.md; a hard passport rule would turn born natives red (a
rollout never patches a passport) — warn in the build, gate at the store; the template's own passport fails «card.description» (old).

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
