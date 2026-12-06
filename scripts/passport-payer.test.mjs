// Samples of the payer contract of a card (node step 920-1; Roma, Telegram 4172; Exa's terms 1.1, 4.2(e)): an integration of `process`
// declares who pays its provider (`payer`, `keys`, `fallback`), a door that pays names what it spends (`spends`, env NAMES only).
// lib/a2a/passport.mjs payerProblems() / deadPayers(), and through passportProblems() on a whole passport. Exit code 1 on any miss.
import { payerProblems, deadPayers, passportProblems } from '../lib/a2a/passport.mjs'

let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — ${String(JSON.stringify(got)).slice(0, 400)}`}`); if (!ok) failed++ }

const exa = { kind: 'integration', what: 'web search through Exa', service: 'exa.ai', env: 'EXA_API_KEY', docs: 'https://docs.exa.ai/reference/search', keys: 'https://dashboard.exa.ai/api-keys', payer: 'caller', fallback: 'refuse' }
const door = { skill: 'search', protocol: 'http', method: 'POST', path: '/api/search', key: 'node-key', input: {}, output: {}, errors: {}, callers: ['*'], spends: ['EXA_API_KEY'] }
const ext = (process, doors) => ({ visibility: 'node', process, doors })

// 1. the contract kept
check('caller pays, refuse by default: no problem', payerProblems(ext([exa], [door])).length === 0, payerProblems(ext([exa], [door])))
check('caller pays, the owner\'s key for a project caller: no problem', payerProblems(ext([{ ...exa, fallback: 'owner-for-project' }], [door])).length === 0)
check('fallback left out: no problem (refuse is the default)', payerProblems(ext([{ ...exa, fallback: undefined }], [door])).length === 0)
check('owner pays (project callers only): no problem', payerProblems(ext([{ ...exa, payer: 'owner', keys: undefined, fallback: undefined }], [door])).length === 0)
check('an integration of before 920 (no payer, no door spends it): no problem', payerProblems(ext([{ kind: 'integration', what: 'x', service: 'exa.ai', env: 'EXA_API_KEY' }], [{ ...door, spends: undefined }])).length === 0)
check('a card with no process at all: no problem', payerProblems({ visibility: 'node', doors: [{ ...door, spends: undefined }] }).length === 0)

// 2. refusals (negative controls)
const one = (x, re, name) => { const p = payerProblems(x); check(name, p.length === 1 && re.test(p[0]), p) }
one(ext([exa], [{ ...door, spends: ['OPENAI_API_KEY'] }]), /spends OPENAI_API_KEY, and no integration/, 'a door spends a name no integration declares')
one(ext([{ ...exa, payer: undefined, keys: undefined, fallback: undefined }], [door]), /whose integration declares no payer/, 'a door spends an integration with no payer')
one(ext([{ ...exa, keys: undefined }], [door]), /payer caller needs keys/, 'payer caller without the page where a key is got')
one(ext([{ ...exa, keys: 'http://dashboard.exa.ai' }], [door]), /payer caller needs keys/, 'keys that is not https')
one(ext([{ ...exa, payer: 'buyer' }], [door]), /payer is caller or owner/, 'an unknown payer')
one(ext([{ ...exa, fallback: 'always' }], [door]), /fallback is refuse or owner-for-project/, 'an unknown fallback')
one(ext([{ ...exa, payer: 'owner', keys: undefined, fallback: 'refuse' }], [door]), /fallback is only for payer caller/, 'a fallback beside payer owner')
one(ext([{ ...exa, env: undefined }], [{ ...door, spends: undefined }]), /payer needs env/, 'a payer with no env name')
one(ext([exa], [{ ...door, spends: ['sk-live-1234567890abcdef'] }]), /env NAMES .* never a key/, 'a key value in spends')
one(ext([exa], [{ ...door, spends: [] }]), /env NAMES/, 'an empty spends')
one(ext([{ ...exa, payer: undefined, keys: undefined }], [{ ...door, spends: undefined }]), /keys and fallback need payer/, 'fallback with no payer')

// 3. a promise nobody keeps is a warning
check('a payer no door spends → deadPayers names it', JSON.stringify(deadPayers(ext([exa], [{ ...door, spends: undefined }]))) === '["EXA_API_KEY"]')
check('a spent payer → deadPayers is empty', deadPayers(ext([exa], [door])).length === 0)

// 4. through the whole passport: the same verdict reaches the publish gate
const props = (process, doors) => ({
  summary: 'Web search', provides: ['search'],
  a2a: { card: {
    name: 'Web search', description: 'Web search', version: '1.0.0', defaultInputModes: ['application/json'], defaultOutputModes: ['application/json'],
    skills: [{ id: 'search', name: 'Search', description: 'Search the web. Not over A2A: an HTTP door', tags: ['http-door'] }],
    capabilities: { extensions: [{ uri: 'https://fractera.ai/a2a/ext/node/v1', required: false, params: ext(process, doors) }] },
  } },
})
const good = passportProblems(props([exa], [door]))
check('a whole passport with the contract kept: no problem, no payer warning', good.problems.length === 0 && !good.warnings.some((w) => /payer/.test(w)), good)
const bad = passportProblems(props([{ ...exa, keys: undefined }], [{ ...door, spends: ['OPENAI_API_KEY'] }]))
check('a whole passport that breaks it: both problems reach passportProblems', bad.problems.filter((p) => /keys|spends/.test(p)).length === 2, bad.problems)
const deadWarn = passportProblems(props([exa], [{ ...door, spends: undefined }]))
check('a whole passport with a dead payer: a warning, not a problem', deadWarn.problems.length === 0 && deadWarn.warnings.some((w) => /no door spends it: EXA_API_KEY/.test(w)), deadWarn)

console.log(failed ? `===PASSPORT_PAYER_FAILED=== ${failed}` : '===PASSPORT_PAYER_OK===')
process.exit(failed ? 1 : 0)
