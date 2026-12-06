// Halloran Court (fictional), Adams Avenue, Rolberto's, and the ending on the curb.
(function () {
  const eve = G => G.flag('evening');

  // ---------- Halloran Court ----------
  const YOUNG_ENDING = G => [
    'The foil is still warm. She eats the rest of it slowly, on the curb, so it lasts.',
    G.flag('owesKwan') ? 'Tomorrow she owes Mr. Kwan.' : 'Tomorrow, the bus again. Exact change.',
    G.val('wrote') === 'ocean' ? 'A place where you belong. She wrote the ocean. Cold sand. Nobody looking.'
      : 'A place where you belong. The page is still blank in her binder. "See me if you want to talk!"',
    G.flag('beads') ? 'One of River\'s beads is still caught in her hair. She leaves it.'
      : 'Her hair still smells like this morning\'s incense.',
    ...({ took: ['The little red bag is in her pocket. She doesn\'t believe in it. She keeps her hand on it anyway.'],
      refused: ['"We\'re atheists," she\'d said. She can still hear whose voice it was.'] })[G.val('charm')] || [],
    ...(G.flag('answering') ? ['Jewel left a message. The tape counter still said three.'] : []),
    'Through the window, one of their records, a little too loud, and the microwave beeping. She knows every word.',
    'River passes the window with a red-and-white bucket and lifts a hand. Sarah lifts the burrito. River laughs.',
    'Across town, Sky is saying "Thank you for calling" for the two-hundredth time tonight, in her strong voice.',
    'When she was little, she sat on this curb until the streetlights came on.',
    'Nobody ever called her in. "We trust you," they said. She waited anyway.',
    ...(G.flag('collector') ? ['At eight, she told the bill collector they were not home. They were.'] : []),
    '"93 \'til infinity" in her head. Or maybe it\'s the record. Both, kind of.',
    'She has been here before.',
    'She has never really been here at all.',
    'It is December 1997.',
    'It is also not.',
  ];
  const ADULT_ENDING = [
    'Jewel always answered.',
    'The house had been paid for before Sarah was born. The letter was still in the drawer.',
    'River called it nagging when she asked if he was up.',
    'She is older now than her mother was that morning.',
    'The girl on the curb was not asking for much.',
    'She can sit beside her now.',
    'Come inside.',
  ];
  const LEAD = 4, BEAT = 4.8, BLACKOUT = 2.4;
  const smooth = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const ending = G => (G.cinematic && G.cinematic.stage === 'ending' ? G.cinematic : null);
  const riverJewel = G => {
    if (G.flag('jewelTalk')) return;
    G.set('jewelTalk');
    G.say(['"She called?" River looks toward the house, not the phone.',
      '"She worries about everything. Calls to ask if I\'m up. I mean, she bought the place, so..."',
      'He rubs his face. "She wants us over Sunday. Ham. Maybe. We\'ll see."',
      'He looks back at the television.',
      g => g.think('He was forty-two. I am older now than he was then.', 6, 'adult')]);
  };
  const startEnding = G => {
    const young = YOUNG_ENDING(G), blackout = LEAD + young.length * BEAT;
    const adult = ADULT_ENDING.map((text, i) => ({ text, voice: 'adult', at: blackout + BLACKOUT + i * BEAT }));
    const events = young.map((text, i) => ({ text, voice: 'young', at: LEAD + i * BEAT })).concat(adult);
    const porch = adult[adult.length - 1].at + BEAT;
    G.cinematic = { stage: 'ending', t: 0, lines: events.map(e => e.text), events, blackout,
      porch, walk: porch + 1.6, done: porch + 8.5,
      riverAt: events.find(e => e.text.startsWith('River passes')).at,
      lights: [blackout - 2.5, blackout - 1.6, blackout - 0.8] };
    G.state.x = 700;
  };
  G.scenes.court = {
    id: 'court', name: 'Halloran Court', floorY: 470, minX: 60, maxX: 905, startX: 150,
    mood: G => (eve(G) ? 'dusk' : 'street'),
    exits: {
      left: { to: 'living', x: 860, enabled: G => !eve(G), why: 'Not yet.' },
      right: { to: 'adams', x: 110 },
    },
    onEnter(G) {
      if (eve(G) || G.flag('skyMoney')) return;
      G.set('skyMoney');
      G.say([
        'Sky is on a rug under the pepper tree in her bathrobe, a used textbook open on her knees: PRINCIPLES OF MANAGEMENT. Every line is highlighted yellow.',
        'She opens one eye. "Morning, my love! Look at you, up and out. That\'s a strong woman. You get that from me."',
        g => AU.play('paper'),
        'She digs in the robe pocket and presses something into Sarah\'s hand. Five ones, folded small.',
        '"For lunch. I was going to make you something, but I had a case study. That\'s the life of a working woman, baby."',
        g => g.earn('sky', 500),
        '"I never wanted to be one of those mothers who tells you what to do. I\'m your friend first. I trust you to decide what feels right."',
        '"Be kind today, okay? And never let anybody tell you what you\'re worth." She closes her eyes again.',
        g => g.think('She was younger than I am now.', 5, 'adult'),
      ]);
    },
    update(G, dt) {
      const cin = ending(G); if (!cin) return;
      const before = cin.t;
      cin.t += dt;
      const crossed = at => before < at && cin.t >= at;
      if (cin.lights.some(crossed)) AU.play('switch');
      if (crossed(cin.blackout)) { AU.play('switch'); AU.setMood('end'); }
      if (crossed(cin.porch)) AU.play('switch');
      if (cin.t >= cin.done && !cin.ended) { cin.ended = true; G.end(); }
    },
    skip(G) {
      const cin = ending(G); if (!cin || cin.ended) return;
      const next = cin.events.find(e => e.at > cin.t + 0.01);
      cin.t = next ? Math.min(cin.porch, next.at) : cin.porch;
    },
    camera(G) {
      const cin = ending(G); if (!cin) return null;
      const walk = smooth((cin.t - cin.walk) / (cin.done - cin.walk));
      return {
        x: 700 - 550 * walk, y: 400, z: 1 + 0.2 * smooth(cin.t / cin.porch),
        dy: 80 * smooth((cin.t - cin.walk - 5.5) / 1.5),
      };
    },
    over(c, G) {
      const cin = ending(G); if (!cin) return;
      const bar = 64 * smooth(cin.t / 2.5);
      A.rect(c, '#000', 0, 0, 960, bar); A.rect(c, '#000', 0, 540 - bar, 960, bar);
      const fadeToBlack = smooth((cin.t - cin.blackout) / 2);
      const reveal = smooth((cin.t - cin.porch) / 1.4);
      c.fillStyle = `rgba(0,0,0,${fadeToBlack * (1 - reveal * 0.78)})`;
      c.fillRect(0, 0, 960, 540);
      const event = cin.events.find(e => cin.t >= e.at && cin.t < e.at + BEAT);
      if (!event) { c.globalAlpha = 1; return; }
      const u = cin.t - event.at;
      c.globalAlpha = Math.min(1, u / 0.7, (BEAT - u) / 0.6);
      c.font = `19px ${A.FONT}`;
      const color = event.voice === 'adult' ? '#cbdce2' : '#ecdcc4';
      if (c.measureText(event.text).width < 880) A.text(c, color, event.text, 480, 514, 19, 'center');
      else {
        const words = event.text.split(' '), half = Math.ceil(words.length / 2);
        A.text(c, color, words.slice(0, half).join(' '), 480, 500, 19, 'center');
        A.text(c, color, words.slice(half).join(' '), 480, 526, 19, 'center');
      }
      c.globalAlpha = 1;
    },
    hidePlayer: G => !!G.cinematic,
    thoughts: [
      { text: 'Someone\'s TV through an open window. A game show. Somebody laughing at it alone.', when: G => !eve(G) },
      { text: 'The streetlights here buzz before they come on. She forgot that. She didn\'t.', when: eve },
    ],
    hotspots: [
      { id: 'house', name: 'Front door', x: 120, y: 230, w: 60, h: 170, sfx: 'door',
        navigation: { label: 'Home', enabled: G => !eve(G) },
        use: G => (eve(G) ? G.think('Not yet.', 3) : G.goto('living', 860)) },
      { id: 'sky', name: 'Sky', x: 260, y: 330, w: 90, h: 140, visible: G => !eve(G), sfx: null,
        use: G => G.say(['Sky reads a sentence out loud from the textbook, to the yard: "Leadership is a choice." She nods at it like it agreed with her.', 'The man across the street is watching. Sarah doesn\'t look at the man.']) },
      { id: 'river', name: 'River', x: 60, y: 270, w: 70, h: 200, visible: eve, sfx: 'talk',
        use: G => {
          if (G.flag('riverDusk')) {
            if (G.flag('jewelCall') && !G.flag('jewelTalk')) return riverJewel(G);
            return G.say(['River is on the step, pinching out a joint between two fingers and tucking it behind his ear for later. He lifts his chin at her.']);
          }
          G.set('riverDusk');
          G.say(['River is sitting on the step, a joint going in his cupped hand. He waves the smoke away from her, late, like that counts.',
            'He just got up a few hours ago. "Hey, you. How was school?"', { choice: [
            { text: '"Good."', then: g => g.say(['"That\'s my girl. You work so hard. We\'re so proud of you." He says it to the street.',
              'He hugs her. He smells like pot and microwave popcorn.',
              '"Your mom\'s on shift till midnight. She\'s a warrior, man."',
              '"There\'s a Salisbury steak in the freezer if you\'re hungry. Go wild."', g => { if (g.flag('jewelCall')) riverJewel(g); }]) },
            { text: '"I don\'t know. Weird."', then: g => g.say(['River nods for a long time. "Weird is good, Sarah-bean. We raised you to be weird."',
              'He hugs her anyway. Or because. He smells like pot and microwave popcorn.',
              '"Your mom\'s on shift till midnight. She\'s a warrior, man."',
              '"There\'s a Salisbury steak in the freezer if you\'re hungry. Go wild."', g => { if (g.flag('jewelCall')) riverJewel(g); }]) },
          ] }]);
        } },
      { id: 'chimes', name: 'Wind chimes', x: 40, y: 200, w: 50, h: 70, sfx: 'chime',
        use: G => G.say(['Wind chimes River made out of old spoons.', 'They actually sound nice. She would never say that at school.']) },
      { id: 'apartments', name: 'Apartments', x: 380, y: 130, w: 260, h: 150,
        use: G => G.say(['FOR RENT. 1 BR. ASK MGR. The banner has been up so long it faded to pink.',
          'Somebody\'s TV. Somebody\'s baby. Normal sounds from inside normal walls.']) },
      { id: 'laundry', name: 'Laundry room', x: 400, y: 300, w: 60, h: 110,
        use: G => G.say(['The building\'s laundry room. Sarah does their wash here with quarters from the jar. Sunday nights.', 'Two dryers. One eats quarters. Everybody knows which.']) },
      { id: 'couch', name: 'Couch', x: 520, y: 380, w: 130, h: 70, sfx: 'cloth',
        use: G => G.say(['A plaid couch on the curb with a cardboard sign: FREE.', 'It\'s been free for a week.']) },
      { id: 'kwans', name: 'Kwan\'s Corner Market', x: 740, y: 250, w: 110, h: 160, sfx: 'door',
        use: G => {
          if (G.flag('kwanDone')) return G.say([eve(G) ? 'Mr. Kwan is counting out the register. He lifts a hand. She lifts one back.'
            : 'Mr. Kwan is doing the crossword. He doesn\'t look up, in a nice way.']);
          if (eve(G)) return G.say(['Mr. Kwan is counting out the register. He lifts a hand. She lifts one back.']);
          const pay = (item, cents) => g => g.say([`"${cents === 200 ? 'Two dollars' : 'One dollar'}," Mr. Kwan says. Then: "Or pay tomorrow. Okay with me."`, { choice: [
            { text: 'Pay now.', then: h => { h.spend('kwan', cents); h.say(['She counts it out. He drops it in the drawer without counting it again.']); } },
            { text: '"Tomorrow. Thanks."', then: h => { h.set('owesKwan'); h.say(['He nods and writes something on a little pad by the register.']); } },
          ] }]);
          G.say(['Bars on the windows, a bell on the door, a radio on low.',
            'Mr. Kwan nods at her like he does every morning. Sky\'s five ones are folded in her pocket.',
            { choice: [
              { text: 'Lunchables.', then: g => { g.set('kwanDone'); g.set('snack', 'lunchables'); g.say([
                'Crackers, turkey circles, cheese squares, each in its own little room.',
                'In second grade Sky painted her lunchbox with planets. Everybody said it was beautiful. Most days there was nothing in it.',
                'She told the other kids she\'d eaten at home. They believed her. They were seven.',
                h => h.addClue('lunchbox', 'Second grade. The planet lunchbox. Mostly empty. "I ate at home."'),
                'She says, "It\'s for a thing." There isn\'t a thing.']);
                pay('Lunchables', 200)(g); } },
              { text: 'Trail mix.', then: g => { g.set('kwanDone'); g.set('snack', 'trail'); g.say([
                'Trail mix, in a bag with a cartoon squirrel. HEALTHY, it says, in green.',
                '"Healthy," Mr. Kwan says. She nods, like that was the reason.']);
                pay('Trail mix', 100)(g); } },
              { text: '"Just looking."', then: g => { g.set('kwanDone'); g.set('snack', 'none'); g.say([
                '"Okay, okay." He goes back to his crossword.',
                'She stands by the gum a little too long, and then leaves.']); } },
            ] }]);
        } },
      { id: 'curb', name: 'The curb', x: 640, y: 420, w: 120, h: 60, visible: G => G.flag('burrito') && !G.cinematic, sfx: 'cloth',
        use: G => !G.flag('jewelCall') ? G.think('One more call before she goes home.', 4)
          : !G.flag('jewelTalk') ? G.think('River is still on the step. He has not heard about the call.', 5)
            : startEnding(G) },
    ],
    draw(c, G) {
      const e = eve(G), cin = ending(G);
      A.sky(c, e); A.wires(c, 64);
      if (cin && cin.t > cin.porch + 2) {
        c.globalAlpha = smooth((cin.t - cin.porch - 2) / 3);
        A.glow(c, 560, 70, 16, 'rgba(255,245,220,0.7)'); A.circ(c, '#fff8e8', 560, 70, 1.6);
        c.globalAlpha = 1;
      }
      A.palm(c, 610, 300, 230); A.palm(c, 930, 300, 190);
      A.street(c);
      // Sarah's house
      A.poly(c, '#c8a27a', [0, 160, 120, 110, 250, 160, 250, 404, 0, 404]);
      A.poly(c, '#7a4a3a', [-10, 166, 120, 104, 262, 166, 250, 172, 120, 116, 0, 172]);
      A.rect(c, 'rgba(255,255,255,0.12)', 30, 210, 40, 120);
      A.rect(c, '#5a7a7a', 124, 236, 52, 168);
      A.rect(c, e ? '#e8b060' : '#2a3a4a', 196, 220, 40, 50); A.rect(c, '#e8dcc0', 194, 218, 44, 4);
      if (cin && cin.t > cin.riverAt && cin.t < cin.riverAt + BEAT) {
        // River's silhouette crosses the lit window and waves.
        const u = cin.t - cin.sky, sx = u < 1 ? 186 + 30 * smooth(u) : u < 3.6 ? 216 : 216 + 34 * smooth((u - 3.6) / 1);
        c.save(); c.beginPath(); c.rect(196, 220, 40, 50); c.clip();
        A.ell(c, '#4a2e2a', sx, 268, 15, 14); A.circ(c, '#4a2e2a', sx, 244, 7);
        A.ell(c, '#4a2e2a', sx - 2, 250, 9, 10);
        if (u > 1.3 && u < 3.6) A.line(c, '#4a2e2a', 4, [sx + 9, 262, sx + 15, 246 + Math.sin(u * 7) * 3]);
        c.restore();
      }
      A.rect(c, '#d8cfa8', 144, 222, 12, 9); A.rect(c, '#8a7a5a', 148, 218, 4, 4);
      A.rect(c, '#8a6a4a', 100, 396, 100, 10);
      ['#c8503a', '#e0b040', '#3a8a8a', '#8a4a9a', '#e8e0d0'].forEach((col, i) => A.poly(c, col, [12 + i * 22, 176, 30 + i * 22, 178, 21 + i * 22, 192]));
      A.line(c, '#888', 1, [52, 196, 52, 230]); for (let i = 0; i < 4; i++) A.rect(c, '#b8b8b0', 44 + i * 5, 230, 2, 18 + i * 3);
      // pepper tree + Sky
      A.line(c, '#5a4636', 12, [300, 404, 296, 250, 270, 200]); A.line(c, '#5a4636', 7, [296, 280, 340, 220]);
      for (let i = 0; i < 9; i++) A.ell(c, i % 2 ? '#5a7a4a' : '#4a6a3e', 260 + (i * 37) % 120, 190 + (i * 23) % 60, 40, 22);
      if (!e) {
        A.ell(c, '#9a4a5a', 300, 458, 52, 12);
        A.person(c, 300, 452, { skin: '#e0b494', hair: '#a8743a', long: true, top: '#c8a0c0', skirt: '#6a5a8a', scale: 0.62 });
      }
      // chain link
      for (let x = 250; x < 380; x += 10) A.line(c, 'rgba(120,120,120,0.6)', 1, [x, 340, x + 10, 400, x, 400, x + 10, 340]);
      A.line(c, '#888', 2, [250, 340, 380, 340]);
      // apartments
      A.rect(c, '#d6b8a8', 380, 120, 260, 284);
      for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) A.rect(c, e && (r + k) % 3 ? '#f0c070' : '#5a6a7a', 400 + k * 60, 150 + r * 70, 36, 36);
      A.rect(c, '#9a8a7a', 380, 214, 260, 8); A.line(c, '#6a5a50', 2, [380, 214, 640, 214]);
      A.rect(c, '#f0b8b0', 470, 126, 120, 20); A.text(c, '#9a3a3a', 'FOR RENT', 530, 141, 13, 'center');
      A.rect(c, '#6a6a6a', 404, 310, 52, 94); A.text(c, '#e8e0d0', 'LAUNDRY', 430, 302, 10, 'center');
      // couch + cart
      A.rect(c, '#8a6a3a', 524, 402, 124, 30); A.rect(c, '#7a5a2a', 524, 380, 124, 26); A.rect(c, '#6a4a22', 518, 386, 14, 46); A.rect(c, '#6a4a22', 640, 386, 14, 46);
      for (let i = 0; i < 6; i++) A.line(c, 'rgba(60,40,20,0.4)', 2, [530 + i * 20, 382, 530 + i * 20, 430]);
      A.rect(c, '#f0e8d0', 560, 368, 40, 16); A.text(c, '#333', 'FREE', 580, 380, 10, 'center');
      // Kwan's
      A.rect(c, '#e4dccc', 670, 170, 270, 234); A.rect(c, '#2a5a4a', 670, 170, 270, 40);
      A.text(c, '#f4e8c8', 'KWAN\'S MARKET', 805, 198, 20, 'center');
      A.rect(c, e ? '#f0d890' : '#8a9aa0', 690, 236, 50, 100); A.rect(c, e ? '#f0d890' : '#8a9aa0', 860, 236, 64, 100);
      A.bars(c, 690, 236, 50, 100); A.bars(c, 860, 236, 64, 100);
      A.rect(c, '#3a3a3a', 756, 250, 90, 154); A.rect(c, e ? '#e8c878' : '#6a7a80', 764, 260, 74, 80);
      A.text(c, '#c83a3a', 'OPEN', 800, 290, 13, 'center');
      A.rect(c, '#e8e0c8', 866, 340, 54, 22); A.text(c, '#2a4a8a', 'LOTTO', 893, 356, 11, 'center');
      // sneakers on the wire
      A.line(c, '#eee', 3, [440, 96, 438, 114]); A.line(c, '#eee', 3, [450, 97, 452, 113]);
      // streetlight
      A.rect(c, '#4a4a4a', 660, 150, 6, 254); A.rect(c, '#4a4a4a', 660, 150, 40, 5); A.rect(c, '#ddd', 690, 154, 16, 6);
      if (e && !G.cinematic) A.person(c, 96, 404, { skin: '#dcae8a', hair: '#7a5a3a', long: true, beard: true, top: '#6a7a5a', pants: '#5a5a7a', scale: 0.8 });
    },
    front(c, G) {
      const cin = ending(G);
      if (!cin) return;
      if (cin.t < cin.walk) A.sitting(c, 700, 470, 1, { beads: G.flag('beads'), burrito: true });
      else {
        const progress = smooth((cin.t - cin.walk) / (cin.done - cin.walk));
        A.person(c, 700 - 550 * progress, 470, {
          skin: '#dcae8a', hair: '#38261f', top: '#8a667a', pants: '#3a4656',
          scale: 0.72, facing: -1,
        });
      }
    },
    light(c, G) {
      if (!eve(G)) return;
      A.dusk(c);
      const cin = ending(G), t = cin ? cin.t : 99, lights = cin ? cin.lights : [0, 0, 0];
      if (!cin || t < lights[0]) A.glow(c, 216, 245, 70, 'rgba(255,170,80,0.45)');
      if (!cin || t < lights[1]) A.glow(c, 800, 300, 90, 'rgba(255,220,140,0.25)');
      [[698, 158], [40, 150], [940, 150]].forEach(([x, y], i) => { if (!cin || t < lights[i]) A.glow(c, x, y, 120, 'rgba(255,200,120,0.4)'); });
      if (cin && t > cin.porch) A.glow(c, 150, 230, 95, 'rgba(255,214,150,0.55)');
      for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) if ((r + k) % 3) A.glow(c, 418 + k * 60, 168 + r * 70, 40, 'rgba(255,190,100,0.25)');
    },
  };

  // ---------- Adams Avenue ----------
  G.scenes.adams = {
    id: 'adams', name: 'Adams Avenue', floorY: 470, minX: 60, maxX: 905, startX: 110,
    mood: G => (eve(G) ? 'dusk' : 'street'),
    exits: { left: { to: 'court', x: 860 } },
    thoughts: [
      { text: 'Cool like dat, she thinks, at nobody. Digable Planets. It doesn\'t help.', when: G => !eve(G) },
      'Same storefronts. Same cracks in the sidewalk. She could walk this with her eyes closed. She almost wants to.',
      { text: 'The sky does that thing it does here in December, pink for about four minutes.', when: eve },
    ],
    hotspots: [
      { id: 'voodoo', name: 'Maison Marie', x: 20, y: 200, w: 180, h: 200, sfx: 'door',
        navigation: { label: 'Maison Marie' },
        use: G => G.goto('voodoo', 840) },
      { id: 'records', name: 'Folk Arts Rare Records', x: 220, y: 200, w: 160, h: 200,
        use: G => G.say(['Folk Arts Rare Records. Old 78s in the window and a hand-lettered sign.',
          'River knows the man inside by name. He still owes him for a Coltrane he took home "to listen to first."']) },
      { id: 'payphone', name: 'Payphone', x: 400, y: 260, w: 50, h: 150, sfx: 'phone',
        navigation: { label: G => G.flag('jewelCall') ? 'Payphone' : 'Call Grandma Jewel', enabled: eve },
        use: G => {
          if (!eve(G)) return G.say(['She picks up the receiver just to hear the dial tone.',
            'The number is in her fingers. She puts the receiver back.']);
          if (G.flag('jewelCall')) return G.say(['The dial tone. Her thumb remembers the number.']);
          G.say(['She dials the operator, then Jewel\'s number. Collect.',
            'The operator asks if she will accept the charges. A pause. "Yes," Jewel says.',
            '"Sarah? Is River still sleeping all day, that boy?"',
            '"Are you eating? I can bring something by. Come Sunday. I\'ll make the ham."',
            'The words come out before she can think about them. "I love you, Grandma."',
            'Jewel laughs, surprised. "Well. I love you too, honey."',
            'Sarah holds the receiver against her ear after the line goes quiet.',
            g => { g.set('jewelCall'); g.addClue('jewelCall', 'Collect call. Grandma Jewel always answered. Sunday ham.'); },
            g => g.think('She had been gone ten years. I had forgotten what her voice sounded like.', 7, 'adult')]);
        } },
      { id: 'boxes', name: 'Newspaper boxes', x: 465, y: 330, w: 70, h: 80, sfx: 'paper',
        use: G => G.say(['Union-Tribune. The Reader, free. She takes a Reader for the movie times, out of habit, and never looks at them.']) },
      { id: 'busstop', name: G => (eve(G) ? 'Bus stop' : 'Bus stop (school)'), x: 560, y: 250, w: 140, h: 220, sfx: null,
        navigation: { label: 'Bus to Mission Bay High', enabled: G => !eve(G) },
        use: G => {
          if (eve(G)) return G.say(['She just got off that bus. Her legs still feel like they\'re moving.']);
          if (!G.flag('kidAsked')) {
            G.set('kidAsked');
            return G.say(['Danny from the apartments is at the stop with a Lakers backpack that used to be someone else\'s.',
              '"My mom says your mom\'s getting an MBA. At City."',
              { choice: [
                { text: '"She\'s weird."', then: g => { g.set('kid', 'weird'); g.say(['Danny shrugs. "Oh."', 'That\'s it. That\'s the whole thing.']); } },
                { text: '"She\'s in business school."', then: g => { g.set('kid', 'business'); g.say(['Danny thinks about it. "My mom says she answers phones."', '"Both," Sarah says. Danny shrugs. That\'s the whole thing.']); } },
              ] }]);
          }
          G.say(['She counts her change on the bench before the bus comes. Four quarters. She counts them twice.',
            g => AU.play('bus'),
            g => { g.spend('fare1', 100); g.state.ride = 'school'; g.goto('bus', 480); }]);
        } },
      { id: 'rolbertos', name: 'Rolberto\'s', x: 740, y: 220, w: 190, h: 190, sfx: null,
        navigation: { label: 'Rolberto\'s', enabled: eve },
        use: G => {
          if (!eve(G)) return G.say(['Rolberto\'s. Even this early the smell reaches the bus stop: grill, onions, something frying.',
            'She has walked past this door her whole life. She has never been inside.']);
          if (G.flag('wentIn')) return G.goto('rolbertos', 120);
          const goIn = g => { g.set('wentIn'); AU.play('door'); g.goto('rolbertos', 120); };
          G.say(['Her hand is on the door. It\'s warm from the inside.',
            'Sky loves Mexican food. She says so every time they drive past. "Real Mexican, not that Americanized garbage. Someday, when we\'re not so broke."',
            'River says it too, with the KFC bag on his lap. "Someday, man."',
            { choice: [
              { text: 'Go in.', then: goIn },
              { text: 'Keep walking.', then: g => g.say(['She walks to the corner. The light changes twice.',
                'She walks back. The door is still there. So is the smell.',
                { choice: [{ text: 'Go in.', then: goIn }] }]) },
            ] }]);
        } },
    ],
    draw(c, G) {
      const e = eve(G);
      A.sky(c, e); A.wires(c, 50);
      A.palm(c, 520, 404, 330);
      A.street(c);
      const shop = (x, w, wall, sign, signCol, txt, txtCol) => {
        A.rect(c, wall, x, 150, w, 254); A.rect(c, sign, x, 150, w, 44);
        A.text(c, txtCol, txt, x + w / 2, 177, 11, 'center');
        A.rect(c, e ? '#f0d090' : '#7a8a90', x + 12, 214, w - 24, 120);
        A.rect(c, 'rgba(0,0,0,0.25)', x, 194, w, 8);
      };
      shop(10, 196, '#5a3a5a', '#1a1018', 0, 'MAISON MARIE · VOODOO', '#e8c060');
      for (let i = 0; i < 7; i++) {
        const x = 32 + i * 23, col = ['#c83a3a', '#e8d8a0', '#3a7aba', '#e8a040', '#7a3a9a', '#3a9a5a', '#f0f0e8'][i];
        A.rect(c, col, x, 290, 14, 40); A.rect(c, 'rgba(255,255,255,0.35)', x + 2, 296, 3, 30);
        A.ell(c, '#ffd070', x + 7, 285, 3, 6);
      }
      A.circ(c, '#ece4d0', 108, 244, 14); A.rect(c, '#ece4d0', 100, 254, 16, 10);
      A.circ(c, '#1a1018', 103, 242, 3.5); A.circ(c, '#1a1018', 113, 242, 3.5);
      shop(212, 172, '#c8b090', '#6a3a2a', 0, 'FOLK ARTS RARE RECORDS', '#f0e0c0');
      for (let i = 0; i < 4; i++) { A.circ(c, '#1a1a1a', 250 + i * 34, 274, 15); A.circ(c, '#c8503a', 250 + i * 34, 274, 4); }
      // payphone + boxes
      A.rect(c, '#6a6a6a', 420, 250, 8, 154); A.rect(c, '#9aa0a8', 404, 270, 40, 60); A.rect(c, '#2a2a2a', 410, 280, 12, 30);
      A.rect(c, '#3a5aa0', 466, 344, 30, 60); A.rect(c, '#c83a3a', 502, 350, 30, 54);
      // bus stop
      A.rect(c, '#4a4a4a', 670, 220, 5, 184); A.rect(c, '#2a6a9a', 656, 222, 34, 40); A.text(c, '#fff', 'BUS', 673, 247, 12, 'center');
      A.rect(c, '#7a5a3a', 574, 396, 90, 8); A.rect(c, '#5a5a5a', 580, 404, 6, 18); A.rect(c, '#5a5a5a', 650, 404, 6, 18);
      if (!e && !G.flag('kidAsked')) A.person(c, 600, 470, { skin: '#c89a74', hair: '#2a1e18', top: '#5a3a8a', pants: '#3a4a6a', scale: 0.66, bag: '#5a3a8a', facing: -1 });
      // Rolberto's
      A.rect(c, '#f0e0b8', 730, 150, 230, 254); A.rect(c, '#c83a2a', 730, 150, 230, 50);
      A.text(c, '#fff4d8', 'ROLBERTO\'S', 845, 176, 20, 'center'); A.text(c, '#ffe0a0', 'TACO SHOP', 845, 194, 12, 'center');
      A.rect(c, e ? '#f8d890' : '#8a9aa0', 744, 220, 90, 110); A.rect(c, '#4a3a2a', 852, 230, 64, 174);
      A.rect(c, e ? '#f8e0a0' : '#7a8a90', 860, 240, 48, 70);
      A.text(c, '#2a6a3a', 'BURRITOS · TACOS', 789, 352, 10, 'center');
      // streetlight
      A.rect(c, '#4a4a4a', 708, 140, 6, 264); A.rect(c, '#4a4a4a', 676, 140, 38, 5); A.rect(c, '#ddd', 674, 144, 16, 6);
    },
    light(c, G) {
      if (!eve(G)) return;
      A.dusk(c);
      A.glow(c, 682, 150, 130, 'rgba(255,200,120,0.4)');
      [[108, 270], [298, 270], [789, 275], [884, 275]].forEach(([x, y]) => A.glow(c, x, y, 110, 'rgba(255,190,100,0.28)'));
      A.glow(c, 845, 176, 120, 'rgba(255,80,50,0.25)');
    },
  };

  // ---------- Maison Marie (fictional voodoo shop) ----------
  G.scenes.voodoo = {
    id: 'voodoo', name: 'Maison Marie', floorY: 470, minX: 80, maxX: 900, startX: 840,
    mood: G => (eve(G) ? 'dusk' : 'street'),
    exits: { right: { to: 'adams', x: 110 } },
    thoughts: [
      'Wax and cigar smoke and something sweet, like a church she was never taken to.',
      'Nobody here is laughing at any of it. That\'s the strange part.',
    ],
    hotspots: [
      { id: 'candles', name: 'Candles', x: 90, y: 110, w: 200, h: 220,
        use: G => G.say(['Tall glass candles, floor to ceiling, saints painted on the glass. Labels in English and Spanish and French.',
          'ROAD OPENER. UNCROSSING. COME TO ME. PEACEFUL HOME.',
          'She reads PEACEFUL HOME twice.',
          'At home nobody believes in anything, and they say so a lot. "Opiate of the masses, man," River says, passing the other kind.',
          'Sky says organized religion is the patriarchy\'s oldest scam. She said it at a funeral once, in the parking lot, loud enough.',
          'Everybody here believes in something enough to light a candle for it. Sarah stands closer to the candles than she needs to.']) },
      { id: 'altar', name: 'Altar', x: 320, y: 230, w: 180, h: 180,
        use: G => G.say(['A table covered in photographs. Old people, mostly. Somebody\'s grandmother in a church hat.',
          'In front of her: a glass of water, a little plate of rice and beans, a peppermint, a lit cigarette for somebody else.',
          'They still feed her. They still set her a place.',
          'Sarah has never seen a picture of her grandparents. Sky says they "chose not to be in our lives." River says family is a construct.',
          'She looks at the grandmother in the church hat for a long time. The grandmother looks back.',
          g => g.addClue('altar', 'Maison Marie. An altar where they still feed their dead.')]) },
      { id: 'veve', name: 'Chalk on the floor', x: 520, y: 420, w: 140, h: 50, sfx: 'examine',
        use: G => G.say(['A symbol in white chalk on the floorboards. Crosses and curls, like a gate drawn by a careful child.',
          'A card taped by the door explains it: PAPA LEGBA, WHO STANDS AT THE CROSSROADS. HE OPENS THE DOOR BETWEEN WORLDS.',
          'YOU MUST ASK HIM FIRST.',
          'She steps around it. She doesn\'t know why that feels important. It does.',
          g => g.addClue('veve', 'Papa Legba opens the door between worlds. You have to ask first.')]) },
      { id: 'dolls', name: 'Dolls', x: 690, y: 90, w: 120, h: 150,
        use: G => G.say(['Little cloth dolls hang from a string, button eyes, pins stuck in a tomato pincushion beside them.',
          'A handwritten sign: NOT FOR WHAT YOU THINK. FOR HEALING. PIN WHERE IT HURTS.',
          'She tries to think where she\'d put the pin. She can\'t find the place. It\'s not one place.']) },
      { id: 'bottles', name: 'Bottles', x: 560, y: 250, w: 110, h: 100,
        use: G => G.say(['Florida Water. Van Van oil. Holy water in a bottle shaped like the Virgin Mary, with a blue screw-cap crown.',
          'She unscrews the Florida Water. It smells like a grandmother. Not hers. Somebody\'s.']) },
      { id: 'marie', name: 'The woman at the counter', x: 700, y: 260, w: 110, h: 210, sfx: 'talk',
        use: G => {
          if (G.val('charm')) return G.say(['The woman is tying herbs into little bundles with red thread. "Come back anytime, baby."']);
          G.say(['The woman behind the counter is tying herbs into little bundles with red thread. She looks up over her glasses.',
            '"You look like you\'re a long way from home, baby."',
            'Sarah opens her mouth to say Halloran Court. It\'s two blocks. It doesn\'t come out.',
            'The woman holds out a tiny red flannel bag, tied shut. "For a girl who\'s far from home. No charge."',
            { choice: [
              { text: 'Take it.', then: g => { g.set('charm', 'took'); AU.play('cloth'); g.say(['It weighs almost nothing. Something inside it crackles like dry leaves.',
                '"Keep it on you," the woman says. "It knows what it\'s for, even if you don\'t."',
                g2 => g2.addClue('charm', 'A red flannel bag from Maison Marie. "It knows what it\'s for."')]); } },
              { text: '"We\'re atheists."', then: g => { g.set('charm', 'refused'); g.say(['She hears herself say it. It comes out in River\'s voice, with Sky\'s little laugh at the end.',
                'The woman just nods and puts the bag back by the register. "That\'s all right. It doesn\'t mind."',
                'Sarah feels like she just gave a wrong answer on a test nobody else had to take.']); } },
            ] }]);
        } },
    ],
    draw(c, G) {
      A.room(c, '#4a2a44', '#5a3e30');
      A.rect(c, '#2a1626', 0, 0, 960, 26);
      // candle wall
      A.rect(c, '#3a2418', 84, 104, 212, 230);
      for (let r = 0; r < 4; r++) {
        A.rect(c, '#2a1810', 84, 160 + r * 56, 212, 6);
        for (let k = 0; k < 8; k++) {
          const col = ['#c83a3a', '#e8d8a0', '#3a7aba', '#e8a040', '#7a3a9a', '#3a9a5a', '#f0f0e8', '#e86aa0'][(k + r * 3) % 8];
          A.rect(c, col, 92 + k * 25, 120 + r * 56, 16, 40);
          A.rect(c, 'rgba(255,255,255,0.3)', 95 + k * 25, 126 + r * 56, 3, 30);
          A.ell(c, '#ffd070', 100 + k * 25, 116 + r * 56, 2.5, 5);
        }
      }
      // altar
      A.rect(c, '#e8e0d0', 316, 330, 188, 14); A.rect(c, '#7a2a2a', 320, 344, 180, 66);
      for (let i = 0; i < 5; i++) {
        A.rect(c, '#2a2018', 330 + i * 34, 262 + (i % 2) * 14, 26, 34);
        A.rect(c, ['#c8b898', '#a89878', '#d8c8a8'][i % 3], 333 + i * 34, 265 + (i % 2) * 14, 20, 28);
      }
      A.rect(c, 'rgba(200,230,255,0.6)', 344, 312, 12, 18); A.ell(c, '#e8e0d0', 400, 326, 18, 4); A.ell(c, '#a8703a', 400, 323, 10, 3);
      A.rect(c, '#f0f0e8', 450, 314, 14, 16); A.ell(c, '#ffd070', 457, 310, 3, 6);
      // veve
      A.line(c, 'rgba(240,236,220,0.75)', 2, [530, 446, 650, 446]);
      A.line(c, 'rgba(240,236,220,0.75)', 2, [590, 428, 590, 466]);
      [[550, 446], [630, 446], [590, 432], [590, 460]].forEach(([x, y]) => { A.circ(c, 'rgba(240,236,220,0.7)', x, y, 5); A.circ(c, '#5a3e30', x, y, 3); });
      A.line(c, 'rgba(240,236,220,0.6)', 2, [560, 436, 574, 446, 560, 456]);
      A.line(c, 'rgba(240,236,220,0.6)', 2, [620, 436, 606, 446, 620, 456]);
      // dolls
      A.line(c, '#c8b898', 2, [690, 100, 812, 100]);
      for (let i = 0; i < 4; i++) {
        const x = 704 + i * 30, col = ['#c89a6a', '#e8d8b8', '#8a5a3a', '#d8b888'][i];
        A.circ(c, col, x, 120, 8); A.rect(c, col, x - 6, 128, 12, 22); A.rect(c, col, x - 12, 132, 24, 5);
        A.circ(c, '#1a1018', x - 3, 119, 1.5); A.circ(c, '#1a1018', x + 3, 119, 1.5);
      }
      // bottles
      A.rect(c, '#3a2418', 556, 330, 118, 8);
      for (let i = 0; i < 5; i++) {
        const col = ['rgba(120,200,220,0.8)', 'rgba(230,200,90,0.8)', 'rgba(200,230,255,0.75)', 'rgba(160,220,140,0.8)', 'rgba(230,160,200,0.8)'][i];
        A.rect(c, col, 564 + i * 22, 290, 14, 40); A.rect(c, '#2a2a3a', 567 + i * 22, 282, 8, 8);
      }
      // counter + Marie
      A.person(c, 760, 404, { skin: '#6a4430', hair: '#e8e4dc', top: '#3a6a5a', scale: 0.82, long: false, facing: -1 });
      A.rect(c, '#6a3a2a', 680, 340, 200, 70); A.rect(c, '#8a5a3a', 676, 332, 208, 10);
      A.rect(c, '#c83a3a', 846, 322, 10, 10);
      // door
      A.rect(c, '#2a1a14', 900, 150, 60, 256); A.rect(c, 'rgba(255,220,160,0.35)', 908, 164, 44, 110);
    },
    light(c, G) {
      A.glow(c, 190, 220, 200, 'rgba(255,180,90,0.22)');
      A.glow(c, 457, 310, 60, 'rgba(255,200,120,0.35)');
    },
  };

  // ---------- Rolberto's ----------
  const PRICE = 285;
  function total(G) {
    G.say(['"Two eighty-five."', 'She counts it onto the counter. Quarters, dimes, a dollar smoothed flat with her thumb.',
      g => { g.spend('burrito', PRICE); AU.play('register'); },
      g => g.say([g.money() === 0 ? 'Exactly. To the penny.' : `${g.cash(g.money())} left. She puts it back in her pocket. For tomorrow.`,
        'A receipt with 41 written on it in blue pen. "Few minutes, mija."'])]);
  }
  function hereOrToGo(G) {
    G.say(['"For here or to go?"', { choice: [
      { text: 'For here.', then: g => { g.set('toGo', false); total(g); } },
      { text: 'To go.', then: g => { g.set('toGo', true); total(g); } },
    ] }]);
  }
  function cali(G) {
    G.say(['"A California burrito."', '"With everything?"', 'A pause.', '"Yeah."', g => hereOrToGo(g)]);
  }
  const WRONG = ['Carne asada burrito.', 'Bean and cheese.', 'Five rolled tacos.'];
  G.scenes.rolbertos = {
    id: 'rolbertos', name: 'Rolberto\'s', floorY: 470, minX: 80, maxX: 900, startX: 120, mood: 'dusk',
    exits: { left: { to: 'adams', x: 835 } },
    wait: 0,
    onEnter() { this.wait = 0; },
    update(G, dt) {
      if (!G.paid('burrito') || G.flag('ready') || G.queue.length) return;
      if ((this.wait += dt) > 6) { G.set('ready'); AU.play('sizzle'); G.say(['"Forty-one!"', 'That\'s her. That\'s her number.']); }
    },
    thoughts: [
      { text: 'Grill smoke and warm tortillas. She has smelled this from the bus stop her whole life. It\'s different from inside.', when: G => !G.paid('burrito') },
      { text: 'Waiting for a number. She\'s good at waiting for a number.', when: G => G.paid('burrito') && !G.flag('ready') },
    ],
    hotspots: [
      { id: 'board', name: 'Menu board', x: 300, y: 50, w: 340, h: 160, sfx: 'paper',
        use: G => G.say(['The menu board, hand-lettered, a few prices taped over with newer prices.',
          'CALIFORNIA BURRITO: carne asada, french fries, cheese, sour cream, guacamole.',
          'She reads the whole board twice. Adobada. Horchata. Words she has only ever heard through the door.',
          g => g.addClue('board', 'California burrito: carne asada, fries, cheese, sour cream, guac.')]) },
      { id: 'counter', name: 'Counter', x: 400, y: 250, w: 200, h: 160, sfx: 'talk',
        use: G => {
          if (G.flag('burrito')) return G.say(['"Good night, mija."']);
          if (G.paid('burrito')) return G.say([G.flag('ready') ? '"Forty-one, it\'s on the window, mija."' : '"Few more minutes, mija."']);
          G.say(['"Hi. What can I get you?"', 'She has never ordered here. Her mouth seems to know the words anyway.', { choice: [
            { text: 'California burrito.', then: cali },
            ...WRONG.map(w => ({ text: w, then: g => g.say([`"Um. ${w}"`,
              'The words come out wrong. That\'s not it. That\'s not what she came here for.',
              { choice: [{ text: '"Sorry. Actually, a California burrito."', then: cali }] }]) })),
          ] }]);
        } },
      { id: 'window', name: 'Pickup window', x: 690, y: 250, w: 90, h: 150, visible: G => G.flag('ready') && !G.flag('burrito'), sfx: 'paper',
        use: G => {
          G.set('burrito');
          G.say([G.flag('toGo') ? 'A paper bag, already spotted with grease. Inside, the foil, warm and heavy.'
            : 'A red plastic basket, the burrito still in its foil. She sits at the table by the window.',
          'One bite, right there, standing up. Then another one. The fries are inside it. Nobody told her the fries are inside it.',
          'It is so good she almost laughs. Then she feels like she took something. She doesn\'t know from who.',
          G.flag('toGo') ? 'She holds it with both hands, like something that could get away.'
            : 'Then she wraps it back up and takes it with her. She wants to be outside.',
          g => g.addClue('burrito', 'California burrito, number 41. My first one. Warm through the foil.'),
          g => g.think('Home. Sort of. The curb by Kwan\'s.', 4)]);
        } },
      { id: 'radio', name: 'Radio', x: 700, y: 150, w: 70, h: 60,
        use: G => G.say(['A radio on a shelf, playing a ranchera, then an ad for a car lot.',
          'Someone in the back flips the dial. For a second, "Electric Relaxation", A Tribe Called Quest. Then back.']) },
      { id: 'family', name: 'Family', x: 120, y: 300, w: 160, h: 170, sfx: null,
        use: G => G.say(['A dad cuts a burrito in half for his little girl. She points at the bigger half.', 'He gives it to her without a word.']) },
      { id: 'salsa', name: 'Salsa bar', x: 800, y: 300, w: 100, h: 100,
        use: G => G.say(['Red salsa, green salsa, pickled carrots and jalapeños in a tub.', 'She takes a little cup of green. Her hand goes straight to it, like it has done this a hundred times.']) },
    ],
    draw(c, G) {
      A.room(c, '#e8d4a8', '#8a5a3a');
      for (let y = 420; y < 540; y += 30) for (let x = (y / 30 % 2) * 30; x < 960; x += 60) A.rect(c, 'rgba(255,240,220,0.12)', x, y, 30, 30);
      A.rect(c, '#2a6a4a', 0, 0, 960, 30);
      // door
      A.rect(c, '#4a3a2a', 10, 150, 70, 256); A.rect(c, 'rgba(60,50,90,0.7)', 18, 160, 54, 120);
      // board
      A.rect(c, '#2a2a2a', 300, 50, 340, 160); A.rect(c, '#3a3a3a', 308, 58, 324, 144);
      const items = ['CALIFORNIA BURRITO', 'CARNE ASADA BURRITO', 'ADOBADA BURRITO', 'BEAN & CHEESE', 'ROLLED TACOS (5)', 'HORCHATA'];
      items.forEach((it, i) => { A.text(c, i ? '#f0e8d0' : '#ffd070', it, 322, 84 + i * 21, 14); A.rect(c, '#e8d8a0', 590, 75 + i * 21, 26, 10); });
      // counter
      A.person(c, 540, 410, { skin: '#c8946a', hair: '#1e1612', top: '#e8e0d0', apron: '#c83a2a', scale: 0.8, long: true });
      A.rect(c, '#c8503a', 280, 320, 440, 90); A.rect(c, '#f0e8d8', 274, 310, 452, 14);
      for (let i = 0; i < 10; i++) A.rect(c, '#e0a040', 290 + i * 44, 340, 22, 50);
      A.rect(c, '#a8a8a0', 420, 270, 60, 40); A.rect(c, '#2a2a2a', 428, 276, 44, 16);
      // pickup window
      A.rect(c, '#3a2a20', 690, 240, 92, 90); A.rect(c, '#f0d8a0', 698, 248, 76, 74);
      if (G.flag('ready') && !G.flag('burrito')) { A.rect(c, '#c8a878', 720, 296, 30, 26); A.ell(c, '#d8d8dc', 735, 296, 12, 5); }
      // radio
      A.rect(c, '#6a4a2a', 694, 196, 84, 8); A.rect(c, '#3a3a3a', 706, 166, 58, 30); A.circ(c, '#888', 720, 181, 8); A.rect(c, '#e8c870', 736, 174, 22, 6);
      // salsa bar + fridge
      A.rect(c, '#9a9a94', 800, 340, 100, 70); A.rect(c, '#c8c8c0', 796, 332, 108, 10);
      ['#c83a2a', '#5a8a3a', '#e8a040'].forEach((col, i) => A.ell(c, col, 822 + i * 30, 330, 11, 5));
      A.rect(c, '#e0e8ec', 910, 150, 50, 256); for (let i = 0; i < 4; i++) A.rect(c, ['#e86a3a', '#8a3a8a', '#3aa84a'][i % 3], 918 + (i % 2) * 18, 170 + i * 50, 12, 30);
      // family table
      A.rect(c, '#e8c070', 140, 380, 130, 10); A.rect(c, '#8a6a4a', 198, 390, 10, 80);
      A.person(c, 140, 470, { skin: '#b8865e', hair: '#1a1410', top: '#3a5a8a', scale: 0.8 });
      A.person(c, 260, 470, { skin: '#b8865e', hair: '#1a1410', top: '#e8a0b0', scale: 0.5, long: true, facing: -1 });
    },
    light(c, G) { A.glow(c, 480, 60, 260, 'rgba(255,230,170,0.15)'); },
  };
})();
