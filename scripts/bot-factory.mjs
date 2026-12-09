// THE NODE'S BOT FACTORY FROM THE TERMINAL (node step 894-1). `npm run bot-factory -- state | card | pending`:
//   state   — is there a factory (its @username) — asked of Telegram (942): a dead one is named and retired; never the token;
//   card [--if-bot] — put the card «Фабрика ботов узла» (its window is BotFather's steps for that one bot; the node switches its management on and
//             closes the card itself) and send its message with «📲 Открыть» to the architect's chat; nothing when the factory is there;
//   pending — the links that wait for a made bot (element, who asked, age), no token;
//   check <element> — the proof on the wire: the element's bot answers getMe by its stored token, the factory sees it as its managed bot
//             with restricted access, the element's channel admits the architect — tokens are read here and never printed.
// The made bots are read by the core while someone waits (the card's window, the landing) — `lib/node/tg-app/factory-door.ts`. No model.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const factory = req(join(ROOT, 'lib', 'node', 'bot-factory.cjs'))
const factoryAsk = req(join(ROOT, 'lib', 'node', 'bot-factory-ask.cjs'))

const [what = 'state'] = process.argv.slice(2)
if (what === 'state') {
  // 942: Telegram's answer, not the file's — a dead factory leaves the books and its card waits for the architect
  const s = await factoryAsk.check(ROOT, { fresh: true })
  if (s.ready) console.log(`===BOT_FACTORY=== ready @${s.username}${s.unverified ? ' (Telegram did not answer — unverified)' : ' (Telegram answered)'}`)
  else if (s.dead) console.log(`===BOT_FACTORY=== DEAD @${s.dead.username} — ${s.dead.why} since ${s.dead.at}${s.dead.waiters.length ? ` · waiting: ${s.dead.waiters.map((w) => w.name).join(', ')}` : ''} — its card waits (npm run bot-factory -- card)`)
  else console.log('===BOT_FACTORY=== none — `npm run bot-factory -- card` puts its card')
} else if (what === 'card') {
  await factoryAsk.check(ROOT, { fresh: true }).catch(() => null)
  // 894-6: `--if-bot` (the core's start) — only once the node's own bot is connected
  const r = process.argv.includes('--if-bot') ? await factoryAsk.ensureFactoryCard(ROOT) : await factoryAsk.askFactory(ROOT)
  if (!r.ok && r.reason === 'no-node-bot') { console.log('===BOT_FACTORY=== the node has no bot yet — its card waits for it'); process.exit(0) }
  if (!r.ok) console.log(r.reason === 'factory-ready' ? `===BOT_FACTORY=== already ready @${factory.state(ROOT).username}` : `===BOT_FACTORY_FAILED=== ${r.reason}`)
  else console.log(`===BOT_FACTORY_CARD=== ${r.id}${r.already ? ' (already waiting)' : ''}${r.telegram ? ' · sent to Telegram with «📲 Открыть»' : ''}`)
} else if (what === 'pending') {
  let p = { pending: [] }
  try { p = JSON.parse(readFileSync(factory.files.pendingFile(ROOT), 'utf8')) } catch { /* none */ }
  const now = Date.now()
  const rows = (p.pending ?? []).map((x) => `${x.element} · ${x.by}${x.account ? ` (${x.account})` : ''} · @${x.username} · ${Math.round((now - Date.parse(x.at)) / 60000)} min`)
  console.log(rows.length ? rows.join('\n') : 'nothing waits')
} else if (what === 'check') {
  const id = process.argv[3] ?? ''
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(id)) { console.log('npm run bot-factory -- check <element id>'); process.exit(2) }
  const dir = join(ROOT, 'data', 'services', id, 'channel', 'telegram')
  const tokenOf = (file) => { try { return (readFileSync(file, 'utf8').match(/^TELEGRAM_BOT_TOKEN=(.+)$/m)?.[1] ?? '').trim() } catch { return '' } }
  const call = async (token, method, params = {}) => { try { const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(params), signal: AbortSignal.timeout(15_000) }); return await r.json() } catch { return { ok: false, description: 'unreachable' } } }
  const tok = tokenOf(join(dir, '.token.node')) || tokenOf(join(dir, '.env'))
  if (!tok) { console.log(`===BOT_CHECK=== ${id}: no bot token on the node`); process.exit(1) }
  const me = await call(tok, 'getMe')
  if (!me.ok) { console.log(`===BOT_CHECK=== ${id}: getMe refused (${me.description ?? '?'})`); process.exit(1) }
  let allow = []
  try { allow = (JSON.parse(readFileSync(join(dir, 'access.json'), 'utf8')).allowFrom ?? []).map(String) } catch { /* none */ }
  let architect = []
  try { architect = (JSON.parse(readFileSync(join(ROOT, 'data', 'services', 'build', 'channel', 'telegram', 'access.json'), 'utf8')).allowFrom ?? []).map(String) } catch { /* none */ }
  let managed = 'no factory'
  try {
    const fac = JSON.parse(readFileSync(factory.files.factoryFile(ROOT), 'utf8'))
    const a = await call(fac.token, 'getManagedBotAccessSettings', { user_id: me.result.id })
    managed = a.ok ? `managed by @${fac.username} · restricted: ${a.result.is_access_restricted ? 'yes' : 'NO'} · added: ${(a.result.added_users ?? []).length} (architect: ${(a.result.added_users ?? []).some((u) => architect.includes(String(u.id))) ? 'yes' : 'no'})` : `not managed by @${fac.username} (${a.description ?? '?'})`
  } catch { /* no factory */ }
  console.log(`===BOT_CHECK=== ${id}: @${me.result.username} (${me.result.id}) answers getMe · ${managed} · admitted ${allow.length} (architect: ${allow.some((x) => architect.includes(x)) ? 'yes' : 'no'})`)
} else {
  console.log('npm run bot-factory -- state | card | pending | check <element>')
  process.exit(2)
}
