// УЗЕЛ СТАВИТСЯ ТОЛЬКО НА ДОМАШНИЙ КОМПЬЮТЕР ИЛИ СЕРВЕР ЧЕЛОВЕКА И ТОЛЬКО ОДИН (шаг 369). Запуск: `preinstall`, первым в `prebuild`, в `serve:start`.
//
// 1. НЕ В ОБЛАЧНОЙ СЕССИИ. ✗ Оплачено 2026-10-01: «запусти это» в облачной сессии Claude Code поставило узел во временную машину
// Anthropic, которая исчезает с концом сессии. Владелец: «Мне надо, чтобы у меня при подобном запуске всегда была реальная установка».
// 🔒 ПРИЗНАК — ДОКУМЕНТИРОВАННЫЙ (code.claude.com/docs/en/env-vars): «CLAUDE_CODE_REMOTE — Set automatically to `true` when Claude
// Code is running as a cloud session … to detect whether you are in a cloud session». README говорит то же агенту ДО клонирования.
// ✓ Доказано живым облачным сеансом 2026-10-01 (новый аккаунт): агент остановился на шаге 0 README.
//
// 2. ОДИН УЗЕЛ НА КОМПЬЮТЕР (решение владельца 2026-10-01: «да, запрещай»). Вторая копия сталкивается с первой по устройству: имена
// процессов pm2 одинаковы (`fractera-web4`, `fractera-svc-auth`…), а pm2 у пользователя один — пересборки, развёртывания и переезды
// второй копии управляли бы процессами первой; автозапуск один (`pm2 resurrect`); диапазон портов 24680–24699 общий. Новые проекты —
// WEB4 ITEM внутри одного узла. Признак: процесс `fractera-web4` (или прежний `fractera-agi`) из ДРУГОЙ папки в работающем pm2 или в его сохранённом снимке
// (`dump.pm2` — из него поднимает автозапуск, то есть узел установлен, даже если сейчас остановлен). Папки того узла уже нет —
// запись устарела, отказа нет.

import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findOldNodes } from './old-node.mjs'

if (String(process.env.CLAUDE_CODE_REMOTE ?? '').toLowerCase() === 'true') {
  console.error('')
  console.error('Fractera нельзя установить в облачной сессии Claude Code: эта машина временная и исчезнет вместе с сессией.')
  console.error('Узел ставится только на ваш компьютер. Поставьте там Claude Code CLI (code.claude.com/docs/en/setup), запустите')
  console.error('`claude` в терминале в пустой папке, вставьте ссылку на ваш форк и напишите «запусти это».')
  console.error('Fractera cannot be installed in a Claude Code cloud session: this machine is temporary. Install Claude Code CLI on')
  console.error('your own computer (code.claude.com/docs/en/setup) and run `claude` in a terminal in an empty folder there.')
  console.error('===CLOUD_REFUSED=== cloud session (CLAUDE_CODE_REMOTE=true)')
  process.exit(1)
}

const root = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'))
const IS_WIN = process.platform === 'win32'
const same = (a, b) => (IS_WIN ? resolve(a).toLowerCase() === resolve(b).toLowerCase() : resolve(a) === resolve(b))

// 934-E0: the node's processes are found by ONE module with the install window and `serve:remove` (`scripts/old-node.mjs`): the core
// `fractera-web4` or the earlier `fractera-agi`, live or in pm2's saved list; a record whose folder is gone is stale.
const other = findOldNodes(root).nodes.map((n) => n.folder).find((dir) => !same(dir, root) && existsSync(join(dir, 'package.json')))
if (other) {
  console.error('')
  console.error(`На этом компьютере уже установлен узел Fractera: ${other}`)
  console.error('Один компьютер — один узел. Вторая копия не нужна: внутри одного узла живёт много сайтов и приложений — WEB4 ITEM.')
  console.error('Новый проект создаётся там кнопкой «Создать WEB4 ITEM» в слое архитектора.')
  // 934-0 (fractera.ai's main agent, 2026-12-08): never «pm2 delete all» — it takes down every program of the person under pm2, not only
  // Fractera. 934-E0: the removal is THIS install's module, never the old node's own `serve:remove` — an old version filtered its processes
  // by name and left the gatekeeper and the elements' watch running (the earliest ones have no such command at all).
  console.error(`Если тот узел больше не нужен, снимите только его процессы — отсюда: node scripts/old-node.mjs --remove "${other}" --yes`)
  console.error('(другие программы под pm2 останутся, папка того узла с проектами и данными тоже) — и повторите установку здесь.')
  console.error('A Fractera node is already installed on this computer — one computer, one node. New projects are WEB4 ITEMS inside it.')
  console.error(`===NODE_EXISTS=== ${other}`)
  process.exit(1)
}
