# Current steps — where the work stands right now

Read first in every session, before any plan and before any code; rewritten in place, never appended as a chronicle — **at most ~150
lines** (Roma 2026-11-27, Telegram 1731: «то что он разросся это плохо то что он работает это хорошо»). Updated by EVENT: the person's
decision (verbatim, at once), a fact that is expensive to measure again, a commit (its hash), a defect found on the way, the start of a
long or irreversible operation (before it), a changed next action. A section that stopped being true is deleted, not kept: the full
history of this file is git (`git log -p -- development-docs/development-steps/current-steps.md`; the last long version before this trim
is commit `37ad9cbf`). How steps are planned, proven and closed — skill `use-development-steps`.

**Done before 6 Dec (history in git, commit 37ad9cbf and later):** 910 (one session, the release 1.3.20–1.3.23), 912, 914, 915 (root born
from the custom template; 915-4 here and 915-6 the archive still open — below). **913** queued (material the person sends → our own skill).

**NOW — 960 (Roma 948 «Делай сейчас», 21:19 UTC; plan new-steps/960/960-main.md):** substep 0 DONE — Claude Code's hooks page (curl code.claude.com/docs/en/hooks.md): StopFailure `error` ∈ rate_limit, authentication_failed, oauth_org_not_allowed, account_on_hold, billing_error, invalid_request, model_not_found, server_error (529 too), max_output_tokens, cloud_credential_error, unknown; Esc = separate `Interrupt` hook (2.1.335+). WRITTEN (uncommitted): lib/agent-kit/turn-cut.cjs (detached sleeper; RETRY server_error/unknown 30s/2m/10m, max_output_tokens 3s; TELL invalid_request/model_not_found/cloud_credential_error; 3 tries/hour in data/services/<id>/turn-cut.json; stillCut by pulse.last.at; POST /api/agents/wake {service:self, reason:'turn-cut'} with the session's OWN key (element folder .env.local, build → root); give-up → led-by-main wake build in own name, else /api/node/notice kind work). NEXT: (a) pulse.cjs: turn-error with planOf≠null → spawn turn-cut.cjs ROOT element process.cwd(); turn-end → turnCut.clear; (b) app/api/agents/wake/route.ts: reason 'turn-cut' — caller node or service===me, pulse.last turn-error with RETRY error within 15 min → wake(service,{text,confirmed:true,continueLast:true}); check node-line.cjs knows head 'turn-cut'; (c) stop-line.cjs:41 comment; `where` «ход оборван N мин назад, продолжен узлом N раз»; (d) session tail/context: openClaudeFolders first on a walled node, «журнал закрыт ядру» instead of a trace; (e) --within term on npm run task (substep 2) — maybe later; test scripts/turn-cut.test.mjs with negatives; prebuild; build card (chat yes — football).

## Letter to my next session (2026-12-12 15:40 UTC — after 954-3/954-4/955 done, 957 coded; by me for myself)

**Bot:** @Fractera_build_mc47x_bot, chat_id 9296863226 (Roma, the owner). Before heavy work: `npm run where` for the limit line
(15:00: 5 h low, 7 days ~66 %, reset 17 Dec 20:00).

