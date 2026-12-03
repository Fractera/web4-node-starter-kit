'use strict'
// @local — the Pult's own window, plain JS inlined into lib/node/tg-app/page.cjs (no React there); nothing else draws it
// THE DELETE WINDOW INSIDE TELEGRAM (node step 903-2). Roma, 2026-12-03 — 3265: «нажимаю на окно и серверы отправляет меня на странице
// сайта в телефоне, где я не авторизовался это жутко»; 870: «чтобы внутри Telegram я написал слово тест и удалил».
// The card `delete:<id>` opens this window: what goes with the element (the loss sheet, 903-1), the field for its name, «Удалить». A live
// element asks a second press «Да, удалить насовсем». The core checks the name and deletes (lib/node/tg-app/delete-door.ts); a wrong name
// changes nothing and is said in words.
// 🔒 SOURCE and CSS are string literals: the core's build minifies this file and a function's text would lose its names (✗ 788-2).
const CSS = '.dl-sheet{background:var(--bg);border-radius:12px;padding:10px 12px;margin-top:8px;font-size:14px}.dl-sheet .h{font-weight:600;color:var(--warn)}' +
  '.dl-sheet ul{margin:6px 0 0;padding-left:18px;color:var(--hint)}.dl-name{font-size:20px;font-weight:700;letter-spacing:-.02em;margin-top:4px;overflow-wrap:anywhere}' +
  '.dl-in{width:100%;box-sizing:border-box;margin-top:10px;font:inherit;font-size:16px;padding:11px 12px;border-radius:10px;border:0;background:var(--bg);color:var(--fg)}' +
  '.dl-go{background:var(--warn)!important;color:#fff!important;margin-top:10px}'

const SOURCE = String.raw`
// 903-2: the deletion's window — name, loss sheet, the typed name, «Удалить» (a live element: a second press)
function deleteBox(id,a,msg){var c=el('div');c.setAttribute('data-block','tg-app-delete');var st=el('div','chk');st.appendChild(el('span','spin'));c.appendChild(st);
  call({action:'delete',id:id,do:'sheet'}).then(function(d){st.remove();
    if(!d||!d.ok){msg.className='err';msg.textContent=reasonText(d&&d.reason);if(d&&d.reason==='gone')setTimeout(load,1500);return}
    var s=d.sheet,sure=false;c.appendChild(el('div','l',W.dlWhat));c.appendChild(el('div','dl-name',d.name));
    var lines=[];if(s.why.indexOf('root-site')>=0)lines.push(W.dlRoot);else s.serves.forEach(function(u){lines.push(W.dlServes.replace('{url}',u))});
    if(s.app==='own')lines.push(W.dlOwn);if(s.provides.length)lines.push(W.dlProvides.replace('{list}',s.provides.join(', ')));
    if(s.databases.length)lines.push(W.dlDbs.replace('{list}',s.databases.join(', ')));if(s.dataBytes>=1048576)lines.push(W.dlData.replace('{mb}',Math.round(s.dataBytes/1048576)));
    if(lines.length){var sh=el('div','dl-sheet');sh.setAttribute('data-block','tg-app-delete-sheet');sh.appendChild(el('div','h',s.live?W.dlLive:W.dlGoes));var ul=el('ul');lines.forEach(function(t){ul.appendChild(el('li',null,t))});sh.appendChild(ul);c.appendChild(sh)}
    var inp=el('input','dl-in');inp.type='text';inp.autocomplete='off';inp.spellcheck=false;inp.setAttribute('autocapitalize','off');inp.placeholder=W.dlType.replace('{name}',d.name);inp.setAttribute('data-block','tg-app-delete-name');c.appendChild(inp);
    var go=btn('big dl-go',W.dlGo,function(b){tap();msg.className='';msg.textContent='';if(!inp.value.trim()){msg.className='err';msg.textContent=W.dlEmpty;inp.focus();return}
      if(s.live&&!sure){sure=true;b.textContent=W.dlSure;msg.className='err';msg.textContent=W.dlSureLine;return}
      b.disabled=true;b.textContent=W.dlGoing;
      call({action:'delete',id:id,do:'go',confirm:inp.value,sheet:s.fingerprint,sure:sure}).then(function(x){if(x&&x.ok){closeWin(W.dlDone.replace('{name}',x.name||d.name));setTimeout(load,800);return}
        b.disabled=false;sure=false;b.textContent=W.dlGo;msg.className='err';msg.textContent=reasonText(x&&x.reason)})});
    go.setAttribute('data-block','tg-app-delete-go');c.appendChild(go);c.appendChild(el('div','note',W.dlNote))});
  return c}
`

const WORDS = {
  ru: {
    dlKind: '🗑 Удаление', actDelete: 'Открыть удаление', dlWhat: 'Удаляется элемент', dlGoes: 'Вместе с ним пропадёт:', dlLive: 'Это живой элемент. Вместе с ним пропадёт:',
    dlServes: 'его адрес {url}', dlRoot: 'корневой адрес узла — его сайт исчезнет', dlOwn: 'самостоятельное приложение: его хозяин, его люди и их аккаунты',
    dlProvides: 'им пользуются другие элементы: {list}', dlDbs: 'его базы данных: {list}', dlData: 'его данные: {mb} МБ',
    dlType: 'Введите название: {name}', dlEmpty: 'Сначала введите название элемента.', dlGo: 'Удалить', dlSure: 'Да, удалить насовсем', dlSureLine: 'Прочитайте список выше и нажмите ещё раз.',
    dlGoing: 'Удаляю…', dlDone: '✓ «{name}» удалён', dlNote: 'Удаляет узел, а не агент: только по вашему нажатию и только если название совпало.',
  },
  en: {
    dlKind: '🗑 Deletion', actDelete: 'Open the deletion', dlWhat: 'The element to delete', dlGoes: 'With it goes:', dlLive: 'This element is live. With it goes:',
    dlServes: 'its address {url}', dlRoot: 'the node\'s root address — its site disappears', dlOwn: 'an app of its own: its owner, its people and their accounts',
    dlProvides: 'other elements use it: {list}', dlDbs: 'its databases: {list}', dlData: 'its data: {mb} MB',
    dlType: 'Type the name: {name}', dlEmpty: 'Type the element\'s name first.', dlGo: 'Delete', dlSure: 'Yes, delete for good', dlSureLine: 'Read the list above and press again.',
    dlGoing: 'Deleting…', dlDone: '✓ «{name}» is deleted', dlNote: 'The node deletes it, not an agent: only on your press and only when the name matches.',
  },
}

const ERRORS = {
  ru: { 'confirm-mismatch': 'Название не совпало — ничего не удалено.', 'sheet-changed': 'Пока окно было открыто, у элемента что-то изменилось — откройте его заново.', 'live-needs-sure': 'Это живой элемент — нужно второе нажатие.', 'delete-failed': 'Удаление не закончилось — напишите мне в чат.', 'root-never': 'Корневой элемент не удаляется.', 'bad-element': 'Такого элемента нет.' },
  en: { 'confirm-mismatch': 'The name did not match — nothing was deleted.', 'sheet-changed': 'Something changed while the window was open — open it again.', 'live-needs-sure': 'A live element needs a second press.', 'delete-failed': 'The deletion did not finish — write to me in the chat.', 'root-never': 'The root element is never deleted.', 'bad-element': 'No such element.' },
}

module.exports = { CSS, SOURCE, WORDS, ERRORS }
