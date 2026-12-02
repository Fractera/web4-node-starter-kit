# 898 — «subscription inactive»: sign in to Claude from Telegram, for the core, native and custom elements (INTAKE, not planned)

**Roma 3034 (2026-12-02 22:40, Telegram, verbatim):** «Если пользователь получает элемент у которого уже есть разрешение поделиться
подпиской очевидно всё останется так как есть … Беда случится если у пользователя нет подписки. Или если это подписка неактивна по каким-
либо причинам в текущей реализации наш элемент не имеет возможности войти в подписку такая же проблема существует и у узла не так ли? Такая
же проблема существует у нативных элементов не так ли? А это значит что мы не до конца приблизились к автономной работе через Telegram не так
ли? Значит нам нужно разработать стратегия в которой у пользователя вместо информации о том какая у него подписка будет показано окно
аналогичное тому которое ты показываешь лимит исчерпан только здесь ты напишешь подписка неактивна очевидно что там можно сделать кнопку
которая откроют Telegram приложение которое поможет пользователю войти в подписку так как это у нас сделано на компьютере то есть
возможность получить код активации скопировать его прочитать подсказку что этот код нужно ставить в браузер телефона где активирована
подписка, получить токен и вставить его обратно. … Скажи мне своё мнение»

## My answer (3035) — the shape proposed, not decided
- Today: no account → the bot points to the web page «Подписка Claude Code» (works in a phone browser, not in Telegram; dead on a blocked
  domain); an account that dropped out (expired, logged out) is not told apart — «did not turn on»; the main agent without a subscription
  has nobody to speak in its bot but the model-free readers; natives the same.
- Shape: (1) the node tells three cases apart — none / inactive / limit (inactive = Claude's auth error at a session's start); (2) the
  Pult and the element's bot show a card «Подписка неактивна» with «Войти» instead of the account's e-mail; (3) «Войти» opens a Mini App
  screen: the node starts `claude auth login` in that element's (or the node's) Claude home, shows the link → the phone's browser where
  Claude is signed in → the code back into the screen → the node checks the sign-in and closes the card (`check claude:<id>`);
  (4) one mechanism for the core, natives and custom; on a server behind the wall as the element (skill server-wall §4); (5) the provider
  rule in one line: one person — their own subscription.
- Asked: record as 898 and plan right after the 894-5 rehearsal. Waits Roma's answer.
