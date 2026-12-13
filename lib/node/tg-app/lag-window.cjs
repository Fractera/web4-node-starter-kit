'use strict'
// @local — the Pult's own tile, plain JS inlined into lib/node/tg-app/page.cjs (no React there); nothing else draws it
// AN ELEMENT BEHIND ITS PIN (node step 939-1; fractera.ai's report 2026-12-09: «Маркетплейс» on v0.1.0 under v0.1.13, nobody told). In
// «Ждёт вас», one tile per element whose agent's own work kept it from its new version: its name, from → to, why, «Обновить». A conflict
// answers in words and offers «Поручить агенту» — the second press, never the first, starts its agent (lib/node/tg-app/lag-door.ts).
// 🔒 SOURCE and CSS are string literals: the core's build minifies this file and a function's text would lose its names (✗ 788-2).
const CSS = '.ask.lag{box-shadow:inset 3px 0 0 var(--warn)}'

const SOURCE = String.raw`
// 939-1: an element behind its pin — «Обновить» merges and deploys; a conflict → «Поручить агенту»
// 962-3: a born element behind its template — «Обновить» gives the merge to its own agent, «Пропустить на сутки» hides it for a day
function lagTile(l){var c=el('div','ask wt lag');c.setAttribute('data-block','tg-app-lag');c.setAttribute('data-lag-id',l.id);
  c.appendChild(el('div','k',W.lagKind));c.appendChild(el('div','t',W.lagT.replace('{name}',l.name).replace('{base}',l.base).replace('{target}',l.target)));
  c.appendChild(el('div','s',l.merging?W.lagMerging:l.born?W.lagBornWhy:W.lagWhy));var msg=el('div','');var a=el('div','acts');
  function act(what,b){tap();b.disabled=true;msg.className='';msg.textContent=what==='go'?W.lagWorking:'';call({action:'lag',id:l.id,do:what}).then(function(d){
    if(d&&d.ok){flash=d.skipped?W.lagSkipped.replace('{name}',l.name):d.tasked?W.lagTasked.replace('{name}',l.name):d.deploying?W.lagDeploying.replace('{name}',l.name):W.lagMerged.replace('{name}',l.name);load();setTimeout(function(){flash=null;if(last)render(last)},6000);return}
    b.disabled=false;msg.className='err';
    if(d&&d.reason==='lag-conflict'){msg.textContent=W.lagConflict.replace('{n}',d.files||'?');while(a.firstChild)a.removeChild(a.firstChild);a.appendChild(btn('',W.lagAgent,function(b2){act('agent',b2)}));return}
    msg.textContent=why(d&&d.reason)})}
  a.appendChild(btn('',l.merging?W.lagAgent:W.lagGo,function(b){act(l.merging?'agent':'go',b)}));if(l.born)a.appendChild(btn('soft',W.lagSkip,function(b){act('skip',b)}));c.appendChild(a);c.appendChild(msg);return c}
`

const WORDS = {
  ru: { lagBornWhy: 'Вышел новый шаблон. «Обновить» — агент элемента вольёт его на своей подписке, его работа останется; затем элемент выложится заново.', lagSkip: 'Пропустить на сутки', lagSkipped: '✓ {name}: напомню через сутки', lagKind: 'Обновление элемента', lagT: '{name} отстал: {base} → {target}', lagWhy: 'Агент элемента делал в нём свою работу, поэтому новая версия не встала сама. «Обновить» вольёт её поверх этой работы и развернёт элемент.', lagMerging: 'Слияние уже открыто: конфликт ждёт агента элемента.', lagGo: 'Обновить', lagAgent: 'Поручить агенту', lagWorking: 'Забираю новую версию и вливаю…', lagDeploying: '✓ {name}: новая версия влита, элемент разворачивается', lagMerged: '✓ {name}: новая версия влита — развернётся после текущего развёртывания', lagTasked: '✓ Агент элемента «{name}» получил задачу разобрать конфликт', lagConflict: 'Новая версия спорит с работой агента в {n} файл(ах). Слияние оставлено открытым — его разберёт агент элемента.' },
  en: { lagBornWhy: 'A new template is out. «Update» — the element\'s agent merges it on its own subscription, its work stays; then the element deploys again.', lagSkip: 'Skip for a day', lagSkipped: '✓ {name}: I will remind you in a day', lagKind: 'Element update', lagT: '{name} is behind: {base} → {target}', lagWhy: 'The element\'s agent did its own work in it, so the new version did not land by itself. «Update» merges it over that work and deploys the element.', lagMerging: 'A merge is already open: a conflict waits for the element\'s agent.', lagGo: 'Update', lagAgent: 'Give it to the agent', lagWorking: 'Fetching the new version and merging…', lagDeploying: '✓ {name}: the new version is merged, the element is deploying', lagMerged: '✓ {name}: the new version is merged — it deploys after the current deployment', lagTasked: '✓ The agent of «{name}» got the task to resolve the conflict', lagConflict: 'The new version disagrees with the agent\'s work in {n} file(s). The merge is left open — the element\'s agent resolves it.' },
}
const ERRORS = {
  ru: { 'lag-nothing': 'Элемент уже на своей версии — карточка устарела.', 'lag-no-task': 'Задачи по конфликту нет — нажмите «Обновить» ещё раз.', dirty: 'В папке элемента есть несохранённые правки агента — пусть он их закоммитит, потом «Обновить».', 'fetch-failed': 'Новая версия не скачалась с GitHub — попробуйте чуть позже.', 'merge-in-progress': 'Слияние уже идёт — его разберёт агент элемента.', 'merge-failed': 'Слияние не получилось — напишите мне в чат.', 'do-go-or-agent': 'Нажмите «Обновить».' },
  en: { 'lag-nothing': 'The element is on its version already — the card is out of date.', 'lag-no-task': 'No conflict task — press «Update» again.', dirty: 'The element\'s folder holds its agent\'s unsaved edits — let it commit them, then «Update».', 'fetch-failed': 'The new version did not download from GitHub — try a little later.', 'merge-in-progress': 'A merge is already running — the element\'s agent resolves it.', 'merge-failed': 'The merge failed — write to me in the chat.', 'do-go-or-agent': 'Press «Update».' },
}

module.exports = { CSS, SOURCE, WORDS, ERRORS }
