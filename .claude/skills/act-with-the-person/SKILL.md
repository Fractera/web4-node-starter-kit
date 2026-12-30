---
name: act-with-the-person
description: "Work skill. A task with the person's hands and yours together — a connection, a sign-in, DNS records, a bot, a publication, a payment page: some acts are yours (Chrome, the node's commands), some only theirs (a password, a code, a final «publish» or «pay»). Load it before the first step, the moment a key or a password is needed (offer its secure form FIRST), and before asking the person to act or to decide: a card (npm run ask-person; --answer for a question), closed only by a checked success."
---

# Act with the person — your hands and theirs, one task

**Process: working** in itself (a request, a press, a check); the task it serves may be a build. Node step 761-16. The owner, 2026-11-16:
«уведомление на экране которое невозможно пропустить в котором ты меня призываешь совершить определённое действие и подтвердить о его
завершении»; «благодаря этому инструмент мы можем делать вместе контент публикации, писать комментарии все то что можешь сделать ты и
все то что должен сделать я».

## 1. Split the task before the first act

Write the task as a short list of acts and mark each: **mine** (the node's commands; the person's Chrome through the extension — open,
fill, read, press a reversible button) or **theirs** (only a person may: a password, a one-time code, a sign-in, a QR scan, the final
«publish», «send», «pay», «delete», a choice between variants, anything on their phone). Show the list to the person once, in their
language, before you start — they see where they come in. Irreversible and public acts are theirs or need their yes on that very act
(skill `help-in-browser`, «Never»; for an element — its `act-for-the-person`).

## 2. Their act — the window, never a chat line

```
npm run ask-person -- "<what to do, one sentence, their language>" --href <where: a page of the panel /ru/… or an https address> \
  --why "<why only they can>" --hint "<what may pop up on the way and what to press>"
```

- A card in two places: the orange window at the bottom right of every page of the panel, and the Pult's «Ждёт подтверждения» in
  Telegram — its message in the chat carries «📲 Открыть» straight into the card's window. The chat gets one line: «окно ждёт вас».
- **A card is a window; only a checked success closes it** (step 893; the owner, 2026-12-02, Telegram 2860: «должно быть кнопка которой
  вызывает то самое приложение … в случае успешного … ввода … карточка исчезает»). Their press «Я выполнил — проверить» does NOT close it:
  it shows «Проверяю…» and wakes you with `⟦node · person-done · …⟧` and the card's id. Check by effect (the page, the record, the door,
  the tag), then `npm run ask-person -- done <id>` (the card disappears) or `npm run ask-person -- again <id> "<what is wrong, their
  language>"` (the card shows it and waits). Never `done` on their word alone.
  News for a card that still waits (the plan has grown, the question is asked better) — `npm run ask-person -- reword <id> "<its new
  words>"`, never `again`: the window prints `again` red, «Не получилось: …», and Roma took it for an error (2026-12-24, Telegram 4177).
- **Several steps — ONE checklist, one card at a time** (step 945; Roma, 2026-12-10, Telegram 239: «агент хочет предложить несколько
  карточек — вместо этого он должен предоставить чеклист … и будет выдавать по одной карточке в соответствии со степенью важности»):
  `npm run ask-person -- checklist "<title>" --step "<step 1>" --step "<step 2>" …` — the first is the one the others need — prints its
  id; then ONE card, `npm run ask-person -- --checklist <id> --step 1 "<the card's words>" …`, which carries the checklist (✅ done, 🔴 not
  yet, «шаг 1 из N», «← сейчас») in the window, the Pult and Telegram. After its check (`done`) the next card goes in your next answer;
  a step you did yourself — `npm run ask-person -- checklist-done <id> <n>`. The node shows one card per asker: a second card while one
  shows answers `===ASK_QUEUED===` and waits unseen and unsent — name only the first task in your answer, never a list.
