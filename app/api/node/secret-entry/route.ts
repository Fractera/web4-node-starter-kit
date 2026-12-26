// @api the Telegram form for an element key or a newborn element's admin
import { NextRequest, NextResponse } from "next/server"

import asks from "@/lib/node/person-asks.cjs"
import asksTg from "@/lib/node/person-asks-telegram.cjs"
import webapp from "@/lib/node/telegram-webapp.cjs"
import back from "@/lib/node/tg-app/back.cjs"
import { closeAsk, saveSecret, type Ask } from "@/lib/node/person-secret-save"
import { elementName } from "@/lib/web4-items/dashboard-rows"

// КЛЮЧ, ВВЕДЁННЫЙ В TELEGRAM (узел, шаг 768-4). Владелец, 2026-11-16: «если я говорю в Telegram ты мне показываешь возможность ввести
// пароль в Telegram»; «активацию сервера ограничим формы через браузер». Просьба элемента о ключе приходит в Telegram с кнопкой web_app;
// Telegram открывает ЭТУ дверь над чатом (GET — маленькая форма со скрытым полем), форма шлёт ключ сюда же (POST) — мимо чата, мимо
// обновлений бота и мимо агента. Дальше та же дорога, что у окна пульта (`lib/node/person-secret-save.ts`).
// 🔒 Дверь публичная (её открывает телефон по HTTPS-адресу узла — своему домену или временному), поэтому два замка, оба обязательны:
// подпись Telegram (`initData` из хэша страницы, HMAC токеном бота того, кто спросил; человек — из его разрешённых чатов; не старше часа)
// и одноразовый токен в адресе кнопки (в просьбе хранится только его sha256; умирает с закрытием просьбы или через сутки).
// Пароль сервера сюда не приходит никогда: он вводится только в окне на компьютере.
export const dynamic = "force-dynamic"

const ROOT = process.cwd()
const TOKEN = /^[A-Za-z0-9_-]{16,64}$/
const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" }

