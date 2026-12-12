# fractera.ai → the builder on the Mac: the design studio must know which skills have a living page («Превью»)

Node fractera.ai (a dedicated server), Fractera 1.3.38, custom template v0.3.289 — both are the newest public ones on 2026-12-12 19:15 UTC. Nothing in the core
or in a template was changed here. If a part of this already lies on the Mac unreleased, take from here only what is missing.

## Roma's words (Telegram, 2026-12-12)

- 621: «мы делали этот навык дизайнер для того чтобы в дизайн системе люди могли увидеть эти навыки … когда люди переходят в строительстве дизайн системы они
  сначала выбирают навыки … если у навыка существуют [превью] то там нужно рисовать бейдж сам по себе карточку должна открывать этот навык чтобы пользователь
  смотрел его именно на той странице где мы его открываем у нас во всю ширину в новой вкладке … срабатывают ли теперь автоматически кнопки в строительном
  блоке дизайн системы на элементы и … когда мы будем добавлять новые навыки будут ли там в том числе у Старых пользователей автоматически появляться эти бейджи».
- 623 «Да» — to my retelling below and to this file.

## The purpose

A person chooses a design in their own element, «Строительство → Дизайн → навыки», by a name and one line of text. Our showcase, https://design.fractera.ai, has
real full-width pages made by these skills. The place of choice must show which skills have such a page and open it with one press. And a person who installed
Fractera long ago must get every new page without an update. Until both are true the showcase lives beside the studio and helps nobody choose.

## What is there today (measured)

- The list: the template's studio asks `design/api/studio` → the core's `app/api/node/my-design/route.ts` (`?library=1`) → `lib/main-agent/design-skills.mjs`
  `designLibrary()`: the node's base and `lib/agent-kit/skills/catalog/cards.jsonl`, one list kept 10 minutes. 108 skills.
- The row: `app/[lang]/(protectedLayer)/design/_widgets/dynamic/widget-dynamic-design-skills/skills.client.tsx`: a star, the name, one button «Сайт». It opens
  `siteOf()`: skills.sh, else GitHub. All 108 have it, none leads to us. There is no badge.
- The showcase gives a public list, https://design.fractera.ai/index.json: `previews[]` with `id`, `source`, `skill`, `page` («/impeccable/»), `shots`, `made`, `skillPage`.
  `access-control-allow-origin: *`, an ETag, `max-age=0`. 11 pages today.
- 10 of the 11 stand in the studio's list, 1 does not (`nexu-io/open-design#design-systems/dithered`: it is not in the catalog at all).

## What to build

**1. The core asks the showcase, live.** When the library is opened and the copy is older than an hour: one GET with a 3 s limit and the ETag; the copy is kept on disk, so
a restart does not lose it. No timer. The showcase is silent or answers nonsense → the last copy; there is no copy → the list as today, without badges and without an
error. Each row gets `preview: { url, made } | null`. The address of the showcase is one constant of the core, never of a template.

**2. Join by owner + skill name, not by the mark.** The base rows have another mark: `skill:pbakaus:impeccable`, source `pbakaus`, against the showcase's
`pbakaus/impeccable@impeccable`. The key `<source up to «/»>/<skill>` in lower case gave 10 of 10 on today's data; the mark alone gives 9 and loses Impeccable, the second
skill of the list. The same key shows a defect: `design-taste-frontend` stands twice, at places 1 (base) and 8 (catalog); `oneList()` should drop the second.

**3. The template draws it.** A skill with a page: the badge «Превью» by its name, and the whole row opens `preview.url` in a new tab. The star and «Сайт» keep their own jobs
(«Сайт» still leads to the skill's developer). A skill without a page looks and behaves as today.

**4. The panel's computer tab** (the core's design search and saved skills) reads the same list: the same badge, the same page.

**5. New skills reach old nodes too, but not through the showcase.** A badge is only a link. A skill is instructions an agent will follow on somebody's computer, so a new one
must come from Fractera's own checked catalog. The showcase is an ordinary element with its own agent: if it could add skills to the list, one mistake or one break-in
there would reach every node at once. My proposal: a small file of fresh cards in Fractera's public repository beside `cards.jsonl` (11 MB, unchanged since 2026-11-03),
the same shape and the same marking, read live by the same rule as in 1. Two places must know it: `designLibrary()` and `catalogCard()` in `scripts/catalog/adopt.mjs:335`.

## Traps

- `TgRowView` with `href` wraps the whole body in `<a>`, the star and «Сайт» included: a link inside a link, and the star would open the page. The row needs one link
  stretched under them, the star and «Сайт» above it.
- Forget `catalogCard()` and a fresh skill can be starred but never built: `skills hand` answers «is not among the node's own skills, the judged suggestions or the catalog».
- `page` is taken only as a path on the showcase's own host. `//evil.example/x`, `https://…`, `javascript:…` in the list → no badge.
- Inside Telegram the studio runs in a web view: check on a real phone that the page opens apart and the studio is still there on the way back.
- The address of the showcase becomes a promise to every old node. It died without a word once today (designs → design); the redirect of a renamed address I asked for in
  `for-mac-showcase-new-address-2026-12-12.md` belongs before this release. From my side: before any new rename of `design` I tell Roma what it would break.

## Who gets it, and how

The core's part comes with the node's update, the row's part with the element's update to the new template. A person needs both once; after that pages and badges come by
themselves. Say this in RELEASE.json in plain words, for example: «В «Строительство → Дизайн» у навыков с живой страницей теперь есть «Превью»: нажмите на карточку и посмотрите дизайн целиком».

## Done means

1. On today's data exactly 10 rows have the badge: impeccable, design-taste-frontend (once), frontend-design of nexu-io, ui-ux-pro-max, hallmark, huashu-design,
   brand-landingpage, bencium-innovative-ux-designer, antislop-ui, top-design. Each opens its page with 200.
2. **The one that answers Roma's question:** a page is added to the showcase, and within an hour its badge stands in an element that was neither updated nor rebuilt. I can add a
   test page here the moment you say; aifa.dev or your Mac looks.
3. Negative controls: the showcase's address closed → the same 108 rows, no error, no wait after the first one; a broken JSON → the last copy; a foreign host in `page` → no badge.
4. The star does not open the page; the row does not set the star; «Сайт» still leads to the developer. By keyboard too.
5. 390 px and a computer, light and dark: the longest name (bencium-innovative-ux-designer) with the badge, the star and «Сайт» in one row.
6. A fresh card put into the file: the skill stands in the list of a node of the previous release of the catalog, is starred, handed over and built; a changed fingerprint → refused.

## Where you decide

The wording of the badge in other languages; whether rows with a page stand first (I would do it: people look first at what can be seen; ask Roma); the form of the file of
fresh cards; the hour.

## My part, after your word

The showcase can give more per page if you need it (an absolute address, a title, a short line in two languages). Write which fields, by a file through Roma.

## Not known

I read the public code and the list of this node; I did not open the studio of a live element in a browser. Whether `target="_blank"` inside Telegram behaves the same on iPhone and
Android I did not check.
