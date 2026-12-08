// TESTS OF THE INSTALL WINDOW'S DOORS (node step 934-E2; its nine languages — 934-E6). `npm run test:install-window`.
// A fake Bot API on loopback (FRACTERA_TG_API) and a bot folder of its own (FRACTERA_TG_DIR); pm2 of its own (PM2_HOME): nothing of this
// node is touched. Two planes: the doors' answers, and the files read back by the agent kit's own telegram.cjs (the reader that comes
// next). Negative controls: a foreign Origin, a path without the secret, a token Telegram refuses, a wrong mark, a group chat, the token
// looked for in every answer.
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'install-window-')))
const TG = join(tmp, 'data', 'services', 'build', 'channel', 'telegram')
const TOKEN = '7012345678:AAH0123456789abcdefghijklmnopqrstuv'
const BAD = '7012345678:AAHzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz'
let passed = 0
const t = async (name, fn) => { try { await fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

// the fake Bot API: getMe knows TOKEN only; getUpdates hands out the queued updates once
const calls = []
const SENT = (c) => c.method === 'sendMessage' // 639: остаётся — the window's own messages stay; the test reads them back from the fake Bot API
let queue = []
const api = createServer((req, res) => {
  let b = ''
  req.on('data', (c) => { b += c }).on('end', () => {
    const [, bot, method] = /^\/bot([^/]+)\/(\w+)$/.exec(req.url) ?? []
    const body = JSON.parse(b || '{}')
    calls.push({ method, body })
    let out = { ok: false, error_code: 401, description: 'Unauthorized' }
    if (bot === TOKEN && method === 'getMe') out = { ok: true, result: { id: 1, is_bot: true, first_name: 'Мой узел', username: 'my_node_bot' } }
    if (bot === TOKEN && method === 'getUpdates') { out = { ok: true, result: queue.filter((u) => u.update_id >= (body.offset ?? 0)) }; queue = [] }
    res.writeHead(bot === TOKEN ? 200 : 401, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(out))
  })
})
await new Promise((r) => api.listen(0, '127.0.0.1', r))
process.env.FRACTERA_TG_API = `http://127.0.0.1:${api.address().port}`
process.env.FRACTERA_TG_DIR = TG
process.env.PM2_HOME = join(tmp, 'pm2')
process.env.FRACTERA_WINDOW_STATE = join(tmp, 'install-window.json')
const win = await import('./install-window.mjs')
const { server, url } = await win.serve({ open: false })
const origin = new URL(url).origin
const post = (door, body, o = origin) => fetch(`${url}${door}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: o }, body: JSON.stringify(body) })
const leak = async (r) => { const text = await r.text(); assert.ok(!text.includes(TOKEN.split(':')[1]), 'the token is in an answer'); return JSON.parse(text) }

try {
  await t('934-E2 negative: a foreign Origin and a path without the secret are refused', async () => {
    assert.equal((await post('token', { text: TOKEN }, 'http://evil.example')).status, 403)
    assert.equal((await fetch(`${origin}/token`, { method: 'POST', headers: { Origin: origin } })).status, 404)
    assert.equal(existsSync(join(TG, '.token.node')), false)
  })

  await t('934-E2 negative: a token Telegram refuses is not kept', async () => {
    const r = await post('token', { text: BAD })
    assert.equal(r.status, 400)
    assert.equal((await leak(r)).error, 'token-rejected')
    assert.equal(existsSync(join(TG, '.token.node')), false)
  })

  await t('934-E2: BotFather\'s whole message → the token checked by getMe → the bot\'s files, secrets 0600, the token in no answer', async () => {
    const msg = `Done! Congratulations on your new bot. You will find it at t.me/my_node_bot. Use this token to access the HTTP API:${TOKEN}Keep your token secure`
    const r = await post('token', { text: msg })
    assert.equal(r.status, 200)
    const a = await leak(r)
    assert.equal(a.username, 'my_node_bot'); assert.equal(a.tail, TOKEN.slice(-4))
    for (const f of ['.env', '.token.node', 'access.json', 'activation.json']) assert.equal(statSync(join(TG, f)).mode & 0o777, 0o600, f)
    assert.match(readFileSync(join(TG, '.token.node'), 'utf8'), new RegExp(`^TELEGRAM_BOT_TOKEN=${TOKEN}$`, 'm'))
  })

  await t('934-E2: the page\'s state carries the bot\'s link with the one-time mark, never the token', async () => {
    const st = await leak(await fetch(`${url}state`))
    const mark = JSON.parse(readFileSync(join(TG, 'activation.json'), 'utf8')).nonce
    assert.equal(st.link, `https://t.me/my_node_bot?start=${mark}`)
    assert.equal(st.admitted, false)
  })

  await t('934-E2: only a private /start with the mark admits — a wrong mark and a group are not; language kept; the update confirmed', async () => {
    const mark = JSON.parse(readFileSync(join(TG, 'activation.json'), 'utf8')).nonce
    queue = [
      { update_id: 10, message: { chat: { id: 5, type: 'private' }, from: { id: 5, language_code: 'en' }, text: '/start wrong' } },
      { update_id: 11, message: { chat: { id: -9, type: 'group' }, from: { id: 6, language_code: 'en' }, text: `/start ${mark}` } },
      { update_id: 12, message: { chat: { id: 777, type: 'private' }, from: { id: 777, language_code: 'ru' }, text: `/start ${mark}` } },
    ]
    for (let i = 0; i < 50 && !existsSync(join(TG, 'person.json')); i++) await new Promise((r) => setTimeout(r, 100))
    assert.deepEqual(JSON.parse(readFileSync(join(TG, 'access.json'), 'utf8')).allowFrom, ['777'])
    assert.equal(JSON.parse(readFileSync(join(TG, 'person.json'), 'utf8')).lang, 'ru')
    assert.equal(existsSync(join(TG, 'activation.json')), false, 'the mark is used up')
    await new Promise((r) => setTimeout(r, 200))
    assert.ok(calls.some((c) => c.method === 'getUpdates' && c.body.offset === 13), 'the /start is confirmed for the next reader')
  })

  await t('934-E2: the agent kit — the next reader — sees the same bot and the same admitted person', async () => {
    const cwd = process.cwd()
    process.chdir(tmp) // the kit reads the node's root from the working folder at load
    const kit = createRequire(import.meta.url)(join(ROOT, 'app', '[lang]', '(architectLayer)', 'architect', 'kits', '_agent-kit', 'core', 'server', 'telegram.cjs'))
    process.chdir(cwd)
    assert.equal(kit.storedToken('build'), TOKEN)
    assert.equal(kit.connected('build'), true)
    assert.equal(kit.personLang('build'), 'ru')
  })

  await t('934-E2: after «Старт» the window\'s own talk — what the install does and «Начать установку»; only the admitted person\'s press confirms', async () => {
    // the window started this talk itself right after the admission above; the presses come now
    for (let i = 0; i < 50 && !calls.some(SENT); i++) await new Promise((r) => setTimeout(r, 100))
    const hello = calls.find(SENT)
    assert.equal(hello?.body.chat_id, '777')
    assert.match(hello.body.text, /агент установки[\s\S]*Начинаем\?/)
    assert.equal(hello.body.reply_markup.inline_keyboard[0][0].text, 'Начать установку')
    queue = [
      { update_id: 20, callback_query: { id: 'q1', from: { id: 5 }, data: 'install:go', message: { message_id: 1 } } },
      { update_id: 21, callback_query: { id: 'q2', from: { id: 777 }, data: 'install:go', message: { message_id: 1 } } },
    ]
    let st = {}
    for (let i = 0; i < 80 && !st.confirmed; i++) { await new Promise((r) => setTimeout(r, 100)); st = await (await fetch(`${url}state`)).json() }
    assert.ok(st.confirmed, 'the state says confirmed')
    const answered = calls.filter((c) => c.method === 'answerCallbackQuery').map((c) => c.body.callback_query_id)
    assert.deepEqual(answered, ['q2'], 'a stranger\'s press is not answered')
    assert.equal(st.agent, null, 'no install agent while Claude is not signed in on this test machine\'s home or the base is not in')
  })

  await t('934-E2 negative: in a rehearsal the same press only ends the rehearsal', async () => {
    calls.length = 0
    const talk = win.confirmTalk({ rehearsal: true })
    await new Promise((r) => setTimeout(r, 300))
    queue = [{ update_id: 30, callback_query: { id: 'q3', from: { id: 777 }, data: 'install:go', message: { message_id: 2 } } }]
    const r = await talk
    assert.equal(r.ok, true)
    assert.match(calls.filter(SENT).at(-1).body.text, /репетиция/)
  })
  // 934-E6 (Roma 4853): nine languages — the window by the browser's list, the bot and its menu by the person's Telegram language
  const NINE = ['ru', 'en', 'de', 'es', 'fr', 'it', 'pt', 'tr', 'zh']
  const WORDS = new Function(`${readFileSync(join(ROOT, 'scripts', 'install-window', 'words.js'), 'utf8')}\nreturn WORDS`)()
  const TALK = JSON.parse(readFileSync(join(ROOT, 'scripts', 'install-window', 'talk.json'), 'utf8'))

  await t('934-E6: the bot talks in the person\'s Telegram language — de German, zh-hans Chinese; ja gets English (negative)', async () => {
    let id = 40
    for (const [lang, hello, button, end] of [
      ['de', /Installationsagent[\s\S]*anfangen\?/, 'Installation starten', /Probelauf/],
      ['zh-hans', /安装智能体[\s\S]*开始吗/, '开始安装', /彩排/],
      ['ja', /install agent[\s\S]*Shall we start\?/, 'Start the install', /rehearsal/],
    ]) {
      writeFileSync(join(TG, 'person.json'), JSON.stringify({ lang, source: 'telegram' }))
      calls.length = 0
      const talk = win.confirmTalk({ rehearsal: true })
      for (let i = 0; i < 50 && !calls.some(SENT); i++) await new Promise((r) => setTimeout(r, 50))
      const first = calls.find(SENT)
      assert.match(first?.body.text ?? '', hello, lang)
      assert.equal(first.body.reply_markup.inline_keyboard[0][0].text, button, lang)
      queue = [{ update_id: id++, callback_query: { id: `q-${lang}`, from: { id: 777 }, data: 'install:go', message: { message_id: 3 } } }]
      assert.equal((await talk).ok, true)
      assert.match(calls.filter(SENT).at(-1).body.text, end, lang)
    }
  })

  await t('934-E6: the window\'s words — nine languages with every key of en, no HTML characters, each names its bot\'s button; the page loads words.js from the door', async () => {
    const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`])).sort().join()
    assert.deepEqual(Object.keys(WORDS), NINE)
    for (const l of NINE) {
      assert.equal(keys(WORDS[l]), keys(WORDS.en), `keys of ${l}`)
      const texts = Object.values(WORDS[l]).flatMap((v) => (typeof v === 'string' ? [v] : typeof v === 'object' ? Object.values(v) : [v('x')]))
      assert.ok(!texts.some((v) => /[<>&]/.test(v)), `HTML characters in ${l}`)
      assert.ok(WORDS[l].confirmText('b').includes(TALK[l].go), `the window of ${l} names the bot's button «${TALK[l].go}»`)
    }
    const page = readFileSync(join(ROOT, 'scripts', 'install-window', 'page.html'), 'utf8')
    assert.ok(page.indexOf('<script src="words.js"></script>') > 0 && page.indexOf('<script src="words.js"></script>') < page.indexOf('<script>\n'), 'words.js loads before the page script')
    assert.ok(!page.includes('const WORDS'), 'no second copy of the words in the page')
    const r = await fetch(`${url}words.js`)
    assert.equal(r.status, 200); assert.match(r.headers.get('content-type'), /javascript/)
    assert.equal(await r.text(), readFileSync(join(ROOT, 'scripts', 'install-window', 'words.js'), 'utf8'))
    assert.equal((await fetch(`${origin}/words.js`)).status, 404, 'not without the secret (negative)')
  })

  await t('934-E6: the bot\'s menu in nine languages — pt-br Portuguese, ja English (negative); every line ≤ 256, the list passes its check', async () => {
    const cmds = createRequire(import.meta.url)(join(ROOT, 'lib', 'agent-kit', 'commands.cjs'))
    const list = cmds.safeLoad()
    assert.deepEqual(cmds.check(list), [])
    for (const c of list) for (const l of NINE) assert.ok(c.what[l] && c.what[l].length <= 256, `${c.id}.${l}`)
    assert.match(cmds.menu('pt-br')[0].description, /^Lembre/)
    assert.equal(cmds.menu('ja')[0].description, list[0].what.en)
    assert.match(cmds.humanList('tr'), /^Düğümün komutları/)
  })
} finally {
  server.close(); api.close()
  rmSync(tmp, { recursive: true, force: true })
}
console.log(process.exitCode ? `===INSTALL_WINDOW_FAILED=== ${passed} passed` : `===INSTALL_WINDOW_OK=== ${passed} passed`)
process.exit()