const WORDS = {
  en: {
    title: "A key for the node", label: "Key {name}", lead: "{who} asks for it. The key goes straight to your node, not through the chat.", leadFor: "{who} asks for it — for its own calls to «{native}». The key goes into that element's vault, for {who} alone, not through the chat.", leadOpenai: "The node's own OpenAI key: voice notes, translations and the deep memory. OpenAI checks it first; a key that does not work is not saved.", leadOpenaiOf: "The OpenAI key of «{who}» — for its own calls. OpenAI checks it first; a key that does not work is not saved. It goes into that element's key file, not through the chat.",
    leadGithub: "The node's GitHub key: with it the node puts the elements into their repositories and makes new ones. GitHub checks it first; a key that does not work is not saved. A key that may write to Fractera's own repository does not become the node's key.", leadGithubOf: "The own GitHub key of «{who}» — for its repository only. GitHub checks it first; a key that does not work is not saved.",
    githubHint: "Where to get it: GitHub → «Generate new token (classic)», ticks «repo» and «workflow». Check the account at the top right first.", githubOpen: "Open GitHub", titleGithub: "GitHub key", labelGithub: "The key (it starts with ghp_ or github_pat_)",
    save: "Save", saving: "Saving…", show: "Show", hide: "Hide", saved: "Saved{tail}. The form closes now.", savedBack: "Saved{tail}. Going back.",
    gone: "This form is no longer valid: the request is closed or a day has passed. Ask the agent to send it again.",
    errors: { forged: "Telegram's signature did not match. Open the form from the bot's message again.", stale: "The form was opened too long ago. Open it again from the bot's message.", "not-allowed": "This Telegram account is not allowed for this bot.", "no-data": "Open this form from the button in Telegram.", space: "A key has no spaces.", quote: "A key has no quotes.", "line-break": "A key is one line.", "not-ascii": "A key has only Latin letters, digits and signs.", empty: "Type the key.", "bad-format": "This is not an OpenAI key: it starts with sk-.", "key-rejected": "OpenAI did not accept this key. Check it in your OpenAI account.", "probe-failed": "OpenAI could not be reached or refused the check (no money on the account?). Try again later.", "not-written": "The node could not write the key. Try again in the panel's window on the computer.", "bad-token-shape": "This is not a GitHub key: it starts with ghp_ or github_pat_.", "token-rejected": "GitHub does not know this key: it has expired or was revoked. Make a new one.", "github-unreachable": "GitHub did not answer. Check the internet and try again.", "github-refused": "GitHub refused the check. Try again in a minute.", "fractera-writer": "This key may write to Fractera's own repository: as the node's key it would open the node's core. Make a key without access to Fractera, or save it as one element's own key.", "repo-invisible": "This key does not see the element's repository. Give it access to that repository." } as Record<string, string>,
    failed: "Not saved: {reason}",
    adminTitle: "The element's admin", adminLead: "«{name}»: the admin opens its management pages and its Telegram Mini App. The e-mail and the password go straight to your node's sign-in, not through the chat. An existing account keeps its own password.",
    email: "E-mail", password: "Password (8 characters or more)", skip: "Skip — only me", skipped: "Skipped: you alone are its admin. The form closes now.", adminSaved: "Done: {how}. The form closes now.", created: "a new account with this role", added: "the existing account got the role",
    adminErrors: { "email-empty": "Type the e-mail.", "bad-email": "This is not an e-mail address.", "password-length": "The password is 8–200 characters.", "line-break": "The password is one line.", "auth-unreachable": "The node's sign-in does not answer. Try again in a minute." } as Record<string, string>,
  },
  ru: {
    title: "Ключ для узла", label: "Ключ {name}", lead: "Его просит {who}. Ключ уйдёт прямо в ваш узел, мимо чата.", leadFor: "Его просит {who} — для своих запросов к «{native}». Ключ ляжет в сейф этого элемента, только для {who}, мимо чата.", leadOpenai: "Собственный ключ OpenAI узла: голосовые, переводы и глубокая память. Сначала его проверит OpenAI, нерабочий ключ не сохранится.", leadOpenaiOf: "Ключ OpenAI элемента «{who}» — для его собственных запросов. Сначала его проверит OpenAI, нерабочий ключ не сохранится. Он ляжет в файл ключей этого элемента, мимо чата.",
    leadGithub: "Ключ GitHub узла: им узел выгружает элементы в их репозитории и создаёт новые. Сначала его проверит GitHub, нерабочий ключ не сохранится. Ключ, которому можно писать в репозиторий самой Fractera, ключом узла не станет.", leadGithubOf: "Свой ключ GitHub элемента «{who}» — только для его репозитория. Сначала его проверит GitHub, нерабочий ключ не сохранится.",
    githubHint: "Где взять: GitHub → «Generate new token (classic)», галочки «repo» и «workflow». Сначала проверьте аккаунт справа вверху.", githubOpen: "Открыть GitHub", titleGithub: "Ключ GitHub", labelGithub: "Ключ (начинается с ghp_ или github_pat_)",
    save: "Сохранить", saving: "Сохраняю…", show: "Показать", hide: "Скрыть", saved: "Сохранено{tail}. Форма сейчас закроется.", savedBack: "Сохранено{tail}. Возвращаю назад.",
    gone: "Эта форма больше не действует: просьба закрыта или прошли сутки. Попросите агента прислать её заново.",
    errors: { forged: "Подпись Telegram не совпала. Откройте форму заново из сообщения бота.", stale: "Форма открыта слишком давно. Откройте её заново из сообщения бота.", "not-allowed": "Этот аккаунт Telegram не допущен к этому боту.", "no-data": "Откройте эту форму кнопкой в Telegram.", space: "В ключе не бывает пробелов.", quote: "В ключе не бывает кавычек.", "line-break": "Ключ — одна строка.", "not-ascii": "В ключе только латинские буквы, цифры и знаки.", empty: "Введите ключ.", "bad-format": "Это не ключ OpenAI: он начинается с sk-.", "key-rejected": "OpenAI не принял этот ключ. Проверьте его в своём аккаунте OpenAI.", "probe-failed": "OpenAI не ответил или отклонил проверку (нет денег на счёте?). Попробуйте позже.", "not-written": "Узел не смог записать ключ. Попробуйте в окне пульта на компьютере.", "bad-token-shape": "Это не ключ GitHub: он начинается с ghp_ или github_pat_.", "token-rejected": "GitHub не узнал этот ключ: он истёк или отозван. Создайте новый.", "github-unreachable": "GitHub не ответил. Проверьте интернет и попробуйте ещё раз.", "github-refused": "GitHub отказал в проверке. Попробуйте через минуту.", "fractera-writer": "Этому ключу можно писать в репозиторий самой Fractera: ключом узла он открыл бы ядро. Создайте ключ без доступа к Fractera или сохраните его своим ключом одного элемента.", "repo-invisible": "Этот ключ не видит репозиторий элемента. Дайте ему доступ к этому репозиторию." } as Record<string, string>,
    failed: "Не сохранено: {reason}",
    adminTitle: "Администратор элемента", adminLead: "«{name}»: администратор открывает страницы управления элементом и его мини-приложение в Telegram. E-mail и пароль уйдут прямо во вход вашего узла, мимо чата. У существующего аккаунта пароль не изменится.",
    email: "E-mail", password: "Пароль (от 8 знаков)", skip: "Пропустить — только я", skipped: "Пропущено: администратор — только вы. Форма сейчас закроется.", adminSaved: "Готово: {how}. Форма сейчас закроется.", created: "создан новый аккаунт с этой ролью", added: "роль добавлена существующему аккаунту",
    adminErrors: { "email-empty": "Введите e-mail.", "bad-email": "Это не адрес e-mail.", "password-length": "Пароль — от 8 до 200 знаков.", "line-break": "Пароль — одна строка.", "auth-unreachable": "Вход узла не отвечает. Попробуйте через минуту." } as Record<string, string>,
  },
}
type Words = (typeof WORDS)["en"]

