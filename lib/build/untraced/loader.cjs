// THE CORE'S BUILD NEVER WALKS data/ (node step 870; fractera.ai, 2026-11-28: the server's update died on «reading dir
// data/services/<id>/keys — Permission denied»; the owner's rule for this class: «системно, а не файл за файлом»).
//
// Turbopack evaluates path.join, fs.* and spawn at build time to find files to trace: a path with an unknown part under data/services
// becomes a walk of EVERY element's data. An element behind the wall keeps private folders (0700, its own user) — the walk gets EACCES and
// the whole build dies. The folder is right and is never opened for the build; the core does not use the traces (no standalone output).
// ✗ Measured 2026-11-28 on a copy with a locked folder: `turbopackIgnore` on all 2336 path calls — still fails; `turbopack.resolveAlias` —
// still fails (Turbopack knows these modules by their written name). Hidden together, path + fs + fs/promises + child_process compile;
// without path or without child_process it fails again.
//
// So this loader (next.config.ts → turbopack.rules, server code of the core only) changes the NAME in an import of those four modules to
// a shim that takes the same module from Node at run time (process.getBuiltinModule): the code runs the same, the bundler sees nothing.
// 🛑 Only real imports, found by the TypeScript parser — never a text replacement: telegram.cjs and claude-account.cjs hold programs in
// STRINGS («const fs=require('fs');…», run with `node -e` as the element's user); a shim's name inside them breaks every walled element
// silently. A `require` the file made itself (createRequire) is Node's own and is left alone too. Type-only imports carry no code.
// Test: untraced-builtins.test.mjs (prebuild). Proof with a locked folder: npm run prove:build-wall — before every push to Fractera
// that adds server code.
const ts = require('typescript')

const SHIM = { path: 'path', fs: 'fs', 'fs/promises': 'fs-promises', child_process: 'child-process' }
const shimOf = (name) => {
  const file = SHIM[String(name).replace(/^node:/, '')]
  return file ? `@/lib/build/untraced/${file}.cjs` : null
}

/** The source with the four modules' names changed in its real imports; `file` gives the language (tsx, ts, js). */
function hideBuiltins(source, file = 'x.tsx') {
  const kind = /\.tsx$/.test(file) ? ts.ScriptKind.TSX : /\.ts$/.test(file) ? ts.ScriptKind.TS : ts.ScriptKind.JSX
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, false, kind)
  const found = []
  let ownRequire = false
  const take = (node) => {
    if (!node || !ts.isStringLiteralLike(node)) return null
    const to = shimOf(node.text)
    return to ? { start: node.getStart(tree), end: node.getEnd(), to } : null
  }
  const visit = (node) => {
    if (ts.isImportDeclaration(node)) {
      if (!node.importClause?.isTypeOnly) found.push(take(node.moduleSpecifier))
    } else if (ts.isExportDeclaration(node)) {
      if (!node.isTypeOnly) found.push(take(node.moduleSpecifier))
    } else if (ts.isCallExpression(node) && node.arguments.length === 1) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword) found.push(take(node.arguments[0]))
      else if (ts.isIdentifier(node.expression) && node.expression.text === 'require') {
        const hit = take(node.arguments[0])
        if (hit) found.push({ ...hit, required: true })
      }
    } else if ((ts.isVariableDeclaration(node) || ts.isParameter(node) || ts.isImportSpecifier(node)) && ts.isIdentifier(node.name) && node.name.text === 'require') {
      ownRequire = true
    }
    ts.forEachChild(node, visit)
  }
  visit(tree)
  const edits = found.filter((x) => x && !(ownRequire && x.required)).sort((a, b) => b.start - a.start)
  let out = source
  for (const { start, end, to } of edits) out = `${out.slice(0, start)}${JSON.stringify(to)}${out.slice(end)}`
  return out
}

module.exports = function untracedBuiltins(source) {
  if (typeof process.getBuiltinModule !== 'function') throw new Error('the core build needs Node 22.3+ (or 20.16+): process.getBuiltinModule is missing')
  return hideBuiltins(source, this.resourcePath)
}
module.exports.hideBuiltins = hideBuiltins
