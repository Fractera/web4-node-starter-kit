// THE CREATOR CHANNEL FROM THE TERMINAL (node step 855-3; lib/node/creator-channel.cjs). The architect's switch and the main agent's way to
// report a systemic error — one way, node → Fractera's developer; nothing here takes an instruction back.
//
//   npm run creator                          status: on or off, the node ID, the reports waiting
//   npm run creator -- on | off              the architect's switch
//   npm run creator -- allow                 the architect allowed sending (the first report's window: «Готово» = allow)
//   npm run creator -- report --component <c> --class <error class> --summary "<short>" [--timeline …] [--expected …] [--got …]
//                                            [--why …] [--result …] [--fix …] [--element <id>]  the main agent's report (by: main-agent);
//                                            on a fingerprint the node already queued and not sent, it ENRICHES that report (877-2)
//   npm run creator -- show                  the text of every waiting report, as the creator's chat will read it
//   npm run creator -- send                  one attempt to post the waiting reports to Fractera's door (855-4)
//   npm run creator -- inbox on | off        Fractera's node only: the mailbox keeps signed reports until the creator's node pulls them (878-2)
//   npm run creator -- inbox status          the mailbox: on or off, the appeals waiting for the creator
//   npm run creator -- whoami                this node's ID and public key; on the creator's node it is `lib/node/creator-key.pem` (878-2)
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const cc = createRequire(import.meta.url)('../lib/node/creator-channel.cjs')
const [cmd, ...rest] = process.argv.slice(2)
const arg = (name) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : undefined }

/** What the report says about this node: its site (own domain), its core commit, the pinned templates. */
export function nodeFacts(root = ROOT) {
  let commit = null
  try { commit = execFileSync('git', ['-C', root, 'rev-parse', '--short=8', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() } catch { /* no git */ }
  const read = (f) => { try { return JSON.parse(readFileSync(join(root, f), 'utf8')) } catch { return null } }
  const zone = read('logs/domain.json')?.zone
  return {
    commit,
    site: typeof zone === 'string' && zone ? `https://${zone}` : null,
    templates: { custom: read('WEB4-ITEMS-REGISTRY/item-template.json')?.version ?? null, native: read('WEB4-ITEMS-REGISTRY/native-template.json')?.version ?? null },
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!cmd || cmd === 'status') {
    const id = cc.identity(ROOT)
    const shut = cc.closed(ROOT)
    console.log(`===CREATOR=== ${cc.isOn(ROOT) ? 'on' : 'off'} · ${cc.allowed(ROOT) ? 'allowed' : 'not yet allowed by the architect'} · node ${id.id} · waiting ${cc.waiting(ROOT).length} · closed by Fractera ${shut.length}`)
    for (const c of shut) console.log(`  ✓ ${c.component} · ${c.errorClass} — fixed in ${c.commit ?? '?'}${c.step ? ` (step ${c.step})` : ''}`)
  } else if (cmd === 'allow') {
    cc.allow(ROOT)
    console.log('===CREATOR_ALLOWED=== the architect allowed sending; the queue goes at the next trigger or `npm run creator -- send`')
  } else if (cmd === 'inbox') {
    // 878-2: Fractera's node only, on the owner's word — the mailbox keeps every accepted report until the creator's node pulls it
    const inbox = createRequire(import.meta.url)('../lib/node/creator-inbox.cjs')
    if (rest[0] === 'status') {
      console.log(`===CREATOR_INBOX=== ${inbox.config(ROOT) ? 'on' : 'off (both doors answer 404)'} · waiting for the creator ${inbox.waiting(ROOT).length} · this node is ${inbox.isCreatorKey(ROOT) ? '' : 'not '}the creator`)
    } else {
      const on = rest[0] !== 'off'
      inbox.setInbox(ROOT, on)
      console.log(on ? '===CREATOR_INBOX_ON=== /api/creator/report keeps signed reports in the mailbox (202 = «received»); /api/creator/inbox gives them only to the creator\'s signed requests' : '===CREATOR_INBOX_OFF=== both doors are inert (404)')
    }
  } else if (cmd === 'whoami') {
    const id = cc.identity(ROOT)
    console.log(`===CREATOR_WHOAMI=== ${id.id}\n${id.publicKey.trim()}`)
  } else if (cmd === 'on' || cmd === 'off') {
    cc.setOn(ROOT, cmd === 'on')
    console.log(`===CREATOR_${cmd.toUpperCase()}===`)
  } else if (cmd === 'report') {
    const r = cc.report(ROOT, { component: arg('component'), errorClass: arg('class'), summary: arg('summary'), timeline: arg('timeline'), expected: arg('expected'), got: arg('got'), why: arg('why'), result: arg('result'), fix: arg('fix'), element: arg('element'), by: 'main-agent' }, nodeFacts())
    // 877-3: a report the main agent queued itself waits for the person the same way (the window and the bot); an enriched one is already shown
    if (r.queued) await cc.toPerson(ROOT, r.queued)
    console.log(r.enriched ? `===CREATOR_ENRICHED=== ${r.fingerprint} — the waiting report now carries your words; the person decides in its window` : r.queued ? `===CREATOR_QUEUED=== ${r.fingerprint} — waits for the person's «Отправить» in the panel` : r.folded ? `===CREATOR_FOLDED=== ${r.folded} (×${r.count} today)` : r.off ? '===CREATOR_OFF=== the architect switched the channel off — nothing queued' : `===CREATOR_REFUSED=== ${r.refused}`)
    if (r.refused) process.exit(1)
  } else if (cmd === 'send') {
    const r = await cc.flush(ROOT)
    console.log(`===CREATOR_SEND=== sent ${r.sent} · refused ${r.refused} · still waiting ${r.waiting}`)
  } else if (cmd === 'show') {
    for (const f of cc.waiting(ROOT)) console.log(`── ${f}\n${cc.text(JSON.parse(readFileSync(join(ROOT, 'data', 'node', 'creator-reports', f), 'utf8')).report)}\n`)
  } else {
    console.log('===CREATOR_USAGE=== status | on | off | allow | report --component … --class … --summary … | show | send | inbox on|off|status | whoami')
    process.exit(1)
  }
}
