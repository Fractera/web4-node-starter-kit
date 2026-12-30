'use strict'
// WHAT A MACHINE CHECKS WHEN CODE IS INSTALLED ON IT, AND HOW A FAILURE NAMES ITSELF (node step 1032, part 2).
// ✗ fractera.ai, 2026-12-28, the update to 1.3.48 (Roma, Telegram 5700: «Ошибка системная о будущем она будет проявляться и на других
// элементах»): the installer ran the new element's whole `prebuild`, its tests with it, on the person's server. One test knew the zone of the
// machine it was written on, another needed 303 seconds where its runner gave 240; the code was good. The build was repeated four times to the
// same end, the screen showed its last eight lines without the test's name, and the whole node went back.
//   · released code was proven where it was released: here run its generators and its checks, never its proofs (tests, self-tests);
//   · somebody's new code (a deploy of an element's own commits) is proven here, whole, the proofs too, as before;
//   · both go step by step: the failed step has a name, and nothing is built after it;
//   · what passes by itself (the network, a file another program holds, a killed worker, memory) is repeated once, that one step alone; a
//     failed check or a compile error never is.
// Pure: it reads text and answers. The programs are run by scripts/services-install.mjs and scripts/guards-short.mjs.
const { causeOf, wordsOf, noPath } = require('./build-failure.cjs')

/** What only a shell can read: such a line is npm's to run, whole. */
const SHELL = /[|;<>`$()"'\\*?~{}#!%&\n]/
const PROOF = [/\.(?:test|spec)\.[cm]?[jt]sx?$/, /(?:^|[\\/])test-[\w.-]+\.[cm]?js$/, /^--(?:test|self|spoil)$/]

/** Is this step a proof of the code (a test, a guard's test of itself) and not a check or a generator? */
function isProof(text) {
  const [program, ...words] = String(text).trim().split(/\s+/)
  if (program === 'npm') return /^(?:t|tst|test)$/.test(words[0] ?? '') || (/^run(?:-script)?$/.test(words[0] ?? '') && /(?:^|:)test(?:$|[:-])/.test(words[1] ?? ''))
  return words.some((w) => PROOF.some((re) => re.test(w)))
}

/**
 * A script line of package.json → its steps, or null when only npm may run it. A program of the element's own packages goes through npx
 * (behind a server's wall the PATH is not ours to set); `hasBin(name)` says whether the folder has it.
 * @returns {{ text: string, cmd: string, args: string[], proof: boolean }[] | null}
 */
function stepsOf(line, { hasBin = () => false } = {}) {
  const whole = String(line ?? '').trim()
  if (!whole) return []
  if (SHELL.test(whole.replace(/&&/g, ' '))) return null
  const out = []
  for (const text of whole.split('&&').map((s) => s.trim())) {
    const [program, ...args] = text.split(/\s+/)
    if (!program || program.includes('=')) return null
    if (['node', 'npm', 'npx'].includes(program)) out.push({ text, cmd: program, args, proof: isProof(text) })
    else if (hasBin(program)) out.push({ text, cmd: 'npx', args: ['--no-install', program, ...args], proof: isProof(text) })
    else return null
  }
  return out
}

/**
 * A template whose checks are ONE script (the native starter of the new tree, core step 1038) says itself how a released version is checked:
 * the script knows which of its checks are proofs, the line of package.json does not show them.
 */
const RELEASED = 'prebuild:released'

/**
 * How a folder is checked before its build. `apart` — step by step, then the build alone; not `apart` — npm runs the whole line itself.
 * `own` — the element's own line for released code: its proofs are left out by its script, so nobody counts them here.
 */
function planOf(scripts, { proven = false, hasBin } = {}) {
  const own = proven && scripts?.prebuild ? scripts[RELEASED] : null
  const all = stepsOf(own ?? scripts?.prebuild, { hasBin })
  if (!all) return { apart: false, steps: [], left: 0 }
  const steps = proven ? all.filter((s) => !s.proof) : all
  return { apart: true, steps, left: all.length - steps.length, ...(own ? { own: true } : {}) }
}

/** Why a repeat may help, in words. */
const WHY = { network: 'оборвалась сеть', held: 'файл держит другая программа', killed: 'процесс сборки прервала система', memory: 'не хватило памяти' }

/** Does this failure pass by itself? Its reason, or null. The network and a held file inside a proof are the proof's own play. */
function passingIn(out, { proof = false } = {}) {
  const text = String(out ?? '')
  const c = causeOf(text)
  if (c.kind === 'memory') return 'memory'
  if (/\bSIGKILL\b|\bKilled: 9\b/.test(text)) return 'killed'
  if (proof) return null
  if (/\bEBUSY\b|\bEPERM\b/.test(text)) return 'held'
  return c.kind === 'network' ? 'network' : null
}

/** «node lib/a.test.mjs 1/5» → «lib/a.test.mjs 1/5»: a person looks for the file, not for the program. */
const nameOf = (step) => String(step ?? '').replace(/^node\s+(?:--\S+\s+)*/, '').slice(0, 160)

/** A step that is one script of many checks prints the failed one whole under its own line «✗ <file>»: that check is the step, and its words the words. */
const ONE_SCRIPT = /(?:^|\s)scripts\/prebuild\.mjs(?:\s|$)/
const FILE = String.raw`(?:--\S+ )*[\w./[\]()-]+\.mjs(?: [^\n]*)?`
const INNER = new RegExp(`(?:^|\\n)✗ (${FILE})\\n([\\s\\S]*?)(?=\\n+✗ ${FILE}\\n|\\n+===PREBUILD_FAILED===|$)`)
function innerOf(step, out) {
  const m = ONE_SCRIPT.test(step ?? '') ? INNER.exec(String(out ?? '').replace(/\r\n/g, '\n')) : null
  return m ? { step: `node ${m[1]}`, out: m[2], proof: isProof(`node ${m[1]}`) } : null
}

/** A failed step in words. `kind` and `passing` as in build-failure.cjs; `detail` — its name and its first words of failure. */
function failureOf(failed) {
  const { step, out, proof = false } = innerOf(failed.step, failed.out) ?? failed
  const c = causeOf(out)
  const passing = passingIn(out, { proof })
  const named = /^(?:node|npx)\s/.test(step ?? '')
  const kind = passing === 'network' || passing === 'memory' ? passing : (named && ['unknown', 'network'].includes(c.kind)) ? 'guard' : c.kind === 'network' || c.kind === 'memory' ? 'unknown' : c.kind
  const words = kind === 'guard' ? wordsOf(out) : (c.detail || wordsOf(out))
  return { step: step ?? null, kind, passing: kind === 'network' || kind === 'memory', detail: [nameOf(step), words].filter(Boolean).join(' — ').slice(0, 300) }
}

/** The last line of a pass: every element that failed, at which step, where its whole output is. */
const lastLine = (failures) => failures.map((f) => `${f.id}: ${f.detail || f.step || ''}${f.log ? ` (${f.log})` : ''}`).join('; ')

/** An address without the key somebody put into it. */
const redact = (text) => String(text ?? '').replace(/(:\/\/)[^\s@/]+@/g, '$1…@')

module.exports = { stepsOf, isProof, planOf, passingIn, failureOf, lastLine, redact, nameOf, noPath, WHY }
