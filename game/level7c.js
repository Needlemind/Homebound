// ── Level 7, the chase: the King Crab has the Hull Plate, and he's running for the feet. Down the giant's leg: the same turning
// column as the way in, but now there are gaps in the stair, crabs dropping off the ribs to block the way, and bile on the beat.
// The danger isn't scrap any more, it's losing him: fall too far behind and he's gone, and the chase starts again.
const L7C = (()=>{
  const L=newLevel(TC, 1000, {x:0,y:0}); L.tower=true; L.chase=true; L.spawn={x:335,y:98};
  const R=rng(737), route=[], wrap=x=>((x%TC)+TC)%TC;
  const Pl=(x,y,w,o)=>{ const q={x:wrap(x),y,w,h:8,t:'p',...(o||{})}; L.plats.push(q); return q; };
  const S=(x,y,w,h,o)=>{ const q={x:wrap(x),y,w,h,t:'g',...(o||{})}; L.solids.push(q); return q; };
  L.valves=[]; L.pistons=[]; L.cells=[]; L.jets=[]; L.crabs=[];
  let q=Pl(280,120,110,{kind:'lip',t:'g'}); route.push(q);
  S(266,-60,14,206,{kind:'bulkhead'});                                        // the top of the leg: a wall behind you
  let n=0, since=0; const gapsU=[];
  while(q.y<840){
    n++; since++;
    const gx=q.x+q.w+16, gapStep=n>3&&since>=3&&q.y<620&&!gapsU.some(u=>Math.abs(uDist(gx,u))<40);   // never a gap straight over another: a fall always has a stair to land on
    if(gapStep){ since=0; gapsU.push(gx); }                                     // (none on the last lap, over the foot)                                               // a missing step: jump it, or fall a lap and lose him
    const d=gapStep?Math.round(8+R()*8):Math.round(14+R()*7), w=Math.round(42+R()*12), gap=gapStep?Math.round(30+R()*4+q.y/900*4):0;
    q.h=Math.max(q.h,gapStep?26:d+10);
    const x=q.x+q.w+gap, y=q.y+d;
    q=Pl(x,y,w,{t:'g',kind:'step'}); route.push(q);
    if(n>3&&n%4===2) L.crabs.push({step:route.length-1});
    else if(n>5&&n%5===4) L.jets.push({x:wrap(x+w*0.5),y,top:y-50});
  }
  q.h=Math.max(q.h,26); const b=Pl(q.x+q.w,q.y+16,170,{kind:'floor',t:'g',h:30}); route.push(b); S(b.x+b.w,b.y-64,14,94,{kind:'bulkhead'});
  L.exit={x:wrap(b.x+120),y:b.y}; L.floor=b; L.route=route;
  L.rings=[]; for(let y=240;y<b.y;y+=100) L.rings.push(y);
  L.tease={x:0,y:-9999};
  // the machinery of the leg: cogs that mesh, chains on sprockets, rams that pump, cranks that drive sliders, and the knee
  L.mach=[]; const MR=rng(739);
  for(let y=40;y<960;y+=50+Math.round(MR()*20)){
    if(Math.abs(y-470)<50) continue;
    const u0=MR()*TC;
    for(let k=0;k<3;k++){ const u=u0+k*TC/3+MR()*60, kind=MR();
      if(kind<0.42){ const r1=10+Math.round(MR()*12), w=(MR()<0.5?1:-1)*(0.6+MR()*0.6), pal=MR()<0.6?0:1;
        L.mach.push({k:'cog',u,y,r:r1,w,ph:MR()*6,pal});
        const r2=6+Math.round(MR()*10), al=MR()*Math.PI*2, d=r1+r2-1.5;
        L.mach.push({k:'cog',u:u+Math.cos(al)*d,y:y+Math.sin(al)*d,r:r2,w:-w*r1/r2,ph:MR()*6,pal:1-pal}); }
      else if(kind<0.6) L.mach.push({k:'chain',u,y,len:44+Math.round(MR()*40),w:MR()<0.5?1:-1});
      else if(kind<0.8) L.mach.push({k:'ram',u,y,len:40+Math.round(MR()*30),ph:MR()*6});
      else L.mach.push({k:'crank',u,y,ph:MR()*6,w:MR()<0.5?1:-1});
    }
  }
  for(const u of [40,40+TC/2]){ L.mach.push({k:'cog',u,y:470,r:44,w:0.25,ph:0,pal:0,big:true}); L.mach.push({k:'cog',u:u+60,y:452,r:18,w:-0.25*44/18,ph:0.3,pal:1}); }
  L.fg=[]; const FR=rng(738);
  for(let y=-40;y<1000*1.35+200;y+=150+Math.round(FR()*90)){
    const u=FR()*TC, span=170+FR()*200, th=20+Math.round(FR()*16);
    L.fg.push({k:'rib',y,u,span,th});
    if(FR()<0.5) L.fg.push({k:'cord',y:y+th,u:u+FR()*span,len:60+FR()*120,w:8+Math.round(FR()*6)});
    if(FR()<0.7) L.fg.push({k:'gear',y:y+60+FR()*60,u:FR()*TC,r:34+Math.round(FR()*30),w:(FR()<0.5?1:-1)*(0.3+FR()*0.4)});
  }
  return L;
})();

