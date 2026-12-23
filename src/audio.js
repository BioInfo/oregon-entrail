// Chiptune western. Every sound is synthesized; the tunes are original except Taps (1862, public domain).
let cp, ac, master, music, fx, noise, timer, step = 0, next = 0, tune = null, danger = 0, muted = false;
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], MIX = [0, 2, 4, 5, 7, 9, 10], DOR = [0, 2, 3, 5, 7, 9, 10];
const TUNES = {
  title: { root: 55, sc: MAJ, bpm: 92, roll: 0, ch: [1, 1, 4, 5, 1, 4, 5, 1], mel: ['5-6-8---', '9-8-6-5-', '6-8-6-4-', '5-------', '5-6-8---', '9-8-6-8-', '5-3-2-3-', '1-------'] },
  mouth: { root: 55, sc: MAJ, bpm: 112, roll: 1, ch: [1, 4, 1, 5, 1, 4, 5, 1], mel: ['1-3-5-3-', '6-5-4---', '3-5-3-1-', '2---5---', '1-3-5-6-', '8-6-4-6-', '5-4-3-2-', '1-------'] },
  throat: { root: 52, sc: MIX, bpm: 126, roll: 1, ch: [1, 7, 1, 7, 4, 1, 7, 1], mel: ['8-7-5-4-', '5---....', '8-7-5-7-', '4---....', '6-6-4-6-', '5-4-3-1-', '2-4-3-2-', '1-------'] },
  stomach: { root: 50, sc: MIN, bpm: 84, roll: 2, ch: [1, 1, 6, 5, 1, 4, 5, 1], mel: ['1---3---', '2-1-7,---', '1-3-6---', '5-------', '8---7-5-', '6-4-3-4-', '5---2---', '1-------'] },
  duodenum: { root: 57, sc: DOR, bpm: 104, roll: 0, ch: [1, 4, 1, 7, 1, 4, 7, 1], mel: ['5-3-4-5-', '6---4---', '5-3-1-3-', '2-------', '5-3-4-5-', '8-6-4-6-', '5-4-2-7,-', '1-------'] },
  jejunum: { root: 55, sc: MAJ, bpm: 118, roll: 1, ch: [1, 1, 4, 1, 5, 4, 1, 5], mel: ['5-5-6-5-', '8---5---', '6-8-6-4-', '5-3-----', '2-3-5-2-', '6-5-4-6-', '5-3-2-1-', '2-------'] },
  ileum: { root: 52, sc: MIN, bpm: 96, roll: 2, ch: [1, 6, 7, 1, 1, 6, 5, 1], mel: ['5---1---', '3-4-6---', '4-2-4-2-', '3-------', '5---8---', '6-5-4-3-', '2---5---', '1-------'] },
  valve: { root: 50, sc: DOR, bpm: 132, roll: 1, ch: [1, 1, 7, 7, 4, 4, 5, 5], mel: ['1-1-3-1-', '4-3-1---', '7,-1-2-7,-', '2-------', '4-4-6-4-', '8-6-4---', '5-6-5-4-', '5-------'] },
  colon: { root: 60, sc: MAJ, bpm: 100, roll: 0, ch: [1, 5, 6, 4, 1, 5, 4, 1], mel: ['8---5-6-', '5---2-3-', '1---3-5-', '6-------', '8-9-10-8-', '9---5---', '6-4-2-3-', '1-------'] },
};
const ROLLS = [[0, 2, 1, 4, 2, 1, 0, 4], [0, 1, 2, 4, 0, 1, 2, 4, 0, 1, 2, 4, 0, 2, 1, 4], [0, -1, 1, -1, 2, -1, 1, -1]];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const deg = (t, d) => { const i = d - 1; return t.root + t.sc[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7); };
const parse = (bar) => { const out = []; for (const m of bar.matchAll(/(10|\d)(,?)|-|\./g)) out.push(m[1] ? { d: +m[1] - (m[2] ? 7 : 0) } : m[0] === '-' ? '-' : '.'); return out; };

