# 1035 — the node and its people stand in two places («Madrid and Vladivostok»)

**Investigated 29 December 2026, 12:22–12:35 UTC, at effort max. The findings are measured; NOTHING IS BUILT. It waits for Roma's yes (the sealed instructions change only by his word). The browser (1021) is stopped until this is closed, then its plan starts from zero.**

## His words
- 5883: «ядро находится в Мадриде браузер пользователю находится во Владивостоке … Пользователь со своим личным штабом сидит где угодно в любой точке мира».
- 5888: «Сейчас я прекращаю разработку браузера и начинаю разбор этой ошибки … где у нас дыра в архитектуре? В основные инструкции агент архитектора? … Именно это в прошлый раз было причиной проблем связанных с разрывом времени между ядром и элементами и вот опять ты повторяешь эту ошибку … расскажи что ты нашел как ты будешь закрывать и как ты гарантируешь что это больше не всплывёт потом только возвращаемся к работе с планированием браузера подключение и начнём с нуля».
- 5891 (12:24, a message read inside a tool's note: knowledge): his server refused the mail's site: one test is written for Greenwich, the server lives by Berlin; four more lack time, it is slower than the builder's machine.
- Said by him BEFORE, each time as a general truth: 15 November «считай что ноутбук не существует … если проект находится на сервере что доступно пользователю» · 3 December (3120) «у одного сервера могут быть элементы в разных странах» · 27 December (5526) «Каждый партнёр имеет свой хром».

## The root
An element's process stands beside the core, on the node's machine. Its PERSON lives elsewhere. A fact therefore has a side: the machine's (memory, disk, ports, processes, logs) or the person's (hour and day, country, language, Chrome, files, Claude account, screen, network). Nothing in the architecture says which side a fact is of, and the machine's answer is always the nearest one. So the machine's is taken for the person's.

1. **The elements' instruction teaches the mistake.** `lib/instructions/element/element-instruction.src.md:49`, section «Where you live», first line: «**The person's computer is the server**». In git since 30 October at the latest; a node on a server exists since 13–14 November (737); nobody corrected it. It stands in every custom element today (template `CLAUDE.md:41`). In both kinds: «the node — the core and every element on this computer». Not one word of the element's instruction says that its person may be in another country, zone or at another machine (searched).
2. **The core's instruction says nearly the same:** «Everything runs on this computer» (section 4); the glossary has the node and has no word for the person's side. One line knows of the person's hour. The only text of the whole system that says «the person's Chrome wherever they sit» is a section of ONE skill, `help-in-browser`.
3. **His general truth became a private patch three times:** 15 November → a paragraph of one skill; 3 December → one file of the zone (902); 27 December → point 5 of the step 1030. That point even says «the mark in Chrome's folders of 1021 answers not known», and two days later the plan 1021 put the same mark first.
4. **The bench is blind.** The node, his Chrome, his Claude account are one Mac at home; and Atlantic/Canary is UTC+0 in winter, so his hour = the machine's hour = Greenwich until 28 March 2027. Every fault of this class is green here and red on the first server.
5. **The locks ask of the machine, not of the person.** The plan gate: «may this plan be done here … on this machine» (`lib/main-agent/plan-gate.cjs`, CLAUDE.md:411). It holds the elements' plans only: my own (1021) pass no lock. The matrix of `before-a-build` has «this computer / a server» and no row «where the person sits», and it is read before a build, when the plan and the drawings are agreed.
6. **Yesterday's repair (1032) closed one road of two.** An INSTALL no longer runs the tests on a person's server; a DEPLOY of somebody's fresh commit still does, whole (`install-check.cjs`, head; `services-install.mjs:703–707`). And `proofs:zones` is a lock for the core and the two templates, for a native it is «a person's hand»: I pushed the mail's site (`13bc264`, 28 Dec 23:38) without it, no record of it exists. That is today's refusal.

**The same class in two days, four times:** the tests' zone at an install (28 Dec) · the windows dead in Telegram of his Mac, proven by me in my Chrome only (29 Dec, 11:07) · the plan of the browser (12:16) · the mail's deploy in Berlin (12:20).

**Measured, how much stands on it:** the core reads the machine's hour or zone in 123 lines of 90 files (kits' copies and pages in the person's browser among them, not judged one by one) · the custom template 60 lines, 75 lines of words «this / your computer» · the native template 10 and 9 · skills that say «the person's / this computer» 22 lines in the custom template, 17 in the native. The guard of hours (`check:clock`) stands in both templates only, in no native's clone yet.

## The closing
**1. The law, and the false words out.** Both instructions, section 2, in the place of «The person's computer is the server» (draft):
> **The node and its people stand in two places.** The core and every element stand on one machine: call it Madrid. The person of each element lives in a world of their own: call it Vladivostok; one node has many such people. What is the person's (hour and day, country, language, browser, files, Claude account, what their screen and network can do) is never read from the machine. It comes by the person's road alone: what they said and the node keeps, what their own device answers on a page they opened, their Claude account, their Telegram. Not known → ask, never put the machine's in its place. A computer at home, where both places are one, is a special case and never the design.

With it: «Everything runs on this computer» (core, §4), the two glossaries, `.claude/node-knowledge/` (local-node, computer-off), the skills' lines, the words on the screens of a node that stands on a server.
**2. One door of the person's side.** What is kept in five places (`zone.json`, `person.json`, the HQ's places, «Браузер», the element's account) is asked through one reader by the element's id: a value or «not known», with no silent fall to the machine's or the architect's. The first tenant is part 4 of 1034: the core gives each element its person's hours at the start. Reuses the files as they are.
**2a. THE PERSON'S CLOCK IS A STEP OF AN ELEMENT'S BIRTH (Roma, 29 December, 12:28, Telegram 5894).** His words: «Синхронизация часов должна стать одним из важнейших шагов при запуске нового элемента прежде всего потому что … крон события либо могут жить либо де факты всегда живут на сервере и если пользователь ставит во Владивостоке напоминания завтра в 14:00 речь идёт именно о Владивостоке а что запишет сервер?»
He is right about where they live: `data/cron.json` in the element's folder, read once a minute by its own process. **Tried on his very case** (`logs/1035/ring.sh`, a server in Madrid, «tomorrow 14:00» said in Vladivostok):
| The tree | Written | Rings in Vladivostok |
|---|---|---|
| v0.3.344, live today | `2026-12-30`, `14:00`, no zone | 23:00, nine hours late |
| the same, the zone even known to the node | the same | 23:00: nobody reads it |
| v0.3.345 (1034, ready, not out), the zone not asked | the same | 23:00 |
| v0.3.345, the zone asked | the same | 14:00 |

So 1034 cures it only where the zone is known, and NOBODY ASKS IT of an element's person: the card asks the architect alone (`start-cards.cjs:96`, `zone.get(root, 'build')`), the birth has no word of it, an element without a zone takes the architect's in silence. On this node one zone is written for twenty channels. `lib/cron/pen.mjs`, `parseAt`, says the mistake aloud: «on this computer's clock (the person's wall)».
The shape (told to him, waits for his yes):
- **At the birth:** the element's first step is its person's clock. The Mini App, the site or the connect page reads the zone of their device, one press confirms; who has the chat alone is asked «Сколько у вас сейчас времени?». The birth is not finished without it; until then the element takes no reminder with an hour: it asks first, never guesses.
- **The entry carries its own zone and the exact moment** (`tz`, `at`), beside the wall words. The server rings by the moment, wherever it stands or moves to; a repeat counts each next time from the wall and the zone (summer time). The readers of other elements' calendars take it too: `element-calendar.cjs`, `all-clocks.cjs`, `main-agent-cli.mjs:1294`.
- **The receipt says the place:** «завтра, 30 декабря, в 14:00 по Владивостоку».
- **They moved:** the device's zone differs from the kept one when they open the app → one question; a repeat («каждый день в 8») goes with them, a date with an hour keeps its moment (my decision of 1034).
- **The old entries** get the zone of their person once, before the element starts in the new way (part 5 of 1034).
Proof: `ring.sh` on all four rows gives 14:00 or a refusal «the zone is not known»; never 23:00.

