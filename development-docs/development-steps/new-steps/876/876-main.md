# 876 — a starter's type, what it needs, and its updates (plan, waits for Roma's yes)

## Roma's words (Telegram, 2026-11-30, verbatim)

- 2278 (09:41): «правильно ли ты решил действовать если решил поставить веб поиск exa на кастомный шаблону а не на нативный? И почему
  защищаться не надо нужно провести анализ».
- 2281 (09:50): «Идея правильная со всех точек зрения» (the update road of bought starters, my 2279) · «будут ли все у нас шаблоны
  только нативные? … что если пользователь покупает себе root? … собственный кастомный шаблон … при отправке в магазин сохраняем
  требования передать тип? Это также влияет на интерфейс с маркетплейса где должен быть Сортировка одному из трёх типов?» · «Мы не будем
  делать это как инструмент требующий решения но мы будем это делать как область посадочной страницы которая обязательно должна
  присутствовать … какие дополнительные элементы должны существовать чтобы этот элемент заработал: – предустановленные и бесплатные
  элементы: авторизация данные … – Дополнительные нативные: не требует».

## Facts measured before the plan (2026-11-30 ~09:55 UTC, the code)

- Exa (`a7v66`) IS native: born from the native template v0.1.88; its card says «native element». Its registry entry is `kind: user`
  with `born.from: starter`: every bought starter is a born element in `WEB4-ITEMS/user/`, untouched by the installer.
- The install already births either kind (`scripts/main-agent-cli.mjs` `market install`: `elementType` of the starter's passport →
  `--native` or not) — but always `--app project` (hard-coded): a bought custom starter can never become an app of its own.
- The offer («Предложить в маркетплейсе», 854) exists only for an OWN NATIVE element — my decision under Roma's 1296 «решай это
  самостоятельно». `who-builds-what.md` already planned both Fractera templates, custom and native, as the first free starters.
- A born element is skipped by node updates, and the marketplace code has no «new version» anywhere: a bought starter has no update road.
- The passport already names what an element calls (`card`: «It calls: auth, data, config, design»).
- root is one ordinary custom element (CLAUDE.md §3): «buying a root» is buying a custom starter; where it answers is an address, not a type.

## Decisions (mine, one line why each)

1. **Two types, not three: «Инструменты проекта» (native) and «Продукты» (custom).** root is not a type by the core's law; a site starter
   is a product, and the address it takes is the buyer's setting.
2. **The type is never typed by the author:** the core reads `elementType` from the passport into the signed application, and the store's
   research checks it against the archive — a wrong type cannot be sold.
3. **A custom element may be offered too** (854 reopened): a starter is «the minimum for further development» (R-01), and a product is
   exactly that; the template custom starter was planned for the store from the start.
4. **The buyer answers «часть проекта / своё приложение» at install** for a custom starter (own only on a dedicated server, as at any
   birth); a native one never asks.
5. **«Что нужно для работы» is a mandatory section of every landing, second after the first screen** (Roma 2281): (a) the pre-installed
   free elements it uses, (b) the additional elements it needs, or «не требует». The same list travels as data in the application
   (`requires`), filled by the core from the passport's calls and the author's named starters — so the client can warn before the
   purchase «у вас нет X». No automatic install of a dependency (Roma: not a tool that decides).
6. **Updates of a bought starter are free** — Roma's rule «one-time price, no subscription»; a bought copy re-installs for free (R-05).
7. **The update applies as a merge, never a replacement:** the starter's new tag becomes the element's upstream; the element's own work
   stays; a conflict goes to the element's agent; a failure returns the element as it was (873's rule, for one element).

## Substeps (who builds each — `who-builds-what.md`)

| # | What | Who | Done when (two planes) |
|---|---|---|---|
| 876-1 | Standard v1.5: `type`, `requires`, a starter's `versions` and `latest` in `orders` | me | the text in `references/store-contract-v1.5.md`; the core's signed calls pass its fields in the stub test |
| 876-2 | The offer for custom elements too; the application carries `type` and `requires` from the passport | me (core) | a custom element sees «Предложить в маркетплейсе»; negative: a typed wrong type is refused; eyes on both kinds |
| 876-3 | Install: the buyer's answer project / own for a custom starter | me (core) | a custom starter born `own` on a server, `project` on the Mac; negative: `own` on the Mac refused |
| 876-4 | The update road, core side: pull `latest` signed, «Доступна vX» on the element's Build page, apply as a merge, return on failure | me (core) | Exa v0.1.1 → v0.1.2 on the Mac with an own commit kept; negative: a conflicting own edit → the agent, the element runs unchanged |
| 876-5 | Skills: `marketplace` §2–§8, `use-marketplace` §4 (the types, the section «Что нужно для работы», updates); both templates released | me | instruction:element writes it; template releases; `check:skill-headers` |
| 876-6 | Exa v0.1.2: its landing gets «Что нужно для работы» (auth, data, memory — «дополнительных не требует») | Exa's own agent (868's one exception) | the section seen on its page; v0.1.2 tagged; it is the update 876-4 proves |
| 876-7 | The store: accept `type`/`requires`, filter by type and «без дополнительных», `latest` per slug, the research checks the section | the store (fractera.ai), by Roma's forwarded task | its answer + a screenshot of the filter |
| 876-8 | The client: type filter in recommendations, «Доступна новая версия», the warning about a missing required element | the client's agent (Mac), my task | eyes on its pages |
| 876-9 | The menu: a bought native element listed with the natives, not under «Кастомные» (check first, fix if so) | me (core) | eyes on the menu with Exa |

Order: 876-1 → (876-7, 876-8 in parallel with 876-2…4) → 876-6 → 876-4's live proof → 876-5 → one release with the core.
It rides after 1.3.1 (874 + 875 + queue b + the uncommitted-native hole + the token fallback), which is small and goes first.

## Not in this step

Automatic install of dependencies; paid updates; Lagrix (simulated); the 50/50 collaboration (2144, not explained yet).
