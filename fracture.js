window.KostyakFracture=(()=>{
 const names=['ЛЕВАЯ В ОТРЫВЕ','ПРАВАЯ В ДЕЛЕ','НОГИ УШЛИ В БОЙ','РЁБРА НА ВОЛЕ'];
 const hues=['#34faff','#ff6dbf','#ffd450','#bcff62'],ink='#170a27',bone='#fff6db';
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
 const quips=['ГДЕ, БЛИН, ТЕЛО?!','ДА НУ НАХРЕН!','Я ТУТ ГОЛОВА!','НОГИ, ВЫ КУДА?!'];
 const create=()=>({parts:[],bolts:[],time:0,total:0,cool:0,call:0,quips:0,nextQuip:0});
 function detach(s,p,hp=p.hp){
   if(hp<1||hp>4)return;
   const k=4-hp,a=[3.5,-.42,1.57,-1.57][k];if(s.parts.length>=8)s.parts.shift();
   s.parts.push({k,x:p.x,y:p.y,a,id:s.total++,kick:.18,cd:.19});s.call=1.05;s.last=k;s.phrase=names[k];if(k===3)s.nextQuip=s.time+1.25
 }
 function step(s,{dt,p,foes,hurt,W,H}){
   if(p.hp<=0)return;
   s.W=W;s.time+=dt;s.cool-=dt;s.call-=dt;
   if(p.hp===1 && s.call<=0 && s.time>=s.nextQuip){
     s.phrase=quips[s.quips++%quips.length];s.last=3;s.call=1.05;s.nextQuip=s.time+5.4
   }
   if(!s.parts.length&&!s.bolts.length)return;
   const taken=new Set();
   for(const b of s.parts){
     b.cd-=dt;b.kick-=dt;const a=s.time*2.6+2.4*b.id;
     let target,best=Infinity;
     if(b.kick<=0&&(b.k<2||b.cd<=0))for(const e of foes){
       if(e.hp<=0||e.x<0||e.y<32||e.x>W||e.y>H||(e.r>=25&&s.cool>0))continue;
       const d=Math.hypot(e.x-b.x,e.y-b.y)+(taken.has(e)?125:0);if(d<best){best=d;target=e}
     }
     if(target)taken.add(target);
     if(b.k<2){
       // Each detached arm orbits, aims and fires a capped, independent volley.
       const face=b.k===0?-1:1;
       const tx=clamp(p.x+face*40+Math.cos(a)*12,9,W-9),ty=clamp(p.y-12+Math.sin(a)*24,43,H-9);
       b.x+=(tx-b.x)*Math.min(1,dt*9);b.y+=(ty-b.y)*Math.min(1,dt*9);
       if(!target)continue;
       b.a=Math.atan2(target.y-b.y,target.x-b.x);
       if(b.cd<=0&&s.bolts.length<24){
         b.cd=b.k===0?.84:.99;b.kick=.09;
         s.bolts.push({x:b.x,y:b.y,k:b.k,a:b.a,vx:Math.cos(b.a)*395,vy:Math.sin(b.a)*395,life:1.62})
       }
       continue
     }
     const dx=(target?target.x:p.x+Math.cos(a)*39)-b.x,dy=(target?target.y:p.y+Math.sin(a)*39)-b.y,d=Math.hypot(dx,dy);
     if(target&&d<=target.r+8){b.a=d?Math.atan2(-dy,-dx):a;b.kick=.13;b.cd=b.k===3?.41:.72;if(target.r>=25)s.cool=.65;if(b.k===2&&target.r<25){
       target.x=clamp(target.x-Math.cos(b.a)*28,10,W-10);
       target.y=clamp(target.y-Math.sin(b.a)*28,45,H-10)
     }
     hurt(target,b.k===2&&target.r<25?2:1)}
     if(b.kick<=0)b.a=Math.atan2(dy,dx);
     const v=b.kick>0?dt*245:Math.min(d,dt*(target?295:225));b.x=clamp(b.x+Math.cos(b.a)*v,9,W-9);b.y=clamp(b.y+Math.sin(b.a)*v,43,H-9)
   }
   for(const v of s.bolts){
     v.x+=v.vx*dt;v.y+=v.vy*dt;v.life-=dt;
     for(const e of foes)if(e.hp>0&&(e.x-v.x)**2+(e.y-v.y)**2<(e.r+4)**2){
       hurt(e,e.r>=25?.7:1);v.life=0;break
     }
   }
   if(s.bolts.length)s.bolts=s.bolts.filter(v=>v.life>0&&v.x>=-8&&v.x<=W+8&&v.y>32&&v.y<H+8)
 }
 function part(c,k,x,y,a,lit){
   c.save();c.translate(x,y);c.rotate(a);
   for(const r of [2,0]){
     c.fillStyle=r?ink:lit?hues[k]:bone;
     const box=(u,v,w,h)=>c.fillRect(u-r,v-r,w+2*r,h+2*r);
     if(k===3){box(-1,-6,2,13);for(let i=0;i<3;i++)box(-7+i,-5+4*i,14-2*i,2)}
     else for(const v of k===2?[-4,4]:[0]){box(-7,v-1,14,3);box(-8,v-3,4,7);box(4,v-3,4,7)}
   }c.restore()
 }
 function allies(s,c,reduceMotion=false){
   for(const v of s.bolts){
     c.save();c.translate(v.x,v.y);c.rotate(v.a);c.fillStyle=hues[v.k];
     c.fillRect(-7,-1,12,3);c.fillStyle=bone;c.fillRect(1,-2,4,5);c.restore()
   }
   for(const b of s.parts){
     const arm=b.k<2;
     part(c,b.k,b.x,b.y,arm?b.a:reduceMotion?0:b.a+s.time*9,true);
     if(arm&&b.kick>0&&!reduceMotion){
       c.save();c.fillStyle=hues[b.k];c.fillRect(b.x+Math.cos(b.a)*11-2,b.y+Math.sin(b.a)*11-2,5,5);c.restore()
     }
   }
 }
 function draw(s,c,{p,hp=p.hp,t,hero,tint=bone,reduceMotion=false}){
   c.save();const beat=reduceMotion?0:Math.sin(t*12)*2;
   allies(s,c,reduceMotion);
   if(hp>=5)hero(p.x,p.y+5+beat,.144);
   else{
     const x=Math.round(p.x),y=Math.round(p.y+beat-(hp>1?9:0));
     if(hp>=4)part(c,1,x+12,y+12,1.17+beat*.11,false);
     if(hp>=3)part(c,2,x,y+23,1.57,false);
     if(hp>=2)part(c,3,x,y+12,0,false);
     const box=(u,v,w,h,col)=>{c.fillStyle=col;c.fillRect(x+u,y+v,w,h)};
     for(const r of [2,0]){const col=r?ink:tint;box(-10-r,-7-r,20+2*r,12+2*r,col);box(-7-r,-10-r,14+2*r,20+2*r,col)}
     for(const i of [-1,1]){box(i*5-3,-4,6,6,ink);box(i*5-1,-2,2,2,hp===1?'#ff3576':'#58fffb');box(i*3-1,7,2,4,ink)}
     box(-1,2,2,3,ink);box(-5,-9,6,2,'#fff')
   }
   if(s.call>0){
     c.font='bold 12px monospace';c.textAlign='center';c.textBaseline='middle';c.globalAlpha*=Math.min(1,s.call*4);
     c.lineWidth=4;c.strokeStyle=ink;c.fillStyle=hues[s.last];const x=clamp(p.x,72,(s.W||320)-72),y=p.y<109?p.y+43:p.y-34+beat;
     c.strokeText(s.phrase,x,y);c.fillText(s.phrase,x,y)
   }c.restore()
 }
 return {create,detach,step,draw,allies}
})();