// 1015 (Roma, 2026-12-26, Telegram 4888, 4896, 4907): the key of a mailbox is step 4 of the five that connect the mail in the Mini App — the window wears that screen's own head, one field and one key at the bottom, so the
// person never feels thrown out of the way they walk. The same form underneath: the signature, the one-time token, the vault.
const MAIL = {
  en: { back: "Back", title: "Connecting the mail", step: "Step 4 of 5", paste: "Paste the key", tap: "Tap and paste", safe: "This is a secure window. Neither the chat nor Claude sees the key.", go: "Connect the mail" },
  ru: { back: "Назад", title: "Подключение почты", step: "Шаг 4 из 5", paste: "Вставьте ключ", tap: "Нажмите и вставьте", safe: "Это защищённое окно. Ключ не увидят ни чат, ни Claude.", go: "Подключить почту" },
}
const isMail = (ask: Ask | null) => ask?.secret?.name === "MAIL_PASSWORD"

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const langOf = (req: NextRequest): "en" | "ru" => (req.nextUrl.searchParams.get("lang") === "ru" ? "ru" : "en")

/** The page: plain HTML, one masked field, no telegram.org script — the launch data and the theme come in the hash. */
function page(w: Words, ask: Ask | null, token: string, lang: string): string {
  // 778-3: a newborn element's admin — two fields and «Пропустить»
  const admin = ask?.secret?.kind === "element-admin"
  const mail = isMail(ask) ? MAIL[lang === "ru" ? "ru" : "en"] : null
  const body = mail
    ? `<header class="top" data-block="secret-mail-head"><button type="button" id="back"><svg aria-hidden="true" width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2 2 8l6 6"/></svg>${esc(mail.back)}</button><h1>${esc(mail.title)}</h1><p>${esc(mail.step)}</p></header>
<main data-block="secret-mail-body"><h2><label for="k">${esc(mail.paste)}</label></h2><div class="card" data-block="secret-mail-card"><input id="k" type="password" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="${esc(mail.tap)}" autofocus></div>
<button type="button" id="eye" hidden></button><p class="safe">🔒 ${esc(mail.safe)}</p><p id="err" class="err" role="alert"></p><p id="ok" class="ok" role="status"></p></main>
<footer class="dock" data-block="secret-mail-dock"><button type="button" id="save" disabled>${esc(mail.go)}</button></footer>`
    : ask && admin
    ? `<h1>${esc(w.adminTitle)}</h1>
<p class="lead">${esc(w.adminLead.replace("{name}", ask.secret?.label ?? ask.secret?.element ?? ""))}</p>
<label for="m">${esc(w.email)}</label>
<input id="m" type="email" autocomplete="off" spellcheck="false" autocapitalize="off" inputmode="email" autofocus>
<label for="k" class="gap">${esc(w.password)}</label>
<div class="row"><input id="k" type="password" autocomplete="new-password" spellcheck="false" autocapitalize="off"><button type="button" id="eye" class="ghost">${esc(w.show)}</button></div>
<p id="err" class="err" role="alert"></p>
<button type="button" id="save" disabled>${esc(w.save)}</button>
<button type="button" id="skip" class="ghost wide">${esc(w.skip)}</button>
<p id="ok" class="ok" role="status"></p>`
    : ask
    ? `<h1>${esc(ask.secret?.kind === "github" ? w.titleGithub : w.title)}</h1>
<p class="lead">${esc(ask.secret?.kind === "github" ? (ask.secret.element ? w.leadGithubOf.replace("{who}", elementName(ask.secret.element, lang === "ru" ? "ru" : "en")) : w.leadGithub) : ask.secret?.kind === "openai" ? (ask.secret.element ? w.leadOpenaiOf.replace("{who}", elementName(ask.secret.element, lang === "ru" ? "ru" : "en")) : w.leadOpenai) : ask.secret?.for ? w.leadFor.replaceAll("{who}", ask.by ? elementName(ask.by, lang === "ru" ? "ru" : "en") : "").replace("{native}", elementName(ask.secret.for, lang === "ru" ? "ru" : "en")) : w.lead.replace("{who}", ask.by ? elementName(ask.by, lang === "ru" ? "ru" : "en") : ""))}</p>
${ask.secret?.kind === "github" && ask.secret.where ? `<p class="lead">${esc(w.githubHint)} <a id="where" href="${esc(ask.secret.where)}" target="_blank" rel="noopener">${esc(w.githubOpen)}</a></p>` : ""}
<label for="k">${esc(ask.secret?.kind === "github" ? w.labelGithub : w.label.replace("{name}", ask.secret?.name ?? ""))}</label>
<div class="row"><input id="k" type="password" autocomplete="off" spellcheck="false" autocapitalize="off" autofocus><button type="button" id="eye" class="ghost">${esc(w.show)}</button></div>
<p id="err" class="err" role="alert"></p>
<button type="button" id="save" disabled>${esc(w.save)}</button>
<p id="ok" class="ok" role="status"></p>`
    : `<h1>${esc(w.title)}</h1><p class="err">${esc(w.gone)}</p>`
  const cfg = JSON.stringify({ t: token, admin, mail: !!mail, quiet: (ask as (Ask & { quiet?: boolean }) | null)?.quiet === true, w: { save: mail?.go ?? w.save, saving: w.saving, show: w.show, hide: w.hide, saved: w.saved, savedBack: w.savedBack, failed: w.failed, errors: { ...w.errors, ...w.adminErrors }, skipped: w.skipped, adminSaved: w.adminSaved, created: w.created, added: w.added } }).replace(/</g, "\\u003c")
  return `<!doctype html><html lang="${lang}"${mail ? ' class="mail"' : ""}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${esc(w.title)}</title>
<style>
:root{color-scheme:light dark;--bg:#fff;--fg:#111;--hint:#6b7280;--btn:#2481cc;--btnfg:#fff;--field:#f3f4f6}
@media (prefers-color-scheme:dark){:root{--bg:#17212b;--fg:#f5f5f5;--hint:#8b9aa7;--field:#242f3d}}
*{box-sizing:border-box}body{margin:0;padding:20px 16px;font:16px/1.45 system-ui,-apple-system,sans-serif;background:var(--bg);color:var(--fg)}
h1{font-size:20px;margin:0 0 8px}.lead{color:var(--hint);margin:0 0 16px}label{display:block;font-size:14px;margin:0 0 6px}
.row{display:flex;gap:8px}input{flex:1;min-width:0;font:inherit;padding:12px;border-radius:10px;border:1px solid transparent;background:var(--field);color:var(--fg)}
button{font:inherit;font-weight:600;padding:12px 16px;border:0;border-radius:10px;background:var(--btn);color:var(--btnfg);width:100%;margin-top:16px}
button:disabled{opacity:.5}.ghost{width:auto;margin:0;background:var(--field);color:var(--fg);font-weight:500}
a{color:var(--btn)}.err{color:#e5484d;min-height:1.2em;margin:8px 0 0}.ok{color:#30a46c;margin:12px 0 0}
#m{width:100%}.gap{margin-top:14px}.ghost.wide{width:100%;margin-top:10px}
html.mail{color-scheme:light;--bg:#fff;--fg:#111827;--hint:#6b7280;--btn:#2563eb;--btnfg:#fff;--field:#eff6ff}body.mail{padding:0;min-height:100dvh;display:flex;flex-direction:column;background:var(--field)}.mail .top{background:var(--bg);padding:17px 16px 10px;border-bottom:1px solid color-mix(in srgb,var(--fg) 14%,transparent)}
.mail #back{display:inline-flex;align-items:center;gap:8px;width:auto;margin:-4px 0 -2px;padding:4px 0;background:none;color:var(--btn);font-weight:400}.mail h1{font-size:18px;line-height:1.3;margin:0}.mail .top p{color:var(--hint);font-size:14px;margin:2px 0 0}
.mail main{flex:1;padding:20px 12px}.mail h2{font-size:22px;line-height:1.25;margin:0 6px 12px}.mail h2 label{display:inline;font-size:inherit;margin:0}.mail .card{background:var(--bg);border-radius:14px;padding:14px;display:flex}.mail .card input{border-color:color-mix(in srgb,var(--fg) 28%,transparent);background:transparent}
.mail .safe{color:var(--hint);font-size:14px;margin:14px 6px 0;text-wrap:pretty}.mail .err,.mail .ok{margin:10px 6px 0}.mail .dock{position:sticky;bottom:0;background:var(--bg);border-top:1px solid color-mix(in srgb,var(--fg) 14%,transparent);padding:12px 12px calc(12px + env(safe-area-inset-bottom))}.mail .dock button{margin:0;border-radius:13px}
</style></head><body${mail ? ' class="mail"' : ""} data-block="secret-entry">${body}
<script>
(function(){
var C=${cfg};var h=new URLSearchParams(location.hash.slice(1));var init=h.get('tgWebAppData')||'';
// 1004: the Mini App never wears Telegram's night, its step 4 of 5 neither
function day(t){var x=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(t.bg_color||'');return !!x&&(parseInt(x[1],16)*299+parseInt(x[2],16)*587+parseInt(x[3],16)*114)/1000>=128}
function post(t,d){try{if(window.TelegramWebviewProxy)return window.TelegramWebviewProxy.postEvent(t,JSON.stringify(d||{}));if(window.external&&'notify'in window.external)return window.external.notify(JSON.stringify({eventType:t,eventData:d||{}}));window.parent.postMessage(JSON.stringify({eventType:t,eventData:d||{}}),'*')}catch(e){}}
try{var th=JSON.parse(h.get('tgWebAppThemeParams')||'{}');if(C.mail&&!day(th))th={};var r=document.documentElement.style;if(th.bg_color)r.setProperty('--bg',th.bg_color);if(th.text_color)r.setProperty('--fg',th.text_color);if(th.hint_color)r.setProperty('--hint',th.hint_color);if(th.button_color)r.setProperty('--btn',th.button_color);if(th.button_text_color)r.setProperty('--btnfg',th.button_text_color);if(th.secondary_bg_color)r.setProperty('--field',th.secondary_bg_color)}catch(e){}
post('web_app_ready');post('web_app_expand');
// 927 (Roma, Telegram 4511: «не работает кнопка вернуться назад … пришлось перегружать приложение»): Telegram's «Назад» over this form —
// back to the Mini App screen that opened it (its «Ключи», a card), or the form closes when it was opened straight from the bot's button
${back.SCRIPT}
if(C.quiet)window.tgBeforeBack=function(){try{fetch(location.pathname,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({t:C.t,initData:init,cancel:true})})}catch(x){}};
var bk=document.getElementById('back');if(bk)bk.addEventListener('click',function(){tgOnEvent('back_button_pressed')});
var wh=document.getElementById('where');if(wh)wh.addEventListener('click',function(ev){ev.preventDefault();post('web_app_open_link',{url:wh.href})});
var k=document.getElementById('k');if(!k)return;var s=document.getElementById('save'),e=document.getElementById('err'),o=document.getElementById('ok'),eye=document.getElementById('eye');
if(C.admin){var m=document.getElementById('m'),sk=document.getElementById('skip');
  var ready=function(){s.disabled=!m.value.trim();e.textContent=''};m.addEventListener('input',ready);k.addEventListener('input',ready);
  eye.addEventListener('click',function(){var v=k.type==='password';k.type=v?'text':'password';eye.textContent=v?C.w.hide:C.w.show});
  var send=function(body,btn){s.disabled=true;sk.disabled=true;btn.textContent=C.w.saving;e.textContent='';
    fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({t:C.t,initData:init},body))})
    .then(function(r){return r.json().catch(function(){return{ok:false,reason:String(r.status)}})})
    .then(function(d){if(d&&d.ok){k.value='';m.disabled=true;k.disabled=true;eye.disabled=true;s.style.display='none';sk.style.display='none';
        o.textContent=d.admin==='skipped'?C.w.skipped:C.w.adminSaved.replace('{how}',d.admin==='created'?C.w.created:C.w.added);setTimeout(function(){post('web_app_close')},1800);return}
      var why=d&&d.reason||'?';e.textContent=C.w.errors[why]||C.w.failed.replace('{reason}',why);ready();sk.disabled=false;s.textContent=C.w.save;sk.textContent=sk.getAttribute('data-t')})
    .catch(function(x){e.textContent=C.w.failed.replace('{reason}',String(x&&x.message||x));ready();sk.disabled=false;s.textContent=C.w.save;sk.textContent=sk.getAttribute('data-t')})};
  sk.setAttribute('data-t',sk.textContent);
  s.addEventListener('click',function(){send({admin:{email:m.value.trim(),password:k.value}},s)});
  sk.addEventListener('click',function(){send({skip:true},sk)});
  k.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&!s.disabled)s.click()});return}
k.addEventListener('input',function(){s.disabled=!k.value.trim();e.textContent=''});
eye.addEventListener('click',function(){var v=k.type==='password';k.type=v?'text':'password';eye.textContent=v?C.w.hide:C.w.show});
k.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&!s.disabled)s.click()});
s.addEventListener('click',function(){
  s.disabled=true;s.textContent=C.w.saving;e.textContent='';
  fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({t:C.t,initData:init,secret:C.mail?k.value.replace(/[^!-~]+/g,''):k.value})})
  .then(function(r){return r.json().catch(function(){return{ok:false,reason:String(r.status)}})})
  .then(function(d){
    if(d&&d.ok){k.value='';k.disabled=true;eye.disabled=true;s.style.display='none';o.textContent=(tgCanBack?C.w.savedBack:C.w.saved).replace('{tail}',d.tail?' (…'+d.tail+')':'');setTimeout(function(){if(tgCanBack){post('web_app_setup_back_button',{is_visible:false});history.back()}else post('web_app_close')},1500);return}
    var why=d&&d.reason||'?';e.textContent=C.w.errors[why]||C.w.failed.replace('{reason}',why);s.disabled=!k.value.trim();s.textContent=C.w.save})
  .catch(function(x){e.textContent=C.w.failed.replace('{reason}',String(x&&x.message||x));s.disabled=false;s.textContent=C.w.save})
})})();
</script></body></html>`
}

