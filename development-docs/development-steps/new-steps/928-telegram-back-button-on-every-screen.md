# 928 — Telegram's «Назад» works on every screen a Mini App reaches

Roma, Telegram 4516 (2026-12-08 00:16 Canary): «очень многие окна имеют такую же кнопку влево которая должна возвращать предыдущую вкладку
которая не работает и это серьезная проблема что решить её можно только при помощи полного выключения Telegram. Пожалуйста проверь все
вкладки назад на всех вкладках». Found in 927 (4511): the core's key form showed the back button and nobody handled it.

## The cause (code audit 00:20)
Telegram keeps the back button's state across a WHOLE-DOCUMENT navigation inside the WebView. A Mini App screen that navigates to another
document (not a client route) leaves the button visible on a page with no listener → dead, only killing Telegram helps.
- Custom `/tg` itself: `tg-bridge.client.tsx` handles it on every screen (three receivers + message; Back = the screen above) — OK.
- Dead: the core's key form `/api/node/secret-entry` (fixed in 927, 9a8dac2c); the core's Claude sign-in page `tg-app?el=…&view=claude`
  (opened by `tg-home-agent.client.tsx:74` with location.assign); the element's own pages outside `/tg` reached as a whole document — the
  site (`/ru`, the row «Открыть сайт», external), admin pages after a reload, any page with no `TgBridge`.

## Fix
- Core: every page the core draws for a WebView answers `back_button_pressed` (history.back(), or close when it is the first page).
- Template (custom): a small island in the language layout — inside Telegram and outside `/tg` it shows Back and goes to the Mini App's
  home; `/tg` keeps its own bridge.
Proof: eyes cannot press Telegram's button → a unit test of the receiver per page (the event → the action) + Roma's phone on each screen.
