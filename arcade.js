(() => {
  let active=false;
  function open(kind,profile,onSave,onClose){
    if(active)return;
    const d=document.createElement('dialog');
    d.id='ka-club';d.setAttribute('aria-labelledby','ka-title');
    d.innerHTML=`<style>
    #ka-club,#ka-club *{box-sizing:border-box}
    #ka-club{margin:auto;padding:18px;width:min(430px,94vw);max-height:94dvh;overflow:auto;overscroll-behavior:contain;border:2px solid #e961ff;border-radius:18px;background:linear-gradient(150deg,#2a123e,#100820);color:white;text-align:center;font:600 15px/1.4 system-ui;box-shadow:0 0 32px #bf28d94d}
    #ka-club::backdrop{background:#070010dc}#ka-club header,#ka-club nav{display:flex;align-items:center;gap:8px}
    #ka-club button{touch-action:manipulation;min-height:46px;padding:8px;flex:1;background:#331c53;color:white;border:1px solid #805498;border-radius:11px;font:inherit;cursor:pointer}
    #ka-club button:focus-visible{outline:3px solid #ffd366}#ka-club button:disabled{opacity:.6;cursor:default}
    #ka-club button[aria-pressed=true]{border-color:#65ffe5;color:#65ffe5}#ka-club .go{width:100%;background:#61ffe3;color:#140a22;font-size:18px}
    #ka-club h2{flex:auto;text-align:left;color:#ffc960;font-size:21px}#ka-club .exit{flex:0 0 46px}
    #ka-club p{margin:10px 0}#ka-club small{display:block;color:#cbb6dc;margin-top:10px}#ka-club output{display:block;min-height:32px;color:#ffd574}
    #ka-club .lane{margin:8px auto;overflow:hidden;position:relative;border-radius:12px;height:70px;background:#10081f;font:700 46px/70px system-ui;color:#66ffe7}
    #ka-club .beat{background:linear-gradient(90deg,#10081f 44%,#4c2675 44% 56%,#10081f 56%)}
    #ka-club i{position:absolute;top:50%;transform:translate(-50%,-50%);border-radius:50%;width:18px;height:18px;background:#ffe379}
    @media(max-height:450px){#ka-club{padding:6px 14px}#ka-club p{margin:4px}#ka-club .lane{height:46px;line-height:46px}}
    </style><header><h2 id="ka-title">☠ КОСТЬ БИТА</h2><button class="exit" aria-label="Закрыть">✕</button></header>
    <p class="wallet"></p><nav><button>⚄ Бросок</button><button>♫ Ритм</button></nav>
    <p class="rules"></p><div class="lane" aria-hidden="true"></div><output aria-live="polite"></output>
    <button class="go"></button><small>Только игровые награды. Без покупок, передачи и вывода.</small>`;
    const $=s=>d.querySelector(s), [dice,beat]=d.querySelectorAll('nav button'),lane=$('.lane'), go=$('.go'),status=$('output');
    let rhythm=kind==='rhythm',busy=false,timer,frame,start,hits,tried,notes,closed=false;
    const valid=v=>Number.isSafeInteger(v)&&v>=0?v:0;
    function menu(msg){
      busy=false;clearTimeout(timer);cancelAnimationFrame(frame);dice.disabled=beat.disabled=false;
      dice.setAttribute('aria-pressed',String(!rhythm));beat.setAttribute('aria-pressed',String(rhythm));
      $('.wallet').textContent='Билеты: '+valid(profile.tickets)+'   •   Осколки: '+valid(profile.shards);
      lane.classList.toggle('beat',rhythm);lane.textContent=rhythm?'♫':'⚅';
      $('.rules').textContent=rhythm?'Жми, когда нота в центре. 5–7 попаданий: +1 осколок, 8: +2.':'Честный кубик: 1–3 → 0, 4–5 → +1, 6 → +4 осколка. Каждая грань: 1/6.';
      go.disabled=!rhythm&&!valid(profile.tickets);go.textContent=rhythm?'Начать бесплатно':'Бросить · 1 билет';
      status.textContent=msg||(go.disabled?'Нет билетов? Играй в «Ритм»!':'');
    }
    function settle(cost,gain){
      const t=valid(profile.tickets),s=valid(profile.shards);if(t<cost||!Number.isSafeInteger(s+gain))return false;
      profile.tickets=t-cost;profile.shards=s+gain;
      try{if(onSave()!==false)return true}catch{}
      profile.tickets=t;profile.shards=s;return false
    }
    const failed='Не удалось сохранить. Баланс не изменён.';
    function roll(){
      const face=Math.floor(Math.random()*6)+1,prize=[0,0,0,0,1,1,4][face];
      if(!settle(1,prize))return menu(failed);
      go.disabled=true;lane.textContent='…';status.textContent='Кубик летит!';
      timer=setTimeout(()=>{menu('Выпало '+face+' · +'+prize+' оск.');lane.textContent='⚀⚁⚂⚃⚄⚅'[face-1];(go.disabled?beat:go).focus()},500)
    }
    function play(){
      start=performance.now()+1200;hits=0;tried=new Set();
      status.textContent='0 / 8 · 100 BPM';lane.textContent='';go.textContent='БИТ · Пробел / тап';go.focus();
      notes=Array.from({length:8},()=>lane.appendChild(document.createElement('i')));frame=requestAnimationFrame(draw)
    }
    function draw(now){
      const dt=now-start;
      if(dt>=4350){const gain=hits===8?2:hits>=5?1:0;return menu(gain&&!settle(0,gain)?failed:hits+' / 8 · +'+gain+' оск.')}
      notes.forEach((node,i)=>node.style.left=(50+(i*600-dt)/25)+'%');frame=requestAnimationFrame(draw)
    }
    function tap(){
      const dt=performance.now()-start,i=Math.round(dt/600);if(i<0||i>=8||tried.has(i))return;
      tried.add(i);const diff=dt-i*600,ok=Math.abs(diff)<=150;if(ok)hits++;
      notes[i].style.background=ok?'#60ffb7':'#ff527c';
      status.textContent=hits+' / 8 · '+(ok?'В бит!':diff<0?'Рано':'Поздно')
    }
    function interrupt(){if(busy&&rhythm)menu('Раунд прерван. Можно начать заново.')}
    function leave(){
      if(closed)return;closed=true;clearTimeout(timer);cancelAnimationFrame(frame);
      window.removeEventListener('blur',interrupt);document.removeEventListener('visibilitychange',interrupt);
      d.close();d.remove();active=false;onClose()
    }
    d.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();leave();return}
      if(e.repeat&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();return}
      if(busy&&rhythm&&(e.code==='Space'||e.key==='Enter')&&e.target===go){e.preventDefault();tap()}};
    d.onkeyup=e=>e.stopPropagation();d.oncancel=e=>{e.preventDefault();leave()};
    $('.exit').onclick=leave;dice.onclick=()=>{rhythm=false;menu()};beat.onclick=()=>{rhythm=true;menu()};
    let handled=false;
    go.onpointerdown=e=>{handled=busy&&rhythm&&e.isPrimary&&e.button===0;if(handled)tap()};
    go.onclick=e=>{if(handled&&e.detail>0){handled=false;return}if(busy){if(rhythm)tap();return}
      busy=dice.disabled=beat.disabled=true;if(rhythm)play();else roll()};
    document.body.appendChild(d);menu();d.showModal();active=true;
    window.addEventListener('blur',interrupt);document.addEventListener('visibilitychange',interrupt);
    (go.disabled?beat:go).focus()
  }
  window.KostyakArcade={open}
})();
