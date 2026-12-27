# 1026 — his places are seen where he looks for them (recorded 27 December 2026, NOT begun; the test comes with the walk of 1024)

**Roma, Telegram 5222, 14:52, with a screenshot of the screen «Geo» of «Рома 2» (`data/main-agent/screens/1026/his-geo-27-dec.jpg`: 0 reminders, 0 in the radius, 0 worked today, «Ты здесь · точность 8 м», «Напоминаний по месту пока нет»):** «Кажется обнаружил проблему но возможно она не имеет никакой связи с текущей работой. Дело в том что когда мы создаем дела эти дела создаются с определёнными точками в пространстве и мы иногда добавляем их в процессе работы. Предполагается что доступ к этим настройкам есть во внешнем инструменте доступным с главной страницы приложения я уже добавлял как минимум дом и магазин ожидал что здесь на этой вкладке они будут отображаться но возможно либо они не соединены либо вообще не сохраняются. Запланируй тест на будущее и исправление если тест не подтвердится»

**The goal, one sentence:** every place he has named, his home, a shop, is found on the screen he opens for places, with the matters it belongs to, and can be mended there.

## What is true today (read in the code of the HQ, my copy of 26 December; his live data NOT looked at)

- **Three stores, and the screen reads the third.** `tg_my_places` with its card `tg_place_cards` (home, work, other; the address): the places he keeps, written by `lib/projects/my-places.mjs`. `tg_event_places`: the point of one event, written when a matter gets its place. `tg_place_reminders`: «remind me when I am near…». The screen «Geo» (`widget-dynamic-tg-geo`, «Напоминания по месту») shows the last alone.
- So a home and a shop may be kept well and still be absent from it: «not connected» is likelier than «not kept». A guess until the test: a shop chosen for one errand may stand only on its event.
- `listMyPlaces` is read by «Карта дня», the planner and the maps. Whether any screen lets him see and mend the list is the first thing to look at.

## The test (nothing is built before it)

1. **Kept?** On a bench with its own base: a matter by the planner, «где?» answered once with «Дом» and once with a shop from the map. Which of the three stores holds each, with what name and point. The same count on his live element: how many rows in each, never a name or a point in my window.
2. **Seen?** The same two places on «Geo», on «Карта дня», on the home: where a person finds them in one press. Expected by him: on «Geo».
3. **Negative:** a place of a cancelled matter, the same shop named twice, another person's place in one element (`owner`): never doubled, never shown to a stranger.

## The mend, if the test does not hold

- «Geo» opens with «Мои места» above the reminders: the name, the address, in which matters it stands; a press opens it on the map with «Изменить» and «Удалить» (the doors `tg/api/places` are there).
- A place that stands on one event only is offered once: «Запомнить «…»?», as his place flow of 3426 does.
- An empty screen says what it waits for: places apart from reminders.
- A still at 390 px to him first, drawn on the live screen; then the code, in kub97, and with the next release in the template.

**Where it stands in the order:** the test in the same hour as his walk of 1024 (kub97 is free then, minutes, no paid call); the mend after his «да» to the still, one work at a time in kub97: the letters in the matters go first, unless he says otherwise.
