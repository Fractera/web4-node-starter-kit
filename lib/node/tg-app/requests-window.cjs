'use strict'
// @local — the Pult's own accordion and window, plain JS inlined into lib/node/tg-app/page.cjs (no React there); nothing else draws it
// WHAT WAS ASKED OF A NATIVE (core step 1038-7). Roma, 2026-12-30: 6168 «Хороший экран» — the screen of one asker does not grow, three
// requests or a thousand: the day's total, what needs a hand, by groups, by matters; 6171 «должен быть как раз аккордеон для этого
// дашборда, по дефолту закрытый»; 6177 the two states he looked at (logs/1033/talk/07-pult-closed.png, 07-pult-open.png, 06-many.png).
// In the opened card of a native, under the grey table — one more grey plate: today's requests, the refusals, the money. Open: today · week ·
// month, the total, what needs a hand, who asks; an asker's line opens its window. A native that writes nothing down has no plate.
// The numbers: `requests-door.ts` ← lib/node/native-requests.cjs. The day is the day of the phone that looks, like every hour on this page.
// 🔒 SOURCE and CSS are string literals: the core's build minifies this file and a function's text would lose its names (✗ 788-2).
const CSS = `.rq,.rqw{--bad:#c0261b;--dim:#5d5d63}.rq{margin-top:8px;background:var(--bg);border-radius:12px;overflow:hidden}
.rq button,.rqw button.rq-b{appearance:none;-webkit-appearance:none;margin:0;border:0;background:none;color:inherit;font:inherit;text-align:left}
.rq-h{display:grid;grid-template-columns:minmax(0,1fr) auto 14px;gap:10px;align-items:center;width:100%;min-height:54px;padding:9px 12px!important}
.rq b,.rqw b{display:block;font-size:15px;line-height:19px;font-weight:600}.rq small,.rqw small{display:block;font-size:13px;line-height:17px;color:var(--dim);text-wrap:pretty}
.rq small u,.rqw small u{text-decoration:none;color:var(--bad);font-weight:600}.rq em,.rqw em{font-style:normal;font-size:15px;line-height:20px;font-variant-numeric:tabular-nums;white-space:nowrap}.rq-h em{font-weight:600}
.rq-c{width:14px;height:14px;color:#9a9aa0;justify-self:end}.rq-c svg{display:block;width:14px;height:14px}
.rq-s{display:grid;grid-template-columns:repeat(3,1fr);background:color-mix(in srgb,var(--fg) 7%,var(--bg));border-radius:10px;padding:2px;margin:10px 0 8px}.rq .rq-s{border-radius:8px;margin:1px 10px 8px}
.rq-s button.rq-b{position:relative;text-align:center;font-size:14px;line-height:27px;border-radius:8px;padding:0}.rq .rq-s button.rq-b{font-size:13px;line-height:23px;border-radius:6.5px;text-align:center}
.rq-s button.rq-b::after{content:"";position:absolute;inset:-9px 0}.rq-s button.rq-b[aria-pressed=true]{background:var(--card);font-weight:600}
.rq-w{background:var(--card);border-radius:16px;overflow:hidden}.rq .rq-w{border-radius:10px;margin:0 10px 8px}.rq-body>:last-child{margin-bottom:10px!important}.rq-body.wait{opacity:.45}
.rq-n{display:grid;grid-template-columns:1.2fr 1fr 1fr;padding:9px 16px 10px}.rq .rq-n{grid-template-columns:1.15fr 1fr 1fr;padding:7px 12px 8px}
.rq-n b{font-size:23px;line-height:28px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}.rq .rq-n b{font-size:19px;line-height:24px}.rq-n b.s{font-size:17px}.rq .rq-n b.s{font-size:15px}.rq-n span{display:block;font-size:13px;line-height:16px;color:var(--dim)}.rq .rq-n span{font-size:12.5px;line-height:15px}.rq-n .x{color:var(--bad)}
.rq-l{display:grid;grid-template-columns:minmax(0,1fr) auto 14px;gap:10px;align-items:center;width:100%;min-height:48px;padding:7px 12px!important;position:relative}.rq-l b{overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rq-l+.rq-l::before{content:"";position:absolute;left:12px;right:0;top:0;height:1px;background:var(--line)}.rq-all{display:block;width:100%;min-height:44px;padding:0 12px!important;color:var(--link)!important;font-size:14px!important;position:relative}.rq-all::before{content:"";position:absolute;left:12px;right:0;top:0;height:1px;background:var(--line)}
.rq .rq-red{background:#fdeceb}.rq-red b{color:#a81b11;white-space:normal}.rq-red .rq-l+.rq-l::before{background:rgba(168,27,17,.16)}
.rq-k{font-size:12px;line-height:16px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#66666c;padding:14px 16px 6px}.rq .rq-k{padding:2px 22px 5px}
.rq-t{font-size:13px;line-height:17px;color:var(--dim);padding:0 22px 9px;text-wrap:pretty}.rqw .rq-t{padding:10px 16px 0}.rqw .rq-sub{margin-top:2px;font-size:14px;line-height:18px;color:var(--dim)}
.rq-r{display:grid;grid-template-columns:32px minmax(0,1fr) auto 14px;gap:11px;align-items:center;width:100%;min-height:52px;padding:7px 13px 8px 14px!important;position:relative}.rqw .rq-r b{font-size:16px;line-height:20px;font-weight:500}
.rq-r+.rq-r::before,.rq-u+.rq-r::before,.rq-do+.rq-r::before{content:"";position:absolute;left:57px;right:0;top:0;height:1px;background:var(--line)}
.rq-i{width:32px;height:32px;border-radius:8px;display:grid;place-items:center;color:#fff;font-size:15px;font-weight:700}.rq-i svg{width:19px;height:19px}.rq-i.n{color:#0a5fd6;background:#e6effd;border-radius:9px;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;width:36px;margin-left:-2px}
.rq-p{display:block;height:4px;border-radius:2px;background:color-mix(in srgb,var(--fg) 9%,var(--card));margin-top:5px;overflow:hidden}.rq-p i{display:block;height:100%;min-width:4px;border-radius:2px;background:#0a7cff}
.rq-u{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(52px,auto);gap:12px;padding:3px 38px 4px 57px;font-size:14px;line-height:19px}.rq-u span{color:var(--dim);font-variant-numeric:tabular-nums}.rq-u em{font-size:14px;line-height:19px;text-align:right}.rq-u.z{padding-bottom:11px}
.rq-do{padding:0 14px 13px 57px;font-size:14px;line-height:19px;text-wrap:pretty}.rq-do button.b{margin-top:10px;min-height:40px}
/* a narrow phone: the three numbers take what they need, a long name goes on under itself */
@media (max-width:359px){.rq .rq-n{grid-template-columns:auto auto auto;justify-content:space-between;gap:8px}.rq .rq-n b{font-size:16px;line-height:21px}.rq .rq-n span{font-size:12px}.rq .rq-l{gap:6px}}`

