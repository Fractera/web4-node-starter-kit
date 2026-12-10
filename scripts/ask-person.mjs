// npm run ask-person -- "<what to do, in the person's language>" [--href </ru/…|https://…>] [--why "<why only the person>"]
//   [--hint "<what may pop up on the way and what to press>"] [--copy "<a command the person pastes — the window gives it a copy button>"]
//   874: a one-line command is copied as `! <command>` (ready for Claude Code's prompt); `--copy-text "<plain text>"` — copied as written
//   [--secret server-root --host <ip> [--port 22]]   768: the person types the server's root password in the window's masked field
//   [--secret element-admin --element <id>]   778-3: the admin of a custom element — e-mail and password, or «Пропустить» (the birth puts it itself)
//   [--secret github [--element <id>]]   938: the node's GitHub key (or that element's own) — GitHub checks it; a key that may write to
//                                       Fractera's own repository never becomes the node's key
//   [--action autostart]   781-5: the window's button turns the autostart on (the core writes the LaunchAgent); «Готово» is that press
//   [--report <file name>]   877-3: a creator report waiting in data/node/creator-reports — «Открыть» shows it, «Отправить» / «Не отправлять»
//   [--check claude:<id>]   833-6: «Готово» closes the window only when that element's own Claude account is signed in
//   [--check delete:<id>]   903-2: the window deletes the element inside Telegram by its typed name (never --href to the danger zone)
//   [--check tag:<custom|native>:<vX.Y.Z>]   893-3: a release card — the node closes it itself when the tag is on GitHub
//   [--run "bash logs/<file>.sh [args]"]   893-4: «Выполнить» in the Telegram Pult — the node runs exactly this script on the person's press
//                (its text shown, its sha256 fixed now; no sudo); the command is also the card's copy for the terminal
//   [--answer]   901-2: the card's window has a text field — the person's answer comes back in your wake line (person-done)
//   [--signin]   777: «sign in as the architect» — the button's link is built by the node's one builder (lib/auth/sign-in-link.cjs):
//                the sign-in form with the way back to the same panel page on the node's own domain; never an --href of yours
// npm run ask-person -- checklist "<title>" --step "<step 1>" --step "<step 2>" …   945 (Roma 239): several linked steps are ONE checklist —
//   it prints its id; then the card of the step that can be done now: npm run ask-person -- --checklist <id> --step <n> "<the card's words>" …
//   The card carries the checklist (✅ done, 🔴 not yet, «шаг N из M»); the next card goes in your next answer, after this one is checked
//   done. npm run ask-person -- checklist-done <id> <n> — a step done without a card (you did it yourself).
//   [--after <card id>]   945: the card waits until that card closes (not shown, not sent until then)
// npm run ask-person -- list | drop <id> | done <id> | again <id> "<what is wrong>"
//   893-3 (Roma 2860): a card the node cannot check itself is never closed by the person's press — the press shows «Проверяю…» and
//   wakes you; check by effect, then `done <id>` (the card disappears) or `again <id> "<why>"` (the card shows your words and waits)
// Node step 761-16: a step needs the person's own hands — the request shows at the bottom of every page of the panel until «Готово»,
// and that press wakes you with the node line `person-done`. Never a chat line instead (the owner, 2026-11-16).
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const asks = req(join(ROOT, 'lib', 'node', 'person-asks.cjs'))
const lists = req(join(ROOT, 'lib', 'node', 'person-lists.cjs'))
const tg = req(join(ROOT, 'lib', 'node', 'person-asks-telegram.cjs'))
const args = process.argv.slice(2)
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v ?? null }
const has = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true }

