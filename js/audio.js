// Procedural audio (Web Audio API): an original dusty boom-bap loop with moods, plus short SFX.
// No samples, breaks or melodies from real recordings.
(function () {
  const PREF = 'normalheights-audio';
  const AU = (window.AU = { music: true, sfx: true });
  try { const p = JSON.parse(localStorage.getItem(PREF)); if (p) { AU.music = p.music !== false; AU.sfx = p.sfx !== false; } } catch (e) {}
  const savePref = () => { try { localStorage.setItem(PREF, JSON.stringify({ music: AU.music, sfx: AU.sfx })); } catch (e) {} };

  const MUSIC_VOL = 0.34, SFX_VOL = 0.7, BPM = 84, BEAT = 60 / BPM, BAR = BEAT * 4, STEP = BEAT / 4;
  // cutoff: how "far away" the music sounds; drums: 0 none, 1 half-time, 2 full; vol: relative level.
  const MOODS = {
    house: { cutoff: 1100, drums: 0, vol: 0.8 },
    street: { cutoff: 3200, drums: 2, vol: 1 },
    ride: { cutoff: 2000, drums: 2, vol: 0.85 },
    school: { cutoff: 2600, drums: 2, vol: 0.9 },
    mall: { cutoff: 800, drums: 2, vol: 0.75 },
    dusk: { cutoff: 1900, drums: 1, vol: 0.9 },
    end: { cutoff: 1500, drums: 0, vol: 0.85 },
  };
  let mood = 'house';
  let ac, master, musicBus, tone_, sfxBus, rev, wobble, noiseBuf, crackleBuf;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const level = () => MUSIC_VOL * MOODS[mood].vol;

  function impulse(sec, decay) {
    const len = ac.sampleRate * sec, b = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }

  AU.init = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    rev = ac.createConvolver(); rev.buffer = impulse(2.4, 3);
    const revOut = ac.createGain(); revOut.gain.value = 0.3; rev.connect(revOut); revOut.connect(master);

    musicBus = ac.createGain(); musicBus.gain.value = AU.music ? level() : 0;
    tone_ = ac.createBiquadFilter(); tone_.type = 'lowpass'; tone_.frequency.value = MOODS[mood].cutoff; tone_.Q.value = 0.4;
    musicBus.connect(tone_); tone_.connect(master); tone_.connect(rev);
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.5;
    wobble = ac.createGain(); wobble.gain.value = 9; lfo.connect(wobble); lfo.start();

    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // Vinyl crackle: sparse clicks over a faint hiss, part of the music so it mutes with it.
    crackleBuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const cd = crackleBuf.getChannelData(0);
    for (let i = 0; i < cd.length; i++) cd[i] = (Math.random() * 2 - 1) * 0.04 + (Math.random() < 0.0006 ? (Math.random() * 2 - 1) * 0.9 : 0);
    const crackle = ac.createBufferSource(); crackle.buffer = crackleBuf; crackle.loop = true;
    const cf = ac.createBiquadFilter(); cf.type = 'bandpass'; cf.frequency.value = 2500; cf.Q.value = 0.6;
    const cg = ac.createGain(); cg.gain.value = 0.12;
    crackle.connect(cf); cf.connect(cg); cg.connect(master); crackle.start();
    AU.crackle = cg; cg.gain.value = AU.music ? 0.12 : 0;

    sfxBus = ac.createGain(); sfxBus.gain.value = AU.sfx ? SFX_VOL : 0; sfxBus.connect(master);
    const sRev = ac.createGain(); sRev.gain.value = 0.2; sfxBus.connect(sRev); sRev.connect(rev);

    nextStep = ac.currentTime + 0.3;
    setInterval(schedule, 60);
  };

  AU.setMusic = on => {
    AU.music = on; savePref();
    if (!ac) return;
    musicBus.gain.setTargetAtTime(on ? level() : 0, ac.currentTime, 0.4);
    AU.crackle.gain.setTargetAtTime(on ? 0.12 : 0, ac.currentTime, 0.4);
  };
  AU.setSfx = on => { AU.sfx = on; savePref(); if (sfxBus) sfxBus.gain.setTargetAtTime(on ? SFX_VOL : 0, ac.currentTime, 0.05); };
  AU.setMood = m => {
    if (!MOODS[m]) throw new Error('Unknown musical mood: ' + m);
    if (mood === m) return;
    mood = m;
    if (!ac) return;
    tone_.frequency.setTargetAtTime(MOODS[m].cutoff, ac.currentTime, 0.8);
    musicBus.gain.setTargetAtTime(AU.music ? level() : 0, ac.currentTime, 0.8);
  };

  // ---------- instruments ----------
  function env(g, t, a, peak, hold, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(0.0001, t + hold, rel);
  }
  // Soft Rhodes-like tine (two-operator FM) with tape wobble.
  function keys(t, m, dur, vel) {
    const f = mtof(m), car = ac.createOscillator(), mod = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
    car.frequency.value = f; mod.frequency.value = f;
    mg.gain.setValueAtTime(f * 0.9, t); mg.gain.exponentialRampToValueAtTime(f * 0.04, t + 0.8);
    mod.connect(mg); mg.connect(car.frequency);
    wobble.connect(car.detune); car.onended = () => wobble.disconnect(car.detune);
    env(g, t, 0.01, vel, dur * 0.6, dur * 0.5 + 0.2);
    car.connect(g); g.connect(musicBus);
    car.start(t); mod.start(t); car.stop(t + dur + 2.5); mod.stop(t + dur + 2.5);
  }
  function bass(t, m, dur) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
    o.frequency.value = mtof(m); o2.type = 'triangle'; o2.frequency.value = mtof(m);
    lp.type = 'lowpass'; lp.frequency.value = 400;
    env(g, t, 0.02, 0.22, dur * 0.7, 0.12);
    o.connect(g); o2.connect(lp); lp.connect(g); g.connect(musicBus);
    o.start(t); o2.start(t); o.stop(t + dur + 1); o2.stop(t + dur + 1);
  }
  function kick(t, v = 1) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    env(g, t, 0.003, 0.55 * v, 0.06, 0.1);
    o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.6);
  }
  function hit(t, dur, vol, type, f, q = 0.8) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    env(g, t, 0.002, vol, dur * 0.3, dur * 0.4);
    s.connect(fl); fl.connect(g); g.connect(musicBus); s.start(t, Math.random()); s.stop(t + dur + 0.5);
  }
  const snare = (t, v = 1) => {
    hit(t, 0.22, 0.26 * v, 'bandpass', 1700, 0.7);
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 190;
    env(g, t, 0.002, 0.1 * v, 0.03, 0.05); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.3);
  };
  const hat = (t, v) => hit(t, 0.05, v, 'highpass', 7000);

  // Four bars: Fmaj9, E7(b9), Am9, Gm9 (original voicings).
  const CHORDS = [
    { b: 41, n: [57, 60, 64, 67] },
    { b: 40, n: [56, 59, 62, 65] },
    { b: 45, n: [55, 60, 64, 71] },
    { b: 43, n: [53, 58, 62, 69] },
  ];
  // Sparse original top line: [bar, step, midi, steps]
  const MEL = [[0, 6, 76, 4], [0, 10, 74, 6], [1, 2, 71, 6], [2, 4, 72, 4], [2, 10, 76, 6], [3, 6, 74, 8]];
  const KICK = [0, 7, 10], SNARE = [4, 12];

  let nextStep = 0, step = 0;
  function schedule() {
    if (!ac || ac.state !== 'running') return;
    if (nextStep < ac.currentTime) nextStep = ac.currentTime + 0.1;
    while (nextStep < ac.currentTime + 0.4) {
      const s16 = step % 16, barN = Math.floor(step / 16), ch = CHORDS[barN % 4], loop = Math.floor(barN / 4);
      const swing = s16 % 2 ? STEP * 0.18 : 0, t = nextStep + swing, M = MOODS[mood];
      if (s16 === 0) {
        if (mood === 'end' && loop > 1) { /* let it thin out */ } else ch.n.forEach((m, i) => keys(t + i * 0.012, m, BAR * 0.55, 0.05));
        bass(t, ch.b, BEAT * 1.6);
      }
      if (s16 === 7 && mood !== 'end') ch.n.slice(1).forEach(m => keys(t, m + 12 * 0, BEAT * 1.2, 0.03));
      if (s16 === 10 && M.drums) bass(t, ch.b + (barN % 2 ? 7 : 0), BEAT * 0.9);
      if (loop % 2 === 1 && mood !== 'house') for (const [b, st, m, d] of MEL) if (b === barN % 4 && st === s16) keys(t, m, d * STEP, 0.04);
      if (M.drums === 2) {
        if (KICK.includes(s16) || (s16 === 11 && barN % 2)) kick(t, s16 ? 0.8 : 1);
        if (SNARE.includes(s16)) snare(t);
        if (s16 % 2 === 0) hat(t, mood === 'school' ? 0.07 : 0.05);
        else if (Math.random() < 0.25) hat(t, 0.02);
      } else if (M.drums === 1) {
        if (s16 === 0 || (s16 === 10 && barN % 2)) kick(t, 0.8);
        if (s16 === 8) snare(t, 0.8);
        if (s16 % 4 === 2) hat(t, 0.035);
      }
      nextStep += STEP; step++;
    }
  }

  // ---------- SFX ----------
  function tone(t, f, dur, { type = 'sine', vol = 0.1, to, a = 0.005 } = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(g, t, a, vol, dur * 0.3, dur * 0.35);
    o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + dur + 1);
  }
  function noise(t, dur, { vol = 0.1, type = 'bandpass', f = 1000, to, q = 1, a = 0.005 } = {}) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
    if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(g, t, a, vol, dur * 0.4, dur * 0.3);
    s.connect(fl); fl.connect(g); g.connect(sfxBus); s.start(t, Math.random()); s.stop(t + dur + 1);
  }
  const FX = {
    examine: t => { noise(t, 0.04, { vol: 0.1, f: 1800, q: 4 }); tone(t, 330, 0.1, { type: 'triangle', vol: 0.04 }); },
    talk: t => { tone(t, 260, 0.1, { type: 'triangle', vol: 0.025 }); tone(t + 0.07, 320, 0.12, { type: 'triangle', vol: 0.02 }); },
    choose: t => tone(t, 660, 0.08, { type: 'triangle', vol: 0.04 }),
    paper: t => { noise(t, 0.18, { vol: 0.07, f: 3200, to: 1800, q: 1.2, a: 0.03 }); noise(t + 0.16, 0.2, { vol: 0.05, f: 2600, to: 1400, q: 1.2, a: 0.03 }); },
    cloth: t => noise(t, 0.3, { vol: 0.1, type: 'lowpass', f: 700, a: 0.04 }),
    coins: t => [0, 0.06, 0.13, 0.17].forEach((d, i) => { tone(t + d, 2600 + i * 310, 0.18, { vol: 0.03 }); tone(t + d, 4100 - i * 200, 0.12, { vol: 0.015 }); }),
    door: t => { noise(t, 0.1, { vol: 0.22, type: 'lowpass', f: 500 }); tone(t, 95, 0.15, { vol: 0.1 }); noise(t + 0.25, 0.08, { vol: 0.15, type: 'lowpass', f: 400 }); },
    screen: t => { [0, 0.5].forEach(d => noise(t + d, 0.3, { vol: 0.08, f: 1200, q: 5, a: 0.05 })); noise(t + 0.9, 0.05, { vol: 0.2, type: 'lowpass', f: 600 }); },
    switch: t => { noise(t, 0.025, { vol: 0.18, f: 2000, q: 4 }); noise(t + 0.06, 0.02, { vol: 0.1, f: 1400, q: 4 }); },
    lock: t => [0, 0.09, 0.2].forEach(d => { noise(t + d, 0.03, { vol: 0.2, f: 2400, q: 5 }); }),
    chime: t => [88, 84, 91, 86].forEach((m, i) => tone(t + i * 0.22, mtof(m), 1.4, { vol: 0.02, type: 'triangle' })),
    phone: t => { tone(t, 350, 1.6, { vol: 0.03 }); tone(t, 440, 1.6, { vol: 0.03 }); },
    register: t => { noise(t, 0.05, { vol: 0.2, f: 1500, q: 3 }); tone(t + 0.1, 2100, 0.5, { vol: 0.05 }); noise(t + 0.25, 0.2, { vol: 0.12, type: 'lowpass', f: 900 }); },
    sizzle: t => noise(t, 1.6, { vol: 0.05, type: 'highpass', f: 4000, a: 0.1 }),
    bus: t => { tone(t, 55, 2.2, { type: 'sawtooth', vol: 0.03, a: 0.3 }); noise(t + 1.6, 0.9, { vol: 0.12, type: 'highpass', f: 2500, a: 0.02 }); },
    trolley: t => { tone(t, 1250, 0.6, { type: 'triangle', vol: 0.05 }); tone(t + 0.3, 1250, 0.6, { type: 'triangle', vol: 0.04 }); },
    bell: t => { tone(t, 900, 2.2, { type: 'square', vol: 0.012 }); for (let i = 0; i < 40; i++) noise(t + i * 0.05, 0.03, { vol: 0.05, f: 3000, q: 3 }); },
    clue: t => { tone(t, mtof(79), 0.8, { vol: 0.04 }); tone(t + 0.14, mtof(83), 1.1, { vol: 0.035 }); },
    reveal: t => { tone(t, mtof(41), 3, { vol: 0.1, a: 1.2 }); [76, 72, 79, 76].forEach((m, i) => tone(t + 1 + i * 0.4, mtof(m), 2.5, { vol: 0.025 })); },
  };
  AU.play = n => {
    if (!ac || !AU.sfx || !FX[n]) return;
    if (ac.state === 'suspended') ac.resume();
    FX[n](ac.currentTime + 0.01);
  };
})();
