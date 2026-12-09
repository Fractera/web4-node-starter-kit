'use strict'
// @local — the invitation's landing, one plain page of the core for every element (like the Pult: no React, loads in a blink on café data)
// THE LANDING OF AN INVITATION (node step 894-2/3). Roma, 2026-12-02 — 2922: «сканируй телефоном этот QR-код открывается решение в котором
// она авторизуется … теперь он администратор этого элемента … получить Telegram бот нажимают одну кнопку»; 2924: «видит приветственное
// сообщение придумывает логин и пароль а ещё лучше авторизуется через Google получай информацию о том что он встал администратором элемента
// в архитектуре Fractera, ему предлагается скопировать ссылку чтобы не потерять и нажать кнопку чтобы получить Telegram бот … английский
// главный во всех кейсах». The plan's «да» — 2938; mockups logs/894-mock/2…5.
// Design (skill interface-design): Intent — a friend in a café, a phone browser, twenty seconds of attention, about to trust a sign-in.
// Focal — the element's name on a ticket («посадка»), then ONE action per state. Feel — paper and ink; the green stamp «Администратор» is
// the moment it becomes theirs; Telegram's blue only on the buttons that go to Telegram. System fonts: nothing to download.
// 🔒 The password is typed only on the sign-in element's own form (skill use-auth-providers §4): «Продолжить» goes there and comes back.
// 🔒 The code lives after `#` — never in a server log or a Referer; the page drops it from the address bar at once and keeps it in this
// browser until the person is the admin. English is the base; Russian when the browser speaks it; the switch EN · RU.
const WORDS = {
  en: {
    title: 'Invitation · Fractera', invite: 'Invitation · admin', lead: 'You are invited to be the admin of the element', inNode: 'the project {node} on Fractera',
    s1: 'Sign in', s1s: 'Google or a login and a password — on the node\'s sign-in page', s2: 'Become the admin', s2s: 'The element «{name}» is yours: its site, its agent and its bot',
    s3: 'Get your Telegram bot', s3s: 'One press — and the bot is yours', go: 'Continue', goCap: 'Next — the sign-in page: Google or a login and a password', haveAcc: 'I already have an account',
    fine: 'The invitation works once. Your password is typed only on the node\'s sign-in page.',
    signedAs: 'You are signed in as {email}', become: 'Become the admin of «{name}»', notYou: 'Not you? Sign in with another account',
    accepted: 'Invitation accepted', stamp: 'Admin', acc: 'Account', youAdmin: 'You are the admin of «{name}»', recorded: 'Recorded in the node; the invitation burned',
    yours: 'Your element', keep: 'Save it so you do not lose it', copy: 'Copy', copied: 'Copied',
    bot: 'Telegram bot', botS: 'One press — and it is yours', getBot: 'Get a Telegram bot', getBotCap: 'Telegram opens its own window with the name filled in — press «Create»',
    waiting: 'Waiting for Telegram — press «Create» in its window…', botReady: 'The bot is ready', botOwn: '{bot} — you own it; only you and the architect are inside', openBot: 'Open the bot',
    next: 'Next the bot tells you itself: connect your own Claude subscription — the agent of «{name}» works on it. One sign-in.',
    nextNode: 'The agent of «{name}» already works on the node\'s subscription — just write to the bot.',
    noFactory: 'The bot will be connected by the person who invited you.',
    // 942 (Roma 168): the node's bot factory is down — said in words, never Telegram's «you are not a member of the chat»
    factoryDown: 'A bot cannot be created right now: the node\'s bot factory is down. The person who invited you already knows. Once they fix it, open this page again and press «Get a Telegram bot».',
    used: 'This invitation is already used', usedS: 'Every element has one invitation and one admin. Ask the person who invited you for another element or a new link.', usedStamp: 'Used',
    unknown: 'This link is not valid', unknownS: 'It was replaced by a new one or never existed. Ask the person who invited you for a new link.',
    architect: 'You are signed in as the node\'s architect', architectS: 'This invitation is for another person — open it on their phone, or sign in with another account.',
    noDomain: 'Invitations work only on the node\'s own domain.', err: 'Something went wrong: {reason}.',
    ownS1: 'Your account in «{name}»', ownS1s: 'E-mail and a password — you sign in to «{name}» with them', email: 'E-mail', pass: 'Password, 8 characters or more', ownFine: 'The invitation works once. «{name}» keeps its own people: this account is for it alone.',
    reasons: { 'bad-email': 'This is not an e-mail address.', 'password-length': 'The password is 8 to 200 characters.', taken: 'Someone has just taken this invitation.', 'auth-unreachable': 'The node\'s sign-in does not answer — try again in a minute.' },
  },
  ru: {
    title: 'Приглашение · Fractera', invite: 'Приглашение · администратор', lead: 'Вас приглашают стать администратором элемента', inNode: 'проект {node} на Fractera',
    s1: 'Войдите', s1s: 'Google или логин и пароль — на странице входа узла', s2: 'Станьте администратором', s2s: 'Элемент «{name}» — ваш: его сайт, агент и бот',
    s3: 'Получите своего Telegram-бота', s3s: 'Одним нажатием — бот будет вашим', go: 'Продолжить', goCap: 'Дальше — страница входа: Google или логин и пароль', haveAcc: 'У меня уже есть аккаунт',
    fine: 'Приглашение одноразовое. Пароль вводится только на странице входа узла.',
    signedAs: 'Вы вошли как {email}', become: 'Стать администратором «{name}»', notYou: 'Не вы? Войдите другим аккаунтом',
    accepted: 'Приглашение принято', stamp: 'Администратор', acc: 'Аккаунт', youAdmin: 'Вы — администратор «{name}»', recorded: 'Записано в узле, приглашение сгорело',
    yours: 'Ваш элемент', keep: 'Сохраните, чтобы не потерять', copy: 'Скопировать', copied: 'Скопировано',
    bot: 'Telegram-бот', botS: 'Одно нажатие — и он ваш', getBot: 'Получить Telegram-бота', getBotCap: 'Telegram откроет своё окно с готовым именем — нажмите «Создать»',
    waiting: 'Жду Telegram — нажмите «Создать» в его окне…', botReady: 'Бот готов', botOwn: '{bot} — владелец вы, внутри только вы и архитектор', openBot: 'Открыть бота',
    next: 'Дальше бот подскажет сам: подключите свою подписку Claude — на ней работает агент «{name}». Это один вход.',
    nextNode: 'Агент «{name}» уже работает на подписке узла — просто пишите боту.',
    noFactory: 'Бота подключит тот, кто вас пригласил.',
    factoryDown: 'Сейчас бота не создать: фабрика ботов узла не работает. Тот, кто вас пригласил, уже знает. Когда он её восстановит, откройте эту страницу снова и нажмите «Получить Telegram-бота».',
    used: 'Это приглашение уже использовано', usedS: 'У каждого элемента одно приглашение и один администратор. Попросите у того, кто вас пригласил, другой элемент или новую ссылку.', usedStamp: 'Использовано',
    unknown: 'Ссылка не действует', unknownS: 'Её заменили новой или её не было. Попросите у того, кто вас пригласил, новую ссылку.',
    architect: 'Вы вошли как архитектор узла', architectS: 'Это приглашение для другого человека — откройте его на его телефоне или войдите другим аккаунтом.',
    noDomain: 'Приглашения работают только на своём домене узла.', err: 'Не получилось: {reason}.',
    ownS1: 'Ваш аккаунт в «{name}»', ownS1s: 'E-mail и пароль — с ними вы входите в «{name}»', email: 'E-mail', pass: 'Пароль, от 8 знаков', ownFine: 'Приглашение срабатывает один раз. У «{name}» свои люди: этот аккаунт только для него.',
    reasons: { 'bad-email': 'Это не адрес e-mail.', 'password-length': 'Пароль — от 8 до 200 знаков.', taken: 'Это приглашение только что занял другой человек.', 'auth-unreachable': 'Вход узла не отвечает — попробуйте через минуту.' },
  },
}

