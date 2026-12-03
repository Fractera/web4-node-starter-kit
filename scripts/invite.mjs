// FREE ELEMENTS FOR THE MAIN AGENT (node step 894-4). Roma, 2026-12-02, Telegram 2966: «если архитектор говорит … давай любой свободный
// элемент привяжем к новому пользователю, то ты отвечаешь и показываешь … несколько кнопок … не больше трёх … первые три случайные … если
// он сказал дай мне редиску то … кнопку которая будет называться активировать редиску».
//   npm run invite -- --list            the free elements (id · name), nothing sent
//   npm run invite -- --any             ONE message in the architect's chat with up to three buttons «Активировать «<name>»» (random free ones)
//   npm run invite -- <element>         the same with one button for that element; not free → said why (`--free` makes it free first,
//                                       when nobody holds it — the architect's own word «отложить» said in chat)
//   npm run invite -- <element> --mine  904-2: «для себя» — the architect keeps it (no longer free); prints its sign-in card's command
// Each button opens the Pult on that element's invitation window (the QR, the link, share, print). The node's bot sends it — no model;
// the message stays (639: a result). No element is named here by its id to the person — the buttons carry names.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const req = createRequire(import.meta.url)
const invites = req(join(ROOT, 'lib', 'node', 'invites.cjs'))
const asksTg = req(join(ROOT, 'lib', 'node', 'person-asks-telegram.cjs'))
const paths = req(join(ROOT, 'lib', 'web4-items', 'paths.cjs'))
const props = req(join(ROOT, 'lib', 'web4-items', 'element-props.cjs'))
const names = req(join(ROOT, 'lib', 'web4-items', 'name-file.cjs'))

const args = process.argv.slice(2)
const registry = JSON.parse(readFileSync(join(ROOT, 'WEB4-ITEMS-REGISTRY', 'web4-items.json'), 'utf8'))
const entryOf = (id) => (registry.services ?? []).find((s) => s?.id === id) ?? null
function nameOf(id) {
  const e = entryOf(id)
  try {
    const dir = paths.entryDir(e)
    const p = dir ? props.readElementProps(dir) : null
    return names.displayName(id, { root: ROOT, passportName: typeof p?.name === 'string' ? p.name : null, address: e?.address ?? id }) || id
  } catch { return id }
}
const lang = asksTg.langOf(ROOT, 'build') === 'ru' ? 'ru' : 'en'
const W = {
  ru: { one: '🎟 Приглашение в «{name}» — нажмите, откроется QR и ссылка:', many: '🎟 Свободные элементы — нажмите любой, откроется его приглашение с QR:', act: 'Активировать «{name}»' },
  en: { one: '🎟 The invitation to «{name}» — press it to open the QR and the link:', many: '🎟 Free elements — press one to open its invitation with the QR:', act: 'Activate «{name}»' },
}[lang]

async function send(ids) {
  const b = asksTg.bot(ROOT, 'build')
  if (!b) { console.log('===INVITE_FAILED=== no main bot'); process.exit(1) }
  const rows = ids.map((id) => { const url = asksTg.pultOpenUrl(ROOT, lang, 'invite', id); return url ? [{ text: W.act.replace('{name}', nameOf(id)), web_app: { url } }] : null }).filter(Boolean)
  if (!rows.length) { console.log('===INVITE_FAILED=== the node has no HTTPS address of its own — invitations need its domain'); process.exit(1) }
  const text = ids.length === 1 ? W.one.replace('{name}', nameOf(ids[0])) : W.many
  let sent = 0
  for (const chat of b.chats) {
    try {
      const r = await fetch(`https://api.telegram.org/bot${b.token}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text, reply_markup: { inline_keyboard: rows } }), signal: AbortSignal.timeout(15_000) }) // 639: остаётся
      if ((await r.json()).ok) sent++
    } catch { /* the next chat */ }
  }
  console.log(sent ? `===INVITE_SENT=== ${ids.map(nameOf).join(', ')} — a message with ${rows.length} button(s) is in the architect's chat; say one line, the buttons are there` : '===INVITE_FAILED=== Telegram refused the message')
}

if (args[0] === '--list') {
  const free = invites.freeList(ROOT)
  console.log(free.length ? free.map((id) => `${id} · ${nameOf(id)}`).join('\n') : 'no free elements — an element becomes free by «Отложить активацию» in its admin card (or `npm run invite -- <id> --free`)')
} else if (args[0] === '--any') {
  const free = invites.freeList(ROOT)
  if (!free.length) { console.log('===INVITE_NONE=== no free elements — create one, then «Отложить активацию» in its admin card'); process.exit(0) }
  const pick = [...free].sort(() => Math.random() - 0.5).slice(0, 3)
  await send(pick)
} else if (args[0] && !args[0].startsWith('--')) {
  const id = args[0]
  const e = entryOf(id)
  if (!e || e.kind !== 'user') { console.log(`===INVITE_REFUSED=== ${id}: ${e ? 'a native element has no admin of its own' : 'no such element'}`); process.exit(1) }
  // 904-2: «для себя» — the architect keeps the free element; then its own Claude sign-in card (never before this answer)
  if (args.includes('--mine')) {
    const was = invites.unfree(ROOT, id).was
    const sub = req(join(ROOT, 'lib', 'agent-kit', 'claude-account.cjs'))
    const none = sub.accountOf(ROOT, id) === 'none'
    console.log(`===INVITE_MINE=== «${nameOf(id)}» is the architect's now${was ? '' : ' (it was not free)'}${none ? ` — put its sign-in card: npm run ask-person -- --check claude:${id} "<«Подключите «${nameOf(id)}» свою подписку Claude», the person's language>"` : ' — its Claude account is signed in already'}`)
    process.exit(0)
  }
  if (!invites.isFree(ROOT, id)) {
    if (!args.includes('--free')) { console.log(`===INVITE_NOT_FREE=== «${nameOf(id)}» is not free (its admin is set, or it was never deferred). Free it only on the architect's word: npm run invite -- ${id} --free`); process.exit(1) }
    const f = invites.free(ROOT, id)
    if (!f.ok) { console.log(`===INVITE_REFUSED=== «${nameOf(id)}»: ${f.reason}`); process.exit(1) }
  }
  await send([id])
} else {
  console.log('npm run invite -- --list | --any | <element> [--free | --mine]')
  process.exit(2)
}
