// Node step 781-7: the window guard — a person's act asked in a chat line is refused until the window exists in the same turn;
// a conscious deviation passes; ordinary answers pass. The first fixture is the main agent's real answer of 2026-11-18 ~10:30 UTC.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const g = createRequire(import.meta.url)(join(ROOT, 'lib', 'agent-kit', 'window-guard.cjs'))
let passed = 0
const t = (name, fn) => { try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { process.exitCode = 1; console.log(`  ✗ ${name}\n    ${e.message}`) } }

const MORNING = 'Выполни в этом окне сам:\n```\n! cd ~/web4-node-starter-kit && npm run serve:autostart\n```\nОна напечатает строку `sudo env PATH=... pm2 startup launchd ...` — её тоже выполни через `! `.'
const user = (text) => ({ type: 'user', message: { role: 'user', content: text } })
const said = (text) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text }] } })
const ran = (command) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'Bash', input: { command } }] } })
const result = () => ({ type: 'user', toolUseResult: {}, message: { role: 'user', content: [{ type: 'tool_result', content: 'ok' }] } })

t('the morning answer («! cd … && npm run serve:autostart», sudo) is caught: bang, sudo, terminal', () => {
  const acts = g.actsIn(MORNING)
  for (const k of ['bang', 'sudo', 'terminal']) assert.ok(acts.includes(k), `missing ${k}: ${acts}`)
})
t('without a window in the turn it is refused — negative control of the whole guard', () => {
  const turn = g.turnOf([user('отчёт внешнего агента'), ran('npm run serve:status'), result(), said(MORNING)])
  assert.equal(g.verdict(MORNING, turn).pass, false)
})
t('with npm run ask-person in the same turn it passes', () => {
  const turn = g.turnOf([user('отчёт'), ran('npm run ask-person -- "Включите автозапуск" --copy "npm run serve:autostart"'), result(), said(MORNING)])
  assert.deepEqual([g.verdict(MORNING, turn).pass, g.verdict(MORNING, turn).why], [true, 'window'])
})
t('a window put in an EARLIER turn does not count (the turn starts at the last prompt)', () => {
  const turn = g.turnOf([user('раньше'), ran('npm run ask-person -- "x"'), result(), said('ок'), user('теперь'), said(MORNING)])
  assert.equal(turn.asks, 0)
  assert.equal(g.verdict(MORNING, turn).pass, false)
})
t('ask-person list / drop / done is not a window', () => {
  const turn = g.turnOf([user('x'), ran('npm run ask-person -- list'), ran('npm run ask-person -- drop ab12cd34'), said(MORNING)])
  assert.equal(turn.asks, 0)
})
// 892-1 (✗ 2026-12-02: the OpenAI key form was put with `npm run openai-key` and the guard did not count it)
const KEY_ANSWER = 'Введите ключ OpenAI: форма уже пришла кнопкой «Ввести здесь, в Telegram».'
t('892-1 the OpenAI key form (npm run openai-key) is a window', () => {
  const turn = g.turnOf([user('хочу ввести ключ'), ran('npm run -s openai-key 2>&1 | tail -3'), result(), said(KEY_ANSWER)])
  assert.equal(turn.asks, 1)
  assert.deepEqual([g.verdict(KEY_ANSWER, turn).pass, g.verdict(KEY_ANSWER, turn).why], [true, 'window'])
})
t('892-1 negative: saving a key (openai-key sk-…) puts no window, and no form at all is refused', () => {
  assert.equal(g.turnOf([user('x'), ran('npm run openai-key -- sk-proj-abc123 --chat 1 --message 2'), said(KEY_ANSWER)]).asks, 0)
  assert.equal(g.verdict(KEY_ANSWER, g.turnOf([user('x'), said(KEY_ANSWER)])).pass, false)
})
t('a conscious deviation «⟦без окна: …⟧» passes and carries its reason', () => {
  const text = `${MORNING}\n⟦без окна: панель недоступна, ядро лежит, окно некуда поставить⟧`
  const v = g.verdict(text, g.turnOf([user('x'), said(text)]))
  assert.deepEqual([v.pass, v.why], [true, 'deviation'])
  assert.match(v.deviation, /ядро лежит/)
})
t('a deviation without a reason (shorter than 8 characters) does not pass', () => {
  const text = `${MORNING}\n⟦без окна: нет⟧`
  assert.equal(g.verdict(text, g.turnOf([user('x'), said(text)])).pass, false)
})
t('asking for a key, a token, a password in words is caught (ru and en)', () => {
  for (const s of ['Пришли мне ключ OpenAI сюда', 'Введите пароль от сервера', 'Скопируй токен бота и вставь его', 'Please paste your API key here', 'Send me the bot token']) {
    assert.ok(g.actsIn(s).includes('secret'), s)
  }
})
t('/mcp for the terminal is caught; an address that ends in /mcp is not', () => {
  assert.ok(g.actsIn('В терминале введи /mcp и переподключи telegram').includes('slash'))
  assert.deepEqual(g.actsIn('Сервер отвечает на https://example.com/mcp'), [])
})
t('ordinary answers pass: a command named as the node\'s own, sudo mentioned in words, «!» in a sentence', () => {
  for (const s of [
    'Я запустил `npm run serve:status`: ядро отвечает 200.',
    'Команда только печатает строку с sudo, её никто не выполнил.',
    'Готово! Бот снова слушает.',
    'Узел вводит ключ сам, тебе ничего делать не нужно.',
    'Пароль вводит член семьи при включении Mac — это FileVault.',
  ]) assert.deepEqual(g.actsIn(s), [], s)
})
t('the turn reads only the assistant\'s text, never a tool\'s input or a thinking part', () => {
  const turn = g.turnOf([user('x'), { type: 'assistant', message: { content: [{ type: 'thinking', thinking: '! npm run x' }, { type: 'tool_use', name: 'Write', input: { content: '! sudo rm' } }] } }, said('Готово.')])
  assert.deepEqual(turn.texts, ['Готово.'])
  assert.equal(g.verdict(turn.texts.join('\n'), turn).pass, true)
})
t('a node line in the prompt opens a new turn too; a meta line does not', () => {
  const turn = g.turnOf([user('x'), ran('npm run ask-person -- "a"'), { type: 'user', isMeta: true, message: { content: 'meta' } }, said(MORNING)])
  assert.equal(turn.asks, 1)
})
t('a placeholder or a too short reason is not a deviation («: причина», «<why>») — replay of 2026-11-18', () => {
  assert.equal(g.deviationIn('строка «⟦без окна: причина⟧» записывается'), null)
  assert.equal(g.deviationIn('⟦без окна: <why>⟧'), null)
  assert.equal(g.deviationIn('«⟦без окна: …⟧»'), null)
})
t('two code spans side by side are not one command («`sudo`, `/mcp`» names, it does not ask)', () => {
  assert.ok(!g.actsIn('Ответ с `!`-командой, `sudo`, `/mcp` не проходит').includes('sudo'))
  assert.ok(g.actsIn('выполни `sudo launchctl load x`').includes('sudo'))
})
t('the refusal names the way (ask-person, --copy, the deviation line)', () => {
  const r = g.refusal(['bang', 'sudo'], 'answer')
  for (const s of ['npm run ask-person', '--copy', '⟦без окна:']) assert.ok(r.includes(s), s)
})

