# 863 — a session stopped by the subscription limit says so in its Telegram, once

State: QUEUED 2026-11-27 11:1x UTC, after 862-6's template release (routed C: another capability — the agents' lifecycle, not the marketplace).
Intake: `pre-steps/2026-11-27-silent-limit.md` (fractera.ai's main agent, Telegram 1524). Roma there, 11:04 UTC (Telegram 476 of that
node): «Что за фигня почему я тебе уже через Telegram отправил три сообщения но пока я не разбудил тебя через терминал компьютера ты не
проснулся нас раньше не было таких дефектов».

## What is wanted (from the intake, to verify in code before the plan is final)

1. On `StopFailure rate_limit` of any session with a bot: one model-free line from the node in that bot (a 639 service line that stays):
   «⏸ <агент> упёрся в лимит подписки до <время сброса>. Сообщения дождутся. Продолжить сейчас — войти другой подпиской: <ссылка>». Once
   per stop.
2. A message arriving while the session is stopped by a limit gets a reaction (⏸ or 👀) — seen, not lost.
3. The 686-5 resume at the reset checked for the main agent `build`: the stop of 10:27:20Z on fractera.ai left no clock entry.

## Proof (planned)

A test session forced into `StopFailure rate_limit` → one line with the reset time; a second message → a reaction, no second line
(negative); after `/login` or the reset the queued messages run in order.

## Widened 2026-11-27 13:3x UTC — the person always sees that the work is alive, for EVERY agent (Roma 1582)

Roma, Telegram 1582: «такая проблема … существует не только у агента оркестратор а, в равной степени может существовать у любого элемента
потому что у нас любой элемент в любую сторону может отправлять такие запросы верно?» — yes. Intake `pre-steps/2026-11-27-waiting-sign-of-life.md`
(fractera.ai, Roma's complaint 515: «последнее сообщение в чате должно быть с иконкой часики … через 15 минут ты повторяешь …»).

**Where it lives:** every hand-off between agents already passes one place — the core's doors: `task` (core → element), `need`,
`ask-core`, `tell-core` (element → core), the a2a relay (element ↔ element through the orchestrator). The node knows who waits for whom
there, with no model. So the line is written by the node into the WAITING agent's own bot, whoever it is — the main agent's or any
element's — never by a model:
1. «⏰ HH:MM — передал задание <имя по меню>. Жду, когда закончит» — at the hand-off, the last message of that chat (639 cleans it when the
   result comes).
2. Every 15 minutes while it runs — the same line with the new time and «ещё работает».
3. The callee's session ended with no result (a limit — this step's first part, a killed session, a «done» without `reply-core`) →
   «⏰ <имя> остановился: лимит до HH:MM / сессия оборвалась», and the waiting agent is woken with the cause. Read from `reply-core` and
   `where` — on a server the core cannot read an element's new session journal (fe-<id> 640, EACCES — the wall, step 811).
4. Dots or animation: only after checking the Telegram Bot API documentation (sendChatAction lasts seconds; edits have rate limits) —
   a static ⏰ unless an honest cheap way exists.
**Proof:** a 20-minute task core → element and one element → core: the ⏰ line at once, its repeat at 15 minutes, the result at the end
with the waiting lines gone; an element stopped by a limit → «остановился: лимит» within 15 minutes; zero model calls (the ledger).

## Widened 2026-11-29 10:50 UTC — an unpaid subscription is said too: a line in the bot and a YELLOW strip (Roma 2026)

Roma, Telegram 2026, verbatim: «элемент работал на подписке у которой не сработало автоматическая продление в итоге точно также в
терминале я вижу уведомления и свое сообщение но бот не получает никакого уведомления. А между тем у нас есть красная плашка которая
уже уведомляет о прерывании и подписки очевидно нужно сделать жёлтую плашку которая будет говорить о необходимости сделать оплату».
His photo (the store's terminal on fractera.ai): «Claude Code can't use your Claude subscription, usually because a payment is past due ·
Pay or renew at https://claude.ai/settings/billing (if you just paid, try again shortly), or use an Anthropic API key instead». There
`/login` → «Login successful», his next «Привет» came through and was answered (11:47 AM on that screen).

- **Read in the code:** `pulse.cjs` records every `turn-error` with its type and acts only on `rate_limit`; nothing tells the person.
  **The documentation** (code.claude.com/docs/en/hooks, read 2026-11-29): `StopFailure.error` is also `billing_error`, `account_on_hold`,
  `authentication_failed`, `oauth_org_not_allowed` …; `last_assistant_message` is the text shown. WHICH type this stop gave, and whether
  the hook ran at all, is NOT known: the store's pulse.json on fractera.ai must be read before any code (asked in step 872's text).
