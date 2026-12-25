function buildMountains() {
  var W = DW, H = MTN_BASE + 60;
  var c = mk(W, H), g = c.getContext('2d');
  var n1 = makeNoise(71), n2 = makeNoise(92), n3 = makeNoise(133);
  var peaks = [
    { x: 20, w: 230, h: 205 }, { x: 150, w: 200, h: 182 }, { x: 290, w: 230, h: 160 },
    { x: 430, w: 190, h: 128 }, { x: 540, w: 150, h: 76 },
    { x: 800, w: 195, h: 292 }, { x: 900, w: 140, h: 214 }, { x: 1010, w: 195, h: 158 }
  ];
  function heightAt(x) {
    var h = 34 + 30 * fbm(n1, x * 0.004 + 0.3, 3);
    for (var i = 0; i < peaks.length; i++) {
      var p = peaks[i];
      var d = Math.abs(x - p.x) / p.w;
      if (d < 1) {
        var v = p.h * Math.pow(1 - d, 1.45);
        v *= 0.80 + 0.40 * fbm(n2, x * 0.018 + i * 7.3, 3);
        if (v > h) h = v;
      }
    }
    h += 24 * fbm(n3, x * 0.045, 3) - 12 + 9 * Math.abs(Math.sin(x * 0.085 + 1.7));
    return Math.max(8, h);
  }
  // far ridge (lighter, hazy)
  g.beginPath(); g.moveTo(-10, MTN_BASE);
  for (var x = -10; x <= W + 10; x += 8) {
    var hf = 120 + 90 * fbm(n2, x * 0.0052 + 5.1, 3) + 40 * fbm(n1, x * 0.017 + 2.0, 2);
    g.lineTo(x, MTN_BASE - hf);
  }
  g.lineTo(W + 10, MTN_BASE + 60); g.lineTo(-10, MTN_BASE + 60); g.closePath();
  var fg = g.createLinearGradient(0, MTN_BASE - 230, 0, MTN_BASE + 40);
  fg.addColorStop(0, '#263f60'); fg.addColorStop(0.55, '#1b3050'); fg.addColorStop(1, '#112038');
  g.fillStyle = fg; g.fill();

  // main range
  var hs = [];
  for (var x2 = -10; x2 <= W + 10; x2 += 3) hs.push([x2, heightAt(x2)]);
  g.beginPath(); g.moveTo(-10, MTN_BASE + 60);
  for (var i2 = 0; i2 < hs.length; i2++) g.lineTo(hs[i2][0], MTN_BASE - hs[i2][1]);
  g.lineTo(W + 10, MTN_BASE + 60); g.closePath();
  var mg = g.createLinearGradient(0, MTN_BASE - 310, 0, MTN_BASE + 20);
  mg.addColorStop(0, '#203757'); mg.addColorStop(0.45, '#162944'); mg.addColorStop(1, '#0c1a2e');
  g.fillStyle = mg; g.fill();

  // snow on the main range (clipped to its silhouette)
  g.save();
  g.beginPath(); g.moveTo(-10, MTN_BASE + 60);
  for (var i3 = 0; i3 < hs.length; i3++) g.lineTo(hs[i3][0], MTN_BASE - hs[i3][1]);
  g.lineTo(W + 10, MTN_BASE + 60); g.closePath(); g.clip();
  for (var x3 = -10; x3 <= W + 10; x3 += 2) {
    var h3 = heightAt(x3);
    var top = MTN_BASE - h3;
    var sd = fbm(n2, x3 * 0.021 + 9.7, 3);
    var sd2 = fbm(n1, x3 * 0.007 + 3.3, 2);
    var snow = clamp((sd - 0.48) * 3.4 + (sd2 - 0.47) * 0.9 + h3 / 900, 0, 1);
    if (snow > 0.05) {
      var sl = 6 + snow * (36 + 58 * fbm(n3, x3 * 0.06, 2));
      var sg = g.createLinearGradient(0, top, 0, top + sl);
      sg.addColorStop(0, rgba(196, 220, 244, 0.44 * snow + 0.06));
      sg.addColorStop(0.5, rgba(146, 180, 218, 0.22 * snow));
      sg.addColorStop(1, 'rgba(120,155,200,0)');
      g.fillStyle = sg;
      g.fillRect(x3, top - 1, 2.2, sl);
    }
    // bright rim
    g.fillStyle = rgba(190, 215, 242, 0.13 + 0.24 * snow);
    g.fillRect(x3, top - 1, 2.2, 2.2);
  }
  // rock striations
  for (var s = 0; s < 150; s++) {
    var rx = mod(s * 197.3 + 41, W);
    var rh = heightAt(rx);
    var ry = MTN_BASE - rh * (0.30 + 0.55 * fbm(n1, s * 0.7, 2));
    var rl = 16 + 34 * fbm(n3, s * 1.3 + 4, 2);
    g.strokeStyle = rgba(10, 20, 38, 0.22 + 0.16 * fbm(n2, s * 0.9, 2));
    g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + rl * 0.5, ry + rl * 0.8); g.stroke();
  }
  g.restore();

  // dark base haze
  var hz = g.createLinearGradient(0, MTN_BASE - 70, 0, MTN_BASE + 20);
  hz.addColorStop(0, 'rgba(14,28,48,0)');
  hz.addColorStop(1, 'rgba(16,32,54,0.55)');
  g.fillStyle = hz; g.fillRect(0, MTN_BASE - 70, W, 90);
  mtnLayer = c;
}

