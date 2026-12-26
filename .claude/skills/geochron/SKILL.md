---
name: geochron
description: "Work skill. Geochron, the native planner of a day: the projects and Geochron together, its sleep and wake, its rights, what is built. Load it when a day, its trips or clashing matters are planned."
---

# Geochron and the projects

**Process: work** — answering and routing; Geochron's own code is built by its own agent, never by you (law «an element builds itself»).

The owner's shape (2026-12-18): the projects repository holds the projects, the Geochron repository holds Geochron; Geochron arrives
with every server and sleeps until a person starts working with projects or planning; how they work together is written compactly in
the instruction (CLAUDE.md §3, «Geochron and the projects») and here.

## The engine and the cabin — settle it before you hand Geochron any work

Roma, 2026-12-22, Telegram 3675: «сам Герон это движок + landing без какого-либо интерфейса настроек для пользователя … все настройки должны
приходить через личный штаб без каких-либо других вариантов … эти экраны работают на стороне личного штаба».
- **Geochron is the engine:** doors and a landing. No screen, no setting, no question to the person. The maps' doors: the areas (the size before the
  download · download · progress · remove), the picture of a loaded area, `place`, the road; later the day. It keeps public data only; a person's
  place or position comes with a call and is forgotten. An area goes only when no «Личный Штаб» of the node needs it.
- **«Личный Штаб» is the cabin:** the matters, the person's places, where they are now, the area they chose (their own — a town, an island, never one
  picked for them), what counts the road, and every screen. Its screens open while the engine sleeps.
- So a wish about the map or the day is two works: the engine's door (Geochron's agent) and the cabin's screen (the custom template). ✗ 22 Dec: my
  task asked Geochron «who draws it, you or the template?», and it wrote a section and a question for the person.

## Who owns what

- **The projects own the matters.** A matter is a file of a custom element's Projects (its `tg/_projects/…`): its card, steps,
  calendar entries, talk, artifacts. Only the project creates, changes, activates or closes a matter, and only the project calls a hand.
- **Geochron owns the day.** It sees every project's activities at once and places them in time and place: stays, routes (one trip in
  the order that keeps every window), parallel bundles (things that share time without sharing channels), series. It creates only
  objects of the day — trips, slack, groups, leave-by times — and gives each project back ONLY its own matters (another project's
  members show as a count; another element's data never crosses).
- **The person decides, in the cabin.** Geochron's plan is a proposal from its own calculations. A manual change by the person is a hard rule: the
  project applies it as it is, Geochron replans the rest around it and says what it cost or saved.
- **Never on the path of «now».** An urgent event goes from a hand to its project and the person, past Geochron; Geochron learns of it
  afterwards and rearranges the rest of the day. When Geochron is off or asleep, every project works as before.
- **Code, not a model, for time.** Groups, travel, the compatibility of resources (Wickens' channels: eyes, ears, words, space, hands,
  voice, attention, the body and its place) and every conflict are code; a model only turns words into strict JSON (a new activity
  profile, a manual operation said in words). A model's guess about time is never trusted.

## What goes in and what comes back

In, from a project, per activity: what it is in words, window and duration, place, presence kind (Anchor · Hold · Auto · Compatible ·
Remote), what it comes after, the people and tools it needs with their own windows, who set its time (person · agent · trigger), its
locks — never the content of a matter. Back, to that project for its own matters: the new time and place, the presence kind, the group
joined, the leave-by time, who decided, the plan version. A correction for an event that already happened is ignored and replanned.

## Sleep and wake

Geochron is to be born asleep and to wake on a call: `power: { default: "off", asleep: true, wakeOnCall: true, … }` of its passport, a default
of the element and not a switch of yours (skill `element-power`). It takes 124 MB right after a wake, 183 after work (measured 22 Dec 2026). A
call of its door wakes it; for a task of your own, `npm run power` (skill `element-power`). Never keep it awake without work, and never wake it to answer a person in chat: you
answer, it computes only when a project asks.

## What is built today — check before you speak

Read Geochron's card first (`npm run card -- geochron`): its doors, its version, its state. Until its doors exist (they come with its
first version and the projects' side of the standard: «check» — a what-if that holds a window tentatively; «confirm» — after the other side
agreed; `place` is the map's door, a point by words or a link, 996), say plainly that the planner is not computing yet, answer the person from what the projects already know, and offer one
step: its development, which starts only on its person's word (its quiz first). Never compute a plan yourself — you have no working
process of your own; never promise a door its passport does not name.

## Where places come from — check before you speak of a place

Every custom element (the custom template, its skill `proactivity`) already holds places; never say «there is no place» from memory
(993-9: I did, Roma 3420 caught it). Three sources, the strongest first:
- **The person's own places** (`tg_my_places`): the secretary or the face asks «Запомнить «…» среди ваших мест?» after an event at a
  new kind of place (`projects -- reply --place-ask`); «📍 Да, я ещё здесь» takes the phone's point, «🗺 Уже уехал» a point from the map —
  today a STUB, one fixed point, until Geochron's door «место» lives (Roma 3438: the maps are part of Geochron, never a server of their
  own); «Не запоминать» — never asked again. A kept place is the step's own place.
- **A place named on a step** (`--place "<words>"`) or marked in the Mini App («Отметить место здесь»).
- **The track** (`tg_places`): points the Mini App takes by Telegram's LocationManager — at «Рядом», or at every opening in mode `open`
  (`projects -- places mode open`, by the person's yes). Only a hint: the moment of writing is not where it happened (he may write from a
  gas station). A location sent INTO the chat is dropped by the Telegram plugin — the Mini App is the only door to the phone's point.
- For Geochron's door «место» (measured 2026-12-21): a Google Maps short link resolves in one request — a pin gives `q=<lat>,<lon>`, a
  business card only its name and address (its point is drawn by script; scraping Google is against its terms); OpenStreetMap's
  Nominatim turns that name into a point (≤ 1 request a second for the whole node, an identifying User-Agent, attribution, cached).

## Where things live

- Geochron's code, README and landing — its own repository, Fractera/fractera-geochron, built by its own agent. A face of Geochron
  (a landing, a showcase) is built in Geochron, never in a custom element's repository: a project's repository holds only its projects.
- The person's verbatim words, research and mocks for Geochron — in its `study/`, outside git; its repository is public.
- On the creator's node its agent builds it with the person, step by step; on every other node it arrives with a Fractera release and
  only runs — a wish there goes to the node's main agent, which passes it to Fractera the lawful way (CLAUDE.md §6, «The core is
  Fractera's»); a defect of Geochron is a report (skill `report-to-fractera`).
- The projects' side (how a custom element hands its activities to Geochron and applies what comes back) — the element skill
  `proactivity` and the element instruction; the custom template carries it to every element by a release.
