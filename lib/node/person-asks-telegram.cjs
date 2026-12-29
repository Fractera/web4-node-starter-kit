// THE PERSON'S ACTION REQUEST IN TELEGRAM (node step 761-16b). The owner, 2026-11-16: «если в этот момент я нахожусь с тобой в чате
// Telegram можешь ли ты прислать мне соответствующий запрос в чат требующие перейти на компьютер чтобы выполнить действия?» → «Да, строй,
// вариант (а)». The same request as the panel's window goes as ONE message of the asker's bot (the main agent's, or an element's own —
// an element without a bot speaks through the main one, the person is the same). 826: it carries no button — the person confirms in the
// Pult's «Ждёт вас» (the owner, Telegram 557); «Готово · <id>» typed or left on an older keyboard is still taken (doneId below).
// 🔒 Why a reply keyboard and not an inline button: while an agent's session runs, its bot is read by the Claude Code channel, not by the
// node — an inline button's press would never reach the node; a reply button is a plain message «Готово · <id>», and it reaches the
// running agent through its channel (the agent closes the request: `npm run ask-person -- done <id>`) or the node when the session is off.
// No model; the message stays (639: a request is never a vanishing line).
const fs = require('node:fs')
const path = require('node:path')
const asks = require('./person-asks.cjs')
const webapp = require('./telegram-webapp.cjs')