// ── Runtime ──
const KING_CHASE={near:30, pace:52, slowGap:150, escGap:185, escT:100};      // how far behind before he eases off; how far, for how long, before he's gone
// The King: mighty, and he knows it; a fool, and he doesn't. And whatever he says, he answers to the Queen.
const KING_BOAST=["BOW BEFORE THE KING!","BEHOLD MY MIGHT!","NONE CAN CATCH THE KING!"];
const KING_DAZED=["WHO TURNED OUT THE LIGHTS?","OOF... WHICH WAY IS DOWN?","IS IT NIGHT ALREADY?"];
function makeChase(L){
  return { king:{s:1.4, wait:100, fx:0, gone:false, ox:0, act:null, cool:380, flexes:0, say:null, eek:300, phase:'run', pt:0, dir:1},
    crabs:L.crabs.map(c=>{ const q=L.route[c.step]; return {...c,u:q.x+q.w/2-6,st:'perch',t:0,dir:c.step%2?1:-1}; }),
    escapeT:0, escaped:null, shake:0, mrot:0, queen:0, qeye:0, qflare:0 };
}
const kingSay=(K,text,d)=>{ K.say={text,t:0,d:d||90}; };
// where the King is: walking across a step, then hopping down to the next; on the floor, scuttling to the hatch
function kingPos(T){
  const r=LEVEL.route, K=T.king, last=r.length-1;
  if(K.s>=last){ const F=r[last]; return {u:F.x+4+K.fx, y:F.y, hop:false}; }
  const i=Math.floor(K.s), f=K.s-i, A=r[i], B=r[i+1], from=A.x+A.w-8;
  if(f<0.72) return {u:A.x+4+(A.w-12)*(f/0.72)+K.ox, y:A.y, hop:false};
  const h=(f-0.72)/0.28, to=from+uDist(B.x+4,from);
  return {u:from+(to-from)*h, y:A.y+(B.y-A.y)*h-Math.sin(h*Math.PI)*16, hop:true};
}
function chaseHold(T){
  if(!T.escaped) return false;
  const X=T.escaped; X.t++;
  if(X.t===1){ SND.sfx('drop',0.6); showToast("~HE'S GOT AWAY! AFTER HIM AGAIN",160); }
  camX=P.x+P.w/2-VW/2;
  if(X.t>=110) reset();
  return true;
}
// His big move. When he's well ahead and you can see him, he stops to show off: rears up, holds the prize high and slams the
// stair to prove how mighty he is. The slam knocks his crown down over his eyes, and he totters off the wrong way, back
// towards you, until he pushes it up, sees how close you are, and runs. Mighty, then foolish: and it buys you ground.
function kingFlex(T,K,kp){
  const A=K.act; A.t++;
  const i=Math.floor(K.s), St=LEVEL.route[i], minOx=St.x+2-(St.x+4+(St.w-12)*((K.s-i)/0.72));
  if(A.t===1){ K.dir=-1; kingSay(K,KING_BOAST[K.flexes%KING_BOAST.length],44); SND.sfx('lever',0.7); }
  if(A.t===46){ T.shake=14; SND.sfx('crash',0.75); SND.sfx('stomp',0.6); A.ring=0; }
  if(A.t===60){ kingSay(K,KING_DAZED[K.flexes%KING_DAZED.length],62); }
  if(A.t>=60&&A.t<118){ K.ox=Math.max(minOx,K.ox-0.32); if((A.t>>3)%3===0) K.dir=1; else K.dir=-1; }
  if(A.t===122){ K.dir=-1; kingSay(K,'EEK!',30); SND.sfx('pinch',1.6); }
  if(A.t>134){ K.dir=1; K.ox=Math.min(0,K.ox+1.6); }
  if(A.ring!==undefined) A.ring++;
  if(A.t>134&&K.ox>=0){ K.act=null; K.ox=0; K.cool=420; K.flexes++; }
}
// the King runs: quicker when you're on his tail, slower when you've dropped back, but drop back too far and he's gone.
// He keeps running while the giant squeezes you back up after a fall: that's what a fall costs you.
function kingTick(T){
  const L=LEVEL, K=T.king, r=L.route, last=r.length-1, feet=P.y+P.h, kp=kingPos(T), gap=kp.y-feet;
  if(K.say&&++K.say.t>K.say.d) K.say=null;
  if(K.cool>0) K.cool--; if(K.eek>0) K.eek--;
  if(K.wait>0){ K.wait--; K.dir=-1; if(K.wait===92) kingSay(K,'MINE! ALL MINE! CATCH ME IF YOU CAN!',88); if(K.wait===0) K.dir=1; }
  else if(K.act) kingFlex(T,K,kp);
  else if(K.phase==='run'){
    const sy=kp.y-camY, vis=Math.cos(tAng(kp.u))>0.3&&sy>30&&sy<VH-12, f=K.s-Math.floor(K.s);
    if(K.cool<=0&&K.s>=3&&K.s<last-3&&!kp.hop&&f<0.35&&gap>14&&vis){ K.act={t:0}; return !!T.escaped; }
    if(gap<KING_CHASE.near&&K.eek<=0&&!K.say){ kingSay(K,'EEK!',30); K.eek=420; }
    K.dir=1;
    if(gap<-6&&K.s<last-1){ let j=Math.ceil(K.s); while(j<last-1&&r[j].y<feet+30) j++; K.s=j+0.05; if(!K.say&&vis) kingSay(K,'HOW DID YOU GET DOWN HERE?!',70); }
    if(K.s<last) K.s=Math.min(last,K.s+(gap<KING_CHASE.near?1/24:gap>KING_CHASE.slowGap?1/90:1/KING_CHASE.pace));
    else K.phase='floor';
  }
  else if(K.phase==='floor'){                       // across the foot to the hatch: and there, in the dark below, is the Queen
    K.dir=1; K.fx+=1.6;
    if(r[last].x+4+K.fx>=L.exit.x-16){ K.phase='bow'; K.pt=0; kingSay(K,'MY QUEEN! I BRING YOU THE PRIZE!',150); }
  }
  else if(K.phase==='bow'){                         // he grovels, and holds it up to her, until you arrive to see
    K.pt++; K.dir=1;
    if(K.pt%200===199&&!K.say) kingSay(K,['MOST GRACIOUS MAJESTY...','YOUR HUMBLE SERVANT...'][(K.pt/200|0)%2],110);
    if(feet>r[last].y-24&&Math.abs(uDist(P.x+5,kp.u))<120){ K.phase='present'; K.pt=0; T.qflare=1; SND.sfx('rumble',0.5); SND.sfx('heart',0.45); SND.sfx('pinch',0.35);
      kingSay(K,'YES MY QUEEN! AT ONCE MY QUEEN!',80); }
  }
  else if(K.phase==='present'){
    K.pt++;
    if(K.pt===60) K.fx+=0;
    if(K.pt>=60){ K.fx=Math.min(K.fx+1.2,L.exit.x-(r[last].x+4)); }
    if(K.pt>=96&&!K.gone){ K.gone=true; K.say=null; SND.sfx('splash',0.7); SND.sfx('stomp',0.8); showToast("HE'S GONE DOWN TO HER. FOLLOW HIM!",220); }
  }
  if(K.phase==='run'&&!K.gone){
    if(gap>KING_CHASE.escGap*0.8) tHint(T,"far","DON'T LOSE HIM!",140);
    if(gap>KING_CHASE.escGap) T.escapeT++; else T.escapeT=Math.max(0,T.escapeT-2);
    if(T.escapeT>KING_CHASE.escT){ T.escaped={t:0}; return true; }
  } else T.escapeT=0;
  return !!T.escaped;
}
function updateChase(T){
  const L=LEVEL, K=T.king, r=L.route, last=r.length-1, feet=P.y+P.h;
  tHint(T,'start',"AFTER THE KING! DON'T LET HIM GET AWAY",220);
  if(T.shake>0) T.shake--;
  T.mrot+=0.02*(1+T.pulse*2.5);                                               // the leg's works turn, and surge on every beat
  { const F=r[last], q=Math.max(0,Math.min(1,(camY+VH-(F.y-200))/240)); T.queen+=(Math.max(q,K.phase!=='run'?1:0)-T.queen)*0.03; }
  T.qeye=Math.min(1,Math.max(0,T.qeye+(T.queen>0.55?0.02:-0.05))); if(T.qflare>0) T.qflare=Math.max(0,T.qflare-0.008);
  if(P.chute){ T.floated=true; tHint(T,'chute',"YOUR CHUTE! FLOAT DOWN TO THE STAIR BELOW",180); }
  else if(T.floated&&P.grnd){ T.floated=false;            // a fall is forgiven, not rewarded: he's had time to get well ahead again
    if(K.phase==='run'&&!K.act&&K.s<last-1){ let j=Math.ceil(K.s); while(j<last-1&&r[j].y<feet+80) j++; if(j>K.s) K.s=j+0.05; } }
  { const kp=kingPos(T), gap=kp.y-feet, d=K.phase==='run'?Math.max(0,Math.min(1,(gap-70)/(KING_CHASE.escGap-70)))+Math.min(0.4,T.escapeT/KING_CHASE.escT):0;
    SND.chaseMood(Math.min(1,d), Math.max(0,Math.min(1,(T.queen-0.3)/0.6))); }
  if(kingTick(T)) return;

  // his crabs: they sat on the ribs and watched you come down; now they drop onto the stair in front of you
  for(const c of T.crabs){ const q=r[c.step];
    if(c.st==='perch'&&feet>q.y-260){ c.st='drop'; c.t=0; }
    else if(c.st==='drop'){ if(++c.t>=24){ c.st='walk'; SND.sfx('stomp',1.5); tHint(T,'crab','HIS CRABS! JUMP ON THEM',180); } }
    else if(c.st==='walk'){ c.u+=c.dir*0.55; if(uDist(c.u,q.x+2)<0){ c.u=q.x+2; c.dir=1; } if(uDist(c.u,q.x+q.w-14)>0){ c.u=q.x+q.w-14; c.dir=-1; }
      const dx=uDist(P.x+5,c.u+6);
      if(Math.abs(dx)<10&&feet>q.y-9&&P.y<q.y){
        if(P.vy>0&&feet<q.y-3){ c.st='flat'; c.t=0; P.vy=-5.5; P.grnd=false; P.apexY=P.y; SND.sfx('flick',0.8); burst(P.x+5,feet,'#e86a40',6); }
        else if(P.inv===0){ TL('hit','crab'); P.push=14; P.pushV=(Math.sign(dx)||-1)*2.6; P.vy=-3.5; P.grnd=false; P.inv=50; SND.sfx('pinch'); burst(P.x+5,P.y+8,'#ffffff',5); } } }
    else if(c.st==='flat'){ if(++c.t>40) c.st='gone'; }
  }
  // through the hatch after him
  const F=r[last];
  if(K.gone&&P.grnd&&Math.abs(feet-F.y)<1&&Math.abs(uDist(P.x+5,L.exit.x))<10){ score+=1000; enterFoot(); }
}
function enterChase(){
  LEVEL=L7C; WW=LEVEL.w; WH=LEVEL.h; CAM_MAXY=WH-VH; SPAWN=LEVEL.spawn;
  H7=null; T7=makeTower(LEVEL); orbs=[];
  Object.assign(P,{x:SPAWN.x,y:SPAWN.y,vx:0,vy:0,grnd:false,apexY:SPAWN.y,push:0,inv:0,chute:false});
  camX=SPAWN.x-VW/2; camY=SPAWN.y-VH*0.55; SND.sfx('splash',0.6); SND.setSong('chase'); SND.chaseMood(0,0);
  stageCheckpoint('chase');
}

