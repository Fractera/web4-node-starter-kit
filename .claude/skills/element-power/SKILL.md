---
name: element-power
description: "Work process. Turning an element of the node on or off — the node's «off» flag with a reason (node step 567) — and the node's load (step 663): who may sleep, the load rule's proposals and alarms, waking on a call or before a calendar entry. Load it when the person asks to turn an element off or on, to stop or start an element, to free memory, asks how loaded the node is or why an element does not run or is «off» or «asleep», answers «yes» or «no» to a proposal of the node's load rule, gets its alarm about memory, or when an element's agent passes you a request to turn itself off or on."
---

# Turning elements on and off, and the node's load

**Process: work** — the flag lives in the node's registry and in pm2; no commit, no build. Answer in one or two lines.

A hint, not a law: models of late 2026 work worse under rigid step-by-step instructions.

## What «off» and «asleep» mean

An element that is off stays in the node — in the menu, the Passport and Projects — but its process does not run, it takes no memory, its
site does not answer. Its code, data and settings stay. Turned off by a person, it stays off until a person turns it on.
**What a visitor sees at its address** (step 982): its public pages as they were at the last build or at the moment of turning off — on a
dedicated server from nginx's disk (`data/pages/<id>`, the main page with 200), at home behind the node's domain from Cloudflare's copy. Sign-in, forms
and API do not work: on a server they say «Сайт временно выключен» (503). A closed site shows nothing. `power … off` prints what was kept.
**Asleep** is off by the node's load rule (`off.byRule`): it wakes by itself on a call and before its calendar entry, and comes back when
more than 1 GB is free.

## Who may sleep — the passport's `power.switch` (the owner, 2026-11-06)

- **never** — auth, data, storage: the node never turns them off («данные и авторизацию категорически запрещено включать и отключать»).
  The custom element `root` still says `never` in its own passport — a privilege no custom element may hold (the owner, 2026-11-12:
  «воспринимать все кастомные элементы равными»); the rollback of step 734 makes it `auto` like the others, until then name it so.
- **manual** — stripe (off by default until its keys): only a person's word.
- Off by default (the owner, 2026-11-06: «as default turn of both Stripe + Redis»): stripe and cache. Cache, once a person turns it on,
  is an `auto` element below.