const tgDir = (root, service) => path.join(root, 'data', 'services', service, 'channel', 'telegram')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const WORDS = {
  ru: { answer: '✍️ Ответ пишется в окне карточки («📲 Открыть»): можно надиктовать голосом, он сразу придёт агенту.', title: 'Нужно ваше действие', asks: '{name} просит', why: 'Почему вы', hint: 'Подсказка', computer: 'Это делается на компьютере — в пульте узла.', local: 'откроется только на компьютере узла', secret: 'Это вводится в окне на компьютере, в поле со скрытым вводом. Ключ или пароль сюда в чат не присылайте.', secretTg: 'Нажмите «Ввести здесь, в Telegram» — откроется форма со скрытым полем, ключ уйдёт прямо в узел, мимо чата. Или в окне пульта на компьютере. В чат ключ не присылайте.', secretRoot: 'Пароль сервера вводится только на компьютере — в окне пульта. Сюда в чат его не присылайте.', enter: '🔒 Ввести здесь, в Telegram', openWin: '📲 Открыть', pressWin: 'Откройте карточку — там всё нужное и кнопка проверки. Закроется она только когда результат проверен.', saved: '✓ Ключ {name} сохранён{tail}: «{text}»', secretAdminTg: 'Нажмите «Ввести здесь, в Telegram» — откроется форма: e-mail и пароль администратора уйдут прямо во вход узла, мимо чата. Или в окне пульта на компьютере. Пароль сюда в чат не присылайте.', adminSet: '✓ Администратор элемента «{label}» назначен', adminSkipped: '✓ Пропущено: администратор элемента «{label}» — только вы', adminDeferred: '✓ «{label}» — свободный элемент: он ждёт человека. В Пульте он внизу списка «Ваши» — нажмите, и откроется приглашение с QR.', action: 'Это делается одной кнопкой «Включить автозапуск» — в Пульте узла (кнопка меню этого бота) или в окне пульта на компьютере. «Готово» здесь не нужно: нажатие само закроет запрос.', open: 'Где', press: 'Сделали — подтвердите в Пульте: кнопка меню этого бота, раздел «Ждёт вас».', done: 'Готово', closed: '✓ Закрыто в пульте: «{text}»', paid: '✓ Оплата получена — стартеры ставятся в проект. Заказ: «{text}»', pay: 'Оплатить', paidCheck: 'Я оплатил — проверить', marketPress: 'После оплаты нажмите «Я оплатил — проверить» — узел сам спросит магазин и поставит стартер.', notPaidYet: 'Оплаты пока нет. Ссылка на оплату действует до {until} UTC. Заказ: «{text}»', installed: '✓ Установлен «{name}»: {link}', installFailed: '✗ «{name}» не установился: {reason}. Повторить можно бесплатно — «Купленные» в «Маркетплейсе».', dropped: '✓ Запрос снят, ничего делать не нужно: «{text}»', taken: '✓ Принято: «{text}»',
    // 945 (Roma 239, the mock he accepted 245): the checklist of linked steps rides the card of the current step
    pressDeployStops: 'Откройте карточку и нажмите «Развернуть». На время сборки сайт остановится и откроется уже с новой версией.',
    pressDeploy: 'Откройте карточку и нажмите «Развернуть». Сайт всё время открыт: пока собирается новая версия, люди видят прежнюю.', deployMore: 'и ещё изменений: {n}',
    stepOf: 'шаг {n} из {of}', now: '← сейчас', stepLine: 'Мы на шаге {n} из {of} — откройте, пожалуйста, эту карточку 👇', passed: '✅ «{title}» пройден: {of} из {of}' },
  en: { answer: '✍️ The answer is written in the card\'s window («📲 Open»), by voice too; it goes straight to the agent.', title: 'Your action is needed', asks: '{name} asks', why: 'Why you', hint: 'Hint', computer: 'This is done on the computer — in the node\'s panel.', local: 'opens on the node’s machine only', secret: 'This is typed in the window on the computer, in a masked field. Never send a key or a password here in the chat.', secretTg: 'Press «Enter here, in Telegram» — a form with a masked field opens, the key goes straight to the node, not through the chat. Or in the panel\'s window on the computer. Never send the key here in the chat.', secretRoot: 'A server password is typed only on the computer — in the panel\'s window. Never send it here in the chat.', enter: '🔒 Enter here, in Telegram', openWin: '📲 Open', pressWin: 'Open the card — everything it needs and the check button are there. It closes only once the result is checked.', saved: '✓ Key {name} saved{tail}: «{text}»', secretAdminTg: 'Press «Enter here, in Telegram» — a form opens: the admin\'s e-mail and password go straight to the node\'s sign-in, not through the chat. Or in the panel\'s window on the computer. Never send the password here in the chat.', adminSet: '✓ The admin of the element «{label}» is set', adminSkipped: '✓ Skipped: the admin of the element «{label}» is you alone', adminDeferred: '✓ «{label}» is a free element: it waits for a person. In the Pult it stands at the bottom of «Yours» — tap it to open the invitation with its QR.', action: 'This is one button, «Turn the autostart on» — in the node\'s Pult (this bot\'s menu button) or in the panel\'s window on the computer. No «Done» here: the press closes the request itself.', open: 'Where', press: 'Done? Confirm it in the Pult: this bot\'s menu button, section «Waiting for you».', done: 'Done', closed: '✓ Closed in the panel: «{text}»', paid: '✓ Payment received — the starters are being installed in the project. Order: «{text}»', pay: 'Pay', paidCheck: 'I paid — check', marketPress: 'After paying press «I paid — check» — the node asks the store itself and installs the starter.', notPaidYet: 'No payment yet. The payment link works until {until} UTC. Order: «{text}»', installed: '✓ Installed «{name}»: {link}', installFailed: '✗ «{name}» did not install: {reason}. Repeat it for free — «Купленные» in the marketplace.', dropped: '✓ Request withdrawn, nothing to do: «{text}»', taken: '✓ Taken: «{text}»',
    pressDeployStops: 'Open the card and press «Deploy». The site stops for the build and opens with the new version.',
    pressDeploy: 'Open the card and press «Deploy». The site stays open: while the new version is built, people see the previous one.', deployMore: 'and {n} more changes',
    stepOf: 'step {n} of {of}', now: '← now', stepLine: 'We are at step {n} of {of} — please open this card 👇', passed: '✅ «{title}» done: {of} of {of}' },
}

function bot(root, service) {
  let token = ''
  let chats = []
  // 839-8: the node's own copy first — a walled session's plugin owns `.env` and closes it to the node
  for (const f of ['.token.node', '.env']) {
    if (token) break
    try { token = (fs.readFileSync(path.join(tgDir(root, service), f), 'utf8').match(/^TELEGRAM_BOT_TOKEN=(.+)$/m)?.[1] ?? '').trim() } catch { /* next */ }
  }
  try { chats = (JSON.parse(fs.readFileSync(path.join(tgDir(root, service), 'access.json'), 'utf8')).allowFrom ?? []).map(String) } catch { /* nobody */ }
  return token && chats.length ? { token, chats, service } : null
}

