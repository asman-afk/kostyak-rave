window.KostyakProfile=(()=>{
 const KEY='kostyak:v2',stages={yard:'Двор костей',metro:'Мёртвое метро',desert:'Соляные дюны',final:'Клуб 206',classic:'Классика'};
 const catalog=[
 ['bone','Костяк','#fff5cf',[]],['punk','Дворовый панк','#b2ff46',[8,24,56,127,14,12,8],'yard'],
 ['sub','Контролёр','#25ffec',[62,65,127,93,28,65,62],'metro'],['sun','Самум','#ff8b27',[73,28,54,99,54,28,73],'desert'],
 ['king','Король рейва','#ffcf40',[8,73,107,127,62,0,62],'final'],['molar','Мудрец','#a4e7ff',[54,127,127,62,54,54,34],'classic'],
 ['ghost','Призрак FM','#bdb0ff',[28,62,85,85,127,127,85],'rank'],['tape','Сторона Б','#73ffab',[127,65,99,85,99,65,127],'tapes'],
 ['love','Розовый шум','#ff6cb7',[54,127,127,62,28,8],'coins',45],['beat','Подпольный бит','#d370ff',[28,34,65,99,99,99,0],'coins',100],
 ['ice','Полярная ночь','#54c2ff',[42,28,42,127,42,28,42],'shards',6],['hell','Бес баса','#ff5344',[65,99,99,54,62,28,8],'shards',12],
 ['alien','НЛО на басу','#cbff26',[28,34,127,85,127,34,73],'shards',24]];
 const num=x=>Number.isFinite(x)?Math.max(0,Math.min(1e9,Math.floor(x))):0;
 const xpLevel=p=>1+Math.floor((Math.sqrt(1+num(p.xp)/10)-1)/2),list=(a,ids)=>Array.isArray(a)?ids.filter(v=>a.includes(v)):[];
 function clean(data){
   const p={v:2};
   for(const k of ['xp','coins','tickets','shards','best','kills','wins'])p[k]=num(data?.[k]);
   if(data?.tickets===undefined)p.tickets=2;
   p.cleared=list(data?.cleared,Object.keys(stages));p.found=list(data?.found,[0,1,2,3,4,5]);
   const bought=list(data?.skins,catalog.filter(s=>s[5]).map(s=>s[0]));
   p.skins=catalog.filter(([id,,,,gate,price])=>!gate||(price?bought.includes(id):gate==='tapes'?p.found.length===6:gate==='rank'?xpLevel(p)>=5:p.cleared.includes(gate))).map(s=>s[0]);
   p.equipped=p.skins.includes(data?.equipped)?data.equipped:'bone';return p
 }
 function load(){
   let p;try{p=JSON.parse(localStorage.getItem(KEY))}catch{}
   p=clean(p);try{p.best=Math.max(p.best,num(+localStorage.getItem('kostya')))}catch{}return p
 }
 function save(p){
   const d=clean(p);Object.assign(p,d);try{localStorage.setItem(KEY,JSON.stringify(d));return true}catch{return false}
 }
 function settle(p,id,result){
   const k=Math.min(240,num(result.kills)),won=result.won===true&&Object.hasOwn(stages,id);
   const first=won&&!p.cleared.includes(id),before=p.skins;
   const reward={xp:k+(won?30:0)+(first?45:0),coins:Math.floor(k/2)+(won?30:0),tickets:Math.min(2,Math.floor(k/20))+Number(won),shards:first?2:0};
   for(const key in reward)p[key]+=reward[key];
   p.kills+=k;p.wins+=Number(won);if(first)p.cleared.push(id);
   const saved=save(p);return {...reward,first,saved,unlocked:catalog.filter(([s])=>p.skins.includes(s)&&!before.includes(s)).map(s=>s[1])}
 }
 const skin=p=>catalog.find(s=>s[0]===p.equipped)||catalog[0],color=p=>skin(p)[2];
 const cache=new Map();let source;
 function draw(c,cut,x,y,k,p){
   if(!cut)return;if(source!==cut){source=cut;cache.clear()}
   const [id,,tint,rows]=skin(p);
   if(!cache.has(id)){
     const a=document.createElement('canvas');a.width=420;a.height=430;
     const b=a.getContext('2d');b.drawImage(cut,15,70);b.drawImage(cut,15,70);
     if(rows.length){
       b.globalCompositeOperation='source-atop';b.fillStyle=tint+'65';b.fillRect(0,0,420,430);b.globalCompositeOperation='source-over';
       for(const r of [4,0]){b.fillStyle=r?'#160b28':tint;
         rows.forEach((bits,j)=>{for(let i=0;i<7;i++)if(bits&(64>>i))b.fillRect(154+i*14-r,6+j*12-r,14+2*r,12+2*r)})}
     }
     cache.set(id,a)
   }
   c.save();c.translate(x,y);c.scale(k,k);c.imageSmoothingEnabled=true;
   c.shadowColor=rows.length?tint:'#11091e';c.shadowBlur=k*(rows.length?32:13);c.shadowOffsetY=k*6;
   c.drawImage(cache.get(id),-225,-275);c.restore()
 }
 function openWardrobe(p,onSave,onClose){
   if(document.getElementById('krCloset'))return;
   const d=document.createElement('dialog');d.id='krCloset';d.setAttribute('aria-label','Гардероб');
   d.innerHTML=`<style>
   #krCloset,#krCloset *{box-sizing:border-box;font:bold 14px monospace}
   #krCloset{margin:auto;width:min(95vw,650px);max-height:90dvh;background:#150d27;color:#fff5cf;border:3px solid #ae79ff;padding:0;overscroll-behavior:contain;overflow-y:auto}
   #krCloset::backdrop{background:#090314df}#krCloset header{position:sticky;top:0;z-index:1;background:#201239;padding:10px;line-height:1.6}
   #krCloset main{padding:10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(136px,100%),1fr));gap:8px}
   #krCloset button{background:#322053;color:inherit;border:2px solid #755596;padding:6px;cursor:pointer;min-height:44px;touch-action:manipulation}
   #krCloset button:focus-visible{outline:3px solid #ffd366}#krCloset button:disabled{cursor:default;background:#211735}#krCloset header button{float:right;margin-left:6px}
   #krCloset canvas{width:88px;height:84px;margin:auto;touch-action:auto}#krCloset small{display:block;font-size:12px;margin-top:6px;color:#ffe0ac}
   </style><header><button autofocus>Назад</button>ГАРДЕРОБ<br><span aria-live="polite"></span></header><main></main>`;
   const main=d.querySelector('main'),summary=d.querySelector('span');
   function render(note=''){
     summary.textContent=p.coins+' мон. · '+p.shards+' оск. · Ур. '+xpLevel(p)+(note?' · '+note:'');
     main.replaceChildren();
     catalog.forEach(([id,title,tint,,gate,price])=>{
       const own=p.skins.includes(id),active=p.equipped===id,b=document.createElement('button');
       const hint=price?price+(gate==='coins'?' мон.':' оск.'):gate==='rank'?'Ранг 5':gate==='tapes'?'Кассеты '+p.found.length+'/6':stages[gate]||'Стартовый';
       b.disabled=active||(!own&&(!price||p[gate]<price));b.style.color=tint;if(active)b.style.borderColor=tint;
       const img=document.createElement('canvas');img.width=220;img.height=210;
       const ctx=img.getContext('2d'),art=source||(typeof cut!=='undefined'&&cut);
       if(art)draw(ctx,art,116,132,.47,{equipped:id});
       else{ctx.fillStyle=tint;ctx.font='90px monospace';ctx.fillText('☠',58,140)}
       const small=document.createElement('small');small.textContent=active?'Надето':own?'Надеть':price&&!b.disabled?'Купить · '+hint:hint;
       b.append(img,title,small);main.append(b);
       b.onclick=()=>{
         const prev=clean(p);if(!p.skins.includes(id)){if(!price||p[gate]<price)return;p[gate]-=price;p.skins.push(id)}
         p.equipped=id;let ok=false;try{ok=onSave?onSave(p)!==false:save(p)}catch{}
         if(!ok)Object.assign(p,prev);render(ok?'Надето: '+title:'Нет сохранения. Баланс не изменён.');
         d.querySelector('button').focus({preventScroll:true});main.children[catalog.findIndex(s=>s[0]===id)]?.scrollIntoView({block:'nearest'})
       }
     })
   }
   d.onkeydown=e=>{e.stopPropagation();if(e.repeat&&[' ','Enter'].includes(e.key))e.preventDefault();if(e.key==='Escape'){e.preventDefault();d.close()}};
   d.onkeyup=e=>e.stopPropagation();d.onclose=()=>{d.remove();onClose?.()};d.querySelector('button').onclick=()=>d.close();
   document.body.append(d);render();d.showModal()
 }
 return {load,save,xpLevel,settle,openWardrobe,color,draw}
})();
