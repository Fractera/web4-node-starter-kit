// 870: the loader that keeps the core's build out of data/ changes real imports and NOTHING else. Run: npm run test:untraced-builtins
// The negatives are the point: a program kept in a string (run with `node -e` as an element's user) must stay byte for byte.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const { hideBuiltins } = require('./loader.cjs')
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const S = (f) => `"@/lib/build/untraced/${f}.cjs"`
let n = 0
const is = (name, got, want) => { assert.equal(got, want, name); n++ }

// every real form
is('named import', hideBuiltins(`import { join } from "node:path"`), `import { join } from ${S('path')}`)
is('default import, bare name', hideBuiltins(`import path from 'path'`), `import path from ${S('path')}`)
is('namespace import', hideBuiltins(`import * as fs from 'fs'`), `import * as fs from ${S('fs')}`)
is('fs/promises', hideBuiltins(`import { readFile } from "node:fs/promises"`), `import { readFile } from ${S('fs-promises')}`)
is('require', hideBuiltins(`const { spawn } = require('node:child_process')`, 'x.cjs'), `const { spawn } = require(${S('child-process')})`)
is('inline require', hideBuiltins(`x(require('fs').readFileSync(p))`, 'x.cjs'), `x(require(${S('fs')}).readFileSync(p))`)
is('dynamic import', hideBuiltins(`const p = await import("node:path")`), `const p = await import(${S('path')})`)
is('two in one file, positions kept', hideBuiltins(`import a from "fs"; const t = "я"; import b from "path"`), `import a from ${S('fs')}; const t = "я"; import b from ${S('path')}`)

// what must never change
const same = (name, text, file) => is(name, hideBuiltins(text, file), text)
same('a program in a string', `const code = "const fs=require('fs'),p=require('path');" + 'x'`, 'x.cjs')
same('a program in a template', 'const code = `import fs from "node:fs"; require("path")`')
same('a comment', `// require('fs') and import x from "node:path"\n/* require('path') */`)
same('a regular expression', `const r = /require\\('fs'\\)/`)
same('a type-only import', `import type { Stats } from "node:fs"`)
same('another module', `import os from "node:os"; import x from "./path"; const y = require('fs-extra')`)
same('a require the file made itself', `import { createRequire } from "node:module"\nconst require = createRequire(import.meta.url)\nconst fs = require('fs')`, 'x.mjs')

// the core's own code: the rule stands, every real import is hidden, every string literal of every file is untouched
const config = readFileSync(join(ROOT, 'next.config.ts'), 'utf8')
assert.ok(config.includes('loaders: ["./lib/build/untraced/loader.cjs"]'), 'next.config.ts lost the rule of 870'); n++
const files = execFileSync('git', ['-C', ROOT, 'ls-files', '-z', '--', 'app', 'lib', 'components', 'sections', '_tools', 'config', 'proxy.ts', 'instrumentation.ts'], { encoding: 'utf8', maxBuffer: 1 << 26, windowsHide: true })
  .split('\0').filter((f) => /\.(ts|tsx|mjs|cjs|js)$/.test(f) && !/\.test\.|\.d\.ts$|^lib\/build\/untraced\//.test(f))
const strings = (text, file) => {
  const tree = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, /x$/.test(file) ? ts.ScriptKind.TSX : /\.ts$/.test(file) ? ts.ScriptKind.TS : ts.ScriptKind.JSX)
  const out = []
  const visit = (x) => {
    const p = x.parent
    const importName = p && (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || (ts.isCallExpression(p) && p.arguments[0] === x && (p.expression.kind === ts.SyntaxKind.ImportKeyword || p.expression.getText(tree) === 'require')))
    if (ts.isStringLiteralLike(x) && !importName) out.push(x.text)
    ts.forEachChild(x, visit)
  }
  visit(tree)
  return out
}
let changed = 0
for (const f of files) {
  let text
  try { text = readFileSync(join(ROOT, f), 'utf8') } catch { continue }
  if (!/["'](?:node:)?(?:path|fs|fs\/promises|child_process)["']/.test(text)) continue
  const out = hideBuiltins(text, f)
  if (out !== text) changed++
  assert.deepEqual(strings(out, f), strings(text, f), `${f}: a string that is not an import changed`)
  assert.equal(hideBuiltins(out, f), out, `${f}: a second run changes the file again`)
}
assert.ok(changed > 100, `only ${changed} files changed — the loader sees almost nothing`); n++
console.log(`===UNTRACED_BUILTINS_OK=== ${n} samples; ${changed} files of the core: imports hidden, no other string touched`)
