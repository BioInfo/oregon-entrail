// Every word the player reads about the trail, and what each choice does.
import { hurt, hurtAll, healAll, add, loseSome, move, divide, pass, alive, leader, has, chance, between, pick, rnd, PLASMIDS, MEALS } from './sim.js';

const other = (S) => { const a = alive(S); return a[Math.floor(rnd(S) * a.length)]; };
const Z = (S) => S.settler.n;
const G = (n) => `${n} grain${n === 1 ? '' : 's'} of sugar`;
const fight = (S) => 0.55 + (has(S, 'colicin') ? 0.25 : 0) + (S.prof === 'farmer' ? 0.05 : 0);

export const NAMES = ['Mabel', 'Clem', 'Otis', 'Prudence', 'Jedediah', 'Hattie', 'Silas', 'Beulah', 'Amos', 'Dorcas', 'Virgil', 'Opal', 'Enoch', 'Minnie', 'Rufus', 'Temperance'];
export const SETTLERS = ['Ezekiel', 'Obadiah', 'Josiah', 'Cornelius', 'Lavinia', 'Thaddeus'];

export function acid(S, k) { // one coat each, if there are enough to go round
  const n = alive(S).length; S._coated = S.inv.coat >= n; let c = S.inv.coat;
  for (const p of alive(S)) { const d = Math.max(4, (5.2 - S.ph) * 13) * k * (c-- > 0 ? 0.36 : 1) * (has(S, 'acid') ? 0.5 : 1); hurt(S, p, d * (0.8 + rnd(S) * 0.4), 'acid'); }
  add(S, 'coat', -Math.min(n, S.inv.coat) * (k > 0.6 ? 0.8 : 0.4));
}