const SOURCE = String.raw`
// 1038-7: what was asked of a native — the accordion in its card, the window of one asker
ICONS.rqDown=[['path',{d:'m6 9 6 6 6-6'}]];ICONS.rqUp=[['path',{d:'m18 15-6-6-6 6'}]];ICONS.rqGo=[['path',{d:'m9 18 6-6-6-6'}]];
ICONS.rqHand=[['path',{d:'m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3'}],['path',{d:'M12 9v4'}],['path',{d:'M12 17h.01'}]];ICONS.rqMatter=[['path',{d:'M7.9 20A9 9 0 1 0 4 16.1L2 22Z'}]];
ICONS.pictures=[['rect',{width:18,height:18,x:3,y:3,rx:2}],['circle',{cx:9,cy:9,r:2}],['path',{d:'m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21'}]];ICONS.texts=[['path',{d:'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z'}],['path',{d:'M14 2v4a2 2 0 0 0 2 2h4'}],['path',{d:'M16 13H8'}],['path',{d:'M16 17H8'}]];
ICONS.sound=[['path',{d:'M2 10v3'}],['path',{d:'M6 6v11'}],['path',{d:'M10 3v18'}],['path',{d:'M14 8v7'}],['path',{d:'M18 5v13'}],['path',{d:'M22 10v3'}]];ICONS.video=[['path',{d:'m16 13 5.22 3.48a.5.5 0 0 0 .78-.42V7.87a.5.5 0 0 0-.75-.43L16 10.5'}],['rect',{x:2,y:6,width:14,height:12,rx:2}]];
ICONS.mail=[['rect',{width:20,height:16,x:2,y:4,rx:2}],['path',{d:'m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'}]];ICONS.search=[['circle',{cx:11,cy:11,r:8}],['path',{d:'m21 21-4.3-4.3'}]];
var RQ_INK={pictures:'#a855f7',texts:'#3b82f6',sound:'#14b1bb',video:'#ff2d55',mail:'#007aff',search:'#ff9500'};
var rqOpen=null,rqSpan='day',rqGroup=null,rqHandOn=null,rqAll=false,RQ={},RQ_WAS={},rqTz='';try{rqTz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
function rqNum(n){try{return Number(n).toLocaleString(lang)}catch(e){return String(n)}}
function rqCur(v,d){try{return new Intl.NumberFormat(lang,{style:'currency',currency:'USD',minimumFractionDigits:d,maximumFractionDigits:d}).format(v)}catch(e){return v.toFixed(d)+' $'}}
// the money comes in millionths of a dollar; less than a cent is said so and never as nought
function rqUsd(m){var v=(m||0)/1e6;return !v?rqCur(0,0):v<0.01?'< '+rqCur(0.01,2):rqCur(v,2)}
function rqForm(f,n){var k='other';try{k=new Intl.PluralRules(lang).select(n)}catch(e){}return f[k]||f.other}
function rqSay(f,n){return rqForm(f,n).replace('{n}',rqNum(n))}
function rqEl(id){return last&&(last.elements||[]).filter(function(x){return x.id===id})[0]}
// an asker by what it is: the node itself, an element by its name, an element that is no more
function rqWho(who,name){return who==='node'?W.rqNode:name?W.rqQuote.replace('{n}',name):W.rqGone}
function rqHuman(w){return !w||w==='-'?W.rqUnknown:w.charAt(0).toUpperCase()+w.slice(1).replace(/-/g,' ')}
function rqGroupName(g){var x=W.rqGroups[g];return x?x[0]:rqHuman(g)}
function rqToolName(t){return W.rqTools[t]||rqHuman(t)}
function rqLow(s){return s.charAt(0).toLowerCase()+s.slice(1)}
function rqList(a){try{return new Intl.ListFormat(lang,{type:'conjunction'}).format(a)}catch(e){return a.join(', ')}}
function rqKey(id,who,span){return id+'|'+(who||'')+'|'+span}
// asked when it is drawn and again when it is half a minute old; ↻ makes everything old at once
function rqGet(id,who,span){var k=rqKey(id,who,span),c=RQ[k]||(RQ[k]={at:0,d:null,err:null,busy:false});
  if(!c.busy&&Date.now()-c.at>30000){c.busy=true;var b={action:'requests',id:id,span:span,tz:rqTz};if(who)b.who=who;
    call(b).then(function(d){c.busy=false;c.at=Date.now();if(d&&d.ok){c.d=d;c.err=null;RQ_WAS[id+'|'+(who||'')]=d}else c.err=(d&&d.reason)||'?';if(win?win.kind==='requests':openId===id){if(win)win.node=null;if(last)render(last)}})}
  return c}
function rqFresh(){for(var k in RQ)RQ[k].at=0}
function rqIcon(n){var s=el('span','rq-c');s.appendChild(svg(n));return s}
function rqButton(cls,fn){var b=el('button','rq-b '+cls);b.type='button';b.onclick=function(ev){ev.stopPropagation();tap();fn()};return b}
function rqAgain(){if(win)win.node=null;render(last)}
function rqErr(r){return W.rqErrs[r]||why(r)}
// «1 392 · 9 отказов»
function rqCount(t){var s=el('small');if(!t.requests){s.textContent=W.rqNone;return s}s.appendChild(document.createTextNode(rqNum(t.requests)));if(t.refused){s.appendChild(document.createTextNode(' · '));s.appendChild(el('u',null,rqSay(W.rqRefused,t.refused)))}return s}
// @person — this script runs on the phone that looks: its clock and its day are that person's own
function rqTitle(span,d){if(d&&d.kept&&span==='day'&&new Date(d.at).toDateString()!==new Date().toDateString()){var x=d.at;try{x=new Date(d.at).toLocaleDateString(lang,{day:'numeric',month:'long'})}catch(e){}return W.rqOn.replace('{d}',x)}return W.rqTitles[span]}
function rqSeg(){var s=el('div','rq-s');s.setAttribute('role','group');s.setAttribute('aria-label',W.rqPeriod);s.setAttribute('data-block','tg-app-requests-period');['day','week','month'].forEach(function(k){var b=rqButton('',function(){if(rqSpan===k)return;rqSpan=k;rqAll=false;rqAgain()});b.textContent=W.rqSpans[k];b.setAttribute('aria-pressed',rqSpan===k?'true':'false');s.appendChild(b)});return s}
function rqTotals(t){var w=el('div','rq-w rq-n');w.setAttribute('data-block','tg-app-requests-total');[[rqNum(t.requests),rqForm(W.rqLabel,t.requests),0],[rqNum(t.refused),rqForm(W.rqLabelNo,t.refused),t.refused],[rqUsd(t.micros),W.rqSpent,0]].forEach(function(x){var c=el('div');c.appendChild(el('b',((x[2]?'x ':'')+(x[0].length>7?'s':'')).trim(),x[0]));c.appendChild(el('span',null,x[1]));w.appendChild(c)});return w}
function rqNote(d){return d.kept?el('div','rq-t',(d.off?W.rqKeptOff:W.rqKeptSilent).replace('{t}',wdTime(new Date(d.at).toISOString()))):null}
function rqHandKey(h){return h.code+'|'+h.group+'|'+(h.engine||'')}
function rqHandName(h){var g=W.rqGroups[h.group];return (W.rqHands[h.code]||W.rqHands.other).replace('{what}',g?g[1]:h.service||rqHuman(h.group))}
function rqHandLine(h){return rqSay(W.rqRow,h.count).replace('{t}',h.since?wdTime(h.since):'—')}
// the plate in the card of a native, closed by default: today's requests; a press opens it
function rqPlate(e){var on=rqOpen===e.id,span=on?rqSpan:'day',c=rqGet(e.id,null,span),d=c.d||(on?RQ_WAS[e.id+'|']:null),p=el('div','rq');p.setAttribute('data-block','tg-app-requests');
  var h=rqButton('rq-h',function(){rqOpen=on?null:e.id;rqSpan='day';rqAll=false;render(last)});h.setAttribute('aria-expanded',on?'true':'false');var t=el('div');t.appendChild(el('b',null,rqTitle(span,c.d)));t.appendChild(c.d?rqCount(c.d.total):el('small',null,c.err?rqErr(c.err):W.rqWait));h.appendChild(t);
  h.appendChild(el('em',null,c.d&&c.d.total.requests?rqUsd(c.d.total.micros):''));h.appendChild(rqIcon(on?'rqUp':'rqDown'));p.appendChild(h);if(!on)return p;
  p.appendChild(rqSeg());var b=el('div','rq-body'+(c.d?'':' wait'));p.appendChild(b);
  if(!d){if(c.err)b.appendChild(el('div','rq-t',W.rqNoNumbers));return p}
  var n=rqNote(d);if(n)b.appendChild(n);if(!d.total.requests){b.appendChild(el('div','rq-t',W.rqNobody));return p}
  b.appendChild(rqTotals(d.total));
  if(d.hands.length){var r=el('div','rq-w rq-red');r.setAttribute('data-block','tg-app-requests-hands');d.hands.slice(0,3).forEach(function(x){var l=rqButton('rq-l',function(){rqHandOn=rqHandKey(x);rqGroup=null;openWin('requests',e.id+':'+x.who)}),m=el('div');m.appendChild(el('b',null,rqHandName(x)));m.appendChild(el('small',null,rqHandLine(x)));l.appendChild(m);l.appendChild(el('em'));l.appendChild(rqIcon('rqGo'));r.appendChild(l)});b.appendChild(r)}
  b.appendChild(el('div','rq-k',W.rqAskers));var g=el('div','rq-w');g.setAttribute('data-block','tg-app-requests-askers');var few=rqAll||d.callers.length<=8?d.callers:d.callers.slice(0,7);
  few.forEach(function(x){var l=rqButton('rq-l',function(){rqHandOn=null;rqGroup=null;openWin('requests',e.id+':'+x.who)}),m=el('div');l.setAttribute('data-asker',x.who);m.appendChild(el('b',null,rqWho(x.who,x.name)));m.appendChild(el('small',null,rqSay(W.rqAsks,x.requests)));l.appendChild(m);l.appendChild(el('em',null,rqUsd(x.micros)));l.appendChild(rqIcon('rqGo'));g.appendChild(l)});
  if(few.length<d.callers.length){var a=rqButton('rq-all',function(){rqAll=true;render(last)});a.textContent=W.rqAllAskers.replace('{n}',rqNum(d.callers.length));g.appendChild(a)}b.appendChild(g);return p}
function rqTile(name,ink,text){var i=el('span','rq-i');i.style.background=ink;if(name)i.appendChild(svg(name));else i.textContent=text;i.setAttribute('aria-hidden','true');return i}
function rqGroupTile(g){if(RQ_INK[g])return rqTile(g,RQ_INK[g]);var n=0;for(var i=0;i<g.length;i++)n=(n*31+g.charCodeAt(i))>>>0;return rqTile(null,TILES[n%TILES.length],rqHuman(g).charAt(0))}
function rqRow(tile,name,sub,money,icon,fn){var r=fn?rqButton('rq-r',fn):el('div','rq-r');r.appendChild(tile);var m=el('div');m.appendChild(el('b',null,name));if(typeof sub==='string')m.appendChild(el('small',null,sub));else if(sub)m.appendChild(sub);r.appendChild(m);r.appendChild(el('em',null,money||''));r.appendChild(icon?rqIcon(icon):el('span'));return r}
function rqPair(){var i=win.id.indexOf(':');return[win.id.slice(0,i),win.id.slice(i+1)]}
function rqSig(){var p=rqPair(),c=RQ[rqKey(p[0],p[1],rqSpan)];return ['q',rqSpan,rqGroup,rqHandOn,c&&c.at,c&&c.err].join('|')}
// the name before the answer comes: from the list the line was pressed in, else from the elements of the Pult
function rqKnown(id,who){for(var k in RQ_WAS)if(k===id+'|'){var x=RQ_WAS[k].callers.filter(function(c){return c.who===who})[0];if(x)return x.name}var e=rqEl(who);return e?e.name:null}
// one asker: it does not grow with its requests — the total, what needs a hand, by groups, by its own matters
function rqWin(){var p=rqPair(),id=p[0],who=p[1],e=rqEl(id),c=rqGet(id,who,rqSpan),d=c.d||RQ_WAS[id+'|'+who],w=el('div','win rqw');w.setAttribute('data-block','tg-app-requests-window');
  var name=rqWho(who,d?d.name:rqKnown(id,who));w.appendChild(el('div','kd',e?e.name:''));w.appendChild(el('h1',null,name));w.appendChild(el('div','rq-sub',W.rqAsked));w.appendChild(rqSeg());var b=el('div','rq-body'+(c.d?'':' wait'));w.appendChild(b);
  if(!d){b.appendChild(el('div','rq-t',c.err?rqErr(c.err):W.rqWait));return w}
  var n=rqNote(d);if(n)b.appendChild(n);if(!d.total.requests){b.appendChild(el('div','rq-t',W.rqNothing));return w}b.appendChild(rqTotals(d.total));
  if(d.hands.length){b.appendChild(el('div','rq-k',W.rqHandHead));var hb=el('div','rq-w');hb.setAttribute('data-block','tg-app-requests-hands');d.hands.forEach(function(h){var k=rqHandKey(h),on=rqHandOn===k,r=rqRow(rqTile('rqHand','#d9342b'),rqHandName(h),rqHandLine(h),'',on?'rqDown':'rqGo',function(){rqHandOn=on?null:k;rqAgain()});r.setAttribute('aria-expanded',on?'true':'false');hb.appendChild(r);if(!on)return;
    var o=el('div','rq-do',(W.rqDo[h.code]||W.rqDo.other).replace('{who}',h.whose==='architect'?W.rqNode:name));if(h.page){var go=btn('soft',W.rqPage.replace('{s}',h.service||rqGroupName(h.group)),function(){tap();post('web_app_open_link',{url:h.page})}),bx=el('div');bx.appendChild(go);o.appendChild(bx)}hb.appendChild(o)});b.appendChild(hb)}
  if(d.groups.length){b.appendChild(el('div','rq-k',W.rqByGroup));var gb=el('div','rq-w');gb.setAttribute('data-block','tg-app-requests-groups');d.groups.forEach(function(g,i){var on=rqGroup===null?i===0:rqGroup===g.group,s=el('div');s.appendChild(el('small',null,rqSay(W.rqAsks,g.requests)));var bar=el('span','rq-p'),f=el('i');f.style.width=Math.round(g.requests/d.total.requests*100)+'%';bar.appendChild(f);s.appendChild(bar);
    var r=rqRow(rqGroupTile(g.group),rqGroupName(g.group),s,rqUsd(g.micros),on?'rqDown':'rqGo',function(){rqGroup=on?'':g.group;rqAgain()});r.setAttribute('aria-expanded',on?'true':'false');r.setAttribute('data-group',g.group);gb.appendChild(r);
    if(on)g.tools.forEach(function(t,j){var u=el('div','rq-u'+(j===g.tools.length-1?' z':''));u.appendChild(el('div',null,rqToolName(t.tool)));u.appendChild(el('span',null,rqNum(t.requests)));u.appendChild(el('em',null,rqUsd(t.micros)));gb.appendChild(u)})});b.appendChild(gb)}
  var ae=rqEl(who),bot=d.matters&&ae&&ae.agent&&ae.agent.bot&&ae.agent.botReady!==false?ae.agent.bot:null;
  if(d.orders.length){b.appendChild(el('div','rq-k',W.rqByMatter));var ob=el('div','rq-w');ob.setAttribute('data-block','tg-app-requests-matters');d.orders.forEach(function(o){var go=bot&&/^[A-Za-z0-9_-]{1,60}$/.test(o.order)?function(){post('web_app_open_tg_link',{path_full:'/'+bot+'?startapp=f_'+o.order})}:null,i=el('span','rq-i n');if(o.order.length<5)i.textContent=o.order;else i.appendChild(svg('rqMatter'));
    var r=rqRow(i,rqSay(W.rqMatter,o.requests),rqList(o.groups.map(function(g){return rqLow(rqGroupName(g))}))+', '+(o.refused?rqSay(W.rqRefused,o.refused):rqForm(W.rqReady,o.requests)),rqUsd(o.micros),go?'rqGo':null,go);r.setAttribute('data-matter',o.order);ob.appendChild(r)});b.appendChild(ob);
    if(d.moreOrders)b.appendChild(el('div','rq-t',W.rqMoreMatters.replace('{n}',rqNum(d.moreOrders))))}
  if(d.total.unpriced)b.appendChild(el('div','rq-t',rqSay(W.rqUnpriced,d.total.unpriced)));
  if(who!=='node'&&d.name)b.appendChild(el('div','rq-t',(d.orders.length&&bot?W.rqFootOpen:W.rqFoot).replace('{who}',name)));return w}
`

