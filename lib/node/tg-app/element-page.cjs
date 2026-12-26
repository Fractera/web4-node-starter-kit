'use strict'
// A NATIVE ELEMENT'S MINI APP — THE PAGE ITS BOT'S MENU BUTTON OPENS (node step 853; Roma 2026-11-24 through the fractera.ai server's agent,
// approved 1296: «Mini App без раздела проектов — только просмотр расхода токенов, «Перейти на сайт» и «Перейти в чат»»). Drawn by the
// core, the same family as the Pult (lib/node/tg-app/page.cjs): plain HTML and a little JavaScript, Telegram's theme, no session — every
// call carries the launch data signed by THIS element's bot. Intent — the person between other things: how much of the agent's fuel is
// gone, and a way to the element's site or back to its chat. Focal — the context window's percent; under it the account's two limits.
// Words from the node — textContent only.

const WORDS = {
  en: { title: 'Mini App', loading: 'Loading…', ctx: 'Context window', ctxNone: 'No turn yet — the window fills with the first one', fiveHour: 'Current session', sevenDay: 'This week', resets: 'resets {t}', noLimits: 'The account\'s limits appear after the agent\'s first turn', modes: { coding: 'working', waiting: 'waiting', sleeping: 'asleep' }, own: 'its own subscription', node: 'the node\'s subscription', agent: 'Agent', accUnknown: 'subscription not known yet', limitHit: 'limit reached · until {t}', modelDefault: 'default model', effort: 'effort {e}', modelPick: 'Model', effortPick: 'Effort', effortFixed: 'This model runs on effort {e}.', switchTo: 'Switch', switching: 'Switching…', willSwitch: 'Switches to {m} after the current turn — the conversation goes on', asleepSwitch: 'The agent is asleep — write to it in the chat, it wakes on the same conversation; then switch here', ultraNote: 'Ultracode — in the chat: /opus', switchFailed: 'Not switched: {reason}', change: 'Change', quiz: 'Product quiz · {p}% · level {l}', quizVersion: 'Product quiz · version {n} of {of}: {state}', quizStates: { done: 'works', testing: 'being tried', current: 'being built', later: 'later' }, site: 'Go to the site', noSite: 'No site of its own on the node\'s domain yet', chat: 'Go to the chat', chatHint: 'The Mini App closes, the agent hears you came from here', failed: 'Not loaded: {reason}', keys: 'Keys', keySetShort: 'set', keyNone: 'not set', keyOpening: 'opening…', keyStripe: 'Stripe', keyFailed: 'The form did not open: {reason}', errors: { forged: 'The launch is not this bot\'s', stale: 'The launch is old — reopen the Mini App', 'not-allowed': 'This bot has not admitted you', 'not-native': 'This element has its own Mini App', 'no-bot': 'This element has no bot yet — it is made on its «Telegram bot» page', 'no-data': 'Open it from the element\'s bot in Telegram' } },
  ru: { title: 'Мини-приложение', loading: 'Загрузка…', ctx: 'Окно контекста', ctxNone: 'Хода ещё не было — окно заполнится с первым', fiveHour: 'Текущая сессия', sevenDay: 'Неделя', resets: 'сброс {t}', noLimits: 'Лимиты аккаунта появятся после первого хода агента', modes: { coding: 'работает', waiting: 'ждёт', sleeping: 'спит' }, own: 'своя подписка', node: 'подписка узла', agent: 'Агент', accUnknown: 'подписка ещё не известна', limitHit: 'лимит исчерпан · до {t}', modelDefault: 'модель по умолчанию', effort: 'усилие {e}', modelPick: 'Модель', effortPick: 'Усилие', effortFixed: 'У этой модели усилие {e}.', switchTo: 'Переключить', switching: 'Переключаю…', willSwitch: 'Переключится на {m} после текущего хода — разговор продолжится', asleepSwitch: 'Агент спит — напишите ему в чат, он проснётся в том же разговоре; потом переключите здесь', ultraNote: 'Ultracode — в чате: /opus', switchFailed: 'Не переключилось: {reason}', change: 'Изменить', quiz: 'Продуктовый квиз · {p}% · уровень {l}', quizVersion: 'Продуктовый квиз · версия {n} из {of}: {state}', quizStates: { done: 'работает', testing: 'проверяется', current: 'строится', later: 'позже' }, site: 'Перейти на сайт', noSite: 'Своего сайта на домене узла пока нет', chat: 'Перейти в чат', chatHint: 'Мини-приложение закроется, агент узнает, что вы пришли отсюда', failed: 'Не загрузилось: {reason}', keys: 'Ключи', keySetShort: 'задан', keyNone: 'не задан', keyOpening: 'открываю…', keyStripe: 'Stripe', keyFailed: 'Форма не открылась: {reason}', errors: { forged: 'Запуск не от этого бота', stale: 'Запуск устарел — откройте мини-приложение заново', 'not-allowed': 'Этот бот вас не допустил', 'not-native': 'У этого элемента своё мини-приложение', 'no-bot': 'У этого элемента ещё нет бота — он создаётся на его странице «Telegram-бот»', 'no-data': 'Откройте его из бота элемента в Telegram' } },
}

