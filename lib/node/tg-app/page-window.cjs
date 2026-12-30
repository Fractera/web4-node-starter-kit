'use strict'
// A CARD IS A WINDOW — the Pult's two carousels and the card's window (node step 893-5). Roma, 2026-12-02, Telegram 2860: «должно быть
// кнопка которой вызывает то самое приложение … в случае успешного … ввода … карточка исчезает … стандарт … всегда во всех случаях
// открытия диалога в окно внутри которого я совершаю действия»; 2864: «две карусели это нормально»; 2872/2874: «Выполнить» from the phone.
// A card shows its kind · who · time, its words and ONE button named by its act; the button (or a tap on the card) opens the window —
// the whole screen with Telegram's own Back button: the full text and the act itself. Only a checked success closes a card: the node's
// own check (a key accepted, a tag on GitHub, a payment, a sign-in) or the asker's verdict after «Я выполнил — проверить» («Проверяю…»).
// A notice's window shows its whole text; «Понятно» closes it. Plain JavaScript put into the Pult's script (`page.cjs`), the words
// `W` and the helpers `el`, `btn`, `call`, `post`, `tap`, `hm`, `why`, `load`, `render`, `last`, `adminAsk` are the Pult's.
const CSS = `.wt{cursor:pointer;display:flex;flex-direction:column;gap:5px}.wt .k{font-size:12px;color:var(--hint)}
.wt .t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.wt .s{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:0}
.wt .acts{margin-top:4px}.cancel{margin-top:18px}.cancel .note{margin-top:6px}.ask.nt{box-shadow:inset 3px 0 0 var(--hint)}.wt .s.chk{color:var(--fg)}
.inwin .top,.inwin #where,.inwin #meta{display:none}.win .bs>.t{display:none}.win .bs{margin-top:0}
.win .kd{font-size:13px;color:var(--hint)}.win h1{margin-top:6px;text-wrap:balance}.win .body{margin-top:10px;line-height:1.45;text-wrap:pretty;white-space:pre-wrap}
.win .box{background:var(--card);border-radius:14px;padding:13px 14px;margin-top:14px}.win .box .l{font-size:12px;color:var(--hint);text-transform:uppercase;letter-spacing:.05em;font-weight:600}
.win button.big{width:100%;min-height:46px;margin-top:12px;font-size:15px}.win .note{font-size:13px;color:var(--hint);margin-top:10px;text-wrap:pretty}
.win .fold{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:var(--card);border-radius:14px;margin-top:10px;color:var(--link);cursor:pointer}
.win .foldt{background:var(--card);border-radius:0 0 14px 14px;margin-top:-10px;padding:4px 14px 13px;font-size:14px;text-wrap:pretty}.win .foldt pre{max-height:320px;overflow:auto}
.win .chk{display:flex;gap:8px;align-items:center;margin-top:12px;font-size:14px}.win .again{margin-top:12px;font-size:14px;color:var(--warn)}
.spin{width:14px;height:14px;flex:none;border-radius:50%;border:2px solid var(--line);border-top-color:var(--btn);animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.win .tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}.win .tools button.b{min-height:40px}.win .vst{font-size:13px;color:var(--hint);font-variant-numeric:tabular-nums}
.win .vbar{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;margin-top:8px;border-radius:12px;background:var(--bg);color:var(--link);font-weight:600;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;overflow:hidden}
.win .vbar .veq{display:none}.win .vbar .vtm{display:none}.win .vbar.on{background:color-mix(in srgb,var(--btn) 14%,var(--bg))}.win .vbar.on .vlab{display:none}
.win .vbar.on .veq{position:absolute;inset:0 10px;display:flex;align-items:center;justify-content:flex-end;gap:2px}.win .vbar.on .veq i{display:block;width:3px;border-radius:2px;background:var(--btn);flex:none}
.win .vbar.on .vtm{display:block;position:relative;z-index:1;padding:2px 8px;border-radius:8px;background:var(--bg);color:var(--fg);font-size:13px;font-variant-numeric:tabular-nums}.win .vbar.busy{cursor:default;color:var(--hint)}.win .fls{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.win .fls:empty{display:none}
.win .fl{display:inline-flex;align-items:center;gap:2px;max-width:100%;background:var(--bg);border-radius:10px;padding:2px 2px 2px 10px;font-size:13px}
.win .fl>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.win .fl button.b{min-height:32px;min-width:32px;padding:0 8px;background:transparent;color:var(--hint);font-size:18px;font-weight:400}
.win .ans{width:100%;box-sizing:border-box;margin-top:8px;font:inherit;font-size:16px;padding:10px 12px;border-radius:10px;border:0;background:var(--bg);color:var(--fg);resize:vertical;min-height:110px}
@media (prefers-reduced-motion:reduce){.spin{animation:none}}.flash{background:var(--card);border-radius:14px;padding:11px 14px;margin-bottom:10px;color:var(--ok);font-weight:600}`

