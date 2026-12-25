'use strict';
var DW = 1080, DH = 1920, T = 16.4;
var cv = document.getElementById('sky');
var ctx = cv.getContext('2d');
var G = ctx; // current draw context (scenes draw into an offscreen buffer)

/* ---------------- helpers ---------------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(e0, e1, x) {
  var t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}
var TAU = Math.PI * 2;
function mk(w, h) {
  var c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return c;
}
function rgba(r, g, b, a) { return 'rgba(' + r + ',' + g + ',' + b + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
function rga(str, a) { return 'rgba(' + str + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
function mod(a, n) { return ((a % n) + n) % n; }

/* value noise */
function makeNoise(seed) {
  var R = mulberry32(seed), tab = [];
  for (var i = 0; i < 1024; i++) tab.push(R());
  return function (x) {
    var i = Math.floor(x), f = x - i;
    var a = tab[((i % 1024) + 1024) % 1024], b = tab[(((i + 1) % 1024) + 1024) % 1024];
    var u = f * f * (3 - 2 * f);
    return a + (b - a) * u;
  };
}
function fbm(n, x, oct) {
  var s = 0, a = 1, t = 0;
  for (var i = 0; i < (oct || 3); i++) { s += a * n(x); t += a; x = x * 2.03 + 1.7; a *= 0.5; }
  return s / t;
}

var VW = 0, VH = 0, DPR = 1, buf = null, bg2 = null;

function resize() {
  VW = window.innerWidth; VH = window.innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  var maxPx = 2400;
  if (VH * DPR > maxPx) DPR = maxPx / VH;
  cv.width = Math.max(1, Math.round(VW * DPR));
  cv.height = Math.max(1, Math.round(VH * DPR));
  var sc = Math.max(cv.width / DW, cv.height / DH);
  var ox = (cv.width - DW * sc) / 2, oy = (cv.height - DH * sc) / 2;
  ctx.setTransform(sc, 0, 0, sc, ox, oy);
}

/* ---------------- star fields ---------------- */
function makeStars(seed, n, y0, y1) {
  var R = mulberry32(seed), arr = [];
  for (var i = 0; i < n; i++) {
    var big = R() < 0.055;
    arr.push({
      x: R() * DW, y: y0 + R() * (y1 - y0),
      r: big ? 1.6 + R() * 1.3 : 0.55 + Math.pow(R(), 2.4) * 1.55,
      ph: R() * TAU, sp: 0.4 + R() * 2.2,
      b: 0.35 + R() * 0.65, warm: R() < 0.15, big: big
    });
  }
  return arr;
}
var starsA = makeStars(101, 230, 0, 1500);
var starsB = makeStars(202, 420, 0, 800);
var starsC = makeStars(303, 150, 0, 1920);
var starsD = makeStars(404, 320, 0, 1920);

function drawStars(g, list, t, alpha, yClip) {
  if (alpha <= 0) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  if (yClip) { g.beginPath(); g.rect(0, 0, DW, yClip); g.clip(); }
  for (var i = 0; i < list.length; i++) {
    var s = list[i];
    var tw = 0.62 + 0.38 * Math.sin(s.ph + t * s.sp);
    var a = clamp(alpha * s.b * tw, 0, 1);
    var col = s.warm ? '255,226,200' : '208,226,255';
    if (s.big) {
      var gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 7);
      gr.addColorStop(0, rgba(225, 238, 255, a * 0.75));
      gr.addColorStop(0.35, rgba(170, 205, 250, a * 0.28));
      gr.addColorStop(1, 'rgba(120,160,230,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(s.x, s.y, s.r * 7, 0, TAU); g.fill();
    }
    g.fillStyle = rgba(col.split(',')[0], col.split(',')[1], col.split(',')[2], a);
    if (s.r < 1.2) g.fillRect(s.x, s.y, s.r * 1.5, s.r * 1.5);
    else { g.beginPath(); g.arc(s.x, s.y, s.r * 0.75, 0, TAU); g.fill(); }
  }
  g.restore();
}

/* falling snow dots */
var snowDots = [];
(function () {
  var R = mulberry32(777);
  for (var i = 0; i < 95; i++) {
    var big = i < 9;
    snowDots.push({
      x: R(), y: R(), r: big ? 4 + R() * 7 : 1.2 + R() * 2.2,
      sp: 0.012 + R() * 0.035, ph: R() * TAU, amp: 0.008 + R() * 0.022,
      a: big ? 0.16 + R() * 0.12 : 0.35 + R() * 0.5, soft: big
    });
  }
})();
function drawSnow(g, t, alpha) {
  if (alpha <= 0) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (var i = 0; i < snowDots.length; i++) {
    var p = snowDots[i];
    var yy = mod(p.y + t * p.sp, 1.08) - 0.04;
    var xx = mod(p.x + Math.sin(t * 0.45 + p.ph) * p.amp + 1, 1);
    var a = alpha * p.a * (0.72 + 0.28 * Math.sin(t * 1.1 + p.ph));
    var px = xx * DW, py = yy * DH;
    if (p.soft) {
      var gr = g.createRadialGradient(px, py, 0, px, py, p.r);
      gr.addColorStop(0, rgba(220, 236, 255, a));
      gr.addColorStop(0.5, rgba(190, 215, 250, a * 0.5));
      gr.addColorStop(1, 'rgba(150,190,240,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(px, py, p.r, 0, TAU); g.fill();
    } else {
      g.fillStyle = rgba(220, 236, 255, a);
      g.fillRect(px, py, p.r, p.r);
    }
  }
  g.restore();
}

/* ---------------- ice flower sprites ---------------- */
// Draws a layered crystal-petal ice flower with frost crackle texture.
