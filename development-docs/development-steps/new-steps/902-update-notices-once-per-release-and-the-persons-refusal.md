# 902 — the node tells the person about a new Fractera release once, and keeps their refusal (INTAKE)

**Roma 3118 (2026-12-03 11:45, Telegram, verbatim):** «Слушай это просто замечательно я сказал серверу посмотри обновление и поставь. Он тут
же прислал ответ и начал установку выглядит офигенно хочу немножко развить эту идею Давай в нашу инструкцию для элементов добавим
требования в начале сессии проверять вышло ли новое обновление и коротко уведомлять агента что: – у фактора вышла новое обновление, вот
краткое содержание: бла-бла-бла если хотите можем сейчас получить это обновление. Это займёт около 10 минут вашего времени. Или вы это
можете сделать в любое время просто скажите поставить обновление Fractera. – – Сделать наверно это нужно кратко инструкция плюс навык? И
ещё у нас же инструкция содержит две части та часть которой не изменяемые и та часть которой изменяемая возможно если пользователь скажет
что-то вроде: да задолбал ты меня обновлениями не буду я ничего ставить, то тогда нужно будет поставить это его решение в его части
инструкции? И тогда наша основная инструкция должна иметь такой блок: но если пользователь отказался от установки уведомлений и об этом
сказано в пользовательской части инструкции не предлагать обновления в течение одного месяца. Затем мягко спросить что: я помню что месяц
назад вы отказались от обновлений но хотел бы вам сказать что за этот месяц вышло около 30 новых обновлений и возможного измените свое
решение хотите установить или не беспокоить вас? Если он говорит не беспокоит то снова записать инструкцию давней уже информировать а
втором отказе и каждый отказ фиксировать с датами? Как ты думаешь о такой Fitch стоит ли её добавить? Это и для нативного и кастомного
элемента и для корня? Это вопрос к размышлению потому что я не уверен что элементы должны задумываться о состоянии ядра или должны? Что
делать если элемент ждёт обновления который сам же и заказал? Мне кажется что нужно с обновлениями действуй также как и с магазином, это
должно быть частью инструкции ядра что элемент вправе выпустить обновления?»

**My answer 3119 (proposed shape, waits for his word):** the node's update is spoken of ONLY by the main agent (one act for the whole
node, the architect decides; 13 bots would spam; an element does not see the core; an app of its own has another owner). Model-free: one
line per new release into the main chat (the notes' 3 points, «now, ~10 min» or «скажи «поставь обновление Fractera»»). A refusal is kept
with its date — in the node's data (the script is silent) and one line in the person's block; 30 days, then one soft question with the
count of missed releases; every refusal dated; a release marked «security» comes once even in silence. An element waiting for its own
ordered fix: its creator report's id → the core tells that element «your fix arrived in 1.3.x». An element's template update (a new
template tag) is the element's level — its agent may offer it to its own owner. Idea taken from samber/changelog-writing: the notice says
whether the release needs anything from the person. Planned after 901-3.
