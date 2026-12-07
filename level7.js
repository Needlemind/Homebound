// ── Level 7, the belly of the beast: corkscrewing down a column inside the Giant Sentinel ──
// The column is an ordinary flat level whose left and right edges join. His physics are the usual ones; every frame the
// level is drawn wrapped onto a cylinder around him, so he stays in the middle of the screen and the column turns.
// Everything runs to the giant's heartbeat: valves breathe open, pistons push out, and the beat quickens as he goes deeper.
// Rings of muscle catch long falls and squeeze him back up, and squeeze scrap out of him. The giant means well, but its
// body doesn't know him: antibodies circle the column and bile sprays on the beat. Every hit costs scrap, lost to the gut.
const TC=640, TR=TC/(2*Math.PI), TCORE=Math.round(TR-10);    // circumference; ledges reach radius ~102, the column's surface ~92
const L7 = LEVEL = newLevel(TC, 640, {x:0, y:0});
L7.tower=true; L7.spawn={x:335, y:98};
{
  // A spiral stair of solid steps round the column: walk on and they take you down; each step's face is a wall, so you can't
  // fall off. The danger is the giant's body: antibodies circling, bile spraying on the beat. Every hit costs scrap.
  const R=rng(727), route=[], wrap=x=>((x%TC)+TC)%TC;
  const Pl=(x,y,w,o)=>{ const q={x:wrap(x),y,w,h:8,t:'p',...(o||{})}; L7.plats.push(q); return q; };
  const S=(x,y,w,h,o)=>{ const q={x:wrap(x),y,w,h,t:'g',...(o||{})}; L7.solids.push(q); return q; };
  const O=(x,top)=>{ L7.orbs.push({x:wrap(x),y:top-11}); };
  L7.valves=[]; L7.pistons=[]; L7.cells=[]; L7.jets=[];
  let q=Pl(280,120,110,{kind:'lip',t:'g'}); route.push(q); O(330,120);
  S(266,-60,14,206,{kind:'bulkhead'});                                        // the top of the stair: a wall behind you
  let n=0;
  while(q.y<480){
    const a=q.y/520; n++;
    const d=Math.round(14+R()*7), w=Math.round(46+R()*12), x=q.x+q.w, y=q.y+d;
    q.h=Math.max(q.h,d+10);                                                   // the step above reaches down past this one: a wall at its back
    q=Pl(x,y,w,{t:'g',kind:'step'}); route.push(q);
    const jet=a>0.25&&n%5===3;
    if(jet){ L7.jets.push({x:wrap(x+w*0.5),y,top:y-50}); O(x+4,y); }
    else O(x+w/2-3,y);
    if(a>0.15&&n%4===1) L7.cells.push({y:y-10,u:R()*TC,spd:(n%2?1:-1)*(0.5+a*0.4)});
  }
  q.h=Math.max(q.h,26); const b=Pl(q.x+q.w,q.y+16,210,{kind:'floor',t:'g',h:30}); route.push(b); S(b.x+b.w,b.y-64,14,94,{kind:'bulkhead'});       // the bottom: a wide landing and the great valve into the heart
  L7.exit={x:wrap(b.x+100),y:b.y}; L7.floor=b;
  L7.route=route;
  L7.rings=[]; for(let y=240;y<b.y;y+=100) L7.rings.push(y);               // rings of muscle: any fall longer than a jump goes through one
  const ti=Math.floor(route.length*0.45); L7.tease={x:wrap(route[ti].x), y:route[ti].y};   // where something scuttles past
  // the foreground: ribs and sinews close to the eye, out of focus, and crabs creeping along them into position
  L7.fg=[]; const FR=rng(718);
  for(let y=-40;y<640*1.35+200;y+=150+Math.round(FR()*90)){
    const u=FR()*TC, span=170+FR()*200, th=20+Math.round(FR()*16);
    L7.fg.push({k:'rib',y,u,span,th});
    if(FR()<0.5) L7.fg.push({k:'cord',y:y+th,u:u+FR()*span,len:60+FR()*120,w:8+Math.round(FR()*6)});
    if(FR()<0.45) L7.fg.push({k:'crab',y,u,span,p:FR()*0.3,goal:0.35+FR()*0.4,dir:FR()<0.5?1:-1});
  }
}
LEVEL = L1;

