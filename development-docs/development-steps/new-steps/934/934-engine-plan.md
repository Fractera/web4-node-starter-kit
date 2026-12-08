# 934-E — the install engine: Claude Desktop once, then the whole install in the person's own Telegram bot

Plan for Roma's yes (Telegram 4784, 2026-12-08 16:56 Canary: «строй план»). Source of the path: fractera.ai's main agent,
`for-mac-install-through-desktop-2026-12-08.md`, version 3 (Roma 4776). No code before the yes on this plan.

## The path (what the person lives through)

Desktop → Code → Local → empty folder → Auto → pastes the fork's link + «запусти это» → 2–3 silent minutes → a browser window «Твой бот»
(BotFather's answer → «Открыть бота» + QR) → «Старт» in Telegram → the install agent writes first and leads the install there →
`===LAUNCH_DONE===` → the same bot, same chat, now the main agent: «узел работает», the temporary address, `http://localhost:24680` (this
computer only), the «Пульт» button appears at the bottom by itself (the build's `tg-menu.refresh` finds the bot that already exists).

## Substeps (each: what, where, proof — two planes, one negative)

**E0 — an old node first, before anything is installed.** `scripts/check-local.mjs` already finds `fractera-web4` from another folder
(pm2 live + `dump.pm2`). New: it runs before `npm install` (the bootstrap calls it with the portable Node), and instead of a bare refusal
the window «Твой бот» opens on a first screen «На компьютере уже есть узел: <папка>» with two buttons: «Обновить тот узел» (stops this
install; runs `npm run node:update` in that folder; its data stays) and «Удалить и поставить заново» (the loss sheet: the folder stays on
disk, its processes, its sites stop answering, its bot goes quiet → the person's press → `npm run serve:remove -- --yes` in that folder,
which removes only that node's pm2 processes by pm_id). The refusal text no longer says «pm2 delete all» (done: 2bcc6f8b).
Proof: a fake old node (a pm2 process `fractera-web4` from a scratch folder) → the screen names it; «Удалить» leaves a foreign pm2 process
alive (negative control); «Обновить» touches no `data/`.

**E1 — the silent base: `install.sh` / `install.ps1` at the repo root.** The Desktop agent's only command (from `fractera-launch.md`):
cloud (`CLAUDE_CODE_REMOTE`) → stop; Node 22 from nodejs.org's official archive into `~/.fractera/node` (no admin) unless a Node ≥ 22 is
on PATH; E0; `npm install` (CLI by `ensure-claude`, Bun and the plugin by `telegram-ready`); then the window opens. Its last line for the
Desktop agent: «Открылось окошко в браузере — дальше в Telegram». Git: on macOS the clone itself raises Apple's «Install» (Command Line
Tools) — named in the post beforehand. Windows: written, not proven (no Windows machine here — open).
Proof: a clean macOS user on this Mac (no Node on PATH, empty home) → zero questions from the model in Desktop; the transcript of the
Desktop session shows one command.

**E2 — the window «Твой бот»** (`scripts/install-window.mjs`, plain `node:http` on loopback, no build). [Sign-in: `claude auth status`;
not signed in → a button «Войти в Claude» runs `claude auth login`] → a field «Вставьте ответ BotFather» → `tokenFrom` → `getMe` →
`.env` + `.token.node` (0600) in `data/services/build/channel/telegram/` → `t.me/<bot>?start=<nonce>` + QR → it waits for
`/start <nonce>` itself (`getUpdates`), writes the plugin's `access.json` with the person's id, stops polling, the page says «Пишите в
Telegram, это окно можно закрыть».
Proof: the token appears neither in the command output nor in the Desktop session log (`~/.claude/projects/…`, grep); a `/start` without
the nonce is not admitted (negative).

**E3 — the install agent in Telegram** (`scripts/install-agent.mjs`, detached, survives Desktop's close). In `node-pty`:
`claude --channels plugin:telegram@claude-plugins-official --permission-mode auto` in the project folder, `TELEGRAM_STATE_DIR` = the
node's bot, the folder trusted beforehand (the node's own trust mark, as for elements). First prompt: greet in the person's language,
run `npm run launch` in the background, relay every `===PROGRESS===` in one line, `===LAUNCH_ASK===` as buttons,
`===LAUNCH_FAILED===` with its reason. Its instruction is the head of `CLAUDE.md` («Not installed yet»).
Proof: a live install from the phone with Desktop closed after «Старт»; every stage in the chat; `ps` shows the agent alive after Desktop quits.

**E4 — the bot passes to the main agent.** On `===LAUNCH_DONE===` the install agent says one line and ends its session BEFORE the node
starts the main agent on the same bot (one poller per bot, else 409). Then the launcher wakes the main agent through the core's local door
(`/api/agents/wake`, confirmed) with the welcome as its first task: «узел работает», the temporary address, localhost for this computer,
«Пульт» from the phone; the Spain line only for a Spanish zone (3950b830); `===WELCOME===` loses its points about making a bot.
Proof: the bot answers as the main agent; no 409 in the logs; the «Пульт» button is on the bot (`npm run tg-app -- status` = web_app).

**E5 — the words.** `fractera-launch.md` (Desktop path first, the CLI path second), README «How to install», the head of `CLAUDE.md`,
the channel post by section 2 of the server's letter, through `humanizer`.

**E6 — nine languages of the install flow** (Roma 4853, 19:30: «Можем ли мы тянуть сразу наш проект на: русский английский немецкий
испанский французский итальянский португальский Турецкий китайский?»; my answer 4854: the window, the bot's first talk and its menu now,
the node's panel — a separate step after the release). ru, en, de, es, fr, it, pt, tr, zh: the window's words move to
`scripts/install-window/words.js` (the browser's language list picks), the bot's talk to `scripts/install-window/talk.json` (the person's
Telegram language), the menu's lines in `lib/agent-kit/commands.json` (`what.<lang>`, ru and en required, each ≤ 256); any other
language — English. The agents already speak any language (`firstPrompt`, `welcomeTask`).
Proof: tests — `de` gets the German hello and button, `zh-hans` → zh, `ja` → English (negative); the menu for `pt-br` is Portuguese and every
line ≤ 256; eyes — the rehearsal window in a German, Turkish and Chinese browser, screenshots looked at.

## What it costs and how it ships

E0–E3 and E5 are install scripts and texts: no core build. E4 touches the bridge's wake → one core build at the end, after your yes.
New people get it only with a Fractera release (template unchanged). Order: E0 → E1 → E2 → E3 → E4 → E5, one commit per substep.

## Open

- Does the CLI share Desktop's sign-in (measure on macOS in E2; Windows unknown).
- Git and Node on Windows — written, unproven without a Windows machine.
- Older Fractera products under other pm2 names — I know only `fractera-*`; other names, if people have them, only you know.
- The «Установщик» element (dkhq0) on fractera.ai — keep or delete is your press.
