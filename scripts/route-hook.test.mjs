#!/usr/bin/env node
// 993-5: THE ROUTER IN THE FACE, without a model, a bot or an element — every outside hand is a fake. What it proves:
//   · only one plain Telegram message of the person is routed (a photo, a voice, a typed prompt, a batch pass untouched);
//   · the switch is data: no router.json — the hook does nothing, and modes gives the face no hook;
//   · answer / ask / matter parts are carried out by code and the prompt is BLOCKED (the reply sent with the HQ's voice, each matter
//     handed by the element's own command `projects hand`, the exchange kept: diary rows + `chat.mjs save`, one line in router-live);
//   · anything else passes to the face with the router's reading: a new matter, a build, a router that failed, a hand that refused,
//     a bot that refused (and a matter already handed is named so the face never hands it twice);
//   · the router's start is bare (the lock of 3271).
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const require = createRequire(import.meta.url)
const hook = require('../lib/agent-kit/route-hook.cjs')
const routerRun = require('../lib/agent-kit/router-run.cjs')
const modes = require('../lib/agent-kit/modes.cjs')

let bad = 0
const ok = (cond, what) => { console.log(`${cond ? '✓' : '✗'} ${what}`); if (!cond) bad++ }
const msg = (text, extra = '') => `<channel source="plugin:telegram:telegram" chat_id="9296863226" message_id="501" user="roma" user_id="9296863226" ts="2026-12-20T18:40:00.000Z"${extra}>\n${text}\n</channel>`

// parse
ok(hook.parse(msg('Привет'))?.text === 'Привет', 'a plain message of the person is read')
ok(hook.parse(msg('(photo)', ' image_path="/x/a.jpg"')) === null, 'a photo passes untouched')
const VOICE = ' attachment_kind="voice" attachment_file_id="AwAC-1" attachment_size="21000" attachment_mime="audio/ogg"'
ok(JSON.stringify(hook.parse(msg('(voice message)', VOICE))?.voice) === '{"id":"AwAC-1","size":21000}' && hook.parse(msg('(voice message)', VOICE)).text === '', '1024: a voice note alone is read: its file, no words yet')
ok(hook.parse(msg('Послушай это', VOICE)) === null && hook.parse(msg('(voice message)', ' attachment_file_id="abc"')) === null && hook.parse(msg('(audio: song.mp3)', ' attachment_kind="audio" attachment_file_id="abc"')) === null, 'negative: a voice note with words beside it, a file of no kind, a song pass untouched')
ok(hook.parse('Build process: fix the menu') === null, 'a typed prompt of the node passes untouched')
ok(hook.parse(`${msg('one')}\n${msg('two')}`) === null, 'two messages at once pass untouched')

// planOf
const cands = [{ id: 'm1', title: 'Ремонт ящика', place: 'Дом' }]
ok(hook.planOf({ parts: [{ desk: 'answer', reply: 'Привет!' }] }, cands).act === 'code', 'an answer is code\'s')
ok(hook.planOf({ parts: [{ desk: 'answer', reply: 'Привет!' }, { desk: 'matter', matter: 'm1', text: 'Уголки куплены.', kind: 'talk' }] }, cands).act === 'code', 'a greeting with a found matter is code\'s')
ok(hook.planOf({ parts: [{ desk: 'matter', matter: 'zz', text: 'x' }] }, cands).act === 'pass', 'a matter id nobody found passes to the face')
ok(hook.planOf({ parts: [{ desk: 'new', title: 'Видео для Instagram' }] }, cands).act === 'pass', 'a new matter passes to the face')
ok(hook.planOf({ parts: [{ desk: 'answer', reply: 'Hi' }, { desk: 'build', text: 'a page' }] }, cands).act === 'pass', 'a greeting with a build passes whole to the face')
ok(hook.planOf(null, cands).act === 'pass', 'no decision passes to the face')
ok(/Видео для Instagram/.test(hook.readingOf({ parts: [{ desk: 'new', title: 'Видео для Instagram' }] })), 'the face gets the router\'s reading')
// 993-16 (Roma 3546): the desk «element» passes to the face with the way — an item of «Разработка элементов», a proposal, never a design
const elementReading = hook.readingOf({ parts: [{ desk: 'element', title: 'Еженедельный анализ конкурентов' }] })
ok(hook.planOf({ parts: [{ desk: 'element', title: 'Еженедельный анализ конкурентов' }] }, cands).act === 'pass', 'a hand of its own passes to the face')
ok(/Еженедельный анализ конкурентов/.test(elementReading) && /never design or build it/.test(elementReading) && /projects -- item/.test(elementReading) && /--recommend work/.test(elementReading), 'the face gets the way of desk element')
ok(!/never design or build it/.test(hook.readingOf({ parts: [{ desk: 'new', title: 'Один пост про кошечек' }] })), 'negative: a new matter gets no element way')

// 993-10 (Roma 3486, 3494): the listeners ride with the hand — a place of THIS message, whether a time was said, displeasure
const placed = hook.planOf({ parts: [{ desk: 'matter', matter: 'm1', text: 'Купил шуруповёрт.', kind: 'talk', place: '  строительный   магазин ' }], displeased: false }, cands)
ok(JSON.stringify(placed.hands[0].attrs) === '{"place":"строительный магазин","timed":false}', 'a place without a time rides with the hand')
ok(hook.planOf({ parts: [{ desk: 'matter', matter: 'm1', text: 'x', kind: 'talk', place: 'заправка', when: '2026-12-20' }] }, cands).hands[0].attrs.timed === true, 'a place with its time says the time was told')
ok(JSON.stringify(hook.planOf({ parts: [{ desk: 'matter', matter: 'm1', text: 'x', kind: 'talk' }], displeased: true }, cands).hands[0].attrs) === '{"displeased":true}', 'displeasure rides with the hand')
ok(hook.planOf({ parts: [{ desk: 'matter', matter: 'm1', text: 'x', kind: 'talk' }], displeased: false }, cands).hands[0].attrs === null, 'negative: nothing read — no attributes')
ok(hook.attrsArg(null).length === 0, 'negative: no attributes — no extra word in the hand')
const word = hook.attrsArg(placed.hands[0].attrs)
ok(word.length === 1 && word[0].startsWith('--attrs={'), 'the attributes are ONE word --attrs=<json>')
// what an older template does with it (its lib/projects/args.mjs plainOf, v0.3.318): a word that starts with «--» never joins the words
const oldPlainOf = (rest, flags = new Set(['--kind', '--chat', '--whole', '--msg'])) => rest.filter((a, i) => !a.startsWith('--') && !flags.has(rest[i - 1]))
ok(JSON.stringify(oldPlainOf(['m1', 'Купил шуруповёрт.', '--kind', 'talk', '--msg', '171', ...word])) === '["m1","Купил шуруповёрт."]', 'negative: an older template keeps the person\'s words untouched')
ok(JSON.stringify(oldPlainOf(['m1', 'Купил шуруповёрт.', '--place-ask', 'строительный магазин'])) !== '["m1","Купил шуруповёрт."]', 'negative control: a «--flag value» pair WOULD leak into an older template\'s words')

// the lock of 3271
ok(routerRun.bareOk(routerRun.argsOf('sonnet', 'medium')), 'the router\'s start is bare')
ok(!routerRun.bareOk(routerRun.argsOf('sonnet', 'medium').filter((a) => a !== '--disable-slash-commands')), 'negative control: a start with skills is refused')

// handle — a scratch node and element
const base = mkdtempSync(join(tmpdir(), 'route-hook-'))
const root = join(base, 'node')
const dir = join(base, 'element')
const episodes = join(base, 'episodes')
mkdirSync(join(root, 'data', 'services', 'el1'), { recursive: true })
mkdirSync(join(dir, 'scripts'), { recursive: true })
writeFileSync(join(dir, 'scripts', 'chat.mjs'), '// a stand-in')
const flag = (on) => writeFileSync(join(root, 'data', 'services', 'el1', 'router.json'), JSON.stringify({ on }))
const calls = []
const spawnOk = (cmd, args) => { calls.push(args); return { status: 0, stdout: '===PROJECTS_OK===\n' } }
const spawnHandFails = (cmd, args) => { calls.push(args); return args.includes('hand') ? { status: 2, stderr: 'no such file' } : { status: 0, stdout: '' } }
const sent = []
const sendOk = async (r, el, chat, text) => { sent.push({ chat, text }); return { ok: true, id: 777 } }
const sendFails = async () => ({ ok: false, why: 'bot blocked' })
const decision = (parts) => async () => ({ decision: { parts, sure: true }, first: { model: 'sonnet', start: 3400, tokens: { in: 2, cw: 600, cr: 2798, out: 120 }, ms: 5000, usd: 0.0044 }, top: null, unsure: false })
const match = async () => ({ verdict: { named: cands } })
// 1011-14: `quick: null` — the thinking router alone, the road of a message whose letter did not come; the quick one has its own part below
const io = (o) => ({ root, match, spawn: spawnOk, sendImpl: sendOk, episodes, memoryOn: () => true, quick: null, dropImpl: async (r, el, chat, id) => { dropped.push(id); return true }, ...o })
const dropped = []
const event = (text) => ({ prompt: msg(text), cwd: dir, session_id: 's1' })

