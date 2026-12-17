const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),img=new Image,pi=Math.PI,cos=Math.cos,sin=Math.sin,R=Math.random,rand=n=>R()*n,ink='#11091e',white='#fff5cf',gold='#ffbd36',pink='#ff4176',purple='#ae79ff'
let cut
img.onload=()=>{
let a=document.createElement('canvas');a.width=390;a.height=360
let b=a.getContext('2d');b.drawImage(img,-145,-255)
let frame=b.getImageData(0,0,390,360),d=frame.data
for(let i=0;i<d.length;i+=4)d[i+3]=Math.min(255,Math.max(0,(Math.max(d[i],d[i+1],d[i+2])-10)*10))
b.putImageData(frame,0,0);cut=a
}
img.src='hero.webp'
let W,H,X,Y,t=0,state='menu',best=0,sound=true,ac,beat=0,keys={},stick,buttons=[],p,foes,shots,fx,stars,age,spawn,fire,score,level,shake,boss,next,choices,slow,combo,lastKill
try{best=+localStorage.kostya||0}catch{}
const KP=window.KostyakProfile, KW=window.KostyakWorld, KA=window.KostyakArcade;
const KF=window.KostyakFracture, KS=window.KostyakSingularity, KC=window.KostyakChorus, KE=window.KostyakEchoes, KAD=window.KostyakAdmin;
let fracture=KF.create(),sing=KS.create(),admin=KAD.create();
const club=KC.create();let lastManualBeat=-Infinity;
const profile=KP.load(), reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const stages={
 classic:{label:'КЛАССИКА',name:'ЗУБ МУДРОСТИ',time:60,hp:145,spawn:1,pattern:0,col:'#281638',floor:'#1b102c'},
 yard:{label:'ДВОР КОСТЕЙ',name:'КИСЛОМОЛОК',time:34,hp:96,spawn:1,pattern:0,col:'#294248',floor:'#102c38'},
 metro:{label:'МЁРТВОЕ МЕТРО',name:'СИГНАЛ 404',time:42,hp:136,spawn:.90,pattern:1,col:'#30295b',floor:'#191a38'},
 desert:{label:'СОЛЯНЫЕ ДЮНЫ',name:'РЖАВЫЙ КОЛЛЕКТОР',time:49,hp:164,spawn:.84,pattern:2,col:'#492c27',floor:'#2c1723'},
 final:{label:'КЛУБ 206',name:'АДМИНИСТРАТОР ВСЕЛЕННОЙ',time:56,hp:208,spawn:.80,pattern:3,col:'#432056',floor:'#220f30'}
};
const AB=window.KostyakSeason;
const HM=window.KostyakHordeMap, KH=window.KostyakHorde, KM=window.KostyakMutations;

let seasonTag='', abHud=[], abAction='', abToast=null;
const abStage={label:'РАЗЛОМ',name:'СТРАЖ РАЗЛОМА',time:24,hp:150,spawn:.96,pattern:1,col:'#36204a',floor:'#200f2e'};
function startSeason(tag,config={}){
 if(!tag||typeof tag!=='string')return;
 AB.close();
 stages.absolute={...abStage,...AB.list().find(e=>e.tag===tag)?.config,...config};
 start('absolute',tag);canvas.focus({preventScroll:true})
}
const abApi={
 get tag(){return seasonTag},get all(){return seasonTag==='reality'},get state(){return state},
 get p(){return p},get boss(){return boss},set boss(v){boss=v},
 get foes(){return foes},set foes(v){foes=v},get shots(){return shots},set shots(v){shots=v},
 get stars(){return stars},set stars(v){stars=v},get fx(){return fx},set fx(v){fx=v},
 get world(){return world},get profile(){return profile},get W(){return W},get H(){return H},get X(){return X},get Y(){return Y},c,
 get car(){return car},get fracture(){return fracture},get club(){return club},get sing(){return sing},get map(){return HM},
 get district(){return district},get level(){return level},set level(v){level=v},get age(){return age},set age(v){age=v},get now(){return t},get t(){return t},
 get score(){return score},set score(v){score=v},get kills(){return kills},set kills(v){kills=v},get keys(){return keys},
 get stick(){return stick},get online(){return !!window.KostyakOnline?.isConnected()},get reduceMotion(){return reduceMotion},get sound(){return sound},get next(){return next},set next(v){next=v},
 get spawnDelay(){return spawn},set spawnDelay(v){spawn=v},get slow(){return slow},set slow(v){slow=v},
 get cool(){return cool},set cool(v){cool=v},get recharge(){return recharge},set recharge(v){recharge=v},get dance(){return dance},set dance(v){dance=v},
 get fire(){return fire},set fire(v){fire=v},
 guestEnter(){AB.close();state='online-guest';resetInput();canvas.focus({preventScroll:true})},guestLeave(){state='menu';resetInput()}, get bossName(){return boss?.seasonName||stages[district].name},set bossName(v){if(boss)boss.seasonName=v},
 start:startSeason,finish:end,worldEnter(){AB.close();enterWorld()},data:AB.data,save(){const base=KP.save(profile);const season=AB.save();return base&&season},
 open:AB.open, close:AB.close,
 pauseDialog(){const before=state;state='service';resetInput();return before},
 resumeDialog(before){if(before&&state==='service'){state=before;resetInput();canvas.focus({preventScroll:true})}},
 hud(str){if(abHud.length<3&&str&&!abHud.includes(str))abHud.push(String(str).slice(0,75))},
 actionLabel(str){abAction=String(str||'').slice(0,27)},
 toast(str){abToast={text:String(str).slice(0,94),until:t+3.6}},
 hurt,damage,burst,tone,hero,ring,dot,box,label,btn,sprite,party,turbo,dash,bassShot,draw95,spawn:enemy
};
AB.boot(abApi);
let district='classic',kills=0,result=null,runSettled=false, world=null, interactable=null;
function resetInput(){keys={};stick=null}
function enterWorld(){
 if(!world){
   world=KW.create();
   world.found=Array.isArray(profile.found)?profile.found.slice():[];
   world.onCollect=id=>{
     profile.found=world.found.includes(id)?world.found.slice():[...world.found,id];
     profile.coins+=12;KP.save(profile);tone(740,.18,.045,1350,'triangle')
   };
   world.drawHero=(ctx,x,y)=>hero(x,y+6,.13);AB.run("worldCreate");
 }
 state='world';interactable=KW.nearest(world);resetInput();
 if(sound&&(mode==='default'||mode==='main'))playMain()
}
function stepWorld(dt){
 let dx=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft));
 let dy=Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp));
 if(stick){dx=stick.dx;dy=stick.dy}
 const m=Math.hypot(dx,dy);
 KW.update(world,dt,m>0?dx/m:0,m>0?dy/m:0,W,H);
 interactable=KW.nearest(world);AB.run("worldStep",dt)
}
function showService(kind){
 const previous=state;state='service';resetInput();
 const close=()=>{state=previous;resetInput();canvas.focus({preventScroll:true})};
 try{
  if(kind==='wardrobe')KP.openWardrobe(profile,()=>KP.save(profile),close)
  else KA.open(kind,profile,()=>KP.save(profile),close)
 }catch(e){close();console.error(e)}
}
function interact(){
 if(state!=='world')return;
 const o=KW.nearest(world);if(AB.some("worldInteract",o)||!o)return;
 if(o.id==='final'&&!['yard','metro','desert'].every(id=>profile.cleared.includes(id)))return;
 if(o.kind==='stage')start(o.id);
 else if(['wardrobe','casino','rhythm'].includes(o.id))showService(o.id);
}
function drawWorld(){
 KW.draw(world,c,W,H,profile);AB.run('worldDraw');btn(X,74,Math.min(170,W-130),36,'РАЗЛОМЫ',AB.open,true,12);
 btn(34,74,53,47,'↩',()=>{state='menu';resetInput()},false,18);
 btn(W-27,76,42,44,sound?'♫':'×',()=>window.KostyakAudio?.toggle(),false,16);
 const o=interactable;
 if(o){
  const locked=o.id==='final'&&!['yard','metro','desert'].every(id=>profile.cleared.includes(id));
  btn(X,H-43,Math.min(W-22,250),56,locked?'КЛУБ: НУЖНЫ 3 ПОБЕДЫ':'F • '+o.label,interact,!locked,Math.max(9,W<340?10:12));
 }else label('ИЩИ НЕОНОВЫЕ ВЫВЕСКИ',X,H-25,11,white);
 if(stick){ring(stick.x,stick.y,32,white);dot(stick.x+stick.dx,stick.y+stick.dy,10,purple)}
}

