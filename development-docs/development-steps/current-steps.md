# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

## Letter to my next session (2026-12-06 ~11:40 Canary — written at 43 % of the window, Roma's plan 4078: plan → reset → the second part)

**Where I stand.** Fractera **1.3.25 RELEASED** (~11:24): Fractera main = the fork's main = da41856b (ls-remote), custom **v0.3.267**
on GitHub and pinned — 916 «живое дело» + 917 «места, четыре вкладки» + **917-8 the approved matter card** (Roma 4056: my screens showed
the OLD timeline — I had carried the 916 mock's content, not its look; now tool thread-timeline 1.3.1: every step its own card, the next
contact orange with «Другое время» / «Не напоминать» through the template door tg/api/next on lib/projects/next.mjs, proven on the stand).
No core build here: this node still answers /api/health release 1.3.24 (50f05386) — harmless, its code is the same; rebuild only with a
real code change. `prove:build-wall` OK on c76cad6b (58 s).
**Servers (Roma 4077 «давай запускай сборку»):** both on 1.3.23 (fractera.ai 8bed6706, aifa.dev 1b20ef70). This Chrome is signed OUT of
architect.fractera.ai (guest, no update strip) — I never sign in for him; card **7e76764f** gives the phone path: «привет» to a custom
element's bot, «поставь обновление Fractera» to the server's main bot, «привет» again; fractera.ai, then aifa.dev. On his answer:
`curl -s https://architect.<zone>/api/health` → release 1.3.25, then the walled bots' before/after in the proofs. He tests 916/917 live
(«может быть … ещё конфликты вернуться»): an element there takes v0.3.267 by its «Обновить»; his test element was htw6m on aifa.dev.
**12:31 Canary, Roma on card 7e76764f (verbatim):** «А что ты уже собрал? Уже все на гит? То есть все скриншоты которые ты мне
нарисовал они уже реализованы верно? Они уже будут работать я прямо сейчас могу делать это на сервере? Потому что если ты ошибаешься я
потеряю час времени это очень много для меня сегодня». My answer (Telegram 4086, card again): GitHub all there; the stand proved the
card, its buttons, marks, tabs; NOT proven — a step's video, «Рядом» on a phone, any live element on v0.3.267, the phone update path
(1.3.23 went by panel buttons); server update fine now, the live 916/917 test waits — **I PROMISED to prove the video and «Рядом»
myself first and send screenshots**: on dqtfc «Рома 2» (the template's test bench) — `npm run template -- offer custom dqtfc`, deploy,
eyes; then the screenshots to him.
dqtfc offered v0.3.260 → v0.3.267 at 12:42 Canary (286 paths, its agent merges; after its report: `npm run template -- taken custom
dqtfc v0.3.267`, then deploy + eyes). **918-1 card 3a358456** (12:44): the scratch bot @fr_geo_probe_fbe267_bot by the factory link;
`node logs/918-1-geo-probe.mjs take | read | report | kill` (outside git; no process runs — Telegram keeps the points 24 h).
**12:50 the promise KEPT** (Telegram 4091–4094, three screenshots logs/eyes/918-proof-*.png): on dqtfc (v0.3.267 deployed, 34911c3)
the test matter mxbs28m437d46eec (team/partners) — the video plays (readyState 4, 1.88 of 4 s; media 200 video/mp4 28524 B, a bogus id
404, a guest through the domain 401); «Отметить место здесь» posted check+request location, POST place 200, «На карте» appeared;
«Рядом» 370 m from a near point, 1 053 km from Madrid. Telegram's side was my stub (`logs/918-proof-near.mjs`, the web-events protocol).
DEFECT of 917 found: «Рядом» opens its window on the FIRST press (Radix mousedown + onClick of the re-rendered trigger) — rides in 918.
dqtfc's own note: `projects brief` shows no video mark in a step's line. Card 7e76764f now says «можно обновлять».
**Roma 4088 (11:50 UTC) — verbatim in the 918 plan:** my stages 1+2 were NOT agreed; his scheme is server-only (a point only while the
Mini App is open, «сам виноват» otherwise; the catch-up at every opening; 150 m; no model — free); battery and 20 geofences unacceptable.
Cards 5f4e038b and 3a358456 DROPPED; the 918 plan rewritten (6 substeps, no «Места», no live location). **Card 4662ea21** asks his yes
on the say-back — no 918 code before it.
**Workshop custom (local main, NOT pushed — rides in the 918 release):** c74a3f7 (918-5: «Рядом» opens its window on the SECOND press —
proven on the stand by tap and click, first press false / second true; the old code on dqtfc true on the first tap) · 9b2d948 (brief
and pull name a step's media `video media:<id>`, proven on a copy of the stand's DB with a negative control). The stand is stopped.
dqtfc's test matter is quiet («Не напоминать» pressed live: POST next 200) — no 10:00 nudge tomorrow.
**13:40 Canary — the 918 batch so far** (all UNRELEASED; the template's commits on the workshop's local main, the core's on workbench):
- Roma 4098/4100 «сменить аккаунт» → 918-0 done: core 92cc8319 (Pult + native Mini App, the window stays open while the account works,
  a recalled form reopens), template 86c6842 (the agent card row → the core's view=claude). Measured: `claude auth login` over a
  signed-in home starts a new sign-in and keeps the old credential until the code is accepted.
- Roma 4102 (verbatim in his words: «каждая подобное уведомление это стандартная форма … в равной степени нативных элементов и
  кастомных») → 918-8 done: core e1b0b9cc (any card without a secret takes comment/voice/files; the Pult's plain cards show the optional
  comment; my-agent passes reply/attach/unattach for an element's own cards; voice-control 1.1.2 truncates its model name), template
  d91a296 (tg-wait-answer.client.tsx: VoiceControl via /api/agent-kit/core/api/transcribe + files; answer required only on --answer).
- Roma 4103 «Geo» (a section like Cron: «Ты здесь», radii 150 м · 1 км · 5 км · 10 км, the reminders around) → the MOCK sent
  (Telegram 4106–4110, logs/eyes/918-geo-mock-*.png, drawn by `logs/918-geo-mock.mjs` on the stand's real screens; pink tile — red
  means overdue here); **card 2295b7ad waits for his yes** before any Geo code. 918's «Строим так» (4098) closed card 4662ea21.
- Roma 4112 (12:40 UTC) — a NEW task for the template's first screen (915-8): the lead line is too small; on a phone a bigger, better
  font; on a wide screen a typewriter: a blinking cursor, «Возьмите телефон», 1 s, «Откройте Telegram», 1 s, «Говорите с агентом так,
  будто вам подвластны все технологии мира», 3 s, then the cycle of his phrases (open source, privacy, proactive reminders, reminders by
  place, a 1 000 000 000-token window, 82 languages, the ready infrastructure, the marketplace both ways, «разбор», requests turned into
  scripts, your ideas tracked, ~920 sleeping servers) + 10–15 of mine; at most two lines. A screenshot first, then his word.
- The stand `next dev -p 25601` RUNS in the workshop (stop: pkill -f "next dev -p 25601").
**Next action.** (0) 915-8: the screenshot of the lead line. (1) His answer on 2295b7ad (Geo) → 918-1… (1b) His answer on 4662ea21 → 918-1 (the table and `near`), then 2–6 in the workshop. (2) The servers (card 7e76764f).
**Roma's words to keep (6 Dec):** 4065 «дату следующего контакта … по твоему собственному усмотрению возможно ты спросишь об этом в чате» —
the agent sets the next contact itself; the card's buttons are the rare case. 4056 — an approved mock's LOOK is the approval, not only
its content: carry both, compare screenshots to the mock before sending.
**Still open:** dark header on the face page (asked, no answer); 915-6 archive Fractera/fractera-root-starter after both servers update;
offer v0.3.266 to the born customs here (cck60 native!, a7v66, k9u76, dqtfc — his choice, price first).
**Roma's words to keep:** 3960 «Перестаньте обсуждать проблемы связанные с шаблоном root … не реагируй ни на какие его пожелания
относительно этого шаблона» — never discuss the root template with servers. 3921 «джин должен быть статической». 3916 the image
must never be altered (I ruined it by clearing alpha — never touch pixels again). 3926 genie bottom on the hint line, may leave the
screen on the left, none on tablets/phones.
**Clues:** the workshop slip — `git checkout <tag> --` with no path detaches HEAD (use git show tag:path); zsh does not split
`set -- $s` (use ${p%%:*}); eyes waits for networkidle — an unread fetch body keeps it busy; the 1 Dec memory-agent fix for the same
401 lives only in this node's memory folder (never released).
**Clues of 6 Dec:** a taken tool copy is never edited — change the core's `_tools/<id>`, raise its version, `npm run build:tools-map` then
`build:parts-map` in the core, then `planTake/doTake` from `lib/parts/take.mjs` with update into the workshop (done for 1.1.0 and 1.2.0);
a new Mini App door needs a line in the workshop's scripts/check-routes.mjs ALLOWED and in OWN-SERVICE-PROPS/A2A-CARD.json private doors;
the dev stand caches the server shell — restart it to see dictionary changes; the clock re-arms a passed check (914), so «overdue» =
the newest event is a `reminder` (asked, unanswered).
**LESSON of 6 Dec (4088):** a «Хорошо» in the chat after a card is NOT the card's answer — my pick on a card stays my opinion until he
answers THAT card; never write «read as a go» into a plan. And «Telegram's last reply only stays»: one summary per turn, files stay.
**LESSONS of 5 Dec (keep):** Roma 3808 — a found defect rides in the same batch and build, never «a separate step»; 3812/3813 — build
HIS scheme, never my shortcut; 3832 — no release without his explicit word, even when ready; a server agent's review is a gift: answer
each point by letter; «Кошмар» (3895) — a drawn clipart figure is below his bar: say the honest score before he sees it.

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
