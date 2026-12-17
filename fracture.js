window.KostyakFracture=(()=>{
 const names=['ЛЕВАЯ В ОТРЫВЕ','ПРАВАЯ В ДЕЛЕ','НОГИ УШЛИ В БОЙ','РЁБРА НА ВОЛЕ'];
 const hues=['#34faff','#ff6dbf','#ffd450','#bcff62'],ink='#170a27',bone='#fff6db';
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
 const create=()=>({parts:[],time:0,total:0,cool:0,call:0});
 function detach(s,p,hp=p.hp){
   if(hp<1||hp>4)return;
   const k=4-hp,a=[3.5,-.42,1.57,-1.57][k];if(s.parts.length>=8)s.parts.shift();
   s.parts.push({k,x:p.x,y:p.y,a,id:s.total++,kick:.18,cd:.19});s.call=1.05;s.last=k
 }
 function step(s,{dt,p,foes,hurt,W,H}){
   if(p.hp<=0)return;
   s.W=W;s.time+=dt;s.cool-=dt;s.call-=dt;const taken=new Set();
   for(const b of s.parts){
     b.cd-=dt;b.kick-=dt;const a=s.time*2.6+2.4*b.id;
     let target,best=Infinity;
     if(b.kick<=0&&b.cd<=0)for(const e of foes){
       if(e.hp<=0||e.x<0||e.y<32||e.x>W||e.y>H||(e.r>=25&&s.cool>0))continue;
       const d=Math.hypot(e.x-b.x,e.y-b.y)+(taken.has(e)?125:0);if(d<best){best=d;target=e}
     }
     if(target)taken.add(target);
     const dx=(target?target.x:p.x+Math.cos(a)*39)-b.x,dy=(target?target.y:p.y+Math.sin(a)*39)-b.y,d=Math.hypot(dx,dy);
     if(target&&d<=target.r+8){b.a=d?Math.atan2(-dy,-dx):a;b.kick=.13;b.cd=b.k===3?.41:.72;if(target.r>=25)s.cool=.65;hurt(target,1)}
     if(b.kick<=0)b.a=Math.atan2(dy,dx);
     const v=b.kick>0?dt*245:Math.min(d,dt*(target?295:225));b.x=clamp(b.x+Math.cos(b.a)*v,9,W-9);b.y=clamp(b.y+Math.sin(b.a)*v,43,H-9)
   }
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
 function draw(s,c,{p,hp=p.hp,t,hero,tint=bone,reduceMotion=false}){
   c.save();const beat=reduceMotion?0:Math.sin(t*12)*2;
   for(const b of s.parts)part(c,b.k,b.x,b.y,reduceMotion?0:b.a+s.time*9,true);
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
     c.strokeText(names[s.last],x,y);c.fillText(names[s.last],x,y)
   }c.restore()
 }
 return {create,detach,step,draw}
})();
