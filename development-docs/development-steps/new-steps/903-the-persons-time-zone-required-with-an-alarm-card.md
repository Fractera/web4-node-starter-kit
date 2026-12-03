# 903 — the person's time zone: required, asked by an alarm card, read by one method (INTAKE)

**Roma 3120 (2026-12-03 11:47, Telegram, verbatim):** «В пользовательской части инструкции обязательно добавь запрос на который пользователь
должен ответить и до этого момента должна висеть тревожная карточка какое у него время. Потому что у одного сервера могут быть элементы в
разных странах и мы во многих местах говорим вещи связанные с временем поэтому пользовательской части инструкции я бы оставил информацию о
пользовательском часовом поясе, в то время какосновная инструкция должна требовать сделать соответствующую запись без этого элемент должен
содержать тревожную карточку но возможно это не часть инструкция часть какой-то другой настройке она же у нас есть в CONFIG? Значит просто
мы требуем её существования? И инструкции даем метод для чтения даты?»

**Measured (11:50):** `APP-CONFIG` has `timezone: ""` (schema, defaults); nothing reads it; it is the SITE's zone, not a person's.
`npm run remember -- … --remind-at "<YYYY-MM-DD HH:MM>"` passes a bare local time with no zone to the memory element
(`scripts/node-commands.mjs` 185); the element's code is not read by the core, so on a UTC server (fractera.ai) the reminder most likely
fires at UTC — to be proven by effect in this step. `lib/node/tg-build-notice.cjs` prints times as «HH:MM UTC».

**My answer 3121 (proposed shape, waits for his word):** the zone is the PERSON's data, beside their language: IANA name in the bot's
`person.json` (each bot's person, so an element in another country carries its owner's zone). The system instruction requires it; until
it exists an alarm card «Какой у вас часовой пояс?» waits — the Pult detects the phone's zone and offers «Europe/Madrid — верно?», one
tap; the card closes by the node's check that the zone is written. The same command writes one line into the person's block for the agent
(«Часовой пояс человека: Europe/Madrid (с 2026-12-03)»); scripts, reminders and notices read the zone by one method, no model.
Ordered BEFORE 902 (reminders depend on it).
