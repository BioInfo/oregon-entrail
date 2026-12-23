// All pixel art is drawn here, by code, onto a canvas 180 pixels tall.
/* Design Read: Experience mode, a playable game for people who still quote the 1985 original.
   CONCEPT: the gut as noble frontier. Teeth are buttes, villi are prairie grass, the colon is the promised land.
   Signature: a covered wagon of microbes in hats crossing a pink gut landscape, with a small window onto the settler above.
   Dials V8 M8 D5. Palette from the seed roll (hot pink field, deep plum ink, ultraviolet hit), kept because it is flesh. */
export const H = 180, GY = 146, TW = 512;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const INK = '#1c0229';
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };

export const PAL = {
  mouth:    { sky: ['#2a0a3a', '#6b1550', '#c93a63', '#ff7f6e', '#ffc79a'], far: ['#fff3d6', '#e8c9b0', '#a9708a'], mid: ['#ff8fa8', '#d94f7c', '#8a2560'], gr: ['#ff9db4', '#e35a86', '#9c2c63'], ceil: ['#7a1c4f', '#4a0f3f'], glow: '#ffe0b0' },
  throat:   { sky: ['#1c0424', '#4a0a35', '#8f1a3f', '#d43c4a', '#ff8a5c'], far: ['#c9304f', '#8c1a42', '#4c0c34'], mid: ['#e84a5f', '#a92250', '#5e103c'], gr: ['#f4667a', '#b92d56', '#6a1340'], ceil: ['#5e103c', '#33082c'], glow: '#ffb07a' },
  stomach:  { sky: ['#1d1230', '#45303a', '#8a6a2e', '#cfae2c', '#f5ec7a'], far: ['#9a4a3a', '#6b2c3c', '#3c1634'], mid: ['#c0573f', '#84333f', '#4a1a38'], gr: ['#d97a4a', '#994240', '#5a2038'], ceil: ['#5a2038', '#33112e'], glow: '#fbf6a0' },
  duodenum: { sky: ['#10203a', '#1c4a4a', '#4f8a42', '#b0b93c', '#f4dc78'], far: ['#c97a5a', '#8f4654', '#4c2348'], mid: ['#e58a72', '#ad4c62', '#632850'], gr: ['#f0a07c', '#bf5f64', '#722f54'], ceil: ['#4c2348', '#2a1238'], glow: '#fff3a8' },
  jejunum:  { sky: ['#2a0a5c', '#5a1f9c', '#b23aa8', '#ff5fa2', '#ffc2a8'], far: ['#e0559c', '#a02f8c', '#5c1c74'], mid: ['#ff7fb4', '#d6428f', '#8a2378'], gr: ['#ff9cc0', '#e0559c', '#8f2a7a'], ceil: ['#5c1c74', '#360f52'], glow: '#ffe3c2' },
  ileum:    { sky: ['#0d0a30', '#251a5c', '#54308c', '#9a4a9c', '#e88aa8'], far: ['#7a4a9c', '#4e2c78', '#2c1850'], mid: ['#b05aa0', '#74387f', '#401f5a'], gr: ['#c778ac', '#87458a', '#4a2662'], ceil: ['#33195a', '#1c0d3c'], glow: '#ffc8d4' },
  valve:    { sky: ['#0c0620', '#2c0f3c', '#6b1f50', '#b8405a', '#ff9a6a'], far: ['#a03a64', '#6b2050', '#381038'], mid: ['#c9507a', '#8a2a5c', '#4a1540'], gr: ['#d96a88', '#9a3a64', '#561a48'], ceil: ['#4a1540', '#260a2c'], glow: '#ffe28a' },
  colon:    { sky: ['#3a1a5c', '#8a3a7c', '#e0705c', '#ffb44c', '#fff0a0'], far: ['#7fa05a', '#4f7050', '#2f4048'], mid: ['#a8b050', '#6f8048', '#3f5044'], gr: ['#c9b45a', '#8f7a48', '#574a40'], ceil: ['#6a2f5c', '#3c1a40'], glow: '#fff6c8' },
};

