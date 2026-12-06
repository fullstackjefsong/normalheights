const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const KEY = 'normalheights-save-v2';
const FILES = ['art', 'engine', 'scenes/house', 'scenes/neighborhood', 'scenes/transit', 'scenes/school'];
const SRC = FILES.map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'));
const MOODS = ['house', 'street', 'ride', 'school', 'mall', 'dusk', 'end'];

function boot(storage = new Map()) {
  const el = () => ({ hidden: false, events: {}, addEventListener(n, fn) { this.events[n] = fn; } });
  const canvas = { ...el(), getContext: () => ({}) };
  const button = el(), events = {};
  const ctx = vm.createContext({
    console, Image: class {}, requestAnimationFrame() {},
    addEventListener: (n, fn) => { events[n] = fn; },
    document: { getElementById: id => ({ game: canvas, 'new-game-button': button })[id] },
    localStorage: { getItem: k => storage.get(k) || null, setItem: (k, v) => storage.set(k, v) },
    AU: { music: true, sfx: true, init() {}, play() {}, setMusic() {}, setSfx() {},
      setMood(m) { if (!MOODS.includes(m)) throw new Error('bad mood ' + m); } },
  });
  ctx.window = ctx;
  SRC.forEach(s => vm.runInContext(s, ctx));
  const G = ctx.G;
  G.boot();
  const press = code => events.keydown({ code, target: canvas, preventDefault() {} });
  return { G, press, storage, button };
}

// Advances time and answers dialogue until nothing is pending. `picks` are regexes matched against choice text, in order.
function settle(run, picks = []) {
  const { G, press } = run;
  for (let n = 0; n < 4000; n++) {
    G.step(0.05);
    const d = G.queue[0];
    if (d && d.i < d.lines.length) {
      const line = d.lines[d.i];
      if (line && line.choice) {
        const want = picks.shift();
        const k = want ? line.choice.findIndex(o => want.test(o.text)) : 0;
        assert.ok(k >= 0, `no choice matching ${want} in ${line.choice.map(o => o.text)}`);
        press('Space'); press('Digit' + (k + 1));
      } else if (typeof line === 'string') press('Space');
      continue;
    }
    if (!G.queue.length && G.fade.a === 0 && G.fade.target === 0 && !G.cinematic) break;
  }
  assert.equal(picks.length, 0, 'unused picks');
}
function use(run, id, picks) {
  const h = run.G.scenes[run.G.state.scene].hotspots.find(x => x.id === id && (!x.visible || x.visible(run.G)));
  assert.ok(h, `hotspot ${id} in ${run.G.state.scene}`);
  run.G.player.x = Math.max(0, h.x + h.w / 2);
  run.G.use(h);
  settle(run, picks);
}
function walk(run, dir) {
  const { G } = run, from = G.state.scene;
  G.keys[dir === 'right' ? 'ArrowRight' : 'ArrowLeft'] = true;
  for (let n = 0; n < 400 && G.state.scene === from; n++) G.step(0.05);
  G.keys = {};
  settle(run);
  return G.state.scene !== from;
}
function start() {
  const run = boot();
  run.press('Enter');
  settle(run);
  return run;
}

