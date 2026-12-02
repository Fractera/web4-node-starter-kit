# 898 — «subscription inactive»: sign in to Claude from Telegram, for the core, native and custom elements (INTAKE, not planned)

**Roma 3034 (2026-12-02 22:40, Telegram, verbatim):** «Если пользователь получает элемент у которого уже есть разрешение поделиться
подпиской очевидно всё останется так как есть … Беда случится если у пользователя нет подписки. Или если это подписка неактивна по каким-
либо причинам в текущей реализации наш элемент не имеет возможности войти в подписку такая же проблема существует и у узла не так ли? Такая
же проблема существует у нативных элементов не так ли? А это значит что мы не до конца приблизились к автономной работе через Telegram не так
ли? Значит нам нужно разработать стратегия в которой у пользователя вместо информации о том какая у него подписка будет показано окно
аналогичное тому которое ты показываешь лимит исчерпан только здесь ты напишешь подписка неактивна очевидно что там можно сделать кнопку
которая откроют Telegram приложение которое поможет пользователю войти в подписку так как это у нас сделано на компьютере то есть
возможность получить код активации скопировать его прочитать подсказку что этот код нужно ставить в браузер телефона где активирована
подписка, получить токен и вставить его обратно. … Скажи мне своё мнение»

## My answer (3035) — the shape proposed, not decided
- Today: no account → the bot points to the web page «Подписка Claude Code» (works in a phone browser, not in Telegram; dead on a blocked
  domain); an account that dropped out (expired, logged out) is not told apart — «did not turn on»; the main agent without a subscription
  has nobody to speak in its bot but the model-free readers; natives the same.
- Shape: (1) the node tells three cases apart — none / inactive / limit (inactive = Claude's auth error at a session's start); (2) the
  Pult and the element's bot show a card «Подписка неактивна» with «Войти» instead of the account's e-mail; (3) «Войти» opens a Mini App
  screen: the node starts `claude auth login` in that element's (or the node's) Claude home, shows the link → the phone's browser where
  Claude is signed in → the code back into the screen → the node checks the sign-in and closes the card (`check claude:<id>`);
  (4) one mechanism for the core, natives and custom; on a server behind the wall as the element (skill server-wall §4); (5) the provider
  rule in one line: one person — their own subscription.
- Asked: record as 898 and plan right after the 894-5 rehearsal. Waits Roma's answer.

## Roma 3038 (22:45, verbatim): «Пока идёт установка на наши сервера нового узла я предлагаю тебе не терять время и заняться этой работой»

## PLAN (22:55, APPROVED by Roma 3043 — after 899)
Facts read: the Pult's crimson «Лимит исчерпан» card (`lib/node/tg-app/page.cjs` outCard, 2026-11-17) is the model; `no-account` today is
only «no credentials file» (`lib/agent-kit/claude-account.cjs`, ownSignedIn by existence); sign-in today = the browser terminal (pty over
a ticket) types `claude auth login`, `terminal-auth.mjs` pulls the link, the person pastes the code INTO THE TERMINAL — no Telegram road;
natives and node-account agents ride the node's account (one card for it), own-account elements one card each.

