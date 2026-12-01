# 886 — every marketplace text exists in English, whatever the person's language

**Roma 2608 (2026-12-01 12:28 UTC), verbatim (the language part):** «Я перешёл на вкладку рекомендации и действительно увидел в
рекомендациях этот стартер. Переключи на английский язык для того чтобы проверить что тексты дублируются на двух языках оказалось что
название и описание остались только на русских языках. Должно существовать важное правило независимо от того какой язык у пользователя в
системе английский язык должен существовать во всех кейсах связанных с маркетплейса. Это ошибка которую тоже нужно зафиксировать»

Status: recorded, not planned. A starter's name and description come from the store (search v2 rows, `lang` of the request) and are kept
by the client per row in the language they came in. To build: the standard carries `name` and `description` in en (and the person's
language) for every row; the client keeps both and shows the page's language; the store's catalogue has English for every starter
(the author's application gives it). Proof: the same row in /ru and /en shows its own language; negative — a row without English is
refused by the store's application.
