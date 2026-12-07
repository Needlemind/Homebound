// MOD-style audio: 8-bit samples synthesised at 22kHz, sequenced on 4 panned
// channels like the Amiga's Paula chip, plus SFX and night-jungle ambience.
const SND = (() => {
  const SR = 22050;
  let ROW = 60 / 78 / 4;                 // seconds per tracker row; each song sets its own tempo
  let ac = null, master, musicBus, sfxBus, ambBus, revSend;
  let musicOn = true;
  const B = {};

  function buf(sec, fn) {
    const n = Math.floor(sec * SR), b = ac.createBuffer(1, n, SR), d = b.getChannelData(0);
    fn(d, n);
    let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i]));
    const g = pk > 0 ? 0.95 / pk : 1;
    for (let i = 0; i < n; i++) d[i] = Math.round(d[i] * g * 127) / 128; // 8-bit like Amiga samples
    return b;
  }
  const lp = (d, a) => { let y = 0; for (let i = 0; i < d.length; i++) { y += a * (d[i] - y); d[i] = y; } };
  const noise = () => Math.random() * 2 - 1;

  function bell(d, notes) {
    for (let i = 0; i < d.length; i++) {
      const t = i / SR; let s = 0;
      notes.forEach(([f, at]) => { if (t >= at) { const u = t - at, e = Math.exp(-u * 4);
        s += (Math.sin(2 * Math.PI * f * u) + 0.25 * Math.sin(2 * Math.PI * f * 2.76 * u)) * e; } });
      d[i] = s;
    }
  }

  function build() {
    const C4 = 261.63;
    B.harp = buf(3, (d, n) => { // Karplus-Strong pluck
      const N = Math.round(SR / C4 - 0.5), ring = new Float32Array(N);
      for (let i = 0; i < N; i++) ring[i] = noise();
      let p = 0; for (let i = 0; i < n; i++) { const q = (p + 1) % N; d[i] = ring[p]; ring[p] = (ring[p] + ring[q]) * 0.4985; p = q; }
    });
    B.pad = buf(4, (d, n) => {
      const det = [1, 1.0035, 0.9965, 1.007, 0.993], ph = det.map(() => Math.random());
      for (let i = 0; i < n; i++) { let s = 0; det.forEach((k, j) => { ph[j] = (ph[j] + C4 * k / SR) % 1; s += ph[j] * 2 - 1; }); d[i] = s; }
      lp(d, 0.07); lp(d, 0.07);
      for (let i = 0; i < n; i++) { const t = i / SR; d[i] *= Math.min(1, t / 0.7) * (t > 3.3 ? Math.max(0, (4 - t) / 0.7) : 1); }
    });
    B.lead = buf(3, (d, n) => { // breathy flute / choir
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SR, vib = 1 + 0.007 * Math.sin(2 * Math.PI * 5 * t) * Math.min(1, t / 0.5);
        ph += C4 * vib / SR;
        const s = Math.sin(2 * Math.PI * ph) + 0.3 * Math.sin(4 * Math.PI * ph) + 0.1 * Math.sin(6 * Math.PI * ph);
        d[i] = (s + noise() * 0.05) * Math.min(1, t / 0.12) * Math.exp(-t * 0.3);
      }
    });
    B.bass = buf(2.5, (d, n) => {
      let ph = 0; for (let i = 0; i < n; i++) { ph = (ph + 65.41 / SR) % 1; d[i] = (ph * 2 - 1) * 0.6 + Math.sin(2 * Math.PI * ph) * 0.9; }
      let y = 0; for (let i = 0; i < n; i++) { const t = i / SR, a = 0.03 + 0.12 * Math.exp(-t * 6); y += a * (d[i] - y); d[i] = y * Math.exp(-t * 0.7); }
    });
    B.kick = buf(0.5, (d, n) => { let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (42 + 90 * Math.exp(-t * 25)) / SR; d[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 6); } });
    B.snare = buf(0.4, (d, n) => { let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 180 / SR; d[i] = (noise() * 0.7 + Math.sin(2 * Math.PI * ph) * 0.5) * Math.exp(-t * 12); } lp(d, 0.45); });
    B.hat = buf(0.09, (d, n) => { let pr = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = noise(); d[i] = (w - pr) * Math.exp(-t * 55); pr = w; } });

    B.jump = buf(0.2, (d, n) => { let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (160 + 420 * t) / SR; d[i] = ((ph % 1) < 0.5 ? 0.4 : -0.4) * Math.exp(-t * 16) + noise() * 0.25 * Math.exp(-t * 25); } lp(d, 0.25); });
    B.land = buf(0.16, (d, n) => { for (let i = 0; i < n; i++) d[i] = noise() * Math.exp(-i / SR * 32); lp(d, 0.07); lp(d, 0.1); });
    B.step = buf(0.07, (d, n) => { for (let i = 0; i < n; i++) d[i] = noise() * Math.exp(-i / SR * 70); lp(d, 0.2); });
    B.drop = buf(0.32, (d, n) => { for (let i = 0; i < n; i++) d[i] = noise() * Math.sin(Math.PI * (i / n)); lp(d, 0.12); });
    B.orb  = buf(1.2, d => bell(d, [[1760, 0], [2637, 0.07]]));
    B.splash = buf(0.6, (d, n) => { // plunge: low thump + bubbly hiss
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (90 + 60 * Math.exp(-t * 20)) / SR;
        d[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 14) * 0.6 + noise() * Math.exp(-t * 6) * 0.5 * (0.6 + 0.4 * Math.sin(t * 90)); }
      lp(d, 0.18);
    });
    B.scrap = buf(0.45, (d, n) => { // metallic clink: inharmonic partials, two quick strikes
      const P = [[1180, 1, 9], [2950, 0.6, 14], [4410, 0.35, 20], [6230, 0.2, 28]];
      for (let i = 0; i < n; i++) { const t = i / SR; let v = 0;
        for (const [f, a, k] of P) { v += a * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * k);
          if (t > 0.06) v += a * 0.45 * Math.sin(2 * Math.PI * f * 1.06 * (t - 0.06)) * Math.exp(-(t - 0.06) * k * 1.3); }
        d[i] = v * 0.5 + noise() * Math.exp(-t * 90) * 0.4; }
    });
    B.chute = buf(1.4, (d, n) => { // membrane whoosh + soft shimmer
      for (let i = 0; i < n; i++) { const t = i / SR;
        d[i] = noise() * Math.min(1, t / 0.05) * Math.exp(-t * 7) * 0.8
             + Math.sin(2 * Math.PI * (600 + 500 * Math.min(1, t * 3)) * t) * Math.exp(-t * 3) * 0.35
             + Math.sin(2 * Math.PI * 1320 * t) * (t > 0.12 ? Math.exp(-(t - 0.12) * 3.5) : 0) * 0.3; }
      lp(d, 0.35);
    });
    B.win  = buf(2.4, d => bell(d, [[587, 0], [698, 0.14], [880, 0.28], [1175, 0.42], [1397, 0.56]]));
    // ── Palace sounds ──
    B.pinch = buf(0.35, (d, n) => { // claw snip + tumbling clatter
      for (let i = 0; i < n; i++) { const t = i / SR;
        d[i] = (Math.sin(2 * Math.PI * 2200 * t) * Math.exp(-t * 60) + Math.sin(2 * Math.PI * 1700 * (t - 0.05)) * (t > 0.05 ? Math.exp(-(t - 0.05) * 50) : 0)) * 0.6
             + noise() * Math.exp(-t * 10) * 0.25 * (0.5 + 0.5 * Math.sin(t * 160)); }
    });
    B.stomp = buf(0.3, (d, n) => { // hollow shell bonk
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (420 - 260 * Math.min(1, t * 8)) / SR;
        d[i] = (Math.sin(2 * Math.PI * ph) + 0.4 * Math.sin(6 * Math.PI * ph)) * Math.exp(-t * 14) * 0.7; }
    });
    B.alarm = buf(0.6, (d, n) => { // two-tone lantern chirp
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += ((t * 8 | 0) & 1 ? 880 : 660) / SR;
        d[i] = ((ph % 1) < 0.5 ? 0.35 : -0.35) * Math.exp(-t * 3); } lp(d, 0.3);
    });
    B.crash = buf(1.6, (d, n) => { // chandelier: thump, then a shower of crystal
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (60 + 40 * Math.exp(-t * 10)) / SR;
        d[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 6) * 0.7 + noise() * Math.exp(-t * 5) * 0.3; }
      for (let k = 0; k < 14; k++) { const at = 0.05 + Math.random() * 1.1, f = 2000 + Math.random() * 3000, a = 0.25 * Math.random();
        for (let i = Math.floor(at * SR); i < n; i++) { const u = i / SR - at; d[i] += Math.sin(2 * Math.PI * f * u) * Math.exp(-u * 18) * a; } }
    });
    B.lever = buf(0.4, (d, n) => { // heavy clunk and ratchet
      for (let i = 0; i < n; i++) { const t = i / SR;
        d[i] = noise() * Math.exp(-t * 30) * 0.6 + (((t * 40) | 0) % 2 && t < 0.25 ? noise() * 0.2 : 0); } lp(d, 0.25);
    });
    // ── Palace instruments ──
    B.harpsi = buf(2.2, (d, n) => {  // harpsichord: 8' and 4' choirs built from exact harmonics (perfectly in tune), bright quill pluck
      const H = []; for (let k = 1; k <= 14; k++) H.push([k, Math.pow(k, -0.75) * (k % 2 === 0 ? 1.25 : 1), 1.4 + k * 0.55]);
      for (let i = 0; i < n; i++) { const t = i / SR; let v = 0;
        for (const [k, a, dec] of H) v += a * Math.sin(2 * Math.PI * C4 * k * t + k * 0.7) * Math.exp(-t * dec);
        d[i] = v * 0.32 * Math.min(1, t / 0.002); }
      for (let i = 0; i < 160; i++) d[i] += noise() * (1 - i / 160) * 0.35;
    });
    B.organ = buf(4, (d, n) => {     // pipe organ: drawbar harmonics, gentle chorus, slow swell
      const H = [[1, 1], [2, 0.6], [3, 0.35], [4, 0.3], [6, 0.12], [8, 0.15]];
      for (let i = 0; i < n; i++) { const t = i / SR; let v = 0;
        for (const [h, a] of H) v += a * (Math.sin(2 * Math.PI * C4 * h * t) + 0.6 * Math.sin(2 * Math.PI * C4 * h * 1.003 * t));
        d[i] = v * 0.3 * Math.min(1, t / 0.25) * (t > 3.4 ? Math.max(0, (4 - t) / 0.6) : 1); }
    });
    B.acid = buf(0.35, (d, n) => {   // little acid arp: saw through a resonant filter that snaps shut
      let ph = 0, lo = 0, bp = 0;
      for (let i = 0; i < n; i++) { const t = i / SR; ph = (ph + C4 / 2 / SR) % 1;
        const x = ph * 2 - 1, fc = 0.05 + 0.4 * Math.exp(-t * 22), q = 0.7;
        lo += fc * bp; const hi = x - lo - q * bp; bp += fc * hi;
        d[i] = lo * Math.exp(-t * 7) * 1.1; }
    });
    B.snap = buf(0.08, (d, n) => {   // claw snap: a castanet click, two quick transients
      let pr = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = noise();
        d[i] = ((w - pr) * (Math.exp(-t * 300) + (t > 0.012 ? 0.6 * Math.exp(-(t - 0.012) * 260) : 0)) + Math.sin(2 * Math.PI * 2900 * t) * Math.exp(-t * 120) * 0.5); pr = w; }
    });
    B.grumble = buf(1.0, (d, n) => { // a grumpy crab: low buzzy voice that sags and mutters
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 65.41 * (1.0 - 0.03 * t) / SR;
        const v = ((ph % 1) < 0.35 ? 1 : -0.6) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 23 * t));
        d[i] = v * Math.min(1, t / 0.04) * Math.exp(-t * 2.2) * 0.6; }
      lp(d, 0.12); lp(d, 0.2);
    });
    B.drips = buf(5, (d, n) => {     // water dripping in a big stone hall
      for (let k = 0; k < 9; k++) { const at = Math.random() * 4.6, f = 900 + Math.random() * 900, a = 0.2 + Math.random() * 0.5;
        for (let i = Math.floor(at * SR); i < Math.min(n, Math.floor((at + 0.12) * SR)); i++) { const u = i / SR - at;
          d[i] += Math.sin(2 * Math.PI * f * (1 + u * 6) * u) * Math.exp(-u * 45) * a; } }
      for (let i = 0; i < n; i++) d[i] += noise() * 0.015;
    });
    B.rumble = buf(2.2, (d, n) => {  // deep machinery waking far below
      let ph = 0, y = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (38 + 6 * Math.sin(t * 3)) / SR;
        y += 0.02 * (noise() - y);
        d[i] = (Math.sin(2 * Math.PI * ph) * 0.6 + y * 3) * Math.min(1, t / 0.3) * Math.min(1, (2.2 - t) / 0.8); }
    });
    // ── Deep instruments ──
    B.swim = buf(0.4, (d, n) => {   // a swim stroke: soft water push
      let y = 0; for (let i = 0; i < n; i++) { const t = i / SR; y += 0.06 * (noise() - y); d[i] = y * 4 * Math.sin(Math.PI * Math.min(1, t / 0.4)); }
    });
    B.flick = buf(0.05, (d, n) => { for (let i = 0; i < n; i++) { const t = i / SR; d[i] = (noise() * 0.5 + Math.sin(2 * Math.PI * 3000 * t) * 0.5) * Math.exp(-t * 120); } });
    B.o2 = buf(0.18, (d, n) => {    // the helmet's low-air chirp
      for (let i = 0; i < n; i++) { const t = i / SR; d[i] = Math.sin(2 * Math.PI * (t < 0.08 ? 1320 : 990) * t) * Math.min(1, t / 0.005) * Math.exp(-((t % 0.09)) * 30) * 0.5; }
    });
    B.glass = buf(3, (d, n) => {    // cold glassy synth: sine with a faint fifth shimmer
      for (let i = 0; i < n; i++) { const t = i / SR;
        d[i] = (Math.sin(2 * Math.PI * C4 * t) + 0.2 * Math.sin(2 * Math.PI * C4 * 3 * t) * Math.exp(-t * 2) + 0.12 * Math.sin(2 * Math.PI * C4 * 1.5 * t + Math.sin(t * 3)))
             * Math.min(1, t / 0.25) * Math.exp(-t * 0.9); }
    });
    B.gurgle = buf(0.7, (d, n) => { // bubbles rising: quick upward chirps
      for (let k = 0; k < 6; k++) { const at = k * 0.09 + Math.random() * 0.05, f = 300 + Math.random() * 500;
        for (let i = Math.floor(at * SR); i < n; i++) { const u = i / SR - at; if (u > 0.08) break; d[i] += Math.sin(2 * Math.PI * f * (1 + u * 14) * u) * Math.sin(Math.PI * u / 0.08) * 0.5; } }
      lp(d, 0.3);
    });
    B.drill = buf(3, (d, n) => {    // distant machinery: a grinding, chattering drill
      let ph = 0, y = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (95 + 8 * Math.sin(t * 2.3)) / SR;
        const saw = (ph % 1) * 2 - 1, chat = (Math.sin(2 * Math.PI * 17 * t) > 0 ? 1 : 0.35);
        y += 0.15 * ((saw * 0.7 + noise() * 0.5) * chat - y);
        d[i] = y * Math.min(1, t / 0.4) * Math.min(1, (3 - t) / 0.6); }
      lp(d, 0.2);
    });
    B.deepamb = buf(6, (d, n) => {  // the pressure of deep water: low rumble, slow swell
      let y = 0, z = 0; for (let i = 0; i < n; i++) { const t = i / SR; y += 0.004 * (noise() - y); z += 0.02 * (noise() - z);
        d[i] = y * 9 * (0.7 + 0.3 * Math.sin(2 * Math.PI * t / 6)) + z * 0.4; }
    });
    // ── City instruments ──
    B.epiano = buf(3, (d, n) => {  // FM electric piano: warm tine with a bell attack and gentle tremolo
      for (let i = 0; i < n; i++) { const t = i / SR, I = 2.2 * Math.exp(-t * 5) + 0.35;
        const m = Math.sin(2 * Math.PI * C4 * t);
        d[i] = (Math.sin(2 * Math.PI * C4 * t + I * m) + 0.18 * Math.sin(2 * Math.PI * C4 * 14 * t) * Math.exp(-t * 30))
             * Math.exp(-t * 1.1) * Math.min(1, t / 0.004) * (1 + 0.12 * Math.sin(2 * Math.PI * 4.6 * t)); }
    });
    B.sub = buf(1.6, (d, n) => {   // round sub bass with a little grit
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 65.41 / SR;
        const v = Math.sin(2 * Math.PI * ph) + 0.25 * Math.sin(4 * Math.PI * ph);
        d[i] = Math.tanh(v * 1.6) * Math.min(1, t / 0.006) * Math.exp(-t * 1.4); }
    });
    B.pulse = buf(2.5, (d, n) => { // soft pulse-wave lead, slow PWM, delayed vibrato
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.2 * t) * Math.min(1, Math.max(0, t - 0.25) / 0.4);
        ph = (ph + C4 * vib / SR) % 1; const duty = 0.3 + 0.12 * Math.sin(2 * Math.PI * 0.7 * t);
        d[i] = (ph < duty ? 1 : -1) * Math.min(1, t / 0.03) * Math.exp(-t * 0.5); }
      lp(d, 0.22); lp(d, 0.3);
    });
    B.rim = buf(0.12, (d, n) => { for (let i = 0; i < n; i++) { const t = i / SR; d[i] = Math.sin(2 * Math.PI * 1750 * t) * Math.exp(-t * 80) + noise() * Math.exp(-t * 160) * 0.6; } });
    B.clap = buf(0.35, (d, n) => { for (let i = 0; i < n; i++) { const t = i / SR, k = [0, 0.011, 0.023].reduce((a, o) => a + (t >= o ? Math.exp(-(t - o) * (o === 0.023 ? 18 : 120)) : 0), 0); d[i] = noise() * k; } lp(d, 0.5); });
    B.shaker = buf(0.06, (d, n) => { let pr = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = noise(); d[i] = (w - pr) * Math.min(1, t / 0.01) * Math.exp(-t * 60); pr = w; } });
    B.rain = buf(4, (d, n) => {    // steady rain with drips, loops
      let y = 0, y2 = 0; for (let i = 0; i < n; i++) { const w = noise(); y += 0.25 * (w - y); y2 += 0.04 * (w - y2); d[i] = (y - y2) * (0.8 + 0.2 * Math.sin(i / SR * 0.9)); }
      for (let k = 0; k < 26; k++) { const at = Math.floor(Math.random() * (n - 3000)), f = 1400 + Math.random() * 2200, a = 0.3 + Math.random() * 0.5;
        for (let j = 0; j < 2200; j++) { const t = j / SR; d[at + j] += Math.sin(2 * Math.PI * f * (1 + t * 3) * t) * Math.exp(-t * 60) * a; } }
      for (let i = 0; i < 2000; i++) { const f = i / 2000; d[i] *= f; d[n - 1 - i] *= f; }
    });
    B.waves = buf(8, (d, n) => {    // surf: two slow swells breaking and hissing back, loops
      let y = 0, y2 = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = noise(); y += 0.18 * (w - y); y2 += 0.02 * (w - y2);
        const sw = Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * t / 4), 2.2), hiss = Math.pow(Math.max(0, Math.sin(2 * Math.PI * (t / 4 - 0.15))), 3);
        d[i] = (y - y2) * (0.15 + sw * 0.9) + (w - y) * hiss * 0.12; }
      for (let i = 0; i < 3000; i++) { const f = i / 3000; d[i] *= f; d[n - 1 - i] *= f; }
    });
    B.wind = buf(8, (d, n) => {     // mountain wind: a hollow, gusting moan
      let y = 0, y2 = 0, ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = noise(), q = 0.02 + 0.03 * (0.5 + 0.5 * Math.sin(2 * Math.PI * t / 4 + Math.sin(t * 1.3)));
        y += q * (w - y); y2 += 0.004 * (y - y2); ph += (180 + 60 * Math.sin(2 * Math.PI * t / 8)) / SR;
        d[i] = (y - y2) * (0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * t / 4), 2)) + Math.sin(2 * Math.PI * ph) * 0.03 * (0.5 + 0.5 * Math.sin(2 * Math.PI * t / 8)); }
      for (let i = 0; i < 3000; i++) { const f = i / 3000; d[i] *= f; d[n - 1 - i] *= f; }
    });
    B.heart = buf(0.35, (d, n) => {   // a muffled heartbeat thump
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (62 - 30 * Math.min(1, t * 8)) / SR;
        d[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 13) * Math.min(1, t / 0.005) + noise() * Math.exp(-t * 90) * 0.04; }
    });
    B.crickets = buf(4, (d, n) => {
      for (let i = 0; i < n; i++) {
        const t = i / SR;
        const a = Math.sin(2 * Math.PI * 14 * t) > 0.5 && (t % 2) < 0.7 ? 1 : 0;
        const b = Math.sin(2 * Math.PI * 17 * t) > 0.55 && ((t + 1.1) % 2) < 0.5 ? 1 : 0;
        d[i] = Math.sin(2 * Math.PI * 4200 * t) * a + Math.sin(2 * Math.PI * 3600 * t) * b * 0.7;
      }
    });
  }

  function reverb() {
    const len = Math.floor(ac.sampleRate * 3.2), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = noise() * Math.pow(1 - i / len, 3); }
    const cv = ac.createConvolver(); cv.buffer = ir; return cv;
  }

  function play(b, rate, t, vol, pan, dur, dest) {
    const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t);
    const p = panner(); p.pan.value = pan;
    s.connect(g); g.connect(p); p.connect(dest); s.start(t);
    if (dur) { g.gain.setValueAtTime(vol, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.2); s.stop(t + dur + 0.25); }
  }
  const r60 = m => Math.pow(2, (m - 60) / 12), r36 = m => Math.pow(2, (m - 36) / 12);

  // ── Song 1, the jungle: D minor, slow and mournful ──
  const CH = {
    Dm: { pad: [62, 65, 69], arp: [62, 65, 69, 74, 77], bass: 38 },
    Bb: { pad: [58, 62, 65], arp: [58, 62, 65, 70, 74], bass: 34 },
    Gm: { pad: [55, 58, 62], arp: [55, 58, 62, 67, 70], bass: 31 },
    A:  { pad: [57, 61, 64], arp: [57, 61, 64, 69, 73], bass: 33 },
    F:  { pad: [57, 60, 65], arp: [53, 57, 60, 65, 69], bass: 29 },
    C:  { pad: [55, 60, 64], arp: [60, 64, 67, 72, 76], bass: 36 },
  };
  const MEL_A = [[[69,4],[74,4],[77,6],[76,2]], [[74,6],[72,2],[70,8]], [[70,4],[74,4],[79,6],[77,2]], [[76,8],[73,4],[76,4]]];
  const MEL_B = [[[81,8],[79,4],[77,4]], [[77,6],[76,2],[72,8]], [[76,4],[79,4],[76,6],[74,2]], [[73,12],[69,4]]];
  const MEL_C = [[[74,8],[77,8]], [[79,8],[76,8]], [[77,12],[76,4]], [[74,16]]];
  const ARP = [0,1,2,3,2,4,3,1, 0,1,2,3,2,4,3,2];
  const JUNGLE = {
    bpm: 78,
    sec: {
      intro:  { ch: ['Dm','Bb','Dm','A'],  lead: null,  drums: false, arp: 0.15 },
      A:      { ch: ['Dm','Bb','Gm','A'],  lead: MEL_A, drums: false, arp: 0.2 },
      B:      { ch: ['Dm','F','C','A'],    lead: MEL_B, drums: false, arp: 0.2 },
      A2:     { ch: ['Dm','Bb','Gm','A'],  lead: MEL_A, drums: true,  arp: 0.2 },
      B2:     { ch: ['Dm','F','C','A'],    lead: MEL_B, drums: true,  arp: 0.2 },
      bridge: { ch: ['Bb','C','Dm','Dm'],  lead: MEL_C, drums: false, arp: 0.17 },
    },
    order: ['intro','A','B','A2','B2','bridge'],
    row(t, S, bar, row) {
      const c = CH[S.ch[bar]];
      if (row === 0) {
        c.pad.forEach(m => play(B.pad, r60(m), t, 0.09, 0.55, 16 * ROW, musicBus));
        play(B.bass, r36(c.bass), t, 0.42, 0.3, 7 * ROW, musicBus);
      }
      if (row === 8) play(B.bass, r36(c.bass), t, 0.32, 0.3, 6 * ROW, musicBus);
      play(B.harp, r60(c.arp[ARP[row]]), t, S.arp * (row % 4 === 0 ? 1 : 0.65), -0.55, 0, musicBus);
      if (S.lead) { let at = 0; for (const [m, len] of S.lead[bar]) { if (at === row && m) play(B.lead, r60(m), t, 0.2, 0.4, len * ROW * 0.92, musicBus); at += len; } }
      if (S.drums) {
        if (row === 0 || row === 10) play(B.kick, 1, t, 0.45, 0, 0, musicBus);
        if (row === 4 || row === 12) play(B.snare, 1, t, 0.16, 0.1, 0, musicBus);
        if (row % 2 === 0) play(B.hat, 1, t, row % 4 === 2 ? 0.08 : 0.04, -0.3, 0, musicBus);
      }
    },
  };

  // ── Song 2, the drowned city: A minor night-noir with a warm heart ──
  // Jazzy minor 9ths and major 7ths on electric piano, a pulsing sub bass, a soft pulse lead with
  // tracker-style echo, and a laid-back beat. The B section lifts to major chords: kind, not menacing.
  const CC = {
    Am9:   { keys: [57, 60, 64, 67, 71], bass: 33 },
    Fmaj7: { keys: [53, 57, 60, 64],     bass: 29 },
    Dm9:   { keys: [53, 57, 60, 64, 62], bass: 26 },
    E7:    { keys: [52, 56, 59, 62],     bass: 28 },
    Cmaj7: { keys: [52, 55, 59, 60],     bass: 24 },
    G6:    { keys: [55, 59, 62, 64],     bass: 31 },
    Em7:   { keys: [52, 55, 59, 62],     bass: 28 },
  };
  const CM_A = [[[76,6],[74,2],[72,4],[69,4]], [[72,8],[0,4],[67,4]], [[69,6],[72,2],[74,4],[72,4]], [[71,12],[0,4]]];
  const CM_B = [[[72,4],[76,4],[79,8]], [[79,6],[76,2],[74,8]], [[71,4],[74,4],[76,6],[74,2]], [[76,12],[0,4]]];
  const CM_C = [[[0,8],[81,4],[79,4]], [[76,16]], [[0,8],[79,4],[76,4]], [[74,8],[71,8]]];
  const BASSLINE = [[0,0.4],[3,0.22],[6,0.3],[8,0.34],[11,0.22],[14,0.26]];   // syncopated pulse
  const OCT = { 6: 12, 14: 12 };                                             // little octave pops
  const CITY = {
    bpm: 84,
    sec: {
      intro:  { ch: ['Am9','Fmaj7','Am9','Fmaj7'], lead: null, drums: 0, bass: false },
      A:      { ch: ['Am9','Fmaj7','Dm9','E7'],    lead: CM_A, drums: 1, bass: true },
      B:      { ch: ['Fmaj7','G6','Em7','Am9'],    lead: CM_B, drums: 1, bass: true },
      A2:     { ch: ['Am9','Fmaj7','Dm9','E7'],    lead: CM_A, drums: 2, bass: true },
      lift:   { ch: ['Fmaj7','G6','Cmaj7','E7'],   lead: CM_C, drums: 2, bass: true },
      down:   { ch: ['Am9','Fmaj7','Dm9','E7'],    lead: null, drums: 0, bass: true },
    },
    order: ['intro','A','B','A2','lift','down'],
    row(t, S, bar, row) {
      const c = CC[S.ch[bar]];
      // electric piano: a long chord on the bar, soft syncopated stabs after
      if (row === 0) c.keys.forEach((m, i) => play(B.epiano, r60(m), t + i * 0.012, 0.075, -0.35 + i * 0.18, 15 * ROW, musicBus));
      if (row === 6 || row === 10) c.keys.slice(1, 4).forEach((m, i) => play(B.epiano, r60(m), t + i * 0.008, 0.035, 0.3 - i * 0.2, 2 * ROW, musicBus));
      if (S.bass) for (const [r, v] of BASSLINE) if (r === row) play(B.sub, r36(c.bass + 12 + (OCT[r] || 0)), t, v, 0, (r === 0 ? 3 : 1.6) * ROW, musicBus);
      if (S.lead) { let at = 0; for (const [m, len] of S.lead[bar]) {
        if (at === row && m) {
          play(B.pulse, r60(m), t, 0.16, 0.25, len * ROW * 0.9, musicBus);
          play(B.pulse, r60(m), t + 3 * ROW, 0.06, -0.45, len * ROW * 0.7, musicBus);   // echo, panned across
        }
        at += len; } }
      if (S.drums) {
        if (row === 0 || row === 7 || (row === 10 && S.drums > 1)) play(B.kick, 0.92, t, 0.4, 0, 0, musicBus);
        if (row === 4 || row === 12) play(B.clap, 1, t, 0.14, 0.15, 0, musicBus);
        if (row === 14 || row === 3) play(B.rim, 1, t, 0.07, -0.4, 0, musicBus);
        if (row % 2 === 0) play(B.hat, 1.15, t, row % 4 === 2 ? 0.06 : 0.03, 0.35, 0, musicBus);
        if (S.drums > 1) play(B.shaker, 1, t + (row & 1 ? ROW * 0.12 : 0), row % 4 === 2 ? 0.05 : 0.025, -0.25, 0, musicBus);
      }
    },
  };

  // ── Song 3, the sunken palace: a C minor minuet for harpsichord and drum machine ──
  // A baroque lament bass (C–B♭–A♭–G) under harpsichord and organ, with an acid arpeggio, a pulse-wave echo,
  // and crabs: castanet claw-snaps that scuttle sideways across the stereo, chromatic sidesteps in the tune,
  // and the King grumbling in the breakdown. In 3/4: twelve rows to the bar.
  const PC = {
    Cm: { org: [60, 63, 67], arp: [60, 63, 67, 72], bass: 36 },
    Bb: { org: [58, 62, 65], arp: [58, 62, 65, 70], bass: 34 },
    Ab: { org: [56, 60, 63], arp: [56, 60, 63, 68], bass: 32 },
    G:  { org: [55, 59, 62], arp: [55, 59, 62, 67], bass: 31 },
    Fm: { org: [56, 60, 65], arp: [53, 56, 60, 65], bass: 29 },
    Eb: { org: [55, 58, 63], arp: [55, 58, 63, 67], bass: 39 },
  };
  const PM_A = [[[75,6],[74,3],[72,3]], [[74,6],[72,3],[70,3]], [[72,3],[70,3],[68,3],[67,3]], [[71,6],[67,3],[0,3]]];
  const PM_B = [[[72,2],[70,1],[72,1],[68,4],[72,4]], [[70,2],[68,1],[70,1],[67,4],[70,4]], [[68,2],[67,1],[68,1],[65,4],[72,4]], [[71,8],[74,4]]];   // sidesteps: down a step and back, like a crab
  const PM_C = [[[79,6],[77,3],[75,3]], [[77,6],[74,3],[70,3]], [[75,4],[74,4],[72,4]], [[74,8],[71,4]]];
  const ALB = [0, 2, 1, 2, 3, 2, 1, 2, 0, 2, 1, 3];           // harpsichord continuo: broken chords
  const ACID = [0, 4, 2, 4, 1, 4, 3, 2, 0, 4, 2, 5];          // which chord tone the arp plays (from the chord's own notes)
  const SNAPS = [3, 5, 9, 10];
  const PALACE = {
    bpm: 104, rows: 12,
    sec: {
      intro: { ch: ['Cm','Bb','Ab','G'],  lead: null, drums: 0, acid: false, snaps: 1 },
      A:     { ch: ['Cm','Bb','Ab','G'],  lead: PM_A, drums: 1, acid: false, snaps: 1 },
      B:     { ch: ['Ab','Eb','Fm','G'],  lead: PM_B, drums: 1, acid: true,  snaps: 2 },
      A2:    { ch: ['Cm','Bb','Ab','G'],  lead: PM_A, drums: 2, acid: true,  snaps: 2, echo: true },
      court: { ch: ['Eb','Bb','Cm','G'],  lead: PM_C, drums: 2, acid: true,  snaps: 1, echo: true },
      king:  { ch: ['Cm','Ab','Fm','G'],  lead: null, drums: 0, acid: false, snaps: 2, grumble: true },
    },
    order: ['intro','A','B','A2','court','king'],
    row(t, S, bar, row) {
      const c = PC[S.ch[bar]];
      if (row === 0) {
        c.org.forEach((m, i) => play(B.organ, r60(m - 12), t, 0.05, -0.3 + i * 0.3, 11.5 * ROW, musicBus));
        play(B.sub, r36(c.bass + 12), t, 0.42, 0, 5 * ROW, musicBus);
      }
      if (row === 6) play(B.sub, r36(c.bass + (S.drums > 1 ? 24 : 12)), t, 0.3, 0, 4 * ROW, musicBus);
      play(B.harpsi, r60(c.arp[ALB[row]]), t, row % 3 === 0 ? 0.13 : 0.08, -0.45, 0, musicBus);
      if (S.acid) { const tones = [c.org[0] - 12, c.org[1] - 12, c.org[2] - 12, c.org[0], c.org[1], c.org[2]]; play(B.acid, Math.pow(2, (tones[ACID[row]] - 48) / 12), t, row % 3 === 0 ? 0.12 : 0.07, 0.4 * Math.sin(bar + row * 0.5), 0, musicBus); }
      if (S.lead) { let at = 0; for (const [m, len] of S.lead[bar]) {
        if (at === row && m) {
          play(B.harpsi, r60(m), t, 0.2, 0.15, 0, musicBus);
          if (len >= 3) play(B.harpsi, r60(m), t + ROW * 0.5, 0.06, 0.15, 0, musicBus);       // a little ornament
          if (S.echo) play(B.pulse, r60(m + 12), t + 3 * ROW, 0.07, -0.4, len * ROW * 0.8, musicBus);
        }
        at += len; } }
      // claws: snaps travel from left to right across each bar, the way a crab walks
      if (SNAPS.includes(row) || (S.snaps > 1 && bar === 3 && row >= 6)) {
        const pan = -0.8 + (row / 11) * 1.6;
        play(B.snap, 0.9 + (row % 2) * 0.25, t, 0.09, pan, 0, musicBus);
        if (S.snaps > 1 && bar === 3 && row >= 6) play(B.snap, 1.1, t + ROW / 2, 0.06, pan + 0.07, 0, musicBus);
      }
      if (S.grumble && (bar === 1 || bar === 3) && row === 6) play(B.grumble, r36(c.bass + 12) * 0.5, t, 0.32, 0.2, 0, musicBus);
      if (S.drums) {
        if (row === 0 || (row === 7 && S.drums > 1)) play(B.kick, 0.95, t, 0.42, 0, 0, musicBus);
        if (row === 4 || row === 8) play(B.clap, 1, t, row === 4 ? 0.13 : 0.08, 0.15, 0, musicBus);
        if (row % 4 === 2) play(B.hat, 1.2, t, 0.06, 0.35, 0, musicBus);
        if (S.drums > 1 && row % 2 === 1) play(B.shaker, 1, t, 0.025, -0.25, 0, musicBus);
      }
    },
  };

  // ── Song 4, the deep: barely music. A cold drone, gurgles, and a slow glassy scale climbing and falling ──
  const DSC = [62, 64, 65, 69, 71, 72, 76, 77];             // D dorian, a little lost
  const DEEP = {
    bpm: 50,
    sec: {
      still: { drone: [38, 45], up: false, down: false },
      rise:  { drone: [38, 45], up: true },
      fall:  { drone: [36, 43], down: true },
      low:   { drone: [34, 41], up: true, low: true },
    },
    order: ['still', 'rise', 'fall', 'still', 'low', 'fall'],
    row(t, S, bar, row) {
      if (row === 0 && bar % 2 === 0) S.drone.forEach((m, i) => play(B.pad, r60(m + 12), t, 0.11, i ? 0.4 : -0.4, 30 * ROW, musicBus));
      if ((S.up || S.down) && row % 4 === 0) {
        const k = bar * 4 + row / 4, idx = S.up ? k % DSC.length : (DSC.length - 1 - k % DSC.length), m = DSC[idx] - (S.low ? 12 : 0);
        if ((k * 5) % 7 !== 3) {
          play(B.glass, r60(m), t, 0.085, -0.5 + idx / 7, 3.5 * ROW, musicBus);
          play(B.glass, r60(m + 12), t + 3 * ROW, 0.03, 0.5 - idx / 7, 2 * ROW, musicBus);    // a ghost of it, an octave up
        }
      }
      if (Math.random() < 0.07) play(B.gurgle, 0.7 + Math.random() * 0.8, t, 0.11, Math.random() * 1.6 - 0.8, 0, musicBus);
    },
  };


  // ── Song 5, the shore: the race. Everything he's heard so far, flat out at 150 ──
  // The jungle's D minor and its flute tune, the city's electric piano and syncopated bass, the palace's
  // acid arp, harpsichord and crab snaps, the deep's glass scale in the breakdown, over a four-on-the-floor kick.
  const GSC = [62, 65, 67, 69, 74, 77, 79, 81];              // the deep's glass, retuned to sit on these chords
  const ACID16 = [0, 3, 1, 4, 2, 3, 0, 5, 0, 3, 1, 4, 5, 2, 3, 1];
  const SHORE_SONG = {
    bpm: 150,
    sec: {
      intro: { ch: ['Dm','Dm','Bb','C'], kick: true, acid: true },
      A:     { ch: ['Dm','Bb','Gm','A'], kick: true, acid: true, harp: true, lead: MEL_A, clap: true },
      B:     { ch: ['Dm','F','C','A'],   kick: true, harp: true, lead: MEL_B, clap: true, keys: true, snaps: true, harpsi: true },
      A2:    { ch: ['Dm','Bb','Gm','A'], kick: true, acid: true, harp: true, lead: MEL_A, clap: true, keys: true, snaps: true, oct: true },
      brk:   { ch: ['Bb','C','Dm','A'],  glass: true, roll: true, keys: true },
      C:     { ch: ['Bb','C','Dm','Dm'], kick: true, acid: true, lead: MEL_C, clap: true, harpsi: true, oct: true },
    },
    order: ['intro','A','B','A2','brk','C'],
    row(t, S, bar, row) {
      const pl = (b, r, tt, v, pan, d, dst) => play(b, r, tt, v * 0.74, pan, d, dst);
      const c = CH[S.ch[bar]], beat = row % 4 === 0;
      // drive: kick on every beat, octave-jumping sub bass on the off-beats
      if (S.kick && beat) pl(B.kick, 1, t, 0.48, 0, 0, musicBus);
      if (S.kick || S.glass) { if (row % 2 === 0) pl(B.sub, r36(c.bass + 12 + (row % 4 === 2 ? 12 : 0)), t, row % 4 === 2 ? 0.26 : 0.34, 0, 1.6 * ROW, musicBus); }
      else if (row === 0) pl(B.sub, r36(c.bass + 12), t, 0.34, 0, 14 * ROW, musicBus);
      if (S.clap && (row === 4 || row === 12)) pl(B.clap, 1, t, 0.15, 0.1, 0, musicBus);
      if (S.kick) { if (row % 4 === 2) pl(B.hat, 1.1, t, 0.08, 0.35, 0, musicBus); pl(B.shaker, 1, t, beat ? 0.03 : 0.018, -0.3, 0, musicBus); }
      if (S.kick && bar === 3 && row >= 12) pl(B.snare, 1 + (row - 12) * 0.05, t, 0.08 + (row - 12) * 0.03, 0, 0, musicBus);   // fill into the next phrase
      // the jungle: harp arpeggio and the flute tune, now heroic
      if (S.harp) pl(B.harp, r60(c.arp[ARP[row]]), t, beat ? 0.1 : 0.06, -0.55, 0, musicBus);
      if (S.lead) { let at = 0; for (const [m, len] of S.lead[bar]) { if (at === row && m) {
        pl(B.lead, r60(m), t, 0.15, 0.3, len * ROW * 0.85, musicBus);
        pl(B.pulse, r60(m + (S.oct ? 12 : 0)), t, S.oct ? 0.07 : 0.06, -0.3, len * ROW * 0.8, musicBus);
        if (S.harpsi) pl(B.harpsi, r60(m - 12), t, 0.1, 0.45, 0, musicBus); }
        at += len; } }
      // the palace: acid arp and crab snaps scuttling across
      if (S.acid) { const tones = [c.pad[0] - 12, c.pad[1] - 12, c.pad[2] - 12, c.pad[0], c.pad[1], c.pad[2]];
        pl(B.acid, Math.pow(2, (tones[ACID16[row]] - 48) / 12), t, beat ? 0.11 : 0.065, 0.45 * Math.sin(bar * 2 + row * 0.4), 0, musicBus); }
      if (S.snaps && (row === 3 || row === 7 || row === 11 || row === 14)) pl(B.snap, 0.95 + (row & 1) * 0.2, t, 0.08, -0.8 + row / 15 * 1.6, 0, musicBus);
      // the city: electric piano stabs on the off-beats
      if (S.keys && (row === 2 || row === 6 || row === 10 || row === 14)) c.pad.forEach((m, i) => pl(B.epiano, r60(m), t + i * 0.006, 0.04, -0.3 + i * 0.3, 1.5 * ROW, musicBus));
      // the deep: its glass scale climbing in the breakdown, a snare roll lifting back into the race
      if (S.glass && row % 2 === 0) { const k = bar * 8 + row / 2, m = GSC[k % GSC.length] + (k >= 16 ? 12 : 0); pl(B.glass, r60(m), t, 0.07, -0.6 + (k % 8) / 6, 2 * ROW, musicBus); }
      if (S.roll && bar === 3) pl(B.snare, 1 + row * 0.03, t, 0.04 + row * 0.012, 0, 0, musicBus);
      if (S.roll && bar === 3 && row % 2 === 1) pl(B.snare, 1 + row * 0.03, t + ROW / 2, 0.03 + row * 0.01, 0, 0, musicBus);
    },
  };


  // ── Song 6, the mountain: a climbing tune that thins out with the air ──
  // At the foot: drums, a pulsing bass, the harp and a rising flute tune. Higher up the drums drop away,
  // then the bass, then the harp. Near the summit only the wind and a thin echo of the jungle's tune remain,
  // and under everything a heartbeat fades in, thumping harder when his breath runs short.
  const MT = { alt: 0, air: 1, high: false };
  const MTM_A = [[[62,2],[65,2],[69,4],[67,2],[69,2],[72,4]], [[70,6],[69,2],[67,8]], [[65,2],[67,2],[69,4],[74,4],[72,4]], [[69,12],[0,4]]];
  const MTM_B = [[[74,4],[72,2],[74,2],[77,8]], [[76,4],[74,4],[72,8]], [[70,4],[72,4],[74,4],[77,4]], [[76,12],[73,4]]];
  const MOUNTAIN_SONG = {
    bpm: 96,
    sec: {
      A: { ch: ['Dm','C','Bb','C'], lead: MTM_A },
      B: { ch: ['Dm','F','Gm','A'], lead: MTM_B },
      C: { ch: ['Bb','C','Dm','A'], lead: MTM_A },
    },
    order: ['A','B','A','C'],
    row(t, S, bar, row) {
      const a = MT.alt, f = (lo, hi) => Math.max(0, Math.min(1, (hi - a) / (hi - lo)));   // 1 below lo, 0 above hi
      const c = CH[S.ch[bar]], beat = row % 4 === 0;
      const dr = f(0.3, 0.5), bs = f(0.48, 0.68), hp = f(0.58, 0.8), pd = 0.35 + 0.65 * f(0.3, 0.95);
      if (row === 0) { if (bar === 0) MT.high = a > 0.8;
        c.pad.forEach(m => play(B.pad, r60(m), t, 0.08 * pd, 0.5, 16 * ROW, musicBus)); }
      if (bs > 0 && row % 2 === 0) play(B.sub, r36(c.bass + 12 + (row % 4 === 2 ? 12 : 0)), t, (row % 4 === 2 ? 0.16 : 0.26) * bs, 0, 1.6 * ROW, musicBus);
      if (hp > 0) play(B.harp, r60(c.arp[ARP[row]]), t, (beat ? 0.12 : 0.075) * hp, -0.5, 0, musicBus);
      if (dr > 0) {
        if (row === 0 || row === 8 || row === 10) play(B.kick, 1, t, 0.42 * dr, 0, 0, musicBus);
        if (row === 4 || row === 12) play(B.snare, 1, t, 0.15 * dr, 0.1, 0, musicBus);
        if (row % 2 === 0) play(B.hat, 1, t, (row % 4 === 2 ? 0.08 : 0.04) * dr, -0.3, 0, musicBus);
      }
      const L = MT.high ? MEL_C : S.lead;
      let at = 0; for (const [m, len] of L[bar]) { if (at === row && m) {
        if (MT.high) play(B.pulse, r60(m + 12), t, 0.05, 0.2, len * ROW * 0.6, musicBus);          // alone up here
        else play(B.lead, r60(m), t, 0.17 * (0.55 + 0.45 * f(0.6, 0.8)), 0.35, len * ROW * 0.9, musicBus); }
        at += len; }
      const hb = Math.max(0, Math.min(1, (a - 0.4) / 0.45)), hv = 0.3 * hb * (MT.air < 0.3 ? 1.6 : 1);
      if (hv > 0 && row % 4 === 0) play(B.heart, 1, t, hv, 0, 0, musicBus);
      if (hv > 0 && row % 4 === 1) play(B.heart, 1.18, t, hv * 0.6, 0, 0, musicBus);
      if (hv > 0 && MT.air < 0.3 && row % 4 === 2) play(B.heart, 1, t, hv * 0.8, 0, 0, musicBus);   // racing
      if (hv > 0 && MT.air < 0.3 && row % 4 === 3) play(B.heart, 1.18, t, hv * 0.5, 0, 0, musicBus);
    },
  };
  function mountainAir(alt, air) {   // the game tells the music how high he is and how much breath he has
    MT.alt = alt; MT.air = air;
    const g = ambGains.mountain; if (g && ac && want === 'mountain') g.gain.setTargetAtTime(g.level * (0.3 + alt * 1.2), ac.currentTime, 0.8);
  }


  // ── Song 7, the belly: a cathedral of a machine. A slow organ chorale far below, the odd glassy note, iron clanking
  // somewhere in the dark, and the giant's own heartbeat (played by the game on every beat, so it never drifts from the valves)
  const BELLY = {
    bpm: 80,
    sec: { A: { ch: ['Dm','Bb','Gm','A'] }, B: { ch: ['Dm','C','Bb','A'] } },
    order: ['A','B'],
    row(t, S, bar, row) {
      const c = CH[S.ch[bar]];
      if (row === 0) c.pad.forEach((m, i) => { play(B.organ, r60(m - 12), t, 0.05, i ? 0.4 : -0.4, 15 * ROW, musicBus); play(B.pad, r60(m - 24), t, 0.04, 0, 16 * ROW, musicBus); });
      if (row === 0 || row === 10) play(B.sub, r36(c.bass + 12), t, 0.18, 0, 5 * ROW, musicBus);
      if (row === 12 && bar % 2 === 1) play(B.lever, 0.45 + bar * 0.05, t, 0.05, bar === 1 ? 0.7 : -0.7, 0, musicBus);   // iron, far off in the works
      if (row % 4 === 2 && ((bar * 7 + row) % 5) < 2) play(B.glass, r60(c.arp[(bar * 3 + row) % 5] + 12), t, 0.035, Math.sin(bar + row) * 0.6, 3 * ROW, musicBus);
    },
  };

  // ── Song 8, the chase: down the leg after the King. A sub bass pulsing in sixteenths like a racing pulse, four on the floor,
  // the palace's acid line and crab snaps (they're his crabs), and over it a stabbing three-note figure that climbs each phrase.
  // The game feeds it two things: how close you are to losing him (danger: more hats, an alarm stab, the lead an octave up),
  // and how near the Queen is (queen: the drive falls away to a slow, enormous kick, a low drone and her heartbeat).
  const CHS = { danger: 0, queen: 0 };
  const CHM_A = [[[74,2],[74,2],[77,2],[74,2],[0,2],[72,2],[74,4]], [[70,2],[70,2],[74,2],[70,2],[0,2],[69,2],[70,4]], [[72,2],[72,2],[76,2],[72,2],[0,2],[71,2],[72,4]], [[73,4],[76,4],[79,4],[81,4]]];
  const CHM_B = [[[81,6],[79,2],[77,4],[76,4]], [[77,6],[74,2],[70,8]], [[79,6],[77,2],[76,4],[72,4]], [[73,6],[76,2],[81,8]]];
  const KINGM = [[[50,4],[50,2],[53,2],[57,8]], [[46,4],[46,2],[50,2],[53,8]], [[48,4],[48,2],[52,2],[55,8]], [[57,4],[55,4],[53,4],[49,4]]];   // his pompous march, in the bass
  const CHASE_SONG = {
    bpm: 158,
    sec: {
      intro: { ch: ['Dm','Dm','Bb','A'], kick: true, roll: true },
      A:     { ch: ['Dm','Bb','C','A'], kick: true, acid: true, lead: CHM_A, clap: true },
      K:     { ch: ['Dm','Bb','C','A'], kick: true, king: true, snaps: true, clap: true, acid: true },
      B:     { ch: ['Dm','Bb','C','A'], kick: true, acid: true, lead: CHM_B, clap: true, snaps: true, stabs: true },
      A2:    { ch: ['Dm','Bb','C','A'], kick: true, acid: true, lead: CHM_A, clap: true, stabs: true, oct: true },
      brk:   { ch: ['Bb','C','Dm','A'], half: true, roll: true, stabs: true },
    },
    order: ['intro','A','K','B','A2','brk'],
    row(t, S, bar, row) {
      const c = CH[S.ch[bar]], beat = row % 4 === 0, d = CHS.danger, q = CHS.queen, drive = 1 - q;
      // the Queen: everything else draws back, and something vast breathes underneath
      if (q > 0.05) {
        if (row === 0 && bar % 2 === 0) [38, 45].forEach((m, i) => play(B.pad, r60(m), t, 0.12 * q, i ? 0.5 : -0.5, 32 * ROW, musicBus));
        if (row === 0 || row === 8) play(B.kick, 0.55, t, 0.5 * q, 0, 0, musicBus);
        if (row === 0 && bar % 2 === 1) play(B.grumble, r36(38) * 0.5, t, 0.3 * q, 0, 0, musicBus);
        if (row === 12 && bar === 3) play(B.glass, r60(63), t, 0.05 * q, 0.6, 6 * ROW, musicBus);                       // a flat second: wrong, cold
      }
      if (drive < 0.05) return;
      const v = x => x * drive;
      // the pulse: sub bass on every sixteenth, accent on the beat, jumping the octave on the off-beat
      if (!S.half || row % 2 === 0) play(B.sub, r36(c.bass + 12 + (row % 4 === 2 ? 12 : 0)), t, v(beat ? 0.3 : row % 2 ? 0.14 : 0.2), 0, 0.9 * ROW, musicBus);
      if (S.kick && beat) play(B.kick, 1, t, v(0.5), 0, 0, musicBus);
      if (S.half && (row === 0 || row === 10)) play(B.kick, 0.9, t, v(0.45), 0, 0, musicBus);
      if (S.clap && (row === 4 || row === 12)) play(B.snare, 1, t, v(0.16), 0.1, 0, musicBus);
      if (S.kick || S.half) { if (row % 4 === 2 || (d > 0.4 && row % 2 === 1)) play(B.hat, 1.15, t, v(0.07 + d * 0.03), 0.35, 0, musicBus);
        play(B.shaker, 1, t, v(beat ? 0.03 : 0.018), -0.3, 0, musicBus); }
      if (S.roll && bar === 3) { play(B.snare, 1 + row * 0.03, t, v(0.03 + row * 0.012), 0, 0, musicBus); if (row >= 8) play(B.snare, 1 + row * 0.03, t + ROW / 2, v(0.02 + row * 0.01), 0, 0, musicBus); }
      if (S.acid) { const tones = [c.pad[0] - 12, c.pad[1] - 12, c.pad[2] - 12, c.pad[0], c.pad[1], c.pad[2]];
        play(B.acid, Math.pow(2, (tones[ACID16[row]] - 48) / 12), t, v(beat ? 0.1 : 0.06), 0.45 * Math.sin(bar * 2 + row * 0.4), 0, musicBus); }
      if (S.stabs && (row === 0 || row === 3 || row === 6 || row === 10)) c.pad.forEach((m, i) => play(B.epiano, r60(m), t + i * 0.005, v(0.05), -0.4 + i * 0.4, 0.8 * ROW, musicBus));
      if (S.snaps && (row === 3 || row === 7 || row === 11 || row === 14)) play(B.snap, 0.95 + (row & 1) * 0.2, t, v(0.08), -0.8 + row / 15 * 1.6, 0, musicBus);
      if (S.king) { let at = 0; for (const [m, len] of KINGM[bar]) { if (at === row) { play(B.grumble, r36(m - 12) * 0.5, t, v(0.3), -0.2, 0, musicBus); play(B.lead, r60(m + 12), t, v(0.1), 0.3, len * ROW * 0.7, musicBus); } at += len; } }
      if (S.lead) { let at = 0; for (const [m, len] of S.lead[bar]) { if (at === row && m) {
        const up = S.oct || d > 0.6 ? 12 : 0;
        play(B.lead, r60(m + up), t, v(0.13), 0.3, len * ROW * 0.8, musicBus);
        play(B.pulse, r60(m - 12 + up), t, v(0.06), -0.3, len * ROW * 0.7, musicBus); }
        at += len; } }
      // losing him: an alarm stab on the off-beats, rising with the danger
      if (d > 0.5 && (row === 2 || row === 6 || row === 10 || row === 14)) play(B.pulse, r60(81 + (row === 14 ? 1 : 0)), t, v(0.05 * (d - 0.3)), 0.6, 0.6 * ROW, musicBus);
    },
  };
  function chaseMood(danger, queen) { CHS.danger = danger; CHS.queen = queen; }

  // ── The court: the Queen's theme. A slow, heavy march in D minor, her claws snapping like castanets.
  // Round one is the night: low and creeping. Round two, the dawn: the drums arrive and it quickens.
  // Round three, the sunrise: and the jungle's own tune from the very first level comes back over it, the hero's tune.
  const QMS = { round: 1, calm: 0 };
  const QUEENM = [[[62,6],[61,2],[62,4],[65,4]], [[64,6],[62,2],[61,8]], [[58,6],[57,2],[58,4],[62,4]], [[61,8],[57,8]]];
  const QUEEN_SONG = {
    bpm: 112,
    sec: { A: { ch: ['Dm','A','Bb','A'] }, B: { ch: ['Gm','Dm','Bb','A'] } },
    order: ['A','A','B','A'],
    row(t, S, bar, row) {
      const R = QMS.round, c = CH[S.ch[bar]], beat = row % 4 === 0, v = x => x * (1 - QMS.calm);
      if (v(1) < 0.05) return;
      // her march: a heavy bass on the beat, a grumble under it
      if (beat) play(B.sub, r36(c.bass + 12), t, v(0.32), 0, 3 * ROW, musicBus);
      if (row === 0 || row === 8) play(B.grumble, r36(c.bass) * 0.5, t, v(0.22), 0, 0, musicBus);
      if (row === 0) c.pad.forEach((m, i) => play(B.pad, r60(m - 12), t, v(0.06), i ? 0.4 : -0.4, 16 * ROW, musicBus));
      // claws like castanets
      if (row === 6 || row === 7 || row === 14) play(B.snap, 0.85 + (row & 1) * 0.15, t, v(0.08), row === 14 ? 0.6 : -0.6, 0, musicBus);
      // her theme, low and dark
      let at = 0; for (const [m, len] of QUEENM[bar]) { if (at === row) play(R === 1 ? B.pulse : B.lead, r60(m - (R === 1 ? 12 : 0)), t, v(R === 1 ? 0.07 : 0.1), -0.25, len * ROW * 0.85, musicBus); at += len; }
      if (R >= 2) {                                   // dawn: the drums come in
        if (row === 0 || row === 10) play(B.kick, 1, t, v(0.42), 0, 0, musicBus);
        if (row === 4 || row === 12) play(B.snare, 1, t, v(0.14), 0.1, 0, musicBus);
        if (row % 2 === 0) play(B.hat, 1.1, t, v(row % 4 === 2 ? 0.07 : 0.04), 0.3, 0, musicBus);
        play(B.acid, Math.pow(2, ([c.pad[0] - 12, c.pad[1] - 12, c.pad[2] - 12, c.pad[0]][row % 4] - 48) / 12), t, v(0.05), 0.4 * Math.sin(row * 0.7), 0, musicBus);
      }
      if (R >= 3) {                                   // sunrise: the jungle's tune, the hero's, high over her march
        at = 0; for (const [m, len] of MEL_A[bar]) { if (at === row && m) { play(B.lead, r60(m + 12), t, v(0.11), 0.35, len * ROW * 0.85, musicBus); play(B.harp, r60(m), t, v(0.08), -0.4, 0, musicBus); } at += len; }
        play(B.harp, r60(c.arp[ARP[row]]), t, v(beat ? 0.07 : 0.045), -0.55, 0, musicBus);
        if (row % 4 === 2) play(B.shaker, 1, t, v(0.03), -0.3, 0, musicBus);
      }
    },
  };
  function queenMood(round, calm) { QMS.round = round; QMS.calm = calm; }
  // the finale: the jungle's tune at last in D major. Home.
  const FMS = { st: 0 };
  const CHF = { D: { pad: [62, 66, 69], arp: [62, 66, 69, 74, 78], bass: 38 }, Bm: { pad: [59, 62, 66], arp: [59, 62, 66, 71, 74], bass: 35 },
    G: { pad: [55, 59, 62], arp: [55, 59, 62, 67, 71], bass: 31 }, A: CH.A };
  const MEL_H = [[[69,4],[74,4],[78,6],[76,2]], [[74,6],[73,2],[71,8]], [[71,4],[74,4],[79,6],[78,2]], [[76,8],[73,4],[76,4]]];
  const FINALE_SONG = {
    bpm: 84,
    sec: { A: { ch: ['D','Bm','G','A'] } },
    order: ['A'],
    row(t, S, bar, row) {
      const c = CHF[S.ch[bar]], st = FMS.st, end = st >= 3;
      if (row === 0) { c.pad.forEach((m, i) => play(B.pad, r60(m), t, 0.09, i ? 0.5 : -0.5, 16 * ROW, musicBus)); play(B.bass, r36(c.bass), t, end ? 0.2 : 0.36, 0.2, 7 * ROW, musicBus); }
      if (row === 8 && !end) play(B.bass, r36(c.bass), t, 0.28, 0.2, 6 * ROW, musicBus);
      play(B.harp, r60(c.arp[ARP[row]]), t, row % 4 === 0 ? 0.15 : 0.1, -0.5, 0, musicBus);
      if (st >= 1) { let at = 0; for (const [m, len] of MEL_H[bar]) { if (at === row) { play(B.lead, r60(m), t, end ? 0.12 : 0.18, 0.4, len * ROW * 0.92, musicBus); if (st === 2) play(B.harp, r60(m + 12), t, 0.08, -0.3, 0, musicBus); } at += len; } }
      if (st === 2) {
        if (row === 0 || row === 10) play(B.kick, 1, t, 0.45, 0, 0, musicBus);
        if (row === 4 || row === 12) play(B.snare, 1, t, 0.16, 0.1, 0, musicBus);
        if (row % 2 === 0) play(B.hat, 1, t, row % 4 === 2 ? 0.08 : 0.04, -0.3, 0, musicBus);
        if (row % 4 === 2) play(B.shaker, 1, t, 0.04, 0.3, 0, musicBus);
      }
    },
  };
  function finaleMood(st) { FMS.st = st; }

  // ── The opening: the cockpit plays the home tune, softly, on the electric piano: the same tune the finale plays in full.
  // The alarm cuts it dead. Then a cold drone with a wrong note in it, a rising dread as he turns for the planet, and,
  // over the panorama of the new world, the first sad chords of the jungle.
  const IMS = { st: 0 };
  const INTRO_SONG = {
    bpm: 72,
    sec: { A: { ch: ['D','Bm','G','A'] } }, order: ['A'],
    row(t, S, bar, row) {
      const st = IMS.st;
      if (st === 0) {                                               // course home: the tune he's been humming for three years
        const c = CHF[S.ch[bar]];
        if (row === 0) { c.pad.forEach((m, i) => play(B.epiano, r60(m), t, 0.07, i ? 0.4 : -0.4, 14 * ROW, musicBus)); play(B.sub, r36(c.bass), t, 0.16, 0, 7 * ROW, musicBus); }
        if (row === 8) c.pad.forEach((m, i) => play(B.epiano, r60(m), t, 0.04, i ? 0.4 : -0.4, 6 * ROW, musicBus));
        let at = 0; for (const [m, len] of MEL_H[bar]) { if (at === row) play(B.epiano, r60(m), t, 0.11, 0.2, len * ROW * 0.9, musicBus); at += len; }
      } else if (st === 1) {                                        // the alarm: the tune is gone. a drone, and a flat second grinding on it
        if (row === 0) { play(B.pad, r60(38), t, 0.08, 0, 16 * ROW, musicBus); play(B.pad, r60(39), t, 0.035, 0.5, 16 * ROW, musicBus); }
        if (row % 8 === 4) play(B.pulse, r60(75), t, 0.035, (row & 8) ? 0.5 : -0.5, 2 * ROW, musicBus);
        if (row === 0 || row === 6) play(B.sub, r36(38), t, 0.2, 0, 3 * ROW, musicBus);
      } else if (st === 2) {                                        // the turn and the dive: a slow climb of dread, the drum of his own heart
        const lift = [0, 1, 3, 5][bar];
        if (row === 0) [50, 53, 57].forEach((m, i) => play(B.pad, r60(m + lift), t, 0.07, i - 1, 16 * ROW, musicBus));
        if (row % 4 === 0) play(B.heart, 1, t, 0.3, 0, 0, musicBus);
        if (row % 2 === 0) play(B.sub, r36(38 + lift), t, row % 4 === 0 ? 0.22 : 0.12, 0, ROW, musicBus);
        if (row % 4 === 2) play(B.glass, r60(74 + lift + (row & 4 ? 3 : 0)), t, 0.03, Math.sin(row) * 0.6, 2 * ROW, musicBus);
      } else {                                                      // a new world: the jungle's chords, very quiet. The story begins.
        const c = CH[['Dm','Bb','Dm','A'][bar]];
        if (row === 0) c.pad.forEach((m, i) => play(B.pad, r60(m), t, 0.07, i ? 0.5 : -0.5, 16 * ROW, musicBus));
        if (row % 2 === 0) play(B.harp, r60(c.arp[ARP[row]]), t, 0.08, -0.4, 0, musicBus);
      }
    },
  };
  function introMood(st) { IMS.st = st; }

  // ── The heart: a music box, broken. At first only a few glassy notes, stumbling; every line he mends brings back a voice:
  // the pads, then the harp, then the bass, and when the fourth line is mended the melody comes back whole.
  const HMS = { n: 0 };
  const CHH = { Em: { pad: [64, 67, 71], arp: [64, 67, 71, 76, 79], bass: 40 }, C: { pad: [60, 64, 67], arp: [60, 64, 67, 72, 76], bass: 36 },
    Am: { pad: [57, 60, 64], arp: [57, 60, 64, 69, 72], bass: 33 }, B: { pad: [59, 63, 66], arp: [59, 63, 66, 71, 75], bass: 35 } };
  const MEL_HR = [[[76,4],[79,4],[83,6],[81,2]], [[79,6],[76,2],[72,8]], [[72,4],[76,4],[81,6],[79,2]], [[78,8],[75,4],[71,4]]];
  const HEART_SONG = {
    bpm: 92,
    sec: { A: { ch: ['Em','C','Am','B'] } }, order: ['A'],
    row(t, S, bar, row) {
      const n = HMS.n, c = CHH[S.ch[bar]];
      // the music box: always there, but with notes missing until it's mended
      const box = [0, 2, 1, 3, 2, 4, 3, 1, 0, 2, 1, 3, 2, 4, 3, 2][row];
      const missing = ((bar * 16 + row) * 7) % 10 < (4 - n) * 2;
      if (row % 2 === 0 && !missing) play(B.glass, r60(c.arp[box] + 12), t, 0.05, 0.3 * Math.sin(row), 2 * ROW, musicBus);
      if (n >= 1 && row === 0) c.pad.forEach((m, i) => play(B.pad, r60(m - 12), t, 0.06, i ? 0.45 : -0.45, 16 * ROW, musicBus));
      if (n >= 2) play(B.harp, r60(c.arp[ARP[row]]), t, row % 4 === 0 ? 0.08 : 0.05, -0.5, 0, musicBus);
      if (n >= 3 && (row === 0 || row === 8)) play(B.bass, r36(c.bass), t, 0.3, 0.2, 6 * ROW, musicBus);
      if (n >= 4) { let at = 0; for (const [m, len] of MEL_HR[bar]) { if (at === row) play(B.lead, r60(m - 12), t, 0.15, 0.35, len * ROW * 0.9, musicBus); at += len; } }
    },
  };
  function heartMood(n) { HMS.n = n; }

  // ── The foot: the Queen's march, heard through the giant's flesh. Muffled and far at first, an octave down;
  // nearer and clearer as he walks towards her door. The giant's own heart, slow, far above.
  const FTS = { near: 0 };
  const FOOT_SONG = {
    bpm: 112,
    sec: { A: { ch: ['Dm','A','Bb','A'] } }, order: ['A'],
    row(t, S, bar, row) {
      const c = CH[S.ch[bar]], v = 0.35 + FTS.near * 0.65;
      if (row === 0 && bar % 2 === 0) play(B.heart, 0.7, t, 0.28, 0, 0, musicBus);
      if (row === 4 && bar % 2 === 0) play(B.heart, 0.82, t, 0.14, 0, 0, musicBus);
      if (row % 4 === 0) play(B.sub, r36(c.bass), t, 0.2 * v, 0, 3 * ROW, musicBus);                     // her march, through the wall
      if (row === 0 || row === 8) play(B.grumble, r36(c.bass) * 0.5, t, 0.12 * v, 0, 0, musicBus);
      if (FTS.near > 0.3 && (row === 6 || row === 7 || row === 14)) play(B.snap, 0.7, t, 0.04 * v, 0, 0, musicBus);
      if (FTS.near > 0.55) { let at = 0; for (const [m, len] of QUEENM[bar]) { if (at === row) play(B.pulse, r60(m - 24), t, 0.05 * v, 0, len * ROW * 0.8, musicBus); at += len; } }
      if (row === 0 && bar === 0) play(B.pad, r60(38), t, 0.05, 0, 60 * ROW, musicBus);
    },
  };
  function footMood(near) { FTS.near = near; }

  // ── The Queen's grab: panic. Her claws snapping in double time, a grinding pulse, everything squeezing tighter.
  // Then, as the giant's hand comes down, it all falls away to one great chord, swelling: help is here.
  const GMS = { st: 0 };
  const GRAB_SONG = {
    bpm: 132,
    sec: { A: { ch: ['Dm','Dm','Bb','A'] } }, order: ['A'],
    row(t, S, bar, row) {
      const c = CH[S.ch[bar]];
      if (GMS.st === 0) {
        play(B.sub, r36(c.bass + (row % 4 === 2 ? 12 : 0)), t, row % 4 === 0 ? 0.3 : 0.16, 0, ROW * 0.9, musicBus);
        if (row % 2 === 1) play(B.snap, 1 + (row & 2) * 0.05, t, 0.07, (row & 4) ? 0.6 : -0.6, 0, musicBus);
        if (row === 0) { c.pad.forEach((m, i) => play(B.pulse, r60(m), t, 0.05, i - 1, 14 * ROW, musicBus)); play(B.pad, r60(c.pad[0] + 1), t, 0.04, 0, 16 * ROW, musicBus); }
        if (row === 0 || row === 8) play(B.kick, 1, t, 0.4, 0, 0, musicBus);
        if (row === 12 && bar === 3) play(B.grumble, 0.6, t, 0.2, 0, 0, musicBus);
      } else {                                                      // the hand: silence, then one D major chord that keeps on growing
        if (row === 0 && bar % 2 === 0) [50, 57, 62, 66, 69].forEach((m, i) => play(B.pad, r60(m), t, 0.08, (i - 2) * 0.3, 32 * ROW, musicBus));
        if (row % 4 === 0) play(B.harp, r60([74, 78, 81, 86][(row >> 2)]), t, 0.06, 0.4, 0, musicBus);
      }
    },
  };
  function grabMood(st) { GMS.st = st; }

  const SONGS = { jungle: JUNGLE, city: CITY, palace: PALACE, deep: DEEP, shore: SHORE_SONG, mountain: MOUNTAIN_SONG, belly: BELLY, chase: CHASE_SONG, foot: FOOT_SONG, queen: QUEEN_SONG, finale: FINALE_SONG,
    intro: INTRO_SONG, heart: HEART_SONG, grab: GRAB_SONG };
  let song = JUNGLE, want = 'jungle', sec = 0, bar = 0, row = 0, next = 0;
  function scheduleRow(t) { song.row(t, song.sec[song.order[sec]], bar, row); }
  function advance() {
    if (++row === (song.rows || 16)) { row = 0; if (++bar === 4) { bar = 0; sec = (sec + 1) % song.order.length; } }
  }
  let ambGains = {};
  function applySong() {   // swap tune and ambience; the new song starts from its intro
    song = SONGS[want]; ROW = 60 / song.bpm / 4; sec = 0; bar = 0; row = 0;
    if (ac) { next = ac.currentTime + 0.15;
      for (const k in ambGains) ambGains[k].gain.setTargetAtTime(k === want ? ambGains[k].level : 0, ac.currentTime, 0.6); }
  }
  function setSong(name) { if (!SONGS[name] || (name === want && song === SONGS[name])) return; want = name; if (ac) applySong(); }
  let nextCall = 0;
  function tick() {
    const now = ac.currentTime;
    if (next < now) next = now + 0.05;
    while (next < now + 0.2) { if (musicOn) scheduleRow(next); next += ROW; advance(); }
    if (now > nextCall && want === 'city') { // a ship's horn somewhere across the water
      nextCall = now + 18 + Math.random() * 16;
      const t = now + 0.1, f = 55 + Math.random() * 20, p = panner(), g = ac.createGain();
      p.pan.value = Math.random() * 1.4 - 0.7;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 0.6); g.gain.setValueAtTime(0.03, t + 1.8); g.gain.linearRampToValueAtTime(0, t + 3.2);
      for (const k of [1, 1.5, 2.01]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * k;
        const lpf = ac.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 320; o.connect(lpf); lpf.connect(g); o.start(t); o.stop(t + 3.4); }
      g.connect(p); p.connect(ambBus); p.connect(revSend);
    }
    if (now > nextCall && want === 'deep') { // somewhere in the rock, something is drilling
      nextCall = now + 9 + Math.random() * 12;
      const s2 = ac.createBufferSource(), g = ac.createGain(), p = panner();
      s2.buffer = B.drill; s2.playbackRate.value = 0.7 + Math.random() * 0.6; g.gain.value = 0.09 + Math.random() * 0.06; p.pan.value = Math.random() * 1.6 - 0.8;
      s2.connect(g); g.connect(p); p.connect(ambBus); p.connect(revSend); s2.start(now + 0.1);
    }
    if (now > nextCall && want === 'palace') { // the old building groans somewhere above
      nextCall = now + 14 + Math.random() * 14;
      const t = now + 0.1, o = ac.createOscillator(), g = ac.createGain(), p = panner(), lpf = ac.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(48 + Math.random() * 20, t); o.frequency.linearRampToValueAtTime(36, t + 2.4);
      lpf.type = 'lowpass'; lpf.frequency.value = 180; p.pan.value = Math.random() * 1.4 - 0.7;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035, t + 0.8); g.gain.linearRampToValueAtTime(0, t + 2.6);
      o.connect(lpf); lpf.connect(g); g.connect(p); p.connect(ambBus); p.connect(revSend); o.start(t); o.stop(t + 2.8);
    }
    if (now > nextCall) { // distant alien call
      nextCall = now + 7 + Math.random() * 9;
      const o = ac.createOscillator(), g = ac.createGain(), p = panner(), t = now + 0.1, f = 700 + Math.random() * 500;
      o.type = 'sine'; p.pan.value = Math.random() * 1.6 - 0.8;
      for (let k = 0; k < 2; k++) {
        const s = t + k * 0.45;
        o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f * 1.8, s + 0.12); o.frequency.exponentialRampToValueAtTime(f * 0.8, s + 0.35);
        g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.025, s + 0.05); g.gain.linearRampToValueAtTime(0, s + 0.38);
      }
      o.connect(g); g.connect(p); p.connect(ambBus); p.connect(revSend); o.start(t); o.stop(t + 1);
    }
  }

  // older Safari lacks StereoPanner: fall back to a plain gain node (mono, but it plays)
  function panner() {
    if (ac.createStereoPanner) return ac.createStereoPanner();
    const g = ac.createGain(); g.pan = { value: 0 }; return g;
  }
  // iPhones on silent mute Web Audio. Asking for the 'playback' audio session (newer iOS),
  // and looping a silent <audio> element from inside the tap (older iOS), puts the page in
  // media mode, which ignores the silent switch like a video would.
  let silentEl = null;
  function mediaMode() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try {
      if (!silentEl) {
        const n = 4410, buf = new ArrayBuffer(44 + n), v = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
        w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
        v.setUint32(24, 22050, true); v.setUint32(28, 22050, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
        for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);                 // 8-bit silence
        silentEl = document.createElement('audio');
        silentEl.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
        silentEl.loop = true; silentEl.setAttribute('playsinline', ''); silentEl.volume = 0.01;
      }
      if (silentEl.paused) { const pr = silentEl.play(); if (pr && pr.catch) pr.catch(() => {}); }
    } catch (e) {}
  }
  function unlock() { // a silent one-sample blip inside the gesture wakes iOS audio
    try { const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0); } catch (e) {}
  }
  function start() {
    mediaMode();
    if (ac) { if (ac.state !== 'running') { ac.resume(); unlock(); } return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    unlock(); if (ac.state !== 'running') ac.resume();
    master = ac.createGain(); master.gain.value = 0.7; master.connect(ac.destination);
    const rv = reverb(); revSend = ac.createGain(); revSend.gain.value = 0.35; revSend.connect(rv); rv.connect(master);
    musicBus = ac.createGain(); musicBus.gain.value = 0.6; musicBus.connect(master); musicBus.connect(revSend);
    sfxBus = ac.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(master);
    const sfxRev = ac.createGain(); sfxRev.gain.value = 0.25; sfxBus.connect(sfxRev); sfxRev.connect(revSend);
    ambBus = ac.createGain(); ambBus.gain.value = 1; ambBus.connect(master);
    build();
    const loop = (b, level, name) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
      const g = ac.createGain(); g.level = level; g.gain.value = want === name ? level : 0; s.connect(g); g.connect(ambBus); s.start(); ambGains[name] = g; };
    loop(B.crickets, 0.018, 'jungle');
    loop(B.rain, 0.05, 'city');
    loop(B.drips, 0.09, 'palace');
    loop(B.deepamb, 0.1, 'deep');
    loop(B.waves, 0.09, 'shore');
    loop(B.wind, 0.12, 'mountain');
    applySong();
    next = ac.currentTime + 0.1; nextCall = ac.currentTime + 4;
    setInterval(tick, 25);
  }

  const VOL = { jump: 0.25, land: 0.35, step: 0.12, drop: 0.25, orb: 0.22, scrap: 0.2, splash: 0.35, win: 0.35, chute: 0.3, pinch: 0.3, stomp: 0.35, alarm: 0.22, crash: 0.4, lever: 0.35, rumble: 0.6, swim: 0.18, flick: 0.3, o2: 0.22, heart: 0.55 };
  function sfx(name, r) {
    if (!ac || ac.state !== 'running') return;
    const rate = r ? r : name === 'step' ? 0.85 + Math.random() * 0.3 : name === 'scrap' ? 0.9 + Math.random() * 0.2 : name === 'orb' ? 0.97 + Math.random() * 0.06 : 1;
    play(B[name], rate, ac.currentTime, VOL[name], 0, 0, sfxBus);
  }
  // rain: a loop of soft noise through a lowpass. Muffled when he's indoors and the rain is on the other side of a wall.
  let rainSrc = null, rainLP = null, rainG = null;
  function rain(v, muffle) {
    if (!ac) return;
    if (!rainSrc) {
      const n = SR * 2, b = ac.createBuffer(1, n, SR), d = b.getChannelData(0); let p = 0;
      for (let i = 0; i < n; i++) { p = p * 0.55 + (Math.random() * 2 - 1) * 0.45; d[i] = p + (Math.random() < 0.0015 ? (Math.random() - 0.5) * 1.6 : 0); }   // a hiss, with drops in it
      rainSrc = ac.createBufferSource(); rainSrc.buffer = b; rainSrc.loop = true;
      rainLP = ac.createBiquadFilter(); rainLP.type = 'lowpass'; rainLP.frequency.value = 2400;
      rainG = ac.createGain(); rainG.gain.value = 0;
      rainSrc.connect(rainLP); rainLP.connect(rainG); rainG.connect(ambBus); rainSrc.start();
    }
    rainLP.frequency.setTargetAtTime(muffle ? 420 : 2600, ac.currentTime, 0.15);
    rainG.gain.setTargetAtTime(v * 0.32, ac.currentTime, 0.35);
  }
  let duckK = 0;
  function duck(k) { duckK = k; if (ac && musicOn) musicBus.gain.setTargetAtTime(0.6 * (1 - k), ac.currentTime, 0.4); }
  function toggleMusic() {
    musicOn = !musicOn;
    if (ac) musicBus.gain.setTargetAtTime(musicOn ? 0.6 * (1 - duckK) : 0, ac.currentTime, 0.1);
    return musicOn;
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ac && ac.state !== 'running') ac.resume().catch(() => {}); });
  return { start, sfx, toggleMusic, duck, rain, setSong, mountainAir, chaseMood, queenMood, finaleMood, introMood, heartMood, footMood, grabMood, get running() { return !!ac && ac.state === 'running'; } };
})();
