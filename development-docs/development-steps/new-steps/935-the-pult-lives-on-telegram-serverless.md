# 935 — the person's Pult lives on Telegram Serverless and says «узел спит» while the computer sleeps

Status: **queued, not planned.** Born 2026-12-08 13:30 Canary from step 934's dialogue (Telegram 4690 → 4691).

## The owner's words (verbatim)

Roma 4691, 2026-12-08 13:30: «Отлично твой последний абзац загоняй в новый шаг. Это безусловно высочайшая преимущество.»

The paragraph he means (mine, 4690): «💡 Ещё одна идея на будущее: так можно держать и Пульт человека. Компьютер спит, а Пульт всё равно
открывается и честно говорит «узел спит», а не показывает пустой экран.»

## What is known already (from 934, Q3)

- Telegram Serverless (core.telegram.org/bots/serverless, read 2026-12-08): a bot's Mini App front is hosted at
  `https://app<app_id>.tgcloud.ai/`, its endpoints run in a V8 isolate next to the Bot API, with an SQLite db, cache/kv, outbound fetch,
  tasks and cron (2026-12-08). Switched on per bot in BotFather → Serverless; deploy by `npx tgcloud push` with a separate CLI token.
- Today the Pult is served by the node itself (`/api/node/tg-app`, the core's Mini App) — when the computer sleeps it shows nothing.
- NOT known: price and quotas of Serverless (not on the page) — to learn before the plan.

## Questions for the plan (not answered yet)

- What the Pult shows while the node sleeps (the last known state? a «wake» button for a server? only «узел спит, последний раз … »).
- Who deploys the Pult's front to the person's bot's Serverless (the node at install? at every core release?) — the CLI token is the
  person's, it never goes to Fractera (934 D1).
- How the page learns the node is alive (the node's own heartbeat into the bot's kv — outbound from the node, nothing inbound).
