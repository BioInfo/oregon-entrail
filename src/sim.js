// Rules only. No DOM, no canvas, so test/balance.js can play thousands of trips.
export const TICK_H = 2;          // hours per travel step
export const TOTAL_IN = 300;      // 25 feet, the usual figure for a living adult
export const SETTLER_MI = 82;     // Chimney Rock country to the Fort Laramie surgeon
const BASE_IN = 5.5;              // inches per step at a steady pace, full team
const SETTLER_STEP = 1.3;         // miles per step, averaged over day and night

export const PROFS = {
  banker: { name: 'Plasmid banker from Boston', iron: 1600, mult: 1, note: 'Rich. Useless with a hammer.' },
  carpenter: { name: 'Membrane carpenter from Ohio', iron: 800, mult: 2, note: 'Repairs the wagon without spare parts, most days.' },
  farmer: { name: 'Farmer from a puddle in Kansas', iron: 400, mult: 3, note: 'Broke. Tough. Hard to kill.' },
};
export const MEALS = {
  creek: { name: 'In a cup of creek water', note: 'Fast. Nothing to shield you from the acid.', ph: 1.6 },
  beans: { name: 'On a plate of cold beans', note: 'A meal weakens the acid, but you start six hours late.', ph: 3.6 },
  fly: { name: 'On the feet of a housefly', note: 'A real route. You arrive with extra sugar and one party member unwell.', ph: 2.2 },
};
export const PACES = [
  { name: 'steady', mult: 1, strain: 0.4 },
  { name: 'strenuous', mult: 1.35, strain: 1.9 },
  { name: 'grueling', mult: 1.7, strain: 3.8 },
];
export const RATIONS = [
  { name: 'bare bones', eat: 1, heal: -1.6 },
  { name: 'meager', eat: 2, heal: 0.2 },
  { name: 'filling', eat: 3, heal: 1.2 },
];
export const GOODS = {
  ox: { name: 'E. coli oxen', unit: 'each', price: 40, step: 1, why: 'You can\'t swim. They can. Three make a full team.' },
  sugar: { name: 'Sugar', unit: '50 grains', price: 10, step: 50, why: 'Five settlers on filling rations eat 15 grains every two hours.' },
  coat: { name: 'Acid coats', unit: 'each', price: 10, step: 1, why: 'One apiece for the stomach. They wear out.' },
  shot: { name: 'Enzyme shot', unit: '20 rounds', price: 20, step: 20, why: 'For hunting, and for disagreements.' },
  part: { name: 'Spare parts', unit: 'each', price: 25, step: 1, why: 'Wheels, axles, a tongue. The wagon tongue, not his.' },
};
export const PLASMIDS = {
  acid: { name: 'Acid plasmid', note: 'Acid does half damage.' },
  colicin: { name: 'Colicin plasmid', note: 'Rival bacteria think twice. Fights go better.' },
  iron: { name: 'Siderophore plasmid', note: 'You pull a little iron out of the scenery as you travel.' },
  grip: { name: 'Adhesin plasmid', note: 'You hold on better when things move suddenly.' },
};

export const LANDMARKS = [
  { id: 'molar', at: 0, name: 'Fort Molar', region: 'mouth' },
  { id: 'tonsil', at: 7, name: 'Tonsil Pass', region: 'throat' },
  { id: 'acid', at: 18, name: 'the Acid Flats', region: 'stomach' },
  { id: 'pylorus', at: 28, name: 'the Pyloric Gate', region: 'stomach' },
  { id: 'bile', at: 39, name: 'Bile Falls', region: 'duodenum' },
  { id: 'worm', at: 82, name: 'the Old Tapeworm', region: 'jejunum' },
  { id: 'post', at: 122, name: 'Crypt Springs', region: 'jejunum' },
  { id: 'peyer', at: 165, name: 'Fort Peyer', region: 'ileum' },
  { id: 'paneth', at: 204, name: 'Paneth Canyon', region: 'ileum' },
  { id: 'valve', at: 240, name: 'the Ileocecal Valve', region: 'valve' },
  { id: 'colon', at: 300, name: 'Colon Territory', region: 'colon' },
];

