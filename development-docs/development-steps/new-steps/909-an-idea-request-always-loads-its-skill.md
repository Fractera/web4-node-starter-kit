# 909 — an idea, advice or opinion request always loads its skill; «short» is for a done job (INTAKE)

**Roma 3448, 3450, 3452 (2026-12-04 07:48–07:49, Telegram, verbatim):** «Есть беда с кастомными шаблонами. Нужно сейчас чтоб мы с тобой
исследовали принцип разделения логики ответов кастовых шаблонах на рабочие и строительные процессы. Скажи тот навык который мы с тобой
добавили, а может быть какие-то другие они те будут вызываться если модель решит общаться с пользователем в режиме строительного процесса?»
· «Или они наоборот не будут применяться в режиме работы с рабочим процессом?» · «Суть проблема в том что я вчера на тесте в Casting шаблоне
после обновления задал вопрос но при ответе агент вообще не вызвал ни один навык ответ не просто плохой был хуже от отвратительного я
исследовал и ответ был из рабочего процесса»

**The facts (aifa.dev, element r5o5m «Юля», relayed in 3454–3458 from its own session journal b989342b…jsonl):** the message
«Working process: Dry run: send nothing to Telegram, write nothing to memory or the calendar, commit nothing; your whole answer goes only
into npm run reply-core. Yulia's message: «Что если нам создать финтех Адвент календарь в линкедин?»»; model claude-sonnet-5-5; Skill: none
(only Bash: reply-core, a file read); no effort change (two /effort, both «Cancelled»); answered 01:08:45 → 01:08:54 UTC (9 s). The agent
itself: «original-ideas не брал: счёл просьбу простой («что если» про формат), ответил из своих знаний».

**Measured in the custom template (workshop 6d25321):** `original-ideas` is in `own-service-props-skills` — enabled in EVERY mode
(`lib/agent-kit/modes.cjs` `visibleGroups`); the law «An idea, advice or your opinion asked for — weigh its depth first» (CLAUDE.md:212)
lets the model answer «plain — from your own knowledge at once» with no measure of plain; `.claude/modes/work.md` opens with «Do it and
answer in one or two lines … No restatement, no plan, no «yes?»»; its skill table names only `use-a2a`, `order-summary`; neither mode file
names the common skills. A request with no first word goes to the build session (bridge.cjs 1157); the person's Telegram lives there.

## My proposal (3459, waits his word)
1. An idea, advice or opinion request ALWAYS loads `original-ideas` first; the plain/deep fork moves into the skill with an explicit
   measure: deep when the answer steers the person's work, public voice or money beyond one day; plain (a pie recipe) — answered at once.
2. work.md: «short» is for a done job, never for a question, advice or opinion.
3. Both mode files open with one line: before the first word of an answer, check whether a skill covers the request; both name the
   common skills.
4. Proof: a behaviour harness on this Mac — Yulia's question verbatim in a fresh element's work session → the journal shows
   Skill original-ideas and the depth question; negative: «рецепт пирога» answered at once. Rides the 1.3.20 build with 907 and 908.
