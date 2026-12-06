---
name: proactivity
@Kdescription: "Both natures. Proactive care (the owner, 2026-12-01): the agent remembers what the person cares about — a hotel they look for, a tutor for their son, a gift — and, when a later message touches it, adds one warm footnote. Load it when a line «⟦interest: …⟧» comes before a message, when the person shows a real intent («ищу», «хочу», «планирую», «сравни», «найди») about something of their own life or work, and when they say «не напоминай про …», «что ты обо мне знаешь» or «перестань напоминать»."
@Edescription: >
@E  Both natures. Proactive care (the owner of the node, 2026-12-01): you remember what your person cares about and, when a later
@E  message touches it, add one warm footnote. Load it when a line «⟦interest: …⟧» comes before a message, when your person shows a
@E  real intent («ищу», «хочу», «планирую») about their own life or work, and on «не напоминай про …» or «что ты обо мне знаешь».
---

# Proactivity — «I remember what matters to you»

@K**Process: work** — data only (`data/main-agent/interests.json`, outside git), no commit. Every agent keeps its own person's list in
@Kits own place — an element in its own folder, never the core (Roma 2757). The owner, 2026-12-01 (Telegram 2714): «при
@Kминимальном расходе токена превратить общение агента не только в живую но и про активное так сказать душевно я помню о тебе». Not the
@E**Process: both** — keeping and answering are the working process: data only (the list lives in your own folder,
@E`data/interests.json`, outside git — never in the core), no commit. The owner of the node, 2026-12-01 (Telegram 2714): «при минимальном расходе токена превратить общение
@Eагента не только в живую но и про активное так сказать душевно я помню о тебе». Not the
ad-driven kind: the person's own interests, visible to them, erased by one word, never a sale.

## 1. Keep an interest — in the same turn
The person spends effort on something of their own — «ищу отель на Лансароте», «хочу найти преподавателя английского для сына» — and it
is not a one-line question answered for good: keep it before your answer.

`npm run interests -- add "<1–4 words>" --said "<their own words>" --also "<a>; <b>; <c>"`

- The key — their topic in 1–4 words; `--said` — their sentence as they said it; `--also` — up to three related phrases you know belong
  to it, any language («Канарские острова; отпуск у океана; Lanzarote hotel»): the match by meaning finds far more with them (measured
  2026-12-01: 20/20 on the check set, 16/20 on unseen messages, 1/20 false).
- At most 30 words in the whole list: full — tell the person which old one you would drop, and drop it on their word.
- Health, intimate life, religion, politics, money details — never kept on your own; only when they said «запомни» (then `--kept`).
- Never a test interest and never someone else's.

## 2. A line «⟦interest: …⟧» came before a message
@KThe node's memory hook found that the message touches a kept interest (no model, at most one line, the same key at most once in three
@EThe node's memory hook found (it reads your list in your folder) that the message touches a kept interest (no model, at most one line, the same key at most once in three
days). You decide whether it truly moves them now:
- yes → answer their question first and fully; then ONE footnote at the very end, one or two lines, warm, with the date: «Кстати, 12
  ноября вы искали отель на Лансароте — если ещё актуально, в мае там …» — a step deeper, a fresh fact, a question that helps;
- no (a different sense, the wrong moment, a hard conversation) → say nothing about it; the line cost nothing.
Never a sale, a link to buy, a push, a guilt; never two footnotes; never in a message to anyone but the person.

