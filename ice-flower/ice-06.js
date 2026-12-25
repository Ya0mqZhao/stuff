function buildBloom() {
  bloomP = [];
  var R = mulberry32(4242);
  var i;
  for (i = 0; i < 15000; i++) {
    var k = Math.floor(R() * 6), th = -0.34 + k * TAU / 6;
    var rad = 555 * Math.pow(R(), 0.48);
    var u = rad / 555;
    var edge = Math.sin(Math.PI * clamp(0.10 + 0.70 * u, 0, 0.86));
    var hw = 0.44 * Math.pow(edge, 0.60) * (0.86 + 0.16 * Math.sin(u * 8 + k * 1.3));
    var v = (R() + R() - 1) * hw * 1.10;
    var ang = th + v;
    var rr = rad * (1 + 0.06 * Math.sin(v * 9 + k));
    bloomP.push({
      x: Math.cos(ang) * rr, y: Math.sin(ang) * rr * 0.94,
      s: 1.2 + Math.pow(R(), 2.6) * 3.2, b: 0.70 + 0.30 * Math.pow(R(), 1.2),
      ph: R() * TAU, sp: 0.6 + 2.4 * R(), warm: R() < 0.07
    });
  }
  // loose dust halo around the bloom
  for (i = 0; i < 2400; i++) {
    var ah = R() * TAU, rh = 560 * (0.45 + 0.55 * R()) * (0.86 + 0.14 * Math.sin(ah * 6 + 0.6));
    bloomP.push({
      x: Math.cos(ah) * rh, y: Math.sin(ah) * rh * 0.94,
      s: 0.8 + Math.pow(R(), 2.4) * 1.6, b: 0.16 + 0.30 * R(),
      ph: R() * TAU, sp: 0.6 + 2.2 * R(), warm: false
    });
  }
  // dense centre
  for (i = 0; i < 1100; i++) {
    var r2 = Math.pow(R(), 0.8) * 170, a2 = R() * TAU;
    bloomP.push({
      x: Math.cos(a2) * r2, y: Math.sin(a2) * r2 * 0.9,
      s: 0.9 + Math.pow(R(), 2.4) * 2.2, b: 0.45 + 0.55 * R(),
      ph: R() * TAU, sp: 0.8 + 2.4 * R(), warm: R() < 0.10
    });
  }
}

// star-snowflake positions (design px)
function flakeList(arr) {
  var out = [];
  for (var i = 0; i < arr.length; i++) {
    out.push({ x: arr[i][0], y: arr[i][1], r: arr[i][2], ph: (i * 1.7) % 6.28, dir: (i % 2 ? 1 : -1) * (0.5 + (i % 5) * 0.12) });
  }
  return out;
}
// overhead star-bloom flakes
var cFlakes = flakeList([
  [324, 628, 20], [367, 506, 10], [302, 523, 11], [184, 628, 14], [140, 576, 10], [270, 733, 12],
  [356, 785, 15], [454, 768, 9], [216, 855, 15], [281, 907, 9], [389, 977, 10], [464, 995, 8],
  [778, 576, 12], [864, 628, 10], [810, 768, 12], [691, 768, 10], [508, 803, 13], [594, 821, 11],
  [540, 297, 15], [756, 366, 8], [475, 419, 8], [410, 1083, 9], [691, 1047, 8], [250, 990, 8],
  [860, 905, 9], [630, 590, 8], [388, 660, 7], [790, 520, 7], [920, 700, 8], [110, 760, 8],
  [208, 480, 6], [700, 900, 7], [588, 1110, 7], [330, 1110, 6], [948, 480, 6], [500, 540, 7]
]);
// crystal-scene snowflakes
var dFlakes = flakeList([
  [562, 335, 9], [432, 450, 14], [648, 419, 10], [518, 520, 13], [551, 620, 16], [464, 670, 15],
  [562, 738, 15], [432, 721, 11], [616, 637, 11], [389, 805, 9], [605, 838, 12], [799, 754, 12],
  [324, 687, 7], [756, 738, 8], [670, 302, 7], [281, 503, 7], [864, 360, 7], [350, 300, 6],
  [500, 430, 8], [690, 560, 8], [470, 580, 9], [540, 870, 8], [700, 700, 6], [240, 590, 6],
  [930, 580, 7], [820, 880, 8], [150, 900, 6], [300, 1000, 6], [1010, 990, 6], [960, 1680, 6],
  [620, 1700, 7], [180, 1420, 6], [540, 1910, 6], [1000, 1330, 5], [230, 1750, 6], [840, 1180, 5]
]);