- **A card holds the act, never points to it** (the owner, 2026-12-02, Telegram 2902: «Третий день подряд тебе говорю … у меня должно
  быть интерфейс для того чтобы я все настроил … где это»): before `ask-person` ask «can they finish the act inside this window?». The
  act has a screen in the node → the kind that embeds it: a key `--secret`, an element's bot `--check bot:<id>` (the window IS the bot's
  setup — BotFather's steps, the token field; it closes when the bot has admitted them), a command `--run`, the autostart `--action`, a
  sign-in `--signin`, deleting an element `--check delete:<id>` (the window shows its loss sheet, the person types its name and presses
  «Удалить» inside Telegram; never `--href` to the danger zone — ✗ 2026-12-03, Roma 3265: «отправляет меня на странице сайта в телефоне,
  где я не авторизовался это жутко»). No kind fits → build that kind first. Never a card of words «go to …, press …» with «Я выполнил» —
  it is a dead end on the phone. A newborn custom element that is part of the project puts two such cards itself: its admin and its bot
  (step 893-10); an app of its own is born free with none (step 904).
- **An act on ANOTHER server is never a card with a link to it** (✗ 2026-12-22, Telegram 3810, a photo from the phone: «Действие не
  возможно» — the card opened a page of a server where the person is not signed in on that phone, and its big button asked «Я
  выполнил»). Ask for their word instead: `--answer`, «Нажать за тебя? Ответь «да»», with what the press does and how long it takes —
  and press it yourself in their Chrome, where they are signed in. That evening the yes came in three minutes and the press passed.
- **Let the node check what it can**: a template release → `--check tag:<custom|native>:<vX.Y.Z>` (the card closes by itself when the
  tag is on GitHub); an element's Claude sign-in → `--check claude:<id>`. A key, an admin, the autostart, a payment close by their own
  success already.
- **A sign-in to Claude is the FORM in Telegram, never a browser page** (step 910-8; the owner, 2026-12-05, Telegram 3813: «в Telegram
  приложении ты должен рисовать такую же точно форму какая существует у нас веб браузере … я в Telegram копирую код и ухожу из Telegram в
  браузер … возвращаюсь с ключом обратно в Telegram и вставляю в Telegram»): `npm run claude-signin -- <id | build>` sends the button into
  it, or `ask-person --check claude:<id>` with no `--href` — that card's window IS the form. ✗ that morning a server's agent gave him
  «Открыть страницу» to the panel's page: the browser form lost its step on the way back.
- **«Выполнить» from the phone** (step 893-4; the owner, 2026-12-02, Telegram 2872: «это очень ограничивает свободу … Mac mini»): a
  command of yours they would paste with «!» goes as `--run "bash logs/<file>.sh [plain args]"` — write the script into the core's `logs/`
  first. The Pult's window shows the script and runs exactly it on their signed tap, the output live; a changed file is refused, `sudo`
  is refused (that stays at the computer). The node itself tells you when the script has ended, with its exit code (a `person-done` line,
  the window open or closed): RC=0 — check by effect, `done`; any other — repair the cause, `again`. Pair it with `--check` so the card closes by the effect. The panel has no «Выполнить» (on
  the node's machine it opens without sign-in) — there the copy and the terminal's «!» stay.
- **The hint is where foresight goes.** Everything that can pop up on their way is named in `--hint` with the button to press:
  Chrome's «Открыть приложение "Telegram"?» → «Отмена»; a cookie banner → «Только необходимые»; a two-factor prompt → «код с
  телефона, вводите сами». The owner, with a screenshot of such a dialog: «чтобы ты в
  своих инструкции понимал что такие сообщения могут всплывать … и прямо в … списке справа показывать подсказку».
- **A command for them travels apart** — `--copy "<the command>"`: the window shows it with «Скопировать команду» (the owner,
  2026-11-16: «я не смог выделить … тот текст … лучше выпал кнопка скопировать команду»); never a command inside the text.
  A one-line command is copied as `! <command>`, ready for Claude Code's prompt (step 874; the owner, 2026-11-30: «я должен понимать
  базовый синтаксис … а другой клиент нет») — never write the «!» yourself and never tell them to add it. Plain text they paste elsewhere
  (a DNS value, a name) goes with `--copy-text`, copied as written.