function skyTile(p, horizon) {
  const [c, g] = mk(TW, H); const im = g.createImageData(TW, H); const cols = p.sky.map(rgb); const glow = rgb(p.glow);
  for (let y = 0; y < H; y++) for (let x = 0; x < TW; x++) {
    let v = Math.min(1, y / horizon); v = Math.pow(v, 1.15) * (cols.length - 1);
    v += Math.sin(x / TW * Math.PI * 4 + y * 0.09) * 0.16 + Math.sin(x / TW * Math.PI * 10 - y * 0.05) * 0.08;
    v = Math.max(0, Math.min(cols.length - 1.001, v)); const i = Math.floor(v);
    let k = v - i > bay(x, y) ? cols[i + 1] : cols[i];
    const o = (y * TW + x) * 4; im.data[o] = k[0]; im.data[o + 1] = k[1]; im.data[o + 2] = k[2]; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}
function terrain(hf, cols, { span = 40, light = 0.9, bias = 0.35 } = {}) {
  const [c, g] = mk(TW, H); const im = g.createImageData(TW, H); const k = cols.map(rgb);
  for (let x = 0; x < TW; x++) {
    const h = hf(x), sl = hf((x + 2) % TW) - hf((x - 2 + TW) % TW);
    for (let y = Math.max(0, Math.round(h)); y < H; y++) {
      const d = (y - h) / span; let v = bias + sl * 0.12 * light + d * 1.1; if (y - h < 1.5) v = 0;
      v = Math.max(0, Math.min(1.999, v)); const i = Math.floor(v); const q = v - i > bay(x, y) ? k[Math.min(2, i + 1)] : k[i];
      const o = (y * TW + x) * 4; im.data[o] = q[0]; im.data[o + 1] = q[1]; im.data[o + 2] = q[2]; im.data[o + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0); return c;
}
const wv = (x, n, ph = 0) => Math.sin((x / TW) * Math.PI * 2 * n + ph);
function buttes(x, seed) { // molars standing on the plain
  const cell = 64, i = Math.floor(x / cell), u = x - i * cell; const w = 34 + hash(i + seed) * 16, x0 = (cell - w) / 2; const top = 52 + hash(i * 3 + seed) * 30;
  if (u < x0 || u > x0 + w) return 128 + wv(x, 6) * 2; const q = (u - x0) / w; const edge = Math.min(q, 1 - q) * w;
  const round = edge < 7 ? 7 - Math.sqrt(49 - (7 - edge) ** 2) : 0; return top + round * 1.4 + (1 + Math.cos((q - 0.5) * Math.PI * 4)) * -2.6 + 3;
}
const LAYERS = {
  mouth: () => ({ far: [(x) => buttes(x, 3), { span: 90, bias: 0.05 }], mid: [(x) => 124 + wv(x, 3) * 6 + Math.abs(wv(x, 40)) * -3, {}] }),
  throat: () => ({ far: [(x) => 66 + wv(x, 2) * 22 + wv(x, 7, 1) * 10 + (Math.floor(x / 9) % 3) * 3, { span: 80 }], mid: [(x) => 108 + wv(x, 3, 2) * 16 + (Math.floor(x / 7) % 3) * 3, { span: 50 }] }),
  stomach: () => ({ far: [(x) => 86 - Math.abs(wv(x, 4)) * 34 + wv(x, 9) * 3, { span: 60 }], mid: [(x) => 122 - Math.abs(wv(x, 5, 1)) * 18, { span: 34 }] }),
  duodenum: () => ({ far: [(x) => 88 - Math.abs(wv(x, 6)) * 22 + wv(x, 2) * 12, { span: 60 }], mid: [(x) => 120 + wv(x, 4) * 9, { span: 34 }] }),
  jejunum: () => ({ far: [(x) => 92 + wv(x, 2) * 12 - Math.abs(wv(x, 11)) * 9, { span: 50 }], mid: [(x) => 120 + wv(x, 3, 1) * 7, { span: 34 }] }),
  ileum: () => ({ far: [(x) => { const u = (x % 128) / 128; const d = 1 - ((u - 0.5) / 0.32) ** 2; return 108 + wv(x, 4) * 4 - (d > 0 ? Math.sqrt(d) * 46 : 0); }, { span: 60, bias: 0.15 }], mid: [(x) => 122 + wv(x, 5) * 7 + wv(x, 13) * 2, { span: 34 }] }),
  valve: () => ({ far: [(x) => 100 + wv(x, 2, Math.PI / 2) * 9 + wv(x, 7) * 3, { span: 50 }], mid: [(x) => 118 + wv(x, 3) * 9, { span: 40 }] }),
  colon: () => ({ far: [(x) => 98 - Math.abs(wv(x, 3)) * 30, { span: 50, bias: 0.1 }], mid: [(x) => 124 + wv(x, 2) * 6 - Math.abs(wv(x, 7)) * 6, { span: 30 }] }),
};
const cache = {};
export function scenery(r) {
  if (cache[r]) return cache[r]; const p = PAL[r], L = LAYERS[r]();
  const o = { p, sky: skyTile(p, 118), far: terrain(L.far[0], p.far, L.far[1]), mid: terrain(L.mid[0], p.mid, L.mid[1]) };
  o.gr = terrain((x) => 138 + wv(x, 3) * 1.5, p.gr, { span: 42, bias: 0.1 });
  const g = o.gr.getContext('2d'); for (let i = 0; i < 260; i++) { const x = hash(i) * TW, y = 142 + hash(i + 900) * 36; px(g, x, y, 1 + (hash(i * 7) * 3 | 0), 1, hash(i * 5) > 0.5 ? p.gr[0] : p.gr[2]); }
  for (let x = 0; x < TW; x++) for (const y of [157, 164]) if (hash(x + y) > 0.25) px(g, x, y + Math.round(wv(x, 5)), 1, 1, p.gr[2]);
  const [cc, cg] = mk(TW, 60); // hanging folds overhead: you are indoors
  for (let x = 0; x < TW; x++) { const h = Math.round(9 + wv(x, 4) * 5 + Math.abs(wv(x, 13)) * 6); px(cg, x, 0, 1, h, p.ceil[1]); px(cg, x, h, 1, 1, p.ceil[0]); if (hash(Math.floor(x / 3)) > 0.93) px(cg, x, h, 1, 4 + hash(x) * 6 | 0, p.ceil[1]); }
  o.ceil = cc; if (r === 'colon') { const m = o.mid.getContext('2d'); for (let i = 0; i < 26; i++) homestead(m, 8 + i * 19.4 + hash(i) * 6, 126 + hash(i * 3) * 10); }
  return (cache[r] = o);
}
function homestead(c, x, y) { px(c, x, y, 9, 6, '#4a2a38'); px(c, x - 1, y - 2, 11, 2, '#2c1430'); px(c, x + 1, y - 3, 7, 1, '#2c1430'); px(c, x + 2, y + 2, 2, 2, '#ffe07a'); px(c, x + 6, y + 2, 2, 2, '#ffb84a'); px(c, x + 7, y - 6, 1, 3, '#2c1430'); }
const tile = (c, im, off) => { const W = c.canvas.width; let x = -(((off % TW) + TW) % TW); for (; x < W; x += TW) c.drawImage(im, Math.round(x), 0); };

export function villi(c, off, t, y, cols, { gap = 7, hmin = 14, hmax = 30, w = 5, seed = 0, sway = 1.6, from = null, count = 0 } = {}) {
  const W = c.canvas.width; if (from !== null) off -= from; const i0 = from !== null ? 0 : Math.floor(off / gap) - 1, n = from !== null ? count : Math.ceil(W / gap) + 3;
  for (let i = i0; i < i0 + n; i++) {
    const h = hmin + hash(i + seed) * (hmax - hmin), x = i * gap - off + hash(i * 3 + seed) * 3; const s = Math.sin(t * 1.3 + i * 0.45) * sway;
    for (let k = 0; k < h; k += 3) { const q = k / h, dx = s * q * q; const ww = k + 3 >= h ? w - 2 : w; const ox = (w - ww) / 2; px(c, x + dx + ox, y - k - 3, ww, 3, cols[1]); px(c, x + dx + ox, y - k - 3, 1, 3, cols[0]); px(c, x + dx + ox + ww - 1, y - k - 3, 1, 3, cols[2]); }
  }
}
const pat = {};
function mesh(c, col, lvl) { const k = col + lvl; if (!pat[k]) { const [m, g] = mk(4, 4); g.fillStyle = col; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (bay(x, y) < lvl) g.fillRect(x, y, 1, 1); pat[k] = c.createPattern(m, 'repeat'); } return pat[k]; }
export function veil(c, col, lvl, x = 0, y = 0, w = c.canvas.width, h = H) { c.fillStyle = mesh(c, col, Math.round(lvl * 16) / 16); c.fillRect(x, y, w, h); }
function sun(c, x, y, r, col) { for (const [k, l] of [[1.9, 0.12], [1.45, 0.3], [1, 1]]) { c.fillStyle = l === 1 ? col : mesh(c, col, l); disc(c, x, y, r * k); } }
export function disc(c, x, y, r) { x = Math.round(x); y = Math.round(y); for (let j = -Math.floor(r); j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); c.fillRect(x - w, y + j, w * 2 + 1, 1); } }

export function backdrop(c, r, off, t) {
  const s = scenery(r), p = s.p, W = c.canvas.width;
  tile(c, s.sky, off * 0.04); if (r !== 'throat') sun(c, W * (r === 'valve' ? 0.42 : 0.6), r === 'valve' ? 70 : 78, r === 'valve' ? 26 : 13, p.glow);
  if (r === 'valve') { c.fillStyle = p.far[2]; for (let a = 0; a < 40; a++) { const q = a / 40 * 6.283; disc(c, W * 0.42 + Math.cos(q) * 34, 70 + Math.sin(q) * 32, 7 + Math.sin(a * 2.1 + t) * 1.2); } c.fillStyle = p.far[0]; for (let a = 0; a < 40; a++) { const q = a / 40 * 6.283; disc(c, W * 0.42 + Math.cos(q) * 33 - 1, 69 + Math.sin(q) * 31, 3); } }
  tile(c, s.far, off * 0.15); tile(c, s.mid, off * 0.4);
  if (r === 'duodenum' || r === 'jejunum' || r === 'ileum') { villi(c, off * 0.4, t, 134, p.far, { gap: 6, hmin: 7, hmax: 15, w: 4, seed: 40, sway: 1 }); villi(c, off * 0.75, t, 142, p.mid, { hmin: r === 'jejunum' ? 18 : 10, hmax: r === 'jejunum' ? 36 : 22, seed: 7 }); }
  tile(c, s.gr, off);
  for (let i = 0; i < 14; i++) { const x = ((hash(i) * 900 - off * (0.3 + hash(i + 5) * 0.5) - t * 3) % (W + 20) + W + 20) % (W + 20) - 10, y = 30 + hash(i * 9) * 95 + Math.sin(t + i) * 4; px(c, x, y, 1 + (i % 3 === 0), 1 + (i % 3 === 0), p.glow); }
  tile(c, s.ceil, off * 0.6);
}
export function foreground(c, r, off, t) { const p = PAL[r]; if (['mouth', 'throat', 'stomach', 'colon', 'valve'].includes(r)) { const W = c.canvas.width; for (let x = 0; x < W; x++) { const q = x + off * 1.5; const h = 5 + Math.sin(q * 0.045) * 4 + Math.sin(q * 0.17) * 2; px(c, x, H - h, 1, h, p.ceil[1]); } } else villi(c, off * 1.5, t, 186, [p.ceil[0], p.ceil[1], p.ceil[1]], { gap: 11, hmin: 8, hmax: 22, w: 8, seed: 21, sway: 2 }); }

// ------------------------------------------------------------- characters
const GCOL = [['#ffd0a0', '#f58f5a', '#b84a4a'], ['#b8f0c0', '#58c088', '#2a7a6a'], ['#ffe08a', '#f0b040', '#a86a2a'], ['#c8d8ff', '#7a98f0', '#4450a8'], ['#ffc0e8', '#e070c8', '#8a3a98']];
const HATS = [
  [['...KKKKKK...', '..KHHHHHHK..', '..KBBBBBBK..', 'KKHHHHHHHHKK', '.KKKKKKKKKK.'], '#8a4a2a', '#ffd24a'],
  [['..KKKKKKK...', '.KHHHHHHHKK.', 'KHHHHHHHHBBK', 'KHHKKKKKKKK.', 'KHK.........'], '#f4f0ff', '#c0a8e8'],
  [['...KKKKKK...', '...KHHHHK...', '...KHHHHK...', '...KBBBBK...', '.KKHHHHHHKK.', '..KKKKKKKK..'], '#3c2a58', '#ff4a8a'],
  [['..KKKKKKK...', '.KHHBHHBHK..', '.KHBHHBHHK..', 'KHKKKKKKKK..', 'KBK.........', 'KHK.........', '.K..........'], '#a8703a', '#5c3418'],
  [['....KKKK....', '...KHHHHK...', '..KBBBBBBK..', '.KKKKKKKKKK.'], '#5a8a4a', '#ffe08a'],
];
function stamp(c, rows, x, y, map) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = map[r[i]]; if (k) px(c, x + i, y + j, 1, 1, k); } }); }
const BODY = ['..KKKKKK..', '.KLLppppK.', 'KLLpppppdK', 'KLpppppppK', 'KLpEppEpdK', 'KLpEppEpdK', 'KLpppppddK', 'KLppMMppdK', 'KpppppppdK', 'KpppppddddK'.slice(0, 10), '.KddddddK.', '..KKKKKK..'];
export function germ(c, i, x, y, { hop = 0, hat = i, blink = false, sad = false } = {}) { // x,y = feet
  const [L, p, d] = GCOL[i % 5]; const top = Math.round(y - 12 - hop); px(c, x + 1, y, 8, 1, 'rgba(28,2,41,.45)');
  stamp(c, BODY, Math.round(x), top, { K: INK, L, p, d, E: blink ? d : INK, M: sad ? d : INK });
  if (hat >= 0) { const [rows, h, b] = HATS[hat % 5]; stamp(c, rows, Math.round(x) - 1, top - (hat % 5 === 2 ? 5 : hat % 5 === 4 ? 2 : 3), { K: INK, H: h, B: b }); }
}
export function rival(c, x, y, hop = 0) { px(c, x + 1, y, 8, 1, 'rgba(28,2,41,.45)'); const top = Math.round(y - 12 - hop); stamp(c, BODY, Math.round(x), top, { K: INK, L: '#f4ecd0', p: '#d0c090', d: '#8a7a58', E: '#a01030', M: INK }); stamp(c, HATS[0][0], Math.round(x) - 1, top - 3, { K: INK, H: '#28182c', B: '#a01030' }); }
export function ox(c, x, y, t, i = 0) { // E. coli: the swimmer of the family
  const b = Math.sin(t * 6 + i * 2) * 1.2; y = Math.round(y - 11 + b); x = Math.round(x);
  for (let f = 0; f < 3; f++) for (let k = 0; k < 13; k++) px(c, x - k, y + 3 + f * 2 + Math.sin(k * 0.7 - t * 14 + f * 1.4) * (1 + k * 0.16), 1, 1, f === 1 ? '#ffe3ee' : '#d890b0');
  c.fillStyle = 'rgba(28,2,41,.45)'; c.fillRect(x + 2, y + 13 - Math.round(b), 18, 1);
  const rows = ['..KKKKKKKKKKKKKKKKK...', '.KLLLLLLLLLLLLLLLLLK..', 'KLLpppppppppppppLLppK.', 'KLpppppppppppppppEppK.', 'KpppppddppppppppppppK.', 'KpppdddddppppppppddNNK', 'KpppppddpppppppppdNNNK', 'KdppppppppppppppppdNK.', '.KddddddddddddddddddK.', '..KKKKKKKKKKKKKKKKKK..'];
  stamp(c, rows, x, y, { K: INK, L: '#e8c0a0', p: '#b87860', d: '#7a4450', E: INK, N: '#ffc0b8' });
  for (const [dx, dy] of [[14, 0], [14, -1], [15, -2], [18, 0], [18, -1], [19, -2]]) px(c, x + dx, y + dy, 1, 1, '#fff3d6');
}
export function wagon(c, x, y, t, { roll = 0, broken = false } = {}) { // y = bottom of the wheels
  x = Math.round(x); y = Math.round(y); const wob = broken ? 0 : Math.round(Math.sin(roll * 0.35) * 0.7); const by = y - 9 + wob;
  px(c, x + 2, y, 44, 1, 'rgba(28,2,41,.45)');
  for (let i = 0; i < 42; i++) { const u = (i - 20.5) / 21; const h = Math.round(Math.sqrt(Math.max(0, 1 - u ** 4)) * 21) + (Math.abs(u) > 0.8 ? 2 : 0); const rib = i % 10 === 1; if (broken && hash(i) > 0.72) continue;
    px(c, x + 2 + i, by - 8 - h, 1, h, rib ? '#d87aa8' : i < 9 ? '#fff6f0' : i > 31 ? '#e8a0c0' : '#ffe3ee'); px(c, x + 2 + i, by - 9 - h, 1, 1, INK); if (!rib && i % 2) px(c, x + 2 + i, by - 6 - h, 1, 1, '#f0a8c8'); px(c, x + 2 + i, by - 11, 1, 1, rib ? '#b05088' : '#f0b8d0'); }
  px(c, x, by - 8, 46, 9, INK); px(c, x + 1, by - 7, 44, 7, '#a0522d'); px(c, x + 1, by - 7, 44, 1, '#d8854a'); px(c, x + 1, by - 3, 44, 1, '#6a3020'); for (let i = 6; i < 44; i += 11) px(c, x + i, by - 7, 1, 7, '#6a3020');
  px(c, x + 45, by - 2, 8, 1, INK);
  for (const [wx, r] of [[10, 8], [36, 7]]) { const cy = y - r; if (broken && wx === 10) { px(c, x + 2, y - 1, 15, 2, '#6a3020'); continue; } ring(c, x + wx, cy, r, INK); ring(c, x + wx, cy, r - 1, '#ffd24a'); for (let a = 0; a < 4; a++) { const q = roll * 0.13 + a * Math.PI / 4; for (let k = -(r - 2); k <= r - 2; k++) px(c, x + wx + Math.cos(q) * k, cy + Math.sin(q) * k, 1, 1, '#c8862a'); } px(c, x + wx - 1, cy - 1, 3, 3, INK); }
  if (!broken) { px(c, x + 47, by - 13, 1, 6, INK); px(c, x + 46, by - 9, 3, 4, '#ffe07a'); px(c, x + 46, by - 10, 3, 1, INK); }
}
export function ring(c, x, y, r, col) { c.fillStyle = col; const n = Math.ceil(r * 7); for (let i = 0; i < n; i++) { const a = i / n * 6.283; c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 1, 1); } }
export function blob(c, x, y, r, t, cols, wob = 0.12) { for (let j = -r - 4; j <= r + 4; j++) { const f = (s) => { const a = Math.atan2(j, s); const rr = r * (1 + wob * Math.sin(a * 5 + t * 1.6) + wob * 0.6 * Math.sin(a * 3 - t)); const q = rr * rr - j * j; return q > 0 ? Math.sqrt(q) : -1; }; const l = Math.round(f(-r)), R = Math.round(f(r)); if (l < 0 || R < 0) continue; const a = Math.round(x) - l, b = Math.round(x) + R, yy = Math.round(y + j); px(c, a - 1, yy, b - a + 3, 1, INK); px(c, a, yy, b - a + 1, 1, cols[1]); px(c, a, yy, Math.max(1, (b - a) * 0.25 | 0), 1, cols[0]); px(c, b - ((b - a) * 0.2 | 0), yy, (b - a) * 0.2 | 0, 1, cols[2]); } }
export function macro(c, x, y, r, t) { blob(c, x, y - r, r, t, ['#f8f0ff', '#d8c8f0', '#a890d0']); c.fillStyle = '#8a60c0'; disc(c, x - r * 0.2, y - r * 1.1, r * 0.34); disc(c, x + r * 0.15, y - r * 0.85, r * 0.28); c.fillStyle = '#b088d8'; disc(c, x - r * 0.26, y - r * 1.18, r * 0.16); for (let i = 0; i < 9; i++) px(c, x + Math.cos(i * 2.4 + t * 0.4) * r * 0.65, y - r + Math.sin(i * 1.9 + t * 0.3) * r * 0.65, 2, 2, '#f088b8'); }
export function antibody(c, x, y, t, i = 0) { y = Math.round(y - 5 + Math.sin(t * 7 + i) * 2); x = Math.round(x); for (let k = 0; k < 9; k++) px(c, x - 1, y - k, 3, 1, k < 2 ? INK : '#58d0e0'); for (let k = 0; k < 8; k++) { px(c, x - 2 - k, y - 9 - k, 3, 2, '#58d0e0'); px(c, x + k, y - 9 - k, 3, 2, '#a8f0f0'); } stamp(c, HATS[0][0], x - 6, y - 20, { K: INK, H: '#285868', B: '#ffe07a' }); for (let a = 0; a < 26; a++) { const q = a / 26 * 6.283; px(c, x - 16 + Math.cos(q) * 7, y - 16 + Math.sin(q + t * 4) * 3, 1, 1, '#ffe0a0'); } }
export function phage(c, x, y, t) { x = Math.round(x); y = Math.round(y); const b = Math.sin(t * 3) > 0 ? 1 : 0; const r = ['....KKK....', '..KKLLLKK..', '.KLLLppppK.', '.KLLppppdK.', '.KLpppppdK.', '.KpppppddK.', '..KKpddKK..', '....KKK....', '....KpK....', '....KdK....', '....KpK....', '....KdK....', '...KKKKK...']; stamp(c, r, x, y - 20 + b, { K: INK, L: '#f0ff9a', p: '#a8d838', d: '#5a8a28' }); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const kx = x + 5 + s * (4 + k * 3); for (let q = 0; q < 6; q++) px(c, x + 5 + s * (2 + q * (0.6 + k * 0.45)), y - 8 + b - (q < 3 ? q : 6 - q) * 1.2, 1, 1, INK); px(c, kx, y - 8, 1, 8 - k, INK); } }
export function worm(c, x, y, t, W) { const n = Math.ceil((W - x) / 9) + 3; for (let i = n; i >= 0; i--) { const xx = x + 14 + i * 9, yy = y - 26 + Math.sin(i * 0.55 + t * 0.8) * 5; px(c, xx - 1, yy - 1, 10, 21, INK); px(c, xx, yy, 8, 19, '#f4e8d0'); px(c, xx, yy, 8, 3, '#fffaf0'); px(c, xx, yy + 15, 8, 4, '#c8a898'); px(c, xx + 3, yy + 7, 2, 6, '#dcb8a8'); } const hy = y - 33 + Math.sin(t * 0.8 - 0.55) * 5; c.fillStyle = INK; disc(c, x + 10, hy + 14, 15); c.fillStyle = '#f4e8d0'; disc(c, x + 10, hy + 14, 14); c.fillStyle = '#fffaf0'; disc(c, x + 7, hy + 9, 7); for (const dx of [2, 14]) { c.fillStyle = INK; disc(c, x + dx, hy + 13, 4); c.fillStyle = '#d88a98'; disc(c, x + dx, hy + 13, 2.4); px(c, x + dx - 1, hy + 11 + (Math.sin(t * 0.7) > 0.96 ? 2 : 0), 2, 2, INK); } px(c, x + 5, hy + 21, 8, 1, INK); px(c, x - 8, hy + 1, 36, 3, INK); px(c, x - 7, hy + 1, 34, 1, '#f0cc60'); px(c, x, hy - 6, 20, 7, INK); px(c, x + 1, hy - 5, 18, 6, '#f0cc60'); px(c, x + 1, hy - 1, 18, 2, '#c04a5a'); }
export const FOOD = {
  bean: [['..KKKKK..', '.KLLpppK.', 'KLLpppppK', 'KLppppppK', 'KpppKKppK', '.KpK..KK.', '..K......'], { K: INK, L: '#d88a68', p: '#983a38' }],
  corn: [['...KKKK...', '..KLLLLK..', '.KLLLLppK.', '.KLLppppK.', 'KLLpEpEppK', 'KLppppppdK', 'KLpppppddK', '.KppppddK.', '.KwwwwwwK.', '..KwwwwK..', '...KKKK...'], { K: INK, L: '#fff08a', p: '#ffc82a', d: '#d88a18', E: INK, w: '#fff8e0' }],
  bacon: [['.KKK....KKK.', 'KrrrKKKKrrrK', 'KwwrrrrrrwwK', 'KrrwwwwwwrrK', '.KrrKKKKrrK.', '..KK....KK..'], { K: INK, r: '#d83a4a', w: '#ffd8c8' }],
  tack: [['KKKKKKKKKK', 'KLLLLLLLpK', 'KLKLLKLLpK', 'KLLLLLLLpK', 'KLKLLKLLpK', 'KLLLLLLLpK', 'KppppppppK', 'KKKKKKKKKK'], { K: INK, L: '#f4dca0', p: '#c09a5a' }],
  berry: [['..KgK..', '.KLppK.', 'KLppppK', 'KpppppK', '.KpppK.', '..KKK..'], { K: INK, L: '#a898ff', p: '#5a3ad0', g: '#58a048' }],
};
export const food = (c, k, x, y) => stamp(c, FOOD[k][0], Math.round(x), Math.round(y), FOOD[k][1]);
export const ringDNA = (c, x, y, t, col = '#ffe07a') => { for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; const r = 6 + Math.sin(a * 6 + t * 4); px(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, i % 3 ? col : '#ff4a8a'); } };

