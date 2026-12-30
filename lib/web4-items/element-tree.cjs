'use strict'
// WHICH TREE AN ELEMENT STANDS ON (core step 1038-7). Since the reference native starter of 30 December 2026 a native keeps everything of its
// own in ONE folder, `own/`: its tools, engines, instruction, skills, prototypes and the documents of its work; the rest of its files are the
// starter's, one to the byte. The natives of before (the basic ones stay so for long, Roma 6175) and every custom element keep the old
// places. Whoever in the core reads a file of an element asks HERE where it lies — a second list of the two places is where they drift apart.
const fs = require('node:fs')
const path = require('node:path')

const SIGN = path.join('own', 'tools', 'registry.json')
const OWN = { docs: path.join('own', 'development'), prototypes: path.join('own', 'prototypes'), design: path.join('own', 'DESIGN.md') }
const OLD = { docs: 'development-docs', prototypes: 'PROTOTYPES', design: 'DESIGN.md' }

/** Does this folder stand on the new tree of the natives? Its registry of tools is written by the starter's own script and is always there. */
const isOwnTree = (dir) => Boolean(dir) && fs.existsSync(path.join(/* turbopackIgnore: true */ dir, SIGN))

/** The place of a kind of files from the element's folder: `docs`, `prototypes`, `design`. */
const placeOf = (dir, what) => (isOwnTree(dir) ? OWN : OLD)[what]

/** The folder of the documents of an element's work: `<dir>/own/development` or `<dir>/development-docs`. */
const docsDir = (dir) => path.join(/* turbopackIgnore: true */ dir, placeOf(dir, 'docs'))

module.exports = { isOwnTree, placeOf, docsDir, SIGN }