var CABIN = { x: 545, y: 178, w: 15, h: 15 };
function buildShore() {
  var W = DW, H = 220, BASE = 200;
  var c = mk(W, H), g = c.getContext('2d');
  var R = mulberry32(505);
  function pine(x, by, h, w) {
    g.beginPath();
    g.moveTo(x, by - h);
    g.lineTo(x + w * 0.42, by - h * 0.60); g.lineTo(x + w * 0.20, by - h * 0.63);
    g.lineTo(x + w * 0.66, by - h * 0.32); g.lineTo(x + w * 0.32, by - h * 0.36);
    g.lineTo(x + w, by); g.lineTo(x - w, by);
    g.lineTo(x - w * 0.32, by - h * 0.36); g.lineTo(x - w * 0.66, by - h * 0.32);
    g.lineTo(x - w * 0.20, by - h * 0.63); g.lineTo(x - w * 0.42, by - h * 0.60);
    g.closePath(); g.fill();
  }
  // distant tree line
  g.fillStyle = 'rgba(11,25,42,0.95)';
  for (var x = -10; x < W + 10; x += 7 + R() * 5) {
    pine(x, BASE + 3, 12 + R() * 15, 5 + R() * 4);
  }
  // mid row
  g.fillStyle = '#0b1b2e';
  for (var i = 0; i < 70; i++) {
    var px = R() * W;
    if (Math.abs(px - CABIN.x) < 46) continue;
    var near = (px < 230 || px > 690) ? 1 : 0.55;
    pine(px, BASE + 6, (22 + R() * 34) * near, (9 + R() * 8) * near);
  }
  // cabin body
  g.fillStyle = 'rgba(15,23,36,0.98)';
  g.beginPath(); g.moveTo(517, 182); g.lineTo(544, 158); g.lineTo(572, 182); g.lineTo(569, 204); g.lineTo(520, 204); g.closePath(); g.fill();
  g.fillStyle = 'rgba(24,34,50,0.95)';
  g.beginPath(); g.moveTo(513, 181); g.lineTo(544, 153); g.lineTo(576, 181); g.lineTo(571, 184); g.lineTo(544, 160); g.lineTo(518, 184); g.closePath(); g.fill();
  // roof snow line
  g.strokeStyle = 'rgba(160,190,225,0.35)'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(516, 180); g.lineTo(544, 155); g.lineTo(573, 180); g.stroke();
  shoreLayer = c;
}