// 892-2: the hook as an ELEMENT's session runs it — by the core's path, `cwd` = the element's own folder (no guard there), its id named.
{
  const { mkdtempSync, writeFileSync, readFileSync: rf, mkdirSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join: j } = await import('node:path')
  const { spawnSync } = await import('node:child_process')
  const hook = j(import.meta.dirname, '..', '.claude', 'hooks', 'window-guard.mjs')
  const el = mkdtempSync(j(tmpdir(), 'wg-element-'))
  const logDir = j(el, 'log'); mkdirSync(logDir)
  const runStop = (entries) => {
    const tr = j(el, `t${Math.random().toString(36).slice(2)}.jsonl`)
    writeFileSync(tr, entries.map((e) => JSON.stringify(e)).join('\n') + '\n')
    return spawnSync(process.execPath, [hook, 'stop', 'dqtfc'], { cwd: el, input: JSON.stringify({ cwd: el, transcript_path: tr, session_id: 'test' }), encoding: 'utf8', env: { ...process.env, WINDOW_GUARD_LOG_DIR: logDir, WINDOW_GUARD_ASKS_ROOT: el } })
  }
  const ASK = 'Пришлите мне ключ Exa сюда в чат, я его сохраню.'
  t('892-2 an element session: a key asked in the chat with no window is refused (exit 2), the journal names the element', () => {
    const r = runStop([user('подключи поиск'), said(ASK)])
    assert.equal(r.status, 2, r.stderr)
    assert.match(rf(j(logDir, 'window-guard.jsonl'), 'utf8'), /"agent":"dqtfc".*"refused"|"event":"refused".*"agent":"dqtfc"/)
  })
  t('892-2 an element session: the same answer after its own `npm run ask-person … --secret` passes (exit 0)', () => {
    const r = runStop([user('подключи поиск'), ran('npm run ask-person -- "Ключ Exa для поиска" --secret EXA_API_KEY --where https://dashboard.exa.ai/api-keys'), result(), said(ASK)])
    assert.equal(r.status, 0, r.stderr)
  })
  const m = (await import('node:module')).createRequire(import.meta.url)('../lib/agent-kit/modes.cjs')
  t('892-2 the bridge gives an element session the guard (start, stop, the Telegram reply); the main agent keeps its own', () => {
    const h = m.windowGuardHooks('dqtfc')
    assert.ok(h && /window-guard\.mjs stop dqtfc$/.test(h.Stop[0].hooks[0].command) && h.PreToolUse[0].matcher === 'mcp__plugin_telegram_telegram__reply' && /start dqtfc$/.test(h.SessionStart[0].hooks[0].command))
    assert.equal(m.windowGuardHooks('build'), null)
  })
}
// 892-5 (✗ 2026-12-02 12:14: dqtfc explained its own open Exa window and was refused): a window of this agent that still waits covers its kind
const SAFE = 'Почему это безопасно: ключ идёт прямо в узел. Окно с полем для EXA_API_KEY уже ждёт вас внизу пульта, введите ключ там.'
const ASKS = [
  { id: 'a1', by: 'dqtfc', secret: { kind: 'env', name: 'EXA_API_KEY' } },
  { id: 'a2', by: 'build', copy: 'npm run serve:autostart' },
  { id: 'a3', by: 'dqtfc', secret: { kind: 'env', name: 'OLD' }, doneAt: '2026-12-01T00:00:00Z' },
]
t('892-5 its own secret window still open → the explanation passes («waiting»)', () => {
  assert.ok(g.actsIn(SAFE).includes('secret'), `not a secret act: ${g.actsIn(SAFE)}`)
  const w = g.waitingOf(ASKS, 'dqtfc')
  assert.deepEqual(w, { secret: 1, command: 0 })
  assert.deepEqual([g.verdict(SAFE, g.turnOf([user('почему безопасно?'), said(SAFE)]), w).why], ['waiting'])
})
t('892-5 negative: another agent\'s window, a closed one, or a window of another kind does not cover it', () => {
  const turn = g.turnOf([user('почему безопасно?'), said(SAFE)])
  assert.equal(g.verdict(SAFE, turn, g.waitingOf(ASKS, 'k9u76')).pass, false)
  assert.equal(g.verdict(SAFE, turn, g.waitingOf([ASKS[2]], 'dqtfc')).pass, false)
  assert.equal(g.verdict(SAFE, turn, g.waitingOf(ASKS, 'build')).pass, false) // build has a command window, not a secret one
  assert.equal(g.verdict(MORNING, g.turnOf([user('x'), said(MORNING)]), g.waitingOf(ASKS, 'dqtfc')).pass, false) // a secret window never covers «!»/sudo
  assert.equal(g.verdict(SAFE, turn).pass, false) // no waiting known — as before
})