// ── Drawing ──
// the King Crab: a great red crab in a little gold crown, eyes on stalks, one claw always up to show off what he's taken.
// o: lift (rearing up), raise (0..1, the prize held high), slam (claws down hard), crownDown (over his eyes), bow (grovelling)
function drawKingCrab(x,y,s,t,carry,dir,o){
  o=o||{}; const lift=Math.round(o.lift||0), bow=o.bow||0, by=Math.round(bow*4)-lift, rz=o.raise||0;
  ctx.save(); ctx.translate(Math.round(x),Math.round(y)); ctx.scale(dir*s,s);
  const R=(a,b,w,h,c)=>{ ctx.fillStyle=c; ctx.fillRect(a,b,w,h); };
  for(let k=0;k<3;k++){ const st=o.still?0:((t>>2)+k)&1, lh=6+lift-Math.round(bow*3);
    R(-13+k*4,-lh+st,2,lh,'#5a1a10'); R(-15+k*4,-1,2,1,'#5a1a10'); R(7+k*4-4,-lh+(1-st),2,lh,'#5a1a10'); R(9+k*4-4,-1,2,1,'#5a1a10'); }
  for(let yy=-14;yy<=-4;yy++){ const w=Math.round(Math.sqrt(Math.max(0,1-((yy+9)/6)**2))*15); R(-w,yy+by,w*2,1,yy<-11?'#e86a40':yy>-7?'#5a1a10':'#b03a22'); }
  R(-6,-12+by,4,1,'#ff9a6a');
  const ey=by+Math.round(bow*3);
  if(!o.crownDown){
    R(-4,-19+ey,1,5,'#5a1a10'); R(3,-19+ey,1,5,'#5a1a10'); R(-5,-21+ey,3,3,'#fff6d0'); R(2,-21+ey,3,3,'#fff6d0');
    const look=bow>0.5?1:0; R(-4,-20+ey+look,1,1,'#120404'); R(3,-20+ey+look,1,1,'#120404');
    if(o.wide){ R(-6,-22+ey,5,1,'#fff6d0'); R(1,-22+ey,5,1,'#fff6d0'); }
    const cy=ey-Math.round(o.crownHop||0);
    R(-5,-24+cy,10,2,'#ffd040'); R(-5,-27+cy,2,3,'#ffd040'); R(-1,-28+cy,2,4,'#ffd040'); R(3,-27+cy,2,3,'#ffd040'); R(-1,-26+cy,2,1,'#ff3a6a');   // the crown
  } else {                                                    // crown jammed down over his eyes: stalks bent under it
    R(-4,-17+by,1,3,'#5a1a10'); R(3,-17+by,1,3,'#5a1a10');
    R(-6,-21+by,12,4,'#ffd040'); R(-6,-22+by,2,1,'#ffd040'); R(-1,-23+by,2,2,'#ffd040'); R(4,-22+by,2,1,'#ffd040'); R(-1,-20+by,2,1,'#ff3a6a'); R(-6,-18+by,12,1,'#a07818');
  }
  if(o.slam){ R(-22,-6,6,5,'#b03a22'); R(-23,-7,4,3,'#e86a40'); }
  else if(rz>0.5&&carry){ R(-17,-22+by,3,10,'#5a1a10'); R(-20,-28+by-Math.round(rz*4),8,6,'#b03a22'); R(-21,-31+by-Math.round(rz*4),4,4,'#e86a40'); }  // both claws up
  else if(bow>0){ R(-24,-6+by,7,4,'#b03a22'); R(-25,-7+by,4,2,'#e86a40'); }                                                   // flat on the floor
  else { R(-21,-12+by,6,5,'#b03a22'); R(-22,-14+by,4,3,'#e86a40'); R(-17,-8+by,3,3,'#5a1a10'); }                              // the low claw
  const hy=carry?(o.slam?14:Math.round(rz*10)):0, hx=bow>0?6:0;
  if(carry&&o.slam){ R(15,-6,6,5,'#b03a22'); R(18,-7,4,3,'#e86a40'); }
  else if(carry){ R(14+hx,-22+by-hy,3,10+hy,'#5a1a10'); R(12+hx,-28+by-hy,8,6,'#b03a22'); R(11+hx,-31+by-hy,4,4,'#e86a40'); R(17+hx,-31+by-hy,3,3,'#e86a40'); }  // the high claw, holding it up
  else { R(15,-12+by,6,5,'#b03a22'); R(18,-14+by,4,3,'#e86a40'); }
  ctx.restore();
  if(carry){ const px_=x+dir*(16+hx)*s, py_=y+(o.slam?-8:(-30+by-hy))*s;
    ctx.save(); ctx.translate(Math.round(px_),Math.round(py_)); ctx.scale(0.6*s,0.6*s); drawPartPickup(3,0,0,false,0); ctx.restore();
    if((t>>3)%4===0){ ctx.fillStyle='#ffffff'; ctx.fillRect(Math.round(px_+dir*2*s),Math.round(py_-6*s),2,2); } }
}
// what the King says: a speech bubble over his head
function drawBubble(x,y,text,t){
  const w=textW(text)+6, h=11, bx=Math.max(2,Math.min(VW-w-2,Math.round(x-w/2))), by=Math.max(24,Math.round(y-h-4)), pop=t<4?1:0;
  ctx.fillStyle='#120608'; ctx.fillRect(bx-1,by-1+pop,w+2,h+2);
  ctx.fillStyle='#fff6d0'; ctx.fillRect(bx,by+pop,w,h);
  const tx=Math.max(bx+3,Math.min(bx+w-5,Math.round(x)));
  if(by+h<y){ ctx.fillStyle='#120608'; ctx.fillRect(tx-1,by+h+pop,4,2); ctx.fillStyle='#fff6d0'; ctx.fillRect(tx,by+h+pop,2,1); }
  px(text,bx+3,by+3+pop,'#5a1a10');
}
function drawChaseCrab(c,q){
  const a=tAng(c.u+6), co=Math.cos(a); if(co<0.12||c.st==='gone'||c.st==='perch') return;
  const sx=Math.round(160+TR*Math.sin(a)), off=c.st==='drop'?-Math.round(90*(1-c.t/24)**2):0, sy=q.y-Math.round(camY)+off;
  if(sy<-20||sy>VH+10) return;
  ctx.globalAlpha=Math.min(1,co*2.5);
  if(c.st==='flat'){ rect(sx-7,sy-2,14,2,'#8a2a1a'); rect(sx-5,sy-3,10,1,'#c84a2a'); }
  else { const st=(frame>>2)&1;
    for(let k=0;k<3;k++){ rect(sx-6+k*2,sy-3+((st+k)&1),1,3,'#4a140a'); rect(sx+2+k*2,sy-3+((st+k+1)&1),1,3,'#4a140a'); }
    for(let y=-8;y<=-3;y++){ const w=Math.round(Math.sqrt(Math.max(0,1-((y+5.5)/3.5)**2))*7); rect(sx-w,sy+y,w*2,1,y<-6?'#e86a40':'#b03a22'); }
    rect(sx-9,sy-8,3,3,'#c84a2a'); rect(sx+6,sy-8,3,3,'#c84a2a'); rect(sx-3,sy-11,1,3,'#4a140a'); rect(sx+2,sy-11,1,3,'#4a140a');
    rect(sx-4,sy-12,2,2,'#fff6d0'); rect(sx+2,sy-12,2,2,'#fff6d0'); }
  ctx.globalAlpha=1;
}
function kingPose(K){
  const A=K.act, o={};
  if(A){ const t=A.t;
    if(t<46){ o.lift=Math.min(3,t/6); o.raise=Math.min(1,Math.max(0,(t-14)/16)); o.still=true; if(t>30) o.lift+=((t>>1)&1); }
    else if(t<56){ o.slam=true; o.still=true; o.crownHop=t<52?(t-46)*2:0; if(t>=52) o.crownDown=true; }
    else if(t<122) o.crownDown=true;
    else if(t<134){ o.wide=true; o.crownHop=t<126?2:0; o.still=true; }
  }
  else if(K.phase==='bow'||(K.phase==='present'&&K.pt<60)){ const c=K.phase==='bow'?(Math.sin(K.pt*0.08)*0.5+0.5):1; o.bow=0.6+0.4*c; o.still=true; if(K.phase==='present') o.wide=true; }
  else if(K.eek>390) o.wide=true;
  return o;
}
function drawChase(T){
  for(const c of T.crabs) drawChaseCrab(c,LEVEL.route[c.step]);
  const K=T.king; if(K.gone) return;
  const kp=kingPos(T), a=tAng(kp.u), co=Math.cos(a), sy=kp.y-Math.round(camY), sx=160+TR*Math.sin(a);
  if(co>0.08&&sy>-30&&sy<VH+10){
    const dive=K.phase==='present'&&K.pt>=60, A=K.act;
    if(A&&A.ring!==undefined&&A.ring<18){ const rr=A.ring*2.2; ctx.globalAlpha=1-A.ring/18; rect(sx-rr-6,sy-1,(rr+6)*2,1,'#fff6d0'); rect(sx-rr-2,sy-3,4,2,'#c8a050'); rect(sx+rr-2,sy-3,4,2,'#c8a050'); ctx.globalAlpha=1; }
    ctx.save(); if(dive){ ctx.beginPath(); ctx.rect(0,0,VW,sy); ctx.clip(); }
    ctx.globalAlpha=Math.min(1,co*2.5); drawKingCrab(sx,sy+(dive?Math.max(0,K.pt-78)*1.6:0),0.9,frame,true,K.dir,kingPose(K)); ctx.globalAlpha=1;
    ctx.restore();
    if(A&&A.t>=52&&A.t<122) for(let k=0;k<3;k++){ const f=frame*0.15+k*2.1, x=Math.round(sx+Math.cos(f)*9), y=Math.round(sy-24+Math.sin(f)*2.5);   // seeing stars
      rect(x,y-1,1,3,'#fff6d0'); rect(x-1,y,3,1,'#fff6d0'); }
    if(K.say&&co>0.3) drawBubble(sx,sy-30,K.say.text,K.say.t);
  }
  else {                                                     // round the column or out of sight below: a marker on the edge of the screen
    const my=Math.max(30,Math.min(VH-14,sy)), b=(frame>>3)&1;
    rect(VW-14,my-3,8,2,'#ffd040'); rect(VW-14,my-6,2,3,'#ffd040'); rect(VW-11,my-7,2,4,'#ffd040'); rect(VW-8,my-6,2,3,'#ffd040');
    if(b){ rect(VW-5,my-4,2,1,'#ffd040'); rect(VW-4,my-3,1,1,'#ffd040'); }
  }
}