/** The words of the chat line the bot writes when the person goes back to the chat (`came-from` hears the same section). */
// 898-4: «Подписка неактивна» and the sign-in to Claude from the phone — the Pult's own script (lib/node/tg-app/claude-signin.cjs)
const CS = require('./claude-signin.cjs')
// 928 (Roma 4516): Telegram's «Назад» — this native page is a Mini App's first page; the sign-in page is opened FROM a screen
const BACK = require('./back.cjs')
const DAY = require('./day.cjs')
const EC = require('./element-cards.cjs')

const CHAT_LINE = { en: '📍 You came from the Mini App. Write — I answer.', ru: '📍 Вы пришли из мини-приложения. Пишите — отвечу.' }

function html(lang, id) {
  const w = WORDS[lang] ?? WORDS.en
  // 955: the Pult's words for «Ждёт вас» and the card's window (element-cards.cjs)
  const cfg = JSON.stringify({ w, id, cw: CS.WORDS[lang] ?? CS.WORDS.en, pw: EC.words(lang) }).replace(/</g, '\\u003c')
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><title>${w.title}</title>
<style>
:root{color-scheme:only light;--bg:#efeff4;--fg:#000;--hint:#8e8e93;--btn:#2481cc;--btnfg:#fff;--card:#fff;--link:#2481cc;--warn:#e5484d;--line:rgba(0,0,0,.08)}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html{-webkit-font-smoothing:antialiased}
body{margin:0;padding:14px 14px 40px;font:15px/1.4 system-ui,-apple-system,"SF Pro Text",Roboto,sans-serif;background:var(--bg);color:var(--fg)}
h1{font-size:22px;line-height:1.2;font-weight:700;letter-spacing:-.02em;margin:2px 4px}.sub{margin:2px 4px 14px;color:var(--hint);font-size:13px}
.card{background:var(--card);border-radius:14px;padding:14px;margin-bottom:12px}.k{font-size:12px;color:var(--hint)}
.big{font-size:34px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.1;margin:2px 0 8px}
.bar{height:6px;border-radius:3px;background:var(--line);overflow:hidden}.bar i{display:block;height:100%;background:var(--btn)}.bar.hot i{background:var(--warn)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}
.v{font-size:22px;font-weight:700;font-variant-numeric:tabular-nums;margin:2px 0 6px}.r{font-size:11px;color:var(--hint);margin-top:4px}
.note{font-size:13px;color:var(--hint);margin-top:12px}
.b{display:block;width:100%;height:48px;border:0;border-radius:12px;font:600 16px/48px system-ui,-apple-system,sans-serif;margin-bottom:8px}
.b.main{background:var(--btn);color:var(--btnfg)}.b.alt{background:var(--card);color:var(--link)}.b:disabled{opacity:.45}
.hint{font-size:12px;color:var(--hint);text-align:center;margin:0 8px 14px}
.ag{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--hint)}.dot{width:8px;height:8px;border-radius:50%;background:var(--hint);flex:none}
.dot.coding{background:#30a46c}.dot.waiting{background:var(--btn)}.dot.limit{background:var(--warn)}.ag .st{color:var(--fg);font-weight:600}.ag .acc{margin-left:auto;text-align:right}
.mdl{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px}.mdl .v{margin:0;font-size:20px}
.chg{border:0;background:none;color:var(--link);font:600 15px system-ui,-apple-system,sans-serif;padding:10px 0 10px 12px;min-height:44px}
.pick{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}.lst{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}
.opt{border:1px solid var(--line);background:none;color:var(--fg);border-radius:10px;font:500 14px system-ui,-apple-system,sans-serif;min-height:40px;padding:0 12px}
.opt.on{background:var(--btn);border-color:var(--btn);color:var(--btnfg)}.opt:disabled{opacity:.4}
.warn{color:var(--warn)}
.krow{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:10px 0;border:0;border-top:1px solid var(--line);background:none;color:var(--fg);font:inherit;text-align:left}.krow:first-of-type{border-top:0}.krow .kn{flex:1;min-width:0;font-size:15px;word-break:break-word}.krow .ks{color:var(--hint);font-size:14px;white-space:nowrap}.krow .chev{color:var(--hint);font-size:20px;line-height:1;margin-left:2px}.krow:disabled{opacity:1}.note.warn:empty{display:none}
${CS.CSS}
${EC.CSS}
</style></head><body data-block="tg-element-app">
<h1 id="t" data-block="tg-element-title"></h1><div class="sub" id="s" data-block="tg-element-sub"></div><div id="m" data-block="tg-element-main"></div>
<script>
(function(){
var C=${cfg},W=C.w,CW=C.cw,PWW=C.pw;var h=new URLSearchParams(location.hash.slice(1));var init=h.get('tgWebAppData')||'';var lang=document.documentElement.lang||'en';
function post(t,d){try{if(window.TelegramWebviewProxy)return window.TelegramWebviewProxy.postEvent(t,JSON.stringify(d||{}));if(window.external&&'notify'in window.external)return window.external.notify(JSON.stringify({eventType:t,eventData:d||{}}));window.parent.postMessage(JSON.stringify({eventType:t,eventData:d||{}}),'*')}catch(e){}}
${DAY.APP}
post('web_app_ready');post('web_app_expand');${BACK.HOME}
// 929: back from the key form a WebView may restore this page from its cache — a stale state; it is read again
window.addEventListener('pageshow',function(e){if(e.persisted)location.reload()});
function el(tag,cls,text){var x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x}
function bar(p){var b=el('div','bar'+(p>=90?' hot':''));var i=el('i');i.style.width=Math.max(0,Math.min(100,p))+'%';b.appendChild(i);return b}
function tm(iso){try{return new Date(iso).toLocaleString(lang,{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})}catch(e){return iso}}
function call(body){return fetch(location.pathname+'?lang='+lang+'&el='+encodeURIComponent(C.id),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({initData:init},body))}).then(function(r){return r.json().catch(function(){return{ok:false,reason:String(r.status)}})}).catch(function(e){return{ok:false,reason:String(e&&e.message||e)}})}
// 861-5 (Roma 2026-11-27, Telegram 1475): the top card — the agent's state, its subscription, its model and effort, and the switch
var pick=null,said=null;function cap(m){return m?m.charAt(0).toUpperCase()+m.slice(1):W.modelDefault}
// a limit counts as reached only while its reset is ahead — an old measure past its reset is not a wall (the Pult's «stale» rule)
function hit(l){var x=null,now=Date.now();if(l)['fiveHour','sevenDay'].forEach(function(k){var y=l[k];if(!y||y.used<100)return;var t=y.resetsAt?Date.parse(y.resetsAt):NaN;if(y.resetsAt&&!(t>now))return;if(x===null||(y.resetsAt&&(x===''||y.resetsAt>x)))x=y.resetsAt||''});return x}
function agentCard(a){var g=a.agent,c=el('div','card');c.setAttribute('data-block','tg-element-agent');var top=el('div','ag');top.setAttribute('data-block','tg-element-agent-state');var lim=hit(a.limits);var st=lim!==null?'limit':g.mode;
  top.appendChild(el('span','dot '+st));top.appendChild(el('span','st',lim!==null?W.limitHit.replace('{t}',lim?tm(lim):'—'):(W.modes[g.mode]||g.mode)));
  top.appendChild(el('span','acc',(g.account?W[g.account]:W.accUnknown)+(g.email?' · '+g.email:'')));c.appendChild(top);
  var row=el('div','mdl');row.setAttribute('data-block','tg-element-agent-model');row.appendChild(el('div','v',cap(g.model)+(g.effort?' · '+W.effort.replace('{e}',g.effort):'')+(g.ultracode?' · Ultracode':'')));
  var ch=el('button','chg',W.change);ch.type='button';ch.setAttribute('data-block','tg-element-model-open');ch.onclick=function(){pick=pick?null:{model:g.ultracode?'opus':(g.model||'opus'),effort:g.ultracode?'max':(g.effort||'high')};draw()};row.appendChild(ch);c.appendChild(row);
  var box=el('div');box.setAttribute('data-block','tg-element-agent-switch');c.appendChild(box);
  function draw(){box.textContent='';if(said)box.appendChild(el('div','note'+(said.bad?' warn':''),said.text));if(!pick)return;var p=el('div','pick');p.setAttribute('data-block','tg-element-model-pick');
    p.appendChild(el('div','k',W.modelPick));var ml=el('div','lst');ml.setAttribute('data-block','tg-element-model-list');[['opus','Opus'],['sonnet','Sonnet'],['haiku','Haiku']].forEach(function(o){var b=el('button','opt'+(pick.model===o[0]?' on':''),o[1]);b.type='button';b.setAttribute('data-model',o[0]);b.onclick=function(){pick={model:o[0],effort:o[0]==='opus'?(pick.model==='opus'?pick.effort:'high'):'medium'};draw()};ml.appendChild(b)});p.appendChild(ml);
    p.appendChild(el('div','k',W.effortPick));var fixed=pick.model!=='opus',erow=el('div','lst');erow.setAttribute('data-block','tg-element-effort-list');['low','medium','high','xhigh','max'].forEach(function(e){var b=el('button','opt'+(pick.effort===e?' on':''),e);b.type='button';b.setAttribute('data-effort',e);b.disabled=fixed;b.onclick=function(){pick.effort=e;draw()};erow.appendChild(b)});p.appendChild(erow);
    if(fixed)p.appendChild(el('div','note',W.effortFixed.replace('{e}','medium')));
    var differs=pick.model!==(g.model||'')||(pick.model==='opus'&&pick.effort!==(g.effort||''))||g.ultracode;
    if(differs){var go=el('button','b main',W.switchTo);go.type='button';go.setAttribute('data-block','tg-element-model-switch');go.onclick=function(){go.disabled=true;go.textContent=W.switching;var want=pick;
      call({action:'model',model:want.model,effort:want.effort}).then(function(d){if(d&&d.ok){said={text:W.willSwitch.replace('{m}',cap(d.model)+' · '+W.effort.replace('{e}',d.effort))};pick=null}else said={bad:true,text:d&&d.reason==='no-session'?W.asleepSwitch:W.switchFailed.replace('{reason}',(d&&d.reason)||'?')};draw()})};p.appendChild(go)}
    p.appendChild(el('div','note',W.ultraNote));
    // 918-0 (Roma 4098, 4100): the element's OWN account changes here — the form over this page, as when it is out; a node account never
    if(g.account==='own'){var sw=el('div','pick');sw.setAttribute('data-block','tg-element-account-switch');sw.appendChild(el('div','k',CW.accountPick));
      var sb=el('button','b alt',CW.switchAccount);sb.type='button';sb.setAttribute('data-block','tg-element-account-switch-go');sb.onclick=function(){openForm()};
      sw.appendChild(sb);sw.appendChild(el('div','note',CW.switchAccountWhy));p.appendChild(sw)}
    box.appendChild(p)}
  draw();M.appendChild(c)}
// 927-3 (Roma, Telegram 4483: «…в елемента такого нет и ввод ключа только через сайт. Нужно сделать»): the keys this element declares,
// each «Ввести» → the core's secure form over this page (the same launch data rides in its hash, as a custom element's /tg does)
function keysCard(keys){if(!keys||!keys.length)return;var c=el('div','card');c.setAttribute('data-block','tg-element-keys');c.appendChild(el('div','k',W.keys));var msg=el('div','note warn');
  // 929 (Roma 4537: «Зачем нужна кнопка ввести если вместо этого ты можешь сделать стрелочку вправо»): a row — the name, its short state, the chevron; the row opens the form
  keys.forEach(function(k){var r=el('button','krow');r.type='button';r.setAttribute('data-key',k.name);r.setAttribute('data-block','tg-element-key-row');var st=k.stripe?W.keyStripe:k.set?(k.tail?'…'+k.tail:W.keySetShort):W.keyNone;
    r.appendChild(el('span','kn',k.name));var sv=el('span','ks',st);r.appendChild(sv);if(!k.stripe)r.appendChild(el('span','chev','›'));else r.disabled=true;
    r.onclick=function(){if(k.stripe)return;r.disabled=true;sv.textContent=W.keyOpening;call({action:'key',name:k.name}).then(function(d){if(d&&d.ok&&d.url){location.href=d.url+'#tgWebAppData='+encodeURIComponent(init)}else{r.disabled=false;sv.textContent=st;msg.textContent=W.keyFailed.replace('{reason}',(d&&d.reason)||'?')}})};
    c.appendChild(r)});
  c.appendChild(msg);M.appendChild(c)}
${CS.SOURCE}
function openForm(){M.textContent='';post('web_app_expand');M.appendChild(csScreen(C.id,function(){location.reload()},function(){location.reload()}));window.scrollTo(0,0)}
var M=document.getElementById('m');M.appendChild(el('div','sub',W.loading));
${EC.SOURCE}
// 955: a window opened from the chat's «📲 Открыть» (?open=ask:<id>) stands over the page; else the page with «Ждёт вас»
call({action:'state'}).then(function(res){
  M.textContent='';if(!res.ok){M.appendChild(el('div','card',W.errors[res.reason]||W.failed.replace('{reason}',res.reason||'?')));return}
  if(PWK.open()){PWK.render(res.app);return}home(res.app)});
function home(a){M.textContent='';PWK.setLast(a);
  var g=a.agent;document.getElementById('t').textContent=a.name;
  // 944-3: the account its agent runs on stands — ONE screen; on the node's subscription the way is the main agent (Roma 206)
  var stp=g.stop;if(stp){M.textContent='';if(csRecall()===C.id&&stp.login!=='node'){openForm();return}
    M.appendChild(csStop(stp,stp.login==='node'?{mode:'toMain',toMain:function(u){post('web_app_open_tg_link',{path_full:'/'+String(u).split('t.me/').pop()})}}:{mode:'own',open:openForm,link:function(u){post('web_app_open_link',{url:u})},refilled:function(){location.reload()}}));return}
  agentCard(a);
  // 898-4: the account its agent runs on does not work — the crimson card stands where the fuel stood; «Войти» opens the sign-in here
  // 910-8: the form open before Telegram reloaded the page comes back by itself (csRecall) — never the card again
  // 918-0: one way into the form — the crimson card, the change of an own account, and the form recalled after Telegram's reload (a
  // sign-in in progress reopens whatever the account's state, so a change survives the trip to the browser)
  var cl=g.claude;if(cl&&(cl.state==='none'||cl.state==='inactive')){M.appendChild(csCard(cl,g.account==='node'?CW.nodeWho:null,openForm));if(csRecall()===C.id){openForm();return}}
  else if(g.account==='own'&&csRecall()===C.id){openForm();return}
  else{
  var c=el('div','card');c.setAttribute('data-block','tg-element-fuel');c.appendChild(el('div','k',W.ctx));
  if(a.context){c.appendChild(el('div','big',a.context.percent+'%'));c.appendChild(bar(a.context.percent))}else c.appendChild(el('div','note',W.ctxNone));
  var l=a.limits;if(l&&(l.fiveHour||l.sevenDay)){var two=el('div','two');[['fiveHour',W.fiveHour],['sevenDay',W.sevenDay]].forEach(function(p){var x=l[p[0]],box=el('div');box.appendChild(el('div','k',p[1]));if(x){box.appendChild(el('div','v',x.used+'%'));box.appendChild(bar(x.used));if(x.resetsAt)box.appendChild(el('div','r',W.resets.replace('{t}',tm(x.resetsAt))))}else box.appendChild(el('div','v','—'));two.appendChild(box)});c.appendChild(two)}else c.appendChild(el('div','note',W.noLimits));
  M.appendChild(c)}
  // 955 (Roma 833): «Ждёт вас» after the context and the limits, as the custom template's Mini App has it
  var sec=PWK.section(a);if(sec)M.appendChild(sec);
  keysCard(a.keys);
  if(a.quiz&&a.quiz.href){var pv=a.quiz.product,q=el('button','b alt',pv?W.quizVersion.replace('{n}',pv.n).replace('{of}',pv.of).replace('{state}',W.quizStates[pv.state]||''):W.quiz.replace('{p}',a.quiz.percent).replace('{l}',a.quiz.level));q.type='button';q.setAttribute('data-block','tg-element-quiz');q.onclick=function(){post('web_app_open_link',{url:a.quiz.href})};M.appendChild(q)}
  var s=el('button','b alt',W.site);s.type='button';s.setAttribute('data-block','tg-element-site');if(a.site)s.onclick=function(){post('web_app_open_link',{url:a.site})};else s.disabled=true;M.appendChild(s);
  if(!a.site)M.appendChild(el('div','hint',W.noSite));
  var b=el('button','b main',W.chat);b.type='button';b.setAttribute('data-block','tg-element-chat');b.onclick=function(){b.disabled=true;var done=false,go=function(){if(!done){done=true;post('web_app_close')}};setTimeout(go,2000);call({action:'chat'}).then(go,go)};M.appendChild(b);
  M.appendChild(el('div','hint',W.chatHint));
}
})();
</script></body></html>`
}

/** 993-11-5 (Roma, Telegram 3611): `&embed=1` — the same page inside the element's own window (its Mini App's modal): its events go to that
 *  window, so «done» closes the window, never the whole Mini App; the window has its title, so the page's own one goes.
 *  898-5: the sign-in to Claude alone, for ANY element's bot (a custom element's own Mini App is its own; this page is the button of its
 *  alarm line and of its `/tg`) — the same screen as the Pult's; done or «Назад» closes the Mini App. */
function signinHtml(lang, id) {
  const cw = CS.WORDS[lang] ?? CS.WORDS.en
  const cfg = JSON.stringify({ id, cw }).replace(/</g, '\\u003c')
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><title>${cw.title}</title>
<style>
:root{color-scheme:only light;--bg:#efeff4;--fg:#000;--hint:#8e8e93;--btn:#2481cc;--btnfg:#fff;--card:#fff;--link:#2481cc;--warn:#e5484d;--ok:#30a46c;--line:rgba(0,0,0,.08)}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html{-webkit-font-smoothing:antialiased}
body{margin:0;padding:14px 14px 40px;font:15px/1.4 system-ui,-apple-system,"SF Pro Text",Roboto,sans-serif;background:var(--bg);color:var(--fg)}
h1{font-size:22px;line-height:1.2;font-weight:700;letter-spacing:-.02em}
${CS.CSS}
[data-embed] h1{display:none}[data-embed] .cs-sub{margin-top:0}
</style></head><body data-block="tg-element-signin"><div id="m" data-block="tg-element-signin-main"></div>
<script>
(function(){
var C=${cfg},CW=C.cw;var h=new URLSearchParams(location.hash.slice(1));var init=h.get('tgWebAppData')||'';var lang=document.documentElement.lang||'en';
var embed=new URLSearchParams(location.search).get('embed')==='1';if(embed)document.documentElement.setAttribute('data-embed','');
function post(t,d){try{if(embed)return window.parent.postMessage(JSON.stringify({eventType:t,eventData:d||{}}),'*');if(window.TelegramWebviewProxy)return window.TelegramWebviewProxy.postEvent(t,JSON.stringify(d||{}));if(window.external&&'notify'in window.external)return window.external.notify(JSON.stringify({eventType:t,eventData:d||{}}));window.parent.postMessage(JSON.stringify({eventType:t,eventData:d||{}}),'*')}catch(e){}}
${DAY.WINDOW}
post('web_app_ready');post('web_app_expand');${BACK.SCRIPT}
function el(tag,cls,text){var x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x}
function call(body){return fetch(location.pathname+'?lang='+lang+'&el='+encodeURIComponent(C.id),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({initData:init},body))}).then(function(r){return r.json().catch(function(){return{ok:false,reason:String(r.status)}})}).catch(function(e){return{ok:false,reason:String(e&&e.message||e)}})}
${CS.SOURCE}
document.getElementById('m').appendChild(csScreen(C.id,function(){setTimeout(function(){post('web_app_close')},1500)},function(){post('web_app_close')}));
})();
</script></body></html>`
}