const WORDS = {
  ru: {
    rqTitles: { day: 'Просьбы сегодня', week: 'Просьбы за 7 дней', month: 'Просьбы за 30 дней' }, rqOn: 'Просьбы {d}', rqSpans: { day: 'Сегодня', week: 'Неделя', month: 'Месяц' }, rqPeriod: 'За какое время',
    rqWait: 'считаю…', rqNone: 'пока ни одной', rqNobody: 'За это время никто ничего не просил.', rqNothing: 'За это время ничего не просил.', rqNoNumbers: 'Чисел пока нет. Нажмите ↻ вверху, чтобы спросить ещё раз.',
    rqErrs: { silent: 'не отвечает', off: 'выключен, чисел ещё не было', 'no-zone': 'телефон не назвал свой часовой пояс' }, rqKeptOff: 'Сейчас выключен. Это его последние числа, {t}.', rqKeptSilent: 'Сейчас не отвечает. Это его последние числа, {t}.',
    rqRefused: { one: '{n} отказ', few: '{n} отказа', many: '{n} отказов', other: '{n} отказа' }, rqLabel: { one: 'просьба', few: 'просьбы', many: 'просьб', other: 'просьбы' }, rqLabelNo: { one: 'отказ', few: 'отказа', many: 'отказов', other: 'отказа' }, rqSpent: 'потрачено',
    rqAskers: 'Кто просит', rqAsks: { one: '{n} просьба', few: '{n} просьбы', many: '{n} просьб', other: '{n} просьбы' }, rqAllAskers: 'Показать всех · {n}', rqAsked: 'что просил и во сколько обошлось', rqNode: 'Сам узел', rqGone: 'Удалённый элемент', rqQuote: '«{n}»', rqUnknown: 'Неизвестная просьба',
    rqHandHead: 'Нужна ваша рука', rqRow: { one: '{n} отказ, с {t}', few: '{n} отказа подряд, с {t}', many: '{n} отказов подряд, с {t}', other: '{n} отказа подряд, с {t}' },
    rqHands: { no_money: 'На счёте {what} нет денег', no_key: 'Нет ключа для {what}', key_refused: 'Ключ для {what} не принят', not_allowed: 'Для {what} нужно ваше разрешение', other: 'Отказы для {what}' },
    rqDo: { no_money: '{who} платит своим ключом. Пополните счёт на странице сервиса, и следующая просьба пройдёт сама.', no_key: 'Ключ вводится один раз, в защищённой форме. Её пришлёт {who} карточкой в «Ждёт вас».', key_refused: 'Сервис не узнал ключ. Возьмите новый на его странице. Форму для него пришлёт {who} карточкой в «Ждёт вас».', not_allowed: 'Это решает архитектор узла. Напишите главному агенту, можно ли.', other: 'Спросите главного агента: он прочтёт отказ и скажет, что делать.' }, rqPage: 'Открыть страницу {s}',
    rqByGroup: 'По группам', rqByMatter: 'По делам', rqMatter: { one: '{n} просьба одного дела', few: '{n} просьбы одного дела', many: '{n} просьб одного дела', other: '{n} просьбы одного дела' }, rqReady: { one: 'готова', other: 'все готовы' }, rqMoreMatters: 'И ещё дел: {n}.',
    rqUnpriced: { one: 'Цену {n} просьбы сервис не назвал: в сумме её нет.', other: 'Цену {n} просьб сервис не назвал: в сумме их нет.' }, rqFoot: 'Слова и ответы хранит сам {who}.', rqFootOpen: 'Слова и ответы хранит сам {who}: нажмите на дело, и оно откроется там.',
    // the name and what stands after «на счёте …», «ключ для …»
    rqGroups: { pictures: ['Картинки', 'картинок'], texts: ['Тексты', 'текстов'], sound: ['Звук', 'звука'], video: ['Видео', 'видео'], music: ['Музыка', 'музыки'], mail: ['Почта', 'почты'], pages: ['Страницы', 'страниц'], search: ['Поиск', 'поиска'], maps: ['Карты', 'карт'], documents: ['Документы', 'документов'], translation: ['Перевод', 'перевода'] },
    rqTools: { cover: 'Обложка', illustration: 'Иллюстрация', background: 'Фон', post: 'Пост', 'voice-over': 'Озвучка', article: 'Статья', letter: 'Письмо', film: 'Фильм', clip: 'Ролик' },
  },
  en: {
    rqTitles: { day: 'Requests today', week: 'Requests in 7 days', month: 'Requests in 30 days' }, rqOn: 'Requests on {d}', rqSpans: { day: 'Today', week: 'Week', month: 'Month' }, rqPeriod: 'The period',
    rqWait: 'counting…', rqNone: 'none so far', rqNobody: 'Nobody asked for anything in this time.', rqNothing: 'It asked for nothing in this time.', rqNoNumbers: 'No numbers yet. Press ↻ at the top to ask again.',
    rqErrs: { silent: 'does not answer', off: 'off, no numbers were heard yet', 'no-zone': 'the phone did not name its time zone' }, rqKeptOff: 'It is off now. These are its last numbers, {t}.', rqKeptSilent: 'It does not answer now. These are its last numbers, {t}.',
    rqRefused: { other: '{n} refused' }, rqLabel: { one: 'request', other: 'requests' }, rqLabelNo: { other: 'refused' }, rqSpent: 'spent',
    rqAskers: 'Who asks', rqAsks: { one: '{n} request', other: '{n} requests' }, rqAllAskers: 'Show all · {n}', rqAsked: 'what it asked for and what it cost', rqNode: 'The node itself', rqGone: 'A deleted element', rqQuote: '“{n}”', rqUnknown: 'Unknown request',
    rqHandHead: 'Needs your hand', rqRow: { one: '{n} refusal, since {t}', other: '{n} refusals in a row, since {t}' },
    rqHands: { no_money: 'No money on the account for {what}', no_key: 'No key for {what}', key_refused: 'The key for {what} was not accepted', not_allowed: 'Your permission is needed for {what}', other: 'Refusals for {what}' },
    rqDo: { no_money: '{who} pays with its own key. Top up the account on the service’s page, and the next request goes through.', no_key: 'The key is typed once, in a secure form. {who} sends it as a card in “Waiting for you”.', key_refused: 'The service did not accept the key. Take a new one on its page. {who} sends the form for it as a card in “Waiting for you”.', not_allowed: 'The architect of the node decides this. Tell the main agent whether it may.', other: 'Ask the main agent: it reads the refusal and says what to do.' }, rqPage: 'Open the page of {s}',
    rqByGroup: 'By group', rqByMatter: 'By matter', rqMatter: { one: '{n} request of one matter', other: '{n} requests of one matter' }, rqReady: { one: 'ready', other: 'all ready' }, rqMoreMatters: 'More matters: {n}.',
    rqUnpriced: { one: 'The service named no price for {n} request: it is not in the sum.', other: 'The service named no price for {n} requests: they are not in the sum.' }, rqFoot: '{who} keeps the words and the answers.', rqFootOpen: '{who} keeps the words and the answers: press a matter, and it opens there.',
    rqGroups: { pictures: ['Pictures', 'pictures'], texts: ['Texts', 'texts'], sound: ['Sound', 'sound'], video: ['Video', 'video'], music: ['Music', 'music'], mail: ['Mail', 'mail'], pages: ['Pages', 'pages'], search: ['Search', 'search'], maps: ['Maps', 'maps'], documents: ['Documents', 'documents'], translation: ['Translation', 'translation'] }, rqTools: {},
  },
}

module.exports = { CSS, SOURCE, WORDS }