var cBlobs = [], dBlobs = [];
function buildDust() {
  cBlobs = [
    [makeDust(801, 300, 30, 60, 120, 130), 1, 0],
    [makeDust(802, 280, 250, 20, 120, 80), 0, 0],
    [makeDust(803, 260, 470, -10, 120, 70), 1, 0],
    [makeDust(804, 280, 780, -10, 130, 80), 0, 0],
    [makeDust(805, 320, 1050, 80, 120, 130), 1, 0],
    [makeDust(806, 200, 985, 300, 85, 105), 0, 0],
    [makeDust(807, 200, 70, 320, 85, 100), 0, 0],
    [makeDust(808, 140, 1060, 470, 55, 75), 0, 0],
    [makeDust(809, 140, 20, 560, 55, 65), 0, 0],
    [makeDust(810, 230, 600, 90, 60, 40), 0, 0]
  ];
  dBlobs = [
    [makeDust(901, 1100, 130, 115, 230, 190), 1, 1],
    [makeDust(902, 820, 965, 80, 190, 155), 1, 1],
    [makeDust(903, 220, 25, 330, 90, 100), 0, 0],
    [makeDust(904, 200, 1070, 320, 85, 100), 0, 0],
    [makeDust(905, 240, 500, -15, 170, 70), 0, 0],
    [makeDust(906, 160, 640, 60, 70, 60), 0, 0]
  ];
}

/* ---------------- build everything ---------------- */
var built = false;
function buildAll() {
  if (built) return;
  built = true;
  buildSprites();
  buildGemB();
  buildField();
  buildBloom();
  buildDust();
  buildMountains();
  buildShore();

  var R1 = mulberry32(4242);
  var seeds1 = [{ x: 540, y: 980 }]
    .concat(ringSeeds(R1, 540, 980, 440, 9), ringSeeds(R1, 540, 980, 800, 15), ringSeeds(R1, 540, 980, 1150, 22), ringSeeds(R1, 540, 980, 1540, 26), randSeeds(R1, 40, -200, 100, 1280, 2120));
  crkClose = buildCrackLayer(seeds1, function (x, y) {
    var d = Math.hypot(x - 540, y - 980);
    var a = 0.09 + 0.62 * Math.exp(-d / 700);
    a *= 0.20 + 0.80 * smooth(220, 1450, y);
    return Math.min(a, 0.82);
  }, 1.6, '158,205,248');

  var R2 = mulberry32(5151);
  var seeds2 = [{ x: 490, y: 1310 }]
    .concat(ringSeeds(R2, 490, 1310, 335, 10), ringSeeds(R2, 490, 1310, 575, 16), ringSeeds(R2, 490, 1310, 850, 22), ringSeeds(R2, 490, 1310, 1160, 24), randSeeds(R2, 60, -200, -100, 1280, 2120));
  crkLake = buildCrackLayer(seeds2, function (x, y) {
    var d = Math.hypot(x - 490, y - 1310);
    var a = 0.07 + 0.60 * Math.exp(-d / 600);
    a *= smooth(690, 920, y);
    return Math.min(a, 0.80);
  }, 1.7, '160,208,250');

  var R3 = mulberry32(6262);
  crkGround = buildCrackLayer(randSeeds(R3, 78, -180, -180, 1260, 2100), function (x, y) {
    var d = Math.hypot(x - 540, y - 980);
    return Math.min(0.055 + 0.13 * Math.exp(-d / 900), 0.24);
  }, 1.4, '140,190,238');

  var R4 = mulberry32(7373);
  crkOver = buildCrackLayer(randSeeds(R4, 66, -180, -180, 1260, 2100), function (x, y) {
    var d = Math.hypot(x - 540, y - 1000);
    return Math.min(0.08 + 0.12 * Math.exp(-d / 820), 0.3);
  }, 1.6, '130,180,230');
}

