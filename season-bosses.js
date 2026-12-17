/* Костяк • Абсолютное безумие • Семь арен. State is per enemy, so no timers
   or handlers survive a retry. All windows, warnings and props are in canvas. */
(() => {
'use strict';
const INK='#150e2c', BONE='#fff5d8', HOT='#ff5077', GOLD='#ffc349', ICE='#61fff1', VIOLET='#9c77ff';
const TAU=Math.PI*2, {sin,cos,hypot,atan2,min,max,abs}=Math;
const clamp=(n,a,b)=>max(a,min(n,b)), aim=(e,p)=>atan2(p.y-e.y,p.x-e.x);
const roster=[
 ['jaw','Челюсть апокалипсиса','Уходи с размеченной полосы. С каждым укусом зубы захватывают всё больше карты.','ЧЕЛЮСТЬ АПОКАЛИПСИСА'],
 ['moon','Луна упала','Уйди из кратера до удара. После посадки Луна отрастит ноги и бросится в погоню.','ЛУНА НА НОЖКАХ'],
 ['chicken','Курица божественного уровня','Любое попадание растит цыплёнка. На восьмом он превращается в звёздного бога.','ЦЫПЛЁНОК'],
 ['phone','Босс: твой телефон','Уклоняйся от спама и покинь окно рекламы до окончания обратного отсчёта.','ТЕЛЕФОН • 1% ЗАРЯДА'],
 ['cat','Коробка с краю мира','Что-то мурлычет. Вскрой коробку выстрелом и бей вдвое сильнее, пока секретный босс спит.','НЕ ОТКРЫВАТЬ'],
 ['mirror','Зеркальный Костяк','Двойник копирует оружие, рывок и рейв. Меняй направление, чтобы сбить ему прицел.','ЗЕРКАЛЬНЫЙ КОСТЯК'],
 ['developer','Разработчик','Каждые несколько секунд выходит новый патч оружия, а из кода лезут недоделанные монстры.','РАЗРАБОТЧИК']
];
const entries=roster.map(([tag,name,desc])=>({id:tag,tag,name,desc}));
const names=Object.fromEntries(roster.map(([id,,,name])=>[id,name]));
const patches=['ПУЛИ ×0,55 • УРОН ×2','РАЗБРОС ±18° • ПУЛИ ×1,4','ОТСКОК ОТ СТЕН ×2'];
const spam=['+99','ПИНГ!','1%','-70%','СПАМ','2 ГБ'];
const ads=['МОЛОКО БЕЗ СМС','СКИДКА НА ЗУБЫ','КУПИ ВТОРОЙ ЧЕРЕП','КАЛЬЦИЙ В КРЕДИТ'];
const caught=(p,x,y,r)=>hypot(p.x-x,p.y-y)<r+7;
function frame(c,x,y,w,h,r,fill,stroke=INK,l=2){
 c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
 paint(c,fill,stroke,l)
}
function paint(c,fill,stroke,l=2){
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke()}
}
function oval(c,x,y,r,h,fill,stroke,l=2,angle=0){
 c.beginPath();c.ellipse(x,y,r,h,angle,0,TAU);paint(c,fill,stroke,l)
}
function path(c,coords,stroke,width=2,fill){
 c.beginPath();c.moveTo(coords[0],coords[1]);
 for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
 if(fill)c.closePath();paint(c,fill,stroke,width)
}
function text(c,s,x,y,w=120,size=11,color=BONE){
 c.font='900 '+size+'px monospace';c.textAlign='center';c.textBaseline='middle';
 c.lineWidth=3;c.strokeStyle=INK;c.strokeText(s,x,y,w);c.fillStyle=color;c.fillText(s,x,y,w)
}
function star(c,x,y,r,col){
 path(c,[x,y-r,x+r*.22,y-r*.23,x+r,y,x+r*.22,y+r*.23,x,y+r,x-r*.22,y+r*.23,x-r,y,x-r*.22,y-r*.23],null,0,col)
}
function pupils(c,x,y,r,col,look){
 for(const sign of [-1,1]){
  oval(c,x*sign,y,r,r+1,INK);
  oval(c,x*sign+look*1.4,y,r*.45,r*.55,col);
  oval(c,x*sign-1,y-r*.49,r*.22,r*.22,'#fff')
 }
}

function launch(a,e,angle,speed,special){
 if(a.shots.length>=300)return;
 a.shots.push({x:e.x,y:e.y,vx:cos(angle)*speed,vy:sin(angle)*speed,bad:true,life:6,...special})
}
function fan(a,e,dir,n,gap,speed,props){
 for(let i=0;i<n;i++)launch(a,e,dir+(i-(n-1)*.5)*gap,speed,props)
}
function nova(a,e,n,phase,speed,props){
 for(let i=0;i<n;i++)launch(a,e,phase+TAU*i/n,speed,props)
}
function glide(e,x,y,dt,speed){
 const dx=x-e.x,dy=y-e.y,amt=min(1,dt*speed/max(.1,hypot(dx,dy)));
 e.x+=dx*amt;e.y+=dy*amt
}
function inside(a,e){
 e.x=clamp(e.x,e.r+4,a.W-e.r-4);e.y=clamp(e.y,69+e.r,a.H-e.r-62)
}
function state(a){
 return a.boss?.madBoss
}
function alarm(s,kind,x,y,lifetime,options){
 s.warn={kind,x,y,left:lifetime,total:lifetime,...options}
}
function spawnDraft(a,e,index){
 if(a.foes.length>=344||a.foes.filter(f=>f.draft&&f.hp>0).length>=12)return;
 const f=a.spawn(false);
 if(!f)return;
 const dir=aim(e,a.p)+index*1.24;
 f.x=clamp(e.x+cos(dir)*58,14,a.W-14);f.y=clamp(e.y+sin(dir)*58,82,a.H-66);
 f.draft=true;f.id=index<0?'eye':'skull';f.hp=f.maxHp=3;f.cd=1.4;f.speed=index<0?57:89;
 a.burst(f.x,f.y,ICE,6)
}
function adArea(a,s){
 const w=min(168,a.W*.41),h=73;
 alarm(s,'phone',clamp(a.p.x,w/2+4,a.W-w/2-4),clamp(a.p.y,69+h/2,a.H-60-h/2),1.48,{w,h,title:ads[s.turn%ads.length]})
}
function jawLane(a,s){
 const vertical=s.turn%2!==0,span=vertical?a.W:a.H-42;
 const w=min(span*.44,75+s.turn*12);
 alarm(s,'jaw',a.p.x,a.p.y,s.guest?1.35:1.15,{vertical,w})
}
function swat(a,s){
 const x=clamp(a.p.x,40,a.W-40),y=clamp(a.p.y,92,a.H-76);
 alarm(s,'cat',x,y,1.04,{side:x<a.X?-1:1})
}
function impact(a,e,s,w){
 const p=a.p;
 switch(w.kind){
 case 'jaw':{
  const hit=(o)=>abs(w.vertical?o.x-w.x:o.y-w.y)<w.w/2+3;
  if(hit(p))a.damage();
  if(!s.guest){
   for(const f of a.foes)if(f!==e&&f.hp>0&&hit(f))a.hurt(f,7);
   for(const k of a.stars)if(hit(k))k.life=0
  }
  a.tone(160,.18,.04,42,'sawtooth');break
 }
 case 'moon':
  if(!s.guest){e.x=w.x;e.y=w.y;inside(a,e);s.legs=true}
  if(caught(p,w.x,w.y,w.r))a.damage();
  nova(a,w,s.guest?4:9,s.t,98);
  a.burst(w.x,w.y,BONE,19);a.tone(90,.25,.05,28,'triangle');break;
 case 'phone':
  if(abs(p.x-w.x)<w.w/2+3&&abs(p.y-w.y)<w.h/2+3)a.damage();
  a.burst(w.x,w.y,ICE,10);a.tone(1090,.12,.03,340);break;
 case 'cat':
  // Jettison a world prop and bat nearby monsters and milk off the ledge.
  s.prop={x:w.x,y:w.y,v:w.side*430,life:1.6,num:s.turn%3};
  if(!s.guest){
   for(const f of a.foes)if(f!==e&&f.hp>0&&abs(f.y-w.y)<49){
    f.toss=w.side*435;f.cd=5
   }
   for(const milk of a.stars)if(abs(milk.y-w.y)<49)milk.life=0
  }
  a.tone(522,.22,.03,110,'triangle');break;
 case 'mirror':
  if(s.guest)fan(a,w,aim(w,p),3,.22,150);else{s.rush=.23;s.rushDir=atan2(w.y-e.y,w.x-e.x)}
  break;
 case 'chicken':nova(a,w,6,s.t,103,{egg:true});break;
 case 'developer':spawnDraft(a,w,1);break
 }
}
function hazards(a,e,s,dt){
 const w=s.warn;
 if(w){
  const prev=w.left;w.left-=dt;
  if(prev>0&&w.left<=0)impact(a,e,s,w);
  if(w.left<-.2)s.warn=null
 }
 const obj=s.prop;
 if(obj){
  obj.x+=obj.v*dt;obj.life-=dt;
  if(caught(a.p,obj.x,obj.y,16)&&!obj.hit){obj.hit=true;a.damage()}
  if(obj.life<=0||obj.x<-22||obj.x>a.W+22)s.prop=null
 }
}
function guestStep(a,dt){
 const p=a.p;
 const s=p.madGuest??={guest:true,t:0,turn:0,cd:3.2};
 s.t+=dt;s.cd-=dt;
 if(s.cd<=0){
  s.cd=5.9;s.turn++;
  const kind=s.kind=roster[(s.turn-1)%roster.length][0];
  if(kind==='jaw')jawLane(a,s);
  else if(kind==='phone')adArea(a,s);
  else if(kind==='cat')swat(a,s);
  else if(kind==='moon')alarm(s,kind,p.x,p.y,1.45,{r:46});
  else alarm(s,kind,clamp(a.W-p.x,37,a.W-37),p.y>a.Y?105:a.H-119,1.34,{r:31})
 }
 hazards(a,null,s,dt)
}

const traits=[
 ['БРОНЯ',1.38],['ГИПЕР',.94],['ПУЛЬС',1.07],['ФАНТОМ',1.02],['УЛЕЙ',.96]
];
const tints=[['#442238','#281322'],['#25294d','#151a32'],['#3b2951','#1c1734'],['#163d48','#102332'],['#40304a','#211832'],['#263853','#1a213b'],['#193940','#11222d']];
entries.forEach((entry,i)=>{
 const [col,floor]=tints[i];
 entry.config={label:names[entry.id],name:names[entry.id],col,floor,spawn:1.13,time:14,hp:[142,158,154,141,169,137,159][i]}
});
function setName(e,name){
 const s=e.madBoss;
 e.seasonName=s.mod==null?name:traits[s.mod][0]+' • '+name
}
function enemy(a,e,big){
 if(!big)return;
 let kind=a.tag,mod;
 if(kind==='mutant'){
  kind=roster[Math.floor(Math.random()*roster.length)][0];
  mod=Math.floor(Math.random()*traits.length);
  e.hp=e.maxHp=Math.ceil(e.maxHp*traits[mod][1])
 }else if(!Object.hasOwn(names,kind))return;
 const p=a.p;
 const s=e.madBoss={kind,mod,t:0,cd:.48,gun:1.1,turn:0,hits:0,patch:0,px:p.x,py:p.y,vx:0,vy:0,side:1,extra:3};
 setName(e,names[kind]);
 e.x=a.X;e.y=113;
 if(hypot(p.x-e.x,p.y-e.y)<125)e.y=a.H-125;
 if(kind==='chicken')e.r=14;
 if(kind==='mirror')e.r=24;
 if(kind==='phone')e.r=31;
 if(kind==='cat')e.r=27;
 if(kind==='moon'){s.cd=2.65;alarm(s,kind,p.x,p.y,1.4,{r:60})}
 if(kind==='developer')s.cd=3.85;
 if(kind==='jaw')s.cd=.25
}
function foeDamage(a,e,d){
 const s=e.madBoss;if(!s||d<=0)return;
 if(s.kind==='chicken'&&s.hits<8){
  s.hits++;e.r=14+3*s.hits;
  if(s.hits===8){
   setName(e,'КОСМИЧЕСКАЯ КУРИЦА');a.burst(e.x,e.y,GOLD,18);s.gun=.56
  }else if(s.hits===4)setName(e,'КУРИЦА-МУТАНТ');
  a.tone(270+42*s.hits,.092,.027,500+52*s.hits,'triangle');
  return min(d,e.maxHp*.05)
 }
 if(s.kind==='cat'){
  if(!s.open){
   s.open=true;s.t=0;e.r=32;setName(e,'КОТ • ТВОРЕЦ ВСЕЛЕННОЙ');
   a.burst(e.x,e.y,GOLD,20);a.tone(400,.36,.033,800,'triangle');
   return min(d,e.maxHp*.12)
  }
  if(s.nap)return d*2
 }
}
function step(a,dt){
 if(a.all){guestStep(a,dt);return}
 const s=state(a);if(!s)return;
 const p=a.p;
 if(s.kind==='mirror'){
  const weight=min(1,dt*7);
  s.vx+=(clamp((p.x-s.px)/max(.005,dt),-180,180)-s.vx)*weight;
  s.vy+=(clamp((p.y-s.py)/max(.005,dt),-180,180)-s.vy)*weight;
  s.px=p.x;s.py=p.y;
  if(p.dash>0&&!s.wasDash)s.copyDash=true;
  if(a.dance>0&&!s.wasRave)s.copyRave=true;
  if(a.car&&!s.wasCar)s.copyCar=true;
  s.wasDash=p.dash>0;s.wasRave=a.dance>0;s.wasCar=!!a.car
 }
}
function mirror(a,e,s,dt){
 const p=a.p;
 // A causal low-pass velocity estimate; the rival gets better at leading a target as time goes on.
 const lead=min(1,s.t/12)*min(.65,hypot(e.x-p.x,e.y-p.y)/240);
 const x=clamp(p.x+s.vx*lead,16,a.W-16),y=clamp(p.y+s.vy*lead,60,a.H-26);
 const dir=atan2(y-e.y,x-e.x);
 s.aimX=x;s.aimY=y;
 if(s.rush>0){
  s.rush-=dt;e.x+=cos(s.rushDir)*dt*650;e.y+=sin(s.rushDir)*dt*650;
 }else if(!s.warn){
  e.x-=s.vx*dt*.46;e.y+=s.vy*dt*.46;
  glide(e,x,y,dt,hypot(p.x-e.x,p.y-e.y)>140?73:28);
  if(s.copyDash||s.copyCar){
   s.ram=!!s.copyCar;
   alarm(s,'mirror',x,y,s.ram?.72:.48,{ox:e.x,oy:e.y});s.copyDash=s.copyCar=false
  }
 }
 if(s.copyRave){
  s.copyRave=false;nova(a,e,10,s.t,108,{disco:true});s.gun=max(s.gun,.72)
 }
 if(s.gun<=0){
  s.gun=max(.55,p.rate*4.1);
  fan(a,e,dir,min(5,max(1,p.n)),.19,134+min(64,p.power*11));
  if(p.orbit>0)launch(a,e,s.t*3.2,138,{egg:true})
 }
}
function patch(a,e,s){
 s.cd=3.85;s.patch=(s.patch+1)%patches.length;s.turn++;
 for(const sign of [1,-1])spawnDraft(a,e,sign);
 a.tone(755,.11,.025,251,'triangle')
}
function foeStep(a,e,dt){
 if(e.toss){
  e.x+=e.toss*dt;
  if(e.x< -20||e.x>a.W+20)e.hp=0;
  return true
 }
 const s=e.madBoss;if(!s)return;
 const p=a.p;
 if(s.mod===1)dt*=1.31;
 s.t+=dt;s.cd-=dt;s.gun-=dt;s.extra-=dt;
 if(s.extra<0){
  s.extra=3.5;
  if(s.mod===2)nova(a,e,7,s.t,92);
  if(s.mod===3){
   e.x=a.W-e.x;e.y=a.H-e.y;
   if(caught(p,e.x,e.y,90))e.x=clamp(p.x+(p.x<a.X?130:-130),40,a.W-40);
   a.burst(e.x,e.y,VIOLET,13)
  }
  if(s.mod===4){spawnDraft(a,e,1);spawnDraft(a,e,-1)}
 }
 hazards(a,e,s,dt);
 if(a.state!=='play')return true;
 switch(s.kind){
 case 'jaw':
  glide(e,p.x,p.y,dt,s.warn?26:64);
  if(s.cd<=0){jawLane(a,s);s.turn++;s.cd=max(1.92,2.84-.12*s.turn)}
  if(s.gun<=0){fan(a,e,aim(e,p),3,.32,113);s.gun=2.2}
  break;
 case 'moon':
  if(s.legs){
   glide(e,p.x,p.y,dt,(90+27*sin(s.t*6.8))*(s.warn?.45:1));
   if(s.cd<=0){
    alarm(s,'moon',p.x,p.y,1.18,{r:54});s.cd=3.68
   }
  }
  break;
 case 'chicken':{
  const angle=aim(e,p),cosmic=s.hits>=8;
  const speed=s.hits===0?-42:24+s.hits*5;
  e.x+=dt*(speed*cos(angle)+42*sin(s.t*3.2));e.y+=dt*speed*sin(angle);
  if(s.hits>=3&&s.gun<=0){
   if(cosmic)nova(a,e,10,s.t*1.4,91,{egg:true});
   else fan(a,e,angle,s.hits-1,.25,118,{egg:true});
   s.gun=cosmic?1.28:1.69
  }
  break
 }
 case 'phone':
  glide(e,a.X+.32*a.W*sin(s.t*1.1),a.H*.35+sin(s.t*1.5)*58,dt,115);
  if(s.cd<=0){adArea(a,s);s.turn++;s.cd=3.1}
  if(s.gun<=0){s.gun=.89;launch(a,e,aim(e,p),148,{spam:spam[Math.floor(s.t*1.1)%spam.length]})}
  break;
 case 'cat':
  if(s.open){
   s.nap=s.t%7.4>4.75;
   if(!s.nap){
    glide(e,p.x,p.y,dt,54);
    if(s.cd<=0&&s.t%7.4<3.59){swat(a,s);s.turn++;s.cd=2.57}
    if(s.gun<=0){fan(a,e,aim(e,p),3,.35,117);s.gun=1.86}
   }
  }
  break;
 case 'mirror':mirror(a,e,s,dt);break;
 case 'developer':
  glide(e,a.X+a.W*.23*cos(s.t*.9),a.H*.42+sin(s.t*1.7)*57,dt,83);
  if(s.cd<=0)patch(a,e,s);
  if(s.gun<=0){
   fan(a,e,aim(e,p),s.patch===1?5:3,.26,s.patch===0?105:134);
   s.gun=1.8
  }
  break
 }
 inside(a,e);
 return true
}
function fire(a,shot){
 const s=state(a);if(s?.kind!=='developer')return;
 if(s.patch===0){
  shot.vx*=.55;shot.vy*=.55;shot.power=(shot.power??a.p.power)*2
 }else if(s.patch===1){
  const angle=atan2(shot.vy,shot.vx)+.314*sin(s.t*12.5),v=hypot(shot.vx,shot.vy)*1.4;
  shot.vx=v*cos(angle);shot.vy=v*sin(angle)
 }else shot.devBounce=2
}
function shotStep(a,k){
 if(k.devBounce>0){
  if((k.x<6&&k.vx<0)||(k.x>a.W-6&&k.vx>0)){k.vx*=-1;k.devBounce--}
  if(k.devBounce>0&&((k.y<47&&k.vy<0)||(k.y>a.H-7&&k.vy>0))){k.vy*=-1;k.devBounce--}
 }
}

function jaws(c,x,width,opening,depth){
 const n=max(3,Math.round(width/21)),dx=width/n;
 for(const side of [-1,1]){
  c.save();c.translate(x,side*opening);c.scale(1,-side);
  frame(c,0,-7,width,9,3,'#ad234a',INK,1.5);
  for(let i=0;i<n;i++){
   const bx=i*dx;
   path(c,[bx,-1,bx+dx,0,bx+dx*.75,depth-3,bx+dx*.47,depth,bx+dx*.27,depth-2],INK,1.5,i%5===2?GOLD:BONE)
  }
  c.restore()
 }
}
function drawCast(a,s,e){
 const c=a.c,w=s.warn,prop=s.prop;
 if(prop){
  c.save();c.translate(prop.x,prop.y);if(!a.reduceMotion)c.rotate(prop.life*8);
  oval(c,0,0,20,20,'#ff456449',HOT);
  if(!prop.num){
   frame(c,-9,-12,18,24,5,'#9de9ed');frame(c,-11,-13,22,6,1,GOLD);
   path(c,[-4,-13,-6,-20,1,-15,7,-23,6,-13],INK,2,'#81ff95')
  }else if(prop.num===1){
   frame(c,-13,-10,22,24,3,BONE);frame(c,4,-6,10,11,4,null,BONE,3);text(c,'♥',-2,2,18,13,HOT)
  }else{
   frame(c,-13,-11,26,22,2,GOLD);path(c,[0,-10,0,11],INK,3);path(c,[-11,-3,-4,-3],INK,2)
  }
  c.restore()
 }
 if(!w)return;
 const q=clamp(1-w.left/w.total,0,1),strike=w.left<=0;
 c.save();c.lineJoin='round';c.lineCap='round';
 c.beginPath();c.rect(0,41,a.W,a.H-41);c.clip();
 const edge=strike?BONE:HOT;
 if(w.kind==='jaw'){
  c.save();
  if(w.vertical){c.translate(w.x,0);c.rotate(Math.PI*.5)}
  else c.translate(0,w.y);
  const length=w.vertical?a.H:a.W;
  c.fillStyle=strike?'#ff4b7aba':'#ff345335';c.fillRect(0,-w.w/2,length,w.w);
  c.setLineDash([6,5]);c.strokeStyle=edge;c.lineWidth=2;c.strokeRect(0,-w.w/2,length,w.w);c.setLineDash([]);
  jaws(c,0,length,10+w.w*.5*(1-q**3),11);
  c.restore();
  if(!strike)text(c,'УКУС!',clamp(w.x,38,a.W-38),clamp(w.y-23,91,a.H-77),60,12,GOLD)
 }else if(w.kind==='phone'){
  const x=w.x-w.w/2,y=w.y-w.h/2;
  frame(c,x,y,w.w,w.h,5,strike?'#f04575b8':'#24123b86',edge,2);
  frame(c,x,y,w.w,17,4,edge,INK,1);
  text(c,'РЕКЛАМА  ×  '+max(0,w.left).toFixed(1),w.x,y+9,w.w-7,10,BONE);
  text(c,w.title,w.x,y+w.h-17,w.w-8,11,GOLD);
  c.fillStyle=GOLD;c.fillRect(x+3,y+w.h-6,(w.w-6)*q,3)
 }else if(w.kind==='cat'){
  c.fillStyle='#ff437336';
  c.fillRect(w.side<0?0:w.x,w.y-23,w.side<0?w.x:a.W-w.x,46);
  for(let i=8;i<(w.side<0?w.x:a.W-w.x);i+=33){
   const x=w.x+w.side*i;
   path(c,[x,w.y-6,x+w.side*7,w.y,x,w.y+6],HOT,2)
  }
  oval(c,w.x,w.y,23,23,'#ff4b6780',edge);
  for(let i=-1;i<=1;i++)oval(c,w.x+i*8,w.y-9+abs(i)*4,3.2,4,BONE);
  oval(c,w.x,w.y+6,10,7,BONE);
  oval(c,w.x,w.y,35-12*q,35-12*q,null,GOLD)
 }else if(w.kind==='mirror'&&!s.guest){
  c.setLineDash([8,7]);
  path(c,[e.x,e.y,w.x,w.y],edge,3);c.setLineDash([]);
  oval(c,w.x,w.y,26-q*13,26-q*13,null,edge)
 }else{
  const r=w.r||27;
  oval(c,w.x,w.y,r,r,strike?'#f9437a77':'#f9437a2e',edge);
  oval(c,w.x,w.y,r*(1-q),r*(1-q),null,GOLD);
  path(c,[w.x-9,w.y,w.x+9,w.y],edge,2);path(c,[w.x,w.y-9,w.x,w.y+9],edge,2);
  text(c,(s.guest?names[w.kind]:'КРАТЕР')+' • '+max(0,w.left).toFixed(1),clamp(w.x,77,a.W-77),clamp(w.y-r-10,91,a.H-72),152,10,GOLD)
 }
 c.restore()
}
function arenaBack(a){
 const s=a.all?a.p?.madGuest:state(a);
 if(!s)return;
 const c=a.c;
 c.save();c.lineJoin='round';c.lineCap='round';
 if(!s.guest){
  if(s.kind==='mirror'){
   c.setLineDash([5,7]);path(c,[a.X,43,a.X,a.H-60],'#5af4ff60',2);c.setLineDash([]);
   if(s.aimX!=null){
    oval(c,s.aimX,s.aimY,9,9,null,HOT,1);
    path(c,[s.aimX-15,s.aimY,s.aimX+15,s.aimY],HOT,1);
    path(c,[s.aimX,s.aimY-15,s.aimX,s.aimY+15],HOT,1)
   }
  }
  if(s.kind==='developer'){
   for(let i=0;i<7;i++){
    const x=a.W*(i+.5)/7,y=82+(i*73+(a.reduceMotion?0:s.t*27))%(a.H-165);
    text(c,['//TODO','!=','404','null','{}','FIXME','</>'][i],x,y,46,11,'#37636b')
   }
  }
 }
 drawCast(a,s,a.boss);
 for(const k of a.shots)if(k.bad){
  if(k.spam){
   frame(c,k.x-22,k.y-22,44,17,6,'#4a2341',HOT,1.5);
   text(c,k.spam,k.x,k.y-13,39,10,BONE)
  }else if(k.egg)oval(c,k.x,k.y,7,10,'#ffdda8',INK,1.5,atan2(k.vy,k.vx)+1.57);
  else if(k.disco)text(c,'♫',k.x,k.y-11,19,14,ICE)
 }
 c.restore()
}
function arenaFront(a){
 const s=state(a);if(!s)return;
 switch(s.kind){
 case 'jaw':if(s.warn)a.hud(s.warn.vertical?'УКУС • УХОДИ В СТОРОНУ':'УКУС • ВВЕРХ ИЛИ ВНИЗ');break;
 case 'moon':if(s.warn)a.hud('ВЫЙДИ ИЗ КРАТЕРА');break;
 case 'chicken':a.hud(s.hits<8?'ЭВОЛЮЦИЯ • '+s.hits+'/8':'ЗВЁЗДНЫЙ ЗАЛП');break;
 case 'cat':if(s.nap)a.hud('СПИТ • УРОН ×2');else if(!s.open)a.hud('МЯУ?..');else if(s.warn)a.hud('ЛАПА! УЙДИ С ЛИНИИ');break;
 case 'phone':if(s.warn)a.hud('ВЫЙДИ ИЗ ОКНА РЕКЛАМЫ');break;
 case 'mirror':a.hud(s.warn?(s.ram?'КОПИЯ ТАРАНА':'КОПИЯ РЫВКА'):'ПРОГНОЗ ДВИЖЕНИЯ • '+Math.floor(min(1,s.t/12)*100)+'%');break;
 case 'developer':a.hud('v'+(s.turn+1)+' • '+patches[s.patch]+' • '+max(0,s.cd).toFixed(1));break
 }
}

function drawJaw(c,s,t,look){
 const gape=s.warn?clamp(s.warn.left*14,0,14):5+3*sin(t*5);
 oval(c,0,0,40,17+gape,INK,INK,4);
 oval(c,0,6,23,9,'#a72456');
 oval(c,-6,6,8,3,'#fa5f84');
 for(const side of [-1,1]){
  frame(c,-39,side*(13+gape)-8,78,16,9,'#cc3157',INK,3);
  path(c,[-30,side*(16+gape),25,side*(16+gape)],'#ff7c92',3)
 }
 jaws(c,-35,70,gape+9,11);
 pupils(c,13,-gape-17,6,ICE,look);
 for(const sign of [-1,1])path(c,[7*sign,-gape-20,19*sign,-gape-25],INK,3)
}
function drawMoon(c,s,t,look){
 if(s.legs){
  for(const sign of [-1,1]){
   const x=sign*13+sin(t*7)*9*sign,y=23+sign*7*cos(t*7);
   const leg=[sign*12,10,x,y,x+2*sign,35+sin(t*7)*4*sign];
   path(c,leg,INK,10);path(c,leg,BONE,5);
   oval(c,x+sign*5,leg[5]+1,9,4,GOLD,INK,2)
  }
 }
 const y=s.legs?-9:-3;
 c.save();c.translate(0,y);
 oval(c,0,0,33,33,'#918de0',INK,3);
 oval(c,-4,-3,29,29,'#d3d8ff');oval(c,-6,-6,26,24,'#fcf5c9');
 for(const [x,d,r] of [[-17,-16,6],[-22,5,4],[4,-21,4],[23,-5,4],[11,18,6],[-9,21,3]]){
  oval(c,x,d,r,r*.86,'#b3a9d4');oval(c,x+1,d+1,r*.65,r*.54,'#d8cde6')
 }
 pupils(c,10,-3,6,HOT,look);
 path(c,[-5,10,0,7,6,10],INK,2.5);
 path(c,[-18,-11,-5,-7],INK,3);path(c,[18,-11,5,-7],INK,3);
 if(!s.legs)for(const i of [-1,0,1])path(c,[i*10,-31,i*12,-46-8*cos(t*4+i)],ICE,2);
 c.restore()
}
function drawHen(c,s,t,look){
 const cosmic=s.hits>=8,k=.46+.075*s.hits;
 c.save();c.scale(k,k);
 if(cosmic){
  oval(c,0,0,48,48,'#914bd53b',VIOLET,2);
  for(let i=0;i<8;i++){
   const q=t*1.43+i*TAU/8;
   star(c,cos(q)*47,sin(q)*47,i%2?5:8,i%2?ICE:GOLD)
  }
  oval(c,0,-36,20,5,null,GOLD,3,-.1)
 }
 for(const sign of [-1,1]){
  path(c,[sign*10,17,sign*12,30,sign*18,30],GOLD,4);
  const y=-7+sin(t*10)*7;
  path(c,[sign*18,14,sign*36,y+12,sign*30,y+8,sign*42,y,sign*34,y-1,sign*40,y-9,sign*22,y-5],INK,2.8,cosmic?VIOLET:BONE)
 }
 oval(c,0,0,26,25,cosmic?'#a696ff':BONE,INK,3);
 oval(c,0,-7,23,18,cosmic?'#ebf7ff':'#fff');
 for(const i of [-1,0,1])oval(c,i*7,-24-4*(1-abs(i)),5,7,HOT,INK,1.5,.18*i);
 oval(c,1,13,5,7,HOT,INK,1.7);pupils(c,10,-4,5,cosmic?VIOLET:GOLD,look);
 path(c,[-8,5,0,1,9,5,0,12],INK,1.7,GOLD);
 if(cosmic)oval(c,0,9,45,12,null,ICE,2,-.27);
 c.restore()
}
function drawPhone(c,s,t,look){
 c.save();c.rotate(sin(t*8)*.09);
 frame(c,-25,-38,50,76,9,INK,'#adefff',3);
 frame(c,-21,-33,42,65,6,'#1f4282','#67abfe',1);
 frame(c,-9,-33,18,5,2,INK,INK,1);
 frame(c,24,-16,3,17,2,ICE,INK,1);
 for(let i=0;i<3;i++)frame(c,-17,-23+7*i,28-i*4,4,2,['#9281ff','#2debda','#ff557c'][i],null);
 pupils(c,9,1,6,HOT,look);
 path(c,[-9,12,-4,10,1,13,5,10,10,12],BONE,1.8);
 frame(c,-13,18,24,9,2,INK,BONE,1);frame(c,-11,20,4,5,1,HOT,null);frame(c,11,20,3,5,1,BONE,null);
 oval(c,20,-29,13,13,HOT,INK,2);text(c,'99+',20,-29,21,9);
 c.restore()
}
function drawCat(c,s,t,look){
 if(!s.open){
  frame(c,-26,-15,52,38,1,'#be7c41',INK,3);
  frame(c,-22,-18,44,9,1,INK,INK);
  for(const d of [-1,1]){
   oval(c,d*7,-14,3,1.8,ICE);
   path(c,[0,-10,22*d,-10,34*d,-22,9*d,-22],INK,2,'#edb964')
  }
  frame(c,-4,-9,8,30,1,GOLD,null);text(c,'?',0,6,20,20,BONE);return
 }
 if(s.nap)c.translate(0,8);
 const tail=[16,16,30,20,40,12,39,2,33,1,30,5];
 path(c,tail,INK,13);path(c,tail,'#eb8a4b',8);
 if(!s.nap)for(const sign of [-1,1])path(c,[sign*22,-8,sign*32,-34,sign*9,-22],INK,3,'#ec934a');
 oval(c,0,0,32,s.nap?19:26,'#e98a45',INK,3);
 oval(c,0,5,23,s.nap?12:18,'#ffddb0');
 for(const i of [-1,0,1])path(c,[i*9,s.nap?-16:-23,i*7,s.nap?-10:-13],'#a54a36',3);
 for(const sign of [-1,1]){
  for(const i of [0,1])path(c,[sign*16,7+i*4,sign*33,3+i*9],INK,1.5);
  oval(c,sign*14,s.nap?14:22,8,5,'#ffe6c1',INK,2);
  if(s.nap)path(c,[sign*6,0,sign*10,2,sign*15,0],INK,2.7)
 }
 if(s.nap)text(c,'Z z z',17,-29+sin(t*4)*2,56,15,ICE);
 else{
  pupils(c,11,-3,6,ICE,look);
  oval(c,0,-31,19,5,null,GOLD,2.5,.06);star(c,-16,-33,6,BONE)
 }
 path(c,[-4,5,4,5,0,9],INK,1.5,HOT);path(c,[-7,10,-4,12,0,9,4,12,7,10],INK,1.4)
}
function drawMirror(a,e,s,t){
 const c=a.c;
 oval(c,0,0,29,35,'#246da655',ICE,2);
 c.save();c.beginPath();c.ellipse(0,0,28,34,0,0,TAU);c.clip();
 c.scale(-1,1);a.hero(0,4,.16);
 path(c,[-28,16,7,-29], '#c1f6ff90',3);path(c,[-25,22,13,-29],'#c1f6ff60',1.5);
 c.restore();
 if(s.rush>0&&s.ram){
  frame(c,-28,-14,56,33,7,'#243968',ICE,2);text(c,'↔',0,1,34,20,BONE)
 }
 const n=min(4,a.p.orbit);
 for(let i=0;i<n;i++){
  const q=t*4+TAU*i/n;oval(c,39*cos(q),39*sin(q),4,4,HOT,BONE,1)
 }
 star(c,18,-25,7,BONE);star(c,-18,26,5,ICE)
}
function drawDev(c,s,t,look){
 path(c,[-29,15,-23,-18,-11,-30,10,-30,23,-18,29,17],INK,3,'#603daa');
 frame(c,-19,-20,38,31,10,INK,'#aa8fff',2);
 pupils(c,8,-7,4,ICE,look);
 path(c,[-4,4,0,2,4,4],ICE,1.5);
 for(const sign of [-1,1]){
  frame(c,sign*22-5,-11,10,19,4,INK,ICE,2);
  text(c,sign<0?'{':'}',sign*36,2+sin(t*4)*4,21,20,VIOLET)
 }
 frame(c,-27,6,54,26,4,'#223848',INK,3);
 frame(c,-24,9,48,20,2,'#122232',ICE,1.5);
 text(c,'</> v'+(s.turn+1),0,19,44,10,ICE);
 frame(c,-31,32,62,5,1,'#8289bd',INK,2)
}
function foeDraw(a,e){
 const c=a.c,s=e.madBoss;
 if(!s&&!e.draft)return;
 c.save();c.translate(e.x,e.y);c.lineJoin='round';c.lineCap='round';
 if(e.draft){
  c.setLineDash([3,3]);frame(c,-12,-12,24,24,1,'#44285f',e.flash>0?BONE:ICE,2);
  c.setLineDash([]);text(c,e.id==='eye'?'{}':'?!',0,0,20,12,e.flash>0?BONE:HOT);c.restore();return true
 }
 const t=a.reduceMotion?0:s.t,look=Math.sign(a.p.x-e.x);
 if(s.mod!=null){
  oval(c,0,0,e.r+11,e.r+11,null,[GOLD,HOT,ICE,VIOLET,BONE][s.mod],2);
  for(let i=0;i<=s.mod;i++){
   const phi=t*1.5+TAU*i/(1+s.mod);star(c,(e.r+11)*cos(phi),(e.r+11)*sin(phi),4,BONE)
  }
 }
 if(e.flash>0)oval(c,0,0,e.r+4,e.r+4,'#fff9e23b',BONE,2);
 switch(s.kind){
 case 'jaw':drawJaw(c,s,t,look);break;
 case 'moon':drawMoon(c,s,t,look);break;
 case 'chicken':drawHen(c,s,t,look);break;
 case 'phone':drawPhone(c,s,t,look);break;
 case 'cat':drawCat(c,s,t,look);break;
 case 'mirror':drawMirror(a,e,s,t);break;
 case 'developer':drawDev(c,s,t,look);break
 }
 c.restore();return true
}
KostyakSeason.register({id:'bosses',title:'Боссы',entries,
 hooks:{enemy,foeDamage,step,foeStep,fire,shotStep,arenaBack,arenaFront,foeDraw}});
})();

