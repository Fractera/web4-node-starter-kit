# The node's system messages to an agent — the closed list of kinds (step 698)

Every message the node writes to an agent starts with one head — `⟦node · <kind> · <element> · <HH:MM>⟧` — and then its text, as
before. The head is written only by `lib/agent-kit/node-line.cjs` (`head`, `parse`); a new kind is a line there and a row here, in one
commit. Messages to the PERSON have their own closed list (`lib/main-agent-cron/notice.i18n.ts`: ⏰ ⚙️ 🟢 📊 ⚠️).

| Kind | Who sends it | To whom | What the receiver does |
|---|---|---|---|
| `core-back` | the build's return (`lib/deploy/agent-return.cjs`) | the agent the build stopped | goes on from where it stopped; the main agent checks `serve:status`, hands cut work sessions again |
| `held-during-build` | the build's return | the main agent | reads each held line (`npm run state -- <id>`) and reports |
| `update-stopped` | the node update that ended before the core build (`scripts/node-update.mjs` → `scripts/agent-return.mjs --update-stopped`) | the main agent | the node runs as it was; reads `logs/node-update.log`, fixes the cause and starts the update again detached, tells the person — never waits to be asked |
| `build-failed` | the failed build (`scripts/serve.mjs` → `deliverHeld`) | the main agent | the previous build runs; reads the held lines, tells the person the build failed |
| `supervision-done` | an element's «done» under the main agent's lead (`lib/web4-items/supervision.cjs`) | the main agent | `npm run state -- <id>`, answers or gives the next part, reports |
| `job-done` | an element worker's «done» (`lib/web4-items/jobs.cjs`; a batch names every element) | the main agent | reads the reports, answers the person once |
| `first-session-done` | a newborn element's first session closed (`lib/web4-items/first-session.cjs`) | the main agent | closes the birth substep, goes to the next |
| `limit-resume` | the pulse after a stop by the subscription limit (`lib/agent-kit/pulse.cjs`, delivered by the main agent's clock at the reset) | the main agent | `npm run where`, then wakes the element «continue from your record» |
| `context-window` | the window hook on every turn from 55 % (`lib/agent-kit/window.cjs`, the status line writes `data/services/<id>/context.json`) | the agent itself | decides: a small last task first, or the letter to its next session and the reset now (from 85 % — now) |
| `came-from` | the hook on every turn of an element's session while its Mini App's «Перейти в чат» record is fresh, 30 minutes (`lib/agent-kit/came-from.cjs` reads `data/services/<id>/tg-context.json`, written by the element's door) | the element's agent | reads the person's next words in the sense of that section, unless they name another |
| `github` | the hook on every turn of an element's session when its measured GitHub binding changed since its agent last heard of it (`lib/agent-kit/github-news.cjs`, the print in `data/services/<id>/github-seen.json`) | the element's agent | takes the measured line as the fact and rewrites its own documents where they say otherwise |
| `session-lost` | the core's start (`instrumentation.ts` → `lib/agent-kit/resume.cjs` `markLost` → `scripts/agent-return.mjs --lost`, step 708) | the main agent whose session died with the core | the same conversation, continued: `npm run serve:status`, re-reads its state record, goes on and tells the person in one line that it is back after a cut |
| `model-switch` | the bridge after `session model <m> --continue` (the agent switched its own model mid-task) | the agent's restarted session, the same conversation | reads its state record's next action and goes on at once; asks nobody |
| `context-reset` | the bridge after `session clear --continue` (the main agent) or `npm run reset` (an element) | the agent's fresh session | reads its letter in the state record and goes on; asks nobody |
| `ask-core` | an element (`npm run ask-core`, its template) | the main agent | answers from the instruction, skill `answer-element` |
| `tell-core` | an element (`npm run tell-core`) | the main agent | passes the words to the architect, naming the element |
| `need` | an element (`npm run need`) | the main agent | finds who does it or asks the architect, skill `handle-need` |
| `permission` | the core's boundary guard of an element (`scripts/element-boundary-hook.mjs` → `/api/agents/permission`, `lib/agent-kit/permission.cjs`, step 704) | the main agent | judges the command itself, then `npm run permit -- <token> allow\|deny "<why>"`; no answer by the deadline — the element gets a deny by itself (skill `element-permission`) |
| `not-started` | the bridge (step 736): a task of the main agent not delivered in 10 minutes (a question on the element's screen, its session gone), or delivered and not in its conversation `AGENT_START_CHECK_MS` (3 min) later | the main agent | reads the named reason and acts at once: `npm run permit` / `npm run trust -- <id>` / the same task again with `npm run task` — never reports the element as working before this line's silence |
| `trust` | the bridge (step 736): an element agent stands on Claude Code's folder trust question and no Telegram bot carried it | the main agent | confirms it itself — `npm run trust -- <id>` (CLAUDE.md §4, the owner 2026-11-12) |
| `moved` | the move runner on the person's computer (`scripts/dedicated-server/move.mjs` → `wakeMainByNode` on the server, step 737-11a), once the server's node is live and holds the main bot | the server's main agent | writes the person one short greeting in Telegram — the node lives on its server now; first contact (`know-the-architect`) when it holds no picture of the person, before any development |
| `person-done` | the core's door `/api/node/person-asks` (step 761-16): the person pressed «Готово» in the bottom window of the panel for a request put with `npm run ask-person` — by the main agent, or by an element agent through its template (761-16d) | the agent that asked (the main agent or that element) | checks the result itself (never trusts the press alone), goes on with the step and tells the person in one line |
| `pult-request` | the Pult's «+ Новый элемент» (`/api/node/tg-app` action `newElement`, step 780) | the main agent | the person's own words: the order of a request (`skills_find`, `shape-the-need`, `npm run find`), the variants with a pick in Telegram; creates nothing before their yes |
| `pult-reset` | the Pult's «Сбросить контекст» → «Мягкий сброс» (`/api/node/tg-app` action `reset`, step 932-2) | the main agent | write the state record and the letter to the next session, commit, `npm run session -- clear --continue`; one line to the person |
| `pult-update` | the Pult's update tile → «Обновить» while the fork is behind Fractera or the last update failed (`/api/node/tg-app` action `update`, step 932-3) | the main agent | sync the fork yourself, then start the node update (the press is the person's yes); a failure — read the log, two lines to the person |

The elements' words carry the head right after the process word («Build process: ⟦node · need · s8y6x · 18:17⟧ …»): the bridge picks the
session by that word first (step 699).
