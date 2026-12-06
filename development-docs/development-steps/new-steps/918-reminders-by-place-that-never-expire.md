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

Substeps (each: plan → code → proof by two planes → commit; the template in its workshop, released with Roma's word):
1. **Measure the source first (the crux, model-free):** a scratch bot from the node's bot factory; Roma shares his live location «until
   I turn it off» to it while walking 15 minutes; a scratch getUpdates loop (allowed_updates message + edited_message) logs every point:
   how often edits come moving and standing, the accuracy field, what happens when the app is closed. Kill the scratch bot after. This
   decides stage 2's shape — never build it on an assumption.
2. **Stage 1 — the next contact BY PLACE (custom template):** a table of the element's own `tg_place_reminders` (id, thread, step, name,
   lat, lon, radius_m, words, kind note|plan, state armed|fired|off, fired_at, created_at) — the calendar stays time's one truth, a place
   is not time; `npm run projects -- near <file> "<words>" --place "<their name>" [--radius 150|1000|15000] [--step <id>]` (the point from
   the step's place, the track at the step's time or «Отметить место здесь»; a city — a wide radius around it); `quiet` and done/cancelled
   switch them off (lib/projects/next.mjs quietFile grows by one call); a fired reminder is a `reminder` event of the file with its place.
3. **Stage 1 — the trigger without a timer:** every point the place door already gets (an opening in mode «open», «Рядом», a mark) →
   `nearReminders(point)` (distanceM of places.mjs): armed ones within their radius, not fired this visit (a visit — no point inside the
   radius for 12 h) → the element's own bot sends the words with the file's button (lib/projects/telegram.mjs sendWithButtons, like the
   calendar's nudge) and the file gets the reminder event. Test with negative controls: outside the radius, fired this visit, a quiet file.
4. **The card's third face (tool thread-timeline 1.4.0 in the core, taken by the template):** `next.place` — «Следующий контакт · когда
   будешь рядом» with the place's name and radius instead of a date; «Другое время» turns it into a time, «Не напоминать» switches it off.
5. **The skill (proactivity, @C):** regret about a planned step left undone at a place («жаль, не успел в Лувр») or a «never again here»
   about a place → the place reminder is set by the agent itself, said in one line («напомню, когда снова будешь рядом с Лувром»); the
   track's consent is the existing mode «где я был» — offered once, never assumed.
6. **Stage 2 — the background point: a native element «Места»** (`npm run create -- --native`, a hand to the outside world — law 3720):
   its code owns a location bot of its own (no Claude plugin on it — the plugin drops location and a bot has one poller); the person's
   live location stream lands there (only the latest point + a short track, retention 30 days — Roma's word on the number); custom
   elements register watches over an agreed i2i door (lat, lon, radius → «Места» calls the element's door `place-entered` once per
   visit), so no element polls and no timer ticks. Price said before the build: one resident process (measure its MB) and the phone's
   battery while the share is on.
7. Template prebuild + core release with Roma's word; the live proof with Roma: a marked place, he walks in, the reminder comes.
Questions only Roma decides: the scratch bot (factory, one press) for substep 1; the track's retention (my pick 30 days).