// The event stage: one tableau per kind of trouble.
export function stage(c, art, t, W, y) {
  const x = W * 0.8;
  if (art === 'macro') macro(c, Math.max(x, W - 44) - Math.min(18, t * 3), y + 4, 32, t);
  if (art === 'iga') for (let i = 0; i < 3; i++) antibody(c, W - 18 - i * 27, y - i % 2 * 7, t, i);
  if (art === 'lake') { for (let yy = 140; yy < H; yy++) { const x0 = W * 0.56 - (yy - 140) * 0.7 + Math.sin(yy * 0.3 + t) * 3; px(c, x0, yy, W, 1, yy % 7 ? '#c8c030' : '#f0ec70'); px(c, x0, yy, 3, 1, '#fffbd0'); } for (let i = 0; i < 9; i++) { const q = (t * 0.6 + hash(i)) % 1; c.fillStyle = '#f8f8a0'; disc(c, W * 0.6 + hash(i * 3) * W * 0.4, 146 + hash(i * 5) * 28 - q * 5, 1 + q * 3); } }
  if (art === 'falls') { const X = W * 0.7; for (let yy = 62; yy < H; yy++) { const w = yy < 136 ? 34 + Math.sin(yy * 0.1) * 3 : 34 + (yy - 136) * 3; for (let k = 0; k < w; k += 2) px(c, X - w / 2 + k, yy, 2, 1, hash(k * 3 + Math.floor((yy - t * 70) / 7)) > 0.6 ? '#e8f070' : k % 6 ? '#7a9a28' : '#a8c038'); } for (let i = 0; i < 12; i++) { c.fillStyle = '#f4f8b0'; disc(c, X - 26 + hash(i) * 52, 136 + Math.sin(t * 5 + i) * 3, 3 + hash(i * 2) * 3); } }
  if (art === 'fort') for (let i = 0; i < 3; i++) { const X = W * 0.66 + i * 42; c.fillStyle = INK; for (let k = 0; k < 1; k++) { c.save(); c.beginPath(); c.rect(0, 0, W, y + 2); c.clip(); } disc(c, X, y - 2, 24); c.fillStyle = '#d8a8d8'; disc(c, X, y - 2, 23); c.fillStyle = '#f4d8f0'; disc(c, X - 7, y - 10, 10); px(c, X - 5, y - 10, 10, 12, '#401f5a'); if (i === 1) { px(c, X, y - 44, 1, 20, INK); macro(c, X + 8, y - 34, 5, t); } c.restore(); }
  if (art === 'worm') worm(c, W * 0.55, y - 8, t, W);
  if (art === 'rivals') for (let i = 0; i < 4; i++) rival(c, W - 18 - i * 15, y - (i % 2) * 6, Math.abs(Math.sin(t * 3 + i)) * 2);
  if (art === 'trader') { const X = W - 40; px(c, X - 4, y - 14, 20, 14, INK); px(c, X - 3, y - 13, 18, 12, '#4a3a78'); rival(c, X + 1, y - 2, 6); ringDNA(c, X - 12, y - 14, t); ringDNA(c, X + 24, y - 10, -t, '#58d0e0'); }
  if (art === 'grave') wagon(c, W - 62, y + 2, t, { broken: true });
  if (art === 'corn') food(c, 'corn', W - 42, y - 12 + (Math.sin(t * 2) > 0.5 ? 1 : 0));
  if (art === 'divide') { const s = Math.min(9, t * 2); germ(c, 1, W - 44 - s, y, { hat: 1 }); germ(c, 1, W - 40 + s, y, { hat: -1 }); }
  if (art === 'gate') { for (let k = 0; k < 3; k++) { c.fillStyle = [INK, '#8a2a5c', '#d8507a'][k]; for (let a = 0; a < 26; a++) { const q = a / 26 * 6.283; disc(c, W * 0.82 + Math.cos(q) * 30, 112 + Math.sin(q) * 34, 13 - k * 3 + Math.sin(t * 2 + a) * 1); } } c.fillStyle = '#1c0424'; disc(c, W * 0.82, 112, 16 + Math.sin(t * 1.4) * 6); }
  if (art === 'store') { const X = W - 66; px(c, X, y - 34, 56, 34, INK); px(c, X + 1, y - 33, 54, 32, '#8a4a3a'); for (let i = 0; i < 54; i += 6) px(c, X + 1 + i, y - 33, 1, 32, '#6a3030'); px(c, X - 4, y - 46, 64, 13, INK); px(c, X - 3, y - 45, 62, 11, '#fff3d6'); ptext(c, 'STORE', X + 28, y - 50, '#8a2560', 15, 'center'); px(c, X + 6, y - 24, 14, 12, INK); px(c, X + 7, y - 23, 12, 10, '#ffe07a'); px(c, X + 32, y - 22, 14, 22, INK); px(c, X + 33, y - 21, 12, 21, '#3c1634'); rival(c, X + 34, y, 0); }
}
export function weather(c, art, t, W, part = 'both') {
  const B = part !== 'front', F = part !== 'back';
  if (B && art === 'flood') veil(c, '#58b8e8', 0.38); if (F && art === 'flood') { for (let i = 0; i < 46; i++) { const x = ((hash(i) * W * 2 + t * (190 + hash(i + 3) * 120)) % (W + 40)) - 30, y = 24 + hash(i * 7) * 150; px(c, x, y, 10 + hash(i) * 16, 1, i % 3 ? '#c8f0ff' : '#ffffff'); } }
  if (B && art === 'storm') veil(c, '#8a90a8', 0.5); if (F && art === 'storm') { for (let i = 0; i < 80; i++) { const y = ((hash(i) * H + t * (150 + hash(i) * 90)) % (H + 10)) - 5, x = hash(i * 3) * W - y * 0.25 + 30; px(c, x, y, 1, 5, '#e0e8f4'); } }
  if (B && art === 'fog') veil(c, '#ffe3ee', 0.62); if (F && art === 'fog') { for (let i = 0; i < 6; i++) veil(c, '#fff6f0', 0.3, 0, 60 + i * 18 + Math.sin(t * 0.6 + i) * 6, W, 9); }
  if (F && art === 'feast') for (let i = 0; i < 16; i++) { const y = ((hash(i) * 170 + t * (34 + hash(i) * 30)) % 170) - 8; food(c, ['bacon', 'berry', 'bacon', 'bean', 'tack'][i % 5], hash(i * 5) * W, y); }
  if (F && art === 'wave') { const X = ((t * 60) % (W + 160)) - 80; for (let k = 0; k < 40; k++) veil(c, '#ff9cc0', 1 - Math.abs(k - 20) / 21, X + k, 0, 1); }
}

