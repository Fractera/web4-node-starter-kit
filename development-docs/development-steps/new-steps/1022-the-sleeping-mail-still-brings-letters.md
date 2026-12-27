# 1022 — the mail asleep still brings letters (recorded 27 December 2026, NOT begun; after the mail)

**Roma, Telegram 5149, 11:58, word for word:** «Одновременно с этим или после подумай о такой вещи как остановка почты элемента из-за отсутствия памяти. Это означает что когда не хватает памяти некоторые не используемые или редко используемые элементы будут выключаться но это не означает что пусть должна перестать работать это означает что она должна перестать присылать сообщением мгновенно и начнёт присылать их по крон событий верно? То есть возможно это интеграция с ядром я не очень хорошо понимаю архитектуру где живут эти крон события но даже если почта выключена она должна просыпаться каждые 10 минут отрабатывать и при необходимости выключаться мы это хорошо понимаем это запланировано в работе проверь. Если пользователь выключить или система выключить почту письмо всё равно должно быть доставлено не сразу верно? Скорее всего это отдельный шаг разработки».

**What is true today, checked in the code that hour:**
- «Почта» (cyj9t) stands as `manual` in `npm run load` («вручную», 111 MB): the load rule never puts her to sleep, only a person's word turns her off.
- Her look every ten minutes is called by her own one-minute clock (`lib/cron/runner.ts`, her `plan/part-1.md`, 2.6). It lives in her process and stops with it. Turned off, nobody wakes her; the letters wait in Gmail and `mail_marks` takes her on from the same place, so nothing is lost and nothing is told.
- The core's alarm is `lib/web4-items/calendar-wake.cjs`: once a minute it reads the calendar of every sleeper (`element-calendar.cjs`) and wakes it two minutes before an entry. The repeats are once, daily, weekdays, weekly, monthly, yearly: nothing within a day. It wakes those asleep (by the rule or born asleep), never those a person switched off.
- 6.8 of 16 GB were free: no hurry here, it matters on a small server.

**The shape (mine; told to him at 12:00, points 1–2 are his own scheme, point 4 waits for his answer):**
1. **The core:** an element may say «wake me every N minutes» in its own data; `calendar-wake.cjs` reads it beside the calendar, and the load rule may put such an element to sleep between two looks. A sleeper in the middle of a job says so already (996).
2. **«Почта»:** `auto` with `wakeOnCall`; on waking she looks at once, sorts, sends what is urgent, keeps the hour of the digest and the silence of the night, and sleeps again. The live signal of Gmail works only while she is awake; asleep, a letter comes up to ten minutes later.
3. **A cheaper look, to be measured first:** a small process that only asks Gmail whether anything is new (36 MB alone by her own measurement), and the server starts only when there is something.
4. **The person's switch has two answers:** «Экономить память» (asleep, a look every ten minutes) and «Остановить совсем» (nobody looks into the box).

**Proof when it is built:** asleep by the rule → a letter sent to the bench box is told within eleven minutes, and she sleeps again; the negative: without the new word nobody wakes her; «Остановить совсем» → no connection to the box for an hour. **The price is not reckoned.**
