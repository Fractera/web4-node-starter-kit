'use strict'
// @local — the Pult's own window, plain JS inlined into lib/node/tg-app/page.cjs (no React there); nothing else draws it
// AN ELEMENT'S BOT FROM THE PULT (node step 839). The owner, 2026-11-22 (Telegram 901): «после создания нового элемента у нас есть кнопка
// сайт которая уже работает но в пульте мы не можем создать агента … при нажатии на кнопку Bot открыть информационное окно которое обучит
// пользователь активировать бота … бот скорее всего будет активирован на чужом компьютере поэтому инструкция должна быть также доступна для
// скачивания … результаты этой инструкции также должен быть доступен для интерактивного ввода в том числе и здесь … копирование имени
// копирования название телеграмм бота возможность вставить как Токен так и всю строчку целиком а также возможность перейти по вкладке для
// активации … дизайн … похож на тот … ввести логины пароль для пользователя элемента».
// Design (skill interface-design): Intent — the architect on the phone, an element just born, its agent unreachable in Telegram; finish it
// here or hand it to someone. Focal — step 3, the one field that closes the job (the paste); steps 1–2 are quiet rows with copy buttons.
// Feel — BotFather's own order, Telegram-native: the same accented card as «Ждёт вас» (the admin window), numbered circles that turn green
// when done. The hand-off lives below a divider: «Переслать» (a Telegram message to anyone) and «Скачать» (a file).
// The server half reuses the element's own «Telegram-бот» page logic (`_agent-kit/server/telegram.cjs`: the token from the token or the
// whole BotFather message, the name rule, getMe, the activation link) — nothing of it is written twice.
// 🔒 SOURCE and CSS are string literals: the core's build minifies this file and a function's text would lose its names (✗ 788-2, 14:08).
// ✗ 2026-11-23 (the owner's screenshot, Telegram 1104/1106): a grid item is `min-width: auto` — the nowrap username widened the `1fr` column
// past the card at 390 px; the column is `minmax(0,1fr)` and its item `min-width: 0`, so the long names end with an ellipsis inside the card.

const CSS = '.bs{margin-top:12px}.bs-step{display:grid;grid-template-columns:24px minmax(0,1fr);gap:10px;margin-top:14px;align-items:start}.bs-step>div{min-width:0}' +
  '.bs-n{width:24px;height:24px;border-radius:12px;background:var(--bg);color:var(--link);font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;font-variant-numeric:tabular-nums}' +
  '.bs-n.ok{background:var(--ok);color:#fff}.bs-step .x{font-weight:600;text-wrap:pretty}.bs-step .s{color:var(--hint);font-size:13px;margin-top:3px;text-wrap:pretty}' +
  '.bs-kv{margin-top:8px;background:var(--bg);border-radius:12px;overflow:hidden}.bs-row{display:flex;align-items:center;gap:10px;min-height:44px;padding:6px 6px 6px 12px}' +
  '.bs-row+.bs-row{border-top:1px solid var(--line)}.bs-row .k{font-size:12px;color:var(--hint)}.bs-row .v{font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bs-row .mid{flex:1;min-width:0}' +
  '.bs-cp{flex:none;width:44px;height:44px;border:0;border-radius:10px;background:none;color:var(--link);display:flex;align-items:center;justify-content:center;padding:0}.bs-cp:active{transform:scale(.94)}.bs-cp svg{width:20px;height:20px}.bs-cp.spin-on svg{animation:bs-spin .8s linear infinite}.bs-cp:disabled{opacity:.5}@keyframes bs-spin{to{transform:rotate(360deg)}}' +
  '.bs input.bs-tok{width:100%;margin-top:8px;font:inherit;font-size:16px;padding:10px 11px;border-radius:10px;border:0;background:var(--bg);color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.bs-hand{margin-top:16px;padding-top:12px;border-top:1px solid var(--line)}.bs-hand .acts{margin-top:8px}' +
  // 894-1: «Создать бота» by the node's factory on top; the hand road folds below it (a fold inside the card takes the page's surface)
  '.bs-one{margin-top:14px;margin-bottom:4px}.bs-nof{padding-bottom:14px;border-bottom:1px solid var(--line)}.bs-one button.big{display:flex;align-items:center;justify-content:center;gap:8px}.bs-one button.big svg{width:18px;height:18px;flex:none}' +
  '.fs-what .fold{margin-top:12px}.fs-what .foldt>div{white-space:pre-line}.bs .fold,.bs .foldt{background:var(--bg)}.bs .fold{margin-top:12px}.bs-wait{display:flex;gap:8px;align-items:center;margin-top:10px;font-size:14px}'

