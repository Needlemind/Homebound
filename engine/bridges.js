// ═══ Bridges: short scenes between levels ═══
// A level's LEVELS entry can name a bridge (bridge:'city'); when the level is won, that scene plays and then the
// next level begins. The game describes each scene in BRIDGE_SCENES[kind] = { len (frames), update(t) (sounds,
// music cues), draw(t), rain(t) → [volume, muffled] }. This file plays them: fading in and out, and skipping.
const BRIDGE_SCENES={};
let BR=null;
function startBridge(kind,next){ BR={kind, next, t:0, out:0, skip:false}; mode='bridge'; }
function updateBridge(){
  const B=BR; if(!B) return;
  if(B.skip&&!B.out&&B.t>20) B.out=1;
  if(B.out){ if(++B.out>20){ const n=B.next; BR=null; beginLevel(n); } return; }
  B.t++;
  const S=BRIDGE_SCENES[B.kind], len=S.len;
  if(S.update) S.update(B.t);
  if(B.t>=len){ const n=B.next; BR=null; beginLevel(n); }
}
function drawBridge(){
  const B=BR; if(!B) return;
  const S=BRIDGE_SCENES[B.kind];
  S.draw(B.t);
  const len=S.len;
  const fade=Math.max(B.t<30?1-B.t/30:0, B.t>len-30?(B.t-(len-30))/30:0, B.out?B.out/20:0);
  if(fade>0){ ctx.fillStyle=`rgba(0,0,0,${Math.min(1,fade).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  if(B.t>40&&!B.out&&(frame>>5)&1){ const s=TOUCH?'TAP TO SKIP':'FIRE TO SKIP'; px(s,VW-textW(s)-4,4,'#4a5478'); }
}
MODES.bridge={
  update: ()=>updateBridge(),
  draw: ()=>drawBridge(),
  key(e){ if(!e.repeat&&['Space','Enter','Escape','ArrowUp','KeyW'].includes(e.code)&&BR) BR.skip=true; },
  tap(){ if(BR) BR.skip=true; },
  rain(){ if(!BR) return [0,false]; const S=BRIDGE_SCENES[BR.kind]; return S.rain?S.rain(BR.t):[0,false]; },
};
