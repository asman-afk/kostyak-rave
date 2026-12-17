// Костяк • mutation runtime. Immutable recipes are separate from per-run state.
(() => {
  'use strict';
  const AB = window.KostyakSeason, catalog = window.KostyakMutationCatalog;
  if (!AB || !Array.isArray(catalog) || catalog.length < 3) return;
  const {sin,cos,hypot,atan2,PI,min,max,floor,abs} = Math, TAU=2*PI;
  const aqua='#65fff5', yellow='#ffdf6a', white='#fff6de', pink='#ff709c', lilac='#ca99ff', green='#adff7d', ice='#74caff';
  const colors = {
    nova:pink,fan:yellow,chain:aqua,frost:ice,pull:lilac,shove:pink,aegis:aqua,regen:green,
    rapid:yellow,fury:pink,orbit:white,purge:ice,mirror:lilac,mine:pink,drain:green,rail:aqua,
    execute:pink,turret:yellow,comet:yellow,drift:aqua,venom:green,lure:lilac,shotgun:yellow,loot:white
  };
  const dist2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
  const pickable = catalog.filter(m=>m && m.id && colors[m.effect] && (!m.extra || colors[m.extra]));
  const common = pickable.filter(m=>!m.rare), rare = pickable.filter(m=>m.rare);
  let a, r;
  function rng(){
    let n=r.seed; n^=n<<13; n^=n>>>17; n^=n<<5;
    r.seed=n>>>0; return r.seed/4294967296;
  }
  function position(){
    const offset=window.KostyakHordeMap?.offset;
    return {x:a.p.x+(offset?.x||0),y:a.p.y+(offset?.y||0)}
  }
  function start(api) {
    a=api;
    const seed=window.crypto?.getRandomValues ? window.crypto.getRandomValues(new Uint32Array(1))[0] : (Math.random()*4294967296)>>>0;
    const horde=a.tag==='horde', campaign=!a.tag;
    r={seed:seed||150531,clock:0,tag:a.tag,horde,campaign,cap:horde?15:campaign?12:8,
      records:[],membership:new Set(),byTrigger:new Map(),offer:[],pending:[],flash:[],nodes:[],
      poison:[],frozen:new WeakMap(),orbHits:new WeakMap(),cool:{},last:position(),still:0,run:0,
      dash:false,wasAge:0,kills:0,volleys:0,acquired:0,lastChoice:0,lastKills:0,extraAt:-1,
      label:null,orbit:0,pulse:4,stats:{},disabled:false};
    if(a.next>=1e5)r.disabled=true;
    if(!r.disabled)a.next=min(a.next,4);
  }
  function due(st) {
    if(!r || a.state!=='play'||a.next>=1e5||r.disabled||r.records.length>=r.cap||r.offer.length||pickable.length<3)return false;
    // Rewind restores level and next along with player attributes. Never duplicate already learned cards.
    if(a.age+.08<r.wasAge) {
      if(a.tag==='rewind'){
        const n=max(0,a.level-1);
        while(r.records.length>n){
          const rec=r.records.pop();r.membership.delete(rec.m.id);
          const bucket=r.byTrigger.get(rec.m.trigger);bucket.splice(bucket.indexOf(rec),1);
        }
        r.kills=a.kills;r.pending=[];r.nodes=[];r.poison=[];r.flash=[];
        r.lastChoice=a.age;r.lastKills=r.kills;r.cool={};r.last=position();
      }
    }
    r.wasAge=a.age;
    const k=r.records.length;
    const quota=r.horde?8+4*k:7+3*k;
    const fast=(r.horde||r.campaign) && a.kills-r.lastKills>=quota && a.age-r.lastChoice>=min(9,3.1+k*.58);
    if(!fast && a.age+1e-6<a.next)return false;
    // Scripted short stages retain the original quarter-stage choices; long boss fights keep advancing.
    const interval=r.horde?min(16,6+k*.85):r.campaign?min(14,6+k*.68):k<2?max(3,floor(st.time/4)):10;
    a.next=a.age+interval;
    return true;
  }
  function offer(){
    if(!r)return [];
    if(r.offer.length)return r.offer.slice();
    const taken=new Set(),effects=new Set(),triggers=new Set(),out=[];
    for(let i=0;i<3;i++) {
      // A rare slot is rolled once; the other slots have distinct activations and payloads.
      const pool=i===2 && rare.length && rng()<.19?rare:common;
      const scan=(items,strict)=>{
        if(!items.length)return;
        const begin=floor(rng()*items.length);
        let chosen,score=-1;
        for(let j=0;j<items.length;j++) {
          const m=items[(begin+j)%items.length];
          if(taken.has(m.id)||r.membership.has(m.id))continue;
          if(strict&&(effects.has(m.effect)||triggers.has(m.trigger)))continue;
          if(strict&&m.trigger==='full'&&a.tag==='curse'&&a.p.hp<5)continue;
          // First pick should include a reliable power, even in an empty field.
          if(i===0&&!r.records.length&&!['pulse','dash','shot','run','kill','stand','rave','car'].includes(m.trigger))continue;
          const q=rng()+(r.byTrigger.has(m.trigger)?.16:0);
          if(q>score){chosen=m;score=q}
        }
        return chosen
      };
      const m=scan(pool,true)||scan(pickable,true)||scan(pickable,false);
      if(!m)break;out.push(m);taken.add(m.id);effects.add(m.effect);triggers.add(m.trigger);
    }
    r.offer=out;
    return out.slice()
  }
  function pick(i) {
    const m=r?.offer?.[i];
    if(!m||a.state!=='choose'||r.membership.has(m.id))return false;
    const rec={m,ready:r.clock,uses:0};
    if(!r.byTrigger.has(m.trigger))r.byTrigger.set(m.trigger,[]);
    r.byTrigger.get(m.trigger).push(rec);r.records.push(rec);r.membership.add(m.id);
    r.offer=[];r.lastChoice=a.age;r.lastKills=a.kills;
    // Constant growth offsets six-mob packs. Stronger effects still obey every boss's damage gate.
    a.p.power+=1;a.p.rate=max(.078,a.p.rate*.94);
    if([3,7,12].includes(r.records.length))a.p.n+=2;
    a.p.inv=max(a.p.inv,.55);
    const data=AB.data('mutations');
    if(!Array.isArray(data.known))data.known=[];
    if(!data.known.includes(m.id)){data.known.push(m.id);AB.save()}
    r.label={text:m.name,color:m.rare?yellow:colors[m.effect],until:r.clock+1.45};
    return true;
  }

  function event(name) {
    if(!r||a.state!=='play'||!a.p||a.p.hp<=0)return;
    const group=r.byTrigger.get(name);
    if(!group?.length)return;
    for(const rec of group){
      if(rec.ready>r.clock+1e-5||r.pending.length>=48)continue;
      rec.ready=r.clock+max(.12,Number(rec.m.cd)||.15);
      r.pending.push(rec);
    }
  }
  function volley(strong=false){
    if(!r)return;
    if(++r.volleys%6===0)event('shot');
    if(strong)event('beat')
  }
  function killed(api,e){
    if(!r||e===api.boss||api.state!=='play')return;
    if(++r.kills%4===0)event('kill');
    if(r.kills%12===0)event('streak');
    if(e.id==='eye')event('eye')
  }
  function lastFor(kind,duration){r.cool[kind]=max(r.cool[kind]||0,r.clock+duration)}
  const on=kind=>!!r && r.clock<(r.cool[kind]||0);
  function live(e){return e&&e.hp>0&&Number.isFinite(e.x)&&Number.isFinite(e.y)}
  function closest(from,range=Infinity,ignore=null){
    let best,d2=range*range;
    for(const e of a.foes){
      if(!live(e)||ignore?.has(e))continue;
      const d=dist2(from,e);if(d<d2){best=e;d2=d}
    }
    return best
  }
  function visible(e){return e.x>=-40&&e.x<=a.W+40&&e.y>=-40&&e.y<=a.H+40}
  function impact(e,n){if(live(e)&&a.state==='play')a.hurt(e,n)}
  function dotFx(u,color,rad=70,d=.35,kind='ring',end=null){
    if(r.flash.length>=64)r.flash.shift();
    r.flash.push({x:u.x,y:u.y,x2:end?.x,y2:end?.y,color,rad,d,life:d,kind})
  }
  function projectile(from,angle,power,speed=395){
    if(a.shots.length>=620)return;
    a.shots.push({x:from.x,y:from.y,vx:cos(angle)*speed,vy:sin(angle)*speed,life:1.85,power,mut:true})
  }
  function circle(n,power,base=0,from=a.p){for(let i=0;i<n;i++)projectile(from,base+TAU*i/n,power)}
  function node(kind,from,d,rad,power){
    if(r.nodes.length>=18)r.nodes.shift();
    r.nodes.push({kind,x:from.x,y:from.y,d,life:d,rad,power,wait:0})
  }
  function heal(){
    const p=a.p;
    if(p.hp<5&&a.tag!=='curse')p.hp++;
    else p.inv=max(p.inv,.95);
  }
  function burstArea(from,radius,damage,color,knock=0){
    dotFx(from,color,radius);
    for(const e of a.foes)if(live(e)&&dist2(from,e)<(radius+e.r)**2){
      if(knock&&e!==a.boss){const b=atan2(e.y-from.y,e.x-from.x);e.x+=cos(b)*knock;e.y+=sin(b)*knock}
      impact(e,damage);
    }
  }
  function cast(effect){
    if(a.state!=='play')return;
    const p=a.p, power=max(2,p.power||1), col=colors[effect]||aqua,near=closest(p,760);
    const angle=near?atan2(near.y-p.y,near.x-p.x):atan2(p.dy,p.dx);
    const fallback=()=>circle(6,power,angle);
    r.stats[effect]=(r.stats[effect]||0)+1;
    switch(effect){
      case 'nova':circle(16,power*1.4,angle);dotFx(p,col,82);break;
      case 'fan':for(let i=-3;i<=3;i++)projectile(p,angle+i*.143,1.55*power,475);break;
      case 'chain':{
        const seen=new Set();let prev=p;
        for(let i=0;i<6;i++){const e=closest(prev,i?180:670,seen);if(!e)break;
          dotFx(prev,col,0,.23,'beam',e);seen.add(e);impact(e,power*(2.55-i*.18));prev=e}
        if(!seen.size)fallback();break;
      }
      case 'frost':{
        let hits=0;
        for(const e of a.foes)if(live(e)&&dist2(e,p)<185*185){
          if(e!==a.boss)r.frozen.set(e,r.clock+1.65);
          impact(e,power);hits++;
        }
        dotFx(p,col,185);if(!hits)lastFor('frost',1.5);break;
      }
      case 'pull':node('pull',near||{x:p.x+cos(angle)*85,y:p.y+sin(angle)*85},2.1,162,power);break;
      case 'shove':burstArea(p,154,2.1*power,col,98);if(!near||dist2(near,p)>260*260)fallback();break;
      case 'aegis':p.inv=max(p.inv,1.45);dotFx(p,col,42);break;
      case 'regen':heal();dotFx(p,col,38);break;
      case 'rapid':lastFor('rapid',2.7);a.fire=min(a.fire,.03);break;
      case 'fury':lastFor('fury',3.7);break;
      case 'orbit':lastFor('orbit',5);r.orbit=min(5,r.orbit+1);break;
      case 'purge':case 'mirror':{
        let n=0;
        for(const b of a.shots){
          if(!b.bad||b.life<=0||dist2(p,b)>265*265)continue;
          if(effect==='purge')b.life=0;
          else {
            const v=near?atan2(near.y-b.y,near.x-b.x):atan2(-b.vy,-b.vx);
            Object.assign(b,{bad:false,power:power*2,vx:cos(v)*420,vy:sin(v)*420,life:1.75,mut:true});
          }
          n++;
        }
        dotFx(p,col,265);
        if(!n){if(effect==='purge')fallback();else{projectile(p,angle,power*3);projectile(p,angle+PI,power*3)}}
        break;
      }
      case 'mine':node('mine',p,.95,134,power*3.4);break;
      case 'drain':{
        let n=0;for(const e of a.foes)if(live(e)&&dist2(e,p)<165**2&&n<7){dotFx(p,col,0,.25,'beam',e);impact(e,power*1.8);n++}
        if(!n)fallback();heal();break;
      }
      case 'rail':{
        const ux=cos(angle),uy=sin(angle);
        dotFx(p,col,0,.31,'ray',{x:p.x+ux*775,y:p.y+uy*775});
        let n=0;
        for(const e of a.foes)if(live(e)){
          const dx=e.x-p.x,dy=e.y-p.y,x=ux*dx+uy*dy;
          if(x>=-e.r&&x<775&&abs(ux*dy-uy*dx)<e.r+12){impact(e,power*4.7);n++}
        }
        if(!n)projectile(p,angle,power*5,570);break;
      }
      case 'execute':{
        let e=a.boss&&a.boss.hp>0?a.boss:null, fraction=1;
        if(!e)for(const f of a.foes)if(live(f)&&visible(f)&&f.hp/f.maxHp<fraction){e=f;fraction=f.hp/f.maxHp}
        e=e||near;
        if(e){dotFx(e,col,28);impact(e,e===a.boss?power*7:e.hp/e.maxHp<=.52?e.hp+1:3*power)}
        else fallback();break;
      }
      case 'turret':node('turret',p,4.3,380,power*1.45);break;
      case 'comet':node('comet',near||{x:p.x+cos(angle)*110,y:p.y+sin(angle)*110},.58,110,power*5.1);break;
      case 'drift':p.cd=0;lastFor('drift',1.6);dotFx(p,col,54);break;
      case 'venom':{
        let n=0;
        for(const e of a.foes)if(live(e)&&dist2(e,p)<214**2&&n<14){
          if(r.poison.length>=56)r.poison.shift();
          r.poison.push({e,life:2.9,wait:0,power:power*.86});n++;
        }
        dotFx(p,col,214);if(!n)lastFor('venom',2.5);break;
      }
      case 'lure':node('lure',{x:p.x+cos(angle)*79,y:p.y+sin(angle)*79},3.35,200,power*2.5);break;
      case 'shotgun':lastFor('shotgun',3.8);a.fire=min(a.fire,.02);break;
      case 'loot':{
        if(!a.stars.some(x=>x.life>0))a.stars.push({x:p.x+cos(angle)*70,y:p.y+sin(angle)*70,life:9});
        lastFor('loot',2.1);dotFx(p,col,108);break;
      }
    }
  }
  function shift(dx,dy){
    if(!r)return;
    for(const list of [r.nodes,r.flash])for(const f of list){
      f.x+=dx;f.y+=dy;
      if(f.x2!=null){f.x2+=dx;f.y2+=dy}
    }
  }
  function updateNodes(dt){
    const p=a.p;
    for(const z of r.nodes){
      z.life-=dt;z.wait-=dt;
      if(z.life<=0){
        if(['mine','comet','lure'].includes(z.kind))burstArea(z,z.kind==='lure'?90:z.rad,z.power,colors[z.kind],z.kind==='comet'?26:0);
        continue
      }
      if(z.kind==='pull'){
        for(const e of a.foes)if(e!==a.boss&&live(e)&&dist2(e,z)<z.rad*z.rad){
          const t=min(1,dt*2.8);e.x+=(z.x-e.x)*t;e.y+=(z.y-e.y)*t;
          if(z.wait<=0&&dist2(e,z)<37**2)impact(e,z.power);
        }
        if(z.wait<=0)z.wait=.4;
      }
      if(z.kind==='turret'&&z.wait<=0){
        const e=closest(z,z.rad);
        if(e){projectile(z,atan2(e.y-z.y,e.x-z.x),z.power,420);z.wait=.27}
      }
    }
    r.nodes=r.nodes.filter(z=>z.life>0);
    for(const z of r.poison){
      z.life-=dt;z.wait-=dt;
      if(z.wait<=0&&live(z.e)&&a.foes.includes(z.e)){impact(z.e,z.power);z.wait=.5}
    }
    r.poison=r.poison.filter(z=>z.life>0&&live(z.e));
    for(const f of r.flash)f.life-=dt;
    if(r.flash.length)r.flash=r.flash.filter(f=>f.life>0);
    if(on('loot'))for(const k of a.stars){const t=min(1,dt*6.5);k.x+=(p.x-k.x)*t;k.y+=(p.y-k.y)*t}
    if(on('orbit'))for(let i=0;i<r.orbit;i++){
      const b=r.clock*4.85+i*TAU/r.orbit,x=p.x+cos(b)*72,y=p.y+sin(b)*72;
      for(const e of a.foes)if(live(e)&&(r.orbHits.get(e)||0)<=r.clock&&(x-e.x)**2+(y-e.y)**2<(e.r+10)**2){
        r.orbHits.set(e,r.clock+.34);impact(e,p.power*2)
      }
    }else r.orbit=0;
  }
  function step(api,dt) {
    if(!r)return;
    r.clock+=dt;
    const p=api.p, q=position(),len=hypot(q.x-r.last.x,q.y-r.last.y);
    r.last=q;r.still=len>.1?0:r.still+dt;r.run+=min(30,len);
    if(r.dash&&p.dash<=0)event('dashEnd');r.dash=p.dash>0;
    if(!r.records.length)return;
    if(r.clock>=r.pulse){event('pulse');r.pulse=r.clock+4}
    if(r.still>=1.5)event('stand');
    if(r.run>=280){r.run%=280;event('run')}
    if(p.hp<=2)event('low');
    if(p.hp>=5)event('full');
    if(live(api.boss))event('boss');
    if(r.byTrigger.has('close')||r.byTrigger.has('alone')||r.byTrigger.has('swarm')){
      let nearest=Infinity,swarm=0;
      for(const e of api.foes)if(live(e)){const d=dist2(e,p);if(d<nearest)nearest=d;if(d<=160**2)swarm++}
      if(nearest<=55**2)event('close');
      if(nearest>145**2)event('alone');
      if(swarm>=8)event('swarm')
    }
    if(r.byTrigger.has('graze'))for(const s of api.shots)if(s.bad&&s.life>0){
      const d=dist2(s,p);if(d>=16**2&&d<=38**2){event('graze');break}
    }
    if(on('rapid'))api.fire-=dt*.95;
    updateNodes(dt);
    // Procs caused by another proc are queued for the next tick. This prevents deep nested kills.
    if(r.pending.length){
      const queue=r.pending.splice(0,12);
      for(const rec of queue){
        if(api.state!=='play')break;
        const m=rec.m;cast(m.effect);if(m.extra)cast(m.extra);rec.uses++;
        if(!r.label||r.label.until<r.clock)r.label={text:m.name,color:m.rare?yellow:colors[m.effect],until:r.clock+.83};
      }
    }
  }
  function foeStep(api,e,dt){
    if(!r||e===api.boss||!r.records.length||!live(e))return;
    if(on('frost')&&dist2(e,api.p)<125**2){r.frozen.set(e,r.clock+.32)}
    if((r.frozen.get(e)||0)>r.clock)return true;
    for(const z of r.nodes)if(z.kind==='lure'&&dist2(e,z)<z.rad*z.rad){
      const d=atan2(z.y-e.y,z.x-e.x),n=dt*max(42,e.speed||0);
      e.x+=cos(d)*n;e.y+=sin(d)*n;return true;
    }
  }
  function fire(api,s){
    if(!r||!r.records.length||s.bad)return;
    const p=api.p;
    if(on('fury'))s.power=(s.power??p.power)*2.25;
    if(on('venom'))s.power=(s.power??p.power)*1.45;
    if(on('shotgun')&&r.extraAt!==r.clock){
      r.extraAt=r.clock;const d=atan2(s.vy,s.vx);
      for(const k of [-2,-1,1,2])projectile(p,d+k*.14,(s.power??p.power)*.87)
    }
  }
  function drawWorld(api){
    if(!r||!r.records.length)return;
    const c=api.c,t=r.clock,p=api.p;
    c.save();
    for(const z of r.nodes)if(visible(z)){
      const col=colors[z.kind]||aqua,j=api.reduceMotion?0:sin(t*8)*2;
      if(z.kind==='turret'){
        api.box(z.x-10,z.y-9,20,18,'#2f1934');api.box(z.x-7,z.y-6,14,12,col);api.dot(z.x,z.y,4,'#231629');
      }else if(z.kind==='lure'){
        api.ring(z.x,z.y,19+j,col,2);api.sprite('skull',z.x,z.y,2,['','#160d2e',lilac,white,pink]);
      }else if(z.kind==='pull'){
        api.dot(z.x,z.y,19,'#0f0b21');api.ring(z.x,z.y,24+j,col,2);api.ring(z.x,z.y,37-j,col+'88',1);
      }else{
        api.ring(z.x,z.y,z.rad*(1-z.life/z.d),col+'99',1.5);
        api.dot(z.x,z.y,7,col);api.dot(z.x,z.y,3,'#251534');
        if(z.kind==='comet'&&!api.reduceMotion)api.dot(z.x+z.life*95,z.y-z.life*310,10,col)
      }
    }
    for(const f of r.flash){
      const q=f.life/f.d;c.globalAlpha=api.reduceMotion?.58:q;
      if(f.kind==='ring')api.ring(f.x,f.y,max(1,f.rad*(api.reduceMotion?.62:1-q)),f.color,1.5);
      else{
        c.lineWidth=f.kind==='ray'?4:2;c.strokeStyle=f.color;c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x2,f.y2);c.stroke()
      }
    }
    c.globalAlpha=1;
    if(on('orbit'))for(let i=0;i<r.orbit;i++){
      const b=t*4.85+i*TAU/r.orbit;
      api.sprite('milk',p.x+cos(b)*72,p.y+sin(b)*72,2,['','#22102f',white,aqua,ice])
    }
    for(const z of r.poison)if(visible(z.e))api.dot(z.e.x,z.e.y-12,3,green);
    if(r.byTrigger.size)for(const e of api.foes)if(visible(e)&&(r.frozen.get(e)||0)>r.clock)api.ring(e.x,e.y,e.r+4,ice,1.4);
    if(on('rapid')||on('fury')||on('shotgun')||on('drift'))api.ring(p.x,p.y,27,on('fury')?pink:yellow,1.5);
    if(r.label?.until>t&&api.state==='play'){
      const width=min(210,api.W-18),x=max(width/2+4,min(api.W-width/2-4,p.x)),y=max(140,min(api.H-135,p.y-46));
      c.font='800 11px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';
      const w=min(width,c.measureText(r.label.text).width+14);api.box(x-w/2,y-9,w,18,'#160e28d8');
      c.fillStyle=r.label.color;c.fillText(r.label.text,x,y,width-6)
    }
    c.restore()
  }
  function draw(accept){
    if(!r)return;
    const c=a.c,X=a.X,Y=a.Y,w=min(a.W-22,455),h=min(109,max(87,floor((a.H-142)/3))),gap=10;
    const first=Y-(h+gap)+7,left=X-w/2;
    c.save();c.textBaseline='middle';
    const txt=(s,x,y,size,color=white,align='center',width=w,weight=700)=>{
      c.textAlign=align;c.fillStyle=color;c.font=weight+' '+size+'px system-ui,sans-serif';c.fillText(s,x,y,width)
    };
    txt('ВЫБЕРИ МУТАЦИЮ',X,first-h/2-42,21,yellow);
    txt('ГЕН '+(r.records.length+1)+' / '+r.cap+'   ·   '+catalog.length+' В КАТАЛОГЕ',X,first-h/2-19,11,aqua);
    r.offer.forEach((m,i)=>{
      const y=first+i*(h+gap),t=y-h/2,col=m.rare?yellow:colors[m.effect];
      a.btn(X,y,w,h,'',()=>accept(i),false,10);
      a.box(left,t,w,h,col);a.box(left+2,t+2,w-4,h-4,m.rare?'#352222':'#251734');
      a.box(left+7,t+9,26,27,col);
      txt(String(i+1),left+20,t+22,15,'#190f25');
      const label=(m.rare?'★ ':'')+m.name;
      txt(label,left+42,t+22,16,col,'left',w-54,840);
      const when=m.when||m.desc.split(':')[0], what=m.what||m.desc.slice(m.desc.indexOf(':')+1).trim();
      const pad=12, usable=w-pad*2;
      txt(when,left+pad,t+45,13,white,'left',usable);
      let row='',lines=[];c.font='600 13px system-ui,sans-serif';
      for(const word of what.split(/\s+/)){const x=row?row+' '+word:word;if(row&&c.measureText(x).width>usable){lines.push(row);row=word}else row=x}
      if(row)lines.push(row);
      if(lines.length>2)lines=[lines[0],lines.slice(1).join(' ')];
      lines.forEach((l,n)=>txt(l,left+pad,t+65+n*16,13,'#e1d4ec','left',usable,600));
      if(h>=104)txt('ПЕРЕЗАРЯДКА   '+m.cd+' С',left+pad,t+h-12,10,'#b79dca','left',usable)
    });
    const nextRank=r.records.length+1;
    txt('+1 УРОН   ·   +6% ТЕМП'+([3,7,12].includes(nextRank)?'   ·   +2 ПУЛИ':''),X,first+2*(h+gap)+h/2+24,12,yellow);
    c.restore()
  }
  function inspect(){
    return {count:catalog.length,active:(r?.records||[]).map(x=>x.m.id),used:(r?.records||[]).map(x=>[x.m.id,x.uses]),offer:(r?.offer||[]).map(x=>x.id),stats:{...r?.stats},cap:r?.cap||0}
  }
  window.KostyakMutations=Object.freeze({due,offer,pick,draw,event,volley,shift,speed:()=>on('drift')?1.48:1,inspect});
  AB.register({id:'gene-runtime',title:'Геном',entries:[],hooks:{start,step,kill:killed,foeStep,fire,arenaFront:drawWorld}})
})();