const SOURCE = `
var botFor=null;
function bsStep(n,done,title,sub){var s=el('div','bs-step');s.appendChild(el('span','bs-n'+(done?' ok':''),done?'✓':String(n)));var m=el('div');m.appendChild(el('div','x',title));if(sub)m.appendChild(el('div','s',sub));s.appendChild(m);return {box:s,body:m}}
var BS_NS='http://www.w3.org/2000/svg';
function bsIcon(done){var v=document.createElementNS(BS_NS,'svg');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('fill','none');v.setAttribute('stroke','currentColor');v.setAttribute('stroke-width',done?'2.4':'2');v.setAttribute('stroke-linecap','round');v.setAttribute('stroke-linejoin','round');v.setAttribute('aria-hidden','true');
  var add=function(tag,at){var x=document.createElementNS(BS_NS,tag);for(var k in at)x.setAttribute(k,at[k]);v.appendChild(x)};
  if(done)add('path',{d:'M5 12.5l4.5 4.5L19 7.5'});else{add('rect',{x:'9',y:'9',width:'12',height:'12',rx:'2'});add('path',{d:'M5 15V5a2 2 0 0 1 2-2h10'})}return v}
function bsCopyRow(kv,k,v,onNew){var r=el('div','bs-row');var m=el('div','mid');m.appendChild(el('div','k',k));m.appendChild(el('div','v',v));r.appendChild(m);
  var b=el('button','bs-cp');b.type='button';b.setAttribute('aria-label',W.copy+': '+k);b.appendChild(bsIcon(false));
  b.onclick=function(ev){ev.stopPropagation();tap();try{navigator.clipboard.writeText(v);b.replaceChildren(bsIcon(true));b.setAttribute('aria-label',W.copied);setTimeout(function(){b.replaceChildren(bsIcon(false));b.setAttribute('aria-label',W.copy+': '+k)},1600)}catch(x){}};
  r.appendChild(b);
  // 942-5 (Roma 133, again 176: «одно делаем другое не делаем»): the username's reload is an icon inside its field, as on the panel — no text button
  if(onNew){var n=el('button','bs-cp');n.type='button';n.setAttribute('aria-label',W.bsNewUserIcon);n.setAttribute('data-block','tg-app-bot-new-username');n.appendChild(bsReload());
    n.onclick=function(ev){ev.stopPropagation();tap();n.disabled=true;n.classList.add('spin-on');onNew(function(){n.disabled=false;n.classList.remove('spin-on')})};r.appendChild(n)}
  kv.appendChild(r)}
function bsReload(){var v=document.createElementNS(BS_NS,'svg');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('fill','none');v.setAttribute('stroke','currentColor');v.setAttribute('stroke-width','2');v.setAttribute('stroke-linecap','round');v.setAttribute('stroke-linejoin','round');v.setAttribute('aria-hidden','true');
  ['M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8','M21 3v5h-5','M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16','M8 16H3v5'].forEach(function(d){var x=document.createElementNS(BS_NS,'path');x.setAttribute('d',d);v.appendChild(x)});return v}
// the name and the username rows; fresh(done) asks the node for a new username and redraws
function bsNames(kv,name,user,fresh){kv.textContent='';bsCopyRow(kv,W.bsName,name);bsCopyRow(kv,W.bsUser,user,fresh)}
// 900 (Roma 3055): BotFather opens with /newbot already in its input — Telegram's draft link t.me/<username>?text= (core.telegram.org/api/links)
var FATHER_NEWBOT='/BotFather?text=%2Fnewbot';
function bsTg(path){tap();post('web_app_open_tg_link',{path_full:path})}
function bsPlane(){var v=document.createElementNS(BS_NS,'svg');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('fill','currentColor');v.setAttribute('aria-hidden','true');var p=document.createElementNS(BS_NS,'path');p.setAttribute('d','M21.4 3.6 2.9 10.7c-1.3.5-1.3 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.8.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.3-1.5zM9.6 15.3l-.4 3.7-1.5-4.8 10.2-6.4-8.3 7.5z');v.appendChild(p);return v}
// 894-1: one press — the factory's link opens Telegram's own window; the card's window waits (watch) and closes when the bot is connected
function bsOne(e,body,msg){var o=el('div','bs-one');o.setAttribute('data-block','tg-app-bot-one-press');o.appendChild(el('div','l',W.bsOneTitle));
  var go=btn('big',W.bsOneBtn,function(b){tap();b.disabled=true;msg.className='';msg.textContent='';call({action:'bot',id:e.id,do:'factoryLink'}).then(function(x){b.disabled=false;
    if(x&&x.ok&&x.url){bsTg(x.url.replace(/^https:\\/\\/t\\.me/,''));msg.textContent='';var w8=el('div','bs-wait');w8.appendChild(el('span','spin'));w8.appendChild(el('span',null,W.bsOneWait));msg.appendChild(w8);if(win)win.at=Date.now();watch();return}
    // 942: the factory died — Telegram would only say «you are not a member of the chat»; the window names the dead bot and offers a new factory
    if(x&&x.reason==='factory-dead'){call({action:'bot',id:e.id,do:'state'}).then(function(d){var nb=el('div');bsNoFactory(nb,msg,(d&&d.factoryDead)||'?');if(nb.firstChild)o.replaceWith(nb.firstChild)});return}
    msg.className='err';msg.textContent=why(x&&x.reason)})});go.insertBefore(bsPlane(),go.firstChild);go.setAttribute('data-block','tg-app-bot-one-press-go');o.appendChild(go);
  o.appendChild(el('div','note',W.bsOneNote));body.appendChild(o)}
function bsNoFactory(body,msg,dead){var o=el('div','bs-one bs-nof');o.setAttribute('data-block','tg-app-bot-no-factory');if(dead)o.setAttribute('data-factory-dead',dead);o.appendChild(el('div','s',dead?W.bsFactoryDead.replace('{bot}','@'+dead):W.bsNoFactory));var ac=el('div','acts');
  ac.appendChild(btn('big',dead?W.bsNewFactory:W.bsMakeFactory,function(b){tap();b.disabled=true;call({action:'factory',do:'card'}).then(function(x){if(!x||!x.ok){b.disabled=false;msg.className='err';msg.textContent=why(x&&x.reason);return}
    call({action:'state'}).then(function(d){if(d&&d.ok&&d.state){last=d.state;openWin('ask',x.id)}else b.disabled=false})})}));o.appendChild(ac);body.appendChild(o)}
// 894-1: the factory card's window — BotFather's steps for ONE bot, once per node; the node switches its management on and checks it
function factorySetup(a){var c=el('div','bs');c.setAttribute('data-block','tg-app-factory-setup');var body=el('div'),msg=el('div');body.appendChild(el('div','s',W.loading));c.appendChild(body);c.appendChild(msg);
  call({action:'factory',do:'state'}).then(function(d){body.textContent='';if(!d||!d.ok){msg.className='err';msg.textContent=why(d&&d.reason);return}
    if(d.ready){body.appendChild(el('div','s',W.fsReady.replace('{bot}','@'+d.username)));return}fsSteps(d,body,msg)});return c}
function fsSteps(d,body,msg){var s1=bsStep(1,false,W.bs1,W.fs1s);var a1=el('div','acts');a1.appendChild(btn('soft',W.bsOpenFather,function(){bsTg(FATHER_NEWBOT)}));s1.body.appendChild(a1);body.appendChild(s1.box);
  var s2=bsStep(2,false,W.bs2,W.bs2s);var kv=el('div','bs-kv');
  // 942-5 (Roma 176): the factory's username is taken (a deleted bot keeps its name in Telegram) — a fresh one by the same icon, kept on the node
  var fresh=function(done){call({action:'factory',do:'newUsername'}).then(function(x){if(x&&x.ok){d.suggest.username=x.username;bsNames(kv,d.suggest.name,d.suggest.username,fresh)}else done()},function(){done()})};
  bsNames(kv,d.suggest.name,d.suggest.username,fresh);s2.body.appendChild(kv);body.appendChild(s2.box);
  var s3=bsStep(3,false,W.bs3,W.fs3s);var t=el('input','bs-tok');t.type='text';t.spellcheck=false;t.setAttribute('autocapitalize','off');t.setAttribute('autocomplete','off');t.placeholder=W.bsPaste;s3.body.appendChild(t);
  var a3=el('div','acts');a3.appendChild(btn('',W.bsConnect,function(b){if(!t.value.trim())return;tap();b.disabled=true;b.textContent=W.fsChecking;msg.className='';msg.textContent='';
    call({action:'factory',do:'token',token:t.value}).then(function(x){if(x&&x.ok){t.value='';closeWin(W.fsReady.replace('{bot}','@'+x.username));return}
      b.disabled=false;b.textContent=W.bsConnect;msg.className='err';msg.textContent=why(x&&x.reason)})}));s3.body.appendChild(a3);body.appendChild(s3.box)}
function bsDownloadOk(){var v=(h.get('tgWebAppVersion')||'0').split('.').map(Number);return v[0]>=8}
function botSetup(e){var c=el('div','ask bs');c.setAttribute('data-block','tg-app-bot-setup');c.setAttribute('data-bot-setup',e.id);
  c.appendChild(el('div','t',W.bsTitle.replace('{name}',e.name)));c.appendChild(el('div','s bs-lead',W.bsLead));
  var body=el('div'),msg=el('div');body.appendChild(el('div','s',W.loading));c.appendChild(body);c.appendChild(msg);
  call({action:'bot',id:e.id,do:'state'}).then(function(d){body.textContent='';if(!d||!d.ok){msg.className='err';msg.textContent=why(d&&d.reason);return}bsSteps(e,d,body,msg)});
  return c}
function bsSteps(e,d,body,msg){var connected=!!d.botUsername;var outer=body;
  if(!connected){if(d.factory){var ld=outer.parentNode&&outer.parentNode.querySelector('.bs-lead');if(ld)ld.textContent=W.bsLeadOne;bsOne(e,outer,msg)}else bsNoFactory(outer,msg,d.factoryDead);body=el('div')}
  var s1=bsStep(1,connected,W.bs1,connected?null:W.bs1s);if(!connected){var a1=el('div','acts');a1.appendChild(btn('soft',W.bsOpenFather,function(){bsTg(FATHER_NEWBOT)}));s1.body.appendChild(a1)}body.appendChild(s1.box);
  var s2=bsStep(2,connected,W.bs2,connected?null:W.bs2s);if(!connected){var kv=el('div','bs-kv');
    // 940 (Roma 113–114): a username is never typed — a fresh one by one press (the icon inside its field, 133), kept on the node like on the element's page
    var fresh=function(done){call({action:'bot',id:e.id,do:'newUsername'}).then(function(x){if(x&&x.ok){d.username=x.username;bsNames(kv,d.name,d.username,fresh)}else done()},function(){done()})};
    bsNames(kv,d.name,d.username,fresh);s2.body.appendChild(kv)}body.appendChild(s2.box);
  var s3=bsStep(3,connected,connected?W.bs3done.replace('{bot}','@'+d.botUsername):W.bs3,connected?null:W.bs3s);
  if(!connected){var t=el('input','bs-tok');t.type='text';t.spellcheck=false;t.setAttribute('autocapitalize','off');t.setAttribute('autocomplete','off');t.placeholder=W.bsPaste;s3.body.appendChild(t);
    var a3=el('div','acts');a3.appendChild(btn('',W.bsConnect,function(b){if(!t.value.trim())return;tap();b.disabled=true;b.textContent=W.bsConnecting;msg.className='';msg.textContent='';
      call({action:'bot',id:e.id,do:'token',token:t.value}).then(function(x){if(x&&x.ok){t.value='';d.botUsername=x.username;body.textContent='';bsSteps(e,d,body,msg);return}
        b.disabled=false;b.textContent=W.bsConnect;msg.className='err';msg.textContent=why(x&&x.reason)})}));s3.body.appendChild(a3)}
  body.appendChild(s3.box);
  var s4=bsStep(4,connected&&d.allowed>0,W.bs4,connected?W.bs4s:W.bs4wait);
  if(connected){var a4=el('div','acts');a4.appendChild(btn(d.allowed>0?'soft':'',W.bsActivate.replace('{bot}','@'+d.botUsername),function(b){b.disabled=true;
      call({action:'bot',id:e.id,do:'activate'}).then(function(x){b.disabled=false;if(x&&x.ok&&x.url){bsTg(x.url.replace(/^https:\\/\\/t\\.me/,''));setTimeout(load,15000);return}msg.className='err';msg.textContent=why(x&&x.reason)})}));s4.body.appendChild(a4)}
  body.appendChild(s4.box);
  if(connected)return;
  // 904-5 (Roma 3304: «Telegram бот уже должен создаваться через фабрику там до сих пор висит ручной режим по дефолту»): the hand road is
  // always folded — the factory (or making it) is the one road in view
  fold(outer,W.bsHand,body);
  var hand=el('div','bs-hand');hand.appendChild(el('div','s',W.bsOther));var ah=el('div','acts');
  ah.appendChild(btn('soft',W.bsShare,function(){bsTg('/share/url?url='+encodeURIComponent('https://t.me/BotFather')+'&text='+encodeURIComponent(d.guide))}));
  ah.appendChild(btn('soft',W.bsDownload,function(b){tap();b.disabled=true;call({action:'bot',id:e.id,do:'guide'}).then(function(x){b.disabled=false;if(!x||!x.ok){msg.className='err';msg.textContent=why(x&&x.reason);return}
    var url=location.origin+x.url;if(bsDownloadOk())post('web_app_request_file_download',{url:url,file_name:x.file});else post('web_app_open_link',{url:url})})}));
  hand.appendChild(ah);body.appendChild(hand)}
`

