# Normal Heights — Design Plan

Status: implemented. This is a standalone project and is independent of the
*1991* repository. Engine pieces were adapted into this repository; *1991*
itself was not edited, linked or imported.

## Pitch
Sarah wakes in a tiny old house just off Adams Avenue. From the things around
her she works out that it is **December 1997**, her freshman year at Mission
Bay High. Everyone treats her as an ordinary fourteen-year-old. She keeps
feeling half a beat behind the room. She is literally out of place in time,
and the game lets the player sense, without ever saying, that the feeling of
not belonging was there long before this day. Nothing explains how she got
here. No romance, no meeting, no rescue.

Mood: nostalgia, teenage melancholy and confusion, quiet alienation. English
only.

## Emotional arc
Sarah's parents are counterculture people who never quite acted like parents.
They want to be called by their first names. They treat her as a small adult
and a fellow free spirit, not a child to be guided. Rules, routines and
"normal" are things they look down on. To them, being different is a virtue.

Sarah wanted the opposite: ordinary things. A lunch from the store instead of
carob and sprouts. Clothes from the mall. A bedtime. Parents who looked like
everyone else's parents at the school gate. Each time she reached for normal,
they gently steered her back to being special, which in practice meant weird.
She learned to be odd before she could choose it.

So the out-of-place feeling did not start in 1997, and it is not only about
time. It was trained into her, lovingly, by the two people who were supposed
to teach her how to belong. Waking up out of time only makes that old feeling
visible.

How it shows, quietly, through objects and short memories, never speeches:
- **House:** a chore wheel with "Sky" and "River" instead of Mom and Dad; a
  note on the fridge: "Trust your own rhythm, kiddo." Sarah's side of the
  house tries to look normal; theirs spills into it through the shared
  bathroom.
- **Childhood memory fragments:** a lunchbox nobody wanted to trade with; a
  permission slip signed with a peace sign; a birthday party at the beach
  where the other kids' parents watched hers; asking for a Barbie and getting
  a handmade wooden doll and a talk about consumerism.
- **School:** she studies how the other girls dress and talk, and copies it
  half a second late. A teacher's "your parents must be so cool" lands wrong.
- **Mall:** the place her parents mocked, the place she secretly loved. She
  belongs there least and wants to most.
- **Rolberto's:** ordering a plain California burrito, the most ordinary San
  Diego thing, is a small private act of fitting in. Her parents would have
  ordered something vegetarian and made a point of it.

She is not angry at them, and the game does not judge them. It is tender,
complicated and a little sad: they loved her the way they knew how, and it
left her outside of everything.

## The pull underneath (design intent, never stated in game)
Sarah wants to be normal and invisible. She also wants to be the free-spirited
kid Sky and River are proud of. Both are love, and they cancel out. The game
never names this. No one says "fit in", "normal", "weird" as a theme, no
choice is labeled, nothing is counted or scored. The player should feel it
the way a fourteen-year-old does: as confusion, a heaviness she can't explain,
and a habit of replaying small moments.

Writing rules:
- Show the moment, cut away before the feeling is explained.
- Sarah's thoughts are short, unsure and often contradict themselves
  ("Whatever. It's fine." then, later, the same thing again).
- She almost never connects a moment to her parents out loud.
- No lessons, no epiphanies, no summary at the end.

### Small moments
Ordinary people put her in brief situations with two possible responses. The
options read as plain dialogue, not as sides. The response changes only the
next few lines and, sometimes, a later echo; it never affects progress and is
never recorded as a choice.

- **House, morning:** River offers to braid beads into her hair. Yes: later,
  on the bus, a few beads in her palm, the player isn't told why. Not today:
  he says "cool, cool" a little too quickly.
- **Kwan's Corner Market:** Sky gave her money "for something real". Lunchables
  or trail mix. Mr. Kwan rings it up without comment. She explains anyway, to
  nobody.
- **Bus stop:** a neighbor kid asks why her mom was chanting in the yard.
  "She's weird." or "It's meditation." The kid shrugs either way. She keeps
  thinking of a better answer for three stops.
- **School hallway:** a girl asks where she got her sweater. "Contempo." or
  "My mom made it." Either way the conversation is over before she's ready.
- **English class:** "Describe a place where you belong." She writes
  something about the ocean, or nothing. The teacher's note is kind and
  misses the point.
- **Lunch area:** the girls at the planters make room. The tofu sandwich stays
  in the bag, or comes out. Nobody really notices. She does.
- **School office:** a field-trip slip. Sky's peace-sign signature, or Sky's
  name in careful normal handwriting, by Sarah.
