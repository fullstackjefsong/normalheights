// The bus and trolley rides, and the Mission Valley mall.
(function () {
  const ride = G => G.state.ride || 'school';
  const RIDES = {
    school: { name: 'The bus, westbound', to: 'hallway', x: 120, door: 'Pull the cord', trolley: false },
    mall: { name: 'The trolley, Mission Valley', to: 'mall', x: 120, door: 'Doors', trolley: true },
    home: { name: 'The trolley, then the bus, home', to: 'adams', x: 620, door: 'Pull the cord', trolley: false },
  };
  const ECHO = {
    school: G => (G.val('kid') === 'weird' ? 'Three stops later she\'s still thinking of better answers. "She\'s busy." "She\'s really smart, actually."'
      : 'Three stops later she\'s still thinking about it. "Both." It sounded true. She isn\'t sure which half.'),
    mall: G => ({ peace: '"MBA (in progress)" is in a stack in the office now. Somebody will read it out loud in the teachers\' lounge. Maybe not.',
      forged: 'Sky\'s name, in her handwriting. It looked so normal.',
      kept: 'The aquarium slip is still in her binder. She can feel it there.' })[G.val('slip')] || 'Mission Valley. She used to think the trolley went all the way to Mexico. It does, just not from here.',
    home: G => (G.val('treat') === 'token' ? 'Forty seconds. She replays them anyway.' : 'Thirty-eight dollars. She does the math again, for no reason.'),
  };

  G.scenes.bus = {
    id: 'bus', name: G => RIDES[ride(G)].name, floorY: 470, minX: 480, maxX: 480, startX: 480,
    mood: G => (ride(G) === 'home' ? 'dusk' : 'ride'),
    hidePlayer: () => true,
    t: 0,
    onEnter(G) {
      this.t = 0;
      if (ride(G) === 'school' && G.flag('beads')) G.set('beadsOut');
      AU.play(RIDES[ride(G)].trolley ? 'trolley' : 'bus');
    },
    update(G, dt) {
      const was = this.t; this.t += dt;
      if (was < 2.5 && this.t >= 2.5) G.think(ECHO[ride(G)](G), 6);
    },
    hotspots: [
      { id: 'window', name: 'Window', x: 40, y: 110, w: 360, h: 160,
        use: G => G.say({
          school: ['Palm trees, a freeway, a strip of Mission Bay going by, flat and gray-blue.', 'A birthday party at the beach, years ago. She was six. Everybody got picked up. Somebody else\'s mom drove her home and didn\'t ask anything.',
            g => g.addClue('beach', 'A birthday at the beach. Somebody else\'s mom drove me home.')],
          mall: ['Mission Valley slides by: freeway, hills, a hotel shaped like a hotel.', 'The trolley is so new the seats still smell like the factory.'],
          home: ['The sky is going pink, then purple. Every streetlight comes on a second before she\'s ready for it.'],
        }[ride(G)]) },
      { id: 'pocket', name: 'Pocket', x: 440, y: 300, w: 90, h: 70, sfx: 'coins',
        use: G => G.say([G.flag('beadsOut') && ride(G) === 'school'
          ? 'Three beads in her palm. Red, yellow, blue. She doesn\'t remember taking them out of her hair.'
          : `Change, a transfer, a hair tie. ${G.cash(G.money())}. She counts it twice.`]) },
      { id: 'rider', name: 'Passenger', x: 640, y: 210, w: 110, h: 200, sfx: null,
        use: G => G.say({
          school: ['A man in a Padres cap, dozing on his feet, one hand on the rail. His Walkman is still going. She can hear the hi-hats from here.'],
          mall: ['A woman with three shopping bags and a baby on her hip. The baby stares at Sarah like it knows something.'],
          home: ['A guy in a Taco Bell uniform reading a paperback with no cover. He turns pages like he\'s angry at them.'],
        }[ride(G)]) },
      { id: 'door', name: G => RIDES[ride(G)].door, x: 820, y: 130, w: 110, h: 280, sfx: G => (RIDES[ride(G)].trolley ? 'trolley' : 'bus'),
        navigation: { label: G => ({ school: 'Mission Bay High', mall: 'Mission Valley', home: 'Adams Avenue' })[ride(G)] },
        use: G => {
          const r = RIDES[ride(G)];
          if (ride(G) === 'home') G.set('evening');
          G.goto(r.to, r.x);
        } },
    ],
    draw(c, G) {
      const r = ride(G), tr = RIDES[r].trolley, dusk = r === 'home';
      A.rect(c, tr ? '#d8d0c0' : '#c8c0a8', 0, 0, 960, 540);
      // window band with moving scenery
      c.save(); c.beginPath(); c.rect(30, 100, 780, 180); c.clip();
      A.sky(c, dusk);
      const off = (G.time * 90) % 400;
      if (r === 'school') { A.rect(c, '#5a7a92', 0, 220, 960, 60); A.rect(c, '#a8b8c0', 0, 218, 960, 4); }
      else A.poly(c, dusk ? '#4a3a4a' : '#9a9a7a', [0, 230, 200, 190, 420, 214, 640, 180, 960, 220, 960, 300, 0, 300]);
      for (let i = -1; i < 4; i++) A.palm(c, i * 400 - off + 120, 300, 140, dusk ? '#2a2a3a' : '#40593d', dusk ? '#2a2a3a' : '#7d6853');
      A.rect(c, '#7a7a76', 0, 262, 960, 20);
      c.restore();
      for (let x = 30; x < 820; x += 195) A.rect(c, '#9a9488', x, 100, 10, 180);
      A.rect(c, '#9a9488', 30, 276, 790, 8);
      // ad strip
      A.rect(c, '#e8e0d0', 30, 50, 780, 40);
      A.text(c, '#2a4a8a', tr ? 'THE TROLLEY · NOW SERVING MISSION VALLEY' : 'GED CLASSES · FREE · CALL TODAY', 420, 77, 16, 'center');
      // seats
      for (let i = 0; i < 4; i++) {
        const x = 60 + i * 200, col = tr ? '#b84a3a' : '#3a5a7a';
        A.rect(c, col, x, 330, 150, 80); A.rect(c, col, x + 10, 300, 130, 40); A.rect(c, '#555', x + 70, 410, 10, 60);
      }
      A.rect(c, '#8a8a84', 0, 470, 960, 70);
      // pole + cord/door
      A.rect(c, '#bdbdb4', 600, 40, 8, 430);
      A.line(c, '#d8c060', 2, [30, 96, 810, 96]);
      A.rect(c, '#5a5a56', 830, 120, 100, 290); A.rect(c, 'rgba(200,215,225,0.6)', 842, 134, 76, 140);
      // passenger
      const st = { school: { top: '#4a5a6a', cap: '#2a3a6a', skin: '#c08a64' }, mall: { top: '#b85a7a', long: true, hair: '#3a2a1a', skin: '#e0b494' },
        home: { top: '#6a3a7a', cap: '#c84a8a', skin: '#a8724e' } }[r];
      A.person(c, 690, 470, { ...st, scale: 0.9, facing: -1 });
      A.sitting(c, 470, 330, 1, { beads: G.flag('beads') && !G.flag('beadsOut') });
    },
    light(c, G) { if (ride(G) === 'home') A.dusk(c, 0.7); },
  };

  // ---------- Mission Valley ----------
  const mallCheck = G => {
    if (G.flag('mallDone') || !G.flag('fitting') || !G.flag('amc') || !G.flag('treat')) return;
    G.set('mallDone');
    G.say([g => g.think('She knows where everything is here. She just doesn\'t know where to stand.', 6)]);
  };
  G.scenes.mall = {
    id: 'mall', name: 'Mission Valley', floorY: 470, minX: 70, maxX: 905, startX: 120, mood: 'mall',
    thoughts: [
      'Everything is exactly where she remembers it. Every single thing.',
      'Mall music. A song she\'ll hear in grocery stores for twenty years.',
    ],
    hotspots: [
      { id: 'platform', name: G => (G.flag('mallDone') ? 'Trolley (home)' : 'Trolley platform'), x: 20, y: 160, w: 160, h: 250, sfx: null,
        navigation: { label: 'Trolley home', enabled: G => G.flag('mallDone') },
        use: G => {
          if (!G.flag('mallDone')) return G.say(['MISSION VALLEY CENTER. The station is so new it still smells like wet concrete.',
            '"Opened last month." Everyone keeps saying that. She keeps hearing it.']);
          G.say(['Four quarters for the ride back. She counts them twice.', g => {
            g.spend('fare3', 100); g.state.ride = 'home'; g.goto('bus', 480);
          }]);
        } },
      { id: 'toys', name: 'Toy store window', x: 200, y: 230, w: 92, h: 140,
        use: G => G.say(['A Barbie Dream House in the window, pink all the way up.',
          'When she was six she asked for one Barbie. She got a long talk about how toys are just stuff and love is what matters.',
          'That weekend River came home with a bread machine from a yard sale. It\'s still in the box.',
          g => g.addClue('doll', 'Six. Asked for a Barbie. Got a talk about love. The bread machine is still in the box.')]) },
      { id: 'store', name: 'Clothing store', x: 300, y: 200, w: 180, h: 210, sfx: 'cloth',
        use: G => {
          if (G.flag('fitting')) return G.say(['The baby tee is back on the rack where it was. You can\'t even tell.']);
          G.say(['Music too loud, a wall of baby tees, the wide-leg jeans everybody has.',
            'In the fitting-room mirror the outfit looks right. She looks like somebody else wearing it.',
            'She checks the tag. $38. She does the math, then does it again, like it might come out different.',
            'She hangs it back up so neatly nobody could ever tell.',
            'The Christmas lights are already up. She remembers this mall with Jewel, a check in her pocket marked GAS.',
            'Sky bought a leather planner for business school. River came back to the car with KFC. "Treating the family," Sky said.',
            g => g.think('I didn\'t know what the check was for then.', 6, 'adult'),
            g => { g.set('fitting'); g.addClue('tag', '$38. Did the math twice.'); mallCheck(g); }]);
        } },
      { id: 'booth', name: 'Photo booth', x: 492, y: 250, w: 62, h: 160, sfx: 'cloth',
        use: G => G.say(['A photo booth. Four poses, two dollars.', 'She sits inside, pulls the curtain and doesn\'t put any money in.', 'It\'s quiet in here. She stays a minute.']) },
      { id: 'amc', name: 'AMC Mission Valley 20', x: 570, y: 60, w: 200, h: 150,
        use: G => G.say(['AMC Mission Valley 20, up above the parking. NOW SHOWING: Alien Resurrection. Flubber. Anastasia. The Jackal.',
          'COMING: SCREAM 2, DEC 12. TITANIC, DEC 19. TOMORROW NEVER DIES, DEC 19.',
          'She already knows how Titanic ends. Everybody does. Nobody does yet.',
          'She can smell popcorn from down here. That part\'s free.',
          g => { g.set('amc'); g.addClue('amc', 'Titanic: coming Dec 19. I already know how it ends.'); mallCheck(g); }]) },
      { id: 'girls', name: 'Girls with bags', x: 590, y: 280, w: 120, h: 190, sfx: null,
        use: G => G.say(['Three girls compare shopping bags, tissue paper, rope handles. One of them is from her English class.',
          'Sarah waves a little. The girl waves a little back, like she\'s trying to place her.']) },
      { id: 'food', name: 'Pretzels and arcade', x: 770, y: 220, w: 180, h: 190, sfx: null,
        use: G => {
          if (G.flag('treat')) return G.say(['The arcade goes bleep, bleep, bloop. Same as always.']);
          G.say(['A pretzel stand. Across the way, the arcade, bleeping into the walkway.', 'She can have one thing.', { choice: [
            { text: 'A soft pretzel.', then: g => { g.spend('treat', 150); g.set('treat', 'pretzel'); g.say(['Salt and warm butter. Gone in about a minute.', 'She licks the salt off her thumb.', h => mallCheck(h)]); } },
            { text: 'One arcade token.', then: g => { g.spend('treat', 25); g.set('treat', 'token'); g.say(['A fighting game, against a kid in a Chargers jacket. Forty seconds.', 'Worth it. Maybe.', h => mallCheck(h)]); } },
            { text: 'Nothing.', then: g => { g.set('treat', 'none'); g.say(['She stands by the pretzel stand and breathes in. That\'s free too.', h => mallCheck(h)]); } },
          ] }]);
        } },
    ],
    draw(c, G) {
      A.sky(c, false);
      A.poly(c, '#b8a88a', [0, 140, 200, 110, 400, 130, 620, 100, 960, 130, 960, 200, 0, 200]);
      A.palm(c, 560, 404, 260); A.palm(c, 920, 404, 230);
      A.rect(c, '#d8cab0', 0, 404, 960, 136);
      for (let x = 0; x < 960; x += 48) A.line(c, 'rgba(120,100,80,0.2)', 1, [x, 404, x - 30, 540]);
      // trolley platform
      A.rect(c, '#b0aca4', 0, 330, 196, 80); A.rect(c, '#c04a30', 0, 220, 150, 110); A.rect(c, '#e8e0d0', 6, 236, 136, 40);
      A.rect(c, '#888', 10, 160, 6, 170); A.rect(c, '#2a5a8a', 16, 160, 150, 30);
      A.text(c, '#fff', 'MISSION VALLEY CENTER', 91, 180, 10, 'center');
      // stores
      A.rect(c, '#e8d8c0', 196, 190, 760, 220); A.rect(c, '#c8a888', 196, 190, 760, 16);
      A.line(c, '#356448', 5, [204, 184, 950, 184]);
      for (let i = 0; i < 20; i++) {
        const x = 214 + i * 38, y = 184 + Math.sin(i * 1.4) * 5;
        A.line(c, '#356448', 2, [x, 184, x, y + 8]);
        A.circ(c, ['#c83a3a', '#f0d070', '#4a7ac0', '#e8e0d0'][i % 4], x, y + 13, 4);
      }
      A.rect(c, '#f0d0e0', 204, 232, 88, 130); A.poly(c, '#e870a8', [214, 360, 214, 290, 248, 262, 282, 290, 282, 360]);
      A.text(c, '#8a3a6a', 'TOYS', 248, 224, 13, 'center');
      A.rect(c, '#2a2a3a', 304, 214, 174, 30); A.text(c, '#f0e8f0', 'CLOTHING', 391, 235, 15, 'center');
      A.rect(c, '#c8d0d8', 310, 250, 160, 120);
      for (let i = 0; i < 6; i++) A.poly(c, ['#e8a0c0', '#a0c8e8', '#f0e8a0', '#c0e8b0'][i % 4], [322 + i * 24, 264, 338 + i * 24, 264, 340 + i * 24, 300, 320 + i * 24, 300]);
      A.rect(c, '#6a4a8a', 494, 250, 58, 160); A.rect(c, '#2a1a3a', 500, 290, 46, 100); A.text(c, '#f0e0a0', 'PHOTOS', 523, 274, 11, 'center');
      // AMC above
      A.rect(c, '#6a6a70', 560, 50, 220, 140); A.rect(c, '#1a1a22', 570, 60, 200, 110);
      A.text(c, '#e83a3a', 'AMC', 670, 88, 24, 'center'); A.text(c, '#f0e8d0', 'MISSION VALLEY 20', 670, 110, 13, 'center');
      A.text(c, '#f0d070', 'TITANIC DEC 19', 670, 140, 12, 'center');
      // food court / arcade
      A.rect(c, '#e0a040', 776, 230, 80, 140); A.text(c, '#5a2a1a', 'PRETZELS', 816, 250, 11, 'center');
      for (let i = 0; i < 3; i++) A.ell(c, '#b8743a', 796 + i * 22, 300, 9, 7);
      A.rect(c, '#1a1a2a', 862, 230, 90, 140); A.text(c, '#40e0f0', 'ARCADE', 907, 252, 13, 'center');
      for (let i = 0; i < 2; i++) A.rect(c, ['#e83a8a', '#3ae0a0'][(i + Math.floor(G.time * 2)) % 2], 876 + i * 40, 280, 26, 40);
      // girls
      [[610, '#e8a0c0', '#6a4a2a'], [650, '#a0c0e8', '#e0c080'], [690, '#e8e0d0', '#2a1a12']].forEach(([x, top, hair], i) => {
        A.person(c, x, 470, { top, hair, long: true, pants: '#4a5a7a', scale: 0.84, facing: i ? -1 : 1 });
        A.rect(c, ['#f0f0f0', '#e8b0c8', '#c8c8f0'][i], x + 14, 380, 22, 26);
      });
    },
  };
})();
