// ═══ Play logs: anonymous, game-only, invisible ═══
// Records what happens in play (levels started and cleared, time taken, hits, falls, where he goes, which story
// scenes were watched or skipped, the quiet spots found, pauses and quits) and posts it, in small batches, to a
// Google Sheet through an Apps Script web app. No names, no contact details, nothing typed: a random player code
// kept on this device, and the game's own numbers. Nothing is shown on screen. If LOG_URL is empty it does nothing.
//
// To switch it on: paste the web app's address (ending /exec) between the quotes below.
const LOG_URL = 'https://script.google.com/macros/s/AKfycbzM8EqMDY4twAzPfN6Jx0sB2rZN5gL4uz0BRitADcHV2oclzVi2Ytjgv_ZMXQwlZXtJVw/exec';
const HB_VERSION = '1.0.3';

const TELE = (() => {
  const on = !!LOG_URL && !/[?&]nolog\b/.test(location.search);
  const rid = () => Math.random().toString(36).slice(2, 10);
  let pid = 'anon';
  try { pid = localStorage.getItem('homebound-pid') || rid(); localStorage.setItem('homebound-pid', pid); } catch (e) {}
  const sid = rid(), t0 = performance.now();
  const q = [];
  const secs = () => Math.round((performance.now() - t0) / 100) / 10;
  function log(e, d) {
    if (!on) return;
    const ev = { t: secs(), e };
    if (typeof lv === 'number' && mode === 'play') { ev.lv = lv + 1; ev.st = stage(); }
    if (d) Object.assign(ev, d);
    q.push(ev);
    if (q.length >= 25) flush();
  }
  function flush(final) {
    if (!on || !q.length) return;
    const body = JSON.stringify({ pid, sid, v: HB_VERSION, ev: q.splice(0) });
    try {
      if (final && navigator.sendBeacon && navigator.sendBeacon(LOG_URL, new Blob([body], { type: 'text/plain' }))) return;
      fetch(LOG_URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body });
    } catch (e) {}
  }
  const stage = () => {
    if (typeof L7H !== 'undefined' && LEVEL === L7H) return 'heart';
    if (typeof L7C !== 'undefined' && LEVEL === L7C) return 'chase';
    if (typeof L7F !== 'undefined' && LEVEL === L7F) return 'foot';
    if (typeof L7Q !== 'undefined' && LEVEL === L7Q) return 'court';
    return ['jungle', 'city', 'palace', 'deep', 'shore', 'mountain', 'belly'][lv] || '?';
  };
  if (on) {
    addEventListener('visibilitychange', () => { if (document.hidden) { log('hidden'); flush(true); } });
    addEventListener('pagehide', () => flush(true));
    setInterval(() => flush(), 60000);
  }

  // what we were watching last frame
  const S = { started: false, mode: null, key: null, f0: 0, win: false, go: false, inv: 0, px: 0, py: 0, paused: false,
              hurts: 0, falls: 0, trail: [], vis: null, brKind: null, brT: 0, brSkip: false, introT: 0, introSkip: false };
  const r = n => Math.round(n);
  function endTrail() { if (S.trail.length) { log('trail', { lv: S.lvNo, st: S.key && S.key.split(':')[1], pts: S.trail.join(';') }); S.trail = []; } }   // tagged with its own level, even after he's left it

  function tick() {
    if (!on) return;
    if (!S.started) { S.started = true; log('session', { touch: !!TOUCH, w: innerWidth, h: innerHeight, best: bestLevel() + 1 }); }
    // story scenes: watched to the end, or skipped (and when)
    if (mode === 'intro' && typeof INT !== 'undefined' && INT) { S.introT++; S.introSkip = S.introSkip || !!INT.skip; }
    if (S.mode === 'intro' && mode !== 'intro') { log('intro', { lv: undefined, st: undefined, frames: S.introT, skipped: S.introSkip }); S.introT = 0; S.introSkip = false; }
    if (mode === 'bridge' && BR) { S.brKind = BR.kind; S.brT = BR.t; S.brSkip = S.brSkip || !!BR.skip; }
    if (S.mode === 'bridge' && mode !== 'bridge') { log('bridge', { lv: undefined, st: undefined, kind: S.brKind, frames: S.brT, skipped: S.brSkip }); S.brSkip = false; }
    if (S.mode === 'play' && mode === 'title') { log('quit', { lv: S.lvNo, st: S.key && S.key.split(':')[1], secs: r((frame - S.f0) / 60), hurts: S.hurts, falls: S.falls }); endTrail(); flush(); }
    S.mode = mode;
    if (mode !== 'play') return;

    // a new level or stage
    const key = lv + ':' + stage();
    if (key !== S.key) {
      if (S.key) endTrail();
      S.key = key; S.lvNo = lv + 1; S.f0 = frame; S.hurts = 0; S.falls = 0; S.win = false; S.go = false;
      S.px = P.x; S.py = P.y; S.inv = P.inv;
      log('level', { scrap: CUR.need });
    }
    if (paused && !S.paused) log('pause');
    S.paused = paused;
    if (paused) return;

    // cleared it (or, rarely, lost it)
    if (gameover && !S.go) {
      S.go = true; S.win = win;
      const got = orbs ? orbs.filter(o => o.got).length : 0;
      log(win ? 'clear' : 'over', { secs: r((frame - S.f0) / 60), got, total: orbs ? orbs.length : 0, hurts: S.hurts, falls: S.falls });
      endTrail();
      if (win && typeof Q8 !== 'undefined' && Q8 && (LEVEL === L7Q || LEVEL === L7F)) log('complete');
      flush();
    }
    if (!gameover && S.go) { S.go = false; S.f0 = frame; S.hurts = 0; S.falls = 0; log('replay'); }   // R: replaying the level
    if (gameover) return;

    // put back: a fall, a blackout, a restart (he moves further in a frame than he can run)
    const jump = Math.hypot(P.x - S.px, P.y - S.py) > 90;
    if (jump) { S.falls++; log('reset', { x: r(S.px), y: r(S.py), tox: r(P.x), toy: r(P.y) }); }
    S.px = P.x; S.py = P.y;
    // hit: the flicker of invulnerability starts (but not the one he gets on being put back)
    if (!jump && P.inv > 20 && S.inv === 0) { S.hurts++; log('hurt', { x: r(P.x), y: r(P.y) }); }
    S.inv = P.inv;
    // where he is, every 4 seconds: enough to draw where people go and where they linger
    if ((frame - S.f0) % 240 === 0) { S.trail.push(r(P.x) + ',' + r(P.y)); if (S.trail.length >= 30) endTrail(); }
    // the quiet spots
    if (typeof VIS !== 'undefined') {
      if (VIS.cur && VIS.cur !== S.vis) log('vista', { x: VIS.cur.x });
      if (VIS.cur && VIS.cur.seen && !VIS.cur.logged) { VIS.cur.logged = true; log('vista_seen', { x: VIS.cur.x }); }
      S.vis = VIS.cur;
    }
  }
  return { tick: () => { try { tick(); } catch (e) {} }, log, flush, get on() { return on; } };
})();
