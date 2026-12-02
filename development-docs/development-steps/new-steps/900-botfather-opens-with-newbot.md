# 900 — BotFather opens with /newbot already typed (a blocker of Roma's server test)

**Roma 3055 (2026-12-02 23:12, Telegram, verbatim):** «Зафиксируй проблему которая у меня стала блокировщиком и не буду дальше проходить
тестирование вместе с текущими обновлениями зальешь ней обновления для исправления этого дефекта вот в чем дело: – я открыл сервер после
обновления, и это хорошо – я нашел сообщение в котором мне предлагается создать фабрику, и это хорошо – я перешёл в это сообщение и увидел
кнопку открыть бот отец, и это хорошо – когда я перешёл покупки, я попал в бот отец и это хорошо – но не было подставлены команда /newbot а
это значит пользователь должен был ввести эту команду самостоятельно а это сложно насколько я помню на нашем первом тесте команда уже была
подставлена и мне требовалось точности соответствии с инструкцией вставить только название и имя пользователя. Но когда я начал вставлять
название Telegram буду начал писать не об ошибках, то есть по нашей инструкции не сработало и тут два решения: – первые и правильное сразу
при нажатии на кнопку отец бота открывать отец бота и уже выполнить команду новый бот. – Вариант второй трудный: инструкции написать шаг
номер один открыть отец бота, шаг номер два выполнить команду новый бот. Я ожидаю что это обновление приедет вместе с шагами 898 и 899 после
этого я продолжу тестирование на сервере//ты мне не ответил что зафиксировал или не зафиксировал это обращение будет шаг 900?»

## Decision (his first, «правильное» variant)
- Telegram's primary source (core.telegram.org/api/links, «Public username links»): `t.me/<username>?text=<draft_text>` puts a draft into
  the chat's input. A link cannot SEND a message for the person — the draft is the most a link can do; the person taps «Send».
- Every «Открыть @BotFather» opens `BotFather?text=%2Fnewbot`; the step's hint says the command is already in the input — just send it.

| # | Result | Proof |
|---|---|---|
| 900-1 | The Pult (factory window + an element's bot window): `bsTg(FATHER_NEWBOT)`, words ru/en — DONE in code | module loads; on the phone: the draft stands |
| 900-2 | The panel's factory card link (`person-asks` route `where`) — DONE in code | the card's link carries `?text=%2Fnewbot` |
| 900-3 | The guide sent to another person (`guideText`) — DONE in code | the text carries the link |
| 900-4 | The panel's «Telegram-бот агента» page of every element (`telegram-channel.client.tsx`, the agent kit) — next interface pass, with 898-4 | agent-kit:update for all groups |

Rides in release 1.3.11 with 899 and 898 (his words).
