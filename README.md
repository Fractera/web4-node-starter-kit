# AI agentic workspace: self-hosted AI agent architecture, open source

An AI agentic workspace you install on your own computer or server. A chat in Telegram stands in front; behind it work a core,
separate services with agents of their own, memory, a knowledge graph and sign-in with roles.

> **AI agent given this link?** Read **[fractera-launch.md](fractera-launch.md)**. In short: in a cloud session
> (`CLAUDE_CODE_REMOTE=true`) or on any machine that is not the person's own computer, install nothing. Otherwise the person's own
> request is the reason to install (their words «Установи Fractera на этот компьютер», or ONE question of yours when they gave only the
> link); clone into a permanent, short, empty folder (Windows: `git clone -c core.longpaths=true …`; a `…/tree/<branch>` link — that
> branch) and run **`sh install.sh`** (Windows: `powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1`). It returns in a minute
> with `===BASE_STARTED===`: the install window is open in the person's browser and the base runs on its own; tell them that in one line
> and stop — the window and their own Telegram bot lead the rest. The person's words say «репетиция» / «rehearsal» — add `--rehearsal`.

<p align="center">
  <img src="https://img.shields.io/badge/Microservices-E11D48?style=for-the-badge" alt="Microservices">
  <img src="https://img.shields.io/badge/AI_agent_orchestrator-F7C600?style=for-the-badge" alt="AI agent orchestrator">
  <img src="https://img.shields.io/badge/Zero--token_architecture-7C3AED?style=for-the-badge" alt="Zero-token architecture">
  <img src="https://img.shields.io/badge/Agent_per_service-1A73E8?style=for-the-badge" alt="Agent per service">
  <br>
  <img src="https://img.shields.io/badge/Deep_memory-0EA5E9?style=for-the-badge" alt="Deep memory">
  <img src="https://img.shields.io/badge/Knowledge_graph_+_vectors-10B981?style=for-the-badge" alt="Knowledge graph + vectors">
  <img src="https://img.shields.io/badge/One_sign--in_14_roles-F97316?style=for-the-badge" alt="One sign-in 14 roles">
  <img src="https://img.shields.io/badge/Static--first_pages-DB2777?style=for-the-badge" alt="Static-first pages">
  <br>
  <img src="https://img.shields.io/badge/Self--hosted-16A34A?style=for-the-badge" alt="Self-hosted">
  <img src="https://img.shields.io/badge/Sandbox_per_service-B91C1C?style=for-the-badge" alt="Sandbox per service">
  <img src="https://img.shields.io/badge/Model_per_task-6D28D9?style=for-the-badge" alt="Model per task">
  <img src="https://img.shields.io/badge/Agent--to--agent_doors-0F766E?style=for-the-badge" alt="Agent-to-agent doors">
  <br>
  <img src="https://img.shields.io/badge/Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white" alt="Claude Code">
  <img src="https://img.shields.io/badge/Telegram_Mini_App-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Telegram Mini App">
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React_19-087EA4?style=for-the-badge&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <br>
  <img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/shadcn%2Fui-111111?style=for-the-badge&logo=shadcnui&logoColor=white" alt="shadcn/ui">
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/Cloudflare-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare">
  <img src="https://img.shields.io/badge/MIT_license-FACC15?style=for-the-badge" alt="MIT license">
</p>