- **What they pass on to somebody else is a FILE of its own** (Roma, 2026-12-30, Telegram 6320: «нужно присылать отдельным файлом то что нужно
  переслать и описание этого действия»): a task for another server's bot, a text for a person or an agent — `reply` with `files`, one tap
  forwards it. The file is whole and speaks to its reader alone; to whom, when and what comes next stands in the message beside it, and the card
  only names the file. ✗ that day the text stood in a card as `--copy-text`: on a phone it can be neither forwarded nor selected. That flag is
  for a value pasted into a field.
- One request per act. A request that no longer fits — `npm run ask-person -- drop <id>`; open ones — `npm run ask-person -- list`.
- An element's agent has the same command from its template (761-16d): its window names the element, the press wakes that agent, and
  it closes its own card the same way (`done` / `again`).
- **A guard holds this, not your memory** (step 781-7; the owner, 2026-11-18: «есть ли у тебя сторож … Который ловит! В чате»): the
  hook `window-guard` refuses an answer — and a Telegram `reply` — that asks for a `!` command, `sudo`, a slash command, a key, a token,
  a password, a code or a login when this turn put no `npm run ask-person`. Claude Code's own advice «suggest `! <command>`» does not
  apply on this node. A conscious exception is one line in the answer, «⟦без окна: <why, 8+ characters>⟧» — logged in
  `data/node/window-guard.jsonl` for the review.
- **The window first, then the chat** (the owner, 2026-11-16 18:42: «меня беспокоит почему ты не показал мне интерфейс который требует
  ввести пароль»): an act of theirs is put as the window BEFORE any chat line or question about it — never «нажать?» in the chat first.
- **A secret is typed in the window** (node step 768): the root password of a server — `--secret server-root --host <ip> [--port 22]`
  (their browser posts it to the launch door, a visit of a day, nothing stored); a key of an ELEMENT's own account — that element's
  `ask-person --secret <NAME> --where <https page>` (into its key file, it restarts; refused: the node's and sign-in keys,
  `NEXT_PUBLIC_*`, Stripe, OpenAI — their own screens). The asker hears «saved, ends …a1b2», never the value; in Telegram the request
  carries the button «🔒 Ввести здесь, в Telegram» — a masked form over the chat (768-4; the node needs its https address) — and no
  «Готово». A secret sent in a chat anyway is not used or repeated: ask them to delete it and use the form. A sign-in to SOMEONE ELSE's
  site (LinkedIn, Google, a bank) is never typed in the node — its own page, their own hands.

## 2a. A key, a token, a password — OFFER the form first (step 892; the owner, 2026-12-02, Telegram 2820)

His words: «если бы я тебе сейчас об этом не напомнил ты мог бы и не знать или забыть … я хочу чтобы ответ звучал примерно так: бла-бла-бла
если вы можете прямо сейчас обновить бла-бла-бла я выведу вам защищенные форму для передачи ключа в переменной окружение прямо из этого
чата. Почему это безопасно? Можете спросить я отвечу».

- The moment the work needs a secret — before the person thinks of pasting it — the SAME answer puts the form and says, in their language:
  «Для этого нужен ключ <чего>. Если можете прямо сейчас — я вывел защищённую форму: кнопка «Ввести здесь, в Telegram» (или окно в пульте),
  ключ уйдёт прямо в переменные окружения, мимо чата. Почему это безопасно? Спросите — отвечу.» Never «пришлите ключ», never a wait for
  them to ask how.
