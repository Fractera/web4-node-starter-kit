// THE REGISTRY OF A NODE UPDATE: Fractera's pins meet this node's state (scripts/node-update.mjs, stage «registry»). Pure — tested by
// update-registry.test.mjs; the updater that runs is the TARGET's (the handoff), so a fix here works in the very update that brings it.
//
// FORK_KEYS come from the fork (what an element is and which version it stands on), everything else this node has wins.
// 🔒 THE SWITCH OF A KNOWN ELEMENT IS THIS NODE'S ALONE (868, 2026-11-29). «On» is the ABSENCE of `off` (element-power.cjs, setOn), so
// laying the node's fields over the fork's entry cannot say it. ✗ Paid on fractera.ai, at least twice by its agent's reports: the fork's
// registry carried Stripe's `off … byDefault` of 2026-11-15, and a core update turned the store's payments off; its agent turned them
// on by hand. The fork's switch counts only for an element this node does not know yet; its passport default is seeded by the installer.
// 🔒 WHAT A PERSON DELETED NEVER COMES BACK WITH AN UPDATE (1.3.46). ✗ Paid on fractera.ai, 2026-12-22 21:16: a deleted element came back
// into the registry on the port its successor had taken, and the guard «port-unique» stopped the update. On a free port the installer would
// have stopped on its missing folder, cloned it back from its GitHub repository, or born a deleted root site anew. Two rules hold it:
//   · `theirs` is the FORK's own registry (`git show <fork>:…`), never the file in the folder after the merge: where the fork did not touch
//     that file it is this node's own list of its last commit, with everything its person deleted since;
//   · an entry of the fork this node does not have is Fractera's news only when Fractera added it after this node's last update — it is not
//     in `base`, the fork's registry at that update (the merge base). Known there and absent here: the person deleted it (the root site is
//     a born element like any other), it stays deleted. A native (`kind: core`) is never deleted on a node, so it always comes; an
//     element born on somebody's node is never Fractera's to give.
'use strict'

const FORK_KEYS = new Set(['repo', 'version', 'note', 'provides', 'required', 'kind', 'keys'])
const NODE_SWITCH = new Set(['off', 'powerChosenAt'])

const without = (entry, keys) => Object.fromEntries(Object.entries(entry).filter(([k]) => !keys.has(k)))

/** An entry of the fork this node does not have: does it come with the update? `atBase` — the ids of the fork's registry at the last one. */
const isNews = (entry, atBase) => !entry.born && (entry.kind === 'core' || !atBase || !atBase.has(entry.id))

/**
 * @param {any} theirs the fork's registry @param {any} ours this node's, before the update (null — a fresh node: the fork's as it is)
 * @param {Iterable<string>} retiredIds native elements Fractera retired: they do not stay as the node's own
 * @param {any} base the fork's registry at this node's last update (null — not known: every entry of the fork is taken as new)
 * @param {Iterable<string>} owed 1032: who came with the last update and could not be installed — nobody deleted them, they are news again
 */
function mergeRegistry(theirs, ours, retiredIds = [], base = null, owed = []) {
  if (!ours) return theirs
  const mine = new Map((ours.services ?? []).map((s) => [s.id, s]))
  const atBase = base ? new Set((base.services ?? []).map((s) => s.id)) : null
  // 1030: a native that is new here comes with the port of Fractera's own node; taken here by an element of this person, it would stop the
  // update on the guard «port-unique». It comes without a number then, and the installer gives it a free one.
  const taken = new Set((ours.services ?? []).map((s) => s.port).filter(Number.isInteger))
  const late = new Set(owed)
  const services = (theirs.services ?? []).filter((t) => mine.has(t.id) || isNews(t, late.has(t.id) ? null : atBase)).map((t) => {
    const o = mine.get(t.id)
    return o ? { ...without(t, NODE_SWITCH), ...without(o, FORK_KEYS) } : taken.has(t.port) ? without(t, new Set(['port'])) : t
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