// ── The leg: not flesh but works. Armour plates over hydraulics in the thigh, a great geared knee, then a shin of struts and
// braided tendon cable. And over it all, the moving parts: cogs that mesh, chains that run, rams that pump, cranks that drive.
function buildLegTex(){
  const sections=[], N1=noise2(81,T_TW), N2=noise2(82,T_TW);
  const ST=['#101216','#1c2026','#2c323a','#424a54','#5e6872','#8a949e','#b8c2ca'];
  const BR=['#2a1a0c','#4a3016','#6e4a20','#97702e','#c49a48','#e8c470'];
  const DK=['#060506','#0e0a0a','#181010','#22160f'];
  for(let s=0;s<2;s++){
    const p=new Pix(T_TW,T_TH), vein=new Uint8Array(T_TW*T_TH);
    for(let y=0;y<T_TH;y++) for(let x=0;x<T_TW;x++){
      const n=N1(x/9,y/11)*0.6+N2(x/3,y/4)*0.4; let col, glow=false;
      if(s===0){                                   // the thigh: armour plates, staggered like brickwork, over hydraulic tubes
        const band=Math.floor(y/48), py=y%48, px=(x+(band&1)*32)%64, tube=x%80;
        if(tube>=34&&tube<46){ const c=1-Math.abs(tube-39.5)/6; col=ramp(BR,0.15+c*0.75+n*0.1,x,y); if(py<4) col=ST[1]; if(py===1) col=ST[4]; glow=tube===39&&py>5; }
        else if(px<2||py<2) col=DK[1];
        else { col=ramp(ST,0.3+n*0.45-(py>43?0.25:0)+(py<5?0.2:0),x,y);
          if((px===5||px===59)&&(py===5||py===42)) col=ST[6];
          if(band%3===1&&px>16&&px<48&&py>14&&py<34&&(py%5)<2) col=DK[0]; }       // vents
      } else {                                     // the shin: steel spars and brass cross-struts, a tendon cable down each bay
        const cx=x%64, cy=y%64, spar=cx<6, d1=Math.abs(cx-cy), d2=Math.abs(cx-(63-cy)), cable=cx>=27&&cx<37;
        col=ramp(DK,0.2+n*0.7,x,y);
        if(d1<3||d2<3) col=ramp(BR,0.25+n*0.5+(d1<1||d2<1?0.2:0),x,y);
        if(cable){ const c=1-Math.abs(cx-31.5)/5, br=((x+y)>>1)%3===0; col=ramp(ST,0.15+c*0.6+(br?0.15:0)+n*0.1,x,y); glow=cx===31&&(y%8)<5; }
        if(spar) col=ramp(ST,0.25+(cx<2?0.35:cx>4?-0.1:0.15)+n*0.2,x,y);
        if(spar&&cy%16===8) col=ST[6];
      }
      p.set(x,y,col);
      if(glow&&N2(x/20,y/20)>0.25) vein[y*T_TW+x]=1;
    }
    p.done(); const raw=new Uint32Array(p.d);
    const shades=[0.22,0.36,0.52,0.7,0.88,1.06].map(k=>raw.map(c=>{ const r=Math.min(255,Math.round((c&255)*k)),g=Math.min(255,Math.round(((c>>8)&255)*k)),b=Math.min(255,Math.round(((c>>16)&255)*k)); return (255<<24)|(b<<16)|(g<<8)|r; }));
    sections.push({shades,vein});
  }
  const veinCol=[]; for(let sh=0;sh<6;sh++){ veinCol.push([]); for(let pu=0;pu<6;pu++){ const k=[0.3,0.45,0.6,0.75,0.9,1.06][sh], r=Math.min(255,Math.round((150+pu*20)*k)), g=Math.round((70+pu*22)*k), b=Math.round((20+pu*8)*k);
    veinCol[sh].push((255<<24)|(b<<16)|(g<<8)|r); } }
  const W=TCORE*2+1, cv=document.createElement('canvas'); cv.width=W; cv.height=VH;
  const g=cv.getContext('2d'), img=g.createImageData(W,VH);
  return {sections,veinCol,cv,g,img,out:new Uint32Array(img.data.buffer),W};
}
const mkCanvas=()=>{ const c=document.createElement('canvas'); c.width=VW; c.height=VH; c.g=c.getContext('2d'); return c; };
let MCV=null;   // a 1x layer for the moving parts, so their edges come out as pixels like everything else
function mLayer(){ if(!MCV){ MCV=document.createElement('canvas'); MCV.width=VW; MCV.height=VH; MCV.g=MCV.getContext('2d'); } MCV.g.clearRect(0,0,VW,VH); return MCV.g; }
const M_PAL=[['#1a1008','#3a2412','#5e3e1a','#87622a','#b48a40','#e0bc66'],['#0e1014','#22262c','#3a4048','#5a626c','#86909a','#bcc6ce']];
const mLit=a=>{ const c=Math.cos(a), s=Math.sin(a); return Math.max(0,Math.min(0.999,Math.pow(Math.max(0,c),1.4)*0.75+(-s*0.5+0.5)*0.35*c)); };
const mx=(u,dx)=>{ const a=tAng(u+dx); return 160+TCORE*Math.sin(Math.max(-1.5,Math.min(1.5,a))); };
function mCog(g,m,rot,cy){
  const a=tAng(m.u), c=Math.cos(a); if(c<0.12) return; const y=m.y-cy; if(y<-m.r-4||y>VH+m.r+4) return;
  const pal=M_PAL[m.pal], L=mLit(a), li=Math.min(5,Math.floor(L*6)), n=Math.max(6,Math.round(m.r/2.2))*4, r=m.r, th=m.r<12?2:3;
  const path=(rad,teeth)=>{ g.beginPath(); for(let k=0;k<n;k++){ const f=rot+k/n*Math.PI*2, rr=teeth?((k%4)<2?rad:rad-th):rad; const X=mx(m.u,Math.cos(f)*rr), Y=y+Math.sin(f)*rr; k?g.lineTo(X,Y):g.moveTo(X,Y); } g.closePath(); };
  path(r+1,true); g.fillStyle=pal[0]; g.fill();
  path(r,true); g.fillStyle=pal[li]; g.fill();
  path(r*0.66,false); g.fillStyle=pal[Math.max(0,li-2)]; g.fill();
  if(r>=10){ g.strokeStyle=pal[li]; g.lineWidth=Math.max(2,Math.round(r/6)); const sp=m.big?6:r>18?5:4;
    for(let k=0;k<sp;k++){ const f=rot*1+k/sp*Math.PI*2; g.beginPath(); g.moveTo(mx(m.u,Math.cos(f)*r*0.2),y+Math.sin(f)*r*0.2); g.lineTo(mx(m.u,Math.cos(f)*r*0.66),y+Math.sin(f)*r*0.66); g.stroke(); } }
  path(r*0.24,false); g.fillStyle=pal[Math.min(5,li+1)]; g.fill();
  g.fillStyle=pal[0]; g.fillRect(Math.round(mx(m.u,0))-1,Math.round(y)-1,2,2);
}
function mChain(g,m,rot,cy){
  const a=tAng(m.u), c=Math.cos(a); if(c<0.12) return; const y1=m.y-cy, y2=y1+m.len; if(y2<-12||y1>VH+12) return;
  const pal=M_PAL[1], li=Math.min(5,Math.floor(mLit(a)*6));
  mCog(g,{u:m.u,y:m.y,r:7,pal:0},rot*m.w*2.4,cy); mCog(g,{u:m.u,y:m.y+m.len,r:7,pal:0},rot*m.w*2.4,cy);
  const off=((rot*m.w*2.4*7)%6+6)%6;
  for(const [dx,dir] of [[-7,1],[7,-1]]){ const X=Math.round(mx(m.u,dx));
    for(let yy=-6;yy<m.len+6;yy+=3){ const yo=y1+yy+(dir>0?off:-off)%6; if(yo<y1-1||yo>y2+1) continue; const k=Math.floor((yy+600)/3)&1;
      g.fillStyle=pal[k?li:Math.max(0,li-2)]; g.fillRect(X-1,Math.round(yo),k?3:2,2); } }
}
function mRam(g,m,cy,T){
  const a=tAng(m.u), c=Math.cos(a); if(c<0.12) return; const y=m.y-cy; if(y>VH+4||y+m.len<-4) return;
  const li=Math.min(5,Math.floor(mLit(a)*6)), B=M_PAL[0], S=M_PAL[1], hl=m.len*0.5, ext=Math.round(m.len*0.42*(0.5+0.5*Math.sin(T.mrot*3+m.ph)));
  const x0=mx(m.u,-5), x1=mx(m.u,5), r0=mx(m.u,-2), r1=mx(m.u,2);
  g.fillStyle=S[Math.max(0,li-1)]; g.fillRect(Math.round(r0),Math.round(y+hl),Math.max(1,Math.round(r1-r0)),ext+2);                     // the rod
  g.fillStyle=S[Math.min(5,li+1)]; g.fillRect(Math.round(r0),Math.round(y+hl),1,ext+2);
  g.fillStyle=B[li]; g.fillRect(Math.round(x0),Math.round(y),Math.max(2,Math.round(x1-x0)),Math.round(hl));                              // the cylinder
  g.fillStyle=B[Math.min(5,li+1)]; g.fillRect(Math.round(x0),Math.round(y),1,Math.round(hl)); g.fillStyle=B[0]; g.fillRect(Math.round(x0),Math.round(y+hl-2),Math.max(2,Math.round(x1-x0)),2);
  g.fillStyle=S[li]; g.fillRect(Math.round(mx(m.u,-4)),Math.round(y+hl+ext+2),Math.max(2,Math.round(mx(m.u,4)-mx(m.u,-4))),3);           // the foot
}
function mCrank(g,m,rot,cy){
  const a=tAng(m.u), c=Math.cos(a); if(c<0.12) return; const y=m.y-cy; if(y<-20||y>VH+60) return;
  const li=Math.min(5,Math.floor(mLit(a)*6)), S=M_PAL[1], B=M_PAL[0], f=rot*m.w*1.6+m.ph, px=Math.cos(f)*10, py=Math.sin(f)*10, sl=py+Math.sqrt(46*46-px*px);
  g.fillStyle=S[Math.max(0,li-2)]; g.fillRect(Math.round(mx(m.u,-1)),Math.round(y+30),2,34);                                             // the guide rail
  mCog(g,{u:m.u,y:m.y,r:14,pal:0,ph:0},f,cy);
  g.strokeStyle=S[li]; g.lineWidth=3; g.beginPath(); g.moveTo(mx(m.u,px),y+py); g.lineTo(mx(m.u,0),y+sl); g.stroke();                    // the connecting rod
  g.fillStyle=B[Math.min(5,li+1)]; g.fillRect(Math.round(mx(m.u,px))-1,Math.round(y+py)-1,3,3);
  g.fillStyle=B[li]; g.fillRect(Math.round(mx(m.u,-5)),Math.round(y+sl-3),Math.max(3,Math.round(mx(m.u,5)-mx(m.u,-5))),7);                // the slider
  g.fillStyle=B[0]; g.fillRect(Math.round(mx(m.u,-5)),Math.round(y+sl+3),Math.max(3,Math.round(mx(m.u,5)-mx(m.u,-5))),1);
}
function drawLegMachinery(T){
  const g=mLayer(), cy=Math.round(camY), rot=T.mrot;
  for(const m of LEVEL.mach){
    if(m.k==='cog') mCog(g,m,rot*m.w+m.ph,cy); else if(m.k==='chain') mChain(g,m,rot,cy); else if(m.k==='ram') mRam(g,m,cy,T); else mCrank(g,m,rot,cy);
  }
  ctx.drawImage(MCV,0,0);
}
// the rings round the leg are drive belts here: steel bands with their teeth running round
function drawLegBelt(T,r){
  const y=r-Math.round(camY); if(y<-10||y>VH+10) return; const dir=(r/100|0)%2?1:-1, sh=T.mrot*40*dir;
  for(let i=-TCORE-2;i<=TCORE+2;i++){ const s=i/(TCORE+2), phi=Math.asin(Math.max(-1,Math.min(1,s))), c=Math.cos(phi), u=phi/(Math.PI*2)*TC+T.view;
    const L=mLit(phi), li=Math.min(5,Math.floor(L*6)), tooth=(((Math.floor(u+sh))%6)+6)%6<2, P=M_PAL[1];
    rect(160+i,y-3,1,6,P[Math.max(0,li-1)]); rect(160+i,y-3,1,1,P[Math.min(5,li+1)]); if(tooth) rect(160+i,y-1,1,3,P[Math.max(0,li-3)]); rect(160+i,y+3,1,1,'#060404'); }
}
// far off behind the leg: the giant's other works, huge and slow, turning in the dark
let LEG_BG=null;
function drawLegBackground(cy){
  if(!LEG_BG){ const R=rng(744); LEG_BG=[]; for(let i=0;i<16;i++) LEG_BG.push({x:R()*320,y:R()*560,r:30+R()*60,w:(R()<0.5?1:-1)*(0.002+R()*0.004),t:R()<0.3?'beam':'gear'}); }
  ctx.fillStyle='#070607'; ctx.fillRect(0,0,VW,VH);
  const vx=(T7?T7.view:0)*0.15, oy=cy*0.25, g=mLayer();
  for(const b of LEG_BG){ for(const k of [-1,0,1]){
    const x=((b.x-vx)%320+320)%320+k*320, y=((b.y-oy)%560+560)%560-120; if(x<-b.r-10||x>VW+b.r+10||y<-b.r||y>VH+b.r) continue;
    if(b.t==='beam'){ g.fillStyle='#120c0a'; g.fillRect(Math.round(x-6),0,12,VH); g.fillStyle='#1c1410'; g.fillRect(Math.round(x-6),0,2,VH); continue; }
    const n=Math.round(b.r/3)*2, rot=frame*b.w; g.beginPath();
    for(let j=0;j<n*2;j++){ const f=rot+j/(n*2)*Math.PI*2, rr=(j%2)?b.r:b.r-5; const X=x+Math.cos(f)*rr, Y=y+Math.sin(f)*rr; j?g.lineTo(X,Y):g.moveTo(X,Y); }
    g.closePath(); g.fillStyle='#1a1210'; g.fill();
    g.beginPath(); g.arc(x,y,b.r*0.62,0,Math.PI*2); g.fillStyle='#0e0a09'; g.fill();
    g.strokeStyle='#1a1210'; g.lineWidth=5; for(let j=0;j<5;j++){ const f=rot+j/5*Math.PI*2; g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(f)*b.r*0.62,y+Math.sin(f)*b.r*0.62); g.stroke(); }
    g.beginPath(); g.arc(x,y,b.r*0.16,0,Math.PI*2); g.fillStyle='#2a1c14'; g.fill(); } }
  ctx.drawImage(MCV,0,0);
  ctx.fillStyle='rgba(60,20,10,0.18)'; ctx.fillRect(0,0,VW,VH);
}
// close to the eye, out of focus: great dark gear wheels turning past
function drawFGGear(f,sy0){
  const a=fgAng(f.u); if(Math.cos(a)<0.25) return; const sx=160+FG_R*Math.sin(a); if(sx<-f.r-10||sx>VW+f.r+10) return;
  const g=mLayer(), n=Math.round(f.r/4)*2, rot=frame*0.01*f.w;
  g.beginPath(); for(let j=0;j<n*2;j++){ const ff=rot+j/(n*2)*Math.PI*2, rr=(j%2)?f.r:f.r-7; const X=sx+Math.cos(ff)*rr, Y=sy0+Math.sin(ff)*rr; j?g.lineTo(X,Y):g.moveTo(X,Y); }
  g.closePath(); g.fillStyle='#050203'; g.fill();
  g.beginPath(); g.arc(sx,sy0,f.r*0.55,0,Math.PI*2); g.globalCompositeOperation='destination-out'; g.fill(); g.globalCompositeOperation='source-over';
  g.strokeStyle='#050203'; g.lineWidth=7; for(let j=0;j<4;j++){ const ff=rot+j/4*Math.PI*2; g.beginPath(); g.moveTo(sx,sy0); g.lineTo(sx+Math.cos(ff)*f.r*0.6,sy0+Math.sin(ff)*f.r*0.6); g.stroke(); }
  g.beginPath(); g.arc(sx,sy0,f.r*0.18,0,Math.PI*2); g.fillStyle='#050203'; g.fill();
  const x0=Math.max(0,Math.floor(sx-f.r-2)), y0=Math.max(0,Math.floor(sy0-f.r-2)), x1=Math.min(VW,Math.ceil(sx+f.r+2)), y1=Math.min(VH,Math.ceil(sy0+f.r+2)), w=x1-x0, h=y1-y0;
  if(w<=0||h<=0) return;
  ctx.globalAlpha=0.35; ctx.drawImage(MCV,x0,y0,w,h,x0-2,y0-2,w,h); ctx.drawImage(MCV,x0,y0,w,h,x0+2,y0+2,w,h); ctx.globalAlpha=0.9; ctx.drawImage(MCV,x0,y0,w,h,x0,y0,w,h); ctx.globalAlpha=1;
  ctx.fillStyle='rgba(200,110,50,0.25)'; ctx.fillRect(Math.round(sx-f.r*0.7),Math.round(sy0-f.r+1),Math.round(f.r*1.2),1);    // a glint on the top teeth
}

