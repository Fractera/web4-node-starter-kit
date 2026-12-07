# 925 — a starter's page opens on its own, and a native starter's page has no sign-in

Roma, Telegram 4442, 4443 (2026-12-07): «при нажатии на просмотр стартера открывать их на новой странице … у него не отображалась кнопка
войти … ввести она будет в аккаунт разработчика это очень сильно путает»; «применить это ко всем новым стартовым нативным шаблонам а для
exa исправить вручную. А вот те нативные шаблоны которые приезжают вместе с установкой … у них менять ничего не будем. Строй план».

Shape to say back BEFORE code (his words decide; nothing is built before his yes):
1. The store (fractera.ai, `/marketplace/<slug>`): «Просмотр» opens the author's page in a NEW TAB, no iframe (today: an iframe — the
   standard store-contract-v1.5 §line 37). The store page keeps the price and «Купить». The standard goes to v1.6 in the core's skill
   `marketplace` (it travels to every server); the store element on fractera.ai changes by its own agent — a note in the outbox for Roma.
   The client «Маркетплейс» of every project: the same — its agent checks whether it frames a page anywhere.
2. The native template (new natives only): its public page has no header (top menu), no sign-in button and no footer pages —
   PLATFORM-CONFIG `topMenu`, `auth`, `footerPages` off by default. The Fractera mark stays (law §6: never touched) — a bare line.
   A guard test; release native v0.1.101, pin.
3. «Веб-поиск Exa» (my exception, step 868): the same three switches by hand in its repository, its release.
4. Preinstalled natives (auth, data, …, market) and custom elements: unchanged.
Open question for him: the Fractera mark — keep it as one bare line under the page (the law), or is «без подвала» literal?
Proof: a fresh native element here → its public page has no header, no «Войти», only the mark (eyes screenshot); Exa's live page the
same; the store's «Просмотр» opens a new tab (on fractera.ai after its update).