export async function GET(req: NextRequest) {
  const lang = langOf(req)
  const token = req.nextUrl.searchParams.get("t") ?? ""
  const ask = TOKEN.test(token) ? (asks.byToken(ROOT, token) as Ask | null) : null
  return new NextResponse(page(WORDS[lang], ask, ask ? token : "", lang), { status: ask ? 200 : 410, headers: { ...HEADERS, "Content-Type": "text/html; charset=utf-8" } })
}

export async function POST(req: NextRequest) {
  const no = (reason: string, status: number) => NextResponse.json({ ok: false, reason }, { status, headers: HEADERS })
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) return no("json-only", 415)
  const body = (await req.json().catch(() => null)) as { t?: unknown; initData?: unknown; secret?: unknown; admin?: unknown; skip?: unknown; cancel?: unknown } | null
  const token = typeof body?.t === "string" && TOKEN.test(body.t) ? body.t : ""
  const ask = token ? (asks.byToken(ROOT, token) as Ask | null) : null
  if (!ask) return no("gone", 410)
  // the bot the button came from (the asker's own, or the main agent's for an element without one)
  const bot = (ask.tg?.via ? asksTg.bot(ROOT, ask.tg.via) : null) ?? asksTg.botFor(ROOT, ask.by ?? "build")
  if (!bot) return no("no-bot", 409)
  const signed = webapp.check(typeof body?.initData === "string" ? body.initData : "", bot.token, { allow: bot.chats })
  if (!signed.ok) {
    console.log(`[node/secret-entry] ${ask.id}: refused — ${signed.reason}`)
    return no(signed.reason ?? "refused", 401)
  }
  // 778-3: a newborn element's admin — the two fields or «Пропустить»; the same road as the panel's window
  // 929: «Назад» on a quiet form the person opened from a Mini App lets go of it — nothing saved, nothing woken, no card left behind
  if (body?.cancel === true) {
    if ((ask as Ask & { quiet?: boolean }).quiet !== true) return no("not-quiet", 409)
    asks.drop(ROOT, ask.id)
    return NextResponse.json({ ok: true, dropped: true }, { headers: HEADERS })
  }
  const admin = ask.secret?.kind === "element-admin"
  const r = await saveSecret(ask, admin ? body?.admin : body?.secret, { skip: admin && body?.skip === true })
  if (!r.ok) return no(r.reason, r.status)
  await closeAsk(ask.id, { saved: r.saved, via: "telegram" })
  return NextResponse.json({ ok: true, tail: r.saved.tail, ...(r.saved.admin ? { admin: r.saved.admin } : {}) }, { headers: HEADERS })
}
