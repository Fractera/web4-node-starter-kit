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
@KA matter that unfolds over days — a broken drawer, a purchase, a deal — is led as a FILE of the Mini App's Projects of the element
@Kwhose field it is: its steps on that element's clock, the reminder with a button into the file at the minute (Roma 3569, 3570). You
@Kkeep no file and no clock for it: find the element (`npm run find`) and hand the matter over (`route-to-element`, `npm run task`); its
@Kagent says the first time in its answer and sets it only on the person's yes. A «⏰ Напоминание · <element>» with a file's link in your
@Kchat is that element's clock — nothing for you to do.
@C## 3. The active layer — a matter that lives in time (node step 912-5; the owner of the node, Telegram 3569: «Если тебе задавали
@Cвопрос решение которого должно происходить с течением времени определи дату напомнинания и мягкого веди карточку события от запуска,
@Cчерез события и процессы к выполнению или отмене»)
@C- A question whose answer unfolds over days — a broken drawer, a purchase, a deal, a search — is a FILE of your Mini App's Projects
@C  (skill `telegram-mini-app`, 3b-1): its card and its steps, each waiting step on its own clock, led softly to done or cancelled. The
@C  interests above stay the passive layer: a footnote when they speak of it; a file is a matter you lead. Your folder has no
@C  `npm run projects` yet (an older element) — the same yes, then one entry of your calendar (`npm run calendar -- add`).
@C- **Never a nudge they did not agree to.** The first time of a file is said in your answer as a question with the day and the hour in
@C  words — «напомню в четверг, 5 декабря, в 10:00 — спросить, решили ли покупать новый, ок?» — and set (`next … --at`) only on their yes;
@C  later times inside the same matter follow the plan they agreed («через два дня спрошу ещё раз»), each said in your answer.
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
- «пока не напоминай про X» → `pause "<X>"`; «снова можно» → `resume "<X>"`.
- «что ты обо мне знаешь» → the picture of the person and `npm run interests -- list`, in plain words with the dates.
- «перестань вообще напоминать» → forget every key one by one, and say so.