// ----------------------------------------------------- the settler, up top
export function person(c, x, y, s = 1, col = '#28304a') { px(c, x - s, y - 9 * s, 3 * s, 1 * s, '#3c2418'); px(c, x - 2 * s, y - 8 * s, 5 * s, 1 * s, '#3c2418'); px(c, x - s, y - 7 * s, 3 * s, 2 * s, '#e8b088'); px(c, x - s, y - 5 * s, 3 * s, 3 * s, col); px(c, x - s, y - 2 * s, s, 2 * s, '#1c1828'); px(c, x + s, y - 2 * s, s, 2 * s, '#1c1828'); }
const SKYT = [[0, '#0e1238', '#28285c'], [5, '#28285c', '#b0607c'], [7, '#58a0d8', '#f8d8a0'], [12, '#4898e0', '#c8e8f8'], [17, '#5890d0', '#f8d890'], [19, '#6a3a80', '#f89058'], [21, '#141a48', '#3c3068'], [24, '#0e1238', '#28285c']];
export function surface(c, x, y, w, h, S, t, moving) {
  c.save(); px(c, x - 3, y - 3, w + 6, h + 6, INK); px(c, x - 2, y - 2, w + 4, h + 4, '#d8854a'); px(c, x - 1, y - 1, w + 2, h + 2, INK); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const hr = S.hour % 24; let k = SKYT.findIndex((q) => q[0] > hr) - 1; if (k < 0) k = 0; const [, a, b] = SKYT[k]; const gy = y + Math.round(h * 0.72); px(c, x, y, w, h, a); for (let i = 0; i < 8; i++) veil(c, b, (i + 1) / 9, x, y + Math.round((gy - y) * i / 8), w, Math.ceil((gy - y) / 8) + 1);
  const night = hr < 5 || hr >= 21; if (night) for (let i = 0; i < 14; i++) px(c, x + hash(i) * w, y + hash(i + 40) * h * 0.55, 1, 1, '#fff6d0'); c.fillStyle = night ? '#f0f0ff' : '#fff0a0'; disc(c, x + w * 0.8, y + h * 0.24, night ? 3 : 4);
  const o = S.hour * 5 + (moving ? t * 3 : 0); for (let i = 0; i < w; i++) { const q = i + o * 0.3; const bh = 4 + Math.sin(q * 0.07) * 3 + (((q % 90) + 90) % 90 > 78 ? 7 : 0); px(c, x + i, gy - bh, 1, bh, night ? '#2c2850' : '#a87858'); }
  px(c, x, gy, w, h, night ? '#2a3a40' : '#b8a050'); for (let i = 0; i < 24; i++) px(c, x + (((hash(i) * w - o) % w) + w) % w, gy + 2 + hash(i * 3) * (h * 0.24), 1, 2, night ? '#3c5450' : '#8a8a3c');
  const m = S.settler.mood, wx = x + w * 0.2, by = y + h - 4; const rest = m === 'sleep' || m === 'broken' || night;
  px(c, wx, by - 11, 16, 6, '#f8f0dc'); px(c, wx + 1, by - 12, 14, 1, '#f8f0dc'); px(c, wx, by - 5, 17, 3, '#8a4a2a'); for (const q of [3, 13]) { ring(c, wx + q, by - 2, 2, '#3c2418'); } if (!rest) { px(c, wx + 20, by - 6, 8, 4, '#7a5040'); px(c, wx + 28, by - 7, 2, 3, '#7a5040'); px(c, wx + 21, by - 2, 1, 2, '#4a3028'); px(c, wx + 26, by - 2, 1, 2, '#4a3028'); }
  const sx = x + w * 0.72, bob = moving && !rest ? Math.round(Math.abs(Math.sin(t * 6))) : 0;
  if (m === 'sleep' || (night && m === 'walk')) { px(c, sx - 6, by - 2, 11, 2, '#c04a5a'); px(c, sx + 4, by - 4, 3, 2, '#e8b088'); ptext(c, 'z', sx + 9 + Math.sin(t) * 2, by - 21 - (t * 3 % 5), '#fff', 15); if (!m.startsWith('s')) { px(c, sx - 13, by - 2, 4, 2, '#5c3418'); px(c, sx - 12, by - 5 + (t * 8 % 2 | 0), 2, 3, '#ffb84a'); } } else person(c, sx, by - bob);
  if (m === 'drink') { px(c, sx + 5, by - 2, 16, 3, '#58b8e8'); px(c, sx + 2, by - 5, 2, 2, '#c8c8d8'); } if (m === 'eat') { food(c, 'bacon', sx + 4, by - 8); } if (m === 'medicine') { px(c, sx + 3, by - 8, 2, 1, '#c8c8d8'); px(c, sx + 3, by - 7, 3, 5, '#4a9a78'); } if (m === 'hungry') px(c, sx + 5, by - 1, 5, 1, '#c8c8d8'); if (m === 'broken') { ring(c, sx - 8, by - 1, 2, '#3c2418'); if (t % 2 < 1) ptext(c, '!', sx + 3, by - 22, '#ff4a4a', 15); }
  c.restore();
}
export function finale(c, t, name, lines, win) { // the last picture, up top at sundown
  const W = c.canvas.width; const key = 'fin' + win; if (!cache[key]) cache[key] = skyTile({ sky: win ? ['#241a4c', '#6a2f7c', '#d8506c', '#ff9a4c', '#ffe08a'] : ['#0a0820', '#1c1440', '#40285c', '#7a4478', '#c87a88'], glow: '#ffffff' }, 118);
  c.drawImage(cache[key], 0, 0); sun(c, W * 0.22, 96, 15, win ? '#fff3b0' : '#f0e8ff'); const dk = win ? '#5a2c4c' : '#241a40', md = win ? '#8a4a3c' : '#2c2450';
  for (let i = 0; i < W; i++) { const h = 14 + Math.sin(i * 0.03) * 6 + Math.sin(i * 0.11) * 2; px(c, i, 118 - h, 1, h, dk); const d = Math.abs(i - W * 0.86); if (d < 24) px(c, i, 118 - 24 + d * 0.7, 1, 24, dk); if (d < 3) px(c, i, 62 + d * 3, 1, 50, dk); }
  px(c, 0, 118, W, 62, md); for (let i = 0; i < 200; i++) px(c, hash(i) * W, 119 + hash(i * 3) * 60, 1, 2 + hash(i) * 3, i % 2 ? dk : win ? '#c8803c' : '#40386c');
  const w = 146, x = Math.round(W / 2 - w / 2), y = 26; c.fillStyle = INK; for (let j = 0; j < 118; j++) { const q = j < 34 ? Math.sqrt(1 - ((34 - j) / 34) ** 2) : 1; const hw = Math.round((w / 2 + 2) * (0.35 + 0.65 * q)); c.fillRect(W / 2 - hw, y - 2 + j, hw * 2, 1); }
  for (let j = 0; j < 114; j++) { const q = j < 32 ? Math.sqrt(1 - ((32 - j) / 32) ** 2) : 1; const hw = Math.round((w / 2) * (0.35 + 0.65 * q)); px(c, W / 2 - hw, y + j, hw * 2, 1, '#b0a8c0'); px(c, W / 2 - hw, y + j, 3, 1, '#dcd4e4'); px(c, W / 2 + hw - 5, y + j, 5, 1, '#80789c'); }
  for (let i = 0; i < 50; i++) px(c, x + 8 + hash(i) * (w - 18), y + 14 + hash(i * 7) * 94, 1 + hash(i) * 2 | 0, 1, '#9890b0');
  lines.forEach((l, i) => ptext(c, l, W / 2, y + 16 + i * 16, '#2a1a3c', 15, 'center')); for (let i = -8; i < w + 8; i += 3) px(c, x + i, 137 + hash(i + 50) * 4, 2, 6, i % 2 ? dk : md);
}