const WORDS = {
  ru: {
    bsTitle: 'Бот для агента «{name}»', bsLead: 'Агент элемента будет отвечать в своём боте. Четыре шага — две минуты.',
    bs1: 'Откройте @BotFather и отправьте /newbot', bs1s: 'Это официальный бот Telegram, который создаёт ботов. Команда /newbot уже будет в поле ввода — просто отправьте её.', bsOpenFather: 'Открыть @BotFather с /newbot',
    bs2: 'Дайте ему имя и username', bs2s: 'BotFather спросит их по очереди. Username занят — нажмите 🔄 в его поле.', bsNewUserIcon: 'Новый username', bsNewUser: '🔄 Новое имя пользователя', bsUserHint: 'Telegram помнит имя пользователя и после удаления бота — новое берётся одной кнопкой.', bsName: 'Имя', bsUser: 'Username',
    bs3: 'Вставьте ответ BotFather', bs3s: 'Токен или всё сообщение целиком — узел сам найдёт токен и проверит его в Telegram.', bs3done: 'Бот подключён: {bot}',
    bsPaste: 'Токен или сообщение BotFather', bsConnect: 'Подключить', bsConnecting: 'Проверяю в Telegram…',
    bs4: 'Нажмите Start в боте', bs4s: 'Так бот узнает вас — и будет слушать только вас.', bs4wait: 'Станет доступно, когда бот подключён.', bsActivate: 'Открыть {bot}',
    bsOther: 'Бота создаёт другой человек? Отправьте ему инструкцию — он пришлёт вам ответ BotFather, вы вставите его в шаг 3.',
    bsShare: 'Переслать в Telegram', bsDownload: 'Скачать инструкцию', bsTap: 'Нажмите «Бот» — создадим его за две минуты.', bsStart: 'Бот подключён — осталось нажать в нём Start (кнопка «Бот»).',
    // 894-1: the node's bot factory
    bsLeadOne: 'Агент элемента будет отвечать в своём боте.', bsOneTitle: 'Одним нажатием', bsOneBtn: 'Создать бота', bsOneNote: 'Telegram откроет своё окно с готовым именем и адресом — их можно поменять. Нажмите «Создать»: бот будет вашим, карточка закроется сама.',
    bsOneWait: 'Жду Telegram — нажмите «Создать» в его окне…', bsHand: 'Или вручную через @BotFather', bsNoFactory: 'Боты узла делает «Фабрика ботов»: один бот на весь узел, вы делаете его однажды — дальше каждый бот одним нажатием.', bsMakeFactory: 'Сделать фабрику', bsFactoryDead: 'Фабрика ботов узла не работает: Telegram больше не знает {bot} — бот удалён или его токен сброшен. Пока нет новой, бота не создать.', bsNewFactory: 'Сделать новую фабрику',
    fs1s: 'Официальный бот Telegram, который создаёт ботов. Команда /newbot уже будет в поле ввода — просто отправьте её. Фабрика — обычный бот: режим управления ботами узел включит ей сам.', fs3s: 'Токен или всё сообщение целиком — узел проверит его, сам включит фабрике управление ботами и закроет карточку.',
    fsWhat: 'Что это и зачем?', fsWhatText: 'Фабрика — инструмент, который делает Telegram-ботов для элементов. Больше она ни для чего не нужна.\n\n• Вы делаете её один раз: это обычный бот в @BotFather.\n• Писать в неё не нужно — с ней работает сам узел, без ИИ.\n• Дальше бот любого элемента, вашего или приглашённого друга, создаётся кнопкой «Создать бота»: Telegram показывает своё окно, человек жмёт «Создать».\n• Узел забирает ключ нового бота, подключает его к элементу и закрывает для чужих: внутри только владелец и вы.\n• Бот принадлежит тому, кто нажал. Ключи хранятся только на компьютере узла.\n\nПочему не главный бот: его слушает главный агент, а Telegram отдаёт события бота только одному читателю.',
    fsChecking: 'Проверяю и включаю…', fsReady: 'Фабрика готова: {bot} — теперь бот любого элемента одним нажатием',
  },
  en: {
    bsTitle: 'A bot for the agent «{name}»', bsLead: 'The element\'s agent will answer in a bot of its own. Four steps — two minutes.',
    bs1: 'Open @BotFather and send /newbot', bs1s: 'Telegram\'s official bot that creates bots. /newbot is already in its input — just send it.', bsOpenFather: 'Open @BotFather with /newbot',
    bs2: 'Give it a name and a username', bs2s: 'BotFather asks for them one by one. Username taken — press 🔄 in its field.', bsNewUserIcon: 'New username', bsNewUser: '🔄 New username', bsUserHint: 'Telegram keeps a username even after its bot is deleted — a new one takes one press.', bsName: 'Name', bsUser: 'Username',
    bs3: 'Paste BotFather\'s answer', bs3s: 'The token or the whole message — the node finds the token itself and checks it with Telegram.', bs3done: 'Bot connected: {bot}',
    bsPaste: 'The token or BotFather\'s message', bsConnect: 'Connect', bsConnecting: 'Checking with Telegram…',
    bs4: 'Press Start in the bot', bs4s: 'This is how the bot learns you — it listens to you alone.', bs4wait: 'Available once the bot is connected.', bsActivate: 'Open {bot}',
    bsOther: 'Someone else creates the bot? Send them the guide — they send you BotFather\'s answer, you paste it in step 3.',
    bsShare: 'Forward in Telegram', bsDownload: 'Download the guide', bsTap: 'Press «Bot» — we create it in two minutes.', bsStart: 'The bot is connected — press Start in it (the «Bot» button).',
    // 894-1: the node's bot factory
    bsLeadOne: 'The element\'s agent will answer in a bot of its own.', bsOneTitle: 'In one press', bsOneBtn: 'Create the bot', bsOneNote: 'Telegram opens its own window with the name and the address filled in — you may change them. Press «Create»: the bot is yours, the card closes by itself.',
    bsOneWait: 'Waiting for Telegram — press «Create» in its window…', bsHand: 'Or by hand with @BotFather', bsNoFactory: 'The node\'s bots are made by the «Bot factory»: one bot for the whole node, made once — then every bot in one press.', bsMakeFactory: 'Make the factory',
    // 942: the factory died (its bot deleted or its token reset — Telegram's own answer)
    bsFactoryDead: 'The node\'s bot factory is down: Telegram no longer knows {bot} — the bot was deleted or its token reset. Until a new one is made, no bot can be created.', bsNewFactory: 'Make a new factory',
    fs1s: 'Telegram\'s official bot that creates bots. /newbot is already in its input — just send it. The factory is an ordinary bot: the node switches its bot management on itself.', fs3s: 'The token or the whole message — the node checks it, switches the factory\'s bot management on and closes the card.',
    fsWhat: 'What is it and why?', fsWhatText: 'The factory is a tool that makes Telegram bots for elements. It is needed for nothing else.\n\n• You make it once: an ordinary bot in @BotFather.\n• Nobody writes to it — the node itself works with it, with no AI.\n• After it, the bot of any element, yours or an invited friend\'s, comes from the button «Create the bot»: Telegram shows its own window, the person presses «Create».\n• The node takes the new bot\'s key, connects it to the element and closes it to strangers: only the owner and you are inside.\n• The bot belongs to whoever pressed. The keys stay only on the node’s machine.\n\nWhy not the main bot: the main agent listens to it, and Telegram gives a bot\'s events to one reader only.',
    fsChecking: 'Checking and switching on…', fsReady: 'The factory is ready: {bot} — now any element\'s bot comes in one press',
  },
}

