// marry-me scene, part 4 of 6. Loaded in order by index.html; parts share one global scope.
'use strict';

  // ---------- detached ribbon loops ----------
  var RCX = new Float32Array(RIM_N), RCY = new Float32Array(RIM_N);
  var RLX = new Float32Array(RIM_N), RLY = new Float32Array(RIM_N);
  var RRX = new Float32Array(RIM_N), RRY = new Float32Array(RIM_N);
  var TENDRIL_COLS = [[250, 188, 204], [248, 160, 146], [252, 204, 210]];

  // loose curling filaments around the outer petals
  function drawTendril(rose, td, o, t, front) {
    var c = ctx, R = rose.R;
    var op = clamp((o - td.delay) / (1 - td.delay), 0, 1);
    var pe = op * op * (3 - 2 * op);
    if (pe <= 0.002) return;
    var a = td.a + (1 - pe) * td.spin + 0.012 * Math.sin(t * 0.5 + td.ph);
    var sp = td.curl;
    var rIn = R * td.rIn * (0.58 + 0.42 * pe);
    var rOut = R * td.rOut * (0.54 + 0.46 * pe);
    var p0x = Math.cos(a - sp * 0.28) * rIn, p0y = Math.sin(a - sp * 0.28) * rIn;
    var p1x = Math.cos(a - sp * 0.58) * rOut, p1y = Math.sin(a - sp * 0.58) * rOut;
    var p2x = Math.cos(a + sp * 0.34) * rOut * 1.015, p2y = Math.sin(a + sp * 0.34) * rOut * 1.015;
    var p3x = Math.cos(a + sp * 0.72) * rIn * 0.96, p3y = Math.sin(a + sp * 0.72) * rIn * 0.96;
    var shim = Math.sin(t * td.shs + td.shp);
    var col = TENDRIL_COLS[td.colIdx];

    c.save();
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    for (var i = 0; i <= 22; i++) {
      var u = i / 22;
      var wv = Math.sin(Math.PI * u * 1.4 + td.ph) * R * 0.018 * Math.sin(Math.PI * u);
      var x = cubic1(p0x, p1x, p2x, p3x, u) + wv;
      var y = cubic1(p0y, p1y, p2y, p3y, u) - wv;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    var fk = front ? 1.0 : 0.72;
    c.strokeStyle = rgba(col, (0.42 + 0.08 * shim) * fk * (0.65 + 0.35 * pe));
    c.lineWidth = td.w;
    c.stroke();
    c.restore();
  }

  function drawRim(rose, rim, o, t, front) {
    var c = ctx, R = rose.R;
    var op = clamp((o - rim.delay) / (1 - rim.delay), 0, 1);
    var pe = op * op * (3 - 2 * op);
    if (pe <= 0.002) return;

    var a = rim.a + (1 - pe) * rim.spin + 0.012 * Math.sin(t * 0.5 + rim.ph);
    var span = rim.span;
    var rIn = R * rim.rIn * (0.62 + 0.38 * pe);
    var rOut = R * rim.rOut * (0.56 + 0.44 * pe);
    var p0x = Math.cos(a - span * 0.55) * rIn, p0y = Math.sin(a - span * 0.55) * rIn;
    var p1x = Math.cos(a - span * 0.74) * rOut, p1y = Math.sin(a - span * 0.74) * rOut;
    var p2x = Math.cos(a + span * 0.48) * rOut * 1.03, p2y = Math.sin(a + span * 0.48) * rOut * 1.03;
    var p3x = Math.cos(a + span * 0.88) * rIn * 0.91, p3y = Math.sin(a + span * 0.88) * rIn * 0.91;

    var i, u;
    for (i = 0; i < RIM_N; i++) {
      u = i / (RIM_N - 1);
      RCX[i] = cubic1(p0x, p1x, p2x, p3x, u);
      RCY[i] = cubic1(p0y, p1y, p2y, p3y, u);
    }
    var wmul = R * rim.w * (0.50 + 0.50 * pe);
    for (i = 0; i < RIM_N; i++) {
      u = i / (RIM_N - 1);
      var i0 = i > 0 ? i - 1 : 0, i1 = i < RIM_N - 1 ? i + 1 : RIM_N - 1;
      var tx = RCX[i1] - RCX[i0], ty = RCY[i1] - RCY[i0];
      var tl = Math.hypot(tx, ty) || 1;
      var nx = -ty / tl, ny = tx / tl;
      var wave = Math.sin(Math.PI * u);
      var hw = wmul * Math.pow(Math.max(0, wave), 0.42) * (1 + 0.14 * Math.sin(u * 9 + rim.ph));
      var off = R * 0.012 * Math.sin(Math.PI * 1.5 * u + rim.ph) * wave * pe;
      RLX[i] = RCX[i] + nx * (hw + off); RLY[i] = RCY[i] + ny * (hw + off);
      RRX[i] = RCX[i] + nx * (-hw + off); RRY[i] = RCY[i] + ny * (-hw + off);
    }

    var shim = Math.sin(t * rim.shs + rim.shp);
    var fillA = front ? 1.0 : 0.86;
    var closed = (1 - pe) * 0.48;
    var gr = c.createLinearGradient(RCX[0], RCY[0], RCX[RIM_N - 1], RCY[RIM_N - 1]);
    gr.addColorStop(0, rgba(mixc([102, 20, 60], C_SHADE, closed), 0.56 * fillA));
    gr.addColorStop(0.5, rgba(mixc([214, 72, 118], [132, 34, 78], closed * 0.75), 0.50 * fillA));
    gr.addColorStop(1, rgba(mixc([250, 156, 174], [178, 86, 120], closed * 0.65), 0.54 * fillA));

    c.globalCompositeOperation = 'source-over';
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(RLX[0], RLY[0]);
    for (i = 1; i < RIM_N; i++) c.lineTo(RLX[i], RLY[i]);
    for (i = RIM_N - 2; i >= 0; i--) c.lineTo(RRX[i], RRY[i]);
    c.closePath();
    c.fillStyle = gr;
    c.fill();
    c.strokeStyle = 'rgba(58,6,32,0.30)';
    c.lineWidth = 5.8;
    c.stroke();

    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = 'rgba(250,162,194,' + ((0.38 + 0.04 * shim) * fillA).toFixed(3) + ')';
    c.lineWidth = 3.1;
    c.stroke();
    c.strokeStyle = 'rgba(255,224,226,' + ((0.70 + 0.055 * shim) * fillA).toFixed(3) + ')';
    c.lineWidth = 0.97;
    c.stroke();
    c.globalCompositeOperation = 'source-over';
  }

  // ---------- glowing peach cores ----------
  function drawCore(rose, o, t, pres) {
    var c = ctx, R = rose.R;
    var on = (0.16 + 0.84 * smooth(0.30, 1, o)) * (0.7 + 0.3 * pres);
    var pulse = 1 + 0.045 * Math.sin(t * 1.9 + rose.seed * 0.7);
    var cr = R * 0.47 * pulse;
    var i, k;

    c.save();
    c.globalCompositeOperation = 'lighter';
    var g = c.createRadialGradient(0, 0, 0, 0, 0, cr);
    g.addColorStop(0, 'rgba(255,204,150,' + (0.50 * on).toFixed(3) + ')');
    g.addColorStop(0.22, 'rgba(255,152,108,' + (0.42 * on).toFixed(3) + ')');
    g.addColorStop(0.55, 'rgba(224,70,104,' + (0.22 * on).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(120,20,60,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, cr, 0, TAU); c.fill();

    c.lineCap = 'round'; c.lineJoin = 'round';
    // spiral stamens
    for (i = 0; i < rose.core.length; i++) {
      var s = rose.core[i];
      var r1 = R * s.r1 * (0.45 + 0.55 * o);
      var r0 = R * s.r0 * (0.7 + 0.3 * o);
      c.beginPath();
      for (k = 0; k <= 13; k++) {
        var u = k / 13;
        var rr = r0 + (r1 - r0) * Math.pow(u, 0.82);
        var aa = s.a0 + s.dir * (s.turns * TAU * u + 0.22 * Math.sin(u * 4.2 + s.ph)) + 0.05 * Math.sin(t * s.sp + s.ph) * u;
        var x = Math.cos(aa) * rr;
        var y = Math.sin(aa) * rr * 0.94;
        if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      var col = CORE_COLS[s.ci];
      c.strokeStyle = rgba(mixc(col, [255, 142, 106], 0.32), s.al * 0.62 * on);
      c.lineWidth = s.lw * (0.75 + 0.25 * o);
      c.stroke();
    }
    // ruffled inner petal rings
    var rings = [0.125, 0.19, 0.255, 0.31];
    for (var q = 0; q < rings.length; q++) {
      var rad = R * rings[q] * (0.42 + 0.58 * o);
      c.beginPath();
      for (k = 0; k <= 48; k++) {
        var ang = k / 48 * TAU;
        var wob = 1 + 0.075 * Math.sin(ang * (5 + q) + q * 1.7 + t * 0.35 + rose.seed) +
                     0.04 * Math.sin(ang * 2 - q * 2.1 + t * 0.22);
        var rx = Math.cos(ang) * rad * wob;
        var ry = Math.sin(ang) * rad * wob * 0.95;
        if (k === 0) c.moveTo(rx, ry); else c.lineTo(rx, ry);
      }
      c.closePath();
      c.strokeStyle = rgba(mixc(q % 2 === 0 ? [255, 200, 158] : [255, 146, 152], [255, 134, 108], 0.32), (0.23 - q * 0.028) * on);
      c.lineWidth = 1.25 - q * 0.12;
      c.stroke();
    }
    // hot little heart
    var hg = c.createRadialGradient(0, 0, 0, 0, 0, R * 0.052);
    hg.addColorStop(0, 'rgba(255,224,178,' + (0.38 * on).toFixed(3) + ')');
    hg.addColorStop(0.45, 'rgba(255,172,120,' + (0.24 * on).toFixed(3) + ')');
    hg.addColorStop(1, 'rgba(255,145,115,0)');
    c.fillStyle = hg;
    c.beginPath(); c.arc(0, 0, R * 0.052, 0, TAU); c.fill();
    c.restore();
  }

  // ---------- flower assembly ----------
  function drawRose(rose, t, fade) {
    var o = openAt(t, rose), pres = presenceAt(t, rose);
    if (pres <= 0.002) return;
    var c = ctx;
    var breath = Math.sin(t * 1.25 + rose.seed * 0.13);
    var cx = rose.cx + Math.sin(t * 0.45 + rose.seed) * 2.0;
    var cy = rose.cy + Math.cos(t * 0.37 + rose.seed * 1.7) * 1.8;

    c.save();
    c.globalAlpha = fade * pres;
    c.translate(cx, cy);
    c.rotate(rose.tilt + 0.013 * Math.sin(t * 0.33 + rose.seed * 0.7));
    var sc = (0.80 + 0.20 * smooth(0, 1, pres)) * (1 + 0.008 * breath) * (0.90 + 0.10 * easeOut(o));
    c.scale(sc, sc);

    var i;
    for (i = 0; i < rose.tendrils.length; i++) if (!rose.tendrils[i].front) drawTendril(rose, rose.tendrils[i], o, t, false);
    for (i = 0; i < rose.rims.length; i++) if (!rose.rims[i].front) drawRim(rose, rose.rims[i], o, t, false);
    for (i = 0; i < rose.petals.length; i++) drawPetal(rose, rose.petals[i], o, t);
    for (i = 0; i < rose.rims.length; i++) if (rose.rims[i].front) drawRim(rose, rose.rims[i], o, t, true);
    for (i = 0; i < rose.tendrils.length; i++) if (rose.tendrils[i].front) drawTendril(rose, rose.tendrils[i], o, t, true);
    drawCore(rose, o, t, pres);
    c.restore();
  }