// ---------------------------------------------------------------- landmarks
export const LM = {
  molar: { fact: 'Saliva carries lysozyme, an enzyme that cuts open bacterial walls. It\'s the first thing out here that wants you dead.' },
  tonsil: {
    text: (S) => `Two big red hills with the trail squeezed between them. The locals call them the Tonsils. There are soldiers in both, and they've seen your hats.`,
    fact: 'Tonsils are immune tissue. They sample whatever is swallowed and report it.',
    choices: [
      { t: 'Ride through at full gallop', f: (S) => { if (chance(S, 0.7)) { move(S, 4); return 'You go down with a swallow and gain four inches. Nobody looks back.'; } const p = other(S); hurt(S, p, 28, 'lysozyme'); return `The swallow comes late. ${p.n} is caught in the spray and takes it badly.`; } },
      { t: 'Wait for a mouthful and hide in it', f: (S) => { pass(S, 1); return `Two hours later ${Z(S)} takes a bite of hardtack. You go over the pass inside it, unseen.`; } },
    ],
  },
  acid: {
    text: (S) => `The trail ends at a yellow shore. Nothing grows here. ${S.ph < 2.3 ? "The air makes your eyes water, and you don't have eyes." : 'Supper is still floating in it.'}`,
    fact: 'An empty stomach sits near pH 1.5 to 2. Shigella survives it by burning glutamate to mop up acid, which helps explain why as few as 10 to 100 of them can make a person ill.',
    choices: [
      { t: 'Ford it', f: (S) => { acid(S, 1); return S._coated ? 'Hats on, coats buttoned. It takes an hour and most of the coats.' : 'You were short of coats. It shows.'; } },
      { t: 'Seal the wagon in mucus and float', mini: 'acid', after: (S, k) => { acid(S, 0.25 + (1 - k) * 0.6); if (k < 0.7) return `You make the far shore in pieces. You lose ${loseSome(S, 0.45 * (1 - k))}.`; return 'You make the far shore with the paint still on.'; } },
      { t: 'Hire a bean to carry you (35 iron)', ok: (S) => S.inv.iron >= 35, f: (S) => { add(S, 'iron', -35); acid(S, 0.3); return 'You cross deep inside a bean. It\'s dark, dry and a little crowded.'; } },
      { t: 'Wait for a meal to weaken it', again: true, f: (S) => { pass(S, 2); S.ph = Math.min(5, S.ph + 0.7 + rnd(S) * 1.4); return `Four hours go by. Something with gravy comes down. The acid reads pH ${S.ph.toFixed(1)}.`; } },
    ],
  },
  pylorus: {
    text: () => 'A ring of muscle blocks the trail. It opens a crack, lets some soup through, and shuts. A sign reads: LIQUIDS ONLY.',
    fact: 'The pylorus holds food back until it\'s ground down to specks a millimeter or two across. A bacterium is about a thousand times smaller than that.',
    choices: [
      { t: 'Wait your turn in line', f: (S) => { pass(S, 2); return 'Four hours in line behind a carrot. The gate opens. The carrot is told to go back.'; } },
      { t: 'Rush the gate', mini: 'cling', after: (S, k) => { if (k > 0.55) return 'You hold on through the squeeze and roll out the far side with your hats on.'; const l = loseSome(S, 0.35); hurtAll(S, 9, 'a sphincter'); return `The gate closes on the wagon. You lose ${l}.`; } },
      { t: 'Give the gatekeeper 30 iron', ok: (S) => S.inv.iron >= 30, f: (S) => { add(S, 'iron', -30); return 'It isn\'t clear who took the iron. The gate opens.'; } },
    ],
  },
  bile: {
    text: (S) => `A green river pours out of the hillside and foams across the trail. It smells like something ${S.settler.n} will apologize for.`,
    fact: 'Bile breaks up fat, and a bacterium is wrapped in it. Ordinary amounts don\'t stop Shigella. A long soak makes it huddle together in a film until the bile is gone.',
    choices: [
      { t: 'Ford the river', f: (S) => { hurtAll(S, 13, 'bile'); if (chance(S, 0.35)) return `The green gets in everything. You lose ${loseSome(S, 0.25)}.`; return 'You come out the other side green, sore and moving.'; } },
      { t: 'Wrap the wagon in mucus and float', f: (S) => { pass(S, 1); hurtAll(S, 4, 'bile'); if (chance(S, 0.25)) return `The wagon tips. You lose ${loseSome(S, 0.4)}.`; return 'It takes two hours and a great deal of mucus. You agree not to write home about it.'; } },
      { t: 'Wait for it to slow down', f: (S) => { pass(S, 3); return 'Six hours after supper the falls thin to a trickle. You walk across.'; } },
    ],
  },
  worm: {
    text: (S) => `The trail runs alongside a pale wall for most of a day. Then the wall turns around and looks at you. "Morning," says the tapeworm. "Been here since Ohio. ${Z(S)} doesn't know."`,
    fact: 'A beef tapeworm can pass 20 feet and live for years in one person. It hangs on by the head with four suckers and helps itself to supper.',
    choices: [
      { t: 'Pay 60 grains of sugar to ride the tapeworm', ok: (S) => S.inv.sugar >= 60, f: (S) => { add(S, 'sugar', -60); const n = move(S, 26); healAll(S, 8); return `You ride ${n} inches on the back of the tapeworm. He tells you about Ohio the entire way.`; } },
      { t: 'Ask what lies ahead', f: (S) => { S.flags = { ...S.flags, tip: 1 }; return '"Fort Peyer is soldiers," he says. "Don\'t go in the front. And when you hit the big valve, tie everything down. After that it\'s all river." He thinks a while. "Never been myself. I\'m attached here."'; } },
      { t: 'Ask him for something to eat', f: (S) => { if (chance(S, 0.6)) { add(S, 'sugar', 45); return 'He lets you have 45 grains. "Plenty more where that came from," he says. "It isn\'t mine."'; } return '"I\'m eating for four thousand segments," he says, and turns back into a wall.'; } },
    ],
  },
  post: {
    text: () => 'Smoke rises from a crypt between the villi. A sign: LACTOBACILLUS & SONS, DRY GOODS. The sons all look the same.',
    fact: 'The gut lining replaces itself every two to five days. New cells are born in the crypts, ride up the villi and fall off the top. The ground out here really does move.',
    store: 1.4,
  },
  peyer: {
    text: (S) => `Bald domes on the horizon, and somebody's been sweeping. ${S.flags?.tip ? 'The tapeworm warned you about this one. ' : ''}Fort Peyer. The flag is a white blood cell.`,
    fact: "Peyer's patches are watch posts. M cells on the domes carry samples of passing bacteria inside for the immune system to look at. Shigella uses the same kind of door in the colon to get in.",
    choices: [
      { t: 'Go around, the long way', f: (S) => { pass(S, 3); return 'Six hours through thick mucus. You hear a bugle once, far off.'; } },
      { t: 'Walk in the front gate as a sample', f: (S) => { if (chance(S, S.flags?.tip ? 0.45 : 0.55)) { const n = between(S, 60, 110); add(S, 'iron', n); return `An M cell carries you straight inside, no questions asked. You leave through the armory with ${n} iron.`; } const p = other(S); hurt(S, p, 70, 'a white blood cell'); hurtAll(S, 6, 'a white blood cell'); return `They were expecting you. ${p.n} stays behind to hold the door.`; } },
      { t: 'Sneak past at night', f: (S) => { pass(S, 1); if (chance(S, 0.62)) return 'It\'s always night in here. You sneak past anyway.'; hurtAll(S, 14, 'a white blood cell'); return 'Somebody sneezes. It\'s a running fight for eleven inches.'; } },
    ],
  },
  paneth: {
    text: () => "The canyon gets narrow. The Paneth cells sit up in the rocks with their laps full of granules, and they've been bored all week.",
    fact: 'Paneth cells sit at the bottom of the crypts and release defensins, small proteins that kill many bacteria. In lab studies one of them, HD5, backfires and helps Shigella get in.',
    choices: [
      { t: 'Run the canyon', mini: 'cling', after: (S, k) => { hurtAll(S, 22 * (1 - k) + 3, 'defensins'); return k > 0.6 ? 'Defensins come down like hail. You keep your head low and get through.' : 'Defensins come down like hail. The wagon cover looks like lace.'; } },
      { t: 'Shoot back (15 rounds)', ok: (S) => S.inv.shot >= 15, f: (S) => { add(S, 'shot', -15); if (chance(S, fight(S) + 0.1)) { const n = between(S, 20, 60); add(S, 'iron', n); return `They duck. You pick ${n} iron out of the gravel on the way by.`; } hurtAll(S, 14, 'defensins'); return 'They have the high ground and all day.'; } },
      { t: 'Hang spare coats over the wagon (2 coats)', ok: (S) => S.inv.coat >= 2, f: (S) => { add(S, 'coat', -2); hurtAll(S, 3, 'defensins'); return 'The coats are ruined. You\'re not.'; } },
    ],
  },
  valve: {
    text: (S) => `This is the last gate. You can hear a river behind it, and past that, somebody singing badly. ${Z(S)} is ${Math.round(S.settler.mi)} miles from Fort Laramie. There are five feet to go.`,
    fact: 'The ileocecal valve is a one way door between the small intestine and the colon. On the far side each gram holds a hundred billion bacteria or more, and they don\'t make room. Biologists call that colonization resistance.',
    choices: [
      { t: 'Tie everything down and run the river', mini: 'colon', after: (S, k, g) => { pass(S, 3); move(S, 60); add(S, 'sugar', g?.sugar || 0); hurtAll(S, 46 * (1 - k) + 3, 'the resident flora'); return k > 0.7 ? 'You land soft in the bend of the descending colon.' : 'You land hard in the bend of the descending colon, and count heads.'; } },
      { t: 'Camp six hours first', again: true, f: (S) => { pass(S, 3, true); return `Everyone sleeps. ${Z(S)} doesn\'t stop to wait for you.`; } },
    ],
  },
};