const ERRORS = {
  ru: {
    'empty-token': 'Вставьте токен или сообщение BotFather.', 'bad-format': 'Токена в тексте нет. Он выглядит так: 1234567890:AAH… — 35 знаков после двоеточия.',
    'token-rejected': 'Telegram не принял этот токен. Скопируйте его из BotFather заново.', 'telegram-unreachable': 'Telegram сейчас не отвечает узлу — попробуйте через минуту.',
    'not-custom': 'Бота из пульта можно подключить кастомному элементу; встроенному — на его странице «Telegram-бот».', 'no-bot-username': 'Сначала подключите бота (шаг 3).',
    'factory-token-in-use': 'Это токен бота, который уже работает в узле. Фабрике нужен отдельный бот — создайте новый в @BotFather.', 'factory-not-a-bot': 'Это не токен бота.',
    'factory-management-off': 'Telegram не дал включить управление ботами. Откройте @BotFather → Mini App → ваш бот → Settings → Bot Management Mode, включите и нажмите «Подключить» ещё раз.',
    'no-factory': 'У узла ещё нет фабрики ботов.', 'factory-dead': 'Фабрика ботов узла не работает — её карточка ждёт вас.', 'has-a-bot': 'У элемента уже есть бот.', 'factory-ready': 'Фабрика уже есть.', 'no-factory-yet': 'Фабрика ещё не подключена.',
  },
  en: {
    'empty-token': 'Paste the token or BotFather\'s message.', 'bad-format': 'No token in the text. It looks like 1234567890:AAH… — 35 characters after the colon.',
    'token-rejected': 'Telegram did not accept this token. Copy it from BotFather again.', 'telegram-unreachable': 'Telegram does not answer the node right now — try in a minute.',
    'not-custom': 'The Pult connects a bot to a custom element; a built-in one — on its «Telegram bot» page.', 'no-bot-username': 'Connect the bot first (step 3).',
    'factory-token-in-use': 'This is the token of a bot the node already uses. The factory needs a bot of its own — create a new one in @BotFather.', 'factory-not-a-bot': 'This is not a bot\'s token.',
    'factory-management-off': 'Telegram did not let the node switch bot management on. Open @BotFather → Mini App → your bot → Settings → Bot Management Mode, turn it on and press «Connect» again.',
    'no-factory': 'The node has no bot factory yet.', 'factory-dead': 'The node\'s bot factory is down — its card waits for you.', 'has-a-bot': 'The element already has a bot.', 'factory-ready': 'The factory is already there.', 'no-factory-yet': 'The factory is not connected yet.',
  },
}

