# 896 — the domain is unreachable (Spain's Cloudflare blocks): say it where the person still is (INTAKE, not planned)

**Roma 2959 (2026-12-02 17:57, Telegram, verbatim):** «Как ты понимаешь во время футбольного матча в Испании а может быть в некоторых
случаях по каким-то другим событиям Ден который связаны с Cloud Flyer могут блокировать работу приложения. Можем ли мы запланировать
отдельным шагом реализацию задачи: Если домен недоступен то при открытии пульта или приложения будет написано информация в данный момент
ваш домен недоступен, если вы используете Cloud Flayer то это может быть связано с временными ограничениями на ваш IP-адрес. Чат
продолжает работать.»

## What I answered (2960)
- Inside the Pult page itself — impossible as asked: the Pult IS a page of the domain; when the domain is blocked the page never loads and
  Telegram shows its own error, where we write nothing.
- Possible, my pick: (1) the node notices it — its own check of the domain from the internet side (and the public list of LaLiga blocks,
  hayahora.futbol — memory spain-cloudflare-ip-blocks) when the person writes or opens the Pult — and says it in the CHAT, which works
  (Telegram is not blocked); the menu button's label may say «Пульт (домен недоступен)» while it lasts. (2) optional, heavier: a tiny Pult
  shell on a host outside Cloudflare that loads and shows the words when our domain does not answer.
- Not decided by Roma. After 894.

## Roma 3007 (2026-12-02 22:06, verbatim) and my answer 3008
«Если мне предлагаешь сейчас сделать промежуточный шаг для того чтобы разработать решение при котором во время матча у меня всё равно
работает и пульт приложения? … Это тяжелое разработка? Она без безопасно?» → no crutch before 894: a home node has no public IP and the
Free plan does not choose the zone's Cloudflare IPs, so no code reopens them. Options named: (1) the Pult's menu falls back to the
temporary address — medium, safe (Telegram signature), but /join, sign-in and element sites still need the own domain; (2) this step —
light, safe, after 894; (3) the real cure — a dedicated server, its DNS straight to its IP. My pick: WARP on the phone now, test here.
