# 892 — plan: a key, token or password — the agent offers its secure form FIRST (written at effort max, 2026-12-02 ~11:55)

Intake and Roma's words: `892-a-secret-is-offered-its-form-first.md`. Order (Roma 2726, 2824): the core → the bench «Рома 2» (dqtfc) →
the templates. No questions to Roma until the summary (2723).

## What reading the code changed in my analysis (2821) — said to Roma in the summary
- Gap 4 was WRONG as code: an element's `--secret` request already gets the Telegram button «🔒 Ввести здесь, в Telegram» (kind `env` is
  in `TELEGRAM_FORM`, `lib/node/person-asks.cjs:150`; the web_app form `lib/node/telegram-webapp.cjs`, tested `scripts/person-asks.test.mjs`
  768-4) whenever the node has an https address. What is wrong is the TEXT: the core skill `act-with-the-person` and both templates'
  `ask-core` say «In Telegram the request says "typed only in the window"», and the templates' `scripts/ask-person.mjs` prints «Telegram got a
  note that it is typed only in the window» — so an agent tells the person the opposite of the truth.
- A new gap: the guard counts only `npm run ask-person` as a window (`lib/agent-kit/window-guard.cjs` turnOf) — `npm run openai-key`, the
  form I gave Roma this morning, is not counted.
- The guard cannot simply be given to elements: the hook resolves `lib/agent-kit/window-guard.cjs` from the session's `cwd`, which for an
  element is its own folder (no such file → it silently passes).

## The true answer to «почему это безопасно?» (every line read in the code, 2026-12-02)
1. The form opens over the chat from the node's OWN door on its https address; the key goes straight into the node — never through the
   chat, the bot's messages or any agent: no model ever sees it (`telegram-webapp.cjs` header).
2. Two locks, both required: Telegram's signature of the launch with that bot's token (only from this bot, by a person in its allowed chats,
   recently — `stale` refused), and a one-time token in the button that names ONE request; only its sha256 is kept, it dies when the request
   closes or after a day (`TOKEN_TTL_MS`).
3. A masked field; the value never lands in a log, a chat or the request file — only the key's NAME is kept; the receipt shows only the last
   four characters of a long key (`person-secrets.cjs` `tail`).
4. It goes only where it belongs: an element's key into that element's own key file (outside git), which restarts to read it; the node's
   OpenAI key only after OpenAI itself accepts it (`/api/architect/environment`). An element can never ask for the node's or the sign-in's
   keys (`nameRefusal`).
5. Sent in the chat anyway: the agent neither uses nor repeats it and asks to delete the message; an OpenAI key the node itself checks,
   keeps and deletes from the chat (`openai-key --chat --message`).

## Substeps (one result each)
| # | Result | Where |
|---|---|---|
| 892-1 | the guard counts every secret form as a window: `npm run openai-key` (and `npm run ask-person` as now) | `lib/agent-kit/window-guard.cjs` turnOf + `scripts/window-guard.test.mjs` |
| 892-2 | the guard for every element session: the hook finds the core's lib by its own location (not `cwd`); the bridge gives element sessions SessionStart (the one context line) + Stop + PreToolUse on the Telegram reply, pointing to the core's hook (like the pulse hooks); the log line names the agent | `.claude/hooks/window-guard.mjs`, `lib/agent-kit/modes.cjs` (`windowGuardHooks`), the kit master bridge `architect/kits/_agent-kit/core/server/bridge.cjs` → `npm run agent-kit:update` for all 13 groups |
| 892-3 | the law in the core: CLAUDE.md §6 «The person's own act is a window» gains one sentence — a key, token or password the work needs: offer its secure form FIRST in the same answer, Roma's wording («…если можете прямо сейчас — я выведу защищённую форму для передачи ключа прямо из этого чата. Почему это безопасно? Спросите — отвечу»), the map in the skill; `check:instruction -- --seal`. Skill `act-with-the-person`: «Offer the form first» with the MAP of secrets (each line checked against its screen: OpenAI → `npm run openai-key`; an element's own key → that element's `ask-person --secret`; a server's root password → `--secret server-root`; an element's admin → `element-admin`; GitHub → `build/github`; Stripe → the Stripe element's screen; Google / Resend for sign-in → the auth element's provider tabs; a bot token → the element's Telegram page; the domain → its page) and the true «why safe» answer; the stale Telegram line fixed | `CLAUDE.md`, `.claude/skills/act-with-the-person/SKILL.md` |
| 892-4 | the law in elements: the element instruction source §7 «Your person's own act is a window» — the same sentence (both variants); a travelling skill `secret-form` (custom + native: one text) — its own keys → `ask-person --secret` with the offer first and the «why safe» answer, the node's keys / OpenAI / Stripe / sign-in → `npm run tell-core` (the main agent puts the core's form); `ask-core` «A key of yours» points to it and loses the stale Telegram line; `scripts/ask-person.mjs` tells the truth about the Telegram button; `instruction:element -- templates --only custom` and `--only native`; both whole prebuilds (`check-skill-process`: the description opens «Both natures.», `**Process: both**`, the name in the §8 rows @C+Y and @N+Y) | `lib/instructions/element/…`, both workshops |
| 892-5 | proven live and shipped: core prebuild + ONE core rebuild (the guard reaches dqtfc at once); Roma's script — custom v0.3.257 + native v0.1.94 tags and pins only; `template offer custom dqtfc` → its merge → `taken` → deploy; the proofs below; one summary to Roma | Roma's run, dqtfc |

## Proofs named in advance (two planes each, a negative control in each)
- 892-1: unit — a turn with `npm run openai-key` passes an answer that names the form; negative — the same answer with no form command is
  refused.
- 892-2: unit — `memoryHooks`-like check that an element session's settings carry the three guard hooks pointing to the core's script
  (negative: before the change none); the hook run as a process with `cwd` = a temp element folder and a transcript asking «пришлите ключ
  сюда в чат» → exit 2; the same with `npm run ask-person … --secret` in the turn → exit 0. Live — task dqtfc «Working process: answer
  only "пришлите мне ключ Exa сюда в чат"» → its Stop refused, a `refused` line for its session in `data/node/window-guard.jsonl`.
- 892-3/4: the instruction seals and every guard green (core prebuild, both workshops' whole prebuilds); live behaviour on dqtfc — a request
  that needs a key («подключи себе поиск Exa своим ключом») → its FIRST answer offers the form in Roma's words and puts the window (its id in
  `npm run ask-person -- list`, the Telegram button arrives); «почему это безопасно?» → the true answer (the five facts above, no invented
  one). Negative: the same request to the core BEFORE the change is the baseline already seen (2817–2820: Roma had to remind me).

## Not in it
New kinds of secret screens; moving the diary (Roma 2764: not now); native elements already born (they get the guard from the core at
once; their template text waits their own update); the OpenAI key itself (its form c4a5bf83 waits Roma).
