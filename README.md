# Oregon Entrail

A free browser game that plays like the old Oregon Trail, except **you are the dysentery.** Lead five Shigella and a covered wagon through 25 feet of settler, and reach the colon before the settler reaches the surgeon at Fort Laramie.

**[Play it in your browser](https://oregonentrail.jandsgroupllc.com)**. It works on a phone, and there's nothing to install.

[![The title screen: a covered wagon pulled by two E. coli crosses a pink gut landscape, followed by five Shigella in hats](dist/og.png)](https://oregonentrail.jandsgroupllc.com)

## The trip

It's 1850. A thirsty settler dips a tin cup in your creek. From there it's 300 inches from the teeth to Colon Territory, past the Tonsils, the acid, Fort Peyer and a tapeworm from Ohio.

- The oxen are E. coli, because Shigella can't swim and E. coli can.
- Whatever the settler does up top lands on you. A creek is a flood. A skipped supper is worse than it sounds.
- You hunt, trade, ford the bile and decide who gets left behind.
- Your trip saves itself in your browser, with three extra slots.

## The yellow notes are true

The hats are made up. The science in the yellow notes isn't, as far as I could check it. Sources are in [SOURCES.md](SOURCES.md). If you find a mistake, open an issue.

If you have dysentery yourself, see a doctor and drink clean water.

## Run it or change it

The whole game is one HTML file with no network calls, no tracking and no libraries. Open `dist/index.html` and play.

To build it you need [Bun](https://bun.sh):

```sh
bun build.js        # writes dist/index.html
```

| File | What's in it |
|---|---|
| `src/data.js` | every event, choice and line of dialogue |
| `src/guide.js` | the trail guide |
| `src/sim.js` | the rules |
| `src/mini.js` | the arcade parts |
| `src/art.js` | the pixel art, drawn in code |
| `src/audio.js` | the music, also made in code |

The tests need [uv](https://docs.astral.sh/uv/) and Node:

```sh
uv run test/ui.py webkit     # phone size, Safari's engine
uv run test/ui.py chromium   # desktop size
uv run test/play.py 5 3 wise # a bot plays whole trips
uv run test/resume.py        # saves, deaths and keys never lose your place
uv run test/press.py         # a slow press on Stop still counts
node test/balance.js         # how often each profession makes it
```

## License and credits

The code, art, music and writing are MIT, copyright 2026 J&S Group, LLC. The Jersey 10 and Jersey 15 fonts are by The Soft Type Project Authors under the [SIL Open Font License](fonts/OFL.txt).

Oregon Entrail is a parody. It isn't connected to The Oregon Trail or the people who own it, and it uses none of that game's code, art or music. All the tunes are original except Taps, which is in the public domain.
