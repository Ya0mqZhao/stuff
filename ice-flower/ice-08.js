function sceneC(g, t) {
  var bg = g.createLinearGradient(0, 0, 0, DH);
  bg.addColorStop(0, '#03070f'); bg.addColorStop(0.45, '#061021'); bg.addColorStop(1, '#040a15');
  g.fillStyle = bg; g.fillRect(0, 0, DW, DH);
  drawStars(g, starsC, t, 0.55);
  drawCrackLayer(g, crkOver, 0.85, t);

  var appear = smooth(10.35, 11.35, t);
  var i, b, f;
  // distant blooms around the edges
  for (i = 0; i < cBlobs.length; i++) drawDust(g, cBlobs[i][0], t, 0.80 * appear, cBlobs[i][1]);

  var cx = 540, cy = 1018;
  var grow = 0.90 + 0.12 * smooth(10.35, 12.1, t);
  var rot = 0.07 * Math.sin(t * 0.42 + 1.0);
  var cs = Math.cos(rot) * grow, sn = Math.sin(rot) * grow;

  // soft nebula behind the bloom
  g.save();
  g.globalCompositeOperation = 'lighter';
  var ng = g.createRadialGradient(cx, cy, 0, cx, cy, 640);
  ng.addColorStop(0, rgba(120, 160, 225, 0.32 * appear));
  ng.addColorStop(0.45, rgba(80, 120, 195, 0.14 * appear));
  ng.addColorStop(1, 'rgba(50,80,150,0)');
  g.fillStyle = ng; g.beginPath(); g.arc(cx, cy, 640, 0, TAU); g.fill();
  g.restore();

  // main particle bloom
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (i = 0; i < bloomP.length; i++) {
    b = bloomP[i];
    var tw = 0.50 + 0.50 * Math.sin(b.ph + t * b.sp);
    var a = clamp(appear * b.b * tw, 0, 1);
    if (a < 0.03) continue;
    var px = cx + b.x * cs - b.y * sn;
    var py = cy + b.x * sn + b.y * cs;
    if (b.warm) g.fillStyle = rgba(255, 208, 165, a);
    else g.fillStyle = rgba(212, 230, 255, a);
    g.fillRect(px, py, b.s, b.s);
  }
  // dense luminous heart
  var hg = g.createRadialGradient(cx, cy, 0, cx, cy, 215);
  hg.addColorStop(0, rgba(242, 248, 255, 0.80 * appear));
  hg.addColorStop(0.26, rgba(200, 222, 255, 0.40 * appear));
  hg.addColorStop(0.6, rgba(140, 178, 245, 0.13 * appear));
  hg.addColorStop(1, 'rgba(100,140,230,0)');
  g.fillStyle = hg; g.beginPath(); g.arc(cx, cy, 215, 0, TAU); g.fill();
  g.restore();

  // star-shaped snowflakes inside the bloom
  for (i = 0; i < cFlakes.length; i++) {
    f = cFlakes[i];
    drawSnowflake(g, f.x + 7 * Math.sin(t * 0.5 + f.ph), f.y + 7 * Math.cos(t * 0.42 + f.ph), f.r * 1.12 * (0.9 + 0.1 * Math.sin(t * 1.3 + f.ph)), f.ph + t * 0.22 * f.dir, (0.72 + 0.28 * Math.sin(t * 1.6 + f.ph)) * appear);
  }
  drawSnow(g, t, 0.35);
}

