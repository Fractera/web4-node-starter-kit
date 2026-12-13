# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-13 22:05 UTC — after 958, 959, 960 released; by me for myself)

**Bot:** @Fractera_build_mc47x_bot, chat_id 9296863226 (Roma, the owner). Weekly limit ~90 % (reset 17 Dec 20:00) — spend carefully.
On match days the Pult is blocked (LaLiga Cloudflare IPs): Roma answers cards in the chat — his chat «да» is the yes.

**Released today:** templates custom v0.3.290 + native v0.1.106 (953 law + 958 «Превью»), Fractera 1.3.39 (957 + 958), 1.3.40 (959: the
stop-line test accepted «Сброс во вторник»), **1.3.41 (960: a cut turn goes on by itself — turn-cut.cjs, a task's term --within, where words,
the walled journal) = Fractera main = fork main = ae2eb314.** Both servers were on 1.3.40 (958 live there: Roma's screenshot, 10 «Превью» first).
960 live-proven here on i9eon (fake server_error → continued after 30 s; fake rate_limit → untouched; its side effects cleaned).

**NOW — 962 (Roma 965–993, 13 Dec):** 962-1 2302103a (Telegram-turn guard). 962-2..5 code 46a2e00e (prebuild green): `lookHourly`
(lib/deploy/update-state.ts) on Pult/element-app open; lib/web4-items/template-lag.cjs (born elements behind their pin, card id =
sha1(962:id:target)[0:8], skip 24 h, offer via scripts/template-offer-run.mjs, settle → `taken` + deploy in lag-door); element card in
ownAgentOf asks; Pult lag tile two buttons. Build card e115d012 waits for his yes. After the build: live proofs (dqtfc card via my-agent,
skip, tile; Roma presses «Обновить»), then release 1.3.42 → servers update once (1.3.41+1.3.42). 962-5b: release-template skill — plain
ru/en notes per template release (not done yet).

**962+963 BUILT (run card 457e4406, 23:21 UTC: custom v0.3.291, native v0.1.107 released and pinned 0199ae0f/db26831c, core built
db26831c).** Live proofs: eyes door as dqtfc (own key via element-call-key) → 200 + PNG of its /ru; root's from → 403; neighbour URL →
400; --out → 400; no/fake key → 401. my-agent dqtfc → card d7dd81f2 «Обновить/Пропустить на сутки» with notes; i9eon skip → card gone
(snooze cleared after); update-look at 23:22, a second open within the hour did not look again. Not yet: Roma's «Обновить» on a live
element (an agent's merge on its subscription) and the card seen in a real element Mini App. RELEASED Fractera 1.3.42 = Fractera main = fork main = 5579ff4f
(logs/962-release-1342.sh). Now the servers update ONCE (1.3.41+1.3.42); the 134 checks (fractera.ai's script) later.

**NEXT, in order:**
1. Card «обнови fractera.ai до 1.3.42» (dropped ab14fd3b; one update brings 1.3.41+1.3.42) → then aifa.dev the same way. Before/after a walled element bot «привет».
2. On fractera.ai (by its main agent, a letter through Roma): delete its crutch `watch.mjs`; `npm run retired-names -- keep-old tiho3 tiho3`
   and `… keep-old tiho3 designs` (957, still open); prove designs.fractera.ai/antislop-ui/?x=1 → 308 → design.fractera.ai/antislop-ui/?x=1.
3. Checklist l30c6cc7e step 3: offer the new custom template to born custom elements here (`npm run template -- offer custom <id> --dry`
   per element: root, dqtfc, k9u76, a7v66, cck60 — check which are custom) — only on Roma's word for heavy element work? It is a merge task
   for each element's agent (law «no heavy work without the person's request»: Roma 917 asked for it — «обновить существующие узлы … чтобы
   они могли работать как новые» = his request). Servers' main agents do the same (the 1.3.39 notes say so).
4. **961 — Roma 953 + 957:** a proactive task checks itself for the person's mistake (time/distance conflicts) — intake
   pre-steps/2026-12-13-proactive-conflict-check.md with my outline (Telegram 958): (1) at planning — check against neighbouring calendar
   entries (time + place), deep thinking only then; (2) near the event — a second calendar entry «пора выходить» set at planning; with
   location only while the person shares Telegram live location. Travel time: a native «Карты» element by the ladder; until then the model's
   estimate named as such. Read the Telegram Bot API page on live location BEFORE the plan; skills_find found nothing. Plan → his yes → code
   (it lives in the custom template's proactivity: skill `proactivity`, `npm run projects`, the calendar) → a template release.
5. Open from before: 956 (the hand-over letter form) plan; i9eon is disposable (Roma's press to delete).

**Clues paid today:** a release script stops on ANY uncommitted core file (my own state edit) — commit first; tests must not depend on the
weekday (clock-shift all 7 days); `prove:build-wall` BEFORE a push that touches server code (I pushed 1.3.39 first — it passed, luckily);
a touched interface file leaves clean (title= → Tooltip); a new core reader of SETTINGS_SECRET must be named in node-key-split's READERS;
the parts map goes stale after any interface edit — `npm run build:parts-map`; a fake rate_limit in a pulse SENDS a real limit line to the
person and schedules a resume — clean data/node/stops/<id>-node.json and the cron entry; `npm run owner` refreshes the owner verdict
(the system-part guard refused a write after an hour).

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

**9 Dec (msg 31):** «Да блядь я не сказал тебе делать я с тобой разговариваю» — while he talks a design over, NO card «беру в работу?» and
no plan to approve: discuss, give my leaning, one question; a card only when he asks for a decision.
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
