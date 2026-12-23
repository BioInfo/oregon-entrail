// Plays thousands of trips with three kinds of player. Usage: node test/balance.js [trips]
import * as M from '../src/sim.js'; import { EVENTS, LM, NAMES } from '../src/data.js';
const N = +process.argv[2] || 2000; const bad = [];
const KIT = { banker: { ox: 4, sugar: 800, coat: 10, shot: 100, part: 3 }, carpenter: { ox: 3, sugar: 700, coat: 6, shot: 60, part: 1 }, farmer: { ox: 3, sugar: 500, coat: 5, shot: 40, part: 1 } };
function choose(S, list, skill, R) { let k = 0; for (;;) { const ok = list.filter((c) => !c.ok || c.ok(S)); if (!ok.length) { bad.push('no choice open'); return; } let c = ok[Math.floor(R() * ok.length)]; if (k > 2) c = ok.find((q) => !q.again) || c; const s = Math.max(0, Math.min(1, skill + (R() - 0.5) * 0.5)); const out = c.mini ? c.after(S, s, { sugar: 60 }) : c.f(S); if (typeof out !== 'string' || /undefined|NaN|null/.test(out)) bad.push(`${c.t}: ${out}`); if (!c.again || S.over) return; k++; } }
export function trip(prof, meal, skill, seed) {
  let r = seed; const R = () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; const S = M.newGame({ prof, meal, names: NAMES.slice(0, 5), seed });
  for (const [k, n] of Object.entries(KIT[prof])) { S.inv[k] += n; S.inv.iron -= n / M.GOODS[k].step * M.GOODS[k].price; } if (S.inv.iron < 0) bad.push(prof + ' overspent');
  let ev = 0, ticks = 0; while (!S.over && ticks++ < 400) {
    if (S.inv.sugar < 60 && S.inv.shot >= 10 && skill > 0.3) { M.pass(S); M.add(S, 'shot', -10); M.add(S, 'sugar', 30 + 70 * skill); }
    if (M.partyHealth(S) < 45 && S.settler.mi > 30 && skill > 0.3) { M.pass(S, 3, true); continue; }
    S.pace = skill > 0.6 && M.partyHealth(S) > 80 ? 1 : 0; const o = M.travel(S, EVENTS);
    if (o.type === 'event') { ev++; const tx = o.ev.text(S); if (/undefined|NaN/.test(tx)) bad.push(o.ev.id + ' ' + tx); choose(S, o.ev.choices, skill, R); }
    if (o.type === 'landmark' && !S.over) { if (o.lm.id === 'colon') { M.finish(S); break; } const L = LM[o.lm.id]; if (L.text) L.text(S); if (L.choices) choose(S, L.choices, skill, R); if (S.inch >= 300 && !S.over) { M.finish(S); break; } if (o.lm.id === 'post') { while (S.inv.iron > 20 && S.inv.sugar < 300) { S.inv.iron -= 14; S.inv.sugar += 50; } } }
    for (const k in S.inv) if (!(S.inv[k] >= 0)) bad.push(`${k}=${S.inv[k]}`);
  }
  return { S, ev, ticks };
}
for (const [label, skill] of [['careless', 0.2], ['average', 0.55], ['good', 0.85]]) for (const prof of ['banker', 'carpenter', 'farmer']) {
  let win = 0, fatal = 0, surg = 0, dead = 0, ev = 0, h = 0, left = 0, mi = 0, pts = 0, stuck = 0; const why = {};
  for (let i = 0; i < N; i++) { const { S, ev: e } = trip(prof, ['creek', 'beans', 'fly'][i % 3], skill, i * 7919 + 13); ev += e; h += S.hour; S.dead.forEach((d) => (why[d.cause] = (why[d.cause] || 0) + 1)); if (!S.over) stuck++; else if (S.over.win) { win++; fatal += S.over.fatal; left += M.alive(S).length; mi += S.settler.mi; pts += S.over.pts; } else S.over.why === 'surgeon' ? surg++ : dead++; }
  const pc = (n) => (100 * n / N).toFixed(0).padStart(3) + '%'; console.log(label.padEnd(9), prof.padEnd(10), 'reach', pc(win), 'fatal', pc(fatal), 'surgeon', pc(surg), 'wiped', pc(dead), '| events', (ev / N).toFixed(1), 'hours', (h / N).toFixed(0), 'left', (left / win || 0).toFixed(1), 'mi', (mi / win || 0).toFixed(0), 'pts', (pts / win || 0).toFixed(0), stuck ? 'STUCK ' + stuck : '', '|', Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' ' + (v / N).toFixed(1)).join(', '));
}
if (bad.length) { console.log('BAD', bad.length, [...new Set(bad)].slice(0, 12)); process.exit(1); } console.log('text and state clean');
