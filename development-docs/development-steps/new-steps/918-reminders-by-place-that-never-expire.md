# 918 — reminders by place (geo), INTAKE — answer Roma after the 917 cycle (his word)

**Roma, Telegram 4047 (2026-12-06 10:37 UTC, verbatim):** «В следующем задаче связанные с географическим положением будет являться
напоминание по geo. Отчасти это cron, ну в отличие от него эти события не исчезают во времени. Представь : пользователь оставляет себе
напоминание – больше никогда в этом ресторане не заказывать ужин. Или другая ситуация пользователь находится в Париже запланировал
посещение Лувр но не смог это сделать и уехал наша система закрывает цепочку планирование в про активности и устанавливает
автоматическое напоминание пользователь выразил сожаление о том что не смог завершить дело запланированное в этом месте. А дальше
например по таймеру один раз в 15 минут включается механизм отслеживания географического положения и связанного с ним на пересечении
ближайшего пространства например в радиусе 1 км один раз в 15 минут, радиусе 5 км один раз в час, в радиусе 10 км один раз в сутки
цепочку запросов чтобы в конечном итоге пользователь получил что-то вроде: – О вы снова в Париже на этот раз мы точно сможем попасть в
Лувр не так ли запланируем визит? – Я заметил что мы находитесь недалеко от места где вы оставили себе напоминание: никогда не
заказывать ужина в этом ресторане. Просто хотел напомнить. – Дай оценку ценности таких кейсов, скажи как ты думаешь это хорошее от
стройка от конкурентов?? Скажи мы сможем такую построить прямо сейчас? Скажи на что стоит обратить внимание? Жду ответа тогда когда
тебе удобно после завершения определённого цикла разработки чтобы тебя не отвлекать или можешь поставить это новый шаг»

## Facts already measured (917) that the answer must carry
- A point reaches the node ONLY while the Mini App is open (Telegram LocationManager, core.telegram.org/bots/webapps); the official
  Telegram plugin of the agent drops location messages and live-location edits (telegram@claude-plugins-official 0.0.7 server.ts);
  the node's idle poller asks only message and callback_query. So «every 15 minutes in the background» has no source today.
- Possible sources to weigh: Telegram live location «until I stop» to a bot whose updates WE read (a native element «Места» owning
  its own bot's getUpdates with edited_message — a second consumer of a bot conflicts with the plugin's polling: a separate bot);
  a phone companion app (iOS/Android geofencing, region monitoring — battery-friendly OS geofences instead of timers); opening the
  Mini App (point on open, the «open» mode of 917).
- The law «behaviour nobody ordered — timers, polling — only by the architect's word»: Roma's word here IS the order, but the price
  (battery, privacy, a resident process) must be said; OS geofences beat 15-minute timers.

## Resent (Roma, Telegram 4068–4069, 2026-12-06 11:10 UTC) — «хочу понять что ты его зафиксировал … и оно не конфликтует с текущей разработкой»
The same words as 4047, kept above. No conflict with 916/917 — they are its foundation, and the plan links to them: a reminder by place
is a matter's NEXT CONTACT BY PLACE instead of by time — the card «Следующий контакт» of 917-8 gets a third face («когда будешь рядом с
Лувром» in place of a date), its «Другое время» / «Не напоминать» keep their meaning; the place is 917's (a step's place from the
person's words or the track, `tg_places`); the Louvre is a planned step left undone with its place, the restaurant a decided step
«никогда не заказывать здесь» with its place. Still the crux: the background point (the Mini App gives a point only while open).

## The answer sent (Telegram 4076, 2026-12-06 11:25) and the plan Roma asked for before the reset (4078: «сделать план детальный и
## потом после обновления контекста вернёмся ко второй части сразу же»)
Primary sources read for the answer: Bot API — a live location's `live_period` 60…86400 s or `0x7FFFFFFF` («can be edited
indefinitely»), each move arrives as `edited_message`; Android geofencing — 100 geofences per app, radius 100–150 m for best results;
Apple Core Location — no app monitors more than 20 conditions at once; Apple EventKit `EKAlarm.proximity` — iPhone reminders can fire by
place. No skill: the checked catalog 0, the open skills.sh 0 («geofence location reminder»). My pick sent on card 5f4e038b: stages 1 + 2
as one step; a phone app with OS geofences only if stage 2 proves its worth. Roma's «Хорошо» (4077) — confirm the card's answer first.