if (args[0] === 'list') {
  // 945: whether the person sees each card now (one per asker), and the open checklists
  const q = asks.queue(ROOT)
  const shown = new Set(q.shown.map((a) => a.id))
  const open = [...q.shown, ...q.waiting]
  console.log(open.length ? open.map((a) => `${a.id} · ${a.at.slice(11, 16)} UTC · ${shown.has(a.id) ? 'SHOWN' : 'queued'} · ${a.by && a.by !== 'build' ? `${a.by} · ` : ''}${a.text}${a.href ? ` → ${a.href}` : ''}`).join('\n') : 'no open requests')
  for (const l of lists.openOf(ROOT, 'build')) console.log(`checklist ${l.id} «${l.title}»: ${l.steps.map((x, i) => `${x.doneAt ? '✅' : '🔴'} ${i + 1}. ${x.text}${x.card ? ` [${x.card}]` : ''}`).join(' · ')}`)
} else if (args[0] === 'checklist') {
  // 945-6 (Roma 239: «вместо этого он должен предоставить чеклист»): the steps in their order — the first is the one the others need
  const steps = []
  for (let v = flag('--step'); v != null; v = flag('--step')) steps.push(v)
  const title = args.slice(1).join(' ').trim()
  try {
    if (steps.length < 2) throw new Error('a checklist has two or more --step "<words>" — one step is one card')
    const l = lists.create(ROOT, { by: 'build', title, steps })
    console.log(`===CHECKLIST=== ${l.id} «${l.title}» — ${l.steps.map((x, i) => `${i + 1}. ${x.text}`).join(' · ')}. Now ONE card — the step that can be done now: npm run ask-person -- --checklist ${l.id} --step 1 "<the card's words>" … The card carries the checklist (✅/🔴, «шаг 1 из ${l.steps.length}»); the next card goes in your next answer, after this one is checked done. Never all the cards at once.`)
  } catch (e) { console.log(`===ASK_REFUSED=== ${e instanceof Error ? e.message : e}`); process.exitCode = 1 }
} else if (args[0] === 'checklist-done') {
  const ok = lists.stepDone(ROOT, args[1] ?? '', { n: Number(args[2]) })
  console.log(ok ? `===STEP_DONE=== ${args[1]} step ${args[2]} ✅ — the next card carries it` : '===STEP_NOT_FOUND=== no open step with this number in this checklist')
  if (!ok) process.exitCode = 1
} else if (args[0] === 'done') {
  // the person pressed «Готово · <id>» in Telegram and it reached you as their message: close it here (you are awake — no wake)
  const id = tg.doneId(args.slice(1).join(' ')) ?? args[1] ?? ''
  // 768: a key is saved only by the window's field — «Готово» without it would close the request with nothing written
  const waits = asks.open(ROOT).find((x) => x.id === id)?.secret?.kind
  if (waits === 'env' || waits === 'element-admin') { console.log(`===ASK_REFUSED=== ${id} waits for ${waits === 'env' ? 'a key' : 'the admin\'s e-mail and password (or «Пропустить»)'} typed in the window — it closes itself when the person saves it`); process.exit(1) }
  const a = asks.done(ROOT, id)
  const sent = a ? await tg.closed(ROOT, a, 'taken').catch((e) => String(e)) : null
  console.log(a ? `===ASK_DONE=== ${a.id} «${a.text}» — the window is closed (telegram: ${sent}); check the result yourself, then go on` : `===ASK_ALREADY=== ${id} is not open (closed in the panel already, or unknown) — tell the person it was already done`)
} else if (args[0] === 'again') {
  const a = asks.again(ROOT, args[1] ?? '', args.slice(2).join(' '))
  console.log(a ? `===ASK_AGAIN=== ${a.id} — the card shows «${a.again ?? ''}» and waits for the person again` : '===ASK_NOT_FOUND===')
  if (!a) process.exitCode = 1
} else if (args[0] === 'drop') {
  // 922-0 (2026-12-07): two «Выполнить» cards were dropped AFTER the person's press had run them — 1.3.30 went out twice under one
  // number. A card whose run log exists ran (or runs): it is never dropped; read the log and close it with `done`.
  const ran = join(ROOT, 'logs', `run-${String(args[1] ?? '').replace(/[^a-z0-9]/gi, '')}.log`)
  if (args[1] && existsSync(ran)) {
    const tail = readFileSync(ran, 'utf8').trim().split('\n').slice(-2).join(' | ')
    console.log(`===ASK_ALREADY_RAN=== ${args[1]} — the person's press already ran it (logs/run-${args[1]}.log: ${tail}); not dropped — check the result, then npm run ask-person -- done ${args[1]}`)
    process.exit(1)
  }
  const a = asks.drop(ROOT, args[1] ?? '')
  const sent = a ? await tg.closed(ROOT, a, 'dropped').catch((e) => String(e)) : null
  console.log(a ? `===ASK_DROPPED=== ${a.id} (telegram: ${sent})` : '===ASK_NOT_FOUND===')
  if (!a) process.exitCode = 1
} else {
  const signin = has('--signin') ? 'architect' : null
  const answer = has('--answer')
  // 833-6: `--check claude:<id>` — «Готово» closes it only when that element's own Claude account is signed in
  const check = flag('--check')
  const runCmd = flag('--run')
  const href = flag('--href')
  const why = flag('--why')
  const hint = flag('--hint')
  const copyText = flag('--copy-text')
  const copy = copyText ?? flag('--copy')
  const action = flag('--action')
  // 768: the root password of a server, typed by the person in the window and posted by their browser to the launch door
  // 877-3: `--report <file name>` — a creator report waiting in data/node/creator-reports: the window opens it, «Отправить» / «Не отправлять»
  const report = flag('--report')
  const secretKind = flag('--secret')
  const host = flag('--host')
  const port = flag('--port')
  const element = flag('--element')
  // 945: the card of a checklist's step, and a card that waits for another
  const checklist = flag('--checklist')
  const stepN = flag('--step')
  const after = flag('--after')
  try {
    // 778-3: the admin of a custom element — its own module puts the request (the role from the registry, the name for people)
    if (secretKind === 'element-admin') {
      const out = await req(join(ROOT, 'lib', 'node', 'element-admin-ask.cjs')).askElementAdmin(ROOT, element ?? '')
      if (!out.ok) throw new Error(`--secret element-admin --element <id>: ${out.reason}`)
      console.log(`===ASK_PUT=== ${out.id}${out.already ? ' (already waiting)' : ''} — the admin of ${element}: the window in the panel${out.telegram ? ', and in Telegram with the form' : ''}; the e-mail and the password go straight to the sign-in, or «Пропустить» leaves the role to the architect. Nobody is woken when it closes.`)
      process.exit(0)
    }
    if (secretKind && secretKind !== 'server-root' && secretKind !== 'openai' && secretKind !== 'github') throw new Error(`--secret ${secretKind}: the main agent asks server-root (--host <ip> [--port 22]), openai (the node's OpenAI key), github (the node's GitHub key, or --element <id> for that element's own) or element-admin (--element <id>); an element's key is asked by that element`)
    // 938: the GitHub key — the node's, or an element's own with --element; the kind's rules (the Fractera guard) live in person-secrets
    const secret = secretKind === 'openai' ? { kind: 'openai' } : secretKind === 'github' ? { kind: 'github', ...(element ? { element } : {}) } : secretKind ? { kind: 'server-root', host, port: port ? Number(port) : 22 } : null
    if (signin && href) throw new Error('--signin builds its own link (the way back to the panel on the domain): drop --href')
    // 893-3 (✗ 2026-12-02 12:08: `ask-person -- --help` put a window titled «--help» in front of Roma): a text that is a flag is refused
    if (/^--?[a-z]/i.test(args.join(' ').trim()) || !args.join(' ').trim()) throw new Error('the text is the request in the person\'s words; usage — the lines at the top of scripts/ask-person.mjs')
    let run = null
    if (runCmd != null) {
      const p = req(join(ROOT, 'lib', 'node', 'person-run.cjs')).parse(ROOT, runCmd)
      if (!p.ok) throw new Error(`--run: ${p.reason}`)
      run = p.run
    }
    if (checklist != null && stepN == null) throw new Error('--checklist <id> goes with --step <n>: the card of that step')
    const a = asks.add(ROOT, { text: args.join(' '), href, why, hint, copy: copy ?? (run ? run.cmd : null), literal: copyText != null, report, secret, signin, action, check, run, answer, checklist, step: stepN, after })
    const t = await tg.announce(ROOT, a)
    if (t.sent) asks.setTg(ROOT, a.id, { via: t.via, sent: t.sent })
    const how = a.secret?.kind === 'openai' ? ' The person types the key in the window or in the Telegram form (never in a chat); OpenAI checks it live, saving wakes you (person-done).' : a.secret?.kind === 'github' ? ' The person types the key in the window or in the Telegram form (never in a chat); GitHub checks it first, a key that may write to Fractera\'s own repository never becomes the node\'s key; saving wakes you with the login and the write right (person-done).' : a.secret ? ' The person types the password in the window\'s masked field (never in a chat); their browser opens the visit, and «Сохранить» wakes you (person-done).' : ''
    // 893: a card opens its window; only a checked success closes it
    const closes = a.secret || a.action || a.market || a.check ? 'it closes by its own check' : `their «Я выполнил — проверить» only claims it and wakes you (person-done): check by effect, then npm run ask-person -- done ${a.id} or again ${a.id} "<what is wrong>"`
    // 945-2 (Roma 140: «один ответ одна задача с кнопкой»): one card per asker — say only the first task; this one comes after it
    const q = asks.queue(ROOT, { by: 'build' })
    if (!q.shown.some((x) => x.id === a.id)) {
      const front = q.shown.find((x) => asks.rankOf(x) >= 2) ?? q.shown[0] ?? null
      console.log(`===ASK_QUEUED=== ${a.id} — the person sees ONE card at a time, and now it is ${front ? `«${front.text}» (${front.id})` : 'one that waits for another first'}; yours waits unseen and unsent and comes by itself right after it closes. In your answer name only that first task — never a list of tasks. Drop yours if it is not needed any more: npm run ask-person -- drop ${a.id}.`)
      process.exit(0)
    }
    const v = lists.view(ROOT, a)
    console.log(`===ASK_PUT=== ${a.id}${v ? ` — step ${v.step} of ${v.of} of «${v.title}», the checklist rides it` : ''} — a card in the panel and the Pult's «Ждёт подтверждения»${a.run ? ', with «Выполнить» in the Pult' : ''}${a.answer ? ', with a text field for the answer (it comes back in the wake line)' : ''}; ${closes}.${how}${t.sent ? ` Telegram (${t.detail}) — ${a.secret && t.via ? 'its form button «Ввести здесь, в Telegram»' : 'its «📲 Открыть» into the window when the node has an HTTPS address'}.` : ' No Telegram bot: the panel alone.'} The card is the last word in that chat: send your summary BEFORE ask-person, nothing after it (a later reply moves the card down — 915-10).`)
  } catch (e) {
    console.log(`===ASK_REFUSED=== ${e instanceof Error ? e.message : e}`)
    process.exitCode = 1
  }
}
