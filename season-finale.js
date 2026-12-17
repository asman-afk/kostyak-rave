// Reality is a playable arena. Its "exit" is only a canvas enemy, never a browser action.
(() => {
  'use strict';
  const tau = 2 * Math.PI, ink = '#130d27', red = '#ff4667', cyan = '#60fff2', pale = '#ffefbd';
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  let run = null;
  const here = a => a.all && !!run;
  const ours = (a,e) => here(a) && e === a.boss && e?.finale;
  const gates = [.68,.36,.12,0];
  function start(a) {
    run = a.all ? {time:0, locks:3, wait:0, wave:null, cut:null, round:0, fan:1.5, erase:2.6, warp:false} : null;
    if (!run) return;
    a.actionLabel('X • ИМПУЛЬС');
  }
  function enemy(a,e,big) {
    if (!here(a) || !big) return;
    Object.assign(e,{x:a.X,y:Math.max(133,a.H*.24),r:34,finale:true,seasonName:'КНОПКА ВЫХОДА'});
    run.time = run.wait = 0;
    a.p.inv = Math.max(a.p.inv,1.2);
    // This fight grants a fresh Q+E even if both skills were used moments ago.
    a.recharge = 0; a.cool = 0;
  }
  function foeDamage(a,e,d) {
    if (!ours(a,e)) return;
    return clamp(d,0,Math.max(0,e.hp-Math.ceil(e.maxHp*gates[3-run.locks])));
  }
  function counter(a) {
    if (!here(a) || a.state !== 'play') return false;
    if (run.wait > 0) return true;
    const {p,boss:b} = a, locked = ours(a,b) && run.locks > 0;
    run.wait = locked ? 3.5 : 4.25;
    run.wave = {x:p.x,y:p.y,life:.7};
    p.inv = Math.max(p.inv,.7);
    run.cut = null;
    for (const s of a.shots) if (s.bad && s.life>0 && Math.hypot(s.x-p.x,s.y-p.y)<180) {
      const v = b ? Math.atan2(b.y-s.y,b.x-s.x) : Math.atan2(-s.vy,-s.vx);
      Object.assign(s,{bad:false,note:true,life:1.65,vx:Math.cos(v)*390,vy:Math.sin(v)*390});
    }
    for(const e of a.foes) if (e!==b && e.hp>0 && Math.hypot(e.x-p.x,e.y-p.y)<142) a.hurt(e,4);
    if (locked) {
      run.locks--; a.score += 250;
      a.burst(b.x,b.y,cyan,a.reduceMotion?5:22);
      a.tone(229+110*(3-run.locks),.32,.05,1000,'triangle');
      if (run.locks===2) run.warp = true;
      if (run.locks===1) p.hp = Math.min(5,p.hp+1);
      if (!run.locks) a.slow = Math.max(1.5,a.slow);
    } else a.tone(120,.27,.045,620,'triangle');
    if (b?.hp>0) a.hurt(b,locked?22:16);
    return true;
  }
  function step(a,dt) {
    if (!here(a)) return;
    run.wait = Math.max(0,run.wait-dt);
    if (run.wave && (run.wave.life-=dt)<=0) run.wave=null;
    const {boss:b,p} = a;
    if (ours(a,b)) {
      run.time += dt;
      // The first unlock also lets a newcomer see the original 3-lap, 95-car singularity.
      if (run.warp && !a.car) {
        run.warp = false;
        if (!a.sing.used && !a.sing.fx) {
          a.cool = 0; a.recharge = 0;
          if (a.dance<=0) a.party();
          a.turbo();
        }
      }
      if (p.dash>0 && run.locks && Math.hypot(p.x-b.x,p.y-b.y)<56) counter(a);
      if (a.state!=='play') return;
      // A delete strip locks on to the current position, then stays still for a full warning.
      if ((run.erase-=dt)<=0) {
        const vertical = !(run.round++%2);
        run.cut={vertical,uv:vertical?p.x/a.W:p.y/a.H,remaining:1.42};
        run.erase = run.locks?4.3:3.3;
      }
      if (run.cut) {
        const z=run.cut; z.remaining-=dt;
        if (z.remaining<=0) {
          run.cut=null;
          const d=z.vertical?p.x-z.uv*a.W:p.y-z.uv*a.H;
          if (Math.abs(d)<24 && p.dash<=0) a.damage();
          a.tone(185,.18,.03,60,'triangle');
        }
      }
    }
    a.actionLabel(run.wait>0 ? 'X • '+run.wait.toFixed(1) :
      b && run.locks ? 'X • ОТМЕНА' : 'X • ИМПУЛЬС');
    if (b) a.hud(run.locks?'X • ОТМЕНИ ВЫХОД  '+(3-run.locks)+'/3':'ЗАЩИТА СНЯТА • ДОБЕЙ КНОПКУ');
  }
  function foeStep(a,e,dt) {
    if (!ours(a,e)) return false;
    const w = Math.min(a.W*.28,200), h = Math.min(56,(a.H-310)*.19);
    const x = a.X+Math.sin(run.time*1.05)*w;
    const y = a.H*.36 + Math.sin(run.time*1.67)*h;
    e.x = clamp(e.x + (x-e.x)*Math.min(1,dt*2.5),51,a.W-51);
    e.y = clamp(e.y + (y-e.y)*Math.min(1,dt*2.5),135,a.H-150);
    if ((run.fan-=dt)<=0) {
      run.fan=run.locks?2.4:1.85;
      const aim=Math.atan2(a.p.y-e.y,a.p.x-e.x);
      for (let i=-2;i<=2 && a.shots.length<225;i++) {
        const angle=aim+i*.35;
        a.shots.push({x:e.x,y:e.y,vx:138*Math.cos(angle),vy:138*Math.sin(angle),bad:true,life:5});
      }
    }
    return true;
  }

  // Dense rows of pixel spectators shared by the two sides of the dance floor.
  // Only a handful of tiny tiles are ever rasterized, regardless of the screen size.
  const stands = [];
  function spectators(frame) {
    if (stands[frame]) return stands[frame];
    const tile = document.createElement('canvas'); tile.width=64; tile.height=72;
    const c=tile.getContext('2d');
    for (let row=0;row<4;row++) for (let i=0;i<4;i++) {
      const up=(frame+i+row)%2,x=8+i*16,y=5+row*18+up;
      c.fillStyle=[cyan,'#ff86b2',pale,'#b493ff'][(row*3+i)%4];
      c.fillRect(x-4,y-3,8,5); c.fillRect(x-2,y+2,4,2);
      c.fillRect(x-1,y+4,2,6); c.fillRect(x-3,y+5,6,1); c.fillRect(x-3,y+7,6,1);
      for (const s of [-1,1]) {
        c.fillRect(x+s*3-1,y+9,2,3); c.fillRect(x+s*5-1,y+4,2,s*(up?4:-4));
        c.fillRect(x+s*4-1,y+4,2,1);
      }
      c.fillStyle=ink;c.fillRect(x-3,y-1,2,2);c.fillRect(x+1,y-1,2,2);
    }
    return stands[frame]=tile;
  }
  function arenaBack(a) {
    if (!here(a)) return;
    const {c,W,H,X,Y}=a;
    const beat=a.reduceMotion?0:a.club.beat, tile=spectators(Math.floor(Math.abs(beat)*2)%2);
    c.save();
    // A distant crowd with larger dancers in front remains legible on small phones.
    const edge = Math.min(W*.11,70);
    for (let y=43;y<H-57;y+=36) {
      c.globalAlpha=.21;
      c.drawImage(tile,0,y,edge,36); c.drawImage(tile,W-edge,y,edge,36);
      c.globalAlpha=.6;
      c.drawImage(tile,0,0,16,36,0,y,16,36);
      c.drawImage(tile,16,0,16,36,W-16,y,16,36);
    }
    c.globalAlpha=.48;
    for (let k=0;k<8;k++) {
      const u=(k/8+Math.abs(beat)*.075)%1;
      const w=W*(.15+.86*u*u),h=(H-100)*(.15+.86*u*u);
      c.lineWidth=1; c.strokeStyle=k%2?'#e35291':'#6197ff';
      c.strokeRect(X-w/2,Y-h/2,w,h);
    }
    c.restore();
  }
  function foeDraw(a,e) {
    if (!ours(a,e)) return false;
    const {c}=a, color=run.locks?red:'#b04bcb';
    c.save(); c.translate(Math.round(e.x),Math.round(e.y));
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    // Broken window shadows, face, title bar, and the three shield keys.
    for (let i=run.locks;i>=0;i--) {
      const x=3*i-47,y=3*i-22;
      rect(x-2,y-2,98,48,ink);rect(x,y,94,44,i?'#8e6bdb':e.flash>0?'#fff':pale);
      rect(x+2,y+2,90,40,i?'#3f2067':color);
    }
    rect(-43,-18,86,23,ink);
    c.fillStyle=pale; c.font='900 14px monospace';c.textBaseline='middle';c.textAlign='center';
    c.fillText('ВЫХОД',-11,-6);
    rect(23,-16,18,18,color);
    for(let j=0;j<6;j++) {
      rect(26+j*2,-13+j*2,2,2,pale);
      rect(36-j*2,-13+j*2,2,2,pale);
    }
    for (const s of [-1,1]) {
      rect(s*20-9,9,18,8,ink);
      rect(s*20-2+clamp((a.p.x-e.x)*.02,-5,5),10,4,5,cyan);
    }
    for(let j=0;j<3;j++) {
      const x=(j-1)*16;
      rect(x-7,-35,14,10,ink);rect(x-5,-33,10,6,j<run.locks?cyan:'#674462');
    }
    c.restore();
    return true;
  }
  function arenaFront(a) {
    if (!here(a)) return;
    const {c,W,H}=a;
    if (run.cut) {
      const z=run.cut, progress=1-z.remaining/1.42;
      c.save();
      c.beginPath(); c.rect(0,42,W,H-104); c.clip();
      if(z.vertical) c.translate(W*z.uv,42);
      else {c.translate(W,H*z.uv);c.rotate(Math.PI/2)}
      const length=z.vertical?H-104:W;
      c.fillStyle='#ff31573b';c.fillRect(-24,0,48,length);
      c.fillStyle=red;
      for(const i of [-1,1]) c.fillRect(i*24-1,0,2,length);
      c.fillStyle=pale;
      if(!a.reduceMotion) for(const s of [-1,1]) c.fillRect(s*22*(1-progress)-1,0,2,length);
      c.textAlign='center'; c.textBaseline='middle'; c.font='900 12px monospace';
      for (let i=21;i<length;i+=61) c.fillText('×',0,i);
      c.restore();
    }
    if (run.wave && !a.reduceMotion) {
      const z=run.wave;
      c.save(); c.globalAlpha=z.life/.7;
      a.ring(z.x,z.y,(.71-z.life)*280,cyan,3);
      a.ring(z.x,z.y,(.71-z.life)*305,pale,1);
      c.restore();
    }
  }
  function end(a,win) {
    if (!here(a) || !win) return;
    const data=a.data('finale');
    data.wins=Math.min(999999,(Number(data.wins)||0)+1);
    data.best=Math.max(Number(data.best)||0,a.score);
    a.save();
  }
  KostyakSeason.register({
    id:'finale',title:'Финал',
    entries:[{id:'reality',tag:'reality',name:'Против реальности',
      desc:'Всё сразу: мутации, боссы и рейв. Уходи с красной полосы. Трижды жми X по готовности, чтобы отменить выход, затем добей кнопку.',
      button:'Сломать реальность',config:{label:'ПОСЛЕДНИЙ РЕЙВ',name:'КНОПКА ВЫХОДА',time:24,hp:285,spawn:1.11,col:'#211a47',floor:'#160f34'}}],
    hooks:{start,enemy,step,action:counter,foeDamage,foeStep,arenaBack,foeDraw,arenaFront,end}
  });
})();

