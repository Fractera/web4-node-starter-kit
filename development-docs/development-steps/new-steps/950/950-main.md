# 950 — the design studio of a custom element: its own branch, two routes, sets of up to five skills

Status: IN WORK since Roma's «Да» (card 41c41759, after Telegram 536). Closed: 950-1 … 950-6 and 950-8 (`completed-steps/950-1…6.md`, `950-8.md`); open: 950-7.

## Roma's words (2026-12-11, Telegram, verbatim)
- 506 (the TZ of aq1he's agent): skills load lazily by 10; a star on the left keeps a skill for analysis, «Посмотреть сайт» on the right
  opens its page; at most 5 («иначе человек залипнет навечно и сожжёт все токены»); a toast with the counter; at the fifth: «Вы добавили
  максимальное количество навыков для сравнительного анализа. Перейдите к заполнению брифа и загрузите референсы».
- 508: «перед следующим обновлением мы с тобой сразу проработали возможность работать с дизайном внутри нашего мини приложения. Это будет
  касаться только стартового кастомного шаблона. … прислал скриншоты экраны прежде чем запускать разработку».
- 512: «Мы должны дизайн добавить сюда не так ли?» (the «Строительство» screen).
- card 511fdbc0: «Я подтверждаю эти краны … Где … внутри файловой системы папки app Нам нужно создать эти динамические маршруты? … агент
  должен как рыбу в воде ориентироваться … зафиксировать в дереве маршрутов а также внутри навыка … readme.md … Папка доступные для
  архитектора или администратора элемента верно?»
- 530: «в случае если пользователи задают вопросы связанные с дизайном его отрисовать в соответствующую вкладку … дизайн может
  разрабатываться для использования внутри своего продукта? Пользователь может работать просто над прототипами дизайн который будет
  применять во внешних инструментах … готовые дизайны будут храниться в двух маршрутах это дизайны собственной страницы и дизайны
  проектов … мы запрещаем больше пяти навыков за один заход но это же не связывают ограничения в будущем? … учебник … тоже ложится в
  навык дизайна разве нет?»
- 531: «почему … решил положить дизайны во вкладку Telegram? Подумай хорошенько … плюсы и минусы … во вкладке Telegram или … основного
  проекта или вообще нужно просто создать соответствующую вкладку прототипа дизайна?»
- 536: «Итак мы готовы начать разработку?»
- card 2eec9ecd (2026-12-11 16:09 UTC), on the two NEW screens of a file (`logs/950-mocks/950-8-S5-file.png`, `950-8-S6-file.png`): «Утверждаю».

## The shape (said back in 534, mocks S1–S6 approved, logs/950-mocks)
One design STUDIO per custom element, its own branch of real pages (phone and computer alike); the Mini App keeps one row «Дизайн» in
«Строительство» that opens it inside Telegram. One tool, two targets: the element's own face (`site`: the winner is pinned into the
element — code, a build) and a project file (`file:<id>`: the result is an artifact of that file — data, no build). A SET («заход») is
one comparison of at most 5 skills; sets are unlimited, each with its history; the last winner may defend its title in the next set.
A design question in the chat lands on its canvas — the tab — and the chat gets one line with «Открыть».

## Decisions (each with why)
- D1 The studio is its own branch `app/[lang]/(protectedLayer)/design/`, not `tg/` and not `admin/` — the template's law 848 (the Mini
  App is a remote, never a copy of an app's function), one implementation for phone and computer, one folder and one README for the
  agent (Roma 531, 511fdbc0). `admin/` is the app's administration (orders, people), not a workshop.
- D2 Own-face prototypes stay at `prototypes/` (`/prototypes/<id>`) and the token editors and the brief stay at `admin/design` — the
  studio maps and opens them. ✗ My first answer (950-home-ru.md §6–7) moved them; measured before planning: 17 template files name the
  prototypes' paths (scripts, guards, doors) and every live element holds its own prototype folders with the sections its agent wrote —
  a move migrates that work in every element for a nicer address. Corrected the same hour.
- D3 Project designs are DATA — artifacts of the project file (`tg_artifacts`, 912-7), a new artifact kind `artifact-design`: the HTML
  prototype in a sandboxed frame + the package for outside tools (tokens.json, DESIGN.md, phone and computer pictures). The line is the
  node's own test «will git change?» (Roma 530).
- D4 ≤ 5 skills per set, held by the core's door (6th → 409), unlimited sets; «champion and challengers»: the winner of the last set
  takes one of the five places of the next one, so a new set can never end worse.