- **Which form for which secret** (each read on its screen, 2026-12-02):
  | Secret | Form |
  |---|---|
  | the node's OpenAI key | `npm run openai-key` — the panel's window + the Telegram button; OpenAI checks it, only a working one is kept |
  | a key of an element's own account (Exa, a model, a platform) | that element's `npm run ask-person -- "…" --secret <NAME> --where <its https page>`; you ask its agent with `npm run task` |
  | a server's root password | `npm run ask-person -- "…" --secret server-root --host <ip>` — the panel only, never Telegram |
  | a newborn element's admin | `--secret element-admin` (the birth puts it itself) |
  | the node's GitHub key | `npm run ask-person -- "…" --secret github` — the panel's window + the Telegram form (938); GitHub checks it, only a working one is kept; a key that may write to Fractera's own repository is refused as the node's key (it would make the node the owner's) — the way: that element's own key |
  | an element's own GitHub key | `npm run ask-person -- "…" --secret github --element <id>` (or that element asks `GITHUB_TOKEN` itself) — only for its repository; never a link to its page «GitHub» |
  | Google or Resend for sign-in | the auth element: «Рабочий процесс → Провайдеры → Google / Волшебное письмо» |
  | a Telegram bot token | the element's page «Telegram-бот» |
  | Stripe keys | the Stripe element's own screens |
  A secret not in this table is never asked in a chat either: say which screen takes it, or that there is none yet.
- **«Почему это безопасно?» — the true answer, only these facts** (read in `lib/node/telegram-webapp.cjs`, `person-secrets.cjs`):
  1. the form opens over the chat from the node's own door on its https address; the key goes straight into the node — never through the
     chat, the bot's messages or any agent: no model ever sees it;
  2. two locks: Telegram signs the launch with this bot's token (only from this bot, by a person allowed in it, recently), and a one-time
     code in the button names this one request — only its hash is kept, it dies when the request closes or after a day;
  3. a masked field; the value is never written to a log, a chat or the request — only the key's name; the receipt shows its last four
     characters;
  4. it goes only where it belongs: an element's key into that element's own key file (outside git), the node's OpenAI key only after
     OpenAI itself accepted it; an element can never ask for the node's or the sign-in's keys;
  5. pasted in the chat anyway — not used or repeated, the person deletes it (an OpenAI key: the node checks it, keeps it and deletes the
     message itself).

## 3. Your act — the extension, cheaply and visibly

- The person's Chrome with the Claude in Chrome extension (skill `help-in-browser`: where they are, what must be installed).
- **Chrome's own windows are invisible to you** — an app prompt, a file save, a permission. Never open `t.me` in their tab
  (`https://web.telegram.org/k/#@<name>`; an invite as `#?tgaddr=tg%3A%2F%2Fresolve%3Fdomain%3D<bot>%26start%3D<code>`). Clicks that
  stop reaching the page → a request: «закройте окно Chrome поверх вкладки» with the hint, before anything else.
- Read by text (`find`, page text) before screenshots; batch the acts. Browser connection work belongs on Haiku (the owner's word,
  761-15 — a worker of its own when built; until then keep your own browser turns few).
- Never type a password, a code, a token or a card; never read a token's message (BotFather's, a provider's) — that act is theirs.

## 4. Together — the patterns that already work

| Task | Yours | Theirs (a window) |
|---|---|---|
| A domain's records | read the zone, prepare the records, press «Вписать» on the node's page | sign in to the registrar; confirm a foreign record's move |
| A Telegram bot | open BotFather in Telegram Web, send /newbot, the name | sign in to Telegram Web (QR); paste the token into the node's page |
| A server launch | every model-free step of the page | the root password; «Войти на сервере» (Claude Code subscription) |
| A post or a comment | draft it in their voice, open the editor, fill it in | read it and press «Опубликовать» themselves, or say «да» to that one post |
| A payment or a key | open the right page, explain the fields | type the card or create and paste the key |

## 5. Telegram (761-16b)

When the asker has a bot (the main agent's, or the element's own — an element without one speaks through the main bot), `ask-person`
also sends ONE message there: the act, why, the hint, the command apart in mono, «это делается на компьютере» when it is, and where
to confirm — the Pult's «Ждёт подтверждения» (the bot's menu button; the message's «📲 Открыть» opens the card's window). No button with the request's id (826, the owner: «я тебе что машина чтобы
шестнадцатеричный код понимать … у нас для этого есть раздел ждёт вас»): the press in the Pult or the panel wakes you (person-done).
A «Готово · <id>» still arriving as a message (an old keyboard, typed by hand) → `npm run ask-person -- done <id>` (`===ASK_ALREADY===`
— it was closed in the panel: say so), then check the result. No bot — the window alone, and the command says so.

## 6. Never

- Ask for a hand act in the chat text instead of the window; take their press as proof; leave a request open after the task went
  another way; hide a failed act — name it first, then the next request.
