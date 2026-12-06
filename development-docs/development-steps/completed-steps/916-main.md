# 916 — a living matter: status marks, the next contact on top, a step's photo or video (DONE)

**Roma, Telegram 3994 (2026-12-06, his live test on aifa.dev):** one glued card instead of the story; «всегда должна по идее существовать
карточка с датой или нет?». **3997:** circles with numbers — grey 0, green done, orange active, red overdue. **4004:** the mock «нравится»;
**4007:** variant A, pills on the right; **4008:** «В работу». Released in Fractera 1.3.25 (custom template v0.3.267, `da41856b`).

## What was built
- **Status marks** (workshop `165487a`, lib/projects/marks.mjs + test): overdue = the newest event a `reminder` asked and unanswered, or a
  one-time minute passed; active = open or waiting; done; summed up the tree by code from the calendar; pills on the right of every row
  of Projects (shadcn Badge, tokens), grey 0 when nothing.
- **The next contact on top** (core `2f37b7bf`, tool thread-timeline 1.1.0, taken by the template): an open matter's next contact as
  the timeline's first card in its own look, red with «Спрошу снова» when unanswered; none for a closed or quiet file.
- **A step's media:** `projects add|event --media <path>` into the element's storage (`tg_event_media`), served by the Mini App's locked
  artifact door with byte ranges.
- **The law:** the shared skill `proactivity` @C and the element law line — a file is born with its story (the trouble, the person's
  media, the decided step), never a glued line.
- **The look** of the approved mock came later, as 917-8 (thread-timeline 1.3.1): 916 had carried only its content.

## Proofs (two planes)
1. marks.test with negative controls; the template's whole prebuild RC=0, the core guards green.
2. Eyes on the stand; then live on dqtfc «Рома 2» after the release (2026-12-06 12:50, Telegram 4091–4094): the test matter's video
   plays (readyState 4, media 200 video/mp4 28 524 B; a bogus id refused), the marks on the rows.
**Surfaces seen:** logs/eyes/916-home.png logs/eyes/916-drawer.png logs/eyes/916-late.png logs/eyes/916-life.png logs/eyes/916-reno.png logs/eyes/918-proof-file.png — the marks on Projects, the drawer, the late card with «Спрошу снова», two matters; the live video on dqtfc.

**Mistakes.** The approved mock's look was not carried (Roma 4056: «ты как будто мне присылаешь скриншоты из Старых навыков») — closed by
917-8; a mock is approved for its look AND its content. **Evolution of skills:** `proactivity` §3, the element law line.
**Parts born here:** none new (the tool's version grew).
