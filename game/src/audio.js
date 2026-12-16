// Clockwork Conservatory — every sound is synthesized live with WebAudio.
// No audio files, no network: a tiny brass-and-glass instrument kit.

let ctx = null;
let master = null;
let muted = false;
let ambienceTimer = 0;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp); comp.connect(ctx.destination);
  return true;
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.linearRampToValueAtTime(m ? 0 : 0.55, ctx.currentTime + 0.08);
}
export function isMuted() { return muted; }
export function unlockAudio() { ensure(); }

// One plucked note: triangle body + a whisper of sine an octave up, fast decay.
function pluck(freq, t, dur, vol, type = 'triangle') {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.05);
}

// A struck brass bell: inharmonic partials, long shimmer.
function bell(freq, t, vol) {
  for (const [mult, amp, dur] of [[1, 1, 1.4], [2.76, 0.45, 0.9], [5.4, 0.18, 0.45]]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq * mult;
    g.gain.setValueAtTime(vol * amp, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5];

export const sfx = {
  click() { if (!ensure()) return; pluck(740, ctx.currentTime, 0.12, 0.16, 'sine'); },
  hover() { if (!ensure()) return; pluck(1180, ctx.currentTime, 0.06, 0.045, 'sine'); },
  // Found: a music-box note that climbs the pentatonic scale with the streak.
  found(streak) {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const note = PENTA[Math.min(streak, PENTA.length - 1)];
    bell(note, t, 0.34);
    pluck(note * 2, t + 0.02, 0.35, 0.10, 'sine');
    if (streak >= 3) pluck(note * 1.5, t + 0.07, 0.4, 0.12);
  },
  wrong() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(196, t);
    o.frequency.exponentialRampToValueAtTime(130, t + 0.22);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    o.connect(f); f.connect(g); g.connect(master);
    o.start(t); o.stop(t + 0.3);
    pluck(98, t, 0.3, 0.16, 'square'); // a dull clockwork clunk underneath
  },
  hint() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    [1567.98, 2093.0, 2637.0].forEach((f, i) => bell(f, t + i * 0.09, 0.14));
  },
  tick() { if (!ensure()) return; pluck(1560, ctx.currentTime, 0.05, 0.05, 'square'); },
  star(i) { if (!ensure()) return; bell(PENTA[3 + i], ctx.currentTime, 0.3); },
  win() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      bell(f, t + i * 0.13, 0.3);
      pluck(f / 2, t + i * 0.13, 0.7, 0.12);
    });
    // a soft gear-whirr flourish at the end
    for (let i = 0; i < 8; i++) pluck(2200 + i * 160, t + 0.95 + i * 0.045, 0.08, 0.05, 'square');
  },
  unlock() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    [880, 1108.7, 1318.5, 1760].forEach((f, i) => bell(f, t + i * 0.1, 0.22));
  },
  page() { // turning a page in the collection album: filtered noise sweep
    if (!ensure()) return;
    const t = ctx.currentTime, len = ctx.sampleRate * 0.25;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(600, t);
    f.frequency.exponentialRampToValueAtTime(2400, t + 0.22);
    const g = ctx.createGain(); g.gain.value = 0.16;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t);
  },
};

// Gentle glasshouse ambience: an occasional distant chime or drip while playing.
// Called once per frame; internally throttled, silent until audio is unlocked.
export function ambience(nowMs) {
  if (!ctx || muted || nowMs < ambienceTimer) return;
  ambienceTimer = nowMs + 3800 + Math.random() * 5200;
  const t = ctx.currentTime;
  if (Math.random() < 0.55) bell(PENTA[(Math.random() * 5) | 0] * 2, t, 0.045);
  else pluck(1900 + Math.random() * 700, t, 0.18, 0.05, 'sine'); // water drip
}
