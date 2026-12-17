// Костяк: арсенал, живое оружие и лаборатория ДНК.
// All per-match processes are bounded and advance on game time, never wall time.
(()=>{
'use strict';
const ink='#180d29', milk='#fff2cb', teal='#47f7ec', gold='#ffc64c', rose='#ff5477', lime='#affe66', violet='#ba98ff';
const {PI,sin,cos,hypot,atan2,random,floor,min,max}=Math, tau=PI*2;
const clip=(v,lo,hi)=>min(hi,max(lo,v)), rand=a=>a[floor(random()*a.length)];
const entries=[
 ['titan','Молочный передоз','Притяни три бутылки. Стань стометровым титаном и топчи врагов.'],
 ['magnet','Магнитный №95','Запусти таран. Металл, снаряды и монстры прилипнут к машине.'],
 ['junior','Костяк-младший','Показывай трюки. Ученик повторит выстрелы и рывки, а потом превзойдёт тебя.'],
 ['evo','Обратная эволюция','Обезьяна → рыба → бактерия → атом. У каждой формы свой суперудар.'],
 ['dna','Конструктор ДНК','Скрести Костяка, №95 и боссов, побеждённых в разломах.',lab],
 ['fish','Рыба с автоматом','Крылатый карась стреляет очередями. Корми его зарядами своей пушки.'],
 ['hole','Чёрная дыра в кармане','Засасывай врагов. Выпускай их против босса, даже в следующей катке.'],
 ['guitar','Гитара апокалипсиса','Бей аккорды. Три удара откроют адский портал. Попадание в бит даёт два.'],
 ['guns','Оружие с характером','Меняй стволы прямо в бою: ревнивая дробь, нервный рельс и язвительная молния.'],
 ['trex','Тираннозавр на басу','Оседлай скелет ящера с двумя пулемётами. Рёв разгоняет толпу.'],
 ['curse','Проклятые скины','У каждого облика своя стихия, сверхсила и расплата. Проверь свои скины.',closet],
 ['mutant','Бесконечная мутация','Случайные измерение, босс, пушка и навык. Подбирай ромбы, чтобы менять сборку.']
].map(([id,name,desc,action])=>action?{id,name,desc,action}:{id,name,desc,tag:id});
const tags=new Set(entries.map(e=>e.id));
const data=a=>a.data('arsenal');
const genes={
 bone:['Костяк','Костяное кольцо • круговой залп',milk],
 engine:['№95','Форсаж • рывок и ударная волна',rose],
 classic:['Зуб мудрости','Эмаль • щит и ответный огонь',teal],
 yard:['Кисломолок','Кефир • замедление времени',lime],
 metro:['Сигнал 404','Помехи • перехват пуль',violet],
 desert:['Коллектор','Лом • магнитный взрыв',gold],
 final:['Администратор','Delete • зачистка вокруг цели',rose],
 jaw:['Челюсть','Укус • поглощение снарядов',teal],
 moon:['Луна','Прилив • магнитный взрыв',violet],
 chicken:['Курица','Инкубатор • веер из 24 яиц',gold],
 phone:['Телефон','Спам • очередь по цели',lime],
 cat:['Кот','Сон • замедление времени',violet],
 mirror:['Двойник','Зеркало • отражение пуль',teal],
 developer:['Разработчик','Патч • щит и рельсовый удар',rose]
};
// Each row is an owned wardrobe id, a domain, its covenant, and the drawback.
const curses={
 bone:['Костяк',milk,'Пепел • двойной выстрел, максимум 3 сердца',0],
 punk:['Дворовый панк',lime,'Шипы • два спутника, враги на 28% быстрее',1],
 sub:['Контролёр',teal,'Тоннель • мощная пуля, длинный рывок перезаряжается дольше',2],
 sun:['Самум',gold,'Пекло • огненный круг, максимум 3 сердца',3],
 king:['Король рейва',gold,'Корона • залп трезубцем, ускоренные враги',1],
 molar:['Мудрец','#a4e7ff','Стекло • щит, пушка медленнее на 25%',2],
 ghost:['Призрак FM',violet,'Туман • перехват пуль, только 2 сердца',0],
 tape:['Сторона Б','#73ffab','Реверс • выстрел в спину, быстрые вражеские пули',3],
 love:['Розовый шум','#ff6cb7','Пульс • лечение за 8 убийств, максимум 3 сердца',2],
 beat:['Подпольный бит','#d370ff','Соло • на долю больше урона, вне доли слабее',1],
 ice:['Полярная ночь','#54c2ff','Метель • медленные враги, пушка медленнее на 25%',3],
 hell:['Бес баса',rose,'Лава • тройной урон, всего одно сердце',0],
 alien:['НЛО на басу','#cbff26','Орбита • три спутника, вдвое меньше урона пуль',1]
};
function node(parent,kind,txt,cls){
 const el=document.createElement(kind);el.textContent=txt||'';if(cls)el.className=cls;parent.append(el);return el
}
function button(parent,txt,click){const b=node(parent,'button',txt);b.type='button';b.onclick=click;return b}
function sheet(a,d,title,subtitle){
 d.replaceChildren();d.scrollTop=0;
 const hd=node(d,'header'),brand=node(hd,'div');node(brand,'span','АРСЕНАЛ • 206','ab-eyebrow');node(brand,'h1',title);
 const back=button(hd,'←',()=>a.open());back.className='ab-close';back.ariaLabel='Назад к режимам';
 node(d,'p',subtitle,'ab-lede');
 const panel=node(d,'section','','ab-grid');panel.style.cssText='display:grid;grid-template-columns:1fr;gap:12px;';
 const card=node(panel,'article','','ab-card');card.style.cssText='display:grid;gap:12px;min-width:0;height:auto;align-content:start';
 return card
}
function select(card,heading,choices,current){
 const label=node(card,'label',heading,'ab-kicker'),s=node(label,'select');
 s.style.cssText='display:block;width:100%;font:700 16px monospace;letter-spacing:0;background:#140e28;color:#fff2cb;border:2px solid #7757a8;border-radius:8px;padding:10px;margin-top:6px;min-height:44px';
 for(const [v,txt] of choices){const opt=node(s,'option',txt);opt.value=v;opt.selected=current===v}
 return s
}
function lab(a,d){
 const z=data(a),card=sheet(a,d,'Конструктор ДНК','За каждую первую победу над боссом получаешь его ген. Два базовых образца уже в пробирках.');
 const hosts=[['bone','Костяк • молочная орбита'],['engine','№95 • выхлоп из пуль']];
 const ids=Object.keys(genes).filter(k=>['engine','bone'].includes(k)||a.profile.cleared?.includes(k)||(Array.isArray(z.bestiary)&&z.bestiary.includes(k)));
 const base=select(card,'01 / ОСНОВА',hosts,z.base),gene=select(card,'02 / ПРИВИВКА • '+ids.length+' ИЗ '+Object.keys(genes).length,ids.map(k=>[k,genes[k][0]]),ids.includes(z.gene)?z.gene:'engine');
 const title=node(card,'h2'),p=node(card,'p');
 function preview(){const g=genes[gene.value];title.style.color=g[2];title.textContent=genes[base.value][0]+' × '+g[0];p.textContent='X • '+g[1]}
 base.onchange=gene.onchange=preview;preview();
 button(card,'Скрестить и в бой',()=>{z.base=base.value;z.gene=gene.value;a.save();a.start('dna')});
 const locked=Object.keys(genes).filter(k=>!ids.includes(k)).map(k=>genes[k][0]);
 node(card,'p',locked.length?'Где добыть другие гены: '+locked.join(' · '):'Все образцы собраны!');
}
function closet(a,d){
 const card=sheet(a,d,'Проклятые скины','Выбранная стихия действует в этом разломе. Новые облики открываются в обычном гардеробе.');
 const owned=Object.keys(curses).filter(k=>a.profile.skins?.includes(k)||k==='bone');
 const s=select(card,'ТВОИ ОБЛИКИ • '+owned.length+' ИЗ '+Object.keys(curses).length,owned.map(id=>[id,curses[id][0]]),a.profile.equipped);
 const name=node(card,'h2'),p=node(card,'p');
 function preview(){const v=curses[s.value];name.style.color=v[1];name.textContent=v[0];p.textContent=v[2]+'. X • вспышка стихии.'}
 s.onchange=preview;preview();
 button(card,'Принять проклятие',()=>{data(a).skin=s.value;a.save();a.start('curse')});
 node(card,'p','Легендарные: '+['king','ice','hell','alien'].map(k=>curses[k][0]).join(' · '));
}
const dist=(p,q)=>hypot(p.x-q.x,p.y-q.y);
const target=(a,p,priority=false)=>{
 if(priority&&a.boss?.hp>0)return a.boss;
 let best=Infinity,q=null;for(const e of a.foes)if(e.hp>0){const d=dist(e,p);if(d<best){best=d;q=e}}return q
};
function pull(e,p,amount){
 const d=dist(e,p)||1,k=min(1,amount/d);e.x+=(p.x-e.x)*k;e.y+=(p.y-e.y)*k
}
const shot=(a,p,angle,power=1,v=380,color=teal)=>{
 if(a.shots.length>=230)return;
 a.shots.push({x:p.x,y:p.y,vx:cos(angle)*v,vy:sin(angle)*v,life:2.2,power,ars:color});
};
function fan(a,p,n,power,angle=0,spread=tau/n,color=teal){
 for(let i=0;i<n;i++)shot(a,p,angle+(i-(n-1)/2)*spread,power,390,color)
}
const dir=(p,q)=>atan2(q.y-p.y,q.x-p.x);
function beam(s,p,q,col){if(s.fx.length<24)s.fx.push({x:p.x,y:p.y,x2:q.x,y2:q.y,col,life:.18,total:.18})}
function wave(a,s,p,r,d,col,push=0){
 if(s.fx.length<24)s.fx.push({x:p.x,y:p.y,r,col,life:.4,total:.4});
 for(const e of a.foes)if(e.hp>0&&dist(e,p)<r+e.r){
  if(push&&e!==a.boss){const angle=dir(p,e);e.x+=push*cos(angle);e.y+=push*sin(angle)}
  a.hurt(e,d);
 }
}
function zap(a,s,p,count,dmg,col){
 const used=new Set();let from=p;
 for(let i=0;i<count;i++){
  let q,nearest=Infinity;for(const e of a.foes)if(e.hp>0&&!used.has(e)&&dist(e,from)<nearest){q=e;nearest=dist(e,from)}
  if(!q)break;
  beam(s,from,q,col);used.add(q);a.hurt(q,dmg);from=q
 }
}
function convert(a,r=135){for(const b of a.shots)if(b.bad&&dist(b,a.p)<r){b.bad=false;b.vx*=-2.1;b.vy*=-2.1;b.ars=teal;b.power=2;b.life=2}}
const guns=[
 ['ДРОБЬ',gold,['Крошка, ты вернулся!','Рельс? Серьёзно?!','Я скучала. Пли!']],
 ['РЕЛЬС',rose,['Отойди. Я нервничаю.','Дробь опять звонила?','Только по прямой.']],
 ['ИСКРА',teal,['Я тут главная.','Забудь про Рельс!','Выключи меня. Ну-ну.']]
];
const forms=['ОБЕЗЬЯНА','РЫБА','БАКТЕРИЯ','АТОМ Ca'];
const powers=['ГРОМ','НОВА','БАРЬЕР','ВИХРЬ'];
function roll(){
 const rank=random()<.1?3:random()<.32?2:1;
 const gun=floor(random()*3),affix=floor(random()*4),power=floor(random()*4);
 return {rank,gun,affix,power,damage:1+rank*.14+random()*.28,name:rand(['Злой','Ржавый','Лунный','Дикий','Липкий','Битый'])+' '+['картечник','рельс','разрядник'][gun]+' '+['бездны','грома','ада','льда'][affix]+' '+['','I','II','III'][rank]}
}
let S;
function start(a){
 S=null;
 if(!tags.has(a.tag)&&!a.all)return;
 const p=a.p,z=data(a),skin=a.profile.skins?.includes(z.skin)&&Object.hasOwn(curses,z.skin)?z.skin:'bone';
 S={tag:a.tag,all:a.all,time:0,cd:0,beat:0,fx:[],say:'',voice:0,n:0,stored:0,
  titan:0,milk:[],drunk:0,bottle:0,seen:new WeakSet(),pulse:0,orb:0,
  magnet:null,child:{x:p.x-26,y:p.y+25,path:[],copy:[],record:0,xp:0,lv:1,delay:0},
  fish:{x:p.x+27,y:p.y-12,ammo:15,cd:0,blink:0},cargo:Array.isArray(z.cargo)?z.cargo.filter(x=>x==='eye'||x==='skull').slice(0,6):[],
  portal:null,mouth:null,allies:[],solo:0,form:-1,gun:0,loot:[],build:roll(),skin,
  base:z.base==='engine'?'engine':'bone',gene:Object.hasOwn(genes,z.gene)?z.gene:'engine',heat:0,hand:1,
  lastDash:false,lastParty:false,lastCar:null,auto:0,cap:5};
 const s=S;
 if(s.all){s.cargo=[];s.skin='king'}
 if(s.tag==='curse'){
  s.cap=({hell:1,ghost:2,bone:3,sun:3,love:3})[skin]||5;p.hp=min(p.hp,s.cap);
  if(skin==='king')p.n+=2;if(skin==='bone')p.n++;
  if(skin==='punk')p.orbit+=2;if(skin==='alien')p.orbit+=3;
  if(['ice','molar'].includes(skin))p.rate*=4/3;
  if(skin==='sub')p.power+=1;
 }
 if(s.tag==='dna'&&s.base==='bone')p.orbit++;
 if(s.tag==='mutant')s.gun=s.build.gun;
 if(s.tag==='guns')speak(s,'ДРОБЬ: Крошка, ты вернулся!');
}
const active=a=>S&&(S.tag===a.tag||a.all);
function speak(s,line,d=1.65){s.say=line;s.voice=d}
function saveCargo(a,s){if(!s.all){data(a).cargo=s.cargo.slice();a.save()}}
function kill(a,e){
 if(e===a.boss&&Object.hasOwn(genes,a.tag)){
  const z=data(a),ids=Array.isArray(z.bestiary)?z.bestiary.filter(k=>Object.hasOwn(genes,k)):[];
  if(!ids.includes(a.tag)){z.bestiary=[...ids,a.tag];a.save()}
 }
 if(!active(a)||e===a.boss)return;
 const s=S;s.stored++;
 if(s.tag==='mutant'&&s.stored%4===0){
  if(s.loot.length>=4)s.loot.shift();
  s.loot.push({x:clip(e.x,35,a.W-35),y:clip(e.y,90,a.H-95),item:roll(),life:12})
 }
 if(s.tag==='curse'&&s.skin==='love'&&s.stored%8===0)a.p.hp=min(s.cap,a.p.hp+1)
}
function end(){S=null}

function grow(a,s){
 s.titan=7;s.drunk=0;s.pulse=0;s.milk=[];s.cd=0;
 a.tone(65,.45,.055,260,'sawtooth');wave(a,s,a.p,124,5,teal,20);speak(s,'100 МЕТРОВ КАЛЬЦИЯ!')
}
function drink(a,s,dt){
 const p=a.p;s.bottle-=dt;
 if(s.titan>0){
  s.titan=max(0,s.titan-dt);p.inv=max(.12,p.inv);
  if((s.pulse-=dt)<=0){s.pulse=.68;wave(a,s,p,71,3,teal,15)}
  return
 }
 if(s.bottle<=0&&s.milk.length<3){
  s.bottle=.65;const theta=s.time*3.2;
  s.milk.push({x:clip(p.x+cos(theta)*98,23,a.W-23),y:clip(p.y+sin(theta)*96,85,a.H-87)})
 }
 for(const b of [...s.milk,...a.stars]){
  if(s.seen.has(b)||b.life<=0)continue;
  if(s.orb>0)pull(b,p,355*dt);
  if(dist(b,p)<25){
   s.seen.add(b);s.drunk++;a.burst(b.x,b.y,teal,4);a.tone(350+s.drunk*80,.11,.03,800,'triangle');
   if(s.drunk>=3){grow(a,s);return}
  }
 }
 s.milk=s.milk.filter(b=>!s.seen.has(b));s.orb-=dt
}
function magnet(a,s,dt){
 const v=a.car;
 if(v&&v.time>=.28){
  if(!s.magnet||s.magnet.car!==v)s.magnet={car:v,x:v.x,y:v.y,junk:[],n:0,cd:0};
  const g=s.magnet;
  g.x=v.x+(v.drift?0:cos(v.a)*v.s);g.y=v.y+(v.drift?0:sin(v.a)*v.s);
  if(g.x<-105||g.x>a.W+105||g.y<-105||g.y>a.H+105)return;
  g.last={x:clip(g.x,30,a.W-30),y:clip(g.y,66,a.H-62)};
  if((g.cd-=dt)<=0&&g.junk.length<15){
   g.cd=.03;const side=g.junk.length%4;
   g.junk.push({x:side===0?-8:side===1?a.W+8:random()*a.W,y:side===2?42:side===3?a.H-12:random()*a.H,k:g.junk.length%3,caught:false})
  }
  for(const part of g.junk)if(!part.caught){
   pull(part,g,(380+dist(part,g)*6)*dt);if(dist(part,g)<53){part.caught=true;g.n++}
  }
  for(const e of a.foes)if(e.hp>0&&e!==a.boss&&dist(e,g)<215){
   pull(e,g,dt*610);if(dist(e,g)<39+e.r+min(g.n,12)){g.n++;a.hurt(e,15)}
  }
  a.shots=a.shots.filter(b=>{if(b.bad&&dist(b,g)<220){pull(b,g,dt*840);if(dist(b,g)<64){g.n++;return false}}return true})
 }else if(s.magnet){
  const g=s.magnet;s.magnet=null;
  if(g.last){wave(a,s,g.last,94+min(g.n,18)*3,3+min(g.n,16),gold,24);if(!s.all)speak(s,'ЛОМА СОБРАНО: '+g.n)}
 }
}
function junior(a,s,dt){
 const p=a.p,j=s.child;
 j.record-=dt;j.delay-=dt;
 if(j.record<=0){j.record=.055;j.path.push({x:p.x,y:p.y,dash:p.dash>0});if(j.path.length>10)j.path.shift()}
 const m=j.path[0],dest={x:clip(m.x-20,14,a.W-14),y:clip(m.y+20,57,a.H-20)};
 pull(j,dest,dt*(m.dash?750:260));
 if(m.dash&&!j.wasDash){wave(a,s,j,60,j.lv,teal);j.xp+=3}
 j.wasDash=m.dash;
 if(a.dance>0&&!s.lastParty){j.xp+=4;fan(a,j,9,1)}
 if(a.car&&a.car!==s.lastCar){j.xp+=3;const e=target(a,j);if(e){beam(s,j,e,rose);a.hurt(e,3)}}
 const level=min(5,1+floor(j.xp/9));
 if(level>j.lv&&!s.all)speak(s,level===5?'УЧЕНИК: Я ТЕПЕРЬ БАТЯ!':'МЛАДШИЙ • УР. '+level);
 j.lv=level;
 while(j.copy.length&&j.copy[0].at<=s.time){
  const b=j.copy.shift(),q=target(a,j),angle=q&&j.lv>=3?dir(j,q):b.a;
  fan(a,j,j.lv===5?2:1,b.pow*(.24+j.lv*.19),angle,.12,teal)
 }
}
function fish(a,s,dt){
 const f=s.fish,p=a.p;
 f.cd-=dt;f.blink-=dt;
 const bob=a.reduceMotion?0:sin(s.time*3)*8;
 pull(f,{x:clip(p.x+37,15,a.W-15),y:clip(p.y-25+bob,60,a.H-20)},dt*295);
 const q=target(a,f);
 if(q&&f.cd<=0&&f.ammo>0){
  f.face=q.x<f.x?-1:1;f.cd=f.ammo%3===1?.58:.12;f.ammo--;f.blink=.08;
  shot(a,f,dir(f,q),1.4,465,gold);
  if(!f.ammo&&!s.all)speak(s,'КАРАСЬ: ПАТРОНОВ ДАЙ!',2.1)
 }
 if(s.all&&f.ammo<=0)f.ammo=15
}
function swallow(a,s,dt){
 if(s.mouth){
  const h=s.mouth;h.life-=dt;
  const eaten=[];
  for(const e of a.foes){
   if(e===a.boss||e.hp<=0||e.r>=22||!['eye','skull'].includes(e.id)||s.cargo.length>=6)continue;
   if(dist(h,e)>238)continue;
   pull(e,h,dt*360);
   if(dist(h,e)<24){s.cargo.push(e.id);eaten.push(e);a.burst(e.x,e.y,violet,6)}
  }
  if(eaten.length){a.foes=a.foes.filter(e=>!eaten.includes(e));saveCargo(a,s);a.tone(310,.18,.045,62,'triangle')}
  if(h.life<=0||s.cargo.length>=6)s.mouth=null
 }
 for(const b of s.allies){
  b.life-=dt;b.cool-=dt;const q=target(a,b,true);
  if(!q)continue;
  pull(b,q,dt*245);
  if(b.cool<=0){shot(a,b,dir(b,q),1.5,375,violet);b.cool=.48}
  if(dist(b,q)<q.r+10){beam(s,b,q,violet);a.hurt(q,b.id==='eye'?11:8);b.life=0}
 }
 s.allies=s.allies.filter(b=>b.life>0)
}
function openHole(a,s){
 if(s.cargo.length){
  if(!target(a,a.p)){speak(s,'НЕТ ЦЕЛИ • ГРУЗ В КАРМАНЕ');return}
  for(const [i,id] of s.cargo.entries()){
   const t=i*tau/s.cargo.length;
   s.allies.push({id,x:a.p.x+cos(t)*26,y:a.p.y+sin(t)*26,cool:0,life:9})
  }
  s.cargo=[];saveCargo(a,s);s.mouth=null;s.cd=.84;a.tone(90,.4,.05,550)
 }else{
  const e=target(a,a.p);
  s.mouth={x:e&&e!==a.boss?clip(e.x,30,a.W-30):a.p.x,y:e&&e!==a.boss?clip(e.y,70,a.H-60):a.p.y,life:2.8};
  s.cd=.8;a.tone(350,.35,.04,75,'triangle')
 }
}
function chord(a,s){
 const n=s.solo,base=[110,146.83,164.81][n];
 for(const f of [base,base*1.5,base*2])a.tone(f,.39,.022,f*.988,'sawtooth');
 s.strum=.28;s.cd=.47;wave(a,s,a.p,132,3,rose,12);s.solo+=a.club?.mult===10?2:1;
 if(s.solo>=3){
  const q=target(a,a.p);s.solo=0;s.cd=2.2;
  s.portal={x:clip(q?.x??a.X,34,a.W-34),y:clip(q?.y??a.Y,82,a.H-85),life:4,cd:0};
  a.tone(220,.75,.033,880,'triangle');if(!s.all)speak(s,'СОЛО • АД НА ПРОВОДЕ!')
 }
}
function genePower(a,s){
 const p=a.p,q=target(a,p),g=s.gene,col=genes[g][2];s.cd=4;
 switch(g){
  case 'engine':a.dash();wave(a,s,p,132,5,col,26);break;
  case 'classic':case 'developer':p.inv=max(1.8,p.inv);zap(a,s,p,4,5,col);break;
  case 'yard':case 'cat':a.slow=3;wave(a,s,p,138,3,col);break;
  case 'metro':case 'mirror':case 'jaw':convert(a,500);fan(a,p,12,2,0,tau/12,col);break;
  case 'desert':case 'moon':for(const e of a.foes)if(e!==a.boss)pull(e,p,88);wave(a,s,p,148,6,col,67);break;
  case 'final':wave(a,s,q||p,135,10,col,30);break;
  case 'phone':fan(a,p,9,2,q?dir(p,q):0,.088,col);break;
  default:fan(a,p,g==='chicken'?24:16,3,.2,undefined,col)
 }
 a.tone(194,.23,.047,497,'triangle')
}
function action(a){
 if(!active(a)||a.all||a.state!=='play')return false;
 const s=S,p=a.p;if(s.cd>0)return true;
 s.cd=.42;
 switch(s.tag){
  case 'titan':if(s.titan>0){s.cd=1;wave(a,s,p,145,6,teal,38);a.tone(122,.3,.048,46,'triangle')}
   else{s.orb=2;s.cd=1.7;a.tone(240,.18,.04,560,'triangle')}break;
  case 'magnet':a.turbo();break;
  case 'junior':if(p.cd<=0){a.dash();a.tone(225,.18,.04,490,'triangle')}break;
  case 'evo':s.cd=2.3;
   if(s.form<=0){a.dash();wave(a,s,p,110,4,gold,31)}
   else if(s.form===1)fan(a,p,16,3);
   else if(s.form===2){p.inv=max(p.inv,1.25);fan(a,p,22,2,0,undefined,lime)}
   else zap(a,s,p,9,8,teal);
   break;
  case 'dna':genePower(a,s);break;
  case 'fish':
   if(s.fish.ammo>9){speak(s,'КАРАСЬ: УЖЕ СЫТ!');break}
   s.fish.ammo=15;a.fire=max(a.fire,.65);s.cd=1.1;speak(s,'КАРАСЬ: ХРУСТЯЩИЕ!');a.tone(380,.18,.04,760);break;
  case 'hole':openHole(a,s);break;
  case 'guitar':chord(a,s);break;
  case 'guns':
   s.gun=(s.gun+1)%guns.length;s.n=0;s.heat=.22;
   speak(s,guns[s.gun][0]+': '+rand(guns[s.gun][2]));a.tone(260+s.gun*130,.12,.027,100);break;
  case 'trex':a.dash();s.cd=3;s.heat=.35;wave(a,s,p,132,6,gold,69);a.tone(100,.45,.05,38,'sawtooth');break;
  case 'curse':{
   const k=curses[s.skin];s.cd=4;
   if(k[3]===0)wave(a,s,p,140,7,k[1],35);
   if(k[3]===1)fan(a,p,18,3,.2,undefined,k[1]);
   if(k[3]===2)zap(a,s,p,6,4,k[1]);
   if(k[3]===3){a.slow=2.5;convert(a,240)}
   a.tone(510,.26,.04,160,'triangle');break
  }
  case 'mutant':{
   const m=s.build,r=m.rank;s.cd=3.5-.35*r;
   if(m.power===0)zap(a,s,p,3+r,3+r,teal);
   if(m.power===1)fan(a,p,9+r*3,2+r,0,undefined,rose);
   if(m.power===2){p.inv=max(p.inv,.9+.35*r);convert(a,160);wave(a,s,p,125,2+r,teal)}
   if(m.power===3){for(const e of a.foes)if(e!==a.boss)pull(e,p,84);wave(a,s,p,148,4+r,violet,50)}
   a.tone(342,.19,.032,630,'triangle');break
  }
 }
 return true
}
function fire(a,b){
 if(!active(a))return;
 const s=S,p=a.p,angle=atan2(b.vy,b.vx),power=p.power||1;s.n++;
 if(s.tag==='junior'||s.all){
  const j=s.child;
  if(j.delay<=0&&j.copy.length<10){
   j.delay=.072;j.xp++;j.copy.push({at:s.time+.46,a:angle,pow:power})
  }
 }
 if(s.tag==='dna'&&s.base==='engine'&&s.n%3===0)fan(a,p,3,1.25,angle,.24,rose);
 if(s.tag==='evo'){
  if(s.form===0&&s.n%3===0)b.power=power*2;
  if(s.form===1&&s.n%2===0)shot(a,p,angle+.18,power,410,teal);
  if(s.form===2&&s.n%4===0)fan(a,p,7,1.4,angle,undefined,lime);
  if(s.form===3){b.power=power*1.65;if(s.n%4===0)zap(a,s,p,3,1.7,teal)}
 }
 if(s.tag==='guns'||s.tag==='mutant'){
  const g=guns[s.gun];s.heat=.09;b.ars=g[1];
  if(s.gun===0&&s.n%2===0)for(const side of [-1,1])shot(a,p,angle+.2*side,power*.83,400,g[1]);
  if(s.gun===1&&s.n%4===0){
   const end={x:p.x+cos(angle)*1200,y:p.y+sin(angle)*1200};beam(s,p,end,rose);
   for(const e of a.foes){const x=e.x-p.x,y=e.y-p.y;if(e.hp>0&&x*cos(angle)+y*sin(angle)>0&&Math.abs(x*sin(angle)-y*cos(angle))<e.r+5)a.hurt(e,power*2)}
  }
  if(s.gun===2&&s.n%5===0)zap(a,s,p,3,power*1.4,teal);
  if(s.tag==='mutant'){
   const m=s.build;b.power=power*m.damage;
   if(s.n%6===0){
    if(m.affix===0)convert(a,78+m.rank*17);
    if(m.affix===1)zap(a,s,p,2,1+m.rank,teal);
    if(m.affix===2)wave(a,s,p,75,2+m.rank,rose);
    if(m.affix===3)a.slow=max(a.slow,.45+.1*m.rank)
   }
  }else if(s.n%24===0&&s.voice<=0)speak(s,g[0]+': '+rand(g[2]));
 }
 if(s.tag==='curse'){
  if(s.skin==='hell')b.power=power*3;
  if(s.skin==='alien')b.power=power*.5;
  if(s.skin==='tape')shot(a,p,angle+PI,power,380,teal);
  if(s.skin==='beat')b.power=power*(Math.abs((a.club?.beat||0)-Math.round(a.club?.beat||0))<.17?3.4:.75)
 }
}
function enemy(a,e,big){
 if(!active(a)||S.tag!=='curse'||big)return;
 if(['punk','king'].includes(S.skin))e.speed*=1.28;
 if(S.skin==='ice')e.speed*=.56
}
function shotStep(a,b){
 if(active(a)&&S.tag==='curse'&&S.skin==='tape'&&b.bad&&!b.fastTape){b.fastTape=true;b.vx*=1.4;b.vy*=1.4}
}

function updateBuild(a,s,dt){
 for(const o of s.loot){
  o.life-=dt;
  if(o.life>0&&dist(o,a.p)<28){s.build=o.item;s.gun=s.build.gun;s.n=0;s.cd=0;o.life=0;a.burst(o.x,o.y,gold,8);speak(s,'МУТАЦИЯ: '+powers[s.build.power]);a.tone(330,.24,.04,990,'triangle')}
 }
 s.loot=s.loot.filter(o=>o.life>0)
}
function step(a,dt){
 if(!active(a))return;
 const s=S,p=a.p,k=s.tag;
 s.time+=dt;s.cd=max(0,s.cd-dt);s.voice-=dt;s.heat-=dt;s.strum=max(0,(s.strum||0)-dt);
 s.fx=s.fx.filter(f=>(f.life-=dt)>0);
 if(s.all){
  const phase=floor(s.time/6)%4;
  s.mounted=phase===0;s.form=phase===2?3:-1;
  if(phase===1&&s.phase!==1)grow(a,s);
  s.phase=phase;
  if((s.auto-=dt)<=0){
   s.auto=2.15;
   if(phase===2)zap(a,s,p,4,2,teal);
   if(phase===3)chord(a,s);
   if((phase===0||phase===2)&&!s.mouth&&(!s.cargo.length||a.boss))openHole(a,s)
  }
  if(s.titan>0)drink(a,s,dt)
 }
 if(k==='titan')drink(a,s,dt);
 if(k==='magnet'||s.all)magnet(a,s,dt);
 if(k==='junior'||s.all)junior(a,s,dt);
 if(k==='fish'||s.all)fish(a,s,dt);
 if(k==='hole'||s.all)swallow(a,s,dt);
 if(k==='evo'){
  const n=min(3,floor(s.time/4));
  if(n!==s.form){s.form=n;s.cd=0;a.burst(p.x,p.y,[gold,teal,lime,violet][n],a.reduceMotion?3:16);a.tone(260+n*72,.2,.034,510,'triangle')}
 }
 if(k==='mutant')updateBuild(a,s,dt);
 if(s.portal){
  const h=s.portal;h.life-=dt;
  if((h.cd-=dt)<=0){h.cd=.44;zap(a,s,h,3,2.25,rose)}
  if(h.life<=0)s.portal=null
 }
 if(k==='trex'||s.mounted){
  s.mounted=true;
  if((s.beat-=dt)<=0){
   const q=target(a,p);
   if(q){
    s.beat=.22;s.hand=q.x<p.x?-1:1;s.heat=.105;
    for(const side of [-1,1]){const muzzle={x:p.x+side*14,y:p.y-11};shot(a,muzzle,dir(muzzle,q),.83,510,gold)}
   }
  }
 }
 if(k==='curse'){
  p.hp=min(s.cap,p.hp);
  if(s.skin==='sub'&&p.dash>0&&!s.lastDash){p.cd+=.7;p.inv+=.1;p.dash+=.04}
  if((s.beat-=dt)<=0){
   s.beat=3.8;
   if(s.skin==='sun')wave(a,s,p,105,5,gold);
   if(s.skin==='ghost')convert(a,195);
   if(s.skin==='molar')p.inv=max(p.inv,1.25)
  }
 }
 s.lastDash=p.dash>0;s.lastParty=a.dance>0;s.lastCar=a.car;
 if(s.all)return;
 let prompt='',line='',wait=s.cd;
 switch(k){
  case 'titan':prompt=s.titan>0?'ТОПОТ':'ПРИТЯНУТЬ';line=s.titan>0?'ТИТАН • '+s.titan.toFixed(1)+' СЕК':'МОЛОКО '+s.drunk+'/3 • СОБЕРИ БУТЫЛКИ';break;
  case 'magnet':prompt='МАГНИТ';wait=max(wait,a.cool);line=s.magnet?'ЛОМ ×'+s.magnet.n:'Q + E • МАГНИТНЫЙ ДРИФТ';break;
  case 'junior':prompt='ПОКАЖИ';wait=max(wait,p.cd);line='УЧЕНИК • УР. '+s.child.lv+'/5 • '+(s.child.lv===5?'МАСТЕР':'КОПИРУЕТ ТЕБЯ');break;
  case 'evo':prompt=['ПРЫЖОК','ВЕЕР','ДЕЛЕНИЕ','РАЗРЯД'][s.form];line='ДНК '+(s.form+1)+'/4 • '+forms[s.form];break;
  case 'dna':prompt='ПРИВИВКА';line=genes[s.base][0]+' × '+genes[s.gene][0];break;
  case 'fish':prompt='КОРМИТЬ';line='КАРАСЬ • '+s.fish.ammo+'/15 • КОРМ = ПАУЗА ОГНЯ';break;
  case 'hole':prompt=s.cargo.length?'ВЫПУСТИТЬ':'ВСОСАТЬ';line='КАРМАН '+s.cargo.length+'/6'+(s.allies.length?' • АТАКА ×'+s.allies.length:' • ЛУЧШЕ ПРИ БОССЕ');break;
  case 'guitar':prompt='АККОРД';line=s.portal?'АДСКОЕ СОЛО • '+s.portal.life.toFixed(1):'АККОРДЫ '+s.solo+'/3 • В БИТ +2';break;
  case 'guns':prompt='СМЕНИТЬ';line=guns[s.gun][0]+' • '+['ДВОЙНОЙ ВЕЕР','СКВОЗНОЙ ЛУЧ','ЦЕПНАЯ МОЛНИЯ'][s.gun];break;
  case 'trex':prompt='РЁВ';line='ТИРАННОЗАВР • ДВА ПУЛЕМЁТА';break;
  case 'curse':prompt='СТИХИЯ';line=curses[s.skin][0]+' • '+curses[s.skin][2].split(' • ')[0];break;
  case 'mutant':prompt=powers[s.build.power];line=s.build.name+' • '+prompt;break
 }
 if(line)a.hud(line);
 if(prompt)a.actionLabel('X • '+(wait>.08?wait.toFixed(1):prompt))
}
// Reusable pixel silhouettes. 1 = outline, 2 = bone, 3 = accent, 4 = secondary.
const art={
 fish:['0000000111100000','1000011333311000','1100133233223100','1311333232113310','1333333232113331','1311333233221110','1100133233333100','1000011333311000','0000000111100000'],
 monkey:['0001111111000','0013333333100','1133222223311','1312112112131','1132112112311','0132222222310','0011211121100','0001122211000','0113333333110','1331322231331','1311322231131','1211333331121','0101311131010','0012210122100'],
 micro:['001000001000','000111110000','001333331000','013334433100','013311413110','113412411100','013411433100','013333333100','001133331000','001011110100','000000001000'],
 rex:['0000000000000000011111100','0000000000000000122222210','0000000000000001221122221','0000000000000012213122121','0000000000000012222222221','0000000000000122212121210','0000000000001222100000000','0000111111112222122222100','0011222222222221111111000','1122112121212122100000000','1110012121212121221000000','0000012121212100121000000','0000001222221000000000000','0000012211122100000000000','0000012100012100000000000','0000012210012210000000000'],
 junk:['001111100','012222210','133333331','111111111','011000110'],
 block:['01111110','01323210','01223210','01323210','01223210','01323210','01211210','01111110'],
 rifle:['0001110000000','1113331111111','1333333333311','1111212111110','0001113100000','0000001100000'],
 bolt:['00001110','00013310','00133100','01333310','11133100','00131000','01310000','01100000']
};
const cache=new Map();
function glyph(c,key,x,y,sc,accent,face=1){
 const id=key+accent;
 if(!cache.has(id)){
  const lines=art[key],canvas=document.createElement('canvas');
  canvas.width=lines[0].length;canvas.height=lines.length;
  const b=canvas.getContext('2d'),pal=['',ink,milk,accent,teal];
  for(let j=0;j<lines.length;j++)for(let i=0;i<lines[j].length;i++){const n=+lines[j][i];if(n){b.fillStyle=pal[n];b.fillRect(i,j,1,1)}}
  cache.set(id,canvas)
 }
 const stamp=cache.get(id);c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));c.scale(face*sc,sc);c.drawImage(stamp,-stamp.width/2,-stamp.height/2);c.restore()
}
function line(c,x1,y1,x2,y2,col,w=2){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
}
function oval(c,x,y,rx,ry,tilt,col,fill=false){
 c.beginPath();c.ellipse(x,y,rx,ry,tilt,0,tau);
 if(fill){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=1.7;c.stroke()}
}
function hero(a){
 if(!active(a))return false;
 const s=S,p=a.p,c=a.c,t=a.reduceMotion?0:s.time,y=p.y+sin(t*7)*1.8,x=p.x,face=p.dx<0?-1:1;
 if(s.titan>0){
  oval(c,x,y+33,55,15,0,'#140c2b8a',true);a.ring(x,y,52+sin(t*3)*2,teal,2);
  a.hero(x,y+9,.37);a.dot(x,y,4,teal);return true
 }
 if(s.mounted){
  oval(c,x,y+25,35,8,0,'#11081ca6',true);
  glyph(c,'rex',x,y+5,2.9,gold,s.hand);
  for(const side of [-1,1]){
   glyph(c,'rifle',x+side*14,y-11,1.5,rose,s.hand);
   if(s.heat>0)a.dot(x+side*14+s.hand*12,y-11,3,gold)
  }
  a.hero(x-4*s.hand,y-15,.087);return true
 }
 if(s.form>=0){
  if(s.form<3)glyph(c,['monkey','fish','micro'][s.form],x,y,2.65,[gold,rose,lime][s.form],face);
  else{
   for(let i=0;i<3;i++){
    const q=i*PI/3,t1=t*3+q;
    oval(c,x,y,24,9,q,[teal,gold,rose][i]);
    a.dot(x+cos(q)*24*cos(t1)-sin(q)*9*sin(t1),y+sin(q)*24*cos(t1)+cos(q)*9*sin(t1),3,milk)
   }
   a.dot(x,y,10,ink);a.label('Ca',x,y,12,teal)
  }
  glyph(c,'rifle',x+face*12,y+7,1.25,teal,face);
  return true
 }
 if(s.tag==='curse'){
  const prev=a.profile.equipped;
  try{a.profile.equipped=s.skin;a.hero(x,y+4,.15)}finally{a.profile.equipped=prev}
  return true
 }
 if(s.tag==='dna'){
  if(s.base==='engine'||s.gene==='engine')a.draw95(x,y+10,PI*.49,.063);
  a.hero(x,y-6,.116);
  const g=genes[s.gene][2];
  for(let i=0;i<5;i++){
   const q=t*3+i*tau/5;a.dot(x+28*cos(q),y+23*sin(q),2.7,g)
  }
  if(s.gene==='cat'||s.gene==='developer')for(const side of [-1,1])a.box(x+side*9-3,y-30,6,9,g);
  if(['classic','jaw','moon'].includes(s.gene))a.sprite('tooth',x+19,y-16,1.5,['',ink,g,rose,milk]);
  return true
 }
 return false
}

