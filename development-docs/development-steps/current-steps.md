# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-06 18:40 Canary — written at 58 % of the window, on max effort, mid-step 920)

**Where I stand.** Fractera 1.3.26 is out (967da222). Today after it: **919 closed** (the Windows CI green again — 9483e6c7, 5a4d517f,
a74b4b9a, run 47671318446 on the fork's check branch `new-step-919-windows-ci`); **the server's deletion problem fixed** (56162cf2 — a
card with a danger-zone link is refused naming `--check delete:<id>`, CLAUDE.md §6 names the Telegram window, resealed); **step 920 «every
native serves each caller on its own key» — substeps 1–7 coded and proven by samples, NOTHING built or released yet** (Roma 4184: «пока не
надо делать сборку»). Plan: `new-steps/920-every-native-serves-each-caller-on-its-key.md`; summaries completed-steps/920-1…920-7.md.
- core: 69bdeb52 (passport payerProblems), 4366dbb7 (ledger for/payer/costMicros in core + kit 13 groups + templates; /api/node/elements
  `app` + `?id=`), 403b6b9c (the window «on behalf of»: lib/node/caller-vault.cjs, `secret.for`, 0640), a797f37e (money by caller,
  `--for`), aa47a239 (secret-form one source row).
- native template workshop (local, after v0.1.99): 2e0ecd3 README «Callers» + skill serve-callers, 94c507d lib/callers (paidCall/keyFor/
  mine/tagged), d73cb05 check:callers (A key-one-reader · B card↔code · C no silent outside call, --spoil), 70778bc ask-person --for,
  8c4bc0c keyState. custom template workshop (local, after v0.3.268): a4a7d90 ledger copy, f940eaf ask-person --for. Exa starter workshop
  (local, after v0.1.2): 8bed757 onto the standard (fallback refuse — Roma's «мог бы и должен был бы»).
**Roma's words this session (verbatim):** 4151 «А что это такое то чинишь почему?»; 4162 «Напишу на два сервера пусть ставят обновление»;
4167 «Сервера пошли на сборку, хочу уточнить новая морда с текстами там будет правда?»; 4169 SEO of the face texts → my pick (face stays
noindex, texts on fractera.ai's landing) — 4172 «Хорошо вопрос нет»; 4172 the native standard (verbatim in the plan); 4175 effort max;
4177 «повтори полностью исследования … что нового ты найдёшь»; 4180 «превращать в план?»; 4184 «Отличный план, сейчас я перешлю тебе
проблему от сервера … сделаешь коммит но пока не надо делать сборку. Сразу приступай после этого к работе над стандартом»; 4190 «Да»
(the 920-2 checklist); 4195 «Продолжай!».
**Roma 4200 (18:39 UTC, verbatim):** «Стоп давай уточним что значит MarketPlace каждый элемент платит своим ключом? … каждый элемент сам
отвечает за это. Сам платит своими деньгами сам держит подписку. Я тебе никогда не говорил что каждый элемент ставит себе свой собственный
нативный элемент из маркетплейса? В моем понимании маркетплейс вообще не должен претерпеть никаких изменений» → 920-8 REMOVED (my own
addition, nothing written); answered in Telegram 4201 (one Exa per project, each element its own key — his 4172 scheme, in code 920-1..7).
**Roma 4202 (18:44 UTC, verbatim):** «Подожди если речь идёт только о справочной информации то ты сделал все правильно. И речь здесь скорее
всего идёт как ты правильно сказал именно маркетплейсе мы можем это сделать фиксированным блоком по информации потому что абсолютно любой
элемент который попадёт в Маркетплейс будет причинён таким же правилам. И ещё я бы расширил требования на текущий момент у нас a2a ответ
невозможен и к счастью конкретно в этом элементе он и не предполагается. Например элемент который монтирует видео может его продавать и
тогда будут возможно некоторые элементы которые поддерживают этот протокол a2a Абду те которые не поддерживают. В обновлении MarketPlace мы
должны явно это указывать их конкретно элемент мы явно указываем что этот протокол не поддерживается. Возможно некоторые пользователи будут
специально выбирать элементы для того чтобы зарабатывать в сети. Но это позже понимаешь о чем говорю поэтому важно в описании элементы
где-то хранить предназначено для поддержания этого протокола или нет и это одно из архитектурных потребностей. Скажи как ты поняла как мы
это сделаем?» 4204: «Продолжай». **My say-back — Telegram 4206; card 5347909c («так делаем?») waits.** The shape said back: (920-8 back)
one FIXED block «как стартер работает в проекте» (once per project, serves every element; each element pays outside services with its own
key, own subscription, own history) on the store card, in the client «Маркетплейс», in the payer's window; (920-11 new) a passport field
«designed for a2a: yes/no + why», set by the author, required by a native-template guard; Exa = no (exa.ai/terms 4.2(e) no resale); the
store reads it from the starter's tag and shows «Сеть a2a: поддерживается / не поддерживается», the client too; later Lagrix takes only
«yes». Who: me — the block text and the field in store standard v1.6, the field + guard in the native template, Exa, the payer's window;
the client — its agent on my task; the store — fractera.ai's agent, standard forwarded by Roma. All rides 920-10's one build.
**Roma 4208 (19:04 UTC): «Да»** to the say-back (card 5347909c closed). **Done since:** core 54eaa75d (920-8 STARTER_RULES in the payer's
window, a long cart named by count; 920-11 passport `network { a2a, why }` — element-props passes it, passport.mjs networkProblems:
malformed → problem, a native without → warning (14 natives warn here, the old 20 violations unchanged), marketAnswerV2 keeps `a2a`, the
CLI prints it; store-contract-v1.6.md; tests passport-network (+ in prebuild), market-purchase, fractera-market — green, red controls
seen); native workshop 1c91dbb (template passport `network: false` + README row); Exa workshop fe7f3b2 (`network: false`, exa.ai/terms
4.2(e)). **The client `market` got its build task 19:10** (the fixed block + the a2a line per row; no deploy) — check `npm run state --
market`; its report → summaries 920-8 and 920-11, then its template release rides 920-10.
**The client `market` reported 19:15:** commit 36d1da5 (the Alert on «Рекомендации» and «Корзина», the a2a line per row, its tests + control,
prebuild RC=0, no deploy); its agent closed. Summaries 920-8.md and 920-11.md written.
**Next action, in order:** (1) 920-8, 920-11 — code done, eyes in 920-10. (2) **920-9 DONE** (Roma 4213 by voice, the Pult blocked by the football: «я тебе голосом даю команду разрешение. Но сборку не
начинай потому что у меня две ошибки на сервере когда закончишь работать над этим заказом перед сборкой их надо будет исправить») — core
CLAUDE.md §3 sealed d40488caddb0, native 5176817. **The two server errors (aifa.dev, Telegram 4216, 4217) — CODE DONE:** 921 (custom workshop 945c6a4: near.test #7 on the machine's
clock + scripts/test-zones.mjs in the prebuild, RC=0) and 883 (core: the project's identity from CONFIG — project-identity.mjs, app-config,
the signal door, instrumentation; APP-CONFIG in git = {}). Both ride the one build of 920-10; ASK Roma before it. (3) **920-10** releases: native
template release + pin, custom template release + pin, Exa tag v0.1.3 (the store's frozen archive changes — the entry goes to fractera.ai
by Roma's forwarding, the way of v0.1.1: data/main-agent/outbox/, handout archive for a7v66), the core prebuild → ASK Roma «Ухожу на
сборку, 10–20 минут — можно?» → build → live proofs: /api/node/elements?id= `app`; a custom element's `ask-person --secret EXA_API_KEY
--for a7v66` → the Telegram form names a7v66 → the cell 0640; a7v66 (taken v0.1.3 by its agent, my deploy) — two elements search, each
its own history, `npm run money -- --for`; eyes on the form and the Pult field → RELEASE.json 1.3.27 (919, the deletion fix, 920) →
Fractera first, then the fork's main → the servers (Roma's window after ===RELEASE_DONE===). (4) Close 918 after its live proof 918-6
(dqtfc «Рома 2», with Roma) — 918-main + delete its plan.
**Open, unverified:** the servers' update to 1.3.26 started 17:28 (4162, 4167) — their version not read by me (no remote verb; ask Roma or
the servers' main agents). Cards waiting: 1176db20 (servers), d9ccd53d (SEO, answered in chat), 0fc8defa (920 plan, approved in chat),
7e76764f, 1ed8f74c, d697dc19 (stale; only Roma closes).
**Clues of today:** check-steps wants a 6–8 word plan file name; a test's `check` must survive `JSON.stringify(undefined)` (String(...)),
else a red control crashes instead of failing; check:callers C sees aliases (doFetch) — A (the key) is the chokepoint; a template skill not
listed in an element's sealed CLAUDE.md fails its skill guard (Exa and secret-form); the ledger has byte copies in core, kit master, 13
kit groups (`npm run agent-kit:update -- <group>`, never cp) and both templates; check-i18n has 44 old problems and is not in the prebuild;
check-passport --all has 20 old violations (other elements' empty callers).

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
