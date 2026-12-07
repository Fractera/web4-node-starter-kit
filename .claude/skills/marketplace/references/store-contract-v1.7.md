# The Fractera store standard, v1.7 — «Просмотр» opens the author's page in a new tab; a native starter's page has no sign-in (2026-12-07)

v1 … v1.6 stand except where this file says otherwise. Written by the creator in core step 925. **Roma's words, Telegram 4442, 4443,
2026-12-07:** «при нажатии на просмотр стартера открывать их на новой странице … у него не отображалась кнопка войти … ввести она будет
в аккаунт разработчика это очень сильно путает … применить это ко всем новым стартовым нативным шаблонам а для exa исправить вручную».
His «делай»: Telegram 4487, 4489. No keys or personal data here.

## 1. Replaces v1.5 §5 — the store's card no longer frames the author's page
`/marketplace/<slug>` keeps the price, «Купить», the fixed note of v1.6 and the store's own words; the author's `page` is NOT shown in an
iframe or a WebView any more. «Просмотр» (and the card's link to the author's page) opens `page` in a NEW TAB (`target="_blank"`,
`rel="noopener"`); in an app — the system browser. One general function for every starter; the store still never draws, corrects,
shoots or translates an author's face (Roma 2032).

## 2. A native starter's public page carries no sign-in
Since the native template v0.1.101 a native element's public layer has no header, no sign-in and no project footer — only the Fractera
mark (`app/[lang]/(publicLayer)/layout.tsx`, `test:public-face`). A buyer who opens a native starter's page never meets a «Войти» that
leads into the AUTHOR's accounts. «Веб-поиск Exa» follows from v0.1.4. A custom element's face is its author's own design and is not
touched by this rule; the preinstalled natives of a node are unchanged.

## 3. What the store does
- the card: drop the frame, add «Просмотр» as a new-tab link to `page`; the frame's fallback button «Открыть страницу автора» becomes
  the only road;
- nothing in the store's search, order or delivery changes; a starter's newest tag is read as before (Exa: v0.1.4).
