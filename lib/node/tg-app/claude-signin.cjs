'use strict'
// «ПОДПИСКА НЕАКТИВНА» AND THE SIGN-IN TO CLAUDE FROM THE PHONE (node step 898-4). Roma 3034 (2026-12-02): «вместо информации о том какая
// у него подписка будет показано окно аналогичное тому которое ты показываешь лимит исчерпан только здесь ты напишешь подписка неактивна …
// кнопку которая откроют Telegram приложение которое поможет пользователю войти в подписку … получить код активации скопировать его
// прочитать подсказку что этот код нужно ставить в браузер телефона где активирована подписка, получить токен и вставить его обратно».
// The card stands where the account's e-mail and limits stood — crimson like the Pult's «Лимит исчерпан» (outCard) — and its «Войти в
// Claude» opens the FORM. 910-8, Roma 2026-12-05 (Telegram 3813, verbatim): «в Telegram приложении ты должен рисовать такую же точно форму
// какая существует у нас веб браузере. То есть я в Telegram копирую код и ухожу из Telegram в браузер вставляю и получаю оттуда ключ
// возвращаюсь с ключом обратно в Telegram и вставляю в Telegram». ✗ 898-4 had «Открыть ссылку» (web_app_open_link → the browser) and began
// again at step 1 after Telegram reloaded the page on the way back — the link was alive, the form had forgotten it. So: the link stands
// in the form to COPY (nothing here leaves Telegram), it comes by itself — the SAME link while the runner lives (`start` is idempotent) —
// and the open form is remembered (10 minutes, the runner's life) so a reload shows it again with an empty field for the key.
// The node proves the sign-in itself (`login-runner.cjs`) and the card closes. One script for the Pult (`page.cjs`) and a native
// element's Mini App (`element-page.cjs`): it needs only their `el`, `call` and `post`, and the words `CW`.
// 🔒 The provider's rule in one line on the screen: one subscription — one person (skill provider-rules).

