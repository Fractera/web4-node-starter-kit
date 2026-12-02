'use strict'
// @local — the Pult's own window, plain JS inlined into lib/node/tg-app/page.cjs (no React there); nothing else draws it
// A FREE ELEMENT'S INVITATION WINDOW (node step 894-2). Roma, 2026-12-02 — 2924: «открывает внутри есть QR-код и кнопка поделиться
// ссылкой … QR-кода я могу распечатать и на брошюре»; 2966: «При нажатии на этот элемент будет … открываться … QR-код либо ссылка».
// Design (skill interface-design; mockup logs/894-mock/1-invite-window.png, Roma's «да» 2938): Intent — the architect in a café holds the
// phone out, a friend scans it. Focal — the QR, big, dark on white even in a dark theme (scanners need it), the element's name above it on a
// ticket with a perforation («посадка»). Then «Поделиться в Telegram» (the one primary), «Скопировать» and «Для печати» side by side, and
// «Выпустить новую» quiet at the bottom behind Telegram's own confirmation (a printed brochure must not die by a stray tap).
// 🔒 SOURCE and CSS are string literals: the core's build minifies this file and a function's text would lose its names (✗ 788-2).
const CSS = '.iv-tk{background:#fff;color:#15171c;border-radius:18px;margin-top:14px;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.06),0 10px 28px -12px rgba(0,0,0,.25);overflow:hidden}' +
  '.iv-top{padding:16px 18px 14px}.iv-l{font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:rgba(21,23,28,.45)}' +
  '.iv-n{font-size:28px;font-weight:750;letter-spacing:-.03em;line-height:1.1;margin-top:4px;overflow-wrap:anywhere}.iv-m{font-size:13px;color:rgba(21,23,28,.55);margin-top:3px}' +
  '.iv-perf{position:relative;border-top:1.5px dashed rgba(21,23,28,.18);margin:0 14px}.iv-perf::before,.iv-perf::after{content:"";position:absolute;top:-9px;width:18px;height:18px;border-radius:9px;background:var(--bg)}' +
  '.iv-perf::before{left:-23px}.iv-perf::after{right:-23px}' +
  '.iv-qr{padding:16px 18px 14px;display:flex;flex-direction:column;align-items:center;min-height:120px}.iv-qr .s{color:rgba(21,23,28,.55)}.iv-svg svg{width:236px;height:236px;display:block}' +
  '.iv-st{display:flex;align-items:center;gap:7px;font-size:13px;color:rgba(21,23,28,.6);margin-top:12px}.iv-st i{width:8px;height:8px;border-radius:4px;background:var(--warn);opacity:.85}' +
  '.iv-two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.iv-two button{min-height:44px;background:var(--card)}' +
  '.iv-go{display:flex;align-items:center;justify-content:center;gap:8px}.iv-go svg{width:18px;height:18px;flex:none}' +
  '.iv-set{background:var(--card);border-radius:14px;margin-top:10px;overflow:hidden}.iv-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;padding:8px 14px}.iv-row+.iv-row{border-top:1px solid var(--line)}' +
  '.iv-row .k{font-size:15px}.iv-row .h{font-size:12px;color:var(--hint);margin-top:1px}.iv-seg{display:flex;background:var(--bg);border-radius:9px;padding:2px;flex:none}.iv-seg button{border:0;background:none;font:inherit;font-size:14px;padding:7px 12px;border-radius:7px;color:var(--hint)}.iv-seg button.on{background:var(--card);color:var(--fg);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.12)}' +
  '.iv-sw{flex:none;width:51px;height:31px;border-radius:16px;border:0;background:var(--line);position:relative;padding:0}.iv-sw::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:14px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .18s cubic-bezier(.23,1,.32,1)}.iv-sw.on{background:var(--ok)}.iv-sw.on::after{transform:translateX(20px)}' +
  '.iv-re{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:14px;font-size:13px;color:var(--hint)}.iv-re button{flex:none}'

