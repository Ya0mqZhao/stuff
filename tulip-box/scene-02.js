// tulip-box scene, part 2 of 2: stages, box lid, tulips bloom, envelope, letter and ring stamp.
'use strict';

  function lerp(a, b, t) { return a + (b - a) * t; }

  // tapered four-point sparkle glint
  function drawGlint(c, x, y, size, alpha, rot) {
    if (alpha <= 0.01 || size <= 0.5) return;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalCompositeOperation = 'lighter';
    var halo = c.createRadialGradient(0, 0, 0, 0, 0, size * 0.8);
    halo.addColorStop(0, 'rgba(255,255,255,' + (0.60 * alpha).toFixed(3) + ')');
    halo.addColorStop(0.35, 'rgba(205,228,255,' + (0.22 * alpha).toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(160,200,255,0)');
    c.fillStyle = halo;
    c.beginPath(); c.arc(0, 0, size * 0.8, 0, Math.PI * 2); c.fill();
    var gr = c.createLinearGradient(-size, 0, size, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(0.28, 'rgba(232,244,255,' + (0.55 * alpha).toFixed(3) + ')');
    gr.addColorStop(0.5, 'rgba(255,255,255,' + (0.96 * alpha).toFixed(3) + ')');
    gr.addColorStop(0.72, 'rgba(232,244,255,' + (0.55 * alpha).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr;
    for (var k = 0; k < 2; k++) {
      var len = k === 0 ? size : size * 0.86;
      var wid = size * 0.135;
      c.beginPath();
      c.moveTo(-len, 0);
      c.quadraticCurveTo(0, -wid, len, 0);
      c.quadraticCurveTo(0, wid, -len, 0);
      c.fill();
      c.rotate(Math.PI / 2);
    }
    c.restore();
  }

  // ---------- state ----------
  var state = 0;      // 0 closed box, 1 bouquet + envelope, 2 letter open
  var pOpen = 0;      // 0..1 box opening and bouquet rising
  var pLetter = 0;    // 0..1 letter open
  var tGlobal = 0;
  var frameCount = 0;
  var lastNow = 0;
  var hintText = '';

  var hintEl = document.getElementById('hint');
  var replayEl = document.getElementById('replay');
  var letterEl = document.getElementById('letter');

  // ---------- positions ----------
  function boxRect() {
    var k = smooth(0, 1, pOpen);
    var cx = W / 2, cy = lerp(H * 0.47, H * 0.655, k);
    return { cx: cx, cy: cy, x: cx - boxW / 2, y: cy - boxH / 2, w: boxW, h: boxH };
  }
  function envRect() {
    var cx = W / 2, cy = H * 0.855;
    return { cx: cx, cy: cy, x: cx - envW / 2, y: cy - envH / 2, w: envW, h: envH };
  }

  // ---------- tulips ----------
  function drawTulips(t) {
    if (!tFull || pOpen <= 0.002) return;
    var a = smooth(0, 0.22, pOpen);
    var dim = 1 - 0.86 * pLetter;
    var rise = smooth(0.06, 0.78, pOpen);
    var tO = pOpen * 1.9;
    var x = W / 2 - bouqW / 2;
    var y = H * 0.445 - bouqH / 2 + (1 - easeOut(rise)) * 64;

    // warm glow behind the bouquet
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var gg = ctx.createRadialGradient(W / 2, H * 0.40, bouqW * 0.08, W / 2, H * 0.40, bouqW * 0.78);
    gg.addColorStop(0, 'rgba(255, 214, 196, ' + (0.13 * a * dim).toFixed(3) + ')');
    gg.addColorStop(1, 'rgba(255, 180, 160, 0)');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(W / 2, H * 0.40, bouqW * 0.78, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // white starlight ghost chars, fading as the colors arrive
    var ghost = smooth(0.10, 0.34, pOpen) * (1 - 0.50 * smooth(0.55, 1.5, tO));
    if (ghost > 0.01 && tDust) {
      ctx.globalAlpha = a * dim * ghost;
      ctx.drawImage(tDust, x, y, bouqW, bouqH);
    }

    // colored chars fill in, from the stems up, with a little random order
    var mdata = tMaskCtx.createImageData(T_COLS, T_ROWS);
    var md = mdata.data;
    var started = false;
    for (var i = 0; i < tCells.length; i++) {
      var cell = tCells[i];
      var fill = smooth(cell.delay, cell.delay + 0.75, tO);
      if (fill <= 0) continue;
      started = true;
      var p = (cell.r * T_COLS + cell.c) * 4;
      md[p] = 255; md[p + 1] = 255; md[p + 2] = 255;
      md[p + 3] = Math.round(fill * 255);
    }
    if (started) {
      tMaskCtx.putImageData(mdata, 0, 0);
      tTempCtx.clearRect(0, 0, tTemp.width, tTemp.height);
      tTempCtx.globalCompositeOperation = 'source-over';
      tTempCtx.drawImage(tFull, 0, 0);
      tTempCtx.globalCompositeOperation = 'destination-in';
      tTempCtx.imageSmoothingEnabled = false;
      tTempCtx.drawImage(tMask, 0, 0, tTemp.width, tTemp.height);
      tTempCtx.globalCompositeOperation = 'source-over';
      tTempCtx.imageSmoothingEnabled = true;
      ctx.globalAlpha = a * dim;
      ctx.drawImage(tTemp, x, y, bouqW, bouqH);
    }

    // white bloom flashes over the tulips, twinkling softly once open
    var bloomA = smooth(0.45, 1.0, pOpen) * 0.9 * a * dim;
    if (bloomA > 0.01) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 ' + ((bouqW / T_COLS) * 1.05).toFixed(2) + 'px ' + MONO;
      var cw = bouqW / T_COLS, ch = bouqH / T_ROWS;
      for (var q = 0; q < 70; q++) {
        var k = Math.floor(t * 7 + q * 1.31);
        var h = hash2(q * 2.17 + 0.4, k * 3.3);
        var h2 = hash2(q * 5.71 + 1.3, k * 1.9);
        if (h2 > 0.42) continue;
        var sc = tCells[Math.floor(h * tCells.length)];
        var tw = Math.abs(Math.sin(k * 1.7 + q));
        var al = Math.pow(tw, 5) * bloomA;
        if (al < 0.22) continue;
        ctx.shadowColor = 'rgba(255, 238, 238, 0.95)';
        ctx.shadowBlur = 6 + 8 * al;
        ctx.fillStyle = 'rgba(255, 250, 248, ' + Math.min(1, 0.5 + al).toFixed(3) + ')';
        ctx.fillText(sc.ch, x + (sc.c + 0.5) * cw, y + (sc.r + 0.55) * ch);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // ---------- box ----------
  function drawBox() {
    if (!bLidCv || !bBodyCv) return;
    var r = boxRect();
    var dim = 1 - 0.86 * pLetter;
    var lid = easeOut(smooth(0.02, 0.78, pOpen));
    var lift = lid * 96, rot = -0.24 * lid, shift = -40 * lid;
    // the lid and the body fade away together, so the whole box goes
    var lidA = 1 - smooth(0.40, 0.80, pOpen);
    var bodyA = lidA;

    // body grows a little taller as the lid leaves, so the bouquet comes out of a full box
    var stretch = 1 + 0.28 * smooth(0.2, 0.8, pOpen);
    if (bodyA > 0.004) {
      ctx.save();
      ctx.globalAlpha = dim * bodyA;
      ctx.translate(0, r.y + r.h);
      ctx.scale(1, stretch);
      ctx.drawImage(bBodyCv, r.x, -r.h, r.w, r.h);
      ctx.restore();
    }
    ctx.save();
    if (lidA > 0.004) {
      var pivX = r.cx, pivY = r.y + r.h * B_CUT;
      ctx.globalAlpha = dim * lidA;
      ctx.save();
      ctx.translate(pivX + shift, pivY - lift);
      ctx.rotate(rot);
      ctx.translate(-pivX, -pivY);
      ctx.drawImage(bLidCv, r.x, r.y, r.w, r.h);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- envelope ----------
  function drawEnv() {
    if (!eFull) return;
    var pe = smooth(0.62, 1.0, pOpen);
    if (pe <= 0.004) return;
    var r = envRect();
    var dy = (1 - easeOut(pe)) * 30;
    var dim = 1 - 0.92 * pLetter;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var g = ctx.createRadialGradient(r.cx, r.cy, envW * 0.05, r.cx, r.cy, envW * 0.62);
    g.addColorStop(0, 'rgba(255, 222, 186, ' + (0.16 * pe * dim).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255, 190, 140, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(r.cx, r.cy, envW * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = pe * dim;
    ctx.drawImage(eFull, r.x, r.y + dy, r.w, r.h);
    ctx.globalAlpha = 1;
  }
