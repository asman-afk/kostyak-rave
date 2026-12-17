/* Костяк • wave director. Only the ambient spawn clock calls wave().
 * Set pieces call enemy() individually, so a judge is one judge, not six.
 * All units stay simulated, including outside the camera. */
window.KostyakHorde=(()=>{
 'use strict';
 const PACK=6,CAP=56*PACK,NET=80; // season-online.js transmits at most 80 foes
 const {max,min,abs,floor,ceil,sin,random,sqrt}=Math;
 const clamp=(v,lo,hi)=>max(lo,min(hi,v));
 const limit=a=>a.online&&(a.tag==='coop'||a.tag==='bank')?NET:CAP;
 // Reserve a network slot for the boss before it has entered.
 function free(a){const cap=limit(a);return cap-a.foes.length-(cap===NET&&!a.boss?1:0)}
 function room(a){return free(a)>0}
 // Build a path just outside the visible field. Only use edges that still
 // have land behind them, and leave a safe opening around a nearby player.
 function rim(a){
  const map=window.KostyakHordeMap,w=a.W,h=a.H,player=a.p;
  let space=[Infinity,Infinity,Infinity,Infinity];
  if(map?.active)space=[map.offset.y,map.world.w-map.offset.x-w,map.world.h-map.offset.y-h,map.offset.x];
  const lines=[];let length=0;
  function part(i,x,y,lo,hi){
   if(hi-lo<8)return;
   length+=hi-lo;lines.push({i,x,y,lo,hi,end:length});
  }
  for(let i=0;i<4;i++){
   const margin=space[i]-17;
   if(margin<24)continue;
   const depth=min(margin,26+random()*16);
   const vertical=i%2, x=i===1?w+depth:-depth,y=i===2?h+depth:-depth;
   const lo=vertical?59:19,hi=vertical?h-20:w-19;
   const across=vertical?abs(x-player.x):abs(y-player.y);
   if(across>=108){part(i,x,y,lo,hi);continue}
   const safe=sqrt(108*108-across*across),along=vertical?player.y:player.x;
   part(i,x,y,lo,min(hi,along-safe));part(i,x,y,max(lo,along+safe),hi)
  }
  return {lines,length}
 }
 function place(e,path,phase){
  if(e.worldRole==='ceiling'||!path.length)return;
  const at=(phase%1)*path.length;
  for(const s of path.lines){
   if(at>=s.end)continue;
   const axis=s.hi-(s.end-at);
   e.x=s.i%2?s.x:axis;
   e.y=s.i%2?axis:s.y;
   break
  }
 }
 function wave(a,enemy=a.spawn){
  const n=Math.min((a.age>32&&!a.boss?2:1)*PACK,free(a));
  if(n<=0)return 0;
  const path=rim(a),seed=random();
  for(let i=0;i<n;i++){
   const e=enemy(false);
   e.horde=true;
   place(e,path,seed+(i+.44*random())/n)
  }
  return n
 }
 function recycle(a){
  const map=window.KostyakHordeMap;
  if(!map?.active)return 0;
  const {W,H,foes}=a,l=-map.offset.x,t=-map.offset.y,r=l+map.world.w,b=t+map.world.h;
  // No teleporting visible foes. Preserve HP, identity, score and drops.
  let path,n=0,phase;
  for(const e of foes){
   if(!e.horde||e===a.boss||e.hp<=0||e.worldRole)continue;
   if(e.x<-.7*W||e.x>1.7*W||e.y<-.7*H||e.y>1.7*H){
    if(!path){path=rim(a);phase=random()}
    place(e,path,phase+(n++)*.61803398875);
    e.cd=max(1.15,e.cd||0);e.ram=false
   }
   e.x=clamp(e.x,l+e.r,r-e.r);e.y=clamp(e.y,t+e.r,b-e.r)
  }
  return n
 }
 // Uniform 40 px hash. Reverse insertion preserves exact first-in-list
 // collision semantics. Oversized bosses are checked separately.
 const CELL=40,MASK=4095,heads=new Int32Array(MASK+1),large=[];
 let next=new Int32Array(512),cx=new Int32Array(512),cy=new Int32Array(512);
 let units=[],reach=0;
 function hash(x,y){return (x*71^y*173)&MASK}
 function index(foes){
  const n=foes.length;
  if(n>next.length){
   const sz=2**ceil(Math.log2(n));next=new Int32Array(sz);cx=new Int32Array(sz);cy=new Int32Array(sz)
  }
  heads.fill(-1);large.length=0;units=foes;reach=0;
  for(let i=n-1;i>=0;i--){
   const e=foes[i];if(e.hp<=0)continue;
   const x=cx[i]=floor(e.x/CELL),y=cy[i]=floor(e.y/CELL);
   // Chicken and other transforming bosses can change hitbox between
   // two consecutive bullets, after this frame's broad phase was built.
   if(e.id==='tooth'||e.r+5>CELL){large.push(i);continue}
   reach=max(reach,e.r+5);
   const h=hash(x,y);next[i]=heads[h];heads[h]=i
  }
 }
 function overlaps(e,s){
  if(!e||e.hp<=0)return false;
  const r=e.r+5,u=e.x-s.x,v=e.y-s.y;
  return u*u+v*v<r*r
 }
 function contact(s){
  if(s.bad||!Number.isFinite(s.x)||!Number.isFinite(s.y))return null;
  let first=units.length;
  for(let i=large.length-1;i>=0;i--){
   const j=large[i];
   if(overlaps(units[j],s)){first=j;break}
  }
  const x1=floor((s.x-reach)/CELL),x2=floor((s.x+reach)/CELL);
  const y1=floor((s.y-reach)/CELL),y2=floor((s.y+reach)/CELL);
  for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){
   for(let j=heads[hash(x,y)];j>=0&&j<first;j=next[j]){
    if(cx[j]===x&&cy[j]===y&&overlaps(units[j],s)){first=j;break}
   }
  }
  return units[first]||null
 }
 function separate(foes,boss,dt,freeze){
  if(freeze||foes.length<2||dt<=0)return;
  index(foes);
  // Limit both the number of contacts and impulse. A 336-unit rave
  // must never turn into a quadratic stampede when the music drops.
  for(let i=0;i<foes.length;i++){
   const e=foes[i];
   if(!e.horde||e===boss||e.hp<=0||e.worldRole==='ceiling')continue;
   let ux=0,uy=0,budget=40;
   const x0=cx[i],y0=cy[i];
   for(let y=y0-1;y<=y0+1&&budget;y++)for(let x=x0-1;x<=x0+1&&budget;x++){
    for(let j=heads[hash(x,y)];j>=0&&budget;j=next[j]){
     budget--;
     if(j===i||cx[j]!==x||cy[j]!==y)continue;
     const f=units[j],dx=e.x-f.x,dy=e.y-f.y,dist=dx*dx+dy*dy;
     if(dist>=484)continue;
     if(dist<.001){ux+=i>j?1:-1;uy+=(i^j)&1?1:-1;continue}
     const inv=1/sqrt(dist);ux+=dx*inv;uy+=dy*inv
    }
   }
   const w=24*min(.035,dt)/max(1,sqrt(ux*ux+uy*uy)/2.5);
   e.x+=ux*w;e.y+=uy*w
  }
 }
 function visible(e,w,h){
  const m=max(50,e.r+24);
  return e.x>=-m&&e.y>=-m&&e.x<=w+m&&e.y<=h+m
 }
 // Pre-rasterize the four ordinary sprites at logical pixel scale.
 // Keep custom renderer hooks, boss sprites and hero art untouched.
 const cache=new Map();
 function draw(c,e,boss,t,club,reduceMotion){
  if(e===boss||!e.horde||(e.id!=='eye'&&e.id!=='skull'))return false;
  const id=e.id,flash=e.flash>0,key=id+(flash?'!':'');
  let frame=cache.get(key);
  if(!frame){
   const rows=sprites[id];if(!rows)return false;
   frame=document.createElement('canvas');frame.width=rows[0].length*2;frame.height=rows.length*2;
   const b=frame.getContext('2d');if(!b)return false;
   const pal=['','#11091e',flash?'#fff':id==='eye'?'#ae79ff':'#ff705c','#ff4176','#ffbd36'];
   for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){
    const v=+rows[y][x];if(v){b.fillStyle=pal[v];b.fillRect(x*2,y*2,2,2)}
   }
   cache.set(key,frame)
  }
  const bob=reduceMotion?0:club.active?club.bob*5:sin(t*5+e.a)*2;
  c.drawImage(frame,Math.round(e.x)-frame.width/2,Math.round(e.y+bob)-frame.height/2);
  return true
 }
 return Object.freeze({room,wave,recycle,index,separate,contact,visible,draw,limit,pack:PACK,cap:CAP})
})();