function arenaBack(a){
 if(!active(a))return;
 const s=S,c=a.c,t=a.reduceMotion?0:s.time;
 c.save();
 if(s.tag==='curse'){
  const [,col,,domain]=curses[s.skin];
  a.box(0,40,a.W,a.H-40,col+'13');
  c.globalAlpha=.3;
  for(let i=0;i<29;i++){
   const x=(i*88.41+t*(domain===2?59:10))%a.W,y=42+((i*61.72+t*(domain===3?47:14))%(a.H-42));
   if(domain===0){a.box(x,y,3,3,col);a.box(x+3,y-4,2,3,col)}
   if(domain===1)oval(c,x,y,8+i%5,4,t*.6+i,col);
   if(domain===2)line(c,x,y,x+24,y-9,col);
   if(domain===3)for(const theta of [0,PI/3,2*PI/3])line(c,x+4*cos(theta),y+4*sin(theta),x-4*cos(theta),y-4*sin(theta),col,1.5)
  }
  c.globalAlpha=1;
 }
 if(s.mouth){
  const h=s.mouth;a.dot(h.x,h.y,26,'#0a0419');a.ring(h.x,h.y,24,violet);
  for(let i=0;i<4;i++)oval(c,h.x,h.y,42+i*4,11,t*.87+i*.14,i%2?violet:teal)
 }
 if(s.portal){
  const h=s.portal;
  oval(c,h.x,h.y,21,41,0,'#25071a',true);oval(c,h.x,h.y,21,41,0,rose);oval(c,h.x,h.y,16,34,0,gold);
  for(const side of [-1,1]){
   line(c,h.x+side*9,h.y-34,h.x+side*22,h.y-45,rose,4);
   line(c,h.x+side*5,h.y,h.x+side*10,h.y-6,gold,4)
  }
 }
 c.restore()
}
function arenaFront(a){
 if(!active(a))return;
 const s=S,c=a.c,p=a.p,t=a.reduceMotion?0:s.time;
 c.save();c.beginPath();c.rect(0,42,a.W,a.H-42);c.clip();
 for(const f of s.fx){
  c.globalAlpha=clip(f.life/f.total,0,1);
  if(f.r){a.ring(f.x,f.y,f.r*(a.reduceMotion?.9:1-c.globalAlpha*.92),f.col,3)}
  else{line(c,f.x,f.y,f.x2,f.y2,f.col,4);line(c,f.x,f.y,f.x2,f.y2,milk,1)}
 }
 c.globalAlpha=1;
 for(const o of s.milk){
  a.ring(o.x,o.y,17+1.5*sin(t*6),teal);
  a.sprite('milk',o.x,o.y,2.5,['',ink,milk,teal,'#4274ce'])
 }
 if(s.magnet){
  const g=s.magnet,r=43+min(20,g.n*1.65);
  a.ring(g.x,g.y,r,'#69faff90');a.ring(g.x,g.y,r+8,'#ffbf5187');
  for(const [i,o] of g.junk.entries()){
   const q=t*4+i*2.4;
   glyph(c,['rifle','block','junk'][o.k],o.caught?g.x+cos(q)*r:o.x,o.caught?g.y+sin(q)*r:o.y,1.92,[gold,teal,rose][o.k]);
  }
 }
 if(s.tag==='junior'||s.all){
  const j=s.child;a.hero(j.x,j.y,.055+.006*j.lv);
  a.label('мл.'+j.lv,j.x,j.y-18,9,teal)
 }
 if(s.tag==='fish'||s.all){
  const f=s.fish,sign=f.face||1;
  glyph(c,'fish',f.x,f.y,1.75,gold,sign);glyph(c,'rifle',f.x+6*sign,f.y+7,1.4,teal,sign);
  a.box(f.x-12,f.y-13,24,3,ink);a.box(f.x-12,f.y-13,24*f.ammo/15,3,f.ammo<4?rose:lime);
  if(f.blink>0)a.dot(f.x+sign*16,f.y+7,2,gold)
 }
 for(const ally of s.allies){a.ring(ally.x,ally.y,14,violet);a.sprite(ally.id,ally.x,ally.y,1.65,['',ink,violet,lime,milk])}
 if(s.tag==='guitar'){
  c.save();c.translate(p.x+8,p.y+8);c.rotate(-.77-(a.reduceMotion?0:s.strum));
  a.box(1,-3,28,6,ink);a.box(2,-2,25,4,gold);a.box(25,-4,6,8,rose);
  for(const side of [-1,1]){a.dot(-8,side*4,7,ink);a.dot(-8,side*4,5,rose);a.dot(0,side*4,4,rose)}
  a.box(-6,-1,32,2,milk);c.restore();
  for(let i=0;i<3;i++)a.dot(p.x-7+i*7,p.y+23,3,s.solo>i?gold:ink)
 }
 if(['guns','mutant'].includes(s.tag)){
  const f=p.dx<0?-1:1;glyph(c,'rifle',p.x+13*f,p.y+7,2,guns[s.gun][1],f);if(s.heat>0)a.dot(p.x+f*28,p.y+7,3,gold)
 }
 for(const o of s.loot){
  const col=[milk,teal,violet,gold][o.item.rank];c.save();c.translate(o.x,o.y+sin(t*4)*2);c.rotate(.785);
  a.box(-10,-10,20,20,ink);c.strokeStyle=col;c.lineWidth=2;c.strokeRect(-10,-10,20,20);c.restore();glyph(c,'bolt',o.x,o.y,1.6,col)
 }
 for(const b of a.shots)if(b.ars&&!b.bad)line(c,b.x,b.y,b.x-b.vx*.02,b.y-b.vy*.02,b.ars,2.7);
 if(s.voice>0&&!s.all){
  const x=clip(p.x,101,a.W-101),y=clip(p.y<158?p.y+54:p.y-47,84,a.H-139);
  const w=min(199,s.say.length*6.7+12);a.box(x-w/2,y-10,w,20,'#160728ea');a.label(s.say,x,y,min(11,300/s.say.length),milk)
 }
 c.restore()
}
window.KostyakSeason.register({id:'arsenal',title:'Арсенал',entries,hooks:{start,step,action,hero,arenaFront,arenaBack,fire,kill,end,enemy,shotStep}});
})();
