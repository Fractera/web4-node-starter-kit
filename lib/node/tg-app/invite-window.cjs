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
  '.iv-sel{flex:none;font:inherit;font-size:14px;padding:7px 10px;border-radius:9px;border:0;background:var(--bg);color:var(--fg);max-width:46%}.iv-sub{margin-top:10px}.iv-sub button.b{width:100%}.iv-sub button.b.iv-on{background:color-mix(in srgb,var(--ok) 14%,var(--bg));color:var(--ok);font-weight:600}.iv-sub .h{font-size:12px;color:var(--hint);margin:6px 2px 0;text-align:center}' +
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
    // Roma 2978, 2989: the person's language — only the languages the core has connected (d.langs); one language — no choice, two — two
    // buttons, three and more — a list; each named in its own tongue. The node's subscription — a button, not a switch (mobile).
    var set=el('div','iv-set');set.setAttribute('data-block','tg-app-invite-settings');var langs=(d.langs&&d.langs.length)?d.langs:['en'];
    var lname=function(c){try{var n=new Intl.DisplayNames([c],{type:'language'}).of(c);return n?n.charAt(0).toUpperCase()+n.slice(1):c.toUpperCase()}catch(x){return c.toUpperCase()}};
    var setLang=function(v,done){call({action:'invite',id:e.id,do:'set',lang:v}).then(function(r){if(r&&r.ok){d.lang=r.lang;done(r.lang)}})};
    if(langs.length>1){var r1=el('div','iv-row');var m1=el('div');m1.appendChild(el('div','k',W.ivLang));m1.appendChild(el('div','h',W.ivLangHint));r1.appendChild(m1);
      if(langs.length===2){var seg=el('div','iv-seg');var mark=function(v){Array.prototype.forEach.call(seg.children,function(c,i){var on=langs[i]===v;c.className=on?'on':'';c.setAttribute('aria-pressed',on?'true':'false')})};
        langs.forEach(function(c){var b=el('button',null,lname(c));b.type='button';b.onclick=function(){tap();setLang(c,mark)};seg.appendChild(b)});mark(d.lang);r1.appendChild(seg)}
      else{var sel=el('select','iv-sel');sel.setAttribute('aria-label',W.ivLang);langs.forEach(function(c){var o=el('option',null,lname(c));o.value=c;if(c===d.lang)o.selected=true;sel.appendChild(o)});sel.onchange=function(){tap();setLang(sel.value,function(v){sel.value=v})};r1.appendChild(sel)}
      set.appendChild(r1)}
    var sb=el('div','iv-sub');var subLook=function(b){b.className='b soft'+(d.nodeSub?' iv-on':'');b.textContent=d.nodeSub?W.ivSubOn:W.ivSub;b.setAttribute('aria-pressed',d.nodeSub?'true':'false')};
    var sub=btn('soft',W.ivSub,function(b){tap();b.disabled=true;call({action:'invite',id:e.id,do:'set',nodeSub:!d.nodeSub}).then(function(r){b.disabled=false;if(r&&r.ok){d.nodeSub=r.nodeSub;subLook(b)}})});sub.setAttribute('data-block','tg-app-invite-node-sub');subLook(sub);
    sb.appendChild(sub);sb.appendChild(el('div','h',W.ivSubHint));set.appendChild(sb);acts.appendChild(set);
    var re=el('div','iv-re');re.appendChild(el('span',null,W.ivReLine));
    var go=function(b){b.disabled=true;call({action:'invite',id:e.id,do:'reissue'}).then(function(x){b.disabled=false;if(x&&x.ok){msg.className='okl';msg.textContent=W.ivReDone}show(x)})};
    re.appendChild(btn('soft',W.ivRe,function(b){tap();if(popupOk()){popupCb=function(pid){if(pid==='reissue')go(b)};post('web_app_open_popup',{title:W.ivRe,message:W.ivReSure,buttons:[{id:'cancel',type:'cancel'},{id:'reissue',type:'destructive',text:W.ivReYes}]});return}go(b)}));acts.appendChild(re)};
  call({action:'invite',id:e.id,do:'state'}).then(show);return w}
`

const WORDS = {
  ru: {
    freeTag: 'Свободен', freeLine: 'никому не принадлежит — нажмите', freeShare: 'Поделиться', freeTake: 'Взять себе', freeTaking: 'Беру…', freeWhy: '«Взять себе» — сразу придут три карточки: администратор, вход в Claude, бот. «Поделиться» — QR и ссылка для партнёра.', ivKind: '🎟 Приглашение · свободный элемент', ivTitle: 'Пригласить администратора «{name}»', ivLabel: 'Приглашение · администратор',
    ivLead: 'Один элемент — одно приглашение. Кто первым отсканирует и войдёт, станет администратором; ссылка сгорит.',
    ivWait: 'Ждёт — ещё никто не вошёл', ivQrLabel: 'QR-код приглашения в «{name}»', ivShare: 'Поделиться в Telegram', ivShareText: '«{name}» — приглашаю стать администратором этого элемента в Fractera',
    ivLang: 'Язык приложения', ivLangHint: 'На нём откроется страница и заговорит бот', ivSub: 'Поделиться подпиской узла', ivSubOn: '✓ Подписка узла поделена · отменить', ivSubHint: 'Проба: агент элемента работает на подписке этого узла, пока у человека нет своей',
    ivCopy: 'Скопировать', ivPrint: 'Для печати', ivReLine: 'Ссылка ушла не туда? Новая отменит старую.', ivRe: 'Выпустить новую', ivReSure: 'Старая ссылка и её QR (и на распечатке) перестанут работать.', ivReYes: 'Выпустить', ivReDone: 'Новая ссылка — старая больше не работает.',
  },
  en: {
    freeTag: 'Free', freeLine: 'nobody holds it — tap it', freeShare: 'Share', freeTake: 'Take it', freeTaking: 'Taking…', freeWhy: '«Take it» — three cards come at once: the admin, the sign-in to Claude, the bot. «Share» — the QR and the link for a partner.', ivKind: '🎟 Invitation · a free element', ivTitle: 'Invite the admin of «{name}»', ivLabel: 'Invitation · admin',
    ivLead: 'One element — one invitation. Whoever scans and signs in first becomes its admin; the link burns.',
    ivWait: 'Waiting — nobody has signed in yet', ivQrLabel: 'The QR code of the invitation to «{name}»', ivShare: 'Share in Telegram', ivShareText: '«{name}» — I invite you to be the admin of this element in Fractera',
    ivLang: 'App language', ivLangHint: 'The page opens and the bot speaks in it', ivSub: 'Share the node\'s subscription', ivSubOn: '✓ The node\'s subscription is shared · undo', ivSubHint: 'Trial: the element\'s agent runs on this node\'s subscription until the person has their own',
    ivCopy: 'Copy', ivPrint: 'For print', ivReLine: 'Sent to the wrong person? A new link cancels the old one.', ivRe: 'Issue a new one', ivReSure: 'The old link and its QR (printed ones too) stop working.', ivReYes: 'Issue', ivReDone: 'A new link — the old one no longer works.',
  },
}

const ERRORS = {
  ru: { 'no-domain': 'Приглашения работают на своём домене узла — у этого узла его нет.', 'not-free': 'Элемент уже не свободен.', taken: 'Элемент уже занят.' },
  en: { 'no-domain': 'Invitations work on the node\'s own domain — this node has none.', 'not-free': 'The element is no longer free.', taken: 'The element is already taken.' },
}

module.exports = { CSS, SOURCE, WORDS, ERRORS }
