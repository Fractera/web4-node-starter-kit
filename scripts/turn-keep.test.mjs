// 911: the turn cleanup of rule 639 never deletes a reply that asks the person (Roma 2026-12-04, Telegram 3493: «те вещи когда ты
// обращаешься ко мне с вопросом … не должны исчезать из ленты»). No network: without a bot token nothing is deleted, the module only
// answers what it WOULD delete. Run: npm run test:turn-keep
import { createRequire } from 'node:module'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const req = createRequire(import.meta.url)
const p = req(join(dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'agent-kit', 'progress.cjs'))
let failed = 0
const check = (name, ok) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`); if (!ok) failed++ }

// the detector
check('a question in the last paragraph asks', p.asksPerson('Итог готов.\n\nМожно уйти на сборку?'))
check('a question mark only inside a link does not ask', !p.asksPerson('Карта: https://example.com/a?b=1'))
check('a question in an earlier paragraph only does not ask', !p.asksPerson('Почему так?\n\nПотому что правило 639.'))
check('an interim line does not ask', !p.asksPerson('Ищу, где живёт очистка…'))
check('a full-width question mark asks', p.asksPerson('可以吗？'))

// the turn: question, then an interim line, then the summary
const root = mkdtempSync(join(tmpdir(), 'turn-keep-'))
const ev = (id, text, files) => ({ tool_input: { chat_id: '42', text, ...(files ? { files } : {}) }, tool_response: `sent (id: ${id})` })
try {
  await p.onPrompt(root, 'probe')
  const g1 = await p.keepLastOfTurn(root, 'probe', '', ev(100, 'Карта готова.\n\nМожно уйти на сборку 1.3.20?'))
  const g2 = await p.keepLastOfTurn(root, 'probe', '', ev(101, 'Ищу…'))
  const g3 = await p.keepLastOfTurn(root, 'probe', '', ev(102, 'Готово: карта в файле.'))
  const gone = [...g1, ...g2, ...g3].map(([, id]) => id)
  check('the question (100) stays though later replies came', !gone.includes(100))
  check('the interim line (101) vanishes — negative control', gone.includes(101))
  check('the last reply (102) stays', !gone.includes(102))
} finally { rmSync(root, { recursive: true, force: true }) }

console.log(failed ? `===TURN_KEEP_FAILED=== ${failed}` : '===TURN_KEEP_OK===')
process.exit(failed ? 1 : 0)