function langOf(root, service) {
  for (const s of [service, 'build']) {
    try { const l = JSON.parse(fs.readFileSync(path.join(tgDir(root, s), 'person.json'), 'utf8')).lang; if (typeof l === 'string') return l.startsWith('ru') ? 'ru' : 'en' } catch { /* none */ }
  }
  return 'en'
}

/** The asker's bot, or the main agent's for an element without its own; null — nothing goes to Telegram. */
const botFor = (root, by) => (by && by !== 'build' ? bot(root, by) : null) ?? bot(root, 'build')

/** Where the person's panel answers: the node's own domain once the ladder connected it (any device), else this computer.
 * @returns {{ base: string, local: boolean }} */
function origin(root) {
  // 777 (measured 2026-11-17 on throughsongs.com: the zone's root is the site element — /ru/hosting/domain 404, /api/node/tg-app 401;
  // the core answers on architect.<zone>, 200): the panel's host is the activation record's `architectHostname`, the zone only when the
  // node has no site element (then the core holds the root).
  try {
    const d = JSON.parse(fs.readFileSync(path.join(root, 'logs', 'domain.json'), 'utf8'))
    if (typeof d.zone === 'string' && d.zone && typeof d.activatedAt === 'string') {
      const host = typeof d.architectHostname === 'string' && d.architectHostname ? d.architectHostname : typeof d.hostname === 'string' && d.hostname ? d.hostname : d.zone
      return { base: `https://${host}`, local: false }
    }
  } catch { /* no own domain */ }
  let port = 24680
  try { const r = JSON.parse(fs.readFileSync(path.join(root, 'logs', 'runtime.json'), 'utf8')); if (Number.isInteger(r.port)) port = r.port } catch { /* the default */ }
  return { base: `http://localhost:${port}`, local: true }
}

/** 761-16e (the owner, 2026-11-16: «если я веду несколько элементов одновременно … там должна существовать ссылка которая отправит меня
 * либо в авто авторизацию либо в руут»): every request in Telegram opens the place of the act — the page the agent gave, else the asking
 * element's page, else the panel. @returns {{ url: string, local: boolean }} */
function linkFor(root, ask, lang) {
  // 777: «sign in as the architect» — the node's one link builder, the same bases the window gets; never an address an agent typed.
  if (ask.signin === 'architect') {
    const b = require('../auth/sign-in-bases.cjs').signInBases(root)
    const url = require('../auth/sign-in-link.cjs').architectSignIn(b, `/${lang}/architect`, b.here)
    if (url) return { url, local: !b.web }
  }
  if (ask.href && !ask.href.startsWith('/')) return { url: ask.href, local: false }
  const o = origin(root)
  const p = ask.href ?? (ask.by && ask.by !== 'build' ? `/${lang}/${ask.by}` : `/${lang}`)
  return { url: `${o.base}${p}`, local: o.local }
}

/** 768-4: the node's HTTPS address a Telegram form can open — its own domain, else the live temporary address; null — none (the
 * request then leads to the window only). */
function httpsBase(root) {
  const o = origin(root)
  if (!o.local) return o.base
  try {
    const t = JSON.parse(fs.readFileSync(path.join(root, 'logs', 'tunnel.json'), 'utf8'))
    if (typeof t.url === 'string' && t.url.startsWith('https://') && !t.dead) return t.url.replace(/\/+$/, '')
  } catch { /* no tunnel */ }
  return null
}

/** The message (HTML) and its keyboard. `name` — the asking element's readable name, null for the main agent.
 * @param {{ id: string, text: string, href?: string | null, why?: string | null, hint?: string | null, copy?: string | null }} ask
 * @param {string} lang
 * @param {string | null} [name] */
/** 893-6: `pultUrl` — the Pult at this card's window (`…/api/node/tg-app?lang=…&open=ask:<id>`), null — no button. */
/** 945: the checklist's lines of a card's message — ✅ done, 🔴 not yet, the current step in bold with «← сейчас». */
function checklistLines(view, w) {
  if (!view) return []
  const head = `📋 <b>${esc(view.title)} · ${esc(w.stepOf.replace('{n}', String(view.step)).replace('{of}', String(view.of)))}</b>`
  return [head, ...view.steps.map((s, i) => (i + 1 === view.step ? `${s.done ? '✅' : '🔴'} <b>${i + 1}. ${esc(s.text)}</b>  ${esc(w.now)}` : `${s.done ? '✅' : '🔴'} ${i + 1}. ${esc(s.text)}`)), '']
}