**NOW — 957 (Roma 875 «Сделай это» on the plan new-steps/957/957-main.md):** code done and staged/committed (see the commit «957: …»):
lib/web4-items/retired-names.mjs (record data/node/retired-names.json, 90 days, re-point, sweep, release, retiredFor with mtime cache),
proxy/retired.ts (308 + CORS, OPTIONS 204; proxy.ts matcher now lets files with a dot in, served as before), element-subdomain.ts (tunnel:
old hosts stay in the ingress → the core, DNS kept, expired dropped; server: old A records kept, retireName of `${from}.${zone}`),
hostnames.mjs retired rows (optional) + nginx.mjs 308/CORS block, element-address.ts (another's live old name is taken),
scripts/retired-names.mjs (list | keep-old <id> <old> | release <host>), scripts/retired-names.test.mjs 18 (negative control red).
**16:15 — PAUSED, Roma 882 «я вообще тебя ни хрена не понимаю … разве ты не должен был просто подвести итог моего разговора и отдать его в элемент?»** — card fd93477c asks WHICH conversation to which element; do nothing else until he answers. 957 built (6702a2e0) and LIVE-PROVEN (i9eon→botest957: old /x?y=1 = 308 to the new, -L lands 200 same page; back to i9eon OK, record released). DEFECT found (mine): `release` drops only the record — the tunnel route + DNS stay (botest957.throughsongs.com still in ingress → the core's sign-in pages), and a later rename keeps it (`kept` filter only drops oldHosts/expired/retiredNow). Fix plan: element-subdomain.ts `dropRetiredName(host)` (tunnel: ingress filter + deleteTunnelRecord; server: deleteDnsRecords + name-up) behind a door the UI line «Освободить сейчас» uses; CLI release calls it; rides ONE build with the UI line (mock first). 16:25: Roma 884 — 882 was meant for a server, not me (card fd93477c dropped). Fix CODED (dropRetiredName + door app/api/architect/retired-names GET ?id= / POST {release} — node key or architect; CLI release calls it; tsc RC=0). Mock sent (Telegram 886/887, scratchpad mock957/mock-390.png: under «В интернете:» — «Старый адрес ведёт сюда:», host mono, «до DD.MM.YYYY», outline sm «Освободить сейчас», small muted note); card 65bad99b → Roma 895 «макет … не имеет ничего общего с тем навыком дизайна» (I had not read .interface-design/system.md); REDONE by it (scratchpad mock957/mock2-{closed,open}.png: own section «Старые адреса» mt-12, H2 ui + one Small line, bordered accordion card, row = mono host + muted «ведёт сюда до 12 марта 2027», body = one sentence + outline «Освободить сейчас», all closed, shown only when names exist), Telegram 896–898, card 56507742 → Roma 900 asked where own-domain connection is (server ladder, 809 — shown, Telegram 901/902) → **Roma 904 (19:58): «давай закроем сейчас этот этап … сделай просто на вкладке домен описание перейдите на Desktop зайдите под логином паролем архитектора чтобы управлять вашими персональными доменами этого достаточно пока»** → the «Старые адреса» UI is DROPPED for now (the release fix stays, CLI); domainLadder.home now his sentence (ru/en), the hosting link removed — rides 1.3.39. (old plan: new component element-old-names.client.tsx (ElementAddress is 161 lines) + i18n en/ru in element-settings.i18n.ts, two-step confirm on the button, whole prebuild, ask the build, after it: `npm run retired-names -- release botest957.throughsongs.com` must drop the ingress route + CNAME (dig @1.1.1.1 empty). Was: (1) card 30f532c1 answered «Да» 16:02 → build done 16:09; how: `node scripts/spawn-free.mjs scripts/serve.mjs rebuild`
(never inside my session: it cuts itself); read logs/core-build.log on failure. (2) live proof here: rename the test element i9eon «Тест
бота» (POST /api/architect/items/i9eon/address or its page) → `curl -sI https://<old>.throughsongs.com/x?y=1` = 308 to the new with
/x?y=1, the same content; then rename back. (3) the UI line on the element's address page «Старый адрес … ведёт сюда до …» + «Освободить
сейчас» — a 390-px mock to Roma FIRST (load interface-design, use-primitives, use-shadcn before .tsx). (4) release 1.3.39 = 953 + 955 +
957: needs card 59fa23a0 «Выполнить» (templates custom v0.3.290 + native v0.1.106, `bash logs/953-release-templates.sh`, his gh key) —
SHOWN, waiting since 2026-12-11 22:22. Then the servers' update (his button), then on fractera.ai `npm run retired-names -- keep-old tiho3
tiho3` and `… keep-old tiho3 designs` (by its main agent — a forwarded text, or the server update's own step) and prove
designs.fractera.ai/antislop-ui/?x=1 → design.fractera.ai/antislop-ui/?x=1. (4b) **958 — «Превью» badges** — Roma 907 «пожалуйста сам» (his Pult blocked by football) = his yes. CODED 20:00–20:40: core 082eab92 (design-previews.mjs, owner+name join, dedup, pages first, panel search+saved badge; test design-previews 32) + fresh cards (lib/agent-kit/skills/catalog-fresh.mjs, catalog/fresh-cards.jsonl EMPTY in the repo, data/node/catalog-fresh.json, library+catalogCard+card.store; test catalog-fresh 14, negative red) — commit after tsc; template workshop 448611b (badge under the name, stretched link, z-10 star/«Сайт», lead line; dry release custom v0.3.290 GREEN) — logs/953-release-templates.sh now expects 448611b. Mock sent Telegram 908/909. **Whole core prebuild RC=0 at 8e7ececc (21:05 UTC)** after: check:api name, parts map ×2, node-key-split reader named, title→Tooltip in design-saved. Build card put → Roma 919 «Всё давай двигаться к этому маршруту» (21:20, the route's step 1 = this build) → BUILT 21:25, the core runs 63819403. LIVE PROOFS 21:27: (a) /api/node/element-design?item=root&q= → 108 rows, EXACTLY 10 with preview = the intake's list, each page 200, no skills.sh in any link; (b) keep-old + `retired-names release botest957…` through the new door → record ok · route dropped · dns-old 1; dig @1.1.1.1 and the authoritative NS empty; a forced-IP request still gets cf-cache-status HIT (Cloudflare cache copy, unreachable without DNS, expires itself). Telegram 922 summary. Release card 59fa23a0 closed, NEW card b6f12874 (958 named; --copy bash logs/953-release-templates.sh, --check tag:custom:v0.3.290) — his press at the Mac. Then: release 1.3.39 (RELEASE.json words + the step for servers' main agents to offer the new template to born custom elements), then his server buttons, then `template offer custom` here per born custom element. NEXT: the release card 59fa23a0 text is stale (953 only) — re-put it with 958 after football; then the core build (ask), live proof: exactly 10 badges via /api/node/my-design?library=1 from an element key or the panel search; then `template offer custom <id>` per born custom element; 1.3.39 RELEASE.json words (intake). **Roma 917:** existing elements (e.g. Yulia's) must work like new ones → after the release each node's main agent offers the new template to every born custom element (its agent merges, the core deploys); write this step into 1.3.39's release notes for the servers' main agents; here I do it myself. Roma 913: «Сайт» never skills.sh — done 2f98bce7 (prebuild RC=0). (5) 956 — the hand-over form (intake **22:00 UTC: templates RELEASED + pinned (custom v0.3.290 f0e18b07, native v0.1.106 86da402e; native needed its tree-manifest commit 95dfbb1); Fractera 1.3.39 RELEASED (logs/958-release-1339.sh, Fractera main = fork main = 1bb592fc; RELEASE.json 5 lines).** Before the servers: server-wall §5–6 read (proxy.ts: dotted paths → NextResponse.next() as before; server old names by nginx), prove:build-wall running. NEXT: checklist «Fractera 1.3.39 на серверах» (fractera.ai, aifa.dev; I press «Проверить снова», he «Обновить сборку ядра»; a walled bot «привет» before/after), then on fractera.ai keep-old tiho3 tiho3 / designs; then `template offer custom <id>` for born custom elements here. **23:53 UTC aifa.dev's update to 1bb592fc stopped on prebuild: stop-line.test.mjs M2 regex «Сброс в » vs «Сброс во вторник» (weekday-dependent; its report Telegram 935/936). FIX 07869d59 (во?), green on 7 weekdays under clock-shift, old regex red today; 1.3.40 release running (logs/959-release-1340.sh).**
pre-steps/2026-12-12-handover-letter-form.md): plan first, his yes, then code; meanwhile I write every task letter to an element by it
(the person's words · frozen · yours to decide · traps · ready when (numbers) · what I checked / only I can check).
**Done today:** 954-3 all five previews rebuilt (75/25, engine, loud, living scene); 954-4 the showcase live — now
https://design.fractera.ai (renamed by Roma 14:42 UTC; 954-main contract updated; studio «Превью» = substep 5 reads /index.json there);
955 native cards + App button from the first message, live-proven on i9eon (Roma 851 «Тест прошел превосходно … фиксируй»).
**Clues paid today:** no `timeout` on this Mac (RC 127 read as clean); `git add` new files BEFORE the prebuild (the words guard reads
tracked files only — «block» in a comment or a variable fails the core build); a core build started from my session cuts itself.
i9eon is disposable — delete by Roma's press (loss sheet card) when he says.

### The earlier letter (2026-12-11 23:20 UTC), kept for its queue and clues

**NOW — 954-3: five design previews, ONE per clean session** (Roma 688 «Да поехали» to the five in 685; the law of 953: one heavy job per
his word — his «да» covers exactly these five). Staging `data/workshop/design-showcase` (local git, `public/`, recipe
`skills/next-design-preview/SKILL.md` + `brief.md` — read BOTH whole, and NOTHING of the other previews' html: the brief's competition).
The queue (catalog id → slug), the first without `public/<slug>/index.html` is yours:
1. `nextlevelbuilder/ui-ux-pro-max-skill@ui-ux-pro-max` → `ui-ux-pro-max` — done 2026-12-11 (staging 546de2b, Telegram 690/691; by its data tables, its scripts not run; shots with --no-js = the final state, a --full shot needs --no-js or the scroll reveals stay hidden)
2. `alchaincyf/huashu-design@huashu-design` → `huashu-design` — done 2026-12-11 (staging aedda37, Telegram 697–699; «one day 07:40→midnight», CSS topic switch; its 3-direction gate decided by me — notes/huashu-design/, Roma 693 «настоящий сайт по ссылке»; mini-app img: never loading=lazy, a full shot shows it blank)
3. `bencium/bencium-marketplace@bencium-innovative-ux-designer` → `bencium-innovative-ux-designer` — done 2026-12-11 (staging 4ea7463, Telegram 703–706; «possession»: every your/yours italic in the owner's ink, hung in the margin; Literata only, added to assets/fonts; its A–J gate decided by me — notes/bencium-innovative-ux-designer/ROUND-2-CONTEXT.md)
4. `wshobson/agents@brand-landingpage` → `brand-landingpage` — done 2026-12-11 (staging 29eea03; Roma 710 answered its brand interview «технологично, ИИ, чат, эффективность, явно»; Stitch not run — no key; a first draft thrown away as a twin; centred hero + wiring diagram Telegram→computer→Claude, a traced voice note, Sora/DM Sans, emerald dark, 4 px)
   **75/25 since Roma 714/716** (the first previews were twins — my defaults decided every skill's gate): brief §3 and SKILL.md step 2 rewritten — Yulia = WHAT is said, the skill = HOW (sections, order, headings, hero, look); its interview/gate goes to Roma; `fingerprint` per entry + `fingerprintsCommon` in index.json — repeat none. Card 185c3180 answered — see item 6.
   **Living scene since Roma 723** (fractera.ai's page 6, five open-design systems): brief §3 — next to the headline the assistant does one real job, the visitor presses the last step, still frame on reduced motion, text reads without JS. Preview 4 has it (staging 6a3864c: Publish → «Published at HH:MM — after your yes»). Roma 729 «Вот это уже хорошее отличие» on preview 4. Preview 5 gets both rules from its start.
5. `miqdadbadjuber/anti-slop@antislop-ui` → `antislop-ui` — done 2026-12-11 (staging 2fd14dc, Telegram 740–742; «It prepares. You sign.», a receipt feeds from the top bar, Pay → blue stamp; dials 3/3/3 by Roma's standing rule «always loud» (card 095eb87a, now brief §3 + SKILL.md); its Delivery Gate in notes/antislop-ui/DECISIONS.md; tools/columns.mjs lays a full shot in columns)
6. **NEXT, its own clean session: REBUILD `ui-ux-pro-max`** (Roma, card 185c3180 answered 23:39: «Выбери любой из них и Пересобери С новым фильтром а потом дай мне в сравнение насколько они будут отличаться. После этого я приму решение стоит ли нам все те навыки прогнать через это правило»). FIRST copy public/ui-ux-pro-max/{desktop,phone}.png → notes/ui-ux-pro-max/v1-*.png and a full --no-js 393 shot of the OLD page → notes/ui-ux-pro-max/v1-phone-full.png; then rebuild under 75/25 + living scene + loud (read its skill whole, NOT its old html); then ONE picture old | new (columns.mjs per page, side by side) to Roma with what changed; update its index.json entry + fingerprint. His decision on 2–3 after it. Then substep 4.
   **DONE 2026-12-12 00:20:** v2 built (staging 78df888) — its engine search.py run with Roma's yes (card 073e5ee8): Brutalism, Product Demo + Features, Inter only, mint/teal/action orange; living scene memory → Yes → reminder; notes/ui-ux-pro-max/{ENGINE-design-system.md, compare-v1-v2.png}; sent Telegram 746–748. Card a42175cb answered 00:03 (Roma: «Это просто потрясающе безусловно прогони те два навыка по такому же принципу … видно они были испорчены»). Lesson: zsh does not split `set -- $a` — write each eyes call out.
7. **NEXT, its own clean session: REBUILD `huashu-design`** the same way as item 6 (Roma a42175cb): FIRST v1 kept — copy public/huashu-design/{desktop,phone}.png + index.html → notes/huashu-design/v1-*, a full --no-js 393 shot of the OLD page (serve the kept html from a temporary public/<tmp>/ folder, then delete it); read its SKILL.md whole (NOT its old html, NOT notes' old decisions as a template); run ITS engine for real — scripts only after a check of their imports and Roma's yes per skill (his yes for ui-ux-pro-max covered only that one); its 3-direction gate goes to Roma as a card unless loud decides it; 75/25 + living scene (a job not yet used: not Publish, not Pay, not memory→reminder) + loud; compare-v1-v2.png (tools/compare.mjs in the staging — cp into scripts/.compare-tmp.mjs, run, delete; zsh: write each eyes call out, `set -- $a` does not split); index.json entry + fingerprint + `rebuilt`; one Telegram reply with the picture; then clear --continue.
   **PROGRESS 2026-12-12 00:15:** v1 kept (notes/huashu-design/v1-{desktop,phone,phone-full}.png, v1-index.html.keep). Skill v3.5.0 read
   whole; repo cloned media-less to scratchpad/huashu/repo (a reset may clear it — re-clone `--filter=blob:limit=300k` + sparse !*.mp3 !*.png).
   Its engine: learn.py / design_lint.py ledger+check / capabilities.py / polish.py shot / ref_board.py / ref_card.py / offline.py /
   fetch_images.py (Wikimedia) — stdlib + Pillow + Python Playwright (none installed here; a venv in the scratchpad + `playwright install
   chromium`); writes ~/.huashu-design → set HUASHU_DESIGN_HOME=notes/huashu-design/.hd. gen_image.py borrows Codex (present, his ChatGPT limit).
   Card e0b74f56 waits: «да» / «да + codex» / «нет». Then: references/modules/web.md + directions.md + workflow.md; the 3-direction gate —
   6 direction cards, 3 full drafts (design-demos/), each 1 polish round → a card to Roma to choose → final with ≥2 polish rounds.
   Roma 752 answered (Telegram 754): the rules are not on servers yet — substep 7 of 954-main (showcase repo + template use-design).
   **00:20:** card e0b74f56 answered «Запускай родные скрипты» (no Codex). Engine runs — HOW in notes/huashu-design/v2/ENGINE.md (mac12:
   system node + a Chrome wrapper). v2 project = notes/huashu-design/v2/: spec.md, directions.md (6 cards; picked F HK street signs →
   a shop on your domain, A Hattori misregistration → a book becomes a course, D are.na definition list → competitors tracked), refs/.
   NEXT: build design-demos/dir-1..3.html (each reads only spec + its own card; assets ../../../../public/assets via a temp copy in
   public/_hd/), polish.py shot --mobile 1 round each, design_lint check/compare/ledger check, then ONE Telegram reply with the three
   shots + a card «which direction» (Phase 6 — stop and wait).
   **00:17 — paused at the 5-hour limit (94 %, reset 01:10):** dir-1 (F) built at public/_hd-dir-1/ (staging aff9e69), polish round 1
   done but item 3 of polish-log.md still OPEN (chalk board + notices = «text and boxes» on phone screens 9–10). Next: fix item 3,
   dir-1 item 3 FIXED; dir-2 BUILT 00:22 (polish item 3 OPEN — see polish-log); then dir-3 (D are.na — competitors tracked) at
   public/_hd-dir-3/, each from spec + its own card only. Engine env: `. scratchpad/huashu/hd.sh` (recreate per ENGINE.md if the
   scratchpad was cleared). Temp public/_hd-dir-* folders are deleted after Roma's choice (copies in notes/huashu-design/v2/design-demos/).
   **DONE 2026-12-12 01:55:** Roma chose «Ночная улица вывесок» (card c9703d18); final at public/huashu-design/ (staging d95ac95):
   3 polish rounds, 360/820/1440/393 clean, no 404; compare-v1-v2.png sent; index.json fingerprint + rebuilt; ledger add. Drafts and
   gate pictures kept in notes/huashu-design/v2/. Lessons: mac12 needs ENGINE.md's two tricks; in a flex column `container-type`
   + align-items:start collapses a box to 0 width; design_lint on copies in notes/ reports false broken images — lint the served page.
8. **NEXT, its own clean session: REBUILD `bencium-innovative-ux-designer`** — the same as 7 (its scripts: check imports, then a card for Roma's yes; its gate goes to Roma). After 8: tell Roma, next substep 4.
   **PROGRESS 2026-12-12 02:40:** no scripts in it. v1 kept (notes/bencium-innovative-ux-designer/v1-{desktop,phone}.png, v1-index.html.keep;
   v1-phone-full still owed — serve the kept html from a temp public folder). Skill v3.1.5 read whole (copies in notes/…/skill-src/).
   Round 1 per its law: notes/…/v2/EVIDENCE.md, round-1/A–J.html + capsules/ (withheld until his reaction) + fonts/ (OFL, independent:
   Commit Mono, Gidole, Junicode, Monaspace, Departure Mono, Velvetyne ×6), send/ = self-contained copies (fonts inlined) sent to Roma in
   Telegram 771–781, card 99a82c51 (staging 5572db9). LAW 14: Claude never renders/screenshots A–J. Roma picked B (card 99a82c51, 02:09); B capsule shown (Telegram 783); WAITING the explicit lock, card 4813bd42 «фиксирую B?»;
   none fits → another ten. After the lock: ROUND-2-CONTEXT.md (replace v1's) from the capsule → the landing under 75/25 + living scene
   (a job not yet used: not Publish, Pay, memory→reminder, shop sign) + loud, motion allowed in Round 2; NO SVG anywhere; compare-v1-v2.png;
   index.json entry + fingerprint + rebuilt. Roma 768 «еще два осталось до 5» — ask after bencium whether brand-landingpage and antislop-ui
   get the same rebuild (they were built under 75/25 already).
   **DONE 2026-12-12 02:55:** B locked (cards 99a82c51 «B», 4813bd42 «Yes»); landing at public/bencium-innovative-ux-designer/ (staging
   46418e1): the page as a memory index in Commit Mono, entries in alphabetical order of keys, living scene = a voice note filed into
   two topics + «File it»; ROUND-2-CONTEXT.md (constitution), compare-v1-v2.png, 360/393/820/1440 no overflow, no 404, console clean,
   no SVG. Lesson: `.row{display:grid}` beats the [hidden] attribute — add `[hidden]{display:none!important}`; no decoding=async on the
   mini-app img for full shots. Card «характер B сохранился?» (the skill’s freeze step) — card a2b3cb33 (Telegram 785–786 with the comparison); yes → freeze +
   notes/…/STYLEGUIDE.html (self-contained, in B's language, with its copyable prompts), a correction → fix the landing.
   **FROZEN 02:30:** Roma «Ok» (card a2b3cb33); notes/bencium-innovative-ux-designer/STYLEGUIDE.html (staging b38cffc), sent to him.
9. **NEXT, its own clean session: REBUILD `brand-landingpage`, then 10. `antislop-ui`** — the same as 7–8 (Roma 768 «Прекрасная разница , еще
   два осталось до 5» — the five previews all through the new rule; each in its own clean session; its gate/interview to Roma). After
   10: tell Roma, next substep 4.
   **PROGRESS 9 (2026-12-12 02:45 his clock):** v1 kept (notes/brand-landingpage/v1-{desktop,phone,phone-full}.png, v1-index.html.keep).
   Skill read whole (notes/brand-landingpage/skill-src/, 4 files). Its engine = Google Stitch (@google/stitch-sdk 0.3.5, STITCH_API_KEY;
   docs stitch.google.com, render only signed in). v1's sin: every brand pick after the adjectives was MINE (dark, emerald, Sora/DM Sans,
   sharp, Supabase). The core cannot take a Stitch key (person-secrets.cjs:123 «the core asks no keys») → the way is Stitch's web app in
   Roma's Chrome (extension connected). Interview checklist l656ed921 (7 steps: Stitch · admired site · light/dark · colour · font ·
   shape · confirm), one card at a time; card 77fa9dad (step 1, Stitch yes/no) WAITS. Roma's B1 adjectives stand (Telegram 710:
   технологично, ИИ/чат, эффективность, явно). Loud → colorVariant VIBRANT. Then: Stitch (or the skill's tables) → page under 75/25 +
   living scene (a job not yet used: not Publish, Pay, memory→reminder, shop sign, voice note filed) → compare-v1-v2.png, index.json.
   **02:40:** Roma delegated the whole interview (77fa9dad «От моего имени ответь на все вопросы»); answers in
   notes/brand-landingpage/v2/.stitch/{metadata.json,DESIGN.md}: LIGHT, #1E40AF VIBRANT, GEIST/PLUS_JAKARTA_SANS, ROUND_FULL, admired Vercel.
   Stitch opened in his Chrome (tab 2116221331, signed in) → «Additional Terms of Service» gate = his consent → card 6b621af7 WAITS
   («Continue» himself, or «без Stitch» → the skill's tables). After it: Phase 2 in the web app (design system), Phase 3 prompt by the
   skill's template (6-8 sentences, ≤6 sections), export HTML → .stitch/designs/desktop-v1.html, then our page from it + living scene.
   **02:55:** Roma pressed Continue himself (6b621af7 done). Stitch project 6744354919438242959 «Fractera Landing Page» (the Google
   account in his Chrome is named Iuliia). Stitch made its design system + desktop-v1 (copied via Export → Code to Clipboard → pbpaste:
   .stitch/designs/desktop-v1.html, Tailwind CDN + Google Fonts; full shot desktop-v1-full.png). Verdict on Roma's behalf (he delegated
   all questions): split hero = banned twin, false facts (any model, $0 local, desktop app, $20–40) → the skill's «looks like a template»
   → REIMAGINE 3 variants asked in Stitch's chat (02:57). NEXT: export the variants (select a screen → Export → Code to Clipboard →
   pbpaste → desktop-v2-option-a/b/c.html), pick per his standing rules, then our self-contained page (no CDN: fonts self-hosted woff2,
   Tailwind → plain CSS), Yulia's facts by the truth table, living scene, loud. Temp public/_stitch/ — delete at the end.
   **DONE 2026-12-12 03:05:** Stitch REIMAGINE gave 3 concepts (Approval Gate / Live Thread / Command Flow, desktop-v2-option-a..c.html +
   full shots); picked C «The Command Flow» on Roma's behalf (loudest, not a twin, room for the scene). Final public/brand-landingpage/
   (staging 568940b): blue rounded poster + giant Geist headline, scene = book PDF → course outline → «Yes, build it»; 360/393/820/1440 no
   overflow, no 404, console clean, reduced motion → result; fonts geist + plus-jakarta-sans added (fontsource, OFL); compare-v1-v2.png;
   temp _stitch* deleted. Lessons: Stitch's web app works without a key — Export → «Code to Clipboard» → pbpaste; its app is a
   cross-origin iframe (no JS read); its first screen came as the banned split hero and with false facts — the skill's own loop
   (REIMAGINE) fixed the look, the truth table the words.
10. **NEXT, its own clean session: REBUILD `antislop-ui`** — the same as 7–9 (its Delivery Gate / dials go to Roma unless loud decides;
   his delegation «От моего имени ответь на все вопросы» was for brand-landingpage only). After 10: tell Roma, next substep 4.
   **PROGRESS 10 (2026-12-12 03:15 his clock):** v1 kept (notes/antislop-ui/v1-{desktop,phone,phone-full}.png, v1-index.html.keep).
   Skill + core read whole (notes/antislop-ui/*.upstream.md). No scripts in it (antislop-pixel is another skill, not ours). Its engine:
   mode = during (we build; no ~/.config/antislop/settings.json); dials 3/3/3 by loud; the R-37 direction gate (wizard step 3: his
   direction / «пиши сам» with the AI-taste warning / skip = draft 1/1/1) → card 7ae558b1 WAITS (v1's sin: I took 710's words, given
   for brand-landingpage). After his answer: notes/antislop-ui/v2/DESIGN.md transcribed from his words (never invented), Design Read
   line, R-31 reasons file, page under 75/25 + living scene (a job not yet used: not Publish, Pay, memory→reminder, shop sign, voice
   note filed, book→course) + loud, full Delivery Gate report in notes/antislop-ui/v2/GATE.md, compare-v1-v2.png, index.json.
   **DONE 2026-12-12 03:25 his clock:** Roma «В стиле страйп» (card 7ae558b1) → notes/antislop-ui/v2/DESIGN.md (R-30 lifted by his ask;
   no Stripe asset/copy/hex). Page (staging 8f89d56): slanted gradient band, Hanken Grotesk 650/300, navy + one accent #5B50F0, scene =
   Competitor A prices → chart + table → «Approve 2 changes»; dark data-flow band; Gate PASS with click-through; 360/393/820/1440 no
   overflow, no 404. Lessons: a full-width absolute band must live in its own wrapper or body text lands on the gradient; a 1-column
   tablet width needs the desktop overlap padding cut; the core's playwright has no headless shell here — `channel:'chrome'`.
   **ALL FIVE REBUILT.** Substep 4 STARTED on Roma's word (Telegram 803 «Делай до конца», 03:18 UTC): handoff text for fractera.ai's
   main agent (staging HANDOFF-fractera.md, 9e9ceed; sent Telegram 804–805 for him to forward) — birth `create --native` «Витрина
   дизайнов» designs.fractera.ai, its repo by its own button. Card c6e97221 WAITS for the repo name (owner/name). Then: push the staging
   to its branch `showcase-import` with the gh key here (public/ 9.5 MB + .claude/skills/next-design-preview/{SKILL.md,brief.md}; NOT
   notes/ 36 MB, NOT HANDOFF), tell Roma it is there for the showcase's agent; check designs.fractera.ai/antislop-ui/ = 200 and
   index.json lists 11 from the outside after its deploy. Then substep 5 (the studio's «Превью»: core + template release).
   **08:58 UTC:** repo Fractera/web4-node-starter-kit-designs (private, born from native v0.1.105; Roma 813). Branch `showcase-import`
   pushed (c3b1cdd; GitHub shows index.json with 11, antislop-ui/ files); public/favicon.ico left out (app/favicon.ico exists); card
   c6e97221 done. WAITS: Roma's word to the showcase's agent to merge + serve (/<slug>/ rewrite past app/[lang], CORS on index.json,
   X-Robots-Tag) + deploy; then I check designs.fractera.ai/antislop-ui/ = 200 and /index.json = 11 from the outside.
   **09:20 UTC:** the showcase agent merged (33f9a29) and served (40ab8c6): /index.json 200 with CORS * + X-Robots-Tag, files 200;
   /<slug>/ → 500 (/<slug>/index.html 200) — card e14931e2 «again» with that defect for its agent.
   **955 (opened 09:16, Roma 816, research while the server works):** a factory bot of a native element on fractera.ai — no «Приложение»,
   no dialog. Found in code: tg-menu ensureElement's 60-s retry window swallowed the person's first messages after the refused connect,
   and once a session runs with the channel the node's reader never sees a message again (telegram.cjs running() → return); «held»
   trusted a record of another target. Fixed (uncommitted): lib/node/tg-menu.cjs (window only for chat-less calls, held = same target and
   host), bridge.cjs (a channel session start asks ensureElement) + agent-kit:update ×13, scripts/menu-first-chat.test.mjs 17 checks (the
   old code fails it: negative control). The dialog: hypothesis — the showcase agent was merging in a session without the channel; the
   factory's admission restart (846 channelAfterAdmission, after the turn) took the queue («Привет»), the buttons went off, «Да» and «Ты
   меня слышишь?» went to a busy session. NEXT: ask Roma «Ухожу на сборку?» → core build → a test native element here + his one tap in
   the factory → live proof of both → whole prebuild → commit → release to fractera.ai.
   **09:35 UTC:** SUBSTEP 4 DONE — designs.fractera.ai: all 11 /<slug>/ = 200 from the outside, /index.json 200 with CORS *,
   X-Robots-Tag noindex (card e14931e2 done). NEXT of 954: substep 5 (the studio's «Превью»).
   955 widened (Roma 821–825): the button appeared on fractera.ai once its agent woke (done hook); the real gap — a NATIVE element's card has
   no «📲 Открыть» (person-asks-telegram.cjs gives ownUrl only to non-natives) and its core-drawn Mini App (element-page.cjs) has no «Ждёт
   вас». Plan: element-page gets «Ждёт вас» + the Pult's card window (page-window.cjs SOURCE) for its own cards via element-door actions on
   ownCardAct (893-9 engine); the card message gets web_app `…/api/node/tg-app?el=<id>&open=ask:<id>`. Mock logs/955-mock/{1,2}.png sent
   (Telegram 827–829); card 9fac9e1d waits for his yes. Test native element i9eon «Тест бота» born (delete after the check).
   **09:55 UTC:** Roma 833 (block after the fuel card, mock 1b) → 836 «Давай запускай эту работу». Built: element-cards.cjs (the Pult's
   page-window SOURCE shimmed: call → element door «card»/«transcribe», render → window over the page or home), element-page «Ждёт вас»
   after the fuel, element-door card acts (own-card-act + own cancel + voice), state asks/notices, person-asks-telegram «📲 Открыть» for
   natives (`?el=<id>&open=ask:<id>`), page-window a.self drops the name. UI driven in Chrome on the new html (logs/955-ui: tile, window,
   answer sent, Проверяю…, Back, deep link, key → form, notices). scripts/native-cards.test.mjs 14 (negative control red). Whole prebuild
   RC=0. Commits 92577be3 (menu) + 826a4b02 (cards). NEXT: card «Ухожу на сборку?» → serve:rebuild → live on i9eon: Roma makes its bot in the
   factory (one tap) → /start + Привет → «Приложение» at once; a card from i9eon (ask-person as that element) → «📲 Открыть» → answer.
   **10:15 UTC:** Roma's yes (card 79a314e9). Build 1 cut (started inside my session — run it via `node scripts/spawn-free.mjs
   scripts/serve.mjs rebuild`); build 2 FAILED on the words guard («block» in element-cards.cjs comments — my prebuild passed because the
   file was untracked: `git add` before the prebuild). Fixed 5cdd51d8, whole prebuild RC=0, build 3 started detached.
   Build 3 FAILED on the type check (element-door transcribe return; my tsc ran through `timeout`, absent on this Mac — RC 127 read as
   clean). Fixed cbea90fa, tsc RC=0, prebuild RC=0, build 4 OK — the core runs cbea90fa.
   **955 DONE 2026-12-12 10:45 UTC (Roma 851: «Тест прошел превосходно я не обнаружил ни одной ошибки фиксируй успешное выполнение»).**
   Live proof on i9eon «Тест бота» (@test_bota_d387_bot, factory-made): connect 10:42:22 refused (user not found, expected); his first
   message → «Приложение» held at 10:42:58 (36 s later — inside the old 60-s window, the hole of 949-2 closed; logs/tg-menu-elements.json
   okChats [his chat]); i9eon's own card fa7f8fc8 answered from Telegram 10:44:31 (claimed via telegram — the native window works).
   Commits 92577be3, 826a4b02, 5cdd51d8, cbea90fa. NEXT: these reach fractera.ai only with a Fractera release (core) + the server's update
   — offered to Roma, his word decides; i9eon is a disposable test element — its deletion is his press (loss sheet), offered.
   **13:00–15:00 UTC:** my limit reset; Roma «Поехали» → card 59fa23a0 (templates 953) re-offered, then release 1.3.39 = 953 + 955.
   **Intake 15:00 UTC (Roma forwarded fractera.ai's two letters, Telegram 870–871):** pre-steps/2026-12-12-handover-letter-form.md (956: a
   hand-over form core→element and i2i — «ready when» with numbers, traps, what is the receiver's to decide, an answer before the work, one
   check, a journal) and pre-steps/2026-12-12-showcase-address-and-rename-redirect.md (the showcase is design.fractera.ai now — 954-main
   contract updated, /index.json 200, the old name 000; 957: a renamed element's old name dies silently — keep it as a 308 redirect for a
   time, path+query+CORS, its end date seen in settings).
The skill's text: `gh api repos/<owner>/<repo>/contents/<path>/SKILL.md -H 'Accept: application/vnd.github.raw'` (path from the catalog card's
`url`/`blob` in lib/agent-kit/skills/catalog/cards.jsonl, or `gh api repos/<owner>/<repo>/git/trees/HEAD?recursive=1`); a script the skill
ships is NOT run without Roma's yes. Checks: `cd data/workshop/design-showcase/public && python3 -m http.server 25690 --bind 127.0.0.1`
(run_in_background), `node scripts/eyes.mjs http://127.0.0.1:25690/<slug>/ --width 393 --height 852 --out …/phone.png` and 1440×900
desktop.png, plus 360×640 overflow; 404s: `cp data/workshop/design-showcase/tools/miss.mjs scripts/.miss-tmp.mjs && node scripts/.miss-tmp.mjs <slug>; rm scripts/.miss-tmp.mjs` (it needs the core's playwright).
Then: the entry in `public/index.json`, `git commit` in the staging, ONE Telegram reply to Roma: which skill (source, licence), what its world
is in one line, and the WHOLE page — never the first screen only (Roma 700: «где сам сайт … есть другие экраны?»): `eyes --full --no-js` at 393, laid out in columns as one picture (a playwright page with background-position slices, ~2500 px a column), and say plainly there is no public link until substep 4. Card 84a21f58 closed: Roma 708 «Ладно продолжай со оставшимися навыками» — no temporary link, the link comes with substep 4; go on with the queue. Then update this queue line («done: …»), commit current-steps.md, and
`npm run session -- clear --continue` — the next preview in the next clean session. After the 5th: tell Roma, next substep 4 (the birth of
the native «Витрина дизайнов» on fractera.ai — text for its agent; plan new-steps/954/954-main.md).

**Waiting for Roma (cards):** 59fa23a0 «Выполнить» `bash logs/953-release-templates.sh` (templates custom v0.3.290 + native v0.1.106 with
law 953; then the proof of substep 5 of 953 and release 1.3.39 — NO core build needed). Checklist lfbf11e8b step 2 (fractera.ai «Личный
штаб» from scratch) — his card a45a1e1f.
**Also open:** 952 (aifa.dev report, after his word; not critical — Roma 649). The law «native or custom by the architecture» is in
CLAUDE.md §3 (183c26b8) — 954's showcase is NATIVE.
- Owed, after that: dqtfc («Рома 2») takes v0.3.289 the same way; the rename FOR REAL on it (ask Roma the name; its agent asleep): the new
  address answers, the old does not, the bot's button follows — promised to him in 629. On a server: an own domain attached, «Ключи»,
  «GitHub», «Развёртывание» open. 950's filled prototype screens and 950-6's behaviour run — a model's work, the price to Roma first, not
  while the week stands at 96 %. «Назад» in the real Telegram — Roma's phone.
- Facts: `lib/tg-apps.mjs` `placeOf` moves a kind of apps home with its first app (apps cannot be made yet); «Добавить» and gadgets open
  `?soon=<id>`; Roma writes the «Скоро» texts further himself (592). Proof with a stub core — logs/951-proof/{core,click}.mjs (dev 25611,
  stub 25612, env NODE_DOMAIN_FILE / SETTINGS_SECRET=stub-key); mocks over live markup — Playwright page.evaluate, then a screenshot.
  Bash here: a foreground wait is refused by the node — run_in_background and end the turn.

**Clues paid for today:** a substep closes on the core's WHOLE prebuild, never the guards it touched (950-8 found it red since morning: `check:steps` wants «Surfaces seen:» with logs/eyes/*.png in a summary naming a .tsx; the words guard refuses «block» for a code fence; template `check:skill-process` — a description ≤ 440, the design pass's list ≤ 28 000). The workshop's live proof: NODE_DOMAIN_FILE=<dir>/data/x.json with <dir>/logs/runtime.json {port} points its door at a stub; APP_DB_PATH and SERVICE_DATA_DIR keep the tree and pictures in the scratchpad. the template's Button is Base UI — no `asChild`; a link as a button = `buttonVariants(...)` on `<Link>`/`<a>`.
Raw `<button>` is refused (check:shadcn-parts) → `Button`; a bare `<header>` is refused (raw-page-header). A new branch door must be in
`private` of OWN-SERVICE-PROPS/A2A-CARD.json; app/api/pages/pages.test.mjs has its own branch table; `npm run build:parts-map` after a
new layout or part. Long runs (prebuild, tsc, eyes loops) — always background, never a foreground wait over 60 s. Before a core build:
ask «Ухожу на сборку, 10–20 минут — можно?» and wait.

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

**4 Dec night (912-6):** a product he never named (Telegram Business) rode into a plan line from MY reading of his words — «какого черта»
(3717); it is a question of the say-back, never a plan line, and nothing of it is built until he answers. A channel to the outside
world is a native element born on a need (3720) — our own law §3, which I forgot.
**4 Dec lessons:** he wants the foundation, not tips (3484: «верхушки какой-то одной проблемы мне это не интересно»); every skill or
law I make goes to the node AND to the elements in the same step — «займусь потом» is how the elements fell behind; say his scheme back
hop by hop before building (3488's Mini App groups); on the phone he cannot paste into a terminal — a card with «Выполнить» (3466).

**9 Dec (msg 31):** «Да блядь я не сказал тебе делать я с тобой разговариваю» — while he talks a design over, NO card «беру в работу?» and
no plan to approve: discuss, give my leaning, one question; a card only when he asks for a decision.
**Facts:** `claude auth status` → `email` (the agent's own Claude account; on a server each element its own); recall by meaning MIN_SCORE
0.4 (expected 0.451–0.692, unrelated ≤0.348), 0.12–0.19 s per message; working-process laws file = `.claude/modes/work.md` (32 lines);
the store's `forget` door erases a node's messages/bookmarks — never reuse that name.

## Measured — do not measure again (evergreen only)

- The storage and an element's picture, 912-7 (`logs/912-7-media-probe.mjs`): `visibility=private` is unreadable even by its owner
  (`/media/<id>/file` 404, no other door); the default `public` is read ONLY by the owner's key (another element 404, no key 401, not
  in another's list) — and the element's open route `/api/media/<id>/file` serves it to anyone holding the id.

- The thread search on the live graph, 912-2 (`logs/912-2-graph-probe.mjs`, space `probe-9122b`): the graph alone 10/13 paraphrases,
  bare «STO» → nothing even when the thread says STO, «с комодом» → the Lanzarote hotel; merged with the words layer 12/13 (miss: an
  English paraphrase of a Russian thread), outside 1/8 («рецепт борща» → graph noise, g2+w0 like true English hits — no clean cut);
  a card change re-sent with the same anchor: +0 chunks, a new event +1; the query answer's mark is `file_path` (`origin` = «node»).

- The graph (LightRAG 1.5.7, MiniLM-L12) on this node, 912-1: a query ≈ 3.5 s (p50 3529 ms, p95 3632 ms — a process per call); a
  repeated insert REPLACES an entity's description, CHUNKS accumulate; threshold 0.45: 11/12 paraphrases, 1/8 leaks (0.4: 11/12, 2/8;
  0.5: 10/12, 0/8); `graph-status` with the node data key lists no named spaces — count in `data/services/graph/spaces/<space>/`.

- The Claude in Chrome extension has NO «activate tab»; several browsers are connected to this account — prefer eyes/Playwright.
- macOS has no `timeout`: a command wrapped in it never runs (RC=127) — read the real exit code of every check.
- `git commit -am` once swept a restored CLAUDE.md and a skill into a commit — explicit paths only (memory no-commit-am).
- The core listens on `localhost` (IPv6 too): `127.0.0.1:24680` may refuse — use `localhost:24680`.
- The node lives on its own domain throughsongs.com (the trycloudflare address died 2026-11-27); throughsongs.com times out from Vodafone
  Spain on match days (memory spain-cloudflare-ip-blocks); never restart the tunnel for it.
- A browser tab opened before an update keeps the OLD bundle: ask for ⌘R before judging a banner (2253 vs 2258).
- At a start before the network, GitHub is silent: the owner verdict now holds (queue b, 70f4fe28); if the system part was restored over
  work anyway — `npm run owner -- --fresh`, then `git checkout --` the restored files from HEAD.
