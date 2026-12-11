// Samples of the design artifact's pure rules (core step 950-5, `node --no-warnings scripts/artifact-design.test.mjs`): the body's shape
// is read and written back the same, the frame runs scripts only with the policy first in its document, and a sandbox that would hand
// the frame the page's origin is caught. The tool's types file is TypeScript; Node strips its types (22.18+).
import { designBody, designOf, fenceFor, FRAME_CSP, FRAME_SANDBOX, frameDoc, packageFiles, sandboxProblem } from '../_tools/artifact-design/types/artifact-design.ts'

let failures = 0
const check = (label, ok, got) => { if (!ok) failures++; console.log(`  ${ok ? '✓' : '✗'} ${label}${ok ? '' : ` — got ${JSON.stringify(got)?.slice(0, 300)}`}`) }

const HTML = '<!doctype html><html lang="ru"><head><title>Обложка</title></head><body><h1>Учебник</h1><code>```js</code></body></html>'
const TOKENS = { color: { primary: '#2563eb' }, font: { heading: 'Lora' } }
const body = designBody({
  rules: '# Обложка учебника\n\nСпокойный синий, крупный заголовок.',
  pictures: [{ words: 'Телефон', src: 'media:abcd1234ef' }, { words: 'Компьютер', src: 'media:ffff0000aa' }],
  tokens: TOKENS,
  html: HTML,
})
const d = designOf(body)
check('the html comes back as written (a ``` inside takes a longer fence)', d.html === HTML, d.html)
check('the tokens come back parsed', d.tokens?.color?.primary === '#2563eb' && d.tokens?.font?.heading === 'Lora', d.tokens)
check('the rules keep the text and both pictures, without the two blocks', d.rules.includes('Спокойный синий') && d.rules.includes('![Телефон](media:abcd1234ef)') && d.rules.includes('![Компьютер](media:ffff0000aa)') && !d.rules.includes('```') && !d.rules.includes('<h1>'), d.rules)
check('a fence is one backtick longer than the longest run inside', fenceFor('a ``` b') === '````' && fenceFor('plain') === '```', [fenceFor('a ``` b'), fenceFor('plain')])
const files = packageFiles(d)
check('the package: prototype.html, tokens.json, DESIGN.md', files.map((f) => f.name).join() === 'prototype.html,tokens.json,DESIGN.md' && JSON.parse(files[1].text).color.primary === '#2563eb', files.map((f) => f.name))

const plain = designOf('# Только правила\n\nБез прототипа.')
check('a body without blocks is its rules alone — no page, no tokens', plain.html === null && plain.tokens === null && plain.rules.startsWith('# Только правила'), plain)
const other = designOf('```json\n{"a":1}\n```\n\n```html\n<p>x</p>\n```')
check('negative: a json block not named «tokens» is not the tokens; the first html block is the page', other.tokens === null && other.html === '<p>x</p>', other)
const broken = designOf('```json tokens\n{not json\n```')
check('negative: tokens that are not JSON stay text and parse to null', broken.tokensText === '{not json' && broken.tokens === null, broken)

check('the frame runs scripts only', FRAME_SANDBOX === 'allow-scripts' && sandboxProblem(FRAME_SANDBOX) === null, FRAME_SANDBOX)
check('negative: a sandbox with allow-same-origin is caught', sandboxProblem('allow-scripts allow-same-origin')?.includes('allow-same-origin') === true, sandboxProblem('allow-scripts allow-same-origin'))
check('negative: top navigation and escaping popups are caught too', /allow-top-navigation.*allow-popups-to-escape-sandbox/.test(sandboxProblem('allow-scripts allow-top-navigation allow-popups-to-escape-sandbox') ?? ''), sandboxProblem('allow-scripts allow-top-navigation allow-popups-to-escape-sandbox'))
check('negative: a sandbox without scripts is named (the prototype would be dead)', /scripts would not run/.test(sandboxProblem('') ?? ''), sandboxProblem(''))
check('the policy closes every connection, form, frame and worker', ["connect-src 'none'", "form-action 'none'", "frame-src 'none'", "worker-src 'none'"].every((p) => FRAME_CSP.includes(p)), FRAME_CSP)
const doc = frameDoc(HTML)
check('the policy stands right after the doctype, before any script of the page', doc.startsWith('<!doctype html><meta http-equiv="Content-Security-Policy"') && doc.indexOf('Content-Security-Policy') < doc.indexOf('<head>'), doc.slice(0, 120))
const bare = frameDoc('<p>no doctype</p><script>1</script>')
check('a page without a doctype gets one and the policy first (standards mode)', bare.startsWith('<!doctype html><meta http-equiv="Content-Security-Policy"') && bare.indexOf('Content-Security-Policy') < bare.indexOf('<script>'), bare.slice(0, 120))

if (failures) { console.error(`===ARTIFACT_DESIGN_FAILED=== ${failures}`); process.exit(1) }
console.log('===ARTIFACT_DESIGN_OK=== the shape reads back, the frame is scripts only behind a closed policy')
