window.KostyakSingularity=(()=>{
 const TAU=Math.PI*2,N=95,create=()=>({used:false,warpUsed:false,fx:null,lap:0});
 // Continuous acceleration from 4 to 8.6 rad/s, then an unbroken top-speed drift.
 function angle(sec){
  const t=Math.max(0,sec), k=Math.min(1.8,t);
  return 4*k+2.3*k*k/1.8+8.6*(t-k)
 }
 function step(s,{dt,car,boss,foes,hurt,W,H}){
  const orbit=car?.drift&&boss?.hp>0&&car.target===boss&&!s.used;
  s.lap=orbit?Math.min(3,Math.floor((car.orbitAngle||0)/TAU)):0;
  if(s.lap===3){s.used=true;s.fx={x:boss.x,y:boss.y,target:boss,age:0,cars:[],hit:new Set()}}
  // A free-space warp doesn't consume the boss finisher.
  if(!s.warpUsed&&!s.fx&&!boss&&car?.drift&&!car.target&&car.orbitAngle>=2*TAU){
    s.warpUsed=true;s.fx={x:W/2,y:H/2,target:null,warp:true,age:0,cars:[],hit:new Set()}
  }
  const f=s.fx;if(!f)return;f.age+=dt;if(f.age>2.45){s.fx=null;return}
  while(f.cars.length<N&&f.age>=.32+f.cars.length*.009){
   const i=f.cars.length,a=i*2.39996323,v=220+((i*83)%210);
   f.cars.push({x:f.x,y:f.y,a,v,life:1.22,dx:Math.cos(a),dy:Math.sin(a)});
   if(i%19===0&&boss===f.target&&boss?.hp>0&&Math.hypot(boss.x-f.x,boss.y-f.y)<135)hurt(boss,3)
  }
  for(const m of f.cars){
   if(m.life<=0)continue;m.life-=dt;m.x+=m.dx*m.v*dt;m.y+=m.dy*m.v*dt;
   if(m.x<-20||m.x>W+20||m.y<-20||m.y>H+20){m.life=0;continue}
   for(const e of foes)if(e!==boss&&e!==f.target&&e.hp>0&&!f.hit.has(e)&&(e.x-m.x)**2+(e.y-m.y)**2<(e.r+11)**2){f.hit.add(e);hurt(e,5)}
  }
 }
 function draw(s,c,{draw95,t,reduceMotion}){
  const f=s.fx;if(!f)return;
  const {x,y,age,cars}=f,k=Math.max(0,Math.min(1,age*5,(1.65-age)*2.1));c.save();
  if(k>0){
   c.save();c.translate(x,y);c.scale(k,k);c.rotate(-.36);
   c.fillStyle='#070315';c.beginPath();c.arc(0,0,38,0,TAU);c.fill();
   for(let i=0;i<8;i++){
    c.strokeStyle=['#ff506c','#f9be4e','#b271ff','#96f9ff'][i%4];c.lineWidth=4-i*.36;
    const a=(reduceMotion?0:t)*(5+i*.4)+i*2.4,r=40+i*6;
    c.beginPath();c.ellipse(0,0,r,i?16+i*2:r,0,a,a+(i?3.95:TAU));c.stroke()
   }c.restore()
  }
  c.lineWidth=2;c.strokeStyle='#ffb044';c.globalAlpha=.65;c.beginPath();
  for(const m of cars)if(m.life>0&&!reduceMotion){c.moveTo(m.x,m.y);c.lineTo(m.x-m.dx*19,m.y-m.dy*19)}c.stroke();
  for(const m of cars)if(m.life>0){c.globalAlpha=Math.min(1,m.life*5);draw95(m.x,m.y,m.a,.034)}
  if(k>0){c.textAlign='center';c.font='900 15px system-ui';c.globalAlpha=k;c.fillStyle='#fff59b';c.strokeStyle='#120c1c';c.lineWidth=4;const msg=f.warp?'СВЕРХСВЕТ × 95':'КАЧАУ × 95';c.strokeText(msg,x,y+5);c.fillText(msg,x,y+5)}
  c.restore()
 }
 return {create,angle,step,draw}
})();
