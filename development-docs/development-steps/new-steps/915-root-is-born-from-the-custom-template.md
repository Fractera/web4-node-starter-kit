# 915 — root is born from the standard custom template; the root starter template is retired for good (INTAKE)

**Roma 3849 (2026-12-05 21:44 UTC, Telegram, verbatim):** «Итак следующее задание больше у нас не будет четырёх стартовых шаблонов
окончательно без поворотных убираем кастомные стартовый шаблон root и заменяем его стандартным кастомным шаблоном . Само название оставляем но
изучаем все места где тот самый шаблон рут существует в проекте. Почему это решил? Потому что каждый Кастано элемент теперь внутри себя в
полной мере может создавать то же самое стартовую страницу , при простом сравнении кастомный шаблон многократно выигрывает перед обычным
руут , более того сразу после развёртывания рут может разочаровать пользователя своим примитивным видом так как в рекламах я собираюсь
показывать именно возможности стартового шаблона к кастомной понимаешь теперь почему он мне не нужен? Сейчас включаю режим размышления и
перепроверять что нам нужно сделать чтобы новые сервера рождались с стартовом основным шаблонам который установлен в root»
Earlier (3829): «Про элемент руут сейчас вообще забудь о ближайшем шаге мы избавимся в него полностью его место навсегда займёт стандартный
кастомный шаблон». It replaces 910-9 (root catches up with custom) — that question is answered: (b), root becomes an ordinary custom element.

## First look (21:46, model-free, `git grep` of the core outside WEB4-ITEMS, data, logs)
21 files name `fractera-root-starter` / `ROOT_TEMPLATE` / `root-starter`, among them: `WEB4-ITEMS-REGISTRY/web4-items.json` (root's
pin v3.0.74 and repo), `lib/instructions/element/build.mjs` (TEMPLATES.root, ROOT_TEMPLATE_DIR), `scripts/check-skill-classes.mjs`
(WORKSHOPS.root), `scripts/node-update-real.test.mjs`, `lib/aio/surfaces.ts`, `lib/menu/account-links.ts`, kits READMEs, README.md.

## What the plan must answer (next session, a clean window — then Roma's approval before code)
1. Every place the root template lives — code, registry, installers (`services-install` preinstalled root: clone by tag), the launch of a
   new node and of a dedicated server (`npm run launch`, the server's steps), node:update, release scripts, guards, skills, docs.
2. How a NEW node and a NEW server get root from the custom template (its pin `item-template.json`), as a preinstalled element named root
   at the domain's root — and what root keeps of its own today (its pages, data, 8 own files: `app/api/first-task`, `tool-voice-input`).
3. The live root of this node and of fractera.ai / aifa.dev (v3.0.69+5 own commits here): moved to the custom template without losing
   its site — or reborn; its agent's work and data carried over.
4. The root repository Fractera/fractera-root-starter: archived, never deleted (old nodes still pin it until they update).
5. Proofs: a fresh node launched in a scratch folder (or a server rehearsal) gets root from the custom template; negative control: today's
   launch gives fractera-root-starter.

## Inventory (2026-12-05 22:00 Canary, model-free; `git grep` outside WEB4-ITEMS, data, logs, development-docs)
9 tracked files name the root template, plus wording in 3 more:
- `WEB4-ITEMS-REGISTRY/web4-items.json` — root: repo fractera-root-starter, version v3.0.74, `kind: user`, not born (cloned by tag).
- `lib/instructions/element/build.mjs` — TEMPLATES.root + ROOT_TEMPLATE_DIR (the element instruction goes to three templates).
- `scripts/check-skill-classes.mjs` — WORKSHOPS.root. `scripts/node-update-real.test.mjs` — ROOT_URL/ROOT_MIRROR.
- Comments/docs: `lib/aio/surfaces.ts`, `lib/menu/account-links.ts`, `lib/element-key.cjs`, `lib/instructions/element/README.md`,
  `scripts/element-isolate.mjs`, `kits/_access-gate/README.md`, `kits/_shell/README.md`, `README.md` (repos table).
- `scripts/fresh-project.mjs` — a new node's step 1-5 says «the first task … on the home page» (root's home widget) — must change.
- Code by the id `root` (domain root, admin role elementAdmin001, name «site», loss sheet, look) — ~25 files: they key on the NAME, which
  stays; untouched.