// ------------------------------------------------------------- pixel type
const tc = new Map();
export function ptext(c, s, x, y, col, size = 15, align = 'left') { const k = s + col + size; let m = tc.get(k); if (!m) { const [q, g] = mk(4, 4); const px_ = size > 20 ? 112 / 3 : 56 / 3; g.font = `${px_}px "Jersey 10"`; q.width = Math.max(1, Math.ceil(g.measureText(s).width) + 2); q.height = size + 9; g.font = `${px_}px "Jersey 10"`; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(s, 0, size); const im = g.getImageData(0, 0, q.width, q.height); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 110 ? 255 : 0; g.putImageData(im, 0, 0); m = q; if (tc.size > 300) tc.clear(); tc.set(k, m); } c.drawImage(m, Math.round(align === 'center' ? x - m.width / 2 : x), Math.round(y)); }
function snap(g, w, h, cols) { const im = g.getImageData(0, 0, w, h), k = cols.map(rgb); for (let i = 0; i < im.data.length; i += 4) { if (im.data[i + 3] < 128) { im.data[i + 3] = 0; continue; } let b = 0, bd = 1e9; for (let j = 0; j < k.length; j++) { const d = (im.data[i] - k[j][0]) ** 2 + (im.data[i + 1] - k[j][1]) ** 2 + (im.data[i + 2] - k[j][2]) ** 2; if (d < bd) bd = d, b = j; } im.data.set([...k[b], 255], i); } g.putImageData(im, 0, 0); }
const TUBE = ['#1c0229', '#a82068', '#ff5fa2', '#ff9cc6', '#ffe3ee'];
function tube(g, paths, w) { g.lineCap = g.lineJoin = 'round'; const run = (lw, col, dx, dy) => { g.lineWidth = lw; g.strokeStyle = col; for (const p of paths) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); g.stroke(); } }; run(w + 4, TUBE[0], 0, 1); run(w, TUBE[1], 0, 0); run(w - 2, TUBE[2], -0.6, -0.8); run(w * 0.45, TUBE[3], -1, -1.4); run(1.2, TUBE[4], -1.6, -2.2);
  g.lineWidth = 1; g.strokeStyle = TUBE[1]; for (const p of paths) for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i]; const L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L; for (let d = 4; d < L - 2; d += 5) { const x = ax + (bx - ax) * d / L, y = ay + (by - ay) * d / L; g.beginPath(); g.moveTo(x + nx * w * 0.5, y + ny * w * 0.5); g.lineTo(x + nx * w * 0.12, y + ny * w * 0.12); g.stroke(); } } }
