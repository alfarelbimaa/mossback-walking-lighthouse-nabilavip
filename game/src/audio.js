// Synthesized WebAudio: sea wash, gulls, lantern chimes, the Dawn Bell.
// No files, no network; starts on the first key or click.
let ctx = null, master = null, muted = false;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    // looping sea: filtered noise breathing in and out
    const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
    const g = ctx.createGain(); g.gain.value = 0.05;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.028;
    lfo.connect(lfoG); lfoG.connect(g.gain);
    src.connect(filt); filt.connect(g); g.connect(master);
    src.start(); lfo.start();
  } catch { /* silent is fine */ }
}
export function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
export const sfx = {
  step() { tone(120 + Math.random() * 40, 0.07, 'triangle', 0.03); },
  splash() { tone(300, 0.28, 'sine', 0.08, -180); },
  board() { tone(392, 0.16, 'triangle', 0.14); tone(587, 0.22, 'triangle', 0.14, 0, 0.09); },
  lantern(n) { [523, 659, 784, 1047].forEach((f, i) => tone(f * (1 + n * 0.03), 0.5, 'sine', 0.15, 0, i * 0.09)); },
  shard(n) { tone(880 + n * 60, 0.3, 'sine', 0.13); tone(1320 + n * 60, 0.4, 'sine', 0.1, 0, 0.07); },
  rescue() { [440, 554, 659].forEach((f, i) => tone(f, 0.35, 'triangle', 0.14, 0, i * 0.1)); },
  pulse() { tone(220, 0.5, 'sine', 0.18, 660); },
  hurt() { tone(196, 0.3, 'sawtooth', 0.1, -90); },
  gull() { tone(1250, 0.22, 'sine', 0.045, -520); tone(1180, 0.2, 'sine', 0.04, -460, 0.26); },
  bell() { [196, 294, 392, 587].forEach((f, i) => tone(f, 2.6, 'sine', 0.2 - i * 0.035, 0, i * 0.02)); },
  fanfare() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.55, 'triangle', 0.16, 0, i * 0.16)); },
};
