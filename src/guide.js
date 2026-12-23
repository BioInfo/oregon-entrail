// The trail guide: backstory, rules and history. Yellow "true" lines are fact; sources are in SOURCES.md.
import * as A from './art.js';
import { LANDMARKS } from './sim.js';

const roll = (c, r, t, { art, oxen = 2, folk = 5, speed = 14 } = {}) => { const W = c.canvas.width, o = t * speed, x = Math.round(W * 0.34); A.backdrop(c, r, o, t); A.stage(c, art, t, W, 156); for (let i = 0; i < oxen; i++) A.ox(c, x + 53 + (i % 2) * 7, 147 + (i % 2) * 11, t, i); if (oxen) A.px(c, x + 46, 143, 10, 1, '#1c0229'); A.wagon(c, x, 154, t, { roll: o }); for (let i = 0; i < folk; i++) A.germ(c, i, x - 15 - i * 12, 155 + (i % 2) * 6, { hop: speed ? Math.abs(Math.sin(t * 7 + i * 1.3)) * 3 : 0, blink: (t + i * 0.7) % 3.4 < 0.12 }); A.foreground(c, r, o, t); };
const settler = (mood, hour) => (c, t) => { c.save(); c.scale(3, 3); A.surface(c, 0, 0, Math.ceil(c.canvas.width / 3), 62, { hour, settler: { mood } }, t, mood === 'walk'); c.restore(); };

const PLACES = {
  molar: 'Last store before the interior, and the prices know it.',
  tonsil: 'Two red hills full of guards. Keep your hat down.',
  acid: 'A yellow lake at about pH 2. Bring coats.',
  pylorus: 'A round door with strong opinions about who gets through.',
  bile: 'Green, loud, and it gets in the bedding.',
  worm: "He's very long and he's from Ohio. He'll mention both.",
  post: 'Dry goods at terrible prices. The owner has nine hundred sons.',
  peyer: 'Soldiers. Smooth domes, nowhere to hide, one flag.',
  paneth: "Old cells up in the rocks, throwing things. They've had practice.",
  valve: 'The last gate. Everything past it is river.',
  colon: 'Home. Five feet long, with a hundred billion neighbors to the gram.',
};

