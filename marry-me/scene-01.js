// marry-me scene, part 1 of 6. Loaded in order by index.html; parts share one global scope.
'use strict';

  var TAU = Math.PI * 2;
  var LOOP = 15;
  var VW = 1000;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) {
    var t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mixc(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function scaleCol(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }
  function rgba(c, a) {
    return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a.toFixed(3) + ')';
  }
  function rgba3(r, g, b, a) { return 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(3) + ')'; }
  function cubic1(p0, p1, p2, p3, u) {
    var v = 1 - u, v2 = v * v, u2 = u * u;
    return v2 * v * p0 + 3 * v2 * u * p1 + 3 * v * u2 * p2 + u2 * u * p3;
  }
  function cubic2(p, u) {
    return [cubic1(p[0][0], p[1][0], p[2][0], p[3][0], u),
            cubic1(p[0][1], p[1][1], p[2][1], p[3][1], u)];
  }
  function quad1(a, b, c, t) {
    var v = 1 - t;
    return v * v * a + 2 * v * t * b + t * t * c;
  }

  // ---------- palette (same glow-rose colors) ----------
  var C_DEEP = [68, 10, 42];
  var C_CRIMSON = [130, 24, 72];
  var C_PINK = [208, 56, 108];
  var C_HOT = [232, 84, 128];
  var C_PALE = [250, 186, 202];
  var C_PEACH = [245, 150, 122];
  var C_CREAM = [252, 214, 180];
  var C_SHADE = [44, 8, 30];
  var CORE_COLS = [
    [255, 222, 184], [255, 192, 148], [255, 158, 122],
    [255, 210, 170], [250, 136, 150], [255, 178, 138]
  ];

  // ---------- DOM / view metrics ----------
  var reel = document.getElementById('reel');
  var cv = document.getElementById('scene');
  var ctx = cv.getContext('2d', { alpha: false });
  var proposalEl = document.getElementById('proposal');

  // Art space: x in [0, 1000], y in [0, M.H], where M.H keeps the phone aspect.
  var M = { w: 390, h: 844, H: 2164, dpr: 1, s: 0.39 };
  var qual = 1;

  // ---------- ring geometry (logical art units) ----------
  var RING = { x: 500, y: 1080, RB: 178, RI: 140, RG: 114, RT: 63, rise: 96 };

  var GEM_G = [], GEM_T = [], KITES = [], STARS = [], GTRIS = [];
  (function () {
    var j, k, a;
    for (j = 0; j < 16; j++) {
      a = j * TAU / 16 + TAU / 32;
      GEM_G.push([Math.cos(a) * RING.RG, Math.sin(a) * RING.RG]);
    }
    for (k = 0; k < 8; k++) {
      a = k * TAU / 8 + TAU / 32;
      GEM_T.push([Math.cos(a) * RING.RT, Math.sin(a) * RING.RT]);
    }
    for (k = 0; k < 8; k++) {
      STARS.push([GEM_T[k], GEM_T[(k + 1) % 8], GEM_G[(2 * k + 1) % 16]]);
      KITES.push([GEM_T[k], GEM_G[(2 * k + 15) % 16], GEM_G[2 * k], GEM_G[(2 * k + 1) % 16]]);
      GTRIS.push([GEM_T[(k + 1) % 8], GEM_G[(2 * k + 1) % 16], GEM_G[(2 * k + 2) % 16]]);
    }
  })();

  var G_DARK = [112, 148, 198], G_MID = [206, 228, 252], G_HI = [255, 255, 255];
  function gemCol(l) {
    l = clamp(l, 0, 1);
    if (l > 0.56) return mixc(G_MID, G_HI, (l - 0.56) / 0.44);
    return mixc(G_DARK, G_MID, l / 0.56);
  }

  // ---------- the four glowing roses around the ring ----------
  var ROSES = [
    { fx: 0.145, fy: 0.13, R: 176, seed: 1409, tilt: -0.07, baseRot: 0.55, cx: 145, cy: 1200,
      openStart: 1.55, openDur: 2.95, closeStart: 13.00, closeDur: 1.50, budStart: 0.45, budEnd: 1.20 },
    { fx: 0.855, fy: 0.16, R: 180, seed: 2713, tilt: 0.08, baseRot: -1.10, cx: 855, cy: 1200,
      openStart: 1.85, openDur: 2.90, closeStart: 13.12, closeDur: 1.46, budStart: 0.65, budEnd: 1.40 },
    { fx: 0.300, fy: 0.46, R: 162, seed: 4421, tilt: 0.06, baseRot: 2.30, cx: 300, cy: 1560,
      openStart: 2.25, openDur: 2.80, closeStart: 13.06, closeDur: 1.54, budStart: 0.95, budEnd: 1.70 },
    { fx: 0.700, fy: 0.49, R: 168, seed: 6103, tilt: -0.05, baseRot: -0.45, cx: 700, cy: 1580,
      openStart: 2.55, openDur: 2.80, closeStart: 13.22, closeDur: 1.44, budStart: 1.12, budEnd: 1.88 }
  ];

  var LAYERS = [
    { n: 6, layer: 0.00, r0: 0.115, r1: 1.045, w: 0.450, bend: 0.50, delay: 0.00 },
    { n: 7, layer: 0.12, r0: 0.100, r1: 0.970, w: 0.390, bend: 0.64, delay: 0.00 },
    { n: 6, layer: 0.30, r0: 0.080, r1: 0.815, w: 0.345, bend: 0.74, delay: 0.05 },
    { n: 5, layer: 0.52, r0: 0.055, r1: 0.635, w: 0.275, bend: 0.88, delay: 0.10 },
    { n: 4, layer: 0.76, r0: 0.035, r1: 0.455, w: 0.205, bend: 1.04, delay: 0.15 },
    { n: 3, layer: 1.00, r0: 0.020, r1: 0.300, w: 0.135, bend: 1.18, delay: 0.20 }
  ];

  var PN = 23; // samples along a petal
  var SS = new Float32Array(PN);
  for (var pi = 0; pi < PN; pi++) SS[pi] = pi / (PN - 1);
  var RIM_N = 26;
