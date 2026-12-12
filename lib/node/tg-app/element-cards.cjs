'use strict'
// @local — a NATIVE element's «Ждёт вас» and the card's window (node step 955). Roma, 2026-12-12, Telegram 825: «мы разработали глубокую
// систему связанных уведомлений … Но все это в кастомных шаблонах нативные шаблоны мы забыли??»; 833: «Ждёт вас» goes after the context
// and the limits, «как в основном шаблоне»; 836 «Давай запускай эту работу» on the mock (logs/955-mock). ✗ 2026-12-12 09:25, fractera.ai,
// «Витрина дизайнов»: its agent's question said «answer in the card's window (📲 Открыть)» — no such button, no such section.
// Nothing here is new: the Pult's own tiles and window (`page-window.cjs` SOURCE) run inside a scope with the Pult's helpers shimmed —
// `call` goes to the element's door (`card` acts on ITS OWN cards — own-card-act.ts — and `transcribe`), `render` draws the window over
// the page or the page again. Plain script text for `element-page.cjs`; the element page gives `post`, `call`, `csScreen` and `home(app)`.
const PW = require('./page-window.cjs')
const WORDS = require('./words.cjs')

// the Pult's base rules the window needs, scoped under `.pw` so the element page's own `.b` (48 px tall, full width) stays as it is
const CSS = `.pw button.b{display:inline-block;width:auto;height:auto;line-height:normal;margin:0;font:inherit;font-size:14px;font-weight:600;padding:9px 14px;border:0;border-radius:10px;background:var(--btn);color:var(--btnfg)}
.pw button.b:active{transform:scale(.97)}.pw button.b:disabled{opacity:.45}.pw button.soft{background:var(--bg);color:var(--link)}.pw button.b.off{background:var(--bg);color:var(--hint)}
.pw .acts{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.pw .err{color:var(--warn);font-size:13px;margin-top:6px}.pw .okl{color:var(--ok,#30a46c);font-size:13px;margin-top:6px}
.pw .field{display:flex;gap:8px;margin-top:10px}.pw .field input{flex:1;min-width:0;font:inherit;font-size:16px;padding:9px 12px;border-radius:10px;border:0;background:var(--bg);color:var(--fg)}
.pw .ask{background:var(--card);border-radius:14px;padding:13px 14px;margin-bottom:12px;box-shadow:inset 3px 0 0 var(--btn)}.pw .ask .t{font-weight:600;text-wrap:pretty}
.pw .ask .s{color:var(--hint);font-size:13px;margin-top:4px;text-wrap:pretty}.pw .asks-row{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -14px 12px;padding:0 14px 2px;scroll-padding:0 14px;scrollbar-width:none;overscroll-behavior-x:contain}
.pw .asks-row::-webkit-scrollbar{display:none}.pw .asks-row>.ask{flex:0 0 85%;min-width:0;margin-bottom:0;scroll-snap-align:start}
.pw .chl{margin:8px 0 10px;padding:9px 11px;border-radius:10px;background:var(--bg)}.pw .chh{font-size:13px;font-weight:600;color:var(--hint);margin-bottom:5px}.pw .chr{font-size:14px;line-height:1.55}.pw .chr.now{font-weight:700}
.pw pre{white-space:pre-wrap;word-break:break-word;font-size:13px;background:var(--bg);border-radius:10px;padding:9px 11px}
.wl{font-size:13px;font-weight:600;color:var(--fg);margin:2px 4px 8px;display:flex;justify-content:space-between}.wl span{color:var(--hint);font-weight:400}
.pw .flash{background:var(--card);border-radius:14px;padding:11px 14px;margin-bottom:10px;color:var(--ok,#30a46c);font-weight:600}
${PW.CSS}`

/** The Pult's words for the window, in the page's language. */
function words(lang) {
  const w = WORDS[lang] ?? WORDS.en
  return { ...w, errors: { ...(w.errors ?? {}) } }
}