// ── The Queen: never seen, only her shadow, thrown up the wall of the leg from somewhere below. It rises as you come down,
// towers over the floor, and two great eyes open high above you. Her claws reach up both sides, opening and closing, slow.
function drawQueenShadow(T){
  const q=T.queen; if(q<0.02) return;
  const F=LEVEL.route[LEVEL.route.length-1], fy=F.y-Math.round(camY), rise=Math.round((1-q)*110), br=Math.sin(frame*0.025)*3;
  const C=drawQueenShadow.c||(drawQueenShadow.c={q:mkCanvas(),r:mkCanvas(),fy:0,t:-99}), cx=160+Math.sin(frame*0.011)*6;
  const cy=fy+34+rise+br;
  if(frame-C.t>=3||Math.abs(fy-C.fy)>8||frame<C.t){ C.t=frame; C.fy=fy; const g=C.q.g; g.clearRect(0,0,VW,VH);
  g.fillStyle='#000'; g.strokeStyle='#000'; g.lineCap='round';
    g.beginPath(); g.ellipse(cx,cy,200,78,0,0,Math.PI*2); g.fill();                                                                 // her shell
    for(let k=-6;k<=6;k++){ const x=cx+k*28, y=cy-72+Math.abs(k)*4.5; g.beginPath(); g.moveTo(x-12,y+10); g.lineTo(x,y-12-(k%2?0:7)); g.lineTo(x+12,y+10); g.fill(); }  // spikes along its rim
    for(const sd of [-1,1]){
      g.fillRect(cx+sd*30-3,cy-102,6,36); g.beginPath(); g.ellipse(cx+sd*30,cy-106,13,10,0,0,Math.PI*2); g.fill();                    // eyestalks
      for(let l=0;l<3;l++){ g.lineWidth=12; g.beginPath(); g.moveTo(cx+sd*(110+l*28),cy+10); g.lineTo(cx+sd*(205+l*26),cy-40+l*22); g.lineTo(cx+sd*(235+l*26),cy+90); g.stroke(); }   // legs
      const snip=T.qflare>0.75?0.02:0.32+0.28*Math.sin(frame*0.03+(sd>0?1.3:0)), hx=cx+sd*128, hy=cy-104;
      g.lineWidth=28; g.beginPath(); g.moveTo(cx+sd*150,cy-20); g.lineTo(cx+sd*178,cy-70); g.lineTo(hx,hy); g.stroke();             // arm
      g.save(); g.translate(hx,hy); g.rotate(sd*-0.75);
      g.beginPath(); g.moveTo(-sd*20,4); g.quadraticCurveTo(-sd*34,-60,sd*2,-100); g.quadraticCurveTo(sd*10,-50,sd*20,4); g.fill();                               // fixed blade
      g.rotate(sd*snip); g.beginPath(); g.moveTo(-sd*4,0); g.quadraticCurveTo(sd*32,-42,sd*44,-84); g.quadraticCurveTo(sd*22,-30,sd*20,6); g.fill(); g.restore();  // the moving blade
    }
    g.lineCap='butt';
    // the glow from below catching her edges: a red copy, nudged up, under the black
    const R=C.r.g; R.globalCompositeOperation='copy'; R.drawImage(C.q,0,0); R.globalCompositeOperation='source-in'; R.fillStyle='#c03018'; R.fillRect(0,0,VW,VH);
    R.globalCompositeOperation='copy'; R.globalAlpha=0.6; R.drawImage(C.r,0,-2); R.globalCompositeOperation='source-over'; R.drawImage(C.r,-1,1); R.drawImage(C.r,1,1); R.globalAlpha=1;
    R.drawImage(C.q,0,0,VW,VH,0,1,VW,VH); }
  ctx.globalAlpha=Math.min(0.9,q*0.9); ctx.drawImage(C.r,0,fy-C.fy-1); ctx.globalAlpha=1;
  // the eyes
  const open=T.qeye*(((frame+40)%420)<8?0.1:1), flare=T.qflare;
  if(open>0.02) for(const sd of [-1,1]){
    const x=Math.round(cx+sd*30), y=Math.round(cy-106), h=Math.max(1,Math.round(8*open));
    ctx.fillStyle=`rgba(255,80,20,${(0.14+flare*0.25).toFixed(2)})`; ctx.fillRect(x-14,y-h-6,28,h*2+12);
    ctx.fillStyle=`rgba(255,110,30,${(0.3+flare*0.3).toFixed(2)})`; ctx.fillRect(x-9,y-h-2,18,h*2+4);
    rect(x-6,y-h,12,h*2,'#ff5a1a'); rect(x-4,y-h+1,8,Math.max(1,h*2-2),'#ffb040');
    if(h>3) rect(x-1+sd,y-h+2,2,h*2-4,'#200404');                                                                               // slit pupils, turned in towards you
  }
}
function drawHatch(T){
  const ex=LEVEL.exit, a=tAng(ex.x), c=Math.cos(a); if(c<0.1) return;
  const sx=Math.round(160+TR*Math.sin(a)), sy=ex.y-Math.round(camY); if(sy<-10||sy>VH+10) return;
  const open=T.king&&T.king.gone, w=Math.max(3,Math.round(10*c));
  rect(sx-w-2,sy-1,2*w+4,3,'#6a4a22'); rect(sx-w-2,sy-1,2*w+4,1,'#c8a050');
  rect(sx-w,sy,2*w,2,open?'#000000':'#3a2a14');
  if(open&&(frame>>3)&1){ rect(sx-1,sy-8,2,4,'#ffd040'); rect(sx-3,sy-6,6,1,'#ffd040'); }
}
function drawChaseHUD(T){
  if(T.king.gone){ px('FOLLOW HIM DOWN',4,14,'#ffd040'); return; }
  const kp=kingPos(T), gap=Math.max(0,kp.y-(P.y+P.h)), k=Math.min(1,gap/KING_CHASE.escGap), danger=T.escapeT>0;
  px('KING',4,14,'#ffd040');
  rect(30,14,62,5,'#120608'); rect(31,15,Math.max(1,Math.round(60*(1-k))),3,k<0.45?'#7aff9a':k<0.75?'#ffd040':(danger&&(frame>>2)&1)?'#ffffff':'#ff4a4a');
}
function drawChaseEnd(t){
  ctx.fillStyle='#050102'; ctx.fillRect(0,0,VW,VH);
  const open=Math.min(1,t/60)*(((t+20)%300)<8?0.1:1);
  for(const sd of [-1,1]){ const x=160+sd*70, y=34, h=Math.max(1,Math.round(10*open));
    ctx.fillStyle='rgba(255,80,20,0.16)'; ctx.fillRect(x-16,y-h-6,32,h*2+12); rect(x-7,y-h,14,h*2,'#ff5a1a'); rect(x-5,y-h+1,10,Math.max(1,h*2-2),'#ffb040'); if(h>3) rect(x-1+sd,y-h+2,2,h*2-4,'#200404'); }
  drawKingCrab(150,108,1.6,t,true,1,{bow:0.7+0.3*Math.abs(Math.sin(t*0.05)),still:true});
  pxc('THE KING BOWS TO HIS QUEEN',118,'#ffd0c0');
}
