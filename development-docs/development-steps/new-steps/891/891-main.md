# 891 — proactive care: the agent remembers what the person cares about (Roma, 2026-12-01; PLAN — waits his «да»)

**Roma 2714 (16:28), verbatim:** «Про активные ценности. Есть конкурирующие продукт инстинкт от WhatsApp и пользователи замечают у него
интересная вещь когда ты в диалоге проявляешь к чему-либо интерес например девушка рассказывала что искала косметическая процедуру,
отель на соседнем острове, преподаватели английского языка и время от времени агент по каким-то либо триггером сколько возможно
связанным с рекламой время от времени напоминал что-то. Она назвала это про активность. Я вот подумала а что если мы в основной
инструкции выделим некоторую область ограниченного размера например до 30 слов куда как теги будем складывать вещи вызывающие
максимально интерес пользователя. Далее в процессе работы если когда-либо что-то пересекалась с этими ключами мы активируем навык
которые можем назвать про активность … при построении ответа если он пересекается с этими словами немножко углублять тему ключи:
возможно вам интересно что и делать небольшой блок – сноску. Возможно нужен навык в котором пользователи будет пояснения как именно
связан этот проактивный тег и что в связи с ним ожидает пользователь? … при минимальном расходе токена превратить общение агента не
только в живую но и про активное так сказать душевно я помню о тебе важно не только даты записанные в крон но и что-то ещё понимаешь?»
**2721 (16:41):** «Всё давай сделай это давай оживим нормальную работу агента элемента чтобы у него и глубинная память была
автоматически и проактивность и душа, и история его взаимодействия чтобы он никогда не начинал … без письма самому себе … возможно мы
как раз этим разделением и нарушили базовое правило одной истины …» → my answer 2722 (the voice is the broken single truth; do not merge
the sessions; the deep memory not on every message). **2719:** max effort for this plan: «более глубоко а смысл плюсы и минусы этого решения и написал план».
My retelling (2715) — he has not confirmed it yet.

## The meaning
The soul says «care for the person» and the prism «his effectiveness»; today an agent remembers dates (Cron) and facts it was told to
keep, never what the person cares about. Instagram's proactivity serves ads; ours serves the person: his own interests, visible to him,
erased by one word, never a sale. It also gives «friend first» (890) something real to say.

## What exists and is reused (read 2026-12-01)
- `lib/agent-kit/memory/recall.cjs` — before every message, BY MEANING (vectors of the node's `embeddings`, MIN_SCORE 0.4 calibrated:
  expected 0.451–0.692, unrelated ≤0.348), no model, 0.12–0.19 s; up to three diary lines. The message is embedded once — the same vector
  can be compared with the interests at no extra call.
- The person's picture (skill `know-the-architect`; elements `know-the-owner`): native memory files, ≤15 facts, «что ты обо мне знаешь»,
  «забудь», `npm run memory -- off|on|forget`.
- `lib/agent-kit/modes.cjs` `memoryHooks`: the background worker `<id>--work` (clocks, the main agent's `task --work`, a2a orders) gets
  no memory hooks — no diary, no brief, no associations (595-6). **Corrected 2026-12-01 (my 2720 was wrong):** the person's conversation
  with an element runs in its main session (key = the id) with the whole base memory — zkya7's talk with Roma is 22 rows of the diary;
  «Рабочий процесс» there was only a label. The seam is the worker: what it did never reaches the main session's memory.
- The voice (Roma 2721, «одна истина»): the main agent's CLAUDE.md §1 «How you speak» (the soul's voice, feelings with emoji, show you
  remember the person) has NO counterpart in the element instruction (317 lines, `lib/instructions/element/element-instruction.src.md`),
  and its working-process line says «the answer is short». One soul, two voices.

## Pros and cons (with what answers each con)
| + | − and its answer |
|---|---|
| warmth with substance: «вы искали отель на острове — …» | **noise**: search by meaning always finds a nearest neighbour (ANTI-PATTERNS) → its own threshold measured on a check set of paraphrases and unrelated messages, never tuned on the proof set; one footnote per answer; a cooldown per interest (3 days) |
| real value: an unfinished intent comes back | **creepiness, sensitive data** (a cosmetic procedure is health) → only the person's own words; health, intimate life, religion, politics, money details — never kept without «запомни»; the list is shown in «что ты обо мне знаешь»; «не напоминай про X» erases |
| zero tokens when nothing matches; ~20 tokens of a line on a match | **who notices an interest**: a model in its turn is unreliable (the WHEN problem of 890) → a narrow rule (the person spends effort: «ищу / хочу / планирую / сравни / найди») and one command in the same turn; v2 — model-free candidates from topics he returned to on two days |
| transparent and controllable, unlike ad-driven proactivity | **Roma's «30 words in the main instruction»**: an instruction is paid in every turn of every session, the system part is sealed and cannot hold one person's data, and the model would have to notice matches itself → the keys live in the person's data, the hook does the matching, the skill is read only on a match |
| reuses existing parts, no new element, no new resident process | **push reminders at times** (Instagram's way): a timer nobody ordered breaks §6 and each push wakes a model → v1 only inside a conversation; a timed reminder stays «напомни мне …» (exists) |
| per person, per element (an app of its own — its own owner) | **integrator nodes**: interests are of one person, never shown to another; the scope of the recall hook already isolates elements (548-6) |

## Substeps (one result each)
| # | Result | Where |
|---|---|---|
| 891-1 | one voice and one memory: «How you speak» moves into the soul's shared part (compact, sealed again; the element's «the answer is short» → «short and alive»); the `--work` worker writes the diary under its element (Stop/SessionEnd), so the main session's brief and associations see its jobs | core: `soul.md`, `modes.cjs`, the element instruction source |
| 891-2 | the interests: `npm run interests -- add "<2–4 words>" --said "<his words>" \| list \| forget <key> \| pause <key>`, per agent's person, ≤30 words in all, `data/` outside git; «что ты обо мне знаешь» shows them | core (+ the element's copy of the command) |
| 891-3 | the match: the message's vector against the keys, its own measured threshold, cooldown 3 days, at most one line «⟦интерес: <key> — вы говорили <date>⟧» | core: `recall.cjs` |
| 891-4 | the skill «проактивность» — one text for the main agent and the elements: when to write an interest, how a footnote sounds (one warm line at the end, the date, a step deeper, never a sale), how it stops | core skill + custom/native templates |
| 891-5 | one release with 890 (template + core), proven on «Рома» (zkya7) | Roma's run |

## Proofs named in advance
891-1: a `task --work` job of zkya7 → its rows in the diary under zkya7, and the next main session's brief names it; negative — before
the change the same job leaves no row. The voice: zkya7 answers a plain question warm and short with a feeling (Roma's eyes), the
soul's seal and `check:instruction` green. 891-2: a unit — add/list/forget/pause, the 30-word cap, sensitive words refused without «запомни». 891-3: a check set
(20 paraphrases of 5 interests, 20 unrelated messages) — the threshold from its gap; the proof on a second set: hits ≥ 18/20, false ≤ 1/20;
the cooldown by a clock in the unit. 891-5: live on zkya7 — «ищу отель на Лансароте» → the interest; an unrelated message → nothing; «есть
идеи на выходные?» → the footnote; «не напоминай про отели» → gone.

## Not in it
Push reminders at times; reading the person's other apps; model-free mining of interests (v2); the deep memory element (heavy, off by
default) — interests may be mirrored there later.