export const GUIDE = [
  { id: 'water', t: 'The water', draw: settler('drink', 17), p: (Z) => [
    `It's the summer of 1850, and there's a creek 82 miles east of Fort Laramie that forty oxen have walked through this week. Oxen don't hold back in a creek.`,
    `You live there. There are five of you and a wagon, and you've spent two days on the same wet rock waiting for somebody thirsty.`,
    `Then ${Z} comes down the bank with a tin cup. ${Z} left Missouri in April with 600 pounds of flour, a fiddle, and a farming book written by a man who'd never seen Oregon. The oxen have to pull the fiddle and listen to it.`,
    `The cup goes in the creek. Somebody in your party yells "Wagons ho," and somebody else says that's not how you say it, and then you're all moving.`,
  ], fact: `In 1850 nobody knows there's anything alive in the water. A Japanese doctor, Kiyoshi Shiga, will find your family in 1897 and get it named after him. You've got 47 years.` },
  { id: 'people', t: 'Your people', draw: (c, t) => { const W = c.canvas.width; A.backdrop(c, 'ileum', 0, t); for (let i = 0; i < 5; i++) A.germ(c, i, W / 2 - 52 + i * 23, 156 + (i % 2) * 3, { hop: Math.max(0, Math.sin(t * 2 + i)) * 2, blink: (t + i * 0.7) % 3.4 < 0.12 }); A.foreground(c, 'ileum', 0, t); }, p: () => [
    `You're Shigella, an old family with one trade. You've ended sieges, emptied camps and ruined more picnics than ants.`,
    `Everybody in the family wants the same piece of land, the last bend of the colon. Your grandparents talked about it. They'd never been. They were from a bucket.`,
    `You can't swim. Your cousins grew tails for that. What you got was a knack for breaking into cells, plus a wagon.`,
    `When times are good, one of you turns into two. It's how you replace people out here, and it saves a lot on weddings.`,
  ], fact: `As few as 10 to 100 Shigella can make a person ill. When doctors looked inside 33 men with dysentery, the last bend of the colon was inflamed in all 33.` },
  { id: 'wagon', t: 'Wagon and oxen', draw: (c, t) => roll(c, 'jejunum', t, { folk: 3 }), p: () => [
    `The wagon carries sugar to eat, coats for the acid, shot for hunting, spare parts, and iron, which is what everybody out here takes for money.`,
    `The oxen are E. coli. They're family, close enough that Thanksgiving is awkward, and they do have tails. Three make a full team. With one you'll get there about when the settler's grandchildren do.`,
    `Things break. A carpenter can fix most of it. A banker can stand near it and describe the problem.`,
  ], fact: `The body really does hide its iron from germs, and Shigella has several tools for stealing it. It's the closest thing to money down there.` },
  { id: 'places', full: 1, t: 'The country ahead', draw: (c, t) => A.map(c, 150 + Math.sin(t * 0.4) * 150, LANDMARKS, t), p: () => [`It's 300 inches from the teeth to Colon Territory. These are the stops.`], list: LANDMARKS.map((l) => [`${l.at} in.`, l.name[0].toUpperCase() + l.name.slice(1), PLACES[l.id]]),
    fact: `About 25 feet is the textbook figure for a living adult. Food usually clears the stomach in 2 to 5 hours and the small intestine in 2 to 6. You're slower because you keep stopping to shoot bacon.` },
  { id: 'settler', t: 'The settler', draw: settler('walk', 9), p: (Z) => [
    `The window at the top right is ${Z}, walking west with no idea. Whatever ${Z} does up there lands on you. A creek is a flood. A big supper is a good day. A skipped supper is worse than it sounds.`,
    `${Z} is headed for Fort Laramie, where the Army keeps a hospital in an old adobe trading post. It's 1850 medicine, so the bed is doing most of the work.`,
    `If ${Z} gets to that bed before you get to the colon, you lose. The yellow bar shows how close it is. A broken axle or a good long sleep up top buys you time.`,
  ], fact: `The Park Service says dysentery was common on the trail and seldom fatal if treated. Cholera killed far more people, and has never let anyone forget it.` },
  { id: 'medicine', t: 'Medicine of the day', draw: settler('medicine', 19), p: () => [
    `Elizabeth Dixon Smith, who made the trip, told every family to pack a box of physicing pills, a quart of castor oil, a quart of the best rum and a big vial of peppermint. You can tell which quart ran out first.`,
    `Laudanum is opium in alcohol. It stops everything, including the settler, so enjoy it.`,
    `Calomel is mercury, and it empties a person fast. Doctors gave it for dysentery, which is like treating a flood with a hose.`,
    `Castor oil works the same direction. Tie down anything you'd like to keep.`,
  ], fact: `Peppermint does relax the gut, and it's the only thing on that list you'd be offered today. Opium really does slow everything down, and castor oil really does the opposite.` },
  { id: 'tips', t: 'How to stay alive', draw: (c, t) => roll(c, 'ileum', t, { art: 'macro', speed: 0 }), p: () => [
    `Buy three oxen, five coats and more sugar than feels reasonable. Starving is the most popular way to die out here and the least interesting.`,
    `Hunt when sugar drops under about a hundred. You can carry 100 grains back, no matter how much bacon you shoot. The corn is not food. The corn is just passing through.`,
    `If somebody's sick, rest. If everybody's fine, push the pace a little. Going grueling for a whole day will kill someone, and it'll be the one you named after your mother.`,
    `When a macrophage shows up, think about letting it eat you. It works more often than it should.`,
    `Get there with three or more and the settler doesn't make it. With one or two, it's just a very bad week for everybody. The farmer starts poor and scores triple.`,
    `Your trip saves by itself after every step. Open the menu to keep up to three extra saves, or to walk away and come back later. Saves stay in this browser on this device.`,
  ], fact: `Getting eaten is a real Shigella move. It breaks out of the bubble inside the macrophage, and then the macrophage dies.` },
  { id: 'game', full: 1, t: 'The 1971 game', draw: (c, t) => { const W = c.canvas.width; A.px(c, 0, 0, W, A.H, '#04140a'); const L = ['YOU HAVE DIED OF', 'DYSENTERY.', '', 'TYPE BANG:', '>' + 'BANG'.slice(0, Math.floor(t * 2) % 6) + (t % 0.8 < 0.4 ? '_' : '')]; L.forEach((l, i) => A.ptext(c, l, W / 2 - 62, 28 + i * 24, '#58f078')); for (let y = 0; y < A.H; y += 3) A.px(c, 0, y, W, 1, 'rgba(0,0,0,.35)'); }, p: () => [
    `In 1971 a student teacher named Don Rawitsch had to teach the westward trail to eighth graders in Minneapolis. He and two friends, Bill Heinemann and Paul Dillenberger, wrote a game for it in about two weeks. His class played it on December 3.`,
    `There were no pictures. To shoot something you typed BANG, and if you typed it slowly you went hungry, which is still the best argument anyone's made for spelling.`,
    `R. Philip Bouchard redesigned it in the mid 1980s, and that's the one most people remember from the computer lab. Millions of kids lost a whole family before lunch.`,
    `In all that time nobody asked the dysentery for its side. So here it is.`,
  ], fact: `Oregon Entrail is a parody. It isn't connected to The Oregon Trail or the people who own it.` },
  { id: 'true', t: "What's true", draw: (c, t) => roll(c, 'colon', t, { art: 'corn' }), p: () => [
    `The yellow notes are the true parts, as far as we could check them. The hats are made up. So is the committee.`,
    `Nobody could test for germs in 1850, so nobody knows which one was behind the dysentery on the trail. One researcher blames Salmonella and old buffalo. We're claiming it anyway.`,
    `A real trip through a person takes somewhere between 10 hours and three days, and nobody waits in line behind a carrot.`,
    `If you've got dysentery yourself, see a doctor and drink clean water. Please don't take advice from the wagon.`,
  ], fact: `The corn is real. The hull is cellulose, people can't digest it, and it has seen everything.` },
];