// 989-6 (Roma 2942, 2947; his storyboard's one button «✅ Выполнено»): the page of that button for ANY element with a bot — one call
// (`notice-done`, the link's own signature), a check mark, and the Mini App closes itself; the card in the chat says the rest.
// Intent — the person in the middle of a talk, one tap and back; focal — the mark; words from the node — textContent only.
// 989-12: a reminder of matters goes through its element — `silent` when it does not answer (nothing was marked), `why` when the matter
// had it already: the page tells the truth the card now shows
const DONE = {
  en: { title: 'Done', wait: 'Marking…', ok: 'Done', at: 'at', gone: 'This reminder is already closed', bad: 'This link does not open this reminder', fail: 'It did not work — tap the button again',
    silent: 'The element is not answering — nothing was marked. Tap again a little later',
    why: { done: ['✅', 'This was already done'], moved: ['↪️', 'This matter was moved already'], quiet: ['🔕', 'Reminders for this matter are off'], closed: ['✖️', 'This matter was cancelled'], answered: ['💬', 'This was settled in the chat already'], gone: ['ℹ️', 'This matter is no longer there'] } },
  ru: { title: 'Выполнено', wait: 'Отмечаю…', ok: 'Готово', at: 'в', gone: 'Это напоминание уже закрыто', bad: 'Эта ссылка не открывает напоминание', fail: 'Не получилось — нажмите кнопку ещё раз',
    silent: 'Элемент сейчас не отвечает — ничего не отмечено. Нажмите чуть позже',
    why: { done: ['✅', 'Это уже было выполнено'], moved: ['↪️', 'Это дело уже перенесено'], quiet: ['🔕', 'Напоминания по этому делу выключены'], closed: ['✖️', 'Это дело отменено'], answered: ['💬', 'Об этом уже договорились в чате'], gone: ['ℹ️', 'Этого дела больше нет'] } },
}

