// Rolling open-world combat across a 16k × 16k continent.
// Camera-relative simulation: the original combat modules still deal in
// logical screen units, while landmarks and explored distances live in world space.
window.KostyakHordeMap=(()=>{
 'use strict';
 const W=16384,H=16384,MID=W/2,TILE=256,SPACING=640,TAU=Math.PI*2;
 const world=Object.freeze({w:W,h:H}),offset={x:0,y:0};
 const themes={yard:0,metro:1,desert:2,classic:3,absolute:4};
 const zones=[
  ['НЕОПОЛИС','#201b35','#272140','#332950','#614065','#b69dc8','#eda2ff'],
  ['ВЕЧНОЕ МЕТРО','#0d2431','#112b3c','#153749','#2a5966','#80a0bd','#7ae5fc'],
  ['СОЛЯНЫЕ ДЮНЫ','#31202c','#382534','#482e35','#885346','#cf9072','#ffc783'],
  ['ЛУННЫЙ ШЕЛЬФ','#17263c','#172e43','#1c3b53','#315773','#779dbd','#92f7da'],
  ['КЛУБ БЕЗ ДНА','#221636','#2a1a42','#392151','#6a4279','#b38ed2','#fda0da']
 ];
 const gifts=[
  ['АПТЕЧКА','#78ffbd','+'],['ИМПУЛЬС','#ffe585','×'],['МОРОЗ','#80e6ff','*'],
  ['ДОЗАПРАВКА','#ff9ac0','E'],['ВИНИЛ','#d3a5ff','Q']
 ];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),floor=Math.floor;
 const hash=(x,y,s=0)=>{
   let n=Math.imul(x,0x1f1f1f1f)^Math.imul(y,0x5f356495)^Math.imul(s,0x45d9f3b);
   n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
   return (n^(n>>>16))>>>0
 };
 const chunks=new Map(),used=new Set();
 let active=false,theme=0,biome=0,screenW=0,screenH=0,distance=0,px=MID,py=MID,previousAge=0;
 let nearby=[],nearest=null,gridKey='',visited=0,enteredAt=-5,lastBoss=null;
 function zoneAt(x,y){
   const a=floor((x+512+105*Math.sin(y/401)+34*Math.cos(y/96))/1024);
   const b=floor((y+512+116*Math.cos(x/376)+41*Math.sin(x/125))/1024);
   return (a*2+b*3+theme)%5
 }
 function start(id,tag,w,h){
   active=tag==='horde'||!tag&&['classic','yard','metro','desert'].includes(id);
   chunks.clear();used.clear();nearby=[];nearest=lastBoss=null;gridKey='';
   screenW=w;screenH=h;distance=0;visited=0;previousAge=0;enteredAt=-5;
   theme=themes[id]??0;px=py=MID;
   offset.x=active?MID-w*.5:0;offset.y=active?MID-h*.5:0;
   biome=zoneAt(px,py);
   if(active)scan()
 }
 function moveObjects(list,x,y){
   if(list)for(const e of list){e.x+=x;e.y+=y}
 }
 function shift(a,x,y){
   if(!x&&!y)return;
   moveObjects(a.foes,x,y);moveObjects(a.shots,x,y);moveObjects(a.stars,x,y);moveObjects(a.fx,x,y);
   moveObjects(a.fracture?.parts,x,y);moveObjects(a.fracture?.bolts,x,y);
   if(a.car&&!a.car.drift){a.car.x+=x;a.car.y+=y}
   const f=a.sing?.fx;if(f){f.x+=x;f.y+=y;moveObjects(f.cars,x,y)}
   window.KostyakMutations?.shift?.(x,y)
 }
 function camera(a,snap){
   const w=a.W,h=a.H,x=offset.x,y=offset.y;
   // Small dead zone keeps a tap-step readable, especially on touch displays.
   const marginX=snap?0:Math.min(22,w*.045),marginY=snap?0:Math.min(24,h*.045);
   offset.x=clamp(clamp(x,px-w*.5-marginX,px-w*.5+marginX),0,Math.max(0,W-w));
   offset.y=clamp(clamp(y,py-h*.5-marginY,py-h*.5+marginY),0,Math.max(0,H-h));
   shift(a,x-offset.x,y-offset.y);
   a.p.x=px-offset.x;a.p.y=py-offset.y
 }
 function resize(a){
   if(!active||!a.p)return;
   screenW=a.W;screenH=a.H;camera(a,true);gridKey='';scan()
 }
 function point(i,j){
   // The first four cardinal shrines are visible on the starting compass.
   const home=Math.abs(i)+Math.abs(j)===1;
   const x=MID+i*(home?340:SPACING)+(home?0:hash(i,j,17)%251-125);
   const y=MID+j*(home?340:SPACING)+(home?0:hash(i,j,41)%251-125);
   if(x<92||x>W-92||y<128||y>H-112)return;
   const k=home?(i>0?0:i<0?1:j>0?2:3):hash(i,j,11+theme)%gifts.length;
   return {x,y,k,id:(i+32)*128+j+32}
 }
 function scan(){
   const i0=Math.round((px-MID)/SPACING),j0=Math.round((py-MID)/SPACING),key=i0+':'+j0;
   if(gridKey!==key){
    nearby.length=0;gridKey=key;
    const rx=Math.max(2,Math.ceil(screenW/SPACING)+1),ry=Math.max(2,Math.ceil(screenH/SPACING)+1);
    for(let i=i0-rx;i<=i0+rx;i++)for(let j=j0-ry;j<=j0+ry;j++){
     if(!i&&!j)continue;
     const o=point(i,j);if(o)nearby.push(o)
    }
   }
   let d=Infinity;nearest=null;
   for(const o of nearby){
    if(used.has(o.id))continue;
    const q=(o.x-px)**2+(o.y-py)**2;
    if(q<d){d=q;nearest=o}
   }
   return d
 }
 function claim(a,o){
   used.add(o.id);visited++;const p=a.p;
   let msg=gifts[o.k][0];
   switch(o.k){
    case 0:if(p.hp<5){p.hp++;msg='АПТЕЧКА • +1 ♥'}else{p.inv=Math.max(p.inv,2.5);msg='ЩИТ • 2,5 СЕК'}break;
    case 1:
     p.inv=Math.max(p.inv,.55);
     for(const e of a.foes.slice())if(e.hp>0&&(e.x-p.x)**2+(e.y-p.y)**2<260**2)a.hurt(e,e===a.boss?35:10);
     break;
    case 2:a.slow=Math.max(a.slow,4.5);msg='МОРОЗ • 4,5 СЕК';break;
    case 3:a.cool=0;p.cd=0;msg='ТАРАН И РЫВОК ГОТОВЫ';break;
    case 4:a.recharge=0;msg='РЕЙВ ГОТОВ';break
   }
   if(visited%5===0){p.power++;msg+=' • УРОН +1'}
   a.score+=75;a.burst(p.x,p.y,gifts[o.k][1],a.reduceMotion?4:16);
   a.tone(530,.22,.04,1050,'triangle');a.toast(msg);scan()
 }
 function recall(a,dt){
   const e=a.boss;if(!e||e.hp<=0)return;
   const w=a.W,h=a.H,p=a.p;
   // A runner must not permanently lose a slow boss. Pursuit accelerates only
   // off screen; attacks, max health, visible speed and phase gates stay intact.
   const outside=Math.max(0,-e.x,e.x-w,-e.y,e.y-h);
   if(e!==lastBoss){
     lastBoss=e;
     if(offset.y<80&&p.y<180){e.x=p.x<w*.5?w+35:-35;e.y=h*.5}
   }
   if(!outside)return;
   const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;
   const amt=Math.min(Math.max(0,d-100),Math.min(510,165+outside*2.8)*dt);
   e.x+=dx/d*amt;e.y+=dy/d*amt;
   if(outside>105)e.cd=Math.max(.45,e.cd||0)
 }
 function move(a,dx,dy){
   if(!active)return;
   if(a.W!==screenW||a.H!==screenH)resize(a);
   const dt=clamp(a.age-previousAge,0,.06);previousAge=a.age;
   const ox=px,oy=py;
   px=clamp(offset.x+a.p.x+dx,28,W-28);
   py=clamp(offset.y+a.p.y+dy,88,H-79);
   distance+=Math.hypot(px-ox,py-oy);
   camera(a,false);
   recall(a,dt);
   const z=zoneAt(px,py);
   if(z!==biome){biome=z;enteredAt=a.age}
   if(scan()<33*33&&nearest)claim(a,nearest)
 }
 // A bounded cache of flat, pixel-art terrain chunks. No full 16k canvas,
 // high-DPI allocation or draw pass over distant tiles is ever needed.
 function terrain(i,j){
   const key=i*64+j;let img=chunks.get(key);if(img)return img;
   img=document.createElement('canvas');img.width=img.height=TILE;
   const c=img.getContext('2d',{alpha:false});
   const ox=i*TILE,oy=j*TILE;
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
   const track=t=>Math.abs((t+MID+320)%640-320);
   for(let x=0;x<TILE;x+=32)for(let y=0;y<TILE;y+=32){
    const wx=ox+x,wy=oy+y,z=zoneAt(wx+16,wy+16),pal=zones[z],n=hash(wx>>5,wy>>5,theme);
    const vertical=track(wx+16)<32,horizontal=track(wy+16)<32;
    const u=n%16+4,v=(n>>>7)%18+5;
    if(vertical||horizontal){
     rect(x,y,32,32,pal[1]);
     if(vertical){
      const left=(wx+MID)%640===0;
      rect(x+(left?30:0),y,2,32,pal[3]);
      if(left)rect(x,y+5,1,14,pal[4])
     }
     if(horizontal){
      const top=(wy+MID)%640===0;
      rect(x,y+(top?30:0),32,2,pal[3]);
      if(top)rect(x+5,y,14,1,pal[4])
     }
     continue
    }
    rect(x,y,32,32,pal[1+(n%6===0?1:0)]);
    const ax=x+u,ay=y+v;
    if(z===0){
     rect(x,y,31,31,pal[2]);rect(x+2,y+2,19,1,pal[3]);
     if(n%8===0){rect(ax,ay,2,8,pal[4]);rect(ax-2,ay+2,6,2,pal[4])}
    }else if(z===1){
     rect(x,y,30,29,pal[2]);
     if(n%4===0)for(let m=0;m<3;m++)rect(ax-1,ay+3*m,10,1,pal[3])
    }else if(z===2){
     rect(ax,ay,8,2,pal[3]);rect(ax+5,ay+2,6,2,pal[3]);
     if(n%7===0)rect(ax+6,ay+5,3,2,pal[4])
    }else if(z===3){
     rect(ax,ay,7,1,pal[3]);rect(ax-3,ay+2,9,2,pal[3]);
     if(n%6===0){rect(ax+6,ay-3,3,1,pal[4]);rect(ax+7,ay-4,1,3,pal[4])}
    }else{
     rect(x+1,y+1,30,30,pal[1+((wx+wy)>>5&1)]);
     rect(x+2,y+2,3,3,pal[3]);if(n%10===0)rect(ax,ay,7,2,pal[4])
    }
   }
   // Each terrain type has an original silhouette, drawn in subdued values
   // so the player can always distinguish these from the bright interactables.
   for(let s=0;s<3;s++){
    const n=hash(i,j,s+31),x=24+n%206,y=42+(n>>>11)%186;
    if(track(ox+x)<54||track(oy+y)<64)continue;
    const z=zoneAt(ox+x,oy+y),p=zones[z];rect(x-12,y,27,5,'#100f2380');
    if(!z){
     rect(x-8,y-21,16,22,p[3]);rect(x-5,y-24,10,3,p[3]);
     rect(x-1,y-18,2,13,p[4]);rect(x-5,y-14,10,2,p[4]);rect(x-11,y-2,22,4,p[3])
    }else if(z===1){
     rect(x-2,y-25,4,26,p[3]);rect(x-5,y-35,11,20,p[3]);rect(x-3,y-33,7,16,p[1]);
     rect(x-2,y-31,5,4,p[4]);rect(x-2,y-23,5,4,p[3])
    }else if(z===2){
     for(let r=0;r<12;r++){rect(x-r,y-23+r*2,2*r+2,2,p[3]);rect(x,y-23+r*2,r+2,2,p[2])}
     rect(x-1,y-24,4,4,p[4])
    }else if(z===3){
     rect(x-1,y-26,3,28,p[4]);rect(x-9,y-12,19,3,p[3]);
     rect(x,y-26,14,10,p[3]);rect(x+13,y-23,5,7,p[3]);rect(x+2,y-24,7,2,p[4])
    }else{
     rect(x-11,y-29,22,30,p[3]);rect(x-9,y-27,18,26,p[1]);
     for(let k=0;k<2;k++){rect(x-5,y-26+k*13,10,10,p[3]);rect(x-2,y-23+k*13,4,4,p[4])}
    }
   }
   if(chunks.size>=64)chunks.delete(chunks.keys().next().value);
   chunks.set(key,img);return img
 }
 function draw(a){
   if(!active)return;
   const c=a.c,w=a.W,h=a.H,u=Math.round(offset.x),v=Math.round(offset.y);
   c.save();c.imageSmoothingEnabled=false;
   a.box(-12,-12,w+24,h+24,'#100d20');
   const i0=Math.max(0,floor((u-10)/TILE)),j0=Math.max(0,floor((v-10)/TILE));
   const i1=Math.min(63,floor((u+w+10)/TILE)),j1=Math.min(63,floor((v+h+10)/TILE));
   for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)c.drawImage(terrain(i,j),i*TILE-u,j*TILE-v);
   if(a.slow>0)a.box(0,0,w,h,'#2caacd22');
   const x=MID-offset.x,y=MID-offset.y;
   if(x>-130&&y>-130&&x<w+130&&y<h+130){
    a.ring(x,y,95,'#b58cd85e',4);a.ring(x,y,101,'#cba9ff44');
    for(let k=0;k<8;k++)a.dot(x+98*Math.cos(k*TAU/8),y+98*Math.sin(k*TAU/8),4,'#937799')
   }
   if(u<18)a.box(-u,0,16,h,'#d58a5e');
   if(u+w>W-18)a.box(W-u-16,0,16,h,'#d58a5e');
   if(v<16)a.box(0,40-v,w,16,'#d58a5e');
   if(v+h>H-16)a.box(0,H-v-65,w,12,'#d58a5e');
   const pulse=a.reduceMotion?0:Math.sin(a.age*4.5);
   for(const o of nearby){
    const x=o.x-offset.x,y=o.y-offset.y;
    if(x<-50||y<-50||x>w+50||y>h+60)continue;
    if(used.has(o.id)){a.ring(x,y,17,'#9f96ae74',1.5);a.label('✓',x,y,14,'#a2a1b0');continue}
    const [name,col,mark]=gifts[o.k];
    a.ring(x,y,27+pulse*2,col+'73',1.5);
    a.dot(x,y,18,'#150e25');a.ring(x,y,18,col,2);
    a.label(mark,x,y+1,21,col);
    if(y>103&&y<h-57)a.label(name,x,y-37,10,col)
   }
   c.restore()
 }
 function guide(a,x,y,color,letter){
   const w=a.W,h=a.H;
   if(x>=19&&x<=w-19&&y>=72&&y<=h-70)return;
   const cx=w/2,cy=h/2,r=Math.atan2(y-cy,x-cx),co=Math.cos(r),si=Math.sin(r);
   const k=Math.min((cx-18)/Math.max(.001,Math.abs(co)),(cy-75)/Math.max(.001,Math.abs(si)));
   const X=cx+co*k,Y=cy+si*k,c=a.c;
   c.save();c.translate(X,Y);c.rotate(r);c.fillStyle=color;c.beginPath();c.moveTo(10,0);c.lineTo(-3,-6);c.lineTo(-3,6);c.closePath();c.fill();c.restore();
   a.label(letter,X-co*12,Y-si*12,11,color)
 }
 function hud(a){
   if(!active||a.state!=='play')return;
   const w=a.W,h=a.H,c=a.c,p=a.p,z=zones[biome];
   if(a.boss&&a.boss.hp>0)guide(a,a.boss.x,a.boss.y,'#ff7f9e','!');
   if(nearest&&!a.boss)guide(a,nearest.x-offset.x,nearest.y-offset.y,gifts[nearest.k][1],gifts[nearest.k][2]);
   const x=8,y=h-138;
   if((a.stick&&a.stick.x<136&&a.stick.y>h-167)||(a.club?.active&&w<435)||(p.x<130&&p.y>h-165))return;
   c.save();a.box(x,y,112,69,'#100d20d9');a.box(x,y,3,69,z[6]);
   const u=x+32,v=y+33;
   const pad=24;
   c.save();c.beginPath();c.rect(u-pad,v-pad,pad*2,pad*2);c.clip();
   c.globalAlpha=.67;
   for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){
    const b=zoneAt(clamp(px+i*260,0,W),clamp(py+j*260,0,H));a.box(u+i*8-4,v+j*8-4,8,8,zones[b][3])
   }
   c.globalAlpha=1;
   for(const o of nearby){
    if(used.has(o.id))continue;
    a.box(u+(o.x-px)/32.5-1.5,v+(o.y-py)/32.5-1.5,3,3,gifts[o.k][1])
   }
   if(a.boss)a.dot(u+(a.boss.x-p.x)/32.5,v+(a.boss.y-p.y)/32.5,2.5,'#ff5d83');
   a.ring(u,v,3.5,'#190e27');a.dot(u,v,2.5,'#fff5ce');c.restore();
   a.label(Math.floor(distance/8)+' м',x+84,y+19,10,'#fff8d4');
   a.label('◆ '+visited,x+83,y+37,11,z[6]);
   a.label(z[0],x+57,y+62,9,z[6]);
   if(a.age-enteredAt<1.6&&!a.club?.active&&a.dance<=0)a.label(z[0],w/2,h-159,13,z[6]);
   c.restore()
 }
 window.KostyakSeason?.register({
  id:'horde',title:'Орда',
  entries:[{id:'horde',tag:'horde',name:'Бескрайняя орда',
   desc:'Пять биомов на огромной карте. Забирай светящиеся маяки по стрелке: каждый пятый даёт +1 к урону. Через три минуты появится Пастырь.',
   config:{label:'БЕСКРАЙНЯЯ ОРДА',name:'ПАСТЫРЬ ОРДЫ',time:180,hp:216,spawn:1,pattern:2,col:'#382651',floor:'#20152f'}}]
 });
 return Object.freeze({start,move,resize,draw,hud,world,offset,
  get active(){return active},get biome(){return biome},get distance(){return distance},
  get position(){return{x:px,y:py}},get visited(){return visited},get cacheSize(){return chunks.size}})
})();