// ── Art ──
const T_TW=320, T_TH=256;                       // the column's surface texture: repeats twice around, and every 256px down
function buildTowerTex(){
  const sections=[], N1=noise2(71,T_TW), N2=noise2(72,T_TW);
  const BR=['#2a1a10','#3e2814','#5a3a1a','#7a5426','#9a7438','#c09048'];
  const FL=['#2a0c14','#40121e','#5a1a28','#782434','#963444'];          // the living tissue under the plates
  const BONE=['#4a4038','#6a5e50','#8a7e6a','#b0a48a','#d4c8aa'];
  for(let s=0;s<2;s++){
    const p=new Pix(T_TW,T_TH), vein=new Uint8Array(T_TW*T_TH);
    for(let y=0;y<T_TH;y++) for(let x=0;x<T_TW;x++){
      const n=N1(x/10,y/12)*0.6+N2(x/4,y/5)*0.4;
      let col;
      if(s===0){                                   // the throat: brass plates riveted over cartilage
        const px=x%40, py=y%32, seam=px<2||py<2, open=N1(x/40+3,y/32)<0.32&&!seam;
        col=open?ramp(FL,0.3+n*0.6,x,y):seam?BR[0]:ramp(BR,0.25+n*0.55-(py>26?0.15:0),x,y);
        if(!open&&px===6&&py===6||!open&&px===34&&py===6) col=BR[5];
        if(open&&(y%6===0)) col=FL[0];                                      // cartilage rings
      } else {                                     // the spine: bone and brass, wet with veins
        const vt=y%64, vert=vt<44, gapv=vt>=44&&vt<50;
        col=vert?ramp(BONE,0.2+n*0.6-(vt<3||vt>40?0.25:0),x,y):gapv?ramp(FL,0.2+n*0.4,x,y):ramp(BR,0.2+n*0.5,x,y);
        if(vert&&Math.abs((x%80)-40)<2) col=BONE[0];
      }
      p.set(x,y,col);
      // veins: thin branching lines that light up on every heartbeat
      const vv=Math.abs(Math.sin(x*0.09+Math.sin(y*0.05)*2.2+s)*12-6+N1(x/7,y/7)*3);
      if(vv<0.55&&N2(x/30,y/30)>0.35) vein[y*T_TW+x]=1;
    }
    p.done(); const raw=new Uint32Array(p.d);
    // four shades, dark to light, so the column looks round
    const shades=[0.22,0.36,0.52,0.7,0.88,1.06].map(k=>raw.map(c=>{ const r=Math.min(255,Math.round((c&255)*k)),g=Math.min(255,Math.round(((c>>8)&255)*k)),b=Math.min(255,Math.round(((c>>16)&255)*k)); return (255<<24)|(b<<16)|(g<<8)|r; }));
    sections.push({shades,vein});
  }
  const veinCol=[]; for(let sh=0;sh<6;sh++){ veinCol.push([]); for(let pu=0;pu<6;pu++){ const k=[0.22,0.36,0.52,0.7,0.88,1.06][sh], r=Math.round((110+pu*28)*k), g=Math.round((20+pu*12)*k), b=Math.round((30+pu*10)*k);
    veinCol[sh].push((255<<24)|(b<<16)|(g<<8)|r); } }
  const W=TCORE*2+1, cv=document.createElement('canvas'); cv.width=W; cv.height=VH;
  const g=cv.getContext('2d'), img=g.createImageData(W,VH);
  return {sections,veinCol,cv,g,img,out:new Uint32Array(img.data.buffer),W};
}
function buildTowerBackground(){
  // the giant's insides, far off behind the column: ribs, pipes and cables in a warm, dark cavity
  const W=320, H=400, p=new Pix(W,H), N=noise2(74,W);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    let c=ramp(['#0a0406','#120609','#1a0a0c','#220c10'],0.4+N(x/30,y/40)*0.5,x,y);
    const rib=Math.abs(((y+Math.sin(x/W*Math.PI*2)*18)%100)-50)<5;          // ribs curving round the cavity
    if(rib) c=ramp(['#2a1812','#3a2418','#4a3020'],0.5+N(x/8,y/8)*0.4,x,y);
    if((x%53<3)&&!rib) c=x%53===1?'#3a2a1a':'#24160e';                     // pipes running down
    if(((x+7)%97<1)) c='#140808';                                          // cables
    p.wset(x,y,c); }
  return {img:p.done()};
}

