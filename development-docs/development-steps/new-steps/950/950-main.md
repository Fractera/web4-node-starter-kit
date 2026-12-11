# 950 — the design studio of a custom element: its own branch, two routes, sets of up to five skills

Status: IN WORK since Roma's «Да» (card 41c41759, after Telegram 536). Closed: 950-1, 950-2, 950-3, 950-4 (`completed-steps/950-1…4.md`).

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

### 950-5 Core + template: project designs as data
- Core tool `_tools/artifact-design` (kit kind): the HTML in `<iframe sandbox="allow-scripts">` (never same-origin), the package's parts.
- Template: `npm run tool:take -- artifact-design`; `npm run prototype -- new <id> --skill <mark> --file <file id>` writes the file's
  artifact (data, storage) and no code; `prototype done` checks the package; `/design/projects` lists the sets by file.
- [ ] test: a `--file` prototype leaves `git status` clean (negative: a `site` prototype writes under `app/`).
- [ ] a script inside the frame cannot read the page's cookies or storage (eyes console); eyes 390 of the artifact.

### 950-6 Template: the agent's laws
- Skills `use-design` (two routes, sets, champion, «chat = remote, tab = canvas» — every design answer lands on its canvas and goes with
  `reply --open`), `telegram-mini-app` §3d (the fifth row opens the studio; no design screens inside `tg/`), `use-element-tree`,
  `use-page-tree`; READMEs of `prototypes/` and `admin/_pages/design/` (opened from the studio). The champion is seated by the core's
  store since 950-1.
- [ ] the template's skill guards green; one live behaviour run on this Mac's element («сделай обложку учебника») — its price named
  first: the agent finds the target and answers with the button.

### 950-7 Release
- Template prebuild green → tag v0.3.288 → the core's pin → rollout to the node's custom elements (skill `release-template`).
- ONE core build (Roma's explicit yes) with 949 and 950's core parts; screenshots of S1–S6 from a real element to Roma before the release.
- RELEASE.json 1.3.38 + the studio's line → the release script → Roma updates fractera.ai (deletes the test elements, repeats the
  cycle), then aifa.dev.

## Not in 950 (backlog)
- The core's computer tab «Строительство → Дизайн» opens the element's studio instead of its own copy — one tool everywhere (until then
  both doors write one store: the data never diverge, only the look).
- Print layouts (PDF) for projects.

## Order
950-1 → 950-2 → 950-3 → 950-4 → 950-5 → 950-6 → 950-7; each substep its own commits, its checklist marked here; one template tag and one
core build at the end. Several sessions: a letter in current-steps.md before every reset.