const BIO = {
  Mabel: 'Keeps the ledger. Has never been wrong about sugar and would like that noted.', Clem: 'Volunteered. Nobody had asked for volunteers.', Otis: "Claims to have been through a gut before. The story changes.", Prudence: "Packed the wagon twice and still thinks something's missing.",
  Jedediah: 'Left a good puddle for this and brings it up at meals.', Hattie: "Talks to the oxen. They've started answering.", Silas: 'Plays the harmonica. Knows one song.', Beulah: 'Can smell bile at forty inches.',
  Amos: 'Has already picked out a plot in the colon. South facing.', Dorcas: 'Has a cousin in a chicken who is doing very well, thank you.', Virgil: 'Reads the map. The map is a drawing of some noodles.', Opal: 'Best shot in the party, according to Opal.',
  Enoch: 'Thinks the settler can hear you. Whispers.', Minnie: 'Smallest in the party. Eats for three.', Rufus: 'Brought a chair.', Temperance: 'Against whiskey on principle. Was seen holding two cups.',
};
const ANY = ['Came along for the scenery. Has not enjoyed the scenery.', 'Owes everyone in the wagon a little sugar.', 'Was told this was a cruise.', "Has a bad feeling about the green river, and it's too early to have one.", "Named after somebody important. Won't say who."];
export const bio = (n, i) => { const m = n.match(/^(.*) [IVX]+$/); return m ? `Used to be half of ${m[1]}. Each says the other got the bad half.` : BIO[n] || ANY[i % ANY.length]; };