// 962 (Roma 965/966/969, 2026-12-13): a turn from Telegram that answers only in the terminal is unseen on the phone. Claude Code writes the
// channel message as isMeta with origin.kind 'channel' — the real shape of the transcript line.
const tgMsg = (chat) => ({ type: 'user', isMeta: true, origin: { kind: 'channel', server: 'plugin:telegram:telegram' }, message: { role: 'user', content: `<channel source="plugin:telegram:telegram" chat_id="${chat}" message_id="965" user="r">\nКоротко ответь\n</channel>` } })
const replied = (chat) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'mcp__plugin_telegram_telegram__reply', input: { chat_id: chat, text: 'Да' } }] } })
t('962 a Telegram turn answered only in the terminal is unanswered', () => {
  const turn = g.turnOf([user('⟦node · context-reset⟧'), said('Продолжаю'), tgMsg('929'), ran('git grep x'), result(), said('Да, есть баннер')])
  assert.equal(turn.channel, '929')
  assert.equal(g.unanswered(turn), true)
})
t('962 negative: a Telegram reply, a terminal turn, another meta line', () => {
  assert.equal(g.unanswered(g.turnOf([tgMsg('929'), replied('929'), said('ok')])), false)
  assert.equal(g.unanswered(g.turnOf([tgMsg('929'), replied('929'), user('из терминала'), said('ok')])), false)
  assert.equal(g.unanswered(g.turnOf([user('из терминала'), said('ok'), { type: 'user', isMeta: true, message: { role: 'user', content: 'meta' } }])), false)
})

console.log(`window-guard: ${passed} passed${process.exitCode ? ', FAILED' : ''}`)
