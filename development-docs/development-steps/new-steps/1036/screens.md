# 1036 — the twelve screens, with every word on them

390 px, light, drawn on the live pages of «Рома 2» (`localhost:24692/ru/tg`, `/tg/settings`, `/tg/cron`): the page is real, only the new piece is put into it. The chat is drawn as his own Telegram shows it. Script: `logs/1036/stills.mjs`; pictures: `logs/1036/stills/`. Contrast is judged by the eye: his words of 19 December, «контраст на хуй».

All the hours below are counted, not invented (`logs/1036/zones.mjs`).

## A. The first start: the server in Madrid, the person in Vladivostok (29 December 2026, Tuesday)
1. **The home, the widget on top** (under the search, above «Сегодня»: what «today» is depends on it). Small: «Текущее серверное время». Large: «14:24:31» with the seconds running, over it «29 декабря, вторник». «Совпадает с вашим?» Keys: «Да, совпадает» · «Изменить».
1a. **«Да, совпадает» pressed by mistake:** orange edge, «На этом телефоне 23:24, а вы подтвердили 14:24», «Который час у вас на самом деле?», two keys: «23:24 Владивосток» · «14:24 Мадрид».
2. **«Изменить» pressed:** the same widget, the list under the keys, scrolled inside. First, apart: «Владивосток · 23:24 · на этом телефоне». Then from west to east, every one of the 61 clocks: «Паго-Паго, Мидуэй 02:24» · «Адак 03:24» · «Гонолулу, Таити 03:24» · «Маркизские острова 03:54» · «Анкоридж, Джуно 04:24» · «Острова Гамбье 04:24» · «Лос-Анджелес, Ванкувер 05:24» · «Питкэрн 05:24» · «Денвер, Калгари 06:24» …; Madrid's row: «Мадрид, Париж, Берлин 14:24 · часы сервера».
3. **A zone chosen:** the list is closed. «29 декабря, вторник» · «23:24:52» · «Владивосток» · «Теперь совпадает с вашим?» · the same two keys.
4. **Confirmed:** the widget is gone, the home as it is; in its place for this day one thin line: «Часы ваши: Владивосток, 23:25».

## B. The settings and the flight to New York
5. **The foot of «Настройки»** (still in Vladivostok), a group «ЧАСЫ»: «Ваше текущее время» · «23:31:08» smaller than on the home · «29 декабря, вторник · Владивосток» · «Изменить».
6. **The list open there** (3 January 2027 in New York, the phone has turned itself): the clock still says «01:10:22 · 4 января, понедельник · Владивосток»; first in the list «Нью-Йорк, Торонто · 10:10 · на этом телефоне».
7. **After the change:** «10:10:40 · 3 января, воскресенье · Нью-Йорк»; three facts: «Часы идут по Нью-Йорку» · «Всё, что повторяется, пойдёт по нему: 2 записи» · «С датой, оставлены по Владивостоку: 2 записи. Прозвенят вовремя, по Владивостоку».
8. **«Cron» with the marks of the place,** by New York's wall, under the page's own headings «Сегодня» and «Все задачи»: «Проверить почту — каждый день — 08:00» · «Позвонить маме — 4 января — 23:00 — оставлено по Владивостоку: 5 января, 14:00» · «Ужин с Томом — 6 января — 19:30 — создано в Нью-Йорке» · «Оплатить аренду — 9 января — 19:00 — оставлено по Владивостоку: 10 января, 10:00» · «Встреча в Лондоне — 12 января — 05:00 — по Лондону: 10:00» · «Зарядка — каждый день — 07:30».
9. **The notice in the chat,** 4 January, 23:00: «⏰ Позвонить маме» · «Вовремя: оставлено по Владивостоку, 5 января, 14:00. У вас сейчас 23:00.» Key: «Открыть».

## C. The person has moved: Madrid yesterday, London today (5 January 2027, Tuesday)
10. **The home, the widget back on top,** with an orange edge: «Вчера вы были в часовом поясе Мадрид, сегодня вы в часовом поясе Лондон» · «5 января, вторник» · «09:12:08» · «Лондон» · «Совпадает с вашим?» · «Да, совпадает» · «Изменить» · under them the quiet key «Остаюсь по Мадриду».
11. **The chat, the alarm,** in his words: «⚠️ Вчера вы находились в часовом поясе Мадрид, сегодня вы находитесь в часовом поясе Лондон. Нам нужно синхронизировать часы для дальнейшего взаимодействия. Пожалуйста, выберите из списка ваш текущий часовой пояс.» Under the input line the list as keys, scrolled: «Лондон · 09:12» · «Остаюсь по Мадриду · 10:12» · «Паго-Паго · 22:12» · «Адак · 23:12» · «Гонолулу · 23:12» · «Маркизские острова · 23:42» · «Анкоридж · 00:12» · …
12. **The chat after the choice:** his bubble «Лондон · 09:12», the answer: «✅ Часы идут по Лондону, сейчас 09:13. Всё, что повторяется, пойдёт по Лондону. С датой остались по Мадриду 2 записи и прозвенят вовремя: «Звонок в банк» 7 января в 12:00 по Мадриду, у вас это 11:00; «Забрать машину» 8 января в 18:00 по Мадриду, у вас 17:00.» The list under the input line is closed.

Geochron's section (part 9) gets a still of its own later, before its code.
