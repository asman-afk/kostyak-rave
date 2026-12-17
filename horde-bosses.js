// Register last: each mode and mutation rolls its base stats before scaling.
(() => {
 'use strict';
 const multiplier = 15;
 function scale(e) {
  if (!e || !(e.maxHp > 0) || Object.hasOwn(e, 'hordeBaseHp')) return;
  // The rewind mission serializes its own snapshots with object spread.
  // Carry the flag across a restore, rather than relying on object identity.
  e.hordeBaseHp = e.maxHp;
  e.maxHp *= multiplier;
  e.hp *= multiplier;
 }
 function enemy(a,e,big) {
  if (big) scale(e);
 }
 function start(a) {
  // The solar warden and shop mini-boss have their role and stats assigned
  // *after* ordinary spawn hooks. A rebel base, jury and dancers are objectives.
  if (a.tag === 'solar-heist') for (const e of a.foes) if (e.warden) scale(e);
 }
 function step(a) {
  if (a.tag === 'market') {
   for (const e of a.foes) if (e.worldRole === 'cashier') scale(e);
  } else if (a.tag === 'solar-heist') {
   const warden = a.foes.find(e=>e.warden && e.hp>0);
   if (warden) a.hud('СТРАЖ • ' + Math.ceil(warden.hp) + '/' + warden.maxHp + ' • ВЗРЫВОВ: ' + Math.ceil(warden.hp/100));
  }
 }
 function draw(a,name,secondPhase) {
  const e = a.boss;
  if (!e || !(e.maxHp > 0)) return;
  const {c,W,X} = a, w = Math.min(350, Math.max(188,W-94)), left = Math.round(X-w/2);
  const pct = Math.min(1,Math.max(0,e.hp/e.maxHp));
  const title = String(name)+(secondPhase ? ' • ФАЗА 2' : '');
  c.save();
  a.box(left-2,43,w+4,28,'#100b20');
  a.box(left,56,w,13,'#442039');
  a.box(left,56,Math.round(w*pct),13,secondPhase?'#a16618':'#b32451');
  a.box(left,56,Math.round(w*pct),2,secondPhase?'#ffda7e':'#ff6e9f');
  for(let n=1;n<4;n++) a.box(left+Math.floor(w*n/4),56,1,13,'#2109198c');
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff1cc';
  c.font='900 11px monospace';
  c.fillText(title,X,50,w-8);
  const hp = Math.max(0,Math.ceil(e.hp))+' / '+e.maxHp;
  c.font='900 10px monospace'; c.lineJoin='round'; c.lineWidth=2.5; c.strokeStyle='#180c21';
  c.strokeText(hp,X,63,w-65);
  c.fillStyle='#fff7da';c.fillText(hp,X,63,w-65);
  c.textAlign='left';c.fillStyle='#ffeda1';c.fillText('×'+multiplier,left+5,63);
  c.restore();
 }
 window.KostyakBossHP=Object.freeze({draw,multiplier});
 window.KostyakSeason.register({id:'horde-bosses',hooks:{enemy,start,step}});
})();