- D5 HTML prototype + package now; print layouts (a textbook's PDF) — a later step (my pick, asked in 534, not objected).
- D6 The «Сайт» button inside a skill's row is Roma's explicit word (506 §2.3) — an exception to the Mini App's «no button inside a row»,
  on the studio's skills screen only.
- D7 Every menu item may list the screens opened from it (`rows`): Back leads to it and `check:tg-menu` stops warning — today it warns on
  `github`, `deploy`, `keys` (a failure from the next tag) and Back from «Ключи» leads home instead of «Настройки».
- D8 Selections stay in the element's own space of the node's database (the core's design store) — never a second store (CLAUDE.md §3).

## Substeps, files and proofs (the test checklist — each line is run and marked passed/failed before the substep closes)

### 950-1 Core: sets with a target and the 5-cap
- `lib/main-agent/element-design-store.ts`: tables `design_sets` (id, target `site` | `file:<id>`, champion, winner, why, created, closed)
  and `design_set_skills` (set, mark, added); the cap inside the INSERT; an element's current `test=1` skills become set 1 of `site`.
- `app/api/node/my-design/route.ts` — the element's own door (its key names it; only its own space): state of a target, the library by 10
  with a cursor and words, star / unstar, «next» (wakes its design pass for ONE prototype), approve (`site` → pin; `file` → winner).
- `lib/node/element-doors.mjs` + the new door (the server's wall lets it through); the desktop door `/api/node/element-design` gets the cap.
- [x] real-SQL test (`scripts/design-sets.test.mjs`, node:sqlite — the same statements): stars 1–5 pass, the 6th refused and not
  written; unstar + star passes; two targets keep separate counts; the champion seated; one open set per target; the past adopted;
  negative control — the cap lifted writes a sixth. 28 checks ✅
- [x] library and doors (`scripts/design-studio-door.test.mjs`): one list, pages of 10 with stars and «проиграл», the 10-minute keep
  (negative: after 10 min searched again), «Сайт» (skills.sh → GitHub → none), the door names its caller by the key and reads no id
  (negative: a body id is caught), 409 on a refused star, the computer tab keeps the cap and shows why. 20 checks ✅
- [x] the wall list test (`node-key-split`, 40) green; `check:api` green; `tsc --noEmit` green.
- [ ] live: the door with an element's own key → state + a page of 10; a neighbour's key → refused — DEFERRED to after the one core
  build of 950-7 (the node runs only in production; the studio of 950-3 is the first real caller).
- Champion seating lives in the store (`design-sets.mjs` `open`), not in `prototype.mjs` — one place for every caller.

### 950-2 Template: the branch `design/` and one lock
- `design/`: `layout.tsx` (AccessGate with `PROTECTED_GROUP_ROLES.admin`, no site chrome — the Mini App's way), `_data/` (the hub),
  `_pages/site`, `_pages/projects`, `_pages/skills`, `[...slug]/page.tsx` (`childRoute` + virtual set and prototype screens),
  `README.md` + `CLAUDE.md` (the map: what is code — prototypes, pin; what is data — sets, project artifacts; where each result goes).
- `design/api/*` → the core's `my-design` with the element's key (as `tg/api/build` → `my-build`).
- `proxy.ts`: `ELEMENT_ADMIN_BRANCHES` + `design`, `prototypes`; `prototypes/layout.tsx` → the admin category (the hole of 950 research).
- [x] template test `scripts/design-studio.test.mjs` (31): the edge, both layouts, the prototypes' list page, the page locks, the pages
  door, the shot door and the studio's door all hold the admin category; the door checks the role on GET and POST and forwards no id;
  inside Telegram `/design` takes the launch, a plain browser the form; negatives — the old architect-only sign, a branch outside the
  table, a forwarded id. `admin-pages-gate` 12 samples (5 new). ✅
- [x] the template's whole prebuild green (58 guards: routes 96 in the closed list, pages, A2A card with the door private, parts map,
  shadcn); `tsc` — no error in the new files (6 old ones: stale `.next/types` of a removed branch, `own-site.test.mts`). ✅
- Template commit b0125f1 (workshop, not pushed — 950-7).

### 950-3 Template: the studio's screens S2–S6
- The Mini App's row, head, group and note move from `tg/_components` to `components/tg/` (one owner, both branches import; parts cards).
- Hub (S2): «Облик сайта» (skills N/5 → brief → prototypes → approved) and «Дизайны проектов» (a row per file with sets).
- Skills (S3, S4): 10 at a time, «ещё» and scroll; star; «Сайт» (skills.sh → GitHub → none); the bar «N из 5» + one blue «Дальше — бриф и
  референсы»; Sonner toasts «можете добавить ещё N» / the max text (506 verbatim).
- Set (S5): prototypes one by one, «Собрать следующий»; prototype (S6): phone / computer, «Поправить» (to the chat with its mark),
  «Утвердить этот дизайн». «Бриф и референсы», «Цвета и шрифты» → `/admin/design` as it is.
- Code committed: template workshop fe35980 (screens, components/tg with @part cards), core (`?targets=1`, design-sets 30 ✅, tsc ✅).
  Guards green: page-sequence, shadcn-parts, typography, protected; template tsc clean for the new files.
- [~] eyes 390: the shells seen in the workshop's `next dev` (heads, rows, tabs, the blue button) ✅; the filled states — on a real
  element after the build (950-7): a scratch proxy broke the dev page's hydration, stopped after 3 tries.
- [ ] a click-through: stars 1→6 (the 6th refused by the door, the toast says so), unstar, «Дальше»; console clean — after 950-7's build.
- [x] the template's whole prebuild after 950-3 — green after three fixes it named (5 block ids, `data-app-column` on the four studio
  widgets, PARTS.json); template 9b4b653. `===TREE_DEBT=== 3` (the moved tg/_components rows) is the release's tree-manifest (950-7).

### 950-4 Template: the Mini App's row, the menu's `rows` and one Telegram bridge for both branches
- `widget-dynamic-tg-build`: the row «Дизайн» THIRD, as the approved mock S1 (pink tile, palette; «навыки для сравнения не выбраны»),
  an island like «Развёртывание» reading the studio's door → `/design` — the hub IS S2 (title «Дизайн», the site's path 1–4); the earlier
  line «→ /design/site» contradicted the mocks S1 → S2 Roma approved.
- `menu.json`: `rows` on «Строительство» (`quiz`, `study`, `github`, `deploy`) and on «Настройки» (`keys`); the layout passes them to the
  bridge as a map (no hard-coded `UNDER_BUILD`, no menu shipped to the browser); `check:tg-menu` counts them and refuses a malformed one.
- Found while planning: the studio has NO Telegram bridge — opened from a chat button it never says `web_app_ready` nor takes Telegram's
  theme, and Back runs a stale handler of the unmounted Mini App (`parentOf("/ru/design", "/ru/tg")` → home). So the bridge moves to
  `components/tg/tg-bridge.client.tsx` (@part, both branches mount it; `top` — where Back leads from a branch's own home: the studio →
  «Строительство»); its place effect (917/918) stays in the Mini App as `tg/_components/tg-place.client.tsx`; `parentOf` is a pure
  `lib/tg-back.mjs` with its test. The studio's door client `studio.ts` and `marks.ts` move to `lib/design/` (the row and the studio
  read the same door; never released, so no element carries the old paths).
