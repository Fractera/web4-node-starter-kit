// Node step 939-2 (fractera.ai's report, 2026-12-09): the report to Fractera's developer is read and sent from the Pult — one act for the
// panel and the Pult, the card's window acts, the person hears of a report once, with the Pult's button.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const act = req(join(ROOT, 'lib', 'node', 'creator-report-act.cjs'))
const asks = req(join(ROOT, 'lib', 'node', 'person-asks.cjs'))
const page = req(join(ROOT, 'lib', 'node', 'tg-app', 'page.cjs'))
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.stack}`) } }
const tmp = mkdtempSync(join(tmpdir(), 'report-act-'))
const Q = join(tmp, 'data', 'node', 'creator-reports'); mkdirSync(Q, { recursive: true })
const put = (name) => { writeFileSync(join(Q, name), JSON.stringify({ report: { node: { id: 'n1' }, summary: 's', human: 'h' } })); return asks.add(tmp, { text: 'Ошибка для ядра Fractera: h', report: name }) }

await t('«Не отправлять» moves the report to dropped/ and closes its card; a second press finds nothing and still closes', async () => {
  const a = put('2026-0001-a.json')
  const r = await act.act(tmp, '2026-0001-a.json', 'drop', a.id)
  assert.deepEqual([r.status, r.body.dropped], [200, true])
  assert.ok(existsSync(join(Q, 'dropped', '2026-0001-a.json')))
  assert.equal(asks.open(tmp).some((x) => x.id === a.id), false)
  assert.equal((await act.act(tmp, '2026-0001-a.json', 'drop', null)).status, 404)
})
await t('«Отправить»: received → sent/ and closed; no answer → retry, the report and its card wait (negative: nothing moved)', async () => {
  const a = put('2026-0002-b.json')
  const silent = await act.act(tmp, '2026-0002-b.json', 'send', a.id, { sendOne: async () => ({ status: 0, to: null }) })
  assert.deepEqual([silent.status, silent.body.retry], [502, true])
  assert.ok(existsSync(join(Q, '2026-0002-b.json')) && asks.open(tmp).some((x) => x.id === a.id))
  const ok = await act.act(tmp, '2026-0002-b.json', 'send', a.id, { sendOne: async () => ({ status: 202, to: 'sent' }) })
  assert.deepEqual([ok.status, ok.body.sent], [200, true])
  assert.equal(asks.open(tmp).some((x) => x.id === a.id), false)
  assert.equal((await act.act(tmp, '2026-0002-b.json', 'nonsense', null)).status, 400)
})
await t('the Pult: a report card opens its window with the full text, «Отправить» and «Не отправлять» (negative: no «only on the computer»)', () => {
  const ru = page.html('ru')
  assert.ok(ru.includes("else if(k==='report'){box.appendChild(reportBox(a,msg))}"), 'the report window')
  assert.ok(ru.includes("call({action:'report',id:a.id,do:'read'})") && ru.includes("go('send',bt)") && ru.includes("go('drop',bt)"))
  assert.ok(!ru.includes("k==='report'){box.appendChild(el('div','body',k==='server'?W.rootOnly"), 'the old «computer only» body is gone')
  const w = req(join(ROOT, 'lib', 'node', 'tg-app', 'words.cjs'))
  for (const k of ['reportFull', 'reportSend', 'reportDrop', 'reportSent', 'reportDropped', 'reportClosed', 'reportRetry']) assert.ok(w.ru[k] && w.en[k], k)
  new Function(ru.slice(ru.lastIndexOf('<script>') + 8, ru.lastIndexOf('</script>')))
})
await t('the person hears of a report once — its card with «📲 Открыть»; the card\'s text is cut to 400 at a word, never refused', () => {
  const src = readFileSync(join(ROOT, 'lib', 'node', 'creator-channel.cjs'), 'utf8')
  assert.ok(src.includes("if (!put && env) await copyToArchitect(root, env, lang, { waiting: true })"), 'the plain copy only when no card')
  assert.ok(src.includes("const fit = (t) => (t.length <= 400 ? t"), 'cut to the card\'s limit')
  assert.ok(!src.includes('откройте его в пульте и нажмите «Отправить» или «Не отправлять».'), 'the self-contradicting words are gone')
})

rmSync(tmp, { recursive: true, force: true })
console.log(process.exitCode ? `===REPORT_ACT_FAILED=== ${passed} passed` : `===REPORT_ACT_OK=== ${passed} passed`)