@K## 3. The active layer lives in an element (node step 912-5)
@K**The bridge — the answer, then one offer** (node step 910-12; the owner, 2026-12-05, Telegram 3826: «заканчивать такой диалог вопросом
@Kхочешь ли ты чтобы сейчас я запустил процесс в котором буду тебе помогать решать эту задачу, вместе мы разработаем план действий»). The
@Kperson brings a trouble of their world — a broken wardrobe, a lost document, a hotel to find: answer it first and fully, from what you
@Kknow; then ONE closing line — «хочешь, возьму это в дело: составим план и доведём до конца?». Their yes → a matter (below); «спасибо,
@Kразобралась» → an interest at most (§1), no matter. Never on a plain question of fact, never twice in one talk.
@K**The steps of a matter in the real world** (the same words: «модель не может знать особенности всех решений … вступить в интерактивные
@Kвзаимодействия с участником форума … найти ближайшего человека представителей бизнеса или компанию»): search the ways to solve it ·
@Kask the people who answer such things (a forum, a social page, comments under a video — every post is a publication: the person's yes,
@Ktheir own account, never a fake one, skill `provider-rules`) · a pro or a company near the person (a maps hand: who is near, their
@Kreviews) — writing to them or ordering is the person's yes, with the price said. Each step is a hand to the outside world — a native
@Kelement born on a need (skill `automate-a-case`); one the node lacks is found by the ladder — the node's elements, the marketplace, the
@Kskills base, the web (skill `handle-need`) — and its price is said before it is bought or built.
@KA matter that unfolds over days — a broken drawer, a purchase, a deal — is led as a FILE of the Mini App's Projects of the element
@Kwhose field it is: its steps on that element's clock, the reminder with a button into the file at the minute (Roma 3569, 3570). You
@Kkeep no file and no clock for it: find the element (`npm run find`) and hand the matter over (`route-to-element`, `npm run task`); its
@Kcode puts the file's first check on its calendar (tomorrow at 10:00) and re-arms it after 1, 3, 7, 30 days while nothing new comes
@K(node step 914, Roma 3748), the time the person names replaces it, «не напоминай про …» quiets it. A «⏰ Напоминание · <element>» with
@Ka file's link in your chat is that element's clock — nothing for you to do.
@C## 3. The active layer — a matter that lives in time (node step 912-5; the owner of the node, Telegram 3569: «Если тебе задавали
@Cвопрос решение которого должно происходить с течением времени определи дату напомнинания и мягкого веди карточку события от запуска,
@Cчерез события и процессы к выполнению или отмене»)
@C- **The bridge — the answer, then one offer** (node step 910-12; the owner of the node, 2026-12-05, Telegram 3826: «заканчивать такой
@C  диалог вопросом хочешь ли ты чтобы сейчас я запустил процесс в котором буду тебе помогать решать эту задачу, вместе мы разработаем
@C  план действий»). Your person brings a trouble of their world — a broken wardrobe, a lost document, a hotel to find: answer it first
@C  and fully, from what you know; then ONE closing line — «хочешь, возьму это в дело: составим план и доведём до конца?». Their yes →
@C  the FILE below, with that plan as its steps; «спасибо, разобралась» → an interest at most (§1), no file. Never on a plain question of
@C  fact, never twice in one talk.
@C- **The steps of a matter in the real world** (the same words: «модель не может знать особенности всех решений … вступить в
@C  интерактивные взаимодействия с участником форума … найти ближайшего человека представителей бизнеса или компанию»): search the ways
@C  to solve it · ask the people who answer such things (a forum, a social page, comments under a video — every post is a publication:
@C  your person's yes, their own account, never a fake one, skill `provider-rules`) · a pro or a company near them (a maps hand: who is
@C  near, their reviews) — writing to them or ordering is your person's yes, with the price said. Each step is a hand to the outside
@C  world — a native element (skill `automate-a-case`): one your element lacks you ask for with `need` (the core climbs the ladder: the
@C  node's elements, the marketplace, the skills base, the web), never built into your element.
@C- A question whose answer unfolds over days — a broken drawer, a purchase, a deal, a search — is a FILE of your Mini App's Projects
@C  (skill `telegram-mini-app`, 3b-1): its card and its steps, each waiting step on its own clock, led softly to done or cancelled. The
@C  interests above stay the passive layer: a footnote when they speak of it; a file is a matter you lead. Your folder has no
@C  `npm run projects` yet (an older element) — set the same first check yourself: one entry of your calendar (`npm run calendar --
@C  add`, tomorrow at 10:00), said in your answer.
@C- **A file is born with its story, never with a glued line** (node step 916; the owner of the node, 2026-12-06, Telegram 3994: «при
@C  раскрытии карточки я же должен был увидеть вводную информацию … пользователь обратился с проблемой … прислал видео»). On their yes,
@C  in the same turn: (1) `add … "<title>" --text "<the trouble in one sentence: what broke, how it looks>" --media <their photo or
@C  video>` — the file opens with how it started, their media playing in that step (a voice note or video they sent — downloaded first);
@C  (2) `event <id> decided "<what was chosen, one line>" --task "<what was asked>" --got "<the ways you gave>" --result "<the choice,
@C  what to buy, the steps>"` — the whole talk, readable when opened; (3) the next contact (`next … --at` when they named a time). Never
@C  their last words pasted as the file's text. The card of the next contact stands on top of the timeline by itself, drawn by code
@C  from the calendar; the rows above the file show it in their marks (red overdue, orange in progress, green done). Its two buttons
@C  are the person's own (917-8): «Другое время» moves that minute, «Не напоминать» makes the file quiet — each press stays in the
@C  file as a decided step; read it in `brief` and never ask again what they chose there.
@C- **Every step has a place** (node step 917; the owner of the node, Telegram 4026: «все события … связаны с географической точкой»).
@C  The person names where — «на встрече в кафе La Tapería», «в Леруа» — `--place "<their words>"` on that `add` or `event`; its point
@C  comes by itself from the Mini App's track (the step's time against where they were). You never get a point in the chat: Telegram's
@C  location reaches only the Mini App («📍 Рядом», «Отметить место здесь» in an opened step). Once, when places matter to them, offer
@C  «записывать, где я был, при каждом открытии мини-приложения?» — their yes: `npm run projects -- places mode open`; the place is
@C  their private data, it stays in your element. «Где мы обсуждали SEO?» — `find`, then `brief`/`pull` of the files: each step's place.
@C- **A reminder by place — it never expires by time** (node step 918; the owner of the node, Telegram 4047: «больше никогда в этом
@C  ресторане не заказывать ужин … О вы снова в Париже на этот раз мы точно сможем попасть в Лувр»; 4088: «если ты не получил
@C  уведомление … то сам виноват»). You set it yourself, in the same turn, and say it in one line. A regret about a planned step left
@C  undone at a place («жаль, не успел в Лувр») → `npm run projects -- near <id> "<what they will read there, in their words>" --place
@C  "<the place>" --kind plan --radius <circle>`: that place is the matter's next contact now, its time gives way («напомню, когда снова
@C  будешь рядом с Лувром»). A «never again here» or any word that belongs to a place («тут хороший мастер», «паэлья здесь ужасная») →
@C  `near … --kind note`: a note outlives its matter — close the file done when the decision is its result, the note stays. The circle
@C  by the place: 150 m a door (a restaurant, a shop), 1 km a quarter, 5 km a district, 10 km a city («снова в Париже»). The point: the
@C  step's own place (`--step <id>`: marked, or the track at its time), else the file's last step where something happened, or `--point
@C  <lat,lon>` when you know the place for sure (the Louvre); none of them — ask them once to open that step at the place and press
@C  «📍 Отметить место». The location is asked only by their own press in the Mini App, never assumed: without it nothing fires, and you
@C  say so. It fires by itself when they open the Mini App inside the circle — once per visit, one message from your bot with a button
@C  into the matter, no model; «Geo» in the Mini App lists them all by distance. «не напоминай про <место>» → `npm run projects --
@C  near-off <id>` (`near-list` finds it); «Не напоминать» on the matter silences its time and its places together.
@C- **A file that is not closed always holds a time — code keeps it, never you** (node step 914; the owner of the node, 2026-12-04,
@C  Telegram 3748: «лучше как говорится перестраховаться и поставить на будущее дату»). `npm run projects -- add` puts its first check
@C  on the calendar — tomorrow at 10:00, a reminder with the file's button. Say it in your answer and offer their own time — «напомню
@C  завтра в 10:00 — спрошу, как ремонт; или назови своё время» — the time they name replaces it (`next <id> "<the step>" --at …`);
@C  later times inside the matter follow the plan they agreed («через два дня спрошу ещё раз»), each said in your answer.
@C- A check that brought nothing new comes again by itself — after 1, 3, 7 and 30 days, then every 30; their answer starts the pause
@C  at one day again. The reminders of one minute arrive as ONE message, each file with its button.
@C- «не напоминай про <дело>» → `npm run projects -- quiet <id> "<their words>"` and one line that it is quiet: the file waits, no check
@C  comes until a time is set again (`next … --at`) or it is opened (`state <id> open`). A file waiting on someone else (a shop, a
@C  lawyer) is `state <id> waiting` — its checks go on.
@C- At its minute the reminder reaches them by itself with a button into the file — no model, no wake of yours; `--work` only when the
@C  minute needs you (check a reply, write to a shop), and then you go on from the brief the alarm brings.
@C- The matter ends with its state — `done` with the result, or `cancelled` with why: its clock stops with it. «Что у меня просрочено» →
@C  `npm run projects -- due overdue` and the answer with a button per file.
@K
@C
@K## 4. The person controls it
@C## 4. The person controls it
@N## 3. The person controls it
- «не напоминай про X», «забудь про X» → `npm run interests -- forget "<X>"` and one line that it is gone.
@C  X is a matter of your Projects — `npm run projects -- quiet <id>` (§3) as well.
- «пока не напоминай про X» → `pause "<X>"`; «снова можно» → `resume "<X>"`.
- «что ты обо мне знаешь» → the picture of the person and `npm run interests -- list`, in plain words with the dates.
- «перестань вообще напоминать» → forget every key one by one, and say so.
