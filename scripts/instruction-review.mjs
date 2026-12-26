#!/usr/bin/env node
// THE INSTRUCTION REVIEW — an old instruction read part by part in fresh windows against a new pack (node step 993; Roma, 2026-12-20,
// Telegram 3257: «взять старую инструкцию и на новом контекстном окне провести полезные сравнения … что такого есть в старой
// инструкции, что мы забыли добавить в новую и что действительно нужно? … разбей её на 10 кусков»; 3259: «Давай сделаем этот разбор»).
// The improvements agreed in 3258: parts cut at headings (a rule is never cut in half, parts never mix sources); one kit for every
// window — the auditor's rules and role map (lib/instructions/element-v2/review-kit.md) with the new pack appended — and one form
// (review.schema.json), so code merges the answers; the question is «whose rule is it»; a «missing» comes with a phrase the bench must
// prove. Each part is a headless one-shot `claude -p` (no tools, no MCP, no skills, an empty folder): a script's call like the router's
// bench, not a subagent. 🔒 Nothing is executed and nothing is edited: the answers are only written to the output folder.
//   node scripts/instruction-review.mjs --source <file> [--source <file>…] [--pack <file>] [--parts 10] [--model opus] [--effort high]
//        [--jobs 3] [--out data/node/instruction-review]
import { execFile } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const one = (n, d = null) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d }
const many = (n) => args.flatMap((a, i) => (a === `--${n}` ? [args[i + 1]] : []))
const SOURCES = many('source')
const PACK = one('pack', join(ROOT, 'lib', 'instructions', 'element-v2', 'router.md'))
const PARTS = Number(one('parts', '10'))
const MODEL = one('model', 'opus')
const EFFORT = one('effort', 'high')
const JOBS = Number(one('jobs', '3'))
const KIT = join(ROOT, 'lib', 'instructions', 'element-v2', 'review-kit.md')
const SCHEMA = readFileSync(join(ROOT, 'lib', 'instructions', 'element-v2', 'review.schema.json'), 'utf8')
const OWNERS = { router: 'маршрутизатор', matter: 'исполнитель дела', secretary: 'Секретарь', builder: 'строитель', code: 'код', all: 'все агенты', history: 'история — выбросить' }

