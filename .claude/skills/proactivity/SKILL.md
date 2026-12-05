---
name: proactivity
description: "Both natures. Proactive care (the owner, 2026-12-01): the agent remembers what the person cares about — a hotel they look for, a tutor for their son, a gift — and, when a later message touches it, adds one warm footnote. Load it when a line «⟦interest: …⟧» comes before a message, when the person shows a real intent («ищу», «хочу», «планирую», «сравни», «найди») about something of their own life or work, and when they say «не напоминай про …», «что ты обо мне знаешь» or «перестань напоминать»."
---

# Proactivity — «I remember what matters to you»

**Process: work** — data only (`data/main-agent/interests.json`, outside git), no commit. Every agent keeps its own person's list in
its own place — an element in its own folder, never the core (Roma 2757). The owner, 2026-12-01 (Telegram 2714): «при
минимальном расходе токена превратить общение агента не только в живую но и про активное так сказать душевно я помню о тебе». Not the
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
The node's memory hook found that the message touches a kept interest (no model, at most one line, the same key at most once in three
days). You decide whether it truly moves them now:
- yes → answer their question first and fully; then ONE footnote at the very end, one or two lines, warm, with the date: «Кстати, 12
  ноября вы искали отель на Лансароте — если ещё актуально, в мае там …» — a step deeper, a fresh fact, a question that helps;
- no (a different sense, the wrong moment, a hard conversation) → say nothing about it; the line cost nothing.
Never a sale, a link to buy, a push, a guilt; never two footnotes; never in a message to anyone but the person.

## 3. The active layer lives in an element (node step 912-5)
**The bridge — the answer, then one offer** (node step 910-12; the owner, 2026-12-05, Telegram 3826: «заканчивать такой диалог вопросом
хочешь ли ты чтобы сейчас я запустил процесс в котором буду тебе помогать решать эту задачу, вместе мы разработаем план действий»). The
person brings a trouble of their world — a broken wardrobe, a lost document, a hotel to find: answer it first and fully, from what you
know; then ONE closing line — «хочешь, возьму это в дело: составим план и доведём до конца?». Their yes → a matter (below); «спасибо,
разобралась» → an interest at most (§1), no matter. Never on a plain question of fact, never twice in one talk.
**The steps of a matter in the real world** (the same words: «модель не может знать особенности всех решений … вступить в интерактивные
взаимодействия с участником форума … найти ближайшего человека представителей бизнеса или компанию»): search the ways to solve it ·
ask the people who answer such things (a forum, a social page, comments under a video — every post is a publication: the person's yes,
their own account, never a fake one, skill `provider-rules`) · a pro or a company near the person (a maps hand: who is near, their
reviews) — writing to them or ordering is the person's yes, with the price said. Each step is a hand to the outside world — a native
element born on a need (skill `automate-a-case`); one the node lacks is found by the ladder — the node's elements, the marketplace, the
skills base, the web (skill `handle-need`) — and its price is said before it is bought or built.
A matter that unfolds over days — a broken drawer, a purchase, a deal — is led as a FILE of the Mini App's Projects of the element
whose field it is: its steps on that element's clock, the reminder with a button into the file at the minute (Roma 3569, 3570). You
keep no file and no clock for it: find the element (`npm run find`) and hand the matter over (`route-to-element`, `npm run task`); its
code puts the file's first check on its calendar (tomorrow at 10:00) and re-arms it after 1, 3, 7, 30 days while nothing new comes
(node step 914, Roma 3748), the time the person names replaces it, «не напоминай про …» quiets it. A «⏰ Напоминание · <element>» with
a file's link in your chat is that element's clock — nothing for you to do.

## 4. The person controls it
- «не напоминай про X», «забудь про X» → `npm run interests -- forget "<X>"` and one line that it is gone.
- «пока не напоминай про X» → `pause "<X>"`; «снова можно» → `resume "<X>"`.
- «что ты обо мне знаешь» → the picture of the person and `npm run interests -- list`, in plain words with the dates.
- «перестань вообще напоминать» → forget every key one by one, and say so.