- **Mall:** an unnamed clothing store, a photo booth, girls comparing bags. In
  the fitting-room mirror the outfit looks right and she looks like someone
  else; she checks the tag and hangs it back up (see Money).
- **Rolberto's:** "With everything?" A pause, then "Yeah." Sky and River don't
  eat meat; the game never says so here.
- **Home at dusk:** River asks how school was. "Good." or something closer to
  true. He hugs her either way.

Echoes, not records: a later line may quietly reflect an earlier answer (a
bead found in a coat pocket, the unsigned slip still in her binder), so the
player senses the weight without a tally.

## Period anchors (verified)
- Born September 20, 1983, so she is 14 and a freshman in 1997–98.
- Mission Valley Center trolley station opened November 23, 1997.
- AMC Mission Valley 20 opened December 1995.
- Super Bowl XXXII was played in San Diego on January 25, 1998, so it is
  upcoming news in December 1997.
- Mission Bay High School: 2475 Grand Avenue, Pacific Beach, about 6–7 miles
  from the mall. School and mall are separate areas, never walking distance.
- Rolberto's Taco Shop, 3462 Adams Ave, says it has served the area since 1993.
- Adams Avenue Book Store, 3502 Adams Ave (closed 2018 after 53 years).
- Folk Arts Rare Records at 3611 Adams Ave from 1977 to 2004.

Exact 1997 prices, bus route numbers and shop interiors are not verified; do
not state them as fact. Store brands (Contempo Casuals, Wet Seal, Hot Topic)
existed in 1997, but their presence at Mission Valley in December 1997 is not
verified; confirm or use them only as things Sarah mentions, not storefronts.
Sky is her mom, River is her dad (placeholder names).

## Money
Sky and River chose a life outside the system: odd jobs, craft fairs, a few
guitar lessons, no steady paycheck. To them it is freedom. To Sarah it means
being poor, quietly and all the time. The game never says "poor". It shows it.

Tone rule: no misery tourism. The house is cared for and full of warmth;
neighbors are kind. The poverty shows in what Sarah counts, hides and goes
without, and in how carefully she spends.

Money is tracked in cents (`state.money`), starting at a small fixed amount:
quarters and dimes from the change jar plus a few crumpled ones from Sky. Every
purchase spends it exactly once (also after reload). The amounts are fictional
game numbers, not claims about 1997 prices.

- **House:** a rented, sagging little place where nothing is new. Duct tape
  on the hammock rope, a space heater instead of central heat, a shutoff
  notice from the gas and electric company folded under a candle (River calls
  it "just paper"), powdered milk, a thrift-store sticker still on a mug, a
  food-co-op bulk-bin bag, and a stack of coupons Sky pretends to scorn but
  clipped anyway.
- **Halloran Court:** the shabby end of Normal Heights. Chain-link fences, a
  couch on a curb, a shopping cart in the alley, sun-faded paint, burglar bars
  on the corner store, an apartment building with a FOR RENT banner and a
  laundry room. Kwan's sells loose singles of candy and lets regulars "pay
  tomorrow" (Mr. Kwan offers; whether Sarah accepts is a choice).
- **Bus:** she counts exact change on the bench before the bus comes; a
  transfer is something to keep, not lose.
- **School:** her sweater is thrifted or homemade, her shoes are not the
  brand; she has free-lunch paperwork in her binder she hasn't turned in
  because someone might see. Optional choice: hand it in at the office, or
  keep it hidden and skip lunch.
- **Mall:** the richest-feeling place in the game and the most out of reach.
  She can't afford anything she wants. The fitting room choice becomes: try
  on the outfit, check the price tag, and either put it back, or put it on
  layaway in her head ("next birthday"), never actually buy it. She can afford
  one thing: a soft pretzel or a single arcade token, and has to choose.
  Movies at AMC are watched from outside: the posters, the smell of popcorn.
- **Rolberto's:** after the mall, she counts what is left. The California
  burrito is the one thing she lets herself have. If the mall pretzel or the
  corner-store snack used too much, she still has exactly enough, because the
  game sets the budget so the burrito is always affordable; the tension is in
  the counting, not in failing.

## Map
Three areas joined by transit. Walking happens only inside an area.

```
Sarah's house <-> Halloran Court <-> Adams Avenue <-> Rolberto's
                                         | bus
                                  Mission Bay High
                                         | bus + trolley
                                  Mission Valley mall
```

### 1. The house (fictional, Halloran Court)
A tiny old two-bedroom house. The one bathroom sits between the two bedrooms
and opens into both.
- **Sarah's room:** a narrow bed under the window, where she wakes; a hammock
  that holds only her stuffed animals; a Discman and a
  shoebox of tapes; a Mission Bay High class schedule for 1997–98; a binder of
  freshman notes; a December calendar; a cordless phone.
