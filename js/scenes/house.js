// The little house on Halloran Court: Sarah's room, the shared bathroom, the front room.
(function () {
  const DATE = ['schedule', 'calendar', 'cd', 'paper', 'flyer', 'vhs'];
  // Date clues: four of six are enough for Sarah to know where (when) she is.
  G.dateClue = (id, text) => {
    G.addClue(id, text);
    if (G.flag('year') || DATE.filter(G.has).length < 4) return;
    G.set('year');
    G.say([
      g => AU.play('reveal'),
      'Tuesday, December 9th, 1997.',
      'Freshman year. Mission Bay High. She\'s fourteen.',
      'She knows it the way you know a song you haven\'t heard in years: all at once, and a little too well.',
      'It should feel strange. It does. It also feels like every morning.',
      g => g.addClue('year', 'December 9, 1997. A Tuesday. I\'m fourteen. I knew that already. I think.'),
      g => g.think('I have not been fourteen in a long time.', 6, 'adult'),
    ]);
  };

  G.scenes.room = {
    id: 'room', name: 'Her room', floorY: 470, minX: 70, maxX: 905, startX: 330, mood: 'house',
    exits: { right: { to: 'bathroom', x: 110 } },
    intro(G) {
      G.fade.a = 0; G.fadeTo(0);
      G.cinematic = { stage: 'waking', t: 0, dark: 1, blur: 9 };
    },
    hidePlayer: G => !!G.cinematic,
    update(G, dt) {
      const cin = G.cinematic;
      if (!cin || cin.stage !== 'waking') return;
      cin.t += dt;
      const t = cin.t;
      cin.blur = t < 4.5 ? 9 : 0;
      cin.dark = t < 1 ? 1 : t < 2.5 ? 1 - (t - 1) / 1.5 : t < 3.5 ? 0
        : t < 4.5 ? t - 3.5 : t < 5 ? 1 : Math.max(0, 1 - (t - 5) / 1.5);
      if (t < 6.5) return;
      G.cinematic = null; G.keys = {};
      G.say([
        'A ceiling. A water stain shaped like nothing in particular.',
        'Her cheek is pressed into the flat pillow. One foot has found the cold edge of the mattress.',
        'Across the room, the stuffed animals sag in their hammock. Nobody has moved.',
        'This is her room. She knows it is. It takes a second for that to feel true.',
        g => { g.set('introDone'); g.think('My back doesn\'t hurt. That\'s the first wrong thing.', 5, 'adult'); },
      ]);
    },
    thoughts: [
      'Everything is exactly where she left it. That\'s the weird part.',
      { text: '"Passin\' me by." The Pharcyde, in her head, on a loop.', when: G => G.has('cd') },
    ],
    hotspots: [
      { id: 'window', name: 'Window', x: 56, y: 86, w: 170, h: 180, walkX: 150,
        use: G => G.say(['Palm fronds, a phone wire with a pair of sneakers hanging off it, and the FOR RENT banner across the street.',
          'The light is thin and yellow. December light. It still looks warm, and it isn\'t.']) },
      { id: 'phone', name: 'Cordless phone', x: 168, y: 380, w: 60, h: 90, sfx: 'phone',
        use: G => G.say(['A cordless phone, the antenna pulled halfway out.',
          'Her thumb slides across the keypad like it\'s supposed to do something. It doesn\'t.',
          'When she was eight, the bill collector called at supper. Sky put a finger to her lips and mouthed, "Tell them we\'re not home." River was on the couch, looking right at her.',
          'She said it perfectly. Sky kissed the top of her head after.',
          g => { g.set('collector'); g.addClue('collector', 'At eight, she told the bill collector her parents weren\'t home. They were.'); }]) },
      { id: 'hammock', name: 'Hammock', x: 270, y: 240, w: 250, h: 130, sfx: 'cloth',
        use: G => G.say(['A bear with one eye. A rabbit with no stuffing in its ears. A frog named Frog.',
          'The rope is duct-taped where it frayed. River said it was "character."',
          'The hammock is theirs. Her bed is under the window. Frog has the best spot.']) },
      { id: 'bed', name: 'Bed', x: 66, y: 310, w: 172, h: 80, sfx: 'cloth',
        use: G => G.say(['A narrow bed under the window. The quilt has gone thin where her feet go.',
          'The pillow still has the warm hollow of her cheek.']) },
      { id: 'poster', name: 'Poster', x: 560, y: 74, w: 108, h: 150,
        use: G => G.say(['A Fugees poster, taped at three corners. The fourth corner curls no matter what she does.']) },
      { id: 'calendar', name: 'Calendar', x: 698, y: 94, w: 74, h: 116, sfx: 'paper',
        use: G => G.say(['A free calendar from a bank. DECEMBER 1997.',
          'Crossed off through the 8th, in her pen.',
          g => g.dateClue('calendar', 'Calendar: December 1997, crossed off through the 8th.')]) },
      { id: 'schedule', name: 'Class schedule', x: 780, y: 98, w: 82, h: 100, sfx: 'paper',
        use: G => G.say(['MISSION BAY HIGH SCHOOL. 1997–98. GRADE 9.',
          'Period 2, English 1, Room 114. Locker 1127. She knows the combination before she reads it.',
          g => g.dateClue('schedule', 'My schedule. Mission Bay High, 1997–98. Grade 9.')]) },
      { id: 'tapes', name: 'Discman and tapes', x: 600, y: 360, w: 124, h: 110,
        use: G => G.say(['A Discman with a skip-protection sticker that doesn\'t help, and a shoebox of tapes dubbed off the radio.',
          'Labels in her handwriting: "Passin\' Me By (Pharcyde)". "93 \'til Infinity". "Ready or Not, FUGEES, stop before the DJ talks".',
          'On top, the one CD she bought herself, used: Missy Elliott, Supa Dupa Fly. That came out this summer.',
          'This summer.',
          g => g.dateClue('cd', 'Newest thing I own: Supa Dupa Fly. Came out this summer. Summer \'97.')]) },
      { id: 'binder', name: 'Binder', x: 752, y: 432, w: 90, h: 40, sfx: 'paper',
        use: G => G.say(['Her binder, covered in ballpoint stars and band names written in bubble letters.',
          'In the front pocket: a free-lunch form she filled out herself, never turned in. And a field-trip slip for the aquarium.',
          'Sky signed the slip "Sky, MBA (in progress)." She underlined MBA twice.',
          g => g.addClue('binder', 'Binder pocket: lunch form. Aquarium slip. "MBA (in progress)."')]) },
    ],
    draw(c, G) {
      A.room(c, '#c9b49a', '#7d5e44');
      for (let x = 0; x < 960; x += 48) A.rect(c, 'rgba(255,255,255,0.05)', x, 0, 20, 402);
      A.ell(c, 'rgba(110,80,50,0.18)', 420, 24, 84, 16);
      A.ell(c, '#6f7d5e', 420, 492, 230, 30); A.ell(c, '#8a6a4a', 420, 492, 190, 22);
      // window
      A.rect(c, '#5c4634', 56, 86, 170, 180);
      c.fillStyle = A.vgrad(c, 94, 258, ['#a6c1d4', '#efe0c2']); c.fillRect(64, 94, 154, 164);
      A.rect(c, '#e9c9c0', 70, 214, 78, 16); A.text(c, '#9a4a4a', 'FOR RENT', 75, 227, 11);
      A.palm(c, 170, 262, 140, '#56704c', '#8a7560');
      A.line(c, '#333', 1, [64, 120, 218, 132]); A.line(c, '#eee', 3, [140, 128, 140, 142]); A.line(c, '#eee', 3, [148, 129, 150, 141]);
      A.rect(c, '#5c4634', 139, 94, 4, 164); A.rect(c, '#5c4634', 64, 174, 154, 4);
      c.fillStyle = 'rgba(250,240,225,0.45)'; c.fillRect(52, 80, 36, 200); c.fillRect(194, 80, 36, 200);
      // bed beneath the window
      A.rect(c, '#6b4e36', 66, 350, 172, 30); A.rect(c, '#5a4030', 72, 380, 8, 26); A.rect(c, '#5a4030', 224, 380, 8, 26);
      A.rect(c, '#e6ddcc', 68, 326, 168, 24); A.ell(c, '#f0e8d8', 96, 328, 24, 8);
      A.rect(c, '#76899a', 118, 322, 118, 32);
      for (let x = 122; x < 236; x += 22) A.rect(c, '#a5aca0', x, 326, 12, 20);
      if (G.cinematic && G.cinematic.stage === 'waking') {
        A.ell(c, '#4a3024', 96, 326, 17, 10); A.ell(c, '#d8ad8c', 104, 330, 11, 7);
        A.line(c, '#4a3024', 1.5, [104, 329, 109, 329]);
      }
      // stool + phone
      A.rect(c, '#6b4e36', 170, 422, 54, 10); A.rect(c, '#5a4030', 176, 432, 8, 38); A.rect(c, '#5a4030', 210, 432, 8, 38);
      A.rect(c, '#d8d4ca', 184, 396, 24, 28); A.line(c, '#444', 3, [204, 398, 210, 380]);
      // hammock
      A.circ(c, '#555', 250, 226, 4); A.circ(c, '#555', 546, 226, 4);
      A.line(c, '#d9c9a5', 2, [250, 226, 290, 262, 250, 226, 290, 272]);
      A.line(c, '#d9c9a5', 2, [546, 226, 504, 262, 546, 226, 504, 272]);
      A.rect(c, '#a8aaa8', 262, 236, 12, 9);
      c.fillStyle = '#c4583e'; c.beginPath(); c.moveTo(286, 258); c.quadraticCurveTo(396, 372, 506, 258);
      c.lineTo(506, 272); c.quadraticCurveTo(396, 394, 286, 272); c.closePath(); c.fill();
      [['#e3b542', 4], ['#3f8a86', 10]].forEach(([col, o]) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(288, 260 + o); c.quadraticCurveTo(396, 374 + o, 504, 260 + o); c.stroke(); });
      A.circ(c, '#8c6a52', 368, 300, 16); A.circ(c, '#8c6a52', 357, 287, 6); A.circ(c, '#8c6a52', 379, 287, 6); A.circ(c, '#222', 373, 298, 2);
      A.ell(c, '#6f9a55', 418, 310, 18, 12); A.circ(c, '#6f9a55', 410, 299, 5); A.circ(c, '#6f9a55', 426, 299, 5);
      A.circ(c, '#b0aaa4', 448, 300, 13); A.ell(c, '#b0aaa4', 443, 280, 4, 12); A.ell(c, '#b0aaa4', 453, 280, 4, 12);
      // poster
      A.rect(c, '#1c1a22', 560, 74, 108, 150); A.rect(c, '#3a2a2a', 568, 82, 92, 96);
      A.text(c, '#e8d2a8', 'FUGEES', 614, 198, 17, 'center'); A.text(c, '#b8a080', 'the score', 614, 214, 11, 'center');
      A.poly(c, '#d8c8a8', [652, 74, 668, 74, 668, 92]);
      // corkboard, calendar, schedule
      A.rect(c, '#a57a4e', 690, 86, 182, 150);
      A.rect(c, '#f4efe2', 700, 96, 70, 112); A.rect(c, '#b33a3a', 700, 96, 70, 16);
      A.text(c, '#fff', 'DEC 1997', 735, 108, 10, 'center');
      for (let i = 0; i < 31; i++) {
        const x = 704 + (i + 1) % 7 * 9, y = 124 + Math.floor((i + 1) / 7) * 15;
        A.rect(c, i < 8 ? '#8a3a3a' : '#c8c2b4', x, y, 6, 6);
      }
      A.rect(c, '#f4f0e2', 782, 100, 80, 96);
      for (let i = 0; i < 7; i++) A.rect(c, '#9aa0b0', 788, 114 + i * 11, 40 + (i * 13) % 26, 2);
      // crate desk
      A.rect(c, '#2f5f8a', 600, 388, 124, 82);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) A.rect(c, '#24476a', 610 + i * 38, 400 + j * 34, 28, 22);
      A.ell(c, '#b9bcc2', 630, 384, 24, 6); A.ell(c, '#8a8e96', 630, 382, 10, 3);
      A.rect(c, '#c8b18a', 664, 366, 54, 22); for (let i = 0; i < 5; i++) A.rect(c, ['#e8e0d0', '#2a2a2a', '#d0a040'][i % 3], 668 + i * 10, 360, 7, 8);
      A.rect(c, '#3a3050', 672, 352, 30, 6);
      // binder
      A.poly(c, '#6a4c8a', [752, 456, 836, 448, 842, 470, 756, 472]);
      A.text(c, '#e8d8f0', '★ ★', 780, 466, 10);
      // door
      A.rect(c, '#a88a68', 882, 148, 72, 258); A.rect(c, '#8a6c4e', 890, 160, 56, 100); A.circ(c, '#d8c070', 892, 290, 4);
    },
  };

  G.scenes.bathroom = {
    id: 'bathroom', name: 'The bathroom', floorY: 470, minX: 70, maxX: 900, startX: 110, mood: 'house',
    exits: { left: { to: 'room', x: 860 }, right: { to: 'living', x: 110 } },
    thoughts: ['Two doors, one bathroom. Everyone knocks on both, every time.'],
    hotspots: [
      { id: 'tub', name: 'Tub', x: 90, y: 200, w: 210, h: 210, sfx: 'cloth',
        use: G => G.say(['A clawfoot tub with a rust stain under the faucet, and a batik curtain Sky started dyeing in the yard. Half of it is still white.',
          'The hot water lasts about four minutes. She knows the exact four minutes.']) },
      { id: 'mirror', name: 'Mirror', x: 390, y: 90, w: 130, h: 140,
        use: G => G.say(['Her face. Fourteen.',
          'The same face, and also not. Like a photo of herself she doesn\'t remember anyone taking.',
          'She checks again. Still fourteen.',
          g => g.addClue('mirror', 'Fourteen in the mirror. I keep checking.'),
          g => g.think('I used to think this face was the whole of me.', 6, 'adult')]) },
      { id: 'brushes', name: 'Toothbrushes', x: 360, y: 250, w: 70, h: 60, sfx: 'examine',
        use: G => G.say(['Three toothbrushes in a mug that says CLEAN AIR NOW.',
          'Two are splayed flat, older than anybody would admit. One is new, bright blue, from the drugstore. Hers. She bought it.']) },
      { id: 'soap', name: 'Soap', x: 470, y: 250, w: 70, h: 60,
        use: G => G.say(['A sliver of soap with another sliver pressed onto it, to make one.',
          'Everything in this house smells like smoke and the space heater. At school she smells her sleeve sometimes, to check.']) },
      { id: 'window', name: 'Small window', x: 600, y: 110, w: 110, h: 110,
        use: G => G.say(['Someone drew a peace sign in the steam on the glass. It\'s already dripping.',
          'She almost wipes it off. She doesn\'t.']) },
      { id: 'lock', name: 'Door hook', x: 860, y: 230, w: 60, h: 60, sfx: 'lock',
        use: G => G.say(['The hook doesn\'t reach the eye. It never has.',
          'River said he\'d fix it. River said that a while ago.']) },
    ],
    draw(c, G) {
      A.room(c, '#e8dfcc', '#b8b0a2');
      for (let y = 422; y < 540; y += 24) for (let x = (y / 24 % 2) * 24; x < 960; x += 48) A.rect(c, 'rgba(60,60,70,0.08)', x, y, 24, 24);
      A.rect(c, '#9fc4b8', 0, 250, 960, 156);
      for (let x = 0; x < 960; x += 26) A.line(c, 'rgba(255,255,255,0.35)', 1, [x, 250, x, 406]);
      for (let y = 250; y < 406; y += 26) A.line(c, 'rgba(255,255,255,0.35)', 1, [0, y, 960, y]);
      // doors
      A.rect(c, '#a88a68', 6, 148, 64, 258); A.circ(c, '#d8c070', 62, 290, 4);
      A.rect(c, '#a88a68', 890, 148, 64, 258); A.circ(c, '#d8c070', 898, 290, 4);
      A.line(c, '#777', 2, [896, 258, 906, 266]); A.circ(c, '#777', 914, 262, 3);
      // tub + curtain
      A.line(c, '#888', 3, [90, 196, 310, 196]);
      c.fillStyle = '#6a3e7a'; c.beginPath(); c.moveTo(92, 198);
      for (let x = 92; x <= 200; x += 12) c.lineTo(x, 198 + (x % 24 ? 4 : 0));
      c.lineTo(196, 330); c.lineTo(92, 330); c.closePath(); c.fill();
      for (let i = 0; i < 5; i++) A.circ(c, 'rgba(230,180,90,0.6)', 110 + i * 18, 230 + (i % 2) * 40, 8);
      A.poly(c, '#f2efe8', [100, 330, 310, 330, 300, 392, 110, 392]);
      A.rect(c, '#cfcac0', 96, 324, 218, 10);
      A.ell(c, 'rgba(150,90,40,0.4)', 280, 345, 10, 4);
      A.rect(c, '#9a9488', 116, 392, 8, 14); A.rect(c, '#9a9488', 286, 392, 8, 14);
      // sink + mirror
      A.rect(c, '#e0d6c4', 382, 84, 146, 152); A.rect(c, '#c8d8dc', 392, 94, 126, 132);
      A.line(c, 'rgba(255,255,255,0.6)', 2, [410, 110, 440, 150]);
      A.poly(c, '#f2efe8', [380, 300, 540, 300, 520, 330, 400, 330]); A.rect(c, '#cfcac0', 452, 330, 16, 76);
      A.rect(c, '#888', 455, 284, 10, 18);
      A.rect(c, '#d8d0b8', 382, 268, 26, 32); A.line(c, '#a07a50', 3, [388, 268, 384, 248]); A.line(c, '#a07a50', 3, [396, 268, 398, 250]); A.line(c, '#3a7ad8', 3, [402, 268, 408, 248]);
      A.rect(c, '#e8e4d0', 486, 270, 22, 30); A.rect(c, '#8ab0d0', 488, 278, 18, 12);
      // small window
      A.rect(c, '#e8e4dc', 600, 110, 110, 110); A.rect(c, 'rgba(210,225,230,0.85)', 608, 118, 94, 94);
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; c.beginPath(); c.arc(655, 165, 22, 0, Math.PI * 2);
      c.moveTo(655, 143); c.lineTo(655, 187); c.moveTo(655, 165); c.lineTo(639, 181); c.moveTo(655, 165); c.lineTo(671, 181); c.stroke();
      A.line(c, 'rgba(255,255,255,0.6)', 2, [645, 186, 645, 205]);
      A.rect(c, '#d9c070', 700, 196, 10, 16);
      // towels
      A.line(c, '#888', 3, [740, 260, 840, 260]); A.rect(c, '#d88a4a', 746, 260, 40, 70); A.rect(c, '#5a8a6a', 792, 260, 40, 60);
    },
  };

  const morning = G => !G.flag('evening');
  G.scenes.living = {
    id: 'living', name: 'The front room', floorY: 470, minX: 70, maxX: 905, startX: 110, mood: 'house',
    exits: {
      left: { to: 'bathroom', x: 860 },
      right: { to: 'court', x: 150, enabled: G => G.flag('year') && G.paid('jar'),
        why: G => (!G.flag('year') ? 'What day is it? She wants to know before she goes out there.' : 'Bus fare. The change jar on the counter.') },
    },
    thoughts: [
      'Sandalwood and the space heater. The smell of every morning.',
      { text: 'River snores. Not loud. Just constantly, like the fridge.', when: G => G.flag('askedBraid') },
    ],
    hotspots: [
      { id: 'beads', name: 'Beaded curtain', x: 140, y: 150, w: 80, h: 256, sfx: 'cloth',
        use: G => G.say(['A beaded curtain to Sky and River\'s room. It clicks when anyone goes through.', 'She doesn\'t.']) },
      { id: 'vhs', name: 'TV and tapes', x: 232, y: 270, w: 100, h: 140,
        use: G => G.say(['A TV with a bent rabbit-ear antenna, on a milk crate.',
          'A VHS tape on top: "X-FILES NOV 97, DO NOT TAPE OVER" in Sky\'s capitals. Somebody taped over the first five minutes anyway.',
          g => g.dateClue('vhs', 'VHS: X-Files, Nov \'97. Do not tape over.')]) },
      { id: 'jewelGift', name: 'Wrapped present', x: 236, y: 234, w: 72, h: 34, sfx: 'paper',
        use: G => G.say(['A small present in red paper, on top of the television. No tree. A tag in careful handwriting: "Sarah. Love, Grandma Jewel."',
          'A yellow sticky note in River\'s hand: "guilt trip".',
          'She remembers Jewel driving it over herself. River said they don\'t do Christmas. Jewel left it anyway.']) },
      { id: 'answering', name: 'Answering machine', x: 338, y: 372, w: 54, h: 42, sfx: 'phone',
        use: G => G.say(['Sky\'s voice on the outgoing message: "We\'re a family of free thinkers. Leave a message and we\'ll call you back if we feel like it."',
          'A beep. Then Grandma Jewel: "Sarah, honey, call me when you get home. I left something for your dad. He knows what it is."',
          'The tape clicks off. The little counter says 03.',
          g => { g.set('answering'); g.addClue('answering', 'Grandma Jewel left a message. The tape counter says 03.'); }]) },
      { id: 'paper', name: 'Newspaper', x: 340, y: 316, w: 70, h: 50, sfx: 'paper',
        use: G => G.say(['The Union-Tribune, folded to sports. SUPER BOWL XXXII COMES TO SAN DIEGO, January 25th.',
          '"Next month," it says. Next month.',
          g => g.dateClue('paper', 'Newspaper: the Super Bowl is here next month. January \'98.')]) },
      { id: 'river', name: 'River (asleep)', x: 410, y: 270, w: 130, h: 200, visible: morning, sfx: null,
        use: G => {
          if (G.flag('askedBraid')) return G.say([G.flag('beads')
            ? 'River turns over. "Proud of you," he tells the cushion. He doesn\'t open his eyes.'
            : 'River pulls the blanket over his head. The guitar slides a little further off the couch. Nobody catches it.']);
          G.say(['River is asleep on the couch in yesterday\'s shirt, one sock on, the guitar half under him.',
            'The TV has been on all night. Snow, then an infomercial, then snow.',
            'A TV dinner tray on the floor, the corn compartment untouched. He went to bed after three. He\'ll get up around noon and call it morning.',
            'On the tray: a little bag of swap-meet beads and a napkin. "SARAH-BEAN, braid these in u later?? Hard work pays off!! ☮ R"',
            { choice: [
              { text: 'Okay.', then: g => { g.set('askedBraid'); g.set('beads'); g.say([
                g => AU.play('cloth'),
                'She braids a thin strand by her ear herself, using the dark half of the TV screen. Red, yellow, blue.',
                'River doesn\'t wake up. She tells him "there" anyway, the way he would have.',
                'It\'s fine. It\'s fine.']); } },
              { text: 'Not today.', then: g => { g.set('askedBraid'); g.say([
                'She leaves the beads on the tray, next to the corn.',
                'In his sleep River says, "Be kind, man." To nobody. To the TV.']); } },
            ] }]);
        } },
      { id: 'tapestry', name: 'Tapestry', x: 350, y: 80, w: 160, h: 160,
        use: G => G.say(['A tapestry with a sun that has a face. Incense ash on the sill below it, a little ridge of gray.',
          'When she was small she thought the sun was watching her. She still kind of does.',
          'River says there\'s nobody up there, kiddo, and that\'s beautiful. He says it a lot. He says it like he\'s been wronged.']) },
      { id: 'records', name: 'Records', x: 520, y: 330, w: 80, h: 80,
        use: G => G.say(['Joni. The Dead. Ravi Shankar. A Bob Marley with a coffee ring on it.',
          'Her tapes live in a shoebox in her room. Separate.']) },
      { id: 'computer', name: 'Family PC', x: 536, y: 208, w: 108, h: 112,
        use: G => G.say(['A beige PC, its fan humming through the front room. Windows 95. A stack of floppy disks with crossed-out labels.',
          'The scholarship letter is tucked under the keyboard. Sarah\'s name. The money went toward this.',
          '"Your computer," Sky called it.',
          'River\'s song lists. Sky\'s essays for business class. Her school report, somewhere behind them.',
          'Sky\'s résumé is open in WordPerfect. "Call center" has become "Client Relations Leadership."',
          'A game of Solitaire is still open from last night. Nobody won.',
          'She moves a coffee mug off the mouse pad.',
          g => g.addClue('computer', 'The PC. My scholarship letter under the keyboard. Everybody\'s files.')]) },
      { id: 'heater', name: 'Space heater', x: 600, y: 360, w: 44, h: 60,
        use: G => G.say(['The space heater ticks and glows. It\'s the only warm square of the house.',
          'In the mornings everybody stands on it, one at a time, like a bus stop.']) },
      { id: 'fridge', name: 'Fridge', x: 650, y: 150, w: 92, h: 256,
        use: G => G.say(['A chore wheel: SKY. RIVER. SARAH. It never says Mom and Dad. The arrow hasn\'t moved since August.',
          'A note in Sky\'s handwriting: "Hard work + kindness = EVERYTHING. So proud of you, kiddo." A heart. A spiral.',
          'A magnet holds up Sky\'s shift schedule: 4 to midnight, a headset drawn in the corner. Next to it, a bumper sticker: WELL-BEHAVED WOMEN RARELY MAKE HISTORY.',
          'Inside: two Hungry-Man dinners, a squeeze bottle of ranch, half a can of orange soda with foil over the top.',
          g => g.addClue('fridge', '"Hard work + kindness = EVERYTHING." The chore wheel hasn\'t moved since August.')]) },
      { id: 'flyer', name: 'Flyer', x: 662, y: 290, w: 60, h: 50, sfx: 'paper',
        use: G => G.say(['A flyer under a magnet: THE TROLLEY NOW GOES TO MISSION VALLEY. New stations opened November 23rd.',
          'She remembers when it was new. It is new.',
          g => g.dateClue('flyer', 'Flyer: the trolley goes to Mission Valley now. Opened Nov 23rd. New.')]) },
      { id: 'counter', name: 'Counter', x: 752, y: 290, w: 70, h: 80,
        use: G => G.say(['Powdered milk, mixed last night so at least it\'s cold. A box of macaroni and cheese, a jar of Tang, a bag of Doritos rolled shut with a clothespin.',
          'A stack of coupons, clipped very neatly. She clipped them. Nobody takes them to the store.',
          'On top of the trash, a KFC bucket, the second one this week. The receipt is still stapled to the bag.',
          'Next to the change jar, River\'s film canister. The jar is always the one that runs out first.']) },
      { id: 'jar', name: 'Change jar', x: 822, y: 292, w: 40, h: 50, sfx: null,
        use: G => {
          if (G.paid('jar')) return G.say(['Only pennies left. Pennies are for the jar.']);
          G.say(['She counts it out on the counter. Quarters, dimes, three nickels.',
            'Four thirty-five. The pennies stay. Pennies are for the jar.',
            g => { g.earn('jar', 435); g.addClue('jar', 'Bus money from the jar: $4.35. Left the pennies.'); }]);
        } },
      { id: 'notice', name: 'Candle', x: 866, y: 300, w: 36, h: 50, sfx: 'paper',
        use: G => G.say(['A notice from the gas and electric company, folded under the candle. FINAL, in red.',
          'Under it, a student loan statement in Sky\'s name. The number has a comma in it.',
          'On the envelope, in Sky\'s pen: "An investment in ME." Then, smaller: "in US."',
          'River called it all "just paper." She folds it back the way it was.',
          'Behind it, an old mortgage payoff letter. PAID IN FULL. Jewel Rivera. The house was hers before it was theirs.',
          'River says his mother always wants to know where the money went.']) },
    ],
    draw(c, G) {
      A.room(c, '#d8b98c', '#7a5a40');
      for (let x = 0; x < 960; x += 40) A.rect(c, 'rgba(120,70,30,0.05)', x, 0, 20, 402);
      A.ell(c, '#8a3a3a', 460, 494, 260, 30); A.ell(c, '#b8743a', 460, 494, 220, 22); A.ell(c, '#d8a84a', 460, 494, 120, 12);
      // hallway + beaded curtain
      A.rect(c, '#3a2a20', 20, 150, 90, 256);
      A.rect(c, '#2a1e18', 140, 150, 80, 256);
      for (let i = 0; i < 10; i++) for (let j = 0; j < 30; j++) A.circ(c, ['#c8503a', '#e0b040', '#3a8a8a', '#8a4a9a'][(i + j) % 4], 146 + i * 7.5, 156 + j * 8.4, 2.3);
      // TV on crate
      A.rect(c, '#2f5f8a', 236, 350, 96, 56);
      A.rect(c, '#3a3632', 240, 278, 88, 74); A.rect(c, '#5a6a6a', 250, 288, 60, 52); A.rect(c, '#888', 314, 296, 8, 30);
      A.line(c, '#555', 2, [284, 278, 260, 240, 284, 278, 316, 246]);
      A.rect(c, '#a83a32', 250, 252, 50, 25); A.rect(c, '#d8b84a', 269, 252, 8, 25); A.rect(c, '#d8b84a', 250, 260, 50, 5);
      A.rect(c, '#f4e8d0', 282, 244, 22, 10); A.text(c, '#4a3a2a', 'J', 293, 252, 8, 'center');
      // answering machine
      A.rect(c, '#7a5a3a', 332, 406, 66, 6); A.rect(c, '#5a4030', 336, 412, 4, 28); A.rect(c, '#5a4030', 390, 412, 4, 28);
      A.rect(c, '#34343a', 342, 378, 48, 28); A.rect(c, '#707078', 346, 382, 18, 8);
      A.rect(c, '#aa4438', 369, 384, 5, 5); A.rect(c, '#777', 346, 394, 34, 3);
      A.rect(c, '#1a1a1a', 252, 270, 40, 9); A.rect(c, '#f0ead8', 258, 272, 28, 5);
      // tapestry + couch
      A.rect(c, '#4a6a8a', 350, 80, 160, 160);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; A.line(c, '#e8b84a', 4, [430 + Math.cos(a) * 30, 160 + Math.sin(a) * 30, 430 + Math.cos(a) * 54, 160 + Math.sin(a) * 54]); }
      A.circ(c, '#e8b84a', 430, 160, 28); A.circ(c, '#4a3a2a', 421, 155, 2.5); A.circ(c, '#4a3a2a', 439, 155, 2.5); A.line(c, '#4a3a2a', 2, [420, 170, 430, 175, 440, 170]);
      A.rect(c, '#7a5a3a', 330, 300, 200, 90); A.rect(c, '#8a6a46', 330, 280, 200, 36); A.rect(c, '#6a4a30', 322, 300, 22, 100); A.rect(c, '#6a4a30', 516, 300, 22, 100);
      A.poly(c, '#e8e2d0', [342, 318, 402, 312, 406, 330, 344, 334]); A.text(c, '#444', 'U-T', 352, 328, 10);
      // River asleep on the couch, TV dinner tray on the floor
      if (!G.flag('evening')) {
        A.ell(c, '#6a7a5a', 448, 300, 62, 15); A.ell(c, '#8a4a7a', 438, 304, 52, 13);
        A.circ(c, '#7a5a3a', 506, 294, 15); A.circ(c, '#dcae8a', 504, 297, 11); A.ell(c, '#7a5a3a', 500, 306, 9, 6);
        A.line(c, '#4a3024', 1.5, [498, 294, 504, 295]);
        A.ell(c, '#e8e2d0', 384, 308, 10, 5);
        A.ell(c, '#b07a3a', 430, 322, 22, 10); A.line(c, '#5a3a20', 5, [450, 322, 500, 330]);
        A.rect(c, '#b8b8b0', 420, 440, 64, 26); A.rect(c, '#9a9a90', 424, 444, 26, 18); A.rect(c, '#e0c040', 454, 444, 26, 18);
      }
      // records + turntable + plant
      A.rect(c, '#8a6a46', 520, 350, 84, 60);
      for (let i = 0; i < 7; i++) A.rect(c, ['#2a2a2a', '#c84a2a', '#e8d8b0', '#3a5a8a'][i % 4], 526 + i * 11, 336, 8, 22);
      A.line(c, '#6a5a40', 1.5, [580, 0, 580, 90]); A.circ(c, '#4a7a3a', 580, 110, 26); A.line(c, '#c8b48a', 2, [560, 90, 580, 130, 600, 90]);
      // family PC on a shelf above the record cabinet
      A.rect(c, '#8a6a46', 532, 316, 112, 8);
      A.line(c, '#5a4030', 3, [540, 324, 550, 334, 550, 324]); A.line(c, '#5a4030', 3, [634, 324, 624, 334, 624, 324]);
      A.rect(c, '#d2c9ac', 540, 218, 72, 62); A.rect(c, '#655e51', 548, 224, 54, 42);
      A.rect(c, '#438784', 552, 228, 46, 34); A.rect(c, '#ccc9ba', 556, 236, 34, 20); A.rect(c, '#304c8b', 556, 236, 34, 5);
      A.rect(c, '#bcb296', 566, 280, 20, 8); A.rect(c, '#d2c9ac', 540, 288, 72, 18);
      A.rect(c, '#635e52', 546, 292, 30, 3); A.circ(c, '#72a455', 604, 298, 2);
      A.rect(c, '#d2c9ac', 616, 260, 24, 46); A.rect(c, '#635e52', 620, 268, 16, 3); A.rect(c, '#635e52', 620, 280, 16, 3);
      A.rect(c, '#eee3c8', 540, 308, 52, 7); A.rect(c, '#bfb69d', 546, 306, 52, 8);
      for (let x = 550; x < 596; x += 6) A.rect(c, '#807b6d', x, 308, 4, 2);
      A.ell(c, '#d2c9ac', 618, 312, 7, 4); A.rect(c, '#a88c75', 630, 300, 10, 14);
      // heater
      A.rect(c, '#8a8a84', 604, 368, 36, 46); A.rect(c, '#e8743a', 610, 376, 24, 22); A.glow(c, 622, 388, 50, 'rgba(255,120,50,0.25)');
      // fridge
      A.rect(c, '#e8e0c8', 650, 150, 92, 256); A.rect(c, '#c8c0a8', 650, 240, 92, 4); A.rect(c, '#888', 732, 180, 4, 40);
      A.circ(c, '#f4f0e4', 690, 196, 22); for (let i = 0; i < 3; i++) A.line(c, '#8a7a6a', 1, [690, 196, 690 + Math.cos(i * 2.1) * 22, 196 + Math.sin(i * 2.1) * 22]);
      A.rect(c, '#f4e8a0', 712, 254, 26, 26); A.rect(c, '#f0e8d8', 664, 292, 52, 44); A.text(c, '#2a5a8a', 'TROLLEY', 668, 306, 9);
      // counter
      A.rect(c, '#9a7a5a', 744, 340, 160, 66); A.rect(c, '#c8b48a', 740, 332, 168, 10);
      A.rect(c, '#f0ece0', 760, 300, 24, 32); A.rect(c, '#c8a878', 790, 304, 26, 28); A.line(c, '#8a6a40', 2, [796, 304, 810, 304]);
      A.rect(c, 'rgba(220,230,235,0.7)', 826, 298, 32, 34); if (!G.paid('jar')) A.rect(c, '#c0a060', 830, 314, 24, 16); else A.rect(c, '#a8683a', 830, 326, 24, 4);
      A.rect(c, '#f0e8d0', 872, 322, 26, 10); A.rect(c, '#e8dcc0', 878, 304, 12, 20); A.circ(c, '#ffd070', 884, 298, 4);
      // front door
      A.rect(c, '#6a8a8a', 908, 148, 52, 258); A.rect(c, 'rgba(240,230,200,0.6)', 918, 170, 32, 60);
    },
    light(c, G) { A.glow(c, 884, 298, 30, 'rgba(255,200,100,0.3)'); },
  };
})();
