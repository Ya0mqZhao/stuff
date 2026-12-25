// marry-me scene, part 2 of 2: bouquet reveal, glowing ring overlay, proposal text and main loop.
'use strict';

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

  // glints on the ring: fx, fy are fractions of the ring image (gem is top centre)
  var GLINTS = [
    { fx: 0.492, fy: 0.160, s: 0.30, sp: 2.3, ph: 0.4, rot: 0.10, base: 0.36 },
    { fx: 0.385, fy: 0.112, s: 0.18, sp: 1.6, ph: 2.0, rot: -0.20, base: 0.18 },
    { fx: 0.600, fy: 0.142, s: 0.17, sp: 2.8, ph: 4.1, rot: 0.25, base: 0.16 },
    { fx: 0.300, fy: 0.200, s: 0.14, sp: 2.0, ph: 1.1, rot: 0.00, base: 0.14 },
    { fx: 0.155, fy: 0.600, s: 0.13, sp: 1.4, ph: 3.3, rot: 0.00, base: 0.16 },
    { fx: 0.830, fy: 0.640, s: 0.13, sp: 2.5, ph: 5.4, rot: 0.00, base: 0.14 }
  ];

  function ringState(t) {
    var up = smooth(1.9, 3.4, t);
    var down = smooth(DURATION - 1.35, DURATION - 0.45, t);
    var rp = up * (1 - down);
    var rise = (1 - easeOut(smooth(1.9, 3.5, t))) * 26 + down * 14;
    var sc = 0.86 + 0.14 * easeOut(smooth(1.9, 3.4, t));
    var bob = Math.sin(t * 1.15 + 0.5) * 2.2;
    var cx = gridX + gridW * 0.5 + Math.sin(t * 0.42 + 1.1) * 1.5;
    var cy = gridY + gridH * 0.468 + rise + bob;
    return { rp: rp, sc: sc, cx: cx, cy: cy };
  }

  // the diamond ring: character-art ring, soft halo, bright sparkle glints
  function drawRing(t, fade) {
    if (!ringReady || !ringCanvas) return;
    var st = ringState(t);
    var rp = st.rp;
    if (rp <= 0.004) return;
    var c = ctx;
    var rw = ringW * st.sc, rh = ringH * st.sc;
    var rx = st.cx - rw * 0.5, ry = st.cy - rh * 0.5;
    var pulse = 0.86 + 0.14 * Math.sin(t * 1.5 + 0.4);
    var gx = rx + rw * 0.493, gy = ry + rh * 0.165;

    // soft dark backing so the ring reads clearly against the roses
    c.save();
    c.translate(st.cx, st.cy);
    c.scale(1, 1.12);
    var dg = c.createRadialGradient(0, 0, rw * 0.10, 0, 0, rw * 0.62);
    dg.addColorStop(0, 'rgba(0,0,0,' + (0.50 * rp * fade).toFixed(3) + ')');
    dg.addColorStop(0.62, 'rgba(0,0,0,' + (0.32 * rp * fade).toFixed(3) + ')');
    dg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = dg;
    c.beginPath(); c.arc(0, 0, rw * 0.62, 0, Math.PI * 2); c.fill();
    c.restore();

    // cool white halo glow
    c.save();
    c.globalCompositeOperation = 'lighter';
    var hg = c.createRadialGradient(gx, gy, rw * 0.05, gx, gy, rw * 0.95);
    hg.addColorStop(0, 'rgba(206,226,255,' + (0.34 * rp * pulse * fade).toFixed(3) + ')');
    hg.addColorStop(0.4, 'rgba(150,180,250,' + (0.13 * rp * pulse * fade).toFixed(3) + ')');
    hg.addColorStop(1, 'rgba(100,130,230,0)');
    c.fillStyle = hg;
    c.beginPath(); c.arc(gx, gy, rw * 0.95, 0, Math.PI * 2); c.fill();
    c.restore();

    // white starlight ghost chars, then the colored character-art ring
    c.globalAlpha = fade * rp * (0.62 + 0.16 * Math.sin(t * 2.1));
    c.drawImage(ringDust, rx, ry, rw, rh);
    c.globalAlpha = fade * rp * smooth(2.1, 3.5, t);
    c.drawImage(ringCanvas, rx, ry, rw, rh);
    c.globalAlpha = 1;

    // a few white chars flash on the gem, as in the rose-day bloom
    var rb = smooth(2.5, 4.2, t) * rp * fade;
    if (rb > 0.02 && ringCells.length) {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '700 ' + (fontPx * 1.05).toFixed(2) + 'px ' + MONO;
      var cw = rw / RING_COLS, ch = rh / RING_ROWS;
      for (var q = 0; q < 16; q++) {
        var k = Math.floor(t * 6 + q * 1.53);
        var h = hash2(q * 2.31 + 0.7, k * 3.1);
        var h2 = hash2(q * 4.9 + 1.9, k * 2.3);
        if (h2 > 0.5) continue;
        var sc = ringCells[Math.floor(h * ringCells.length)];
        if (sc.r > RING_ROWS * 0.30) continue;
        var tw = Math.abs(Math.sin(k * 1.9 + q));
        var a = Math.pow(tw, 4) * rb;
        if (a < 0.22) continue;
        c.save();
        c.shadowColor = 'rgba(240, 246, 255, 0.95)';
        c.shadowBlur = 5 + 7 * a;
        c.fillStyle = 'rgba(250, 252, 255, ' + Math.min(1, 0.55 + 0.6 * a).toFixed(3) + ')';
        c.fillText(sc.ch, rx + (sc.c + 0.5) * cw, ry + (sc.r + 0.55) * ch);
        c.restore();
      }
    }

    // bright sparkle glints
    for (var i = 0; i < GLINTS.length; i++) {
      var gl = GLINTS[i];
      var w = 0.5 + 0.5 * Math.sin(t * gl.sp + gl.ph);
      var al = fade * rp * (gl.base + (1 - gl.base) * Math.pow(w, 2.2));
      var sz = gl.s * rw * (0.70 + 0.46 * w);
      drawGlint(c, rx + gl.fx * rw, ry + gl.fy * rh, sz, al, gl.rot + 0.07 * Math.sin(t * 0.6 + gl.ph));
    }
  }

  // bouquet: white starlight ghost, then cells fill in with color, then bloom flashes
  function drawBouquet(t, fade) {
    if (!bouquetReady || !cells.length) return;
    var c = ctx;
    var ghost = 1 - 0.55 * smooth(2.0, 6.2, t);
    c.globalAlpha = fade * ghost;
    c.drawImage(dustCanvas, gridX, gridY, gridW, gridH);
    c.globalAlpha = fade;

    var mdata = mctx.createImageData(COLS, ROWS);
    var md = mdata.data;
    var started = false;
    for (var i = 0; i < cells.length; i++) {
      var cell = cells[i];
      var fill = smooth(cell.delay, cell.delay + 1.1, t);
      if (fill <= 0) continue;
      started = true;
      var p = (cell.r * COLS + cell.c) * 4;
      md[p] = 255; md[p + 1] = 255; md[p + 2] = 255;
      md[p + 3] = Math.round(fill * 255);
    }
    if (started) {
      mctx.putImageData(mdata, 0, 0);
      var tctx = tempCanvas._ctx;
      tctx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
      tctx.globalCompositeOperation = 'source-over';
      tctx.drawImage(fullCanvas, 0, 0);
      tctx.globalCompositeOperation = 'destination-in';
      tctx.imageSmoothingEnabled = false;
      tctx.drawImage(maskCanvas, 0, 0, tempCanvas.width, tempCanvas.height);
      tctx.globalCompositeOperation = 'source-over';
      tctx.imageSmoothingEnabled = true;
      c.globalAlpha = fade;
      c.drawImage(tempCanvas, gridX, gridY, gridW, gridH);
    }

    // white starlight bloom: random chars flash bright over the bouquet
    var bloom = smooth(1.4, 5.6, t);
    if (bloom > 0.01) {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '700 ' + (fontPx * 1.05).toFixed(2) + 'px ' + MONO;
      var cw = gridW / COLS, ch = gridH / ROWS;
      for (var q = 0; q < 70; q++) {
        var k = Math.floor(t * 9 + q * 1.31);
        var h = hash2(q * 2.17 + 0.4, k * 3.3);
        var h2 = hash2(q * 5.71 + 1.3, k * 1.9);
        if (h2 > 0.42) continue;
        var idx = Math.floor(h * cells.length);
        var sc = cells[idx];
        var tw = Math.abs(Math.sin(k * 1.7 + q));
        var a = Math.pow(tw, 5) * bloom;
        if (a < 0.25) continue;
        var px = gridX + (sc.c + 0.5) * cw;
        var py = gridY + (sc.r + 0.55) * ch;
        c.save();
        c.shadowColor = 'rgba(255, 238, 238, 0.95)';
        c.shadowBlur = 6 + 8 * a;
        c.fillStyle = 'rgba(255, 250, 248, ' + (fade * Math.min(1, 0.5 + a)).toFixed(3) + ')';
        c.fillText(sc.ch, px, py);
        c.restore();
      }
    }
    c.globalAlpha = 1;
  }

  // ---------- proposal text ----------
  function updateText(t, fade) {
    var tin = smooth(1.9, 3.7, t);
    var tout = 1 - smooth(DURATION - 1.75, DURATION - 0.85, t);
    var op = tin * tout * fade;
    var y = (1 - easeOut(tin)) * 16 - (1 - tout) * 8;
    proposalEl.style.opacity = op.toFixed(3);
    proposalEl.style.transform = 'translate(-50%, -50%) translateY(' + y.toFixed(2) + 'px)';
  }

  // ---------- main loop, freeze hook ----------
  var startTime = performance.now();
  var frameCount = 0;
  var manualT = null;
  try {
    var params = new URLSearchParams(window.location.search);
    if (params.has('t')) {
      var qv = parseFloat(params.get('t'));
      if (isFinite(qv)) manualT = ((qv % DURATION) + DURATION) % DURATION;
    }
  } catch (e) { manualT = null; }

  function render(t) {
    var intro = smooth(0, 0.7, t);
    var outro = 1 - smooth(DURATION - 0.9, DURATION - 0.08, t);
    var fade = intro * outro;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    drawStars(t, fade);
    drawBouquet(t, fade);
    drawRing(t, fade);

    var vg = ctx.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.28, W / 2, H * 0.45, Math.max(W, H) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    updateText(t, fade);
    frameCount++;
  }

  function tick(now) {
    if (manualT === null) {
      var t = (((now - startTime) / 1000) % DURATION + DURATION) % DURATION;
      render(t);
    }
    requestAnimationFrame(tick);
  }

  // small public hook, also handy for previews with ?t=7
  window.__marryMe = {
    get frame() { return frameCount; },
    get time() { return manualT !== null ? manualT : (((performance.now() - startTime) / 1000) % DURATION); },
    renderAt: function (t) { render(((t % DURATION) + DURATION) % DURATION); },
    stop: function () { manualT = typeof arguments[0] === 'number' ? arguments[0] : 0; render(manualT); }
  };

  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', function () { setTimeout(layout, 140); });
  bouquet.onload = function () {
    buildCells();
    bouquetReady = true;
    layout();
    setTimeout(layout, 60);
    if (manualT !== null) render(manualT);
  };
  ring.onload = function () {
    buildRingCells();
    ringReady = true;
    layout();
    setTimeout(layout, 60);
    if (manualT !== null) render(manualT);
  };
  layout();
  if (manualT !== null) render(manualT);
  requestAnimationFrame(tick);