/** A markdown text → its sections, cut at every «# » or «## » heading outside a code fence; the text before the first heading is one too. */
function sectionsOf(text) {
  const out = []
  let cur = null
  let fence = false
  for (const line of text.split('\n')) {
    if (/^\s*```/.test(line)) fence = !fence
    const head = !fence && /^#{1,2} /.test(line)
    if (head || !cur) { cur = { title: head ? line.replace(/^#+ /, '').slice(0, 80) : '(начало)', text: '' }; out.push(cur) }
    cur.text += `${line}\n`
  }
  return out.filter((s) => s.text.trim())
}

/** Sections → parts of about total/count characters: a section is never cut, parts never mix sources. */
function partsOf(sources, count) {
  const total = sources.reduce((a, s) => a + s.sections.reduce((b, x) => b + x.text.length, 0), 0)
  const target = total / count
  const parts = []
  for (const s of sources) {
    let cur = null
    for (const sec of s.sections) {
      if (cur && cur.size + sec.text.length > target * 1.15) { parts.push(cur); cur = null }
      if (!cur) cur = { source: s.name, titles: [], text: '', size: 0 }
      cur.titles.push(sec.title)
      cur.text += sec.text
      cur.size += sec.text.length
    }
    if (cur) parts.push(cur)
  }
  return parts
}

/** One part in one fresh window → its rules, tokens and seconds. */
async function review(part, i, kitFile, empty) {
  const t0 = Date.now()
  const input = `PART ${i + 1} of the old instruction — ${part.source}; sections: ${part.titles.join(' · ')}\n\n${part.text}`
  let out = null
  let err = null
  try {
    const asked = run('claude', ['-p', '--model', MODEL, '--effort', EFFORT, '--system-prompt-file', kitFile, '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--output-format', 'json', '--json-schema', SCHEMA], { cwd: empty, maxBuffer: 16 * 1024 * 1024, timeout: 900_000 })
    asked.child.stdin.end(input) // never among the arguments: a command line is read by every process of the computer
    const { stdout } = await asked
    out = JSON.parse(stdout)
  } catch (e) { err = String(e?.message ?? e).slice(0, 400) }
  const u = out?.usage ?? {}
  let result = out?.structured_output ?? null
  if (!result && typeof out?.result === 'string') { try { result = JSON.parse(out.result) } catch { /* not JSON */ } }
  const row = { part: i + 1, source: part.source, titles: part.titles, size: part.size, rules: result?.rules ?? [], err, start: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0), out: u.output_tokens ?? 0, ms: Date.now() - t0 }
  console.log(`${err ? '✗' : '✓'} part ${String(row.part).padStart(2)} · ${String(part.size).padStart(6)} chars · ${String(row.rules.length).padStart(3)} rules · ${row.start}+${row.out} tokens · ${(row.ms / 1000).toFixed(0)}s${err ? ` — ${err}` : ''}`)
  return row
}

async function pool(items, n, fn) {
  const res = new Array(items.length)
  let next = 0
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (next < items.length) { const i = next++; res[i] = await fn(items[i], i) } }))
  return res
}

if (!SOURCES.length) { console.error('give at least one --source <file>'); process.exit(2) }
const sources = SOURCES.map((f) => ({ name: relative(ROOT, f) || f, sections: sectionsOf(readFileSync(f, 'utf8')) }))
const parts = partsOf(sources, PARTS)
if (args.includes('--dry')) {
  for (const [i, p] of parts.entries()) console.log(`part ${i + 1} · ${p.source} · ${p.size} chars · ${p.titles.join(' · ')}`)
  process.exit(0)
}
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const dir = join(one('out', join(ROOT, 'data', 'node', 'instruction-review')), stamp)
mkdirSync(dir, { recursive: true })
const kitFile = join(dir, 'kit.md')
writeFileSync(kitFile, `${readFileSync(KIT, 'utf8').trimEnd()}\n\n${readFileSync(PACK, 'utf8')}`)
const empty = mkdtempSync(join(tmpdir(), 'instruction-review-'))
console.log(`${parts.length} parts from ${sources.length} sources · ${MODEL} ${EFFORT} · ${JOBS} at once · ${dir}`)
const rows = await pool(parts, JOBS, (p, i) => review(p, i, kitFile, empty))
for (const r of rows) writeFileSync(join(dir, `part-${String(r.part).padStart(2, '0')}.json`), `${JSON.stringify(r, null, 2)}\n`)

const rules = rows.flatMap((r) => r.rules.map((x) => ({ ...x, part: r.part })))
const count = (f) => rules.reduce((a, x) => ({ ...a, [x[f]]: (a[x[f]] ?? 0) + 1 }), {})
const byOwner = count('owner')
const byRouter = count('router')
const missing = rules.filter((x) => x.router === 'missing')
const summary = { at: new Date().toISOString(), model: MODEL, effort: EFFORT, pack: relative(ROOT, PACK), sources: sources.map((s) => s.name), parts: rows.length, failed: rows.filter((r) => r.err).map((r) => r.part), rules: rules.length, byOwner, byRouter, tokens: { start: rows.reduce((a, r) => a + r.start, 0), out: rows.reduce((a, r) => a + r.out, 0) }, missing }
writeFileSync(join(dir, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`)

const md = [
  `# Разбор старой инструкции против нового маршрутизатора — ${summary.at.slice(0, 16).replace('T', ' ')} UTC`,
  '',
  `Источники: ${summary.sources.join(', ')}. Кусков: ${rows.length} (по заголовкам, ни одно правило не разрезано). Каждый кусок — отдельное окно, ${MODEL} ${EFFORT}, один и тот же набор: правила разбора, карта ролей и полный текст нового маршрутизатора (${summary.pack}).`,
  '',
  '## Итог',
  '',
  `- Правил найдено: **${rules.length}**.`,
  `- Чьи: ${Object.entries(OWNERS).map(([k, v]) => `${v} — ${byOwner[k] ?? 0}`).join(' · ')}.`,
  `- Для маршрутизатора: уже есть — ${byRouter.has ?? 0} · не хватает — **${byRouter.missing ?? 0}** · не его дело — ${byRouter.none ?? 0}.`,
  ...(summary.failed.length ? [`- ⚠️ Куски без ответа: ${summary.failed.join(', ')}.`] : []),
  '',
  '## Кандидаты в маршрутизатор — каждый проверяется на стенде',
  '',
  ...(missing.length ? missing.map((x) => `- (кусок ${x.part}) ${x.rule}\n  - фраза: «${x.case?.phrase ?? '—'}» · сейчас: ${x.case?.wrong ?? '—'} · надо: ${x.case?.right ?? '—'}`) : ['- нет']),
  '',
  '## Все правила по кускам',
  '',
  ...rows.flatMap((r) => [`### Кусок ${r.part} — ${r.source}: ${r.titles.join(' · ')}`, '', ...r.rules.map((x) => `- ${x.router === 'missing' ? '🔴' : x.router === 'has' ? '🟢' : '⚪'} ${OWNERS[x.owner] ?? x.owner} — ${x.rule}${x.note ? ` _(${x.note})_` : ''}`), '']),
].join('\n')
writeFileSync(join(dir, 'report-ru.md'), `${md}\n`)
console.log(`===INSTRUCTION_REVIEW=== ${rules.length} rules · router: has ${byRouter.has ?? 0}, missing ${byRouter.missing ?? 0}, none ${byRouter.none ?? 0} · failed parts ${summary.failed.length} · ${summary.tokens.start}+${summary.tokens.out} tokens · ${join(dir, 'report-ru.md')}`)