// ── Runtime ──
function makeTower(L){
  for(const q of L.pistons) q.out=0;
  const stat=[...L.solids,...L.plats], copies=[];
  for(const q of stat){ if(q.x<130) copies.push({...q,x:q.x+TC,copy:true}); if(q.x+q.w>TC-130) copies.push({...q,x:q.x-TC,copy:true}); }
  const chase=L.chase?makeChase(L):{};
  return { ...chase, stat:stat.concat(copies), bt:0, beatLen:64, pulse:0, beats:0, transit:null, caught:null, safe:{x:L.spawn.x,y:L.spawn.y},
    hints:{}, tease:{t:-1}, view:L.spawn.x+5, fg:L.fg.map(f=>({...f})), cells:L.cells.map(c=>({...c,wob:0})), falling:[] };
}
const tHint=(T,k,msg,d)=>{ if(!T.hints[k]){ T.hints[k]=true; showToast(msg,d||180); } };
const tPhase=T=>T.bt/T.beatLen;
const jetFiring=T=>tPhase(T)<0.22, jetWarn=T=>tPhase(T)>0.72;
function towerHurt(T,fromU,n){
  const away=Math.sign(uDist(P.x+5,fromU))||-P.dir;
  P.push=16; P.pushV=away*2.4; P.vy=-4; P.grnd=false; P.inv=100;
  SND.sfx('pinch'); burst(P.x+5,P.y+8,'#ffffff',6); loseScrap(T,n);
}
// scrap knocked out of him tumbles away down the column, and it's gone
function loseScrap(T,n){
  const held=orbs.filter(o=>o.got); let k=0;
  for(;k<n&&held.length;k++){ const o=held.splice(Math.floor(Math.random()*held.length),1)[0]; o.got=false; o.gift=false;
    if(orbs.filter(q=>!q.lost).length>CUR.need){ o.lost=true; T.falling.push({u:P.x+5,y:P.y+8,vx:(Math.random()-0.5)*2.5,vy:-2.5-Math.random()*2,type:o.type,t:0}); }
    else Object.assign(o,{x:((T.safe.x+2)%TC+TC)%TC,y:T.safe.y+P.h-11,cool:50});   // never so much that the way out closes: this one lands back where he was safe
  }
  if(k){ SND.sfx('drop',0.7); tHint(T,'lost','YOUR SCRAP FALLS INTO THE GUT. IT IS GONE',200); }
  if(unlocked&&orbs.filter(o=>o.got).length<CUR.need) unlocked=false;
}
function updateFalling(T){
  for(const f of T.falling){ f.t++; f.vy=Math.min(f.vy+0.3,7); f.y+=f.vy; f.u+=f.vx; }
  T.falling=T.falling.filter(f=>f.t<110);
}
const valveOpen=(T,v)=>{ const ph=tPhase(T); return ph<0.42?Math.min(1,ph/0.1,(0.42-ph)/0.1):0; };
function towerColliders(T){
  const dyn=[];
  for(const q of LEVEL.pistons){ if(q.out<0.7) continue;
    if([q.x-TC,q.x,q.x+TC].some(x=>ov(P.x,P.y,P.w,P.h,x,q.y,q.w,q.h))){    // never push out into the spaceman
      if(P.y+P.h-q.y<9&&P.vy>=0){ P.y=q.y-P.h; P.vy=0; } else continue; }
    dyn.push(q);
    if(q.x<130) dyn.push({...q,x:q.x+TC}); if(q.x+q.w>TC-130) dyn.push({...q,x:q.x-TC}); }
  LEVEL.colliders=T.stat.concat(dyn);
}
const uDist=(a,b)=>{ let d=((a-b)%TC+TC)%TC; if(d>TC/2) d-=TC; return d; };   // shortest way round from b to a
function towerHold(T){
  if(LEVEL.chase&&chaseHold(T)) return true;
  if(T.transit){ const X=T.transit; X.t++;
    T.view=X.from+(TC/2)*mtEase(Math.min(1,X.t/40));
    if(X.t===8) SND.sfx('swim',0.6);
    if(X.t>=48){ Object.assign(P,{x:X.exitX,y:X.y-P.h,vx:0,vy:0,apexY:X.y-P.h,chute:false}); T.safe={x:P.x,y:P.y}; T.transit=null; SND.sfx('splash',0.7); }
    camX=T.view-VW/2; camY+=(P.y-VH*0.55-camY)*0.08; return true; }
  if(T.caught){ const C=T.caught; C.t++; updateFalling(T); if(LEVEL.chase&&kingTick(T)) T.caught=null;
    if(C.t===1){ SND.sfx('rumble'); SND.sfx('stomp',0.6); loseScrap(T,2); }
    if(C.t===44){ Object.assign(P,{x:T.safe.x,y:T.safe.y,vx:0,vy:0,apexY:T.safe.y,chute:false,fold:0}); }
    if(C.t>=70) T.caught=null;
    camX=P.x+P.w/2-VW/2; camY+=(P.y-VH*0.55-camY)*(C.t>44?0.3:0.08); camY=Math.max(0,Math.min(CAM_MAXY,camY)); return true; }
  return false;
}
function updateTower(T){
  const L=LEVEL, feet0=T.feet0;
  // the heartbeat: the clock everything runs on, quickening with depth
  T.bt++; if(T.bt>=T.beatLen){ T.bt=0; T.beats++; T.pulse=1; T.beatLen=L.chase?Math.round(40-10*Math.max(0,Math.min(1,P.y/900))):Math.round(64-24*Math.max(0,Math.min(1,P.y/520))); SND.sfx('heart'); }
  if(T.bt===9&&!L.chase) SND.sfx('heart',1.2);
  T.pulse=Math.max(0,T.pulse-0.04);
  const ph=tPhase(T);
  for(const q of L.pistons){ const on=((ph+q.ph)%1)<0.55; q.out+=((on?1:0)-q.out)*0.3;
    if(q.out<0.7&&P.grnd&&Math.abs(P.y+P.h-q.y)<1&&uDist(P.x+5,q.x+q.w/2)<q.w/2+5){ P.grnd=false; } }   // it pulls back from under him
  // safe ground to come back to
  if(P.grnd&&!LEVEL.solids.some(b=>b.kind==='bulkhead'&&Math.abs(P.y+P.h-b.y)<1)) T.safe={x:P.x,y:P.y};   // never the top of a wall
  // the valves: step in while one breathes open and it draws him through the column
  for(const v of L.valves){ const d=uDist(P.x+5,v.x+v.w/2);
    if(Math.abs(d)<90&&Math.abs(P.y+P.h-v.y)<30) tHint(T,'valve','A VALVE. STEP IN WHILE IT BREATHES OPEN',220);
    if(P.grnd&&Math.abs(P.y+P.h-v.y)<1&&Math.abs(d)<6&&valveOpen(T,v)>0.6){ T.transit={t:0,from:T.view,to:v.to,exitX:v.exitX,y:v.y}; P.vx=0; return; } }
  // rings of muscle: a long fall through one is caught, and he's squeezed back up
  const feet=P.y+P.h;
  if(P.y>L.exit.y+60){ TL('reset','squeezed'); T.caught={t:0,ring:L.exit.y}; P.vx=0; P.vy=0; return; }          // missed the floor: the gut squeezes you back up
  if(L.chase&&P.chute&&P.y-P.apexY>230){                 // a float that's gone past a lap: the drive belt snatches you onto the stair below
    let best=null, bd=1e9; for(const win of [110,260]){ for(const q of L.route){ if(q.y<feet+2||q.y>feet+win) continue; const d=Math.abs(uDist(q.x+q.w/2,P.x+5)); if(d<bd){ bd=d; best=q; } } if(best) break; }
    if(best){ Object.assign(P,{x:best.x+best.w/2-5,y:best.y-P.h,vx:0,vy:0,apexY:best.y-P.h,chute:false,fold:10,foldX:best.x+best.w/2-5,foldY:best.y-P.h});
      SND.sfx('lever',0.8); SND.sfx('land'); tHint(T,'belt','THE BELT SNATCHES YOU ONTO THE STAIR',160); return; } }
  for(const r of L.rings) if((!P.chute||P.y-P.apexY>270)&&feet0<r&&feet>=r&&P.y-P.apexY>128){ TL('reset','squeezed'); T.caught={t:0,ring:r}; tHint(T,'ring','THE GIANT SQUEEZES YOU BACK UP. FALL LESS FAR',200); P.vx=0; P.vy=0; return; }
  // antibodies: they ride round the column, surging on every beat. Land on top and you bounce off; touch one any other way and it hurts
  for(const c of T.cells){ c.u=((c.u+c.spd*(1+T.pulse*1.2))%TC+TC)%TC; c.wob+=0.15;
    const dx=uDist(P.x+5,c.u), dy=P.y+P.h/2-c.y;
    if(Math.abs(dy)<60&&Math.abs(dx)<150) tHint(T,'cell',"ANTIBODIES! THE GIANT'S BODY DOESN'T KNOW YOU. JUMP THEM",220);
    if(Math.abs(dx)<9&&Math.abs(dy)<16){
      if(P.vy>0&&P.y+P.h<c.y+1){ P.vy=-6.5; P.grnd=false; P.apexY=P.y; SND.sfx('flick',0.7); c.wob=0; }
      else if(P.inv===0){ TL('hit','antibody'); towerHurt(T,c.u,3); } } }
  // bile: the nozzles swell, drip, then spray on the beat
  for(const j of L.jets){ const dx=uDist(P.x+5,j.x);
    if(Math.abs(dx)<120&&Math.abs(j.y-feet)<70) tHint(T,'bile','BILE SPRAYS ON THE BEAT. CROSS BETWEEN',200);
    if(jetFiring(T)&&Math.abs(dx)<8&&feet>j.top+8&&P.y<j.y&&P.inv===0){ TL('hit','bile'); towerHurt(T,j.x,3); } }
  if(T.bt===0&&L.jets.some(j=>Math.abs(j.y-feet)<160)) SND.sfx('splash',1.7);
  updateFalling(T); for(const o of orbs) if(o.cool>0) o.cool--;
  // at the bottom and still short? the giant gives back what its body took: the missing scrap, laid out past the great valve
  const F=L.floor, held=orbs.filter(o=>o.got).length;
  if(!L.chase&&P.grnd&&Math.abs(feet-F.y)<1&&uDist(P.x+5,F.x+F.w/2)>-F.w/2&&uDist(P.x+5,F.x+F.w/2)<F.w/2&&held<CUR.need){
    const spare=orbs.filter(o=>!o.got&&o.lost).concat(orbs.filter(o=>!o.got&&!o.lost));
    const placed=orbs.filter(o=>!o.got&&o.gift).length, want=CUR.need-held-placed;
    for(let i=0;i<want&&i<spare.length;i++){ const o=spare.find(o=>!o.gift); if(!o) break; const k=orbs.filter(o=>o.gift&&!o.got).length;
      Object.assign(o,{lost:false,gift:true,x:((L.exit.x+20+k*8)%TC+TC)%TC,y:F.y-11-(k>=10?14:0),cool:20+k*4});
      burst(o.x+3,o.y+5,'#ffc060',4); }
    if(want>0){ SND.sfx('orb',0.8); tHint(T,'gift','~THE GIANT GIVES BACK THE SCRAP ITS BODY TOOK',220); }
  }
  if(L.pistons.some(q=>Math.abs(q.y-feet)<200)) tHint(T,'piston','PISTONS PUSH OUT ON THE BEAT',200);
  // something scuttles past, round the far side of the column, carrying a glint of scrap
  if(T.tease.t<0&&Math.abs(P.y-L.tease.y)<120){ T.tease.t=0; SND.sfx('stomp',1.6); }
  if(T.tease.t>=0&&T.tease.t<120) T.tease.t++;
  if(L.chase) updateChase(T);
}

