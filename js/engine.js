// Core loop: input, walking, dialogue and choices, thoughts, money, notebook, fades, save/load.
(function () {
  'use strict';
  const W = 960, H = 540, KEY = 'normalheights-save-v2';
  const cv = document.getElementById('game'), c = cv.getContext('2d');
  const newGameButton = document.getElementById('new-game-button');
  let resumeAvailable = false;
  const titleLogo = new Image();
  titleLogo.src = 'assets/songlabslogo.png';
  let dpr = 1;
  const resize = () => { dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; };
  resize(); window.addEventListener('resize', resize);

  const G = (window.G = {
    W, H, scenes: {}, mode: 'title', time: 0, state: null, endText: ['Normal Heights', 'Halloran Court, December 1997'],
    queue: [], notebook: false, notePage: 0, notePages: 1, toast: null, thought: null, mouse: { x: -1, y: -1 }, keys: {},
    fade: { a: 1, target: 1, cb: null }, cinematic: null, idle: 0,
    player: { x: 300, target: null, action: null, walking: false, phase: 0, facing: 1 },
  });
  const P = G.player;
  const scene = () => G.scenes[G.state.scene];

  G.flag = k => !!G.state.flags[k];
  G.val = k => G.state.flags[k];
  G.set = (k, v = true) => { G.state.flags[k] = v; G.save(); };
  G.has = id => G.state.clues.some(x => x.id === id);
  G.addClue = (id, text) => {
    if (G.has(id)) return;
    G.state.clues.push({ id, text });
    G.toast = { text: 'Notebook  [N]', t: 2.5 };
    AU.play('clue');
    G.save();
    const s = scene(); if (s.onClue) s.onClue(G, id);
  };

  // Money in cents. Every earning and spending is keyed, so it happens exactly once, also after a reload.
  G.money = () => Object.values(G.state.ledger).reduce((a, b) => a + b, 0);
  G.paid = id => id in G.state.ledger;
  const book = (id, cents) => {
    if (G.paid(id)) return false;
    G.state.ledger[id] = cents; AU.play('coins'); G.save(); return true;
  };
  G.earn = (id, cents) => book(id, cents);
  G.spend = (id, cents) => (G.money() >= cents ? book(id, -cents) : false);
  G.cash = cents => '$' + (cents / 100).toFixed(2);

  // Lines are strings, functions (run when reached) or { choice: [{ text, then }] } (always last in a list).
  G.say = (lines, done) => G.queue.push({ lines: lines.slice(), i: 0, shown: 0, len: 1e9, sel: 0, done });
  // Inner thoughts: a caption at the bottom that never blocks play.
  G.think = (text, dur, voice) => { G.thought = { text, voice, t: 0, dur: dur || Math.max(4, text.length / 14) }; };
  G.fadeTo = (target, cb) => { G.fade.target = target; G.fade.cb = cb || null; };
  G.goto = (id, x) => G.fadeTo(1, () => {
    if (!G.scenes[id]) throw new Error('Unknown scene: ' + id);
    G.state.scene = id; G.state.x = x; P.x = x; P.target = null; P.action = null; G.keys = {};
    G.cinematic = null; G.thought = null; G.idle = 0; G.save();
    enter();
    G.fadeTo(0);
  });
  const enter = () => {
    const s = scene();
    if (s.onEnter) s.onEnter(G);
    AU.setMood(typeof s.mood === 'function' ? s.mood(G) : s.mood || 'street');
  };
  G.end = () => {
    G.set('finished');
    G.fadeTo(1, () => { G.mode = 'end'; G.cinematic = null; G.endAt = G.time; AU.setMood('end'); G.fadeTo(0); });
  };

  G.save = () => { try { localStorage.setItem(KEY, JSON.stringify({ state: G.state })); } catch (e) {} };
  const loadSave = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };

  function start(reset) {
    const sv = reset ? null : loadSave();
    newGameButton.hidden = true;
    G.queue = []; G.notebook = false; G.notePage = 0; G.cinematic = null; G.keys = {}; G.mode = 'play'; G.thought = null;
    if (sv && sv.state && sv.state.flags.introDone) {
      G.state = sv.state; P.x = G.state.x || 300; P.facing = 1;
      if (G.flag('finished')) { G.mode = 'end'; G.endAt = G.time - 99; G.fade.a = 0; G.fadeTo(0); AU.setMood('end'); }
      else { enter(); G.fade.a = 1; G.fadeTo(0); }
    } else {
      G.state = { scene: 'room', x: 300, flags: {}, clues: [], ledger: {}, seen: {} };
      const s = G.scenes.room; P.x = s.startX; P.facing = 1;
      G.fade.a = 1; G.fade.target = 1; G.save();
      AU.setMood('house');
      s.intro(G);
    }
    P.target = null; P.action = null;
  }

  const current = () => { const d = G.queue[0]; return d && d.i < d.lines.length ? d.lines[d.i] : null; };
  const choice = () => { const l = current(); return l && typeof l === 'object' && l.choice ? l.choice : null; };
  const blocked = () => G.mode !== 'play' || G.queue.length || G.notebook || G.cinematic || G.fade.target === 1 || G.fade.a > 0.05;
  const visibleHotspots = () => scene().hotspots.filter(h => !h.visible || h.visible(G));
  const hit = (x, y) => visibleHotspots().find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  const walkXOf = h => Math.max(scene().minX, Math.min(scene().maxX, h.walkX != null ? h.walkX : h.x + h.w / 2));
  const nearest = () => {
    let best = null, bd = 70;
    for (const h of visibleHotspots()) { const d = Math.abs(walkXOf(h) - P.x); if (d < bd) { bd = d; best = h; } }
    return best;
  };
  const name = h => (typeof h.name === 'function' ? h.name(G) : h.name);
  function use(h) {
    const cx = h.x + h.w / 2;
    if (Math.abs(cx - P.x) > 4) P.facing = cx > P.x ? 1 : -1;
    const fx = typeof h.sfx === 'function' ? h.sfx(G) : h.sfx === undefined ? 'examine' : h.sfx;
    if (fx) AU.play(fx);
    G.thought = null; G.idle = 0;
    h.use(G);
  }
  G.use = use;
  function walkTo(x, action) { const s = scene(); P.target = Math.max(s.minX, Math.min(s.maxX, x)); P.action = action || null; }
  function nextLine(d) {
    d.i++; d.shown = 0; d.len = 1e9; d.sel = 0;
    if (d.i >= d.lines.length) { G.queue.shift(); if (d.done) d.done(); }
  }
  function advance() {
    const d = G.queue[0]; if (!d || choice()) return;
    if (d.shown < d.len) { d.shown = d.len; return; }
    nextLine(d);
  }
  function pick(k) {
    const opts = choice(), d = G.queue[0];
    if (!opts || k < 0 || k >= opts.length || d.shown < d.len) return;
    AU.play('choose');
    nextLine(d);
    if (opts[k].then) opts[k].then(G);
  }
  G.pick = pick;

  const UI = {
    music: { x: W - 300, y: 12, w: 92, h: 30 },
    sfx: { x: W - 200, y: 12, w: 84, h: 30 },
    note: { x: W - 108, y: 12, w: 96, h: 30 },
  };
  const inR = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const updateTitleControls = () => { newGameButton.hidden = G.mode !== 'title' || !resumeAvailable; };
  newGameButton.addEventListener('click', () => { AU.init(); start(true); });

  let choiceRows = [], navigationRows = [];
  const skipCinematic = () => { const s = scene(); if (s && s.skip) s.skip(G); };
  function click(x, y) {
    AU.init();
    if (inR(UI.music, x, y)) { AU.setMusic(!AU.music); return; }
    if (inR(UI.sfx, x, y)) { AU.setSfx(!AU.sfx); return; }
    if (G.mode === 'title') { start(false); return; }
    if (G.mode === 'end') return;
    if (G.cinematic) { skipCinematic(); return; }
    if (inR(UI.note, x, y)) { G.notebook = !G.notebook; return; }
    if (G.notebook) {
      if (G.notePages > 1 && y >= H - 100 && y < H - 75) G.notePage = Math.max(0, Math.min(G.notePages - 1, G.notePage + (x < W / 2 ? -1 : 1)));
      else G.notebook = false;
      return;
    }
    if (choice()) {
      const d = G.queue[0];
      if (d.shown < d.len) { d.shown = d.len; return; }
      const row = choiceRows.findIndex(r => y >= r.y0 && y < r.y1);
      if (row >= 0) pick(row);
      return;
    }
    if (G.queue.length) { advance(); return; }
    if (blocked()) return;
    const nav = navigationRows.find(r => inR(r, x, y));
    if (nav) {
      if (nav.hotspot) walkTo(walkXOf(nav.hotspot), () => use(nav.hotspot));
      else walkTo(nav.direction === 'left' ? scene().minX : scene().maxX, () => takeExit(nav.exit));
      return;
    }
    const h = hit(x, y);
    if (h) walkTo(walkXOf(h), () => use(h));
    else walkTo(x);
  }

  const toLocal = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  cv.addEventListener('pointermove', e => {
    G.mouse = toLocal(e);
    const d = G.queue[0], row = choiceRows.findIndex(r => G.mouse.y >= r.y0 && G.mouse.y < r.y1);
    if (choice() && row >= 0) d.sel = row;
  });
  cv.addEventListener('pointerdown', e => { const p = toLocal(e); G.mouse = p; click(p.x, p.y); });
  cv.addEventListener('pointerleave', () => { G.mouse = { x: -1, y: -1 }; });

  window.addEventListener('keydown', e => {
    if (e.target === newGameButton && (e.code === 'Enter' || e.code === 'Space')) return;
    const k = e.code;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(k) && e.preventDefault) e.preventDefault();
    if (e.repeat && !['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(k)) return;
    G.keys[k] = true;
    AU.init();
    if (k === 'KeyM') { AU.setMusic(!AU.music); return; }
    if (k === 'KeyS') { AU.setSfx(!AU.sfx); return; }
    if (G.mode === 'title') {
      if (k === 'KeyR') start(true);
      else if (k === 'Enter' || k === 'Space' || k === 'KeyE') start(false);
      return;
    }
    if (G.mode === 'end') { if (k === 'KeyR') start(true); return; }
    if (G.cinematic) { if (k === 'Space' || k === 'Enter' || k === 'KeyE') skipCinematic(); return; }
    if (k === 'KeyN') { G.notebook = !G.notebook; return; }
    if (k === 'Escape') { G.notebook = false; return; }
    if (G.notebook && (k === 'ArrowLeft' || k === 'ArrowRight')) {
      G.notePage = Math.max(0, Math.min(G.notePages - 1, G.notePage + (k === 'ArrowLeft' ? -1 : 1)));
      return;
    }
    const opts = !G.notebook && choice();
    if (opts) {
      const d = G.queue[0];
      if (/^Digit[1-9]$/.test(k)) pick(+k.slice(5) - 1);
      else if (k === 'ArrowUp' || k === 'KeyW') d.sel = (d.sel + opts.length - 1) % opts.length;
      else if (k === 'ArrowDown') d.sel = (d.sel + 1) % opts.length;
      else if (k === 'Space' || k === 'Enter' || k === 'KeyE') { if (d.shown < d.len) d.shown = d.len; else pick(d.sel); }
      return;
    }
    if (k === 'Space' || k === 'Enter' || k === 'KeyE') {
      if (G.notebook) G.notebook = false;
      else if (G.queue.length) advance();
      else if (!blocked()) { const h = nearest(); if (h) { P.target = null; use(h); } }
    }
  });
  window.addEventListener('keyup', e => { G.keys[e.code] = false; });
  window.addEventListener('blur', () => { G.keys = {}; });

  // ---------- update ----------
  function takeExit(exit) {
    if (!exit.enabled || exit.enabled(G)) G.goto(exit.to, exit.x);
    else {
      const why = typeof exit.why === 'function' ? exit.why(G) : exit.why;
      if (why && (!G.thought || G.thought.text !== why)) G.think(why, 3.5);
    }
  }
  let saveTimer = 0;
  function update(dt) {
    G.time += dt;
    const f = G.fade;
    if (f.a !== f.target) {
      f.a += Math.sign(f.target - f.a) * dt * 1.4;
      if (Math.abs(f.a - f.target) < dt * 1.4) f.a = f.target;
      if (f.a === f.target && f.cb) { const cb = f.cb; f.cb = null; cb(); }
    }
    if (G.toast && (G.toast.t -= dt) <= 0) G.toast = null;
    const d = G.queue[0];
    if (d) {
      while (d.i < d.lines.length && typeof d.lines[d.i] === 'function') { d.lines[d.i](G); d.i++; }
      if (d.i >= d.lines.length) { G.queue.shift(); if (d.done) d.done(); }
      else d.shown += dt * 60;
    }
    if (G.mode !== 'play') return;
    const s = scene();
    if (s.update) s.update(G, dt);
    if (G.thought && (G.thought.t += dt) > G.thought.dur) G.thought = null;
    const left = G.keys.ArrowLeft || G.keys.KeyA, right = G.keys.ArrowRight || G.keys.KeyD, speed = 135;
    const dir = blocked() ? 0 : (right ? 1 : 0) - (left ? 1 : 0);
    P.walking = false;
    if (dir) {
      P.target = null; P.action = null; P.facing = dir;
      P.x = Math.max(s.minX, Math.min(s.maxX, P.x + dir * speed * dt)); P.walking = true;
    } else if (P.target != null && !blocked()) {
      const dx = P.target - P.x;
      if (Math.abs(dx) <= speed * dt) {
        P.x = P.target; P.target = null;
        const a = P.action; P.action = null; if (a) a();
      } else { P.facing = Math.sign(dx); P.x += P.facing * speed * dt; P.walking = true; }
    }
    if (P.walking) P.phase += dt * 7.5;
    G.state.x = P.x;
    if (P.walking && !blocked() && s.exits) {
      const exit = P.x <= s.minX ? s.exits.left : P.x >= s.maxX ? s.exits.right : null;
      if (exit) takeExit(exit);
    }
    // Scene thoughts surface one at a time when Sarah lingers.
    G.idle = blocked() || G.thought ? 0 : G.idle + dt;
    if (G.idle > 7 && s.thoughts) {
      const k = s.thoughts.findIndex((t, i) => !G.state.seen[s.id + i] && (!t.when || t.when(G)));
      if (k >= 0) {
        const thought = s.thoughts[k];
        G.state.seen[s.id + k] = 1;
        G.think(thought.text || thought, undefined, thought.voice);
      }
      G.idle = 0;
    }
    if ((saveTimer += dt) > 3) { saveTimer = 0; G.save(); }
  }
  G.step = update;

  // ---------- render ----------
  const font = (size, style = '') => `${style} ${size}px ${A.FONT}`;
  function wrap(text, maxW) {
    const out = [];
    for (const para of text.split('\n')) {
      let cur = '';
      for (const t of para.split(/(\s+)/)) {
        const test = cur + t;
        if (c.measureText(test).width > maxW && cur.trim()) { out.push(cur.trimEnd()); cur = t.trimStart(); }
        else cur = test;
      }
      out.push(cur);
    }
    return out;
  }
  function panel(x, y, w, h, fill, stroke) {
    c.fillStyle = fill; c.fillRect(x, y, w, h);
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.strokeRect(x + 4, y + 4, w - 8, h - 8); }
  }
  function label(str, x, y, enabled = true) {
    c.font = font(16); const w = c.measureText(str).width + 18;
    x = Math.max(6, Math.min(W - w - 6, x - w / 2));
    panel(x, y - 22, w, 28, 'rgba(18,14,22,0.78)');
    A.text(c, enabled ? '#f4ead6' : '#a99d8c', str, x + 9, y - 3, 16);
    return { x, y: y - 22, w, h: 28 };
  }
  G.navigation = () => {
    const s = scene(), routes = [];
    for (const direction of ['left', 'right']) {
      const exit = s.exits && s.exits[direction];
      if (!exit) continue;
      const target = G.scenes[exit.to];
      const text = typeof target.name === 'function' ? target.name(G) : target.name;
      routes.push({ text: direction === 'left' ? '< ' + text : text + ' >',
        x: direction === 'left' ? 110 : W - 110, y: H - 14, exit, direction,
        enabled: !exit.enabled || exit.enabled(G) });
    }
    for (const h of visibleHotspots()) {
      if (!h.navigation) continue;
      const n = h.navigation;
      routes.push({ text: typeof n.label === 'function' ? n.label(G) : n.label,
        x: h.x + h.w / 2, y: Math.max(76, h.y - 12), hotspot: h,
        enabled: !n.enabled || n.enabled(G) });
    }
    return routes;
  };
  function drawNavigation() {
    navigationRows = [];
    if (G.cinematic || G.notebook) return;
    for (const route of G.navigation()) {
      navigationRows.push({ ...route, ...label(route.text + (route.enabled ? '' : ' (later)'), route.x, route.y, route.enabled) });
    }
  }
  function drawPrompts() {
    if (blocked()) { cv.style.cursor = 'default'; return; }
    const h = hit(G.mouse.x, G.mouse.y);
    const nav = navigationRows.some(r => inR(r, G.mouse.x, G.mouse.y));
    cv.style.cursor = h || nav ? 'pointer' : 'default';
    if (nav) return;
    if (h) { label(name(h), G.mouse.x, G.mouse.y - 14); return; }
    const n = nearest();
    if (n && P.target == null) {
      const text = '[E] ' + name(n);
      c.font = font(16);
      const w = c.measureText(text).width + 18;
      const x = Math.max(6, Math.min(W - w - 6, P.x - w / 2));
      let y = scene().floorY - 224;
      for (const r of navigationRows) {
        if (x < r.x + r.w && x + w > r.x && y - 22 < r.y + r.h && y + 6 > r.y) y = r.y - 12;
      }
      label(text, P.x, y);
    }
  }
  function toggleBtn(r, on, text) {
    panel(r.x, r.y, r.w, r.h, 'rgba(18,14,22,0.6)');
    A.text(c, on ? '#efe2c8' : '#7d7266', text, r.x + r.w / 2, r.y + 21, 14, 'center');
    if (!on) A.line(c, 'rgba(125,114,102,0.8)', 1.5, [r.x + 12, r.y + 15, r.x + r.w - 12, r.y + 15]);
  }
  function drawAudioUI() { toggleBtn(UI.music, AU.music, '♪ Music M'); toggleBtn(UI.sfx, AU.sfx, 'Sound S'); }
  function drawUI() {
    const nm = typeof scene().name === 'function' ? scene().name(G) : scene().name;
    if (nm) { A.text(c, 'rgba(0,0,0,0.55)', nm, 19, 33, 18); A.text(c, '#f4ead6', nm, 18, 32, 18); }
    drawAudioUI();
    toggleBtn(UI.note, true, 'Notes N  ' + G.state.clues.length);
  }
  function drawDialogue() {
    choiceRows = [];
    const d = G.queue[0], line = current();
    if (!d || line == null || typeof line === 'function') return;
    const opts = choice();
    const text = opts ? (line.text || '') : line;
    c.font = font(21);
    const lines = text ? wrap(text, W - 180) : [];
    const rowsH = opts ? opts.length * 32 + (lines.length ? 8 : 0) : 0;
    const bh = 40 + lines.length * 29 + rowsH, bx = 60, bw = W - 120, by = H - bh - 16;
    panel(bx, by, bw, bh, 'rgba(18,14,22,0.88)', 'rgba(220,180,140,0.45)');
    d.len = lines.reduce((n, l) => n + l.length, 0);
    let n = Math.floor(d.shown);
    lines.forEach((ln, k) => {
      A.text(c, '#f4ead6', ln.slice(0, Math.max(0, n)), bx + 30, by + 34 + k * 29, 21);
      n -= ln.length;
    });
    if (opts && d.shown >= d.len) {
      const y0 = by + 30 + lines.length * 29 + (lines.length ? 8 : 0);
      opts.forEach((o, k) => {
        const y = y0 + k * 32, on = k === d.sel;
        choiceRows.push({ y0: y - 6, y1: y + 26 });
        if (on) panel(bx + 20, y - 4, bw - 40, 28, 'rgba(220,180,140,0.16)');
        A.text(c, on ? '#ffd9a0' : '#cbbca4', `${k + 1}.  ${o.text}`, bx + 34, y + 16, 19);
      });
    } else if (!opts && d.shown >= d.len && Math.floor(G.time * 2.5) % 2) A.text(c, '#e0b880', '▼', bx + bw - 34, by + bh - 14, 14);
  }
  function drawThought() {
    const t = G.thought;
    if (!t || G.queue.length || G.notebook) return;
    c.font = font(19, t.voice === 'adult' ? '' : 'italic');
    const lines = wrap(t.text, W - 120);
    c.save();
    c.globalAlpha = Math.max(0, Math.min(1, t.t / 0.8, (t.dur - t.t) / 0.8));
    const top = H - 60 - (lines.length - 1) * 25;
    panel(30, top - 22, W - 60, 34 + (lines.length - 1) * 25, t.voice === 'adult' ? 'rgba(18,26,34,0.72)' : 'rgba(18,14,22,0.55)');
    lines.forEach((ln, i) => { c.fillStyle = t.voice === 'adult' ? '#cbdce2' : '#efe6d6'; c.textAlign = 'center'; c.fillText(ln, W / 2, top + i * 25); });
    c.restore();
  }
  function drawNotebook() {
    const x = 150, y = 46, w = W - 300, h = H - 92;
    panel(x, y, w, h, '#f1ead8', '#9a8a6a');
    c.strokeStyle = 'rgba(80,120,170,0.28)'; c.lineWidth = 1;
    for (let ly = y + 74; ly < y + h - 30; ly += 28) { c.beginPath(); c.moveTo(x + 24, ly); c.lineTo(x + w - 24, ly); c.stroke(); }
    A.line(c, 'rgba(200,80,80,0.45)', 1, [x + 56, y + 10, x + 56, y + h - 10]);
    A.text(c, '#3b2f4a', 'Notebook', x + w / 2, y + 44, 26, 'center');
    A.text(c, '#6a5a48', 'Pocket: ' + G.cash(G.money()), x + w - 30, y + 44, 15, 'right');
    c.font = font(17);
    const rows = [];
    for (const cl of G.state.clues) {
      for (const [i, ln] of wrap(cl.text, w - 110).entries()) rows.push({ text: ln, first: !i, col: cl.id === 'year' ? '#8a2a3a' : '#2f2a40' });
    }
    const pageSize = 11;
    G.notePages = Math.max(1, Math.ceil(rows.length / pageSize));
    G.notePage = Math.min(G.notePage, G.notePages - 1);
    rows.slice(G.notePage * pageSize, (G.notePage + 1) * pageSize).forEach((r, i) => {
      if (r.first) A.text(c, r.col, '–', x + 40, y + 96 + i * 28, 17);
      A.text(c, r.col, r.text, x + 68, y + 96 + i * 28, 17);
    });
    if (!rows.length) A.text(c, '#8a7a68', '(nothing yet)', x + w / 2, y + 120, 17, 'center');
    if (G.notePages > 1) A.text(c, '#6a5a48', `←   ${G.notePage + 1} / ${G.notePages}   →`, x + w / 2, y + h - 40, 15, 'center');
    A.text(c, '#6a5a48', 'N or click to close', x + w / 2, y + h - 16, 13, 'center');
  }
  function drawToast() {
    if (!G.toast) return;
    c.globalAlpha = Math.min(1, G.toast.t); label(G.toast.text, W / 2, 76); c.globalAlpha = 1;
  }
  function drawTitle() {
    c.fillStyle = A.vgrad(c, 0, H, ['#1d1b2e', '#3a2c3e', '#6a4a46']); c.fillRect(0, 0, W, H);
    A.palm(c, 150, 540, 300, '#141220', '#141220'); A.palm(c, 830, 540, 360, '#141220', '#141220');
    A.wires(c, 120);
    if (titleLogo.complete && titleLogo.naturalWidth) {
      c.save(); c.beginPath(); c.arc(W / 2, 104, 40, 0, Math.PI * 2); c.clip();
      c.drawImage(titleLogo, W / 2 - 40, 64, 80, 80); c.restore();
    }
    c.globalAlpha = 0.85 + Math.sin(G.time * 1.2) * 0.1;
    A.text(c, '#f3dcc0', 'Normal Heights', W / 2, 238, 64, 'center');
    c.globalAlpha = 1;
    A.text(c, '#c7a893', 'San Diego', W / 2, 280, 22, 'center');
    A.text(c, '#e8d3b8', resumeAvailable ? 'Click or press Enter to continue' : 'Click or press Enter to begin', W / 2, 370, 19, 'center');
    A.text(c, '#9c8478', 'Best with headphones', W / 2, 516, 13, 'center');
    A.post(c, W, H);
    drawAudioUI();
  }
  function drawEnd() {
    c.fillStyle = '#0e0c16'; c.fillRect(0, 0, W, H);
    const since = G.endAt == null ? 99 : G.time - G.endAt;
    G.endText.forEach((l, i) => {
      c.globalAlpha = Math.max(0, Math.min(1, (since - 1 - i * 2) / 2));
      A.text(c, i ? '#a8988a' : '#f0dcc2', l, W / 2, 230 + i * 50, i ? 21 : 44, 'center');
    });
    c.globalAlpha = Math.max(0, Math.min(1, (since - 8) / 2));
    A.text(c, '#6a5e56', 'R to begin again', W / 2, 500, 14, 'center');
    c.globalAlpha = 1;
    A.post(c, W, H);
    drawAudioUI();
  }
  function render() {
    navigationRows = [];
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    if (G.mode === 'title') drawTitle();
    else if (G.mode === 'end') drawEnd();
    else {
      const s = scene();
      c.save();
      const waking = G.cinematic && G.cinematic.stage === 'waking' ? G.cinematic : null;
      if (waking) c.filter = `blur(${waking.blur}px)`;
      // Optional camera: zoom z around (x, y), then shift the view down by dy to look up.
      const cam = s.camera && s.camera(G);
      c.save();
      if (cam) { c.translate(cam.x, cam.y); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y + (cam.dy || 0)); }
      s.draw(c, G);
      if (!s.hidePlayer || !s.hidePlayer(G)) A.player(c, P.x, s.floorY, P.facing, P.phase, P.walking, { beads: G.flag('beads') });
      if (s.front) s.front(c, G);
      if (s.light) s.light(c, G);
      c.restore();
      A.post(c, W, H);
      c.restore();
      if (s.over) s.over(c, G);
      if (waking) { c.fillStyle = `rgba(0,0,0,${waking.dark})`; c.fillRect(0, 0, W, H); }
      else if (!G.cinematic) { drawNavigation(); drawPrompts(); drawUI(); }
    }
    if (G.fade.a > 0) { c.fillStyle = `rgba(0,0,0,${G.fade.a})`; c.fillRect(0, 0, W, H); }
    if (G.mode === 'play') { drawThought(); drawDialogue(); if (G.notebook) drawNotebook(); drawToast(); }
  }

  let last = 0;
  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    update(dt); render();
    requestAnimationFrame(frame);
  }
  G.boot = () => {
    const sv = loadSave();
    resumeAvailable = !!(sv && sv.state && sv.state.flags.introDone);
    updateTitleControls();
    G.fade.a = 0; G.fade.target = 0;
    requestAnimationFrame(frame);
  };
})();