- No launch / dedicated-server / node:update code names the root repository: they all reach root through the registry and services-install.

Facts measured:
- The two templates share history: the custom template grew from root (merge-base 6e1d082; root 191 commits, custom 458).
- Root has only 13 files of its own: the first-screen widget `widget-static-root-home` (6 files), `app/api/first-task`, the voice tool
  (`_tools/tool-voice-input` 5 files + its door). Custom has 410 files root lacks.
- Passports differ in id/name/descriptions, `calls` (+memory) and power: root `never` sleeps, custom `auto` + wake on call.
- Root's workshop has one unreleased commit e4e25be (the 910-12 skill, already in custom v0.3.265).

## Answers to the 5 questions
1. Places — the inventory above.
2. A NEW node / server: root is BORN at install from the one custom pin (`item-template.json`), named root, at the domain root — the
   same birth as `npm run create` (clone the pinned tag, history cut to one commit «born from fractera-custom-item-starter vX», passport
   id root), then an ordinary born custom element. Root keeps of its own today: nothing — the first-screen widget, the first-task door and
   the voice tool go with the root template (the first task travels by the bot and the terminal, the node's goal is the phone; the core's
   `/api/node/first-task` door stays for any element). Power becomes the custom default (auto, wake on call) — law §3: no power by id.
3. A LIVE root (here v3.0.69+5, fractera.ai, aifa.dev): never re-cloned. The installer migrates its registry line once: born from
   fractera-root-starter at its tag, folder and work untouched. Then `template -- offer custom root` (base = the shared merge-base) wakes
   ROOT'S OWN AGENT to merge the custom tag into its own site: an untouched root file takes the template's, its own pages stay, conflicts
   are its own; its prebuild, commit, report; deploy after a look (`eyes`).
4. Fractera/fractera-root-starter is archived on GitHub (read-only, never deleted) after both servers took the release; the workshop leaves
   data/workshop.
5. Proofs — 915-5.

## Plan (substeps)
- 915-1 One birth function: item-birth's clone + cut + passport moves into `lib/web4-items/birth-clone.mjs`, used by `npm run create`
  and by services-install (no second copy). The registry's root line: repo = custom template, `birth: "item-template"`; `template -- pin
  custom` writes its version too, a guard holds them equal.
- 915-2 The installer: root missing + `birth` → born at install; root present, not born, from root-starter → the one-time migration to
  born (folder untouched). `offer` accepts root's conversion with the merge-base as its base.
- 915-3 The core's mentions: build.mjs and check-skill-classes drop root's template; node-update-real.test mirrors the custom repo; the
  comments and READMEs above; step 1-5 of a new node: the first task by the bot or the terminal; skill release-template.
- 915-4 This node's root: the migration, then the offer to its agent (one session of its agent — its price said before the wake);
  `eyes` of throughsongs.com before / after.
- 915-5 Proofs: (a) `scripts/root-birth.test.mjs` on a scratch core with a local mirror: a fresh install gives root born from the custom
  tag (one commit, passport id root, `born` in the registry); negative control — the same test against HEAD before 915 clones
  fractera-root-starter. (b) a live root migrated keeps every own commit (git log) and answers 200. (c) prebuild RC=0.
- 915-6 Release 1.3.24 (after Roma's word), servers by his hands; their roots get the offer on his yes; then the root repo archived.
- 915-7 (Roma 3862, 2026-12-05 21:56 UTC — rides in the same release): the custom template's home is the first screen «hello, agentic
  world» (rounded Nunito, «agentic» accented, rings of dots, a checklist, «Sign in to Claude Code to begin» → the element's own
  `/admin/agent/subscription`), tokens only; it replaces the empty «awaiting design» home of 706-5 (Roma 2026-11-09) by his newer word;
  the page stays `awaitingDesign` (noindex) and a pinned prototype replaces it. Workshop commit d1f8687 (local, not released); guards of
  its layer green, eyes: light/dark 1440, phone 390, no console errors. Since root is born from the custom template, this is root's face.