function message(ask, lang, name = null, link = null, entryUrl = null, pultUrl = null, view = null) {
  const w = WORDS[lang] ?? WORDS.en
  const lines = [`🟠 <b>${esc(w.title)}</b>${name ? ` · ${esc(w.asks.replace('{name}', name))}` : ''}`, '', ...checklistLines(view, w), `<b>${esc(ask.text)}</b>`]
  const stepLine = view ? w.stepLine.replace('{n}', String(view.step)).replace('{of}', String(view.of)) : null
  if (ask.why) lines.push(`<i>${esc(w.why)}:</i> ${esc(ask.why)}`)
  if (ask.hint) lines.push(`<i>${esc(w.hint)}:</i> ${esc(ask.hint)}`)
  if (ask.copy) lines.push(`<pre>${esc(ask.copy)}</pre>`)
  // 1008-1: a deploy card says what changes for a visitor and that the site stays open; its window has the one button
  if (ask.deploy) lines.push('', ...ask.deploy.lines.map((l) => `• ${esc(l)}`), ...(ask.deploy.more ? [esc(w.deployMore.replace('{n}', String(ask.deploy.more)))] : []))
  // 901-2: an answer card — the text goes in its window, the chat line only says where
  if (ask.answer) lines.push('', esc(w.answer))
  // a page of the panel or a command means the computer; an https address may open on the phone as well
  if (ask.copy || (ask.href && ask.href.startsWith('/'))) lines.push(esc(w.computer))
  if (link) lines.push(`${esc(w.open)}: <a href="${esc(link.url).replace(/"/g, '&quot;')}">${esc(link.url)}</a>${link.local ? ` <i>(${esc(w.local)})</i>` : ''}`)
  else if (ask.href && !ask.href.startsWith('/')) lines.push(`${esc(w.open)}: ${esc(ask.href)}`)
  // 881-6 (round 2 on aifa.dev: «в Telegram была одна кнопка «Готово», и она ничего не сделала»): a payer's window carries two URL buttons —
  // Stripe's page and the core's one-time check door. A URL button needs no bot update, so it works while an agent session reads the bot.
  if (ask.market && ask.href && /^https:/.test(ask.href)) {
    lines.push('', esc(w.marketPress))
    if (stepLine) lines.push(esc(stepLine))
    return { text: lines.join('\n'), keyboard: { inline_keyboard: [[{ text: w.pay, url: ask.href }], ...(entryUrl ? [[{ text: w.paidCheck, url: entryUrl }]] : [])] } }
  }
  // 768: a secret is never typed in a chat — the message leads to the window and carries no «Готово» (saving closes it)
  // 768-4: an element's key may be typed in a Telegram form (a web_app button); a server password — only on the computer
  // 893-6 (Roma 2860, 2864): every card's message leads into its window in the Pult — a web_app button (it opens the node's page directly,
  // so it works while an agent session reads the bot); only the main bot's Pult, only with an https address
  const win = pultUrl ? { inline_keyboard: [[{ text: w.openWin, web_app: { url: pultUrl } }]] } : { remove_keyboard: true }
  if (ask.secret) {
    if (asks.TELEGRAM_FORM.has(ask.secret.kind) && entryUrl) {
      lines.push('', `🔒 ${esc(ask.secret.kind === 'element-admin' ? w.secretAdminTg : w.secretTg)}`)
      if (stepLine) lines.push(esc(stepLine))
      return { text: lines.join('\n'), keyboard: { inline_keyboard: [[{ text: w.enter, web_app: { url: entryUrl } }]] } }
    }
    lines.push('', `🔒 ${esc(ask.secret.kind === 'server-root' ? w.secretRoot : w.secret)}`)
    if (stepLine) lines.push(esc(stepLine))
    return { text: lines.join('\n'), keyboard: win }
  }
  // 781-5 (✗ 2026-11-18: the mirror of the autostart request offered «Готово», which closes it without the act): a request whose button
  // does the act leads to that button — the Pult or the panel's window — and carries no «Готово».
  if (ask.action) {
    lines.push('', esc(w.action))
    if (stepLine) lines.push(esc(stepLine))
    return { text: lines.join('\n'), keyboard: win }
  }
  // 826 (the owner, Telegram 557: «в этой кнопке написано слово готово а потом шифровка … Если ты хочешь чтобы я подтверждал какой-то
  // действие? Так у нас для этого есть раздел ждёт вас»): no reply button with the request's id — the message tells, the Pult's
  // «Ждёт вас» confirms; `remove_keyboard` also takes away a «Готово · <id>» button an older message left.
  // 945: in a checklist the step line leads into the window (the mock Roma accepted); without the Pult's https address the press line stays
  if (stepLine && pultUrl) lines.push(...(ask.answer ? [] : ['']), esc(stepLine))
  else lines.push('', esc(pultUrl ? (ask.deploy ? (ask.deploy.open === false ? w.pressDeployStops : w.pressDeploy) : w.pressWin) : w.press), ...(stepLine ? [esc(stepLine)] : []))
  return { text: lines.join('\n'), keyboard: win }
}