const ADV = { I: 15, T: 28, L: 24 };
const GLY = { O: [[[8, 3], [15, 3], [20, 9], [20, 27], [15, 33], [8, 33], [3, 27], [3, 9], [8, 3]]], G: [[[19, 8], [15, 3], [8, 3], [3, 9], [3, 27], [8, 33], [15, 33], [20, 27], [20, 19], [13, 19]]], E: [[[18, 3], [4, 3], [4, 33], [18, 33]], [[4, 18], [15, 18]]], N: [[[4, 33], [4, 3], [19, 33], [19, 3]]], T: [[[1, 3], [21, 3]], [[11, 3], [11, 33]]], R: [[[4, 33], [4, 3], [13, 3], [18, 7], [18, 13], [13, 18], [4, 18]], [[11, 18], [19, 33]]], A: [[[2, 33], [11, 3], [20, 33]], [[6, 23], [16, 23]]], I: [[[4, 3], [4, 33]]], L: [[[4, 3], [4, 33], [17, 33]]] };
let logoC, logoN; // on a phone the first word is small, to sit under the menu buttons
export function logo(c, bob) { const small = c.canvas.width < 300; if (!logoC || logoN !== small) { const [q, g] = mk(200, 92); const word = (w, y0, k = 1) => { let x = 100 - ([...w].reduce((n, ch) => n + (ADV[ch] || 29), 0) - 7) * k / 2; for (const ch of w) { tube(g, GLY[ch].map((p) => p.map(([a, b]) => [a * k + x, b * k + y0])), k < 1 ? 4 : 7); x += (ADV[ch] || 29) * k; } }; word('OREGON', small ? 27 : 6, small ? 0.55 : 1); word('ENTRAIL', 48); snap(g, 200, 92, TUBE); logoC = q; logoN = small; } c.drawImage(logoC, Math.round(c.canvas.width / 2 - 100), (small ? 13 : 12) + bob); }