const SOURCE = `
function inviteWin(e){var w=el('div','win');w.setAttribute('data-block','tg-app-invite-window');
  w.appendChild(el('div','kd',W.ivKind));w.appendChild(el('h1',null,W.ivTitle.replace('{name}',e.name)));w.appendChild(el('div','body',W.ivLead));
  var tk=el('div','iv-tk');tk.setAttribute('data-block','tg-app-invite-ticket');var top=el('div','iv-top');top.appendChild(el('div','iv-l',W.ivLabel));top.appendChild(el('div','iv-n',e.name));
  var meta=el('div','iv-m','');top.appendChild(meta);tk.appendChild(top);tk.appendChild(el('div','iv-perf'));var qb=el('div','iv-qr');qb.appendChild(el('div','s',W.loading));tk.appendChild(qb);w.appendChild(tk);
  var acts=el('div');w.appendChild(acts);var msg=el('div');w.appendChild(msg);
  var show=function(d){if(!d||!d.ok){qb.textContent='';msg.className='err';msg.textContent=why(d&&d.reason);return}qb.textContent='';meta.textContent='Fractera · '+d.where;
    var holder=el('div','iv-svg');holder.setAttribute('role','img');holder.setAttribute('aria-label',W.ivQrLabel.replace('{name}',e.name));var NSq='http://www.w3.org/2000/svg',sv=document.createElementNS(NSq,'svg');sv.setAttribute('viewBox','0 0 '+d.qr.size+' '+d.qr.size);sv.setAttribute('shape-rendering','crispEdges');var bg=document.createElementNS(NSq,'rect');bg.setAttribute('width',d.qr.size);bg.setAttribute('height',d.qr.size);bg.setAttribute('fill','#fff');sv.appendChild(bg);var pq=document.createElementNS(NSq,'path');pq.setAttribute('d',d.qr.d);pq.setAttribute('fill','#000');sv.appendChild(pq);holder.appendChild(sv);qb.appendChild(holder);
    var st=el('div','iv-st');st.appendChild(el('i'));st.appendChild(el('span',null,W.ivWait));qb.appendChild(st);acts.textContent='';
    var sh=btn('big',W.ivShare,function(){bsTg('/share/url?url='+encodeURIComponent(d.link)+'&text='+encodeURIComponent(W.ivShareText.replace('{name}',e.name)))});sh.insertBefore(bsPlane(),sh.firstChild);sh.setAttribute('data-block','tg-app-invite-share');sh.className+=' iv-go';acts.appendChild(sh);
    var two=el('div','iv-two');var cp=btn('soft',W.ivCopy,function(b){tap();try{navigator.clipboard.writeText(d.link);b.textContent=W.copied;setTimeout(function(){b.textContent=W.ivCopy},1600)}catch(x){}});two.appendChild(cp);
    two.appendChild(btn('soft',W.ivPrint,function(b){tap();b.disabled=true;call({action:'invite',id:e.id,do:'print'}).then(function(x){b.disabled=false;if(!x||!x.ok){msg.className='err';msg.textContent=why(x&&x.reason);return}
      var url=location.origin+x.url;if(bsDownloadOk())post('web_app_request_file_download',{url:url,file_name:x.file});else post('web_app_open_link',{url:url})})}));acts.appendChild(two);
    // Roma 2978: the person's language (English is always there) and the node-subscription trial switch
    var set=el('div','iv-set');set.setAttribute('data-block','tg-app-invite-settings');
    var r1=el('div','iv-row');var m1=el('div');m1.appendChild(el('div','k',W.ivLang));m1.appendChild(el('div','h',W.ivLangHint));r1.appendChild(m1);var seg=el('div','iv-seg');
    [['en','English'],['ru','Русский']].forEach(function(x){var b=el('button',d.lang===x[0]?'on':'',x[1]);b.type='button';b.setAttribute('aria-pressed',d.lang===x[0]?'true':'false');b.onclick=function(){tap();call({action:'invite',id:e.id,do:'set',lang:x[0]}).then(function(r){if(r&&r.ok){d.lang=r.lang;Array.prototype.forEach.call(seg.children,function(c,i){var on=['en','ru'][i]===r.lang;c.className=on?'on':'';c.setAttribute('aria-pressed',on?'true':'false')})}})};seg.appendChild(b)});r1.appendChild(seg);set.appendChild(r1);
    var r2=el('div','iv-row');var m2=el('div');m2.appendChild(el('div','k',W.ivSub));m2.appendChild(el('div','h',W.ivSubHint));r2.appendChild(m2);var sw=el('button','iv-sw'+(d.nodeSub?' on':''));sw.type='button';sw.setAttribute('role','switch');sw.setAttribute('aria-checked',d.nodeSub?'true':'false');sw.setAttribute('aria-label',W.ivSub);
    sw.onclick=function(){tap();var v=!d.nodeSub;call({action:'invite',id:e.id,do:'set',nodeSub:v}).then(function(r){if(r&&r.ok){d.nodeSub=r.nodeSub;sw.className='iv-sw'+(r.nodeSub?' on':'');sw.setAttribute('aria-checked',r.nodeSub?'true':'false')}})};r2.appendChild(sw);set.appendChild(r2);acts.appendChild(set);
    var re=el('div','iv-re');re.appendChild(el('span',null,W.ivReLine));
    var go=function(b){b.disabled=true;call({action:'invite',id:e.id,do:'reissue'}).then(function(x){b.disabled=false;if(x&&x.ok){msg.className='okl';msg.textContent=W.ivReDone}show(x)})};
    re.appendChild(btn('soft',W.ivRe,function(b){tap();if(popupOk()){popupCb=function(pid){if(pid==='reissue')go(b)};post('web_app_open_popup',{title:W.ivRe,message:W.ivReSure,buttons:[{id:'cancel',type:'cancel'},{id:'reissue',type:'destructive',text:W.ivReYes}]});return}go(b)}));acts.appendChild(re)};
  call({action:'invite',id:e.id,do:'state'}).then(show);return w}
`