const WORDS = {
  ru: {
    inactive: 'Подписка неактивна', none: 'Нет подписки Claude',
    // 944-3 (Roma 204, 206; the mocks S1–S6 «в целом правильно», 223): while the account stands, ONE screen — why, when, one way out
    stopOut: 'Лимит исчерпан', stopFive: 'Лимит 5 часов {sub}', stopWeek: 'Недельный лимит {sub}', subNode: 'подписки узла', subOwn: 'вашей подписки Claude',
    together: 'Вместе стоят: главный агент и {n} {el} на подписке узла.', els: ['элемент', 'элемента', 'элементов'], days: 'д',
    nodeNote: 'Вы работаете на подписке узла вместе с главным агентом. Обновите её там — все элементы оживут вместе.', toMain: 'Открыть главного агента',
    // the plans as claude.com/pricing says them, read 2026-12-10: Max $100 — 5× Pro every 5 hours and every week; Ultra $200 — 10× Pro weekly, no 5-hour limit
    planIs: 'Ваш тариф {plan}.', upPro: 'На Max ($100 в месяц) работы в 5 раз больше: и каждые 5 часов, и за неделю. На Ultra ($200) — в 10 раз больше за неделю и без 5-часового лимита.',
    upMax: 'На Ultra ($200 в месяц) работы за неделю вдвое больше, чем на Max, и без 5-часового лимита.', plans: 'Тарифы Claude ›', pay: 'Проверить оплату ›',
    planNames: { free: 'Free', pro: 'Pro', max: 'Max', ultra: 'Ultra', team: 'Team', enterprise: 'Enterprise' },
    warn: 'Только свои аккаунты. Частые переключения между аккаунтами могут привести к блокировке.',

    inactiveWhy: 'Claude не принимает вход этого аккаунта: срок входа истёк, вход отозван или не прошла оплата. Агент не ответит, пока вы не войдёте заново.',
    noneWhy: 'Агент не вошёл ни в один аккаунт Claude и не может работать.',
    nodeWho: 'Подписка узла: главный агент и все агенты на ней', signIn: 'Войти в Claude',
    // 918-0 (Roma 4098, 4100): another account of the person's own while the current one works
    accountPick: 'Аккаунт Claude', switchAccount: 'Сменить аккаунт Claude', switchAccountWhy: 'Войдите другим своим аккаунтом. Текущий работает, пока новый не вошёл.',
    title: 'Вход в Claude', sub: 'Как в веб-панели: ссылку копируете здесь, ключ вставляете сюда же',
    s1: 'Скопируйте ссылку', s1s: 'Ссылка на вход в Claude для этого агента. Она живёт 10 минут — если вернётесь позже, здесь будет новая.', again: 'Получить новую ссылку', getting: 'Получаю ссылку…',
    s2: 'Вставьте её в браузер', s2s: 'Откройте браузер, где вы вошли в claude.ai аккаунтом с подпиской, вставьте ссылку в адресную строку и нажмите «Authorize». Claude покажет ключ — скопируйте его и вернитесь в Telegram.',
    copy: 'Скопировать ссылку', copied: 'Скопировано ✓',
    // 944-7: Claude Code's own question in plain words — the press «Войти» under it is the answer
    move: 'Разговор агента начат под {from}. После входа он продолжится на новом аккаунте, и тот увидит всю историю, включая файлы, которые читал агент. Нажимая «Войти», вы это разрешаете.',
    s3: 'Вставьте ключ', s3s: 'Ключ целиком, как его показал Claude. Форма дождётся вас, даже если Telegram перезагрузит страницу.', ph: 'Ключ от Claude', enter: 'Войти', checking: 'Проверяю вход…',
    done: 'Готово: агент вошёл в Claude{email}',
    same: 'Аккаунт не сменился: Claude снова вошёл под {email}, лимит прежний. В браузере был открыт он же. Выйдите там из claude.ai, войдите другим своим аккаунтом и пройдите новую ссылку выше.',
    rule: 'Одна подписка — один человек: входите только своим аккаунтом Claude (правила Anthropic).',
    payFold: 'Если причина в оплате', payText: 'Проверьте оплату на https://claude.ai/settings/billing. После оплаты агент заработает со следующим сообщением, входить заново не нужно.',
    back: 'Назад',
    errors: {
      'code-rejected': 'Claude не принял ключ: он мог устареть или быть от другой ссылки. Вот новая ссылка — пройдите её ещё раз.',
      'no-link': 'Claude не выдал ссылку — попробуйте ещё раз через минуту.',
      'bad-code': 'Это не похоже на ключ Claude: скопируйте его целиком, без пробелов.',
      'no-run': 'Ссылка устарела — вот новая.',
      'no-answer': 'Claude не ответил на ключ — вот новая ссылка.',
      'not-signed-in': 'Вход не подтвердился — вот новая ссылка, попробуйте ещё раз.',
      'pty-unavailable': 'Терминал узла недоступен — напишите мне в чат.',
      'spawn-failed': 'Узел не смог запустить вход — напишите мне в чат.',
      busy: 'Ключ уже проверяется.',
      'no-agent-kit': 'Узел ещё не готов — попробуйте через минуту.',
      'node-account': 'Этот агент работает на подписке узла — войти в неё может только архитектор, из Пульта главного бота.',
    },
  },
  en: {
    inactive: 'Subscription inactive', none: 'No Claude subscription',
    stopOut: 'Limit reached', stopFive: 'The 5-hour limit of {sub}', stopWeek: 'The weekly limit of {sub}', subNode: 'the node\'s subscription', subOwn: 'your Claude subscription',
    together: 'Standing together: the main agent and {n} {el} on the node\'s subscription.', els: ['element', 'elements', 'elements'], days: 'd',
    nodeNote: 'You work on the node\'s subscription together with the main agent. Renew it there — every element comes back together.', toMain: 'Open the main agent',
    planIs: 'Your plan is {plan}.', upPro: 'Max ($100 a month) gives 5 times more work, every 5 hours and every week. Ultra ($200) gives 10 times more a week and no 5-hour limit.',
    upMax: 'Ultra ($200 a month) gives twice the weekly work of Max and no 5-hour limit.', plans: 'Claude plans ›', pay: 'Check the payment ›',
    planNames: { free: 'Free', pro: 'Pro', max: 'Max', ultra: 'Ultra', team: 'Team', enterprise: 'Enterprise' },
    warn: 'Only your own accounts. Switching accounts often may get them blocked.',

    inactiveWhy: 'Claude does not accept this account\'s sign-in: it expired, was revoked, or a payment did not go through. The agent cannot answer until you sign in again.',
    noneWhy: 'The agent is not signed in to any Claude account and cannot work.',
    nodeWho: 'The node\'s subscription: the main agent and every agent on it', signIn: 'Sign in to Claude',
    accountPick: 'Claude account', switchAccount: 'Change the Claude account', switchAccountWhy: 'Sign in with another account of your own. The current one keeps working until the new one is in.',
    title: 'Sign in to Claude', sub: 'As in the web panel: copy the link here, paste the key back here',
    s1: 'Copy the link', s1s: 'The sign-in link to Claude for this agent. It lives 10 minutes — come back later and a new one stands here.', again: 'Get a new link', getting: 'Getting the link…',
    s2: 'Paste it into a browser', s2s: 'Open the browser where you are signed in to claude.ai with the subscription account, paste the link into the address bar and press «Authorize». Claude shows a key — copy it and come back to Telegram.',
    copy: 'Copy the link', copied: 'Copied ✓',
    move: 'The agent\'s conversation began under {from}. After the sign-in it goes on under the new account, which will see the whole history, the files the agent read included. Pressing «Sign in» you allow it.',
    s3: 'Paste the key', s3s: 'The whole key, as Claude showed it. The form waits for you, even if Telegram reloads the page.', ph: 'The key from Claude', enter: 'Sign in', checking: 'Checking the sign-in…',
    done: 'Done: the agent is signed in to Claude{email}',
    same: 'The account did not change: Claude signed in as {email} again, the limit is the same. The browser was signed in to it. Sign out of claude.ai there, sign in with your other account and go through the new link above.',
    rule: 'One subscription — one person: sign in only with your own Claude account (Anthropic\'s rules).',
    payFold: 'If the cause is a payment', payText: 'Check the payment at https://claude.ai/settings/billing. Once paid, the agent works again with the next message — no new sign-in needed.',
    back: 'Back',
    errors: {
      'code-rejected': 'Claude did not accept the key: it may be old or from another link. Here is a new link — go through it again.',
      'no-link': 'Claude gave no link — try again in a minute.',
      'bad-code': 'This does not look like a Claude key: copy it whole, with no spaces.',
      'no-run': 'The link is out of date — here is a new one.',
      'no-answer': 'Claude did not answer the key — here is a new link.',
      'not-signed-in': 'The sign-in was not confirmed — here is a new link, try again.',
      'pty-unavailable': 'The node\'s terminal is unavailable — write to me in the chat.',
      'spawn-failed': 'The node could not start the sign-in — write to me in the chat.',
      busy: 'The key is being checked already.',
      'no-agent-kit': 'The node is not ready yet — try in a minute.',
      'node-account': 'This agent runs on the node\'s subscription — only the architect signs it in, from the main bot\'s Panel.',
    },
  },
}