// ── Drawing ──
const tAng=u=>uDist(u,TOWER_VIEW())/TC*Math.PI*2;
let TOWER_VIEW=()=>0;
function drawTowerBackground(bg,cy){
  if(LEVEL.chase) return drawLegBackground(cy);
  const off=Math.floor(cy*0.3)%400, vx=Math.floor((T7?T7.view:0)*0.15)%320;
  for(let y=-off;y<VH;y+=400) for(let x=-vx;x<VW;x+=320) ctx.drawImage(bg.img,x,y);
  ctx.fillStyle='rgba(60,10,16,0.25)'; ctx.fillRect(0,0,VW,VH);
}
function drawTower(T){
  const tex=LEVEL.chase?(CUR.legTex||(CUR.legTex=buildLegTex())):CUR.tex, V=T.view, split=LEVEL.chase?470:300; TOWER_VIEW=()=>V;
  const {W,out,veinCol}=tex, cy=Math.round(camY), pu=Math.min(5,Math.round(T.pulse*5));
  // the column: each screen column looks up the texture at the angle it shows, shaded round
  for(let i=0;i<W;i++){
    const s=(i-TCORE)/TCORE, phi=Math.asin(Math.max(-1,Math.min(1,s))), c=Math.cos(phi);
    const u=V+phi/(Math.PI*2)*TC, tu=((Math.floor(u)%T_TW)+T_TW)%T_TW;
    const lt=Math.pow(c,1.5)*0.8+(-s*0.5+0.5)*0.4*c, sh=Math.max(0,Math.min(5,Math.floor(lt*6.2-0.4)));   // lit from the upper left
    for(let y=0;y<VH;y++){ const wy=cy+y;
      if(wy<0||wy>=LEVEL.h){ out[y*W+i]=0xff080406; continue; }
      const S=tex.sections[wy<split?0:1], ty=((wy%T_TH)+T_TH)%T_TH, k=ty*T_TW+tu;
      out[y*W+i]=S.vein[k]?veinCol[sh][pu]:S.shades[sh][k]; }
  }
  tex.g.putImageData(tex.img,0,0); ctx.drawImage(tex.cv,160-TCORE,0);
  ctx.fillStyle='#050203'; ctx.fillRect(160-TCORE-1,0,1,VH); ctx.fillRect(160+TCORE+1,0,1,VH);
  if(LEVEL.chase){ drawLegMachinery(T); for(const r of LEVEL.rings) drawLegBelt(T,r); drawQueenShadow(T); }
  // rings of muscle, flexing on the beat
  else for(const r of LEVEL.rings){ const y=r-cy; if(y<-10||y>VH+10) continue; const cs=T.caught&&T.caught.ring===r?Math.max(0,1-Math.abs(T.caught.t-20)/20):0;
    for(let i=-TCORE-3;i<=TCORE+3;i++){ const s=i/(TCORE+3), c=Math.sqrt(Math.max(0,1-s*s)), h=4+Math.round(T.pulse*2+cs*4);
      rect(160+i,y-h/2,1,h,c>0.85?'#b0485a':c>0.55?'#8a3044':c>0.25?'#601e2c':'#3a1018'); rect(160+i,y-h/2,1,1,c>0.6?'#e07888':'#8a3044'); } }
  // things on the column: valves, ledges, bulkheads, pistons, scrap
  for(const v of LEVEL.valves) drawValve(T,v.x+v.w/2,v.y,valveOpen(T,v));
  for(const v of LEVEL.valves) drawValve(T,v.exitX+9,v.y,0.15);              // where the valve lets you out
  for(const q of LEVEL.plats) drawTowerBlock(q,q.y,q.h,'ledge');
  for(const q of LEVEL.solids) drawTowerBlock(q,q.y,q.h,'bulkhead');
  for(const q of LEVEL.pistons) drawPiston(q);
  for(const o of orbs){ if(o.got||o.lost||(o.cool>0&&(o.cool>>1)&1)) continue; const a=tAng(o.x+3), c=Math.cos(a); if(c<0.35) continue;
    const sx=Math.round(160+TR*Math.sin(a)), sy=o.y-cy; if(sy<-12||sy>VH) continue;
    const f=Math.floor(frame/5+o.x*0.1)&7, bob=Math.round(Math.sin(frame*0.05+o.x*0.3)); ctx.drawImage(SCRAP[o.type][f],sx-5,sy-1+bob); }
  for(const j of LEVEL.jets) drawJet(T,j);
  for(const c of T.cells) drawCell(T,c);
  for(const f of T.falling){ const a=tAng(f.u), c=Math.cos(a); if(c<0.2) continue;
    const sx=Math.round(160+(TR+4)*Math.sin(a)), sy=Math.round(f.y-camY); ctx.globalAlpha=Math.min(1,(110-f.t)/30);
    ctx.drawImage(SCRAP[f.type][(f.t>>1)&7],sx-5,sy-5); ctx.globalAlpha=1; }
  if(LEVEL.chase){ drawHatch(T); drawChase(T); } else drawHeartValve(T);
  drawTease(T);
}
// a ledge, bulkhead or piston head: drawn column by column so it wraps round the curve and sticks out of the surface
function drawTowerBlock(q,y0,h,kind,depth){
  const cy=Math.round(camY), y=y0-cy; if(y>VH||y+h<-4) return;
  const d=depth===undefined?TR:depth;
  for(let u=q.x;u<q.x+q.w;u++){
    const a0=tAng(u), a1=tAng(u+1); if(Math.cos(a0)<0.02||Math.abs(a1-a0)>1) continue;
    const x0=160+d*Math.sin(a0), x1=160+d*Math.sin(a1), xa=Math.round(Math.min(x0,x1)), xb=Math.max(xa+1,Math.round(Math.max(x0,x1)));
    const c=Math.cos(a0), lit=c*0.8-Math.sin(a0)*0.2, edge=u===q.x||u===q.x+q.w-1;
    if(kind==='ledge'){
      ctx.fillStyle=edge?'#1a0e08':lit>0.75?'#e0b060':lit>0.5?'#b88a44':lit>0.25?'#80602e':'#4a3218'; ctx.fillRect(xa,y,xb-xa,3);        // top face, catching the light
      ctx.fillStyle=edge?'#1a0e08':lit>0.75?'#8a6430':lit>0.5?'#6a4a22':lit>0.25?'#4a3218':'#2a1a0c'; ctx.fillRect(xa,y+3,xb-xa,h-3);   // front face, in shade
      ctx.fillStyle=edge?'#1a0e08':lit>0.6?'#fff0a8':'#c09848'; ctx.fillRect(xa,y,xb-xa,1);
      if(((u-q.x)%12)===6&&!edge){ ctx.fillStyle='#d8b060'; ctx.fillRect(xa,y+5,1,1); }                                              // rivets
      ctx.fillStyle='#120804'; ctx.fillRect(xa,y+h,xb-xa,1);
      ctx.fillStyle='rgba(10,2,4,0.55)'; ctx.fillRect(xa,y+h+1,xb-xa,4);                                   // its shadow on the column
    } else {
      ctx.fillStyle=edge?'#120806':lit>0.6?'#6a5038':lit>0.3?'#4a3424':'#2a1c12'; ctx.fillRect(xa,y,xb-xa,h);
      if(((u-q.x)%7)===3){ ctx.fillStyle='#8a6a40'; ctx.fillRect(xa,y+((u*13)%h),1,1); }
    }
  }
  if(kind==='bulkhead'){ for(let yy=6;yy<h;yy+=12) drawTowerBlock({x:q.x,w:q.w},y0+yy,2,'ledge',TR+1); }
}
function drawPiston(q){
  const d=TCORE+q.out*(TR-TCORE+2);
  drawTowerBlock(q,q.y,q.h,'ledge',d);
  if(q.out>0.1){ const a=tAng(q.x+q.w/2); if(Math.cos(a)>0.2){ const sx=Math.round(160+TCORE*Math.sin(a)), sy=q.y-Math.round(camY)+q.h;
    ctx.fillStyle='#5a5a62'; ctx.fillRect(sx-3,sy,6,Math.round(6*q.out)); ctx.fillStyle='#9a9aa8'; ctx.fillRect(sx-3,sy,1,Math.round(6*q.out)); } }
  if(q.out<0.7){ const a=tAng(q.x+q.w/2); if(Math.cos(a)>0.3){ const sx=Math.round(160+TCORE*Math.sin(a)), sy=q.y-Math.round(camY);
    ctx.fillStyle='rgba(255,140,90,0.5)'; ctx.fillRect(sx-12,sy+3,24,1); } }                    // the slot it comes out of
}
// an antibody: a pale, wobbling cell with a dark nucleus, riding round the column just off its surface
function drawCell(T,c){
  const a=tAng(c.u), co=Math.cos(a); if(co<0.08) return;
  const sx=160+(TR+3)*Math.sin(a), sy=c.y-Math.round(camY); if(sy<-12||sy>VH+12) return;
  const R=6, rx=R*Math.max(0.45,co);
  ctx.globalAlpha=Math.min(1,co*3);
  for(let y=-R-1;y<=R+1;y++) for(let x=-Math.ceil(rx)-1;x<=Math.ceil(rx)+1;x++){
    const th=Math.atan2(y,x), rr=R+Math.sin(th*3+c.wob)*0.9+T.pulse, e=Math.hypot(x/(rx/R),y)/rr; if(e>1) continue;
    const nx=x-Math.sign(c.spd)*1.5, nuc=Math.hypot(nx,y+1)<2.4;
    rect(Math.round(sx+x),sy+y,1,1,nuc?'#6a3a8a':e>0.82?'#8aa8b8':(x<0&&y<0&&e<0.6)?'#ffffff':'#d8eef0'); }
  ctx.globalAlpha=1;
}
// a bile nozzle in the column wall: it swells and drips before the beat, then sprays down over the ledge
function drawJet(T,j){
  const a=tAng(j.x), co=Math.cos(a); if(co<0.15) return;
  const sx=Math.round(160+TCORE*Math.sin(a)), top=j.top-Math.round(camY), bot=j.y-Math.round(camY); if(bot<-10||top>VH+10) return;
  const sw=jetWarn(T)?1+Math.round((tPhase(T)-0.72)*6):0, w=Math.max(2,Math.round(5*co));
  rect(sx-w-1-sw,top-3,2*w+3+2*sw,6,'#3a2a12'); rect(sx-w-sw,top-2,2*w+1+2*sw,4,sw?'#8ab040':'#6a5a28'); rect(sx-1,top+2,3,2,'#141006');
  if(jetFiring(T)){ const k=1-tPhase(T)/0.22;
    for(let y=top+3;y<bot;y++){ const ww=1+Math.round((y-top)/(bot-top)*w*1.6*k+Math.sin(y*0.7+frame*0.8));
      rect(sx-ww,y,2*ww+1,1,(y+frame)%5<2?'#d8f070':'#8ac030'); rect(sx-ww,y,1,1,'#4a7018'); }
    for(let i=0;i<4;i++){ rect(sx-8+((frame*3+i*7)%17),bot-1-((frame+i*3)%4),2,2,'#b8e050'); } }
  else if(jetWarn(T)&&((frame>>2)&1)){ const dy=Math.round((tPhase(T)-0.72)*120)%(bot-top); rect(sx,top+3+dy,1,2,'#a8d048'); }
}
// a valve: an iris of muscle set in the column, breathing open on the beat
function drawValve(T,u,y0,open){
  const a=tAng(u), c=Math.cos(a); if(c<0.15) return;
  const sx=160+TCORE*Math.sin(a), sy=y0-Math.round(camY)-12; if(sy<-20||sy>VH+20) return;
  const R=11, rx=R*c;
  for(let y=-R;y<=R;y++) for(let x=-Math.ceil(rx);x<=Math.ceil(rx);x++){ const e=Math.hypot(x/Math.max(1,rx),y/R); if(e>1) continue;
    const hole=e<open*0.75, petal=Math.floor((Math.atan2(y,x)+Math.PI)/(Math.PI/4));
    rect(sx+x,sy+y,1,1,hole?'#050102':e>0.88?'#2a0a10':(petal&1)?'#8a2c3c':'#a83a4c'); }
  if(open>0.5){ ctx.fillStyle='rgba(255,120,140,0.18)'; ctx.fillRect(Math.round(sx-rx-2),sy-R-2,Math.round(rx*2+4),R*2+4); }
}
function drawHeartValve(T){
  const ex=LEVEL.exit, a=tAng(ex.x), c=Math.cos(a); if(c<0.1) return;
  const sx=160+TCORE*Math.sin(a), sy=ex.y-Math.round(camY)-20; if(sy<-40||sy>VH+40) return;
  const R=18, rx=R*c, glow=0.5+0.5*T.pulse;
  for(let y=-R;y<=R;y++) for(let x=-Math.ceil(rx);x<=Math.ceil(rx);x++){ const e=Math.hypot(x/Math.max(1,rx),y/R); if(e>1) continue;
    rect(sx+x,sy+y,1,1,e>0.9?'#0a0806':e>0.78?'#d8b060':e<0.3*glow+0.1?'#ffd0c0':(Math.floor((Math.atan2(y,x)+Math.PI)/(Math.PI/3))&1)?'#b02c40':'#d0405a'); }
}
// the first sign of him: a big crab, a glint of stolen scrap in one claw, hurrying away round the column
function drawTease(T){
  const t=T.tease.t; if(t<0||t>=120) return;
  const u=LEVEL.tease.x+40+t*2.2, a=tAng(u), c=Math.cos(a); if(c<0.05) return;
  const sx=Math.round(160+TR*Math.sin(a)), sy=LEVEL.tease.y-Math.round(camY);
  ctx.globalAlpha=Math.min(1,c*2);
  for(let k=0;k<4;k++){ const lx=sx-8+k*5, ly=sy-2+((t>>1)+k)%2; rect(lx,ly-3,1,4,'#2a0a08'); }
  for(let y=-8;y<=0;y++){ const w=Math.round(Math.sqrt(1-((y+4)/5)**2)*10); rect(sx-w,sy-4+y,w*2,1,y<-6?'#c84a2a':'#8a2a1a'); }
  rect(sx+9,sy-12,5,4,'#a83a20'); rect(sx+13,sy-13,2,2,(frame>>2)&1?'#ffe08a':'#ffffff');      // the claw, and the glint in it
  rect(sx-3,sy-14,1,3,'#2a0a08'); rect(sx+2,sy-14,1,3,'#2a0a08');
  ctx.globalAlpha=1;
}
function drawTowerHUD(T){
  const d=Math.round(P.y*0.5);
  if(LEVEL.chase) drawChaseHUD(T); else px(`DEPTH ${d}M`,4,14,'#e8b0b8');
  const s=1+Math.round(T.pulse*2), hx=VW-22, hy=16;                         // the heart, beating in the corner
  rect(hx-2-s,hy-2,3+s,3+s,'#d0405a'); rect(hx+1,hy-2,3+s,3+s,'#d0405a'); rect(hx-1-s,hy,5+2*s,3,'#d0405a'); rect(hx,hy+3,1+s,1+s,'#d0405a');
}
function drawTowerEnd(t){
  ctx.fillStyle='#050102'; ctx.fillRect(0,0,VW,VH);
  const g=0.5+0.5*Math.sin(t*0.12); ctx.fillStyle=`rgba(208,64,90,${(0.25+g*0.25).toFixed(2)})`; ctx.beginPath(); ctx.arc(160,80,22+g*4,0,Math.PI*2); ctx.fill();
  pxc('THE HEART OF THE GIANT',120,'#ffd0c0');
}

