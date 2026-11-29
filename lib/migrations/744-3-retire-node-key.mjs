// 744-3, D45 — the persistent server key of 738 (`data/node/server/id_ed25519` and its `.pub`) is deleted: access to a server is a visit
// for a day since 744-3, held by the server, and no key of it lives on the node's disk. A node that never launched a server has none.
import { retireNodeKey } from '../hosting/node-key.mjs'

export const id = '744-3-retire-node-key'
export const why = 'the persistent server key (data/node/server/id_ed25519, .pub) is deleted — access is a one-day visit since 744-3'
export const wraps = ['retireNodeKey']
// 873-2: why the version before still runs on the node's data after this migration (an update that returns the node never returns data)
export const keeps = 'a removal, kept as history (D45, 2026-11-14): a version before 744-3 that came back would find no persistent server key and would need a new visit to its server; every node runs past 744 since that day'

export function run(root) {
  const gone = retireNodeKey(root)
  return { done: true, note: gone.length ? `deleted ${gone.join(', ')}` : 'no persistent key on this node' }
}
