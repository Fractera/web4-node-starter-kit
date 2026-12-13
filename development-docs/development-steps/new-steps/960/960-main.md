# 960 — A turn cut by a lost connection goes on by itself; nobody waits 45 minutes

Asked: fractera.ai's main agent on Roma's order (Telegram 702 there, 2026-12-13 21:07 UTC: «Это плохо, расскажи о этой проблеме строителя пусть он
придумает решение чтобы подобные события не происходили … предложи свое решение»), forwarded here as Telegram 944; intake
`pre-steps/2026-12-13-cut-turn-wakes-nobody.md` (read it whole: the timeline, the code lines, «done means»).

What broke: tiho3 under the server's lead got `StopFailure` `server_error` «Connection lost mid-response» at 20:21:06 and stood 45 min until a person
asked. `stop-line.cjs` treats `server_error` as «passes by itself» (it does not: the turn is over), `pulse.cjs` resumes only `rate_limit`,
supervision waits for a «done» a cut turn never says. Second defect: after `session -- clear` on a walled server the new journal is fe-<id>'s 0600,
`session -- tail|context` die with EACCES (openClaudeFolders runs only at a core build).

## The plan (substeps; agreed with Roma before code)
0. **Primary source first:** Claude Code's hooks page — which `error` values `StopFailure` carries and whether it retried before; one live cut
   here (a session's network dropped for a minute) to see the pulse. Nothing is built on a guess.
1. **turn-cut** — `pulse.cjs` at `turn-error` starts a detached `lib/agent-kit/turn-cut.cjs` (like `report-wake`; no model, no poll):
   `server_error` / `unknown` → the same conversation goes on after 30 s, 2 min, 10 min; `max_output_tokens` → at once, «go on in smaller parts»;
   `invalid_request` / `model_not_found` → never repeated, the main agent woken with the reason; `rate_limit` and the account's errors — as today.
   Before writing: a newer `turn-start`, a `session-end` or a person's Stop in the pulse → nothing. The line names the cut and orders «look at what you
   already did — never do an outward act twice». Three tries an hour per element (its space), cleared by a good `turn-end`; after the third: led by
   the main agent → the main agent woken; its own person → one line in its bot with «Продолжить»; the main agent itself → the architect.
   The main agent's own session (`build`) included.
2. **A task's term** — `npm run task … --within <min>` (default 60): when it passes with no «done» and no report, the node looks once at the pulse and
   the journal and wakes the main agent with what it saw. One question set in advance (as `not-started`), not a poll.
3. **Words** — `stop-line.cjs` comment; `npm run where`: «⛔ ход оборван 45 мин назад, продолжен узлом N раз».
4. **The closed journal** — `session -- tail|context` open the element's Claude folders first when the wall is on (`openClaudeFolders`), and say
   «журнал закрыт ядру» instead of a stack trace.
5. **Proofs** — the intake's «done means»: a cut element turn goes on in 30 s without anyone; the same for `build`; negatives (Stop pressed, closed,
   the person wrote first → nothing; three cuts → no fourth, one line; `rate_limit` as today); `--within 1m` on a killed process → one wake with the
   last sign of life; on a walled server after `session -- clear` tail and context answer (server-wall §6 before the release).
6. **Release** — a core build here (his yes), Fractera 1.3.41, the servers' update; then fractera.ai deletes its crutch `watch.mjs`.