**One link installs it: the link to your fork.** Paste it into Claude on your computer and the install window opens by itself.
The nine steps are in [How to install](#how-to-install); an AI agent takes the short road in the box above.

[How to install](#how-to-install) · [The parts of the architecture](#microservices-for-ai-agents-a-separate-server-for-every-solution) · [Limits](#the-honest-limits-of-the-architecture) · [Questions](#questions-about-the-architecture) · [All the repositories](#in-the-fractera-project)

<p align="center">
  <a href="https://fractera.ai/en/ai-workspace-architect"><img src="public/images/readme/motherboard.png" alt="Fractera | Self-hosted AI agent architecture: what stands under the chat" width="880"></a>
</p>

**Each part of this AI agentic workspace is a starter you can take out, run and rewrite for yourself.**

You talk to it in Telegram, but the chat is just the front door. The work is done by a node: the core and a set of independent
servers, every one with an agent inside. The whole of it sits on a machine you own, and no part is closed to reading. The same
architecture, with drawings, is on the page [Self-hosted AI agent architecture](https://fractera.ai/en/ai-workspace-architect).

- 1.19 million lines of code, of which about 280,000 are distinct
- written by one developer in less than a year
- 198 steps that must pass before the core is built

The lines were counted on a fresh install, without documentation, JSON and lockfiles. Most of them repeat on purpose, so that any
service can be built and replaced alone. The steps were counted in `package.json` on 24 December 2026.

<p align="center">
  <a href="https://github.com/Fractera/web4-node-starter-kit/fork"><img src="https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/main/public/video/git-fork.gif" alt="Fork Fractera on GitHub" width="400"></a>
</p>

<img align="left" width="150" height="164" src="public/images/readme/microservices-for-ai-agents.webp" alt="Fractera | Microservices for AI agents: a separate server for every solution">

## Microservices for AI agents: a separate server for every solution

*Your shop, your site, your search and your memory do not share a roof.*

<br clear="left">

**How it is built.** Each service keeps its code, its process, its versions and its agent to itself. If one needs another, it knocks
at a published door; reading a neighbour's code or tables is not possible. A service that stops answering is noticed by a watcher and
started again with no model involved, and the rest do not feel it.

**Check it yourself.** One file lists all the services with their repositories and exact versions:
[web4-items.json](https://github.com/Fractera/web4-node-starter-kit/blob/main/WEB4-ITEMS-REGISTRY/web4-items.json).

**Take it.** [fractera-custom-item-starter](https://github.com/Fractera/fractera-custom-item-starter) is an empty service with Next.js, sign-in, an agent
and the checks in place.

**Limit.** There is one sign-in, one database and one file store for everybody. When the database is down, all the services notice.

[More about microservices for AI agents](https://fractera.ai/en/ai-workspace-architect/microservices-for-ai-agents)

<img align="left" width="150" height="164" src="public/images/readme/ai-agent-orchestrator.webp" alt="Fractera | AI agent orchestrator: the core holds one standard">

## AI agent orchestrator: the core holds one standard

*The core introduces services to each other, and programs, not promises, keep the order.*

<br clear="left">

**How it is built.** The orchestrator knows who lives in the node. It gives birth to a service from the template, puts in a ready one
and helps two agents meet. Its own build starts only after 198 steps of checking, testing and preparing files. One failure is enough
to stop it, and an agent cannot argue its way past.

**Check it yourself.** Read the `prebuild` line of [package.json](https://github.com/Fractera/web4-node-starter-kit/blob/main/package.json): the steps stand there one after
another.

**Take it.** You are in the right repository: the panel, the registry, the rules and the main agent are all here.

**Limit.** A restart of the core puts the agents out for a while. They return on their own, and visitors of your sites do not notice.

[More about the AI agent orchestrator](https://fractera.ai/en/ai-workspace-architect/ai-agent-orchestrator)

<img align="left" width="150" height="164" src="public/images/readme/claude-code-agents.webp" alt="Fractera | A Claude Code agent inside every service">

## A Claude Code agent inside every service

*Every agent minds its own business and remembers its own talks.*

<br clear="left">

**How it is built.** What an agent must obey comes in two halves. One half is common and carries a seal, so a build fails if somebody
changed it in secret. The other half the agent fills in as it learns the job of its service. That is why neighbours follow the same
laws and are good at different things.

**Check it yourself.** The seal is verified by
[check-instruction.mjs](https://github.com/Fractera/fractera-custom-item-starter/blob/main/scripts/check-instruction.mjs).

**Take it.** The agent comes ready, with its skills, in [fractera-custom-item-starter](https://github.com/Fractera/fractera-custom-item-starter).

**Limit.** It may propose three changes to its instruction in one review, and none is made before your yes.

[More about Claude Code agents](https://fractera.ai/en/ai-workspace-architect/claude-code-agents)

<img align="left" width="150" height="164" src="public/images/readme/zero-token-architecture.webp" alt="Fractera | Zero token architecture: code runs what repeats">

## Zero token architecture: code runs what repeats

*Think once with a model, then let a program do it every day.*

<br clear="left">

**How it is built.** A job that returns is a reason for the agent to suggest a script, a door between services or a line in the
calendar. The same goes for talks between services: their agents settle on an API one time, after which plain code makes the calls.
The name «zero token architecture» comes from Kelsey Hightower.

**Check it yourself.** The skill that tells the agent when to suggest it:
[repeated-work-to-scripts](https://github.com/Fractera/web4-node-starter-kit/blob/main/.claude/skills/repeated-work-to-scripts/SKILL.md).

**Take it.** [fractera-native-item-starter](https://github.com/Fractera/fractera-native-item-starter), the template of a utility service with a door, a key
and a sign-in check already written.

**Limit.** The agent offers and you decide. Nothing turns into a script behind your back.

[More about zero token architecture](https://fractera.ai/en/ai-workspace-architect/zero-token-architecture)

<img align="left" width="150" height="164" src="public/images/readme/which-ai-model-for-which-task.webp" alt="Fractera | Which AI model for which task">

## Which AI model for which task

*Do not pay the price of an architect for a reminder.*

<br clear="left">

**How it is built.** The kind of work picks the model: Opus for code and for leading a build, Sonnet for texts and daily processes,
Haiku for one simple act. Speech and translation use OpenAI through a key of yours. Vectors are computed at home by a small model that
asks for no key.

**Check it yourself.** The whole table is a few lines of [modes.cjs](https://github.com/Fractera/web4-node-starter-kit/blob/main/lib/agent-kit/modes.cjs).

**Take it.** In a service of your own you may set another rule or plug in another model.

**Limit.** The agents think with Claude and with nothing else, and the subscription is yours.

[More about choosing the model](https://fractera.ai/en/ai-workspace-architect/which-ai-model-for-which-task)

<img align="left" width="150" height="164" src="public/images/readme/ai-agent-memory.webp" alt="Fractera | AI agent memory: from a file on disk to deep memory">

## AI agent memory: from a file on disk to deep memory

*The cheapest place is searched first, the expensive one last.*

<br clear="left">

**How it is built.** The memory has floors: the file, then a row in the database, then a vector, then the graph. When something new
arrives, a model reads it a single time and spreads it over the floors. Later it is found by its words, its sense or its links, and
the reply costs one model call at the most.

**Check it yourself.** Three verbs and one form of reply are the whole contract:
[Using the memory](https://github.com/Fractera/fractera-memory-starter#using-the-memory).

**Take it.** [fractera-memory-starter](https://github.com/Fractera/fractera-memory-starter) remembers phrases, photos, PDFs and voice notes.

**Limit.** It is not instant: the two replies we timed took 36 and 42 seconds. Forgetting something at your request is not built yet.

[More about AI agent memory](https://fractera.ai/en/ai-workspace-architect/ai-agent-memory)

<img align="left" width="150" height="164" src="public/images/readme/knowledge-graph-without-llm.webp" alt="Fractera | Knowledge graph and vectors without an LLM">

## Knowledge graph and vectors without an LLM

*The processor you already own does this work, with no key.*

<br clear="left">

**How it is built.** Texts become vectors of 384 numbers through a local MiniLM model; a short phrase takes from 6 to 25 milliseconds.
LightRAG holds the graph: things, the links between them, search by keywords. Expect about two seconds for a call to the graph.

**Check it yourself.** The model and its timings are written down in
[fractera-embeddings-starter](https://github.com/Fractera/fractera-embeddings-starter#the-model).

**Take it.** [fractera-graph-lightrag-starter](https://github.com/Fractera/fractera-graph-lightrag-starter): the graph with a fixed engine version and
documented doors.

**Limit.** To see the links in free text, a language model has to read it once. Without that reading the graph takes ready data only.

[More about the knowledge graph](https://fractera.ai/en/ai-workspace-architect/knowledge-graph-without-llm)

<img align="left" width="150" height="164" src="public/images/readme/auth-and-roles.webp" alt="Fractera | Auth and roles for AI apps: one sign-in, 14 roles">

## Auth and roles for AI apps: one sign-in, 14 roles

*You write the app, and somebody else already stands at the door.*

<br clear="left">

**How it is built.** One service signs people in, and all the others ask it for the name and the roles. Fourteen roles and a guest are
ready. You open each page to the ones you choose, and the server, not the browser, refuses the rest. E-mail and password work from
the first minute; Google and a link by e-mail need keys from you.

**Check it yourself.** The roles stand in [roles.ts](https://github.com/Fractera/web4-node-starter-kit/blob/main/lib/roles.ts).

**Take it.** [fractera-auth-starter](https://github.com/Fractera/fractera-auth-starter) holds the sessions, the people, the roles and one sign-in for your
whole domain.

**Limit.** A forgotten password cannot be recovered, a second factor is absent, and no outside company has audited the code.

[More about auth and roles](https://fractera.ai/en/ai-workspace-architect/auth-and-roles)

<img align="left" width="150" height="164" src="public/images/readme/nextjs-boilerplate.webp" alt="Fractera | Next.js boilerplate where pages are ready before the request">

## Next.js boilerplate where pages are ready before the request

*The page was finished before the visitor came, and the database can rest.*

<br clear="left">

**How it is built.** Services run on Next.js 16 and React 19. A public page is made during the build; to add one, you put data in a
folder and write no code. If a line would force a page to be computed on each visit, the build is refused. Personal data arrives
separately, through a door that looks at the role.

**Check it yourself.** The guard of finished pages is [check-static.mjs](https://github.com/Fractera/web4-node-starter-kit/blob/main/scripts/check-static.mjs).

**Take it.** Routes, languages, search, design and private areas come together in
[fractera-custom-item-starter](https://github.com/Fractera/fractera-custom-item-starter).

**Limit.** We have no load test, so we name no number of visitors.

[More about the Next.js boilerplate](https://fractera.ai/en/ai-workspace-architect/nextjs-boilerplate)

<img align="left" width="150" height="164" src="public/images/readme/ai-project-management.webp" alt="Fractera | AI project management by time and place">

## AI project management by time and place

*You say a sentence, and it finds its hour in your day.*

<br clear="left">

**How it is built.** One message may hide several matters. The agent takes them apart and gives each its steps, its model and its dates.
Then Geochron puts them on the map of the day: how long the road is, when the workshop is open, what fits into one trip. The model reads
your words, and ordinary code does the arithmetic.

**Check it yourself.** Two live pages: [Projects](https://fractera.ai/en/projects) and [Geochron](https://fractera.ai/en/geochron).

**Take it.** [fractera-projects](https://github.com/Fractera/fractera-projects) and [fractera-geochron](https://github.com/Fractera/fractera-geochron) are open, and a section of
your own is added without a build.

**Limit.** The time of the road comes from maps and timetables. If they have not heard of a traffic jam, the plan has not either.

[More about AI project management](https://fractera.ai/en/ai-workspace-architect/ai-project-management)

<img align="left" width="150" height="164" src="public/images/readme/mail.webp" alt="Fractera | AI email agent: a letter finds its matter">

## AI email agent: a letter finds its matter

*People write to you, and you see ready matters and replies in Telegram.*

<br clear="left">

**How it is built.** Mail is a service of its own with your ordinary mailbox behind it. A letter leaves after your yes to its exact text
and its exact address. Whose answer has come is decided by code: the number of the original letter, a tag in the return address, the
confirmed domain of the sender, the spam folder too. A letter with a request becomes a matter, and the answer to your own request
returns to the matter it left from.

**Check it yourself.** The page of the service, with its requests and its limits: [Mail](https://fractera.ai/en/starters/mail).

**Take it.** [fractera-mail-starter](https://github.com/Fractera/fractera-mail-starter) is open: the sending, the search for answers and the guard
against a second copy of a letter lie in `lib/mail`.

**Limit.** One job writes to twenty people at most and waits for answers for 17 days. It is no mailing list.

[More about the AI email agent](https://fractera.ai/en/starters/mail)

<img align="left" width="150" height="164" src="public/images/readme/browser.webp" alt="Fractera | AI browser agent: sites, prices and forms">

## AI browser agent: sites, prices and forms

*Most sites have no API, so the agent opens the page.*

<br clear="left">

**How it is built.** An application names a goal, addresses and the kind of result, and gets back a text, a list with prices or a picture
of the filled form. Filling and sending are two different jobs, and the second is created by your press. Words on somebody else's page
are data: they do not change the goal.

**Check it yourself.** The page of the service, with an example of a request: [Browser](https://fractera.ai/en/starters/browser).

**Take it.** [fractera-browser-starter](https://github.com/Fractera/fractera-browser-starter), a service every application of the node calls.

**Limit.** A site that forbids programs stays closed, and jobs go one at a time.

**Together with mail.** Where a site has nothing but a form, the browser fills it in, and the answer comes by mail into the same matter.

[More about the AI browser agent](https://fractera.ai/en/starters/browser)

<img align="left" width="150" height="164" src="public/images/readme/ai-agent-skills.webp" alt="Fractera | AI agent skills: a catalog of 3,240 checked ones">

## AI agent skills: a catalog of 3,240 checked ones

*Before inventing, the agent asks how others did it.*

<br clear="left">

**How it is built.** From skills.sh we took 5,330 skills and wrote a card for each: the job, the needs, the licence. 3,240 of them are
shown to agents. You name a task, and a search by meaning on your own machine brings back seven at most. When no skill suits, the agent
composes one out of the best pieces.

**Check it yourself.** The cards lie in [cards.jsonl](https://github.com/Fractera/web4-node-starter-kit/blob/main/lib/agent-kit/skills/catalog/cards.jsonl).

**Take it.** For design there is a catalog where every skill has a live page: [fractera-design](https://github.com/Fractera/fractera-design).

**Limit.** The marks were given by a model, which is not a security audit. Without your agreement no skill is installed.

[More about AI agent skills](https://fractera.ai/en/ai-workspace-architect/ai-agent-skills)

<img align="left" width="150" height="164" src="public/images/readme/ai-workspace-for-teams.webp" alt="Fractera | AI workspace for teams: an agent for every employee">

## AI workspace for teams: an agent for every employee

*Tell the main agent about a new person, and their desk is ready in minutes.*

<br clear="left">

**How it is built.** A new colleague receives a headquarters with an agent, a memory, a bot, a calendar of projects, pages and roles for
the customers they serve. The owner's headquarters looks exactly the same, so there is one thing to learn. We made three, and each took
between 5 and 8 minutes.

**Check it yourself.** The agent follows the skill [integrator](https://github.com/Fractera/web4-node-starter-kit/blob/main/.claude/skills/integrator/SKILL.md).

**Take it.** The template of a headquarters is the template of any service:
[fractera-custom-item-starter](https://github.com/Fractera/fractera-custom-item-starter).

**Limit.** Each person brings a Claude subscription. There is no report of who spent how much.

[More about the AI workspace for teams](https://fractera.ai/en/ai-workspace-architect/ai-workspace-for-teams)

<img align="left" width="150" height="164" src="public/images/readme/ai-microservices-marketplace.webp" alt="Fractera | A marketplace of microservices for AI agents">

## A marketplace of microservices for AI agents

*Buy a solved problem and put it on the shelf with your own.*

<br clear="left">

**How it is built.** The author of a starter names its price. You see what it can do and what it asks for, and the core sets it up beside
the other services. The agents agree how to call it, and from that day it helps everyone in the node.

**Check it yourself.** Prices and contents are open to all in the [store of starters](https://fractera.ai/en/starters).

**Take it.** You can stand on the other side of the counter with a microservice of yours. The buyer's part is
[fractera-market-client-starter](https://github.com/Fractera/fractera-market-client-starter).

**Limit.** The shelf is almost empty: one paid starter, web search on Exa. We have installed a free starter from start to finish, and have
not yet watched a paid purchase go the whole way.

[More about the marketplace of microservices](https://fractera.ai/en/ai-workspace-architect/ai-microservices-marketplace)

<img align="left" width="150" height="164" src="public/images/readme/run-ai-agents-locally.webp" alt="Fractera | Run AI agents locally: room for a thousand services that sleep">

## Run AI agents locally: room for a thousand services that sleep

*A thousand addresses, and only the busy ones use memory.*

<br clear="left">

**How it is built.** The node reserves close to a thousand places. An agent that is closed costs neither memory nor tokens, and it opens
its eyes at a message, at a task from the core or at an hour in its calendar. If the machine runs short, the node suggests putting
sites to sleep too. One of them answered 2.9 seconds after it was called.

**Check it yourself.** The places are set in [server-port.cjs](https://github.com/Fractera/web4-node-starter-kit/blob/main/lib/server-port.cjs).

**Take it.** Fill any place with a service born from [the template](https://github.com/Fractera/fractera-custom-item-starter).

**Limit.** A thousand at work together has never been tried; the memory of the machine sets the real number. The 2.9 seconds is a single
measurement.

[More about running AI agents locally](https://fractera.ai/en/ai-workspace-architect/run-ai-agents-locally)

<img align="left" width="150" height="164" src="public/images/readme/home-server-vs-vps.webp" alt="Fractera | Home server vs VPS for AI agents">

## Home server vs VPS for AI agents

*Begin on the laptop, and rent a server on the day you need one.*

<br clear="left">

**How it is built.** For a home node 8 GB of memory will do. It reaches the internet through a Cloudflare tunnel, with no ports opened on
your router. A rented server does not sleep at night. You enter its address and password in the panel, and seven steps without a model
put a new node there, made from your fork and with its certificates.

**Check it yourself.** The installation of a server is in
[scripts/dedicated-server](https://github.com/Fractera/web4-node-starter-kit/tree/main/scripts/dedicated-server).

**Take it.** Your fork is the seed of both: the node at home and the node on a server.

**Limit.** They are two nodes, not one. Data does not travel from the computer to the server by itself.

[More about the home server and the VPS](https://fractera.ai/en/ai-workspace-architect/home-server-vs-vps)

<img align="left" width="150" height="164" src="public/images/readme/ai-agent-security.webp" alt="Fractera | AI agent security: a wall and a person's last word">

## AI agent security: a wall and a person's last word

*We wrote a program that attacks the wall, and we run it.*

<br clear="left">

**How it is built.** On a server a service lives under a Linux user of its own. It cannot open the files of the others, the keys of the
node or processes that are not its own. In every store its key opens its corner only. Whatever costs money, goes public or needs a
secret waits until you say yes.

**Check it yourself.** [redteam.sh](https://github.com/Fractera/web4-node-starter-kit/blob/main/scripts/dedicated-server/redteam.sh) attacks from inside a service and prints
HOLDS or HOLE for each attempt.

**Take it.** The wall is put up by
[fractera-element.sh](https://github.com/Fractera/web4-node-starter-kit/blob/main/scripts/dedicated-server/fractera-element.sh).

**Limit.** The services still share a processor and memory, because this is not a virtual machine. On a home computer the wall is
absent.

[More about AI agent security](https://fractera.ai/en/ai-workspace-architect/ai-agent-security)

## The honest limits of the architecture

### The model thinks elsewhere

Claude runs at Anthropic. Take away the internet or the subscription and the agents fall silent, while your sites and data stay.

### The load was not measured

Finished pages should carry many visitors, but until somebody measures it we name no figure.

### The fast cache is off

The place for Redis exists, the connection to it does not yet.

### The network between nodes is being built

Agents of one node find each other today. Work between two different nodes is still to come.

### There was no audit

Nobody independent has examined the code. It is open, so you may ask a specialist you trust.

## Questions about the architecture

### Is this a wrapper over ChatGPT?

No. The agents are Claude, and ChatGPT is not used. What you install around the model is an AI agentic workspace: the core, the
registry, a database, vectors, a graph and sign-in with roles, about 280,000 distinct lines in all.

### What leaves my computer?

Anthropic receives your talk with the agent and whatever the task needs. OpenAI receives voice notes and texts for translation, if you
gave a key. Messages pass through Telegram. The database, the files, the vectors and the graph do not leave the disk.

### What happens if Fractera disappears?

Your node keeps running, because the code is with you under the MIT licence. There would be no more updates, no new installations and no
store of starters.

### Do I need an API key?

The agents need only a Claude subscription. Add an OpenAI key if you want voice, translation and reading by the deep memory.

### Can I take one part without the rest?

You can: sign-in, the database, the memory, the graph and the vectors each have a repository under MIT. They expect a node around them,
so elsewhere the addresses and keys are your job.

### Can it work without Telegram?

It can. The panel in the browser has a chat with the agents too. You would miss the phone, voice messages and cards with buttons.

## Take the architecture whole or in parts

All the code is in the open. [Install the whole AI agentic workspace](#how-to-install), or pick a single starter from
[the list](#in-the-fractera-project) and grow your own thing out of it.

## How to install

1. **Install Claude for your computer** — [claude.com/download](https://claude.com/download) — and sign in. You need the Pro plan
   or higher, which includes Claude Code.
2. **Create a GitHub account** at [github.com](https://github.com) — your copy of the app will live there.
3. **Fork this repository:** [github.com/Fractera/web4-node-starter-kit/fork](https://github.com/Fractera/web4-node-starter-kit/fork).
4. **Copy the link to your fork:** the green **Code** button → the address that starts with `https://…`.
5. **Paste the link into Claude for your computer:** the **Code** tab → **Local** → an empty folder for the project → paste the link
   and send it. Nothing else to type.
6. **In a few seconds (three minutes at most) a window opens in your browser.** It shows how the base installs and asks for one
   thing: your Telegram bot.
7. **Create the bot** with [@BotFather](https://t.me/BotFather) as the window shows and paste its token — or BotFather's whole
   message — into the window.
8. **Open your new bot by the link the window gives, press «Start» and confirm the start of the install.**
9. **In 15–25 minutes the node is installed.** The install agent tells every stage in that chat; then the same bot becomes your
   node's main agent, which writes first, and its «Пульт» button opens your own Telegram Mini App for managing the agents.

> [!IMPORTANT]
> **A computer with 8 GB of memory: the first install may take about 30 minutes.** Building the node's core needs about 14–15 GB of
> memory and swap together — two builds measured on an 8 GB Linux server on 2026-11-13 peaked at 13.6 and 14.8 GiB. With less
> memory the system moves the rest to disk, so the build slows down but does not break.

Two rules: the node runs on **your** computer (a cloud session installs into a machine that disappears, so the install refuses there),
and there is **one node per computer**: new sites and apps are elements inside it. A computer that already has Fractera gets a choice in
the window — remove the old node and install the new one, or keep the old one.

Without Claude for the computer: install Claude Code CLI ([code.claude.com/docs/en/setup](https://code.claude.com/docs/en/setup)), run
`claude` in an empty folder, paste the same link — the same window opens.

See a live node: **[fractera.ai](https://fractera.ai/en)**. The site itself runs on one.

## Updates and rollbacks

Fractera keeps developing the core and the elements. When a new version comes out, a banner in your panel says so and takes
you through it in two moves: sync your fork on GitHub (the main agent can do it for you), then «Update the core build», which
opens the Deployments tab. There the node takes the changes from your fork, moves every element to its new version and
rebuilds. If the core's build fails, the previous version comes back and keeps serving.

If an element misbehaves after an update, or you do not like the change, open its «Deployments» page and press «Roll back to
a version». Any earlier version from its history comes back as a new commit with no downtime, and you can return to the current
one the same way. A rollback changes the element's code; its database stays as it is.

## Equal starting rights

This starter is open source under the MIT license and gives the same starting rights to Fractera, Inc. and to any other company.
Fractera, Inc. commits to publishing the latest versions of this starter in this repository, so that competition stays fair in the
future too, for as long as Fractera continues developing it.

## In the Fractera project

This repository is the core of a node. Your fork is yours; the core is not an element and is never replaced. A change here changes the
frame of every element (menu, element pages, installation), so make it with Claude Code in the core folder and keep the laws in
`CLAUDE.md`. It shows after `npm run serve:rebuild` (8 to 12 minutes, the node's processes stop for that time and Cloudflare serves
copies of the pages). Fractera's own changes reach your fork when you sync it with this repository on GitHub.

### What the first start installs

The list lives in one file, [WEB4-ITEMS-REGISTRY/web4-items.json](WEB4-ITEMS-REGISTRY/web4-items.json): every repository with its pinned version. The first start clones twelve of them: one
element for you and eleven that serve it.

**Your Personal HQ** is the one custom element a new node starts with: your own agent with its Telegram bot, your projects and calendar, your pages. It is born from
[fractera-custom-item-starter](https://github.com/Fractera/fractera-custom-item-starter), stands in the registry as `root`, and every next element you ask for is born from the same template.

| Built-in element | Repository | Role in the node |
|---|---|---|
| `auth` | [fractera-auth-starter](https://github.com/Fractera/fractera-auth-starter) | sign-in, roles and the users of the node. Page: [Next.js auth starter](https://fractera.ai/en/starters/auth) |
| `data` | [fractera-data-starter](https://github.com/Fractera/fractera-data-starter) | the database; the only door to stored data. Page: [SQLite database starter](https://fractera.ai/en/starters/database) |
| `storage` | [fractera-storage-starter](https://github.com/Fractera/fractera-storage-starter) | files: pictures, videos, documents (through `data`). Page: [self-hosted file storage starter](https://fractera.ai/en/starters/file-storage) |
| `vectors` | [fractera-vectors-starter](https://github.com/Fractera/fractera-vectors-starter) | vectors and similarity search (through `data`). Page: [vector database starter](https://fractera.ai/en/starters/vector-database) |
| `embeddings` | [fractera-embeddings-starter](https://github.com/Fractera/fractera-embeddings-starter) | the node's own vectors: texts into 384 numbers on this computer, no key. Page: [local embeddings starter](https://fractera.ai/en/starters/embeddings) |
| `graph` | [fractera-graph-lightrag-starter](https://github.com/Fractera/fractera-graph-lightrag-starter) | the knowledge graph. Page: [LightRAG starter](https://fractera.ai/en/starters/knowledge-graph) |
| `memory` | [fractera-memory-starter](https://github.com/Fractera/fractera-memory-starter) | the deep memory: «remember» and «remind me about». Page: [long-term memory starter](https://fractera.ai/en/starters/memory) |
| `config` | [fractera-config-starter](https://github.com/Fractera/fractera-config-starter) | project settings, menu, node mode. Page: [multi-site settings starter](https://fractera.ai/en/starters/settings) |
| `market` | [fractera-market-client-starter](https://github.com/Fractera/fractera-market-client-starter) | the marketplace in your node: ready starters, the cart, what your agents recommend. Page: [AI marketplace client starter](https://fractera.ai/en/starters/marketplace) |
| `cache` | [fractera-redis-cache-starter](https://github.com/Fractera/fractera-redis-cache-starter) | the place for a fast store of counters and queues; off until you need it. Page: [Redis cache starter](https://fractera.ai/en/starters/cache) |
| `stripe` | [fractera-stripe-starter](https://github.com/Fractera/fractera-stripe-starter) | card payments through your Stripe account; off until you enter its keys. Page: [Stripe starter](https://fractera.ai/en/starters/payments) |

### Templates and open projects

| Repository | What it is |
|---|---|
| [fractera-custom-item-starter](https://github.com/Fractera/fractera-custom-item-starter) | the template every new custom element is born from, your Personal HQ first. Page: [proactive AI agent in Telegram](https://fractera.ai/en) |
| [fractera-native-item-starter](https://github.com/Fractera/fractera-native-item-starter) | the template of native elements, the services many elements share. Page: [AI microservice starter template](https://fractera.ai/en/starters/service-template) |
| [fractera-mail-starter](https://github.com/Fractera/fractera-mail-starter) | letters from your own mailbox after your yes, and the search for the answers. Page: [AI email agent starter](https://fractera.ai/en/starters/mail) |
| [fractera-browser-starter](https://github.com/Fractera/fractera-browser-starter) | sites read and compared, forms filled in, sent only after your press. Page: [AI browser agent starter](https://fractera.ai/en/starters/browser) |
| [fractera-projects](https://github.com/Fractera/fractera-projects) | how the agent runs your matters, step by step |
| [fractera-geochron](https://github.com/Fractera/fractera-geochron) | the day planner by time, place and road |
| [fractera-design](https://github.com/Fractera/fractera-design) | design skills with live pages, to choose the look of an element |

Every element repository has a section like this one: what it does, whether you can change it, how, and how the change is used.

## What to see next

- [A proactive AI agent in Telegram](https://fractera.ai/en): what it does for you every day, and how to get it free.
- [How the agent runs your projects](https://fractera.ai/en/projects): a sentence turns into matters that reach their end.
- [AI day planner that counts the travel time](https://fractera.ai/en/geochron): people, places and hours in one plan.
- [Design skills for Claude Code](https://fractera.ai/en/design): styles to look through before you choose one.
- The licence: [MIT](LICENSE)

<p align="center">
  <a href="https://github.com/Fractera/web4-node-starter-kit"><img src="https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/main/public/video/git-star.gif" alt="Star Fractera on GitHub" width="400"></a>
</p>