**3. The lock on a plan.** A table «what is needed · whose it is · by which road it comes when the node is in Madrid and the person in Vladivostok». `npm run plan -- assess` refuses without it; `check:steps` refuses a plan of the core's own from 1035 on. The words «on this machine» of the gate change.
**4. The lock on code,** `check:two-places` in the core and both templates, grown from `check:clock`: hour, day and zone of the machine; folders and programs of a desktop; `auth status`; a system's name deciding for the person; «this computer» said to a person. A lawful line carries `// @node — <why>`. Its red control.
**5. The stand «Madrid–Vladivostok»,** grown from `proofs:zones`: the machine's zone and the person's differ by nine hours in winter, eight in summer (Madrid, Vladivostok; «ten» told to him in 5892 was wrong), and none is Greenwich, no Chrome and no desktop at home, the system named Linux, the time limits of a slower machine. A lock on the way out: every push into a repository of Fractera from the workshop, never «by hand». On a person's server the tests of a commit run by one fixed clock and by the limits of that machine.
**6. The acceptance.** What touches the person's device is «ready» only after a walk with the node on a server and the device elsewhere. The walk at home is a rehearsal.

**The guarantee, honestly.** Held by locks: no plan without the table, no code with a known sign, nothing leaves the workshop unproven far away. Not promised: a sign nobody has met yet; it goes into the list of 4 and 5 the day it is met, for all elements at once.

**Order:** 1 and 3 → 4 → 5 → both templates' release (his press) → 2 with part 4 of 1034 and ONE core build (his explicit yes) → the server. Estimate: an hour to an hour and a half for 1, 3, 4, 5, most of it the runs.

**Then the browser from zero.** Its plan begins with the table. Found on the way and to be asked there first: «Браузер» knows ONE Claude account, its own, and gives the person's Chrome to one headquarters (`mayChrome`, `desk.mjs`); a second person of the node, with their own Chrome and account, is refused.