const CSS = `.cs-card{background:var(--warn);color:#fff;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:6px;margin-bottom:12px}
.cs-card .cs-who{font-size:12px;color:rgba(255,255,255,.85)}.cs-card .cs-big{font-size:26px;font-weight:800;letter-spacing:-.02em;line-height:1.1}
.cs-card .cs-why{font-size:14px;line-height:1.4;text-wrap:pretty}.cs-b{display:block;width:100%;min-height:46px;border:0;border-radius:12px;font:600 15px system-ui,-apple-system,sans-serif;margin-top:8px;background:var(--btn);color:var(--btnfg)}
.cs-b.cs-on{background:#fff;color:var(--warn)}.cs-b.cs-soft{background:var(--bg);color:var(--link)}.cs-b:disabled{opacity:.5}
.cs-screen h1{margin:6px 0 2px}.cs-screen .cs-sub{font-size:13px;color:var(--hint);margin-bottom:6px}
.cs-step{background:var(--card);border-radius:14px;padding:13px 14px;margin-top:12px}.cs-step.cs-off{opacity:.45}
.cs-step .cs-n{font-size:12px;color:var(--hint);text-transform:uppercase;letter-spacing:.05em;font-weight:600}.cs-step .cs-t{font-weight:600;margin-top:2px}
.cs-step .cs-s{font-size:13px;color:var(--hint);margin-top:4px;text-wrap:pretty}
.cs-link{margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--bg);color:var(--fg);font:13px ui-monospace,Menlo,monospace;word-break:break-all;user-select:all;-webkit-user-select:all;max-height:132px;overflow:auto;min-height:20px}
.cs-in{width:100%;min-height:46px;margin-top:10px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--fg);font:15px ui-monospace,Menlo,monospace;padding:0 12px}
.cs-msg{margin-top:10px;font-size:14px}.cs-msg.cs-err{color:var(--warn)}.cs-msg.cs-ok{color:var(--ok,#30a46c);font-weight:600}
.cs-rule{font-size:12px;color:var(--hint);margin-top:14px;text-wrap:pretty}
.cs-stop{display:flex;flex-direction:column;gap:10px}.cs-stop .cs-card{margin-bottom:0}.cs-cd{font-size:22px;font-weight:700;font-variant-numeric:tabular-nums}
.cs-note{font-size:14px;line-height:1.4;padding:0 2px;text-wrap:pretty}.cs-plan{font-size:13px;line-height:1.4;color:var(--hint);padding:0 2px;text-wrap:pretty}
.cs-plan a{color:var(--link);text-decoration:none;font-weight:600}.cs-warn{font-size:12px;line-height:1.35;color:var(--hint);opacity:.85;padding:0 2px}.cs-pay{margin-top:10px;font-size:13px}.cs-pay summary{color:var(--link);cursor:pointer;min-height:32px}`