- **Wanted:** (1) one model-free line in that agent's OWN bot, once per stop (no bot: the main bot): its subscription waits for a payment,
  messages wait, where to pay, where to sign in with another account; (2) a yellow strip in the panel naming the agent, gone after the
  first turn that ends well; (3) the red strip he speaks of is NOT found yet (a search for «подписк» in the panel and the agent pages):
  its place comes from his snapshot, the yellow one is built beside it. Never offer an API key (the node's law), whatever the text says.
- **Proof:** a fed `StopFailure` of the measured type → one line and the strip; the same again → no second line; `server_error` → neither;
  a good turn → the strip is gone. The same on a walled element of a server.

**MEASURED on fractera.ai (its report, 2026-11-29 ~11:05 UTC; a report, not seen by me):** both stops gave `error: oauth_org_not_allowed`,
not `billing_error`. Main agent: 7 `turn-error` from 10:30:52 to 10:39:52; Roma's messages 695–700 each reached a turn in ~0.1 s and it
ended 2–3 s later; `/login` at 10:53:05, the next message was answered by the same bot process. The store (lidt5): 10:41:07,
`details` empty, the sentence is in `last`. So the hook runs, and his «silent main bot» was THIS step. The refusal's own cause is not
proven («usually»). The line is sent for every account error (`oauth_org_not_allowed`, `billing_error`, `account_on_hold`,
`authentication_failed`), says what `last` says, offers the payment page AND the sign-in page, then «снова работает» once. It never
claims that the payment is the cause.

## 863-1 — the line in the bot: DONE in code (caa06175, the fork only), 2026-11-29, by Roma's word 2053

Roma, 2053 (11:19 UTC), verbatim: «Начинай делать сначала исправишь уведомления в Telegram бот для нативного стартового шаблона, кастомного
старого шаблона и для ядра. Потом переключаемся на exa».

- **One place for all three:** the pulse hook is put by the core into every session (on a walled server it runs through the relay), so
  `lib/agent-kit/stop-line.cjs` serves the main agent, the native and the custom elements. Neither template has code of its own here.
- **What it does:** an account stop (`oauth_org_not_allowed`, `billing_error`, `account_on_hold`, `authentication_failed`) or a used-up
  limit → one line in that agent's own bot (no bot: the main one), once per outage (again after 24 hours); then «answers again» once.
  Fixed words only: the payment page, the agent's page «Подписка Claude Code», Claude's reset time. A line nobody got is tried again.
- **Changed from the plan:** no «sign in with another subscription» at a limit (it would be a way around the provider's limits), no API
  key; it does not say «messages wait»: each one was spent on a refused turn, so the person writes again.
- **Proofs.** 1) `scripts/stop-line.test.mjs` (in the prebuild), 13 passed, two of them through the REAL `pulse.cjs` with JSON on stdin in
  a copy of the core, the network replaced: three agents, three bots. 2) The whole prebuild RC=0; `element-wall.test.mjs` 66 passed.
  Negative: 11 of 11 rules broken on purpose turned the test red; `server_error` and the like stay silent.
- **Not proven:** a real refusal with a real bot; a walled element on a live server. **Delivery:** hooks are read from the disk, so this
  Mac has it with no build (the next session event runs it). Servers get it with Fractera's next release and their update.
- **Mistake:** the first reset pattern lost the time zone and let any words after «resets» into the chat; the test found the first,
  reading it the second.
- **Left in 863:** the yellow strip (needs the red one's snapshot), the reaction to a message during a stop, the resume of `build` (intake
  point 3), the sign of life (1582). **Parts born here:** none (no interface).
