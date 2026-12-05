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
