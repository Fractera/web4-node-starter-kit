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
