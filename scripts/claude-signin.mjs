// npm run claude-signin -- <element id | build>
// 910-8 (Roma 2026-12-05, Telegram 3813): «в Telegram приложении ты должен рисовать такую же точно форму какая существует у нас веб
// браузере … я в Telegram копирую код и ухожу из Telegram в браузер … возвращаюсь с ключом обратно в Telegram и вставляю в Telegram».
// ✗ that morning a server's main agent sent him a button into the panel's web page — the browser form lost its step on the way back.
// Every agent that needs a person to sign an account in to Claude sends THIS: a web_app button into the FORM in Telegram (the Pult's window
// through the main bot; the element's own bot for its own account or a native's), never a link to a browser page. No model.
import { createRequire } from 'node:module'

const req = createRequire(import.meta.url)
const ROOT = process.cwd()
const id = String(process.argv[2] ?? '').trim()
const fail = (why) => { console.log(`===CLAUDE_SIGNIN_FAILED=== ${why}`); process.exit(1) }
if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(id)) fail('usage: npm run claude-signin -- <element id | build>')
const tg = req('../lib/node/person-asks-telegram.cjs')
const line = req('../lib/agent-kit/stop-line.cjs')
const state = req('../lib/agent-kit/claude-state.cjs')
if (id !== 'build' && !((req('../lib/web4-items/element-app.cjs').readRegistry(ROOT).services ?? []).some((e) => e?.id === id))) fail(`no element «${id}» in the registry`)
const login = state.loginOf(ROOT, id) === 'node' ? 'node' : 'own'
// the element's own bot for its own account (or a native's); the node's account of a custom element — only the architect, the main bot
let bot = tg.botFor(ROOT, id)
let markup = bot ? line.signInButton(ROOT, bot.service, id, tg.langOf(ROOT, bot.service), login) : null
if (!markup && bot?.service !== 'build') { bot = tg.botFor(ROOT, 'build'); markup = bot ? line.signInButton(ROOT, 'build', id, tg.langOf(ROOT, 'build'), login) : null }
if (!bot) fail('no bot connected — the person signs in on the page «Подписка Claude Code» of the panel')
if (!markup) fail('the node has no HTTPS address for the form — the person signs in on the page «Подписка Claude Code» of the panel')
const lang = tg.langOf(ROOT, bot.service)
const name = id === 'build' ? null : req('../lib/web4-items/name-file.cjs').displayName(id, { root: ROOT })
const W = {
  ru: (n) => `Вход в Claude${n ? ` для «${n}»` : ' для узла'}: нажми кнопку — форма откроется прямо в Telegram. Ссылку скопируешь там, вставишь в браузер, где вошёл в claude.ai, а ключ вставишь обратно в ту же форму.`,
  en: (n) => `Sign in to Claude${n ? ` for «${n}»` : ' for the node'}: press the button — the form opens right in Telegram. Copy the link there, paste it into the browser where you are signed in to claude.ai, and paste the key back into the same form.`,
}
const text = (W[lang] ?? W.en)(name)
let sent = 0
for (const chat of bot.chats) {
  const r = await fetch(`https://api.telegram.org/bot${bot.token}/sendMessage`, { // 639: остаётся — the person has to act on it
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text, reply_markup: markup, link_preview_options: { is_disabled: true } }), signal: AbortSignal.timeout(10_000),
  }).catch(() => null)
  if ((r ? await r.json().catch(() => null) : null)?.ok) sent++
}
if (!sent) fail(`Telegram did not take the message (${bot.chats.length} chat(s) of the bot ${bot.service})`)
console.log(`===CLAUDE_SIGNIN_SENT=== the form for «${id}» through the bot ${bot.service} — ${sent} chat(s); the button opens ${markup.inline_keyboard[0][0].web_app.url.replace(/\?.*$/, '?…')}`)