const SOURCE = String.raw`
function csBtn(cls,text,fn){var b=el('button','cs-b'+(cls?' '+cls:''),text);b.type='button';b.onclick=function(ev){ev.stopPropagation();fn(b)};return b}
/** 898-4: the crimson card in place of the account's e-mail and limits — state none | inactive; «Войти в Claude» → open(). */
function csCard(cl,who,open){var c=el('div','cs-card');c.setAttribute('data-block','tg-claude-card');c.setAttribute('data-claude-state',cl.state);
  if(who)c.appendChild(el('div','cs-who',who));c.appendChild(el('div','cs-big',cl.state==='none'?CW.none:CW.inactive));
  c.appendChild(el('div','cs-why',cl.state==='none'?CW.noneWhy:CW.inactiveWhy));c.appendChild(csBtn('cs-on',CW.signIn,function(){open()}));return c}
// 944-3: one screen while the account stands — mode 'pult' (the node's account: switch or sign in here, who stands together) · 'own' (an
// element's own account: the same here) · 'toMain' (an element on the node's subscription: renew it at the main agent). o: { who, open,
// toMain(url), link(url), refilled }
function csPlural(n,f){var a=n%10,b=n%100;return a===1&&b!==11?f[0]:a>=2&&a<=4&&(b<12||b>14)?f[1]:f[2]}
function csLeft(ms){var s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60,p=function(v){return(v<10?'0':'')+v};return(d?d+' '+CW.days+' ':'')+p(h)+':'+p(m)+':'+p(x)}
function csStop(st,o){var box=el('div','cs-stop');box.setAttribute('data-block','tg-claude-stop');box.setAttribute('data-stop',st.kind);var lim=st.kind==='five'||st.kind==='week';
  var c=el('div','cs-card');if(o.who)c.appendChild(el('div','cs-who',o.who));c.appendChild(el('div','cs-big',lim?CW.stopOut:st.kind==='none'?CW.none:CW.inactive));
  c.appendChild(el('div','cs-why',lim?(st.kind==='five'?CW.stopFive:CW.stopWeek).replace('{sub}',st.login==='node'?CW.subNode:CW.subOwn):st.kind==='none'?CW.noneWhy:CW.inactiveWhy));
  if(lim&&st.until){var cd=el('div','cs-cd');c.appendChild(cd);var tk=null,go=function(){var ms=Date.parse(st.until)-Date.now();if(ms<=0){cd.textContent='';if(tk)clearInterval(tk);if(o.refilled)setTimeout(o.refilled,3000);return}cd.textContent=csLeft(ms)};go();tk=setInterval(go,1000)}
  box.appendChild(c);
  if(o.mode==='toMain'){box.appendChild(el('div','cs-note',CW.nodeNote));if(st.mainBot&&o.toMain){var tb=csBtn('',CW.toMain,function(){o.toMain(st.mainBot)});tb.setAttribute('data-block','tg-claude-stop-main');box.appendChild(tb)}return box}
  if(o.mode==='pult'&&st.together>1){var n=st.together-1;box.appendChild(el('div','cs-note',CW.together.replace('{n}',n).replace('{el}',csPlural(n,CW.els))))}
  var b=csBtn('',lim?CW.switchAccount:CW.signIn,function(){o.open()});b.setAttribute('data-block','tg-claude-stop-go');box.appendChild(b);
  var lk=function(text,url){var a=el('a',null,text);a.href='#';a.onclick=function(ev){ev.preventDefault();if(o.link)o.link(url)};return a};
  if(lim){var pl=el('div','cs-plan');pl.setAttribute('data-block','tg-claude-stop-plan');var pn=st.plan&&CW.planNames[st.plan];pl.appendChild(document.createTextNode([pn?CW.planIs.replace('{plan}',pn):'',st.plan==='ultra'?'':st.plan==='max'?CW.upMax:CW.upPro].filter(Boolean).join(' ')+' '));pl.appendChild(lk(CW.plans,'https://claude.com/pricing'));box.appendChild(pl)}
  else if(st.kind==='inactive'){var py=el('div','cs-plan');py.appendChild(lk(CW.pay,'https://claude.ai/settings/billing'));box.appendChild(py)}
  box.appendChild(el('div','cs-warn',CW.warn));return box}
function csStep(n,t,s){var b=el('div','cs-step');b.appendChild(el('div','cs-n',n));b.appendChild(el('div','cs-t',t));if(s)b.appendChild(el('div','cs-s',s));return b}
// 910-8: the open form is remembered for the runner's life (10 minutes) — Telegram reloads a Mini App on the way back from the browser,
// and the page that loads again opens the same form (csRecall), never the start of the road. The key is a literal: the Pult's start
// reads it before this script's own lines run (✗ 910-8, a var here was still undefined there — the reload proof caught it).
function csRemember(id){try{localStorage.setItem('fr-claude-signin',JSON.stringify({id:id,at:Date.now()}))}catch(e){}}
function csForget(){try{localStorage.removeItem('fr-claude-signin')}catch(e){}}
function csRecall(){try{var r=JSON.parse(localStorage.getItem('fr-claude-signin')||'null');return r&&r.id&&Date.now()-r.at<10*60*1000?String(r.id):null}catch(e){return null}}
function csCopy(text,box){try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text);return true}}catch(e){}
  try{var r=document.createRange();r.selectNodeContents(box);var sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);return document.execCommand('copy')}catch(e){return false}}
/** The form (Roma 3813): the link to COPY, the browser is the person's own step, the key back here; done(msg) when the node proved it. */
function csScreen(id,done,back){csRemember(id);var w=el('div','cs-screen');w.setAttribute('data-block','tg-claude-signin');
  w.appendChild(el('h1',null,CW.title));w.appendChild(el('div','cs-sub',CW.sub));
  var s1=csStep('1',CW.s1,CW.s1s),s2=csStep('2',CW.s2,CW.s2s),s3=csStep('3',CW.s3,CW.s3s),msg=el('div','cs-msg'),link=null;
  var box=el('div','cs-link');box.setAttribute('data-block','tg-claude-link');s1.appendChild(box);
  var copy=csBtn('',CW.copy,function(x){if(!link)return;if(csCopy(link,box)){x.textContent=CW.copied;setTimeout(function(){x.textContent=CW.copy},2500)}});copy.disabled=true;s1.appendChild(copy);
  var again=csBtn('cs-soft',CW.again,function(){say('');fetchLink()});again.style.display='none';s1.appendChild(again);
  // 944-7 (Roma 296): the question Claude Code would ask in the terminal, said before the press that answers it
  var mv=el('div','cs-s cs-move');mv.setAttribute('data-block','tg-claude-move');mv.style.display='none';s3.appendChild(mv);
  var inp=el('input','cs-in');inp.type='text';inp.placeholder=CW.ph;inp.spellcheck=false;inp.setAttribute('autocapitalize','off');inp.setAttribute('autocomplete','one-time-code');inp.disabled=true;s3.appendChild(inp);
  var say=function(t,ok){msg.className='cs-msg'+(t?(ok?' cs-ok':' cs-err'):'');msg.textContent=t||''};
  // the SAME link while the node's runner lives — a reload, a second press, a second phone get it, never a new one that kills the first
  var fetchLink=function(){link=null;box.textContent=CW.getting;copy.disabled=true;inp.disabled=true;enter.disabled=true;
    call({action:'claude-login',id:id,do:'start'}).then(function(d){if(!d||!d.ok||!d.link){box.textContent='';again.style.display='';say(CW.errors[d&&d.reason]||(d&&d.reason)||'?');return}
      if(d.from){mv.textContent=CW.move.replace('{from}',d.from);mv.style.display=''}else mv.style.display='none';
      link=d.link;box.textContent=link;copy.disabled=false;again.style.display='none';inp.disabled=false;enter.disabled=false})};
  var enter=csBtn('',CW.enter,function(b){var v=inp.value.trim();if(!v)return;b.disabled=true;b.textContent=CW.checking;say('');
    call({action:'claude-login',id:id,do:'code',code:v}).then(function(d){b.textContent=CW.enter;
      if(d&&d.ok&&d.same){inp.value='';fetchLink();say(CW.same.replace('{email}',d.email||'?'));return}
      if(d&&d.ok){csForget();say(CW.done.replace('{email}',d.email?' · '+d.email:''),true);inp.value='';setTimeout(function(){done(CW.done.replace('{email}',''))},1200);return}
      var r=d&&d.reason;say(CW.errors[r]||r||'?');if(r==='code-rejected'||r==='no-run'||r==='no-answer'||r==='not-signed-in'){inp.value='';fetchLink()}else b.disabled=false})});
  enter.disabled=true;s3.appendChild(enter);
  w.appendChild(s1);w.appendChild(s2);w.appendChild(s3);w.appendChild(msg);
  var pay=el('details','cs-pay');pay.appendChild(el('summary',null,CW.payFold));pay.appendChild(el('div','cs-s',CW.payText));w.appendChild(pay);
  w.appendChild(el('div','cs-rule',CW.rule));
  if(back)w.appendChild(csBtn('cs-soft',CW.back,function(){csForget();back()}));
  fetchLink();
  return w}
`

module.exports = { WORDS, CSS, SOURCE }
