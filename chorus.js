// Beat grid measured from the game's existing dancin.mp3 (100.8 BPM).
window.KostyakChorus=(()=>{
 const sections=[[16,48],[112,144],[208,240],[336,400]],neon=['#43fce8','#b079ff','#ff55cd','#6695ff'],tau=Math.PI*2;
 function create(){
  const self={
   reset(){Object.assign(this,{active:false,beat:0,bob:0,mult:1,last:-1,stall:0})},
   step({dt=0,age=0,t=age,track,audio,mode,sound}){
    const live=track&&audio===track&&mode==='main'&&!track.paused&&!track.ended&&!track.error;
    const sec=live?track.currentTime:-1;
    this.stall=sec===this.last?this.stall+dt:0;this.last=sec;
    const song=sec>=0&&this.stall<.35,hz=song?1.68:2;
    const b=this.beat=song?(sec-.185)*hz:(mode==='synth'&&sound?t:age)*hz;
    this.active=song?sections.some(([a,z])=>b>=a-.00001&&b<z-.00001):age%24>=8&&age%24<16;
    this.bob=this.active?Math.cos(Math.PI*b):0;
    this.mult=this.active&&Math.abs(b-Math.round(b))<=hz*.075?10:1
   },
   draw(c,W,H,quiet=false){
    if(!this.active)return;
    const b=quiet?0:this.beat,pulse=quiet?0:(1+Math.cos(tau*b))/2,x=W/2,y=H/2,r=Math.min(W,H)*.29;
    c.save();c.fillStyle='#260a4c88';c.fillRect(0,0,W,H);c.translate(x,y);
    for(const side of [-1,1]){
     c.fillStyle=side>0?'#ff45dc':'#2be9ff';
     for(let i=0;i<3;i++){const sweep=side*x*(.25*i-.66+Math.sin(b*.39+i)*.44);c.globalAlpha=.09+.04*pulse;
      c.beginPath();c.moveTo(side*x,-y+40);c.lineTo(sweep-28,y);c.lineTo(sweep+28,y);c.fill()}
     for(let i=0;i<23;i++){c.globalAlpha=.56;c.fillStyle=neon[i%4];
      const w=5+13*(.5+.5*Math.sin(i*1.7+b*2))+6*pulse;c.fillRect(side*(x-3),-y+50+i*(H-115)/23,-side*w,(H-115)/30)}
    }
    c.lineWidth=2;
    for(let i=0;i<5;i++){
     const q=(i+((b/4)%1+1)%1)/5,rad=r*(.2+1.55*q);c.globalAlpha=.45*Math.sin(Math.PI*q);
     c.strokeStyle=neon[((i+Math.floor(b/4))%4+4)%4];c.beginPath();
     for(let j=0;j<8;j++){const a=j*tau/8+b*.15+q;if(j)c.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);else c.moveTo(Math.cos(a)*rad,Math.sin(a)*rad)}
     c.closePath();c.stroke()
    }c.restore();
    c.save();c.translate(x,133);c.fillStyle='#130825';c.fillRect(-54,-4,108,8);
    c.fillStyle=this.mult===10?'#fff16a':'#74ffee';c.fillRect(-7,-2,14,4);
    const dist=quiet?42:Math.abs(b-Math.round(b))*96;
    for(const k of [-1,1])c.fillRect(k*dist-2,-4,4,8);c.restore()
   }
  };self.reset();return self
 }
 return {create}
})();
