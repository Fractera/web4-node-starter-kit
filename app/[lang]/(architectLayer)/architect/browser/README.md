# `/architect/browser` — the Browser element's section

Step 1030 (Roma, 2026-12-27, Telegram 5509, the same word as for `mail`): work on open web sites for every element — **browser**
(`WEB4-ITEMS/core/browser`, repository `fractera-browser-starter`, `provides: browser`). Asleep until a call. On a server too it works in
the person's own Chrome, reached through their Claude account; a clean Chromium of its own only reads.
Its own agent builds its function on the creator's node.

## What is here

| Path | Role |
|---|---|
| `page.tsx`, `_data/` | the menu item «Браузер»: title, lead, `order` 26.6, icon `browser` |
| `_components/index.ts` | one section `servicePort` with `serviceId: 'browser'`: port on the machine and address on the internet |
| `preview/` | live preview of the element's home page |
| `claude-code/`, `terminal/`, `telegram/`, `agent-api/`, `_agent-kit/`, `agent-kit.json` | the agent kit — `npm run agent-kit:add -- browser`; never edited by hand |
