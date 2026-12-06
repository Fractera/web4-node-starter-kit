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
