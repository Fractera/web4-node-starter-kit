'use strict'
// WHICH TREE AN ELEMENT STANDS ON (core step 1038-7). Since the reference native starter of 30 December 2026 a native keeps everything of its
// own in ONE folder, `own/`: its tools, engines, instruction, skills, prototypes and the documents of its work; the rest of its files are the
// starter's, one to the byte. The natives of before (the basic ones stay so for long, Roma 6175) and every custom element keep the old
// places. Whoever in the core reads or writes a file of an element asks HERE where it lies: a second list of the two places is where they
// drift apart.
const fs = require('node:fs')
const path = require('node:path')
const { itemDirAt } = require('./paths.cjs')

const SIGN = path.join('own', 'tools', 'registry.json')
const OLD_DOCS = 'development-docs', OWN_DOCS = 'own/development'

/** Does this folder stand on the new tree of the natives? Its registry of tools is written by the starter's own script and is always there. */
const isOwnTree = (dir) => Boolean(dir) && fs.existsSync(path.join(/* turbopackIgnore: true */ dir, SIGN))

/** The same question about a commit or a tag in a clone: `git(args)` runs git there and answers null when git refuses. */
const isOwnTreeAt = (git, rev) => git(['cat-file', '-e', `${rev}:${SIGN.split(path.sep).join('/')}`]) !== null

/**
 * The version of a template an element of this folder takes (core step 1038-10). The pin names the newest one, and `tree: "own"` says it stands on
 * the new tree; `before` is the last version of the old line. An element never goes from one tree to the other by an ordinary update: a merge
 * of the two would leave neither. None for it: null.
 * @param {{ version: string, tree?: string, before?: string } | null} pin @param {string} dir
 */
function versionFor(pin, dir) {
  if (!pin?.version) return null
  if ((pin.tree === 'own') === isOwnTree(dir)) return pin.version
  return pin.tree === 'own' ? pin.before ?? null : null
}

/** The folder of the documents of an element's work, as its own files and git name it: `own/development` or `development-docs`. */
const docsOf = (dir) => (isOwnTree(dir) ? OWN_DOCS : OLD_DOCS)
/** The same folder on the disk. */
const docsDir = (dir) => path.join(/* turbopackIgnore: true */ dir, ...docsOf(dir).split('/'))

/** A file of an element by its name in the old tree → its name in the tree this element stands on. A name with one place alone comes back as it is. */
const fileIn = (dir, file) => (file === OLD_DOCS || file.startsWith(`${OLD_DOCS}/`) ? docsOf(dir) + file.slice(OLD_DOCS.length) : file)

/** Where the design prototypes of an element lie: the living ones, the closed ones, and whether this element has such a place at all. */
function prototypesOf(dir) {
  if (isOwnTree(dir)) {
    const at = path.join(/* turbopackIgnore: true */ dir, 'own', 'prototypes')
    return { supported: true, live: at, closed: path.join(at, '_archive') }
  }
  const at = path.join(/* turbopackIgnore: true */ dir, 'app', '[lang]', '(protectedLayer)', 'prototypes')
  return { supported: fs.existsSync(at), live: path.join(at, '_pages'), closed: path.join(at, '_archive') }
}

/** An element's folder by the registry of this node; none — null. */
function folderOf(root, id) {
  try {
    const file = path.join(/* turbopackIgnore: true */ root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json')
    const one = (JSON.parse(fs.readFileSync(file, 'utf8')).services ?? []).find((s) => s.id === id)
    return one ? itemDirAt(root, id, one.kind) : null
  } catch { return null }
}

/** The state record a fresh session of this agent goes on from, named from the agent's own folder. `build` is the main agent of the core. */
const recordOf = (root, id) => (id === 'build' ? 'development-docs/development-steps/current-steps.md' : `${docsOf(folderOf(root, id))}/current-step.md`)

module.exports = { isOwnTree, isOwnTreeAt, versionFor, docsOf, docsDir, fileIn, prototypesOf, folderOf, recordOf, SIGN }