/** 947: edit a card's message in place (its text and its buttons). */
async function edit(token, body) {
  const r = await fetch(`https://api.telegram.org/bot${token}/editMessageText`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) })
  const j = await r.json().catch(() => null)
  return j?.ok || /message is not modified/i.test(String(j?.description ?? '')) ? { ok: true } : { ok: false, why: j?.description ?? `HTTP ${r.status}` }
}

/** 993-7: delete a card's message (Bot API: own messages younger than 48 h). */
async function del(token, chat, id) {
  const r = await fetch(`https://api.telegram.org/bot${token}/deleteMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chat, message_id: id }), signal: AbortSignal.timeout(10_000) }).catch(() => null)
  const j = r ? await r.json().catch(() => null) : null
  return j?.ok === true
}

/** 993-7 (Roma 2026-12-21, Telegram 3403: «я уже выполнил действия а у нас всё ещё требует снова и снова его выполнять … должны исчезать в
 *  течение нескольких секунд»): the press claims a card — its Telegram message leaves the feed at once; «Проверяю…» lives in the window.
 *  The asker's `again` sends it anew; `done` has nothing left to say there. */
async function vanish(root, ask) {
  const b = ask?.tg?.via ? bot(root, ask.tg.via) : null
  if (!b) return 'no-bot'
  const out = []
  for (const [chat, mid] of Object.entries(ask.tg?.msgs ?? {})) out.push(Number.isInteger(mid) && await del(b.token, chat, mid) ? 'deleted' : 'kept')
  asks.setTgVanished(root, ask.id, true)
  return out.join(', ') || 'no-message'
}

async function send(token, body) {
  // 639: остаётся — a request waits for the person; it never vanishes
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000),
  })
  const j = await r.json().catch(() => null)
  return j?.ok ? { ok: true, id: j.result?.message_id } : { ok: false, why: j?.description ?? `HTTP ${r.status}` }
}

/** Send the request to the person's Telegram. Returns { sent, via, detail } — `sent: 0` when no bot is connected (the window alone).
 * @param {string} root
 * @param {{ id: string, text: string, href?: string | null, why?: string | null, hint?: string | null, copy?: string | null, by?: string }} ask
 * @param {string | null} [name] */
async function announce(root, ask, name = null) {
  const b = botFor(root, ask.by)
  if (!b) return { sent: 0, via: null, detail: 'no-bot' }
  // 945-3 (Roma 140, 239): one card at a time — a card that does not show now waits, unsent; it goes the moment it shows (release)
  if (!asks.isShown(root, ask)) {
    asks.setTgWait(root, ask.id, true)
    return { sent: 0, via: null, detail: 'queued — it goes when it shows', queued: true }
  }
  const lang = langOf(root, b.service)
  // 768-4: a one-time token for the Telegram form — kept as its sha256 with the request, the token itself only in the button
  let entryUrl = null
  // 881-6: a payer's window gets its one-time check door the same way (only the token's sha256 is kept with the request)
  const base = asks.TELEGRAM_FORM.has(ask.secret?.kind) || ask.market ? httpsBase(root) : null
  if (base) {
    const { token, entry } = webapp.issue()
    if (asks.setEntry(root, ask.id, entry)) entryUrl = ask.market ? `${base}/api/node/market/check?t=${token}&lang=${lang}` : `${base}/api/node/secret-entry?t=${token}&lang=${lang}`
  }
  const pb = b.service === 'build' ? httpsBase(root) : null
  // 893-9 (Roma 2880): an element's own bot leads into its own Mini App's window (a custom element with `/tg`), the main bot — the Pult
  let ownUrl = null
  if (b.service !== 'build') {
    // 955 (✗ 2026-12-12 09:25, fractera.ai, «Витрина дизайнов»: «answer in the card's window (📲 Открыть)» and no button): a native's Mini App
    // is the core's own page (`?el=<id>`, its «Ждёт вас» and the card's window — element-cards.cjs); a custom one — its `/tg`
    try { const m = require('./tg-menu.cjs'); const t = m.elementTarget(root, b.service); if (t) ownUrl = `${t.url}${t.url.includes('?') ? '&' : '?'}open=ask:${ask.id}` } catch { /* no Mini App */ }
  }
  const pultUrl = pb ? `${pb}/api/node/tg-app?lang=${lang}&open=ask:${ask.id}` : ownUrl
  const view = require('./person-lists.cjs').view(root, ask)
  const m = message(ask, lang, b.service === 'build' && ask.by && ask.by !== 'build' ? name : null, linkFor(root, ask, lang), entryUrl, pultUrl, view)
  let sent = 0
  let why = ''
  for (const chat of b.chats) {
    try {
      const body = { chat_id: chat, text: m.text, parse_mode: 'HTML', reply_markup: m.keyboard, link_preview_options: { is_disabled: true } }
      const r = await send(b.token, body)
      if (r.ok) sent += 1
      // 915-10 (Roma 4290): the card stays last in its chat — a later reply of the same turn moves it down (progress.cjs `cardsDown`)
      if (r.ok) asks.setTgMsg(root, ask.id, chat, r.id, m.text)
      if (r.ok) await require('../agent-kit/progress.cjs').rememberCard(root, b.service, chat, r.id, body, ask.id).catch(() => {})
      else why = r.why
    } catch (e) { why = e instanceof Error ? e.message : String(e) }
  }
  return { sent, via: b.service, detail: sent ? `sent to ${sent} chat(s)` : `Telegram did not take it: ${why}` }
}

/** «Готово» pressed in the panel (kind `closed`), the agent withdrew it (`dropped`) or the person's «Готово · <id>» was taken (`taken`):
 * the chat learns it, and the button goes away — ✗ 2026-11-16 16:45: a dropped request kept its button and the owner pressed it. */
/** @param {string} root @param {any} ask @param {string} [kind] @param {{ tail?: string | null }} [o] */
async function closed(root, ask, kind = 'closed', { tail = null } = {}) {
  if (!ask.tg?.via) return 'not-sent-there'
  // 993-7: the press already took the card out of the feed — its close says nothing more there
  if (asks.tgVanished(root, ask.id)) return 'vanished'
  // 947-3: once per card — the close itself calls this (person-asks done/drop), an explicit caller after it finds it done
  if (!asks.tgClaim(root, ask.id)) return 'already'
  const b = bot(root, ask.tg.via)
  if (!b) return 'no-bot'
  const w = WORDS[langOf(root, b.service)] ?? WORDS.en
  const out = []
  const passed = passedLine(root, ask, w)
  const line = (w[kind] ?? w.closed).replace('{text}', ask.text).replace('{name}', ask.secret?.name ?? '').replace('{label}', ask.secret?.label ?? ask.secret?.element ?? '').replace('{tail}', tail ? ` (…${tail})` : '') + passedLine(root, ask, w)
  for (const chat of b.chats) {
    // 947 (Roma 2026-12-11, Telegram 450: «лента завалена избыточными сообщениями с кнопками … а я что забыл выполнить это действие»): the
    // card's own message is edited — its button goes, the question stays under its outcome; no second message. A card sent before 947
    // (no id kept) or an edit Telegram refuses — the closing line as before.
    const mid = ask.tg?.msgs?.[String(chat)]
    // 993-7 (Roma 3403): a closed card leaves the feed; it is edited as in 947 only when it closes a whole checklist (its «✅ … пройден»
    // line is the result he keeps) or Telegram will not delete it (older than 48 h)
    if (Number.isInteger(mid) && !passed && await del(b.token, chat, mid)) { out.push('deleted'); continue }
    if (Number.isInteger(mid) && ask.tg?.html) {
      const e = await edit(b.token, { chat_id: chat, message_id: mid, text: `${esc(line)}\n\n${ask.tg.html}`.slice(0, 4096), parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: [] } }).catch(() => ({ ok: false }))
      if (e.ok) { out.push('edited'); continue }
    }
    // 761-16c: the outcome is returned for the core's journal (B3 could not be proven without it); the window is closed anyway
    try { const r = await send(b.token, { chat_id: chat, text: (w[kind] ?? w.closed).replace('{text}', ask.text).replace('{name}', ask.secret?.name ?? '').replace('{label}', ask.secret?.label ?? ask.secret?.element ?? '').replace('{tail}', tail ? ` (…${tail})` : '') + passedLine(root, ask, w), reply_markup: { remove_keyboard: true } }); out.push(r.ok ? 'ok' : r.why) } catch (e) { out.push(String(e?.message ?? e)) }
  }
  return out.join(', ') || 'no-chat'
}

/** 945: the card closed the last step of its checklist — «✅ «…» пройден: N из N» rides its closing line. */
function passedLine(root, ask, w) {
  if (!ask?.checklist || ask.doneAt == null) return ''
  try {
    const l = require('./person-lists.cjs').get(root, ask.checklist)
    if (!l?.doneAt || l.steps[l.steps.length - 1]?.doneAt == null || !l.steps.some((s) => s.card === ask.id)) return ''
    return `\n${w.passed.replace('{title}', l.title).replaceAll('{of}', String(l.steps.length))}`
  } catch { return '' }
}

/** 945-3: the cards that show now and were queued when put go to Telegram — after every close (person-asks releaseSoon) and on every read
 * of the panel and the Pult (a safety net). The mark is taken off before the send: one send per card. */
async function release(root) {
  const out = []
  for (const a of asks.queue(root).shown.filter((x) => x.tgWait && !x.tg)) {
    if (!asks.setTgWait(root, a.id, false)) continue
    let name = null
    if (a.by && a.by !== 'build') { try { name = require('../web4-items/name-file.cjs').displayName(a.by, { root }) } catch { name = a.by } }
    const t = await announce(root, a, name).catch((e) => ({ sent: 0, via: null, detail: String(e?.message ?? e) }))
    if (t.sent) asks.setTg(root, a.id, { via: t.via, sent: t.sent })
    out.push(`${a.id}: ${t.detail}`)
  }
  if (out.length) console.log(`[node/person-asks] released ${out.join(' · ')}`)
  return out
}

/** 881-6: a NEW message about a request that stays open (a press that changed nothing visible must never happen) — the words of `kind`
 * with `{text}` and the given values, through the bot the request went by. @param {string} root @param {any} ask @param {string} kind
 * @param {Record<string, string>} [vars] */
async function note(root, ask, kind, vars = {}) {
  const b = bot(root, ask.tg?.via ?? botFor(root, ask.by)?.service ?? 'build')
  if (!b) return 'no-bot'
  const w = WORDS[langOf(root, b.service)] ?? WORDS.en
  let text = (w[kind] ?? '').replace('{text}', ask.text)
  for (const [k, v] of Object.entries(vars)) text = text.replace(`{${k}}`, String(v))
  if (!text) return 'no-words'
  const out = []
  for (const chat of b.chats) {
    try { const r = await send(b.token, { chat_id: chat, text, link_preview_options: { is_disabled: true } }); out.push(r.ok ? 'ok' : r.why) } catch (e) { out.push(String(e?.message ?? e)) }
  }
  return out.join(', ') || 'no-chat'
}

/** 881-6: one line of the core itself to the person in the main bot (an install of a bought starter ended) — the core's own channel, no
 * agent. @param {string} root @param {string} kind @param {Record<string, string>} [vars] */
async function tellMain(root, kind, vars = {}) {
  return note(root, { text: '', by: 'build', tg: { via: 'build' } }, kind, vars)
}

/** «Готово · <id>» as the person's message → the id, or null. */
const doneId = (text) => /(?:Готово|Done)\s*·\s*([a-f0-9]{8})\b/.exec(String(text ?? ''))?.[1] ?? null

module.exports = { vanish, pultOpenUrl: (root, lang, kind, id) => { const b = httpsBase(root); return b ? `${b}/api/node/tg-app?lang=${lang}&open=${kind}:${id}` : null }, announce, release, closed, note, tellMain, message, checklistLines, doneId, botFor, bot, linkFor, origin, httpsBase, langOf, WORDS }