function doneHtml(lang, id) {
  const w = DONE[lang] ?? DONE.en
  const cfg = JSON.stringify({ id, w }).replace(/</g, '\\u003c')
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><title>${w.title}</title>
<style>
:root{color-scheme:only light;--bg:#efeff4;--fg:#000;--hint:#8e8e93}
*{box-sizing:border-box}html{-webkit-font-smoothing:antialiased}
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font:15px/1.4 system-ui,-apple-system,"SF Pro Text",Roboto,sans-serif;background:var(--bg);color:var(--fg)}
.box{text-align:center;padding:24px}
.mark{font-size:56px;line-height:1;opacity:0;transform:scale(.95);transition:opacity .2s cubic-bezier(.23,1,.32,1),transform .2s cubic-bezier(.23,1,.32,1)}
.mark.on{opacity:1;transform:none}
.say{margin-top:12px;font-size:17px;font-weight:600;letter-spacing:-.01em;text-wrap:balance}
.sub{margin-top:4px;color:var(--hint);font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){.mark{transition:opacity .2s}}
</style></head><body data-block="tg-element-done"><div class="box" data-block="tg-element-done-main"><div class="mark" id="k">⏳</div><div class="say" id="t"></div><div class="sub" id="u"></div></div>
<script>
(function(){
var C=${cfg},W=C.w;var h=new URLSearchParams(location.hash.slice(1));var init=h.get('tgWebAppData')||'';var q=new URLSearchParams(location.search);var lang=document.documentElement.lang||'en';
function post(t,d){try{if(window.TelegramWebviewProxy)return window.TelegramWebviewProxy.postEvent(t,JSON.stringify(d||{}));if(window.external&&'notify'in window.external)return window.external.notify(JSON.stringify({eventType:t,eventData:d||{}}));window.parent.postMessage(JSON.stringify({eventType:t,eventData:d||{}}),'*')}catch(e){}}
${DAY.PLAIN}
post('web_app_ready');
var k=document.getElementById('k'),t=document.getElementById('t'),u=document.getElementById('u');t.textContent=W.wait;requestAnimationFrame(function(){k.className='mark on'});
fetch(location.pathname+'?lang='+lang+'&el='+encodeURIComponent(C.id),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({initData:init,action:'notice-done',id:q.get('r')||'',sig:q.get('s')||'',f:q.get('f')||''})})
.then(function(r){return r.json().catch(function(){return{ok:false,reason:String(r.status)}})}).catch(function(){return{ok:false,reason:'net'}})
.then(function(o){
if(o&&o.ok&&o.why){var y=W.why[o.why]||W.why.gone;k.textContent=y[0];t.textContent=y[1];setTimeout(function(){post('web_app_close')},2600);return}
if(o&&o.ok){k.textContent='✅';t.textContent=W.ok;u.textContent=o.at?W.at+' '+o.at:'';setTimeout(function(){post('web_app_close')},1200);return}
var gone=o&&o.reason==='gone';k.textContent=gone?'✅':'⚠️';t.textContent=gone?W.gone:(o&&o.reason==='bad-signature'?W.bad:o&&o.reason==='element-silent'?W.silent:W.fail);setTimeout(function(){post('web_app_close')},2600)});
})();
</script></body></html>`
}

module.exports = { html, signinHtml, doneHtml, WORDS, DONE, CHAT_LINE }