// `PWW` — the Pult's words (JSON put by element-page.cjs); `ecall` — the element page's own `call`; `home(app)` — its page drawn again
const SOURCE = String.raw`
var PWK=(function(W,ecall){
var last=null,rec=null,popupCb=null;
function el(tag,cls,text){var x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x}
function btn(cls,text,fn){var b=el('button','b '+(cls||''),text);b.type='button';b.onclick=function(ev){ev.stopPropagation();fn(b)};return b}
function tap(){post('web_app_trigger_haptic_feedback',{type:'impact',impact_style:'light'})}
function hm(iso){try{return new Date(iso).toLocaleTimeString(document.documentElement.lang||'en',{hour:'2-digit',minute:'2-digit'})}catch(e){return iso}}
function why(r){return (W.errors&&W.errors[r])||(W.failed||'{reason}').replace('{reason}',r||'?')}
function seenLater(){return[]}function keepSeenLater(){}
// the Pult's acts on a card → the element door's «card» (its own cards only) and «transcribe»
var ACT={done:'done',seen:'seen',attach:'attach',unattach:'unattach','answer-option':'option',cancel:'cancel'};
function call(b){if(b.action==='transcribe')return ecall(b);var act=ACT[b.action];if(!act)return Promise.resolve({ok:false,reason:'unknown-action'});
  return ecall({action:'card',act:act,id:b.id,reply:b.reply,file:b.file,name:b.name,option:b.option})}
// its own cards: the asker is this element (its name in «… проверит»), the kind line without a name (its own Mini App)
function norm(s){if(s&&s.asks)s.asks=s.asks.map(function(x){return x.self?x:Object.assign({},x,{byName:s.name,self:true})});return s}
function load(){return ecall({action:'state'}).then(function(res){if(res&&res.ok){last=res.app;render(last)}})}
// the window over the whole page; no window — the page again (with the Pult's flash «✓ Готово» above it)
function render(s){s=norm(s);last=s;var M=document.getElementById('m'),t=document.getElementById('t'),sub=document.getElementById('s');var wv=winView(s);
  if(wv){t.style.display='none';if(sub)sub.style.display='none';M.textContent='';var box=el('div','pw');box.appendChild(wv);M.appendChild(box);return}
  t.style.display='';if(sub)sub.style.display='';home(s)}
// a key card: the core's secure form over this page (the element's own key, its one-time entry); a terminal question: its options
function askCard(a){var c=el('div'),msg=el('div');
  if(a.options&&a.options.length){var aq=el('div','acts opts');a.options.forEach(function(o,i){aq.appendChild(btn(i?'soft':'',o,function(b){tap();Array.prototype.forEach.call(aq.children,function(x){x.disabled=true});
    call({action:'answer-option',id:a.id,option:i}).then(function(d){if(d&&d.ok){aq.remove();msg.className='okl';msg.textContent=W.optDone;setTimeout(load,1500);return}Array.prototype.forEach.call(aq.children,function(x){x.disabled=false});msg.className='err';msg.textContent=why(d&&d.reason)})}))});
    c.appendChild(aq);c.appendChild(msg);return c}
  if(a.secret){c.appendChild(btn('big',W.actKey,function(b){tap();b.disabled=true;ecall({action:'card',act:'entry',id:a.id}).then(function(d){if(d&&d.ok&&d.url){location.href=d.url+'#tgWebAppData='+encodeURIComponent(init)}else{b.disabled=false;msg.className='err';msg.textContent=why(d&&d.reason)}})}));
    c.appendChild(msg);return c}
  c.appendChild(msg);return c}
function adminAsk(c){return c}
// the element page keeps its own sign-in form (csRecall there); the Pult's window never reopens it here
function csRecall(){return null}
${PW.SOURCE}
// Telegram's «Назад» closes the window; without one the page's own button rule stands (back.cjs HOME)
function onTg(t){if(t==='back_button_pressed'&&win)closeWin()}
window.Telegram=window.Telegram||{};window.Telegram.WebView=window.Telegram.WebView||{};window.Telegram.WebView.receiveEvent=onTg;window.TelegramGameProxy={receiveEvent:onTg};window.TelegramGameProxy_receiveEvent=onTg;
window.addEventListener('message',function(ev){try{var m=typeof ev.data==='string'?JSON.parse(ev.data):null;if(m&&m.eventType)onTg(m.eventType,m.eventData)}catch(e){}});
/** «Ждёт вас» — this element's cards and notices; nothing waits — nothing drawn */
function section(app){norm(app);var a=app.asks||[],n=app.notices||[];if(!a.length&&!n.length)return null;
  var box=el('div','pw');box.setAttribute('data-block','tg-element-asks');if(flash)box.appendChild(el('div','flash',flash));var head=el('div','wl',W.asks||'');head.appendChild(el('span',null,String(a.length+n.length)));box.appendChild(head);
  if(a.length)row(box,a,askTile);if(n.length)row(box,n,noticeTile);return box}
return{section:section,render:render,open:function(){return!!win},setLast:function(s){last=norm(s)}};
})(PWW,call);
`

module.exports = { CSS, SOURCE, words }
