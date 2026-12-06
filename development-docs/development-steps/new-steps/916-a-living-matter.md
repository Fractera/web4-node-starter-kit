# 916 — a living matter: status marks on every row of Projects, the next contact always on top, the intake card with its video

**Roma, Telegram 3994 (2026-12-06 00:09 UTC, his live test on aifa.dev, element htw6m):** the drawer matter got one card of two lines
(his last two messages glued, «Вы сказали»); expected — a first card of how it started (the problem, his video playable in it), a card of
what was decided (the whole summary when opened), and a third card, different in look, with the planned contact's date and time — «новые
карточки находятся вверху … всегда должна по идее существовать карточка с датой или нет?» (my answer: yes, while the file is open).
**3997:** a section must show it holds an active matter — circles with numbers: grey 0, green done, orange active, red overdue.
**4004:** the timeline mock «нравится»; circles on the left shift the title — no. **4007:** variant A (pills on the right, iOS unread /
Vercel Badge). **4008:** «В работу».

Where: the custom template only (`data/workshop/fractera-custom-item-starter`), released as custom v0.3.267; the core is untouched.

## Substeps
1. **Status marks** — a pure function over files and the calendar: overdue (an open file whose one-time entry passed undone — the rule of
   `agenda overdue`), active (open or waiting, not overdue), done; summed up the tree. The level door gives each row its marks; the
   section and group screens (server shells) get theirs from one island; a row draws pills on the right (shadcn Badge, tokens), grey 0
   when nothing. Proof: unit test with a negative control + eyes on the live screens.
2. **The next contact on top** — the timeline draws the file's `next_entry` (its time from the calendar, its words from `next_step`) as
   its first card, planned, its own look (big date and time); none for a closed or quiet file. By code, never by the agent.
3. **The intake card with media** — `projects add … --media <path>` (and `event … --media`) puts a photo or a video into the element's
   storage; the step shows it (video with controls). Proof: a real video through the command, the card plays it.
4. **The skill** (`proactivity` @C §3 and the element law line): on the person's yes the agent writes three things — how it started
   (`said` with the media and the problem in one sentence), what was decided (`decided` with task/got/result), the plan (`next --at`).
5. Template prebuild, eyes in Telegram width, Roma sees screenshots; release only on his word.