export const running = () => !!ac && ac.state === 'running';
export function start() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older phones: the silent switch wins */ }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); ac.resume();
  master = ac.createGain(); master.gain.value = muted ? 0 : 0.9; cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; cp.attack.value = 0.004; cp.release.value = 0.15; const lim = ac.createGain(); lim.gain.value = 0.8; master.connect(cp).connect(lim).connect(ac.destination);
  music = ac.createGain(); music.gain.value = 2.6; music.connect(master); fx = ac.createGain(); fx.gain.value = 2; fx.connect(master);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  timer = setInterval(tick, 40);
}
export const hush = (h) => { if (ac) h ? ac.suspend() : ac.resume(); };
export const setMuted = (m) => { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, ac.currentTime, 0.03); };
export const setDanger = (v) => { danger = v; };
export function play(name) { if (tune === name) return; tune = name; step = 0; if (ac) next = Math.max(next, ac.currentTime + 0.12); }
function tone(m, at, len, type, vol, out = music, bend = 0) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(hz(m), at); if (bend) o.frequency.exponentialRampToValueAtTime(hz(m + bend), at + len); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, at + len); o.connect(g).connect(out); o.start(at); o.stop(at + len + 0.02); }
function hiss(at, len, vol, f0, f1 = f0, q = 1, type = 'bandpass', out = fx) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + len); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0008, at + len); s.connect(f).connect(g).connect(out); s.start(at, Math.random()); s.stop(at + len + 0.02); }
function tick() {
  if (ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.18) {
    const t = TUNES[tune]; const s16 = 60 / ((t?.bpm || 100) * (1 + danger * 0.12)) / 4;
    if (t) {
      const bar = Math.floor(step / 16) % 16, b8 = bar % 8, q = step % 16, c = t.ch[b8]; const chord = [c, c + 2, c + 4];
      const r = ROLLS[t.roll], k = r[q % r.length]; if (k >= 0) tone(k === 4 ? deg(t, 5) + 12 : deg(t, chord[k]) + 0, next, 0.16, 'square', q % 4 === 0 ? 0.075 : 0.05);
      if (q === 0 || q === 8) tone(deg(t, q ? c + 4 - 7 : c) - (q ? 0 : 12) - (deg(t, c) > 62 ? 12 : 0), next, 0.32, 'triangle', 0.34);
      if (q % 8 === 4) hiss(next, 0.05, 0.12, 2600, 2000, 1.2, 'bandpass', music); if (q % 2 === 0) hiss(next, 0.02, 0.035, 7000, 6000, 1, 'highpass', music);
      const m = parse(t.mel[b8]), i = q / 2; if (q % 2 === 0 && m[i]?.d !== undefined && !(bar >= 8 && b8 % 4 === 3 && i > 3)) { let n = 1; while (m[i + n] === '-') n++; const nn = deg(t, m[i].d) + 12; tone(nn, next, s16 * 2 * n * 0.95 + 0.05, bar >= 8 ? 'sawtooth' : 'square', bar >= 8 ? 0.075 : 0.085); if (n > 2) tone(nn + 0.12, next + 0.03, s16 * 2 * n, 'square', 0.03); }
      if (danger > 0.4 && q % 8 === 0) { tone(t.root - 24, next, 0.2, 'sine', 0.5 * danger, music, -7); if (q === 8) tone(t.root - 18, next, 0.5, 'triangle', 0.1 * danger); }
    }
    step++; next += s16;
  }
}
const N = () => ac.currentTime + 0.005; const ok = () => ac && ac.state === 'running';
export const sfx = {
  tick: () => ok() && tone(79, N(), 0.05, 'square', 0.08, fx), pick: () => { if (ok()) { tone(72, N(), 0.07, 'square', 0.12, fx); tone(79, N() + 0.06, 0.1, 'square', 0.12, fx); } },
  good: () => ok() && [67, 71, 74, 79].forEach((m, i) => tone(m, N() + i * 0.07, 0.14, 'square', 0.11, fx)), bad: () => ok() && [55, 52, 48].forEach((m, i) => tone(m, N() + i * 0.12, 0.2, 'sawtooth', 0.12, fx)),
  shot: () => { if (ok()) { hiss(N(), 0.16, 0.6, 3200, 300, 0.7); tone(50, N(), 0.12, 'square', 0.25, fx, -20); } }, splat: () => { if (ok()) { hiss(N(), 0.14, 0.7, 900, 200, 5); tone(58, N(), 0.12, 'sine', 0.4, fx, -14); } },
  gulp: () => ok() && [0, 0.13].forEach((d) => tone(43, N() + d, 0.12, 'sine', 0.6, fx, 12)), squelch: () => { if (ok()) { hiss(N(), 0.22, 0.5, 300, 1400, 8); tone(40, N(), 0.2, 'sine', 0.4, fx, 9); } },
  hit: () => { if (ok()) { hiss(N(), 0.2, 0.7, 500, 90, 1); tone(38, N(), 0.2, 'square', 0.25, fx, -10); } }, whoosh: () => ok() && hiss(N(), 0.9, 0.5, 250, 1800, 1.4),
  ding: () => { if (ok()) { tone(84, N(), 0.5, 'triangle', 0.3, fx); tone(91, N() + 0.02, 0.6, 'sine', 0.15, fx); } }, corn: () => ok() && tone(88, N(), 0.25, 'triangle', 0.3, fx, 3),
  taps: () => { if (!ok()) return 0; const T = [[55, 0.55], [55, 0.2], [60, 1.3], [55, 0.55], [60, 0.2], [64, 1.6]]; let a = N() + 0.2; for (const [m, d] of T) { tone(m, a, d + 0.15, 'square', 0.12, fx); tone(m + 0.08, a, d + 0.15, 'triangle', 0.2, fx); a += d; } return a; },
};
let an; export const debug = () => { let rms = 0, peak = 0; if (ac) { if (!an) { an = ac.createAnalyser(); an.fftSize = 32768; cp.connect(an); } const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); for (const v of d) { rms += v * v; peak = Math.max(peak, Math.abs(v)); } rms = Math.sqrt(rms / d.length); } return { state: ac?.state, tune, step, rms: +rms.toFixed(4), peak: +peak.toFixed(3) }; };
