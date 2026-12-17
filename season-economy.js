/* Абсолютное безумие • Костяной совет.
   All assets & game currency stay on this device. No background timers, requests or payments. */
(() => {
'use strict';
const mint='#71f3cf', sand='#ffcf65', rose='#ff709e', ice='#83ccff', milk='#fff1da', ink='#160e27';
const regions=[
 ['Двор костей','Барон Хрящ',24,'#254943','#0b302e'],
 ['Мёртвое метро','Герцог Турникет',36,'#3b3164','#1c1441'],
 ['Соляные дюны','Султан Фосфат',48,'#693741','#351d30'],
 ['Клуб 206','Граф Винил',60,'#46236a','#210f36']
];
const ministers=[
 ['Казначей Таз','+1 монета с каждого района'],
 ['Маршал Локоть','Стрелки перезаряжаются на 30% быстрее'],
 ['Лекарь Висок','Лечит 1 сердце с 15-й секунды боя']
];
const stations=[
 ['Турель','✥',14,ice,'Бьёт ближайшего врага в радиусе 150.'],
 ['Дискотека','♫',18,rose,'В круге рейв Q заряжается вдвое быстрее.'],
 ['Гараж №95','95',20,sand,'В круге таран E заряжается вдвое быстрее.'],
 ['Костяной трон','♛',24,mint,'Стой в круге 4 с для лечения. До 2 сердец за бой.']
];
const commodities=[
 ['Молоко',5,'Возвращает 1 сердце, когда остаётся 3 или меньше'],
 ['Кости',7,'Дополнительный стрелок'],
 ['Патроны',8,'Каждый пятый выстрел вдвое сильнее']
];
const outcomes=[
 ['Мутация: ребро','+1 молочный спутник',mint],
 ['Легенда: нимб','Каждая третья пуля наносит тройной урон',sand],
 ['Проклятие: кисель','Стартовая пауза между выстрелами +25%',rose]
];
const seq=[0,2,0,1,0,2,0,1];
const tabs=['Заводы','База','Корона','Биржа','Рулетка','Суд'];
const events=['Биржа открыта','Молочный дефицит','Склад забит костями','Спрос на патроны','Перемирие','Фестиваль кальция'];
const swings=[[0,0,0],[4,-2,-2],[-2,-3,4],[1,2,4],[-2,2,-4],[3,3,-2]];
const clamp=(n,m,M)=>Math.min(M,Math.max(m,n));
const int=(n,max,min=0)=>Number.isSafeInteger(n)?clamp(n,min,max):min;
const own=d=>d.owned.filter(Boolean).length;
function data(a){
 const d=a.data('economy');
 d.factory=int(d.factory,3); d.guards=int(d.guards,2);
 d.minister=int(d.minister,2); d.treasury=int(d.treasury,200);
 d.wheel=int(d.wheel,7,-1); d.cleared=d.cleared===true;
 d.owned=regions.map((_,i)=>d.owned?.[i]===true);
 d.stock=commodities.map((_,i)=>int(d.stock?.[i],9));
 d.pack=int(d.pack,2,-1); if(!d.stock[d.pack])d.pack=-1;
 d.news=int(d.news,events.length-1); d.last=int(d.last,events.length-1);
 const used=new Set();
 d.plan=stations.map((_,i)=>{
   const pos=int(d.plan?.[i],8,-1);
   if(pos<0||used.has(pos))return -1;
   used.add(pos);return pos;
 });
 return d;
}
const price=(d,i,last=false)=>commodities[i][1]+swings[last?d.last:d.news][i];
function transact(a,d,cost,fn){
 if(!Number.isSafeInteger(cost)||a.profile.coins<cost)return false;
 const before=JSON.stringify(d), coins=a.profile.coins;
 a.profile.coins-=cost;
 try{
   fn();
   if(a.save()!==false)return true;
 }catch{}
 a.profile.coins=coins;Object.assign(d,JSON.parse(before));
 // A quota error can fail only one of the two profile writes.
 try{a.save()}catch{}
 return false;
}
const css=`
#kc,#kc *{box-sizing:border-box}
#kc{max-width:650px;min-width:0;margin:auto;text-align:left;color:#fff1da;font:600 14px/1.42 system-ui,sans-serif;--edge:#503d6c;--wash:#241835;--mint:#71f3cf;--sand:#ffcf65}
#kc p,#kc strong,#kc small,#kc h3{margin:0;text-wrap:pretty}
#kc h3{font:900 18px/1.18 monospace;color:var(--sand);letter-spacing:.015em}
#kc small{font:600 12px/1.35 system-ui;display:block;color:#d9c6ef}
#kc .strip,#kc .line,#kc .actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
#kc .strip{justify-content:space-between;padding-bottom:8px}
#kc .strip b{color:var(--mint);font:bold 14px monospace}
#kc .line{justify-content:space-between;border-top:1px solid var(--edge);padding:10px 0}
#kc .copy{flex:1 1 155px;min-width:0}
#kc .actions{justify-content:flex-end}
#kc button{box-sizing:border-box;margin:0;display:block;width:auto;min-width:0;min-height:44px;padding:8px 11px;touch-action:manipulation;border:1px solid #694e89;border-radius:10px;background:#372250;color:#fff1da;text-decoration:none;font:750 13px/1.2 system-ui;cursor:pointer;letter-spacing:0;text-align:center;overflow-wrap:break-word}
#kc button.hot{background:#71f3cf;color:#18112a;border-color:#a1ffe5}
#kc button:disabled{opacity:.6;cursor:default}
#kc button[aria-pressed=true]{background:#ffcf65;border-color:#ffe1a0;color:#21102e;opacity:1}
#kc button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#kc .tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-bottom:8px}
#kc .tabs button{padding:5px}
#kc .lead{padding:12px;background:linear-gradient(115deg,#31204c,#1b142e);border:1px solid var(--edge);border-radius:11px;margin-bottom:8px;overflow:hidden}
#kc .lead p{margin:6px 0 0}
#kc .note{font:700 13px/1.35 system-ui;color:var(--mint);padding:4px 0 9px}
#kc .note:empty{display:none}
#kc .plan{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;max-width:290px;margin:10px auto 5px}
#kc .plan button{padding:4px;background:#150e26;border:1px dashed #674884;font:900 17px monospace}
#kc .plan button[aria-pressed=true]{outline:2px solid var(--mint)}
#kc .plan button span{display:block;font:600 11px system-ui}
#kc .wheel{position:relative;width:110px;height:110px;margin:12px auto;border-radius:50%;border:5px solid #10091f;box-shadow:0 0 0 2px #ffcf65;background:repeating-conic-gradient(from -22.5deg,#71f3cf 0deg 45deg,#ff709e 45deg 90deg,#71f3cf 90deg 135deg,#ffcf65 135deg 180deg)}
#kc .wheel:before{position:absolute;inset:22%;display:grid;place-items:center;background:#1b102f;border-radius:50%;content:"☠";font-size:30px}
#kc .wheel:after{position:absolute;content:"";inset:0;border-radius:50%;background:repeating-conic-gradient(from -22.5deg,#170b29 0deg 2deg,transparent 2deg 45deg)}
#kc .pin{position:relative;height:1px;text-align:center;z-index:1;top:5px;line-height:1;color:#fff;text-shadow:0 2px 2px #090718;font-size:21px}
#kc .sky{display:block;width:100%;height:auto;max-height:85px}
#kc .meter{height:8px;overflow:hidden;border-radius:5px;margin:10px 0 5px;background:#130c24}
#kc .meter i{display:block;height:100%;background:linear-gradient(90deg,#ff709e,#ffcf65)}
@media(min-width:620px){#kc .tabs{grid-template-columns:repeat(6,minmax(0,1fr))}}
@media(max-width:420px){#kc .copy{flex-basis:120px}#kc button{padding:7px}#kc .actions{gap:5px}#kc .strip b{font-size:12px}}
`;
// A tiny illustrated borough: completed districts light their own windows.
function skyline(d,court=false){
 let blocks='';
 for(let i=0;i<8;i++){
   const x=i*41,h=[35,27,44,22,38,31,45,29][i],y=68-h,col=d.owned[Math.floor(i/2)]?mint:'#b075cb';
   blocks+='<rect x="'+x+'" y="'+y+'" width="34" height="'+h+'" fill="#170d26"/><rect x="'+x+'" y="'+y+'" width="34" height="2" fill="'+col+'"/>';
   for(let j=0;j<3;j++)blocks+='<rect x="'+(x+5+j*9)+'" y="'+(y+6)+'" width="5" height="6" fill="'+(j===1&&i%3?'#59446b':col)+'"/>';
 }
 return '<svg class="sky" viewBox="0 0 322 70" aria-hidden="true" shape-rendering="crispEdges"><circle cx="161" cy="35" r="32" fill="#ff826a"/><path d="M125 22h72M125 28h72M125 38h72" stroke="#382049" stroke-width="3"/>'+blocks+
 (court?'<path fill="#482339" d="M104 70V50h20V40h74V50h20V70"/><path fill="#fff1da" d="M139 5h44v7h8v23h-10v10h-40V35h-10V12h8z"/><path fill="#160e27" d="M139 16h17v11h-17zM166 16h17v11h-17zM158 25h6v7h-6zM149 38h5v8h-5zM168 38h5v8h-5z"/><path fill="#ffcf65" d="M124 50h74v4h-74zM89 22h25v11H89zM99 32h5v23h-5z"/>':
 '<path d="M140 25h6v6h6v-6h6v-7h6v7h6v6h6v-6h6v24h-42z" fill="#ffcf65" stroke="#190d2d" stroke-width="3"/><path d="M131 54h60v14h-60z" fill="#1a132e"/>')+
 '<rect x="0" y="66" width="322" height="4" fill="#604777"/></svg>';
}
function council(a,dialog,tab=0){
 const d=data(a),p=a.profile;
 let chosen=4, anim=false;
 const add=(parent,tag,text='',cls='')=>{
   const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n
 };
 const btn=(parent,text,fn,disabled=false,cls='')=>{
   const b=add(parent,'button',text,cls);b.type='button';b.disabled=disabled;
   b.onclick=()=>{if(b.isConnected&&!b.disabled)fn()};return b
 };
 const paint=(msg='',scroll=false)=>{
   const top=dialog.scrollTop;
   dialog.replaceChildren();
   const root=add(dialog,'section');root.id='kc';
   add(root,'style',css);
   const nav=add(root,'div','','strip');
   btn(nav,'‹ Разломы',()=>{a.open();dialog.scrollTop=0});
   add(nav,'b','◉ '+p.coins+' мон.  /  '+p.kills+' ☠');
   btn(nav,'✕',()=>dialog.close()).ariaLabel='Закрыть совет';
   const row=add(root,'nav','','tabs');row.ariaLabel='Костяной совет';
   tabs.forEach((name,i)=>{
     const b=btn(row,name,()=>{tab=i;paint('',true)});
     b.setAttribute('aria-pressed',String(tab===i));
   });
   const notice=add(root,'div',msg,'note');notice.setAttribute('role','status');
   const lead=add(root,'div','','lead');
   const leadText=(title,desc)=>{add(lead,'h3',title);add(lead,'p',desc)};
   const line=(title,desc,tint)=>{
     const el=add(root,'div','','line'),copy=add(el,'div','','copy');
     const name=add(copy,'strong',title);if(tint)name.style.color=tint;
     if(desc)add(copy,'small',desc);
     return add(el,'div','','actions')
   };
   function apply(cost,fn,note,after){
     if(!transact(a,d,cost,fn)){paint('Не удалось сохранить. Баланс не менялся.');return false}
     after?.();paint(note);return true
   }
   if(tab===0){
     leadText('Костяк • миллиардер','Стрелки идут за тобой и ведут огонь. Каждый завод печатает бойца в начале боя и ещё одного через 12 с.');
     lead.insertAdjacentHTML('beforeend',skyline(d));
     const f=[24,42,60][d.factory],g=[12,24][d.guards];
     const row1=line('Заводы: '+d.factory+'/3',d.factory?'Бойцов от заводов: до '+2*d.factory+'.':'Первый завод даёт двух бойцов.',mint);
     btn(row1,f?'Построить · '+f:'Готово',()=>apply(f,()=>d.factory++,'Завод запущен.'),!f||p.coins<f,'hot');
     const row2=line('Гвардия: '+d.guards+'/2','Постоянные стрелки с первой секунды.',sand);
     btn(row2,g?'Нанять · '+g:'Отряд в сборе',()=>apply(g,()=>d.guards++,'Новобранец в строю.'),!g||p.coins<g);
     add(root,'small','Монеты дают за бои и кассеты в городе. Во вкладке «Корона» можно взять район силой и получать налоги.');
   }else if(tab===1){
     leadText('План базы','Сначала выбери клетку на арене, затем построй или перенеси объект. Перестановка бесплатна.');
     const grid=add(lead,'div','','plan');
     for(let i=0;i<9;i++){
       const k=d.plan.indexOf(i),o=stations[k];
       const b=btn(grid,o?o[1]:'＋',()=>{chosen=i;paint()});
       b.setAttribute('aria-pressed',String(chosen===i));b.ariaLabel='Клетка '+(i+1)+': '+(o?o[0]:'пусто');
       if(o){b.style.color=o[3];add(b,'span',o[0])}
     }
     stations.forEach(([name,s,cost,col,desc],i)=>{
       const had=d.plan[i]>=0,same=d.plan[i]===chosen,other=d.plan.indexOf(chosen);
       const move=other>=0&&had?'Поменять':'Перенести';
       btn(line(name,desc,col),same?'Здесь':had?move:other>=0?'Занято':'Поставить · '+cost,()=>{
         apply(had?0:cost,()=>{
           if(other>=0)d.plan[other]=d.plan[i];
           d.plan[i]=chosen;
         },name+' • клетка '+(chosen+1));
       },same||(!had&&(other>=0||p.coins<cost)));
     });
   }else if(tab===2){
     const nr=own(d),tax=nr*(d.minister===0?3:2);
     leadText(nr===4?'Король мёртвых':'Районы под короной: '+nr+'/4','Покупай районы или побеждай соседей на арене. За бой с 12+ убийствами в казну идёт '+tax+' мон. Предел: 200.');
     lead.insertAdjacentHTML('beforeend',skyline(d));
     const count=d.treasury;
     btn(line('Казна: '+count+' мон.','Налог можно забрать в любой момент.',sand),'Собрать',()=>apply(0,()=>{p.coins+=count;d.treasury=0},'Собрано: '+count+' мон.'),!count,'hot');
     regions.forEach(([name,boss,cost,col,floor],i)=>{
       const r=line(name,d.owned[i]?'Под твоим знаменем':'Соперник: '+boss,d.owned[i]?mint:milk);
       if(d.owned[i]){add(r,'strong','♛').style.color=sand;return}
       btn(r,'Купить · '+cost,()=>apply(cost,()=>d.owned[i]=true,'Герб на воротах: '+name+'.'),p.coins<cost);
       btn(r,'Война',()=>a.start('war'+i,{name:boss.toUpperCase(),label:'ОСАДА • '+name.toUpperCase(),time:16+4*i,hp:86+30*i,spawn:1-i*.06,pattern:i%3,col,floor}));
     });
     add(root,'h3','Кабинет министров');
     ministers.forEach(([name,desc],i)=>{
       const active=d.minister===i;
       btn(line(name,desc),active?'У власти':'Назначить',()=>apply(0,()=>d.minister=i,'Назначен: '+name+'.'),active).setAttribute('aria-pressed',String(active));
     });
   }else if(tab===3){
     leadText('Биржа костей • '+events[d.news],'После 12 убийств или победы сводка боя меняет цены. Продажа дешевле покупки на 1 мон. Лимит: 9 каждого товара.');
     add(lead,'small','В бой можно взять 1 единицу со склада. Она потратится при старте следующего одиночного боя.');
     commodities.forEach(([name,,desc],i)=>{
       const ask=price(d,i),bid=ask-1,was=price(d,i,true),delta=ask-was,n=d.stock[i],packed=d.pack===i;
       const act=line(name+' × '+n+'  '+(delta>0?'▲ +'+delta:delta<0?'▼ '+delta:'−'),desc,delta<0?rose:mint);
       btn(act,'Купить '+ask,()=>apply(ask,()=>d.stock[i]++,'На складе: '+name.toLowerCase()+'.'),p.coins<ask||n>=9);
       btn(act,'Продать '+bid,()=>apply(0,()=>{p.coins+=bid;d.stock[i]--;if(packed&&n===1)d.pack=-1},'Сделка: +'+bid+' мон.'),!n);
       btn(act,packed?'Снять':'В бой',()=>apply(0,()=>d.pack=packed?-1:i,packed?'Рюкзак пуст.':'В рюкзаке: '+name.toLowerCase()+'.'),!n).setAttribute('aria-pressed',String(packed));
     });
   }else if(tab===4){
     leadText('Казино Сатаны','Один оборот за 5 монет. Эффект на следующий одиночный бой. Повтор до боя недоступен.');
     const ready=d.wheel>=0;
     add(lead,'div','▼','pin');
     const wheel=add(lead,'div','','wheel');wheel.ariaHidden='true';
     if(ready)wheel.style.transform='rotate('+(-45*d.wheel)+'deg)';
     if(ready&&anim&&wheel.animate&&!a.reduceMotion){
       wheel.animate([{transform:'rotate(0deg)'},{transform:'rotate('+(1080-45*d.wheel)+'deg)'}],{duration:920,easing:'ease-out'});
     }
     anim=false;
     const r=line(ready?outcomes[seq[d.wheel]][0]:'Восемь равных секторов',ready?outcomes[seq[d.wheel]][1]:'Все шансы указаны ниже.',ready?outcomes[seq[d.wheel]][2]:milk);
     btn(r,ready?'В очереди':'Крутить · 5',()=>apply(5,()=>d.wheel=Math.floor(Math.random()*8),'',()=>anim=true),ready||p.coins<5,'hot');
     outcomes.forEach(([name,desc,col],i)=>add(line(name,desc,col),'b',i===0?'50%':'25%'));
     add(root,'small','Только заработанные в игре монеты. Нет денежных ставок, покупок за деньги, передачи и вывода.');
   }else if(tab===5){
     const ready=p.kills>=1000;
     leadText('Суд над Костяком',d.cleared?'Оправдан! Дело закрыто. Реванш без повторного гонорара.':ready?'«Тысячу потерпевших в этот зал не втиснуть. Вызываю на дуэль!»':'Повестка придёт после 1 000 поверженных монстров за все бои.');
     lead.insertAdjacentHTML('beforeend',skyline(d,true));
     add(add(lead,'div','','meter'),'i').style.width=clamp(p.kills/10,0,100)+'%';
     add(lead,'small',p.kills+' / 1 000 • Побеждённые монстры');
     const r=line('Прокурор Позвонков','Выйди из красной печати до удара молотка. Первая победа: +5 осколков.',sand);
     btn(r,ready?'К барьеру':'Ещё '+(1000-p.kills),()=>a.start('trial',{time:20,hp:175,name:'ПРОКУРОР ПОЗВОНКОВ',label:'СУД НАД КОСТЯКОМ',spawn:.96,pattern:1,col:'#57263d',floor:'#25142c'}),!ready,'hot');
   }
   dialog.scrollTop=scroll?0:top;
 };
 paint('',true)
}
// Combat objects never leak into the save. The city advances on settled battles only.
let run=null;
function start(a){
 run=null;
 if(a.tag==='coop'||(a.tag==='bank'&&a.online))return;
 const d=data(a),pack=d.pack,wheel=d.wheel;
 const r=run={court:a.tag==='trial',war:/^war[0-3]$/.test(a.tag)?Number(a.tag[3]):-1,
   minister:d.minister,factory:d.factory,guards:d.guards,reinforced:false,healed:false,
   pack:-1,bonus:-1,triggers:0,army:[],plots:d.plan.map((pos,i)=>({i,pos,cd:1,charge:0,uses:2})).filter(b=>b.pos>=0),
   stamp:null,stampIn:1,previous:a.profile.kills};
 if(pack>=0||wheel>=0){
   const ok=transact(a,d,0,()=>{if(pack>=0)d.stock[pack]--;d.pack=-1;d.wheel=-1});
   if(ok){
     r.pack=pack;r.bonus=seq[wheel]??-1;
     if(r.bonus===0)a.p.orbit++;
     else if(r.bonus===2)a.p.rate*=1.25;
     a.toast([outcomes[r.bonus]?.[0],commodities[pack]?.[0]].filter(Boolean).join(' • '));
   }else a.toast('Склад недоступен • вещи не потрачены');
 }
 for(let i=0;i<r.guards+r.factory+Number(r.pack===1);i++)recruit(a,r);
}
function recruit(a,r){
 r.army.push({x:a.p.x,y:a.p.y,cd:.45+r.army.length*.18,flash:0,dir:1});
}
function shoot(a,o,speed,damage,range,period,dt){
 o.cd-=dt;if(o.cd>0)return;
 o.cd=.14;
 let target,best=range;
 for(const f of a.foes)if(f.hp>0){
   const dist=Math.hypot(f.x-o.x,f.y-o.y);
   if(dist<best+f.r){target=f;best=dist-f.r}
 }
 if(!target||a.shots.length>=220)return;
 const ang=Math.atan2(target.y-o.y,target.x-o.x);o.dir=target.x>=o.x?1:-1;
 o.flash=.10;o.cd=period;
 a.shots.push({x:o.x,y:o.y,vx:speed*Math.cos(ang),vy:speed*Math.sin(ang),life:1.7,power:damage});
}
function step(a,dt){
 const r=run;if(!r)return;
 const p=a.p;
 if(!r.reinforced&&r.factory&&a.age>=12){
   r.reinforced=true;
   for(let j=0;j<r.factory;j++)recruit(a,r);
   a.burst(p.x,p.y,mint,8);
 }
 if(r.pack===0&&p.hp>0&&p.hp<=3){
   p.hp++;r.pack=-1;a.burst(p.x,p.y,ice,8);
 }
 if(r.minister===2&&!r.healed&&a.age>=15&&p.hp>0&&p.hp<5){
   p.hp++;r.healed=true;a.burst(p.x,p.y,mint,8);
 }
 for(let j=0;j<r.army.length;j++){
   const g=r.army[j],ang=(a.reduceMotion?0:a.age*.67)+Math.PI*2*j/r.army.length,dist=37+j%2*10;
   const x=clamp(p.x+dist*Math.cos(ang),10,a.W-10),y=clamp(p.y+dist*Math.sin(ang),52,a.H-20);
   g.x+=(x-g.x)*Math.min(1,9*dt);g.y+=(y-g.y)*Math.min(1,9*dt);
   g.flash-=dt;shoot(a,g,295,.76,275,r.minister===1?1.38:1.97,dt);
 }
 for(const b of r.plots){
   b.x=a.W*(.18+b.pos%3*.32);b.y=108+(a.H-224)*Math.floor(b.pos/3)*.5;
   b.near=Math.hypot(p.x-b.x,p.y-b.y)<=60;
   if(!b.i)shoot(a,b,330,1.5,150,1.2,dt);
   else if(b.i===1&&b.near)a.recharge=Math.max(0,a.recharge-dt);
   else if(b.i===2&&b.near)a.cool=Math.max(0,a.cool-dt);
   else if(b.i===3&&b.uses>0){
     if(b.near&&p.hp>0&&p.hp<5)b.charge+=dt;else b.charge=0;
     if(b.charge>=4){p.hp++;b.uses--;b.charge=0;a.burst(p.x,p.y,mint,8)}
   }
 }
 if(r.court&&a.boss){
   if(!r.stamp&&(r.stampIn-=dt)<=0){
     r.stamp={x:p.x,y:p.y,left:1,r:a.boss.hp<a.boss.maxHp*.5?64:47};r.stampIn=2.2;
   }
   const z=r.stamp;
   if(z&&(z.left-=dt)<=0){
     r.stamp=null;a.burst(z.x,z.y,rose,15);a.tone(120,.2,.05,43);
     if(Math.hypot(p.x-z.x,p.y-z.y)<z.r)a.damage();
   }
 }
}
function fire(a,s){
 const r=run;if(!r)return;
 r.triggers++;
 if(r.bonus===1&&r.triggers%3===0)s.mult=(s.mult||1)*3;
 if(r.pack===2&&r.triggers%5===0)s.mult=(s.mult||1)*2;
}
function enemy(a,e,big){
 if(!run||!big)return;
 if(run.court){e.r=39;e.speed=32}
 if(run.war>=0)e.speed+=run.war*3;
}
function foeDraw(a,e){
 if(!run||e!==a.boss||(!run.court&&run.war<0))return;
 const x=e.x,y=e.y,tint=e.flash>0?'#fff':run.court?milk:[mint,ice,sand,rose][run.war],u=run.court?7:6;
 a.box(x-29,y+6,58,38,ink);
 a.box(x-25,y+10,50,30,'#6f294f');
 for(let i=0;i<3;i++)a.box(x-12,y+17+7*i,24,3,tint);
 a.box(x-2,y+10,4,28,tint);
 a.sprite('skull',x,y-9,u,['',ink,tint,rose,sand]);
 if(run.court){
   const dy=run.stamp?run.stamp.left*32:0;
   a.box(x-39,y-26,8,32,milk);a.box(x+31,y-26,8,32,milk);
   a.box(x+37,y-12-dy,5,32,sand);a.box(x+28,y-20-dy,23,12,sand);
   a.box(x-43,y+29,86,13,'#482140');a.box(x-43,y+27,86,3,sand);
   a.label('СУД',x,y+36,9,sand);
 }else{
   a.box(x-18,y-37,36,7,sand);
   for(let i=-1;i<=1;i++)a.box(x+15*i-3,y-44,6,8,sand);
 }
 return true;
}
function arenaBack(a){
 if(!run)return;
 const c=a.c;c.save();
 for(const b of run.plots){
   if(!Number.isFinite(b.x))continue;
   const [,symbol,,col]=stations[b.i];
   c.globalAlpha=b.near?.96:.63;
   a.dot(b.x,b.y,15,ink);a.ring(b.x,b.y,14,col,1.5);
   if(b.i===0){
     a.box(b.x-6,b.y-5,12,11,col);a.box(b.x+(b.dir===-1?-14:0),b.y-3,14,5,col);
     a.box(b.x-9,b.y+5,18,3,milk);
   }else{
     a.label(symbol,b.x,b.y,13,col);
     if(b.i!==3||b.uses>0){
       c.globalAlpha=b.near?.62:.28;a.ring(b.x,b.y,60,col,1.5);
       if(b.i===3&&b.charge>0){
         c.strokeStyle=mint;c.lineWidth=3;c.beginPath();
         c.arc(b.x,b.y,19,-Math.PI/2,-Math.PI/2+b.charge*Math.PI/2);c.stroke();
       }
     }
   }
 }
 const z=run.stamp;
 if(z){
   c.globalAlpha=1;a.dot(z.x,z.y,z.r,'#ff265942');
   a.ring(z.x,z.y,z.r,rose,2);a.ring(z.x,z.y,Math.max(1,z.r*z.left),sand,2);
   a.label('ПЕЧАТЬ',z.x,z.y+z.r*.6,10,milk)
 }
 c.restore();
}
function arenaFront(a){
 if(!run)return;
 const c=a.c;c.save();
 for(const g of run.army){
   const x=g.x,y=g.y;
   a.box(x-4,y,8,8,ink);a.box(x-2,y+1,4,5,ice);
   a.box(x+(g.dir===1?3:-9),y+1,6,3,g.flash>0?sand:mint);
   a.sprite('skull',x,y-4,1,['',ink,mint,rose,sand]);
 }
 if(run.court&&run.stamp)a.hud('Прочь из красной печати!');
 c.restore();
}
function end(a,won){
 const r=run;run=null;if(!r)return;
 const d=data(a),p=a.profile;
 let note='';
 if(r.war>=0&&won&&!d.owned[r.war]){
   d.owned[r.war]=true;note=own(d)===4?'Теперь ты король мёртвых!':'Захвачен район: '+regions[r.war][0]
 }
 if(r.court&&won&&!d.cleared){
   d.cleared=true;p.shards+=5;note='Оправдан! +5 осколков'
 }
 if(a.kills>=12)d.treasury=Math.min(200,d.treasury+own(d)*(r.minister===0?3:2));
 if(a.kills>=12||won){
   d.last=d.news;
   d.news=won?(r.war>=0?4:r.court?5:a.kills>=36?2:1):a.kills>=36?3:5;
 }
 if(r.previous<1000&&p.kills>=1000)note='Повестка! Разломы → Суд над Костяком';
 if(!a.save())note='Совет: нет доступа к сохранению';
 if(note)a.toast(note)
}
// The council is also a real place, south of the main crossroads.
// Deeds mark campaign portals, but never replace their original victory seals.
const campaign=['yard','metro','desert','final'];
function worldCreate(a){
 if(!a.world.sites.some(o=>o.id==='council'))
   a.world.sites.push({kind:'service',id:'council',label:'Совет костей',x:960,y:994,color:sand,icon:'♛'});
}
function worldInteract(a,o){
 if(o?.id!=='council')return false;
 a.open();
 const dialog=document.getElementById('absolute-book');
 if(dialog?.open)council(a,dialog,a.profile.kills>=1000&&!data(a).cleared?5:0);
 return true;
}
function worldDraw(a){
 const d=a.data('economy'),s=a.world;
 if(!Array.isArray(d.owned)||!d.owned.some(Boolean))return;
 const axis=(p,n,m)=>Math.round(n>=m+160?(m-n)/2:clamp(p-n/2,-80,m+80-n));
 const left=axis(s.cx,a.W,1920),top=axis(s.cy,a.H,1400);
 const c=a.c;c.save();
 for(const o of s.sites){
   const i=campaign.indexOf(o.id);if(i<0||!d.owned[i])continue;
   const x=o.x-left+54,y=o.y-top;
   if(x<1||x>a.W-21||y<89||y>a.H-10)continue;
   const mini=a.W<450?88:112;
   if(y<126+mini*.73&&x>a.W-mini-40)continue;
   a.box(x,y-37,4,45,ink);a.box(x+1,y-35,2,42,sand);
   a.box(x+3,y-35,20,19,ink);a.box(x+4,y-34,17,16,'#64275f');
   a.label('♛',x+12,y-26,12,sand);
 }
 c.restore();
}
KostyakSeason.register({
 id:'economy',title:'Костяной совет',
 entries:[
   {id:'council',name:'Костяк • миллиардер',desc:'Заводы, армия, база и трон. Покупай районы, собирай налоги или объяви войну.',action:(a,d)=>council(a,d)},
   {id:'exchange',name:'Биржа костей',desc:'Меняй молоко, кости и патроны по сводкам с фронта. Собери рюкзак.',action:(a,d)=>council(a,d,3)},
   {id:'wheel',name:'Казино Сатаны',desc:'Рулетка за игровые монеты. Мутация, легенда или проклятие на один бой.',action:(a,d)=>council(a,d,4)},
   {id:'trial',name:'Суд над Костяком',desc:'Победи 1 000 монстров за все бои, чтобы сразиться с гигантским прокурором.',action:(a,d)=>council(a,d,5)}
 ],
 hooks:{worldCreate,worldInteract,worldDraw,start,step,fire,enemy,foeDraw,arenaBack,arenaFront,end}
});
})();

