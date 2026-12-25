function drawFlowerInto(g, S, R, open, seed, detail) {
  var cx = S / 2, cy = S / 2;
  var sr = mulberry32(seed * 7919 + 13);
  var rot0 = -0.30 + (sr() - 0.5) * 0.22;
  var D = R / 400;

  function petal(len, wid, angle, style, lay, idx, alpha) {
    var rnd = mulberry32(seed * 131 + lay * 911 + idx * 37 + 5);
    g.save();
    g.rotate(angle);
    g.globalAlpha = alpha;
    var bend = (rnd() - 0.5) * 1.3;
    var M = detail > 0 ? 9 : 6;
    var pr = [], pl = [], i, u, prof;
    for (i = 1; i <= M; i++) {
      u = i / M;
      prof = open < 0.5 ? Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.9)
        : (u < 0.62 ? Math.pow(u / 0.62, 1.15) : Math.pow(Math.cos((u - 0.62) / 0.38 * Math.PI / 2), 0.55));
      var xr = wid * prof * (1 + (rnd() - 0.5) * 0.34) + bend * Math.sin(Math.PI * u) * len * 0.045;
      var yr = -len * u + (rnd() - 0.5) * len * 0.035;
      if (i === M) { xr = wid * (rnd() - 0.5) * 0.5; yr = -len * (1 + (rnd() - 0.5) * 0.035); }
      pr.push([xr, yr]);
      var xl = -wid * prof * (1 + (rnd() - 0.5) * 0.34) + bend * Math.sin(Math.PI * u) * len * 0.045;
      var yl = -len * u + (rnd() - 0.5) * len * 0.03;
      if (i === M) { xl = wid * (rnd() - 0.5) * 0.2; yl = yr; }
      pl.push([xl, yl]);
    }
    g.beginPath();
    g.moveTo(0, 0);
    for (i = 0; i < M; i++) g.lineTo(pr[i][0], pr[i][1]);
    for (i = M - 1; i >= 0; i--) g.lineTo(pl[i][0], pl[i][1]);
    g.closePath();

    var gr = g.createLinearGradient(0, 0, 0, -len);
    for (i = 0; i < style.fill.length; i++) gr.addColorStop(style.fill[i][0], style.fill[i][1]);
    g.fillStyle = gr;
    g.fill();

    // clipped frost detail
    g.save();
    g.clip();
    var nPatch = detail > 0 ? 26 : 8;
    for (i = 0; i < nPatch; i++) {
      var px = (rnd() * 2 - 1) * wid * 0.62, py = -len * rnd();
      var rx = wid * (0.1 + rnd() * 0.3), ry = len * (0.025 + rnd() * 0.09);
      g.fillStyle = rga(style.patch, style.patchA * (0.35 + 0.65 * rnd()));
      g.beginPath(); g.ellipse(px, py, rx, ry, (rnd() - 0.5) * 1.2, 0, TAU); g.fill();
    }
    var nFacet = detail > 0 ? 6 : 2;
    for (i = 0; i < nFacet; i++) {
      var fx0 = (rnd() * 2 - 1) * wid * 0.7, fy0 = -len * (0.1 + rnd() * 0.8);
      var fw = wid * (0.25 + rnd() * 0.45), fh = len * (0.10 + rnd() * 0.18);
      g.beginPath();
      g.moveTo(fx0 - fw * 0.5, fy0 + fh * 0.5);
      g.lineTo(fx0 + fw * (rnd() - 0.2), fy0 - fh * 0.5);
      g.lineTo(fx0 + fw * 0.55, fy0 + fh * (rnd() * 0.6));
      g.closePath();
      g.fillStyle = rga(style.patch, style.patchA * 0.75 * (0.4 + rnd()));
      g.fill();
      g.strokeStyle = rga(style.line, style.lineA * 0.8);
      g.lineWidth = Math.max(0.6, D * 1.1);
      g.stroke();
    }
    var nLine = detail > 0 ? 190 : 36;
    for (i = 0; i < nLine; i++) {
      var x0 = (rnd() * 2 - 1) * wid * 0.86, y0 = -len * (0.06 + rnd() * 0.90);
      var ang = rnd() * TAU;
      var segs = 2 + Math.floor(rnd() * 3);
      g.beginPath(); g.moveTo(x0, y0);
      for (var s = 0; s < segs; s++) {
        var sl = len * (0.018 + rnd() * 0.045);
        ang += (rnd() - 0.5) * 1.1;
        x0 += Math.cos(ang) * sl; y0 += Math.sin(ang) * sl;
        g.lineTo(x0, y0);
      }
      g.strokeStyle = rga(style.line, style.lineA * (0.3 + 0.7 * rnd()));
      g.lineWidth = Math.max(0.5, D * (0.55 + rnd() * 0.9));
      g.stroke();
    }
    // main veins
    if (detail > 0) {
      var veins = [-0.34, 0.02, 0.36];
      for (var v = 0; v < veins.length; v++) {
        g.beginPath();
        g.moveTo(veins[v] * wid * 0.05, -len * 0.04);
        g.quadraticCurveTo(veins[v] * wid * 0.28, -len * 0.5, veins[v] * wid * 0.5, -len * 0.92);
        g.strokeStyle = rga(style.line, style.lineA * 0.85);
        g.lineWidth = Math.max(0.7, D * 1.2);
        g.stroke();
      }
      // radial glow from the warm base
      var bg = g.createLinearGradient(0, 0, 0, -len);
      bg.addColorStop(0, 'rgba(255,214,190,0.34)');
      bg.addColorStop(0.22, 'rgba(255,190,170,0.10)');
      bg.addColorStop(0.5, 'rgba(255,180,160,0)');
      g.fillStyle = bg;
      g.fillRect(-wid * 1.2, -len, wid * 2.4, len + 4);
    }
    g.restore();

    // rim light
    g.strokeStyle = style.rim;
    g.lineWidth = Math.max(1.1, D * (detail > 0 ? 3.6 : 3.2));
    g.lineJoin = 'round';
    g.stroke();
    g.restore();
  }

  g.save();
  g.translate(cx, cy);

  var styleBack = {
    fill: [[0, 'rgba(46,86,126,0.56)'], [0.4, 'rgba(34,68,108,0.64)'], [0.8, 'rgba(56,100,146,0.62)'], [1, 'rgba(98,146,194,0.60)']],
    rim: 'rgba(142,190,232,0.54)', line: '185,220,255', lineA: 0.19, patch: '180,215,250', patchA: 0.085
  };
  var styleFront = {
    fill: [[0, 'rgba(240,216,222,0.88)'], [0.16, 'rgba(196,220,242,0.86)'], [0.46, 'rgba(148,190,234,0.84)'], [0.8, 'rgba(176,212,244,0.86)'], [1, 'rgba(224,242,255,0.92)']],
    rim: 'rgba(228,245,255,0.95)', line: '240,250,255', lineA: 0.54, patch: '255,255,255', patchA: 0.15
  };
  var styleInner = {
    fill: [[0, 'rgba(250,236,236,0.88)'], [0.35, 'rgba(214,232,250,0.80)'], [1, 'rgba(226,240,254,0.66)']],
    rim: 'rgba(240,249,255,0.90)', line: '255,255,255', lineA: 0.32, patch: '255,255,255', patchA: 0.10
  };
  if (detail === 0) {
    styleFront = {
      fill: [[0, 'rgba(216,198,212,0.86)'], [0.16, 'rgba(152,188,224,0.86)'], [0.46, 'rgba(102,150,206,0.84)'], [0.8, 'rgba(130,176,226,0.86)'], [1, 'rgba(182,218,247,0.90)']],
      rim: 'rgba(198,228,252,0.86)', line: '236,248,255', lineA: 0.30, patch: '255,255,255', patchA: 0.09
    };
    styleBack = {
      fill: [[0, 'rgba(36,70,108,0.62)'], [0.4, 'rgba(26,56,94,0.70)'], [0.8, 'rgba(46,86,130,0.68)'], [1, 'rgba(84,130,178,0.64)']],
      rim: 'rgba(130,180,225,0.50)', line: '185,220,255', lineA: 0.16, patch: '180,215,250', patchA: 0.07
    };
  }

  var k, len, wid, ang;
  // back layer (darker, behind)
  for (k = 0; k < 6; k++) {
    len = R * (0.86 + 0.10 * Math.sin(k * 2.3 + seed)) * (0.48 + 0.52 * open);
    wid = len * 0.28;
    ang = Math.PI / 6 + k * TAU / 6 + rot0 + 0.13 * Math.sin(k * 2.1 + seed);
    petal(len, wid, ang, styleBack, 1, k, detail > 0 ? 0.86 : 0.95);
  }
  // front layer
  var lens = [1.02, 0.95, 1.05, 0.96, 1.0, 0.92];
  for (k = 0; k < 6; k++) {
    var lk = lens[(k + seed) % 6];
    len = R * lk * (0.50 + 0.50 * open);
    wid = len * (0.12 + 0.21 * open);
    ang = k * TAU / 6 + rot0 + 0.10 * Math.sin(k * 1.9 + seed * 0.7);
    petal(len, wid, ang, styleFront, 2, k, 1);
  }
  // inner cup layer
  var ia = smooth(0.36, 0.82, open);
  if (ia > 0.01) {
    for (k = 0; k < 6; k++) {
      len = R * 0.46 * (0.86 + 0.12 * Math.cos(k * 1.7 + seed));
      wid = len * 0.30;
      ang = Math.PI / 6 + k * TAU / 6 + rot0 + 0.08;
      petal(len, wid, ang, styleInner, 3, k, ia * (detail > 0 ? 0.72 : 0.34));
    }
  }
  g.globalAlpha = 1;

  // warm core light baked in
  var cg = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.12);
  cg.addColorStop(0, 'rgba(255,228,210,0.90)');
  cg.addColorStop(0.30, 'rgba(255,188,162,0.55)');
  cg.addColorStop(0.68, 'rgba(252,156,132,0.16)');
  cg.addColorStop(1, 'rgba(250,140,120,0)');
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = cg;
  g.beginPath(); g.arc(0, 0, R * 0.12, 0, TAU); g.fill();
  g.restore();

  g.restore();

  // directional shading: lower part of the flower falls into shadow
  g.save();
  g.globalCompositeOperation = 'source-atop';
  var sh = g.createLinearGradient(0, cy - R * 0.45, 0, cy + R * 1.02);
  sh.addColorStop(0, 'rgba(8,20,38,0)');
          sh.addColorStop(0.42, 'rgba(8,20,38,0.14)');
  sh.addColorStop(1, 'rgba(5,14,28,0.52)');
  g.fillStyle = sh;
  g.fillRect(0, 0, S, S);
  var lt = g.createLinearGradient(0, cy - R, 0, cy - R * 0.2);
  lt.addColorStop(0, 'rgba(214,236,255,0.10)');
  lt.addColorStop(1, 'rgba(214,236,255,0)');
  g.fillStyle = lt;
  g.fillRect(0, 0, S, S);
  g.restore();
}
