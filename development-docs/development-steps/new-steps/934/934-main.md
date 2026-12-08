# 934 — the node is raised from the phone (a Mini App launch instead of «fork, install, wait at the computer»)

Status: **design by dialogue** — no plan of substeps and no code yet. Opened 2026-12-08 13:15 Canary (Telegram 4682).

## 1. The owner's words (verbatim, Telegram 4682, 2026-12-08 13:15)

«На следующем этапе мы начинаем достаточно сложные работу я хочу полностью переработать процедуру запуска нашей архитектуры. Текущей
сценарий пользователь копирует Fork, устанавливает на компьютере и потом ждёт возле компьютера результат. Меня это полностью не
устраивает поэтому мы будем делать со следующего этапа разработку которая в конечном итоге приведёт к тому что пользователь будет
запускать а сказать точнее поднимать свой сервер или локальную машину через телефондля этого мы создаем специальные мини приложения
которое позволит пользователю это делать многие вещи мне непонятно поэтому шаг за шагом мы будем проходить это подобно к визу но без
инструмента виз с тобой прямо в этом чате фиксирует рисунками экранов позже запускать в работу.»

## 2. How I read it

- **Today:** the person forks Fractera/web4-node-starter-kit, installs on a computer (`npm run launch`) and sits by the computer until
  it is done.
- **Goal:** the person RAISES their node — a server (VPS) or their own local machine — from the phone, through a special Telegram Mini
  App (or several). The computer is not a place to wait.
- **Method (his):** a quiz-like dialogue, but without the quiz tool — right here in Telegram, question by question; every agreed screen
  is fixed as a picture (a 390-px mock from real markup, memory `mock-before-release`); only after that — a plan with substeps and work.
- I assume that the dedicated-server launch (skill `dedicated-server`, steps 737/738) and the installer (`npm run launch`) are the
  material this will reuse or replace — to be decided in the dialogue, not now.

## 3. The dialogue — questions and decisions (filled as we go, his words verbatim)

**Q1 (Roma 4685, 13:18):** «Итак предположим у меня есть основная точка входа это Telegram … Туда он должен попадать прямо из репозитории
GitHub, с нашего основного сайта или из другого телеграмм канала. … мне для этого нужно создать сначала новый канал? Или мы просто создаем
внутри серверов Fractera специальный элемент установщик со своим ботом у которого будет Telegram мини приложение? Кто вообще этот Telegram
мини приложение должен возвращать и какую это дает нагрузку на сервер который управляет этой установкой?»
**My answer (4686), not yet his decision:** no channel needed — a Mini App belongs to a bot, a channel is only a showcase post; the entry is
one link `t.me/<bot>?startapp=<source>` (start_param tells GitHub / site / channel / QR apart — core.telegram.org/bots/webapps, checked
13:20). The page is served by whoever hosts its https URL, never by Telegram. Recommended: a separate element «Установщик» on Fractera's
server with its own bot (own face, own audience, transient secrets of foreign servers = the boundary of a new element; never the core).
Load: the page is static from cache; the heavy part runs on the person's machine; the installer only conducts by scripts, no model —
a number to be measured on a prototype. §2 «no single point of failure»: the fork + `npm run launch` stay as the fallback; after
install the node lives on its own bot. Open knot named: a LOCAL machine needs at least one act on it (a command or a file).

**D1 — decision (Roma 4687, 13:25, confirmed by me 4688):** «ни при каких обстоятельствах пользователь не должен передавать в Fractera
доступ к своему серверу а также доступ к своему компьютеру ставим это как факт». Consequences I proposed (not yet his yes): the machine
PULLS, nobody pushes — (1) the person makes their own bot in BotFather from the phone; (2) the installer's Mini App assembles ONE command
inside the WebView, the bot token never posted to Fractera (the page is static); (3) the person runs it on the machine — for a VPS from
the phone through the provider's «user data / cloud-init» field (Hetzner, DigitalOcean — verify in their docs before the plan) or an SSH
app; (4) the machine raises the person's own bot first and reports progress through it, Fractera not in the loop. Trusting open code
from their fork is not access. This supersedes the «installer conducts over SSH» idea of my answer 4686.

## 4. Screens fixed

_(none yet)_
