# BACKLOG — what is built but unexplained, half-built, or owed

**This is not instruction.** `CLAUDE.md` holds the laws and is read at the start of every session;
this file is the list of **your own** unfinished work and is read when the area it names comes up. It
left the instruction on 2026-08-23 for exactly that reason: a backlog loaded into every session is
paid for by every session, including the ones it has nothing to do with.

**How an entry leaves:** the work is done and the law moves into `CLAUDE.md` or a skill, and the line
is deleted here. An empty file means nothing is owed.

🔒 **This file arrives EMPTY in a new project, and that is a law (2026-08-24).** It holds the debts of
THIS project. The debts of whoever built the starter are a foreign history — they name files you do
not have and decisions you never took — and they used to travel here to every client.

**Form of an entry:** a `## 🔶` heading naming the thing in one line · what works and what proves it ·
what is missing · what it would cost to finish. An entry without "what is missing" is not a debt, it
is a note.

---

## 🔶 The sign-in to Claude from Telegram does not finish — «Вход не подтвердился» (Roma, Telegram 4357, 2026-12-07)

His words: «Зафиксируй ещё раз проблему которая у тебя либо стоит в списке либо ты её отметил как решенный но она не решена». His
screenshot (`data/services/build/channel/telegram/inbox/1796647787657-AQADeBNrGwwPuFB-.jpg`, the main bot's Pult, 12:48): steps 1–3 of
the form (copy the claude.ai/oauth link → «Authorize» in the browser → paste the key → «Войти»), then the red line `not-signed-in`
«Вход не подтвердился — вот новая ссылка, попробуйте ещё раз» (`lib/node/tg-app/claude-signin.cjs`).
What was CLAIMED done: 898-3 (the kit's login runner), 910-8 (the form in Telegram), 918-0 («Сменить аккаунт Claude») — every proof was a
bench with the door faked, `claude-login.test` 7/7 and a reload probe; **none was a live sign-in with a real key from the phone**. That is
the defect of the claim, besides the defect of the flow.
First fact (logs/web4-out.log, 12:47:08 → 12:48:25, session `build`): the link was shown, the key came, then `claude auth status --json`
was written into the runner's shell and the shell printed NOTHING but its prompt («claude auth status --json⏎%⏎⏎… %») — no JSON, so
the runner said `not-signed-in` and made a new link at 12:48:26. Whether the login itself said «Login successful» before is not logged.
Roma, 4359: «очень долго обрабатывается вход потом выходит ошибка но по факту я все равно вошёл … я всё равно уже работаю а это окно
возвращает ошибку» — the sign-in SUCCEEDS; the window waits long and reports a false failure (and offers a new link). So the defect is
the proof: the runner's read of `auth status --json` from its interactive shell (empty answer, a zsh `%` end-of-line mark) — a status
read outside the pty, with the session's own config dir, would see the account.
Missing: the cause, measured live — the runner's log of this attempt (which session, the link's runner still alive when the key came
after Telegram's reload, what `claude auth status` said in the same shell), then the fix, then the proof by effect: a real key from the
phone, the account signed in (`claude auth status` → its email), and the negative — a wrong key → `code-rejected`, not `not-signed-in`.
Cost: one step; the live proof needs the person's own sign-in (a card), the rest is mine.

- **A candidate native element «Бизнес-чаты Telegram» — the secretary** (Roma 3722, 2026-12-04: «Твоё наблюдение … второго чата оно
  прекрасная это претендент ещё на один нативный элемент»; 3720: every outside channel is a native element's, born on a person's need).
  What exists: the measured facts and a draft that never entered git — `logs/912-6-business-draft.patch` (an update → a message, the
  intake of a chat into a file's branch with an inbox until bound, a resent message skipped, a poisoned one let go after 5 minutes,
  samples with negative controls) and `completed-steps/912-6.md` (one reader per bot: the Claude plugin drops `business_message`; Bot
  API 10.5 `setMySettings` turns Business Mode on; Telegram's terms 5.4). Missing: born as a NATIVE element on a person's `need` — its
  own bot by the factory, its own reader, the person's connection (Premium) with the 5.4 authorization in the window, the delivery into
  a custom element's file agreed by i2i (never built into the custom template). Cost: one native element of the native template.
- **Resource control of elements on a server** (dropped from 818 by the owner, Telegram 266: «отправляем в игнор требования контроля
  ресурсов»): a default MemoryMax/TasksMax on each element's serve unit, its limit and use in the Pult's element card, a maximum on the
  core's dashboard, limits on the native elements' doors (answer size, request time) — measured by 817 H3 (no limit, pids 9483).
- **`scripts/launch-footprint.test.mjs` is red** (by hand, 744-8): it does not know the 784 trace `logs/launch-trace.jsonl`, and in
  A→B→A A's second state has no probe — red before 818 too; fix the test or the runner.

- 2026-11-24 — Windows: `scripts/telegram-ready.mjs` cannot install Bun on the GitHub Windows runner («the installer ended with code 0», no bun) — migration 825-8 stays not done there; the three-os run was red from 2026-11-22 for it. Prove on a Windows machine, then fix the installer path.

- 2026-12-04 — **native elements gain a2a for the architect when Lagrix lives** (Roma 3486: «только нативные шаблоны в пользу архитектора
  получит а2а протоколы»). Custom elements and root lost a2a, f2f and H2H in 910-3; the native template keeps `messengers.a2a: false` and
  `visibility: node` until then. Also owed from 910-3: the core's extra Telegram slots of an element (`h2h`, `orders`, `work`, 552-6,
  `components/agent-kit` → `telegram-slots`) still exist in the agent kit — not a custom element's any more; cut them with the kit.

- 2026-12-04 — **the Mini App's items move from `items.json` to the element's tables** (912-2's decision: items stay in git files in
  912 because they work; the person's «＋ Добавить» and `npm run projects -- item` write a file of the repository that waits for the
  element's next commit). What works: items read at run time, no build (`npm run test:tg-projects`). Missing: one store for the map —
  the chats already live in `tg_threads`; an item written to a file is personal data in git and never reaches a server without a push.
  Cost: a table `tg_items`, a one-time move of every element's `items.json` (a template patch + `template offer`), the door `tg/api/items`
  and `projects item` on the table.

- 2026-12-09 — **a second node on the same computer under another user** (Roma's question, Telegram 83: a second macOS user «чтобы
  попробовать новые чистые обстановку»). What works: the core moves to a free port (`lib/server-port.cjs` pickPort); the old-node search
  (`scripts/old-node.mjs`) finds every node of THIS user's pm2. Missing: another user's node is invisible (its own `~/.pm2`), yet ports are
  machine-wide — the native elements are pinned to their registry ports (auth 24681, data 24682, …) that the first node holds, so the
  second node's elements most likely fail to start; the installer neither sees nor says it (a family Mac with two accounts). Cost: a
  port probe of the registry's element ports in `install.sh`/`install.ps1` before the base (one line to the window: «на этом компьютере
  уже работает узел другого пользователя»), or element ports chosen free at install; a test with a stand-in listener on 24681.
