// ═══ Menus and the bits of screen furniture every game needs ═══
// The guide arrow, the banner, the password screen, the level select, and the pause menu with its list of passwords.

// the yellow arrow: over the target when it's on screen, at the edge pointing the way when it isn't
function drawGuideArrow(wx,wy){
  if((frame>>4)%4===3) return;
  const sx=wx-camX, sy=wy-camY, bob=Math.abs(Math.sin(frame/8));
  if(sx>=8&&sx<=VW-8&&sy>=26&&sy<=VH-12){
    const ax=Math.round(sx), ay=Math.round(sy-bob*5);
    for(let i=0;i<5;i++){ ctx.fillStyle='#000'; ctx.fillRect(ax-i-1,ay-i-1,i*2+3,1); }
    for(let i=0;i<5;i++){ ctx.fillStyle=i<2?'#ffffff':'#ffe060'; ctx.fillRect(ax-i,ay-i,i*2+1,1); }
    ctx.fillStyle='#000'; ctx.fillRect(ax-2,ay-11,5,7); ctx.fillStyle='#ffe060'; ctx.fillRect(ax-1,ay-10,3,6); return; }
  const cx=VW/2, cy=VH/2+6, dx=sx-cx, dy=sy-cy, a=Math.atan2(dy,dx);
  const k=Math.min((VW/2-8)/Math.max(1e-3,Math.abs(dx)),(VH/2-22)/Math.max(1e-3,Math.abs(dy)));
  const ex=cx+dx*k-Math.cos(a)*bob*3, ey=cy+dy*k-Math.sin(a)*bob*3;
  const tri=(r,col)=>{ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(ex+Math.cos(a)*r,ey+Math.sin(a)*r);
    ctx.lineTo(ex+Math.cos(a+2.4)*r,ey+Math.sin(a+2.4)*r); ctx.lineTo(ex+Math.cos(a-2.4)*r,ey+Math.sin(a-2.4)*r); ctx.closePath(); ctx.fill(); };
  tri(8,'#000'); tri(6,'#ffe060');
}
function drawBanner(a,b,pw,bf){
  const w=Math.max(textW(a),textW(b),textW(pw))+20, h=pw?36:26;
  if(bf>170&&(frame&2)) return;
  ctx.fillStyle='rgba(2,4,12,0.85)'; ctx.fillRect((VW-w)>>1,58,w,h);
  ctx.fillStyle='#ff6ae0'; ctx.fillRect((VW-w)>>1,58,w,1); ctx.fillRect((VW-w)>>1,57+h,w,1);
  pxc(a,63,'#8affff'); pxc(b,73,'#ffffff'); if(pw) pxc(pw,84,'#ffc060');
}

