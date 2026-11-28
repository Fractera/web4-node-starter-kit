# 868 — the first real starter: web search through Exa ($7), the whole marketplace road walked with it

**Roma, 2026-11-28 (Telegram 1783):** «Удалишь временные мусорные стартеры? Создаем первый реальный по-настоящему нужно и полезный? По-
настоящему подключаем его в приватный репозиторий Fractera и к f2f маркетплейс Fractera? Создаем к нему потрясающий первоклассный супер
эффектный продающий landing … Хочу теперь весь путь от начало до конца пройти с первым шаблоном и не хочу тестировать на мусорных
стартеров». **1785:** «Хорошо пусть будет семь долларов». **1787:** «не хотелось бы раскрывать ключ всем подряд». **1797:** the landing tells why agents cannot use Google and what Exa is (verbatim and the sourced facts in 868-4.md).

## Decisions (mine, told to Roma in 1784/1788/1791)
- A **native** element (CLAUDE.md §3: a heavy shared tool serves every element; «web research with Exa» is named there): one door for the
  whole project, any brother asks «найди в интернете» through i2i; born in the Mac's workshop from the native template (the test
  starters' road: `data/workshop/fractera-test-image-starter`, born from fractera-native-item-starter v0.1.87 → now the pinned native tag).
- **The buyer's own Exa key**, never Fractera's: set in the element's own environment (its page «Переменные окружения» / the window with
  `--secret`), never in a chat; no key → the door says how to add one (402/401 named in words).
- **Private repository** `Fractera/fractera-exa-search-starter` (a public one would be «free next door»); the store reads it with
  Fractera's token, which never leaves fractera.ai; nodes get only the archive of a paid order (core `starter-fetch.mjs` already checks
  sha256 before unpacking). Open: the store confirms its archive door reads a private repository (asked in Roma's file 1789).
- **Price $7.00 USD, once**, in the store's catalogue only (Stripe needs nothing per starter: the store's stripe door takes amount and
  description per order).
- **The selling landing** lives on the store's page of this starter on fractera.ai (the one indexed storefront), built by the store
  with a design skill after Roma's yes (proposed: top-design — 2.5k★, no outside service; hallmark's «hard floor» idea in our words).
  Inside projects the starter's own start page is short and noindex.

## Exa API (primary sources read 2026-11-28: https://exa.ai/docs/reference/search, https://exa.ai/pricing)
`POST https://api.exa.ai/search`, header `x-api-key` (or `Authorization: Bearer`), body `{ query, type: "auto", numResults (1–100,
default 10), contents: { highlights: true } }` → `{ requestId, results: [{ title, url, publishedDate, author, highlights }], costDollars:
{ total }, searchTime }`; errors 400 401 402 (out of credits / budget) 403 429 500 503. Price: `auto` $7 / 1k requests, the base covers up
to 10 results with highlights; each result above 10 +$1 / 1k; AI summaries +$1 / 1k pages; `lite` $4 / 1k. So 5 results = $0.007. Exa's free plan: $10 of credits on sign-up and every month again — ~1400 searches a month, a buyer pays Exa nothing to start.

## Reused (paths that open)
- `data/workshop/fractera-test-image-starter` — the whole birth road of a starter from the native template: commit d80fc93 (door
  `app/api/image/{route.ts,image.mjs,image.test.mjs}`, A2A card, props, `check-routes.mjs` line, `test:*` script, CLAUDE.md + seal).
- Native template pinned v0.1.88 (`WEB4-ITEMS-REGISTRY/native-template.json`); its `lib/node-key` (`nodeCaller`, `needNodeKey`).
- Core `starter-fetch.mjs` (sha256 before unpacking) and the market client v0.1.2 (search → cart → purchases).

## Known limits
- The buyer's Exa key never in git, a chat, a log line or a response body (CLAUDE.md §6 keys); only the element's own environment.
- A public start page of an element is static, `data-block` everywhere, texts through translations (§6) — noindex inside projects.
- Writes to Fractera's GitHub are Roma's window (`logs/*.sh`), never my push (auto-mode classifier).
- A native element has no payments and no working-process session (§3): the price lives only in the store.

## Observable results
1. On the Mac a native element «Веб-поиск Exa» answers `POST /api/search` with real Exa results (Roma's or a test key) and refuses
   in words with no key — shown by curl and its tests.
2. Its start page says what it does and where the key goes — screenshots 1440/390.
3. A private Fractera repository with tag v0.1.0 exists, the store's catalogue shows it at $7.
4. aifa.dev buys it with Stripe's test card, the element is born there and answers a search.

## Substeps (each has its file 868-k.md)
1. 868-1 the element: door `POST /api/search { query, numResults?, highlights? }` (node key) → Exa → `{ results: [{ title, url,
   publishedDate, highlights }] }`; no key → a clear refusal with the way to add it; its tests with a stubbed Exa and negatives (no key,
   Exa 401/402/429); its A2A card names the door; its passport «Веб-поиск Exa».
2. 868-2 its own short start page (noindex) and the settings line for the key; eyes 1440/390.
3. 868-3 publication: the private repository + tag (Roma's window — the classifier refuses my writes to Fractera repos), the report
   file for fractera.ai: repository, tag, commit, price $7.
4. 868-4 the store: catalogue entry + its selling landing (design skill after Roma's yes) — fractera.ai's agent; the creator checks the
   page with eyes.
5. 868-5 the road live: aifa.dev finds it (signed search) → TEST payment with Stripe's test card (Roma's test keys on fractera.ai) →
   archive → element born on aifa.dev behind the wall → answers a search with the buyer's Exa key → a neighbour finds it. Then live keys.

**Not in it:** Fractera's own Exa key in any starter; payouts to authors; the authors' offer wire (deferred, Roma 1717).
