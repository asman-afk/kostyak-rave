// The song and the chorus share the same <audio>. Never layer a second player
// or seek to the beginning when changing menus, stages or playback permission.
(() => {
 'use strict';
 const KEY = 'kostyak:audio:1';
 let blocked = false, failed = false, revision = 0;
 try { sound = localStorage.getItem(KEY) !== 'muted'; } catch {}
 track.muted = !sound;
 const builtIn = () => mode === 'main' || mode === 'default';
 const canPlay = () => sound && !document.hidden && builtIn();
 function remember() {
  try { localStorage.setItem(KEY, sound ? 'on' : 'muted'); } catch {}
 }
 function describe() {
  if (deck.hidden) return;
  let text;
  if (!sound) text = 'Звук выключен. Нажми ♫ или выбери встроенный трек.';
  else if (failed && mode === 'synth') text = 'Dancin’ не загрузился. Повтори запуск или выбери свой трек.';
  else if (blocked && builtIn()) text = 'Для старта музыки нажми кнопку Dancin’.';
  else if (audio === track) text = track.paused ? 'Dancin’ • На паузе' : 'Играет Dancin’ • Slowed + Reverb';
  else if (mode === 'file') text = 'Играет твой трек';
  else if (mode === 'video') text = 'Если плеер недоступен, нажми ↗ YouTube';
  else text = 'Выбери источник музыки';
  el('msg').textContent = text;
  el('back').textContent = audio || mode === 'video' ? 'Остановить' : 'Закрыть';
 }
 function play() {
  if (!canPlay()) return;
  audio = track;
  mode = 'main';
  track.volume = .78;
  track.muted = false;
  if (!track.paused) return;
  const turn = ++revision;
  function current() { return turn === revision && audio === track && mode === 'main'; }
  function accepted() {
   if (!current()) return;
   blocked = failed = false;
   describe();
  }
  function refused(err) {
   if (!current()) return;
   // Policy refusal is normal on first visit. Retry from the next real input,
   // *not* from a timer. An aborted read can occur while backgrounding a tab.
   if (err?.name === 'NotAllowedError' || err?.name === 'AbortError') {
    blocked = err.name === 'NotAllowedError';
    mode = 'default';
   } else {
    failed = true;
    blocked = false;
    mode = 'synth';
   }
   audio = null;
   describe();
  }
  try {
   const pending = track.play();
   if (pending?.then) pending.then(accepted, refused);
   else accepted();
  } catch (err) { refused(err); }
 }
 function select() {
  // The deck has already stopped any previously selected file/iframe.
  sound = true;
  remember();
  if (track.error) track.load();
  mode = 'default';
  failed = false;
  play();
 }
 function resume() {
  if (!sound || document.hidden) return;
  if (builtIn()) play();
  else if (mode === 'file' && audio?.paused) audio.play().catch(() => {});
 }
 function toggle() {
  sound = !sound;
  remember();
  track.muted = !sound;
  if (audio) audio.muted = !sound;
  if (!sound) {
   ++revision;
   blocked = false;
   if (audio && !audio.paused) audio.pause();
  } else {
   resume();
   tone(440);
  }
  describe();
 }
 function gesture(e) {
  // Bubble after canvas/UI handlers: a first tap on mute or stop must win.
  if (!e.isTrusted || !canPlay() || !track.paused || e.repeat) return;
  if (e.target?.closest?.('#back,#external,#yt,#file,#upload')) return;
  if (state !== 'pause' || blocked) play();
 }
 // On touch displays activation may only be granted on release.
 for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'])
  window.addEventListener(type, gesture, {passive: true});
 document.addEventListener('visibilitychange', () => {
  if (!document.hidden && state !== 'pause') resume();
 });
 window.KostyakAudio = Object.freeze({
  play, select, toggle, describe,
  get blocked() { return blocked && sound && builtIn(); }
 });
 play();
})();