// aurora drawn on a low-res buffer each frame
var aurL = mk(135, 150), aurG = aurL.getContext('2d');
var aurM = mk(540, 600), aurMG = aurM.getContext('2d');
function drawAurora(g, t, au, hor) {
  if (au <= 0.01) return;
  var W = 135, H = 150, LSx = 8, LSy = 8;
  aurG.setTransform(1, 0, 0, 1, 0, 0);
  aurG.globalCompositeOperation = 'source-over';
  aurG.clearRect(0, 0, W, H);
  aurG.globalCompositeOperation = 'lighter';
  var nA = makeNoise(11), nB = makeNoise(23), nC = makeNoise(37);
  var R = mulberry32(99);
  var rays = 235;
  for (var i = 0; i < rays; i++) {
    var x = (i + 0.5) / rays * W + (R() - 0.5) * 0.6;
    var nz = fbm(nA, x * 0.085 - t * 0.045 + 3.1, 2);
    var b = 0.14 + 0.86 * Math.pow(nz, 2.2);
    if (b < 0.05) continue;
    var yb = 9 + 5 * Math.sin(x * 0.10 + t * 0.33) + 3 * Math.sin(x * 0.24 - t * 0.5 + 1.3) + 6 * (fbm(nB, x * 0.05 + 2, 2) - 0.5);
    var len = 24 + 32 * fbm(nC, x * 0.06 - t * 0.05 + 9, 2);
    var purple = fbm(nB, x * 0.03 + 5.7, 2);
    var cr, cg2, cb;
    if (purple > 0.70) { cr = 140; cg2 = 95; cb = 200; }
    else if (purple > 0.58) { cr = 95; cg2 = 235; cb = 175; }
    else if (purple < 0.32) { cr = 75; cg2 = 246; cb = 155; }
    else { cr = 42; cg2 = 208; cb = 142; }
    var gr = aurG.createLinearGradient(0, yb, 0, yb + len);
    gr.addColorStop(0, rgba(cr, cg2, cb, 0));
    gr.addColorStop(0.10, rgba(cr, cg2, cb, b * 0.44));
    gr.addColorStop(0.34, rgba(cr, cg2, cb, b * 0.24));
    gr.addColorStop(0.68, rgba(cr * 0.6 | 0, cg2, cb, b * 0.10));
    gr.addColorStop(1, rgba(cr * 0.5 | 0, cg2, cb, 0));
    aurG.fillStyle = gr;
    var lw = 1.4 + 3.4 * R();
    aurG.fillRect(x - lw / 2, yb, lw, len);
  }
  // soft bright base band
  var bg = aurG.createLinearGradient(0, 2, 0, 42);
  bg.addColorStop(0, 'rgba(80,225,170,0)');
  bg.addColorStop(0.25, 'rgba(80,230,170,0.09)');
  bg.addColorStop(0.6, 'rgba(55,185,145,0.04)');
  bg.addColorStop(1, 'rgba(55,175,145,0)');
  aurG.fillStyle = bg; aurG.fillRect(0, 0, W, 46);

  // upscale (smooth) into mid canvas then to screen with lighter
  aurMG.setTransform(1, 0, 0, 1, 0, 0);
  aurMG.globalCompositeOperation = 'source-over';
  aurMG.clearRect(0, 0, 540, 600);
  aurMG.imageSmoothingEnabled = true; aurMG.imageSmoothingQuality = 'high';
  aurMG.drawImage(aurL, 0, 0, 135, 150, 0, 0, 540, 600);

  g.save();
  g.globalCompositeOperation = 'lighter';
  var dw = 1080, dh = 150 * LSy * 1.0; // 1200 design px tall
  g.globalAlpha = clamp(au * 0.60, 0, 1);
  g.drawImage(aurM, 0, -10, dw, 1060);
  g.globalAlpha = clamp(au * 0.14, 0, 1);
  g.drawImage(aurM, -40, -50, 1160, 1140);
  g.restore();
}

/* ---------------- snowflake stars ---------------- */
