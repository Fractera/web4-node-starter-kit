// 910-8 (fractera.ai's main agent, 2026-12-05, Telegram 3801): twice that day, after an update returned the node, the vector store answered
// 503 — «embeddings /api/embed-status answered 401»; its agent mended it by hand with `services:install --only embeddings`. The core asks
// embeddings with the NODE's key (`SETTINGS_SECRET` of the core's .env.local, `elementAccess`); a 401 means embeddings' live process holds
// another key than the node. The return ends by asking that very question: a refusal → the installer writes embeddings' env again and
// starts it anew (pm2 delete + start), then the question again. The cause is not proven yet (asked of fractera.ai) — this is the mend the
// server proved by hand, done by the node itself at the end of every return, said in its log.
// 1032: asked by the look's own question (node-check.cjs `probe`), which always ends; the installer starts with a clean environment.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { elementAccess } from '../agent-kit/skills/catalog-index.mjs'

const require = createRequire(import.meta.url)
const check = require('./node-check.cjs')
const { cleanEnv } = require('../node/clean-env.cjs')

export async function embedAnswer(root, { ask = check.probe } = {}) {
  const { key, url } = elementAccess(root, 'embeddings', 24696)
  return (await ask(`${url}/api/embed-status`, 5000, { headers: { 'X-Node-Key': key } })).status
}

const hasEmbeddings = (root) => {
  try { return (JSON.parse(readFileSync(join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8')).services ?? []).some((s) => s?.id === 'embeddings') } catch { return false }
}

/** → null (nothing to mend) | { mended: boolean, before, after, rc, line } */
export async function mendEmbeddings(root, {
  probe = () => embedAnswer(root),
  install = () => spawnSync(process.execPath, [join(root, 'scripts', 'services-install.mjs'), '--only', 'embeddings'], { cwd: root, encoding: 'utf8', timeout: 900_000, windowsHide: true, env: cleanEnv({ root }) }).status,
  wait = (ms) => new Promise((r) => setTimeout(r, ms)),
} = {}) {
  if (!hasEmbeddings(root)) return null
  const before = await probe()
  if (before !== 401) return null
  const rc = install()
  let after = 0
  for (let i = 0; i < 10 && after !== 200; i++) { await wait(3000); after = await probe() }
  const mended = after === 200
  return { mended, before, after, rc, line: mended
    ? 'embeddings: его живой процесс держал не ключ узла (401) — окружение записано заново, процесс запущен заново, embeddings отвечает 200'
    : `🔴 embeddings после возврата отвечает ${after || 'ничем'} на ключ узла — services:install --only embeddings (RC ${rc}) не помог` }
}