function resize(){
let a=canvas.clientWidth/canvas.clientHeight
H=Math.max(500,Math.round(325/a));W=Math.round(H*a);X=W/2;Y=H/2
const detail=W<500?Math.min(1.65,Math.max(1.25,devicePixelRatio||1)):Math.min(1.85,Math.max(1.3,devicePixelRatio||1));
canvas.width=Math.round(W*detail);canvas.height=Math.round(H*detail);c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.imageSmoothingEnabled=false
if(HM?.active&&p)HM.resize?.(abApi);
if(p){p.x=Math.max(17,Math.min(W-17,p.x));p.y=Math.max(56,Math.min(H-22,p.y))}
}
onresize=resize;resize()
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
function ring(x,y,r,col,n=2){c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.arc(x,y,r,0,pi*2);c.stroke()}
function label(s,x,y,size=12,col=white,align='center'){c.font='900 '+size+'px monospace';c.textAlign=align;c.textBaseline='middle';c.fillStyle=ink;c.fillText(s,x+1,y+2);c.fillStyle=col;c.fillText(s,x,y)}
function panel(x,y,w,h,bg,edge){box(x-3,y-3,w+6,h+9,ink);box(x,y,w,h,edge);box(x+2,y+2,w-4,h-4,bg)}
function btn(x,y,w,h,s,fn,hot=false,size=14){
buttons.push({x,y,w,h,fn});panel(x-w/2,y-h/2,w,h,hot?'#ff641c':'#26153e',hot?'#ffcf58':'#8853be')
if(hot){box(x-w/2+2,y+h/2-5,w-4,4,'#cd2e17');box(x-w/2+3,y-h/2+2,w-6,2,'#ffac31')}
label(s,x,y,size)
}
function tone(f,d=.1,v=.035,end=f,type='square'){
if(!ac||!sound)return
let o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime;o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,a+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(a+d)
}
let seed;function hash(n){let a=sin(n*237.87)*7391;return a-Math.floor(a)}
const sprites={
bat:['100000001','110000011','111010111','101111101','000101000'],
skull:['001111100','012222210','122222221','121121121','121121121','012212210','001222100','001212100'],
eye:['000011110000','001122221100','012222222210','122233332221','122341133221','122311113221','012231132210','001122221100','000011110000','000010010000','000100001000'],
tooth:['0111001110','1222112221','1242222241','1422222221','1211221121','1231221321','0122112210','0122222210','0122112210','0121001210','0010000100'],
heart:['0110110','1222221','1222221','0122210','0012100','0001000'],
milk:['0011100','0133310','1222221','1244441','1233321','1234321','1233321','1222221','0111110']}
function sprite(id,x,y,k,pal=['',ink,white,pink,'#fff']){
let a=sprites[id];a.forEach((row,j)=>[...row].forEach((n,i)=>{if(+n)box(x+(i-row.length/2)*k,y+(j-a.length/2)*k,k,k,pal[n])}))}
function sky(){
let g=c.createLinearGradient(0,0,0,H*.72)
;['#160e38','#542079','#ab327c','#fa4953','#ff962f','#ffca51'].forEach((v,i)=>g.addColorStop(i/5,v));box(0,0,W,H,g)
let h=Y-6,r=119
for(let i=0;i<115;i++){let x=hash(i)*W,y=hash(i+183)*Y;box(x,y,i%8?1:3,1,white);if(i%8==0)box(x+1,y-1,1,3,white)}
for(let j=-r;j<r;j+=2){let w=Math.sqrt(r*r-j*j);if(j<18||j%12<8)box(X-w,h+j,w*2,2,j<0?'#fff49c':'#ffdb57')}
for(let i=0;i<74;i++){let x=(hash(i+19)*(W+240)+t*(2+i%6))%(W+240)-120,y=hash(i+92)*Y+28
if(Math.abs(x-X)<120)continue
for(let j=0;j<5;j++)box(x-j*9,y+j*4,hash(i*17+j)*92+22,4,j==4?'#ff785b88':'#52185d85')}
for(let i=0;i<17;i++){let x=hash(i+81)*W+sin(t+i)*15,y=90+hash(i+55)*170+sin(t*3+i)*4;if(Math.abs(x-X)>115)sprite('bat',x,y,i%3?1:2)}
for(let l=0;l<3;l++){
let col=['#b22e59','#622052','#240f36'][l]
for(let i=-1;i<W/18+1;i++){
let x=i*18,y=H*.68+l*26-hash(i+l*57)*70-Math.min(1,Math.abs(x-X)/290)*98
box(x,y,19,H,col)
if(hash(i*4+l)>.61){for(let j=0;j<10;j++)box(x+j,y-j*5,19-2*j,6,col);box(x+9,y-60,2,22,col);box(x+4,y-55,12,2,col)}
for(let j=0;j<6;j++)if(hash(i+j*64)>.4)box(x+5+j%2*7,y+6+j*7,3,6,'#ff8153')
}}
for(let i=0;i<W;i+=4){let y=H*.73+sin(i*.038)*6-hash(i)*8-48*Math.min(1,Math.abs(i-X)/310);box(i,y,4,H,ink)}
for(let i=0;i<24;i++){
let side=i%2?1:-1,x=X+side*(128+hash(i+25)*X),y=H*.72-hash(i+14)*42,k=1+hash(i+8)*2
c.save();c.translate(x,y);c.rotate(side*(hash(i)*.65-.3));box(-3*k,-24*k,6*k,32*k,ink);box(-10*k,-18*k,20*k,5*k,ink);c.restore()
}
for(let i=0;i<85;i++){let x=hash(i+543)*W,y=H*.72+hash(i+73)*H*.3;box(x,y,4+hash(i)*26,3,'#30153f');if(i%6==0&&Math.abs(x-X)>143)sprite('skull',x,y,2+i%3,['',ink,'#623571'])}
for(let i=0;i<120;i++){let x=hash(i+45)*W+sin(i+t)*9,y=H-(hash(i+888)*H+t*(12+i%30))%H;box(x,y,2,i%4+1,i%3?'#ff8545':'#ffe477')}
}
let letters=['1100110 1101100 1111000 1111000 1101100 1100110 1100110','0111110 1100011 1100011 1100011 1100011 1100011 0111110','0111110 1100011 1100000 1100000 1100000 1100011 0111110','1111111 1111111 0011100 0011100 0011100 0011100 0011100','0111111 1100011 1100011 0111111 0011011 0110011 1100011'];letters.push(letters[0])
function logo(){
let k=Math.min(9,(W-40)/47)
c.save();c.translate(X,54);c.scale(k,k*1.14)
for(let [d,b,col] of [[.86,.46,ink],[.58,.24,'#911542'],[.27,.18,'#f33622'],[0,0,null]])letters.forEach((s,i)=>s.split(' ').forEach((row,j)=>[...row].forEach((n,a)=>{
if(n=='1'){c.fillStyle=col||['#fffbd0','#fff8af','#ffe780','#ffce49','#ffa72e','#ff8122','#ff5718'][j];c.fillRect(i*8+a-23.5-b,j+d-b,1.03+b*2,1.03+b*2)}})))
c.restore()
}
function hero(x,y,k){
if(!cut){sprite('skull',x,y,Math.max(2,k*15),['',ink,KP.color(profile),pink,gold]);return}
 if(KP.draw)return KP.draw(c,cut,x,y,k,profile);
c.save();c.translate(x,y);c.scale(k,k);c.imageSmoothingEnabled=true;c.shadowColor=ink;c.shadowBlur=k*13;c.shadowOffsetY=k*6;c.drawImage(cut,-210,-205);c.drawImage(cut,-210,-205);c.restore()
}
const racer=new Image()
racer.src='95.webp'
let car=null,cool=0
function draw95(x,y,angle,k){
 if(!racer.naturalWidth)return
 c.save();c.translate(x,y);c.rotate(angle-pi/2);c.scale(k,k);c.translate(-251,-344)
 c.beginPath();c.moveTo(54,0);c.lineTo(435,0);c.lineTo(457,270)
 c.bezierCurveTo(460,370,530,500,445,580);c.quadraticCurveTo(420,610,352,630)
 c.lineTo(302,696);c.quadraticCurveTo(242,723,170,667);c.lineTo(85,610)
 c.bezierCurveTo(-15,520,43,393,51,305);c.lineTo(61,142);c.closePath()
 c.clip();c.imageSmoothingEnabled=true;c.drawImage(racer,0,0);c.restore()
}
function turbo(){
 if(state!='play'||cool>0||car||admin.lock==='E')return
 let angle=0,bestLane=-1
 for(let i=0;i<36;i++){
 let a=i*pi/36,n=0
 for(let e of foes)if(Math.abs((e.x-p.x)*sin(a)-(e.y-p.y)*cos(a))<37+e.r)n+=e===boss?8:1
 if(n>bestLane){bestLane=n;angle=a}
 }
 let d=Math.hypot(W,H)
 car={drift:dance>0||p.dash>0,x:p.x,y:p.y,a:angle,s:-d,d,hit:new Set(),time:0};
 car.target=car.drift&&boss?.hp>0&&!sing.used?boss:null;KE.action('turbo');KM?.event('car')
 cool=9.5;tone(55,.75,.12,500,'sawtooth');tone(110,.8,.045,920)
}
function race(dt){
 cool=Math.max(0,cool-dt)
 if(!car)return
 let q=car;q.time+=dt
 if(q.time<.28)return
 if(q.drift){
 let a=KS.angle(q.time-.28)
 const b=q.target===boss&&boss?.hp>0?boss:null, radius=b?86:102;
 q.orbitAngle=a;q.x=(b?b.x:X)+cos(a)*radius;q.y=(b?b.y:Y)+sin(a)*radius;q.s=0;q.a=a+pi/2
 for(let e of foes)if(!q.hit.has(e)&&Math.hypot(e.x-q.x,e.y-q.y)<58+e.r){q.hit.add(e);hurt(e,25);burst(e.x,e.y,gold,15);shake=4}
 burst(q.x,q.y,pink,2)
 if(a>=pi*(b?6:4))car=null
 return
}
let old=q.s;q.s+=dt*q.d*1.75
 let u=cos(q.a),v=sin(q.a)
 for(let e of foes){
 let x=e.x-q.x,y=e.y-q.y,z=x*u+y*v
 if(!q.hit.has(e)&&z>=old-40-e.r&&z<=q.s+40+e.r&&Math.abs(x*v-y*u)<37+e.r){
 q.hit.add(e);hurt(e,25);burst(e.x,e.y,gold,15);shake=5
 }}
 shots=shots.filter(s=>!s.bad||Math.hypot(s.x-q.x-u*q.s,s.y-q.y-v*q.s)>61)
 if(q.s>q.d+65)car=null
}
function raceFX(){
 if(!car)return
 let q=car
 c.save();c.translate(q.x,q.y);c.rotate(q.a)
 if(q.drift){draw95(0,0,.31,.16);c.restore();label(q.target?'КАЧАУ • КРУГ '+Math.min(3,1+Math.floor((q.orbitAngle||0)/(2*pi)))+'/3':'КАЧАУ! • ДИСКО-ДРИФТ',X,club.active?(boss?H-177:157):130,14,gold);return}
 box(-q.d,-37,2*q.d,74,'#ff601a26')
 for(let i of [-1,1]){
 box(-q.d,i*37,2*q.d,2,'#ffb542')
 for(let j=0;j<8;j++)box(q.s-55-j*18,i*20-4,20,8,'rgba(255,'+(200-j*21)+',30,'+(1-j/8)+')')
 }
 draw95(q.s,0,0,.16);c.restore()
 if(q.time<.63)label('КАЧАУ!  №95',X,106,22,gold)
}

