window.KostyakAdmin=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function create(){return {t:0,stolen:false,hide:false,lock:'',hold:0,ready:false}}
 function claim(s,p,x,y){
  if(!s?.ready||s.stolen)return false;
  if(x!=null&&Math.hypot(s.x-x,s.y-y)>36)return false;
  if(dist(s,p)>54){s.warn=1;return x!=null}
  s.stolen=true;s.hide=false;s.lock='';s.hold=0;s.pull=false;s.win=2;return true
 }
 function step(s,{dt,p,boss,W,H,damage}){
  s.t+=dt;s.warn=Math.max(0,(s.warn||0)-dt);s.p=p;s.boss=boss;
  if(s.stolen){s.win=Math.max(0,s.win-dt);return}
  const k=Math.min(1,s.t/24),a=s.a=6+Math.min(100,W*.16)*k,b=s.b=68+38*k,d=s.d=H-78-46*k;
  const phase=s.t%9,n=Math.floor(s.t/9);
  s.hide=s.t>2;s.lock=phase>3&&phase<5?['Q','E','DASH'][n%3]:'';
  s.pull=phase>=6&&phase<8.4;s.alert=phase>=5&&phase<6;
  const bin=s.bin={x:W/2,y:d-32},r=dist(p,bin)||1;
  if(s.pull&&p.dash<=0){
   const z=Math.min(76*dt/r,1);p.x+=(bin.x-p.x)*z;p.y+=(bin.y-p.y)*z;
   if(dist(p,bin)<23){damage();p.y=bin.y-64}
  }
  for(const o of [p,boss]){
   const m=o===p?16:(o.r||34);
   o.x=clamp(o.x,a+m,W-a-m);o.y=clamp(o.y,b+m,d-m)
  }
  if(!s.ready&&(s.t>=4||boss.hp<=boss.maxHp*.62)){s.ready=true;s.side=boss.x<W/2?1:-1}
  if(s.ready){
   s.x=W/2+s.side*(W/2-a-46);s.y=b+(d-b)*.34;
   s.hold=dist(s,p)<=54?s.hold+dt:0;if(s.hold>=.45)claim(s,p)
  }
 }
 function draw(s,c,{W,H,reduceMotion,chorus}){
  if(!s?.p)return;c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  function tag(t,y,ink='#61ffde'){
   c.font='bold '+(W<420?11:13)+'px monospace';const w=Math.min(W-12,c.measureText(t).width+22);
   c.fillStyle='#120d24ed';c.fillRect((W-w)/2,y-10,w,20);c.fillStyle=ink;c.fillText(t,W/2,y,w-8)
  }
  function cursor(x,y){
   c.save();c.translate(x-7,y-11);c.beginPath();c.moveTo(0,0);
   for(const [u,v] of [[0,25],[6,19],[11,29],[16,26],[11,17],[21,17]])c.lineTo(u,v);
   c.closePath();c.strokeStyle='#160b30';c.lineWidth=4;c.stroke();c.fillStyle=s.stolen?'#62ffda':'white';c.fill();c.restore()
  }
  if(s.stolen){cursor(s.p.x+21,s.p.y-22);if(s.win>0)tag('КУРСОР ТВОЙ • ДОБЕЙ АДМИНА!',94);c.restore();return}
  const {a,b,d,bin,p,boss}=s,red='#ff5378',cyan='#61ffde';
  c.fillStyle='#160d2755';c.fillRect(0,42,W,b-42);c.fillRect(0,d,W,Math.max(0,H-d-64));c.fillRect(0,b,a,d-b);c.fillRect(W-a,b,a,d-b);
  c.strokeStyle=red;c.lineWidth=2;c.setLineDash([7,5]);c.strokeRect(a,b,W-a*2,d-b);c.setLineDash([]);
  c.strokeStyle=cyan;c.strokeRect(boss.x-36,boss.y-39,72,75);c.fillStyle=cyan;c.fillRect(boss.x-37,boss.y-45,74,12);
  c.fillStyle='#131129';c.font='bold 10px monospace';c.fillText('ADMIN   ×',boss.x,boss.y-39);
  if(s.alert||s.pull){
   c.strokeStyle=s.pull?red:'#ffd648';c.setLineDash([6,6]);c.lineDashOffset=reduceMotion?0:-s.t*24;
   c.beginPath();c.moveTo(p.x,p.y);c.lineTo(bin.x,bin.y);c.stroke();c.setLineDash([])
  }
  const x=bin.x,y=bin.y;c.fillStyle='#20132f';c.fillRect(x-16,y-13,32,31);c.strokeStyle=s.pull?red:'#e4dff6';
  c.strokeRect(x-16,y-13,32,31);c.strokeRect(x-20,y-18,40,4);c.strokeRect(x-5,y-22,10,4);for(let j=-8;j<=8;j+=8)c.strokeRect(x+j,y-7,1,18);
  if(s.ready){c.beginPath();c.arc(s.x,s.y,27+(reduceMotion?0:2*Math.sin(s.t*6)),0,Math.PI*2);c.strokeStyle=cyan;c.stroke();cursor(s.x,s.y);
   if(s.hold){c.beginPath();c.arc(s.x,s.y,33,-Math.PI/2,Math.PI*(2*s.hold/.45-.5));c.lineWidth=4;c.stroke()}
  }
  tag(!s.ready?'АДМИН • ЗАЩИТА 35%':s.warn?'ПОДОЙДИ БЛИЖЕ К СТРЕЛКЕ':s.hold?'КРАДЁМ КУРСОР…':'К СТРЕЛКЕ → ТАП / F ИЛИ ПОСТОЙ',92);
  const msg=s.pull?'БЕГИ ОТ КОРЗИНЫ!':s.alert?'ВНИМАНИЕ: ПЕРЕТАСКИВАНИЕ':s.lock?'УКРАДЕНА КНОПКА '+(s.lock==='DASH'?'РЫВОК':s.lock):s.t>2&&s.t<3?'СЧЁТ УДАЛЁН':'';
  if(msg)tag(msg,H-(chorus?146:86),red);c.restore()
 }
 return {create,step,draw,claim}
})();