| # | Result | Proof (two planes) |
|---|---|---|
| 898-1 | Measured: what Claude Code says for never-signed-in, signed-out and expired/revoked (`claude auth status --json`, a session start, `-p`) in a scratch `CLAUDE_CONFIG_DIR` | the strings recorded; a negative: a live account reads «ok» |
| 898-2 | The node knows each account's state: ok / none / inactive / limit — the claude-account module + the bridge's start failure `inactive`; the Pult and an element's Mini App state carry it | unit test per state with a negative; the live main account reads ok |
| 898-3 | The sign-in runner, no model: `lib/node/claude-login.cjs` runs `claude auth login` in a pty in THAT Claude home (on a server as the element, helper `agent`/`run`), pulls the link with the same extractor, takes the code, waits for success, 10 min cap, one per account; never logs the link's state or the code | scratch home: link → a wrong code refused; the real sign-in by Roma on a test element |
| 898-4 | The window: a crimson card «Подписка неактивна» / «Нет подписки» in place of the e-mail (Pult and the element's Mini App the core draws) → «Войти» → the screen: «Открыть ссылку» (Telegram's openLink → the phone's browser where Claude is signed in), the hint, the code field, «Вставить» → success closes it (`check claude:<id>`); one line of the provider rule — one person, one own subscription | bench screenshots (half size, 897); the Pult's tests |
| 898-5 | The bots, no model: a failed start of an agent (main or element) says it in one line with a web_app button «Войти в Claude» into that screen; the door accepts the main bot's AND that element bot's Telegram signature, only an admitted person | test: a foreign signature refused |
| 898-6 | The custom template's own `/tg` links to the core's screen (template release) | the template's prebuild; dqtfc after its update |
| 898-7 | Live: on this Mac a test element signed out → signed in from the phone; on fractera.ai the same behind the wall | Roma's screenshot + `claude-account` reads ok as the element |

One core build after 898-5, one template release with 898-6, then a server update. Price: ~1–2 sessions of Opus; no new resident process
(the runner lives only while a sign-in waits, ≤ 10 min).

## 898-1 MEASURED (2026-12-02 23:15, Claude Code 2.1.334, macOS, scratch CLAUDE_CONFIG_DIR — no real account touched)
| home | `claude auth status --json` | `claude -p … --output-format json` → `result` (is_error true, terminal_reason api_error, cost 0) |
|---|---|---|
| empty (never signed in / signed out) | `loggedIn: false`, authMethod none, **RC 1** | «Not logged in · Please run /login» |
| a credentials file with a dead token (expired, revoked) | **`loggedIn: true`**, authMethod claude.ai, email null, RC 0 | «Failed to authenticate: OAuth session expired and could not be refreshed» |
- ✗ `auth status` cannot see an INACTIVE account — it reads the file, not the server. Only a real call (or a session's own screen) says
  it. A failed call costs nothing; a live check of a good account costs one tiny call — so: no polling, the check runs on a failure the
  node already sees (a session start, a turn, a `-p` worker) or on the person's press «Проверить».
- The strings to recognise: `Not logged in` / `Please run /login` → none; `OAuth session expired` / `could not be refreshed` /
  `Failed to authenticate` → inactive. (Linux keeps `.credentials.json`; macOS a keychain — the same CLI words; to re-measure on fractera.ai.)

## 898-2 DONE (2026-12-02, Telegram-silent build session)
- `lib/agent-kit/claude-state.cjs`: `stateOf(root, id)` → ok · none · inactive · limit (+ until, at); record `data/node/claude-state/<login>.json`
  (login `node` | `own-<id>`), the state only — never a word of the session. Sources: the pulse hook (a refused turn notes: rate_limit → limit
  with the reset from `resetOf`; authentication_failed, oauth_org_not_allowed, billing_error, account_on_hold → inactive; else the words),
  a good turn clears; the kit's bridge reads Claude's login words on the screen (`screen.loginOnScreen`) in `watchStart` (the reason told
  to the main agent) and `onDeaf`; an own-only element with an empty folder → none by files.
- The Pult's and the element Mini App's `TgAgent.claude` = { state, until, at } (state.ts).
- Proofs: `scripts/claude-state.test.mjs` 10/10 (module, the REAL pulse hook in a copy, the screen with Ink moves; negatives: a fresh
  node ok, a server error notes nothing, a working screen nothing) — in prebuild; live: every agent of this node reads ok, no record.
- `-p` workers of the node (`task --work`) are interactive sessions with the same hooks — covered; the owner's catalog `-p` is not wired.

## 898-3 DONE (2026-12-02)
- Measured in a scratch home (Claude Code 2.1.334): `claude auth login` prints the link, then «Paste code here if prompted >»; a wrong code →
  «Signing in…» + «Couldn't log in: That code wasn't accepted…» and the command exits; success → «Login successful.» (its binary). It
  HONOURS `BROWSER` (a fake browser script was called) — the runner's shell sets `BROWSER=true`, no tab pops up on the computer.
- The kit's `server/login-runner.cjs` (start · code · state · cancel; one per account; 10 min cap; the code's shape checked before the
  shell; the proof is `claude auth status --json` in the SAME shell — same user, same home, behind the wall too; link and code never
  logged). The bridge: `loginShell(service, { quiet })` shared with the panel's terminal sign-in; `claudeLogin(service, {do, code})`,
  the extractor `client/terminal-auth.mjs` (its `.url`); a checked sign-in clears `claude-state` of that login. Entry exports it, mount
  gives `globalThis.__web4ClaudeLogin(service, opts)` for the doors of 898-4/5.
- Proofs: `scripts/claude-login.test.mjs` 7/7 — 6 with a fake terminal (in prebuild) + `--live`: the real CLI in a scratch home, Claude's
  own link, a wrong code refused (not in prebuild: it calls Anthropic). The real sign-in waits for Roma (898-7).

## 898-4 DONE (2026-12-02)
- `lib/node/tg-app/claude-signin.cjs` (words ru/en, CSS, script): `csCard` — crimson «Подписка неактивна» / «Нет подписки Claude» with
  «Войти в Claude»; `csScreen` — 1 «Получить ссылку» → 2 «Открыть ссылку» (Telegram's web_app_open_link → the phone's browser) and
  «Скопировать ссылку» → 3 the code → «Войти»; errors in words; «Если причина в оплате» fold (billing link); the provider rule line.
- The Pult: the card replaces the fuel card when `main.claude` is none/inactive; its window kind `claude` (Back closes, closes itself
  when the state reads ok); the old 833-2 «open it on a computer» card of an own-only element became a sign-in card from the phone, and
  an own-account element whose sign-in Claude refused gets the same card. A native's Mini App: the card in place of the fuel card,
  the screen in place.
- Doors: `lib/node/tg-app/claude-login-door.ts` — every agent on the node's account signs in as `build`, an own account as itself; unknown
  elements refused; route `claude-login` in the Pult's door and the element door.
- Proofs: bench `npm run tg-app:preview -- --claude inactive` + eyes at 390 px — `logs/eyes/898-card-s.png`, `898-window-s.png`,
  `898-link-s.png`, no console errors; `claude-login.test.mjs` part «898-4» (both pages × both languages parse and carry it); tsc clean.

## 898-5 DONE (2026-12-02)
- The bot line (`stop-line.cjs`, 863) of an «account» stop (and a new kind `none` — our code `not_logged_in` from the bridge's start
  screen) carries a web_app button «Войти в Claude» when the node has an HTTPS address: the main bot → the Pult `?open=claude:<id>`
  (its window); an element's own bot → the core's sign-in page `/api/node/tg-app?el=<id>&view=claude` (`element-page.cjs` signinHtml,
  that bot's signature). The words point to the button instead of a computer. A limit never gets the button.
- 🔒 A custom element's bot never signs in the node's account: no button when its login is the node's (its person may not be the
  architect), and the element door refuses `node-account` (403) — only its own account, or a native's (the architect's).
- The bridge's `noteLoginScreen` raises the line itself (once per outage). ✗ found on the way: an own-only element with no account was
  keyed to the node's login — now `loginOf` gives `own-<id>` for `none`; a «none» record yields to a sign-in its folder now holds.
- Proofs: stop-line 17/17 (4 new: the Pult URL, the element page, no button for a custom on the node's account but yes for a native,
  `not_logged_in` words, a limit without a button); claude-state 10/10; eyes `logs/eyes/898-element-signin-s.png`; tsc clean.
