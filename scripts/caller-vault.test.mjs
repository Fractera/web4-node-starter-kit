// Samples of the window «on behalf of» (core step 920-4; Roma, Telegram 4172): an element gives a native its OWN key — only a name the
// native's card declares with payer caller, only into the asker's cell, mode 0640, the value nowhere else. lib/node/caller-vault.cjs,
// the `for` of lib/node/person-secrets.cjs describe(), the words of lib/node/person-asks.cjs. Exit code 1 on any miss.
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const require = createRequire(import.meta.url)
const vault = require('../lib/node/caller-vault.cjs')
const secrets = require('../lib/node/person-secrets.cjs')
const asks = require('../lib/node/person-asks.cjs')

let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — ${String(JSON.stringify(got)).slice(0, 400)}`}`); if (!ok) failed++ }
const ext = { process: [
  { kind: 'integration', what: 'web search', service: 'exa.ai', env: 'EXA_API_KEY', keys: 'https://dashboard.exa.ai/api-keys', payer: 'caller' },
  { kind: 'integration', what: 'owner pays', service: 'x.example', env: 'OWNER_PAID_KEY', payer: 'owner' },
] }
const root = mkdtempSync(join(tmpdir(), 'caller-vault-'))
const VALUE = 'exa-own-key-of-abc12-1234567890'
const read = (f) => { try { return readFileSync(f, 'utf8') } catch { return '' } }
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))

