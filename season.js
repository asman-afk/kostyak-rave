(()=>{'use strict';
const mods=[], key='kostyak:absolute:1';
let data={};try{const raw=JSON.parse(localStorage.getItem(key));if(raw&&typeof raw==='object'&&!Array.isArray(raw))data=raw}catch{}
let dialog, stateBefore, selected='all', search='', api;
const account = id=>{if(!/^[a-z][\w-]{0,30}$/.test(id))throw Error('Invalid season namespace');if(!Object.hasOwn(data,id)||!data[id]||typeof data[id]!=='object')data[id]={};return data[id]};
function add(parent,tag,str,className){const el=document.createElement(tag);if(str)el.textContent=str;if(className)el.className=className;parent.append(el);return el}
function button(parent,text,fn,cls){const b=add(parent,'button',text,cls);b.type='button';b.onclick=fn;return b}
function setup(){
 if(dialog)return;
 dialog=add(document.body,'dialog','', 'absolute-book');dialog.id='absolute-book';dialog.setAttribute('aria-label','Абсолютное безумие');
 dialog.addEventListener('close',()=>{const from=stateBefore;stateBefore=undefined;api.resumeDialog(from)});
}
function show(panel){
 setup();if(!dialog.open){stateBefore=api.pauseDialog();dialog.showModal()}if(!panel)render();
}
function render(){
 dialog.replaceChildren();
 const head=add(dialog,'header');const brand=add(head,'div');add(brand,'span','КОСТЯК • СЕЗОН 5','ab-eyebrow');
 add(brand,'h1','Абсолютное безумие');button(head,'✕',()=>dialog.close(),'ab-close').ariaLabel='Закрыть';
 add(dialog,'p','Выбирай разлом. Прогресс и снаряжение сохраняются в этом браузере.','ab-lede');
 const tabs=add(dialog,'nav','','ab-tabs');tabs.setAttribute('aria-label','Категории');
 const ordered=[...mods].sort((a,b)=>Number(/^(horde(?:-map)?|mutations)$/.test(b.id))-Number(/^(horde(?:-map)?|mutations)$/.test(a.id)));
 const cats=[{id:'all',title:'Всё'},...ordered.filter(m=>m.entries?.length)];
 const results=add(dialog,'section','','ab-grid');results.setAttribute('aria-label','Режимы');
 const field=document.createElement('input');field.placeholder='Найти режим или босса';field.type='search';field.value=search;field.setAttribute('aria-label','Поиск режимов');dialog.insertBefore(field,results);
 function fill(){
  for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.cat===selected));
  results.replaceChildren();const term=search.trim().toLocaleLowerCase('ru');
  for(const m of ordered)if(selected==='all'||m.id===selected)for(const e of m.entries||[]){
   if(term&&![e.name,e.desc,m.title,e.id].some(x=>String(x||'').toLocaleLowerCase('ru').includes(term)))continue;
   const card=add(results,'article','','ab-card');add(card,'span',m.title,'ab-kicker');add(card,'h2',e.name);add(card,'p',e.desc);
   const launch=button(card,e.button|| (e.tag?'В разлом':'Открыть'),()=>{
     if(e.action)e.action(api,dialog);else if(e.tag)api.start(e.tag,e.config)
   });
   launch.dataset.mode=e.id;launch.setAttribute('aria-label',(e.button||'Открыть')+': '+e.name);
  }
  if(!results.firstChild)add(results,'p','Такого разлома ещё нет.');
 }
 for(const m of cats){const t=button(tabs,m.title,()=>{selected=m.id;fill()});t.dataset.cat=m.id}
 field.oninput=()=>{search=field.value;fill()};fill();
}
window.KostyakSeason=Object.freeze({
 register(m){if(m&&typeof m.id==='string'&&!mods.some(x=>x.id===m.id))mods.push(m)},
 boot(x){api=x},
 open(){show(false)},
 close(){if(dialog?.open){stateBefore=undefined;dialog.close()}},
 data:account,
 save(){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}},
 run(h,...args){for(const m of mods)m.hooks?.[h]?.(api,...args)},
 some(h,...args){for(const m of mods)if(m.hooks?.[h]?.(api,...args)===true)return true;return false},
 damage(e,d){for(const m of mods){const r=m.hooks?.foeDamage?.(api,e,d);if(Number.isFinite(r))d=Math.max(0,r)}return d},
 list(){return mods.flatMap(m=>(m.entries||[]).map(e=>({...e,category:m.id})))}
});
})();
