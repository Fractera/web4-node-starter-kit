// Core step 881 (round 2 on aifa.dev, 2026-12-01: the marketplace client stayed on v0.1.5 after the 1.3.6 update because CONFIG had
// written its PLATFORM-CONFIG/platform-config.json). The node's settings of an element ride over its new tag: taken before the checkout,
// merged after it — the node's changed values win, the tag's new keys come. Negatives: a file that is not a settings file is never taken
// (an agent's edit still stops the move); a settings file the node did not change is the tag's as it is. A scratch git repository.
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { isNodeSetting, putSettings, takeSettings } from '../lib/deploy/element-settings-carry.mjs'

let failures = 0
const check = (label, ok, extra = '') => { if (!ok) failures++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${!ok && extra ? ` — ${extra}` : ''}`) }
// `out` as the node's runner gives it (stdout and stderr); `files` — stdout alone: git on Windows (core.autocrlf) warns «LF will be
// replaced by CRLF» on stderr, and the CI's windows-latest failed the last check on that warning (✗ 2026-12-04, run 47337962800).
const run = (cmd, args, cwd) => { const r = spawnSync(cmd, args, { cwd, encoding: 'utf8' }); return { rc: r.status, out: `${r.stdout ?? ''}${r.stderr ?? ''}`, files: (r.stdout ?? '').trim() } }
const dir = mkdtempSync(join(tmpdir(), 'settings-carry-'))
const P = 'PLATFORM-CONFIG/platform-config.json', D = 'DESIGN-CONFIG/design-config.json'
const put = (f, o) => { mkdirSync(join(dir, f.split('/')[0]), { recursive: true }); writeFileSync(join(dir, f), JSON.stringify(o, null, 2) + '\n') }
const read = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'))
const git = (...a) => run('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], dir)
try {
  git('init', '-q')
  put(P, { search: true, footer: { pages: true } }); put(D, { theme: 'a' }); writeFileSync(join(dir, 'code.mjs'), 'v1\n')
  git('add', '.'); git('commit', '-qm', 'v1'); git('tag', 'v1')
  put(P, { search: true, footer: { pages: true, social: true }, breadcrumbs: false }); put(D, { theme: 'b' }); writeFileSync(join(dir, 'code.mjs'), 'v2\n')
  git('add', '.'); git('commit', '-qm', 'v2'); git('tag', 'v2')
  git('checkout', '-q', 'tags/v1')
  put(P, { search: false, footer: { pages: true } })   // CONFIG turned the search off on this node
  check('the three settings files are the node\'s; code is not', isNodeSetting(P) && isNodeSetting(D) && isNodeSetting('APP-CONFIG/app-config.json') && !isNodeSetting('code.mjs'))
  const kept = takeSettings(dir, run)
  check('take: the changed settings file is kept and set back to HEAD (git sees nothing in the way)', kept.length === 1 && kept[0].file === P && run('git', ['diff', '--name-only', 'HEAD'], dir).files === '')
  const co = git('checkout', '-q', 'tags/v2')
  check('the checkout to the new tag passes', co.rc === 0 && run('git', ['describe', '--tags', '--exact-match'], dir).out.trim() === 'v2')
  const written = putSettings(dir, kept)
  const p = read(P)
  check('put: the node\'s value wins (search off), the tag\'s new keys come (social, breadcrumbs)', written[0] === P && p.search === false && p.footer.social === true && p.footer.pages === true && p.breadcrumbs === false, JSON.stringify(p))
  check('negative: a settings file the node did not change is the tag\'s as it is', read(D).theme === 'b')
  git('checkout', '-q', '--', '.'); git('checkout', '-q', 'tags/v1')
  writeFileSync(join(dir, 'code.mjs'), 'an agent\'s edit\n')
  check('negative: an agent\'s edit is never taken — it still stops the move', takeSettings(dir, run).length === 0 && run('git', ['diff', '--name-only', 'HEAD'], dir).files === 'code.mjs')
} finally {
  rmSync(dir, { recursive: true, force: true })
}
if (failures) { console.error(`===SETTINGS_CARRY_TEST_FAILED=== ${failures}`); process.exit(1) }
console.log('===SETTINGS_CARRY_TEST_OK===')