// ── Password screen: letter slots, ▲/▼ through the alphabet, ENTER and BACK boxes ──
const PASS_LEN=5, ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
let passSlots=[0,0,0,0,0], passCur=0, passMsg='', passMsgT=0;
const PASS_BTN={x:VW-62,y:150,w:56,h:11};
const PB={bw:16,gap:6,y:76,h:20}; PB.x0=(VW-(PASS_LEN*PB.bw+(PASS_LEN-1)*PB.gap+10+44))>>1;
PB.enter={x:PB.x0+PASS_LEN*(PB.bw+PB.gap)+4,y:PB.y,w:44,h:20};
const BACK_BOX={x:(VW-44)>>1,y:150,w:44,h:13};
const inBox=(p,b,m=0)=>p.x>=b.x-m&&p.x<b.x+b.w+m&&p.y>=b.y-m&&p.y<b.y+b.h+m;
function canvasXY(e){ const r=c.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width*VW, y:(e.clientY-r.top)/r.height*VH}; }
function onPassBtn(e){ return inBox(canvasXY(e),PASS_BTN,4); }
function openPass(){ mode='pass'; passSlots=[0,0,0,0,0]; passCur=0; passMsgT=0; }
const letterUp=()=>{ passSlots[passCur]=(passSlots[passCur]+1)%26; SND.sfx('step'); };     // A → B → C …
const letterDown=()=>{ passSlots[passCur]=(passSlots[passCur]+25)%26; SND.sfx('step'); };  // C → B → A …
function passKey(e){
  if(e.repeat&&!/Arrow/.test(e.code)) return;
  const k=e.code, onEnter=passCur===PASS_LEN;
  if(k==='Escape'){ mode='title'; return; }
  if(k==='ArrowLeft') passCur=(passCur+PASS_LEN)%(PASS_LEN+1);
  else if(k==='ArrowRight') passCur=(passCur+1)%(PASS_LEN+1);
  else if(e.touch&&(k==='Space'||k==='ArrowDown')){ if(onEnter) tryPass(); else if(k==='Space') letterDown(); else letterUp(); }
  else if(k==='ArrowUp'){ if(!onEnter) letterUp(); }
  else if(k==='ArrowDown'){ if(!onEnter) letterDown(); }
  else if(k==='Backspace'){ passCur=Math.max(0,Math.min(PASS_LEN,passCur)-1); passSlots[passCur]=0; }
  else if(/^Key[A-Z]$/.test(k)){ if(onEnter) passCur=PASS_LEN-1; passSlots[passCur]=k.charCodeAt(3)-65; passCur=Math.min(PASS_LEN,passCur+1); }
  else if(k==='Space'||k==='Enter') tryPass();
}
function passTap(p){
  if(inBox(p,PB.enter,3)){ passCur=PASS_LEN; tryPass(); return; }
  if(inBox(p,BACK_BOX,3)){ mode='title'; return; }
  for(let i=0;i<PASS_LEN;i++){ const x=PB.x0+i*(PB.bw+PB.gap);
    if(inBox(p,{x,y:PB.y-8,w:PB.bw,h:PB.h+16},2)){ passCur=i; if(p.y<PB.y+PB.h/2) letterUp(); else letterDown(); return; } }
}
function tryPass(){
  const word=passSlots.map(i=>ABC[i]).join('');
  if(GAME.password&&GAME.password(word)) return;                                         // the game's own passwords (checkpoints)
  const n=LEVELS.findIndex(L=>L.password===word);
  if(n<0){ passMsg='WRONG PASSWORD'; passMsgT=90; SND.sfx('drop'); return; }
  SND.start(); SND.sfx('orb'); startAt(n);
}
function drawBox(b,label,sel,t,col){
  ctx.fillStyle=sel?'#1a2a50':'rgba(6,10,28,0.9)'; ctx.fillRect(b.x,b.y,b.w,b.h);
  ctx.fillStyle=sel&&((t>>4)&1)?'#ff6ae0':'#3a4a80';
  ctx.fillRect(b.x,b.y,b.w,1); ctx.fillRect(b.x,b.y+b.h-1,b.w,1); ctx.fillRect(b.x,b.y,1,b.h); ctx.fillRect(b.x+b.w-1,b.y,1,b.h);
  if(label) px(label,b.x+((b.w-textW(label))>>1),b.y+((b.h-5)>>1),col||'#c8d0ff');
}
function tri(x,y,up,col){ ctx.fillStyle=col; for(let k=0;k<3;k++) ctx.fillRect(x+2-k,up?y+k:y+2-k,1+k*2,1); }
function dimTitleBg(t){ if(GAME.menuBackdrop) GAME.menuBackdrop(t); ctx.fillStyle='rgba(2,4,14,0.7)'; ctx.fillRect(0,0,VW,VH); }   // the game's backdrop, dimmed
function drawPass(t){
  dimTitleBg(t);
  pxc('ENTER PASSWORD',50,'#8affff');
  for(let i=0;i<PASS_LEN;i++){
    const x=PB.x0+i*(PB.bw+PB.gap), sel=i===passCur;
    drawBox({x,y:PB.y,w:PB.bw,h:PB.h},'',sel,t);
    pxs(ABC[passSlots[i]],x+4,PB.y+5,2,['#ffffff','#ffe0a0','#f8b050','#d87028','#9a3c18']);
    tri(x+6,PB.y-6,true,sel?'#8affff':'#3a4a80'); tri(x+6,PB.y+PB.h+3,false,sel?'#8affff':'#3a4a80');
  }
  drawBox(PB.enter,'ENTER',passCur===PASS_LEN,t,'#ffc060');
  drawBox(BACK_BOX,'BACK',false,t);
  if(passMsgT>0&&((passMsgT>>3)&1)) pxc(passMsg,108,'#ff5050');
  if(TOUCH){ pxc('JUMP: UP THE ALPHABET   DOWN: BACK THROUGH IT',120,'#8a94c8'); pxc('LEFT RIGHT  MOVE    OR TAP THE LETTERS',130,'#8a94c8'); }
  else { pxc('TYPE IT, OR UP DOWN THROUGH THE ALPHABET',120,'#8a94c8'); pxc('ENTER TO CONFIRM    ESC TO GO BACK',130,'#8a94c8'); }
}

// ── Level select: any level you've reached, including going back ──
let selCur=0;
const SEL_ROW=i=>({x:60,y:62+i*18,w:200,h:14});
function openSelect(){ mode='select'; selCur=bestLevel(); }
function selKey(e){
  if(e.repeat&&!/Arrow/.test(e.code)) return;
  const k=e.code, best=bestLevel();
  if(k==='Escape'){ mode='title'; return; }
  if(k==='ArrowUp'||k==='KeyW'||(e.touch&&k==='Space')) { selCur=Math.max(0,selCur-1); SND.sfx('step'); }
  else if(k==='ArrowDown'||k==='KeyS'){ selCur=Math.min(best,selCur+1); SND.sfx('step'); }
  else if(k==='ArrowRight'||(!e.touch&&(k==='Space'||k==='Enter'))) startAt(selCur);
}
function selTap(p){
  if(inBox(p,BACK_BOX,3)){ mode='title'; return; }
  const best=bestLevel();
  for(let i=0;i<=best;i++) if(inBox(p,SEL_ROW(i),2)){ startAt(i); return; }
}
function drawSelect(t){
  dimTitleBg(t);
  pxc('SELECT LEVEL',40,'#8affff');
  const best=bestLevel();
  LEVELS.forEach((L,i)=>{ const b=SEL_ROW(i), open=i<=best;
    drawBox(b,'',open&&i===selCur,t);
    px(`LEVEL ${L.num}`,b.x+6,b.y+5,open?'#8affff':'#3a4268');
    px(open?L.name:'LOCKED',b.x+52,b.y+5,open?'#ffffff':'#3a4268');
  });
  const locked=(GAME.plannedLevels||LEVELS.length)-LEVELS.length;
  if(locked>0) pxc(`${locked} MORE LEVELS TO COME`,62+LEVELS.length*18+4,'#3a4268');
  drawBox(BACK_BOX,'BACK',false,t);
  if(TOUCH) pxc('TAP A LEVEL TO PLAY',170,'#8a94c8');
  else pxc('UP DOWN TO CHOOSE    ENTER TO PLAY',170,'#8a94c8');
}