// ── Foreground: close to the eye and out of focus, moving faster than the column so it reads as near ──
const FG_R=270, FG_K=1.35;
function fgAng(u){ return uDist(u,TOWER_VIEW())/TC*Math.PI*2; }
function softBand(x,y,h,core,a){            // a dark vertical strip with blurred ends: out of focus, close to the eye
  ctx.fillStyle=`rgba(4,1,2,${(0.2*a).toFixed(2)})`; ctx.fillRect(x,y-6,1,3); ctx.fillRect(x,y+h+3,1,3);
  ctx.fillStyle=`rgba(4,1,2,${(0.5*a).toFixed(2)})`; ctx.fillRect(x,y-3,1,3); ctx.fillRect(x,y+h,1,3);
  ctx.fillStyle=core; ctx.globalAlpha=a; ctx.fillRect(x,y,1,h); ctx.globalAlpha=1;
}
function drawTowerFG(T){
  const cy=camY*FG_K;
  for(const f of T.fg){
    const sy0=f.y-cy; if(sy0<-160||sy0>VH+60) continue;
    if(f.k==='gear'){ drawFGGear(f,sy0); continue; }
    if(f.k==='rib'){
      for(let x=0;x<VW;x++){
        const s=(x-160)/FG_R; if(Math.abs(s)>=1) continue;
        const a=Math.asin(s), u=TOWER_VIEW()+a/(Math.PI*2)*TC, d=uDist(u,f.u);
        if(d<0||d>f.span) continue;
        const e=Math.min(d,f.span-d), taper=Math.min(1,e/30), h=Math.max(2,Math.round(f.th*(0.4+0.6*taper)));
        const sy=Math.round(sy0-38*s*s+Math.sin(d*0.03)*3);
        softBand(x,sy,h,'#060203',Math.min(0.95,0.45+taper));
        ctx.fillStyle=`rgba(150,50,60,${(0.3*taper).toFixed(2)})`; ctx.fillRect(x,sy+2,1,2);              // the glow of the column catching its edge
        ctx.fillStyle=`rgba(60,16,22,${(0.5*taper).toFixed(2)})`; ctx.fillRect(x,sy+h-4,1,2);
      }
    } else if(f.k==='cord'){
      const a=fgAng(f.u); if(Math.cos(a)<0.2) continue;
      const sx=Math.round(160+FG_R*Math.sin(a)); if(sx<-10||sx>VW+10) continue;
      for(let i=0;i<f.len;i++){ const wob=Math.round(Math.sin(i*0.08+frame*0.03+f.u)*2);
        ctx.fillStyle='rgba(4,1,2,0.3)'; ctx.fillRect(sx+wob-3,sy0+i,f.w+6,1);
        ctx.fillStyle='rgba(6,2,3,0.92)'; ctx.fillRect(sx+wob,sy0+i,f.w,1);
        ctx.fillStyle='rgba(140,46,56,0.3)'; ctx.fillRect(sx+wob+1,sy0+i,1,1); }
    } else if(f.k==='crab'){
      // it creeps along its rib to where it means to wait, once he comes near, then watches him
      if(Math.abs(sy0-VH*0.5)<170) f.p+=(f.goal-f.p)*0.012;
      const d=f.span*f.p, u=f.u+d, a=fgAng(u); if(Math.cos(a)<0.2) continue;
      const s=Math.sin(a), sx=Math.round(160+FG_R*s), sy=Math.round(sy0-38*s*s+Math.sin(d*0.03)*3);
      const moving=Math.abs(f.goal-f.p)>0.01, step=moving?(frame>>2)&1:0;
      ctx.save(); ctx.translate(sx,sy); ctx.scale(1.7,1.7); ctx.translate(-sx,-sy);
      ctx.fillStyle='#050102';
      for(let k=0;k<4;k++){ const lx=sx-14+k*8; ctx.fillRect(lx,sy-4+((step+k)&1),2,5); ctx.fillRect(lx+(k<2?-2:2),sy-1,2,2); }
      for(let y=-12;y<=-3;y++){ const w=Math.round(Math.sqrt(Math.max(0,1-((y+7)/6)**2))*16); ctx.fillRect(sx-w,sy+y,w*2,1); }
      ctx.fillRect(sx-22,sy-16,8,6); ctx.fillRect(sx+14,sy-16,8,6); ctx.fillRect(sx-18,sy-11,3,4); ctx.fillRect(sx+15,sy-11,3,4);   // claws
      ctx.fillRect(sx-5,sy-17,2,5); ctx.fillRect(sx+3,sy-17,2,5);
      const glow=(frame+Math.round(f.u))%180<6?'#4a1a10':'#ff7a3a'; rect(sx-5,sy-18,2,2,glow); rect(sx+3,sy-18,2,2,glow); ctx.restore();
    }
  }
}