- [x] `lib/tg-back.test.mjs` 25 ✓ (the cases named here + every `data-tg-app` layout mounts the bridge); two mutations caught.
- [x] `test:check-tg-menu` 15 ✓ (4 rows samples, 3 negatives); `check:tg-menu` → `===TG_MENU_OK=== 9 items` (it warned on 3).
- [x] the template's whole prebuild green; tsc — no error in the touched files.
- [x] live 390, the workshop's `next dev` with a recording Telegram stub — 10 ✓: S1 «Дизайн» third, it opens `/design`, Back from the
  hub → «Строительство», from «Ключи» → «Настройки», a directly opened studio screen → hub → «Строительство»; negative: home hides
  Back. The first run failed there and found `tg-back-anywhere` (928) taking the studio's Back into history — fixed in the same commit.
- [ ] the row's live state line and Back inside the real Telegram — on a real element after 950-7.
- Template commit 4a4dc94; summary `completed-steps/950-4.md`.

### 950-5 Core + template: a project's design is an artifact (the kind and the data path)
Sliced in two while planning (one result each): 950-5 — the artifact kind and the way a file prototype becomes data; 950-8 — the file
targets end to end (the core's «next»/«approve», the studio's screen of a file's set).
- The body of `artifact-design` is MARKDOWN in a fixed shape, so the projects store's picture upload works unchanged (`![…](<path>)` →
  `media:<id>`): the rules of DESIGN.md as text, the phone and computer pictures, ```` ```json tokens ```` and ```` ```html prototype ````
  fences. ≤ 200 000 characters (BODY_MAX) — `done` refuses a bigger prototype with the reason.