/* ---------------- scene D: drifting ice crystals ---------------- */
function sceneD(g, t, td) {
  var bg = g.createLinearGradient(0, 0, 0, DH);
  bg.addColorStop(0, '#040a15'); bg.addColorStop(0.5, '#071222'); bg.addColorStop(1, '#040b16');
  g.fillStyle = bg; g.fillRect(0, 0, DW, DH);
  drawStars(g, starsD, t, 0.82);
  drawCrackLayer(g, crkGround, 1.0, t);

  var i, f, p;
  // star dust left over from the overhead bloom's neighbours
  var dustA = smooth(0.20, 0.70, td) * (1 - smooth(1.35, 3.0, td));
  for (i = 0; i < dBlobs.length; i++) drawDust(g, dBlobs[i][0], t, 0.9 * dustA, dBlobs[i][1]);

  var W8 = TAU / 8.2;
  // crystal A (large wireframe gem)
  var ax = 745 + 110 * Math.cos(W8 * td - 0.24);
  var ay = 468 + 36 * Math.cos(W8 * td + 0.52);
  var arot = 0.05 + 0.34 * Math.cos(W8 * td + 0.05);
  var asz = 252 + 10 * Math.sin(W8 * td);

  // crystal B (small blurred smoky gem) sits lower
  var bx = 728 + 55 * Math.cos(W8 * td + 2.05);
  var by = 1558 + 42 * Math.sin(W8 * td + 0.62);
  var brot = -0.42 + 0.30 * Math.sin(W8 * td + 1.0);

  // snowflakes trail between the crystals
  for (i = 0; i < dFlakes.length; i++) {
    f = dFlakes[i];
    drawSnowflake(g, f.x + 13 * Math.sin(t * 0.55 + f.ph), f.y + 11 * Math.cos(t * 0.45 + f.ph * 1.3),
      f.r * 1.32 * (0.90 + 0.10 * Math.sin(t * 1.1 + f.ph)), f.ph + t * 0.28 * f.dir, 0.68 + 0.32 * Math.sin(t * 1.35 + f.ph));
  }

  // crystal B first (behind)
  g.save();
  g.globalAlpha = 0.96;
  g.translate(bx, by); g.rotate(brot);
  g.drawImage(gemB, -280, -280, 560, 560);
  g.restore();
  g.save();
  g.globalCompositeOperation = 'lighter';
  var bg2 = g.createRadialGradient(bx, by, 0, bx, by, 150);
  bg2.addColorStop(0, rgba(255, 170, 100, 0.22));
  bg2.addColorStop(1, 'rgba(255,150,80,0)');
  g.fillStyle = bg2; g.beginPath(); g.arc(bx, by, 150, 0, TAU); g.fill();
  g.restore();

  // crystal A on top
  g.save();
  g.translate(ax, ay);
  drawGem(g, asz, arot, 1, 1.0);
  g.restore();
  g.save();
  g.globalCompositeOperation = 'lighter';
  var ag2 = g.createRadialGradient(ax, ay, 0, ax, ay, 230);
  ag2.addColorStop(0, rgba(255, 170, 100, 0.16));
  ag2.addColorStop(0.5, rgba(110, 165, 250, 0.10));
  ag2.addColorStop(1, 'rgba(80,130,230,0)');
  g.fillStyle = ag2; g.beginPath(); g.arc(ax, ay, 230, 0, TAU); g.fill();
  // vertex sparkles
  for (i = 0; i < 12; i++) {
    var tw2 = Math.pow(0.5 + 0.5 * Math.sin(t * 2.3 + i * 1.9), 3);
    if (tw2 < 0.15) continue;
    var v = gemOuter[i], cr = Math.cos(arot), sr = Math.sin(arot);
    var vx = ax + (v[0] * cr - v[1] * sr) * asz * 0.98, vy = ay + (v[0] * sr + v[1] * cr) * asz * 1.02;
    var sg = g.createRadialGradient(vx, vy, 0, vx, vy, 16);
    sg.addColorStop(0, rgba(235, 248, 255, 0.85 * tw2)); sg.addColorStop(1, 'rgba(160,200,255,0)');
    g.fillStyle = sg; g.beginPath(); g.arc(vx, vy, 16, 0, TAU); g.fill();
  }
  g.restore();

  drawSnow(g, t, 0.75);
}

/* ---------------- timeline ---------------- */
function renderScene(fn, alpha) {
  if (alpha <= 0.004) return;
  var g = buf.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, DW, DH);
  G = g;
  fn(g);
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.drawImage(buf, 0, 0, DW, DH);
  ctx.restore();
}

function render(t) {
  t = mod(t, T);
  ctx.save();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#03070f';
  ctx.fillRect(0, 0, DW, DH);
  ctx.restore();

  var td = mod(t - 12.55, T);
  var aD = smooth(0.0, 0.60, td) * (1 - smooth(3.95, 4.45, td));
  var aA = smooth(0.38, 0.84, t) * (1 - smooth(4.75, 5.35, t));
  var aB = smooth(4.55, 5.35, t) * (1 - smooth(10.30, 11.20, t));
  var aC = smooth(10.30, 11.15, t) * (1 - smooth(12.72, 13.28, t));

  renderScene(function (g) { sceneD(g, t, td); }, aD);
  renderScene(function (g) { sceneA(g, t); }, aA);
  renderScene(function (g) { sceneB(g, t); }, aB);
  renderScene(function (g) { sceneC(g, t); }, aC);
}

/* ---------------- boot ---------------- */
var staticT = null;
var hm = location.hash.match(/t=([\d.]+)/);
if (hm) staticT = parseFloat(hm[1]);
window.addEventListener('hashchange', function () {
  var m2 = location.hash.match(/t=([\d.]+)/);
  staticT = m2 ? parseFloat(m2[1]) : null;
});

function start() {
  resize();
  buf = mk(DW, DH);
  buildAll();
  var startMs = performance.now();
  function frame(now) {
    var t;
    if (staticT !== null) t = staticT;
    else t = ((now - startMs) / 1000) % T;
    render(t);
    requestAnimationFrame(frame);
  }
  render(staticT !== null ? staticT : 0);
  requestAnimationFrame(frame);
}
window.addEventListener('resize', function () {
  resize();
  render(staticT !== null ? staticT : 0);
});
start();
