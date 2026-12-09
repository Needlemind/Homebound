// ── Input: keys, and the on-screen pads on phones ──
// K holds the keys down (by KeyboardEvent.code); the touch pads write into it too.
const K={};
document.addEventListener('keydown',e=>{
  SND.start();
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD'].includes(e.code)) e.preventDefault();
  { const M=MODES[mode]; if(M){ if(M.key) M.key(e); return; } }
  if(mode==='pass'){ passKey(e); return; }
  if(mode==='select'){ selKey(e); return; }
  if(mode==='play'&&paused){ pauseKey(e); return; }
  if(mode==='title'){ if(e.repeat) return; if(e.code==='Space'||e.code==='Enter') startGame(); else if(e.code==='KeyP') openPass(); return; }
  K[e.code]=true;
  { const B=levelPlay(); if(B.key) B.key(e); }
  if(e.code==='KeyQ'){ quitToTitle(); return; }
  if((e.code==='Escape'||e.code==='KeyP')&&!gameover&&!e.repeat){ openPause(); return; }
  if(e.code==='KeyR'&&canReplay()&&!(levelPlay().final&&win)) reset();            // after the very last scene, no replaying it
  if((e.code==='Space'||e.code==='Enter')&&canReplay()&&win) advance();
  if(e.code==='KeyM'&&!e.repeat) showToast(SND.toggleMusic()?'MUSIC ON':'MUSIC OFF');
});
document.addEventListener('keyup',e=>{K[e.code]=false;});
// never leave a key held down: losing focus (switching tab or window, clicking outside the game) releases everything
const releaseAll=()=>{ for(const k in K) K[k]=false; };
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) releaseAll(); });
// unlock audio on every gesture type: iOS only accepts touchend/click, not pointerdown
for(const ev of ['pointerdown','touchend','click']) document.addEventListener(ev,()=>SND.start(),{passive:true});
// a tap anywhere starts from the title (sound or no sound); tap the screen to replay
document.addEventListener('pointerup',e=>{
  { const M=MODES[mode]; if(M){ if(M.tap) M.tap(e); return; } }
  if(mode==='pass'){ if(e.target===c) passTap(canvasXY(e)); return; }
  if(mode==='select'){ if(e.target===c) selTap(canvasXY(e)); return; }
  if(mode==='play'&&e.target===c){ const q=canvasXY(e); if(paused) pauseTap(q); else if(!gameover&&inBox(q,PAUSE_BTN,6)) openPause(); return; }
  if(mode==='title'){ const id=e.target&&e.target.id; if(id==='bM') return; SND.start();
    if(id==='bL'||id==='bR'||(e.target===c&&onPassBtn(e))) openPass(); else startGame(); }
});
c.addEventListener('click',()=>{ if(mode==='play'&&canReplay()) advance(); });
// a game, not a page: no pinch or double-tap zoom (iPhones ignore the viewport's user-scalable=no, so stop the gestures
// themselves), no text selection, no press-and-hold menu
for(const ev of ['gesturestart','gesturechange','gestureend','dblclick','selectstart','contextmenu']) document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{ if(e.touches.length>1||e.scale&&e.scale!==1) e.preventDefault(); },{passive:false});
function hold(el,code){
  el.addEventListener('pointerdown',()=>el.classList.add('down'));
  for(const ev of ['pointerup','pointerleave','pointercancel','touchend','touchcancel']) el.addEventListener(ev,()=>el.classList.remove('down'));
  el.addEventListener('pointerdown',()=>{ if(mode==='pass'){ passKey({code,repeat:false,touch:true}); return; } if(mode==='select'){ selKey({code,repeat:false,touch:true}); return; } if(mode==='play'&&paused){ pauseKey({code,repeat:false,touch:true}); return; } if(mode==='title') return; if(code==='Space'&&canReplay()){ advance(); return; } if(code==='ArrowDown'&&canReplay()){ reset(); return; } K[code]=true; });
  // a touch can end in several ways on phones (lifted, slid off, cancelled by a second finger or a gesture): all of them release
  for(const ev of ['pointerup','pointerleave','pointercancel','lostpointercapture','touchend','touchcancel']) el.addEventListener(ev,()=>K[code]=false);
}
hold(document.getElementById('bL'),'ArrowLeft');
hold(document.getElementById('bR'),'ArrowRight');
hold(document.getElementById('bJ'),'Space');
hold(document.getElementById('bD'),'ArrowDown');
document.getElementById('bM').addEventListener('click',()=>showToast(SND.toggleMusic()?'MUSIC ON':'MUSIC OFF'));