const photo=new Image()
photo.src='rave.webp'
let dance=0,recharge=0,drop=0
function vinyl(x,y,r){
 c.save();c.translate(x,y);c.rotate(.12*sin(t*5))
 dot(0,0,r+6,ink);ring(0,0,r+4,'#00ffef',2);ring(0,0,r+1,pink,2)
 c.beginPath();c.arc(0,0,r,0,pi*2);c.clip()
 if(photo.naturalWidth)c.drawImage(photo,-r,-r,2*r,2*r)
 c.restore()
}
function party(){
 if(state!='play'||recharge>0||admin.lock==='Q')return;KE.action('party')
 dance=6;recharge=19;drop=0;shake=5;KM?.event('rave')
 for(let s of shots)if(s.bad)burst(s.x,s.y,'cyan',4)
 shots=shots.filter(s=>!s.bad);tone(60,.6,.09,550,'triangle')
}
function groove(dt){
 recharge=Math.max(0,recharge-dt)
 if(dance<=0)return
 dance=Math.max(0,dance-dt);drop+=dt
 if(drop>=.625){drop-=.625
 for(let j=0;j<18;j++){let a=j*pi/9;shots.push({x:X,y:Y,vx:cos(a)*260,vy:sin(a)*260,life:1.8,note:true})}
 tone(196,.23,.05,98,'triangle')
 }
 if(!dance){shake=7;burst(X,Y,pink,66);for(let e of foes)hurt(e,4)}
}
function dancefloor(){
 let pulse=1-drop/.625
 c.save();c.globalAlpha=.55
 for(let i=0;i<W;i+=42)for(let j=0;j<H;j+=42){
 let n=Math.floor(Math.hypot(i-X,j-Y)/42-dance*1.6)
 box(i,j,40,40,['#054c82','#762bb4','#ac1b68','#144754'][(n%4+4)%4])}
 c.globalAlpha=.32
 for(let a=0;a<12;a++){c.save();c.translate(X,Y);c.rotate(t*.48+a*pi/6);box(-2,0,4,H+W,a%2?pink:'cyan');c.restore()}
 c.globalAlpha=1
 for(let i=0;i<3;i++)ring(X,Y,77+i*25+drop*36,i%2?pink:'cyan')
 vinyl(X,Y,55+9*pulse)
 for(let i=0;i<8;i++){let a=t*1.7+i*pi/4;label('♫',X+cos(a)*87,Y+sin(a)*87,18,i%2?gold:'cyan')}
 c.restore()
}
function menu(){
sky();let k=Math.min(.61,W/540),y=H*.51+14+sin(t*4)*4
c.save();c.translate(X,y);c.scale(k,k)
for(let a of [-1,1]){c.save();c.translate(a<0?-195:150,a<0?-190:-155);c.rotate(a*.64);for(let j=0;j<12;j++){let w=rand(16)+4;box(-w,-j*6,w*2,8,j>6?'#ff551c':'#ffbb22');box(-w/2,-j*5,w,6,white)}c.restore()}
c.restore();hero(X,y,k);logo()
label('✦ ЭРА ОРДЫ ✦',X,54+Math.min(9,(W-40)/47)*8+25,15,white)
let mobile=W<490
vinyl(X-(mobile?112:176),H*.63, (mobile?32:48)+sin(t*5)*3)
if(!mobile||H>=680)label('Q • РЕЙВ',X-(mobile?112:176),H*.63+(mobile?42:60),12,'cyan')
draw95(X+(mobile?110:174),H*.655+sin(t*8)*1.5,pi*.66,mobile?.103:.16)
btn(X,H-154,Math.min(W-24,268),48,'▶  МЕГАКАРТА • ОРДА',()=>startSeason('horde'),true,17)
btn(X-Math.min(70,W*.24),H-53,Math.min(128,W*.44),37,'КЛАССИКА',()=>start('classic'),false,12)
btn(X+Math.min(70,W*.24),H-53,Math.min(128,W*.44),37,'СКИНЫ',()=>showService('wardrobe'),false,12)
btn(X-Math.min(70,W*.24),H-98,Math.min(128,W*.44),36,'ГОРОД',enterWorld,false,13)
btn(X+Math.min(70,W*.24),H-98,Math.min(128,W*.44),36,'РАЗЛОМЫ',AB.open,false,13)
label('ontouchstart' in window?'Веди пальцем • №95 — таран':W<480?'WASD • ПРОБЕЛ • E — ТАРАН':'WASD / СТРЕЛКИ   •   ПРОБЕЛ — РЫВОК   •   E — ТАРАН №95   •   Q — РЕЙВ',X,H-18,12,'#c7acdf')
}
function start(id='classic',tag=''){
 seasonTag=tag;abAction='';abHud=[];abToast=null;
 if(!stages[id])id='classic';district=id;kills=0;runSettled=false;result=null;resetInput();
 if(mode==='default'||mode==='main'){if(deck.hidden===false)showDeck(false);playMain()}
dance=recharge=drop=0;car=null;cool=0
p={x:X,y:Y,hp:5,inv:0,dash:0,cd:0,dx:1,dy:0,n:1,rate:.22,power:1,orbit:0};
 fracture=KF.create();sing=KS.create();admin=KAD.create();club.reset();lastManualBeat=-Infinity;KE.start(p,W,H)
foes=[];shots=[];fx=[];stars=[];age=spawn=fire=score=shake=slow=combo=0;lastKill=-5;level=1;next=Math.floor(stages[district].time/4);boss=null;state='play';stick=null;HM?.start(id,tag,W,H);AB.run('start');lastKillSound=-10;tone(80,.35,.12,600)
}
function end(win){
 if(runSettled)return;runSettled=true;state=win?'won':'dead';resetInput();KE.finish(win);
 best=Math.max(score,best);profile.best=best;try{localStorage.kostya=best}catch{}
 result=KP.settle(profile,district,{won:win,kills});
 if(seasonTag&&win){profile.wins++;profile.coins+=24;profile.xp+=30;result.coins+=24;result.xp+=30;const core=AB.data('core');core.cleared??=[];if(!core.cleared.includes(seasonTag))core.cleared.push(seasonTag);abApi.save()}
 AB.run('end',win);
 tone(win?220:240,.8,.1,win?1760:32,'sawtooth')
}
function burst(x,y,col,n=10){for(let i=0;i<n&&fx.length<1050;i++){let a=rand(6.28),v=rand(130);fx.push({x,y,vx:v*cos(a),vy:v*sin(a),col,life:rand(.35)+.12})}}
function dash(){if(state!='play'||p.cd>0||admin.lock==='DASH')return;KE.action('dash');p.dash=.17;p.inv=Math.max(p.inv,.36);p.cd=1.55;shake=4;let reflected=0;KM?.event('dash');
 for(const s of shots)if(s.bad&&reflected<3&&Math.hypot(s.x-p.x,s.y-p.y)<54){
   s.bad=false;s.note=true;s.vx*=-2.5;s.vy*=-2.5;s.life=1.4;reflected++;
 }
 if(reflected){KM?.event('reflect');score+=30*reflected;burst(p.x,p.y,'cyan',12);tone(380,.18,.06,850,'triangle')}
 else tone(580,.2,.06,55,'sawtooth')}