try {
  // 1. who may give which key
  check('1 a name the native declares with payer caller: allowed', vault.forRefusal({ ext, native: 'exa', asker: 'abc12', name: 'EXA_API_KEY' }) === null)
  const refused = (o, re, name) => { const why = vault.forRefusal(o); check(name, typeof why === 'string' && re.test(why), why) }
  refused({ ext, native: 'exa', asker: 'abc12', name: 'SERPER_API_KEY' }, /declares no integration SERPER_API_KEY paid by its caller/, '1 a name the card does not declare: refused')
  refused({ ext, native: 'exa', asker: 'abc12', name: 'OPENAI_API_KEY' }, /./, '1 the node\'s OpenAI key name is refused by the name rules first')
  refused({ ext, native: 'exa', asker: 'abc12', name: 'OWNER_PAID_KEY' }, /paid by its caller/, '1 a name the owner pays: refused (only payer caller goes into the vault)')
  refused({ ext, native: 'exa', asker: 'exa', name: 'EXA_API_KEY' }, /your own key file/, '1 the native itself: refused (its own key file)')
  refused({ ext, native: '../core', asker: 'abc12', name: 'EXA_API_KEY' }, /id of a native/, '1 a broken native id: refused')
  refused({ ext, native: 'exa', asker: 'build', name: 'EXA_API_KEY' }, /only an element/, '1 the core\'s main agent is no asker: refused')
  refused({ ext: null, native: 'exa', asker: 'abc12', name: 'EXA_API_KEY' }, /no card/, '1 a native with no readable card: refused')
  refused({ ext: { process: [{ kind: 'integration', env: 'SETTINGS_SECRET', payer: 'caller', keys: 'https://x' }] }, native: 'exa', asker: 'abc12', name: 'SETTINGS_SECRET' }, /./, '1 a node secret name is refused even if a card names it')

  // 2. the write: only the asker's cell, 0640, replaced in place, nothing elsewhere
  check('2 written', vault.writeCallerSecret(root, 'exa', 'abc12', 'EXA_API_KEY', VALUE) === true)
  const cell = vault.cellFile(root, 'exa', 'abc12')
  check('2 the cell is data/services/exa/callers/abc12/secrets.env', cell === join(root, 'data', 'services', 'exa', 'callers', 'abc12', 'secrets.env'))
  check('2 it holds the line', read(cell) === `EXA_API_KEY=${VALUE}\n`, read(cell))
  if (process.platform !== 'win32') { let m = -1; try { m = statSync(cell).mode & 0o777 } catch { /* no cell */ } check('2 mode 0640 (the native\'s user reads it through the ACL, «other» closed)', m === 0o640, m.toString(8)) }
  vault.writeCallerSecret(root, 'exa', 'abc12', 'OTHER_KEY_X', 'another-value-000000')
  vault.writeCallerSecret(root, 'exa', 'abc12', 'EXA_API_KEY', `${VALUE}-new`)
  const lines = read(cell).trim().split('\n')
  check('2 a second key keeps the first; a new value replaces the old in place', lines.length === 2 && lines.includes(`EXA_API_KEY=${VALUE}-new`) && lines.includes('OTHER_KEY_X=another-value-000000'), lines)
  vault.writeCallerSecret(root, 'exa', 'def34', 'EXA_API_KEY', 'def34-own-key-0000000000')
  check('2 another element\'s cell is its own; the first cell untouched', read(vault.cellFile(root, 'exa', 'def34')) === 'EXA_API_KEY=def34-own-key-0000000000\n' && read(cell).includes(`${VALUE}-new`))
  const files = walk(root).filter((f) => read(f).includes(VALUE))
  check('2 the value lies in the asker\'s cell and nowhere else', files.length === 1 && files[0] === cell, files)
  check('2 refusals write nothing: a broken asker, the native itself, a node secret name', vault.writeCallerSecret(root, 'exa', '../x', 'EXA_API_KEY', VALUE) === false && vault.writeCallerSecret(root, 'exa', 'exa', 'EXA_API_KEY', VALUE) === false && vault.writeCallerSecret(root, 'exa', 'abc12', 'SETTINGS_SECRET', VALUE) === false)

  // 3. the card's shape: describe keeps `for`, never a value
  const d = secrets.describe({ kind: 'env', name: 'EXA_API_KEY', where: 'https://dashboard.exa.ai/api-keys', for: 'exa' }, 'abc12')
  check('3 describe keeps for', d.kind === 'env' && d.for === 'exa' && d.name === 'EXA_API_KEY', d)
  let threw = ''
  try { secrets.describe({ kind: 'env', name: 'EXA_API_KEY', for: 'abc12' }, 'abc12') } catch (e) { threw = e.message }
  check('3 describe refuses for = the asker itself', /your own key file/.test(threw), threw)
  threw = ''
  try { secrets.describe({ kind: 'env', name: 'EXA_API_KEY', for: '../core' }, 'abc12') } catch (e) { threw = e.message }
  check('3 describe refuses a broken for', /id of a native/.test(threw), threw)
  check('3 a plain env secret is unchanged (no for)', !('for' in secrets.describe({ kind: 'env', name: 'EXA_API_KEY' }, 'abc12')))

  // 4. the request on disk and the asker's words
  const a = asks.add(root, { text: 'Введите свой ключ Exa для поиска', by: 'abc12', secret: { kind: 'env', name: 'EXA_API_KEY', for: 'exa' } })
  check('4 the request keeps the name and the native, never a value', a.secret.for === 'exa' && a.secret.name === 'EXA_API_KEY' && !JSON.stringify(a).includes(VALUE), a.secret)
  const words = asks.secretDoneText(a, { tail: '7890' })
  check('4 the asker hears: the vault of «exa», its own cell, nothing restarted — and no value', /vault of «exa», in your own cell/.test(words) && /nothing restarted/.test(words) && !words.includes(VALUE), words)
  const plain = asks.secretDoneText({ ...a, secret: { kind: 'env', name: 'EXA_API_KEY' } }, { tail: '7890', restarted: true })
  check('4 negative control: a plain key still says «your key file»', /your key file/.test(plain) && !/vault/.test(plain), plain)
  asks.drop(root, a.id)
} finally {
  rmSync(root, { recursive: true, force: true })
}

console.log(failed ? `===CALLER_VAULT_FAILED=== ${failed}` : '===CALLER_VAULT_OK===')
process.exit(failed ? 1 : 0)
