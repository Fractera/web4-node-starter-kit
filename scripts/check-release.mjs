// check:release — THE RELEASE NAMES ITSELF (node step 873-6; Roma 2026-11-29, Telegram 2176: «всегда остается вероятность того что
// сервер в чем-то будет не совпадать с твоей версии а для меня это критично»).
// `RELEASE.json` at the core's root is the Fractera release this code is: its number (the node answers it in /api/health, the update's
// last word names it) and its plain words for the update banner's «Что нового» (873-5), in every language of the panel (en, ru).
// It is written in the release commit. This guard keeps it readable for a person: a version x.y.z, a date, 1–5 lines per language of at
// most 200 characters, and no step numbers — «873-2» means nothing to the person who presses «Обновить».
// `--file <path>` checks another file (its test spoils copies of the real one).
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
const at = args.indexOf('--file')
const file = at >= 0 ? args[at + 1] : join(dirname(fileURLToPath(import.meta.url)), '..', 'RELEASE.json')
const LANGS = ['en', 'ru']
const problems = []
let r = null
try { r = JSON.parse(readFileSync(file, 'utf8')) } catch (e) { problems.push(`RELEASE.json cannot be read: ${e.message}`) }
if (r) {
  if (!/^\d+\.\d+\.\d+$/.test(String(r.version ?? ''))) problems.push(`version «${r.version ?? ''}» is not x.y.z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(r.date ?? ''))) problems.push(`date «${r.date ?? ''}» is not YYYY-MM-DD`)
  for (const lang of LANGS) {
    const lines = r.notes?.[lang]
    if (!Array.isArray(lines) || lines.length < 1 || lines.length > 5) { problems.push(`notes.${lang}: 1–5 lines are needed`); continue }
    lines.forEach((l, i) => {
      if (typeof l !== 'string' || !l.trim()) problems.push(`notes.${lang}[${i}] is empty`)
      else if (l.length > 200) problems.push(`notes.${lang}[${i}] is ${l.length} characters, at most 200`)
      else if (/\b\d{3}-\d+\b|\b(step|шаг\p{L}*)\s+\d+/iu.test(l)) problems.push(`notes.${lang}[${i}] names a step number — say what the person gets: «${l.slice(0, 80)}»`)
    })
  }
}
if (problems.length) {
  for (const p of problems) console.error(`  ✗ ${p}`)
  console.error(`===RELEASE_FAILED=== ${problems.length} — ${file}`)
  process.exit(1)
}
console.log(`===RELEASE_OK=== Fractera ${r.version} (${r.date}), notes in ${LANGS.join(', ')}`)
