# 868 — the first real starter: web search through Exa ($7), the whole marketplace road walked with it

**Roma, 2026-11-28 (Telegram 1783):** «Удалишь временные мусорные стартеры? Создаем первый реальный по-настоящему нужно и полезный? По-
настоящему подключаем его в приватный репозиторий Fractera и к f2f маркетплейс Fractera? Создаем к нему потрясающий первоклассный супер
эффектный продающий landing … Хочу теперь весь путь от начало до конца пройти с первым шаблоном и не хочу тестировать на мусорных
стартеров». **1785:** «Хорошо пусть будет семь долларов». **1787:** «не хотелось бы раскрывать ключ всем подряд».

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

## Exa API (primary source: https://exa.ai/docs/reference/search, read 2026-11-28)
`POST https://api.exa.ai/search`, header `x-api-key`, body `{ query, type: "auto", contents: { highlights: true } }` → `{ results: [{
title, url, publishedDate, … }] }`; answers 400 401 402 403 429 500 503. Check `numResults`, `contents.text`, costs per call on the same
docs before coding.

## Substeps (to unfold into a folder 868/ with files before code)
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