const WORDS = {
  ru: {
    freeTag: 'свободен', freeLine: 'ждёт человека — нажмите для QR', ivKind: '🎟 Приглашение · свободный элемент', ivTitle: 'Пригласить администратора «{name}»', ivLabel: 'Приглашение · администратор',
    ivLead: 'Один элемент — одно приглашение. Кто первым отсканирует и войдёт, станет администратором; ссылка сгорит.',
    ivWait: 'Ждёт — ещё никто не вошёл', ivQrLabel: 'QR-код приглашения в «{name}»', ivShare: 'Поделиться в Telegram', ivShareText: '«{name}» — приглашаю стать администратором этого элемента в Fractera',
    ivLang: 'Язык приложения', ivLangHint: 'Английский есть всегда — это язык друга', ivSub: 'Подписка узла', ivSubHint: 'Проба: агент работает на подписке этого узла',
    ivCopy: 'Скопировать', ivPrint: 'Для печати', ivReLine: 'Ссылка ушла не туда? Новая отменит старую.', ivRe: 'Выпустить новую', ivReSure: 'Старая ссылка и её QR (и на распечатке) перестанут работать.', ivReYes: 'Выпустить', ivReDone: 'Новая ссылка — старая больше не работает.',
  },
  en: {
    freeTag: 'free', freeLine: 'waits for a person — tap for the QR', ivKind: '🎟 Invitation · a free element', ivTitle: 'Invite the admin of «{name}»', ivLabel: 'Invitation · admin',
    ivLead: 'One element — one invitation. Whoever scans and signs in first becomes its admin; the link burns.',
    ivWait: 'Waiting — nobody has signed in yet', ivQrLabel: 'The QR code of the invitation to «{name}»', ivShare: 'Share in Telegram', ivShareText: '«{name}» — I invite you to be the admin of this element in Fractera',
    ivLang: 'App language', ivLangHint: 'English is always there — this is your friend\'s', ivSub: 'Node subscription', ivSubHint: 'Trial: the agent runs on this node\'s subscription',
    ivCopy: 'Copy', ivPrint: 'For print', ivReLine: 'Sent to the wrong person? A new link cancels the old one.', ivRe: 'Issue a new one', ivReSure: 'The old link and its QR (printed ones too) stop working.', ivReYes: 'Issue', ivReDone: 'A new link — the old one no longer works.',
  },
}

const ERRORS = {
  ru: { 'no-domain': 'Приглашения работают на своём домене узла — у этого узла его нет.', 'not-free': 'Элемент уже не свободен.', taken: 'Элемент уже занят.' },
  en: { 'no-domain': 'Invitations work on the node\'s own domain — this node has none.', 'not-free': 'The element is no longer free.', taken: 'The element is already taken.' },
}

module.exports = { CSS, SOURCE, WORDS, ERRORS }
