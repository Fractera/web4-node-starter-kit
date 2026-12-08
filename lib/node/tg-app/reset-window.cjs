'use strict'
// @local — the Pult's own window, plain JS inlined into lib/node/tg-app/page.cjs (no React there); nothing else draws it
// «СБРОСИТЬ КОНТЕКСТ» FROM THE PULT (node step 932-2). Roma, 2026-12-08, Telegram 4600: «кнопку сбросить контекст … внутри нашей карточки
// которая показывает исполнение контекста … два режима сброса: Жёсткое и мягко»; 4608: «вместо текста лучше просто рисуй иконку
// перезагрузка»; the mock approved 4622. The icon sits in the head line of the context card (the card stays thin); its window: the fill,
// «Мягкий» first (safer: the agent writes its letter and goes on from it), «Жёсткий» (no letter, the fresh session waits for words),
// «Отмена». The door — lib/node/tg-app/reset-door.ts.
// 🔒 SOURCE and CSS are string literals: the core's build minifies this file and a function's text would lose its names (✗ 788-2).
const CSS = '.ib{flex:none;width:34px;height:34px;border-radius:17px;border:0;background:var(--bg);color:var(--link);display:grid;place-items:center;padding:0}' +
  '.ib svg{width:17px;height:17px}.ib:active{transform:scale(.95)}.khead{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:-4px -4px 0 0}' +
  '.khead .k{min-width:0}.opt2{background:var(--card);border-radius:14px;padding:13px 14px;margin-top:10px}' +
  '.opt2 .l{font-size:12px;color:var(--hint);text-transform:uppercase;letter-spacing:.05em;font-weight:600}.opt2 .x{margin-top:4px;font-size:14px;text-wrap:pretty}' +
  '.opt2 button.b{width:100%;min-height:44px;margin-top:10px;font-size:15px}.win button.wide2{width:100%;min-height:44px;margin-top:14px;font-size:15px;background:var(--card);color:var(--link)}'

const SOURCE = String.raw`
// 932-2: an icon button (lucide rotate-ccw / layout-dashboard / database, inline — the Pult has no icon library)
var ICONS={reset:[['path',{d:'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8'}],['path',{d:'M3 3v5h5'}]],dash:[['rect',{width:7,height:9,x:3,y:3,rx:1}],['rect',{width:7,height:5,x:14,y:3,rx:1}],['rect',{width:7,height:9,x:14,y:12,rx:1}],['rect',{width:7,height:5,x:3,y:16,rx:1}]],db:[['ellipse',{cx:12,cy:5,rx:9,ry:3}],['path',{d:'M3 5V19A9 3 0 0 0 21 19V5'}],['path',{d:'M3 12A9 3 0 0 0 21 12'}]]};
// built node by node — the Pult never sets markup from a string (its test: no innerHTML)
function svg(name){var NS='http://www.w3.org/2000/svg',g=document.createElementNS(NS,'svg'),a={viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'2.1','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'};for(var k in a)g.setAttribute(k,a[k]);
  ICONS[name].forEach(function(p){var x=document.createElementNS(NS,p[0]);for(var k in p[1])x.setAttribute(k,String(p[1][k]));g.appendChild(x)});return g}
function ib(name,label,fn,cls){var b=el('button',cls||'ib');b.type='button';b.appendChild(svg(name));b.setAttribute('aria-label',label);b.onclick=function(ev){ev.stopPropagation();fn(b)};return b}
// 932-2: the reset window — soft (the letter) or hard (none); the door answers, the window closes with a line
function resetWin(s){var w=el('div','win');w.setAttribute('data-block','tg-app-reset');var c=s.context;w.appendChild(el('div','kd',W.rsKind));w.appendChild(el('h1',null,W.rsTitle));
  w.appendChild(el('div','body',(c&&c.percent!=null?W.rsFill.replace('{p}',c.percent).replace('{used}',num(c.used)).replace('{window}',num(c.window))+' ':'')+W.rsKeeps));
  var msg=el('div','');function go(mode,b){tap();msg.className='';msg.textContent='';b.disabled=true;call({action:'reset',mode:mode}).then(function(d){if(d&&d.ok){closeWin(mode==='soft'?W.rsSoftDone:W.rsHardDone);setTimeout(load,1500);return}b.disabled=false;msg.className='err';msg.textContent=why(d&&d.reason)})}
  [['soft','',W.rsSoft,W.rsSoftX,W.rsSoftGo],['hard','soft',W.rsHard,W.rsHardX,W.rsHardGo]].forEach(function(o){var box=el('div','opt2');box.setAttribute('data-reset-mode',o[0]);box.appendChild(el('div','l',o[2]));box.appendChild(el('div','x',o[3]));box.appendChild(btn(o[1],o[4],function(b){go(o[0],b)}));w.appendChild(box)});
  w.appendChild(msg);w.appendChild(btn('wide2',W.rsCancel,function(){tap();closeWin(null)}));return w}
`

const WORDS = {
  ru: { rsIcon: 'Сбросить контекст', rsKind: 'Главный агент · контекст', rsTitle: 'Сбросить контекст?', rsFill: 'Окно заполнено на {p} % — {used} из {window}.', rsKeeps: 'Память узла, дневник и записи остаются при любом сбросе.', rsSoft: 'Мягкий', rsSoftX: 'Агент сначала пишет письмо себе в новую сессию — где остановился и что дальше — и продолжает с того же места.', rsSoftGo: 'Мягкий сброс', rsHard: 'Жёсткий', rsHardX: 'Без письма: новая сессия начинает с чистого листа и ждёт ваших слов.', rsHardGo: 'Жёсткий сброс', rsCancel: 'Отмена', rsSoftDone: 'Агент пишет письмо и сбросит контекст сам.', rsHardDone: 'Контекст очистится, как только агент закончит текущий ход.' },
  en: { rsIcon: 'Reset the context', rsKind: 'Main agent · context', rsTitle: 'Reset the context?', rsFill: 'The window is {p} % full — {used} of {window}.', rsKeeps: 'The node\'s memory, diary and records stay with either reset.', rsSoft: 'Soft', rsSoftX: 'The agent first writes a letter to its next session — where it stopped and what is next — and goes on from the same place.', rsSoftGo: 'Soft reset', rsHard: 'Hard', rsHardX: 'No letter: the fresh session starts from a clean page and waits for your words.', rsHardGo: 'Hard reset', rsCancel: 'Cancel', rsSoftDone: 'The agent writes its letter and resets by itself.', rsHardDone: 'The context clears as soon as the agent ends its current turn.' },
}
const ERRORS = {
  ru: { 'reset-no-session': 'Главный агент сейчас выключен — сбрасывать нечего.', 'mode-soft-or-hard': 'Выберите мягкий или жёсткий сброс.' },
  en: { 'reset-no-session': 'The main agent is off — there is nothing to reset.', 'mode-soft-or-hard': 'Choose the soft or the hard reset.' },
}

module.exports = { CSS, SOURCE, WORDS, ERRORS }