function enemy(big=false){
let a=rand(6.28),d=Math.min((X+20)/Math.abs(cos(a)),(Y+20)/Math.abs(sin(a))),id=big?'tooth':age>8&&R()<.32?'eye':'skull'
const st=stages[district];const hp=big?st.hp:id==='eye'?3:1+Math.floor(Math.min(age,60)/25);
 let e={id,x:big?X:X+d*cos(a),y:big?-32:Y+d*sin(a),r:big?34:11,hp,maxHp:hp,flash:0,speed:big?42+st.pattern*5:id==='eye'?40:48+Math.min(age,65)*.85+rand(22),cd:big?1.5:2+rand(2),a}
foes.push(e);if(big)boss=e;AB.run('enemy',e,big);return e
}
let lastKillSound=-10;
function hurt(e,d){
if(runSettled||e.hp<=0)return
// Let the three-lap finisher complete its full 95-car entrance.
 const orbitShield=e===boss&&(car?.target===boss||(sing.fx?.target===boss&&sing.fx.age<1.34));
 const floor=Math.max(orbitShield?1:0,e===boss&&district==='final'&&!admin.stolen?Math.ceil(e.maxHp*.35):0);
 d=AB.damage(e,d);if(d<=0)return; e.hp=Math.max(floor,e.hp-d);e.flash=.09
if(e.hp>0)return
burst(e.x,e.y,e===boss?gold:pink,14);combo=age-lastKill<1.4?Math.min(9,combo+1):1;lastKill=age;score+=10*combo
if(age-lastKillSound>.06){lastKillSound=age;tone(135+combo*25,.07,.025,68)}
if(e===boss){AB.run('kill',e);score+=5000;end(true)}
 else {kills++;AB.run('kill',e);if(R()<.075)stars.push({x:e.x,y:e.y,life:9})}
}
function bassShot(){
 if(state!=='play'||!club.active||club.mult!==10)return;
 const bt=Math.round(club.beat);if(bt===lastManualBeat)return;
 let aim,dist=Infinity;
 for(const f of foes)if(f.hp>0){const d=Math.hypot(f.x-p.x,f.y-p.y);if(d<dist){dist=d;aim=f}}
 if(!aim)return;
 lastManualBeat=bt;
 const a=Math.atan2(aim.y-p.y,aim.x-p.x);
 shots.push({x:p.x,y:p.y,vx:cos(a)*490,vy:sin(a)*490,life:1.8,mult:10,bass:true});
 KE.fire(a);tone(92,.17,.06,43,'triangle')
}
function update(dt){
age+=dt;club.step({dt,age,t,track,audio,mode,sound});shake=Math.max(0,shake-dt*21);p.inv-=dt;p.cd-=dt;p.dash-=dt;slow-=dt
const st=stages[district], span=Math.floor(st.time/4);
 if(KM?KM.due(st):age>=next&&level<4){
  if(KM)choices=KM.offer();
  else{next+=span;const pool=[0,1,2,3,4,5];choices=[];while(choices.length<3)choices.push(pool.splice(Math.floor(R()*pool.length),1)[0]);}
  state='choose';resetInput();tone(400,.4,.08,1200);return
 }
 if(age>=st.time&&!boss){enemy(true);tone(120,.8,.12,32)}
 spawn-=dt;
 if(spawn<0&&(KH?KH.room(abApi):foes.length<56)){
  spawn=(boss?.85:Math.max(.26,.62-age*.007))*st.spawn;
  if(KH)KH.wave(abApi,enemy);else {enemy();if(age>32&&!boss&&foes.length<56)enemy()}
 }

let dx=(+!!keys.KeyD||+!!keys.ArrowRight)-(+!!keys.KeyA||+!!keys.ArrowLeft),dy=(+!!keys.KeyS||+!!keys.ArrowDown)-(+!!keys.KeyW||+!!keys.ArrowUp)
if(stick){dx=stick.dx;dy=stick.dy}
let mag=Math.hypot(dx,dy)
if(p.dash<=0&&mag){p.dx=dx/mag;p.dy=dy/mag}
let move=dt*(p.dash>0?680:mag?162*(KM?.speed()||1):0)
if(HM?.active)HM.move(abApi,p.dx*move,p.dy*move);
else{p.x=Math.max(17,Math.min(W-17,p.x+p.dx*move));p.y=Math.max(56,Math.min(H-22,p.y+p.dy*move));}
if(district==='final'&&boss)KAD.step(admin,{dt,p,boss,W,H,damage});
if(runSettled)return;
AB.run('step',dt);if(runSettled)return;
KE.tick(dt,p,W,H,shots);
if(p.dash>0&&!reduceMotion)burst(p.x,p.y,gold,3)
KH?.recycle(abApi);groove(dt);let near=Infinity,target,idx=0
for(let e of foes){
let d=Math.hypot(e.x-p.x,e.y-p.y),a=Math.atan2(p.y-e.y,p.x-e.x),step=dt*(slow>0?.42:1)
e.flash-=dt
if(e.hp<=0)continue;
if(d<near){target=e;near=d}
if(dance>0||(club.active&&e!==boss)){
 let b=idx++*2.4+(dance>0?age*2.1:club.beat*.49),r=e===boss?70:108+14*(club.active?Math.abs(club.bob):sin(age*10+e.a))
 e.x+=(X+r*cos(b)-e.x)*dt*5;e.y+=(Y+r*sin(b)-e.y)*dt*5
 continue
}
if(!AB.some('foeStep',e,step)){
if(e.id=='eye'&&d<150)a+=1.55
e.x+=cos(a)*e.speed*step;e.y+=sin(a)*e.speed*step
if(e.id!='skull'&&(e.cd-=step)<0){
const k=e===boss?st.pattern:0, enraged=k===3&&e.hp<=e.maxHp/2, aim=Math.atan2(p.y-e.y,p.x-e.x);
 let n=e!==boss?1:k===1?5:k===2?10:k===3?(enraged?18:12):13;e.cd=e!==boss?3.6:k===1?.92:k===3?(enraged?.95:1.45):1.5;
 const speed=k===1?145:k===2?112:k===3?120:98;
 for(let j=0;j<n;j++){
 const angle=k===1?aim+(j-2)*.18:k===2?age*.84+j*2*pi/n:aim+j*2*pi/n+(k===3?age*.42:0);
 shots.push({x:e.x,y:e.y,vx:cos(angle)*speed,vy:sin(angle)*speed,bad:true,life:7})
 }}}
if(d<e.r+10){
if(p.dash>0&&!e.ram){hurt(e,10);e.ram=true}
else if(p.inv<=0){damage();if(e!==boss)hurt(e,99)}
}else e.ram=false
}
KH?.separate(foes,boss,dt,dance>0||club.active);
const carFrame=car;race(dt);if(runSettled)return;KS.step(sing,{dt,car:carFrame,boss,p,foes,hurt,W,H});if(runSettled)return;fire-=dt
if(target?.hp>0&&fire<=0){
fire=Math.max(.042,p.rate);let a=Math.atan2(target.y-p.y,target.x-p.x);KE.fire(a);KM?.volley(club.mult===10);
 if(club.mult===10){tone(550,.08,.025,880,'triangle');if(!reduceMotion)burst(p.x,p.y,'#f2ff85',4)}
for(let j=0;j<Math.min(17,p.n);j++){let b=a+(j?Math.ceil(j/2)*(j%2?1:-1)*.19:0);const shot={x:p.x,y:p.y,vx:cos(b)*425,vy:sin(b)*425,life:2,mult:club.mult};AB.run('fire',shot);shots.push(shot)}
tone(160,.056,.04,36,'sawtooth')
}
KH?.index(foes);
for(let s of shots){
AB.run('shotStep',s,dt);if(s.life<=0)continue;
let step=dt*(s.bad&&slow>0?.42:1);s.x+=step*s.vx;s.y+=step*s.vy;s.life-=step
if(s.bad){if(Math.hypot(s.x-p.x,s.y-p.y)<14){damage();s.life=0}}
else{
 const e=KH?KH.contact(s):foes.find(f=>f.hp>0&&Math.hypot(s.x-f.x,s.y-f.y)<f.r+5);
 if(e){hurt(e,s.echo?(e===boss?.28:.55):s.note&&e===boss?1:(s.power??p.power)*(s.mult||1));s.life=0}
}
if(runSettled)break
}
for(let i=0;i<p.orbit;i++){let a=t*4+i*2*pi/p.orbit;for(let e of foes)if(e.flash<=0&&Math.hypot(p.x+cos(a)*53-e.x,p.y+sin(a)*53-e.y)<e.r+9)hurt(e,2)}
if(runSettled)return;
for(let s of stars){s.life-=dt;if(Math.hypot(s.x-p.x,s.y-p.y)<25){p.hp=Math.min(5,p.hp+1);slow=3;s.life=0;KM?.event('milk');burst(p.x,p.y,'cyan');tone(450,.2,.05,900)}}
KF.step(fracture,{dt,p,foes,hurt,W,H});
for(let f of fx){f.x+=dt*f.vx;f.y+=dt*f.vy;f.life-=dt}
foes=foes.filter(e=>e.hp>0);shots=shots.filter(s=>s.life>0&&s.x>-60&&s.y>-60&&s.x<W+60&&s.y<H+60);stars=stars.filter(s=>s.life>0);fx=fx.filter(f=>f.life>0)
if(p.hp<=0&&state=='play')end(false)
}
function damage(){if(runSettled||p.inv>0)return;p.inv=1.3;p.hp--;KM?.event('hit');KF.detach(fracture,p,p.hp);shake=8;burst(p.x,p.y,pink,18);tone(180,.28,.1,32);if(p.hp<=0)end(false)}
const shotBuckets=[[],[],[],[],[]], visibleShots=[];
function paintShots(){
 for(const b of shotBuckets)b.length=0;
 visibleShots.length=0;
 for(const s of shots){
  if(s.x<-10||s.x>W+10||s.y<-10||s.y>H+10)continue;
  if(s.note){label('♪',s.x,s.y,16,'cyan');continue}
  shotBuckets[s.bad?4:s.echo?1:s.mult===10?2:s.guest?3:0].push(s);
  visibleShots.push(s);
 }
 const fill=(group,color,r)=>{
  if(!group.length)return;
  c.beginPath();c.fillStyle=color;
  for(const s of group){c.moveTo(s.x+r,s.y);c.arc(s.x,s.y,r,0,pi*2)}
  c.fill()
 };
 ['#fa7922','#83f6ed','#fff16a','#68ddff',pink].forEach((v,i)=>fill(shotBuckets[i],v,i===4?6:4));
 fill(visibleShots,white,2)
}
function arena(){
const st=stages[district];c.save();if(!reduceMotion)c.translate(rand(shake)-shake/2,rand(shake)-shake/2)
if(HM?.active)HM.draw(abApi);
else{
box(-10,-10,W+20,H+20,slow>0?'#0c2744':st.floor)
for(let i=0;i<W;i+=42)for(let j=0;j<H;j+=42){box(i,j,40,40,(i+j)%84?st.col:st.floor);box(i+5,j+hash(i+j)*35,10,2,'#341a45')}
for(let r of [106,111,154])ring(X,Y,r,'#502049')
for(let i=0;i<5;i++){let a=i*2*pi/5+t*.13;c.save();c.translate(X,Y);c.rotate(a);box(-146,-48,293,3,'#502049');c.restore()}
}
AB.run('arenaBack');if(dance>0&&!reduceMotion)dancefloor();club.draw(c,W,H,reduceMotion);for(let s of stars)sprite('milk',s.x,s.y+sin(t*6)*3,3,['',ink,white,'#3defff','#3776cc'])
for(let e of foes){if(KH&&!KH.visible(e,W,H)||AB.some('foeDraw',e)||KH?.draw(c,e,boss,t,club,reduceMotion))continue;let big=e===boss;sprite(e.id,e.x,e.y+(club.active&&!reduceMotion?club.bob*5:sin(t*5+e.a)*2),big?7:2,['',ink,e.flash>0?'#fff':big?white:e.id=='eye'?purple:'#ff705c',pink,gold])}
paintShots()
for(let f of fx)box(f.x,f.y,3,3,f.col)
raceFX();KS.draw(sing,c,{draw95,t,reduceMotion});KE.draw(c);
if(p.inv>0)ring(p.x,p.y,25,gold);
if(AB.some('hero'))KF.allies?.(fracture,c,reduceMotion);else KF.draw(fracture,c,{p,hp:p.hp,t,hero,tint:KP.color(profile),reduceMotion});
for(let i=0;i<p.orbit;i++){let a=t*4+i*2*pi/p.orbit;sprite('milk',p.x+cos(a)*53,p.y+sin(a)*53,2)}
c.restore()
if(HM?.active)HM.hud(abApi);
box(0,0,W,39,ink)
for(let i=0;i<5;i++)sprite('heart',17+i*18,20,2,['','#5b244a',i<p.hp?pink:'#301333'])
label(Math.floor(age/60)+':'+String(Math.floor(age%60)).padStart(2,0),X-12,20,13)
if(!admin.hide)label(String(score).padStart(6,'0'),W-84,20,11,gold,'right')
box(0,38,W*Math.min(age/st.time,1),3,purple)
if(!boss&&!abHud.length&&age%Math.floor(st.time/4)<2.6)label(st.label+'  •  ВОЛНА '+level,X,80,12,gold)
if(combo>1&&age-lastKill<1.4)label('×'+combo,33,64,22,gold)
if(club.active){label(club.mult===10?'РАЗРЫВ РЕАЛЬНОСТИ • ×10':'В БИТ • РАЗРЫВ РЕАЛЬНОСТИ',X,boss?H-156:115,Math.min(14,W/23),'#f2ff85');
 if(state==='play')btn(abAction?Math.min(76,X):X,H-102,abAction?114:132,51,club.mult===10?'B • БАСС ×10':'B • ПОЙМАЙ БИТ',bassShot,club.mult===10,11)
}
else if(dance>0)label('ДИСКОТЕКА • '+dance.toFixed(1),X,101,16,'cyan')
btn(X,H-35,96,39,admin.lock==='Q'?'Q УКРАДЕНА':recharge>0?'Q • '+recharge.toFixed(1):'Q • РЕЙВ',party,recharge<=0&&admin.lock!=='Q',13)
if(slow>0&&W>510&&!club.active)label('МОЛОЧНОЕ ВРЕМЯ',X,H-78,14,'cyan')
if(stick){ring(stick.x,stick.y,32,white);dot(stick.x+stick.dx,stick.y+stick.dy,12,purple)}
btn(56,H-35,88,39,admin.lock==='E'?'E УКРАДЕНА':cool>0?'95 • '+cool.toFixed(1):'E • №95',turbo,cool<=0&&admin.lock!=='E',14)
btn(W-55,H-35,86,39,admin.lock==='DASH'?'⚡ ЗАМОК':p.cd>0?p.cd.toFixed(1):'⚡ РЫВОК',dash,p.cd<=0&&admin.lock!=='DASH',13)
if(state=='play')btn(W-60,20,28,28,'II',pause);
if(district==='final')KAD.draw(admin,c,{W,H,t,reduceMotion,chorus:club.active});
if(boss){
 if(window.KostyakBossHP)KostyakBossHP.draw(abApi,boss.seasonName||st.name,district==='final'&&boss.hp<=boss.maxHp/2);
 else{box(X-114,48,228,18,ink);box(X-112,50,224*Math.max(0,boss.hp)/boss.maxHp,14,'#b12551');label(boss.seasonName||st.name,X,58,11)}
}

AB.run('arenaFront');
if(abAction&&state==='play')btn(W-73,H-97,Math.min(137,W*.38),42,abAction,abUse,true,W<380?10:12);
if(state==='play')abHud.forEach((txt,i)=>label(txt,X,80+i*15,Math.min(12,(W-12)/(txt.length*.62)),i?'#b6edff':'#faf5b3'));
if(state==='play'&&abToast?.until>t)label(abToast.text,X,H*.30,Math.min(13,W/43),'#fff6b1');

}
const ups=[['ДРОБОВИК','Ещё две пули за выстрел'],['КОСТНЫЙ ТЕХНО','Скорострельность +60%'],['МЛЕЧНЫЙ ПУТЬ','Два пакета молока на орбите'],['КРЕПКИЕ КОСТИ','Все сердца + усиление пуль'],['БОЛЬШОЙ ХРУСТ','Урон каждой пули +2'],['ШВЕДСКИЙ СТОЛ','Урон +1 и пакет на орбите']]
function pick(i){if(state!='choose')return;if(KM){if(!KM.pick(i))return;}else [()=>p.n+=2,()=>p.rate/=1.6,()=>p.orbit+=2,()=>{p.hp=5;p.power++},()=>p.power+=2,()=>{p.power++;p.orbit++}][choices[i]]();level++;state='play';tone(330,.18,.07,880)}
function pause(){
 if(state==='play'){state='pause';resetInput()}
 else if(state==='pause'){state='play';if(sound&&mode==='main')playMain();else if(sound&&mode==='file'&&audio)audio.play().catch(()=>{})}
}
function overlay(){
box(0,0,W,H,'#0d061bea')
if(state=='choose'){
if(KM){KM.draw(pick);return;}
label('ВЫБЕРИ МУТАЦИЮ',X,Y-138,25,gold)
choices.forEach((k,i)=>{let y=Y-64+i*76;btn(X,y,290,63,'',()=>pick(i));label((i+1)+'  '+ups[k][0],X,y-10,16,gold);label(ups[k][1],X,y+12,12)})
}else{
let paused=state=='pause'
label(paused?'ПАУЗА':state=='won'?(seasonTag==='reality'?'РЕАЛЬНОСТЬ СПАСЕНА!':'РАЙОН ЗАЧИЩЕН!'):'РАССЫПАЛСЯ',X,Y-90,Math.min(28,W/11),gold);
 if(!paused&&state==='dead')label('КЛАДБИЩЕ • '+KE.count()+'/20 ЭХО',X,Y-63,11,'#83f6ed');
 if(!paused&&result)label('+'+(result.xp||0)+' XP  •  +'+(result.coins||0)+' КОСТЕЙ  •  +'+(result.tickets||0)+' БИЛ.',X,Y-15,11,pink)
label('ОЧКИ '+score+'  •  '+Math.floor(age)+' СЕК',X,Y-41,15)
btn(X,Y+27,212,53,paused?'ПРОДОЛЖИТЬ':district==='classic'||seasonTag==='horde'?'ЕЩЁ РАЗ':'В ГОРОД',paused?pause:seasonTag==='horde'?()=>startSeason('horde'):district==='classic'?()=>start('classic'):enterWorld,true,18)
btn(seasonTag?X-75:X,Y+91,seasonTag?132:167,41,paused&&district!=='classic'?'В ГОРОД':'В МЕНЮ',()=>{
 if(paused&&district!=='classic')enterWorld();
 else{state='menu';resetInput()}
});
if(seasonTag)btn(X+75,Y+91,132,41,'РАЗЛОМЫ',AB.open,false,13);
if(abToast?.until>t)label(abToast.text,X,Y+136,Math.min(12,W/42),'#fff6b1');
}}
function abUse(){if(state==='play')AB.some('action')}
function unlock(){try{ac??=new AudioContext();if(ac.state=='suspended')ac.resume()}catch{}}
const nav=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','KeyF','KeyQ','KeyE','KeyB','KeyX','KeyM','KeyH','Escape','Digit1','Digit2','Digit3','KeyP']);
window.onkeydown=e=>{
 if(state==='service'||e.target.closest?.('button,input,a,textarea,select'))return;
 if(nav.has(e.code))e.preventDefault();
 if(e.code==='KeyM'&&(state==='menu'||state==='world'||state==='pause')){AB.open();return}
 if(e.code==='KeyH'&&state==='menu'){unlock();startSeason('horde');return}
 unlock();keys[e.code]=true;if(e.repeat)return;
 if(state==='online-guest'){AB.run('guestKey',e.code);return}
 if(state==='world'){
  if(e.code==='KeyF'||e.code==='Enter')interact();
  if(e.code==='Escape'){state='menu';resetInput()}
  return
 }
 if(state==='menu'&&(e.code==='Space'||e.code==='Enter')){startSeason('horde');return}
 if(state==='play'&&district==='final'&&(e.code==='KeyF'||e.code==='Enter')&&KAD.claim(admin,p))return;
 if(e.code==='KeyX'){abUse();return}
 if(e.code==='KeyB')bassShot();
 if(e.code==='KeyE')turbo();if(e.code==='KeyQ')party();
 if(e.code==='Escape'||e.code==='KeyP')pause();
 if(e.code==='Space'||e.code==='Enter'){
  if(state==='play')dash();else if(state==='pause')pause();
  else if(state==='won'||state==='dead'){if(seasonTag==='horde')startSeason('horde');else if(district==='classic')start('classic');else enterWorld()}
 }
 if(state==='choose'&&['1','2','3'].includes(e.key))pick(+e.key-1)
};
window.onkeyup=e=>{keys[e.code]=false};
window.onblur=()=>{resetInput();if(state==='play'&&!(abApi.online&&['coop','bank'].includes(seasonTag)))pause()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){resetInput();if(state==='play'&&!(abApi.online&&['coop','bank'].includes(seasonTag)))pause();if(audio&&!audio.paused)audio.pause()}});
function position(e){const q=canvas.getBoundingClientRect();return [(e.clientX-q.left)*W/q.width,(e.clientY-q.top)*H/q.height]}
canvas.onpointerdown=e=>{
 if(state==='service')return;unlock();canvas.focus({preventScroll:true});
 let [x,y]=position(e);if(state==='play'&&district==='final'&&KAD.claim(admin,p,x,y))return;
 let b=buttons.find(b=>Math.abs(x-b.x)<b.w/2+3&&Math.abs(y-b.y)<b.h/2+3);
 if(b)b.fn();
 else if((state==='play'||state==='world'||state==='online-guest')&&!stick){canvas.setPointerCapture(e.pointerId);stick={x,y,dx:0,dy:0,id:e.pointerId}}
};
canvas.onpointermove=e=>{
 if(stick?.id===e.pointerId){
  const [x,y]=position(e),dx=x-stick.x,dy=y-stick.y,n=Math.hypot(dx,dy), d=Math.max(1,n/30);
  stick.dx=n>6?dx/d:0;stick.dy=n>6?dy/d:0
 }
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(stick?.id===e.pointerId)stick=null};
let last=0
function loop(now){
let dt=Math.max(0,Math.min(.035,(now-last)/1000));last=now;t+=dt;buttons=[];abHud=[];if(state==='play')abAction=''
if(state==='menu')menu();
else if(state==='world'){stepWorld(dt);drawWorld()}
else if(state==='online-guest'){AB.run('guestFrame',dt)}
else if(state!=='service'){
if(state=='play'){
if(mode=='synth'&&Math.floor(t*8)!=beat){beat=Math.floor(t*8);if(beat%4==0)tone(145,.18,.12,30,'sine');if(beat%2==0)tone([55,55,82,55,65,55,73,58][beat/2%8],.115,.052,45,'sawtooth');else tone(5300,.03,.012,3200)}
update(dt)}
arena();if(state!='play'){buttons=[];overlay()}}
if(state=='menu'||state=='pause')btn(72,20,122,25,(window.KostyakAudio?.blocked?'▶ DANCIN’':'♫ DANCIN’'),music,false,13)
if(state!=='service'&&state!=='world'&&state!=='online-guest')btn(W-22,20,29,25,sound?'♫':'×',()=>window.KostyakAudio?.toggle(),false,17)
AB.run("frame",dt);requestAnimationFrame(loop)}
requestAnimationFrame(loop)

