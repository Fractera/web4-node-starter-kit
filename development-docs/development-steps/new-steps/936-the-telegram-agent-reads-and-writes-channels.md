# 936 — the Telegram agent («дозорный»): a preinstalled native element that reads and writes the person's channels

Status: **queued, not planned — «another time», after 934** (Roma 4702, 2026-12-08 13:46: «Тогда просто зафиксируй задачу Telegram
дозорный и так как она не имеет никакой связи с нашей текущей проблемы установки будем решать её в другой раз»). My pick «first» declined. Born 2026-12-08 13:45 Canary
from step 934's dialogue (Telegram 4694, 4698). Routed by use-development-steps §3 C: the installer's code does not need it.

## The owner's words (verbatim)

Roma 4694, 2026-12-08 13:37: «https://t.me/hello_agentic_world // Это мой канал который мы начали вести для этой задачи. … я хочу чтобы на
старте нашего проекта существовал инструмент который позволяет пользователю управлять чтением и записью в свои каналы и собственные чат
если это возможно так называемый дозорный но наверное дозорный а агент телеграмма что ли не знаю понимаешь очень перефразирую
пожалуйста? Можешь? Понял вообще что я хочу сказать?»

Roma 4698, 13:43: «Я так понимаю мы сейчас построим новый предустановленный нативный элемент такой же как Stripe например он будет
приходить в момент установки потому что будет записан соответствующий реестр так? Доступ к этому элементу будет иметь агент ядра или
любой другой агент элемента но его нужно будет передать туда инструменты для входа? И элементы будут задавать ему вопросы и он будет им
возвращать ответы? Так называемый дозорный для того чтобы решить задачу дай мне последние посты из каналов: бла, бла-бла, бла-бла-бла.
Я понимаю это когда дозорный но не понимаю какой он имеет отношение к текущей задачи»

## What I answered (4699) — facts, not yet a plan

- Like Stripe: its own repository under Fractera, an entry `kind: core` in `WEB4-ITEMS-REGISTRY/web4-items.json` (Stripe: repo
  Fractera/fractera-stripe-starter, pinned version, `off.byDefault` with a reason «until the keys») — it comes with every install, off
  until the person connects a channel bot.
- No tools are handed over: the first contact goes through the core's agent (route-to-element), then the two agents agree a door and the
  caller calls it on loopback with the node key, named in the A2A card — as every native. Each caller brings its own channel bot once in
  the window «on behalf of» (`ask-person --secret … --for <native>`, law 920) and sees only its own channels.
- Questions → answers, yes. The limit of the Bot API: a bot reads only channels where it is an admin and only from the moment it was
  added (no history) — the agent keeps the posts itself, in its own space. Someone else's public channel — only its open page
  `t.me/s/<name>` (read for Roma's channel 13:40, 0 posts on the preview); Telegram's rules for that — to check before the plan.
- The person's private chats: no ordinary bot reads them; Telegram Business declined (3717), a sign-in as the account = full access —
  not decided.
- One reader per bot (912-6): the channel bot is read by the element's code, never the bot of its agent (the Claude plugin drops other
  update types).
- The relation to 934: none to the installer's code; the channel «Hello, Agentic World» is one of the installer's three doors and the
  place where the project tells about itself — the agent publishes the work's progress there (each post after the person's yes) and
  brings back what readers write.
