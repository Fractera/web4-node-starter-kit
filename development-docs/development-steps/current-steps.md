# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Open from before 6 Dec:** 915-4 and 915-6 (the archive), 913 (material the person sends → our own skill); the rest is in git, commit 37ad9cbf and later.

## Letter to my next session — THE CURRENT ONE (2026-12-26 11:39 UTC: HE IS HERE, WE GO SCREEN BY SCREEN; last read 4896)

Older letters: `git show 9db7f2407:development-docs/development-steps/current-steps.md` (10:07, his words of the morning 4809–4835 verbatim), `923f6f424` (WHAT WAS AGREED about the mail, THE ROUTER'S TEXT). Open them only for a subject named below.

**FIRST OF ALL: WE DRAW SCREENS TOGETHER, HE DECIDES EACH** (he was furious at 4853, «такую парашу»; warm again since the drawings are explained container by container). His words of today: `git show 4974b68ff:development-docs/development-steps/current-steps.md` (4853–4885 verbatim). Drawings and their sources: `logs/1015/agreed/`.
1. **The home: AGREED (4860 «Да», 4865 «По первому экрану ок»), CODED** — template branch `w-1015-reply` 3866a4b4 … d4b9393f: the plate «Почта не подключена» (connected today — a thin line), one row «Ждёт вас» (the node's cards, the matters' questions, the letters) and «Уведомления» above the agent, a notice that repeats a question is closed. Bench walks `still-home.mjs`, `still-reply.mjs` green. Not released.
2. **The browser in the chat, the browser's card, the mail: DRAWN, sent 11:36, «Берём всё это в работу?» NOT answered yet.** `chat2.png`, `sheet-app2.png` (with `sheet-app.png`), `sheet-mail2.png`. By 4873 and **4888 (11:31), verbatim in short:** «помните что авторизации в браузере … не действует … например вы авторизовались в LinkedIn … возможно придётся повторить» · «пока идёт проверка браузера рисуй пульсирующий оранжевую рамку» · «где информация о том зачем мы подключаем почту вообще … правильно ли я понимаю что нам нужен только Gmail аккаунт ? Если да то это нужно указать» · «лучше поставь иконку робота агента ии» instead of «Я» · «не хватает предыдущего промежуточного экрана где пользователя предлагается два варианта пройти самому авторизацию и пройти при помощи браузера … лучше строить перед этим окном маршрутизатор … сохранить ни одно окно а два … согласен? – – – скажи как ты меня понял прокомментируй дай новые экраны».
   What is in them: the account changed → one message «Проверяю» becomes «на связи · Понятно» or «не отвечает · Открыть настройки», then «Теперь я работаю в другом браузере» (was, is, LinkedIn); «Понятно» — all of it vanishes. The card is white only after a fresh check with its time, an old check is made anew at the opening (pulsing orange frame, stilled for reduced motion), no answer — orange with the reason even with no matters waiting; «Проверить сейчас» on the browser's screen. The mail in four steps: why and the Gmail address · the router (with the agent in the browser / oneself), two help links · the browser window (the exact browser named) or the own instruction · paste the key.
   **After his «да», first:** (a) can feakv name the browser's gmail — Chrome's folder is closed to me by the node, never go round it; feakv's agent, `--plan-only` first; (b) a check without his signed press is a new door of feakv; (c) who hears a change of the Claude account (the core) and how «Понятно» is pressed in the bot: a callback is swallowed by the Telegram plugin while a session lives (Measured); (d) the two Google windows as shared parts (memory google-connect-window-one-for-all), the rule into a skill.
   **4896 (11:51), the RULES of the mail, his own idea, verbatim in short:** «добавить правила почты … текст ереа внизу кнопку для голосового ввода … назначать группировку писем по папкам и ярлыки. Например: все письма от семьи и переписка с друзьями положить в папку личные с оранжевым ярлычком. Первое правило будет написано я активирована Pro группировку писем которые поступили как ответы на ожидаемые запросы ранее созданные через проекты, отправленные браузером заявки через формы на сайтах, Messenger с ответом на почту, через форму Google карт и прочих сервисов, отмечать красным ярлычком как рабочие. Дальше кнопку добавить свое правило и внизу подпись вы всегда можете добавить правила в будущем. Первое правило удалить нельзя остальные … можно … нужно переписать нормально». DRAWN (`set-rules.mjs`, `sheet-rules.png`) and sent 11:53, asked «Берём правила в работу вместе с экранами браузера и почты?»: step 5 of 5 of the connection, later in the mail's settings (then the four drawn steps say «из 5»); the text or voice → «Правильно понял?» with the letters it fits (my addition) → the list. Google's pages, 26 Dec: a label is a folder, IMAP creates and sets it (`X-GM-LABELS`), its COLOUR is only in the Gmail API (`users.labels` `color`), so with our key the colour lives in our screens and in Gmail a person paints it once. Two rules fit — both labels.
   FACTS: the browser was checked only at 08:52:20, before he changed the subscription; feakv keeps 748f146a…, my session sees 2680bd8a…. The key of the mail is created by the person's own press, the agent looks away: we promise Claude never sees it. His live box: the address typed, no key given.
   LESSONS: read the whole screen from top to bottom before a new kind of card; explain why before asking for anything; say the role and the order of each container.
**PART 3 OF THE MAIL, the reply after «да», IS WRITTEN** (template `w-1015-reply`, `lib/mail/{reply,orders,draft-face,beside}.mjs`; the README of `lib/mail` says how; 43 tests, the walk of screens 11, 13, 14 green, seen by eye). Built and walked again after the two cures (11:35): both walks green, no console errors; the whole prebuild of the template is green too (58 guards, 81 tests). For Roma's stills give the bench a matter and a plan that fit the fund: the stand-in mail takes the first of each («Торт для Ани», «Барбекю»). Roma has NOT seen these stills: show them after the screens above are settled. The router's key `?side=chat` — `core-1345` 378074a17. cyj9t closed its step 5 (1a46b68), NOT deployed: after the second core build, whose packs it needs; then its `describe:publish`; its `lib/jobs` 6dc1d3c into the native template; 36 inputs in its `pack/mail-draft.inputs.json` for the pack's bench. Its «may have gone» is `done` with `sentAt: null`, held here.
**LIVE:** the core 9db7f2407 (built 10:14), v0.3.341 in «Рома 2» (kub97 5f5bb60, live 11:22, seen: the themes, the arrow; told him, 4880–4886), «Почта» cyj9t 8a82958.
**THE SECOND CORE BUILD, not before his explicit yes:** in main after the release — 1018, no doubles of an element's reminders (4834; `notice.ts` `ownFirst`; the law in CLAUDE.md §4, §6 and the elements' instruction is changed and sealed) · in the branch `w-1015-orders` (`core-1345`, to be merged) — the guard reads a Python edit kept in a scratch file, the pack `mail-ask` with several wishes (54 of 54), the chat tool 1.12.0 (merge it into main before the pin of the next template). Main is merged into it (7ce6b8c4e), 71 guards and 157 tests run: two red, neither is the code — `check-steps` (a worktree has no `logs/eyes`; in the core itself it is green) and `tools-protocol` (v0.3.341 carries the chat 1.11.1; green once the next template, which has 1.12.0, is tagged). The new guard on 8407 recorded calls: 88 questions against 92, the four gone are cyj9t's needless ones of today, no new one. It rides together with part 3 of the mail; the proof of 1018 after it: the next reminder in `data/node/notices.jsonl` has `sent:0, own:1`.
**1019, the white screen (4834: «не меньше 10 секунд вижу пустой белый экран»):** measured over a slow line (`logs/1019/open.mjs`): the Pult's first picture 1.4 s, the HQ's 0.8–1.3 s, so it is not the page's weight. Asked him (4847) which app and whether every time; his answer leads. Next to look at: the way through Cloudflare from his phone, the moment 10:05 when my tests filled the processor.
**AFTER THAT:** the rest of part 3 of the mail (28–30, letters to several) · the trial on his box: «кто-нибудь писал сегодня про инвестиции?» in the bot, the digest at 08:00.
   Name the differences from the drawings when he looks: «Марта: спрашивает, когда удобно мастеру» for «Марта, когда удобно мастеру» · «Войдите на их сайт» for «на сайт хостинга» · a line «Есть письмо: «Мой банк». Читать его вы запретили» (promised by screen 47) · «Не могу подтвердить, что письмо от них» when the server proved nothing · a site's request is not in «Ждут вас» yet · in the bot (17–19) the first line is «🗂 Личный Штаб».

