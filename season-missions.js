// Absolute Madness • standalone mission rules; all clocks use simulation time.
(()=>{'use strict';
const gold='#ffcf4b', ice='#63fff1', rose='#ff4d89', bone='#fff6dc', black='#160d27', violet='#be94ff';
const TAU=2*Math.PI, {sin,cos,hypot,abs,min,max,floor,round}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)), dist=(u,v)=>hypot(u.x-v.x,u.y-v.y);
const entries=[
 ['dance-trial','Танцевальный суд','X в такт, когда кольца совпали. Убеди восемь судей за 25 секунд.','СУД',35,'#2d164c','#160d31'],
 ['solar-heist','Укради солнце','Коснись трёх зеркал и самого солнца. X бросает его в ближайшего врага. Уничтожь стража.','ЗАТМЕНИЕ',90,'#4c2440','#301529'],
 ['prophecy','Телевизор пророчеств','До эфира 30 секунд. Подойди к антеннам и нажимай X: каждое переключение изменит будущее.','ПОМЕХИ',65,'#163947','#0d2432'],
 ['rave-virus','Заразный рейв','X заражает ближайшего. Пусть танец передаётся по цепочке. Собери 20 танцоров!','ЭПИДЕМИЯ',60,'#322053','#211134'],
 ['rewind','Отмотка реальности','X перематывает бой на 10 секунд, но все выпущенные за это время пули остаются в настоящем.','ПЕТЛЯ',27,'#213455','#171b31'],
 ['rescue95','Похищение №95','Пока машина в плену, таран недоступен. Встань под НЛО и трижды попади лучом X.','ОРБИТА',80,'#1d2143','#101328'],
 ['bank','Ограбление банка кальция','Охраняй напарника или сам вводи код: встань на нужный знак и нажми X. Четыре замка до куша.','ХРАНИЛИЩЕ',120,'#1b4146','#132731'],
 ['revolt','Гражданская война органов','Выбери флаг рук или рёбер. X приказывает союзникам дать залп. Уничтожь штаб мятежников.','РАСКОЛ',99,'#4a1f3c','#2b1934'],
 ['recursive','Игра внутри игры','Подойди к ПК и жми X. Зачисти экран, войди в следующий. С третьей глубины можно вернуться с добычей.','РЕКУРСИЯ',86400,'#143841','#0d202f']
].map(([tag,name,desc,label,time,col,floor])=>({id:tag,tag,name,desc,button:'Начать',config:{label,time,col,floor,spawn:1.22,hp:112,name:'ПАРАДОКС'}}));
const modes=new Set(entries.map(e=>e.tag));
let g,s;
function at(u,v){
 const w=min(g.W-82,616),h=min(g.H-242,423);
 return {x:g.X+(u-.5)*w,y:g.Y-5+(v-.5)*h}
}
function line(x,y,u,v,color,width=2){
 const c=g.c;c.beginPath();c.lineWidth=width;c.strokeStyle=color;c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function text(t,pt,col=bone,size=12,dy=0){g.label(t,pt.x,pt.y+dy,size,col)}
function halo(pt,col,r=23){
 g.dot(pt.x,pt.y,r,black+'d5');g.ring(pt.x,pt.y,r,col,2);
 if(!g.reduceMotion)g.ring(pt.x,pt.y,r+5+2*sin(g.age*4),col+'75',1)
}
function skull(pt,col,k=2){g.sprite('skull',pt.x,pt.y,k,['',black,col,rose,gold])}
function signal(pt,col=ice,f=660){g.burst(pt.x,pt.y,col,g.reduceMotion?4:14);g.tone(f,.14,.04,f*1.6,'triangle')}
function succeed(){
 if(s.win||g.state!=='play')return;
 s.win=true;g.score+=1500;g.finish(true)
}
function nearest(nodes,pt=g.p,maxDist=Infinity){
 let best=null;for(const n of nodes){const d=dist(n,pt);if(d<maxDist){best=n;maxDist=d}}return best
}
function noSpawns(){g.spawnDelay=2;g.next=1e6}
function addMob(pt,hp=2,speed=48,id='skull'){
 const e=g.spawn();Object.assign(e,pt,{id,hp,maxHp:hp,speed,cd:1+Math.random()*1.5});return e
}
function wave(dt,interval,limit=12,guards=false){
 s.nextMob-=dt;if(s.nextMob>0||g.foes.length>=limit)return;
 s.nextMob=interval;
 const e=g.spawn();if(guards){e.guard=true;e.maxHp=e.hp=3;e.speed=66}
}
function countdown(limit,what){
 const rem=limit-g.age;g.hud(what+'  ·  '+max(0,Math.ceil(rem))+' с');
 if(rem<=0&&!s.win){g.finish(false);return true}return false
}
function start(api){
 g=api;
 s={tag:g.tag,nextMob:.9,cool:0,hits:0,timer:0,party:[],links:[],pulse:0,infected:0};
 if(g.all||!modes.has(s.tag))return;
 if(s.tag!=='rewind')noSpawns();
 switch(s.tag){
  case 'dance-trial':
   s.jury=[];s.previousBeat=-Infinity;s.good=0;s.lastSound=-Infinity;
   for(let i=0;i<8;i++){const e=addMob(at(.5,.5),500,0);e.judge=i+1;s.jury.push(e)}
   break;
  case 'solar-heist':
   s.mirrors=[false,false,false];s.sunState='locked';s.glow=0;
   s.guard=addMob(at(.5,.86),36,0,'tooth');s.guard.warden=true;s.guard.r=24;
   break;
  case 'prophecy':
   s.tv=[false,false,false];s.events=['ГРАД ПУЛЬ','ПРИЗЫВ ГЛАЗ','МЕТЕОР'];s.broadcast=false;
   break;
  case 'rave-virus':
   for(let i=0;i<20;i++){const a=i*TAU/20;
    const e=addMob(at(.5+cos(a)*.46,.5+sin(a)*.43),5,25);e.dancer=i+1}
   break;
  case 'rewind':
   s.frames=[];s.history=[];s.seen=new WeakSet();s.memory=-.1;s.after=0;record();break;
  case 'rescue95':g.cool=95;s.beam=0;s.saved=false;break;
  case 'bank':
   s.pattern=[];for(let i=0;i<4;i++){const v=floor(Math.random()*3);s.pattern.push(v===s.pattern[i-1]?(v+1)%3:v)}
   Object.assign(g.p,at(.5,.86));s.player2=false;s.turret=0;s.lockout=0;s.done=0;break;
  case 'revolt':s.faction=0;s.lieutenants=[];break;
  case 'recursive':s.depth=0;s.waves=0;s.best=Number(g.data('missions').depth)||0;break;
 }
}
// 14. The judges occupy a real ring of enemies. A beat can score only once.
function beats(){return Number.isFinite(g.club.beat)?g.club.beat:g.age*2}
function judgePoint(i){
 const phase=i*TAU/8+(g.reduceMotion?0:g.age*.22),r=min(110,g.W*.31,(g.H-231)*.38);
 return{x:g.X+r*cos(phase),y:g.Y+r*sin(phase)}
}
function stepDance(dt){
 if(countdown(25,'СУД  '+s.hits+'/8'))return;
 g.hud('X при совпадении колец');g.actionLabel('X • В ТАКТ');
 g.p.inv=.1;g.p.x=g.X;g.p.y=g.Y;g.fire=.3;s.good=max(0,s.good-dt);
 const b=beats(),n=round(b);
 if(s.lastSound!==n&&abs(n-b)<.047){s.lastSound=n;g.tone(n%4?320:520,.07,.035,180,'triangle')}
 for(let i=0;i<8;i++)Object.assign(s.jury[i],judgePoint(i))
}
function tapDance(){
 const beat=beats(),n=round(beat);if(n===s.previousBeat)return;
 s.previousBeat=n;s.good=.34;
 if(abs(beat-n)>.22){s.miss=true;g.tone(105,.13,.035,55);return}
 s.miss=false;const e=s.jury[s.hits++];e.hp=0;signal(e,ice,370+s.hits*40);g.score+=100;
 if(s.hits>=8)succeed()
}
function drawDance(){
 const b=beats(),z=abs(b-round(b));
 g.ring(g.X,g.Y,34,ice,3);g.ring(g.X,g.Y,34+z*88,z<.22?gold:rose,3);
 if(s.good>0)g.label(s.miss?'МИМО':'БИТ!',g.X,g.Y-48,16,s.miss?rose:gold);
 for(let i=0;i<s.hits;i++){const pt=judgePoint(i);text('♫',pt,ice,19)}
}
// 23. Align three mirrors, remove the light, then aim the grenade by positioning.
const mirrors=()=>[at(.07,.18),at(.93,.22),at(.17,.88)];
const sun=()=>at(.5,.08);
function sunAim(){return nearest(g.foes.filter(e=>e.hp>0))||s.guard}
function stepSun(dt){
 if(countdown(72,'СОЛНЦЕ  '+s.mirrors.filter(Boolean).length+'/3'))return;
 const stage=s.sunState;
 wave(dt,1.38,7);
 Object.assign(s.guard,at(.62+.19*sin(g.age*.85),.84));
 if(stage==='locked'){
  g.hud('Пройди через три зеркала');
  mirrors().forEach((pt,i)=>{if(!s.mirrors[i]&&dist(pt,g.p)<31){s.mirrors[i]=true;signal(pt,gold)}});
  if(s.mirrors.every(Boolean))s.sunState='ready'
 }else if(stage==='ready'){
  g.hud('Забери солнце вверху');
  if(dist(sun(),g.p)<36){s.sunState='held';signal(sun(),gold);g.p.inv=max(g.p.inv,1.2)}
 }else if(stage==='held'){
  g.actionLabel('X • БРОСОК');g.hud('Ближайший враг — цель. Накрой зуб!');
 }else if(stage==='thrown'){
  const b=s.ball;b.t=min(1,b.t+dt/.58);
  if(b.t>=1){
   s.sunState='impact';s.glow=1;signal(b,gold,180);
   s.grenade=true;
   for(const e of g.foes)if(dist(e,b)<118+e.r)g.hurt(e,100);
   s.grenade=false
  }
 }else if(stage==='impact'){
  s.glow-=dt*1.8;if(s.glow<=0){if(s.guard.hp<=0)succeed();else s.sunState='ready'}
 }
}
function drawSun(){
 const held=['held','thrown','impact'].includes(s.sunState);
 if(held)g.box(0,42,g.W,g.H-42,'#090519aa');
 for(const [i,pt] of mirrors().entries()){
  const col=s.mirrors[i]?ice:gold;
  if(s.mirrors[i]&&!held)line(pt.x,pt.y,sun().x,sun().y,col+'77',1);
  halo(pt,col,15);text(s.mirrors[i]?'◆':'◇',pt,col,18)
 }
 if(s.sunState==='held'){const u=sunAim();g.ring(u.x,u.y,118,gold+'a4',1);line(g.p.x,g.p.y,u.x,u.y,gold+'99',2)}
 if(s.sunState==='impact'){
  const r=118*(1-s.glow*.66);g.dot(s.ball.x,s.ball.y,r,'#ff9b2970');g.ring(s.ball.x,s.ball.y,r,gold,3);return
 }
 let pt=sun(),r=17;
 if(s.sunState==='held'){pt={x:g.p.x+17,y:g.p.y-17};r=10}
 if(s.sunState==='thrown'){const b=s.ball;pt={x:b.from.x+(b.x-b.from.x)*b.t,y:b.from.y+(b.y-b.from.y)*b.t-54*sin(Math.PI*b.t)}}
 const col=s.sunState==='locked'?'#e78253':gold;
 for(let i=0;i<10;i++){const a=TAU*i/10+(g.reduceMotion?0:g.age*.33);line(pt.x+cos(a)*(r+3),pt.y+sin(a)*(r+3),pt.x+cos(a)*(r+8),pt.y+sin(a)*(r+8),col,2)}
 g.dot(pt.x,pt.y,r,col);g.dot(pt.x-2,pt.y-2,r*.68,bone)
}
// 26. The forecast is a contract: all three previewed events fire after 30 s,
// but the player's switches invert each one independently.
const antennae=()=>[at(.08,.34),at(.91,.44),at(.52,.92)];
function stepTV(dt){
 const rem=30-g.age;wave(dt,1.13,9);
 if(rem>0){
  g.hud('ДО ЭФИРА '+Math.ceil(rem)+' с  ·  АНТЕННЫ '+s.tv.filter(Boolean).length+'/3');
  g.hud('Подойди к вышке, нажми X');g.actionLabel('X • СИГНАЛ');return
 }
 if(!s.broadcast){
  s.broadcast=true;const [notes,milk,cure]=s.tv;
  for(let i=0;i<22;i++){
   const a=i*TAU/22,rad=min(g.W,g.H)*.44;
   const x=clamp(g.p.x+rad*cos(a),12,g.W-12),y=clamp(g.p.y+rad*sin(a),62,g.H-22),d=hypot(g.p.x-x,g.p.y-y)||1;
   g.shots.push({x,y,vx:105*(g.p.x-x)/d,vy:105*(g.p.y-y)/d,bad:!notes,note:notes,life:3.5})
  }
  for(let i=0;i<4;i++){
   const pt=at(i%2?.85:.15,i>1?.25:.75);
   if(milk)g.stars.push({...pt,life:8});
   else addMob(pt,4,52,'eye')
  }
  s.strike={x:g.p.x,y:g.p.y};s.tLeft=2;s.cure=cure;signal(s.strike,cure?ice:rose,210)
 }
 if(s.tLeft>0&&(s.tLeft-=dt)<=0){
  signal(s.strike,s.cure?ice:rose);
  if(s.cure){for(const e of g.foes)if(dist(s.strike,e)<172)g.hurt(e,14);g.p.hp=min(5,g.p.hp+1)}
  else if(dist(s.strike,g.p)<65)g.damage()
 }
 g.hud('ЭФИР • ВЫЖИВИ '+max(0,Math.ceil(36-g.age))+' с');
 if(g.age>=36)succeed()
}
function drawTV(){
 if(s.broadcast){
  if(s.tLeft>0){const z=s.cure?ice:rose;const {x,y}=s.strike;g.ring(x,y,s.cure?172:65,z,2);g.dot(x,y,7,z);g.dot(x,y-max(0,s.tLeft)*65,10,z)}
  return
 }
 const {x,y}=at(.5,.13);g.box(x-75,y-35,150,70,black);g.box(x-72,y-32,144,64,'#605075');g.box(x-67,y-27,121,54,'#0b1722');
 line(x-1,y-35,x+13,y-49,bone);line(x-1,y-35,x-15,y-47,bone);
 for(let j=0;j<3;j++){
  const z=s.tv[j]?ice:rose;g.label((j+1)+' '+(s.tv[j]?['НОТЫ','МОЛОКО','ЛЕЧЕНИЕ'][j]:s.events[j]),x-6,y+15*j-15,11,z);
  g.dot(x+62,y+13*j-13,4,z)
 }
 antennae().forEach((pt,j)=>{
  const z=s.tv[j]?ice:gold;halo(pt,z,20);text(j+1,pt,z,15);
  line(pt.x-4,pt.y-19,pt.x,pt.y-31,z);line(pt.x+4,pt.y-19,pt.x,pt.y-31,z);g.dot(pt.x,pt.y-32,3,z)
 })
}
// 29. Infected monsters become dancers; each edge spreads on a later tick.
function infect(e,parent){
 if(!e||e.hp<=0||e===g.boss||e.finale)return;
 const q={x:e.x,y:e.y,id:++s.infected,time:0};
 if(parent)s.links.push({a:parent,b:q,t:.28});
 e.hp=0;s.party.push(q);if(!g.all||!g.reduceMotion)g.burst(q.x,q.y,ice,4)
}
function stepRave(dt){
 const finale=g.all;
 if(!finale){
  g.fire=.3;if(countdown(45,'ТАНЦПОЛ  '+s.infected+'/20'))return;
  if(s.timer<=0){g.hud('X заражает ближайшего. Строй цепь!');g.actionLabel(s.cool>0?'X • '+s.cool.toFixed(1):'X • ЗАРАЗИТЬ')}
  if(s.timer>0&&(s.timer-=dt)<=0){succeed();return}
 }
 s.links=s.links.filter(l=>(l.t-=dt)>0);
 s.party=s.party.filter(u=>(u.time+=dt)<(finale?4:60));
 for(const u of s.party){
  const a=u.id*2.39996+(g.reduceMotion?0:g.age*.34),r=sin(u.id*5.3)*.12+.33;
  const v=at(.5+r*cos(a),.5+r*sin(a));u.x+=(v.x-u.x)*dt*2;u.y+=(v.y-u.y)*dt*2
 }
 s.pulse-=dt;
 if(s.pulse>0)return;
 s.pulse=finale?.65:.32;
 const candidates=g.foes.filter(e=>e!==g.boss&&!e.finale&&e.hp>0&&(!finale||e.r<19));
 if(finale&&s.cool<=0&&candidates.length>0&&s.party.length<5){infect(candidates[0]);s.cool=8}
 const previous=s.party.slice();let spread=0;
 for(const e of candidates){
  const parent=nearest(previous,e,finale?65:89);if(!parent||e.hp<=0)continue;
  infect(e,parent);if(++spread>=(finale?1:4)||finale&&s.party.length>=6)break
 }
 if(!finale&&s.infected>=20&&s.timer<=0){s.timer=1.15;g.tone(440,.5,.05,1200,'triangle')}
}
function drawParty(){
 const j=g.reduceMotion?0:sin(g.age*10);
 if(!g.all){
  const n=s.infected/20;
  for(let i=0;i<min(20,s.infected);i++){
   const pt=at((i%5+.5)/5,(floor(i/5)+.5)/4);
   g.dot(pt.x,pt.y,21,([ice,violet,rose,gold][i%4])+(n>.65?'48':'24'))
  }
 }
 for(const {a,b} of s.links)line(a.x,a.y,b.x,b.y,ice,2);
 for(const q of s.party){
  const y=q.y+(q.id%2?j:-j)*4;
  skull({x:q.x,y},q.id%2?ice:violet);
  g.label('♪',q.x+10,y-13,12,gold)
 }
}
// 30. Sample world state at 10 Hz and record projectile births at full rate.
// A live bullet is never duplicated; expired ones reappear at their muzzle.
function record(){
 if(g.age<s.memory+.09999)return;
 s.memory=g.age;
 s.frames.push({age:g.age,p:{...g.p},W:g.W,H:g.H,foes:g.foes.map(e=>({...e})),boss:g.foes.indexOf(g.boss),
  stars:g.stars.map(e=>({...e})),fracture:{...g.fracture,parts:g.fracture.parts.map(e=>({...e}))},
  next:g.next,level:g.level,slow:g.slow,spawnDelay:g.spawnDelay,cool:g.cool,recharge:g.recharge,dance:g.dance,fire:g.fire,score:g.score,kills:g.kills});
 const cut=g.age-10;
 while(s.frames.length>1&&s.frames[1].age<=cut)s.frames.shift();
 while(s.history.length&&s.history[0].age<s.frames[0].age)s.history.shift()
}
function shotStep(api,b){
 if(api.tag!=='rewind'||!s||s.seen.has(b))return;
 s.seen.add(b);s.history.push({age:api.age,ref:b,snapshot:{...b}})
}
function stepTime(dt){
 for(const b of g.fracture.bolts||[])shotStep(g,b);
 record();s.after=max(0,s.after-dt);
 const wait=max(0,s.cool,10-(g.age-s.frames[0].age));
 g.hud('ОТМОТКА • '+(wait>.001?Math.ceil(wait)+' с':'ГОТОВА')+'  ·  ПУЛЬ '+s.history.length);
 g.actionLabel(wait>.001?'X • '+Math.ceil(wait)+' с':'X • −10 СЕК')
}
function rewind(){
 const h=s.frames[0];if(s.cool>0||g.age-h.age<9.999)return;
 const due=g.age-10;
 const bolts=g.fracture.bolts||[],live=new Set([...g.shots,...bolts]);
 const extras=[];
 for(const v of s.history)if(v.age>=due-1e-5&&!live.has(v.ref)){
  const b={...v.snapshot};b.x=clamp(b.x,0,g.W);b.y=clamp(b.y,42,g.H);s.seen.add(b);extras.push(b)
 }
 g.shots=[...g.shots,...extras];
 const adapt=o=>{o.x*=g.W/h.W;o.y*=g.H/h.H;return o};
 Object.assign(g.p,adapt(h.p));g.p.inv=max(g.p.inv,1.1);
 g.foes=h.foes.map(adapt);g.boss=g.foes[h.boss]||null;
 g.stars=h.stars.map(adapt);Object.assign(g.fracture,h.fracture,{bolts});g.fracture.parts.forEach(adapt);
 for(const key of ['age','level','next','slow','spawnDelay','cool','recharge','dance','fire','score','kills'])g[key]=h[key];
 g.age=max(0,due); // exact game clock, positions sampled to the previous tenth
 if(g.car?.target)g.car.target=g.boss;
 if(g.sing.fx)g.sing.fx=null;
 s.cool=15;s.frames=[];s.history=[];s.after=.78;s.memory=g.age-.11;record();
 g.tone(960,.45,.06,100,'triangle');g.toast('−10 СЕК • '+g.shots.length+' ПУЛЬ В ПЕТЛЕ')
}
function drawTime(){
 if(!s.frames.length)return;
 const h=s.frames[0];
 if(g.age-h.age>=9.95){
  const x=h.p.x*g.W/h.W,y=h.p.y*g.H/h.H;g.ring(x,y,16,ice,2);g.label('−10',x,y,10,ice)
 }
 for(let i=0;i<s.frames.length;i+=7){const {p,W,H}=s.frames[i];g.dot(p.x*g.W/W,p.y*g.H/H,2,'#80edfb74')}
 if(s.after>0&&!g.reduceMotion)g.ring(g.p.x,g.p.y,(.8-s.after)*min(g.W,g.H),ice,4)
}
// 36. Alien convoy: line up below the saucer and knock out its three locks.
function ufo(){return at(.5+.38*sin(g.age*.94),.09+.046*sin(g.age*1.62))}
const aligned=()=>abs(ufo().x-g.p.x)<42&&g.p.y>ufo().y+25;
function stepUFO(dt){
 s.beam=max(0,s.beam-dt);
 if(s.saved){if((s.timer-=dt)<=0)succeed();else g.hud('№95 НА СВОБОДЕ!');return}
 if(countdown(63,'СПАСЕНИЕ №95  '+s.hits+'/3'))return;
 g.hud('Стой под тарелкой и жми X');g.cool=95;
 wave(dt,1.12,8);g.actionLabel(s.cool>0?'X • '+s.cool.toFixed(1):aligned()?'X • ОГОНЬ!':'X • ПРИЦЕЛ');
 if((s.timer-=dt)<=0){
  s.timer=2.3;const v=ufo();for(const angle of [-.22,0,.22])g.shots.push({x:v.x,y:v.y+17,vx:130*sin(angle),vy:130*cos(angle),life:5,bad:true})
 }
}
function drawUFO(){
 if(s.saved)return;
 const {x,y}=ufo(),ok=aligned(),z=ok?ice:violet;
 g.box(x-42,y+10,84,max(0,g.H-y-75),z+'1a');g.ring(x,y-7,17,z,2);g.dot(x,y-7,15,'#33466e');
 g.box(x-32,y-6,64,14,black);g.box(x-28,y-5,56,11,z);
 for(let i=-1;i<=1;i++)g.dot(x+i*15,y,i+1<s.hits?3:5,i+1<s.hits?black:rose);
 if(g.draw95)g.draw95(x,y+29,Math.PI*.5,.058);else g.label('95',x,y+25,15,gold);
 if(s.beam>0)line(s.ray.x,s.ray.y,x,y,gold,5)
}
// 39. A local runner can visit the plates; an online partner submits one symbol
// at a time. No input is executed or interpreted as anything except 0, 1 or 2.
const signs=['◆','●','▲'], dyes=[ice,gold,rose];
const pads=()=>[at(.08,.76),at(.5,.3),at(.92,.76)];
function vaultStatus(){
 if(!g||g.tag!=='bank'||s.tag!=='bank'||!['play','won','pause','choose'].includes(g.state))return null;
 return {phase:s.hits,code:s.pattern[s.hits]??-1,pattern:s.pattern.slice(),locks:4,cleared:s.hits===4}
}
function pin(n,remote=false){
 if(!Number.isInteger(n)||n<0||n>2||g.state!=='play'||s.hits>=4||s.lockout>0)return false;
 s.player2||=remote;
 const pt=pads()[n];if(n===s.pattern[s.hits]){
  s.hits++;s.lockout=.24;g.score+=180;signal(pt,ice);
  if(s.hits===4){s.done=1.1;signal(at(.5,.55),gold,230)}
  else if(g.foes.length<12)g.spawn()
 }else{
  s.lockout=.68;signal(pt,rose,140);g.toast('ТРЕВОГА! +2 ОХРАННИКА');
  for(let i=0;i<2&&g.foes.length<14;i++){const e=g.spawn();e.guard=true;e.hp=e.maxHp=3}
 }
 return true
}
function remoteAction(name,n){
 return name==='vault'&&!!vaultStatus()&&pin(n,true)
}
window.KostyakMissions=Object.freeze({vaultStatus,remoteAction});
function stepBank(dt){
 s.lockout=max(0,s.lockout-dt);
 if(s.hits>=4){
  g.hud('ХРАНИЛИЩЕ ОТКРЫТО');if((s.done-=dt)<=0)succeed();return
 }
 if(countdown(88,'БАНК  '+s.hits+'/4'))return;
 g.hud(s.player2&&g.online?'Напарник у замков. Держи оборону!':'К знаку '+signs[s.pattern[s.hits]]+' и X • или жди напарника');
 wave(dt,.82,12,true);g.actionLabel('X • ЗАМОК');
 if(!s.player2&&(s.turret-=dt)<=0){
  s.turret=.93;const q=at(.5,.53),e=nearest(g.foes,q);if(!e)return;
  const a=Math.atan2(e.y-q.y,e.x-q.x);g.shots.push({...q,vx:290*cos(a),vy:290*sin(a),life:2,echo:true})
 }
}
function drawBank(){
 const u=at(.5,.53);const {x,y}=u;
 g.box(x-56,y-40,112,80,black);g.box(x-52,y-36,104,72,'#29505a');g.box(x-47,y-31,94,62,'#132f3c');
 if(s.hits>=4){for(let i=0;i<12;i++)g.dot(x+(i%4-1.5)*15,y+floor(i/4)*9,6,gold);text('КУШ!',u,gold,15,-15);return}
 g.ring(x,y+8,17,bone,2);g.dot(x,y+8,4,gold);
 for(let i=0;i<3;i++){const a=s.hits*1.7+i*TAU/3;line(x,y+8,x+cos(a)*15,y+8+sin(a)*15,bone,2)}
 s.pattern.forEach((v,i)=>{const dx=x-33+22*i;g.label(i<s.hits?'✓':signs[v],dx,y-18,15,i<s.hits?ice:i===s.hits?dyes[v]:'#918698');if(i===s.hits)g.box(dx-7,y-10,14,2,gold)});
 pads().forEach((pt,i)=>{halo(pt,dyes[i],24);text(signs[i],pt,dyes[i],21);if(dist(pt,g.p)<38)g.ring(pt.x,pt.y,34,ice,2)})
}
// 44. Join a breakaway faction and lead detached body parts against the other.
const flags=()=>[at(.12,.53),at(.88,.53)];
function organ(pt,kind,col,k=1){
 const {x,y}=pt;
 if(kind===1){
  line(x-7*k,y+5*k,x+7*k,y-5*k,col,4*k);
  for(const a of [-1,1]){g.dot(x+7*k*a,y-4*k*a,3*k,col);g.dot(x+5*k*a,y-7*k*a,3*k,col)}
 }else{
  line(x,y-9*k,x,y+9*k,col,3*k);
  for(let i=-1;i<2;i++)g.box(x-7*k,y+i*5*k,14*k,3*k,col)
 }
}
function join(faction){
 s.faction=faction;const strong=flags()[2-faction];s.target=addMob(strong,75,0);
 s.target.fort=true;s.target.r=22;
 for(let i=0;i<3;i++){
  const e={id:g.fracture.total++,x:g.p.x,y:g.p.y,a:i*2,k:faction===1?i%2:3,kick:.12,cd:.2};
  g.fracture.parts.push(e);s.lieutenants.push(e)
 }
 for(let i=0;i<6;i++){
  const q=addMob(at(faction===1?.61+.12*(i%3):.15+.12*(i%3),i>2?.82:.2),5,45);
  q.rebel=true
 }
 signal(g.p,ice)
}
function stepWar(dt){
 if(countdown(78,s.faction?'ШТАБ МЯТЕЖА • '+max(0,Math.ceil(s.target.hp)):'ВЫБЕРИ СТОРОНУ'))return;
 if(!s.faction){
  g.hud('Подойди к флагу и нажми X');g.actionLabel('X • ПРИСЯГА');return
 }
 if(s.target.hp<=0){succeed();return}
 g.hud(s.faction===1?'РУКИ • бей по штабу рёбер':'РЁБРА • бей по штабу рук');
 g.actionLabel(s.cool>0?'X • '+s.cool.toFixed(1):'X • ЗАЛП');
 if((s.nextMob-=dt)<=0&&g.foes.length<11){
  s.nextMob=1.5;const e=addMob({x:s.target.x,y:s.target.y},5,55,Math.random()<.4?'eye':'skull');e.rebel=true
 }
}
// 47. Recursion uses a smaller playfield each time, keeping the same controls.
function bounds(){
 const r=min(5,s.depth),w=min(g.W-38,570)-r*min(16,g.W*.04),h=min(g.H-225,465)-r*12;
 return {x:g.X-w/2,y:g.Y-h/2-3,w,h}
}
function terminal(exit=false){const b=bounds();return {x:g.X+b.w*(exit?-.34:.34),y:g.Y-3}}
function descend(){
 s.depth++;s.best=max(s.best,s.depth);
 const d=g.data('missions');if(!Number.isFinite(d.depth)||s.depth>d.depth){d.depth=s.depth;g.save()}
 g.p.x=g.X;g.p.y=g.Y;g.p.inv=max(1.3,g.p.inv);g.p.hp=min(5,g.p.hp+1);
 if(s.depth%2===1)g.p.power=min(9,g.p.power+1);
 g.shots=[];g.stars=[];
 const b=bounds();
 for(let i=0;i<min(4+s.depth,15);i++){
  const a=i*2.39996+s.depth*1.57;
  const e=addMob({x:g.X+cos(a)*(b.w*.46),y:g.Y+sin(a)*(b.h*.46)},min(16,1+s.depth),min(100,41+s.depth*5),i%4===2?'eye':'skull');
  e.virtual=true
 }
 signal(g.p,ice)
}
function stepPC(){
 if(!s.depth){
  g.hud('Найди ПК справа и нажми X');g.hud('Рекорд глубины: '+s.best);g.actionLabel('X • ВОЙТИ');return
 }
 const {x,y,w,h}=bounds();for(const v of [g.p,...g.foes]){
  v.x=clamp(v.x,x+13,x+w-13);v.y=clamp(v.y,y+13,y+h-13)
 }
 g.hud('ВНУТРИ ПК • '+s.depth+'  /  РЕКОРД '+s.best);
 if(g.foes.length){g.hud('Зачисти монитор • осталось '+g.foes.length);return}
 g.hud(s.depth>=3?'К ПК и X: слева выход, справа глубже':'К ПК справа и X • выход с глубины 3');
 g.actionLabel(s.depth>=3&&g.p.x<g.X?'X • ВЫЙТИ':'X • ГЛУБЖЕ')
}
function drawPC(){
 const {x,y,w,h}=bounds();
 if(s.depth){
  g.box(0,42,g.W,g.H-42,'#040b17ee');
  for(let i=min(s.depth,6);i>=0;i--){
   g.box(x-4-i*6,y-6-i*7,w+8+i*12,h+12+i*14,[ice,'#3bb9b8','#5c7ac4','#73598d'][i%4]);
   g.box(x-2-i*6,y-4-i*7,w+4+i*12,h+8+i*14,black)
  }
  g.box(x,y,w,h,['#242047','#123445','#1e3e2e'][s.depth%3]);
  for(let i=0;i<w;i+=20)g.box(x+i,y,1,h,'#72ffee21');
  for(let j=0;j<h;j+=20)g.box(x,y+j,w,1,'#72ffee21');
 }
 if(g.foes.some(e=>e.hp>0))return;
 for(const exit of s.depth>=3?[false,true]:[false]){
  const pt=terminal(exit),z=exit?gold:ice,u=pt.x,v=pt.y;
  halo(pt,z,26);g.box(u-16,v-14,32,23,z);g.box(u-13,v-11,26,17,black);
  g.box(u-3,v+7,6,6,z);g.box(u-11,v+12,22,3,z);
  if(exit)text('←',pt,gold,16,-2);else skull({x:u,y:v-2},z,1.5);
  text(exit?'НАРУЖУ':s.depth?'ГЛУБЖЕ':'ПК',pt,z,11,37)
 }
}
function action(api){
 if(api.state!=='play'||!s||api.tag!==s.tag||!modes.has(api.tag))return false;
 switch(s.tag){
  case 'dance-trial':tapDance();break;
  case 'solar-heist':
   if(s.sunState==='held'){const pt=sunAim();s.ball={x:pt.x,y:pt.y,t:0,from:{x:g.p.x,y:g.p.y}};s.sunState='thrown';g.tone(740,.38,.05,120)}
   break;
  case 'prophecy':{
   if(s.broadcast)break;
   const i=antennae().findIndex(pt=>dist(pt,g.p)<37);
   if(i<0)g.toast('ПОДОЙДИ К АНТЕННЕ');
   else if(!s.tv[i]){s.tv[i]=true;signal(antennae()[i],ice)}
   break
  }
  case 'rave-virus':{
   if(s.cool>0)break;
   const q=nearest(g.foes.filter(e=>e.hp>0));
   if(q){infect(q,g.p);s.cool=1.7;signal(q,ice)}
   break
  }
  case 'rewind':rewind();break;
  case 'rescue95':
   if(s.saved||s.cool>0)break;
   if(!aligned()){g.toast('ВСТАНЬ ПОД НЛО');break}
   s.beam=.24;s.ray={...g.p};s.cool=1.45;s.hits++;signal(ufo(),ice);
   if(s.hits===3){s.saved=true;s.timer=1.8;g.cool=0;g.p.inv=2;g.turbo()}
   break;
  case 'bank':{
   const i=pads().findIndex(pt=>dist(g.p,pt)<38);
   if(i<0)g.toast('НУЖНО ВСТАТЬ НА ЗНАК');else pin(i);
   break
  }
  case 'revolt':
   if(!s.faction){
    const i=flags().findIndex(pt=>dist(pt,g.p)<40);
    if(i<0)g.toast('ВСТАНЬ У ФЛАГА');else join(i+1)
   }else if(s.cool<=0){
    s.cool=3;for(const part of s.lieutenants){
     const a=Math.atan2(s.target.y-part.y,s.target.x-part.x);
     for(const d of [-.12,0,.12])g.shots.push({x:part.x,y:part.y,vx:385*cos(a+d),vy:385*sin(a+d),life:3,power:2,mult:1.5})
    }
    signal(g.p,ice)
   }
   break;
  case 'recursive':
   if(g.foes.length)break;
   if(s.depth>=3&&dist(g.p,terminal(true))<40)succeed();
   else if(dist(g.p,terminal())<40)descend();
   else g.toast('ПОДОЙДИ К МОНИТОРУ');
   break
 }
 return true
}
function step(api,dt){
 if(!s||api.tag!==s.tag||api.state!=='play')return;
 s.cool=max(0,s.cool-dt);
 if(api.all){stepRave(dt);return}
 if(!modes.has(s.tag))return;
 if(s.tag!=='rewind')noSpawns();
 switch(s.tag){
  case 'dance-trial':stepDance(dt);break;
  case 'solar-heist':stepSun(dt);break;
  case 'prophecy':stepTV(dt);break;
  case 'rave-virus':stepRave(dt);break;
  case 'rewind':stepTime(dt);break;
  case 'rescue95':stepUFO(dt);break;
  case 'bank':stepBank(dt);break;
  case 'revolt':stepWar(dt);break;
  case 'recursive':stepPC();break
 }
}
function arenaBack(api){
 if(!s||api.tag!==s.tag||(!api.all&&!modes.has(api.tag)))return;
 g.c.save();
 if(api.all)drawParty();
 else switch(s.tag){
  case 'dance-trial':drawDance();break;
  case 'solar-heist':drawSun();break;
  case 'prophecy':drawTV();break;
  case 'rave-virus':drawParty();break;
  case 'rewind':drawTime();break;
  case 'rescue95':drawUFO();break;
  case 'bank':drawBank();break;
  case 'revolt':
   if(!s.faction)flags().forEach((pt,i)=>{const z=i===0?ice:gold;halo(pt,z,27);organ(pt,i+1,z,1.5);text(i===0?'РУКИ':'РЁБРА',pt,z,13,42)});
   else for(const q of s.lieutenants)g.ring(q.x,q.y,14,ice,1);
   break;
  case 'recursive':drawPC();break
 }
 g.c.restore()
}
function foeStep(api,e,dt){
 if(e.judge||e.warden||e.fort)return true;
 if(e.dancer){
  const a=e.dancer*TAU/20+api.age*.17;
  const pt=at(.5+cos(a)*.46,.5+sin(a)*.45);e.x+=(pt.x-e.x)*dt*2.5;e.y+=(pt.y-e.y)*dt*2.5;
  return true
 }
}
function foeDamage(api,e){
 if(e.judge||e.dancer||e.warden&&!s.grenade)return 0
}
function foeDraw(api,e){
 if(e.judge){halo(e,e.judge%2?rose:ice,17);skull(e,e.judge%2?rose:ice);return true}
 if(e.warden){g.sprite('tooth',e.x,e.y,4,['',black,bone,rose,gold]);g.ring(e.x,e.y,29,gold,2);text('СТРАЖ',e,gold,10,-34);return true}
 if(e.rebel||e.fort){if(e.fort)halo(e,rose,23);organ(e,3-s.faction,e.flash>0?bone:rose,e.fort?1.8:1.15);return true}
 if(e.guard){skull(e,bone);g.box(e.x-10,e.y-10,20,5,'#5591b8');g.box(e.x-2,e.y-10,4,4,gold);return true}
}
window.KostyakSeason.register({id:'missions',title:'Задания',entries,hooks:{start,step,action,arenaBack,foeStep,foeDamage,foeDraw,shotStep}});
})();