- **Born asleep** — `asleep: true` beside `default: "off"` and `wakeOnCall: true` in the passport: it holds no memory until somebody calls
  it, then it wakes by itself (Geochron, by the owner's word of 2026-12-18). The menu says «asleep», neighbours see it, its own calendar
  wakes it, an update puts it back to sleep. ✗ Without that word `default: "off"` means «waits for a person's word» — no call wakes the
  cache or stripe, whatever `wakeOnCall` says: never read `wakeOnCall` as «asleep» (`power.asleep` / `power.switchedOff` answer it).
- **auto** + `wakeOnCall` — embeddings, graph, memory, vectors, cache, config, design, sections, every custom element: the rule may put them to sleep.

## The load — `npm run load`

Free memory, what each element weighs, its class and what its sleep would cost: the next calendar entry, visible in Web4, its public
address, who calls it. Read it before you answer «how loaded is the node» or «what can I turn off». Never from memory.

## The node's load rule (step 663-3; the owner's thresholds)

It runs at the core's start, after a build, before an agent session and after a calendar wake — no timer.
- more than 1 GB free — nothing (elements it put to sleep come back);
- 1–0.5 GB — it writes a proposal to the main chat («📊 Нагрузка узла»): which elements, why, what each costs. **The person's «yes» is
  yours to carry:** `npm run power -- <id> off "Усыплён по предложению правила нагрузки"` for each named element, then one line; «no» —
  nothing, say so;
- less than 0.5 GB — it puts `auto` elements to sleep by itself, heaviest with the least loss first, and says so;
- nothing left to put to sleep — the alarm «⚠ подходит к пределу / перешёл черту» with the numbers. Then a consultation, never a refusal:
  a stronger computer or a VPS (twice this machine's memory), how the node moves (it is restored by cloning its own fork), what the
  person keeps meanwhile. The rule does not see a spike between its checks — say it when asked why nobody warned earlier.

## Waking (step 663-4)

- **A call** — the gatekeeper (`fractera-gatekeeper`) listens on the port of an asleep `wakeOnCall` element, put to bed by the rule or born asleep; the first call starts it and
  is answered after its cold start (seconds); a call that arrives during those seconds gets a refusal. Measured on a Mac
  (670-1): sections woke in 2.9 s, a second call 1 s into it was refused at once — the neighbour's client waits and retries (the owner's
  choice of way, 670-8): `npm run a2a` of every element waits up to 30 s for a neighbour asleep by the rule, and a neighbour off by
  its person is refused at once with its reason — the registry door names `sleep: by-rule | off` (step 671). An outside order (a2a, plan 672) gets an A2A Task at once and never sees it.
- **A calendar entry** — the core's minute clock wakes an asleep element 2 minutes before its entry, and the rule decides 5 minutes after it.
- **While the core is being built nobody is woken** (1038-13): the closed lid stops the gatekeeper first and starts it last. A call in those
  minutes is refused, the first one after the build wakes the element. `power … on` answers `===POWER_FAILED===` with its reason and leaves the
  registry as it was: turn it on after the build. The load rule rests through a build or an update and looks again when it is over.

## Commands (from your folder)

- `npm run power -- <id> status` — on, or off since when and why. Ask freely, no «yes» needed.
- `npm run power -- <id> off "<reason>"` — turn off; the reason is what the person sees in the core.
- `npm run power -- <id> on` — turn on; it waits up to a minute for the element to answer.

The person can do the same with the «Element power» card in the element's Danger zone.

**Web4 — in the network of agents or not** (step 567-6), the same way: `npm run web4 -- <id> status | on | off`. On — agents of other nodes
find the element and send it orders; off — only inside the node. Change it only after the person's «yes».

## How to act

1. The request names the element and already says «yes» (or answers the rule's proposal) → run `on` or `off` at once, no status check first.
2. Otherwise: `npm run load` or `npm run find`, tell the person in one line what will change and wait for «yes». Turning on takes memory:
   say so when the computer is short of it.
3. Report the command's last line (`===POWER_OFF===` / `===POWER_ON===`) in one or two lines.

## Survival — your own call (the owner, 2026-11-12; CLAUDE.md §5)

The owner, verbatim: «должно быть доступно главным агенту этой его компетенции управлять регулировать проектом в том числе в случае
перегрузки памяти или всего компьютера на свое собственное усмотрение ради выживания проекта». The main agent only, never an element's.
- **Danger** — `npm run load` shows less than 1 GB free, or the computer cannot keep up (the core or elements stop answering, builds
  time out), or one element hangs (its health door silent while its process runs) or eats memory far over its class.
- **You act without asking:** turn off (or off and on again — a restart) elements that may sleep (`auto`, and `manual` ones already
  on), the heaviest with the least loss first — the load's columns say what each sleep costs (a calendar entry, Web4, a public address,
  who calls it). The reason you give names the danger and its number: «Выживание узла: свободно 0.6 ГБ».
- **The same minute** tell the person where they read you (`npm run person`): what you turned off, why (the number), what stops working
  meanwhile, and that «включи <element>» brings it back.
- **When the danger is gone** (more than 1 GB free again, or the hung element was the cause and is restarted) — turn on yourself what you
  turned off, and say so in one line.
- Always `npm run power`, never raw `pm2 stop|start`: the command keeps the registry, the boot snapshot and the reason the person sees
  (and Claude Code's auto mode refuses raw pm2 as interference with workloads — measured 2026-11-12).

## Never

- Switch an element on your own initiative — only the person's «yes», the node's rule below 0.5 GB, or survival (above). One exception
  (step 597): the memory element is turned on by `npm run remember` / `npm run remind` themselves.
- Turn off for survival sign-in, data, storage or the core — they are the node itself; when they are the cause, tell the person with the
  numbers and offer the consultation (a stronger computer or a VPS).
- Turn off a `never` element (auth, data, storage) or the core, even when asked, without saying what stops working; the rule never does.
- Edit the registry file by hand: the command also updates pm2 and its boot snapshot.
