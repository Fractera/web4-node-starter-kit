// СТОРОЖ ГРАНИЦЫ АГЕНТА ЭЛЕМЕНТА (узел, шаг 548-7) — хук Claude Code `PreToolUse`, его ставит `scripts/element-isolate.mjs`.
//
// Слово владельца 2026-10-19: «элемент физически не может получать данные из соседних элементов или из ядра за исключением
// случаев когда невозможно никаким другим способом решить проблему и только по согласованию с архитектором».
//
// Почему хук, а не только правила: правила Read/Edit Claude Code действуют на его файловые инструменты и на узнаваемые команды
// оболочки (`cat`, `sed`, `head`), но не на «a Python or Node script that opens files itself» (code.claude.com/docs/en/permissions),
// а песочницы на Windows нет («On native Windows, Claude Code runs commands unsandboxed», …/sandboxing). Хук читает ТЕКСТ вызова:
// команду оболочки, путь и содержимое записываемого файла. Назван путь вне своей папки — решает ГЛАВНЫЙ АГЕНТ ЯДРА (704, ниже).
// 🛑 Чего хук не ловит, и это сказано вслух: путь, собранный во время работы скрипта (склейка строк, вычисленный `..`).
//
// 704 (владелец 2026-11-09: «мы создаем прецедент при котором архитектор гораздо слабее чем агент ядра поэтому в полной мере
// ответственности мы принимаем такое решение: агент ядра принимает решение о том что делать»). До 704 хук отвечал `ask`, и Claude Code
// спрашивал человека в терминале элемента — у элемента без бота этот вопрос никто не видел (lqvop, 2026-11-09, дважды). Теперь хук сам
// спрашивает ядро (`/api/agents/permission`, `lib/agent-kit/permission.cjs`) и ждёт: ответ главного агента — `allow`/`deny` с причиной;
// закон — отказ сразу; нет ответа к сроку, ядро молчит или идёт его сборка — отказ с причиной: граница закрыта, молчаливого ожидания нет.
// Тот же сценарий отвечает на событие `PermissionRequest` — вопрос по правилу `permissions.ask` и любой другой вопрос Claude Code в
// сессии элемента (замерено 2026-11-09, Claude Code 2.1.319: на `ask` самого `PreToolUse` событие `PermissionRequest` НЕ приходит, на
// правило `ask` — приходит, и его `allow` пропускает вызов). Вопросы человеку (`AskUserQuestion`, `ExitPlanMode`) хук не трогает.
// `--offline` — прежний разбор без ядра (`ask`), для прибора образцов `npm run check:boundary-hook`.
//
// 592-1: текст ФАЙЛА — содержимое Write/Edit и тело heredoc, которое `cat` или `tee` пишут в файл, — читается как текст этого
// файла: путь модуля (`import … from '../x'`, `require('../x')`) и ссылка Markdown считаются от папки самого файла. ✗ 589-4:
// строитель stripe записал heredoc'ом дверь с `import … from '../../../lib/stripe/stripe.mjs'`, хук посчитал путь от корня
// элемента, увидел «вне папки» — агент без бота 25 минут молча ждал разрешения. Тело heredoc, которое читает любая другая
// программа (`node <<'EOF'`, `cat <<'EOF' | node`, `git commit -F -`), исполняется сейчас и разбирается как сама команда.
// После любой правки этого файла — `npm run check:boundary-hook` (образцы; `--replay` — все вызовы из журналов элементов).
//
// Своё: папка элемента, его данные `data/services/<id>`, `logs/runtime.json` ядра (адрес ядра), временные папки, кэши npm и то,
// что нужно самому Claude Code в `~/.claude` (кроме журналов `~/.claude/projects`; свои длинные выводы оттуда — свои, 996). Всё остальное под домом человека — чужое.
// Запуск: `node element-boundary-hook.mjs --dir <папка элемента> --data <его данные> --root <корень узла>`; вход — JSON хука в stdin.

