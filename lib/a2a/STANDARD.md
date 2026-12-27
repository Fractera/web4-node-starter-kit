# A2A standard of a Fractera node — Google A2A v1.0 plus one Fractera extension

Source of truth: the A2A project, `spec/a2a.proto` (normative) and `docs/specification.md`, v1.0.0
(github.com/a2aproject/A2A). Field names below are copied from `a2a.proto`; JSON uses camelCase (spec: «All JSON
serializations … MUST use camelCase»). Nothing here renames or reshapes an A2A object. What A2A has no field for lives in ONE
extension, the A2A way (`AgentCapabilities.extensions`).

Terms of the node: **A2A** — elements of one node; **M2M** — nodes of the network. Both speak the same AgentCard.
The core is the centre of the node: it holds the registry and tells where a neighbour is; calls go DIRECTLY to the element.
Any element with the node key may call any element. Outside the node only each element's own card is visible. Web3
(Nostr, payments) is not part of the strategy.

## Where things live

| What | Where |
|---|---|
| the element's AgentCard (source) | `OWN-SERVICE-PROPS.json` → `a2a.card` |
| the published AgentCard | `GET /.well-known/agent-card.json` of the element (spec discovery path) |
| node registry entry (level 1) | derived from the card: name, description, skill ids and tags, fingerprint, card URL |

## AgentCard fields used (from `a2a.proto`)

Required by A2A: `name`, `description`, `supportedInterfaces` (`url`, `protocolBinding`, `protocolVersion`), `version`,
`capabilities`, `defaultInputModes`, `defaultOutputModes`, `skills`. Optional used: `provider`, `documentationUrl`, `iconUrl`.
`supportedInterfaces` is filled when the element is served (its address is known only then) and lists ONLY A2A endpoints the
element really implements. Until an element has an A2A endpoint (`message/send` …) the list is empty and the guard warns —
we never announce an interface that does not answer.

AgentSkill: `id`, `name`, `description`, `tags` (required), `examples`, `inputModes`, `outputModes` (media types).
**inputModes / outputModes = «what I accept / what I return»**; `examples` = what a caller would ask in words.

## The Fractera extension — `https://fractera.ai/a2a/ext/node/v1`

Declared in `capabilities.extensions[]` as `{ uri, description, required: false, params }`. `params`:

| Key | Meaning |
|---|---|
| `visibility` | `node` (neighbours only) or `network` (may be announced to other nodes) |
| `doors` | concrete doors per skill: `{ skill, protocol: http|mcp, method, path, key, input, output, errors, callers, spends? }` — input/output are JSON examples; `spends` — the env NAMES of the integrations a paying door spends (920-1) |
| `consumes` | what the element needs from neighbours: `{ skill, from, why }` — «what I need for this» |
| `process` | what it does by itself: `{ kind: signal|schedule|subscription, what }`; an outside service — `{ kind: integration, what, service, env, docs?, payer?, keys?, fallback? }`: `env` is the NAME of the key's variable, never the key; `payer` `caller` (each caller its own key, `keys` — the https page where it is got; `fallback` `refuse` by default or `owner-for-project`) or `owner` (the owner pays, for the project's own callers only) — 920-1 |
| `catalog` | `null` or `{ find, get, contribute }` doors of its catalog (levels 3–4) |
| `private` | doors that exist in code and are not offered (health, callbacks) |
| `a2aEndpoint` | path of the element's A2A JSON-RPC endpoint (v1.0: `SendMessage`, `GetTask`, `ListTasks`, `CancelTask`); published as `supportedInterfaces` |
| `a2aSkills` | skill ids executed by that endpoint; a call names one in a data part `{ "skill": "<id>", "input": {} }` |

Levels of the node and the operations find · get · contribute are described in the step plan; contribute writes into another
element's catalog and the receiver checks it, records origin and version, and answers accepted · pending · refused.

## Whose key pays — the payer contract (node step 920-1)

Roma, 2026-12-06 (Telegram 4172): «каждый кастомный элемент сам платил за свои поиски». A native element that calls a paid provider for
its callers says so in its card: who calls comes from the key (never a field of the request), whose key pays from `payer`, what each
door spends from `spends`. A caller of another owner never runs on the owner's key — Exa's terms (https://exa.ai/terms) 1.1 «non-sublicensable»
and 4.2(e) «resell, lease or sublicense … to any third party» say the same of every API licence we use. The rule lives here once
(`payerProblems` in `passport.mjs`, samples `scripts/passport-payer.test.mjs`); the native template's README section «Callers» and its
skill `serve-callers` tell an author how to build it.

## Power — `power` in `OWN-SERVICE-PROPS.json` (node step 663-1)

`{ "default": "on"|"off", "switch": "never"|"manual"|"auto", "wakeOnCall": true|false, "asleep": true|false, "reason": "…" | { "en": "…", … } }` — on or off
by default; never — the node never turns it off (auth, data, root, storage); manual — only a person's word (stripe); auto — the load rule
may put it to sleep and `wakeOnCall` lets a call wake it. No field — manual. `reason` is required when `default` is off. `asleep: true`
beside `default: "off"` and `wakeOnCall: true` — BORN ASLEEP: it holds no memory until somebody calls it, and the first call or its own
calendar wakes it (Geochron). Without `asleep` an element off by default waits for a person's word, whatever `wakeOnCall` says (the cache).

## Built for the network — `network` in `OWN-SERVICE-PROPS.json` (node step 920-11; Roma, Telegram 4202, «Да» 4208)

`{ "a2a": true|false, "why": "<one line, ≤200>" }` — the author's declaration whether the element is BUILT to serve outside agents
through Lagrix (a2a). `visibility` says where it is now (the architect's switch); this says what it is made for. The store shows it on
every starter and lists no starter without it (store standard v1.6); later only `a2a: true` goes into the network. The guard: malformed
→ a problem; a native without it → a warning (a rollout never patches a passport, so a hard fail would turn every born native red); a
custom element is never in the network (Roma 3486) — its silence says no, `a2a: true` is a problem.

## An outside order and the Lagrix rung (node step 670-6)

- **Inbound a2a order — a plan, not code yet:** `development-docs/development-steps/new-steps/672-a2a-inbound-order-served-by-the-element-door.md`
  — announcement (Lagrix doc 17 §17.1) → search → agreement over the encrypted channel = the knock on `a2aEndpoint` → the gatekeeper
  wakes a sleeping element, the endpoint answers with an A2A Task at once → escrow lock (doc 04, doc 27) → the element's DOOR serves the
  order (a model through the node's OpenAI key when needed); a Claude Code session never works for an outside customer (skill
  `provider-rules`) → delivery, acceptance, receipt.
- **The Lagrix rung — one contract for both kinds:** `lagrixSearch` in `lib/web4-items/lagrix-simulated.mjs` answers `a2a` (buy the
  result of work) and `f2f` (take a whole element) in one shape, `mode: "simulation"` until the network is live; the guard
  `scripts/check-lagrix-contract.mjs` (in `prebuild`) holds the shape, and the live adapter must pass it unchanged.

## Guard — `node scripts/check-passport.mjs <element dir>`

A2A required fields of the card and of every skill; extension shape; every door's skill exists; output example on every
door, input on writing doors; door paths appear in code; every Next `app/api/**/route.ts` is a door or `private`; the
card holds at most 40 skills and its registry entry fits 3000 characters; warning while `supportedInterfaces` is empty; `network` well formed (a native without it — a warning).
