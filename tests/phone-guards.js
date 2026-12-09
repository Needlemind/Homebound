// Phone guards: on emulated iPhone and Android, the touch pads still move and jump, a tap starts the game, and the page
// can't be zoomed (pinch, double-tap, iOS gestures) or have its text selected or its press-and-hold menu opened.
const path=require('path'); const GAME='file://'+path.resolve(__dirname,'..','index.html');
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [n,d] of [['iPhone landscape',devices['iPhone 13 landscape']],['Android portrait',devices['Pixel 7']]]){
const ctx=await b.newContext({...d}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME+'?nolog'); await p.waitForTimeout(900);
// tap the screen on the title: the game should start
await p.touchscreen.tap(200,150); await p.waitForTimeout(400);
const started=await p.evaluate(()=>mode);
await p.evaluate(()=>{ if(mode!=='play'){ beginLevel(0); } for(let i=0;i<120;i++) update(); });
// hold the right pad, then press jump: he should move and leave the ground
const r=await p.evaluate(async()=>{ const x0=P.x; const bR=document.getElementById('bR'), bJ=document.getElementById('bJ');
  const ev=(el,t)=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerType:'touch'}));
  ev(bR,'pointerdown'); for(let i=0;i<60;i++) update(); const moved=P.x-x0;
  ev(bJ,'pointerdown'); update(); update(); const jumped=!P.grnd; ev(bJ,'pointerup'); ev(bR,'pointerup');
  const blocked=t=>{ const e=new Event(t,{cancelable:true,bubbles:true}); document.body.dispatchEvent(e); return e.defaultPrevented; };
  const pinch=new TouchEvent('touchmove',{cancelable:true,bubbles:true,touches:[new Touch({identifier:1,target:document.body,clientX:10,clientY:10}),new Touch({identifier:2,target:document.body,clientX:50,clientY:50})]});
  document.body.dispatchEvent(pinch);
  const one=new TouchEvent('touchmove',{cancelable:true,bubbles:true,touches:[new Touch({identifier:1,target:document.body,clientX:10,clientY:10})]});
  document.body.dispatchEvent(one);
  const cs=getComputedStyle(document.body);
  return {moved:Math.round(moved), jumped, selectBlocked:blocked('selectstart'), menuBlocked:blocked('contextmenu'), gestureBlocked:blocked('gesturestart'), dblBlocked:blocked('dblclick'),
    pinchBlocked:pinch.defaultPrevented, oneFingerAllowed:!one.defaultPrevented, userSelect:cs.userSelect||cs.webkitUserSelect, touchAction:cs.touchAction,
    viewport:document.querySelector('meta[name=viewport]').content}; });
// a real long-press on the canvas: nothing should end up selected
await p.touchscreen.tap(300,200); await p.mouse.move(300,200); await p.mouse.down(); await p.waitForTimeout(900); await p.mouse.up();
const sel=await p.evaluate(()=>String(getSelection()));
console.log(n, JSON.stringify({titleTapStarts:started, ...r, selectedText:sel}), errs);
await ctx.close(); }
await b.close(); })();