import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, statSync, writeSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { dirname, isAbsolute, posix, resolve } from 'node:path'

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : '' }
const norm = (p) => String(p).replace(/\\/g, '/').replace(/^\/([a-z])\//i, '$1:/').replace(/\/+$/, '').toLowerCase()
const DIR = norm(arg('--dir'))
const DATA = norm(arg('--data'))
const ROOT = norm(arg('--root'))
const HOME = norm(homedir())

const OWN = [DIR, DATA, `${ROOT}/logs/runtime.json`, `${HOME}/appdata/local/temp`, `${HOME}/appdata/roaming/npm`,
  `${HOME}/appdata/local/npm-cache`, `${HOME}/.npm`, `${HOME}/.cache`, `${HOME}/.claude`].filter(Boolean)
const FOREIGN_INSIDE_OWN = [`${HOME}/.claude/projects`]
// 996 (2026-12-22): Claude Code keeps an output over its limit in a file — `~/.claude/projects/<this folder>/<conversation>/tool-results/<name>` — and
// tells the agent to read it there: the element's own words, yet every read asked the main agent (✗ s1f03 11:36 and 11:40, minutes each; the same
// call was allowed on 2026-11-30 and 2026-12-18). Only that folder of THIS element: never a journal (`*.jsonl`), never a neighbour's.
// 1001 (✗ 22–23 December: eight questions about the builder's own outputs, each held it up to eight minutes): the builder works in the element's
// own copy `.builder`, so Claude Code keeps its outputs in that folder's project — the same element, the same rule.
const OWN_RESULTS = DIR ? [DIR, `${DIR}/.builder`].map((d) => `${HOME}/.claude/projects/${d.replace(/[^a-z0-9]/g, '-')}/`) : []
// 1015 (✗ 25 and 26 December: six questions, eight minutes each — `P=<…/tool-results>; tail -c +1900 $P/a.txt`): such a folder kept in a variable is
// named, not read; what is read stands where `$P` does, and the guard reads it there with its value (`shellParts`).
const RESULTS_FOLDER = (p) => OWN_RESULTS.some((b) => p.startsWith(b) && /^[0-9a-f-]{36}\/tool-results$/.test(p.slice(b.length)))
const ownResult = (p) => OWN_RESULTS.some((b) => p.startsWith(b) && /^[0-9a-f-]{36}\/tool-results\/[a-z0-9_-]+\.(txt|json)$/.test(p.slice(b.length)))

const under = (p, base) => p === base || p.startsWith(`${base}/`)
function outside(p) {
  if (!(under(p, HOME) || (ROOT && under(p, ROOT)))) return false
  if (FOREIGN_INSIDE_OWN.some((b) => under(p, b))) return !ownResult(p)
  return !OWN.some((b) => under(p, b))
}

// 1015: a whole path may climb as well — `<my folder>/../auth/x` began with my folder and was taken for mine (found by a sample, 2026-12-26).
const climbed = (p) => (/[\\/]\.\.(?:[\\/]|$)/.test(p) ? posix.normalize(String(p).replace(/\\/g, '/')) : p)

// Пути в тексте: `C:\…`, `C:/…`, `/c/…`, `~/…`, `$HOME/…`, `%USERPROFILE%\…` и относительные с `..`. Адреса `scheme://` — не пути.
function pathsIn(text, cwd) {
  const out = []
  // 1000 (✗ 2026-12-22: seven questions of one element in an evening): `(?<=..)` of a regular expression — «after any two characters» — was
  // read as the parent folder. A lookaround of dots alone is a path in no shell and in no program; everything else with `..` is read as before.
  const t = String(text ?? '').replace(/\(\?<?[=!]\.+\)/g, ' ')
    // 1015 (✗ 27 December): the brace that ends `${EL:=/path}` was read as a part of the path, so an element's own folder looked foreign; and `${EL:-/path}` was not
    // seen at all, for a path after a dash is none. The value stands where the shell puts it, what follows the brace goes on after it.
    .replace(/\$\{\w+:?[-=+?]((?:~|[a-zA-Z]:)?[\\/][^\s"'`|&;<>(){}$]*)\}/g, ' $1')
  for (const m of t.matchAll(/(?<![\w:/])([a-zA-Z]:[\\/][^\s"'`|&;<>()]*)/g)) out.push(m[1])
  for (const m of t.matchAll(/(?<![\w:./-])(\/[a-zA-Z]\/[^\s"'`|&;<>()]*)/g)) out.push(m[1])
  // ✗ 2026-11-04: an absolute path of macOS and Linux (`/Users/…`, `/home/…`) was not a path here at all — the hook was written on
  // Windows; `readFileSync('/Users/<you>/<node>/.env.local')` passed, inside a heredoc or not (check:boundary-hook, 2 of 18). Any
  // `/…` that does not follow a letter, a colon, a dot, a slash or a dash; only the ones under the home or the node count (`outside`),
  // so a regular expression or a URL's path stays harmless.
  for (const m of t.matchAll(/(?<![\w:./~-])(\/[^\s"'`|&;<>()]+)/g)) out.push(m[1])
  for (const m of t.matchAll(/(?:~|\$HOME|\$\{HOME\}|%USERPROFILE%)([\\/][^\s"'`|&;<>()]*)/g)) out.push(HOME + m[1])
  // 548-14: `..` — путь, только если перед ним нет точки: многоточие «wait...» читалось как родительская папка, и агент
  // переписывал свою заметку, пока не убрал многоточие (замерено 2026-10-20, template).
  for (const m of t.matchAll(/(?<![\w:/.])((?:\.\.[\\/])+[^\s"'`|&;<>()]*|\.\.(?=$|[\s"'`|&;<>()]))/g)) out.push(resolve(cwd || DIR, m[1]))
  return out.map((p) => norm(isAbsolute(p) || /^[a-z]:/i.test(p) ? climbed(p) : resolve(cwd || DIR, p)))
}

// Пути, которые читает не процесс, а сам файл: их считают от папки файла node, TypeScript и просмотрщик Markdown. Прочие
// относительные пути текста (`readFileSync('../x')`) откроет процесс из своей папки — они считаются от папки команды, как прежде.
const FILE_RELATIVE = [
  /\b(?:from|import)\s*\(?\s*(['"`])(?<spec>\.\.?\/[^'"`\s]*)\1/g, // import … from '../a' · import '../a' · import('../a') · export … from
  /\brequire(?:\.resolve)?\s*\(\s*(['"`])(?<spec>\.\.?\/[^'"`\s]*)\1/g, // require('../a')
  /\bnew\s+URL\s*\(\s*(['"`])(?<spec>\.\.?\/[^'"`\s]*)\1(?=\s*,\s*import\.meta\.url)/g, // new URL('../a', import.meta.url)
  /\]\((?<spec>\.\.?\/[^)\s]*)\)/g, // ссылка Markdown [x](../a.md)
]
function fileTextPaths(text, file, cwd) {
  let t = String(text ?? '')
  if (!file) return pathsIn(t, cwd)
  const base = dirname(resolve(cwd || DIR, norm(file)))
  const out = []
  for (const re of FILE_RELATIVE) {
    t = t.replace(re, (...a) => { out.push(norm(resolve(base, a.at(-1).spec))); return ' '.repeat(a[0].length) })
  }
  // 1001 (✗ 2026-12-22 23:09: «../steps-done/999-a.md» named in a report's prose was counted from the session's folder): nothing opens the paths
  // of a Markdown text, a reader counts them from the file they stand in — so does the guard; one that leaves the element from there still asks.
  if (/\.[cm]?[jt]sx?$/i.test(norm(file))) { const up = upFromItself(t, base); t = up.text; out.push(...up.out) }
  return [...out, ...pathsIn(t, /\.mdx?$/i.test(norm(file)) ? base : cwd)]
}

// 1001 (fractera.ai's finding 5, 2026-12-22; twelve such questions in two days): an edit by `python3 - <<'E'` carries the lines of a program's file —
// `from '../../_libs/iso'`, `import('../a')`, `require('../a')` — and Python opens none of them: they are counted from the files the same script
// names (`p='lib/a.mjs'`, `open('lib/a.mjs')`). One of them puts the import inside the element — it is that file's import; none does, or none
// is named — read as before, from the command's folder. What Python itself opens (`open('../../x')`) is never an import.
// 1015 (✗ 25 and 26 December: nine questions): a program that is being WRITTEN goes up from its own folder — `join(import.meta.dirname, '..', '..')`,
// `new URL('..', import.meta.url)`, `resolve(__dirname, '../..')` — and says so on that very line. Such dots are counted from the file; one that
// leaves the element from there still asks, and dots with no such word are counted from the command's folder, as before.
const FROM_ITSELF = /^.*(?:import\.meta\.(?:dirname|url)|\b__dirname\b).*$/gm
const UP = /(['"`])((?:\.\.\/?)+)\1(?:\s*,\s*(['"`])((?:\.\.\/?)+)\3)*/g
function upFromItself(t, base) {
  const out = []
  const text = t.replace(FROM_ITSELF, (line) => (/process\.cwd|homedir|\bHOME\b/.test(line) ? line : line.replace(UP, (all) => { out.push(norm(resolve(base, ...[...all.matchAll(/\.\.(?:\/\.\.)*/g)].map((m) => m[0])))); return ' '.repeat(all.length) })))
  return { text, out }
}

const NAMED_FILE = /(['"])((?:[\w@()[\].-]+\/)*[\w@()[\].-]+\.(?:[cm]?[jt]sx?|mdx?|json|css))\1/g
function pythonTextPaths(text, cwd) {
  let t = String(text ?? '')
  const bases = [...new Set([...t.matchAll(NAMED_FILE)].map((m) => m[2]).filter((f) => !f.startsWith('.')).map((f) => dirname(resolve(cwd || DIR, norm(f)))))]
  if (bases.length) for (const re of FILE_RELATIVE) t = t.replace(re, (...a) => (bases.some((b) => under(norm(resolve(b, a.at(-1).spec)), DIR)) ? ' '.repeat(a[0].length) : a[0]))
  return pathsIn(t, cwd)
}

// Команда оболочки и тела её heredoc. Тело — текст файла, только если звено конвейера с heredoc — `cat > <файл>` (`>>`) или
// `tee [-a] <файл>` без трубы дальше и имя файла известно без подстановки (`$X`, `` `…` ``). Иначе тело — часть команды;
// незакрытый heredoc — тоже: при любом сомнении разбор строже, а не мягче.
const HEREDOC = /(?<!<)<<(?!<)(?<dash>-?)[ \t]*(?<raw>'[^'\n]*'|"[^"\n]*"|\\?[A-Za-z_][\w.-]*)/g
const unquote = (s) => String(s).replace(/^\\/, '').replace(/^(['"])(.*)\1$/, '$2')

function fileOf(line, at, vars) {
  let start = 0
  let end = line.length
  let piped = false
  for (const m of line.matchAll(/&&|\|\||[;|]/g)) {
    if (m.index < at) start = m.index + m[0].length
    else { end = m.index; piped = m[0] === '|'; break }
  }
  const words = line.slice(start, end).replace(HEREDOC, ' ').match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? []
  let i = 0
  while (i < words.length && /^[A-Za-z_]\w*=/.test(words[i])) i++
  const prog = String(words[i] ?? '').replace(/^.*[\\/]/, '')
  const rest = words.slice(i + 1)
  let raw = null
  if (prog === 'cat') {
    for (let k = 0; k < rest.length && raw === null; k++) {
      const m = /^1?>>?(.*)$/.exec(rest[k])
      if (m) raw = m[1] || rest[k + 1] || ''
    }
  } else if (prog === 'tee' && !piped) {
    raw = rest.find((w) => !w.startsWith('-')) ?? ''
  }
  // 1015 (✗ 26 December, kub97: `D="app/…/letters"; cat > "$D/route.ts" <<'E'` asked the core about `../../_libs`): a name by the shell's own variable, set to plain words earlier in this very command, is known; set later, by a substitution or not here — it is not
  const file = raw === null ? null : raw.startsWith("'") ? unquote(raw) : known(unquote(raw), vars)
  return file && !/[$`]/.test(file) ? file : null
}

// 704-1: папка оболочки ВНУТРИ одной команды. ✗ 2026-11-09, lqvop: `cd <элемент>/development-docs && … cat > product/quiz.json <<'EOF'
// … EOF` и затем `cd .. && npm run -s check:product` — хук считал `..` от папки сессии (корня элемента), увидел «вне папки», и агент
// молча ждал ответа. Теперь каждое звено команды (между `&&`, `||`, `;`, `|`, `&`) читается от папки, в которую его привели `cd`/`pushd`/
// `popd` перед ним; подоболочка `( … )`, `$( … )` и обратные кавычки свою папку наружу не выносят; разделитель в кавычках — не
// разделитель; `cd` без цели (домой) и `cd ~` — путь домой, то есть вне папки. Цель с подстановкой (`$X`, `` `…` ``, `*`) неизвестна —
// папка остаётся прежней, как было до 704-1.
const HOME_RAW = homedir().replace(/\\/g, '/')
const WORDS = /(?:[^\s"']+|"[^"]*"|'[^']*')+/g

const known = (s, vars) => s.replace(/\$(?:\{(\w+)\}|(\w+))/g, (all, a, b) => (Object.hasOwn(vars, a ?? b) ? vars[a ?? b] : all))
function applyCd(text, st) {
  const words = String(text).trim().match(WORDS) ?? []
  let k = 0
  while (k < words.length && /^[A-Za-z_]\w*=/.test(words[k])) k++
  // 1001 (✗ 2026-12-22, s1f03: `S=<scratchpad>; cd $S/src && cat ../bin` — `..` was counted from the session's folder): assignments that stand alone
  // are the shell's own variables from here on; a value with a substitution or a mask of its own is unknown, as before.
  if (k === words.length) for (const w of words) { const [, name, raw] = /^([A-Za-z_]\w*)=([^]*)$/.exec(w); const v = known(unquote(raw), st.vars); if (/[$`*?]/.test(v)) delete st.vars[name]; else st.vars[name] = v }
  if (words[k] === 'builtin' || words[k] === 'command') k++
  const prog = words[k]
  if (prog === 'popd') { if (st.dirs.length) { st.old = st.cwd; st.cwd = st.dirs.pop() } return }
  if (prog !== 'cd' && prog !== 'pushd') return
  const args = words.slice(k + 1).filter((a) => a !== '--' && !/^-[LPe@]+$/.test(a))
  const before = st.cwd
  const t = args[0] === undefined ? '~' : known(unquote(args[0]), st.vars)
  if (t === '-') { if (st.old) st.cwd = st.old } else if (/[$`*?]/.test(t)) return
  else {
    st.cwd = resolve(st.cwd, t.replace(/^~(?=$|\/)/, HOME_RAW))
    if (t === '~' || t.startsWith('~/')) st.found.push(st.cwd)
  }
  if (prog === 'pushd') st.dirs.push(before)
  st.old = before
}

/** Звенья строки команды с папкой, в которой каждое исполняется; `st` — папка после строки (переходит на следующую строку). */
function scanLine(line, st) {
  const segs = []
  let start = 0
  const close = (end, next) => {
    // 1015: the shell's own variables stand with their values, so `$P/../x` is the path it opens and no longer a riddle
    if (end > start) { segs.push({ start, end, cwd: st.cwd, vars: { ...st.vars }, text: known(line.slice(start, end), st.vars) }); applyCd(line.slice(start, end), st) }
    start = next
  }
  let q = null
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (q === "'") { if (c === "'") q = null; continue }
    if (q === '"') { if (c === '\\') i++; else if (c === '"') q = null; continue }
    if (c === '\\') { i++; continue }
    if (c === "'" || c === '"') { q = c; continue }
    if (c === '#' && (i === 0 || /[\s;&|()]/.test(line[i - 1]))) {
      close(i, i)
      segs.push({ start: i, end: line.length, cwd: st.cwd }) // комментарий: пути в нём читаются (строже), `cd` в нём — нет
      return segs
    }
    if (c === '(' || (c === '$' && line[i + 1] === '(') || c === '`') {
      const closing = c === '`' && st.stack.length && st.stack.at(-1).tick
      if (closing) { close(i, i + 1); Object.assign(st, st.stack.pop().outer); continue }
      const at = c === '$' ? i + 2 : i + 1
      close(i, at)
      // 1015: `D=$(…)/x` — the assignment is cut by a substitution, so the variable is unknown and not empty
      const half = /(?:^|\s)([A-Za-z_]\w*)=\S*$/.exec(line.slice(0, i)); if (half) delete st.vars[half[1]]
      st.stack.push({ outer: { cwd: st.cwd, vars: { ...st.vars } }, tick: c === '`' })
      if (c === '$') i++
      continue
    }
    if (c === ')') { close(i, i + 1); if (st.stack.length) Object.assign(st, st.stack.pop().outer); continue }
    if (c === ';') { close(i, i + 1); continue }
    if ((c === '&' || c === '|') && line[i + 1] === c) { close(i, i + 2); i++; continue }
    if (c === '|') { close(i, line[i + 1] === '&' ? i + 2 : i + 1); if (line[i + 1] === '&') i++; continue }
    if (c === '&' && !/[<>]/.test(line[i - 1] ?? '') && line[i + 1] !== '>') { close(i, i + 1); continue }
  }
  close(line.length, line.length)
  return segs
}

/** 1015: a piece that only gives a folder of one's own outputs a name — `P=<…/tool-results>`. Not when the value is taken in another way than `$P` or `${P}` (cut, evaluated, given to a program): then it is read as before. */
function onlyNamed(text, command) {
  const words = String(text).trim().match(WORDS) ?? []
  return words.length > 0 && words.every((w) => {
    const m = /^([A-Za-z_]\w*)=([^]*)$/.exec(w)
    return m && RESULTS_FOLDER(norm(unquote(m[2]))) && !new RegExp(`\\$\\{[!#]?${m[1]}[^}\\w]|\\b(?:export|declare|typeset|local|env|eval|printenv)\\b`).test(command)
  })
}

// 1015 (✗ 26 December: three questions in a day): the same edit kept in a file first, `cat > $S/f1.py <<'E'`, is the text of a Python script as well — read as one, whatever `$S` is.
const TO_PYTHON = /^\s*cat\s+>>?\s*"?(?:\$\{?\w+\}?|[^\s"'<>$`]*)\/[\w.-]+\.py"?\s*<</
function shellParts(command, cwd0) {
  const st = { cwd: cwd0, old: null, dirs: [], stack: [], found: [], vars: {} }
  const head = []
  const files = []
  const pending = []
  for (const line of String(command ?? '').split('\n')) {
    const cur = pending[0]
    if (cur) {
      if ((cur.dash ? line.replace(/^\t+/, '') : line).replace(/\r$/, '') !== cur.word) { cur.body.push(line); continue }
      pending.shift()
      if (cur.file) files.push({ text: cur.body.join('\n'), file: cur.file, cwd: cur.cwd })
      else head.push({ text: cur.body.join('\n'), cwd: cur.cwd, python: cur.python })
      continue
    }
    const segs = scanLine(line, st)
    for (const sg of segs) if (!onlyNamed(sg.text ?? '', command)) head.push({ text: sg.text ?? line.slice(sg.start, sg.end), cwd: sg.cwd })
    for (const m of line.matchAll(HEREDOC)) {
      const sg = segs.find((s) => m.index >= s.start && m.index < s.end) ?? segs.at(-1)
      pending.push({ word: unquote(m.groups.raw), dash: m.groups.dash === '-', file: fileOf(line, m.index, sg?.vars ?? {}), body: [], cwd: sg ? sg.cwd : st.cwd, python: sg ? /^\s*(?:[A-Za-z_]\w*=\S*\s+)*(?:\S*\/)?python3?(?:\s+-[A-Za-z]+)*(?:\s+-)?\s*<</.test(line.slice(sg.start, sg.end)) || TO_PYTHON.test(line.slice(sg.start, sg.end)) : false })
    }
  }
  for (const cur of pending) head.push({ text: cur.body.join('\n'), cwd: cur.cwd })
  return { head, files, found: st.found }
}

let input = {}
try { input = JSON.parse(readFileSync(0, 'utf8') || '{}') } catch { process.exit(0) }
const event = input.hook_event_name === 'PermissionRequest' ? 'PermissionRequest' : 'PreToolUse'
const tool = input.tool_name ?? ''
const ti = input.tool_input ?? {}
const cwd = input.cwd ?? DIR
// 704: вопросы человеку — его, не ядра: диалог остаётся как был.
if (event === 'PermissionRequest' && (tool === 'AskUserQuestion' || tool === 'ExitPlanMode')) process.exit(0)
const found = []
if (tool === 'Bash') {
  const { head, files, found: homes } = shellParts(ti.command, cwd)
  found.push(...head.flatMap((h) => (h.python ? pythonTextPaths : pathsIn)(h.text, h.cwd)), ...files.flatMap((f) => fileTextPaths(f.text, f.file, f.cwd)), ...homes.map(norm))
} else if (tool === 'PowerShell') {
  found.push(...pathsIn(ti.command, cwd))
} else {
  const file = ti.file_path ?? ti.notebook_path
  found.push(...pathsIn(ti.file_path, cwd), ...pathsIn(ti.notebook_path, cwd))
  for (const t of [ti.content, ti.new_string, ...(Array.isArray(ti.edits) ? ti.edits.map((e) => e?.new_string) : [])]) {
    found.push(...fileTextPaths(t, file, cwd))
  }
}
// 983-5 (Roma, 2026-12-17, Telegram 2004–2006: «сделай кнопку» → «передал строителю», the talk goes on): an element with a builder
// (`lib/matters/builder.mjs`) changes its code ONLY in the builder's copy `<element>/.builder`, merged by the node after its checks. A write of
// code into the main folder — by the talk, a matter or the builder itself — is refused at once, with the command to use; nobody asks the core:
// it is the law, not a question. The working data stays everybody's: records, data, the agent's own laws, the passport, the settings, the Mini
// App's items. A git verb that moves the main folder's code is refused too (its stash is the copy's as well — F11).
// 🛑 Not caught, and said aloud: code written by a program the command starts (`sed -i`, `cp`, a script) — the laws forbid it.
if (event === 'PreToolUse' && DIR && existsSync(`${arg('--dir')}/lib/matters/builder.mjs`)) {
  const COPY_DIR = `${DIR}/.builder`
  const WORK = [/^development-docs(\/|$)/, /^data(\/|$)/, /^logs(\/|$)/, /^tmp(\/|$)/, /^study(\/|$)/, /^\.claude(\/|$)/, /^\.env\.local$/,
    /^own-service-props(\/|\.json$|$)/, /^(app|platform|design)-config(\/|$)/, /\/tg\/_projects\/(.+\/)?items\.json$/]
  const inMain = (p) => under(p, DIR) && !under(p, COPY_DIR)
  const isCode = (p) => inMain(p) && !WORK.some((re) => re.test(p.slice(DIR.length + 1)))
  const MOVES = new Set(['merge', 'rebase', 'reset', 'checkout', 'switch', 'stash', 'cherry-pick', 'revert', 'am', 'apply', 'pull', 'restore'])
  const gitMove = ({ text, cwd: at }) => {
    const w = String(text).trim().match(WORDS) ?? []
    let k = 0
    while (k < w.length && /^[A-Za-z_]\w*=/.test(w[k])) k++
    if (String(w[k] ?? '').replace(/^.*[\\/]/, '') !== 'git') return null
    let dir = at
    for (k++; k < w.length && w[k].startsWith('-'); k++) {
      if (w[k] === '-C') dir = resolve(dir, unquote(w[++k] ?? ''))
      else if (['-c', '--git-dir', '--work-tree'].includes(w[k])) k++
    }
    return MOVES.has(w[k]) && inMain(norm(dir)) ? `git ${w[k]}` : null
  }
  const writes = []
  let moved = null
  if (['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool) && (ti.file_path ?? ti.notebook_path)) writes.push(norm(resolve(cwd, ti.file_path ?? ti.notebook_path)))
  if (tool === 'Bash') {
    const parts = shellParts(ti.command, cwd)
    for (const f of parts.files) writes.push(norm(resolve(f.cwd, f.file)))
    for (const h of parts.head) moved ??= gitMove(h)
  }
  const code = writes.find(isCode)
  if (code || moved) {
    const builder = process.env.FRACTERA_RUN_ROLE === 'build' || under(norm(cwd), COPY_DIR)
    const why = builder
      ? `You are the builder: write only in your copy (${arg('--dir')}/.builder) — the node puts it into the main code after its checks: npm run builder -- merge.`
      : 'This element has a builder (node step 983): its code changes only in the builder\'s copy, merged by the node after the checks — the talk and the matters hand a change out: npm run projects -- build <group>/<item> "<title>" "<their words>" --chat <chat_id>, or for a matter that stands: npm run projects -- hand <id> "<their words>" --kind build --chat <chat_id>. «Как стройка?» — npm run builder -- status.'
    writeSync(1, JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `${code ? `The main code (${code})` : `${moved} in the main folder`}: refused. ${why}` } }))
    process.exit(0)
  }
}

// 999 (Roma, 2026-12-22, Telegram 3665: «гарантируешь что теперь разработка любого другого элемента или внесения в него изменения будет
// проходить через согласование плана с тобой»): no code of an element — its builder's copy included — is written without a plan the core's main
// agent agreed (`lib/main-agent/plan-gate.cjs`, the core's own record). Records, data, laws and settings stay free. The gate broken or absent —
// the work goes on as before: a guard that cannot read its record must not stop a whole node.
// Code that a program wrote (`sed -i`, `cp`, a script) is caught at its commit: what is staged, named by `git add` in the same command, or swept
// by `-A` / `-a`. Git is asked only in a folder of this same user — behind a server's wall the core never runs git in an element's folder.
if (event === 'PreToolUse' && DIR && arg('--root')) {
  try {
    const gate = createRequire(import.meta.url)('../lib/main-agent/plan-gate.cjs')
    const wrote = []
    if (['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool) && (ti.file_path ?? ti.notebook_path)) wrote.push(norm(resolve(cwd, ti.file_path ?? ti.notebook_path)))
    if (tool === 'Bash') for (const f of shellParts(ti.command, cwd).files) wrote.push(norm(resolve(f.cwd, f.file)))
    const command = tool === 'Bash' ? String(ti.command ?? '') : ''
    if (/\bgit\b[^|;&\n]*\bcommit\b/.test(command) && under(norm(cwd), DIR) && (!process.getuid || statSync(arg('--dir')).uid === process.getuid())) {
      const git = (...a) => spawnSync('git', ['-C', cwd, ...a], { encoding: 'utf8', timeout: 5000, windowsHide: true }).stdout ?? ''
      const top = git('rev-parse', '--show-toplevel').trim()
      const adds = [...command.matchAll(/\bgit\b[^|;&\n]*?\badd\b([^|;&\n]*)/g)].flatMap((m) => m[1].trim().split(/\s+/).filter(Boolean).map(unquote))
      const sweep = adds.some((w) => ['-A', '--all', '-u', '--update', '.', ':/'].includes(w)) || /\bcommit\b[^|;&\n]*\s(-[a-z]*a[a-z]*|--all)(\s|$)/.test(command)
      const names = [...git('diff', '--cached', '--name-only').split('\n'), ...(sweep ? git('status', '--porcelain').split('\n').map((l) => l.slice(3)) : [])].filter(Boolean)
      if (top) wrote.push(...names.map((n) => norm(resolve(top, unquote(n)))), ...adds.filter((w) => !w.startsWith('-') && w !== '.').map((w) => norm(resolve(cwd, w))))
    }
    const id = String(arg('--data')).replace(/\\/g, '/').replace(/\/+$/, '').split('/').pop()
    for (const p of wrote) {
      if (!under(p, DIR)) continue
      const may = gate.mayWrite(arg('--root'), id, p.slice(DIR.length + 1).replace(/^\.builder\//, ''))
      if (may.ok) continue
      writeSync(1, JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: may.why } }))
      process.exit(0)
    }
  } catch { /* the gate cannot be read — as before it */ }
}

const hits = [...new Set(found)].filter(outside)
const hit = hits[0]
if (event === 'PreToolUse' && !hit) process.exit(0)

// Синхронно в дескриптор 1: запись в трубу на macOS асинхронна, и `process.exit` сразу после неё обрывала бы ответ.
const say = (o) => { writeSync(1, JSON.stringify({ hookSpecificOutput: { hookEventName: event, ...o } })); process.exit(0) }
if (process.argv.includes('--offline')) {
  if (event === 'PermissionRequest') process.exit(0)
  say({ permissionDecision: 'ask', permissionDecisionReason: `Outside your element's folder: ${hit}. Your boundary (CLAUDE.md, «Your boundary»): the core's main agent decides.` })
}

// 704: спросить ядро и дождаться решения главного агента.
const RAW_DIR = arg('--dir')
const RAW_ROOT = arg('--root')
const SERVICE = String(arg('--data')).replace(/\\/g, '/').replace(/\/+$/, '').split('/').pop()
const envOf = (file) => {
  const out = {}
  try {
    for (const line of readFileSync(file, 'utf8').replace(/^﻿/, '').split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
      if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  } catch { /* нет файла */ }
  return out
}
const KEY = envOf(`${RAW_DIR}/.env.local`).SETTINGS_SECRET || process.env.SETTINGS_SECRET || envOf(`${RAW_ROOT}/.env.local`).SETTINGS_SECRET || ''
let PORT = 0
try { PORT = Number(JSON.parse(readFileSync(`${RAW_ROOT}/logs/runtime.json`, 'utf8')).port) || 0 } catch { /* ядро не запускалось */ }
const CORE = PORT ? `http://localhost:${PORT}/api/agents/permission` : ''
const STARTED = Date.now()
const CAP_MS = 9 * 60_000 // хук стоит в настройках с timeout 600 с и onFailure: block — ответ уходит раньше
const reasonText = hit ? `outside the element's folder: ${hit}` : 'Claude Code asks for permission (a rule of the node or its own check)'

function decide(state, message, by) {
  const why = String(message ?? '').trim()
  if (event === 'PermissionRequest') {
    say(state === 'allow' ? { decision: { behavior: 'allow' } } : { decision: { behavior: 'deny', message: `The core's main agent decided no${by ? ` (${by})` : ''}: ${why}` } })
  }
  say(state === 'allow'
    ? { permissionDecision: 'allow', permissionDecisionReason: `The core's main agent allowed it: ${why}` }
    : { permissionDecision: 'deny', permissionDecisionReason: `${hit ? `Outside your element's folder: ${hit}. ` : ''}The core's main agent decided no${by ? ` (${by})` : ''}: ${why}` })
}

async function call(url, init, ms) {
  const r = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', 'X-Node-Key': KEY }, signal: AbortSignal.timeout(ms) })
  return r.json()
}

if (!CORE || !KEY) decide('deny', 'the core cannot be asked from here (no address or node key) — the boundary stays closed; do it inside your folder', 'core-unreachable')
let first
try {
  first = await call(CORE, { method: 'POST', body: JSON.stringify({ action: 'ask', service: SERVICE, event, tool, input: ti, cwd, reason: reasonText, hits }) }, 15_000)
} catch {
  decide('deny', 'the core is not answering — the boundary stays closed; do it inside your folder or try again later', 'core-unreachable')
}
if (!first?.ok) decide('deny', `the core refused the question: ${first?.reason ?? 'no answer'}`, 'core-refused')
if (first.state !== 'pending') decide(first.state, first.message, first.by)
const until = Math.min(Number(first.deadline) || STARTED + CAP_MS, STARTED + CAP_MS) + 5_000
while (Date.now() < until) {
  const left = Math.max(1, Math.min(25, Math.ceil((until - Date.now()) / 1000)))
  try {
    const w = await call(`${CORE}?token=${encodeURIComponent(first.token)}&wait=${left}`, { method: 'GET' }, (left + 10) * 1000)
    if (w?.ok && w.state !== 'pending') decide(w.state, w.message, w.by)
    if (!w?.ok) break
  } catch { await new Promise((r) => setTimeout(r, 2000)) }
}
decide('deny', 'the core\'s main agent did not decide in time — the boundary stays closed: do it inside your folder, or ask the core (ask-core) and go on with what you can do now', 'timeout')
