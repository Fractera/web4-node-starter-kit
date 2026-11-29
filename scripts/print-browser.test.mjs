// Samples of the browser that prints the quiz PDF (core step 852-3, lib/web4-items/print-browser.mjs): exit code 1 on any miss.
import assert from 'node:assert/strict'
import { printBrowser, playwrightCache } from '../lib/web4-items/print-browser.mjs'

let passed = 0
const t = (name, fn) => { try { fn(); passed += 1; console.log(`  ✓ ${name}`) } catch (e) { console.error(`  ✗ ${name}\n    ${e.message}`); process.exitCode = 1 } }
// 873-1: the samples are paths of Linux and macOS; on Windows node:path joins them with backslashes, the same path spelled another way
const posix = (p) => String(p).replace(/\\/g, '/')
const fake = (files) => ({ exists: (p) => files.includes(posix(p)), list: (d) => [...new Set(files.filter((f) => f.startsWith(posix(d) + '/')).map((f) => f.slice(posix(d).length + 1).split('/')[0]))] })

t('a dedicated server with no Chrome prints with the node\'s own headless shell, the newest revision', () => {
  const fs = fake(['/root/.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell',
    '/root/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell'])
  const b = printBrowser({ platform: 'linux', env: {}, home: '/root', ...fs })
  assert.deepEqual({ ...b, path: posix(b.path) }, { path: '/root/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell', via: 'node-headless-shell', args: ['--headless', '--no-sandbox', '--disable-dev-shm-usage'] }, 'on Linux the sandbox flags Playwright also uses (✗ fractera.ai 502, 2026-11-25)')
})

t('an installed Chrome comes before the cache; CHROME_PATH before everything', () => {
  const fs = fake(['/usr/bin/google-chrome', '/root/.cache/ms-playwright/chromium_headless_shell-1200/chrome-linux/headless_shell'])
  assert.equal(printBrowser({ platform: 'linux', env: {}, home: '/root', ...fs }).via, 'installed')
  assert.equal(printBrowser({ platform: 'linux', env: { CHROME_PATH: '/opt/c' }, home: '/root', ...fs }).path, '/opt/c')
})

t('the cache follows PLAYWRIGHT_BROWSERS_PATH and each platform\'s place', () => {
  assert.equal(playwrightCache('linux', { PLAYWRIGHT_BROWSERS_PATH: '/srv/pw' }, '/root'), '/srv/pw')
  assert.equal(posix(playwrightCache('darwin', {}, '/Users/r')), '/Users/r/Library/Caches/ms-playwright')
  assert.equal(posix(playwrightCache('linux', { XDG_CACHE_HOME: '/x' }, '/root')), '/x/ms-playwright')
})

t('NEGATIVE CONTROL — the pre-852 rule (installed Chrome only) finds nothing on such a server; no browser at all → null', () => {
  const fs = fake(['/root/.cache/ms-playwright/chromium_headless_shell-1200/chrome-linux/headless_shell'])
  const before = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.exists(p)) ?? null
  assert.equal(before, null)
  assert.notEqual(printBrowser({ platform: 'linux', env: {}, home: '/root', ...fs }), null)
  assert.equal(printBrowser({ platform: 'linux', env: {}, home: '/root', ...fake([]) }), null)
})

await t('the sandbox flags are Linux only — a Mac keeps its sandbox (negative)', () => {
  assert.deepEqual(printBrowser({ platform: 'darwin', env: { CHROME_PATH: '/x' } }).args, ['--headless=new'])
  assert.ok(printBrowser({ platform: 'linux', env: { CHROME_PATH: '/x' } }).args.includes('--no-sandbox'))
})

console.log(process.exitCode ? `===PRINT_BROWSER_TEST_FAILED=== ${passed} passed` : `===PRINT_BROWSER_TEST_OK=== ${passed} passed`)
