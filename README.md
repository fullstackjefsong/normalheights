# Normal Heights

A short, quiet adventure game set in San Diego in December 1997, remembered by
adult Sarah.

Sarah wakes up inside her fourteen-year-old self in a little house off Adams
Avenue. Clue by clue she works out the day: a Tuesday in December, freshman year
at Mission Bay High. She lives it again: the bus, the hallway, English class,
lunch, the trolley to Mission Valley, a call to Grandma Jewel, and a California
burrito on the way home. Back on the curb, she tells River about the call.
Brief, differently coloured thoughts belong to the adult woman who remembers.

There's no combat and no score. It's a game about nostalgia, teenage melancholy,
and the feeling of being slightly out of place, with a lo-fi boom-bap soundtrack.

The opening follows Sarah waking in her bed: darkness, a blurred glimpse of
the room, another blink, then focus. The hammock holds her toys. In the front
room, a shared family PC was bought with her scholarship money.

## Play

**Play online:** https://fullstackjefsong.github.io/normalheights/

**Walkthrough:** [Sarah's binder notes (HTML)](https://fullstackjefsong.github.io/normalheights/walkthrough.html) or [plain text](WALKTHROUGH.md). Both include optional scenes and ending spoilers.

Or open `index.html` in a browser, or serve the folder with any static server.

| Input | Action |
| --- | --- |
| ← → or A D, or click | Walk |
| E, Space, Enter, or click | Examine, talk, continue |
| 1–9, ↑ ↓, or click | Choose a reply |
| N | Notebook (clues and pocket money) |
| M / S | Music / sound on or off |
| R (title or end screen) | New game |

Progress saves automatically in the browser. A full playthrough takes about
20–30 minutes.
Destination labels mark scene exits and travel hotspots. Click a label to walk
there; dimmed labels marked "(later)" keep the same progression requirements.

## Technical overview

The game is plain HTML5 Canvas and JavaScript, with no build step and no
dependencies. Every picture is drawn in code and every sound is synthesized
with the Web Audio API. The only image file is the title emblem.

```
index.html              canvas, new-game button, script order
js/art.js         (A)   drawing primitives, grain/vignette, dusk light, characters, set pieces
js/audio.js       (AU)  synthesized lo-fi music with moods, plus sound effects
js/engine.js      (G)   loop, input, dialogue, choices, thoughts, money, notebook, save/load
js/scenes/house.js        room, bathroom, front room; the date reveal
js/scenes/neighborhood.js Halloran Court, Adams Avenue, Maison Marie, Rolberto's, the ending
js/scenes/transit.js      bus/trolley rides, Mission Valley
js/scenes/school.js       hallway, Room 114, lunch area
tests/                    node:test playthrough and title tests
```

### Engine (`G`)

- **Fixed 960×540 stage**, scaled to the window and sharp on high-DPI screens.
  A `requestAnimationFrame` loop calls `update(dt)` and `render()`.
- **Scenes** are plain objects registered on `G.scenes`:
  `{ id, name, floorY, minX, maxX, mood, hotspots, exits, thoughts, draw, light, front, update, onEnter, hidePlayer }`.
  Walking past `minX` or `maxX` uses an exit. An exit can be gated with
  `enabled(G)`; when it's closed, its `why` appears as a thought.
  The opening uses a timed cinematic, with blurred scene rendering and a
  darkness overlay; it does not replay when resuming a completed intro.
  A scene may also provide `camera(G)` (`{ x, y, z, dy }` for zoom and tilt),
  `over(c, G)` for screen-space overlays, and `skip(G)` so Space or a click
  advances a cinematic. The ending uses all three for its letterboxed shot.
- **Hotspots** have a rectangle, a name (string or function), an optional
  `visible(G)` and a `use(G)` handler. Click to walk there and use it, or press
  E near it.
  Travel hotspots declare `navigation: { label, enabled }` so their destination
  labels use the same interactions as clicking the hotspot itself.
- **Dialogue** is a queue. `G.say([...])` accepts strings, functions (run when
  reached) and a final `{ choice: [{ text, then }] }`. Text types out; the box
  grows to fit.
- **Thoughts** (`G.think`) are captions at the bottom that never block play.
  Each scene also has a pool of thoughts that surface one at a time when Sarah
  lingers. Adult Sarah's rare reflections use a distinct, plain caption style.
- **Money** is a ledger in cents. `G.earn(id, cents)` and `G.spend(id, cents)`
  are keyed, so each payment happens exactly once, even after a reload. The
  amounts fit together exactly: the worst-case day still leaves the burrito's
  price.
- **State** (`scene`, `x`, `flags`, `clues`, `ledger`, `seen`, `ride`) saves to
  `localStorage` on every meaningful change. The title screen offers to resume.

### Art (`A`)

Flat, slightly desaturated shapes with film grain and a vignette, in the spirit
of early-90s cinematic adventures. Characters are built from a few polygons with
a two-frame walk. Light is layered: daylight sky gradients, a violet dusk
multiply, and warm additive glows for windows and streetlights.

### Audio (`AU`)

An original 84 BPM swung boom-bap loop: FM electric-piano chords, bass, sampled-
feeling drums made from noise and sine sweeps, vinyl crackle and tape wobble.
Each scene sets a mood (house, street, ride, school, mall, dusk, end), which
changes the filter cutoff, the drum density and the level. Sound effects (coins,
the bus, the trolley, a school bell, a register) are also synthesized.

### Tests

```
node --test
```

The tests load the real scripts into a `vm` context with stubbed DOM and audio,
then drive the game through keyboard events and `G.step`. They cover a full
playthrough to the blackout-and-porch-light ending, the collect call's effect
on Sarah's unchanged budget, worst-case spending, gated exits, the order
correction at Rolberto's, no double charges after a reload, optional evidence,
and title resume/restart.

## Notes

Places like Adams Avenue, Mission Bay High and Mission Valley are real, but
everything inside them is fictionalized. Halloran Court, the people, and the
prices are invented. Music is referenced only by artist and title.