/** The guide another person follows — no token, no secret: the names to type and where the answer goes. */
function guideText(lang, { element, node, name, username }) {
  if (lang === 'ru') {
    return [
      `Бот для агента «${element}»${node ? ` (узел ${node})` : ''}`,
      '',
      '1. Откройте в Telegram @BotFather: https://t.me/BotFather?text=%2Fnewbot',
      '2. Отправьте ему /newbot (по ссылке команда уже в поле ввода)',
      `3. Имя бота: ${name}`,
      `4. Username бота: ${username}`,
      '   (если занят — добавьте цифру перед _bot)',
      '5. BotFather пришлёт сообщение с токеном. Перешлите это сообщение целиком тому, кто прислал вам инструкцию.',
      '',
      'Токен — ключ от бота: не публикуйте его и не отправляйте никому другому.',
    ].join('\n')
  }
  return [
    `A bot for the agent «${element}»${node ? ` (node ${node})` : ''}`,
    '',
    '1. Open @BotFather in Telegram: https://t.me/BotFather?text=%2Fnewbot',
    '2. Send it /newbot (the link puts it in the input already)',
    `3. Bot name: ${name}`,
    `4. Bot username: ${username}`,
    '   (taken — add a digit before _bot)',
    '5. BotFather sends a message with the token. Forward that whole message to the person who sent you this guide.',
    '',
    'The token is the key to the bot: never publish it or send it to anyone else.',
  ].join('\n')
}

module.exports = { CSS, SOURCE, WORDS, ERRORS, guideText }