- Core tool `_tools/artifact-design` (artifact kind, scope any, its recipe names `tool-artifact-markdown`): `types/artifact-design.ts` —
  the pure parse (`designOf(body)` → rules, pictures, tokens, html) and the frame's attributes (`FRAME_SANDBOX = "allow-scripts"`, never
  `allow-same-origin`; a CSP meta `connect-src 'none'; form-action 'none'` put first into the srcdoc, so a script of the prototype can
  neither read the page nor send anything); `client/artifact-design.client.tsx` — «Телефон | Компьютер» (the computer view is 1280 px
  scaled to the column), the package — prototype.html, tokens.json, DESIGN.md as downloads — and the rules with the pictures through
  the Markdown part.
- Template: the tool taken by the core's own take (`lib/parts/take.mjs` `planTake`/`doTake`, the door's code — the workshop has no
  element key), `build:tools-map` → the kinds map knows it. `npm run prototype -- new <id> --skill <mark> --file <file id>` makes the
  work folder in the element's DATA (`SERVICE_DATA_DIR/design/<id>/`, outside git): prototype.json (target `file:<id>`), tokens.json
  (the element's tokens as the start), and says the order; `done <id>` checks tokens, DESIGN.md, prototype.html (size, `<html`),
  shots/mobile.png and desktop.png, writes the body and the artifact (`npm run projects -- artifact <file> … --tool artifact-design`),
  then tells the core `made` (950-8 records it; until then a refusal is printed, the data stays). `--dry` writes the body only.
- [x] pure: core `scripts/artifact-design.test.mjs` 15 ✓ (in the core's prebuild) — the shape reads back, a ``` inside takes a longer
  fence, a body without blocks is its rules; negatives — allow-same-origin, top navigation, escaping popups and a sandbox without
  scripts are caught, a json block not named tokens is not the tokens.
- [x] live: `logs/950-mocks/950-5-frame-probe.mjs` 6 ✓ — a real http origin with a cookie and localStorage frames a probe with the
  tool's own FRAME_SANDBOX and frameDoc: cookie, storage, parent.document refused, the fetch home refused, 0 hits on the server;
  negative control — allow-same-origin without the policy reads the page's cookie and its fetch arrives.
- [x] data, not code: template `scripts/prototype-file.test.mjs` 10 ✓ (in prebuild without `--site`) — new --file and done --dry
  write only into the data folder, `git status` exactly as before; negatives — a bad file id refused, done names every missing part;
  the tool's own reader takes the body back; `--site` negative control — a site prototype writes under `prototypes/_pages/`, removed.
- [x] guards: core tools-map 16, parts-map, parts-dup, i18n (the new dictionary 2/2), lang-delivery, shadcn-parts, tools-protocol
  17/17 both templates. Found: core `test:tools-lifecycle` fails before this step — `npm run create` now needs `--quiz-file`.
- [ ] eyes 390 of a real artifact page — on a real element after 950-7 (the workshop has no projects store).
- Core 8f59d8eb + the commit with `completed-steps/950-5.md`; template 9daa6fe (tool v1.0.1 — its words fixed for the template's rule).

### 950-8 Core + template: a project file's sets end to end
- Core `my-design`: `next` for `file:<id>` wakes the element's design pass for ONE prototype of that file (`prototype new … --file`);
  `made` {target, prototype, artifact} — the element's report, kept as the run's result (status ready, the artifact's id); `approve` for
  a file — the winner of its set (no pin, no build). `studioState` gives a file member its prototype's status and artifact.
- Template: the studio's set screen works for any target — `/design/site` for the face, a virtual `/design/projects/<file>` for a file;
  a file member's row opens its artifact's page (the studio's door names the address from the element's own projects tree); the
  projects list leads into each file's set.
- Decided while building (each with why):
  - a file run lives in its own table `design_file_prototypes` (prototype PK, target, set_id, mark, artifact, requested_at, made_at) in
    `design-sets.mjs` — `design_runs` has no target in its key; `made` completes ONLY a run the core asked for, of that target (another
    element's space never knows it); `busy` = the site's busy OR a file run pending — one design pass per element.
  - a member whose prototype went missing (asked, nothing in two hours) is asked again after the waiting ones — before, «missing» was a
    dead end for the site too (unstar + star kept the same run). One line in `nextPrototype`, both targets.
  - a file member's row opens the FILE's prototype screen (S6 for a file: the two pictures, «Открыть дизайн целиком» → the artifact's page,
    «Утвердить»), not the artifact page directly — the approve needs a place, and S6 is the screen Roma approved for the site; the
    artifact's page stays the one place where the design is seen whole.
  - the core keeps only the artifact's id and never reads the element's projects store; the template's door adds the file's title and the
    artifact's page from its own tree (`design/_libs/file-pages.ts`, pure rule `lib/design/pages.mjs`): an artifact of another file gets no page.
  - the set island and the prototype view moved to `design/_components/` (`target-sets.client.tsx`, `prototype-view.client.tsx`):
    widgets never import each other, and the site's widget and the projects' screens draw the same two.
  - a file prototype's pictures are served by the same door as the site's (`/api/prototypes/<id>/shot`), its second place the work folder
    in the element's data — one path rule for the script and the server, `lib/design/work-dir.mjs`.
- [x] core tests: `design-sets.test.mjs` 57 (27 new, real SQL) — asked, made, ready with its artifact, approved, the champion defends;
  negatives paired with passing calls — not-requested, wrong-target, another element's space, not-ready, not-in-set; two mutations
  caught. `design-studio-door.test.mjs` 30 — the file's wake text carries `--file <id>` and no commit (negative: the site's text). ✅
- [x] template: `design-studio.test.mjs` 45 — the door maps an artifact id to its page only for its own file (mutation caught), never
  forwards an id, has no «made»; prebuild green. Live (better than the shell the plan asked): `logs/950-mocks/950-8-file-proof.mjs`
  20 ✓ — the workshop's `next dev` at 390 with a real tree and the core's real sets logic behind a stub: the file's set and S6 filled,
  the artifact page opened and drawn, the approve with the key and no id; negatives — another file's artifact, no picture, building. ✅
- [ ] the core's half live and the filled screens on a real element — after the one core build of 950-7.
- Template `d459420`, core — the commit with `completed-steps/950-8.md`.

### 950-6 Template: the agent's laws
- Skills `use-design` (two routes, sets, champion, «chat = remote, tab = canvas» — every design answer lands on its canvas and goes with
  `reply --open`), `telegram-mini-app` §3d (the fifth row opens the studio; no design screens inside `tg/`), `use-element-tree`,
  `use-page-tree`; READMEs of `prototypes/` and `admin/_pages/design/` (opened from the studio). The champion is seated by the core's
  store since 950-1.
- Core skill `design-and-settings-of-elements` (found in 950-8: it knows only the computer tab and `npm run design`): the element's own
  studio, its two routes, sets of five, a project's design is data; a design request for a project file goes to the element's agent,
  which answers on the canvas with the button (the 4 Dec lesson: a law goes to the node and to the elements in the same step).
- Found while writing the law: the agent had no button onto the studio — `projects reply --open` knew only the Mini App's files. Added
  `--open design | design:site | design:<file id>` (pure `studioOpenOf` in `lib/design/pages.mjs`, the file named from the tree).
- [x] the button for real: `design-studio.test.mjs` 49 (4 new: the studio, the site, a file's designs named by its title; NEGATIVE — a
  folder, no file, a strange word give none); the real CLI on the 950-8 tree: `reply … --open design:<file>` reaches the sending (stops
  only at «no bot connected» in the workshop), an unknown file and `design:../etc` refused before sending. ✅
- [x] skills: template `use-design` (the studio section, «chat = remote, tab = canvas», the file order, a request row; description),
  `telegram-mini-app` (five rows of «Строительство», «Дизайн» → `/design`, no design screen in `tg/`; `artifact-design` only by `done`),
  `use-element-tree` (design/, prototypes/, tg/ in the tree), `use-page-tree` (the branches, screens without a folder); READMEs of
  `prototypes/` (the admin category since 950-2 — it still said «architect only» — and «opened from the studio») and
  `admin/_pages/design/`; core `design-and-settings-of-elements` (the element's own studio). Guards — the two prebuilds below.
- [ ] the live behaviour run on this Mac's element («сделай обложку учебника»: the agent finds the target and answers with the button)
  — after 950-7's rollout (the element must carry these skills), its price named to Roma first.
- Template `0911b77`, core — the commit with `completed-steps/950-6.md`; both prebuilds green.

### 950-7 Release
- Template prebuild green → tag v0.3.288 → the core's pin → this node's born custom elements (root, dqtfc) take it by `offer` (skill
  `release-template` 859: a born element is never rolled into) → `taken` → deploy each.
- ONE core build with 949 and 950's core parts; screenshots of S1–S6 from a real element to Roma before the release.
- RELEASE.json 1.3.38 + the studio's line → the release script → Roma updates fractera.ai (deletes the test elements, repeats the
  cycle), then aifa.dev.
- Found (16:13): the node's token gets 403 on Fractera's template repository (as in 938–945) → the release rides in Roma's run card with
  his gh key for one run, his press = his yes to the build (`logs/950-7-release-custom-and-core-build.sh`, pattern 945). My first try
  left a local tag the press would have stopped on → `scripts/template.mjs` proves the right BEFORE the prebuild and the tag, and a
  refused push takes back a tag GitHub never got; skill `release-template` says both.
- Case matrix (skill `before-a-build`):
  | Cell | Proof before the build | After the build |
  |---|---|---|
  | this computer: studio → its door `design/api` → the core's `my-design` by the element's key | door 30, sets 57, studio 49 | live state + a page of 10 with root's key; dqtfc's key never reads root's space |
  | a server: the wall lets `my-design` through | node-key-split 40 (the wall list) | only on fractera.ai after Roma's update — a server element's studio opens |
  | the internet: `/design` and its door without a session | studio 49 (the admin lock), admin-pages-gate 12 | curl root's `/ru/design` → sign-in; its door → refused |
  | Telegram: the row «Дизайн», Back | 950-4 live with a stub (10 ✓) | eyes `--telegram` 390 on root; the real phone — Roma |
  | address: cuid / own domain | the door is loopback by key — no address in it | root lives on throughsongs.com (own domain) |
- [x] dry release custom v0.3.288 — `===TEMPLATE_DRY_OK===`, 29 tests again with the clock 3 days ahead; skill classes strict OK.
- [x] the fix: a release with the node's token → `===TEMPLATE_NO_RIGHT===` in 2 s, 0 guards run, no local tag (negative control: the
  same run before the fix ran the whole prebuild and left tag v0.3.288 → dd6483e in the workshop, 16:13).
- [x] Roma's press (card 23febaeb, RUN_RC=0): v0.3.288^{} on GitHub = 0911b77, pin b326077f, workbench pushed, the build started.
- [x] after the build: `/api/health` = b326077f = HEAD, release 1.3.38, every element online (cache, stripe off as before).
- [x] root: `offer` (136 paths) → its merge 36f5ebd, no conflicts, prebuild RC=0 → `taken` 4de0ba48 → deploy 106 s, no downtime.
  Its report found TREE_DEBT 4 (the snapshot named the files 950-3 moved) → workshop 45e6043 regenerated it, and `template release` now
  makes the snapshot from the commit it tags (49ceef1d; dry v0.3.289 green). dqtfc — after 20:10 (the 5-hour window 85 %).
- [x] live on root (localhost, eyes 390 `--telegram`): the hub drawn from the core's door with root's key; the library 108 skills;
  stars 1→5 pass, the 6th → 409 from the door, its row dimmed, the toast says Roma's 506 words; the hub «отобрано 5 из 5 · 0 готово · 5
  в очереди», the Mini App's «Дизайн» third «отобрано 5 из 5»; unstarred back to «ещё не выбраны»; no agent woken; console clean
  except the expected 409. Negatives: the core's `my-design` without a key / with a wrong key → 401; from the internet `/ru/design` →
  307 to the Telegram sign-in, the studio's door → 401. Pictures: logs/eyes/950-7-*.png, 2026-12-11T16-33-44-971Z.png (the toast).
- [ ] the live checks owed by 950-1, 950-3, 950-4, 950-5, 950-8 (each above) and S1–S6 + the file screens in both themes → Roma.
- [ ] RELEASE.json 1.3.38 with the studio's line → `logs/950-7-release-1338.sh --check` green → a run card → `===RELEASE_DONE===`.

## Not in 950 (backlog)
- The core's computer tab «Строительство → Дизайн» opens the element's studio instead of its own copy — one tool everywhere (until then
  both doors write one store: the data never diverge, only the look).
- Print layouts (PDF) for projects.

## Order
950-1 → 950-2 → 950-3 → 950-4 → 950-5 → 950-8 → 950-6 → 950-7 (950-8 was cut out of 950-5 while planning it; the number is the next
free one, the order is what the work needs); each substep its own commits, its checklist marked here; one template tag and one core
build at the end. Several sessions: a letter in current-steps.md before every reset.
