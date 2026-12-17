(()=>{'use strict';
const AB=window.KostyakSeason, prefix='kostyak-abs-', version=1, avatars=[['Костяк','💀','#caf5ff'],['Маквин','🏎','#ff7d65'],['Зуб','🦷','#f9dc85'],['Рыба','🐟','#68f7b1']];
let peer=null, link=null, role='', key='', roomUI=null, apiRef, message='', connected=false, timer=null, match=false, avatar=0, xAxis=0,yAxis=0, remoteX=0,remoteY=0,remoteAvatar=0,remoteFire=0,remoteAbility=0,remoteHP=5,remoteInv=0,remoteRevive=0,controlAt=0,sendAt=0,snap=null,vaultAt=0,inputSeq=0,prevState='',serial=0,direct=null;
const now=()=>performance.now()/1000;
const clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
const makeKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('');
const isKey=x=>typeof x==='string'&&/^[0-9a-f]{24}$/.test(x);
const idNum=n=>Number.isInteger(n)&&n>=0&&n<avatars.length;
const conn=()=>connected&&link?.open;
function node(parent,tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e}
function b(parent,text,fn){const e=node(parent,'button',text);e.type='button';e.onclick=fn;return e}
function send(m){if(conn())try{if((link.dataChannel?.bufferedAmount||0)<165000)link.send({...m,v:version})}catch{}}
function setStatus(s){message=s;if(roomUI?.isConnected){const t=roomUI.querySelector('[data-online-status]');if(t)t.textContent=s}}
function recreate(){if(roomUI?.isConnected&&apiRef?.state==='service')openRoom(apiRef,roomUI)}
function wipe(s=''){
 if(timer)clearTimeout(timer);timer=null;const old=peer;const l=link;peer=null;link=null;direct=null;connected=false;match=false;snap=null;role='';key='';controlAt=0;
 try{l?.close();old?.destroy()}catch{} if(apiRef?.state==='online-guest')apiRef.guestLeave();
 setStatus(s);recreate();
}
function disconnect(s='Связь прервалась. Можно создать новую комнату.'){wipe(s)}
function fail(e){const type=e?.type;disconnect(type==='peer-unavailable'?'Хост не найден. Проверь ссылку и попроси друга оставить игру открытой.':'Не удалось связаться с сервером комнат. Повтори попытку или проверь сеть.')}
function connect(mode,room){
 if(mode==='guest'&&!isKey(room))return setStatus('Нужна действительная ссылка или код.');
 if(!window.Peer)return setStatus('Не загрузился сетевой модуль. Обнови страницу.');
 wipe();role=mode;key=mode==='host'?makeKey():room;
 setStatus('Подключаюсь к серверу комнат…');
 const pp=peer=mode==='host'?new Peer(prefix+key,{debug:0}):new Peer({debug:0});
 timer=setTimeout(()=>{if(pp===peer&&!connected)disconnect('Подключение не ответило. Попробуй ещё раз.')},22000);
 pp.on('error',e=>{if(pp===peer)fail(e)});
 pp.on('open',()=>{
  if(pp!==peer)return;
  if(role==='host'){clearTimeout(timer);timer=null;setStatus('Комната открыта. Отправь другу ссылку.');recreate()}
  else bind(pp.connect(prefix+key,{serialization:'json',reliable:true,metadata:{v:version}}))
 });
 pp.on('connection',l=>{if(pp===peer&&role==='host'&&!link&&l.metadata?.v===version)bind(l);else l.close()});
}
function bind(l){
 link=l;
 l.on('open',()=>{
  if(l!==link)return;clearTimeout(timer);timer=null;connected=true;controlAt=0;
  if(role==='host'){setStatus('Друг подключился. Выбери совместный рейд.');recreate()}
  else{send({type:'hello',avatar});apiRef.guestEnter()}
 });
 l.on('data',m=>{if(l===link)receive(m)});
 l.on('error',()=>{if(l===link)disconnect()});
 l.on('close',()=>{if(l===link)disconnect()});
}
function receive(m){
 if(!m||m.v!==version||typeof m.type!=='string')return;
 if(role==='host'){
  const time=now();
  if(m.type==='hello'&&idNum(m.avatar)){remoteAvatar=m.avatar;return}
  if(!match)return;
  if(m.type==='input'&&time-controlAt>=.025&&Number.isFinite(m.x)&&Number.isFinite(m.y)){
   xAxis=clamp(m.x,-1,1);yAxis=clamp(m.y,-1,1);controlAt=time;if(idNum(m.avatar))remoteAvatar=m.avatar;
   if(Number.isInteger(m.seq)&&m.seq>inputSeq&&m.seq<inputSeq+1000){inputSeq=m.seq;remoteAbility=Math.max(remoteAbility,.01)}
  }
  if(m.type==='vault'&&Number.isInteger(m.n)&&m.n>=0&&m.n<3&&time-vaultAt>.28){
   vaultAt=time;window.KostyakMissions?.remoteAction('vault',m.n);
  }
 }else if(m.type==='scene'&&Array.isArray(m.p)&&Array.isArray(m.q)&&Array.isArray(m.en)&&Array.isArray(m.sh)&&m.en.length<83&&m.sh.length<123){
  snap=m;
 }else if(m.type==='result'&&typeof m.win==='boolean'){
  if(snap)snap={...snap,status:m.win?'win':'lost'};
 }
}
function url(room){const u=new URL(location.href);u.search='';u.hash='raid='+room;return u.href}
function openRoom(api,d){
 apiRef=api;roomUI=d;d.replaceChildren();
 const header=node(d,'header');const brand=node(header,'div');node(brand,'span','РАЗЛОМЫ • ОНЛАЙН','ab-eyebrow');node(brand,'h1','Братаны из мультивселенной');b(header,'Назад',api.open);
 node(d,'p','Два игрока, одна арена. Хост выбирает рейд; друг заходит по ссылке в браузере. Без регистрации и голосового чата.');
 const status=node(d,'p',message||'Создай комнату или вставь ссылку друга.');status.dataset.onlineStatus='';status.setAttribute('role','status');
 if(!peer){
  const options=node(d,'div','','ab-tabs');b(options,'Создать комнату',()=>connect('host'));
  const input=node(d,'input');input.placeholder='Ссылка или код комнаты';input.setAttribute('aria-label','Ссылка или код комнаты');input.style.width='100%';input.style.margin='9px 0';
  b(d,'Присоединиться',()=>{const raw=input.value.trim();let room=raw;try{room=new URL(raw).hash.replace(/^#raid=/,'')}catch{}connect('guest',room)});
  const fromURL=readRoom();if(fromURL)input.value=fromURL;
  const local=readLocal();
  if(local)b(options,'Подключиться в соседней вкладке',()=>localStart('guest',local));
  else b(options,'Локальная комната (2 вкладки)',()=>localStart('host'));

  const offer=directOffer();
  if(offer)b(options,'Принять прямую ссылку',()=>directStart('guest',offer));
  else b(options,'Прямая комната без сервера',()=>directStart('host'));
  const original=input.parentElement;
  const directButton=b(original,'Войти по прямой ссылке',()=>{
    try{const u=new URL(input.value.trim());const v=u.hash.replace(/^#p2p=/,'');if(chars.test(v))return directStart('guest',v)}catch{}
    setStatus('Вставь прямую ссылку целиком.');
  });directButton.style.marginLeft='6px';
 
 }
 if(direct&&!direct.local)directControls(d);
 if(role==='host'&&key&&!direct){
  const invite=node(d,'input');invite.readOnly=true;invite.value=url(key);invite.style.width='100%';invite.setAttribute('aria-label','Ссылка-приглашение');
  const row=node(d,'div','','ab-tabs');
  b(row,'Копировать ссылку',async()=>{try{await navigator.clipboard.writeText(invite.value);setStatus('Ссылка скопирована.')}catch{invite.focus();invite.select();setStatus('Скопируй выделенную ссылку.')}});
  if(conn()){b(row,'Старт: Двойной рейд',()=>api.start('coop',{time:32,hp:175,name:'ЗУБ В ДВУХ ИЗМЕРЕНИЯХ'}));b(row,'Старт: Ограбление банка',()=>api.start('bank'))}
  b(row,'Закрыть комнату',()=>wipe('Комната закрыта.'));
 }
 if(direct&&role==='host'){
  const row=node(d,'div','','ab-tabs');
  if(conn()){b(row,'Старт: Двойной рейд',()=>api.start('coop',{time:32,hp:175,name:'ЗУБ В ДВУХ ИЗМЕРЕНИЯХ'}));b(row,'Старт: Ограбление банка',()=>api.start('bank'))}
  b(row,'Закрыть комнату',()=>wipe('Комната закрыта.'));
 }
 if(peer&&role==='guest')b(d,'Выйти',()=>wipe('Ты вышел из комнаты.'));
 node(d,'p','Для установления связи используется PeerJS Cloud. Из-за сетевых ограничений некоторых провайдеров подключение может не пройти.');
}
const chars=/^[A-Za-z0-9_-]{30,14000}$/;
const pack=s=>btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function unpack(s){
 if(!chars.test(s))throw Error('bad code');
 const result=atob(s.replace(/-/g,'+').replace(/_/g,'/'));
 if(!result.startsWith('v=0\r\n')||!result.includes('m=application '))throw Error('bad description');
 return result;
}
const directOffer=()=>{const s=location.hash.replace(/^#p2p=/,'');return chars.test(s)?s:''};
function safeChannel(dc){
 const events={};let used=false;
 const signal=(n,x)=>events[n]?.(x);
 dc.onopen=()=>{if(!used){used=true;signal('open')}};
 dc.onmessage=e=>{if(typeof e.data==='string'&&e.data.length<50000)try{signal('data',JSON.parse(e.data))}catch{}};
 dc.onerror=e=>signal('error',e);dc.onclose=()=>signal('close');
 return {get open(){return dc.readyState==='open'},dataChannel:dc,on(n,fn){events[n]=fn;if(n==='open'&&dc.readyState==='open'&&!used){used=true;queueMicrotask(fn)}},
  send(m){dc.send(JSON.stringify(m))},close(){dc.close()}};
}
function gather(pc){
 return new Promise(resolve=>{
  const done=()=>{clearTimeout(id);pc.removeEventListener('icegatheringstatechange',fn);resolve()};
  const fn=()=>{if(pc.iceGatheringState==='complete')done()};
  const id=setTimeout(done,6500);
  pc.addEventListener('icegatheringstatechange',fn);fn();
 });
}
async function directStart(mode,code){
 wipe();role=mode;const d=direct={mode,out:'',wait:true};
 if(!window.RTCPeerConnection){wipe('Этот браузер не поддерживает прямое соединение.');return}
 const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}]});
 peer={destroy:()=>pc.close()};
 pc.onconnectionstatechange=()=>{if(d===direct&&pc.connectionState==='failed')disconnect('Прямая связь не прошла. Попробуйте одну сеть или обычную комнату.')};
 setStatus('Готовлю код прямого соединения…');recreate();
 try{
  if(mode==='host'){
   bind(safeChannel(pc.createDataChannel('kostyak-reality-v1',{ordered:true})));
   await pc.setLocalDescription(await pc.createOffer());
  }else{
   pc.ondatachannel=e=>{if(d===direct&&!link&&e.channel.label==='kostyak-reality-v1')bind(safeChannel(e.channel));else e.channel.close()};
   await pc.setRemoteDescription({type:'offer',sdp:unpack(code)});
   await pc.setLocalDescription(await pc.createAnswer());
  }
  await gather(pc);if(d!==direct)return;
  const codeOut=pack(pc.localDescription.sdp);
  if(mode==='host'){const u=new URL(location.href);u.search='';u.hash='p2p='+codeOut;d.out=u.href}
  else d.out=codeOut;
  d.wait=false;d.answer=async x=>{
   try{await pc.setRemoteDescription({type:'answer',sdp:unpack(x.trim())});setStatus('Соединяю игроков…');
    if(!connected)timer=setTimeout(()=>{if(d===direct&&!connected)disconnect('Прямое соединение не ответило.')},18000);
   }catch{setStatus('Это не код ответа. Попроси друга скопировать новый.')}
  };
  setStatus(mode==='host'?'Отправь другу прямую ссылку, затем вставь его код ответа.':'Скопируй ответ и отправь его хосту. Оставь вкладку открытой.');recreate();
 }catch{if(d===direct)disconnect('Не удалось создать прямое соединение. Проверь код или попробуй ещё раз.')}
}
function directControls(d){
 const d0=direct;if(!d0)return;
 if(d0.out){
  const out=node(d,'textarea');out.value=d0.out;out.readOnly=true;out.rows=2;out.style.width='100%';out.setAttribute('aria-label',d0.mode==='host'?'Прямая ссылка':'Код ответа');
  b(d,d0.mode==='host'?'Скопировать прямую ссылку':'Скопировать ответ',async()=>{try{await navigator.clipboard.writeText(out.value);setStatus('Скопировано.')}catch{out.focus();out.select()}});
  if(d0.mode==='host'&&!conn()){
   const resp=node(d,'textarea');resp.placeholder='Код ответа от друга';resp.setAttribute('aria-label','Код ответа от друга');resp.rows=2;resp.style.cssText='display:block;width:100%;margin:8px 0';
   b(d,'Подключить друга',()=>d0.answer(resp.value));
  }
 }
}
const readLocal=()=>{const id=location.hash.replace(/^#local=/,'');return isKey(id)?id:''};
function localStart(mode,room){
 if(typeof BroadcastChannel!=='function'){setStatus('Браузер не поддерживает связь между вкладками.');return}
 wipe();role=mode;key=mode==='host'?makeKey():room;const bc=new BroadcastChannel('kostyak-local-'+key);
 peer={destroy:()=>bc.close()};const token=makeKey(),d=direct={mode,local:true};
 let other=null, channelOpen=false;const events={};
 function post(data){bc.postMessage({from:token,...data})}
 const wrapped={
   get open(){return channelOpen}, on(n,fn){events[n]=fn},
   send(m){post({t:'data',to:other,m})},
   close(){if(channelOpen){channelOpen=false;post({t:'close',to:other})}bc.close()}
 };
 function open(target){other=target;channelOpen=true;bind(wrapped);events.open?.()}
 bc.onmessage=e=>{
  const z=e.data;if(!z||!isKey(z.from)||z.from===token)return;
  if(role==='host'&&!other&&z.t==='join'){open(z.from);post({t:'ok',to:other});return}
  if(role==='guest'&&!other&&z.to===token&&z.t==='ok'){open(z.from);return}
  if(z.from!==other||z.to!==token)return;
  if(z.t==='data')events.data?.(z.m);
  if(z.t==='close')events.close?.();
 };
 if(mode==='host'){
   const u=new URL(location.href);u.search='';u.hash='local='+key;
   setStatus('Локальная комната. Эта ссылка работает только в соседней вкладке этого браузера.');recreate();
   if(roomUI?.isConnected){
    const field=node(roomUI,'input');field.readOnly=true;field.value=u.href;field.style.width='100%';field.setAttribute('aria-label','Ссылка-приглашение в соседнюю вкладку');
    const a=node(roomUI,'a','Открыть соседнюю вкладку');a.href=u.href;a.target='_blank';a.rel='noopener';
   }
 }else{
   setStatus('Ищу хост в соседней вкладке…');post({t:'join'});
   timer=setTimeout(()=>{if(d===direct&&!connected)disconnect('Хост не найден. Открой эту ссылку во второй вкладке того же браузера.')},9000);
 }
}
const readRoom=()=>{const id=location.hash.replace(/^#raid=/,'');return isKey(id)?id:''};
function startup(api,dt){if(api.state==='menu'&&!apiRef){apiRef=api;const room=readRoom()||directOffer()||readLocal();if(room){
  setTimeout(()=>{if(api.state==='menu'){api.open();openRoom(api,document.getElementById('absolute-book'))}},50)
 }}}
function chooseTarget(api){let target,d=Infinity;for(const e of api.foes)if(e.hp>0){const n=Math.hypot(e.x-remoteX,e.y-remoteY);if(n<d){d=n;target=e}}return target}
function start(api){
 match=role==='host'&&conn()&&['coop','bank'].includes(api.tag);
 if(!match)return;
 serial++;remoteX=api.W*.55;remoteY=api.H*.52;remoteHP=5;remoteInv=1;remoteRevive=0;remoteFire=0;remoteAbility=0;xAxis=yAxis=0;controlAt=0;sendAt=0;inputSeq=0;prevState='';
}
function step(api,dt){
 if(!match||!conn())return;
 remoteFire-=dt;remoteInv-=dt;
 const {W,H,p}=api;
 if(now()-controlAt>.8)xAxis=yAxis=0;
 if(remoteHP<=0){remoteRevive+=dt;if(remoteRevive>=4){remoteHP=3;remoteInv=2;remoteRevive=0;remoteX=p.x;remoteY=p.y}}
 if(remoteHP<=0)return;
 const n=Math.max(1,Math.hypot(xAxis,yAxis)), speed=[180,245,145,205][remoteAvatar];
 remoteX=clamp(remoteX+xAxis/n*dt*speed,18,W-18);remoteY=clamp(remoteY+yAxis/n*dt*speed,63,H-24);
 if(remoteAbility>0){
  if(remoteAbility<=.012){
   for(const e of api.foes)if(Math.hypot(e.x-remoteX,e.y-remoteY)<104)api.hurt(e,remoteAvatar===1?15:7);
   api.burst(remoteX,remoteY,avatars[remoteAvatar][2],15);remoteInv=Math.max(remoteInv,.75);remoteAbility=1.9;
  }else remoteAbility-=dt;
  if(remoteAbility<=.012)remoteAbility=0;
 }
 const target=chooseTarget(api);
 if(remoteFire<=0&&target){
  remoteFire=[.24,.33,.38,.18][remoteAvatar];const a=Math.atan2(target.y-remoteY,target.x-remoteX);
  api.shots.push({x:remoteX,y:remoteY,vx:Math.cos(a)*433,vy:Math.sin(a)*433,life:1.6,power:[1.6,2.2,2.8,1.05][remoteAvatar],echo:false,guest:true});
 }
 if(remoteInv<=0&&(api.foes.some(e=>e.hp>0&&Math.hypot(e.x-remoteX,e.y-remoteY)<e.r+10)||
   api.shots.some(s=>{if(s.bad&&s.life>0&&Math.hypot(s.x-remoteX,s.y-remoteY)<12){s.life=0;return true}return false}))){
  remoteHP--;remoteInv=1.1;api.burst(remoteX,remoteY,'#e8a4fc',11);
 }
}
const norm=(x,den)=>Math.trunc(clamp(x/den,-.25,1.25)*1000);
function hostFrame(api){
 if(!match||!conn()||!api.p||!['play','choose','pause','won','dead'].includes(api.state))return;
 const tm=now(),st=api.state;if(tm<sendAt&&st===prevState)return;sendAt=tm+.072;prevState=st;
 const {W,H,p}=api,N=(x)=>norm(x,W),M=(y)=>norm(y,H);
 send({type:'scene',serial,mode:api.tag,status:st==='won'?'win':st==='dead'?'lost':st,
  p:[N(p.x),M(p.y),p.hp],q:[N(remoteX),M(remoteY),remoteHP,remoteAvatar,remoteAbility],age:Math.floor(api.age),
  en:api.foes.filter(e=>e.hp>0).slice(0,80).map(e=>[N(e.x),M(e.y),Math.min(100,Math.trunc(e.r)),e===api.boss?2:e.id==='eye'?1:0,Math.round(e.hp/e.maxHp*100)]),
  sh:api.shots.filter(s=>s.life>0).slice(-120).map(s=>[N(s.x),M(s.y),s.bad?1:s.guest?2:0]),vault:window.KostyakMissions?.vaultStatus()||null});
}
function drawRemote(api){
 if(!match||!conn())return;
 const a=avatars[remoteAvatar];api.ring(remoteX,remoteY,remoteHP?22:14,a[2],2);
 api.label(remoteHP?a[1]:'✚',remoteX,remoteY,22,a[2]);api.label(remoteHP?'ДРУГ '+remoteHP+'/5':'ВОЗВРАТ '+Math.ceil(4-remoteRevive),remoteX,remoteY-30,10,a[2]);
}
function netInput(api,dt){
 if(!conn())return;
 const tm=now();if(tm<sendAt)return;sendAt=tm+.052;
 const {keys,stick}=api;
 const x=stick?stick.dx/30:+!!(keys.KeyD||keys.ArrowRight)-+!!(keys.KeyA||keys.ArrowLeft);
 const y=stick?stick.dy/30:+!!(keys.KeyS||keys.ArrowDown)-+!!(keys.KeyW||keys.ArrowUp);
 send({type:'input',x,y,avatar,seq:inputSeq});
}
function cast(){if(conn()){inputSeq++;sendAt=0}}
function guestKey(api,code){
 if(code==='Escape'){wipe('Ты вышел из комнаты.');return}
 if(code==='Space'||code==='KeyX')cast();
 if(/^Digit[1-3]$/.test(code))send({type:'vault',n:Number(code.slice(-1))-1});
}
function guestDraw(api,dt){
 netInput(api,dt);
 const {W,H,X,Y}=api;
 api.box(0,0,W,H,'#1c102c');for(let i=0;i<W;i+=38)for(let j=0;j<H;j+=38)if((i+j)%76===0)api.box(i,j,37,37,'#302044');
 for(const r of [63,120,176])api.ring(X,Y,r,'#583961',1);
 api.label('СОВМЕСТНЫЙ РЕЙД',X,22,14,'#afecff');
 api.btn(W-31,23,51,35,'ВЫХОД',()=>wipe('Ты вышел из комнаты.'),false,10);
 if(!snap){
  api.label('ЖДЁМ, ПОКА ХОСТ НАЧНЁТ',X,Y-40,Math.min(W/22,16),'#f4d0ff');
  avatars.forEach((a,i)=>api.btn(X+((i%2)*2-1)*70,Y+30+Math.floor(i/2)*48,131,42,a[1]+' '+a[0],()=>{avatar=i;send({type:'hello',avatar})},avatar===i,12));
  return;
 }
 const u=n=>Number.isFinite(n)?n*W/1000:-100,v=n=>Number.isFinite(n)?n*H/1000:-100;
 for(const e of snap.en){if(!Array.isArray(e))continue;const [x,y,r,k,hp]=e;
  api.label(k===2?'🦷':k===1?'👁':'💀',u(x),v(y),clamp(Number(r)||8,8,32),k===2?'#ffe3a0':'#ffa0cf');if(k===2&&Number.isFinite(hp))api.box(X-82,52,164*clamp(hp,0,100)/100,7,'#ff769d');
 }
 for(const s of snap.sh)if(Array.isArray(s))api.dot(u(s[0]),v(s[1]),s[2]===1?4:3,s[2]===1?'#ff5484':s[2]===2?'#74ffed':'#fff999');
 api.label('💀',u(snap.p[0]),v(snap.p[1]),22,'#fff4cd');api.label('ХОСТ',u(snap.p[0]),v(snap.p[1])-25,9,'#fff4cd');
 const a=avatars[idNum(snap.q[3])?snap.q[3]:0];api.ring(u(snap.q[0]),v(snap.q[1]),22,a[2]);api.label(snap.q[2]>0?a[1]:'✚',u(snap.q[0]),v(snap.q[1]),23,a[2]);
 api.label('♥ '+snap.q[2]+'/5',48,26,12,a[2]);api.label('ХОСТ ♥ '+snap.p[2]+'/5',X,44,11,'#fff4cd');
 if(snap.status!=='play')api.label(({win:'ПОБЕДА! ХОСТ МОЖЕТ НАЧАТЬ НОВЫЙ РЕЙД',lost:'ПОРАЖЕНИЕ • ЖДЁМ ХОСТА',pause:'ХОСТ НА ПАУЗЕ',choose:'ХОСТ ВЫБИРАЕТ МУТАЦИЮ'})[snap.status]||'ЖДЁМ ХОСТА',X,Y-48,Math.min(14,W/34),'#fff4a9');
 if(snap.vault&&!snap.vault.cleared&&[0,1,2].includes(snap.vault.code)){
  const sh=['◆','●','▲'];api.label('ЗАМОК '+Math.min(4,snap.vault.phase+1)+'/4: '+sh[snap.vault.code],X,H-97,14,'#f5e0ff');
  sh.forEach((s,i)=>api.btn(X+(i-1)*66,H-66,61,40,(i+1)+' • '+s,()=>send({type:'vault',n:i}),true,13));
 }
 api.btn(W-68,H-29,114,39,snap.q[4]>0?'ИМПУЛЬС • '+Number(snap.q[4]).toFixed(1):'X • ИМПУЛЬС',cast,true,11);
 if(api.stick){const q=api.stick;api.ring(q.x,q.y,30,'#e7b7ff');api.dot(q.x+q.dx,q.y+q.dy,7,'#e7b7ff')}
}
AB.register({id:'online',title:'Онлайн',entries:[{id:'online',name:'Братаны из мультивселенной',desc:'Пригласи друга по ссылке. Во втором слоте играй за Костяка, Маквина, Зуб или Рыбу. Ограбление банка открывает пульт взлома для напарника.',action:openRoom}],hooks:{
 start,step,arenaBack:drawRemote,frame(api,dt){startup(api,dt);hostFrame(api)},guestFrame:guestDraw,guestKey,end(api,win){if(match)send({type:'result',win})}
}});
window.KostyakOnline=Object.freeze({isConnected:()=>Boolean(conn())});
})();