// ------------------------------------------------------------------ events
// w: how likely, given the state. f returns the line that follows.
export const EVENTS = [
  // What the settler does up top
  { id: 'creek', max: 2, w: (S) => 9, mood: 'drink', art: 'flood', surface: true,
    text: (S) => `${Z(S)} kneels at a creek downstream of forty oxen and drinks deep.`,
    choices: [
      { t: 'Ride the flood', mini: 'cling', after: (S, k) => { const n = move(S, 10 + 12 * k); if (k > 0.5) return `You ride it ${n} inches and lose nothing but a hat.`; return `It carries you ${n} inches and keeps ${loseSome(S, 0.35)}.`; } },
      { t: 'Dig in and let it pass', f: (S) => { pass(S, 1); return 'Two hours clinging to a villus. It passes.'; } },
    ] },
  { id: 'steak', w: () => 7, mood: 'eat', art: 'feast', surface: true,
    text: (S) => `${Z(S)} shot a buffalo and plans to eat all of it, tonight, on principle.`,
    choices: [
      { t: 'Stop and fill the wagon', f: (S) => { pass(S, 1); const n = between(S, 90, 150); add(S, 'sugar', n); healAll(S, 10); return `It rains supper. You haul in ${G(n)} worth of it, and everyone sleeps well.`; } },
      { t: 'Use the traffic to cover some ground', f: (S) => { const n = move(S, 12); add(S, 'sugar', 40); return `You travel ${n} inches inside a crowd of steak, picking up 40 grains on the way.`; } },
    ] },
  { id: 'fast', w: (S) => (['jejunum', 'ileum', 'duodenum'].includes(S._r) ? 9 : 0), mood: 'hungry', art: 'wave', surface: true,
    text: (S) => `${Z(S)} skipped supper to save flour. The ground hums. Somewhere behind you the Housekeeper has started her rounds.`,
    fact: 'On an empty stomach a strong wave sweeps the small intestine clean every 90 minutes to two hours. Doctors really do call it the housekeeper.',
    choices: [
      { t: 'Grab the wall and hold on', mini: 'cling', after: (S, k) => { if (k > 0.55) { const n = move(S, 9); return `She sweeps you ${n} inches down the trail and finds nothing to complain about.`; } hurtAll(S, 10, 'housekeeping'); return `She doesn\'t miss a corner. You lose ${loseSome(S, 0.3)}.`; } },
      { t: 'Cut the load and run ahead of her', f: (S) => { const n = move(S, 18); add(S, 'sugar', -Math.min(S.inv.sugar, 70)); return `You throw off sugar and run ${n} inches flat out.`; } },
    ] },
  { id: 'laudanum', w: () => 6, mood: 'sleep', art: 'calm', surface: true,
    text: (S) => `${Z(S)} has a sore tooth and takes laudanum for it. The walls stop moving. So does the current. So does ${Z(S)}.`,
    fact: 'Laudanum is opium in alcohol. Opiates slow the gut nearly to a halt, so for once a frontier remedy did what the bottle said.',
    choices: [
      { t: 'Rest while it\'s quiet', f: (S) => { S.settler.slow += 5; pass(S, 3, true); return `The best six hours of the trip. Up top, ${Z(S)} snores in the wagon and makes poor time.`; } },
      { t: 'Press on through the still water', f: (S) => { S.settler.slow += 5; const n = move(S, 9); return `No current to help you and none to fight. ${n} quiet inches, and ${Z(S)} is going nowhere.`; } },
    ] },
  { id: 'calomel', w: (S) => (S.hour > 24 ? 7 : 0), mood: 'medicine', art: 'storm', surface: true,
    text: (S) => `A man at the next campfire sold ${Z(S)} calomel, a cure for everything. It's mercury. The sky turns the color of a nickel and everybody looks at you, because you're the leader.`,
    fact: 'Calomel is mercury chloride, a violent purgative. Doctors of the day gave it for dysentery, which already had that part covered.',
    choices: [
      { t: 'Circle the wagon and take shelter', f: (S) => { pass(S, 1); hurtAll(S, 9, 'calomel'); return 'It comes down gray for two hours. The oxen will not discuss it.'; } },
      { t: 'Run with the storm', mini: 'cling', after: (S, k) => { const n = move(S, 20); hurtAll(S, 20 * (1 - k) + 4, 'calomel'); return `Twenty inches in twenty minutes, or near it: you make ${n}. You wouldn\'t do it again.`; } },
    ] },
  { id: 'castor', w: (S) => (S.hour > 30 ? 5 : 0), mood: 'medicine', art: 'flood', surface: true,
    text: (S) => `${Z(S)} took a spoonful of castor oil from somebody's aunt. She said it'd be gentle. She's said that before.`,
    choices: [
      { t: 'Let the oxen run', f: (S) => { const n = move(S, 26); const l = loseSome(S, 0.2); return `Nobody steers. You cover ${n} inches and lose ${l}.`; } },
      { t: 'Tie up and wait', f: (S) => { pass(S, 1); hurtAll(S, 3, 'castor oil'); return 'The whole country goes by you at a gallop.'; } },
    ] },
  { id: 'whiskey', w: () => 5, mood: 'drink', art: 'storm', surface: true,
    text: (S) => `${Z(S)} has traded a good shirt for bad whiskey and is singing about it.`,
    choices: [
      { t: 'Seal the wagon', f: (S) => { hurtAll(S, 5, 'whiskey'); return 'It burns going over. The oxen are cheerful all afternoon.'; } },
      { t: 'Hold out a cup', f: (S) => { const p = other(S); hurt(S, p, 12, 'whiskey'); healAll(S, 6); return `Morale is excellent. ${p.n} has to be carried.`; } },
    ] },
  { id: 'axle', w: () => 7, mood: 'broken', art: 'calm', surface: true,
    text: (S) => `Up top, ${Z(S)} breaks an axle and says a word you have never heard before.`,
    choices: [{ t: 'Enjoy the delay', f: (S) => { S.settler.slow += 6; return `${Z(S)} loses half a day. You didn\'t do this, but you take credit.`; } }] },
  { id: 'shortcut', w: (S) => (S.hour > 20 ? 5 : 0), mood: 'walk', art: 'calm', surface: true,
    text: (S) => `${Z(S)} has met a man who knows a shortcut to Fort Laramie. For once it\'s a real one.`,
    choices: [
      { t: 'Pick up the pace', f: (S) => { S.settler.mi = Math.max(4, S.settler.mi - 9); const n = move(S, 8); hurtAll(S, 5, 'exhaustion'); return `The surgeon is nine miles closer. You push hard and make ${n} inches.`; } },
      { t: 'Trust the frontier to provide', f: (S) => { if (chance(S, 0.4)) { S.settler.slow += 3; return 'The shortcut ends at a cliff. The frontier provides.'; } S.settler.mi = Math.max(4, S.settler.mi - 9); return 'The surgeon is nine miles closer.'; } },
    ] },
  // Trouble on the trail
  { id: 'macro', max: 2, w: (S) => (['jejunum', 'ileum', 'duodenum', 'throat'].includes(S._r) ? 9 : 2), art: 'macro',
    text: () => "Something large and pale comes over the rise. It has no face and it isn't in a hurry. Somebody whispers that it's a macrophage. Somebody else has already packed.",
    fact: 'Macrophages swallow bacteria and digest them. Shigella lets itself be swallowed, breaks out of the bubble, and the macrophage dies with it loose inside.',
    choices: [
      { t: 'Let it eat you', f: (S) => { if (chance(S, 0.72)) { S.stats.eaten++; const n = between(S, 25, 60); add(S, 'iron', n); return `It eats the whole party. This was the plan. Some time later it\'s dead and you climb out with ${n} iron.`; } const p = other(S); hurt(S, p, 75, 'being eaten, on purpose'); return `It eats the whole party. This was the plan. ${p.n} had questions about the plan.`; } },
      { t: 'Shoot it (10 rounds)', ok: (S) => S.inv.shot >= 10, f: (S) => { add(S, 'shot', -10); if (chance(S, fight(S))) return 'It thinks about it, and leaves the way it came.'; hurtAll(S, 14, 'a white blood cell'); return 'It doesn\'t seem to notice being shot.'; } },
      { t: 'Run', f: (S) => { const n = move(S, 5); if (chance(S, 0.5)) return `You gain ${n} inches and keep all your people.`; const p = other(S); hurt(S, p, 32, 'a white blood cell'); return `You gain ${n} inches. ${p.n} was slower than the rest.`; } },
    ] },
  { id: 'iga', max: 2, w: (S) => (['mouth', 'throat', 'stomach'].includes(S._r) ? 3 : 8), art: 'iga',
    text: () => 'A posse of antibodies rides out of the mucus. Y shaped, every one of them, and good with a rope.',
    fact: 'Your gut makes more IgA than all other antibody types put together, about three grams a day. It coats bacteria and keeps them off the walls.',
    choices: [
      { t: 'Talk your way out', f: (S) => { if (chance(S, 0.5)) return '"You\'re not on the list," they say. They check it twice. They let you go.'; pass(S, 1); hurtAll(S, 6, 'antibodies'); return 'You\'re on the list. It takes two hours to untangle the oxen.'; } },
      { t: 'Shoot the ropes (10 rounds)', ok: (S) => S.inv.shot >= 10, f: (S) => { add(S, 'shot', -10); if (chance(S, fight(S) + 0.1)) return 'Shigella country. The ropes fall.'; hurtAll(S, 10, 'antibodies'); return 'They brought more rope.'; } },
      { t: 'Leave them an ox', ok: (S) => S.inv.ox > 1, f: (S) => { add(S, 'ox', -1); return 'They rope the ox and seem satisfied. It was the one that bit.'; } },
    ] },
  { id: 'phage', w: () => 6, art: 'phage',
    text: (S) => `A stranger on six thin legs has landed on the wagon cover. It hasn't said a word. It keeps looking at ${other(S).n}.`,
    fact: 'A bacteriophage is a virus that hunts bacteria. It lands, injects its genes and leaves by bursting the host.',
    choices: [
      { t: 'Knock it off with a shovel', f: (S) => { if (chance(S, 0.6)) return 'It goes end over end into the mucus. You burn the shovel.'; const p = other(S); p.ill = { name: 'phage', left: 6 }; return `${p.n} has a phage.`; } },
      { t: 'Hold very still', f: (S) => { if (chance(S, 0.5)) return 'After an hour it steps off onto a passing coliform. You don\'t warn the coliform.'; const p = other(S); p.ill = { name: 'phage', left: 7 }; return `${p.n} has a phage.`; } },
    ] },
  { id: 'wheel', max: 2, w: () => 8, art: 'broken',
    text: () => pickPart(),
    choices: [
      { t: 'Use a spare part', ok: (S) => S.inv.part > 0, f: (S) => { add(S, 'part', -1); return 'Fixed inside the hour.'; } },
      { t: 'Repair it yourself', f: (S) => { if (chance(S, S.prof === 'carpenter' ? 0.9 : 0.4)) return S.prof === 'carpenter' ? 'You were a membrane carpenter in Ohio. This is nothing.' : 'To everyone\'s surprise, it holds.'; pass(S, 3); return 'It takes six hours and doesn\'t look right.'; } },
    ] },
  { id: 'ox', w: (S) => (S.inv.ox > 1 ? 6 : 0), art: 'calm',
    text: () => 'One of the oxen swam off in the night and took the good rope.',
    choices: [
      { t: 'Go and look for it', f: (S) => { pass(S, 1); if (chance(S, 0.7)) return 'You find it two inches back, grazing. It isn\'t sorry.'; add(S, 'ox', -1); return 'You find a new colony with your brand on it. You leave them be.'; } },
      { t: 'Go on without it', f: (S) => { add(S, 'ox', -1); return 'It was a free swimmer. You always knew.'; } },
    ] },
  { id: 'dysentery', w: () => 7, art: 'calm',
    text: (S) => { S._who = leader(S).n; return `${S._who} has dysentery.`; },
    choices: [{ t: 'Send for a doctor', f: (S) => { healAll(S, 5); return `The doctor explains that ${S._who} is dysentery. Everyone feels better.`; } }] },
  { id: 'arm', w: () => 5, art: 'calm',
    text: (S) => { S._who = other(S).n; return `${S._who} has a broken arm.`; },
    choices: [{ t: 'Set the arm', f: (S) => { pass(S, 1); return `Two hours of looking. ${S._who} doesn\'t have an arm. The pain is real.`; } },
      { t: 'Keep moving', f: (S) => { const p = S.party.find((q) => q.n === S._who); hurt(S, p, 8, 'a broken arm'); return `${S._who} is brave about it.`; } }] },
  { id: 'divide', max: 3, w: (S) => (alive(S).length < 5 && S.rations > 0 && S.inv.sugar > 60 ? 16 : 0), art: 'divide',
    text: (S) => { const d = [...alive(S)].sort((a, b) => b.hp - a.hp)[0]; S._who = d.n; return `${d.n} has been quiet all day, and wide.`; },
    fact: 'Bacteria reproduce by splitting in two. One makes two, two make four, and the arithmetic gets out of hand quickly.',
    choices: [
      { t: 'Boil some water (40 grains)', ok: (S) => S.inv.sugar >= 40, f: (S) => { add(S, 'sugar', -40); const r = divide(S); return r ? `${r.p.n} has divided. Say hello to ${r.kid.n}. They already disagree about everything.` : `False alarm. ${S._who} was just full.`; } },
      { t: 'Now isn\'t the time', f: (S) => `${S._who} holds it in, which shouldn\'t be possible.` },
    ] },
  { id: 'plasmid', max: 2, w: (S) => (S.plasmids.length < 3 ? 9 : 0), art: 'trader',
    text: (S) => { const left = Object.keys(PLASMIDS).filter((k) => !has(S, k)); S._pl = pick(S, left); S._pp = S.prof === 'farmer' ? 45 : 60; return `A peddler pulls up alongside and opens a long coat. Inside, loops of DNA. "${PLASMIDS[S._pl].name}," he says. "${PLASMIDS[S._pl].note} ${S._pp} iron. Fell off a Salmonella."`; },
    fact: 'Bacteria pass genes to each other on small loops of DNA called plasmids. Shigella keeps the tools it needs to invade a cell on one big one.',
    choices: [
      { t: 'Buy it', ok: (S) => S.inv.iron >= S._pp, f: (S) => { add(S, 'iron', -S._pp); S.plasmids.push(S._pl); return `You connect a tube, look away politely, and it\'s done. ${PLASMIDS[S._pl].name}: ${PLASMIDS[S._pl].note}`; } },
      { t: 'Trade him 80 grains of sugar', ok: (S) => S.inv.sugar >= 80, f: (S) => { add(S, 'sugar', -80); S.plasmids.push(S._pl); return `He eats it in front of you. ${PLASMIDS[S._pl].name}: ${PLASMIDS[S._pl].note}`; } },
      { t: 'Move along', f: () => '"You\'ll wish you had," he says. They always say that.' },
    ] },
  { id: 'sourdough', w: (S) => (['jejunum', 'ileum'].includes(S._r) ? 7 : 0), art: 'rivals',
    text: (S) => `${Z(S)}'s sourdough wasn\'t baked through. A gang of Lactobacillus blocks the trail, turning the place sour and calling it theirs.`,
    choices: [
      { t: 'Fight (15 rounds)', ok: (S) => S.inv.shot >= 15, f: (S) => { add(S, 'shot', -15); if (chance(S, fight(S) + 0.1)) { const n = between(S, 50, 90); add(S, 'sugar', n); return `They scatter and leave ${G(n)} behind.`; } hurtAll(S, 13, 'sourdough'); return 'Never pick a fight with bread.'; } },
      { t: 'Pay the toll (40 iron)', ok: (S) => S.inv.iron >= 40, f: (S) => { add(S, 'iron', -40); return 'They stamp your papers. They\'re very organized.'; } },
      { t: 'Find another way round', f: (S) => { pass(S, 2); return 'Four hours lost in the villi.'; } },
    ] },
  { id: 'fog', w: () => 5, art: 'fog',
    text: () => "The mucus rolls in so thick you can't see the oxen from the wagon. You can still hear them complaining.",
    choices: [
      { t: 'Wait for it to lift', f: (S) => { pass(S, 1, true); return 'It doesn\'t lift. It slides. You go on, rested.'; } },
      { t: 'Go on by feel', f: (S) => { if (chance(S, 0.55)) return `You make ${move(S, 5)} good inches by feel.`; pass(S, 2); return 'After four hours you meet your own tracks.'; } },
    ] },
  { id: 'find', max: 2, w: () => 7, art: 'grave',
    text: () => "There's an empty wagon by the trail with its cover torn. Whoever owned it left in a hurry and forgot a good hat.",
    choices: [
      { t: 'Search it', f: (S) => { const r = rnd(S); if (r < 0.3) { add(S, 'part', 1); return 'One spare part, still good.'; } if (r < 0.6) { const n = between(S, 30, 80); add(S, 'sugar', n); return `Under the seat, ${G(n)}.`; } if (r < 0.85) { add(S, 'shot', 20); return 'Twenty rounds of shot, dry.'; } const p = other(S); p.ill = { name: 'phage', left: 5 }; return `Now you know why it was abandoned. ${p.n} has a phage.`; } },
      { t: 'Take off your hats and pass by', f: (S) => { healAll(S, 5); return 'It\'s the decent thing. Everyone stands a little straighter.'; } },
    ] },
  { id: 'corn', w: () => 6, art: 'corn',
    text: () => "A kernel of corn passes you on the trail, whole, untouched, going the same way. It came through the acid and the bile without a scratch, and it nods at you like you've met.",
    fact: 'The skin of a corn kernel is mostly cellulose, and humans have no enzyme for it. The inside gets digested. The coat arrives in fine condition.',
    choices: [
      { t: 'Nod back', f: (S) => { healAll(S, 7); return 'Everybody rides a little taller for the rest of the day.'; } },
      { t: 'Ask it for advice', f: (S) => { move(S, 4); return '"Keep your coat on," says the corn.'; } },
    ] },
  { id: 'berries', max: 2, w: () => 5, art: 'feast',
    text: (S) => `${Z(S)} found wild berries and ate them like it was a contest. They're all over the trail.`,
    choices: [{ t: 'Gather them', f: (S) => { const n = between(S, 35, 75); add(S, 'sugar', n); return `You gather ${G(n)}.`; } }] },
];
function pickPart() { return ['A wagon wheel has come off and is rolling downhill. Everything here is downhill.', 'The wagon tongue is broken. The oxen are pretending not to notice.', 'The axle has snapped on a loose bit of hardtack.'][Math.floor(Math.random() * 3)]; }

