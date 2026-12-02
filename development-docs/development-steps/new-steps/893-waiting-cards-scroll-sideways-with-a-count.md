# 893 — the waiting cards of a Mini App scroll sideways, with their count on top (Roma, 2026-12-02; INTAKE — after 892)

## Roma's words (Telegram 2827, 11:51, verbatim)
«Пожалуйста прокомментируй ещё одну вещь я тебя просил уже много раз но ты не разу не сделал и возможно это ограничены возможностями
Telegram мини приложения вот о чем речь иногда у нас накапливается очень много требований в приложении и из-за этого основная лента
смещается сильно вниз то есть каждой карточкой идёт одна под одной например в одной карточке введите ключ Telegram в другой карточке
введите ключ OpenNI в третьей карточке например введите ключ GitHub и так далее. Можем ли вы сделать слайдер горизонтальной прокруткой
можно использовать стандартную верстку и раздвигать пальцем единственное что нужно вверху написать сколько всего карточек сейчас ожидает
подтверждения. И эту часть интерфейса применить ко всем существующему у нас приложением для нативного шаблона кастомного шаблона, корня и
тебя– главного агента ядра»

## The shape (to check in the code before the plan)
- The «Ждёт вас» (waiting) section of every Mini App: the core's Пульт (main agent), a native element's Mini App drawn by the core
  (`lib/node/tg-app/…`), the custom template's `/tg` (and root, a custom element) — cards in ONE horizontal row (CSS scroll-snap, a finger
  swipe, no library), the count on top «Ждёт подтверждения: N».
- Telegram Mini Apps allow horizontal scroll in a page; a vertical swipe may collapse the app — check `disableVerticalSwipes` only if it
  bites. Find the one shared card list first (`parts_find`, «Ждёт вас»).
- Order: the core's Пульт + the native Mini App (core code) → the custom template `/tg` on the bench dqtfc → templates (Roma's script).
