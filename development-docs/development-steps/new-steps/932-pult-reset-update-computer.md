# 932 — the Pult: «Сбросить контекст», the update in «Ждёт вас», «Этот компьютер» with element archives

Roma, Telegram 4600 (2026-12-08 09:54 Canary), verbatim (the core of it): «сделали кнопку сбросить контекст … внутри нашей карточки которая
показывает исполнение контекста на первом экране. Обязательно подтверди мне что ты загрузил тот же самый навык который строит этот панель …
модальное окно в котором будет два режима сброса: Жёсткое и мягко … жёсткий с делает сброс без письма для будущей сессии мягкий сброс
содержит письмо агенты самому себе»; «Уведомления ждёт вас должно показывать обновления … Логика появления такая же как и на веб то есть
пользователь может скрыть эту карточку»; «ещё одну карточку этот компьютер мониторинг системы … сколько всего на сервере памяти и сколько
… занято и свободно … кнопка проверить который будет показывать предыдущее состояние до такого момента пока пользователь не нажмёт
проверить … ниже … слайдеры для каждого элемента, в том числе процент от общей памяти системы … справа кнопка скачать архив … Скачать
архив и загрузить архив каждого элемента тоже важно»; «начал эту работу с проектирования дизайна … четыре больших шага».

The skill: `interface-design` (the Pult's own: `lib/node/tg-app/page.cjs` head, «redesigned 2026-11-17 by the skill interface-design»),
loaded this session; `.interface-design/system.md` read.

## 932-1 — plan and screens (THIS substep)
Mocks from the Pult's real markup (`html('ru')`) with the live state and the live `/api/node/machine` — sources `logs/932-mocks/`
(`node logs/932-mocks/mkpult.cjs <dir> main|reset|computer|upload`, state.json + machine.json in <dir>); screenshots at 390:
logs/eyes/2026-12-08T09-57-01-972Z.png (main), 09-57-05-975Z (reset), 09-57-49-364Z (computer), 09-57-13-549Z (upload).

Roma 4608 (10:04): «Карточки получили слишком пузатые … вместо текста лучше просто рисуй иконку перезагрузка для сбросить контекст, и для
кнопки проверки памяти также справа пусть будет эта же иконка а слева дата когда проверялась последний раз»; «стрелка вниз очень слабо
напоминает … скачивание архива … может быть с иконкой базы данных … явно использовать словесную форму: Выгрузить данные. Загрузить данные».
Mocks v2 (10:05): main 10-05-04-865Z, computer 10-05-08-545Z, the element's data window 10-05-12-482Z, upload 10-05-16-108Z — icon
buttons (lucide rotate-ccw, database) inline SVG in the head line of each card; the element row's database icon opens «Данные элемента»
with «Выгрузить данные» / «Загрузить данные».

Roma 4616 (10:12): «нужно явно указать название карточки: система … иконку … как иконку дашборд … открываем тот экран … там уже будет
нормальная кнопка проверить ресурсы и именно эта кнопка будет вызывать состояние слайдера на обложке»; «все системные должны быть
объединены в одну группу … скачал и загрузил сразу полностью всё таким образом отделить пользовательские данные от системных».
Mocks v3 (10:13): cover 10-13-35-127Z, «Система» 10-13-38-973Z — groups «Ваши элементы» (registry kind user: root, cck60, a7v66, k9u76,
dqtfc — each its database icon) and «Системные» (kind core + the core + services, no buttons) with ONE «Данные системы» card: «Выгрузить
данные системы» / «Загрузить данные системы» (the base: the node-remove archive door). My proposal: the node's keys NOT in that file (it
passes the phone) — re-entered by secure forms on the new server; custom elements' store rows travel with the system data.

## 932-2 — «Сбросить контекст» (main agent's context card)
- A soft button at the bottom-right of the context card → a Pult window (the Pult's one window kind, Telegram «Назад» closes it): the fill
  line, «Мягкий» (primary — the agent writes its letter, then `session -- clear --continue`) and «Жёсткий» (`session -- clear`, the fresh
  session waits for words), «Отмена». Door: the Pult's POST action `reset` {mode: soft|hard} → the same code as the node command
  «очисти контекст» / «подготовь к сбросу» (lib/agent-kit/commands.json), never a second implementation.
- Proof: a soft reset of the main agent leaves a new letter and the fresh session goes on from it; a hard one wakes nothing.

## 932-3 — the update in «Ждёт вас»
- A tile of its own (green edge) when `bannerView` (lib/deploy/update-banner.mjs, the web's one function) says forkBehind / nodeBehind /
  failed / refused / interrupted; running — the existing «updating» strip; «even» — nothing. «Обновить» = the web banner's act through
  `/api/node/update` (the press is the yes to the core build); «Скрыть» — a day, like the web's snooze, kept by the node (the Pult has no
  reliable storage per device).
- Proof: with a release on the fork the tile shows, hidden it stays hidden for a day; with nothing new it is absent.

## 932-4 — «Этот компьютер» and element archives
- On the first screen after «Ждёт вас»: memory %, a bar, used/free, the time of the last measurement, «Проверить» (asks `/api/node/machine`
  only on the press; until then the last measurement kept by the node). Tap → a window: the same card + «узел Fractera — N», the
  machine (processor, disk, system, uptime), «Память по элементам» — every element and the core by name, MB and % of all memory, the bar
  relative to the largest; tunnels and the guard folded into «Службы узла»; ⤓ on the right of every element (not the core, not services).
- ⤓ — a NEW door: the element's archive — its folder (git included, no node_modules/.next) and its data `data/services/<id>` — streamed
  like `node-remove/archive` (tar -czf -), no file left on disk; opens in the phone's browser (Telegram cannot save a file itself).
- «Загрузить архив элемента» — a NEW door: the archive names its element (a manifest inside); a window shows file, element, date, size;
  «Восстановить из архива» moves the current folder and data to data/backups (never deleted), unpacks, reinstalls that element. A live
  element's restore is the person's own press, like a deletion (CLAUDE.md §6).
- Open question for Roma: the element's stores (its tables, files, vectors in the native stores) — in the archive now, or a second step?
- Proof: download → restore into a probe element → the same commit and the same data back; a negative control: an archive of another
  element or a broken file is refused.
