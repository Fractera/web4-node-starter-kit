// 910-8: the core's .env.local keeps 0600 through an atomic write (fractera.ai 2026-12-05: it was found 0644 after an element's birth).
import { chmodSync, mkdtempSync, rmSync, statSync, writeFileSync, renameSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const { writeEnvAtomic, closeCoreEnvs } = createRequire(import.meta.url)('../lib/env-file-write.cjs')
let failed = 0
const check = (name, ok) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`); if (!ok) failed++ }
if (process.platform === 'win32') { console.log('===ENV_FILE_WRITE_TEST_OK=== (Windows keeps no POSIX modes)'); process.exit(0) }
const prev = process.umask(0o022)
const core = mkdtempSync(join(tmpdir(), 'envw-')); const el = mkdtempSync(join(tmpdir(), 'envw-el-'))
const f = join(core, '.env.local')
writeFileSync(f, 'DATA_SECRET=a\n'); chmodSync(f, 0o600)
// negative control: the old way (a tmp file under umask 022, renamed over) leaves 0644
const tmp = `${f}.old.tmp`; writeFileSync(tmp, 'DATA_SECRET=b\n'); renameSync(tmp, f)
check('negative control: the old tmp+rename turns a 0600 file into 0644', (statSync(f).mode & 0o777) === 0o644)
chmodSync(f, 0o600)
writeEnvAtomic(f, 'DATA_SECRET=c\n', { coreDir: core })
check('an existing 0600 file stays 0600', (statSync(f).mode & 0o777) === 0o600)
rmSync(f); writeEnvAtomic(f, 'X=1\n', { coreDir: core })
check('a new env file of the core is born 0600', (statSync(f).mode & 0o777) === 0o600)
const e = join(el, '.env.local'); writeFileSync(e, 'ELEMENT_KEY=k\n'); chmodSync(e, 0o660)
writeEnvAtomic(e, 'ELEMENT_KEY=k2\n', { coreDir: core })
check("an element's env keeps its own mode (behind the wall it is read through the ACL)", (statSync(e).mode & 0o777) === 0o660)
// 910-8 B: a node the old writer already left at 0644 is closed again; a closed one is left as it is (negative control)
writeFileSync(f, 'DATA_SECRET=d\n'); chmodSync(f, 0o644); writeFileSync(join(core, '.env.local.example'), 'X=\n'); chmodSync(join(core, '.env.local.example'), 0o600)
const c1 = closeCoreEnvs(core)
check('closeCoreEnvs closes a 0644 .env.local to 0600 and names it', (statSync(f).mode & 0o777) === 0o600 && c1.closed.join() === '.env.local')
const c2 = closeCoreEnvs(core)
check('negative control: nothing open — nothing closed, nothing named', c2.closed.length === 0 && c2.failed.length === 0)
process.umask(prev); rmSync(core, { recursive: true, force: true }); rmSync(el, { recursive: true, force: true })
console.log(failed ? `===ENV_FILE_WRITE_TEST_FAILED=== ${failed}` : '===ENV_FILE_WRITE_TEST_OK===')
process.exit(failed ? 1 : 0)
