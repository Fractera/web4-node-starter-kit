// 910-3: a custom element (root too) is never in the Web4 network — whatever an old passport says; a native one keeps its choice.
// The rule is two pure functions of `element-web4.cjs`; the real command refuses before it writes (`npm run web4 -- <custom> on`).
import { createRequire } from 'node:module'
const { effectiveVisibility, refusalOf } = createRequire(import.meta.url)('./element-web4.cjs')
let failures = 0
const check = (label, ok) => { if (!ok) failures++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`) }
check('an old custom passport with visibility network counts as node', effectiveVisibility({ elementType: 'custom', visibility: 'network' }) === 'node')
check('a passport without elementType (an old root) counts as node', effectiveVisibility({ visibility: 'network' }) === 'node')
check('negative: a native passport keeps network', effectiveVisibility({ elementType: 'native', visibility: 'network' }) === 'network')
check('negative: no passport — unknown', effectiveVisibility(null) === null)
check('putting a custom element into the network is refused, with the reason', /^custom-not-in-web4: .*910-3/.test(refusalOf({ elementType: 'custom' }, 'network') ?? ''))
check('negative: taking a custom element out of the network is allowed', refusalOf({ elementType: 'custom' }, 'node') === null)
check('negative: a native element may go into the network', refusalOf({ elementType: 'native' }, 'network') === null)
if (failures) { console.error(`===ELEMENT_WEB4_TEST_FAILED=== ${failures}`); process.exit(1) }
console.log('===ELEMENT_WEB4_TEST_OK===')
