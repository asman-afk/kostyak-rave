// Absolute Madness: the city and the eight expeditions reachable on foot.
(()=>{'use strict';
const TAU=Math.PI*2,ink='#100d24',bone='#fff2cf',ice='#67f4ff',gold='#ffcb50',rose='#ff5882';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),pick=a=>a[Math.floor(Math.random()*a.length)];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const entries=[
 {id:'city',name:'Открытый мир бреда',desc:'Север: кладбище авто. Юго-запад: молочный океан. Восток: пустыня. Юг: дискотека. В центре город мёртвых.',button:'Выйти в город',action:a=>a.worldEnter()},
 {tag:'moai',name:'Восстание моаи',desc:'Заведи врагов под двойной лазер. Уходи с красной линии, пока статуя заряжается.',site:['Моаи',300,947,'#82e0d8','◩'],boss:'АРХЕОЛОГ БЕДЫ'},
 {tag:'sewer',name:'Канализация мультивселенной',desc:'Секретный унитаз на западе города. В каждом измерении свои законы. X: смыть вселенную ещё раз.',site:['Смыв № 404',185,410,'#a6fe78','?'],boss:'ВЕЛИКИЙ ВАНТУЗ'},
 {tag:'glitch',name:'Шизофрения движка',desc:'Пули падают вверх, монстры гуляют по потолку. Гони стены на врагов, чтобы их раздавить.',site:['Сбой физики',960,380,'#da9cff','↟'],boss:'ДВИЖОК 0.0'},
 {tag:'train',name:'Поезд в никуда',desc:'X рядом с поездом или рывок на крышу. Держись на вагонах: там двойной урон и бандиты.',site:['Поезд в никуда',1270,210,'#ec9958','⇆'],boss:'БЕЗБИЛЕТНИК'},
 {tag:'volcano',name:'Вулкан из кальция',desc:'Кости из кратера собираются в стрелков. Держись рядом с фиолетовыми метками, чтобы ускорить сборку.',site:['Вулкан',1620,946,'#ff8141','▲'],boss:'ПЕПЕЛЬНЫЙ ЗУБ'},
 {tag:'market',name:'Проклятый супермаркет',desc:'Увернись от тележек, победи кассира и подбери золотое молоко: полное здоровье и +1 к урону.',site:['Супермаркет',489,700,'#f1ef95','$'],boss:'ДИРЕКТОР СКИДОК'},
 {tag:'prism',name:'Психоделический разлом',desc:'Шесть стилей меняются раз в 10 секунд: пиксели, аниме, чертёж, VHS, пластилин и ASCII. X: перелистнуть.',site:['Психоделика',1225,1190,'#fe7ac5','✦'],boss:'МЁРТВЫЙ ПИКСЕЛЬ'},
 {tag:'living',name:'Карта тоже живая',desc:'Поймай удирающий район: он сбросит молоко. Здания шагают, а рулоны дорог сметают врагов.',site:['Живой квартал',630,1030,'#92dc84','▥'],boss:'МЭР-НЕБОСКРЁБ'}
];
for(const e of entries)if(e.tag){
 e.id=e.tag;e.config={label:e.name.toUpperCase(),name:e.boss,time:e.tag==='prism'?62:28};
}
const byTag=new Map(entries.filter(e=>e.tag).map(e=>[e.tag,e]));
function worldCreate(a){
 for(const e of byTag.values()){
   const [label,x,y,color,icon]=e.site;
   a.world.sites.push({id:'exp-'+e.id,kind:'expedition',tag:e.tag,label,x,y,color,icon,secret:e.tag==='sewer'});
 }
}
function worldInteract(a,o){
 if(o?.kind!=='expedition'||!byTag.has(o.tag))return false;
 const e=byTag.get(o.tag);a.start(e.tag,e.config);return true
}
const styles=['ПИКСЕЛИ','АНИМЕ','ЧЕРТЁЖ','VHS','ПЛАСТИЛИН','ASCII'];
const styleColor=['#693184','#f97193','#348cf9','#ba568c','#ad5941','#298365'];
let run=null;
function start(a){
 const tag=a.tag;
 run=null;
 if(!byTag.has(tag)&&tag!=='mutant'&&!a.all)return;
 run={tag,heads:[],headCd:.3,eruption:1.1,allies:[],hired:0,roof:false,cars:0,roofCd:0,bandit:1.6,
      receipt:[],cashier:1.7,carts:0,glass:0,shift:0,swap:0,phase:0,count:0,
      walls:[a.X*.45,a.W-a.X*.45],wallsCd:0,block:a.W*.25,roll:0,pursuit:0,
      runner:{x:a.W*.72,y:a.Y*.77},visited:0};
 if(tag==='sewer'||tag==='mutant')dimension(a);
}
function line(c,x1,y1,x2,y2,color,width=2){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
}
function nearest(a,x,y){
 let best=null,d=Infinity;
 for(const f of a.foes){if(f.hp<=0)continue;let n=Math.hypot(x-f.x,y-f.y);if(n<d){best=f;d=n}}
 return best
}
function shoot(a,x,y,to,speed,bad=false,power=1){
 if(!to||a.shots.length>260)return;
 const phi=Math.atan2(to.y-y,to.x-x);
 a.shots.push({x,y,vx:speed*Math.cos(phi),vy:speed*Math.sin(phi),bad,power,life:3})
}
// #9 / #49: independently combine a landscape, atmospheric speed and a physical law.
const laws=['РИКОШЕТ ПУЛЬ','МОЛОЧНЫЙ ДОЖДЬ','ПОРТАЛЫ НА КРАЯХ','МАГНИТ ДЛЯ ПУЛЬ','НЕВЕСОМОСТЬ'];
function dimension(a){
 const m=run,old=m.law,law=pick(laws.map((_,i)=>i).filter(i=>i!==old));
 m.law=law;m.tick=.55;m.swap=4;
 m.hue=Math.floor(Math.random()*360);m.rings=3+Math.floor(Math.random()*6);m.freq=.25+Math.random()*.7;
 m.name=pick(['КИСЛОТНЫЙ','ЛУННЫЙ','ЗАБЫТЫЙ','РТУТНЫЙ','КАРМАННЫЙ','ВИШНЁВЫЙ'])+' '+pick(['ЛЕС','КОСМОС','ОКЕАН','ЦИРК','ГОРОД','АД']);
 if(a.tag==='sewer'){
   a.p.inv=Math.max(a.p.inv,1);
   const spot=pick([[.22,.41],[.71,.55],[.31,.65],[.8,.36]]);
   a.p.x=spot[0]*a.W;a.p.y=spot[1]*a.H;
   a.burst(a.p.x,a.p.y,ice,10);a.tone(440,.34,.035,68,'sine')
 }
}
function lawsStep(a,dt){
 const m=run,p=a.p;
 if(m.law===1&&(m.tick-=dt)<=0){m.tick=3.7;if(a.stars.length<12)a.stars.push({x:30+Math.random()*(a.W-60),y:108+Math.random()*(a.H-205),life:8})}
 if(m.law===2&&p.dash>0){
   if(p.x<=18||p.x>=a.W-18){p.x=p.x<=18?a.W-24:24;p.inv=Math.max(p.inv,.45)}
   if(p.y<=57||p.y>=a.H-23){p.y=p.y<=57?a.H-29:61;p.inv=Math.max(p.inv,.45)}
 }
 if(a.tag==='sewer'){
   m.swap=Math.max(0,m.swap-dt);
   a.actionLabel(m.swap>0?'X • '+Math.ceil(m.swap):'X • СМЫТЬ');
 }
}
function shotStep(a,s,dt){
 if(!run)return;
 if(a.tag==='glitch'){s.vy-=dt*(s.bad?135:245);return}
 const law=run.law;
 if(law===undefined)return;
 if(law===4){s.vy-=dt*(s.bad?90:160);return}
 if(s.bad)return;
 if(law===0||law===2){
   if((s.hops||0)>=3)return;
   const ox=s.x<3&&s.vx<0||s.x>a.W-3&&s.vx>0,oy=s.y<45&&s.vy<0||s.y>a.H-3&&s.vy>0;
   if(ox||oy)s.hops=(s.hops||0)+1;
   if(ox){if(law===0)s.vx*=-1;else s.x=s.x<3?a.W-4:4}
   if(oy){if(law===0)s.vy*=-1;else s.y=s.y<45?a.H-4:46}
 }else if(law===3&&!s.echo){
   const f=nearest(a,s.x,s.y);if(!f)return;
   const sp=Math.hypot(s.vx,s.vy),d=distance(s,f)||1,k=Math.min(1,dt*7);
   s.vx+=(sp*(f.x-s.x)/d-s.vx)*k;s.vy+=(sp*(f.y-s.y)/d-s.vy)*k
 }
}
function drawDimension(a){
 const {c,W,H,X,Y}=a,m=run,h=m.hue,t=a.reduceMotion?0:a.age*m.freq;
 const g=c.createLinearGradient(0,0,W,H);
 g.addColorStop(0,'hsl('+h+' 45% 13%)');g.addColorStop(1,'hsl('+(h+68)+' 60% 21%)');
 a.box(0,0,W,H,g);c.save();c.translate(X,Y);c.rotate(t*.12);
 for(let i=0;i<m.rings;i++){
   const r=30+((i+t*.4)%m.rings)*Math.max(X,Y)/m.rings;
   c.beginPath();for(let j=0;j<=m.rings+2;j++){const q=TAU*j/(m.rings+2)+i*.14;c.lineTo(Math.cos(q)*r,Math.sin(q)*r)}
   c.strokeStyle='hsl('+(h+60+i*4)+' 70% 55% / 38%)';c.lineWidth=2;c.stroke()
 }
 c.restore();
 if(a.tag==='mutant')a.label(m.name+' • '+laws[m.law],X,H-66,Math.min(11,W/36),'#f2dcff');
 if(m.law===2)for(const x of [4,W-8])a.box(x,55,4,H-110,'#94eefa88');
}
// #8: a landing marker, two sight lines, a locked beam then a single damage event.
function headsStep(a,dt){
 const m=run;
 if((m.headCd-=dt)<=0&&m.heads.length<(a.all?1:3)){
   m.headCd=a.all?10:3;
   const x=clamp(a.W*.5+(a.p.x>a.X?-1:1)*a.W*(.2+Math.random()*.16),28,a.W-28);
   const y=clamp(a.H*.5+(Math.random()-.5)*.5*a.H,114,a.H-120);
   m.heads.push({x,y,age:0,dir:0})
 }
 for(const h of m.heads){
   h.age+=dt;
   if(h.age<1.9){
     const to=a.all?(nearest(a,h.x,h.y)||a.p):a.p;
     h.dir=Math.atan2(to.y-h.y,to.x-h.x)
   }
   if(!h.landed&&h.age>=.86){h.landed=true;a.burst(h.x,h.y,'#a0a5c6',7);a.tone(118,.18,.025,44,'sine')}
   if(!h.fired&&h.age>=2.68){
     h.fired=true;
     const nx=Math.cos(h.dir),ny=Math.sin(h.dir);
     const hit=(f,r)=>{const dx=f.x-h.x,dy=f.y-h.y;return nx*dx+ny*dy>=-r&&Math.abs(ny*dx-nx*dy)<r+9};
     for(const f of a.foes)if(f.hp>0&&hit(f,f.r))a.hurt(f,f===a.boss?16:12);
     if(!a.all&&hit(a.p,9))a.damage();
     a.tone(780,.26,.035,110,'triangle')
   }
 }
 m.heads=m.heads.filter(h=>h.age<3.52)
}
function drawHeads(a){
 const {c}=a;
 for(const h of run.heads){
   const fall=Math.max(0,1-h.age/.86),x=h.x,y=h.y-(a.reduceMotion?0:fall*fall*h.y);
   const light=a.all?ice:rose;
   if(fall)a.ring(x,h.y,18+fall*17,'#afabca',2);
   if(h.age>1.02&&h.age<3.07){
     const d=a.W+a.H,nx=Math.cos(h.dir),ny=Math.sin(h.dir);
     for(const side of [-7,7]){
       const u=x+side,v=y-3;
       c.save();if(!h.fired)c.setLineDash(h.age<1.9?[3,8]:[9,4]);
       line(c,u,v,u+nx*d,v+ny*d,h.fired?light:light+'bb',h.fired?7:2);
       if(h.fired)line(c,u,v,u+nx*d,v+ny*d,bone,2);
       c.restore()
     }
   }
   c.save();c.translate(x,y);if(h.age>3.08)c.globalAlpha=Math.max(0,(3.52-h.age)/.44);
   a.box(-18,-22,36,49,ink);a.box(-15,-20,30,44,'#736985');a.box(-12,-19,10,41,'#948da1');
   a.box(-18,-16,34,8,'#b6b1ba');a.box(-14,-7,27,9,ink);
   for(const i of [-10,5])a.box(i,-5,6,4,h.age>1.9?bone:light);
   a.box(-4,-10,8,20,'#b7adbc');a.box(-7,7,13,4,'#d2c9c8');a.box(-9,15,19,4,ink);
   c.restore()
 }
}
// #32: loose bones converge on an assembly point; allies acquire real targets.
function volcanoStep(a,dt){
 const m=run;
 if((m.eruption-=dt)<=0){
   m.eruption=a.all?14:4.1;
   const limit=a.all?2:5;
   if(m.allies.length>=limit)m.allies.shift();
   m.allies.push({x:42+Math.random()*(a.W-84),y:145+Math.random()*(a.H-255),age:0,cd:.25,awake:false});
   a.burst(a.X,115,gold,10);a.tone(65,.28,.04,120,'triangle')
 }
 for(const h of m.allies){
   h.age+=dt*(distance(h,a.p)<48?1.75:1);
   if(h.age<2)continue;
   if(!h.awake){h.awake=true;m.hired++;a.burst(h.x,h.y,ice,7)}
   if((h.cd-=dt)<=0){
     h.cd=.82;shoot(a,h.x,h.y,nearest(a,h.x,h.y),360,false,1.3)
   }
 }
}
function drawVolcano(a){
 const {c,X}=a;
 if(!a.all){
   for(let j=0;j<11;j++){a.box(X-19-j*5,111+j*5,38+j*10,5,j%2?'#773345':'#9d443c');a.box(X-8+j,111+j*5,13,5,'#fc8931')}
   a.box(X-20,107,40,6,'#ffca63');a.box(X-14,107,27,3,'#ff7436');
 }
 for(const h of run.allies){
   if(h.awake){
     a.ring(h.x,h.y,16,'#56fbf688',1);
     a.sprite('skull',h.x,h.y-5,2,['',ink,bone,ice]);a.box(h.x-6,h.y+4,12,4,ice);
     for(const s of [-6,4])a.box(h.x+s,h.y+8,3,5,bone);
   }else{
     const p=Math.min(1,h.age/1.4);
     a.ring(h.x,h.y,18,'#c286ff',2);
     for(let j=0;j<6;j++){
       const d=TAU*j/6+h.age,r=28*(1-h.age/2);
       const x=a.reduceMotion?h.x+Math.cos(d)*15:X*(1-p)+p*h.x+r*Math.cos(d);
       const y=a.reduceMotion?h.y+Math.sin(d)*15:110*(1-p)+p*h.y-63*Math.sin(Math.PI*p)+r*Math.sin(d);
       c.save();c.translate(x,y);c.rotate(d);a.box(-6,-1,12,3,bone);for(const k of [-6,4])a.box(k,-3,3,7,bone);c.restore()
     }
   }
 }
}
// #11: mobile walls flee the player and squash hostile units. Inverted walkers fire downwards.
function glitchStep(a,dt){
 const m=run;
 for(let i=0;i<2;i++){
   const x=m.walls[i],sgn=i?1:-1;
   const to=clamp((i?.77:.23)*a.W+Math.sin(a.age*.95)*24+(Math.abs(a.p.x-x)<88?sgn*108:0),12,a.W-12);
   m.walls[i]=x+Math.sign(to-x)*Math.min(Math.abs(to-x),dt*205);
 }
 if((m.wallsCd-=dt)<=0){
   m.wallsCd=.42;
   for(const f of a.foes)if(f.hp>0&&m.walls.some(x=>Math.abs(f.x-x)<f.r+4)&&f.y>112&&f.y<a.H-94)a.hurt(f,2)
 }
}
function drawGlitch(a){
 for(const x of run.walls){
   a.box(x-5,110,10,a.H-201,'#36e1e899');
   for(let y=114;y<a.H-95;y+=22)a.box(x-3,y,6,10,'#9fffff');
 }
 for(let x=0;x<a.W;x+=31)a.box(x,99,26,4,'#cf89ff');
 for(let i=0;i<12;i++)a.label('↑',a.W*(.05+i%6*.18),a.reduceMotion?a.Y+i%2*65:a.H-(a.age*54+i*41)%a.H,22,'#6b5396')
}
function enemy(a,e,big){
 if(!run||big)return;
 if(a.tag==='glitch'&&++run.count%3===0){
   e.worldRole='ceiling';e.y=116;e.x=run.count%2?14:a.W-14;e.cd=1.2;e.side=e.x<40?1:-1
 }else if(a.tag==='market'&&++run.count%2===1){
   e.worldRole='cart';e.speed=137;e.r=14;e.cd=.45;e.hp=e.maxHp=3;run.carts++
 }
}
function foeStep(a,e,dt){
 if(!run||!e.worldRole)return false;
 switch(e.worldRole){
   case 'ceiling':
     e.x=clamp(e.x+e.side*95*dt,12,a.W-12);e.y=116;
     if(e.x===12||e.x===a.W-12)e.side*=-1;
     if((e.cd-=dt)<=0){e.cd=2.3;shoot(a,e.x,e.y,a.p,210,true)}return true;
   case 'cart':
     if((e.cd-=dt)<=0||e.heading===undefined){e.heading=Math.atan2(a.p.y-e.y,a.p.x-e.x);e.cd=.84}
     e.x+=Math.cos(e.heading)*e.speed*dt;e.y+=Math.sin(e.heading)*e.speed*dt;return true;
   case 'cashier':{
     const dir=Math.atan2(a.p.y-e.y,a.p.x-e.x);
     if(distance(a.p,e)>123){e.x+=Math.cos(dir)*54*dt;e.y+=Math.sin(dir)*54*dt}
     if((e.cd-=dt)<=0){
       e.cd=2.5;for(const q of [-.24,0,.24])shoot(a,e.x,e.y,{x:e.x+Math.cos(dir+q),y:e.y+Math.sin(dir+q)},103,true)
     }return true
   }
   case 'bandit':
     if(!run.roof)return false;
     e.x+=Math.sign(a.p.x-e.x)*e.speed*dt;e.y+=(a.p.y-e.y)*dt*3;
     if((e.cd-=dt)<=0){e.cd=2.4;shoot(a,e.x,e.y,a.p,114,true)}
     return true;
 }
 return false
}
function foeDraw(a,e){
 if(!run)return false;
 const {x,y}=e,{c}=a,skin=e.flash>0?'#fff':gold;
 switch(e.worldRole){
   case 'ceiling':
     c.save();c.translate(x,y);c.scale(1,-1);a.sprite('skull',0,0,2,['',ink,skin]);a.box(-5,8,3,6,ice);a.box(3,8,3,6,ice);c.restore();return true;
   case 'cart':
     c.save();c.translate(x,y);if(Math.cos(e.heading||0)<0)c.scale(-1,1);
     a.box(-14,-12,27,21,ink);a.box(-19,-15,9,4,rose);a.box(-12,-10,23,15,skin);
     for(let i=-10;i<11;i+=6)a.box(i,-7,3,10,'#633348');
     a.box(-4,-7,13,4,rose);a.dot(-8,10,4,ice);a.dot(8,10,4,ice);c.restore();return true;
   case 'cashier':
     a.sprite('skull',x,y-6,4,['',ink,skin]);a.box(x-17,y+8,34,13,'#c8376f');
     a.box(x-10,y+10,15,5,bone);a.box(x-21,y-30,42,4,ink);a.box(x-21,y-30,42*e.hp/e.maxHp,4,rose);
     a.label('КАССИР',x,y-38,10,gold);return true;
   case 'bandit':
     a.sprite('skull',x,y,3,['',ink,skin]);a.box(x-15,y-5,30,6,rose);a.box(x+12,y-7,6,3,rose);return true
 }
 if(a.tag==='prism'&&styleIndex(a)!==3)return styleFoe(a,e);
 return false
}
function marketStep(a,dt){
 const m=run;
 if((m.cashier-=dt)<=0&&a.foes.length<344&&!a.foes.some(f=>f.hp>0&&f.worldRole==='cashier')){
   m.cashier=7.2;
   const f=a.spawn(false);Object.assign(f,{worldRole:'cashier',hp:14,maxHp:14,r:19,cd:1,x:a.p.x>a.X?36:a.W-36,y:a.Y*.77})
 }
 for(const v of m.receipt){
   v.life-=dt;
   if(distance(v,a.p)<28){
     v.life=0;m.glass++;a.p.hp=Math.max(5,a.p.hp);a.p.power+=1;a.p.inv=Math.max(a.p.inv,1.8);
     a.burst(v.x,v.y,gold,16);a.toast('ЛЕГЕНДАРНОЕ МОЛОКО • +1 УРОН');a.tone(333,.22,.04,880)
   }
 }
 m.receipt=m.receipt.filter(v=>v.life>0)
}
function kill(a,e){
 if(a.tag==='market'&&run&&e.worldRole==='cashier')run.receipt.push({x:clamp(e.x,30,a.W-30),y:clamp(e.y,114,a.H-90),life:14})
}
function drawMarket(a){
 for(let x=8;x<a.W;x+=90){
   a.box(x,101,78,31,'#221c32');a.box(x,129,78,4,'#692f4a');
   for(let j=0;j<6;j++)a.box(x+5+j*12,106+j%2*4,8,19-j%2*4,['#a75071','#589599','#ba813c'][j%3])
 }
 for(const v of run.receipt){a.ring(v.x,v.y,21,gold);a.sprite('milk',v.x,v.y,3,['',ink,bone,gold,'#ac6313']);a.label('+1',v.x,v.y-26,10,gold)}
}
function board(a){
 const m=run;
 if(m.roofCd>0)return;
 if(!m.roof&&Math.abs(a.p.y-a.Y)>101){a.toast('ПОДОЙДИ К ПОЛОСЕ ПОЕЗДА');return}
 m.roof=!m.roof;m.roofCd=.55;
 a.p.y=a.Y+(m.roof?0:86);a.p.inv=Math.max(a.p.inv,.58);
 a.tone(m.roof?220:410,.16,.04,m.roof?660:160);a.burst(a.p.x,a.p.y,gold,8)
}
function trainStep(a,dt){
 const m=run;
 m.roofCd=Math.max(0,m.roofCd-dt);
 if(!m.roof&&a.p.dash>0&&Math.abs(a.p.y-a.Y)<65)board(a);
 if(m.roof){
   if(Math.abs(a.p.y-a.Y)>70){m.roof=false;m.roofCd=.65}
   else if((m.bandit-=dt)<=0&&a.foes.length<344&&a.foes.filter(f=>f.hp>0&&f.worldRole==='bandit').length<8){
     m.bandit=2.6;const f=a.spawn(false);
     Object.assign(f,{worldRole:'bandit',x:a.p.x>a.X?4:a.W-4,y:a.Y,r:14,cd:1.3,hp:5,maxHp:5,speed:98});
   }
 }
 m.cars+=dt*180;
 a.actionLabel(m.roof?'X • СПРЫГНУТЬ':'X • НА КРЫШУ')
}
function fire(a,s){if(a.tag==='train'&&run?.roof)s.mult=(s.mult||1)*2}
function drawTrain(a){
 const y=a.Y,t=a.reduceMotion?0:run.cars,roof=run.roof;
 if(roof)for(let i=0;i<20;i++)a.box(a.W-((i*73+t*1.8)%(a.W+75)),50+(i*113)%(a.H-85),66,3,'#b794c764');
 a.box(0,y-58,a.W,116,'#121021');
 for(let i=-1;i<a.W/166+1;i++){
   const x=i*166+(roof||a.reduceMotion?0:t%166);
   a.box(x,y-50,160,99,'#583947');a.box(x+3,y-47,154,89,roof?'#93542f':'#455168');
   for(const k of [-44,38])a.box(x+4,y+k,152,4,roof?gold:ice);
   for(let j=0;j<5;j++){
     const k=x+9+j*30;
     a.box(k,y-32,24,64,'#221637');a.box(k+2,y-30,20,60,roof?'#623646':'#29344c');
     if(!roof)a.box(k+3,y+12,18,14,j%2?'#6da5b5':'#bba070')
   }
   a.label('∞',x+80,y,23,roof?gold:'#90a3ac')
 }
}
function livingStep(a,dt){
 const m=run,r=m.runner,p=a.p,d=distance(r,p);
 m.roll=(m.roll+dt*119)%(a.W+70);
 const rollX=m.roll-35;
 for(const f of a.foes)if(f.hp>0&&Math.abs(f.y-a.Y)<35+f.r&&Math.abs(f.x-rollX)<14+f.r&&f.rollTime!==Math.floor(a.age)){
   f.rollTime=Math.floor(a.age);a.hurt(f,5)
 }
 if(d<37){
   m.visited++;a.stars.push({x:r.x,y:r.y,life:9});a.burst(r.x,r.y,ice,10);a.tone(220,.21,.04,660);
   r.x=p.x<a.X?a.W-43:43;r.y=p.y<a.Y?a.H-127:134;
 }else{
   const phi=Math.atan2(r.y-p.y,r.x-p.x)+(d<161?.55:1.8),step=(d<161?117:64)*dt;
   r.x=clamp(r.x+Math.cos(phi)*step,39,a.W-39);r.y=clamp(r.y+Math.sin(phi)*step,136,a.H-100)
 }
}
function drawLiving(a){
 const m=run,t=a.reduceMotion?0:a.age,r=m.runner,x=m.roll-35;
 a.box(x,a.Y-31,a.W-x,62,'#231d3c');
 for(let i=x;i<a.W;i+=32)a.box(i,a.Y-2,14,4,'#bd963e');
 a.box(x-15,a.Y-32,30,64,'#68466b');for(let y of [a.Y-32,a.Y+32]){a.dot(x,y,15,ink);a.ring(x,y,11,gold,3);a.ring(x,y,5,'#927279')}
 for(let i=0;i<5;i++){
   const u=i?r.x+Math.cos(t*1.6+i*1.57)*26:r.x,v=i?r.y+Math.sin(t*1.6+i*1.57)*16:r.y;
   const h=i?22:38;
   for(const k of [-1,1])a.box(u+k*6,v+6+k*Math.sin(t*12)*3,4,10,ice);
   a.box(u-11,v-h+10,22,h,ink);a.box(u-9,v-h+12,18,h-4,i?'#53638d':'#873e92');
   for(let j=0;j<4;j++)a.box(u-6+(j%2)*7,v-6+Math.floor(j/2)*7,4,4,gold);
 }
 a.label('ЛОВИ!',r.x,r.y-43,11,ice)
}
// #40 uses procedural linework and sprites. No pixel readback or full-screen flashes.
const styleIndex=a=>(Math.floor(a.age/10)+run.shift)%6;
function drawStyle(a){
 const i=styleIndex(a),{c,W,H,X,Y}=a,t=a.reduceMotion?0:a.age;
 c.save();
 if(a.all)c.globalAlpha=.24;
 a.box(0,42,W,H,styleColor[i]+'38');
 if(i===0){
   for(let y=60;y<H;y+=30)for(let x=0;x<W;x+=30)
     if((x+y)%90===0)a.box(x,y,25,25,'#a967db2b')
 }else if(i===1){
   for(let j=0;j<66;j++){
     const q=TAU*j/66,r=.56+.16*Math.cos(j*31.52+t*.6),u=X*Math.cos(q),v=Y*Math.sin(q);
     line(c,X+u*r,Y+v*r,X+u*1.55,Y+v*1.55,j%3?'#e997b849':'#ffde9466',1+j%4)
   }
 }else if(i===2){
   a.box(0,43,W,H,'#003f7990');
   for(let x=0;x<W;x+=19)a.box(x,43,1,H,'#86eaff55');
   for(let y=43;y<H;y+=19)a.box(0,y,W,1,'#86eaff55');
   a.ring(X,Y,96,ice+'66',1);a.ring(X,Y,106,ice+'66',1);
   a.label('R = 106',X+58,Y-84,10,ice)
 }else if(i===3){
   for(let y=42;y<H;y+=5)a.box(0,y,W,2,'#150c2447');
   for(let j=0;j<3;j++)a.box(0,50+(j*5+t*19)%(H-50),W,2,'#a1eaff44');
   if(!a.all)a.label('► PLAY  4:3',12,116,12,'#c7d4ff','left')
 }else if(i===4){
   for(let j=0;j<44;j++){
     const x=j*157%W,y=j*43%H,r=6+j%18;
     a.dot(x+3,y+4,r,'#1c0b24');a.dot(x,y,r,'#673655');a.dot(x-r*.38,y-r*.45,r*.24,'#ae6d79')
   }
 }else{
   c.font='12px monospace';c.fillStyle='#73fbb543';c.textAlign='left';
   for(let y=65;y<H;y+=24)c.fillText(' /01#.. +>< #/0 ; ..0+ '.repeat(Math.ceil(W/142)),0,y)
 }
 c.restore()
}
function styleFoe(a,e){
 const i=styleIndex(a),{x,y,r}=e,big=e===a.boss,k=big?7:2,color=e.flash>0?'#fff':big?bone:rose;
 if(i===0)a.sprite(e.id,x,y,k+1,['',ink,color,gold,ice]);
 else if(i===1){
   a.dot(x,y,r+3,ink);a.dot(x,y,r,color);
   for(const side of [-1,1]){line(a.c,x+side*r*.79,y-r*.38,x+side*r*.1,y,ink,3);a.dot(x+side*r*.45,y+r*.13,r*.2,bone)}
 }else if(i===2){
   a.ring(x,y,r+4,ice,1);a.sprite(e.id,x,y,k,['','#173d6a',bone,ice,rose]);
   line(a.c,x-r-7,y-r-4,x+r+7,y-r-4,ice,1)
 }else if(i===4){
   a.dot(x+2,y+4,r+2,ink);a.dot(x,y,r+1,color);a.dot(x-r*.36,y-r*.57,r*.22,'#ffcfb7');
   for(const side of [-1,1]){a.dot(x+side*r*.4,y,r*.27,bone);a.dot(x+side*r*.4,y,r*.14,ink)}
 }else if(i===5){a.label(e.id==='eye'?'(@)':big?'[##]':'{x}',x,y,big?30:15,big?gold:'#91f6a9')}
 else return false;
 return true
}
function step(a,dt){
 if(!run)return;
 if(a.all){headsStep(a,dt);volcanoStep(a,dt);return}
 switch(a.tag){
   case 'moai':headsStep(a,dt);break;
   case 'mutant':case 'sewer':lawsStep(a,dt);break;
   case 'glitch':glitchStep(a,dt);break;
   case 'train':trainStep(a,dt);break;
   case 'volcano':volcanoStep(a,dt);break;
   case 'market':marketStep(a,dt);break;
   case 'prism':a.actionLabel('X • СТИЛЬ');break;
   case 'living':livingStep(a,dt);break;
 }
}
function action(a){
 if(!run)return false;
 if(a.tag==='sewer'){if(!run.swap)dimension(a);return true}
 if(a.tag==='train'){board(a);return true}
 if(a.tag==='prism'){
   if(a.age-run.phase>=.5||!run.shift){run.phase=a.age;run.shift++}
   return true
 }
 return false
}
function arenaBack(a){
 if(!run)return;
 a.c.save();
 if(a.all){drawStyle(a);drawVolcano(a);drawHeads(a)}
 else switch(a.tag){
   case 'moai':drawHeads(a);break;
   case 'mutant':case 'sewer':drawDimension(a);break;
   case 'glitch':drawGlitch(a);break;
   case 'train':drawTrain(a);break;
   case 'volcano':drawVolcano(a);break;
   case 'market':drawMarket(a);break;
   case 'prism':drawStyle(a);break;
   case 'living':drawLiving(a);break;
 }
 a.c.restore()
}
function arenaFront(a){
 if(!run||a.all)return;
 switch(a.tag){
   case 'moai':a.hud('ЗАМАНИ ВРАГА ПОД ЛУЧ И ОТСКОЧИ');break;
   case 'sewer':a.hud(run.name+' • '+laws[run.law]);break;
   case 'glitch':a.hud('СТЕНЫ БЕГУТ ОТ ТЕБЯ • ГРАВИТАЦИЯ ↑');break;
   case 'train':a.hud(run.roof?'НА КРЫШЕ • УРОН ×2':'РЫВОК НА ПОЕЗД ИЛИ X РЯДОМ');break;
   case 'volcano':a.hud('СТРЕЛКИ: '+run.allies.filter(x=>x.awake).length+' • СТОЙ РЯДОМ ДЛЯ СБОРКИ');break;
   case 'market':a.hud('МОЛОКО: '+run.glass+' • ОХОТА НА КАССИРОВ');break;
   case 'prism':a.hud(styles[styleIndex(a)]+' • СМЕНА ЧЕРЕЗ '+Math.ceil(10-a.age%10)+' С');break;
   case 'living':a.hud('ПОЙМАЙ КВАРТАЛ • ПОЙМАНО: '+run.visited);break;
 }
}
KostyakSeason.register({id:'world',title:'Мир',entries,hooks:{worldCreate,worldInteract,start,step,shotStep,enemy,foeStep,foeDraw,kill,fire,action,arenaBack,arenaFront}});
})();