const CSS = `:root{color-scheme:light dark;--paper:#f6f4ef;--sheet:#fff;--ink:#15171c;--ink2:rgba(21,23,28,.64);--ink3:rgba(21,23,28,.44);--rule:rgba(21,23,28,.1);--stamp:#1f8a4c;--tg:#229ed9;--lift:0 0 0 1px rgba(21,23,28,.06),0 1px 2px rgba(21,23,28,.05),0 12px 32px -14px rgba(21,23,28,.22)}
@media (prefers-color-scheme:dark){:root{--paper:#0e1013;--sheet:#171a1f;--ink:#f2f0eb;--ink2:rgba(242,240,235,.66);--ink3:rgba(242,240,235,.42);--rule:rgba(255,255,255,.09);--stamp:#3fb873;--lift:0 0 0 1px rgba(255,255,255,.08)}}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html{-webkit-font-smoothing:antialiased}
body{margin:0 auto;max-width:480px;background:var(--paper);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"SF Pro Text",Roboto,sans-serif;padding:14px 16px 32px}
.bar{display:flex;justify-content:space-between;align-items:center;height:36px;margin-bottom:12px}.mark{font-weight:700;font-size:15px;display:flex;align-items:center;gap:7px}.mark i{width:9px;height:9px;border-radius:2px;background:var(--ink);transform:rotate(45deg)}
.lang{display:flex;gap:2px}.lang a{font-size:13px;color:var(--ink3);font-weight:600;letter-spacing:.04em;text-decoration:none;padding:8px 6px}.lang a.on{color:var(--ink)}
.tk{background:var(--sheet);border-radius:22px;box-shadow:var(--lift);position:relative}.top{padding:22px 20px 18px}.l{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3)}
.lead{color:var(--ink2);margin-top:6px}.n{font-size:36px;font-weight:750;letter-spacing:-.035em;line-height:1.05;margin-top:8px;text-wrap:balance;overflow-wrap:anywhere;min-width:0}.m{font-size:13px;color:var(--ink3);margin-top:6px}
.nrow{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px}.nrow .n{margin-top:0}
.stamp{flex:none;transform:rotate(-9deg);border:2px solid var(--stamp);color:var(--stamp);border-radius:8px;padding:4px 9px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;opacity:.92}.stamp.gray{border-color:var(--ink3);color:var(--ink3)}
.perf{position:relative;border-top:1.5px dashed var(--rule);margin:0 16px}.perf::before,.perf::after{content:"";position:absolute;top:-10px;width:20px;height:20px;border-radius:10px;background:var(--paper)}.perf::before{left:-26px}.perf::after{right:-26px}
.route{padding:18px 20px 20px;display:flex;flex-direction:column}.stp{display:grid;grid-template-columns:24px minmax(0,1fr);gap:12px;position:relative;padding-bottom:16px}.stp:last-child{padding-bottom:0}
.stp:not(:last-child)::after{content:"";position:absolute;left:11.25px;top:26px;bottom:2px;width:1.5px;background:var(--rule)}
.c{width:24px;height:24px;border-radius:12px;display:grid;place-items:center;font-size:12px;font-weight:700;border:1.5px solid var(--rule);color:var(--ink3);background:var(--sheet)}
.stp.now .c{background:var(--ink);color:var(--sheet);border-color:var(--ink)}.stp.ok .c{background:var(--stamp);border-color:var(--stamp);color:#fff}
.x{font-weight:600}.stp:not(.now):not(.ok) .x{color:var(--ink2)}.s{font-size:13px;color:var(--ink3);margin-top:1px;text-wrap:pretty;overflow-wrap:anywhere}
.go{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:54px;border:0;border-radius:16px;margin-top:16px;font:inherit;font-size:16px;font-weight:650;background:var(--ink);color:var(--sheet);text-decoration:none;cursor:pointer}
.go.tg{background:var(--tg);color:#fff}.go svg{width:20px;height:20px}.go:active{transform:scale(.98)}.go[disabled]{opacity:.55}
.cap{font-size:13px;color:var(--ink3);text-align:center;margin-top:9px;text-wrap:pretty}.alt{display:block;text-align:center;margin-top:12px;font-size:14px;color:var(--ink2);text-decoration:underline;text-underline-offset:3px}
.keep{margin-top:14px;background:var(--sheet);border-radius:16px;box-shadow:var(--lift);display:flex;align-items:center;gap:10px;padding:8px 6px 8px 16px}.keep .mid{flex:1;min-width:0}
.keep .k{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3)}.keep .v{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.keep .h{font-size:12px;color:var(--ink3)}
.cp{flex:none;width:44px;height:44px;border:0;border-radius:12px;background:none;color:var(--ink);display:grid;place-items:center;cursor:pointer}.cp svg{width:20px;height:20px}
.next{margin-top:14px;border-radius:16px;padding:14px 16px;border:1px solid var(--rule);font-size:14px;color:var(--ink2);text-wrap:pretty}
.wait{display:flex;gap:9px;align-items:center;justify-content:center;margin-top:12px;font-size:14px;color:var(--ink2)}.spin{width:15px;height:15px;border-radius:50%;border:2px solid var(--rule);border-top-color:var(--tg);animation:sp .8s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.spin{animation:none}.go:active{transform:none}}
.fine{font-size:12px;color:var(--ink3);text-align:center;margin-top:18px;text-wrap:balance}.err{color:#d93025;text-align:center;margin-top:12px;font-size:14px}
.in{display:block;width:100%;box-sizing:border-box;margin-top:10px;font:inherit;font-size:16px;padding:13px 14px;border-radius:12px;border:1px solid var(--line,rgba(0,0,0,.12));background:#fff;color:#15171c}`

