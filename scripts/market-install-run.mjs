// The detached runner of a bought starter's install (core step 862-3): `node scripts/market-install-run.mjs <order> <slug> <log> [--again]`.
// Started by `lib/web4-items/market-purchase.mjs` through `spawn-free.mjs`, outside the core's process tree, so a core restart never
// cuts a birth. It runs `main-agent-cli.mjs market install` and writes everything it says into <log> — the door reads the state there.
// 881-6 (round 2 on aifa.dev: «Установка началась сама … но вам об этом ничего не сказали»): when it ends, one line of the core itself in
// the main bot — «Установлен «…»: <its page>» or the failure in words with the free repeat. The core's own channel, no agent.
import { openSync, writeSync, closeSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const [order, slug, log, ...flags] = process.argv.slice(2)
if (!/^ord-[0-9a-f]{24}$/.test(order ?? '') || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(slug ?? '') || !log) process.exit(2)
const fd = openSync(log, 'w')
writeSync(fd, `market install ${order} ${slug} · ${new Date().toISOString()}\n`)
const r = spawnSync(process.execPath, [join(process.cwd(), 'scripts', 'main-agent-cli.mjs'), 'market', 'install', order, slug, ...(flags.includes('--again') ? ['--again'] : [])], { cwd: process.cwd(), encoding: 'utf8', windowsHide: true, timeout: 25 * 60_000 })
writeSync(fd, `${r.stdout ?? ''}${r.stderr ?? ''}`)
if (r.status !== 0 && !/===MAIN_AGENT_FAIL===/.test(`${r.stdout}${r.stderr}`)) writeSync(fd, `\n===MAIN_AGENT_FAIL=== install exited ${r.status ?? 'by a signal'}\n`)
closeSync(fd)

// the end said to the person (a failed Telegram never fails the install: its state is the log above)
try {
  const root = process.cwd()
  const { installState, readOrders } = await import('../lib/web4-items/market-purchase.mjs')
  const tg = createRequire(import.meta.url)('../lib/node/person-asks-telegram.cjs')
  const st = installState(root, order, slug)
  const name = readOrders(root).find((o) => o.order === order)?.items?.find((x) => x.slug === slug)?.name ?? slug
  const lang = tg.langOf(root, 'build') === 'en' ? 'en' : 'ru'
  if (st.state === 'installed') await tg.tellMain(root, 'installed', { name, link: `${tg.origin(root).base}/${lang}/${st.element}` })
  else if (st.state === 'failed') await tg.tellMain(root, 'installFailed', { name, reason: st.reason })
} catch { /* the log holds the state */ }