// ------------------------------------------------------------ the map
const ROUTE = [[100, 6], [100, 14], [101, 30], [102, 44], [112, 50], [122, 56], [122, 68], [110, 74], [98, 72], [88, 72], [80, 80], [84, 90], [96, 92], [112, 88], [126, 92], [128, 100], [116, 104], [98, 102], [82, 104], [80, 112], [92, 116], [110, 113], [124, 116], [126, 124], [112, 128], [96, 126], [84, 130], [88, 138], [100, 140], [84, 146], [70, 142], [62, 134], [62, 110], [62, 84], [64, 72], [80, 62], [100, 82], [124, 78], [142, 68], [146, 84], [146, 112], [144, 134], [130, 146], [116, 152], [112, 164]];
const ANCH = [[0, 0], [7, 2], [18, 3], [28, 7], [39, 10], [82, 14], [122, 19], [165, 23], [204, 26], [240, 29.6], [300, 44]];
function smooth(p) { for (let k = 0; k < 2; k++) { const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } o.push(p.at(-1)); p = o; } return p; }
const at = (inch) => { let i = ANCH.findIndex((a) => a[0] >= inch); if (i < 1) i = 1; const [a, b] = [ANCH[i - 1], ANCH[i]]; const u = a[1] + (b[1] - a[1]) * (inch - a[0]) / (b[0] - a[0]); const k = Math.min(ROUTE.length - 2, Math.floor(u)), f = u - k; return [ROUTE[k][0] + (ROUTE[k + 1][0] - ROUTE[k][0]) * f, ROUTE[k][1] + (ROUTE[k + 1][1] - ROUTE[k][1]) * f]; };
let mapC; export function map(c, inch, marks, t, graves = []) {
  const W = c.canvas.width, X = Math.round(W / 2 - 104); px(c, 0, 0, W, H, '#2a003a'); for (let i = 0; i < 8; i++) veil(c, '#5c1c74', 0.05 + i * 0.03, 0, i * 23, W, 23);
  if (!mapC) { const [q, g] = mk(200, H); const S = ROUTE.slice(0, 31), big = ROUTE.slice(30); g.lineCap = g.lineJoin = 'round'; tube(g, [smooth(big)], 13); tube(g, [smooth(S)], 7); g.fillStyle = TUBE[0]; g.beginPath(); g.ellipse(115, 60, 17, 14, 0.6, 0, 7); g.fill(); g.fillStyle = TUBE[2]; g.beginPath(); g.ellipse(115, 60, 15, 12, 0.6, 0, 7); g.fill(); g.fillStyle = TUBE[3]; g.beginPath(); g.ellipse(112, 56, 8, 5, 0.6, 0, 7); g.fill(); snap(g, 200, H, TUBE); mapC = q; }
  c.drawImage(mapC, X, 0); for (let i = 0; i <= inch; i += 1.5) { const [a, b] = at(i); if ((i / 1.5) % 2 < 1) px(c, X + a, b, 2, 2, '#ffe07a'); }
  for (const g of graves) { const [a, b] = at(g.inch); px(c, X + a - 1, b - 5, 4, 5, '#c8c0d8'); px(c, X + a, b - 6, 2, 1, '#c8c0d8'); }
  for (const m of marks) { const [a, b] = at(m.at); px(c, X + a - 2, b - 2, 5, 5, INK); px(c, X + a - 1, b - 1, 3, 3, m.at <= inch ? '#ffe07a' : '#fff'); }
  const [a, b] = at(inch); if (t % 1 < 0.7) { c.fillStyle = INK; disc(c, X + a, b, 5); c.fillStyle = '#ffe07a'; disc(c, X + a, b, 3.4); }
}