const el=id=>document.getElementById(id),deck=el('dj'),slot=el('player')
let audio,wet,dry,localUrl,mode='default'
const track=el('track')
function playMain(){return window.KostyakAudio?.play()}
el('maintrack').onclick=()=>{if(audio!==track)silence();window.KostyakAudio?.select();showDeck(false)}

function silence(){
 slot.replaceChildren();slot.hidden=true;deck.className=''
 if(audio){audio.pause();audio=null;if(localUrl){URL.revokeObjectURL(localUrl);localUrl=null}}
 mode='synth'
}
function showDeck(on){
 deck.hidden=!on;document.body.classList.toggle('open',on);resize()
}
function music(){
 if(state=='play')pause()
 if(!deck.hidden){el('back').click();return}
 showDeck(true)
 window.KostyakAudio?.describe()
}
el('yt').onclick=()=>{
 silence();mode='video';deck.className='video';slot.hidden=false
 let f=document.createElement('iframe');f.title='Aaron Smith — Dancin’ (KRONO Remix) Slowed + Reverb'
 f.allow='autoplay; encrypted-media; picture-in-picture';f.src='https://www.youtube.com/embed/vNQ0DLtY4EQ?autoplay=1&loop=1&playlist=vNQ0DLtY4EQ'
 slot.append(f);el('msg').textContent='Если плеер недоступен, нажми ↗ YouTube';el('back').textContent='Остановить'
}
el('external').onclick=()=>{silence();mode='external';showDeck(false)}
el('back').onclick=()=>{silence();showDeck(false)}
el('file').onclick=()=>el('upload').click()
el('upload').onchange=async e=>{
 let file=e.target.files[0];if(!file)return
 silence();unlock();e.target.value=''
 try{
 localUrl=URL.createObjectURL(file);audio=new Audio(localUrl);audio.loop=true;audio.muted=!sound
 let src=ac.createMediaElementSource(audio),verb=ac.createConvolver(),len=ac.sampleRate*2,buf=ac.createBuffer(2,len,ac.sampleRate)
 for(let ch=0;ch<2;ch++){let data=buf.getChannelData(ch);for(let i=0;i<len;i++)data[i]=(R()*2-1)*(1-i/len)**3}
 verb.buffer=buf;wet=ac.createGain();dry=ac.createGain()
 src.connect(dry).connect(ac.destination);src.connect(verb).connect(wet).connect(ac.destination)
 audio.preservesPitch=false
 let processed=/slowed|reverb/i.test(file.name)
 audio.playbackRate=processed?1:.84;wet.gain.value=processed?0:.24;dry.gain.value=.65
 await audio.play();mode='file';showDeck(false)
 }catch{silence();el('msg').textContent='Не удалось открыть аудио. Попробуй MP3.'}
}
