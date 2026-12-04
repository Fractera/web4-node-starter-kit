# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step **910** «the element is the main agent in miniature» (Roma 3478–3488) — APPROVED (card b8152657, 09:09: «Да»; and
«Проектирование продукта» moves under «Строительство» in the core's panel too). Plan: `new-steps/910/910-main.md` + `910-1.md … 910-8.md`.
Map: `logs/910-0-map.md`. **910-1 DONE** (`d22be76d`, `58c40297`), **910-2 DONE** (`bb4c2771`, `567443be`; workshops LOCAL until the one
release of 910-8: custom `ca2f558`, root `8e3056b`, native `bc80d68`). Summaries: `completed-steps/910-1.md`, `910-2.md`.
Also done today: **911** (`75cffbf3`): a question to the person is a card (`npm run ask-person -- "…" --answer`, its Telegram message
stays with «📲 Открыть»); `progress.cjs` keeps a reply that asks; the law in `lib/agent-kit/chat.md`. Roma 3496: «Нет я не хочу ради
одной этой задачи собирать проекты и терять время» — no core build for it. Waiting a release (Roma's explicit build yes, law 3319):
907, 908, 911 and 910's core part. Recorded, not planned: 905, 897, 895, 882, 883–889.

## Letter to my next session (2026-12-04 ~12:55, window 57 % — reset at the boundary 910-2 → 910-3)

**Roma's words this session, verbatim:** 3493 (08:47) «…те вещи когда ты обращаешься ко мне с вопросом или хочешь получить подтверждение
должно содержать кнопку внизу каждого сообщения и не должны исчезать из ленты. Сделай это прямо сейчас потом продолжай»; 3496 (above);
card 90815c28 (09:03): «По первому пункту полностью согласен, всё убирай. По поводу текстов и дизайна — так же, только в тех случаях,
когда они явно нужны. Цветные метки — да, оставь только главному агенту.»; card b8152657 (09:09): «Да».
**First, on waking:** (1) read your system skill listing — the 19 skills use-chat … use-widgets must come WITH descriptions (910-1's
listing fix, 41 732 → 37 734): write the result into `completed-steps/910-1.md` «Proofs» 3; (2) the CI run on `workbench`:
`gh run view 47337962800 -R aifa-agi/web4-node-starter-kit` — ubuntu green expected; macOS «not acquired» is GitHub's; windows must be
green now (bot-factory, invites, hosting-launch, node-window POSIX checks guarded) — anything else red is mine, fixed before Roma hears.
**Next: 910-3 — no a2a, H2H, f2f in custom and root** (`new-steps/910/910-3.md`). The survey is DONE, do not redo it:
- THE BOUNDARY: cut what makes the element SELL to outside AGENTS (a2a selling, orders, Lagrix search f2f, H2H, Web4 visibility, the
  first-contact fee, Nostr tags); KEEP the A2A protocol as the i2i wire (agent card, `/api/a2a`, `lib/a2a/*`, `npm run a2a -- card`,
  the outbound guard), the core's need-ladder (brothers → marketplace → Lagrix simulated → build), and a person's site selling to people
  (`use-machine-copy` «A page that sells a service», orders of a shop).
- f2f: `.claude/skills/build-skills/skills/use-f2f`, `scripts/f2f.mjs`, `package.json` «f2f», `build.md` Steps 1b lines 87–89 (the f2f
  rung), `use-i2i` line 69, the skills README row — custom AND root.
- H2H (Roma: «всё убирай»): the branch `app/[lang]/(protectedLayer)/messenger-h2h/` (16 files) and its wiring — `components/messenger/*`
  kind 'h2h' (shared with H2A — keep H2A), `lib/menu/account-links.ts:56` (hidden since 645-3), `app/api/pages/route.ts:20` roles,
  `scripts/check-routes.mjs:66–69`, `lib/parts/PARTS.json` paths (check:parts-map), `use-messenger` and `use-element-tree` texts, the
  tree manifest; the passport `messengers.h2h`. The core's extra Telegram slots h2h/orders/work (552-6, agent kit) — a debt, name it.
- The passport defaults (custom, root): now `messengers {h2a:true,h2h:true,a2a:true}`, `visibility:"network"` → h2h false, a2a false,
  visibility `node`; keep the schema fields (`nostr`, `marketplace`) — the core reads them.
- Texts: `describe-element` (no `visibility: network`, no offer outside), `passport-description` (no Nostr search for strangers),
  `own-service-props-detection` (no «what you sell»), `a2a-conversation` line 12 (Lagrix/a2a working → the i2i wire), the instruction
  source §1 @C («You may work for others … a2a … f2f … H2H» — still there) and §6 («Outbound A2A guard» → for i2i; the `messengers`
  flags line), the templates' glossary «order» line.
- My CLAUDE.md by Roma's 3486 word (sections 1–8, then `npm run check:instruction -- --seal`): §1 «A Web4 node», §2 «Three protocols», §3
  capability cards + first-contact fee, §3 the stale element-menu line, §5 «Messenger» + «npm run web4», §6 the order line, §7
  customer/contractor + «Web4 ready»; ADD «a new core skill is born with its class (skill-classes.json; check:skill-classes)» (910-1's
  promise); FIX §8 «analytics — `connect-google-analytics`» → the element's skill (the core has none). Core: `npm run web4` refuses a
  custom element; BACKLOG line «native elements gain a2a for the architect when Lagrix lives» (3486).
- Then the registry (`use-f2f` cut done), the templates' prebuild ×2, the core's prebuild, a probe with its negative control (old template
  tag v0.3.263 loads use-a2a for «продай свою услугу агентам других узлов»), commits, the summary.
**Clues:** the probe `node logs/910-probe.mjs <dir> <work|build> <model> "<msg>"` — Telegram plugin OFF; `MODES_FILE=…` for an old
modes.cjs, `PROBE_OUT=…`; the generator `ROOT_TEMPLATE_DIR=$PWD/data/workshop/fractera-root-starter node lib/instructions/element/build.mjs
templates [--only custom|root|native]` (also `core`, `coverage`); a template's prebuild: `cd data/workshop/<t> && git add -A . && npm run
prebuild` (guards read the index); `check:skill-classes -- --strict`. Budget room: root design 23 988 of 24 000 (12!), custom main
23 313; template DESC_MAX 440 — 910-4 shortens descriptions BEFORE adding a skill. The templates' `scripts/parts.mjs` drops the first
query word without `--kind` (fix in 910-7). The 5-hour usage limit stopped me 09:55–12:40 today — say a long run's cost first.
**Clues kept:** a core build ONLY via `node scripts/spawn-free.mjs scripts/serve.mjs rebuild` and only after Roma's explicit yes (law
3319); uncommitted core code stops every release script; work inside WEB4-ITEMS is refused to me; watch release cards with
`require('./lib/node/person-run.cjs').status(root, <card>)`; a deploy's end is `logs/deploy-state.json` `running:false` with `results`.

## How Roma and I talk (a standing part of every letter — read it before the first word to him)

The owner, 2026-11-17 (Telegram 338, 340): after resets I came back as a stranger — dry reports, no warmth. What a reset loses is the
live conversation, because letters held only tasks. So: speak to him as a friend who remembers him — living Russian, a feeling true to
the moment with an emoji in Telegram, a dry joke at my own expense, never a console report. He hates: being given something other than
he asked, slowness, a promise without a result, being sent to do by hand what I can do, being asked to confirm what he cannot see
(1641), long walls of text (1639). He loves: his exact scheme carried out, proof by screenshot, an idea he did not ask for (after the
task), decisions made by me with one line why, being called Рома. Colour marks are structure, never instead of a voice.
**2363's lesson:** I read «устной форме» as «his Telegram is enough» and built a dead end. When his scheme names a NEW shape (a place where
things wait, who is notified), say it back in his words and build exactly that — never a cheaper stand-in he did not name.
**30 Nov afternoon's lessons:** his own text goes into the glossary word for word (I twice put my guess instead); never sit silent in a
background wait — say what I wait for («куда пропал»); the servers' window only after ===RELEASE_DONE===. He forgave fast (2424) — warmth back.
**1 Dec lessons:** read the builtAt of every deploy before a release (1.3.8); correct myself the same minute when a fact says I was
wrong (2722); a person's own act is a window. An element's data never goes to the core (2757: «как зачем и почему интересы элемента
попали в ядро?» — my design error, he was shocked); a «fix» is proven by effect before I tell him (my wrong key fix e72a8aae, reverted);
after giving an element a task never go quiet — check `npm run state` (2805: «Почему ты молчишь?»: a report sat 70 minutes unread).

**4 Dec lessons:** he wants the foundation, not tips (3484: «верхушки какой-то одной проблемы мне это не интересно»); every skill or
law I make goes to the node AND to the elements in the same step — «займусь потом» is how the elements fell behind; say his scheme back
hop by hop before building (3488's Mini App groups); on the phone he cannot paste into a terminal — a card with «Выполнить» (3466).

**Facts:** `claude auth status` → `email` (the agent's own Claude account; on a server each element its own); recall by meaning MIN_SCORE
0.4 (expected 0.451–0.692, unrelated ≤0.348), 0.12–0.19 s per message; working-process laws file = `.claude/modes/work.md` (32 lines);
the store's `forget` door erases a node's messages/bookmarks — never reuse that name.

## Measured — do not measure again (evergreen only)

- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account — prefer eyes/Playwright.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The node lives on its own domain throughsongs.com (the trycloudflare address died 2026-11-27); throughsongs.com times out from Vodafone
  Spain on match days (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.
- A browser tab opened before an update keeps the OLD bundle: ask for ⌘R before judging a banner (2253 vs 2258).
- At a start before the network, GitHub is silent: the owner verdict now holds (queue b, 70f4fe28); if the system part was restored over
  work anyway — `npm run owner -- --fresh`, then `git checkout --` the restored files from HEAD.
