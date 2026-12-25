// marry-me scene, part 5 of 6. Loaded in order by index.html; parts share one global scope.
'use strict';

  // ---------- the diamond ring ----------
  function fillPoly(p, style) {
    var c = ctx;
    c.beginPath();
    c.moveTo(p[0][0], p[0][1]);
    for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
    c.closePath();
    c.fillStyle = style;
    c.fill();
  }
  function strokePoly(p, style, width) {
    var c = ctx;
    c.beginPath();
    c.moveTo(p[0][0], p[0][1]);
    for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
    c.closePath();
    c.strokeStyle = style;
    c.lineWidth = width;
    c.stroke();
  }

  // polished white-gold band
  function drawBand(t) {
    var c = ctx, RB = RING.RB, RI = RING.RI;
    var mid = (RB + RI) * 0.5, rw = RB - RI;

    // soft glow hugging the band
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    c.beginPath(); c.arc(0, 0, mid, 0, TAU);
    c.strokeStyle = 'rgba(150,190,255,0.055)'; c.lineWidth = rw * 2.2; c.stroke();
    c.strokeStyle = 'rgba(220,235,255,0.07)'; c.lineWidth = rw * 1.15; c.stroke();
    c.restore();

    // metal annulus
    var g = c.createLinearGradient(-RB, -RB, RB, RB);
    g.addColorStop(0.00, 'rgba(250,252,255,0.98)');
    g.addColorStop(0.14, 'rgba(214,224,238,0.98)');
    g.addColorStop(0.30, 'rgba(248,250,255,0.98)');
    g.addColorStop(0.46, 'rgba(150,164,186,0.98)');
    g.addColorStop(0.56, 'rgba(236,242,250,0.98)');
    g.addColorStop(0.72, 'rgba(255,253,248,0.98)');
    g.addColorStop(0.86, 'rgba(168,180,200,0.98)');
    g.addColorStop(1.00, 'rgba(240,246,255,0.98)');
    c.globalCompositeOperation = 'source-over';
    c.beginPath();
    c.arc(0, 0, RB, 0, TAU);
    c.arc(0, 0, RI, 0, TAU, true);
    c.fillStyle = g;
    c.fill('evenodd');

    // bevels: bright outer rim, dark inner lip, inner highlight
    c.beginPath(); c.arc(0, 0, RB - 1.6, 0, TAU);
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2.2; c.stroke();
    c.beginPath(); c.arc(0, 0, RI + 2.0, 0, TAU);
    c.strokeStyle = 'rgba(36,48,72,0.55)'; c.lineWidth = 4.4; c.stroke();
    c.beginPath(); c.arc(0, 0, RI + 5.2, 0, TAU);
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.6; c.stroke();

    // highlights and a slow traveling sheen
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    var ha = -2.25 + 0.16 * Math.sin(t * 0.5);
    c.beginPath(); c.arc(0, 0, mid + 1, ha, ha + 0.62);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = rw * 0.22; c.stroke();
    var hb = 0.72 + 0.18 * Math.sin(t * 0.43 + 1.9);
    c.beginPath(); c.arc(0, 0, mid - 3, hb, hb + 0.42);
    c.strokeStyle = 'rgba(255,252,244,0.55)'; c.lineWidth = rw * 0.16; c.stroke();
    var sa = (t * 0.55) % TAU;
    for (var k = 0; k < 3; k++) {
      var a0 = sa - k * 0.10;
      c.beginPath(); c.arc(0, 0, mid, a0, a0 + 0.34 * (1 - k * 0.25));
      c.strokeStyle = 'rgba(255,255,255,' + (0.20 - k * 0.055).toFixed(3) + ')';
      c.lineWidth = rw * (0.5 - k * 0.1);
      c.stroke();
    }
    c.restore();
  }

  // tapered four-point sparkle glint
  function drawGlint(c, x, y, size, alpha, rot) {
    if (alpha <= 0.01 || size <= 0.5) return;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalCompositeOperation = 'lighter';
    var halo = c.createRadialGradient(0, 0, 0, 0, 0, size * 0.8);
    halo.addColorStop(0, 'rgba(255,255,255,' + (0.62 * alpha).toFixed(3) + ')');
    halo.addColorStop(0.35, 'rgba(205,228,255,' + (0.22 * alpha).toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(160,200,255,0)');
    c.fillStyle = halo;
    c.beginPath(); c.arc(0, 0, size * 0.8, 0, TAU); c.fill();

    function ray(len, wid) {
      var gr = c.createLinearGradient(-len, 0, len, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(0.28, 'rgba(232,244,255,' + (0.55 * alpha).toFixed(3) + ')');
      gr.addColorStop(0.5, 'rgba(255,255,255,' + (0.96 * alpha).toFixed(3) + ')');
      gr.addColorStop(0.72, 'rgba(232,244,255,' + (0.55 * alpha).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gr;
      c.beginPath();
      c.moveTo(-len, 0);
      c.quadraticCurveTo(0, -wid, len, 0);
      c.quadraticCurveTo(0, wid, -len, 0);
      c.fill();
    }
    ray(size, size * 0.135);
    c.rotate(Math.PI / 2);
    ray(size * 0.86, size * 0.135);
    c.restore();
  }

  var GLINTS = [
    { x: -0.62 * RING.RT, y: -0.55 * RING.RT, s: 46, sp: 2.1, ph: 0.3, rot: 0.15, base: 0.26 },
    { x: 0.82 * RING.RT, y: -0.18 * RING.RT, s: 32, sp: 1.7, ph: 2.1, rot: -0.2, base: 0.10 },
    { x: 0.16 * RING.RT, y: 0.62 * RING.RT, s: 28, sp: 2.5, ph: 4.0, rot: 0.3, base: 0.08 },
    { x: -0.92 * RING.RG, y: 0.10 * RING.RG, s: 36, sp: 1.4, ph: 1.2, rot: 0.0, base: 0.20 },
    { x: 0.50 * RING.RG, y: -0.72 * RING.RG, s: 26, sp: 2.9, ph: 5.2, rot: 0.4, base: 0.10 },
    { x: -0.30 * RING.RG, y: 0.86 * RING.RG, s: 22, sp: 2.2, ph: 3.1, rot: -0.15, base: 0.08 }
  ];

  // faceted brilliant-cut gemstone with prongs and glints
  function drawGem(t, rp) {
    var c = ctx, RG = RING.RG, RT = RING.RT;
    var i, shim, lum, col;
    var pulse = 0.85 + 0.15 * Math.sin(t * 1.3 + 0.6);

    // soft bloom
    c.save();
    c.globalCompositeOperation = 'lighter';
    var bg = c.createRadialGradient(0, 0, RG * 0.2, 0, 0, RG * 2.1);
    bg.addColorStop(0, 'rgba(214,232,255,' + (0.29 * pulse).toFixed(3) + ')');
    bg.addColorStop(0.34, 'rgba(170,205,255,' + (0.17 * pulse).toFixed(3) + ')');
    bg.addColorStop(0.68, 'rgba(140,170,240,' + (0.055 * pulse).toFixed(3) + ')');
    bg.addColorStop(1, 'rgba(120,150,230,0)');
    c.fillStyle = bg;
    c.beginPath(); c.arc(0, 0, RG * 2.1, 0, TAU); c.fill();
    c.restore();

    // base disc under the facets
    c.globalCompositeOperation = 'source-over';
    var dg = c.createRadialGradient(-RT * 0.3, -RT * 0.35, RT * 0.1, 0, 0, RG);
    dg.addColorStop(0, 'rgba(255,255,255,0.98)');
    dg.addColorStop(0.55, 'rgba(214,232,252,0.97)');
    dg.addColorStop(1, 'rgba(150,184,226,0.97)');
    c.fillStyle = dg;
    c.beginPath(); c.arc(0, 0, RG, 0, TAU); c.fill();

    // crown facets: kites, stars and girdle triangles
    c.lineJoin = 'round';
    for (i = 0; i < 8; i++) {
      lum = KITE_L[i] + 0.065 * Math.sin(t * 1.55 + F_PH[i]);
      fillPoly(KITES[i], rgba(gemCol(lum), 0.96));
      strokePoly(KITES[i], 'rgba(255,255,255,0.50)', 1.1);

      lum = STAR_L[i] + 0.05 * Math.sin(t * 1.9 + F_PH[i] + 1.1);
      fillPoly(STARS[i], rgba(gemCol(lum), 0.97));
      strokePoly(STARS[i], 'rgba(255,255,255,0.56)', 1.15);

      lum = TRI_L[i] + 0.06 * Math.sin(t * 1.7 + F_PH[i] + 2.3);
      fillPoly(GTRIS[i], rgba(gemCol(lum), 0.95));
      strokePoly(GTRIS[i], 'rgba(255,255,255,0.42)', 1.0);
    }

    // fire: cool cyan and warm pink tints drifting over the crown
    c.save();
    c.beginPath(); c.arc(0, 0, RG - 0.5, 0, TAU); c.clip();
    c.globalCompositeOperation = 'lighter';
    var fa = 0.10 + 0.075 * Math.sin(t * 0.9 + 0.4);
    var fg = c.createLinearGradient(-RG, RG, RG, -RG);
    fg.addColorStop(0, 'rgba(110,200,255,' + Math.max(0, fa).toFixed(3) + ')');
    fg.addColorStop(0.5, 'rgba(255,255,255,0)');
    fg.addColorStop(1, 'rgba(255,168,224,' + Math.max(0, 0.11 - fa * 0.6).toFixed(3) + ')');
    c.fillStyle = fg;
    c.fillRect(-RG, -RG, RG * 2, RG * 2);
    c.restore();

    // table facet
    var tg = c.createRadialGradient(-RT * 0.28, -RT * 0.3, RT * 0.06, 0, 0, RT * 1.05);
    tg.addColorStop(0, 'rgba(255,255,255,0.99)');
    tg.addColorStop(0.5, 'rgba(240,248,255,0.97)');
    tg.addColorStop(1, 'rgba(203,226,250,0.96)');
    c.globalCompositeOperation = 'source-over';
    fillPoly(GEM_T, tg);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.beginPath();
    for (i = 0; i < 8; i++) { c.moveTo(0, 0); c.lineTo(GEM_T[i][0], GEM_T[i][1]); }
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.1; c.stroke();
    c.beginPath();
    for (i = 0; i < 8; i++) {
      var a = i * TAU / 8 + TAU / 16;
      var x = Math.cos(a) * RT * 0.52, y = Math.sin(a) * RT * 0.52;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath();
    c.strokeStyle = 'rgba(186,214,246,0.55)'; c.lineWidth = 1.0; c.stroke();
    c.restore();
    strokePoly(GEM_T, 'rgba(255,255,255,0.92)', 1.7);

    // girdle rim
    c.globalCompositeOperation = 'source-over';
    c.beginPath(); c.arc(0, 0, RG, 0, TAU);
    c.strokeStyle = 'rgba(255,255,255,0.88)'; c.lineWidth = 2.2; c.stroke();
    c.beginPath(); c.arc(0, 0, RG - 2.4, 0, TAU);
    c.strokeStyle = 'rgba(104,140,196,0.42)'; c.lineWidth = 1.1; c.stroke();

    // six silver prongs
    var P_ANG = [-90, -30, 30, 90, 150, 210];
    for (i = 0; i < 6; i++) {
      c.save();
      c.rotate(P_ANG[i] * Math.PI / 180);
      c.translate(RG - 1, 0);
      var pg = c.createLinearGradient(0, -9, 0, 9);
      pg.addColorStop(0, 'rgba(255,255,255,0.98)');
      pg.addColorStop(0.38, 'rgba(222,230,242,0.98)');
      pg.addColorStop(0.72, 'rgba(138,150,172,0.98)');
      pg.addColorStop(1, 'rgba(228,236,248,0.98)');
      c.fillStyle = pg;
      c.beginPath(); c.ellipse(0, 0, 13.5, 8.6, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(58,72,98,0.55)'; c.lineWidth = 1.1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.88)';
      c.beginPath(); c.ellipse(-2.4, -2.5, 6.2, 2.5, 0, 0, TAU); c.fill();
      c.restore();
    }

    // bright pale sparkle glints
    for (i = 0; i < GLINTS.length; i++) {
      var gl = GLINTS[i];
      var w = 0.5 + 0.5 * Math.sin(t * gl.sp + gl.ph);
      var al = (gl.base + (1 - gl.base) * Math.pow(w, 2.3)) * rp;
      var sz = gl.s * (0.62 + 0.52 * w);
      drawGlint(c, gl.x, gl.y, sz, al, gl.rot + 0.08 * Math.sin(t * 0.6 + gl.ph));
    }
  }

  function drawRing(t, fade) {
    var rp = ringPresence(t);
    if (rp <= 0.003) return;
    var c = ctx, RB = RING.RB;
    var rise = ringRise(t);
    var breath = Math.sin(t * 1.15 + 0.8);
    var cx = RING.x + Math.sin(t * 0.43 + 1.3) * 2.2;
    var cy = RING.y + rise + Math.sin(t * 0.85 + 0.4) * 5.5;
    var sc = (0.84 + 0.16 * easeOut(smooth(0.7, 3.3, t))) * 1.05 * (1 + 0.014 * breath);
    var tilt = -0.075 + 0.028 * Math.sin(t * 0.37 + 0.9);

    c.save();
    c.globalAlpha = fade * rp;
    c.translate(cx, cy);
    c.rotate(tilt);
    c.scale(sc, sc);
    drawBand(t);
    c.save();
    c.translate(0, -RB + 8);
    drawGem(t, rp);
    c.restore();
    c.restore();
  }
