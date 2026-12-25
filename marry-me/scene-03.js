// marry-me scene, part 3 of 6. Loaded in order by index.html; parts share one global scope.
'use strict';

  // ---------- stems ----------
  function drawStems(t) {
    var c = ctx;
    c.save();
    setArtTransform();
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (var si = 0; si < STEMS.length; si++) {
      var st = STEMS[si];
      var g = smooth(st.delay, st.delay + 0.96, t);
      if (g <= 0.003) continue;
      var steps = Math.max(6, Math.round(64 * g));
      for (var j = 0; j < 9; j++) {
        var cj = STEM_COLS[j];
        c.beginPath();
        for (var i = 0; i <= steps; i++) {
          var u = g * i / steps;
          var b = cubic2(st.p, u);
          var e = 0.002;
          var b1 = cubic2(st.p, Math.min(1, u + e));
          var b0 = cubic2(st.p, Math.max(0, u - e));
          var tx = b1[0] - b0[0], ty = b1[1] - b0[1];
          var tl = Math.hypot(tx, ty) || 1;
          var nx = -ty / tl, ny = tx / tl;
          var off = ((j / 4) - 1) * st.width * (0.82 + 0.18 * g) +
                    Math.sin(u * 7.5 + j * 1.17 + si * 1.9) * st.wav * (0.35 + 0.65 * u);
          var x = b[0] + nx * off, y = b[1] + ny * off;
          if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.strokeStyle = rgba3(cj[0], cj[1], cj[2], (j === 4 ? 0.86 : 0.70 + (j % 3) * 0.05));
        c.lineWidth = STEM_W[j];
        c.stroke();
      }
      // faint glow along the bundle
      c.save();
      c.globalCompositeOperation = 'lighter';
      var lg = c.createLinearGradient(st.p[0][0], st.p[0][1], st.p[3][0], st.p[3][1]);
      lg.addColorStop(0, 'rgba(255,140,150,0.075)');
      lg.addColorStop(1, 'rgba(255,140,150,0.02)');
      c.strokeStyle = lg;
      c.lineWidth = st.width * 1.55 + 6;
      c.beginPath();
      for (var k = 0; k <= steps; k += 2) {
        var bb = cubic2(st.p, g * k / steps);
        if (k === 0) c.moveTo(bb[0], bb[1]); else c.lineTo(bb[0], bb[1]);
      }
      c.stroke();
      c.restore();
    }
    c.restore();
  }

  // ---------- leaves ----------
  function drawLeaves(t) {
    var c = ctx;
    for (var li = 0; li < LEAVES.length; li++) {
      var lf = LEAVES[li];
      var g = smooth(lf.delay, lf.delay + 0.88, t);
      if (g <= 0.003) continue;
      var bx = lf.b[0], by = lf.b[1];
      var tx = lerp(bx, lf.t[0], g), ty = lerp(by, lf.t[1], g);
      var dx = tx - bx, dy = ty - by;
      var L = Math.hypot(dx, dy) || 1;
      var nx = -dy / L, ny = dx / L;
      var w = lf.w * (0.52 + 0.48 * g);
      var q1x = bx + dx * 0.42 + nx * w, q1y = by + dy * 0.42 + ny * w;
      var q2x = bx + dx * 0.42 - nx * w, q2y = by + dy * 0.42 - ny * w;
      var mx = bx + dx * 0.5 + nx * w * 0.12, my = by + dy * 0.5 + ny * w * 0.12;
      var dk = lf.dark;

      c.save();
      c.globalCompositeOperation = 'lighter';
      c.beginPath();
      c.moveTo(bx, by); c.quadraticCurveTo(q1x, q1y, tx, ty); c.quadraticCurveTo(q2x, q2y, bx, by);
      c.closePath();
      c.strokeStyle = 'rgba(74,140,112,0.035)';
      c.lineWidth = 15;
      c.stroke();

      c.globalCompositeOperation = 'source-over';
      var gr = c.createLinearGradient(bx, by, tx, ty);
      gr.addColorStop(0, rgba3((17 + 6 * li) * (1 - dk * 0.4), (52 + 7 * li) * (1 - dk * 0.3), (41 + 5 * li), 0.90));
      gr.addColorStop(0.52, rgba3((28 + 6 * li) * (1 - dk * 0.4), (80 + 7 * li) * (1 - dk * 0.3), (61 + 5 * li), 0.86));
      gr.addColorStop(1, rgba3((38 + 6 * li) * (1 - dk * 0.4), (96 + 7 * li) * (1 - dk * 0.3), (72 + 5 * li), 0.78));
      c.fillStyle = gr;
      c.fill();
      c.strokeStyle = 'rgba(156,210,180,0.32)';
      c.lineWidth = 1.15;
      c.stroke();

      // veins
      c.save();
      c.clip();
      c.globalCompositeOperation = 'lighter';
      c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(mx, my, tx, ty);
      c.strokeStyle = 'rgba(198,236,210,0.44)';
      c.lineWidth = 1.5;
      c.stroke();
      c.beginPath();
      var vs = [0.20, 0.36, 0.52, 0.68, 0.82];
      for (var v = 0; v < vs.length; v++) {
        var u = vs[v], u2 = Math.min(1, u + 0.17);
        var px = quad1(bx, mx, tx, u), py = quad1(by, my, ty, u);
        c.moveTo(px, py);
        c.lineTo(quad1(bx, q1x, tx, u2), quad1(by, q1y, ty, u2));
        c.moveTo(px, py);
        c.lineTo(quad1(bx, q2x, tx, u2), quad1(by, q2y, ty, u2));
      }
      c.strokeStyle = 'rgba(176,224,194,0.23)';
      c.lineWidth = 0.95;
      c.stroke();
      c.restore();
      c.restore();
    }
  }

  // ---------- petal rendering ----------
  function drawPetal(rose, p, o, t) {
    var c = ctx, R = rose.R;
    var op = clamp((o - p.delay) / (1 - p.delay), 0, 1);
    var pe = op * op * (3 - 2 * op);
    var pePow = Math.pow(pe, 0.82);

    var r1 = R * p.len * (0.44 + 0.56 * pePow);
    var r0 = R * (0.022 + p.r0 * pe);
    var hwMax = R * p.w * (0.40 + 0.60 * Math.pow(pe, 0.76));
    var bend = p.bend * (0.30 + 0.70 * pe);
    var ang = p.angle + (1 - pe) * p.spiral + 0.018 * Math.sin(t * 0.55 + p.wob);

    var Cx = p.Cx, Cy = p.Cy, Lx = p.Lx, Ly = p.Ly, Rx = p.Rx, Ry = p.Ry;
    var i, s, rho, a;

    for (i = 0; i < PN; i++) {
      s = SS[i];
      rho = r0 + (r1 - r0) * Math.pow(s, 1.05);
      a = ang + bend * (s - 0.42) * (0.62 + 0.38 * s) + 0.03 * Math.sin(s * 5.2 + p.ph2) * s;
      Cx[i] = Math.cos(a) * rho;
      Cy[i] = Math.sin(a) * rho;
    }

    // normals and edges
    for (i = 0; i < PN; i++) {
      s = SS[i];
      var i0 = i > 0 ? i - 1 : 0, i1 = i < PN - 1 ? i + 1 : PN - 1;
      var tx = Cx[i1] - Cx[i0], ty = Cy[i1] - Cy[i0];
      var tl = Math.hypot(tx, ty) || 1;
      var nx = -ty / tl, ny = tx / tl;
      var wave = Math.sin(Math.PI * s);
      var prof = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 1.28))), 0.60);
      var ruff = p.ruffle * Math.sin(p.rf * Math.PI * s + p.ph2) * wave;
      var hw = hwMax * prof * (1 + ruff * 0.55);
      var off = R * p.ruffle * 0.42 * Math.sin(p.rf * Math.PI * s + p.ph2 + 1.3) * wave * pe;
      Lx[i] = Cx[i] + nx * (hw + off); Ly[i] = Cy[i] + ny * (hw + off);
      Rx[i] = Cx[i] + nx * (-hw + off); Ry[i] = Cy[i] + ny * (-hw + off);
    }

    var layer = p.layer;
    var shim = Math.sin(t * p.shs + p.shp);
    var br = 1 + 0.055 * shim;

    var outerK = 1 - 0.34 * (1 - Math.min(1, layer / 0.62));
    var cBase = mixc(mixc(C_DEEP, C_CRIMSON, 0.25 + 0.55 * layer), C_PINK, 0.06 + 0.20 * layer);
    var cMid = mixc(C_PINK, mixc(C_HOT, C_PEACH, 0.50), 0.10 + 0.46 * layer);
    var paleTarget = mixc(mixc(C_PALE, C_PEACH, 0.26 + 0.20 * layer), C_CREAM, 0.32 * layer);
    var cTip = mixc(mixc(C_HOT, C_PINK, 0.35), paleTarget, 0.30 + 0.58 * layer);
    cMid = scaleCol(cMid, outerK * 0.88);
    cTip = scaleCol(cTip, outerK * 0.90);
    var closed = (1 - pe) * 0.55;
    cBase = mixc(cBase, C_SHADE, closed * 0.80);
    cMid = mixc(cMid, [140, 40, 82], closed * 0.62);
    cTip = mixc(cTip, [178, 86, 118], closed * 0.50);
    cTip = scaleCol(cTip, br);
    cMid = scaleCol(cMid, br * 0.985);

    // body
    var tipx = Cx[PN - 1], tipy = Cy[PN - 1];
    var gr = c.createLinearGradient(Cx[0], Cy[0], tipx, tipy);
    gr.addColorStop(0, rgba(cBase, 0.84 + 0.04 * layer));
    gr.addColorStop(0.42, rgba(cMid, 0.72 + 0.05 * layer));
    gr.addColorStop(0.80, rgba(mixc(cMid, cTip, 0.65), 0.71 + 0.05 * layer));
    gr.addColorStop(1, rgba(cTip, 0.74 + 0.06 * layer));

    c.globalCompositeOperation = 'source-over';
    c.beginPath();
    c.moveTo(Lx[0], Ly[0]);
    for (i = 1; i < PN; i++) c.lineTo(Lx[i], Ly[i]);
    for (i = PN - 2; i >= 0; i--) c.lineTo(Rx[i], Ry[i]);
    c.closePath();
    c.fillStyle = gr;
    c.fill();

    // woven threads (clipped to the petal)
    c.save();
    c.clip();
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';

    var crossA = 0.060 + 0.034 * (shim * 0.5 + 0.5) + 0.016 * layer;
    c.beginPath();
    for (i = 3; i <= PN - 3; i++) {
      c.moveTo(Lx[i], Ly[i]);
      c.lineTo(Rx[i], Ry[i]);
    }
    c.strokeStyle = 'rgba(255,232,234,' + crossA.toFixed(3) + ')';
    c.lineWidth = 0.72;
    c.stroke();

    var vlist = [0.10, 0.26, 0.42, 0.58, 0.74, 0.90];
    var longA = 0.052 + 0.024 * (shim * 0.5 + 0.5) + 0.018 * layer;
    c.beginPath();
    for (var vi = 0; vi < vlist.length; vi++) {
      var vv = vlist[vi];
      for (i = 1; i < PN - 1; i++) {
        var xx = Rx[i] + (Lx[i] - Rx[i]) * vv;
        var yy = Ry[i] + (Ly[i] - Ry[i]) * vv;
        if (i === 1) c.moveTo(xx, yy); else c.lineTo(xx, yy);
      }
    }
    c.strokeStyle = 'rgba(255,224,228,' + longA.toFixed(3) + ')';
    c.lineWidth = 0.72;
    c.stroke();
    c.restore();

    // dark inner lip, then the glowing ribbon edges
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(Lx[0], Ly[0]);
    for (i = 1; i < PN; i++) c.lineTo(Lx[i], Ly[i]);
    for (i = PN - 2; i >= 0; i--) c.lineTo(Rx[i], Ry[i]);
    c.closePath();
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = 'rgba(58,6,32,0.36)';
    c.lineWidth = 6.6;
    c.stroke();

    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = 'rgba(250,160,194,' + (0.36 + 0.045 * shim).toFixed(3) + ')';
    c.lineWidth = 3.3;
    c.stroke();
    c.strokeStyle = 'rgba(255,226,228,' + (0.66 + 0.06 * shim).toFixed(3) + ')';
    c.lineWidth = 1.0;
    c.stroke();
    c.globalCompositeOperation = 'source-over';
  }
