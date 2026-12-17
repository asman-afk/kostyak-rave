(() => {
const MW=1920,MH=1400,XS=[300,960,1620],YS=[210,700,1190],TAU=Math.PI*2;
const ink='#100d24',ice='#50f5fc',gold='#ffca55',rose='#ff5486',bone='#fff2cf';
const sites=[
 ['yard','Двор костей',300,700,'#b0f580','I'],['metro','Мёртвое метро',960,210,ice,'II'],
 ['desert','Соляные дюны',1620,700,'#ffa553','III'],['final','Клуб 206',960,1190,rose,'IV'],
 ['wardrobe','Гардероб',763,700,'#dc93ff','◆'],['casino','Фортуна',1157,700,gold,'7'],['rhythm','Ритм-бар',960,542,ice,'♫']
].map(([id,label,x,y,color,icon],i)=>({id,label,x,y,color,icon,kind:i<4?'stage':'service'}));
const tapes=[[300,210],[1620,210],[300,1190],[1620,1190],[630,700],[960,873]],blocks=[];
for(const x of [395,685,1055,1345])for(const y of [300,790])blocks.push({x,y,w:180,h:310,col:x<680?'#9bd359':x>1300?'#ef8548':y<700?ice:rose});
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),dist=(p,o)=>Math.hypot(p.x-o.x,p.y-o.y);
// Five contiguous districts. Roads, tapes and the original campaign stay on the same coordinates.
const regions=[
 ['ГОРОД МЁРТВЫХ','#3a2854','#302146','#9768bf'],
 ['КЛАДБИЩЕ АВТОМОБИЛЕЙ','#283344','#1d2c3e','#73bfdd'],
 ['КАЛЬЦИЕВАЯ ПУСТЫНЯ','#784033','#642f30','#ffc665'],
 ['МОЛОЧНЫЙ ОКЕАН','#327696','#245774','#9cffff'],
 ['ПОДЗЕМНАЯ ДИСКОТЕКА','#4e165a','#341340','#ff65ba']
];
function region(x,y){
 if(y<335+Math.sin(x*.015)*32)return 1;
 if(x>1390+Math.sin(y*.018)*32)return 2;
 if(x<648+Math.sin(y*.02)*37&&y>800+Math.sin(x*.023)*28)return 3;
 if(y>1005+Math.sin(x*.018)*29)return 4;
 return 0;
}
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let terrain;
function terrainMap(){
 if(terrain)return terrain;
 const a=document.createElement('canvas');a.width=MW;a.height=MH;
 const ctx=a.getContext('2d'),r=(x,y,w,h,k)=>{ctx.fillStyle=k;ctx.fillRect(x,y,w,h)};
 for(let x=0;x<MW;x+=40)for(let y=0;y<MH;y+=40){
   const z=region(x,y),[,tile,ground,edge]=regions[z],v=(x*19+y*13)%31;
   r(x,y,40,40,ground);r(x+1,y+1,38,38,(x+y)%80?tile:ground);
   r(x+5,y+v,9,2,edge+'42');
   if(z===3){
     r(x+3,y+v,13,3,'#caeffc60');r(x+13,y+v-2,11,2,'#f5fcfe6b');r(x+23,y+v+1,6,2,ice+'88')
   }else if(z===2){
     r(x+17,y+v,7,2,'#efa86777');r(x+21,y+v-2,16,2,'#ffdc7750')
   }else if(z===4)r(x+4,y+4,32,3,(v%2?pinkGlow:'#42f6ff4f'));
 }
 // Rusted wrecks and half-buried bones are scenery, not invisible obstacles.
 for(let x=46;x<MW-34;x+=94){
   const y=41+x%37;
   ctx.save();ctx.translate(x,y);ctx.rotate((x%5-2)*.19);
   r(-24,-10,48,21,ink);r(-22,-9,44,16,x%3?'#954434':'#317693');
   r(-14,-16,25,13,ink);r(-10,-13,17,9,'#466a80');
   r(-19,-1,8,3,'#ffd276');r(5,-1,8,3,'#fe9368');
   for(const n of [-16,10]){r(n,5,8,8,ink);r(n+2,7,4,4,'#71567d')}
   ctx.restore();
 }
 for(let i=0;i<9;i++){
   const x=1742+i%2*88,y=407+i*105;
   r(x-24,y+8,56,7,'#44172577');r(x-31,y-4,55,4,'#ffd87f');
   for(let j=0;j<5;j++)r(x-24+j*10,y-17+j*2,4,27-j*4,'#efc48c');
   r(x+19,y-11,16,15,ink);r(x+21,y-9,12,11,'#ffebb8');r(x+28,y-7,4,4,ink)
 }
 for(let i=0;i<10;i++){
   const x=56+i%2*95,y=820+i*56;
   r(x-15,y,30,5,'#97e9ef');r(x-12,y+5,24,5,'#2b375c');r(x-5,y-24,12,24,bone);r(x-4,y-28,9,5,ice);r(x-5,y-14,12,9,'#3c94d3');
 }
 // Soft ambient tint at the painted borders, independent of camera position.
 for(const [x,y,z] of [[1170,15,1],[1920,800,2],[168,1220,3],[1050,1400,4]]){
   const g=ctx.createRadialGradient(x,y,20,x,y,680);
   g.addColorStop(0,regions[z][3]+'3e');g.addColorStop(1,regions[z][3]+'00');r(0,0,MW,MH,g)
 }
 terrain=a;return a;
}
const pinkGlow='#fc388550';
function air(s,c,W,H){
 const z=region(s.x,s.y),now=reduced?0:s.t;
 const weather=s.weather||[1,0,0,0,0];
 c.save();
 for(let i=0;i<5;i++){
   const a=weather[i];if(a<.01)continue;
   c.globalAlpha=a*.055;c.fillStyle=regions[i][3];c.fillRect(0,0,W,H);
   c.globalAlpha=a*.42;
   for(let n=1;n<Math.min(65,Math.round(W/12)+18);n++){
     const speed=15+n%8*6;
     const x=((n*73+now*(i===2?speed*2:-speed*.27))%W+W)%W;
     const y=((n*197+now*(i===1?speed*3:-speed*.66))%H+H)%H;
     c.fillStyle=n%3?regions[i][3]:bone;
     if(i===3){c.beginPath();c.strokeStyle=c.fillStyle;c.lineWidth=1;c.arc(x,y,2+n%4,0,TAU);c.stroke()}
     else if(i===4){c.save();c.translate(x,y);c.rotate(.8+now);c.fillRect(-2,-2,4,4);c.restore()}
     else c.fillRect(x,y,i===2?6+n%8:2,i===1?8:2)
   }
 }
 c.restore();return z
}
function nearest(s){
 let best=null,d=76;
 for(const o of s.sites){const n=dist(s,o);if(n<=d){best=o;d=n}}
 return best
}
const create=()=>({x:960,y:734,cx:960,cy:734,t:0,walk:0,moving:false,sites:sites.map(o=>({...o})),found:[],flash:0});
function update(s,dt,dx,dy){
 dt=clamp(dt,0,.1);s.t+=dt;s.flash=Math.max(0,s.flash-dt);
 const z=region(s.x,s.y);
 s.weather??=[1,0,0,0,0];
 for(let i=0;i<5;i++)s.weather[i]+=((i===z?1:0)-s.weather[i])*(1-Math.exp(-2.7*dt));
 const v=dt*220/Math.max(1,Math.hypot(dx,dy));
 const free=(x,y)=>!blocks.some(b=>x>b.x-14&&x<b.x+b.w+14&&y>b.y-14&&y<b.y+b.h+14);
 const x=clamp(s.x+v*dx,26,MW-26),y=clamp(s.y+v*dy,32,MH-32),ox=s.x,oy=s.y;
 if(free(x,s.y))s.x=x;if(free(s.x,y))s.y=y;
 const d=Math.hypot(s.x-ox,s.y-oy);s.moving=d>.01;s.walk+=d*.066;
 const a=1-Math.exp(-11*dt);s.cx+=(s.x-s.cx)*a;s.cy+=(s.y-s.cy)*a;
 tapes.forEach(([tx,ty],i)=>{if(!s.found.includes(i)&&Math.hypot(tx-s.x,ty-s.y)<34){s.found.push(i);s.flash=1.6;s.onCollect?.(i)}});
}
function draw(s,c,W,H,profile={}){
 const axis=(p,n,m)=>Math.round(n>=m+160?(m-n)/2:clamp(p-n/2,-80,m+80-n));
 const left=axis(s.cx,W,MW),top=axis(s.cy,H,MH),px=s.x-left,py=s.y-top;
 const won=id=>(profile.cleared||[]).includes(id),goal=s.sites.find(o=>o.kind==='stage'&&!won(o.id)),near=nearest(s);
 const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const ring=(x,y,r,k,l=2)=>{c.strokeStyle=k;c.lineWidth=l;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()};
 const txt=(v,x,y,n,k)=>{c.font='900 '+n+'px monospace';c.fillStyle=ink;c.fillText(v,x+1,y+2);c.fillStyle=k;c.fillText(v,x,y)};
 const visible=(x,y,r=100)=>x>=left-r&&y>=top-r&&x<=left+W+r&&y<=top+H+r;
 c.save();c.textAlign='center';c.textBaseline='middle';box(0,0,W,H,'#100a21');c.save();c.translate(-left,-top);
 c.drawImage(terrainMap(),0,0);
 for(let i=0;i<3;i++){
  const x=XS[i],y=YS[i];box(x-67,0,134,MH,'#5d4169');box(x-63,0,126,MH,'#1a142e');
  box(0,y-67,MW,134,'#5d4169');box(0,y-63,MW,126,'#1a142e');
  for(let j=0;j<MW;j+=34){box(j,y-1,16,3,'#725679');if(j<MH)box(x-1,j,3,16,'#725679')}
 }
 for(const x of XS)for(const y of YS)if(visible(x,y,130)){box(x-67,y-67,134,134,'#1a142e');for(let i=-40;i<=40;i+=16)for(const z of [-1,1])box(x+i,y+z*83-10,8,20,'#4c385f')}
 for(const {x,y,w,h,col} of blocks)if(visible(x+w/2,y+h/2,195)){
  const stride=reduced?0:Math.sin(s.t*4+x*.01)*5;
  for(const side of [-1,1]){
   const lx=x+w/2+side*52+side*stride;
   box(lx-5,y+h-2,12,15,ink);box(lx-3,y+h,5,11,col);
   box(lx-8,y+h+7+side*stride,20,8,ink);box(lx-6,y+h+7+side*stride,14,4,col)
  }
  c.save();c.translate(0,-Math.abs(stride));
  box(x+10,y+12,w,h,'#130b24');box(x,y,w,h,ink);box(x+3,y+3,w-6,h-39,'#402756');
  box(x+6,y+6,w-12,4,col);box(x+13,y+19,w-26,h-74,'#291931');
  for(let j=0;j<9;j++)box(x+11+j*18,y+h-26,10,12,j%3?col:'#453653');
  for(let j=0;j<3;j++){box(x+24+j*46,y+33,35,38,ink);for(let k=0;k<4;k++)box(x+28+j*46,y+39+k*7,27,3,'#51335b')}
  ring(x+90,y+163,48,'#483052',5);ring(x+90,y+163,35,col);txt(x<680?'☠':x>1300?'☀':y<700?'M':'♫',x+90,y+163,32,col)
  c.restore();
 }
 tapes.forEach(([x,y],i)=>{if(!visible(x,y)||s.found.includes(i))return;y+=3*Math.sin(4*s.t+i);ring(x,y,20+Math.sin(5*s.t),gold);box(x-13,y-9,26,18,ink);box(x-11,y-7,22,10,gold);box(x-6,y+4,12,2,rose);for(const d of [-7,3])box(x+d,y-4,4,4,ink)});
 for(const o of s.sites)if(visible(o.x,o.y)){
  if(o.secret&&dist(s,o)>122)continue;
  const {x,y,color:k}=o,r=o.kind==='stage'?37:28,h=near===o;
  ring(x,y,r+5+Math.sin(s.t*4)*3,h?bone:k,h?4:2);ring(x,y,r-3,k);
  for(let i=0;i<4;i++){const a=s.t+i*TAU/4;box(x+Math.cos(a)*r-3,y+Math.sin(a)*r-3,6,6,k)}
  box(x-17,y-17,34,34,ink);
  if(o.secret){
    box(x-13,y-13,10,16,bone);box(x-14,y-12,12,3,k);
    box(x-7,y+6,11,7,bone);box(x-8,y-3,22,9,bone);box(x-5,y-2,16,4,'#2464ea');box(x+2,y,6,2,ice);
  }else txt(won(o.id)?'✓':o.icon,x,y,20,k);
  const w=Math.max(76,o.label.length*8+14);box(x-w/2,y-r-31,w,21,ink);txt(o.label,x,y-r-21,12,h?bone:k)
 }
 c.restore();
 const z=air(s,c,W,H);
 const bob=reduced?0:s.moving?Math.sin(s.walk)*2:Math.sin(s.t*3);box(px-15,py+14,30,5,ink);
 if(s.drawHero){c.save();s.drawHero(c,px,py+bob,s,profile);c.restore()}else{box(px-10,py-17+bob,20,19,bone);box(px-8,py+2+bob,16,9,rose)}
 if(goal&&!visible(goal.x,goal.y,-42)){
  const a=Math.atan2(goal.y-s.y,goal.x-s.x),x=clamp(px+Math.cos(a)*89,21,W-21),y=clamp(py+Math.sin(a)*89,65,H-85);
  c.save();c.translate(x,y);c.rotate(a);for(let i=-3;i<=3;i++)box(5-Math.abs(i)*3,i*3,6,3,goal.color);c.restore()
 }
 box(0,0,W,44,ink);txt(regions[z][0],W/2,14,Math.min(16,W/17),z?regions[z][3]:gold);
 txt('ПЕЧАТИ '+['yard','metro','desert'].filter(won).length+'/3  •  КАССЕТЫ '+s.found.length+'/6',W/2,33,11,bone);
 const mw=W<450?88:112,mh=Math.round(mw*MH/MW),mx=px>W-mw-30&&py<85+mh?10:W-mw-10,my=111,k=mw/MW;
 box(mx-3,my-3,mw+6,mh+6,ink);box(mx,my,mw,mh,'#2c2043');
 box(mx,my,mw,mh*.24,'#28617e');box(mx+mw*.73,my+mh*.24,mw*.27,mh*.76,'#874833');
 box(mx,my+mh*.57,mw*.34,mh*.43,'#4388a8');box(mx+mw*.34,my+mh*.72,mw*.39,mh*.28,'#842565');
 for(const x of XS)box(mx+x*k-1,my,3,mh,'#654e80');for(const y of YS)box(mx,my+y*k-1,mw,3,'#654e80');
 for(const o of s.sites){if(o.secret&&dist(s,o)>122)continue;const x=mx+o.x*k,y=my+o.y*k;box(x-2,y-2,5,5,won(o.id)?'#75648a':o.color);if(o===goal)ring(x,y,5+Math.sin(s.t*4),o.color,1)}
 ring(mx+s.x*k,my+s.y*k,3,bone);box(mx+s.x*k-1,my+s.y*k-1,2,2,bone);
 if(s.flash>0)txt('КАССЕТА '+s.found.length+'/6',clamp(px,70,W-70),clamp(py-54,64,H-95),14,gold);
 c.restore()
}
window.KostyakWorld={create,update,draw,nearest};
})();