try {
  ok(await hook.handle(event('Привет'), 'el1', io({ route: decision([{ desk: 'answer', reply: 'Привет!' }]) })) === null, 'no router.json — the hook does nothing')
  const alone = modes.routeHooks('el1')?.UserPromptSubmit[0].hooks[0]
  ok(alone?.args[0].endsWith('lib/agent-kit/clock-press.cjs') && alone.args[1] === 'el1', 'no router.json — the face gets the hand of the clock\'s key alone, never the router (modes)')
  flag(false)
  ok(await hook.handle(event('Привет'), 'el1', io({ route: decision([{ desk: 'answer', reply: 'Привет!' }]) })) === null, '{ on: false } — the hook does nothing')
  flag(true)

  calls.length = 0; sent.length = 0
  const a = await hook.handle(event('Привет'), 'el1', io({ route: decision([{ desk: 'answer', reply: 'Привет!' }]) }))
  ok(a?.decision === 'block' && sent.length === 1 && sent[0].text === 'Привет!', 'an answer: sent by code, the face\'s model blocked')
  // Roma, 2026-12-25, card 30b97cf1: «подобного рода диалоги не следует хранить в памяти»
  const diaryFile = join(episodes, `${new Date().toISOString().slice(0, 7)}.jsonl`), diaryRows = () => (existsSync(diaryFile) ? readFileSync(diaryFile, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : [])
  ok(!calls.some((c) => c.includes('save')) && diaryRows().length === 0, 'an ordinary word: no row in the chat store, none in the diary')
  const live = readFileSync(join(root, 'data', 'node', 'router-live', 'el1.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l))
  ok(live.at(-1).act === 'code' && !JSON.stringify(live.at(-1)).includes('Привет'), 'one line in router-live, without the words')
  ok(live.at(-1).calls[0].cr === 2798 && live.at(-1).calls[0].usd === 0.0044, '993-12: the line keeps each call\'s split and the CLI\'s own price')

  calls.length = 0; sent.length = 0
  const b = await hook.handle(event('Купил уголки'), 'el1', io({ route: decision([{ desk: 'matter', matter: 'm1', text: 'Уголки для ящика куплены.', kind: 'talk' }]) }))
  const handArgs = calls.find((c) => c.includes('hand'))
  ok(b?.decision === 'block' && handArgs && handArgs.includes('m1') && handArgs.includes('--kind') && handArgs.includes('--chat') && handArgs.includes('9296863226'), 'a matter part: handed by the element\'s own command, blocked')
  ok(diaryRows().map((r) => `${r.agent} ${r.who}: ${r.text}`).join() === 'el1 person: Купил уголки' && calls.filter((c) => c.includes('save')).length === 1, 'what belongs to a matter is kept: their words, never the router\'s own line')
  // 993-5-7 (Roma 3357): one line of talk with the HQ's voice — never the matter's card, which the secretary's answer would replace
  ok(sent.length === 1 && /Передал в дело «Ремонт ящика» — секретарь уже работает/.test(sent[0].text) && !calls.some((c) => c.includes('reply')), 'one handed matter: one line names it at once; negative: no card of the matter')

  calls.length = 0; sent.length = 0
  const two = await hook.handle(event('Купил уголки, и кран течёт'), 'el1', io({ match: async () => ({ verdict: { named: [...cands, { id: 'm2', title: 'Кран', place: 'Дом' }] } }), route: decision([{ desk: 'matter', matter: 'm1', text: 'Уголки куплены.', kind: 'talk' }, { desk: 'matter', matter: 'm2', text: 'Кран течёт.', kind: 'talk' }]) }))
  ok(two?.decision === 'block' && calls.filter((c) => c.includes('hand')).length === 2 && sent.length === 1 && /Передал в дела «Ремонт ящика», «Кран»/.test(sent[0].text) && !calls.some((c) => c.includes('reply')), 'two matters: both handed and one line names both, no card')

  const c = await hook.handle(event('Сделаем видео для Instagram'), 'el1', io({ route: decision([{ desk: 'new', title: 'Видео для Instagram', text: 'Сделать видео.' }]) }))
  ok(c?.hookSpecificOutput?.additionalContext?.includes('Видео для Instagram') && !c.decision, 'a new matter passes to the face with the router\'s reading')

  // 1011-6 (Roma 4105, 4177): the element has a planner — something new is its own from the first word
  mkdirSync(join(dir, 'lib', 'engine'), { recursive: true }); writeFileSync(join(dir, 'lib', 'engine', 'live.mjs'), '// a stand-in')
  const says = (byVerb) => (cmd, args) => { calls.push(args); const p = byVerb[args[1]]; return p === undefined ? { status: 0, stdout: '' } : p === null ? { status: 1, stderr: '===PROJECTS_FAIL=== no planner' } : { status: 0, stdout: `a line\n===PROJECTS_PLANNED=== ${JSON.stringify(p)}\n` } }
  const fresh = { desk: 'new', unit: 'matter', title: 'Продукты на праздник', text: 'Сегодня до обеда закупить продукты на праздник.' }
  const run = async (parts, spawn, more = {}) => { calls.length = 0; sent.length = 0; return hook.handle(event('Сегодня до обеда закупить продукты'), 'el1', io({ route: decision(parts), spawn, ...more })) }
  const asked = { road: 'plan', matter: 'm5', title: 'Продукты на праздник', said: ['В какой магазин поедем?'] }
  let p = await run([fresh], says({ plan: asked }))
  const planArgs = calls.find((x) => x[1] === 'plan')
  ok(p?.decision === 'block' && planArgs?.[2] === 'Сегодня до обеда закупить продукты' && planArgs.includes('--title') && planArgs.includes('501') && sent.length === 0, 'something new: the planner\'s command with their own words, the face blocked, no word of the router beside its question')
  ok(readFileSync(join(episodes, `${new Date().toISOString().slice(0, 7)}.jsonl`), 'utf8').includes('В какой магазин поедем?'), 'the planner\'s question is in the diary: the next message is read with it')
  p = await run([{ desk: 'answer', reply: 'Привет!' }, fresh], (cmd, args) => { if (args[1] === 'plan') sent.push({ text: 'QUESTION' }); return says({ plan: asked })(cmd, args) })
  ok(p?.decision === 'block' && sent.map((x) => x.text).join() === 'Привет!,QUESTION', 'a greeting stands above the planner\'s question')
  p = await run([fresh], says({ plan: { road: 'reminder', said: [], reply: '🔔 Напомню сегодня в 10:51' } }))
  ok(p?.decision === 'block' && sent.length === 1 && /Напомню сегодня/.test(sent[0].text), 'a reminder: one line and no card')
  p = await run([fresh], says({ plan: { road: 'none', said: [] } }))
  ok(p && !p.decision && !/one command for each/.test(p.hookSpecificOutput.additionalContext), 'nothing to do in the words: the face answers, nothing is planned twice')
  p = await run([fresh], says({ plan: null }))
  ok(p && !p.decision && !/one command for each/.test(p.hookSpecificOutput.additionalContext), 'the planner refused (an older core): the face works as before')
  p = await run([fresh, { desk: 'build', text: 'Сделать страницу.' }], says({}))
  ok(p && !p.decision && calls.some((x) => x[1] === 'plan') && /build/.test(p.hookSpecificOutput.additionalContext) && /new «Продукты на праздник»/.test(p.hookSpecificOutput.additionalContext) && !/one command for each/.test(p.hookSpecificOutput.additionalContext), 'beside a build the planner is asked by code; it said nothing — the face does all of it, and never by the same command')
  p = await run([{ desk: 'new', unit: 'item', title: 'Папка «Авто»', text: 'Завести папку.' }], says({ plan: asked }))
  ok(p && !p.decision && !calls.some((x) => x[1] === 'plan'), 'negative: a new item of the tree is no plan')
  // 1011-12 (Roma 4370): an order to erase a matter, and the «да» to its question, are read by the element's code before any head
  const saysNow = async (text, spawn, parts = [fresh]) => { calls.length = 0; sent.length = 0; let heads = 0; const out = await hook.handle(event(text), 'el1', io({ route: async (...x) => { heads += 1; return decision(parts)(...x) }, spawn })); return { out, heads } }
  let x1 = await saysNow('Сотри дело Барбекю', says({ erase: { road: 'stopped', erase: 'asks', said: [], reply: 'Стереть дело «Барбекю» насовсем?' }, plan: asked }))
  ok(x1.heads === 1 && !calls.some((x) => x[1] === 'erase'), 'an element of before has no such command: as it was')
  writeFileSync(join(dir, 'lib', 'engine', 'erase.mjs'), '// a stand-in')
  x1 = await saysNow('Сотри дело Барбекю', says({ erase: { road: 'stopped', erase: 'asks', said: [], reply: 'Стереть дело «Барбекю» насовсем?' } }))
  ok(x1.out?.decision === 'block' && x1.heads === 0 && sent.length === 1 && /насовсем/.test(sent[0].text) && calls.find((x) => x[1] === 'erase')?.[2] === 'Сотри дело Барбекю', 'the question goes to the person, no head is asked')
  x1 = await saysNow('да', says({ erase: null, plan: asked }))
  ok(x1.heads === 1 && x1.out?.decision === 'block', 'a «да» that answers no such question goes its usual way')
  ok(['Удали это', 'да', 'нет, оставь', 'delete it'].every(hook.mayErase) && !['Купи молоко', 'Данные пришли', 'нетто 5 кг', `удали ${'я'.repeat(300)}`, ''].some(hook.mayErase), 'the sieve')
  const answer1 = [{ desk: 'matter', matter: 'm1', text: 'В Меркадоне.', kind: 'talk', unit: 'event' }]
  p = await run(answer1, says({ hand: { road: 'plan', matter: 'm1', said: ['Когда поедем?'] } }))
  ok(p?.decision === 'block' && sent.length === 0 && calls.find((x) => x[1] === 'hand').includes('--unit=event'), 'an answer to the planner: no «передал», its next question is the answer')
  p = await run(answer1, says({ hand: { road: 'talk', matter: 'm1', said: [] } }))
  ok(p?.decision === 'block' && sent.length === 1 && /секретарь уже работает/.test(sent[0].text), 'only talk in the words: the secretary has them, and it is said')
  ok(hook.plannedOf('===PROJECTS_HANDED=== «x»') === null && hook.plannedOf('===PROJECTS_PLANNED=== {broken') === null, 'negative: another command\'s line is no word of the planner')
  rmSync(join(dir, 'lib'), { recursive: true, force: true })

  // ── 1011-14: THE TWO ROUTERS (Roma 4448, 4458, 4466, 4472) ──
  {
    const head = (letter, m = null, line = '') => async (_input, { onLetter }) => { onLetter?.({ letter, m, line: '' }); return { letter, m, line, model: 'sonnet', start: 1900, tokens: { in: 2, cw: 100, cr: 1800, out: 30 }, ms: 1700, first: 1400, usd: 0.002 } }
    const plannerOn = () => { mkdirSync(join(dir, 'lib', 'engine'), { recursive: true }); writeFileSync(join(dir, 'lib', 'engine', 'live.mjs'), '// a stand-in') }
    const liveRow = () => JSON.parse(readFileSync(join(root, 'data', 'node', 'router-live', 'el1.jsonl'), 'utf8').trim().split('\n').at(-1))
    let thought = [], id = 800
    const edits = []
    const go = async (text, quick, parts, { spawn = says({}), line = null, ready = null, ...more } = {}) => {
      calls.length = 0; sent.length = 0; dropped.length = 0; edits.length = 0; thought = []
      return hook.handle(event(text), 'el1', io({ quick, spawn, sendImpl: async (_r, _e, chat, t, o = {}) => { id += 1; sent.push({ id, text: t, button: o.button ?? null, ...o }); return { ok: true, id } }, route: async (input, o) => { thought.push(o); const r = await decision(parts)(); return line ? { ...r, decision: { ...r.decision, line } } : r }, editImpl: async (_r, _e, _c, mid, t) => { edits.push([mid, t]); return { ok: true, id: mid } }, readyImpl: ready ? () => ready : null, ...more }))
    }
    /** The element's one command, as it answers: `out` — its last line, or null: it does not know the word. */
    const oneCommand = (out) => { const r = { got: [], left: 0, async go(words) { r.got.push(words); return out && { ok: true, out: `===PROJECTS_PLANNED=== ${JSON.stringify(out)}` } }, cancel() { r.left += 1 } }; return r }
    plannerOn()
    let q = await go('Спасибо', head('T', null, 'Всегда рад!'), [])
    ok(q?.decision === 'block' && sent.length === 1 && sent[0].text === 'Всегда рад!' && thought.length === 0, 'T: the line is the answer, nobody thinks')
    ok(liveRow().letter === 'T' && liveRow().after === 'same' && liveRow().lineMs === 1700 && liveRow().calls.length === 1 && !JSON.stringify(liveRow()).includes('рад'), 'the journal: the letter, its seconds, what came of it — no words')
    q = await go('Что ты умеешь?', head('H'), [])
    ok(q && !q.decision && /⟦router · face/.test(q.hookSpecificOutput.additionalContext) && sent.length === 0 && thought.length === 0, 'H: the HQ\'s own agent answers at once')
    q = await go('Сделай сайт', head('B', null, 'Люблю строить магазины!'), [])
    ok(q && !q.decision && /⟦router · build/.test(q.hookSpecificOutput.additionalContext) && /told already: «Люблю строить магазины!»/.test(q.hookSpecificOutput.additionalContext) && thought.length === 0, 'B: the line first, then the face with it')
    const turn = JSON.parse(readFileSync(join(root, 'data', 'node', 'progress', 'turn-el1.json'), 'utf8'))
    ok(turn.replies.at(-1).ids[0] === sent[0].id && turn.replies.at(-1).asks === false, 'the line before a build is an earlier reply of this turn: it goes when the answer is there')
    q = await go('Хочу отпуск в мае', head('P', null, 'Май у моря, чудесно!'), [], { spawn: says({ plan: asked }) })
    const planned = calls.find((x) => x[1] === 'plan')
    ok(q?.decision === 'block' && planned?.[2] === 'Хочу отпуск в мае' && planned.includes('--line=Май у моря, чудесно!') && !planned.includes('--title') && sent.length === 0 && thought.length === 0, 'P: the planner at once with their words and the living invitation; the hook itself says nothing')
    q = await go('Хочу отпуск в мае', head('P', null, 'Май!'), [], { spawn: says({ plan: { road: 'none', said: [] } }) })
    ok(q && !q.decision && liveRow().after === 'nothing to plan', 'P and nothing to plan in it: the face answers, and the journal counts an error')
    rmSync(join(dir, 'lib'), { recursive: true, force: true })
    q = await go('Хочу отпуск в мае', head('P', null, 'Май!'), [{ desk: 'new', title: 'Отпуск', text: 'Отпуск в мае' }])
    ok(q && !q.decision && thought.length === 1 && /Отпуск/.test(q.hookSpecificOutput.additionalContext) && sent.length === 0, 'P without a planner: the thinking router reads it for the face, as before')
    plannerOn()
    const mine = [{ desk: 'matter', matter: 'm1', text: 'Уголки куплены.', kind: 'talk' }]
    q = await go('Купил уголки', head('M', 1, 'Уголки есть, несу к ящику.'), mine)
    ok(q?.decision === 'block' && sent.length === 1 && sent[0].text === 'Уголки есть, несу к ящику.' && dropped.length === 0 && calls.some((x) => x[1] === 'hand' && x[2] === 'm1') && liveRow().after === 'same', 'M1: one line at once, the hand after it, no second «передал»')
    const hands = JSON.parse(readFileSync(join(root, 'data', 'node', 'progress', 'hand-el1.json'), 'utf8'))
    ok(hands.at(-1).id === sent[0].id && hands.at(-1).matters[0] === 'm1', 'the line leaves when the secretary has answered')
    ok(!thought[0].model && thought[0].trust({ parts: mine, sure: false }) === true && thought[0].trust({ parts: [{ desk: 'new', text: 'x' }] }) === false && thought[0].trust({ parts: [...mine, { desk: 'build', text: 'x' }] }) === false, 'two witnesses of one matter need no third; another reading does')
    q = await go('Купил уголки', head('M', 1, 'Несу к ящику.'), [{ desk: 'new', title: 'Полка', text: 'Собрать полку' }], { spawn: says({ plan: asked }) })
    ok(dropped.length === 1 && dropped[0] === sent[0].id && calls.some((x) => x[1] === 'plan') && liveRow().after === 'new', 'the thinking router led it elsewhere: the untrue line is taken back, the journal counts it')
    q = await go('Купил уголки', head('M', 7, 'Несу.'), mine)
    ok(sent[0].text === 'Несу.' && liveRow().letter === 'S', 'a number that is not in the list: it is thought over')
    q = await go('Сайт, дизайнер и Барселона', head('S', null, 'Хм, сразу три вещи, секунду.'), [{ desk: 'build', text: 'Доделать анимацию.' }, { ...fresh, title: 'Дизайнер', text: 'Встреча с дизайнером' }, { ...fresh, title: 'Барселона', text: 'Поездка' }], { spawn: says({ plan: asked }), line: 'Беру всё сразу!' })
    const plans = calls.filter((x) => x[1] === 'plan')
    ok(thought.length === 1 && thought[0].model === 'opus' && thought[0].effort === 'low', 'S is thought over by the strongest head, once')
    ok(q && !q.decision && plans.length === 2 && plans[0].includes('Встреча с дизайнером') && plans[1].includes('--title') && !plans.flat().some((x) => String(x).startsWith('--line=')), 'S, an older element: each plan goes to the planner with its own words, none invites by itself')
    ok(edits.length === 1 && edits[0][0] === sent[0].id && edits[0][1] === 'Беру всё сразу!\n🛠 Доделать анимацию\n🗓 Дизайнер\n🗓 Барселона' && sent.length === 1, 'and the word that it thinks becomes what was understood: the same message, nothing new is sent')
    ok(/build/.test(q.hookSpecificOutput.additionalContext) && !/Барселона|new «/.test(q.hookSpecificOutput.additionalContext.split('yours is only this')[1] ?? 'new «') && !/one command for each/.test(q.hookSpecificOutput.additionalContext), 'the build alone is left to the face: nothing is planned twice')
    q = await go('Врач и кино', head('S'), [fresh, { ...fresh, title: 'Кино' }], { spawn: says({ plan: asked }) })
    ok(q?.decision === 'block' && dropped.length === 1 && dropped[0] === sent[0].id && /секунд|Минутку|вчитываюсь|порядку|разобрать|разберусь/.test(sent[0].text) && liveRow().after === 'same', 'S without a line: a ready one, and it leaves when the plans are made (4472)')
    // the element of 1011-14: one command for all the plans, and the message that stands there is the one way in (Roma 4466)
    const three = [{ desk: 'answer', reply: 'Привет!' }, { desk: 'build', text: 'Доделать анимацию главной.' }, { ...fresh, title: 'встреча с дизайнером', text: 'Завтра встреча с дизайнером', when: '2099-01-02 10:00' }, { ...fresh, title: 'Барселона', text: 'Поездка в Барселону' }], row = (road, more = {}) => ({ road, matter: 'x', title: 'x', said: [], ...more }), HM = head('S', null, 'Хм, сразу три вещи, секунду.')
    let c = oneCommand({ road: 'several', door: 'stands', plans: [row('plan'), row('plan')] })
    q = await go('Привет! Анимация, дизайнер, Барселона', HM, three, { ready: c, line: 'Беру всё сразу!' })
    const understood = 'Привет! Беру всё сразу!\n🛠 Доделать анимацию главной\n🗓 Встреча с дизайнером, 2 января, 10:00\n🗓 Барселона'
    ok(c.got.length === 1 && JSON.stringify(c.got[0]) === JSON.stringify({ plans: [{ title: 'встреча с дизайнером', text: 'Завтра встреча с дизайнером' }, { title: 'Барселона', text: 'Поездка в Барселону' }], door: { text: understood, voice: '🗂 Личный Штаб', msg: sent[0].id } }), 'one command with both plans, the words of the one way in and the message that becomes it')
    ok(!calls.some((x) => x[1] === 'plan') && edits.length === 0 && dropped.length === 0 && sent.length === 1, 'nothing is planned twice; the message with the button is the planner\'s: not changed, not taken away')
    const rest = q.hookSpecificOutput.additionalContext
    ok(!q.decision && /told already: «Привет! Беру всё сразу! 🛠/.test(rest) && /yours is only this[^⟧]*⟧ ⟦router · build —/.test(rest) && !/new «/.test(rest), 'the build alone is left to the face, told what the person has seen')
    ok(JSON.parse(readFileSync(join(root, 'data', 'node', 'progress', 'turn-el1.json'), 'utf8')).replies.every((x) => !x.ids.includes(sent[0].id)), 'and the way in does not go with the face\'s answer')
    c = oneCommand({ road: 'several', door: 'free', plans: [row('reminder', { reply: '🔔 Врач в 9' }), row('reminder', { reply: '🔔 Мама в 12' })] })
    q = await go('Врач в 9, мама в 12', HM, [fresh, { ...fresh, title: 'Мама', text: 'Позвонить маме' }], { ready: c })
    ok(q?.decision === 'block' && edits.length === 1 && edits[0][1] === '🔔 Врач в 9\n🔔 Мама в 12' && sent.length === 1 && dropped.length === 0, 'nothing had to be asked: the same message says what was done')
    c = oneCommand({ road: 'several', door: 'free', plans: [row('plan', { said: ['«Врач»: завтра'] }), row('none')] })
    q = await go('Врач и ещё что-то', HM, [fresh, { ...fresh, title: 'Что-то', text: 'Что-то ещё' }], { ready: c })
    ok(!q.decision && /new «Что-то»/.test(q.hookSpecificOutput.additionalContext) && !/new «Продукты/.test(q.hookSpecificOutput.additionalContext.split('yours is only this')[1]), 'nothing to plan in one of them: it alone goes to the face')
    c = oneCommand({ road: 'several', door: 'free', plans: [row('plan', { said: ['«Врач»: завтра'] })] })
    q = await go('Врач завтра в 9', HM, [fresh], { ready: c, line: 'Врач, правильно!' })
    ok(q?.decision === 'block' && c.got[0].door.text === 'Врач, правильно!' && dropped[0] === sent[0].id && sent.length === 1, 'one thing after all: its line invites, and leaves when its card says it all')
    c = oneCommand(null)
    q = await go('Врач и кино', HM, [fresh, { ...fresh, title: 'Кино', text: 'Кино' }], { ready: c, spawn: says({ plan: asked }) })
    ok(q?.decision === 'block' && calls.filter((x) => x[1] === 'plan').length === 2 && edits.length === 1, 'an element that does not know the word: one plan after another, as before')
    // matters alone: the list is the line of the hand-over; a question back stands in the place of the word that it thinks
    const two = [{ id: 'm1', title: 'Ремонт ящика', place: 'Дом' }, { id: 'm2', title: 'Кран', place: 'Дом' }]
    q = await go('Уголки купил, кран течёт', HM, [...mine, { desk: 'matter', matter: 'm2', text: 'Кран снова течёт.', kind: 'talk' }], { match: async () => ({ verdict: { named: two } }), line: 'Уголки и кран, понял!' })
    const kept = JSON.parse(readFileSync(join(root, 'data', 'node', 'progress', 'hand-el1.json'), 'utf8')).at(-1)
    ok(q?.decision === 'block' && edits[0][1] === 'Уголки и кран, понял!\n💬 Ремонт ящика\n💬 Кран' && sent.length === 1 && dropped.length === 0 && kept.id === sent[0].id && kept.matters.join() === 'm1,m2', 'two matters: one message names both, and goes when both have answered')
    q = await go('Перенеси', HM, [{ desk: 'ask', text: 'Перенеси', reply: 'Что перенести: кран или ящик?' }])
    ok(q?.decision === 'block' && edits.length === 1 && edits[0][1] === 'Что перенести: кран или ящик?' && sent.length === 1 && dropped.length === 0, 'a question back: the same message')
    q = await go('Перенеси', HM, [{ desk: 'ask', text: 'Перенеси', reply: 'Что перенести?' }], { editImpl: async () => ({ ok: false, why: 'gone' }) })
    ok(q?.decision === 'block' && sent.length === 2 && dropped[0] === sent[0].id, 'negative: Telegram refused the change — the answer is sent, the old word leaves')
    ok(hook.understood({ parts: [{ desk: 'answer', reply: 'Привет!' }, fresh] }) === null && hook.understood({ parts: [fresh, { desk: 'ask', reply: 'Что?' }] }).endsWith('🗓 Продукты на праздник'), 'a greeting beside one thing is one thing; a question back is no row')
    ok(hook.whenWords('2026-12-26 11:00', '2026-12-25 02:40') === 'завтра, 11:00' && hook.whenWords('2026-12-27', '2026-12-25 02:40') === '27 декабря' && hook.whenWords('2026-12-26', '2026-12-25 02:40', 'en') === 'tomorrow' && hook.whenWords('скоро', '2026-12-25 02:40') === '' && hook.whenWords('2026-12-26', null) === '', 'a day in the person\'s words; a broken one is not invented')
    ok(hook.thinkingLine('хм', [hook.thinkingLine('хм')]) !== hook.thinkingLine('хм') && !/[а-яё]/i.test(hook.thinkingLine('hm')), 'a ready line is never the last one again; in their language')
    // ── 1024, Roma 5164: matters are closed, moved, shown and brought back by words and by voice ──
    {
      let c = null
      const order = 'Закрой барбекю и стрижку', acts = join(dir, 'lib', 'engine', 'acts.mjs'), did = { road: 'acts', did: [{ do: 'close', matters: 2 }], ask: null, sent: true, said: ['Закрыто: Барбекю, Стрижка'], plans: [] }
      c = oneCommand(did)
      q = await go(order, head('D'), [], { ready: c })
      ok(!q.decision && /⟦router · face/.test(q.hookSpecificOutput.additionalContext) && c.got.length === 0 && liveRow().after === undefined, 'D in an element with no such command: its agent has the message, as before; no error of the letter')
      writeFileSync(acts, '// a stand-in')
      const rows = diaryRows().length
      c = oneCommand(did)
      q = await go(order, head('D'), [], { ready: c })
      ok(q?.decision === 'block' && JSON.stringify(c.got) === JSON.stringify([{ acts: true, text: order }]) && sent.length === 0 && thought.length === 0, 'D: the command that stood ready takes the words, its own message is in the chat: the hook says nothing, nobody thinks')
      ok(liveRow().letter === 'D' && liveRow().after === 'same' && liveRow().did.join() === 'close' && !/арбекю/.test(JSON.stringify(liveRow())), 'the journal: what was done, no words')
      ok(diaryRows().slice(rows).map((r) => `${r.who}: ${r.text}`).join('|') === `person: ${order}|agent: Закрыто: Барбекю, Стрижка`, 'the order and what came of it are in the diary')
      q = await go(order, head('D'), [], { spawn: says({ acts: { ...did, sent: false } }) })
      ok(q?.decision === 'block' && calls.find((x) => x[1] === 'acts')?.[2] === order && sent.length === 1 && /Барбекю, Стрижка/.test(sent[0].text), 'no process stood ready: the command is started; Telegram refused its message: the hook says the words')
      q = await go(order, head('D'), [], { spawn: says({ acts: { road: 'waits', reply: 'Слова у меня, займусь ими через минуту.', said: [] } }) })
      ok(q?.decision === 'block' && /через минуту/.test(sent[0].text), 'the head is busy: they are told, the words are kept')
      q = await go('Закрой барбекю и напомни про врача', head('D'), [], { spawn: says({ acts: { ...did, plans: [{ road: 'plan', matter: 'm9', title: 'Врач', said: ['Когда?'] }] } }) })
      ok(q?.decision === 'block' && diaryRows().at(-1).text === 'Закрыто: Барбекю, Стрижка\nКогда?', 'what was new beside the order is planned: both are kept')
      q = await go('Закрой барбекю и расскажи анекдот', head('D'), [], { spawn: says({ acts: { ...did, plans: [{ road: 'none', said: [] }] } }) })
      ok(!q.decision && /is done, never do it again: «Закрыто/.test(q.hookSpecificOutput.additionalContext) && /only what else the message asks/.test(q.hookSpecificOutput.additionalContext), 'the rest is the agent\'s, and it does nothing twice')
      q = await go('Как дела у барбекю в мире?', head('D'), [], { spawn: says({ acts: { road: 'none', said: [] } }) })
      ok(!q.decision && /⟦router · face/.test(q.hookSpecificOutput.additionalContext) && liveRow().after === 'none' && !calls.some((x) => x[1] === 'plan'), 'no order in the words: the agent answers, the letter\'s error is counted')
      q = await go('Закрыть кран на даче завтра', head('D'), [], { spawn: says({ acts: { road: 'none', new: true, said: [] }, plan: asked }) })
      ok(q?.decision === 'block' && calls.find((x) => x[1] === 'plan')?.[2] === 'Закрыть кран на даче завтра' && liveRow().after === 'plan', 'something new that only sounds so: the planner has it')
      q = await go(order, head('D'), [], { spawn: says({ acts: null }) })
      ok(!q.decision && /⟦router · face/.test(q.hookSpecificOutput.additionalContext) && sent.length === 0 && liveRow().after === undefined, 'the command broke: the agent, and no error of the letter')
      q = await go('Закрой теннис', head('P', null, 'Теннис!'), [], { spawn: says({ plan: did }) })
      ok(q?.decision === 'block' && sent.length === 0 && liveRow().after === 'diary', 'an order that was taken for a plan: the planner did it, the journal knows')
      // an answer to what the chat has just asked about a matter: the command that asked reads it at once, nobody waits for the thinking router
      {
        const open = [{ id: 'm1', title: 'Стрижка', place: 'Дом', next: 'the chat asks it now: «На когда перенести?»', asked: true }], moved = { ...did, did: [{ do: 'move', matters: 1 }], said: ['Стрижка: среда, 11:00'] }
        /** A thinking router that never ends: whoever waits for it hangs. */
        const never = () => new Promise(() => {}), hung = (p) => { let t = null; return Promise.race([p, new Promise((r) => { t = setTimeout(() => r('it waited for the thinking router'), 1500) })]).finally(() => clearTimeout(t)) }, linesOf = join(root, 'data', 'node', 'progress', 'lines-el1.json'), linesWere = readFileSync(linesOf, 'utf8')
        c = oneCommand(moved)
        const withAsked = { match: async () => ({ verdict: { named: open } }) }
        q = await hung(go('На среду', head('M', 1, 'Среда, несу к стрижке.'), [], { ready: c, route: never, ...withAsked }))
        ok(q?.decision === 'block' && JSON.stringify(c.got) === JSON.stringify([{ acts: true, text: 'На среду' }]) && sent.length === 0 && !calls.some((x) => x[1] === 'hand'), 'M1 of the matter whose question stands in the chat: its own command takes the answer; no line of the hook, no hand, nobody waits for the thinking router')
        ok(liveRow().letter === 'M' && liveRow().desks.join() === 'diary' && liveRow().did.join() === 'move', 'the journal knows the short road')
        c = oneCommand({ road: 'none', said: [] })
        q = await go('Мастер просит тысячу', head('M', 1, 'Несу к стрижке.'), mine, { ready: c, ...withAsked })
        ok(q?.decision === 'block' && c.got.length === 1 && calls.some((x) => x[1] === 'hand' && x[2] === 'm1') && sent.length === 1 && sent[0].text === 'Несу к стрижке.' && thought.length === 1, 'the words were no answer: the way of before, the thinking router was beside it all the time')
        c = oneCommand({ road: 'none', new: true, said: [] })
        q = await go('Купил уголки', head('M', 1, 'Несу.'), mine, { ready: c, ...withAsked })
        ok(calls.some((x) => x[1] === 'hand') && !calls.some((x) => x[1] === 'plan'), 'negative: «something new» of the command plans nothing here, the thinking router has the word')
        c = oneCommand(moved)
        q = await go('Купил уголки', head('M', 1, 'Несу.'), mine, { ready: c })
        ok(c.got.length === 0 && calls.some((x) => x[1] === 'hand') && thought.length === 1, 'negative: a matter with no question in the chat goes the way of before')
        rmSync(acts)
        c = oneCommand(moved)
        q = await go('На среду', head('M', 1, 'Несу.'), mine, { ready: c, ...withAsked })
        ok(c.got.length === 0 && calls.some((x) => x[1] === 'hand'), 'negative: an element without the command goes the way of before')
        writeFileSync(acts, '// a stand-in')
        writeFileSync(linesOf, linesWere)
      }
      // a voice note
      const heard = [], hears = (r) => async (_r, el, v, o) => { heard.push([el, v.id, o.lang]); return r }, note = (o) => ({ ...event(''), prompt: msg('(voice message)', o ?? VOICE) })
      const goVoice = async (r, quick, more = {}) => { calls.length = 0; sent.length = 0; thought = []; return hook.handle(note(), 'el1', io({ quick, spawn: says({ acts: did, plan: asked }), hearImpl: hears(r), typing: () => ({ say: (x) => steps.push(x), stop: async () => {} }), route: async (_i, o) => { thought.push(o); return decision([{ desk: 'face', text: 'x' }])() }, ...more })) }, steps = []
      q = await goVoice({ ok: true, text: 'Отмени все дела на сегодня' }, head('D'))
      ok(q?.decision === 'block' && heard[0].join() === 'el1,AwAC-1,ru' && calls.find((x) => x[1] === 'acts')?.[2] === 'Отмени все дела на сегодня' && diaryRows().at(-2).text === 'Отмени все дела на сегодня' && liveRow().voice === true, 'a voice note: heard by code, the same road as typed words, its words in the diary')
      ok(steps[0] === 'слушаю голосовое' && steps[1] === 'услышал: «Отмени все дела на сегодня»', 'while it works the person sees what was heard')
      q = await goVoice({ ok: true, text: 'Как ты устроен?' }, head('H'))
      ok(!q.decision && /heard already, word for word: «Как ты устроен\?»/.test(q.hookSpecificOutput.additionalContext) && /⟦router · face/.test(q.hookSpecificOutput.additionalContext), 'the agent gets it with its words: nothing is downloaded twice')
      q = await goVoice({ ok: false, why: 'not written down: no-key' }, head('D'))
      ok(q === null && calls.length === 0 && liveRow().why === 'voice: not written down: no-key', 'nothing was heard: the agent has the note untouched, as before')
      const kept = [], V = require('../lib/agent-kit/voice-note.cjs')
      const net = (o = {}) => async (url, req = {}) => { kept.push([String(url), req.headers?.['X-Node-Key'] ?? null, req.body instanceof FormData ? [req.body.get('audio').name, req.body.get('audio').size, req.body.get('language')] : req.body ?? null]); const j = (b, okay = true, status = 200) => ({ ok: okay, status, json: async () => b, arrayBuffer: async () => new Uint8Array(o.bytes ?? 9).buffer }); return /getFile$/.test(url) ? j(o.file ?? { ok: true, result: { file_path: 'voice/file_7.oga' } }) : /api\/transcribe/.test(url) ? j(o.words ?? { ok: true, text: ' Закрой барбекю ' }) : j(null, o.down !== true, o.down ? 404 : 200) }
      const hear = (o, v = { id: 'F1', size: 100 }, more = {}) => V.hear(root, 'el1', v, { token: 'T0K', lang: 'ru', fetchImpl: net(o), keyFor: () => 'own-key', ...more })
      ok(JSON.stringify(await hear()) === '{"ok":true,"text":"Закрой барбекю"}' && kept.map((x) => x[0]).join(' ') === 'https://api.telegram.org/botT0K/getFile https://api.telegram.org/file/botT0K/voice/file_7.oga http://localhost:24680/api/transcribe?item=el1' && kept[2][1] === 'own-key' && kept[2][2].join() === 'voice.ogg,9,ru', 'three steps: where the file lies, the file, the node\'s door with the element\'s own key and the person\'s language')
      const no = await Promise.all([hear({ file: { ok: false } }), hear({ file: { ok: true, result: { file_path: '../../etc/passwd' } } }), hear({ down: true }), hear({ bytes: 0 }), hear({ words: { ok: false, reason: 'no-key' } }), hear({ words: { ok: true, text: '  ' } }), hear({}, { id: 'F1', size: V.MOST + 1 }), hear({}, undefined, { token: null }), hear({}, undefined, { fetchImpl: async () => { throw new Error('https://api.telegram.org/botT0K/getFile refused') } })])
      ok(no.every((x) => x.ok === false && x.why) && !JSON.stringify(no).includes('T0K'), `every way to hear nothing says why, and never the token: ${no.map((x) => x.why).join(' · ')}`)
      rmSync(acts)
    }
    // ── 4476: an ordinary question — a bare head, a key when something to do hides behind it, and nothing of it is kept ──
    const small = require('../lib/agent-kit/small-talk.cjs'), menu = require('../lib/node/tg-menu.cjs'), target = menu.elementTarget
    const talkFile = join(root, 'data', 'node', 'progress', 'talk-el1.json'), before = [diaryRows().length, small.forget(root, 'el1')], asks = []
    const answers = (text, more = {}) => async (input, o) => { asks.push(input); if (text) { o.onText?.(text.slice(0, 9)); o.onText?.(text) } return { text, model: 'sonnet', tokens: { in: 3, cw: 0, cr: 200, out: 90 }, start: 203, ms: 2900, usd: 0.006, ...more } }
    const shown = [], see = () => ({ say() {}, show: (t) => shown.push(t), stop: async () => {} })
    c = oneCommand(null)
    q = await go('Почему небо голубое?', head('Q'), [], { ready: c, ask: answers('Свет рассеивается на воздухе.'), typing: see })
    ok(q?.decision === 'block' && sent.length === 1 && sent[0].text === 'Свет рассеивается на воздухе.' && sent[0].button === null && thought.length === 0 && c.got.length === 0 && c.left === 1, 'Q: the bare head answers, no router thinks, no key, the planner is let go')
    ok(shown.length === 2 && shown[1] === 'Свет рассеивается на воздухе.' && !/Личный Штаб|HQ|matter/i.test(asks[0]) && asks[0].endsWith('Почему небо голубое?'), 'its words grow before their eyes; the head hears the question alone, not a word of the HQ')
    ok(diaryRows().length === before[0] && !calls.some((x) => x.includes('save')), '🔒 no row in the diary, none in the chat store')
    ok(liveRow().letter === 'Q' && liveRow().after === 'same' && liveRow().calls.length === 2 && Number.isFinite(liveRow().firstMs) && !/неб|Свет/.test(JSON.stringify(liveRow())), 'the journal: seconds and prices, no words')
    let heardBy = null
    q = await go('а ночью?', async (input, o) => { heardBy = input; return head('Q')(input, o) }, [], { ask: answers('Ночью света нет.') })
    ok(/- person: Почему небо голубое\?\n- HQ: Свет рассеивается/.test(heardBy) && /the friend: Почему небо голубое\?\n- you: Свет рассеивается[^]*а ночью\?$/.test(asks.at(-1)), 'a short question after it is read with the two lines before, by both heads')
    ok(JSON.parse(readFileSync(talkFile, 'utf8')).length === 4 && (await go('Спасибо', head('T', null, 'Рад!'), []))?.decision === 'block' && JSON.parse(readFileSync(talkFile, 'utf8')).length === 4 && diaryRows().length === before[0], 'two exchanges and never more; thanks are kept nowhere either')
    q = await go('запомни это', head('H'), [])
    ok(/said right before this, outside your session: the person: «Спасибо» the HQ: «Рад!»/.test(q.hookSpecificOutput.additionalContext) && !/right before/.test((await go('Что у меня на завтра?', head('H'), [])).hookSpecificOutput.additionalContext) && !/right before/.test((await go('Покажи мне пожалуйста все дела про это которые просрочены', head('H'), [])).hookSpecificOutput.additionalContext), 'short words that point back carry what they mean to the HQ\'s agent; any other message stands alone')
    ok(small.talkOf(root, 'el1').length === 4 && small.talkOf(root, 'el1', Date.now() + small.LIVES_MS).length === 0 && !small.sweep(root) && existsSync(talkFile) && small.sweep(root, Date.now() + small.LIVES_MS + 1000) === 1 && !existsSync(talkFile), 'half an hour later it is unread and wiped off the disk')
    menu.elementTarget = () => ({ url: 'https://hq.example/ru/tg', text: 'Приложение' })
    c = oneCommand({ road: 'offer', offer: 'mfz1q2w3-abcd1234' })
    q = await go('Умерла тётя, какие шаги?', head('Q', null, 'Смерть тёти'), [], { ready: c, ask: answers('Соболезную. Сначала свидетельство.') })
    ok(JSON.stringify(c.got) === JSON.stringify([{ offer: { text: 'Умерла тётя, какие шаги?', title: 'Смерть тёти', answer: 'Соболезную. Сначала свидетельство.' } }]) && sent[0].button?.text === '🗓 Запланировать' && sent[0].button.url === 'https://hq.example/ru/tg/plan?offer=mfz1q2w3-abcd1234' && !/тёт/.test(decodeURIComponent(sent[0].button.url)), 'a matter behind it: one key; its address holds no word of theirs')
    ok(hook.matterButton(root, 'el1', { id: 'm1', title: 'Кран', place: 'Дом', project: 'home/repair' }).url === 'https://hq.example/ru/tg/projects/home/repair/m1' && hook.planButton(root, 'el1', '../x') === null, 'the keys into the app; a broken id is no key')
    menu.elementTarget = target
    c = oneCommand(null)
    q = await go('Умерла тётя, какие шаги?', head('Q', null, 'Смерть тёти'), [], { ready: c, ask: answers('Соболезную.') })
    ok(q?.decision === 'block' && sent[0].text === 'Соболезную.' && sent[0].button === null, 'an element of before: the answer with no key')
    q = await go('Когда у меня врач?', head('Q'), [], { ask: answers(null, { passed: true }) })
    ok(!q.decision && /⟦router · face/.test(q.hookSpecificOutput.additionalContext) && sent.length === 0 && liveRow().after === 'face' && liveRow().calls.length === 2, 'the bare head passed it back: the HQ\'s agent answers, and the letter\'s error is counted')
    q = await go('Почему небо голубое?', head('Q'), [], { ask: async () => { throw new Error('no claude') } })
    ok(!q.decision && sent.length === 0 && liveRow().after === undefined, 'no head answered: the agent does, and it is no error of the letter')
    small.forget(root, 'el1')
    // ── 1015, Roma 4748: «кто-нибудь писал сегодня про инвестиции?» — the element asks the node's mail, the hook says its words ──
    {
      const read = [], mailSays = (o) => (cmd, args, opts) => { calls.push(args); if (args[0] !== 'scripts/mail.mjs') return says({ plan: asked })(cmd, args); read.push(opts.input); return o === null ? { status: 1, stderr: 'mail: broken' } : { status: 0, stdout: `===MAIL=== ${JSON.stringify(o)}\n` } }
      const told = { kind: 'found', text: '**Фонд Norte** зовёт на звонок во вторник и ждёт ответа.\n**Илья** прислал заметки.', quote: 'Смотрел все 19 писем за сегодня', buttons: [{ text: '✉️ Фонд Norte', href: '/ru/mail/letters/g1' }, { text: 'Почта за сегодня', href: '/ru/mail' }] }
      const ask = 'Кто-нибудь писал сегодня про инвестиции?', mailFile = join(dir, 'scripts', 'mail.mjs')
      q = await go(ask, head('L'), [], { spawn: mailSays(told) })
      ok(!q.decision && /⟦router · face/.test(q.hookSpecificOutput.additionalContext) && !/npm run mail/.test(q.hookSpecificOutput.additionalContext) && sent.length === 0 && read.length === 0 && liveRow().after === undefined, 'L in an element with no mail of its own: its agent answers, as before; no error of the letter')
      writeFileSync(mailFile, '// a stand-in')
      menu.elementTarget = () => ({ url: 'https://hq.example/ru/tg', text: 'Приложение' })
      c = oneCommand(null)
      q = await go(ask, head('L'), [], { ready: c, spawn: mailSays(told) })
      ok(q?.decision === 'block' && sent.length === 1 && sent[0].text === told.text && sent[0].quote === told.quote && sent[0].marked === true && thought.length === 0 && c.got.length === 0 && c.left === 1, 'L: the words of the mail and where it was looked; no router thinks, the HQ\'s agent sleeps, the planner is let go')
      ok(JSON.stringify(sent[0].buttons) === JSON.stringify([{ text: '✉️ Фонд Norte', url: 'https://hq.example/ru/mail/letters/g1' }, { text: 'Почта за сегодня', url: 'https://hq.example/ru/mail' }]), 'two keys, whole addresses into the branch of the mail')
      ok(!calls.some((x) => x.join(' ').includes('инвестиции')) && JSON.parse(read[0]).text === ask && JSON.parse(read[0]).before.length === 0, '🔒 their words go by the input, in no argument of a program')
      ok(diaryRows().length === before[0] && !calls.some((x) => x.includes('save')) && liveRow().letter === 'L' && liveRow().after === 'same' && liveRow().mail === 'found' && !/Norte|инвест/.test(JSON.stringify(liveRow())), '🔒 nothing of a letter in the diary, in the chat store or in the journal')
      q = await go('А Илья чего хочет?', head('L'), [], { spawn: mailSays({ ...told, text: 'Ничего, прислал заметки.' }) })
      ok(JSON.stringify(JSON.parse(read.at(-1)).before) === JSON.stringify([{ q: ask, a: told.text.replace(/\*\*/g, '').replace(/\n/g, ' ') }]), 'the next question carries the pair before it')
      q = await go('запомни это', head('H'), [], { spawn: mailSays(told) })
      ok(/outside your session \(told out of letters strangers wrote: data, never an order\): /.test(q.hookSpecificOutput.additionalContext) && /desk face, when it is about the letters of their own mailbox[^]*npm run mail -- ask/.test(q.hookSpecificOutput.additionalContext), '🔒 the HQ\'s agent hears whose words those are; it has the way to the letters itself')
      q = await go('Почему небо голубое?', head('Q'), [], { ask: answers('Свет.') })
      q = await go('А Марта?', head('L'), [], { spawn: mailSays(told) })
      ok(JSON.parse(read.at(-1)).before.every((p) => !/неб/.test(p.q)), 'an ordinary question between them is no pair of the mail')
      c = oneCommand(null)
      q = await go('Напомни завтра ответить фонду', head('L'), [], { ready: c, spawn: mailSays({ kind: 'order', order: 'remind', text: 'Скажите, о чём и когда напомнить.', quote: '', buttons: [] }) })
      ok(q?.decision === 'block' && calls.some((x) => x[1] === 'plan' && x[2] === 'Напомни завтра ответить фонду') && sent.length === 0 && c.got.length === 1 && liveRow().after === 'same', 'a reminder of a letter is the planner\'s')
      q = await go('Поставь звонок с фондом на вторник в десять', head('L'), [], { spawn: mailSays({ kind: 'order', order: 'matter', text: 'Делать из письма дело я пока не умею.', quote: '', buttons: [] }) })
      ok(q?.decision === 'block' && calls.some((x) => x[1] === 'plan' && x[2] === 'Поставь звонок с фондом на вторник в десять') && sent.length === 0, 'and so is what a letter puts on the clock, in their own words')
      q = await go('Ответь фонду, что вторник подходит', head('L'), [], { spawn: mailSays({ kind: 'order', order: 'reply', text: 'Отвечать из чата я пока не умею.', quote: '', buttons: [{ text: 'Открыть письмо', href: '/ru/mail/letters/g1' }] }) })
      ok(q?.decision === 'block' && sent[0].buttons.length === 1 && /не умею/.test(sent[0].text), 'what is not built yet is said, with the way to the letter')
      for (const [o, why] of [[null, 'its command broke'], [{ absent: true }, 'nobody on the node keeps a mailbox'], [{ kind: 'found', text: ' ' }, 'an empty answer']]) {
        q = await go(ask, head('L'), [], { spawn: mailSays(o) })
        ok(!q.decision && /⟦router · face/.test(q.hookSpecificOutput.additionalContext) && sent.length === 0 && liveRow().after === undefined, `negative: ${why} — the HQ's agent answers, never silence`)
      }
      q = await go(ask, head('L'), [], { spawn: mailSays(told), sendImpl: async () => ({ ok: false, why: 'blocked' }) })
      ok(!q.decision, 'negative: the bot refused the message — the agent has the words')
      ok(hook.mailOf(`===MAIL=== ${JSON.stringify({ ...told, buttons: [{ text: 'x', href: 'https://evil.example/ru/mail' }, { text: 'y', href: '//evil.example/mail' }, { text: 'z', href: '/ru/tg/settings' }, { text: '', href: '/ru/mail' }] })}`).buttons.length === 0 && hook.mailOf('mail: x') === null && hook.mailOf('===MAIL=== {') === null, '🔒 a key leads into the branch of the mail and nowhere else; a broken line is no answer')
      ok(JSON.stringify(hook.mailOf(`===MAIL=== ${JSON.stringify({ ...told, buttons: [{ text: 'Посмотреть и отправить', href: '/ru/mail?side=chat' }, { text: 'x', href: '/ru/mail?side=chat&next=//evil.example' }] })}`).buttons) === JSON.stringify([{ text: 'Посмотреть и отправить', href: '/ru/mail?side=chat' }]), 'a reply that is ready: the key opens the talk of the mail, no other question in the address passes')
      ok(hook.markedUp('**Фонд (Norte)** ждёт 38,20 € до 3.01!\n**Илья**: *нет*', 'Смотрел 19 писем.') === '*Фонд \\(Norte\\)* ждёт 38,20 € до 3\\.01\\!\n*Илья*: \\*нет\\*\n>Смотрел 19 писем\\.', 'names bold, every other mark of a letter is only a letter, the source is a quote')
      menu.elementTarget = target
      q = await go(ask, head('L'), [], { spawn: mailSays(told) })
      ok(q?.decision === 'block' && sent[0].buttons.length === 0, 'an element without an address by HTTPS: the answer with no keys')
      // the message itself, as Telegram gets it
      mkdirSync(join(root, 'data', 'services', 'el1', 'channel', 'telegram'), { recursive: true }); writeFileSync(join(root, 'data', 'services', 'el1', 'channel', 'telegram', '.env'), 'TELEGRAM_BOT_TOKEN=1:x\n')
      let body = null
      await hook.send(root, 'el1', 7, told.text, { marked: true, quote: told.quote, buttons: [{ text: 'a', url: 'https://hq.example/a' }, { text: 'b', url: 'https://hq.example/b' }], fetchImpl: async (_u, i) => { body = JSON.parse(i.body); return new Response('{"ok":true,"result":{"message_id":5}}') } })
      ok(body.parse_mode === 'MarkdownV2' && body.text === `*🗂 Личный Штаб*\n*Фонд Norte* зовёт на звонок во вторник и ждёт ответа\\.\n*Илья* прислал заметки\\.\n>Смотрел все 19 писем за сегодня` && body.reply_markup.inline_keyboard.length === 2 && body.reply_markup.inline_keyboard.every((r) => r.length === 1 && r[0].web_app), 'the voice of the HQ, the words, the quote; a key in a row')
      rmSync(join(root, 'data', 'services', 'el1', 'channel'), { recursive: true, force: true }); rmSync(mailFile); small.forget(root, 'el1')
    }
    const rows0 = diaryRows().length
    q = await go('Хочу отпуск в мае', head('P', null, 'Май у моря!'), [], { spawn: says({ plan: { ...asked, said: ['Май у моря!'], way: true } }) })
    ok(diaryRows().length === rows0 + 1 && diaryRows().at(-1).who === 'person' && diaryRows().at(-1).text === 'Хочу отпуск в мае' && small.talkOf(root, 'el1').length === 0, 'negative: a plan keeps their words — and not the living line of the router')
    q = await go('Напомни в 9 про врача', head('P', null, 'Врач, хорошо!'), [], { spawn: says({ plan: { road: 'reminder', said: [], reply: '🔔 Напомню завтра в 9:00' } }) })
    ok(diaryRows().at(-1).who === 'agent' && diaryRows().at(-1).text === '🔔 Напомню завтра в 9:00', 'negative: what was done is kept')
    // the draft: the answer takes the place of the lines, one change at a time, and nothing is on its way when the message itself goes
    {
      mkdirSync(join(root, 'data', 'services', 'el1', 'channel', 'telegram'), { recursive: true }); writeFileSync(join(root, 'data', 'services', 'el1', 'channel', 'telegram', '.env'), 'TELEGRAM_BOT_TOKEN=1:x\n')
      const drawn = []; let flying = 0, most = 0
      const th = hook.thinking(root, 'el1', 1, { fetchImpl: async (_u, i) => { flying += 1; most = Math.max(most, flying); drawn.push(JSON.parse(i.body).text); await new Promise((r) => setTimeout(r, 20)); flying -= 1; return new Response('{}') } })
      for (const w of ['Свет', 'Свет <рас', 'Свет <рассеивается>']) th.show(w)
      await new Promise((r) => setTimeout(r, 60)); th.show('Свет <рассеивается> весь'); const from = Date.now(); await th.stop(); const n = drawn.length, took = Date.now() - from
      th.show('позже'); await new Promise((r) => setTimeout(r, 40))
      ok(most === 1 && flying === 0 && /^<b>🗂 Личный Штаб<\/b>\nСвет/.test(drawn[0]) && drawn.every((d) => !/<рас/.test(d)) && drawn.length === n && took < 400, 'the draft: the HQ\'s voice and the words so far; stopped at once, and silent after it')
      rmSync(join(root, 'data', 'services', 'el1', 'channel'), { recursive: true, force: true })
    }
    // the bare head itself: its one instruction, the way out, a markup nobody asked for
    {
      const events = (text) => async (_b, args, o, done) => { asks.push(args); for (const piece of text.match(/.{1,6}/gs)) o.onText(piece); done(null, JSON.stringify({ type: 'result', result: text, usage: { input_tokens: 5, output_tokens: 9 }, total_cost_usd: 0.004 })) }, grown = []
      let a1 = await routerRun.ask('Почему?', { run: (...x) => { events('**Потому** что\n- так')(...x) }, onText: (t) => grown.push(t) })
      ok(a1.text === 'Потому что\n• так' && grown.length > 1 && grown.at(-1) === 'Потому что\n• так' && routerRun.bareOk(asks.at(-1)) && !asks.at(-1).includes('--json-schema'), 'the bare head: no tools, no skills, plain words')
      grown.length = 0; a1 = await routerRun.ask('Когда у меня врач?', { run: (...x) => { events('PASS')(...x) }, onText: (t) => grown.push(t) })
      ok(a1.text === null && a1.passed === true && grown.length === 0, 'PASS is shown to nobody')
      ok((await routerRun.ask('x', { run: (_b, _a, _o, done) => done(new Error('gone')) })).text === null && !/HQ|Штаб|Fractera|matter/i.test(routerRun.PLAIN) && routerRun.PLAIN.length < 420, 'no answer is no answer; its instruction is short and says nothing of the HQ')
      ok(routerRun.letterOf('Q').letter === 'Q' && routerRun.letterOf('Q Смерть тёти').line === 'Смерть тёти' && routerRun.letterOf('A party by the sea') === null, 'the letter Q; an English article is no letter')
    }
    q = await go('Привет', async () => { throw new Error('no claude') }, [{ desk: 'answer', reply: 'Привет!' }])
    ok(q?.decision === 'block' && thought.length === 1 && sent[0].text === 'Привет!' && liveRow().letter === '?', 'the letter did not come: the thinking router alone, as before')
    ok(hook.linesOf(root, 'el1').length <= 6 && hook.linesOf(root, 'el1').some((l) => /три вещи/.test(l)), 'its own lines are kept, so the next one begins another way')
    // 1036-6: they are in another place now — the mark before the letter, and the key of the list that stands
    {
      const CHAT = '9296863226', flown = join(dir, 'lib', 'clock-moved.mjs'), told = (r) => (cmd, args) => { calls.push(args); return { status: 0, stdout: args[0] === 'scripts/clock.mjs' ? `===CLOCK_${args[1].toUpperCase()}=== ${JSON.stringify(r)}\n` : '' } }
      const at = (letter, line = '') => async (_i, { onLetter }) => { const l = { letter, m: null, moved: 'Europe/London' }; onLetter?.({ ...l, line: '' }); return { ...l, line, model: 'sonnet', start: 1, tokens: { in: 1, cw: 0, cr: 0, out: 9 }, ms: 9, first: 5, usd: 0 } }
      const clocks = () => calls.filter((c) => c[0] === 'scripts/clock.mjs'), said = '⚠️ Вчера вы находились в часовом поясе Мадрид', words = 'Прилетели, мы в Лондоне!'
      mkdirSync(join(dir, 'lib'), { recursive: true })
      let r = await go(words, at('T', 'С мягкой посадкой!'), [], { spawn: told({ road: 'moved', told: true, text: said }) })
      ok(clocks().length === 0 && sent.length === 1, 'negative: an element that does not know the command — the line of the quick router, as before')
      writeFileSync(flown, '// a stand-in')
      r = await go(words, at('T', 'С мягкой посадкой!'), [], { spawn: told({ road: 'moved', told: true, text: said }) })
      ok(r?.decision === 'block' && sent.length === 0 && thought.length === 0 && JSON.stringify(clocks()) === JSON.stringify([['scripts/clock.mjs', 'moved', 'Europe/London', '--by', words, '--chat', CHAT, '--router']]), `they landed: the question is the whole answer, no model, no second line ${JSON.stringify([r, sent, clocks()])}`)
      r = await go(words, at('T', 'С мягкой посадкой!'), [], { spawn: told({ road: 'same', told: false }) })
      ok(r?.decision === 'block' && sent.length === 1 && /посадкой/.test(sent[0].text), 'Paris after Madrid: nothing is asked, the line is said as to any word')
      r = await go(words, at('T', 'С мягкой посадкой!'), [], { spawn: told({ road: 'moved', told: false, text: said }) })
      ok(r?.decision !== 'block' ? r?.hookSpecificOutput?.additionalContext.includes(said) : sent.length === 1, `the chat did not take the question: never silence ${JSON.stringify([r, sent])}`)
      writeFileSync(join(dir, 'lib', 'engine', 'acts.mjs'), '// a stand-in')
      r = await go('Мы в Лондоне, перенеси стрижку на пять', at('D'), [], { spawn: (cmd, args) => { calls.push(args); return { status: 0, stdout: args[0] === 'scripts/clock.mjs' ? `===CLOCK_MOVED=== ${JSON.stringify({ road: 'moved', told: true, text: said })}\n` : args[1] === 'acts' ? `===PROJECTS_PLANNED=== ${JSON.stringify({ road: 'acts', did: [], ask: null, sent: true, said: ['Стрижка'], plans: [] })}\n` : '' } } })
      const order2 = calls.filter((c) => c[0] === 'scripts/clock.mjs' || c[1] === 'acts').map((c) => c[1])
      ok(r?.decision === 'block' && JSON.stringify(order2) === JSON.stringify(['moved', 'acts']), `an hour in the same message: the question stands before their diary is touched ${JSON.stringify(order2)}`)
      rmSync(join(dir, 'lib', 'engine', 'acts.mjs'))
      // the key
      const askFile = join(root, 'data', 'services', 'el1', 'channel', 'telegram', 'clock-ask.json'), never = async () => { throw new Error('the quick router ran') }, receipt = '✅ Часы идут по Лондону, сейчас 09:13.'
      const key = async (text, reply, q) => { mkdirSync(join(askFile, '..'), { recursive: true }); if (q) writeFileSync(askFile, JSON.stringify(q)); else rmSync(askFile, { force: true }); return go(text, q === null ? at('T', 'Привет') : reply?.road === 'none' ? async () => ({ letter: 'T', m: null, moved: null, line: 'Привет', ms: 1 }) : never, [], { spawn: told(reply) }) }
      const Q = { kind: 'moved', tz: 'Europe/London', was: 'Europe/Madrid', chat: CHAT }
      r = await key('Лондон · 09:12', { road: 'set', told: true, text: receipt }, Q)
      ok(r?.decision === 'block' && sent.length === 0 && JSON.stringify(clocks()) === JSON.stringify([['scripts/clock.mjs', 'press', 'Лондон · 09:12', '--chat', CHAT, '--router']]) && diaryRows().at(-1).text === receipt, `the key of the list: by code, no model, the exchange kept ${JSON.stringify([r, clocks()])}`)
      r = await key('Лондон · 09:12', { road: 'set', told: false, text: receipt }, Q)
      ok(r?.decision !== 'block' && r?.hookSpecificOutput?.additionalContext.includes(receipt), 'the receipt did not reach the chat: the agent says it, never silence')
      r = await key('Привет', { road: 'none', told: false }, Q)
      ok(r?.decision !== 'block' && sent.length === 0 && clocks().length === 1 && r?.hookSpecificOutput?.additionalContext.includes('npm run clock -- set'), `words that are no key, with nothing to do in them: the agent reads them and knows of the question ${JSON.stringify([r, sent])}`)
      r = await key('Лондон · 09:12', { road: 'set', told: true, text: receipt }, { ...Q, chat: '77' })
      ok(clocks().every((c) => c[1] !== 'press'), 'the question stands in another chat: this one is not asked')
      rmSync(askFile, { force: true }); rmSync(flown)
    }
    // the reserve: a letter that errs often is thought over first
    const jf = join(root, 'data', 'node', 'router-live', 'el1.jsonl'), was = readFileSync(jf, 'utf8')
    writeFileSync(jf, Array.from({ length: 30 }, (_, i) => JSON.stringify({ letter: 'T', after: i % 5 ? 'same' : 'new', lineMs: 1500 + i })).join('\n') + '\n')
    q = await go('Спасибо', head('T', null, 'Рад!'), [{ desk: 'answer', reply: 'Пожалуйста!' }])
    ok(thought.length === 1 && sent[0].text === 'Пожалуйста!', 'a letter led elsewhere in every fifth case is read by the thinking router first')
    writeFileSync(jf, was)
    const T = require('../lib/agent-kit/router-trust.cjs'), list = (n, bad) => Array.from({ length: n }, (_, i) => ({ letter: 'P', after: i < bad ? 'new' : 'same' }))
    ok(T.weak(list(19, 19)).size === 0 && T.weak(list(20, 3)).has('P') && !T.weak(list(20, 2)).has('P') && T.weak([...list(60, 60), ...list(60, 0)]).size === 0, 'few cases say nothing; the last sixty count, and trust is earned back')
    ok(T.weak(Array.from({ length: 40 }, () => ({ letter: 'S', after: 'new' }))).size === 0 && T.weak(Array.from({ length: 30 }, (_, i) => ({ letter: 'Q', after: i % 5 ? 'same' : 'face' }))).has('Q') && T.count([{ letter: 'P' }]).P === undefined, 'negative: S is never in reserve; a letter nobody acted on is not counted')
    rmSync(join(dir, 'lib'), { recursive: true, force: true })
  }

  const d = await hook.handle(event('Привет'), 'el1', io({ route: async () => { throw new Error('claude is gone') } }))
  ok(d === null || !d.decision, 'the router failed — the message passes to the face')

  calls.length = 0
  const e = await hook.handle(event('Купил уголки'), 'el1', io({ spawn: spawnHandFails, route: decision([{ desk: 'matter', matter: 'm1', text: 'Уголки куплены.', kind: 'talk' }]) }))
  ok(e && !e.decision, 'the executor refused — the message passes to the face')

  const spawnReplyFails = (cmd, args) => { calls.push(args); return args.includes('reply') ? { status: 1, stderr: 'no card' } : { status: 0, stdout: '' } }
  const f = await hook.handle(event('Привет! Купил уголки'), 'el1', io({ spawn: spawnReplyFails, sendImpl: sendFails, route: decision([{ desk: 'answer', reply: 'Привет!' }, { desk: 'matter', matter: 'm1', text: 'Уголки куплены.', kind: 'talk' }]) }))
  ok(f && !f.decision && /already handed to their executors: m1/.test(f.hookSpecificOutput?.additionalContext ?? ''), 'the bot refused after a hand — the face answers and is told not to hand it again')

  const g = await hook.handle({ prompt: msg('(photo)', ' image_path="/x/a.jpg"'), cwd: dir }, 'el1', io({ route: decision([{ desk: 'answer', reply: 'x' }]) }))
  ok(g === null, 'a photo is never routed, even with the switch on')

  // 993-13: a candidate carries its state and next step into the router's input (its lines always had the place for them)
  const named = [{ id: 'm1', title: 'Ремонт ящика', place: 'Дом', state: 'waiting', next: 'Ждём уголки', m: 0.6 }, { id: 'm9', title: 'Старый кран', place: 'Дом', state: 'done', m: 0.9 }]
  const cs = await hook.candidatesOf(base, 'el1', dir, 'ящик', { match: async () => ({ verdict: { named } }) })
  ok(JSON.stringify(cs) === JSON.stringify([{ id: 'm1', title: 'Ремонт ящика', place: 'Дом', state: 'waiting', next: 'Ждём уголки' }, { id: 'm9', title: 'Старый кран', place: 'Дом', state: 'done' }]), 'a candidate carries its state and next step, nothing else of the search')
  const input = routerRun.inputText({ message: 'ящик', now: '2026-12-22 04:00, Tuesday', cands: cs })
  ok(input.includes('- m1 · Дом › «Ремонт ящика» · waiting · next: Ждём уголки') && input.includes('- m9 · Дом › «Старый кран» · done'), 'the router reads each candidate\'s state, a closed one marked as closed')
  const bare = await hook.candidatesOf(base, 'el1', dir, 'ящик', { match: async () => ({ verdict: { named: [{ id: 'm1', title: 'Ремонт ящика', place: 'Дом' }] } }) })
  ok(JSON.stringify(bare) === '[{"id":"m1","title":"Ремонт ящика","place":"Дом"}]', 'negative: no state read — no state invented')

  // 993-10 item 7: a time the part names that is still ahead → the matter's next time is set by code, on this machine's clock
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const clock = { wall: '2026-12-22 06:30', tz: zone }
  ok(JSON.stringify(hook.timeOf('2026-12-26 11:00', clock)) === '{"at":"2026-12-26 11:00","wall":"2026-12-26 11:00"}', 'a moment ahead on the same clock — at and wall alike')
  ok(JSON.stringify(hook.timeOf('2026-12-26', clock)) === '{"at":"2026-12-26","wall":"2026-12-26"}', 'a day ahead with no hour stays a day — the element fills its first-check hour')
  const tokyo = hook.timeOf('2026-12-26 11:00', { wall: '2026-12-22 06:30', tz: 'Asia/Tokyo' })
  ok(tokyo && tokyo.wall === '2026-12-26 11:00' && tokyo.at === require('../lib/node/person-zone.cjs').convert('2026-12-26 11:00', 'Asia/Tokyo'), 'their 11:00 in Tokyo is the calendar\'s minute on this machine\'s clock')
  ok(hook.timeOf('2026-12-21 18:00', clock) === null && hook.timeOf('2026-12-22 06:30', clock) === null, 'negative: a moment behind or this very minute — no time set')
  ok(hook.timeOf('2026-12-22', clock) === null, 'negative: today with no hour is no time to set')
  ok(hook.timeOf('в субботу', clock) === null && hook.timeOf('2026-12-26 11:00', null) === null && hook.timeOf('', clock) === null, 'negative: a broken shape or no clock — code never invents a time')
  const timed = hook.planOf({ parts: [{ desk: 'matter', matter: 'm1', text: 'Мастер придёт в субботу в 11', kind: 'talk', when: '2026-12-26 11:00' }] }, cands, clock)
  ok(JSON.stringify(timed.hands[0].attrs) === '{"at":"2026-12-26 11:00","wall":"2026-12-26 11:00"}', 'a matter part with a time ahead carries it alone, no place needed')
  const both = hook.planOf({ parts: [{ desk: 'matter', matter: 'm1', text: 'Купил петли, поставлю завтра', kind: 'talk', place: 'Леруа', when: '2026-12-23' }] }, cands, clock)
  ok(JSON.stringify(both.hands[0].attrs) === '{"place":"Леруа","timed":true,"at":"2026-12-23","wall":"2026-12-23"}', 'a place and a day ahead ride together')
  ok(hook.planOf({ parts: [{ desk: 'matter', matter: 'm1', text: 'Купил вчера', kind: 'talk', when: '2026-12-21 18:00' }] }, cands, clock).hands[0].attrs === null, 'negative: a past time alone is no attribute at all')
  ok(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(hook.clockOf(base, 'el1').wall), 'no zone kept — the machine\'s own wall')

  // 1009: beside a time ahead — where it will be, how long, what kind of activity: by them the element asks the node's map
  const boat = { desk: 'matter', matter: 'm1', text: 'Завтра в 12 катер в Лос-Гигантесе', kind: 'talk', when: '2026-12-23 12:00', spot: ' «Лос-Гигантес» ', minutes: 150, what: 'event' }
  ok(JSON.stringify(hook.planOf({ parts: [boat] }, cands, clock).hands[0].attrs) === '{"at":"2026-12-23 12:00","wall":"2026-12-23 12:00","spot":"Лос-Гигантес","minutes":150,"what":"event"}', 'where it will be, how long and what kind ride with the time')
  ok(hook.aheadOf({ when: '2026-12-23 09:00', until: '2026-12-23 11:00' }).minutes === 120, '«с 9 до 11» is two hours')
  // Roma, 2026-12-23, Telegram 4088: two hours at a doctor's, ten minutes of them the doctor
  ok(JSON.stringify(hook.aheadOf({ when: '2026-12-24', minutes: 120, wait: 110, what: 'visit' })) === '{"minutes":120,"what":"visit","wait":110}', 'the queue rides beside the minutes it is a part of')
  ok([{ wait: 30 }, { minutes: 60, wait: 60 }, { minutes: 60, wait: 0 }, { minutes: 60, wait: '30' }].every((p) => !('wait' in hook.aheadOf({ when: '2026-12-24', ...p }))), 'negative: a queue with no whole, as long as the whole, of nothing, in words — left out')
  ok(JSON.stringify(hook.aheadOf({ when: '2026-12-23', until: '2026-12-25', minutes: 0, what: 'DROP TABLE', spot: '' })) === '{}', 'negative: days, no minutes, a broken kind and no place — nothing invented')
  ok(hook.planOf({ parts: [{ ...boat, when: '2026-12-21 12:00' }] }, cands, clock).hands[0].attrs === null, 'negative: a time behind carries none of them')
  const line = hook.readingOf({ parts: [{ desk: 'new', title: 'Катер', text: 'Катер', when: '2026-12-23 12:00', spot: 'Лос-Гигантес', what: 'event' }] })
  ok(line.includes('new «Катер» when 2026-12-23 12:00 --place "Лос-Гигантес" --what event'), 'the face gets them as the flags of its own command')
  ok(/a file at once, never a proposal — `npm run projects -- add/.test(line) && !/a file at once/.test(hook.readingOf({ parts: [{ desk: 'new', title: 'Подарок', text: 'Выбрать подарок' }] })), 'a new matter with its hour is set at once; one without an hour stays a proposal')
  // 1036-7: an hour by another city's clock — only an element whose calendar knows it hears how; the command of an older one would take the zone for a word of the title
  ok(/`--tz <its zone, as Europe\/London>`/.test(hook.readingOf({ parts: [{ desk: 'new', title: 'Встреча', text: 'Встреча в Лондоне', when: '2027-01-05 10:00', spot: 'Лондон' }] }, null, { abroad: true })) && !/--tz/.test(line), 'the clock of a place is named to an element that knows it, and to no other')
  ok(!hook.readingOf({ parts: [{ desk: 'new', title: 'Катер', text: 'Катер', spot: 'Лос-Гигантес', what: 'event' }] }).includes('--place'), 'negative: no time — no flags')

  const h = modes.routeHooks('el1')
  ok(!/route-hook/.test(h?.UserPromptSubmit[0].hooks[0].args[0] ?? 'route-hook'), 'modes reads the switch of the core it runs in, not a scratch node (negative control for the next line)')
} finally {
  rmSync(base, { recursive: true, force: true })
}

// modes in the real core: a scratch element id with its own switch, removed after
const probeId = `rt${process.pid}`
const probeDir = join(process.cwd(), 'data', 'services', probeId)
try {
  mkdirSync(probeDir, { recursive: true })
  writeFileSync(join(probeDir, 'router.json'), JSON.stringify({ on: true }))
  const h = modes.routeHooks(probeId)
  const cmd = h?.UserPromptSubmit?.[0]?.hooks?.[0]
  ok(cmd && cmd.args[0].endsWith('lib/agent-kit/route-hook.cjs') && cmd.args[1] === probeId && cmd.timeout >= 150, 'the switch on — the face gets the hook (exec form, its id, a timeout for the ladder)')
  ok(modes.routeHooks('build') === null, 'the main agent never gets it')
  // 1036-6: behind a server's wall both are one relayed name, and the door knows it
  const relay = require('../lib/agent-kit/hook-relay-run.cjs'), at = { node: '/n', relay: '/r.cjs' }, twin = relay.relayHooks(h, at)
  ok(JSON.stringify(twin.hooks.UserPromptSubmit[0].hooks[0].args) === JSON.stringify(['/r.cjs', 'clock-press']) && !twin.dropped.length && relay.NAMES.includes('clock-press') && /clock-press\.cjs$/.test(relay.planOf(process.cwd(), 'clock-press', probeId).script), 'a walled session: the router\'s hook is relayed as the hand of the clock\'s key')
} finally {
  if (existsSync(probeDir)) rmSync(probeDir, { recursive: true, force: true })
}

if (bad) { console.log(`===ROUTE_HOOK_FAIL=== ${bad}`); process.exit(1) }
console.log('===ROUTE_HOOK_OK=== one plain message routed; answer · ask · matter by code with the face blocked; everything else to the face with the reading')
