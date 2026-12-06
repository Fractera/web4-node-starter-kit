# 917 — where every event happened: one track «when → where», events placed by their time (INTAKE)

**Roma, Telegram 4026 (2026-12-06 10:00 UTC, verbatim):** «все события которые мы фиксируем в наши архитектуре они так или иначе
всегда должны быть связаны с географической точкой … Например пользователь говорит сегодня на встрече мой партнёр Миша предложил
поработать стратегии продвижения нашего проекта в Google … Спустя год я говорю: расскажи мне о всех встречах а точнее где они
происходили в прошлом году когда шло обсуждение поискового продвижения нашего проекта. И сможешь ли ты мне после этого вернуть
информацию о том что например там я говорил например с тем?» **4027:** a forwarded analysis by another Claude (Telegram Mini Apps
LocationManager, «пиццерия рядом») — «может быть правдивая может быть не очень».

## Measured (2026-12-06, model-free)
- Diary rows (`lib/agent-kit/memory/record.cjs`): { t, agent, session, who, via, user?, text } — no place; recall reads the last 12
  months only (`recall.cjs` MONTHS = 12).
- Matters (`tg_nodes`, `tg_thread_events`): time, text, parties — no place. Interests: no place. Telegram messages: no coordinates.
- Deep memory (memory starter `lib/memory/messages.mjs`): scope_at, scope_lat, scope_lon, scope_radius_m, scope_place, scope_source
  ∈ said|exif|device|guess (contract 2.2.0 «телефон присылает точку»); nobody sends coordinates today; no EXIF reader found; no
  radius search found; place only from words or history («то кафе»). Off by default — cannot hold a track that takes a point any minute.
- core.telegram.org/bots/webapps (fetched): LocationManager Bot API 8.0+ (2024-11-17) — init, getLocation(cb → null if not granted),
  isInited/isLocationAvailable/isAccessRequested/isAccessGranted, openSettings only on user interaction; only while the Mini App is open;
  permission per bot. core.telegram.org/bots/api: live location `live_period` 0x7FFFFFFF — updated indefinitely; `request_location`
  keyboard button (private chats).