const SOURCE = String.raw`
var D=window.__JOIN__,W,L,code='',back=false,data=null,poll=null,root=document.getElementById('app');
var picked=false;function pickLang(){try{var s=localStorage.getItem('fractera-join-lang');if(s==='en'||s==='ru'){picked=true;return s}}catch(e){}return((navigator.language||'en').toLowerCase().indexOf('ru')===0)?'ru':'en'}
L=pickLang();W=D.words[L];document.documentElement.lang=L;document.title=W.title;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function f(t,v){return String(t).replace(/\{(\w+)\}/g,function(_,k){return v&&v[k]!=null?v[k]:''})}
var NS='http://www.w3.org/2000/svg';
function svg(d,fill){var v=document.createElementNS(NS,'svg');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('aria-hidden','true');if(fill){v.setAttribute('fill','currentColor')}else{v.setAttribute('fill','none');v.setAttribute('stroke','currentColor');v.setAttribute('stroke-width','2');v.setAttribute('stroke-linecap','round');v.setAttribute('stroke-linejoin','round')}d.forEach(function(p){var x=document.createElementNS(NS,'path');x.setAttribute('d',p);v.appendChild(x)});return v}
var PLANE=['M21.4 3.6 2.9 10.7c-1.3.5-1.3 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.8.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.3-1.5zM9.6 15.3l-.4 3.7-1.5-4.8 10.2-6.4-8.3 7.5z'],COPY=['M9 9h12v12H9z','M5 15V5a2 2 0 0 1 2-2h10'];
function bar(){var b=el('div','bar');b.setAttribute('data-block','join-bar');var m=el('div','mark');m.appendChild(el('i'));m.appendChild(document.createTextNode('Fractera'));b.appendChild(m);
  var g=el('div','lang');['en','ru'].forEach(function(x){var a=el('a',x===L?'on':'',x.toUpperCase());a.href='#';a.onclick=function(ev){ev.preventDefault();try{localStorage.setItem('fractera-join-lang',x)}catch(e){}L=x;W=D.words[L];document.documentElement.lang=L;draw()};g.appendChild(a)});b.appendChild(g);return b}
function step(n,cls,x,s){var r=el('div','stp '+cls);r.appendChild(el('span','c',cls==='ok'?'✓':String(n)));var m=el('div');m.appendChild(el('div','x',x));if(s)m.appendChild(el('div','s',s));r.appendChild(m);return r}
function ticket(stamp,label,lead){var t=el('div','tk');t.setAttribute('data-block','join-ticket');var top=el('div','top');top.appendChild(el('div','l',label));if(lead)top.appendChild(el('div','lead',lead));
  if(stamp){var r=el('div','nrow');r.appendChild(el('div','n',data.name));r.appendChild(stamp);top.appendChild(r)}else top.appendChild(el('div','n',data.name));
  top.appendChild(el('div','m',f(W.inNode,{node:data.node})));t.appendChild(top);t.appendChild(el('div','perf'));return t}
function goBtn(cls,text,icon,fn){var b=el('button','go'+(cls?' '+cls:''));b.type='button';if(icon)b.appendChild(svg(icon,true));b.appendChild(document.createTextNode(text));b.onclick=fn;return b}
function keep(){var k=el('div','keep');k.setAttribute('data-block','join-keep');var m=el('div','mid');m.appendChild(el('div','k',W.yours));m.appendChild(el('div','v',data.site.replace(/^https:\/\//,'')));m.appendChild(el('div','h',W.keep));k.appendChild(m);
  var c=el('button','cp');c.type='button';c.setAttribute('aria-label',W.copy);c.appendChild(svg(COPY));c.onclick=function(){try{navigator.clipboard.writeText(data.site);c.setAttribute('aria-label',W.copied);c.style.color='var(--stamp)';setTimeout(function(){c.style.color=''},1600)}catch(e){}};k.appendChild(c);return k}
function api(body){return fetch(D.door,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(Object.assign({code:code,lang:L,ticket:tkt()},body))}).then(function(r){return r.json()}).catch(function(){return{ok:false,reason:'network'}})}
function tkt(){try{return localStorage.getItem('fractera-join-ticket')||''}catch(e){return''}}
function why(r){return(W.reasons&&W.reasons[r])||f(W.err,{reason:r||'?'})}
function stopPoll(){if(poll){clearInterval(poll);poll=null}}
function waitBot(){stopPoll();var until=Date.now()+600000;poll=setInterval(function(){if(Date.now()>until)return stopPoll();api({do:'botState'}).then(function(d){if(d&&d.ok&&d.bot){stopPoll();data.bot=d.bot;draw()}})},2500)}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&poll)api({do:'botState'}).then(function(d){if(d&&d.ok&&d.bot){stopPoll();data.bot=d.bot;draw()}})});
function draw(){root.textContent='';root.appendChild(bar());var s=data&&data.state;
  if(!data){root.appendChild(el('div','err',''));return}
  if(s==='unknown'||s==='taken'||s==='architect'||s==='no-domain'||s==='error'){var t=el('div','tk');t.setAttribute('data-block','join-ticket');var top=el('div','top');top.appendChild(el('div','l',W.invite));
    if(data.name){var r=el('div','nrow');r.appendChild(el('div','n',data.name));if(s==='taken')r.appendChild(el('div','stamp gray',W.usedStamp));top.appendChild(r)}t.appendChild(top);t.appendChild(el('div','perf'));
    var rt=el('div','route');rt.appendChild(el('div','x',s==='taken'?W.used:s==='architect'?W.architect:s==='no-domain'?W.noDomain:s==='error'?f(W.err,{reason:data.reason||'?'}):W.unknown));
    var sub=s==='taken'?W.usedS:s==='architect'?W.architectS:s==='unknown'?W.unknownS:'';if(sub){var p=el('div','s',sub);p.style.marginTop='4px';rt.appendChild(p)}t.appendChild(rt);root.appendChild(t);
    if(s==='architect'&&data.signIn){var a=el('a','alt',W.notYou);a.href=data.signIn.login;root.appendChild(a)}return}
  // 904-6: an app of its own — its account is made right here, among the app's own people (never the node's sign-up)
  if(s==='welcome'&&data.own){var t0=ticket(null,W.invite,W.lead);var r0=el('div','route');r0.appendChild(step(1,'now',f(W.ownS1,{name:data.name}),f(W.ownS1s,{name:data.name})));r0.appendChild(step(2,'',W.s2,f(W.s2s,{name:data.name})));r0.appendChild(step(3,'',W.s3,W.s3s));t0.appendChild(r0);root.appendChild(t0);
    var em=el('input','in');em.type='email';em.autocomplete='email';em.placeholder=W.email;em.setAttribute('data-block','join-email');var pw=el('input','in');pw.type='password';pw.autocomplete='new-password';pw.placeholder=W.pass;pw.setAttribute('data-block','join-password');root.appendChild(em);root.appendChild(pw);
    var g0=goBtn('',f(W.become,{name:data.name}),null,function(){take(g0,{email:em.value.trim(),password:pw.value})});g0.setAttribute('data-block','join-go');g0.style.marginTop='12px';root.appendChild(g0);root.appendChild(el('div','fine',f(W.ownFine,{name:data.name})));msgBox();return}
  if(s==='welcome'){var t1=ticket(null,W.invite,W.lead);var r1=el('div','route');r1.appendChild(step(1,'now',W.s1,W.s1s));r1.appendChild(step(2,'',W.s2,f(W.s2s,{name:data.name})));r1.appendChild(step(3,'',W.s3,W.s3s));t1.appendChild(r1);root.appendChild(t1);
    var g=goBtn('',W.go,null,function(){location.href=data.signIn.register});g.setAttribute('data-block','join-go');root.appendChild(g);root.appendChild(el('div','cap',W.goCap));
    var a1=el('a','alt',W.haveAcc);a1.href=data.signIn.login;root.appendChild(a1);root.appendChild(el('div','fine',W.fine));return}
  if(s==='signed'){var t2=ticket(null,W.invite,W.lead);var r2=el('div','route');r2.appendChild(step(1,'ok',W.acc,data.email));r2.appendChild(step(2,'now',W.s2,f(W.s2s,{name:data.name})));r2.appendChild(step(3,'',W.s3,W.s3s));t2.appendChild(r2);root.appendChild(t2);
    var g2=goBtn('',f(W.become,{name:data.name}),null,function(){take(g2)});root.appendChild(g2);var a2=el('a','alt',W.notYou);a2.href=data.signIn.login;root.appendChild(a2);msgBox();return}
  if(s==='admin'){var st=el('div','stamp',W.stamp);var t3=ticket(st,W.accepted,null);var r3=el('div','route');r3.appendChild(step(1,'ok',W.acc,data.email));r3.appendChild(step(2,'ok',f(W.youAdmin,{name:data.name}),data.bot?null:W.recorded));
    r3.appendChild(data.bot?step(3,'ok',W.botReady,f(W.botOwn,{bot:'@'+data.bot.username})):step(3,'now',W.bot,data.factory?W.botS:data.factoryDown?W.factoryDown:W.noFactory));t3.appendChild(r3);root.appendChild(t3);
    if(data.bot){var o=goBtn('tg',W.openBot,PLANE,function(){location.href=data.bot.open});o.setAttribute('data-block','join-open');root.appendChild(o);var nx=el('div','next',f(data.nodeSub?W.nextNode:W.next,{name:data.name}));nx.setAttribute('data-block','join-next');root.appendChild(nx);if(data.site)root.appendChild(keep());return}
    if(data.site)root.appendChild(keep());
    if(data.factory){var gb=goBtn('tg',W.getBot,PLANE,function(){gb.disabled=true;api({do:'bot'}).then(function(d){gb.disabled=false;if(d&&d.ok&&d.bot){data.bot=d.bot;draw();return}if(d&&d.ok&&d.url){waitBox();waitBot();location.href=d.url;return}if(d&&d.reason==='factory-dead'){data.factory=false;data.factoryDown=true;draw();return}msgBox(why(d&&d.reason))})});gb.setAttribute('data-block','join-bot');root.appendChild(gb);
      if(poll)waitBox();else root.appendChild(el('div','cap',W.getBotCap))}
    msgBox();return}}
var mb=null;function msgBox(t){if(!mb||!mb.isConnected){mb=el('div','err');root.appendChild(mb)}mb.textContent=t||''}
function waitBox(){var w=el('div','wait');w.appendChild(el('span','spin'));w.appendChild(el('span',null,W.waiting));root.appendChild(w)}
function take(b,more){b.disabled=true;api(Object.assign({do:'take'},more||{})).then(function(d){if(d&&d.ok){data=d;try{localStorage.removeItem('fractera-join')}catch(e){}try{localStorage.setItem('fractera-join-admin',code);if(d.ticket)localStorage.setItem('fractera-join-ticket',d.ticket)}catch(e){}draw();return}b.disabled=false;
  if(d&&(d.reason==='taken'||d.reason==='unknown')&&!more){data={state:d.reason,name:data.name};draw();return}msgBox(why(d&&d.reason))})}
(function start(){var h=(location.hash||'').slice(1);if(h){code=h;try{localStorage.setItem('fractera-join',h)}catch(e){}history.replaceState(null,'',location.pathname+location.search)}
  else{try{code=localStorage.getItem('fractera-join')||localStorage.getItem('fractera-join-admin')||''}catch(e){}}
  back=new URLSearchParams(location.search).get('signed-in')==='1';if(!code){data={state:'unknown'};draw();return}
  api({do:'state'}).then(function(d){if(!d||!d.ok){data={state:'error',reason:(d&&d.reason)||'?'};draw();return}data=d;if(!picked&&(d.lang==='en'||d.lang==='ru')&&D.words[d.lang]){L=d.lang;W=D.words[L];document.documentElement.lang=L;document.title=W.title}if(d.state==='signed'&&back){draw();var g=root.querySelector('.go');if(g)take(g);return}draw()})})();
`

/** The page — the same for every element; what it shows comes from the door by the code the browser holds. */
function html(door = '/api/node/join') {
  const boot = JSON.stringify({ door, words: WORDS }).replace(/</g, '\\u003c')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>Fractera</title><style>${CSS}</style></head>
<body><div id="app" data-block="join-page"></div><script>window.__JOIN__=${boot};${SOURCE}</script></body></html>`
}

module.exports = { html, WORDS }
