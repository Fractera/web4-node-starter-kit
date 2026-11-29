# 872 — the main bot of a node is silent while its terminal answers

State: RECORDED 2026-11-29 10:50 UTC; the cause is not known. No code before the main agent of fractera.ai has measured it there.

**Roma, Telegram 2026, verbatim:** «Первая проблема связана с его основным ботом в терминале он отвечает но через бота никаких движений.
Чтобы я не писал ответ не приходит. В терминале эти сообщения не видны. Зафиксируй себе эту проблему потому что после того как бот
локализует их внутри серверов Terra нужно будет пофиксить это решение на ядре для всех элементов.»

**What it means already:** his messages do not reach the session, so `outbox/for-fractera-ai-exa-page-status.md`, which he forwarded
(2020), most likely never arrived: its questions go through the terminal. Not the same as 863 (there the messages waited in the session).
**To measure there (read-only, before any restart):** is the process of `bot.pid` alive and whose child is it; how many processes poll
that bot; the bot's pending updates (no token printed, never `getUpdates`: it takes the messages); does the session run with the
channel; the last lines about the channel in the core's log; `pulse.json`; when it last worked and what happened after.
**Then, here, for the main agent and every element:** the measured cause fixed in the core, and the node notices a deaf channel by
itself. `bot.pid` alive is already the check of `hears()` (progress.cjs) and is not enough if that process lives while it is deaf.
The plan is written after the measurement, with Roma's yes before code. **Proof:** the cause reproduced on a test bot → the node recovers
or says so; a healthy channel stays untouched (negative).

## Corrected 2026-11-29 ~11:15 UTC by the measurement of fractera.ai

- **The main bot was never deaf:** the messages reached the session and Claude refused the account: that is step 863. My line «his
  messages do not reach the session» above was a guess told as a fact.
- **What is left here is z8asv** (the TEST element, walled): nothing from Telegram since the 04:46 local restart although its channel
  server runs (pid 1751368, started 04:46:32); a line typed in its terminal woke it at 10:37:31 UTC; its pulse has no errors. Cause unknown,
  not restarted, its channel logs not read. It is measured there first; no code before that.