**OPEN FROM BEFORE, in one line each (details in the old letters):**
- **The browser:** allowed since 08:52, so PART 2 of `1012-the-final-plan…` and his four tests (4626) are next for it after the release. 4667, 4670: my help in his Chrome and the Pult's row — START NOTHING.
- **1016, the small cards:** left for his phone: a tap on the thin photo in the bot opens the picture and not the matter; the other way is a RICH message (Bot API 10.1+): he compares both.
- **Cards that wait:** e9e4dd64 (q1ah4, the passport's texts) · kub97's own card about the living artifact, part 2.
- **Owed:** summaries of 1012-1, 1012-2, 1013, 1011-15 and of feakv's step 4 · the Google key for q1ah4 by a secure card after the browser's test · step 1014, the table of the tree's skills (4646) · 1013 into the native template and the core's pages.
- **Owed by the core:** the card «Готова версия» shows a release's English words cut in the middle: a line in the person's language in the tag · the gatekeeper guards `off.byRule` alone, so `power.default off` + `wakeOnCall` is never woken · a card of an earlier turn stays up in the chat · «Trust this folder?» words of `screen.cjs` · R8, R10 of **1008**; 1004-2, 1004-3; 1005; point 3 of 1003.
- **The planner's chat (1011, part 11):** asked and not answered: 4275, 4287, 4296. Not built before his «да».
- **The starters by his own agents** (4336, 4338): `fractera-browser-starter`, `-maps-search-`, `-voice-`: `git fetch`, PROGRESS, QUESTIONS.
- **Releases:** Fractera's main and the fork — f2ab0c3ae; servers take 1.3.46 only by his word; 1.3.47 stands in RELEASE.json; custom v0.3.341, native v0.1.112. Geochron's GitHub key …FkwO ends 27 Dec, no repository is bound to it.
- **Talks, start nothing:** 997; 986 parked; Gemini (4215), WhatsApp and Telegram as channels (4159), a mailer on Resend (4213); 876 stands with his «Да», not touched.

**CLUES.** ✗ The template's prebuild beside a bench build: `migrate-sections --check` reads `.next-mail` and is red; delete the folder first. A wait loop with `sleep` in the foreground is refused by the node: `curl --retry-connrefused` in the background. ✗ 26 Dec, 10:58–11:18: my bench's `next build` and the deploy of kub97 ran at once, and Turbopack of the deploy hung for ever (CPU time does not move, its postcss workers wait): look at `logs/deploy-state.json` before a bench build, never two builds at a time; a hung one — TERM its `next build`, the deploy repeats by itself. The bench: `bash logs/1015/build.sh` (≈ 3 min, in the background: `.next-mail`, delete it at the end), `node logs/1015/serve-waits.mjs 25811` with the stand-ins, `still-word.mjs` (the browser's line and row, the reminder's strip), `word-still.mjs` (the bot's messages beside the drawings), `sheet.mjs <out> 844 <name::label>`. ✗ Two walks at once write one log and one set of pictures; the theme of Telegram is the whole line of `still-waits.mjs`, a shorter one draws no colours.
The session stands in the template's folder since a `cd`: the core's commands — `npm --prefix <core> run …`, `git -C <core> …`. A job over 60 s — in the background; guards and suites side by side in one call; the prebuild in lanes — `node logs/lanes.mjs <dir> <log>`; `git --literal-pathspecs add` for `[lang]`; `WEB4-ITEMS/**` is closed to me by any tool; news for a waiting card — `ask-person reword`, never `again`; in one turn only my last text message stays in the chat, one with files always stays. A question of an element's permission comes as its own line: answer it first, eight minutes are all it has. Our old talk by date: `python3 logs/996/talk.py 2026-12-26T01:00 2026-12-26T03:00 1300`. Terms: маршрутизатор · строитель · секретарь · дело · Личный Штаб; his matters live in kub97 = «Рома 2». Standing words: 3607 «Ты у меня не спрашивай что тебе начать а просто делай и показывай работу».
**My own reset:** this letter + `npm run done -- --note`, then `npm run session -- clear --continue`.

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
**4 Dec (912-6, 3717 «какого черта»):** a product he never named rode into a plan from MY reading — a say-back question, never a plan line;
a channel outward is a native element born on a need (3720). He wants the foundation, not tips (3484); a law goes to the node AND the
elements in one step; his scheme said back hop by hop (3488); on the phone he cannot paste into a terminal — a card «Выполнить» (3466).
**15 Dec (1262 «на китайском языке?»):** to him — the thing he sees, yes/no, when, why, ten words each; architecture stays in documents.
He answers a screen fastest as REAL code on the bench («Идеально» in minutes); he thinks in shapes — build exactly that, show two states.
**9 Dec (msg 31):** «Да блядь я не сказал тебе делать я с тобой разговариваю» — while he talks a design over, NO card «беру в работу?» and
no plan to approve: discuss, give my leaning, one question; a card only when he asks for a decision.
**17 Dec 23:09 (2255), THE SAME MISTAKE AGAIN:** «Я просто просил список сюда какой-то ещё дипло делаешь? У нас идёт обсуждение» — he asked
for links (2234) and asked a yes/no (2244); I turned it into a kub97 build + a deploy. In a design talk I START NOTHING (no task, no build,
no deploy) unless his words name the act («запусти», «собери», «выкати»); what exists I send as a link, the rest I answer in the chat.
**16 Dec, the landing day:** he dictated the whole page from the beach at Fañabé, phone only, in a fine mood («Это просто божественно», «ровно такой какой
я её вижу»): what worked was speed, the real scene at once, his points kept as his, one honest truth said in passing. Talk light, send pictures.
**19 Dec, part two of the landing:** «контраст на хуй … поэтому я тебя просил сначала прислать скриншот» (2701): a STILL first, a film only after his «да»; look at contrast before sending (dark translucent cards on a dark panel failed). «Вообще другой принцип моделирования» (2742) and «тут он избыточен, а нужный экран ты так и не создал» (2745): where he drew a mock himself, build HIS screen and never repeat what part one already shows.
**19 Dec 12:19–12:35, «ты врёшь»:** an imitation of what we agreed (SVG pictures for React Flow; my own time-coordinate lines instead of Handle → Handle) is a LIE in his eyes, and he is right. He believed only after evidence in the same message — the source line, the page's own DOM count, a real-mouse video (2781 «Хорошо теперь ты доказал»). Never write «этот экран», «встраиваю» — send the thing.
**21 Dec night (3534–3546):** a design talk of six rounds ended in «Да создавай это» because every answer carried a checked fact (the
router 2/2 on his example, the face on Sonnet, the quiz header opus/max, his own 3488, force 5) and his idea said back in his words; my
one correction (a native has no product quiz) made his version stronger. Two of my lines he answered faster than I sent — read 3538/3539.
**22 Dec 11:08 («Фатальная ошибка», «это что за урод»):** he asked for the FULL mirror of Telegram’s cloud and got one line with a wrong name
— a stand-in again (2363, 19 Dec). When he shows a thing of Telegram, copy it whole, line by line, from its own screenshot, before code.
**26 Dec, the night of the mail (4748–4779):** he answered every still in two to five minutes and was pleased with short words and a drawing at once. What he put right: a new tile on the home,
two unlike things glued into one card «to save room», the browser's live button I had forgotten. So: before drawing a screen that exists, open the live one (`logs/1012/live-home.mjs`) and draw on it.
**26 Dec, 08:53, «всё исчезло» (4793):** a press must leave a trace where it was made: a plate that vanishes looks like a breakage, even when the emptiness was agreed on a drawing. Whatever a person turned on needs a door that is always there.
**Facts:** `claude auth status` → `email` (the agent's own Claude account; on a server each element its own); recall by meaning MIN_SCORE
0.4 (expected 0.451–0.692, unrelated ≤0.348), 0.12–0.19 s per message; working-process laws file = `.claude/modes/work.md` (32 lines);
the store's `forget` door erases a node's messages/bookmarks — never reuse that name.

## Measured — do not measure again (evergreen only)

- **The node's vectors do NOT tell the kind of an activity** (23 Dec, MiniLM, 19 kinds with examples, 61 titles never shown): 30 right of 58, and every nonsense title got a kind. A kind is named by whoever reads the words (the router, the face, the secretary), never guessed by code.
- Haiku as the secretary, 2026-12-21 (the real task of Roma's run, a stand-in `projects`): it EXECUTES a clear numbered step (a buried
  conditional 0/2 → its own step 7/7) but JUDGES context badly (an «ALWAYS» step fired 3/5 times on messages with no purchase, pulled from
  the talk's history; the kind came as a sentence). Anchoring it to «the words quoted in this run's task» gave 6/6 and 0/6. A run costs
  $0.0035–0.005. Roma 3486: «инструкция в Хайко … минимально … действия … за счёт функции скриптов».
- Google Maps share links (2026-12-21, Roma's two samples; never store his home): `maps.app.goo.gl/…` → ONE 302; a pin → `maps.google.com/?q=<lat>,<lon>`;
  a business card → `?q=<name, address>&ftid=…` with NO coordinates (the page draws them by script — scraping Google is against its terms).
  OSM Nominatim `search?q=Leroy+Merlin+Adeje&format=jsonv2` found it (shop/doityourself, point, address); its policy (operations.osmfoundation.org):
  ≤ 1 req/s, an identifying User-Agent, attribution, cache results. Roma's place flow (3426): a QUESTION, buttons «📍 Да, я ещё здесь» ·
  «🗺 Уже уехал, пришлю метку» · «Не запоминать» (all web_app); the named place beats the track (he may write from a gas station).
- **The official Telegram plugin 0.0.7 drops every button press except its own `perm:` ones** (`~/.claude/plugins/cache/claude-plugins-official/telegram/0.0.7/server.ts:738`), and while an element's session runs only the plugin reads that bot (the kit's `telegram.cjs` `idleTick` yields): an element's button during a live session must be `web_app` or `url`, never a callback. Send/edit/delete from the node work alongside.
- **Models are aliases, never ids** (Roma 3582, 22 Dec: «хард кодом навсегда остался 5.5?»): the core and the template pass only
  `opus|sonnet|haiku` (matter-run MODELS, router-run, routing.json); Claude Code 2.1.354 (installed here 21 Dec 19:44, its CHANGELOG)
  made `opus` = Opus 5.6, `sonnet` = Sonnet 5.6, effort default medium on them; kub97's builder ran claude-opus-5-6 from 22 Dec 00:35,
  the secretary claude-haiku-5-5 (no Haiku 5.6). A process started earlier keeps its old binary (mine: 2.1.353 from 19:35 → Opus 5.5);
  `~/.claude.json` autoUpdates false, 2.1.355 out 22 Dec 05:44 (bug fixes). Read a run's real id in `logs/builds-<id>.jsonl`.
- Claude Code 2.1.353: `--effort` low|medium|high|xhigh|max (its help); the word «ultrathink» typed in a message raises the effort for ONE turn (binary identifiers `ultrathink_effort`, `ultrathinkTypedRaises`, `perTurnEffortActive`; grep the 316 MB binary by `grep -a -b -o` + `dd` at the offset — a regex with leading context runs for minutes). Roma 3239/3241 named it for the router ladder: code → Sonnet → «не уверен» → one Opus max call (answered 3242).
- Claude Code 2.1.353 supports `updatedInput` in PreToolUse hooks (its own help text): a hook may rewrite a tool's input. Telegram facts of 19 Dec: `date_time` `r` live in the client (Bot API 9.5), bold yes, no text colour, a private bot chat prints no sender name, `deleteMessage` < 48 h.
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
- Self-hosted Next sends a page `s-maxage=…, stale-while-revalidate=31535970` and a browser may SHOW its old copy for a year: since 969
  a deploy keeps the previous build's static one generation (core) and custom ≥ v0.3.295 sends documents `private, no-cache`; a build id
  marker `/_next/static/<id>/_buildManifest.js` tells whose files a server serves. zsh: never `path` as a variable (it is PATH).
- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account — prefer eyes/Playwright.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The node lives on its own domain throughsongs.com (the trycloudflare address died 2026-11-27); throughsongs.com times out from Vodafone
  Spain on match days (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.
- A browser tab opened before an update keeps the OLD bundle: ask for ⌘R before judging a banner (2253 vs 2258).
- At a start before the network, GitHub is silent: the owner verdict now holds (queue b, 70f4fe28); if the system part was restored over
  work anyway — `npm run owner -- --fresh`, then `git checkout --` the restored files from HEAD.
