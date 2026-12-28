# `/architect/mail` — the Mail element's section

Step 1030 (Roma, 2026-12-27, Telegram 5509: «чтобы ядро считала эти два элемента нативными … чтобы любой сервер мог получить твоё
зеркало»): the person's mailbox for every element — **mail** (`WEB4-ITEMS/core/mail`, repository `fractera-mail-starter`, `provides:
mailbox`). Asleep until a call; once a box is connected it stays awake (`stay-on.json` of its data folder). Its public guide is in one
language at plain addresses whatever CONFIG says (passport `languages: own`).
Its own agent builds its function on the creator's node.

## What is here

| Path | Role |
|---|---|
| `page.tsx`, `_data/` | the menu item «Почта»: title, lead, `order` 26.5, icon `mail` |
| `_components/index.ts` | one section `servicePort` with `serviceId: 'mail'`: port on the machine and address on the internet |
| `preview/` | live preview of the element's home page |
| `claude-code/`, `terminal/`, `telegram/`, `agent-api/`, `_agent-kit/`, `agent-kit.json` | the agent kit — `npm run agent-kit:add -- mail`; never edited by hand |
