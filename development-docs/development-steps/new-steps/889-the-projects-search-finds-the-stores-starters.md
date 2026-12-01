# 889 — the project's search finds the store's starters, and the marketplace's header has it

**Roma 2602 (12:08) and 2603 (12:10), verbatim in 868-7 rows R2-8 and R2-9** — the search is missing in the marketplace's own header,
«самое важное место»; after the installed Exa was deleted, the search by meaning found nothing: «это может быть выделено в отдельную часть
разработки».

Status: recorded, not planned. Facts read (2026-12-01): the top-menu search with «ИИ» is the search of the PROJECT's MENU
(`components/architect/menu-ai.client.tsx` → `app/api/architect/menu/ai/route.ts`: a model picks from the node's own elements, the
node's vectors as the fallback) — it never asks the store, so Exa was found only while it was installed. The marketplace client's header
lacks the search because its shell diverged from the core's (aifa.dev's update log: «⚠ ДОЛГ market v0.1.6: оболочка разошлась с ядром —
shell-kit:add в исходник элемента … shell-account.client.tsx, shell-menu.client.tsx, shell-types.ts»).
To build: (1) the client's shell taken up to the core's shell kit (`shell-kit:add` — its search comes with it); (2) when the project has
no element for the words, the same search offers the store's starters (the core's signed search → rows in the client, «рекомендовано,
ждёт решения человека») with the price and «В корзину»; (3) step 887's «Купить» modal rests on it. Proof: «веб-поиск» on aifa.dev without
Exa installed → the store's Exa row with $7 and «В корзину»; negative — «данные» finds the project's data element, no store row.
