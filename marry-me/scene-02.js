// marry-me scene, part 2 of 6. Loaded in order by index.html; parts share one global scope.
'use strict';

  function buildRose(cfg) {
    var rng = mulberry32(cfg.seed);
    var petals = [];
    for (var li = 0; li < LAYERS.length; li++) {
      var L = LAYERS[li];
      for (var j = 0; j < L.n; j++) {
        var dir = (li % 2 === 0 ? 1 : -1) * (rng() < 0.22 ? -1 : 1);
        petals.push({
          layer: L.layer,
          angle: cfg.baseRot + li * 0.27 + j * TAU / L.n + (rng() - 0.5) * 0.27,
          r0: L.r0 * (0.88 + rng() * 0.24),
          len: L.r1 * (0.91 + rng() * 0.12),
          w: L.w * (0.88 + rng() * 0.24),
          bend: L.bend * (0.80 + rng() * 0.42) * dir,
          spiral: (li % 2 === 0 ? 1 : -1) * (0.24 + rng() * 0.34),
          ruffle: 0.060 + rng() * 0.115,
          rf: 3.2 + rng() * 2.7,
          ph2: rng() * TAU,
          delay: L.delay + rng() * 0.035,
          shp: rng() * TAU,
          shs: 0.7 + rng() * 1.5,
          wob: rng() * TAU,
          Cx: new Float32Array(PN), Cy: new Float32Array(PN),
          Lx: new Float32Array(PN), Ly: new Float32Array(PN),
          Rx: new Float32Array(PN), Ry: new Float32Array(PN)
        });
      }
    }
    petals.sort(function (a, b) { return a.layer - b.layer; });

    var rims = [];
    for (var k = 0; k < 14; k++) {
      rims.push({
        front: k % 2 === 0,
        a: cfg.baseRot * 0.45 + k * TAU / 14 + (rng() - 0.5) * 0.30,
        span: 0.38 + rng() * 0.27,
        rIn: 0.695 + rng() * 0.13,
        rOut: 1.035 + rng() * 0.135,
        w: 0.040 + rng() * 0.033,
        delay: 0.015 + rng() * 0.15,
        spin: (rng() < 0.5 ? -1 : 1) * (0.22 + rng() * 0.24),
        ph: rng() * TAU,
        shp: rng() * TAU,
        shs: 0.8 + rng() * 1.2
      });
    }

    var tendrils = [];
    for (var d = 0; d < 8; d++) {
      tendrils.push({
        a: cfg.baseRot * 0.3 + d * TAU / 8 + (rng() - 0.5) * 0.36,
        curl: (d % 2 === 0 ? 1 : -1) * (0.55 + rng() * 0.6),
        rIn: 0.74 + rng() * 0.10,
        rOut: 1.055 + rng() * 0.125,
        delay: 0.03 + rng() * 0.14,
        spin: (rng() < 0.5 ? -1 : 1) * (0.15 + rng() * 0.25),
        ph: rng() * TAU,
        w: 0.95 + rng() * 0.75,
        colIdx: (rng() * 3) | 0,
        front: d % 2 === 0,
        shp: rng() * TAU,
        shs: 0.8 + rng() * 1.3
      });
    }

    var core = [];
    for (var q = 0; q < 26; q++) {
      core.push({
        a0: rng() * TAU,
        turns: 0.55 + rng() * 1.1,
        r0: 0.018 + rng() * 0.045,
        r1: 0.14 + rng() * 0.17,
        dir: rng() < 0.5 ? -1 : 1,
        ph: rng() * TAU,
        lw: 0.8 + rng() * 1.5,
        ci: (rng() * CORE_COLS.length) | 0,
        al: 0.34 + rng() * 0.42,
        sp: 0.7 + rng() * 1.4
      });
    }
    cfg.petals = petals;
    cfg.rims = rims;
    cfg.tendrils = tendrils;
    cfg.core = core;
    return cfg;
  }
  for (var ri = 0; ri < ROSES.length; ri++) buildRose(ROSES[ri]);

  function openAt(t, rose) {
    var up = smooth(rose.openStart, rose.openStart + rose.openDur, t);
    var down = smooth(rose.closeStart, rose.closeStart + rose.closeDur, t);
    return clamp(up * (1 - down), 0, 1);
  }
  function presenceAt(t, rose) {
    return smooth(rose.budStart, rose.budEnd, t) * (1 - smooth(14.50, 14.94, t));
  }
  function ringPresence(t) {
    return smooth(0.70, 2.25, t) * (1 - smooth(13.85, 14.55, t));
  }
  function ringRise(t) {
    return (1 - easeOut(smooth(0.70, 3.00, t))) * RING.rise + smooth(13.85, 14.55, t) * 46;
  }

  // ---------- stems and leaves (laid out to match the screen height) ----------
  var STEMS = [];
  var LEAVES = [];
  var STEM_COLS = [
    [66, 136, 98], [150, 48, 92], [222, 100, 134], [250, 170, 150],
    [255, 212, 202], [198, 70, 112], [86, 150, 110], [124, 36, 78], [232, 130, 152]
  ];
  var STEM_W = [4.2, 4.6, 3.9, 3.6, 5.4, 4.4, 3.9, 4.3, 3.6];

  function buildStems() {
    STEMS = [];
    LEAVES = [];
    var baseX = [476, 524, 458, 542];
    var widths = [14.5, 14.0, 12.5, 13.0];
    var delays = [0.00, 0.08, 0.16, 0.22];
    var dxs = [14, -14, 26, -26];
    for (var i = 0; i < ROSES.length; i++) {
      var r = ROSES[i];
      var p0x = baseX[i], p0y = M.H + 50;
      var p3x = r.cx + dxs[i];
      var p3y = r.cy + r.R * 0.42;
      var dy = p0y - p3y;
      var dx = p3x - p0x;
      var st = {
        p: [[p0x, p0y],
            [p0x + dx * 0.06, p0y - dy * 0.36],
            [p3x - dx * 0.26, p3y + dy * 0.24],
            [p3x, p3y]],
        width: widths[i], delay: delays[i], wav: 1.8
      };
      STEMS.push(st);
      var side = r.fx < 0.5 ? -1 : 1;
      var b1 = cubic2(st.p, 0.60);
      var b2 = cubic2(st.p, 0.78);
      var b3 = cubic2(st.p, 0.70);
      LEAVES.push({ b: b1, t: [b1[0] + side * (118 + i * 6), b1[1] - 74 + (i % 2) * 20], w: 34, delay: r.budStart + 0.34, dark: 0 });
      LEAVES.push({ b: b2, t: [b2[0] + side * (98 - (i % 2) * 12), b2[1] - 46], w: 27, delay: r.budStart + 0.46, dark: 0.12 });
      LEAVES.push({ b: b3, t: [b3[0] - side * 86, b3[1] - 52], w: 22, delay: r.budStart + 0.52, dark: 0.22 });
    }
  }

  // ---------- background: soft haze + faint smoke ----------
  var SMOKE = [];
  var WISPS = [];
  function buildAtmosphere() {
    SMOKE = [];
    var defs = [
      [0.30, 0.10, 150, 0.050, '150,138,184'],
      [0.66, 0.16, 130, 0.040, '168,132,168'],
      [0.50, 0.05, 140, 0.042, '132,142,186'],
      [0.20, 0.30, 140, 0.040, '170,96,140'],
      [0.82, 0.35, 150, 0.036, '132,142,186'],
      [0.50, 0.50, 215, 0.030, '150,138,184'],
      [0.12, 0.58, 140, 0.034, '168,112,150'],
      [0.88, 0.62, 150, 0.030, '150,138,184'],
      [0.35, 0.78, 170, 0.026, '160,100,140'],
      [0.70, 0.86, 170, 0.026, '132,142,186'],
      [0.50, 0.96, 190, 0.024, '150,110,150']
    ];
    var rng = mulberry32(4411);
    for (var i = 0; i < defs.length; i++) {
      SMOKE.push({
        x: defs[i][0] * VW, y: defs[i][1] * M.H, r: defs[i][2], a: defs[i][3],
        ph: rng() * TAU, sp: 0.16 + rng() * 0.18, dx: 10 + rng() * 16, dy: 6 + rng() * 9,
        col: defs[i][4]
      });
    }
    WISPS = [];
    var rng2 = mulberry32(8823);
    for (var w = 0; w < 7; w++) {
      var x0 = RING.x - 170 + rng2() * 340, y0 = RING.y + 60 + rng2() * 180;
      WISPS.push({
        p: [[x0, y0], [x0 - 34 + rng2() * 70, y0 - 100 - rng2() * 60],
            [x0 - 45 + rng2() * 100, y0 - 200 - rng2() * 70], [x0 - 30 + rng2() * 95, y0 - 290 - rng2() * 90]],
        w: 16 + rng2() * 20, a: 0.016 + rng2() * 0.014, ph: rng2() * TAU, sp: 0.14 + rng2() * 0.12
      });
    }
  }

  function drawBackdrop(t) {
    var c = ctx;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < SMOKE.length; i++) {
      var s = SMOKE[i];
      var x = s.x + Math.sin(t * s.sp + s.ph) * s.dx + Math.sin(t * 0.19 + s.ph * 2.1) * s.dx * 0.4;
      var y = s.y + Math.cos(t * s.sp * 0.8 + s.ph) * s.dy;
      var g = c.createRadialGradient(x, y, 0, x, y, s.r);
      g.addColorStop(0, 'rgba(' + s.col + ',' + s.a.toFixed(3) + ')');
      g.addColorStop(0.55, 'rgba(' + s.col + ',' + (s.a * 0.5).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(' + s.col + ',0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, s.r, 0, TAU); c.fill();
    }
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (var w = 0; w < WISPS.length; w++) {
      var q = WISPS[w];
      var swx = Math.sin(t * q.sp + q.ph) * 14;
      var swy = Math.cos(t * q.sp * 0.7 + q.ph) * 8;
      c.beginPath();
      for (var k = 0; k <= 16; k++) {
        var u = k / 16;
        var px = cubic1(q.p[0][0], q.p[1][0], q.p[2][0], q.p[3][0], u) + swx * u + Math.sin(u * 7 + q.ph) * 7;
        var py = cubic1(q.p[0][1], q.p[1][1], q.p[2][1], q.p[3][1], u) + swy * u;
        if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.strokeStyle = 'rgba(160,160,208,' + (q.a * 0.62).toFixed(3) + ')';
      c.lineWidth = q.w * 1.55;
      c.stroke();
      c.strokeStyle = 'rgba(196,192,228,' + (q.a * 0.40).toFixed(3) + ')';
      c.lineWidth = q.w * 0.55;
      c.stroke();
    }
    c.restore();
  }

  function drawHalos(t) {
    var c = ctx;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < ROSES.length; i++) {
      var r = ROSES[i];
      var o = openAt(t, r), pres = presenceAt(t, r);
      var a = pres * (0.15 + 0.85 * o);
      if (a <= 0.004) continue;
      var cx = r.cx + Math.sin(t * 0.5 + r.seed) * 3;
      var cy = r.cy + Math.cos(t * 0.43 + r.seed) * 2;
      var R = r.R * 1.88;
      var g = c.createRadialGradient(cx, cy, r.R * 0.05, cx, cy, R);
      g.addColorStop(0, 'rgba(174,34,90,' + (0.64 * a).toFixed(3) + ')');
      g.addColorStop(0.32, 'rgba(120,22,68,' + (0.46 * a).toFixed(3) + ')');
      g.addColorStop(0.65, 'rgba(66,12,42,' + (0.22 * a).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
      g = c.createRadialGradient(cx, cy, 0, cx, cy, r.R * 0.64);
      g.addColorStop(0, 'rgba(255,136,154,' + (0.12 * a).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,80,120,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(cx, cy, r.R * 0.64, 0, TAU); c.fill();
    }
    // soft halo behind the ring
    var rp = ringPresence(t);
    if (rp > 0.004) {
      var rise = ringRise(t);
      var bob = Math.sin(t * 0.85 + 0.4) * 5.5;
      var rx = RING.x + Math.sin(t * 0.43 + 1.3) * 2.2;
      var ry = RING.y - 40 + bob + rise;
      var pulse = 0.84 + 0.16 * Math.sin(t * 1.1 + 0.5);
      var ha = rp * pulse;
      var HR = 500;
      var hg = c.createRadialGradient(rx, ry, 30, rx, ry, HR);
      hg.addColorStop(0, 'rgba(255,236,224,' + (0.22 * ha).toFixed(3) + ')');
      hg.addColorStop(0.28, 'rgba(214,222,255,' + (0.15 * ha).toFixed(3) + ')');
      hg.addColorStop(0.6, 'rgba(150,120,170,' + (0.07 * ha).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = hg;
      c.beginPath(); c.arc(rx, ry, HR, 0, TAU); c.fill();
      // brighter halo around the gem
      var gx = rx, gy = RING.y - RING.RB + 8 + bob + rise;
      hg = c.createRadialGradient(gx, gy, 0, gx, gy, RING.RG * 2.3);
      hg.addColorStop(0, 'rgba(226,240,255,' + (0.30 * ha).toFixed(3) + ')');
      hg.addColorStop(0.5, 'rgba(180,210,255,' + (0.10 * ha).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(140,170,240,0)');
      c.fillStyle = hg;
      c.beginPath(); c.arc(gx, gy, RING.RG * 2.3, 0, TAU); c.fill();
    }
    c.restore();
  }
