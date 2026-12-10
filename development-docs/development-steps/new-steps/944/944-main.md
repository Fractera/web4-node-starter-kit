# 944 — A stopped Claude subscription: the bot says why and where, the Mini App shows one screen with one way out

Intake (Roma's words 204, 206, 208 verbatim, the research, the mocks): `944-intake.md`. Mocks: `logs/944-mocks/*.png` (sent 212–222).
Roma 223 (2026-12-10 11:03, verbatim): «В целом правильно я понимаю что теперь ты напишешь полный детальный план и переключишься в работу»
— the mocks accepted «в целом», the plan and the work go on without another stop.

## Reused
`lib/agent-kit/claude-state.cjs` (ok·none·inactive·limit, `stateOf`, `loginOf`), `data/node/limits/*.json` (five-hour and seven-day use with
resets), `claude-cli.cjs` `plan` (`claude auth status` subscriptionType), `lib/agent-kit/stop-line.cjs` (one line per outage + «works»),
`lib/node/tg-app/claude-signin.cjs` (the crimson card, «Войти в Claude», «Сменить аккаунт Claude», the form), `page.cjs` outCard,
`element-page.cjs` (a native's Mini App), `state.ts` `TgOwnAgent` → `/api/node/my-agent` → the custom template's `/tg` home
(`tg-home-agent.client.tsx` ClaudeOut), `lib/node/person-zone.cjs` (the person's wall clock).

## Limits
- Provider rules: switching at a limit stays (Roma 206) with the one-line warning «только свои аккаунты; частые переключения — риск
  блокировки» — the rule and its price named (skill provider-rules); never someone else's account; no API key offered.
- Only our own words go out (stop-line's law): Claude's text is read for the kind and the reset time only.
- A custom element's code is the template's: its Mini App changes only through a custom template release, never by the core.
- No timer: the state is noted where a failure is seen (the pulse), read when a screen opens.

## Substeps
| # | Result | Where |
|---|---|---|
| 944-1 | one answer «why stopped»: kind (5 h / week / inactive / none), reset, login (node / own), plan, who stands together | core |
| 944-2 | the bot's lines M1–M10: by login and by chat (architect / invited), the right button, the reset in the person's words | core |
| 944-3 | the Pult (S6–S8) and a native's Mini App (S3/S4): one screen while the login is stopped | core |
| 944-5 | «все элементы оживут вместе» measured: after the Pult's switch every session on the node's login works on the new account | core |
| 944-4 | the custom element's Mini App: S1, S2, S3, S5 — the core's door gives the stop, the template draws one screen | core + custom template |
| 944-6 | mocks from the real markup at 390 px → Roma → the core build on his press → release 1.3.36 + custom v0.3.287 | core, Fractera |
Order: 1 → 2 → 3 → 5 → 4 → 6.

## My decisions (one line each)
- The Pult while the node's login is stopped: only the stop screen and ↻ (Roma 204: «наличие любых других интерактивных элементов запутает»).
- The plan line is words in the dictionary with its source and date (claude.com/pricing, read 2026-12-10) — no outside call per open.
- An invited person on the node's subscription gets no button; the architect hears it once in his main bot.
- The first bot line of an outage stays the only one (stop-line's claim), now with a button for every kind.
## Not in it
The web panel's pages; switching by itself; buying a plan from the node; an element's own Claude Code status line.