export const DEATH = {
  starvation: 'starvation', exhaustion: 'exhaustion', phage: 'a phage', bile: 'bile', acid: 'acid',
};
export const deathLine = (d) => `${d.n} has died of ${DEATH[d.cause] || d.cause}.`;
export const TRADES = [
  { give: ['sugar', 60], get: ['shot', 20] }, { give: ['shot', 20], get: ['sugar', 70] }, { give: ['iron', 45], get: ['ox', 1] },
  { give: ['coat', 1], get: ['sugar', 40] }, { give: ['part', 1], get: ['iron', 35] }, { give: ['sugar', 80], get: ['part', 1] },
  { give: ['sugar', 100], get: ['ox', 1] }, { give: ['iron', 20], get: ['sugar', 60] },
];
export const TALK = {
  mouth: ['"Don\'t buy the cheap coats," says a Streptococcus. "My brother bought the cheap coats."', '"I\'m staying put," says a plaque farmer. "Twelve years on this molar. Good neighbors. No brushing."'],
  throat: ['"It\'s all downhill from here," says a passing yeast. "I mean that as a warning."'],
  stomach: ['A Helicobacter leans on a fence. "You get used to it," he says. He is the only one who has.'],
  duodenum: ['"Green water means you\'re going the right way," says an old Enterococcus. "Doesn\'t mean you\'ll like it."'],
  jejunum: ['"Best grass on the trail," says a Lactobacillus. "Ground falls out from under you every few days, but the grass is good."'],
  ileum: ['"Colon\'s full," says a coliform heading the other way. "Every inch claimed. They\'ve got a committee."', '"If you see a dome with no grass on it," whispers a stranger, "you were never here."'],
  valve: ['"Trillions of folks down there," says the ferryman. "Not one of them expecting you."'],
};
export const mealPh = (S) => MEALS[S.meal].ph;