- **Shared bathroom:** two doors, one lock that never quite catches; her
  parents' toothbrushes in a mug; condensation on the small window.
- **Parents' room and living room:** a woven tapestry, incense holder, beaded
  curtain, macramé plant hanger, old records, hand-thrown ceramic mug, a jar of
  loose change (bus fare); a beige family PC bought with Sarah's scholarship
  money, called hers but full of everyone's files.
- **Date clues:** schedule, calendar, a newspaper about the upcoming Super Bowl,
  a transit flyer about the new Mission Valley trolley, a labeled VHS tape.

### 2. Halloran Court and Adams Avenue
- **Halloran Court (fictional):** a worn two-story apartment building with a
  FOR RENT banner, sun-faded stucco bungalows, chain-link fences, old cars,
  **Kwan's Corner Market** (fictional, burglar bars on the windows), and a bus
  stop near Adams. See Money for detail.
- **Adams Avenue:** Rolberto's, Adams Avenue Book Store, Folk Arts Rare
  Records, antique shops, payphone, newspaper boxes.

### 3. Mission Bay High (fictional interiors)
- **Hallway and lockers:** she forgets her combination, then remembers it too
  easily.
- **English classroom:** journal prompt, "Describe a place where you belong."
- **Outdoor lunch area:** groups who know exactly where to stand.
- **Attendance office (optional):** marked present without feeling present.

### 4. Mission Valley mall
Trolley platform, mall walkway, outside AMC Mission Valley 20, a store window,
food court and arcade noise. The out-of-time feeling is clearest here.

### 5. Adams Avenue at dusk
Return by trolley and bus for the final errand.

## Quests (all required, in this order)
1. **What year is it?** Gather date clues in the house; conclude December 1997,
   freshman year. She knows before she believes.
2. **First period, again.** Bus to school; hallway, class and lunch.
3. **Somewhere in Mission Valley.** Bus and trolley to the mall; wander until
   everything is familiar except her place in it.
4. **California burrito.** At Rolberto's: read the board, order a California
   burrito, answer "For here or to go?", correct a wrong choice before paying,
   pay exactly once (also after reload), wait for the number, take the warm
   foil-wrapped burrito.

Optional: corner-store purchase, browsing records and book spines, childhood
memory fragments, hip-hop references and inner thoughts.

## Ending
Dusk. Sarah sits on the curb outside Kwan's Corner Market with the California
burrito, still warm through the foil. Letterbox bars close in and the camera
pushes in slowly while short lines appear as subtitles. The streetlights come
on one at a time. Through the window of the little house, one of Sky and
River's records plays a little too loud; Sky passes the window and waves, and
Sarah lifts the burrito back. She doesn't go in yet.

A few last thoughts, small and unresolved: what she owes or will spend
tomorrow, an echo of her journal entry and the beads, sitting on this same
curb as a little girl until the streetlights came on because nobody called her
in, a song stuck in her head, the feeling that she has been here before, and
that she has never really been here at all. It is December 1997. It is also
not. Then the porch light clicks on behind her, still with no one calling her
name, and the camera tilts up to the first star before it fades.
No explanation, no lesson, no realization put into words. Space or a click
moves to the next line.

## Hip-hop references
Only releases from before December 1997:
- The Pharcyde, "Passin' Me By" (1993)
- Souls of Mischief, "93 'til Infinity" (1993)
- Digable Planets, "Rebirth of Slick (Cool Like Dat)" (1993)
- A Tribe Called Quest, "Electric Relaxation" (1993)
- Fugees, "Ready or Not" (1996)
- Missy Elliott, "The Rain (Supa Dupa Fly)" (1997)

Used as titles on a dubbed tape, a poster, a CD case, an off-screen radio, and
as very short (a few words) quotes in Sarah's inner thoughts, credited where
shown. No long lyrics, nothing explicit.

## Music
Original, synthesized in the browser; no samples, melodies or breaks from real
songs. Dusty boom-bap at 82–88 BPM, warm bass, soft Rhodes, vinyl crackle,
slight tape wobble. House muted, Adams Avenue loose, school tense, mall
distant, ending slower.

## Build order
1. ~~Create this separate project.~~ Done.
2. Copy and adapt engine, art helpers, audio, dialogue, notebook and saves;
   new save key `normalheights-save-v2`; remove the bilingual system.
3. House and date puzzle.
4. Halloran Court, Adams Avenue, Rolberto's.
5. Bus transition and Mission Bay High.
6. Trolley transition and Mission Valley.
7. California burrito quest and ending.
8. Soundtrack, captions, hip-hop references.
9. Node tests, then browser tests.
