// Mission Bay High (fictionalized): hallway, Room 114, the lunch area.
(function () {
  G.scenes.hallway = {
    id: 'hallway', name: 'Mission Bay High', floorY: 470, minX: 70, maxX: 905, startX: 120, mood: 'school',
    exits: {
      right: { to: 'lunch', x: 110, enabled: G => G.flag('classDone'), why: 'English first. Second period. Room 114.' },
    },
    thoughts: [
      'Everyone walks like they were told where to go. Maybe they were. Maybe she missed that day.',
      { text: 'Her locker. Her hands knew. Like the rest of her is the only part that got lost.', when: G => G.flag('locker') },
      { text: 'I am older now than my mother was that morning.', voice: 'adult', when: G => G.flag('arrived') },
    ],
    onEnter(G) {
      if (!G.flag('arrived')) {
        G.set('arrived');
        G.think('Mission Bay High. She\'s been here a hundred times. She has never been here.', 6);
      }
    },
    hotspots: [
      { id: 'locker', name: 'Locker 1127', x: 150, y: 220, w: 70, h: 190, sfx: 'lock',
        use: G => {
          if (G.flag('locker')) return G.say(['Locker 1127. A Fugees sticker inside the door, half peeled. A sweatshirt she forgot she owned.']);
          G.say(['Locker 1127. She knows that much.', 'The combination is gone. Not hard to remember. Just gone.',
            'She stands there while the hall fills up around her. Then her hand turns the dial on its own. Right, left, right.',
            'Click.', g => { g.set('locker'); g.addClue('locker', 'Locker 1127. My hands remembered before I did.'); }]);
        } },
      { id: 'jen', name: 'Girl by the lockers', x: 250, y: 250, w: 80, h: 210, sfx: 'talk',
        use: G => {
          if (G.flag('sweater')) return G.say(['Jen is laughing with someone else now. Sarah has a sentence ready, finally. Nobody to say it to.']);
          G.say(['A girl with butterfly clips and a choker. Jen. They had P.E. together. Or will. Or did.', '"Hey. Where\'d you get your sweater?"', { choice: [
            { text: '"Contempo."', then: g => { g.set('sweater', 'contempo'); g.say(['"Oh. Cute." Jen\'s already looking past her.', 'The sweater itches a little more than it did.', ...christmas(g)]); } },
            { text: '"It was my mom\'s."', then: g => { g.set('sweater', 'mom'); g.say(['"Oh. Vintage. Cool." Jen nods like that\'s a whole answer.', 'It was in a garbage bag by the door, for Goodwill. Then it wasn\'t. Then Jen\'s gone.', ...christmas(g)]); } },
          ] }]);
        } },
      { id: 'formal', name: 'Poster', x: 360, y: 180, w: 90, h: 110,
        use: G => G.say(['WINTER FORMAL. A NIGHT UNDER THE STARS. Glitter glue, already coming off.',
          'A ticket, a dress, a ride. She does the math in about a second and stops.']) },
      { id: 'office', name: 'Attendance office', x: 480, y: 190, w: 160, h: 220, sfx: 'paper',
        use: G => {
          if (G.flag('office')) return G.say(['The secretary is on the phone. She waves at Sarah like Sarah is someone she\'s seen before.']);
          G.say(['The attendance office. A secretary with reading glasses on a beaded chain.', '"Name?" Sarah says it. A checkmark.',
            'Marked present. She doesn\'t feel it.',
            'In her binder: the aquarium slip. "Sky, MBA (in progress)" where a parent\'s name should go.', { choice: [
              { text: 'Hand it in like that.', then: g => { g.set('slip', 'peace'); slipDone(g, ['The secretary looks at it a long second. "Okay, hon." It goes on the pile.']); } },
              { text: 'Sign it again, neatly.', then: g => { g.set('slip', 'forged'); slipDone(g, ['She borrows a pen and writes Sky\'s full name underneath in careful, normal handwriting. No title. It looks like anyone\'s mom.', 'It goes on the pile.']); } },
              { text: 'Keep it in the binder.', then: g => { g.set('slip', 'kept'); slipDone(g, ['She closes the binder. There\'s still time. There\'s always still time.']); } },
            ] }]);
        } },
      { id: 'door', name: 'Room 114', x: 720, y: 200, w: 90, h: 210, sfx: 'door',
        navigation: { label: 'Room 114', enabled: G => !G.flag('classDone') },
        use: G => {
          if (G.flag('classDone')) return G.say(['Room 114 is empty now. Somebody else\'s class is coming.']);
          G.goto('classroom', 480);
        } },
    ],
    draw(c, G) {
      A.rect(c, '#d8d0b8', 0, 0, 960, 404);
      A.rect(c, '#2a6a8a', 0, 150, 960, 12);
      A.rect(c, '#b8b0a0', 0, 404, 960, 136);
      for (let x = 0; x < 960; x += 60) A.line(c, 'rgba(90,80,70,0.25)', 1, [x, 404, x, 540]);
      for (let i = 0; i < 4; i++) A.rect(c, 'rgba(255,255,240,0.6)', 60 + i * 240, 20, 140, 16);
      // lockers
      for (let i = 0; i < 9; i++) {
        if (i > 3 && i < 8) continue;
        const x = 20 + i * 70 + (i >= 8 ? 220 : 0);
        A.rect(c, '#3a7a9a', x, 200, 66, 210); A.rect(c, '#2a5a7a', x, 200, 66, 4);
        for (let v = 0; v < 4; v++) A.rect(c, '#2a5a7a', x + 18, 216 + v * 6, 30, 2);
        A.circ(c, '#c0c0c0', x + 54, 300, 4);
      }
      A.text(c, '#e0e8f0', '1127', 185, 260, 11, 'center');
      // poster
      A.rect(c, '#1a1a4a', 362, 182, 86, 106);
      for (let i = 0; i < 12; i++) A.circ(c, '#f0e8a0', 370 + (i * 37) % 76, 192 + (i * 23) % 60, 1.6);
      A.text(c, '#f0d0f0', 'WINTER', 405, 262, 13, 'center'); A.text(c, '#f0d0f0', 'FORMAL', 405, 278, 13, 'center');
      // office
      A.rect(c, '#8a6a4a', 480, 190, 160, 220); A.rect(c, '#c8d8e0', 494, 214, 132, 90);
      A.text(c, '#f0e8d0', 'ATTENDANCE', 560, 204, 12, 'center');
      c.save(); c.beginPath(); c.rect(494, 214, 132, 90); c.clip();
      A.person(c, 560, 410, { top: '#a85a6a', hair: '#9a9a9a', scale: 0.7, long: true });
      c.restore();
      A.rect(c, '#6a4a2a', 490, 300, 140, 14);
      // door 114
      A.rect(c, '#7a5a3a', 720, 200, 90, 210); A.rect(c, '#c8d8e0', 740, 220, 30, 50);
      A.text(c, '#2a2a2a', '114', 765, 194, 14, 'center'); A.circ(c, '#d8c060', 796, 316, 4);
      // jen
      A.person(c, 290, 460, { top: '#a8d0e8', hair: '#4a2a1a', long: true, pants: '#3a4a6a', facing: -1, scale: 0.9 });
      // passersby
      A.person(c, 860, 460, { top: '#4a4a4a', hair: '#1a1a1a', pants: '#2a2a3a', cap: '#8a1a1a', scale: 0.88 });
    },
  };
  const christmas = G => ['"What are you getting for Christmas?" Jen asks.',
    'Sarah hears River: "We don\'t do Christmas. It\'s a consumer holiday."',
    '"We don\'t do Christmas," she says. "It\'s just buying things."',
    'Jen nods. Her butterfly clips catch the fluorescent light.'];
  const slipDone = (G, lines) => {
    G.set('office');
    G.say(lines.concat(['Behind it, folded small: the free-lunch form. Every line in her handwriting. Sky signed the bottom without reading it.', 'There\'s a boy right behind her in line.', { choice: [
      { text: 'Hand it in.', then: g => { g.set('lunchForm', 'in'); g.say(['She slides it across face down. The secretary takes it without looking up. "Thank you, hon."', 'That\'s all. It took two seconds.']); } },
      { text: 'Not today.', then: g => { g.set('lunchForm', 'kept'); g.say(['She folds it smaller and puts it back.']); } },
    ] }]));
  };

  G.scenes.classroom = {
    id: 'classroom', name: 'Room 114', floorY: 470, minX: 480, maxX: 480, startX: 480, mood: 'school',
    hidePlayer: () => true,
    onEnter(G) {
      if (G.flag('classDone')) return;
      G.say(['English 1. Ms. Alvarez. Room 114.', 'Sarah takes the empty desk by the window. Somebody\'s initials are carved in it, and a heart, and a band she doesn\'t know.',
        'On the board: JOURNAL. "Describe a place where you belong." 15 MIN.']);
    },
    hotspots: [
      { id: 'journal', name: G => (G.flag('wrote') ? 'Journal' : 'Write'), x: 380, y: 360, w: 200, h: 90, sfx: 'paper',
        use: G => {
          if (G.flag('wrote')) return G.say([G.val('wrote') === 'ocean' ? 'The ocean, in her handwriting. It looks smaller on paper.' : 'The page is still blank. It doesn\'t look empty. It looks careful.']);
          G.say(['Describe a place where you belong.', 'The pencil sits there. Around her, everybody is already writing.', { choice: [
            { text: 'Write about the ocean.', then: g => { g.set('wrote', 'ocean'); g.say(['The ocean, early, before anyone\'s there. Cold sand. Nobody looking at you.', 'Sky and River used to leave her on the sand all afternoon while they played music with their friends up by the wall. She doesn\'t write that part.']); } },
            { text: 'Write nothing.', then: g => { g.set('wrote', 'nothing'); g.say(['She writes the date. Then she writes nothing, very neatly, for fifteen minutes.']); } },
          ] }]);
        } },
      { id: 'teacher', name: 'Ms. Alvarez', x: 90, y: 200, w: 130, h: 220, sfx: 'talk',
        navigation: { label: 'Hallway after the bell', enabled: G => G.flag('wrote') },
        use: G => {
          if (!G.flag('wrote')) return G.say(['Ms. Alvarez smiles at her over a San Diego Zoo mug. "Take your time."']);
          if (G.flag('classDone')) return G.say(['Ms. Alvarez is erasing the board.']);
          G.say(['The bell. Everybody passes their journals forward. Ms. Alvarez reads a few right there.',
            G.val('wrote') === 'ocean'
              ? 'On Sarah\'s, in green ink: "Beautiful! Your parents must be so cool. :)"'
              : 'On Sarah\'s blank page, in green ink: "See me if you want to talk! :)"',
            'She means it. Sarah can tell. It\'s just the wrong thing, in the nicest way.',
            g => { g.set('classDone'); g.addClue('journal', 'Describe a place where you belong. The note was kind.'); AU.play('bell'); g.goto('hallway', 760); }]);
        } },
      { id: 'window', name: 'Window', x: 640, y: 90, w: 280, h: 170,
        use: G => G.say(['Out the window, the marine layer is burning off. A seagull on the gym roof, looking around like it\'s lost too.']) },
    ],
    draw(c, G) {
      A.rect(c, '#e0d8c0', 0, 0, 960, 540);
      A.rect(c, '#2a4a3a', 60, 60, 520, 170); A.rect(c, '#8a6a4a', 54, 226, 532, 8);
      A.text(c, '#e8e8e0', 'JOURNAL', 320, 110, 24, 'center');
      A.text(c, '#e8e8e0', '"Describe a place where you belong."', 320, 160, 20, 'center');
      A.text(c, '#e8e8e0', '15 MIN', 320, 200, 16, 'center');
      // window
      A.rect(c, '#8a8070', 640, 90, 280, 170);
      c.save(); c.beginPath(); c.rect(650, 100, 260, 150); c.clip(); A.sky(c, false);
      A.rect(c, '#a8a090', 650, 200, 260, 50); A.palm(c, 860, 250, 150); c.restore();
      A.line(c, '#8a8070', 6, [780, 100, 780, 250]);
      // teacher
      A.rect(c, '#7a5a3a', 70, 330, 180, 20);
      A.person(c, 150, 420, { top: '#5a7a6a', hair: '#2a1a12', long: true, skin: '#c8946a', skirt: '#4a3a3a', scale: 0.9 });
      A.rect(c, '#f0f0e8', 210, 312, 16, 18); A.text(c, '#2a6a3a', 'Z', 218, 326, 10, 'center');
      // desks (view from behind)
      const desk = (x, y) => { A.rect(c, '#a8825a', x, y, 120, 12); A.rect(c, '#8a6a48', x + 6, y + 12, 108, 34); A.rect(c, '#555', x + 10, y + 46, 6, 20); A.rect(c, '#555', x + 104, y + 46, 6, 20); };
      for (let i = 0; i < 4; i++) {
        if (i < 3) A.person(c, 340 + i * 170, 380, { top: ['#e8a0a0', '#4a4a6a', '#a0c8a0'][i], hair: ['#d8b060', '#1a1a1a', '#5a3a1a'][i], long: i !== 1, scale: 0.62, facing: -1 });
        desk(280 + i * 170, 300);
      }
      for (let i = 0; i < 4; i++) desk(240 + i * 170, 370);
      // Sarah's desk, foreground
      A.rect(c, '#b8925a', 360, 420, 240, 24); A.rect(c, '#555', 380, 444, 10, 96); A.rect(c, '#555', 570, 444, 10, 96);
      A.rect(c, '#f4f0e0', 420, 398, 120, 26);
      if (G.val('wrote') === 'ocean') for (let i = 0; i < 3; i++) A.line(c, '#3a3a6a', 1, [428, 404 + i * 6, 520 - i * 14, 404 + i * 6]);
      A.sitting(c, 480, 470, 1, { beads: G.flag('beads') && !G.flag('beadsOut') });
    },
  };

  G.scenes.lunch = {
    id: 'lunch', name: 'Lunch area', floorY: 470, minX: 70, maxX: 905, startX: 110, mood: 'school',
    exits: { left: { to: 'hallway', x: 880 } },
    thoughts: [
      'Everyone knows exactly where to stand. Like there was a map, and it got handed out in sixth grade.',
      { text: 'Ready or not. She almost laughs. Nobody asked.', when: G => G.flag('walkman') },
    ],
    hotspots: [
      { id: 'groups', name: 'Tables', x: 140, y: 280, w: 220, h: 180, sfx: null,
        use: G => G.say(['Skaters on the steps. The drama kids on the grass, loud on purpose. A table of girls in matching jackets.',
          'Everybody knows where to stand. She stands near the trash can, which at least is a reason.']) },
      { id: 'walkman', name: 'Walkman', x: 400, y: 300, w: 90, h: 160, sfx: null,
        use: G => G.say(['A boy with his headphones around his neck. The Fugees, leaking out tiny: "Ready or not…"',
          'He sees her listening and turns it up a little. Not for her. Just up.', g => g.set('walkman')]) },
      { id: 'planters', name: G => (G.flag('lunchDone') ? 'Planters' : 'Girls at the planters'), x: 520, y: 260, w: 220, h: 200, sfx: 'talk',
        use: G => {
          if (G.flag('lunchDone')) return G.say(['The girls are talking about a party. She laughs where they laugh, a half-second late.']);
          const opts = [
            { text: '"I ate already."', then: g => eat(g, 'none', ['"I ate already," she says. Nobody asked.',
              'Next to her, a girl unwraps a sandwich cut into triangles, crusts off. There\'s a note on the napkin in her mom\'s handwriting.',
              'The girl crumples it without reading it.']) },
          ];
          if (G.val('lunchForm') === 'in') opts.unshift({ text: 'A tray from the lunch line.', then: g => eat(g, 'tray', ['Rectangle pizza, corn, a carton of milk. The lady at the register just nods her through.',
            'She sits with the tray on her knees. Hot food. She hadn\'t noticed how hungry she was.']) });
          if (G.val('snack') === 'lunchables') opts.unshift({ text: 'The Lunchables.', then: g => eat(g, 'lunchables', ['Crackers, ham, cheese, stacked the right way. Store-bought, in its little tray.',
            'It tastes like being nine and wanting this so badly. It tastes like plastic, a little.', 'She eats every cracker.', 'One of the girls says, "My mom never lets me get those." She says it like a complaint.']) });
          G.say(['Three girls on the planter edge. One of them scoots over without stopping her story. There\'s room.',
            'Sarah sits. Somebody\'s talking about Leonardo DiCaprio. She nods.', { choice: opts }]);
        } },
      { id: 'tray', name: 'Lunch line', x: 770, y: 230, w: 130, h: 190, sfx: null,
        use: G => G.say([G.val('lunchForm') === 'in'
          ? 'The lunch line. Rectangle pizza and corn. Nobody in line looks at anyone\'s card. She checks anyway.'
          : 'The lunch line, rectangle pizza and corn. The free-lunch form is still in her binder. Folded small.']) },
      { id: 'busstop', name: G => (G.flag('lunchDone') ? 'Bus stop (after school)' : 'Bus stop'), x: 880, y: 200, w: 80, h: 230, sfx: null, walkX: 905,
        navigation: { label: 'Ride to Mission Valley', enabled: G => G.flag('lunchDone') },
        use: G => {
          if (!G.flag('lunchDone')) return G.say(['The bus stop out front. Not yet. Lunch is only forty minutes, it just feels longer.']);
          G.say(['Sixth period, then seventh, a blur. The bell.', 'She doesn\'t want to go home yet. The trolley goes to the mall now. Everyone keeps saying it like it\'s news, because it is.',
            'Four quarters. She counts them twice.', g => { g.spend('fare2', 100); g.state.ride = 'mall'; g.goto('bus', 480); }]);
        } },
    ],
    draw(c, G) {
      A.sky(c, false);
      A.rect(c, '#c8b898', 0, 140, 960, 120); for (let x = 0; x < 960; x += 120) A.rect(c, '#a89878', x, 140, 4, 120);
      A.rect(c, '#2a6a8a', 0, 140, 960, 10);
      A.palm(c, 60, 260, 200); A.palm(c, 760, 260, 230);
      A.rect(c, '#9a9a94', 0, 260, 960, 280);
      for (let x = 0; x < 960; x += 80) A.line(c, 'rgba(60,60,60,0.15)', 1, [x, 260, x, 540]);
      // tables
      for (let i = 0; i < 2; i++) { A.rect(c, '#5a7a5a', 150 + i * 110, 380, 90, 14); A.rect(c, '#4a6a4a', 190 + i * 110, 394, 10, 50); }
      A.person(c, 170, 440, { top: '#2a2a2a', hair: '#e0c080', cap: '#3a3a3a', scale: 0.78 });
      A.person(c, 300, 440, { top: '#a83a3a', hair: '#2a1a12', long: true, scale: 0.78, facing: -1 });
      // walkman boy
      A.person(c, 445, 455, { top: '#e8e0c8', hair: '#1a1a1a', skin: '#8a5a3a', scale: 0.82 });
      A.rect(c, '#2a2a2a', 434, 360, 22, 4);
      // planters
      A.rect(c, '#b8a888', 520, 400, 230, 50); A.rect(c, '#4a6a3a', 528, 380, 214, 24);
      [[560, '#e8c0d0', '#6a4a2a'], [620, '#a8c8e0', '#d8b060'], [680, '#d8d8d0', '#1a1a1a']].forEach(([x, top, hair], i) =>
        A.person(c, x, 440, { top, hair, long: true, scale: 0.74, facing: i === 2 ? -1 : 1 }));
      // lunch line + bus stop
      A.rect(c, '#c8b898', 770, 230, 110, 170); A.rect(c, '#3a3a3a', 784, 260, 82, 70); A.text(c, '#f0e8d0', 'LUNCH', 825, 252, 12, 'center');
      A.rect(c, '#3a6aa8', 900, 200, 50, 26); A.rect(c, '#888', 922, 226, 5, 210); A.text(c, '#fff', 'BUS', 925, 219, 12, 'center');
    },
  };
  const eat = (G, what, lines) => { G.set('lunch', what); G.set('lunchDone'); G.say(lines.concat([g => g.addClue('lunch', 'The girls made room. I ate, or didn\'t. Nobody noticed. I did.')])); };
})();