## Roma, Telegram 4088 (2026-12-06 11:50 UTC, verbatim) — the card 5f4e038b was MY opinion, not agreed; his own scheme
«Мы же с тобой не согласовали это было просто твоё мнение я хочу альтернативные решения? Я тебе предложил сделать решение которое будет
полностью управляться сервером Fractera. В чем его недостатки? В том что если пользователь выключил Telegram мини приложение его положение
узнать невозможно так? С другой стороны оно требует меньше зависимости от устройства? Но из информации о твоем решении я предположил что
ограничение в 20 напоминаний это не просто мало это капля в море и поэтому решение с такими маленьким количеством зависимости ещё хуже
плюс ты говоришь что это будет убивать батарейку это вообще неприемлемо. Я отталкиваюсь от мысли: хотите получить от архитектуры
максимум? Просто используйте её. Я отталкиваюсь от того что если ты пришёл в ресторан и достал и не включил Fractera, если ты не получил
уведомление о том что здесь нельзя заказывать еду то сам виноват. Лучше бы ты достал телефон хотя бы раз. Ну и следующее если человек
доставал телефон например час то нужно считать что пропущено несколько таймеров которые отвечают за ориентацию в низкой области. Значит
сразу же запускаем процесс так как был уведомление пропущено ищем соответствующие геопозицию на текущий момент связанные с ней
Напоминания. И да я с тобой полностью согласен о том что нужно добавить какую-то очень маленький радиус например 150 м который нужно
вызывать часто например каждые 5 минут чаще всего в этом диапазоне не будет никакихзаписи и так как это будет делаться без
искусственного интеллекта, если это будет делаться без искусственного интеллекта нам это ничего не стоит так?»
Consequences (12:55 Canary): cards 5f4e038b and 3a358456 dropped; the live-location measurement and the native element «Места» are OUT
(battery); no phone app (20 geofences). His scheme, said back on a card (his yes awaited before code): the element's server holds any
number of place reminders; a point only while the Mini App is open; radius classes 150 m · 1 km · 5 km · 10 km; at every opening all
missed checks run at once (his catch-up) — a 5-minute timer without a new point has nothing to check; one reminder once per visit (12 h
outside its radius); no model — free. My decisions, one line each: the point at an opening is taken silently only while an armed place
reminder exists and is NOT kept when «где я был» is off; the reminder message goes by the element's own bot with the file's button.
**Found on the live proof (dqtfc, 12:50):** 917's «Рядом» opens its window on the FIRST press — Radix activates a tab on mousedown, and
the same click reaches the re-rendered trigger whose `onClick` is the active press (`sorts.client.tsx` TgSortTabs); rides in 918's release.

## Roma's yes and the defect riding with it (Telegram 4098, 4100 — 2026-12-06 12:10–12:11 UTC, verbatim)
4098 (with a screenshot of «Тест для Ромы» on aifa.dev: the agent card, «bo…@gmail.com», 5 hours 100 %): «Строим так и сразу закрываем ещё
один дефект смотри что случилось: в Telegram мини пульт приложения для элемента кастомного возможно и любого другого у нас нету
возможности войти в подписку. То есть когда мы только устанавливаем у нас всплывает карточка с кнопкой войти в подписку. Но если вдруг я
хочу сменить аккаунт у меня этого инструмента нетупоэтому нам нужна кнопка сменить подписку». 4100: «Сама функциональность у нас существует
нужно просто подключиться к ней да? Противном случае я не могу сейчас использовать элемента у него кончилось подписка. Я хочу сменить
аккаунт. Показалось бы в этом блоке которые я тебе показал и нужна эта кнопка согласен?» Card 4662ea21 closed by «Строим так».
Measured 12:13 (Claude Code 2.1.337, a scratch home with a dummy credential): `claude auth login` over a signed-in home starts a new sign-in
and leaves the old credential untouched until a code is accepted — «change» needs no logout. The core already serves the form for any
state (`view=claude` renders csScreen at once; claudeLoginAction refuses nothing for a signed-in account); the gap is only the button:
the template's agent card shows «Войти» only when the account is out, the core's native Mini App and the Pult the same.

Substeps (each: plan → code → proof by two planes → commit; the template in its workshop, released with Roma's word):
0. **«Сменить аккаунт Claude» (4098, 4100):** the template's agent card (expanded, under «Модель» and «Усилие») when the core gives
   `signIn` and the account works (own, ok or limit) → the core's `view=claude` form; the core's native Mini App (element-page.cjs) and
   the Pult's main-agent card (page.cjs) the same, opening csScreen. Proof: eyes on the stand / the core page — the button, the form with
   a link; negative control: a node-account element shows no button (`signIn` null).
1. **The table and the command (custom template):** `tg_place_reminders` (id, thread, event, name, lat, lon, radius_m, words, kind
   note|plan, state armed|off, inside_at, fired_at, fired_n, created_at, updated_at) — the calendar stays time's one truth, a place is not
   time; `npm run projects -- near <file> "<words>" --place "<their name>" [--radius 150|1000|5000|10000] [--step <id> | --point
   <lat,lon>] [--kind note|plan]` (the point: the step's own place, the track at its time, or the file's last placed event); `near-list`,
   `near-off <id>`; `quiet` and done/cancelled switch them off (next.mjs quietFile grows by one call).
2. **The check at every point — his catch-up, no timer:** the place door's every point (an opening, «Рядом», a mark) → `dueReminders`
   (pure: armed, within radius, a new visit = no point inside for 12 h) → the element's bot sends the words with the file's button
   (sendWithButtons) and the file gets a `reminder` event with the place; the Mini App takes a silent point at its opening only while an
   armed reminder exists (`GET tg/api/place` says so), kept in the track only in mode «open». Negative controls: outside the radius, the
   same visit, a quiet file, no armed reminder (no point asked).
3. **The card's third face (tool thread-timeline 1.4.0 in the core, taken by the template):** `next.place` — «Следующий контакт · когда
   будешь рядом» with the place's name and radius instead of a date; «Другое время» turns it into a time, «Не напоминать» switches it off.
4. **The skill (proactivity, @C):** regret about a planned step left undone at a place («жаль, не успел в Лувр») or a «never again here»
   → the agent sets the place reminder itself, said in one line («напомню, когда снова будешь рядом с Лувром»); the location permission is
   asked once, by a press in the Mini App, never assumed.
5. **917's defect:** a second press opens «Считать расстояние» — the trigger remembers whether it was active at pointerdown.
6. Template prebuild + core release with Roma's word; the live proof with Roma: a marked place, he opens the Mini App there, the reminder
   comes.