// ── Pause menu: the II button on screen, or P / Esc on a keyboard ──
let paused=false, pauseCur=0;
const PAUSE_BTN={x:VW-13,y:0,w:13,h:10};
const PAUSE_OPTS=['RESUME','RESTART LEVEL','PASSWORDS','QUIT TO TITLE'];
let pausePw=false;                                   // the list of passwords he's earned, for those of us who forget
const PAUSE_ROW=i=>({x:(VW-120)>>1,y:74+i*18,w:120,h:14});
function quitToTitle(){ paused=false; mode='title'; titleT=0; SND.setSong(GAME.titleSong); }
function openPause(){ paused=true; pausePw=false; pauseCur=0; for(const k in K) K[k]=false; }
function choosePause(i){
  if(i===0) paused=false;
  else if(i===1){ paused=false; const B=levelPlay();                    // the level can restart somewhere else (a checkpoint)
    reset(); if(!(B.restart&&B.restart())) showToast(CUR.hint,160); }
  else if(i===2){ pausePw=true; SND.sfx('step'); }
  else quitToTitle();
}
function pauseKey(e){
  if(e.repeat&&!/Arrow/.test(e.code)) return;
  const k=e.code;
  if(pausePw){ pausePw=false; SND.sfx('step'); return; }               // any key: back to the menu
  if(k==='Escape'||k==='KeyP'){ paused=false; return; }
  if(k==='ArrowUp'||k==='KeyW'||(e.touch&&k==='Space')){ pauseCur=(pauseCur+PAUSE_OPTS.length-1)%PAUSE_OPTS.length; SND.sfx('step'); }
  else if(k==='ArrowDown'||k==='KeyS'){ pauseCur=(pauseCur+1)%PAUSE_OPTS.length; SND.sfx('step'); }
  else if(k==='ArrowRight'||(!e.touch&&(k==='Space'||k==='Enter'))) choosePause(pauseCur);
}
function pauseTap(p){
  if(pausePw){ pausePw=false; return; }
  for(let i=0;i<PAUSE_OPTS.length;i++) if(inBox(p,PAUSE_ROW(i),2)){ choosePause(i); return; }
  if(inBox(p,PAUSE_BTN,6)) paused=false;
}
function drawPauseBtn(){
  const b=PAUSE_BTN; ctx.fillStyle=paused?'#ff6ae0':'#8a94c8';
  ctx.fillRect(b.x+4,b.y+2,2,6); ctx.fillRect(b.x+8,b.y+2,2,6);
}
function drawPause(t){
  ctx.fillStyle='rgba(2,4,14,0.72)'; ctx.fillRect(0,11,VW,VH-11);
  if(pausePw){ drawPasswords(); return; }
  pxc('PAUSED',54,'#8affff');
  PAUSE_OPTS.forEach((o,i)=>drawBox(PAUSE_ROW(i),o,i===pauseCur,t,i===3?'#ffc060':'#ffffff'));
  pxc(TOUCH?'TAP AN OPTION':'UP DOWN TO CHOOSE   ENTER   P TO RESUME',152,'#8a94c8');
}
// every level reached so far, with its password; and any the game adds after a level (checkpoints)
function drawPasswords(){
  pxc('PASSWORDS',34,'#8affff');
  const rows=[], best=bestLevel();
  LEVELS.forEach((L,i)=>{ if(i>best||!L.password) return; rows.push([`LEVEL ${L.num}  ${L.name}`,L.password]);
    if(GAME.morePasswords) GAME.morePasswords(i,rows); });
  if(!rows.length) pxc('NONE YET. FINISH LEVEL 1 TO EARN ONE',90,'#8a94c8');
  const x0=34, x1=VW-34, y0=50;
  rows.forEach(([a,b],i)=>{ const y=y0+i*12; px(a,x0,y,'#ffffff'); px(b,x1-textW(b),y,'#ffc060'); });
  pxc(TOUCH?'TAP TO GO BACK':'ANY KEY TO GO BACK',y0+Math.max(rows.length,3)*12+12,'#8a94c8');
}

