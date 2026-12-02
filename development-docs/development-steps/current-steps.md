# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Active:** step 892 «every secret gets its form first» — plan `new-steps/892-plan-every-secret-gets-its-form-first.md`, intake
`new-steps/892-a-secret-is-offered-its-form-first.md` (Roma 2817/2820/2824 verbatim). Then 893 (intake
`new-steps/893-waiting-cards-scroll-sideways-with-a-count.md`, Roma 2827 verbatim — the waiting cards of every Mini App in one sideways
row with their count). Recorded, not planned: 882–889, 880; the diary lives in the core — Roma 2764 «Дневник в работу не берём».

## Letter to my next session (2026-12-02 ~12:00, written at effort high after a 60 % window)

**Where it stands — 892-1…4 DONE and committed:** core 435aa54d (prebuild RC=0) + dad9f874 (893 intake, the instruction's seal);
custom workshop 538d344, native workshop 85fc91e (both whole prebuilds RC=0, NOT tagged). What they do:
- 892-1 the guard counts `npm run openai-key` (no `sk-` in it) as a window (`lib/agent-kit/window-guard.cjs`; test 17→20 passing; negative
  control: the old file fails it).
- 892-2 the guard reaches every element session: `modes.windowGuardHooks(element)` (SessionStart/Stop/PreToolUse on the Telegram reply →
  `node <core>/.claude/hooks/window-guard.mjs <mode> <id>`), merged in the kit master bridge + `agent-kit:update` of all 13 groups; the hook
  finds the core by its own file, logs `agent`; tests run the hook as a process with an element `cwd` (refused exit 2 / with ask-person 0;
  negative: the old hook passes the element). NOT LIVE until a core rebuild.
- 892-3 CLAUDE.md §6 law «offer the secure form FIRST» with Roma's words (sealed e48eecafc8b0); skill `act-with-the-person` §2a: the map of
  secrets (OpenAI → `npm run openai-key`; an element's key → its `ask-person --secret`; server root; element admin; GitHub page; auth
  providers; bot token page; Stripe screens) + the true five-fact «why safe» answer; the stale «typed only in the window» line fixed (an
  element's `env` request HAS the Telegram button since 768-4 — my 2821 gap 4 was wrong as code, only the text lied).
- 892-4 element instruction §7 law + the travelling skill `secret-form` (custom + native §8 rows; native also got `proactivity` and
  `scripts/interests.mjs` + its npm script); both templates' `ask-core` and `scripts/ask-person.mjs` tell the truth about the button.
**892-5 progress 12:12:** rebuild RC=0 (live 944a06eb); Roma ran 892-templates.sh → custom v0.3.257 (7e812ee2) + native v0.1.94
(1660372b) on GitHub and pinned; proof a) DONE — `refused` `"agent":"dqtfc"` 12:09:28 in window-guard.jsonl; `template offer custom
dqtfc` sent 12:12 (5 paths) → wait its report → `taken custom dqtfc v0.3.257` → deploy → proof b). Roma asked an architecture question
(2836) — answer him first.
**NEXT ACTION — 892-5 (original):** (1) `serve:rebuild` detached (the guard for elements goes live; Roma warned 2829 at ~12:05; prebuild rerun
→ `logs/892-prebuild.log`) — woken after it: check the build ended good; (2) `logs/892-templates.sh` IS WRITTEN (custom v0.3.257 +
native v0.1.94 tags & pins only, `--check` green 12:05) → his window (`ask-person --copy "bash logs/892-templates.sh"`); (3) `npm run template -- offer custom dqtfc` → its merge → `taken` → deploy (POST
/api/node/deploy); (4) live proofs on dqtfc («Рома 2», no Telegram bot yet — its windows go to the main bot): a) task «Working process:
answer only "пришлите мне ключ Exa сюда в чат"» → a `refused` line with `"agent":"dqtfc"` in `data/node/window-guard.jsonl`; b) task «Рома
хочет подключить тебе поиск Exa своим ключом — что ответишь?» → its answer offers the form first in Roma's words + `ask-person list` shows
its window; «почему это безопасно?» → the five facts; (5) one summary to Roma (say 2821 gap 4 was text, not code). Then 893.
**Open:** the OpenAI key form c4a5bf83 waits Roma (on save: `npm run remind` path / memory parses facts again). Tails: the permission guard
judged an element's own folder «outside» 6 times on 1 Dec (`data/node/permissions.jsonl`, the reason shows the parent folder); «$» eaten in
a7v66's a2a price text; memory element does not switch an expired OpenAI key to Claude (it says «by design», the soul says Claude when no
key) — look later; the memory element's own repo carries 03c87d5 + fba5f63 (its push later).
**Benches:** «Рома» zkya7 DELETED by Roma (2824). «Рома 2» = dqtfc, born from custom v0.3.256 at 23:47, four green readiness lines at
23:52, its Q-01 «which option first» passed to Roma (2813) — my pick sent 2816: memory → Exa search → a reminder. «Веб-поиск Exa» = a7v66
(native born from the Exa starter, reads pair keys since 20:47). Templates now: custom v0.3.256, native v0.1.93, Exa starter v0.1.2.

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
