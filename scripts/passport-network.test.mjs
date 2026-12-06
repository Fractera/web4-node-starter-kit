// Samples of the a2a design flag (node step 920-11; Roma, Telegram 4202, «Да» 4208): passport `network: { a2a: true|false, why }` — is the
// element BUILT to serve outside agents through Lagrix. lib/a2a/passport.mjs networkProblems(), and through passportProblems() on a whole
// passport read by lib/web4-items/element-props.cjs. Exit code 1 on any miss.
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createRequire } from 'node:module'
import { networkProblems, passportProblems } from '../lib/a2a/passport.mjs'

const require = createRequire(import.meta.url)
const { readElementProps } = require('../lib/web4-items/element-props.cjs')
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — ${String(JSON.stringify(got)).slice(0, 400)}`}`); if (!ok) failed++ }
const exa = { a2a: false, why: "Exa's terms forbid reselling the search to third parties (exa.ai/terms 4.2(e))" }

// 1. kept
check('a native that declares no: clean', JSON.stringify(networkProblems(exa, 'native')) === '{"problems":[],"warnings":[]}', networkProblems(exa, 'native'))
check('a native built for a2a: clean', networkProblems({ a2a: true, why: 'priced capability cards for outside agents' }, 'native').problems.length === 0)
check('a custom element without it: silent (never in the network)', JSON.stringify(networkProblems(undefined, 'custom')) === '{"problems":[],"warnings":[]}')
const w = networkProblems(undefined, 'native')
check('a native without it: a warning, never a problem (born natives stay green)', w.problems.length === 0 && w.warnings.length === 1 && /network is not declared/.test(w.warnings[0]), w)

// 2. refused (negative controls)
const one = (x, type, re, name) => { const p = networkProblems(x, type).problems; check(name, p.length === 1 && re.test(p[0]), p) }
one('no', 'native', /must be an object/, 'a string instead of an object')
one({ a2a: 'no', why: 'x' }, 'native', /a2a must be true or false/, 'a2a that is not a boolean')
one({ a2a: false }, 'native', /why is required/, 'no why')
one({ a2a: false, why: 'x'.repeat(201) }, 'native', /at most 200/, 'a why longer than one line')
one({ a2a: true, why: 'I want to earn' }, 'custom', /never in the network/, 'a custom element that claims a2a')

// 3. through a whole passport on disk: the field reaches the guard (element-props passes it as written)
const dir = mkdtempSync(join(tmpdir(), 'net-'))
try {
  mkdirSync(join(dir, 'OWN-SERVICE-PROPS'))
  const card = { capabilities: { extensions: [{ uri: 'https://fractera.ai/a2a/ext/node/v1', params: { visibility: 'node', doors: [] } }] }, defaultInputModes: ['application/json'], defaultOutputModes: ['application/json'], skills: [{ id: 'search', name: 'Search', description: 'web search', tags: ['search'] }] }
  writeFileSync(join(dir, 'OWN-SERVICE-PROPS', 'A2A-CARD.json'), JSON.stringify(card))
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ version: '0.1.3' }))
  const put = (extra) => writeFileSync(join(dir, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), JSON.stringify({ id: 'exa1', name: 'Exa', shortDescription: 'web search', elementType: 'native', visibility: 'node', ...extra }))
  put({ network: exa })
  const good = passportProblems(readElementProps(dir))
  check('a passport with the flag: no network problem or warning', !good.problems.some((x) => /network/.test(x)) && !good.warnings.some((x) => /network/.test(x)), good)
  put({ network: { a2a: 'maybe', why: 'x' } })
  const bad = passportProblems(readElementProps(dir))
  check('a passport with a malformed flag: the guard sees it (negative control)', bad.problems.some((x) => /network\.a2a must be/.test(x)), bad)
  put({})
  const none = passportProblems(readElementProps(dir))
  check('a native passport without it: only the warning', !none.problems.some((x) => /network/.test(x)) && none.warnings.some((x) => /network is not declared/.test(x)), none)
} finally { rmSync(dir, { recursive: true, force: true }) }

console.log(failed ? `\n${failed} FAILED` : '\nall passed')
process.exit(failed ? 1 : 0)
