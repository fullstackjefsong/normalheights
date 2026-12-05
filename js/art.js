// Flat-polygon drawing helpers, post effects, Sarah and the other people.
(function () {
  const A = (window.A = {});

  A.FONT = 'Georgia,"Palatino Linotype","Times New Roman",serif';
  A.rect = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  A.poly = (c, col, p) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath(); c.fill();
  };
  A.circ = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  A.ell = (c, col, x, y, rx, ry) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  A.line = (c, col, w, pts) => {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.stroke();
  };
  A.text = (c, col, str, x, y, size, align = 'left', font = A.FONT) => {
    c.fillStyle = col; c.font = `${size}px ${font}`; c.textAlign = align; c.textBaseline = 'alphabetic';
    c.fillText(str, x, y);
  };
  A.vgrad = (c, y0, y1, stops) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    return g;
  };
  A.glow = (c, x, y, r, col) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  };

  // Film grain, vignette and a faded-photo cast.
  let grain = null, vignette = null;
  A.post = (c, W, H) => {
    if (!grain) {
      grain = document.createElement('canvas'); grain.width = grain.height = 160;
      const gc = grain.getContext('2d'), img = gc.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      gc.putImageData(img, 0, 0);
    }
    c.save(); c.globalAlpha = 0.06;
    c.translate(-Math.random() * 160, -Math.random() * 160);
    c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, W + 160, H + 160);
    c.restore();
    if (!vignette) {
      vignette = c.createRadialGradient(W / 2, H / 2, H * 0.38, W / 2, H / 2, H * 0.98);
      vignette.addColorStop(0, 'rgba(0,0,0,0)'); vignette.addColorStop(1, 'rgba(20,8,0,0.5)');
    }
    c.fillStyle = vignette; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(150,100,60,0.07)'; c.fillRect(0, 0, W, H);
  };
  // Evening: multiply the whole scene toward violet, then add light sources with A.glow.
  A.dusk = (c, k = 1) => {
    c.save(); c.globalCompositeOperation = 'multiply';
    c.fillStyle = `rgba(92,78,140,${0.55 * k})`; c.fillRect(0, 0, 960, 540);
    c.restore();
  };

  // ---------- people ----------
  const SKIN = '#e2b792', HAIR = '#4b2d1b';
  function head(c, look) {
    A.rect(c, SKIN, -4, -182, 10, 14);
    A.poly(c, SKIN, [-12, -206, 9, -208, 14, -196, 17, -189, 12, -185, 10, -177, -5, -174, -12, -184]);
    A.poly(c, HAIR, [-17, -210, -2, -217, 13, -211, 14, -201, 2, -203, -6, -196, -9, -186, -14, -178, -18, -190]);
    A.circ(c, '#2a1c12', 8, -195, 1.5);
    A.line(c, '#b98468', 1.2, [9, -181, 13, -182]);
    if (look.beads) {
      A.line(c, HAIR, 3, [-12, -196, -14, -160]);
      ['#c2463a', '#e0b13c', '#3f7f9a', '#e7e1cc'].forEach((col, i) => A.circ(c, col, -13.5, -180 + i * 6, 2.6));
    }
  }
  function hairBack(c) { A.poly(c, HAIR, [-18, -204, 4, -210, 6, -186, 0, -140, -14, -136, -22, -160]); }

  // Sarah: a homemade mustard sweater, wide thrift jeans, worn canvas sneakers, an army-surplus backpack.
  A.player = (c, x, y, facing, ph, walking, look = {}) => {
    c.save(); c.translate(x, y);
    A.ell(c, 'rgba(0,0,0,0.25)', 0, 0, 30, 6);
    c.scale(facing, 1);
    const sw = walking ? Math.sin(ph) : 0;
    const leg = (s, i, col) => {
      const lift = walking ? Math.max(0, Math.cos(ph + i * Math.PI)) * 9 : 0;
      const fx = s * 22, fy = -lift - 4, kx = s * 10 + 4, ky = -48 - lift * 0.5;
      A.line(c, col, 17, [0, -98, kx, ky, fx, fy]);
      A.poly(c, '#7d6b5c', [fx - 9, fy - 6, fx + 13, fy - 5, fx + 15, fy + 2, fx - 9, fy + 2]);
      A.rect(c, '#ddd6c6', fx - 9, fy + 1, 24, 3);
    };
    const arm = (s, col) => {
      A.line(c, col, 13, [1, -164, -s * 13 + 3, -128, -s * 17 + 6, -102]);
      A.circ(c, SKIN, -s * 17 + 6, -97, 5.5);
    };
    hairBack(c);
    leg(-sw, 1, '#4f6383');
    arm(-sw, '#93692b');
    A.poly(c, '#4e5839', [-30, -170, -14, -172, -12, -116, -31, -118]);
    leg(sw, 0, '#61789c');
    A.poly(c, '#b88a3c', [-20, -174, 15, -174, 24, -100, -24, -100]);
    for (let i = 0; i < 4; i++) A.line(c, 'rgba(120,80,30,0.45)', 1.5, [-21 + i * 2, -106 + i * 3, 23 - i * 2, -106 + i * 3]);
    A.line(c, '#3c4430', 4, [-14, -172, 8, -150]);
    head(c, look);
    arm(sw, '#b88a3c');
    c.restore();
  };

  // Seated Sarah, y is the seat height.
  A.sitting = (c, x, y, facing, look = {}) => {
    c.save(); c.translate(x, y); c.scale(facing, 1);
    c.save(); c.translate(0, 92); hairBack(c); c.restore();
    A.line(c, '#4f6383', 17, [-2, -6, 24, -4, 26, 60]);
    A.line(c, '#61789c', 17, [4, -10, 34, -8, 38, 60]);
    A.poly(c, '#7d6b5c', [28, 56, 50, 57, 52, 66, 28, 66]); A.rect(c, '#ddd6c6', 28, 65, 24, 3);
    A.poly(c, '#b88a3c', [-20, -82, 15, -82, 22, -6, -24, -6]);
    c.save(); c.translate(0, 92); head(c, look); c.restore();
    A.line(c, '#93692b', 13, [6, -72, 16, -36, 34, -22]);
    A.circ(c, SKIN, 37, -21, 5.5);
    if (look.burrito) { A.ell(c, '#c9ccd0', 40, -24, 17, 9); A.ell(c, '#eef0f2', 36, -27, 8, 3); }
    c.restore();
  };

  // Everyone else. style: skin, hair, top, pants, long, beard, skirt, cap, scale, facing, apron, bag.
  A.person = (c, x, y, st = {}) => {
    const skin = st.skin || '#d7ad8a', hair = st.hair || '#2f2622', top = st.top || '#6a7a86', pants = st.pants || '#3e4a5a';
    const sc = st.scale || 0.9;
    c.save(); c.translate(x, y); c.scale((st.facing || 1) * sc, sc);
    A.ell(c, 'rgba(0,0,0,0.22)', 0, 0, 28, 6);
    if (st.long) A.poly(c, hair, [-18, -204, 6, -210, 8, -186, 2, -146, -14, -142, -22, -168]);
    if (st.skirt) A.poly(c, st.skirt, [-20, -104, 18, -104, 30, -6, -32, -6]);
    else { A.poly(c, pants, [-19, -100, -2, -100, -5, -7, -21, -7]); A.poly(c, pants, [2, -100, 19, -100, 21, -7, 5, -7]); }
    A.rect(c, st.shoes || '#3b3430', -24, -9, 23, 9); A.rect(c, st.shoes || '#3b3430', 3, -9, 24, 9);
    A.poly(c, top, [-20, -170, 16, -170, 24, -98, -24, -98]);
    A.line(c, top, 13, [-16, -160, -28, -126, -25, -100]);
    A.line(c, top, 13, [16, -160, 27, -128, 24, -100]);
    A.circ(c, skin, -25, -96, 5.5); A.circ(c, skin, 24, -96, 5.5);
    if (st.apron) A.poly(c, st.apron, [-12, -150, 12, -150, 19, -86, -19, -86]);
    if (st.bag) { A.line(c, '#6b4a36', 3, [-14, -168, 14, -120]); A.rect(c, st.bag, 8, -126, 22, 20); }
    A.rect(c, skin, -4, -182, 10, 14);
    A.poly(c, skin, [-12, -206, 9, -208, 15, -192, 11, -177, -5, -174, -13, -186]);
    A.poly(c, hair, [-16, -206, -4, -215, 11, -210, 14, -199, -4, -200, -11, -186, -16, -188]);
    if (st.beard) A.poly(c, hair, [-6, -186, 12, -186, 10, -170, -4, -168, -10, -176]);
    if (st.cap) { A.poly(c, st.cap, [-17, -202, -10, -216, 10, -215, 16, -202]); A.rect(c, st.cap, 6, -205, 18, 5); }
    A.circ(c, '#2a1c12', 8, -194, 1.4);
    c.restore();
  };

  // ---------- places ----------
  A.sky = (c, dusk) => {
    c.fillStyle = dusk ? A.vgrad(c, 0, 420, ['#2c2d4e', '#9c5c78', '#f0a86c'])
      : A.vgrad(c, 0, 420, ['#9cb9cf', '#c9d6d8', '#f1e3c6']);
    c.fillRect(0, 0, 960, 540);
  };
  A.palm = (c, x, base, h, col = '#40593d', trunk = '#7d6853') => {
    c.strokeStyle = trunk; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + 14, base - h * 0.5, x + 6, base - h); c.stroke();
    const tx = x + 6, ty = base - h;
    c.strokeStyle = col; c.lineWidth = 5;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI + i * Math.PI / 8;
      c.beginPath(); c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a) * 30, ty + Math.sin(a) * 26 - 8, tx + Math.cos(a) * 54, ty + Math.sin(a) * 8 + 18);
      c.stroke();
    }
  };
  A.wires = (c, y = 70) => {
    c.strokeStyle = 'rgba(40,36,34,0.55)'; c.lineWidth = 1.3;
    for (let k = 0; k < 3; k++) {
      c.beginPath(); c.moveTo(0, y + k * 9); c.quadraticCurveTo(480, y + 38 + k * 9, 960, y + k * 9); c.stroke();
    }
  };
  A.street = (c) => {
    A.rect(c, '#c4b9a5', 0, 400, 960, 74);
    for (let x = 0; x < 960; x += 64) A.line(c, 'rgba(90,80,66,0.25)', 1, [x, 400, x - 20, 474]);
    A.rect(c, '#9a9184', 0, 472, 960, 6);
    A.rect(c, '#5e5b58', 0, 478, 960, 62);
    for (let x = 30; x < 960; x += 140) A.rect(c, '#b8a978', x, 512, 60, 4);
  };
  A.car = (c, x, y, col) => {
    A.poly(c, col, [x, y - 18, x + 18, y - 40, x + 92, y - 42, x + 118, y - 20, x + 150, y - 16, x + 150, y, x, y]);
    A.poly(c, 'rgba(200,220,230,0.6)', [x + 26, y - 22, x + 36, y - 36, x + 64, y - 37, x + 64, y - 22]);
    A.poly(c, 'rgba(200,220,230,0.6)', [x + 70, y - 22, x + 70, y - 37, x + 90, y - 37, x + 106, y - 22]);
    A.circ(c, '#222', x + 30, y, 13); A.circ(c, '#222', x + 118, y, 13);
    A.circ(c, '#888', x + 30, y, 5); A.circ(c, '#888', x + 118, y, 5);
  };
  A.bars = (c, x, y, w, h) => {
    for (let i = x + 6; i < x + w; i += 12) A.rect(c, 'rgba(30,30,32,0.85)', i, y, 3, h);
    A.rect(c, 'rgba(30,30,32,0.85)', x, y + h / 2, w, 3);
  };
  A.routeLabels = (c, left, right) => {
    A.rect(c, 'rgba(20,16,14,0.55)', 0, 512, 960, 28);
    if (left) A.text(c, '#efe2c8', '← ' + left, 16, 532, 15);
    if (right) A.text(c, '#efe2c8', right + ' →', 944, 532, 15, 'right');
  };
  // Interior shell: wall, baseboard, wood floor.
  A.room = (c, wall, floor = '#8a6a4c') => {
    A.rect(c, wall, 0, 0, 960, 410);
    A.rect(c, floor, 0, 410, 960, 130);
    for (let y = 422; y < 540; y += 18) A.line(c, 'rgba(50,30,15,0.25)', 1, [0, y, 960, y]);
    A.rect(c, 'rgba(60,40,25,0.5)', 0, 402, 960, 10);
  };
})();
