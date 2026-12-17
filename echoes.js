window.KostyakEchoes=(()=>{
 const key='kostyak.echoes.v1',cap=2400,colors=['#7bf9ed','#ffc585','#ff80ce','#8bbfff'];
 const clamp=v=>Math.min(1,Math.max(0,v)),unit=v=>Math.round(4095*clamp(v));
 const valid=r=>Array.isArray(r)&&r.length>=2&&r.length<=cap&&Array.isArray(r[0])&&r[0][0]===0&&
   r.every((v,i)=>Array.isArray(v)&&v.length===4&&v.every(Number.isSafeInteger)&&v[0]>=(i?r[i-1][0]:0)&&v[0]<=86400000&&v[1]>=0&&v[1]<=4095&&v[2]>=0&&v[2]<=4095&&v[3]>=-4&&v[3]<=6284);
 let graves=[],team=[],rec=null,t=0,x=0,y=0;
 try{const a=localStorage.getItem(key);if(a&&a.length<1600000)graves=JSON.parse(a).slice(0,20).filter(valid)}catch{}
 function pose(p,w,h){x=unit((p.x-17)/Math.max(1,w-34));y=unit((p.y-56)/Math.max(1,h-78))}
 function mark(k=-1){if(!rec)return;if(rec.length>=cap)rec=rec.filter((_,i)=>i%2===0);rec.push([Math.round(t),x,y,k])}
 function start(p,w,h){
   t=0;rec=[];pose(p,w,h);mark();
   team=graves.map((r,i)=>({r,i:0,delay:Math.min(950,i*50),cycle:-1,life:Math.max(1250,r.at(-1)[0]+340),cool:0,flash:0}))
 }
 function finish(win){
   if(!rec)return;mark();
   if(!win&&valid(rec)){graves=[rec,...graves.slice(0,19)];try{localStorage.setItem(key,JSON.stringify(graves))}catch{}}
   rec=null
 }
 function tick(dt,p,w,h,shots){
   if(!rec)return;t+=dt*1000;pose(p,w,h);if(t-rec.at(-1)[0]>=100)mark();
   let budget=84;for(const s of shots)if(s.echo&&s.life>0)budget--;
   const px=v=>17+v*(w-34)/4095,py=v=>56+v*(h-78)/4095;
   for(const g of team){
     const elapsed=t-g.delay;if(elapsed<0)continue;
     const phase=elapsed%g.life,cycle=Math.floor(elapsed/g.life),r=g.r;
     if(g.cycle!==cycle){g.i=0;g.cycle=cycle}
     while(g.i<r.length&&r[g.i][0]<=phase){
       const [,u,v,k]=r[g.i++];
       if(k<=-2){g.tint=colors[-k-1];g.flash=t+360}
       if(k>=0&&t>=g.cool&&budget>0){const a=k/1000;shots.push({x:px(u),y:py(v),vx:425*Math.cos(a),vy:425*Math.sin(a),life:1.35,echo:true});budget--;g.cool=t+280}
     }
     const a=r[g.i-1],b=r[g.i]||a,f=clamp((phase-a[0])/Math.max(1,b[0]-a[0]));
     g.x=px(a[1]+(b[1]-a[1])*f);g.y=py(a[2]+(b[2]-a[2])*f);g.alpha=clamp((g.life-phase)/300)
   }
 }
 function draw(c){
   for(const g of team){
     if(g.x==null)continue;c.save();c.translate(g.x,g.y);
     const pulse=clamp((g.flash-t)/360),color=pulse?g.tint:colors[0];
     c.globalAlpha=.62*g.alpha;c.fillStyle=color;
     if(pulse){c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.arc(0,0,12+19*(1-pulse),0,Math.PI*2);c.stroke()}
     c.fillRect(-6,-8,12,10);c.fillRect(-8,-6,16,6);c.fillRect(-4,2,8,3);
     c.fillStyle='#162342';c.fillRect(-5,-5,4,4);c.fillRect(1,-5,4,4);c.fillRect(-1,2,2,3);
     c.fillStyle=color;c.globalAlpha=.36*g.alpha;
     for(let j=-1;j<=1;j++)c.fillRect(j*5-1,6,3,5+3*Math.sin(t/130+j*2+g.delay));c.restore()
   }
 }
 return {start,finish,tick,draw,count:()=>graves.length,
   fire:a=>{if(Number.isFinite(a))mark(Math.round(((a%(Math.PI*2)+Math.PI*2)%(Math.PI*2))*1000))},
   action:name=>{const k=['dash','party','turbo'].indexOf(name);if(k>=0)mark(-2-k)}
 }
})();
