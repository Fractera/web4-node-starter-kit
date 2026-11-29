// THE REGISTRY OF A NODE UPDATE: Fractera's pins meet this node's state (scripts/node-update.mjs, stage «registry»). Pure — tested by
// update-registry.test.mjs; the updater that runs is the TARGET's (the handoff), so a fix here works in the very update that brings it.
//
// FORK_KEYS come from the fork (what an element is and which version it stands on), everything else this node has wins.
// 🔒 THE SWITCH OF A KNOWN ELEMENT IS THIS NODE'S ALONE (868, 2026-11-29). «On» is the ABSENCE of `off` (element-power.cjs, setOn), so
// laying the node's fields over the fork's entry cannot say it. ✗ Paid on fractera.ai, at least twice by its agent's reports: the fork's
// registry carried Stripe's `off … byDefault` of 2026-11-15, and a core update turned the store's payments off; its agent turned them
// on by hand. The fork's switch counts only for an element this node does not know yet; its passport default is seeded by the installer.
'use strict'

const FORK_KEYS = new Set(['repo', 'version', 'note', 'provides', 'required', 'kind'])
const NODE_SWITCH = new Set(['off', 'powerChosenAt'])

const without = (entry, keys) => Object.fromEntries(Object.entries(entry).filter(([k]) => !keys.has(k)))

/**
 * @param {any} theirs the fork's registry @param {any} ours this node's, before the update (null — a fresh node: the fork's as it is)
 * @param {Iterable<string>} retiredIds native elements Fractera retired: they do not stay as the node's own
 */
function mergeRegistry(theirs, ours, retiredIds = []) {
  if (!ours) return theirs
  const mine = new Map((ours.services ?? []).map((s) => [s.id, s]))
  const services = (theirs.services ?? []).map((t) => {
    const o = mine.get(t.id)
    return o ? { ...without(t, NODE_SWITCH), ...without(o, FORK_KEYS) } : t
  })
  const known = new Set(services.map((s) => s.id))
  const retired = new Set(retiredIds)
  for (const o of ours.services ?? []) if (!known.has(o.id) && !retired.has(o.id)) services.push(o)
  // 804-4: a node not yet migrated keeps its old type until the migration 804-4 (stage 5½, right below) turns it into each born
  // element's own answer `app`; the fork's registry has no type since 804.
  const { _: comment, nodeType: _forkType, services: _s, ...rest } = theirs
  return { ...(comment === undefined ? {} : { _: comment }), ...(ours.nodeType ? { nodeType: ours.nodeType } : {}), ...rest, services }
}

module.exports = { mergeRegistry, FORK_KEYS, NODE_SWITCH }