// Worst-case spending: Lunchables paid now, all three fares, a pretzel.
function playToBurrito(run, opts = {}) {
  const { G } = run;
  ['calendar', 'schedule', 'tapes'].forEach(id => use(run, id));
  assert.equal(G.flag('year'), false);
  assert.ok(walk(run, 'right')); assert.equal(G.state.scene, 'bathroom');
  assert.ok(walk(run, 'right')); assert.equal(G.state.scene, 'living');
  assert.equal(walk(run, 'right'), false, 'the door waits for the year and the jar');
  use(run, 'paper');
  assert.equal(G.flag('year'), true);
  use(run, 'river', [/Okay/]);
  use(run, 'jar'); use(run, 'jar');
  assert.equal(G.money(), 435);
  assert.ok(walk(run, 'right')); assert.equal(G.state.scene, 'court');
  assert.equal(G.money(), 935);
  use(run, 'kwans', [/Lunchables/, /Pay now/]);
  assert.equal(G.money(), 735);
  assert.ok(walk(run, 'right')); assert.equal(G.state.scene, 'adams');
  use(run, 'busstop', [/weird/]);
  use(run, 'busstop');
  assert.equal(G.state.scene, 'bus');
  if (opts.reloadOnBus) {
    const again = boot(run.storage); again.press('Enter'); settle(again);
    assert.equal(again.G.state.scene, 'bus'); assert.equal(again.G.money(), 635);
    run = again;
  }
  run.G.step(3); settle(run);
  use(run, 'door');
  const g = run.G;
  assert.equal(g.state.scene, 'hallway');
  assert.equal(walk(run, 'right'), false, 'lunch waits for English');
  use(run, 'locker'); use(run, 'jen', [/my mom's/]);
  use(run, 'office', [/neatly/, /Hand it in/]);
  use(run, 'door'); assert.equal(g.state.scene, 'classroom');
  use(run, 'journal', [/ocean/]); use(run, 'teacher');
  assert.equal(g.state.scene, 'hallway'); assert.equal(g.flag('classDone'), true);
  assert.ok(walk(run, 'right')); assert.equal(g.state.scene, 'lunch');
  use(run, 'busstop'); assert.equal(g.state.scene, 'lunch', 'not before lunch');
  use(run, 'planters', [/Lunchables/]);
  use(run, 'busstop'); assert.equal(g.state.scene, 'bus');
  use(run, 'door'); assert.equal(g.state.scene, 'mall');
  use(run, 'platform'); assert.equal(g.state.scene, 'mall', 'mall first');
  use(run, 'store'); use(run, 'amc'); use(run, 'food', [/pretzel/]);
  assert.equal(g.flag('mallDone'), true);
  use(run, 'platform'); use(run, 'door');
  assert.equal(g.state.scene, 'adams'); assert.equal(g.flag('evening'), true);
  assert.equal(g.money(), 285);
  use(run, 'payphone');
  assert.equal(g.flag('jewelCall'), true);
  assert.equal(g.money(), 285, 'the collect call does not use Sarah\'s bus-and-lunch money');
  return run;
}

test('a full day, worst-case spending, leaves exactly the price of the burrito', () => {
  const run = playToBurrito(start());
  const { G } = run;
  use(run, 'voodoo'); assert.equal(G.state.scene, 'voodoo');
  use(run, 'marie', [/atheists/]); assert.equal(G.val('charm'), 'refused');
  assert.equal(G.money(), 285, 'the charm is free');
  assert.ok(walk(run, 'right')); assert.equal(G.state.scene, 'adams');
  assert.equal(G.flag('jewelCall'), true);
  use(run, 'rolbertos', [/Keep walking/, /Go in/]); assert.equal(G.state.scene, 'rolbertos');
  use(run, 'counter', [/Bean and cheese/, /Actually, a California/, /To go/]);
  assert.equal(G.money(), 0);
  G.step(7); settle(run);
  assert.equal(G.flag('ready'), true);
  use(run, 'window'); assert.equal(G.flag('burrito'), true);
  assert.ok(walk(run, 'left')); assert.equal(G.state.scene, 'adams');
  assert.ok(walk(run, 'left')); assert.equal(G.state.scene, 'court');
  assert.equal(walk(run, 'left'), false, 'home waits at dusk');
  use(run, 'curb');
  assert.equal(G.cinematic, null, 'the ending waits until she tells River about Jewel');
  use(run, 'river', [/Weird/]);
  assert.equal(G.flag('jewelTalk'), true);
  G.use(G.scenes.court.hotspots.find(h => h.id === 'curb'));
  const cin = G.cinematic;
  assert.equal(cin.stage, 'ending');
  assert.ok(cin.lines.includes('Nobody ever called her in. \"We trust you,\" they said. She waited anyway.'));
  assert.ok(cin.lines.some(l => l.startsWith('"We\'re atheists," she\'d said')));
  assert.ok(cin.lines.includes('Jewel always answered.'));
  assert.ok(cin.lines.at(-1) === 'Come inside.');
  assert.ok(cin.events.some(e => e.voice === 'adult' && e.text === 'Come inside.'));
  assert.ok(cin.blackout > 0 && cin.walk > cin.porch);
  assert.ok(G.scenes.court.camera(G).z >= 1, 'the ending is framed by a camera');
  run.press('Space');
  assert.equal(cin.t, 4, 'Space skips to the first line');
  run.press('Space');
  assert.equal(cin.t, 8.8, 'and on to the next one');
  for (let n = 0; n < 3200 && G.mode !== 'end'; n++) G.step(0.05);
  assert.equal(G.mode, 'end');
  assert.equal(G.flag('finished'), true);
});

test('reloading mid-day does not charge twice or pay twice', () => {
  const run = playToBurrito(start(), { reloadOnBus: true });
  assert.equal(run.G.money(), 285);
  assert.equal(run.G.spend('fare1', 100), false, 'a booked fare is never charged again');
  assert.equal(run.G.earn('jar', 435), false);
});

test('title: resume continues a saved day; R starts over', () => {
  const run = start();
  use(run, 'calendar');
  const saved = run.storage.get(KEY);
  const again = boot(new Map([[KEY, saved]]));
  assert.equal(again.button.hidden, false);
  again.press('Enter'); settle(again);
  assert.equal(again.G.has('calendar'), true);
  const fresh = boot(new Map([[KEY, saved]]));
  fresh.press('KeyR'); settle(fresh);
  assert.equal(fresh.G.has('calendar'), false);
  assert.equal(fresh.G.state.scene, 'room');
  const none = boot();
  assert.equal(none.button.hidden, true);
});

test('waking blinks from darkness to blur, back to darkness, then focus before dialogue', () => {
  const run = boot(), { G } = run;
  run.press('Enter');
  const advance = seconds => { for (let t = 0; t < seconds; t += 0.05) G.step(0.05); };
  assert.equal(G.cinematic.stage, 'waking');
  assert.equal(G.cinematic.dark, 1);
  assert.equal(G.queue.length, 0);
  run.press('ArrowRight'); run.press('Space');
  advance(2.7);
  assert.equal(G.cinematic.dark, 0);
  assert.ok(G.cinematic.blur > 0);
  assert.equal(G.player.x, G.scenes.room.startX, 'walking is blocked during waking');
  advance(2);
  assert.equal(G.cinematic.dark, 1);
  assert.equal(G.cinematic.blur, 0, 'focus changes while her eyes are closed');
  advance(1.5);
  assert.ok(G.cinematic.dark > 0 && G.cinematic.dark < 1);
  assert.equal(G.cinematic.blur, 0);
  advance(0.5);
  assert.equal(G.cinematic, null);
  const lines = G.queue[0].lines.filter(line => typeof line === 'string').join(' ');
  assert.match(lines, /pillow.*mattress/);
  assert.doesNotMatch(lines, /in a hammock/);
  settle(run);
  const resumed = boot(run.storage);
  resumed.press('Enter');
  assert.equal(resumed.G.cinematic, null, 'resume does not replay waking');
});

test('every scene labels its routes and travel labels reflect gates and ride destinations', () => {
  const { G } = start();
  for (const id of Object.keys(G.scenes)) {
    G.state.scene = id;
    assert.ok(G.navigation().length > 0, `navigation labels in ${id}`);
  }
  G.state.scene = 'living';
  const frontDoor = () => G.navigation().find(route => route.exit && route.exit.to === 'court');
  assert.equal(frontDoor().enabled, false);
  G.set('year'); G.earn('jar', 435);
  assert.equal(frontDoor().enabled, true);
  G.state.scene = 'bus';
  for (const [ride, label] of [['school', 'Mission Bay High'], ['mall', 'Mission Valley'], ['home', 'Adams Avenue']]) {
    G.state.ride = ride;
    assert.equal(G.navigation()[0].text, label);
  }
  G.state.scene = 'adams';
  const phone = () => G.navigation().find(route => route.hotspot && route.hotspot.id === 'payphone');
  assert.equal(phone().enabled, false);
  G.set('evening');
  assert.equal(phone().enabled, true);
});

test('the family PC records Sarah\'s scholarship without changing her spending money', () => {
  const run = start();
  run.G.state.scene = 'living';
  const h = run.G.scenes.living.hotspots.find(h => h.id === 'computer');
  run.G.use(h);
  const lines = run.G.queue[0].lines.filter(line => typeof line === 'string').join(' ');
  assert.match(lines, /scholarship.*Sarah's name/);
  assert.match(lines, /River's song lists.*Sky's essays.*Her school report/);
  settle(run);
  assert.equal(run.G.has('computer'), true);
  assert.equal(run.G.money(), 0);
});

test('Jewel\'s answering-machine message is optional evidence, not a blocking quest item', () => {
  const run = start();
  run.G.state.scene = 'living';
  const h = run.G.scenes.living.hotspots.find(h => h.id === 'answering');
  run.G.use(h);
  const lines = run.G.queue[0].lines.filter(line => typeof line === 'string').join(' ');
  assert.match(lines, /family of free thinkers/);
  assert.match(lines, /Grandma Jewel/);
  settle(run);
  assert.equal(run.G.flag('answering'), true);
  assert.equal(run.G.money(), 0);
});

test('the bill-collector memory is available from the childhood phone', () => {
  const run = start();
  const phone = run.G.scenes.room.hotspots.find(h => h.id === 'phone');
  run.G.use(phone);
  const lines = run.G.queue[0].lines.filter(line => typeof line === 'string').join(' ');
  assert.match(lines, /bill collector/);
  assert.match(lines, /River was on the couch/);
  settle(run);
  assert.equal(run.G.flag('collector'), true);
});

test('the date revelation includes adult Sarah\'s distinct reflection', () => {
  const run = start();
  ['calendar', 'schedule', 'tapes'].forEach(id => use(run, id));
  assert.ok(walk(run, 'right')); assert.ok(walk(run, 'right'));
  use(run, 'paper');
  assert.equal(run.G.flag('year'), true);
  assert.equal(run.G.thought.voice, 'adult');
  assert.match(run.G.thought.text, /not been fourteen/);
});