const SOURCE = String.raw`
var win=null,winPoll=null,runPoll=null,flash=null,winOut={};
function kindOf(a){if(a.check&&a.check.indexOf('delete:')===0)return'delete';if(a.check&&a.check.indexOf('deploy:')===0)return'deploy';if(a.bot)return'bot';if(a.factory)return'factory';var k=a.secret&&a.secret.kind;if(k==='env'||k==='openai'||k==='github')return'key';if(k==='element-admin')return'admin';if(k==='server-root')return'server';
  if(a.answer)return'answer';if(a.run||a.copy)return'cmd';if(a.action)return'act';if(a.report)return'report';if(a.market)return'pay';if(a.check&&a.check.indexOf('claude:')===0)return'signin';if(a.href)return'link';return'ask'}
function actOf(k){return k==='delete'?W.actDelete:k==='deploy'?W.actDeploy:k==='bot'?W.actBot:k==='factory'?W.actFactory:k==='key'?W.actKey:k==='admin'?W.actAdmin:k==='act'?W.actOn:k==='pay'?W.actPay:k==='answer'?W.actReply:W.actOpen}
function reasonText(r){return r==='tag-missing'?W.tagMissing:W.errors[r]?W.errors[r]:why(r)}
function askTile(a){var k=kindOf(a),c=el('div','ask wt');c.setAttribute('data-block','tg-app-ask');c.setAttribute('data-ask-kind',k);c.setAttribute('role','button');
  c.appendChild(el('div','k',(W.kinds[k]||W.dlKind)+(a.self?'':' · '+(a.byName||W.mainName))+' · '+hm(a.at)));c.appendChild(checklistBox(a));c.appendChild(el('div','t',a.text));
  var dp=k==='deploy'&&a.deploying,go=dp==='running'||dp==='queued';if(go)c.appendChild(el('div','s chk',W.dpTileRun));else if(dp==='failed')c.appendChild(el('div','s',W.dpTileBad));else if(a.claimedAt)c.appendChild(el('div','s chk',W.checking));else if(a.again)c.appendChild(el('div','s',W.againWas+': '+a.again));else if(a.why)c.appendChild(el('div','s',a.why));
  var acts=el('div','acts');acts.appendChild(btn('',go?W.dpTileSee:a.claimedAt?W.checking:actOf(k),function(){openWin('ask',a.id)}));c.appendChild(acts);
  if(a.more)c.appendChild(el('div','s',W.moreAfter.replace('{n}',a.more)));c.onclick=function(){openWin('ask',a.id)};return c}
// 945 (Roma 239, the mock he accepted 245): ✅ done, 🔴 not yet, the current step in bold — «шаг N из M» on top
function checklistBox(a){var l=a.checklist,b=document.createDocumentFragment();if(!l)return b;var L=el('div','chl');L.setAttribute('data-block','tg-app-ask-checklist');
  L.appendChild(el('div','chh','📋 '+l.title+' · '+W.stepOf.replace('{n}',l.step).replace('{of}',l.of)));
  l.steps.forEach(function(s,i){L.appendChild(el('div','chr'+(i+1===l.step?' now':''),(s.done?'✅':'🔴')+' '+(i+1)+'. '+s.text))});b.appendChild(L);return b}
function noticeTile(n){var c=el('div','ask nt wt');c.setAttribute('data-block','tg-app-notice');c.setAttribute('role','button');
  c.appendChild(el('div','k',(W.nkinds[n.kind]||n.kind)+(n.who?' · '+n.who:'')+' · '+hm(n.at)));c.appendChild(el('div','t',n.kind==='reminder'?plainText(n.text):n.text));c.onclick=function(){openWin('notice',n.id)};return c}
function row(box,items,tile){var b=box;if(items.length>1){b=el('div','asks-row');b.setAttribute('data-block','tg-app-row');box.appendChild(b)}items.forEach(function(x){b.appendChild(tile(x))});return b}
function stopPolls(){if(winPoll){clearInterval(winPoll);winPoll=null}if(runPoll){clearInterval(runPoll);runPoll=null}}
// 918-0: sw — a sign-in the person chose while the account works (a change of account): its window stays until the form is done or «Назад»
function openWin(kind,id,sw){tap();stopPolls();win={kind:kind,id:id,at:Date.now(),sw:!!sw,y:win?win.y||0:window.scrollY||0};post('web_app_setup_back_button',{is_visible:true});document.body.classList.add('inwin');if(last)render(last);window.scrollTo(0,0)}
// 1038-7: «Назад» brings back to the line the window was opened from; a finished act goes to the top, where its «✓» stands
function closeWin(msg){var y=win&&!msg?win.y||0:0;if(win&&win.kind==='claude'&&typeof csForget==='function')csForget();win=null;stopPolls();if(rec){try{rec.stop()}catch(e){}}post('web_app_setup_back_button',{is_visible:false});document.body.classList.remove('inwin');
  if(msg){flash=msg;setTimeout(function(){flash=null;if(!win&&last)render(last)},3000)}if(last)render(last);if(y)window.scrollTo(0,y);if(msg)load()}
// while the window waits for a verdict, it asks the door again (only while it is open, at most 10 minutes)
function watch(){if(winPoll)return;winPoll=setInterval(function(){if(!win||Date.now()-win.at>600000)return stopPolls();load()},5000)}
function fold(box,title,body){var f=el('div','fold');f.setAttribute('role','button');f.appendChild(el('span',null,title));var ch=el('span',null,'›');f.appendChild(ch);
  var t=el('div','foldt');t.style.display='none';if(typeof body==='string')t.appendChild(el('div',null,body));else t.appendChild(body);
  f.onclick=function(){var o=t.style.display==='none';t.style.display=o?'':'none';ch.textContent=o?'⌄':'›'};box.appendChild(f);box.appendChild(t)}
// 901-5 (Roma 3111: «голосовой набор … кнопка загрузки документы или изображения»): the answer's voice and files. The voice — tap to
// record, tap to stop (5 minutes at most); the node's one transcription in the person's language; the text goes where the cursor stood.
// No microphone in this WebView — said in words, with the keyboard's own dictation as the way. A file — up to 5, each ≤ 7 MB (the proxy
// buffers 10 MB of a body, base64 adds a third); a photo is shrunk here to 2048 px JPEG first. The chips show what the card holds, × takes one back.
var rec=null;
function b64(buf){var s='',a=new Uint8Array(buf),i;for(i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)}
function kb(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function insertAt(ans,t){var v=ans.value,s=ans.selectionStart==null?v.length:ans.selectionStart,e=ans.selectionEnd==null?s:ans.selectionEnd,pre=v.slice(0,s),sep=pre&&!/\s$/.test(pre)?' ':'';ans.value=pre+sep+t+v.slice(e);var p=(pre+sep+t).length;try{ans.setSelectionRange(p,p)}catch(x){}}
// 901-7 (Roma 3174: «в момент когда идёт запись у нас движется красивый эквалайзер … веб все сделано более красиво»): the same face as the
// panel's voice control — a full-width bar under the field, held while speaking: the sound's own bars grow from the right, the time in
// the middle; released — «Расшифровываю…», the text lands where the cursor stood. A refusal says its cause: a missing or dead OpenAI key
// opens its card with one press; money at OpenAI is said as it is.
var EQ_TICK=80,EQ_MIN=3,EQ_MAX=26;
function voiceBtn(tools,ans,msg,box){var bar=el('div','vbar'),lab=el('span','vlab',W.voiceHold),eq=el('div','veq'),tm=el('span','vtm'),busy=false,starting=false,held=false;
  bar.setAttribute('role','button');bar.setAttribute('data-block','tg-app-voice');bar.appendChild(lab);bar.appendChild(eq);bar.appendChild(tm);
  var stopAll=function(){held=false;if(rec){try{rec.stop()}catch(x){}}};
  var fail=function(d){msg.className='err';msg.textContent='';var r=d&&d.reason;
    if(r==='openai-key'){msg.appendChild(el('div',null,W.voiceKey));if(d.card){var go=btn('soft',W.voiceKeyOpen,function(){tap();openWin('ask',d.card)});go.style.marginTop='8px';msg.appendChild(go)}}
    else if(r==='openai-money')msg.textContent=W.voiceMoney;else msg.textContent=reasonText(r)};
  var begin=function(e){if(e)e.preventDefault();if(busy||rec||starting)return;held=true;tap();msg.className='';msg.textContent='';
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){msg.className='err';msg.textContent=W.voiceNo;return}
    starting=true;navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){starting=false;
      // the first press asked the phone for the microphone: released before it answered — nothing is recorded, the next hold records
      if(!held){stream.getTracks().forEach(function(t){t.stop()});lab.textContent=W.voiceHold;return}
      var mt=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg'].filter(function(t){try{return MediaRecorder.isTypeSupported(t)}catch(x){return false}})[0]||'';
      var mr=mt?new MediaRecorder(stream,{mimeType:mt}):new MediaRecorder(stream),parts=[],t0=Date.now(),ac=null,an=null,buf=null,tick=null;rec=mr;
      try{ac=new (window.AudioContext||window.webkitAudioContext)();an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(stream).connect(an);buf=new Uint8Array(an.frequencyBinCount)}catch(x){an=null}
      eq.textContent='';bar.className='vbar on';
      var cap=Math.max(12,Math.floor((bar.clientWidth||300)/5));
      tick=setInterval(function(){var s=Math.floor((Date.now()-t0)/1000);tm.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2);
        var h=EQ_MIN;if(an){an.getByteTimeDomainData(buf);var sum=0;for(var k=0;k<buf.length;k++){var v=(buf[k]-128)/128;sum+=v*v}h=Math.min(EQ_MAX,Math.max(EQ_MIN,Math.round(Math.sqrt(sum/buf.length)*3*EQ_MAX)))}
        var i=document.createElement('i');i.style.height=h+'px';eq.appendChild(i);while(eq.childNodes.length>cap)eq.removeChild(eq.firstChild);
        if(s>=300)stopAll()},EQ_TICK);
      mr.ondataavailable=function(ev){if(ev.data&&ev.data.size)parts.push(ev.data)};
      mr.onstop=function(){clearInterval(tick);stream.getTracks().forEach(function(t){t.stop()});try{ac&&ac.close()}catch(x){}rec=null;
        var ms=Date.now()-t0;bar.className='vbar busy';eq.textContent='';tm.textContent='';
        if(ms<700){bar.className='vbar';lab.textContent=W.voiceHold;msg.className='';msg.textContent=W.voiceShort;return}
        busy=true;lab.textContent='';lab.appendChild(el('span','spin'));lab.appendChild(document.createTextNode(' '+W.voiceBusy));
        var blob=new Blob(parts,{type:mr.mimeType||mt||'audio/webm'});
        blob.arrayBuffer().then(function(b){return call({action:'transcribe',audio:b64(b),type:blob.type})}).then(function(d){busy=false;bar.className='vbar';lab.textContent=W.voiceHold;
          if(d&&d.ok&&d.text){insertAt(ans,d.text);ans.focus()}else if(d&&d.ok){msg.className='err';msg.textContent=W.voiceEmpty}else fail(d)})};
      mr.start(1000);
    }).catch(function(){starting=false;msg.className='err';msg.textContent=W.voiceDenied})};
  bar.addEventListener('pointerdown',begin);
  ['pointerup','pointercancel','pointerleave'].forEach(function(n){bar.addEventListener(n,function(){if(held)stopAll()})});
  bar.addEventListener('contextmenu',function(e){e.preventDefault()});
  (box||tools).insertBefore(bar,tools)}
function shrink(f){return new Promise(function(res){if(!/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type)||f.size<600*1024)return res(f);
  var u=URL.createObjectURL(f),im=new Image();im.onerror=function(){URL.revokeObjectURL(u);res(f)};
  im.onload=function(){var k=Math.min(1,2048/Math.max(im.width,im.height)),c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
    c.toBlob(function(g){res(g&&g.size<f.size?new File([g],f.name.replace(/\.[^.]*$/,'')+'.jpg',{type:'image/jpeg'}):f)},'image/jpeg',0.85)};im.src=u})}
function filesBox(tools,box,a,msg){var files=(a.files||[]).slice(),list=el('div','fls'),pick;list.setAttribute('data-block','tg-app-answer-files');
  var draw=function(){list.textContent='';files.forEach(function(f){var c=el('span','fl');c.appendChild(el('span',null,(/^image\//.test(f.type)?'🖼 ':'📄 ')+f.name+' · '+kb(f.size)));
    var x=btn('',  '×',function(){tap();call({action:'unattach',id:a.id,name:f.name}).then(function(d){if(d&&d.ok){files=files.filter(function(g){return g.name!==f.name});draw()}else{msg.className='err';msg.textContent=reasonText(d&&d.reason)}})});x.setAttribute('aria-label',W.fileRemove);c.appendChild(x);list.appendChild(c)})};
  var inp=el('input');inp.type='file';inp.multiple=true;inp.accept='image/*,application/pdf,text/*,.doc,.docx,.xls,.xlsx,.csv,.md,.txt,.rtf,.odt';inp.style.display='none';
  inp.onchange=function(){var picked=[].slice.call(inp.files||[]);inp.value='';msg.className='';msg.textContent='';pick.disabled=true;pick.textContent=W.attaching;
    var bad=function(r){msg.className='err';msg.textContent=reasonText(r)};
    var next=function(){var f=picked.shift();if(!f){pick.disabled=false;pick.textContent=W.attach;return}
      if(files.length>=5){bad('files-max');return next()}
      shrink(f).then(function(g){if(g.size>7*1048576){bad('file-too-big');return next()}
        return g.arrayBuffer().then(function(buf){return call({action:'attach',id:a.id,file:{name:g.name,type:g.type||'application/octet-stream',data:b64(buf)}})}).then(function(d){if(d&&d.ok&&d.file){files.push(d.file);draw()}else bad(d&&d.reason);next()})})};
    next()};
  pick=btn('soft',W.attach,function(){tap();inp.click()});pick.setAttribute('data-block','tg-app-attach');tools.appendChild(pick);tools.appendChild(inp);box.appendChild(list);draw();
  return {count:function(){return files.length}}}
// 901-2: an answer card sends the text of its field with the press; empty — said in words, nothing sent; 901-5: files alone answer too
function claimBtn(box,a,label,msg,cls,ans,fx){box.appendChild(btn(cls||'big',label,function(b){tap();msg.className='';msg.textContent='';var rp=ans?ans.value.trim():'';if(a.answer&&ans&&!rp&&!(fx&&fx.count())){msg.className='err';msg.textContent=W.answerEmpty;ans.focus();return}b.disabled=true;
  call(ans?{action:'done',id:a.id,reply:rp}:{action:'done',id:a.id}).then(function(d){if(d&&d.ok&&d.claimed){load();watch()}else if(d&&d.ok){closeWin(W.cardClosed)}else{b.disabled=false;msg.className='err';msg.textContent=reasonText(d&&d.reason)}})}))}
// 1000 (2026-12-22: a card sent Roma to a bot): a t.me address opens in Telegram itself; as a web link it goes to the browser first
function openLink(u){if(!u)return;var full=u.charAt(0)==='/'?location.origin+u:u;if(full.indexOf('https://t.me/')===0)post('web_app_open_tg_link',{path_full:full.slice(12)});else post('web_app_open_link',{url:full});try{if(!window.TelegramWebviewProxy)window.open(full,'_blank')}catch(e){}}
function runBox(box,a,msg){var out=el('pre');out.setAttribute('data-block','tg-app-run-out');var st=el('div','chk');
  var show=function(r){if(!r||!r.started){out.style.display='none';st.textContent='';return}out.style.display='';out.textContent=r.tail||'';st.textContent='';
    if(r.running){st.appendChild(el('span','spin'));st.appendChild(el('span',null,W.runGoing))}else st.appendChild(el('span',null,(r.rc===0?W.runOk:W.runBad).replace('{rc}',r.rc)))};
  var poll=function(){call({action:'runStatus',id:a.id}).then(function(d){var r=d&&d.run;show(r);if(r&&r.started&&!r.running){if(runPoll){clearInterval(runPoll);runPoll=null}
    if(r.rc===0&&!winOut[a.id]){winOut[a.id]=1;call({action:'done',id:a.id}).then(function(x){if(x&&x.ok&&!x.claimed)closeWin(W.cardClosed);else{load();if(x&&x.ok)watch();else{msg.className='err';msg.textContent=reasonText(x&&x.reason)}}})}}})};
  var go=btn('big',W.actRun,function(b){tap();b.disabled=true;winOut[a.id]=0;call({action:'run',id:a.id}).then(function(d){if(d&&d.ok){poll();if(!runPoll)runPoll=setInterval(poll,2000)}else{b.disabled=false;msg.className='err';msg.textContent=reasonText(d&&d.reason)}})});
  go.setAttribute('data-block','tg-app-run');box.appendChild(go);box.appendChild(el('div','note',W.runNote));box.appendChild(st);box.appendChild(out);out.style.display='none';poll()}
function askWin(a,s){var k=kindOf(a),w=el('div','win');w.setAttribute('data-block','tg-app-window');w.setAttribute('data-ask-kind',k);
  w.appendChild(el('div','kd',(W.kinds[k]||W.dlKind)+(a.self?'':' · '+(a.byName||W.mainName))+' · '+hm(a.at)));w.appendChild(el('h1',null,a.text));
  if(a.why)w.appendChild(el('div','body',a.why));
  var box=el('div','box'),msg=el('div');w.appendChild(box);
  if(k==='key'){var c=askCard(a);c.className='';box.appendChild(c);box.appendChild(el('div','note',W.keyNote));fold(w,W.safeFold,W.safeText)}
  else if(k==='admin'){var c2=el('div');adminAsk(c2,a,msg);box.appendChild(c2)}
  // 893-10 (Roma 2902): the bot's whole setup lives in the card's window; the card closes when the bot is ready
  else if(k==='bot'){var c4=botSetup(a.bot);c4.className='bs';box.appendChild(c4);box.appendChild(el('div','note',W.botNote));watch()}
  // 894-1: the node's bot factory — its window is BotFather's steps for that one bot; the node closes the card itself
  // Roma 2951: «опиши … в диалоговом окне … добавь туда кнопку что это такое зачем нужно» — the fold above the steps
  else if(k==='factory'){var fx=el('div','fs-what');fold(fx,W.fsWhat,W.fsWhatText);w.insertBefore(fx,box);box.appendChild(factorySetup(a))}
  else if(k==='act'){var c3=askCard(a);c3.className='';box.appendChild(c3)}
  // 944-7 (✗ 2026-12-10 15:28, Roma 321: the window drew «Я выполнил — проверить» and the press answered «choose-option»): a question of
  // Claude Code in a terminal IS its buttons — the node presses the option itself, no agent, no comment, no «проверить»
  else if(a.options&&a.options.length){var c5=askCard(a);c5.className='';box.appendChild(c5);box.appendChild(el('div','note',W.optNote))}
  // 903-2 (Roma 3265): the deletion inside Telegram — never a trip to the site in the phone
  else if(k==='delete'){box.appendChild(deleteBox(a.check.slice(7),a,msg))}
  // 1008-1 (Roma 1444): the deployment inside Telegram — never a trip to the site
  else if(k==='deploy'){deployBox(w,box,a,msg)}
  // 910-8 (Roma 3819, a screenshot of fractera.ai's card «Войди своим аккаунтом Claude …» with «Открыть страницу»): a card that waits for a
  // Claude sign-in IS the form of the web panel, in Telegram — the link to copy, the key back here; never a page in the browser. When the
  // node proved the sign-in the card is claimed, and its own check (claude:<id>) closes it.
  else if(a.check&&a.check.indexOf('claude:')===0){box.appendChild(csScreen(a.check.slice(7),function(){call({action:'done',id:a.id}).then(function(d){if(d&&d.ok&&d.claimed){load();watch()}else if(d&&d.ok)closeWin(W.cardClosed);else{msg.className='err';msg.textContent=reasonText(d&&d.reason)}})}))}
  else if(k==='server'){box.appendChild(el('div','body',W.rootOnly.replace('{host}',(a.secret&&a.secret.host)||'')))}
  // 939-2 (fractera.ai's report, Roma: «почему у нас на телефоне нельзя это отправить»): the report is read and sent from here
  else if(k==='report'){box.appendChild(reportBox(a,msg))}
  else{
    if(a.copy){box.appendChild(el('div','l',W.kinds.cmd.replace(/^\S+ /,'')));box.appendChild(el('pre',null,a.copy));var ca=el('div','acts');ca.appendChild(btn('soft',W.copy,function(b){try{navigator.clipboard.writeText(a.copy);b.textContent=W.copied}catch(e){}}));box.appendChild(ca)}
    // 1008-3 (R9; fractera.ai 2026-12-23: he wrote «Да» and pressed the blue «Я выполнил», the pale link above it unseen): where the act is on
    // the page, the way to it is the blue one, and «Я выполнил» stands under it
    var out=a.href&&!a.answer&&!a.run;if(a.href)box.appendChild(btn(out?'big':'big soft',W.actPage,function(){tap();openLink(a.href)}));
    if(a.run)runBox(box,a,msg);
    // 901-2 (Roma 3082): an answer card — a text field for the person's answer, the last answer in it; the press sends it
    var ans=null,fx=null;if(a.answer||!a.run){box.appendChild(el('div','l',a.answer?W.answerLabel:W.commentLabel));ans=el('textarea','ans');ans.rows=a.answer?5:3;ans.maxLength=4000;ans.placeholder=a.answer?W.answerHint:W.commentHint;ans.setAttribute('data-block','tg-app-answer');if(a.reply)ans.value=a.reply;else if(a.check==='zone'){try{ans.value=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}}box.appendChild(ans);
      // 901-5: the voice and the clip under the field (the zone card is a plain name — no voice, no files)
      if(a.check!=='zone'){var tools=el('div','tools');box.appendChild(tools);voiceBtn(tools,ans,msg,box);fx=filesBox(tools,box,a,msg)}}
    if(a.claimedAt){var ck=el('div','chk');ck.appendChild(el('span','spin'));ck.appendChild(el('span',null,W.checking));box.appendChild(ck);watch()}
    else claimBtn(box,a,a.answer?W.actAnswer:k==='pay'?W.actPaid:W.actClaim,msg,a.run||out?'big soft':'big',ans,fx);
    if(a.again)box.appendChild(el('div','again',W.againWas+': '+a.again));
    box.appendChild(el('div','note',a.check&&a.check.indexOf('tag:')===0?W.tagNote:W.claimNote.replace('{who}',a.byName||W.mainName)));
    if(a.run&&a.run.script){var sc=el('pre',null,a.run.script);fold(w,W.scriptFold+' · '+a.run.file,sc)}}
  if(a.hint)fold(w,W.hint,a.hint);
  if(k!=='deploy')box.appendChild(msg);
  // 940-2 (Roma 119/121): «Отменить» on every card but an element's own Claude sign-in — the card leaves at once, its asker is told
  if(!(a.check&&a.check.indexOf('claude:')===0)){var cx=el('div','cancel');cx.setAttribute('data-block','tg-app-card-cancel');var cm=el('div');
    cx.appendChild(btn('soft',W.cancelCard,function(b){tap();b.disabled=true;call({action:'cancel',id:a.id}).then(function(d){if(d&&d.ok){closeWin(W.cancelled);return}b.disabled=false;cm.className='err';cm.textContent=reasonText(d&&d.reason)})}));
    cx.appendChild(el('div','note',W.cancelNote));cx.appendChild(cm);w.appendChild(cx)}
  return w}
// 939-2: the full text exactly as Fractera's developer will read it (under «Полный текст»), «Отправить» and «Не отправлять» — the panel's act
function reportBox(a,msg){var b=el('div');var full=el('div','body',W.reportLoading);fold(b,W.reportFull,full);
  call({action:'report',id:a.id,do:'read'}).then(function(d){full.textContent=d&&d.ok?d.text:reasonText(d&&d.reason)});
  function go(what,bt){tap();bt.disabled=true;call({action:'report',id:a.id,do:what}).then(function(d){
    if(d&&d.ok)closeWin(d.sent?W.reportSent:W.reportDropped);else if(d&&(d.reason==='report-closed'||d.reason==='gone'))closeWin(W.reportClosed);
    else{bt.disabled=false;msg.className='err';msg.textContent=d&&(d.reason==='report-retry'||d.reason==='offline')?W.reportRetry:reasonText(d&&d.reason)}})}
  var row=el('div','acts');row.appendChild(btn('big',W.reportSend,function(bt){go('send',bt)}));row.appendChild(btn('soft',W.reportDrop,function(bt){go('drop',bt)}));b.appendChild(row);return b}
function seenBtn(n,label,msg){return btn('big',label,function(b){tap();b.disabled=true;call({action:'seen',id:n.id}).then(function(d){if(d&&d.ok)closeWin(W.cardClosed);else if(d&&d.reason==='offline'){keepSeenLater(seenLater().concat([n.id]));closeWin(W.seenLater)}else{b.disabled=false;msg.className='err';msg.textContent=reasonText(d&&d.reason)}})})}
function noticeWin(n){var w=el('div','win');w.setAttribute('data-block','tg-app-notice-window');var msg=el('div');if(n.kind==='reminder')return reminderWin(w,n,msg);
  w.appendChild(el('div','kd',(W.nkinds[n.kind]||n.kind)+(n.who?' · '+n.who:'')+' · '+hm(n.at)));var lines=n.text.split('\n');w.appendChild(el('h1',null,lines[0].slice(0,140)));if(n.text.length>lines[0].length||lines[0].length>140)w.appendChild(el('div','body',n.text));
  w.appendChild(seenBtn(n,W.understood,msg));w.appendChild(msg);return w}
function claudeWin(id,x){var w=el('div','win');w.setAttribute('data-block','tg-app-claude-window');w.appendChild(el('div','kd',W.kinds.signin+' · '+(id==='build'?CW.nodeWho:x.name)));w.appendChild(csScreen(id,function(m){closeWin(m)}));return w}
// the window of the card the person opened; the card is gone (closed by its success) → back home with «✓ Готово»
function winView(s){if(!win)return null;var x=win.kind==='reset'||win.kind==='system'||win.kind==='data'||win.kind==='requests'?s:win.kind==='words'?s:win.kind==='claude'&&win.sw?(win.id==='build'?s.main:(s.elements||[]).filter(function(e){return e.id===win.id})[0]):win.kind==='claude'?(win.id==='build'?(s.main&&s.main.claude&&s.main.claude.state!=='ok'?s.main:null):(s.elements||[]).filter(function(e){return e.id===win.id&&claudeOut(e)})[0]):win.kind==='notice'?(s.notices||[]).filter(function(n){return n.id===win.id})[0]:win.kind==='invite'?(s.elements||[]).filter(function(e){return e.id===win.id&&e.free})[0]:s.asks.filter(function(a){return a.id===win.id})[0];
  // 1008-1: a deployment that has closed its card still shows its end — the window goes when the person closes it
  if(!x&&win.keep&&win.node)return win.node;
  if(!x){var was=win;win=null;stopPolls();post('web_app_setup_back_button',{is_visible:false});document.body.classList.remove('inwin');flash=W.cardClosed;setTimeout(function(){flash=null;if(!win&&last)render(last)},3000);return null}
  // 894-1 (✗ found 2026-12-02 in 893-10's bot window, not yet built): watch() reloads every 5 s and a rebuilt window wiped what the person
  // was typing (the pasted token) — the window is built once per card and shape; a new claim or a new «again» rebuilds it
  var sig=win.kind==='requests'?rqSig():win.kind==='reset'||win.kind==='data'?win.kind:win.kind==='words'?wdSig():win.kind==='system'?'y'+(s.system&&s.system.at):win.kind==='claude'?'c':win.kind==='notice'?'n':win.kind==='invite'?'i':(x.claimedAt||'')+'|'+(x.again||'');if(win.node&&win.sig===sig)return win.node;
  // 898-4: the sign-in to Claude — its own screen; the card closes when the node proved the sign-in (the state reads ok)
  win.node=win.kind==='requests'?rqWin():win.kind==='reset'?resetWin(s):win.kind==='words'?wordsWin():win.kind==='system'?sysWin(s):win.kind==='data'?dataWin(win.id):win.kind==='claude'?claudeWin(win.id,x):win.kind==='notice'?noticeWin(x):win.kind==='invite'?inviteWin(x):askWin(x,s);win.sig=sig;return win.node}
// 893-6: the chat's «Открыть» opens a window directly — ?open=ask:<id> or ?open=notice:<id>; 898-5: ?open=claude:<id> — the sign-in
(function(){try{var o=new URLSearchParams(location.search).get('open')||'';var m=/^(ask|notice):([a-f0-9]{8})$/.exec(o)||/^(words):(all)$/.exec(o)||/^(invite|claude):([a-z0-9][a-z0-9-]{0,39})$/.exec(o);
  // 910-8: a sign-in form open before Telegram reloaded the page comes back by itself (claude-signin.cjs csRecall, 10 minutes)
  if(!m&&typeof csRecall==='function'){var rc=csRecall();if(rc)m=[null,'claude',rc,1]}if(m){win={kind:m[1],id:m[2],at:Date.now(),sw:!!m[3]};document.body.classList.add('inwin');post('web_app_setup_back_button',{is_visible:true})}}catch(e){}})();
`

module.exports = { CSS, SOURCE }
