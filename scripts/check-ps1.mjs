// GUARD: THE POWERSHELL SCRIPTS RUN ON A STOCK WINDOWS (node step 934-W4). The first real run of install.ps1 on Windows 11 with the
// built-in Windows PowerShell 5.1 (2026-12-09, logs/934-windows/laptop-agent-report-v2.md) broke on three things no other check saw:
//   A — a file with non-ASCII text and no UTF-8 BOM: 5.1 reads it as the ANSI code page, the parser breaks before the first line runs;
//   B — a double quote inside a native program's argument: 5.1 strips it (`node -p 'a.split(".")'` reached Node as `split(.)`);
//   H — `*>>` into a log: 5.1 writes UTF-16LE, the readers of that log (the install window) see no mark.
// Every tracked .ps1 of the core is held to all three. `node scripts/check-ps1.mjs` — ===PS1_OK=== or the file and the line.
//   L — a command of package.json longer than cmd.exe takes, 8191 characters (1038-14). ✗ 1.3.48, 2026-12-28: `prebuild` grew to 9112, and
//       for three days nobody could install Fractera on Windows: «The command line is too long.» A release of a template asks it too.
import { readFileSync, realpathSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const files = (spawnSync('git', ['ls-files', '*.ps1'], { cwd: ROOT, encoding: 'utf8' }).stdout ?? '').split('\n').filter((f) => f && !f.startsWith('WEB4-ITEMS/'))

/** The faults of one script's bytes → [{ line, why }]. */
export function faults(buf) {
  const out = []
  const bom = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf
  if (!bom && buf.some((b) => b > 0x7f)) out.push({ line: 1, why: 'non-ASCII text without a UTF-8 BOM — Windows PowerShell 5.1 reads it as ANSI (A)' })
  buf.toString('utf8').split(/\r?\n/).forEach((text, i) => {
    const code = text.replace(/#.*$/, '')
    if (/\*>>/.test(code)) out.push({ line: i + 1, why: '`*>>` writes UTF-16LE in PowerShell 5.1 — write the log in UTF-8 yourself (H)' })
    if (/&\s*\S*node(\.exe)?\b[^\n]*'[^'\n]*"[^'\n]*'/.test(code)) out.push({ line: i + 1, why: 'a double quote inside a native argument — PowerShell 5.1 strips it (B)' })
  })
  return out
}

/** The commands of a package.json that cmd.exe would refuse → [{ name, length }]. Under its 8191: npm adds the words of its own call. */
export const longLines = (scripts, most = 8000) => Object.entries(scripts ?? {}).map(([name, line]) => ({ name, length: String(line).length })).filter((x) => x.length > most)

const isMain = (() => { try { return realpathSync(process.argv[1] ?? '') === realpathSync(fileURLToPath(import.meta.url)) } catch { return false } })()
if (isMain) {
  let bad = 0
  for (const f of files) for (const x of faults(readFileSync(join(ROOT, f)))) { bad++; console.error(`✗ ${f}:${x.line} ${x.why}`) }
  for (const x of longLines(JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts)) { bad++; console.error(`✗ package.json: the command «${x.name}» has ${x.length} characters, Windows takes 8191 — make it a script with a list (L)`) }
  if (bad) { console.error(`===PS1_FAILED=== ${bad}`); process.exit(1) }
  console.log(`===PS1_OK=== ${files.length} file(s)`)
}