/* ---------------- scene A: close-up blooming flower ---------------- */
function sceneA(g, t) {
  var bg = g.createLinearGradient(0, 0, 0, DH);
  bg.addColorStop(0, '#030912'); bg.addColorStop(0.32, '#061423');
  bg.addColorStop(0.62, '#071627'); bg.addColorStop(1, '#040a14');
  g.fillStyle = bg; g.fillRect(0, 0, DW, DH);
  drawStars(g, starsA, t, 0.85);

  var o = smooth(0.72, 2.20, t);
  var zoom = smooth(1.9, 3.9, t);
  var back = smooth(3.55, 5.05, t);
  var cx = lerp(540, 490, back);
  var cy = lerp(lerp(985, 968, zoom), 1300, back);
  var R = lerp(405 + 18 * zoom, 352, back);

  // soft cold mist around the bloom
  g.save();
  g.globalCompositeOperation = 'lighter';
  var mist = g.createRadialGradient(cx, cy, 0, cx, cy, R * 2.2);
  mist.addColorStop(0, rgba(86, 146, 226, 0.26 * o));
  mist.addColorStop(0.5, rgba(60, 110, 190, 0.10 * o));
  mist.addColorStop(1, 'rgba(40,80,160,0)');
  g.fillStyle = mist; g.beginPath(); g.arc(cx, cy, R * 2.2, 0, TAU); g.fill();
  g.restore();

  drawCrackLayer(g, crkClose, 0.95, t);

  // mirror reflection wakes up late in the scene
  var syA = lerp(1.0, 0.64, back);
  var reflA = smooth(3.15, 4.45, t) * lerp(0.92, 0.95, back);
  if (reflA > 0.004) {
    var ryA = cy + R * syA * 0.97;
    drawHeroReflection(g, cx, ryA, R, reflA, t, heroS[2], syA * 0.95);
    g.save();
    g.globalCompositeOperation = 'lighter';
    var wr = g.createRadialGradient(cx, ryA + R * 0.06, 0, cx, ryA + R * 0.06, R * 0.46);
    wr.addColorStop(0, rgba(255, 196, 170, 0.34 * reflA));
    wr.addColorStop(0.5, rgba(180, 200, 250, 0.12 * reflA));
    wr.addColorStop(1, 'rgba(120,160,240,0)');
    g.fillStyle = wr; g.beginPath(); g.ellipse(cx, ryA + R * 0.06, R * 0.46, R * 0.30, 0, 0, TAU); g.fill();
    g.restore();
  }

  var rot = -0.07 + 0.045 * Math.sin(t * 0.62) + 0.06 * back;
  drawHero(g, cx, cy, R, o, rot, 1, syA);
  drawCoreGlow(g, cx, cy, R, 0.30 + 0.70 * o, t, syA);

  // orbiting frost dust
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (var i = 0; i < 40; i++) {
    var a = i * 2.399 + t * (0.04 + (i % 5) * 0.008);
    var rad = R * (0.55 + (i % 8) * 0.15);
    var px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad * 0.7;
    var tw = Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.9), 3);
    g.fillStyle = rgba(222, 240, 255, (0.10 + 0.6 * tw) * o);
    g.fillRect(px, py, 1.5 + 2.0 * tw * o, 1.5 + 2.0 * tw * o);
  }
  g.restore();
  drawSnow(g, t, 0.5);
}

/* ---------------- scene B: aurora lake field ---------------- */
var bFlakes = flakeList([[460, 1690, 16], [182, 782, 7], [868, 1092, 6], [566, 300, 8], [930, 1500, 6], [120, 1240, 6]]);