// What the country gives you. Flavor, not fact: only the yellow notes in data.js are fact-checked.
export const AILS = {
  mouth: ['lysozyme burns'], throat: ['lysozyme burns', 'mucus fever'], stomach: ['acid lung', 'acid burns'], duodenum: ['bile sickness', 'trypsin bites'],
  jejunum: ['osmotic shock', 'mucus fever', 'an iron deficiency', 'trypsin bites'], ileum: ['osmotic shock', 'an iron deficiency', 'defensin wounds', 'antibody rash'], any: ['osmotic shock'],
};

export function rnd(S) { // mulberry32, state kept in S so a save resumes the same trip
  S.rng = (S.rng + 0x6D2B79F5) | 0;
  let t = S.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const chance = (S, p) => rnd(S) < p;
export const between = (S, a, b) => Math.round(a + rnd(S) * (b - a));
export const pick = (S, a) => a[Math.floor(rnd(S) * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function newGame({ prof = 'carpenter', meal = 'creek', names, settler = 'Ezekiel', seed = Date.now() | 0 }) {
  const S = {
    v: 1, rng: seed, prof, meal, ph: MEALS[meal].ph, hour: 7, inch: 0, next: 1, pace: 0, rations: 2,
    settler: { n: settler, mi: SETTLER_MI, mood: 'walk', slow: 0 },
    party: names.map((n) => ({ n, hp: 100, alive: true, ill: null })),
    inv: { iron: PROFS[prof].iron, sugar: 0, coat: 0, shot: 0, part: 0, ox: 0 },
    plasmids: [], seen: {}, dead: [], pending: [], stats: { sugar: 0, shots: 0, eaten: 0 }, over: null, sinceEvent: 0, starve: 0,
  };
  if (meal === 'beans') S.hour += 6, S.settler.mi -= SETTLER_STEP * 3;
  if (meal === 'fly') { S.inv.sugar += 100; S.party[4].hp = 60; }
  return S;
}

export const alive = (S) => S.party.filter((p) => p.alive);
export const leader = (S) => alive(S)[0] || S.party[0];
export const has = (S, p) => S.plasmids.includes(p);
export const region = (S) => LANDMARKS[Math.max(0, S.next - 1)].region;
export const partyHealth = (S) => { const a = alive(S); return a.length ? a.reduce((t, p) => t + p.hp, 0) / a.length : 0; };
export const healthWord = (S) => { const h = partyHealth(S); return h > 75 ? 'good' : h > 50 ? 'fair' : h > 25 ? 'poor' : 'very poor'; };
export const dayOf = (S) => Math.floor(S.hour / 24) + 1;
export const clock = (S) => { const h = S.hour % 24; return `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`; };

export function hurt(S, p, n, cause) {
  if (!p || !p.alive) return;
  if (S.prof === 'farmer') n *= 0.85;
  p.hp = clamp(p.hp - n, 0, 100);
  if (p.hp <= 0) { p.alive = false; p.cause = cause; p.ill = null; S.dead.push({ n: p.n, cause, inch: Math.round(S.inch), hour: S.hour }); S.pending.push({ n: p.n, cause }); }
  if (!alive(S).length) S.over = { win: false, why: 'dead', cause };
}
export const hurtAll = (S, n, cause) => alive(S).forEach((p) => hurt(S, p, n * (0.6 + rnd(S) * 0.8), cause));
export const healAll = (S, n) => alive(S).forEach((p) => { p.hp = clamp(p.hp + n, 0, 100); });
export function add(S, k, n) {
  const before = S.inv[k]; S.inv[k] = Math.max(0, Math.round(before + n)); return S.inv[k] - before;
}
export function loseSome(S, frac) { // returns a phrase naming what went overboard
  const out = [];
  for (const [k, label] of [['sugar', 'grains of sugar'], ['shot', 'rounds of shot'], ['coat', 'acid coats'], ['part', 'spare parts']]) {
    const n = Math.floor(S.inv[k] * frac * (0.5 + rnd(S)));
    if (n > 0) { add(S, k, -n); out.push(`${n} ${n === 1 ? label.replace(/s$/, '').replace('grains', 'grain').replace('rounds', 'round') : label}`); }
  }
  return out.length ? out.join(', ') : 'nothing you will miss';
}
export function move(S, inches) { // never jumps a landmark
  const nx = LANDMARKS[S.next]; const was = S.inch;
  S.inch = Math.min(nx ? nx.at : TOTAL_IN, S.inch + inches); return Math.round(S.inch - was);
}
export function divide(S) { // bacteria restock a party the honest way
  const p = [...alive(S)].sort((a, b) => b.hp - a.hp)[0]; const i = S.party.findIndex((q) => !q.alive);
  if (!p || i < 0 || p.hp < 60) return null;
  const base = p.n.replace(/ (II|III|IV|V|VI|VII|VIII|IX|X)$/, ''); const num = ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  S.gen = S.gen || {}; const g = S.gen[base] = (S.gen[base] ?? -1) + 1;
  const kid = { n: `${base} ${num[g % num.length]}`, hp: Math.round(p.hp / 2) + 15, alive: true, ill: null };
  p.hp = kid.hp; S.party[i] = kid; return { p, kid };
}

// Time passes whether or not you travel.
export function pass(S, steps = 1, resting = false) {
  for (let i = 0; i < steps && !S.over; i++) {
    S.hour += TICK_H;
    if (S.settler.slow > 0) S.settler.slow--; else S.settler.mi = Math.max(0, S.settler.mi - SETTLER_STEP);
    const r = RATIONS[S.rations]; const need = alive(S).length * r.eat;
    const fed = S.inv.sugar >= need; S.inv.sugar = Math.max(0, S.inv.sugar - need);
    S.starve = fed ? 0 : S.starve + 1;
    for (const p of alive(S)) {
      let d = fed ? r.heal : -Math.min(6, 2 + S.starve);
      if (resting) d += 2.6; else d -= PACES[S.pace].strain;
      if (p.ill) { d -= resting ? 3 : 6.2; p.ill.left -= resting ? 2 : 1; }
      const cause = !fed ? 'starvation' : p.ill ? p.ill.name : 'exhaustion';
      if (d < 0) hurt(S, p, -d * (0.6 + rnd(S) * 0.8), cause); else p.hp = clamp(p.hp + d, 0, 100);
      if (p.ill && p.ill.left <= 0) p.ill = null;
    }
    if (has(S, 'iron') && !resting) S.inv.iron += 3;
    if (S.settler.mi <= 0 && !S.over) S.over = { win: false, why: 'surgeon' };
  }
}

// One travel step. Returns { type: 'landmark'|'event'|'none' }.
export function travel(S, events) {
  S._r = region(S);
  pass(S);
  if (S.over) return { type: 'over' };
  const team = S.inv.ox >= 3 ? 1 : S.inv.ox === 2 ? 0.8 : S.inv.ox === 1 ? 0.55 : 0.2;
  move(S, BASE_IN * PACES[S.pace].mult * team);
  const nx = LANDMARKS[S.next];
  if (nx && S.inch >= nx.at) { S.next++; S.sinceEvent = 0; return { type: 'landmark', lm: nx }; }
  S.sinceEvent++;
  if (S.hour > 13 && chance(S, 0.085)) {
    const well = alive(S).filter((p) => !p.ill); const p = pick(S, well.length ? well : alive(S));
    if (!p.ill) { p.ill = { name: pick(S, AILS[S._r] || AILS.any), left: between(S, 5, 9) }; return { type: 'ill', p }; }
  }
  if (chance(S, S.sinceEvent < 2 ? 0.12 : 0.42 + S.sinceEvent * 0.12)) {
    const pool = events.filter((e) => !(S.seen[e.id] >= (e.max || 1))).map((e) => [e, e.w(S)]).filter((x) => x[1] > 0);
    let t = rnd(S) * pool.reduce((a, x) => a + x[1], 0);
    for (const [e, w] of pool) { t -= w; if (t <= 0) { S.seen[e.id] = (S.seen[e.id] || 0) + 1; S.sinceEvent = 0; return { type: 'event', ev: e }; } }
  }
  return { type: 'none' };
}

export function finish(S) {
  const n = alive(S).length;
  const pts = Math.round((n * 400 + partyHealth(S) * n + S.inv.iron * 0.5 + S.inv.sugar * 0.3 + S.inv.ox * 40 + S.settler.mi * 15) * PROFS[S.prof].mult);
  S.over = { win: true, n, pts, fatal: n >= 3 };
  return S.over;
}
export const RANKS = [[7000, 'Trail Legend'], [4500, 'Colon Pioneer'], [2500, 'Settler'], [1200, 'Greenhorn'], [0, 'Passing Through']];
export const rank = (p) => RANKS.find((r) => p >= r[0])[1];