## Proposed shape (my pick, sent 4028; card 0d59d98c asks the mode)
One native element «Места» (places): a track «when → where» from the Mini App (LocationManager), Telegram live location and photos;
human names (an address by an outside maps hand — to be chosen from its primary source; the person's own names «офис Миши»); answers
«where at time T» and «what near X». Every store joins by time — no coordinate columns copied into each store (a second copy of a
store's job is a defect). Privacy: on the node only, never in git, erased by words. Modes: a point at an event / a continuous track.

## A map button on a timeline step (Roma, Telegram 4030, 2026-12-06 10:11 UTC)
His words: «подсвечивал в карточках хронологии маленькую кнопку … показывать выбор карт которые могут существовать на устройстве? …
Если это нельзя получить то просто автоматически отправлять пользователя сайт Google карты тоже приемлемо?»
Measured from the primary sources: a Mini App has only `openLink(url)` — «opens a link in an external browser», only on a user's
interaction (core.telegram.org/bots/webapps) — no app chooser. Google Maps URLs (developers.google.com/maps/documentation/urls/get-started):
universal, no API key, open the Google Maps app on Android and iOS when installed, else the browser —
`https://www.google.com/maps/search/?api=1&query=<lat>%2C<lon>`. The bot can send a native place (`sendVenue`, Bot API); Telegram's own
client opening it with other map apps is client behaviour, NOT in the Bot API — to check on Roma's phone before promising.
Planned (sent 4031): a step with a place shows «📍 На карте <place>» → «Google Карты» (openLink) · «Прислать место в чат» (the element's
door → its bot's sendVenue).

## The top selector of Projects, everywhere (Roma, Telegram 4032, 4034/4038; one task with the places — «все это вместе группировать одну задачу»)
His words (4032): the tabs «все · популярные · актуальные» live only on the top; «они должны существовать всегда и везде»; default
«актуальные»; «все — бессмысленно. Вместо неё должна быть последние … которые последний раз обсуждали в чате»; a fourth «рядом» —
«задачи поблизости ко мне»; four do not fit — icons, my choice. 4034: «географическую позицию мы пишем каждой карточке … сортировать по
отношению к первой записи … или … к последней карточке … небольшой модальное окно … по первому событию или … по последнему событию».
Mock (sent 4036-4037, 4041-4042; logs/eyes/917-tabs-mock.png, 917-nearby-mock.png): 🔥 Актуальные (default: red first, then the nearest
contact; finished hidden) · 🕘 Последние (by the last event, finished included) · 📈 Популярные (records and site pages) · 📍 Рядом ▾
(matters with a place, nearest first; LocationManager asked once; a second press opens a small window «от первого / от последнего
события», default last, remembered). The active tab shows its label. «Все» goes; empty directions reachable by «Все направления» on the
Projects home; the item and folder levels' «Новые · Активные · Срочные» become the same four. The three numbers unchanged.
Card 60977dfc waits his yes; 916 is released together with 917 (one template release).

## Roma's «Превосходно! В работу» (4043, 10:22 UTC) — the plan, and a correction measured in code
- Correction (sent 4044): the official Telegram plugin (telegram@claude-plugins-official 0.0.7, `server.ts`) handles only
  message:text/photo/document/voice/audio/video/video_note/sticker and callback_query — no location, no edited_message; the node's idle
  poller asks `allowed_updates: ['message', 'callback_query']` and answers only state. Live location in the bot chat cannot reach us; the
  plugin is foreign. Points come only from the Mini App's LocationManager.
- Modes (my pick taken under his go): default — a point when the person presses «Рядом» or «Отметить место»; on their word — a point at
  every opening of the Mini App (permission granted, no prompt). Events placed by time from the nearest point. Names from the person's
  words (`--place`); reverse geocoding = an outside maps hand, asked by `need` later.

## Substeps
1. Four tabs everywhere (🔥 Актуальные default · 🕘 Последние · 📈 Популярные · 📍 Рядом), the active labelled; «Все направления» on the
   Projects home; item/folder sorts replaced. Server sorting for rows at every level.
2. The track in the element's own DB (`tg_places`); door POST `tg/api/place` from the Mini App; the mode switch.
3. Events placed by time (nearest point, a window); `--place "<name>"` on add/event; a step shows its place.
4. «Рядом»: the point at the press, distances to the first/last event place, the AppDialog choice remembered.
5. «📍 На карте»: Google Maps URL by openLink; «Прислать место в чат» — the element's door → its bot's sendLocation.
6. The skill: the agent's reply about a meeting or a shop carries «Отметить место»; the mode is offered once.
7. Template prebuild, stand eyes, released together with 916.
8. **916's debt — the timeline in the approved card look** (Roma, Telegram 4056, 2026-12-06 10:47 UTC, with the mock's picture: «ты
   как будто мне присылаешь скриншоты из Старых навыков … конечно же нужен красивый дизайн карточки хронология хотя всё остальное у меня
   полностью устраивает … карточку хронологии я должен быть уверен что ты делаешь в новом стиле»). The mock he approved in 4004
   (`file.html` of the 916 session) was carried as content only (the next contact on top, a step's video), its look not: the steps
   stayed the 912-3 rail list. Now, in the tool `thread-timeline` 1.3.0 (core `_tools`): every step its own card — a dot in its
   status colour + its story label («С чего началось» for the oldest, «Что решили», «Вы сказали» …) and its time on the right; the
   title; `got` as the paragraph and `result` as points; the media; the place line; the status at the bottom; the fold (3624, 3650)
   keeps the task and the caller's actions («Отметить место здесь», «Перейти в чат»), one open at a time (3655), branches and the
   diagram (3656) as they were. The next contact: tinted in its tone with a ring, the day large and the hour in the tone, the question,
   and the mock's two buttons — «Другое время» (an AppDialog: quick minutes or the person's own; the entry keeps its mode and words)
   and «Не напоминать» (the file goes quiet, as `projects quiet`) through a new door `tg/api/next` on functions shared with the CLI.
   Tones are roles (`--timeline-done|active|planned|late`, the theme's tokens by default); the Mini App maps them to its tiles.
   Proof: unit tests of the shared functions with a negative control; eyes at the Telegram width, both themes; screens to Roma first.
