// tulip-box scene, part 1 of 3: helpers, stars, character-art sampling, layout and canvases.
'use strict';

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function smooth(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function hash2(x, y) {
    var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  var RAMP = ' .,:;i!~+*=x#%@&';
  var CELL_ASPECT = 1.14;
  var MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

  var T_COLS = 90, B_COLS = 58, E_COLS = 46, R_COLS = 30;
  var T_ROWS = 106, B_ROWS = 56, E_ROWS = 25, R_ROWS = 35;
  var B_CUT = 0.57; // part of the box image rows that make the lid

  var tulipImg = new Image(), boxImg = new Image(), envImg = new Image(), ringImg = new Image();
  var tulipReady = false, boxReady = false, envReady = false, ringReady = false;
  var tCells = [], bCells = [], eCells = [], rCells = [];
  var bCutRow = 32;

  var sky = document.getElementById('sky');
  var ctx = sky.getContext('2d');
  var ringCv = document.getElementById('ring');
  var rctx = ringCv ? ringCv.getContext('2d') : null;

  var W = 0, H = 0, DPR = 1;
  var boxW = 0, boxH = 0, bouqW = 0, bouqH = 0, envW = 0, envH = 0;
  var stampW = 100, stampH = 112;

  var tFull = null, tDust = null, tMask = null, tTemp = null, tTempCtx = null, tMaskCtx = null;
  var bLidCv = null, bBodyCv = null;
  var eFull = null;
  var rFull = null;

  // ---------- starfield ----------
  var stars = [];
  (function () {
    var rnd = mulberry32(20261225);
    for (var s = 0; s < 300; s++) {
      stars.push({
        x: rnd(), y: rnd(),
        size: 0.5 + rnd() * 1.3,
        phase: rnd() * Math.PI * 2,
        speed: 0.5 + rnd() * 2.0,
        big: rnd() < 0.12,
        warm: rnd() < 0.25,
        bright: 0.3 + rnd() * 0.7
      });
    }
  })();

  function rampChar(b) {
    var i = Math.floor(clamp(b, 0, 0.999) * RAMP.length);
    return RAMP[i];
  }

  // Turn an image into character cells: one char per cell, colored by the pixel.
  function sampleImage(img, cols, baseDelay, delayRows, delaySeed) {
    var rows = Math.max(1, Math.round(cols * (img.naturalHeight / img.naturalWidth) / CELL_ASPECT));
    var oc = document.createElement('canvas');
    oc.width = cols; oc.height = rows;
    var octx = oc.getContext('2d');
    octx.drawImage(img, 0, 0, cols, rows);
    var data = octx.getImageData(0, 0, cols, rows).data;
    var out = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var idx = (r * cols + c) * 4;
        var R = data[idx], G = data[idx + 1], B = data[idx + 2];
        var m = Math.max(R, G, B);
        if (m < 26) continue;
        var val = Math.pow(m / 255, 0.7);
        var seed = hash2(c * 3.1 + 1.7, r * 5.3 + 9.2);
        out.push({
          c: c, r: r, R: R, G: G, B: B, val: val, seed: seed, ch: rampChar(val),
          delay: baseDelay + (r / rows) * delayRows + seed * delaySeed
        });
      }
    }
    return { cells: out, rows: rows };
  }

  function buildTulips() { var res = sampleImage(tulipImg, T_COLS, 0.20, 0.95, 0.55); tCells = res.cells; T_ROWS = res.rows; }
  function buildBox() { var res = sampleImage(boxImg, B_COLS, 0, 0, 0); bCells = res.cells; B_ROWS = res.rows; bCutRow = Math.round(B_ROWS * B_CUT); }
  function buildEnv() { var res = sampleImage(envImg, E_COLS, 0, 0, 0); eCells = res.cells; E_ROWS = res.rows; }
  function buildRing() { var res = sampleImage(ringImg, R_COLS, 0, 0, 0); rCells = res.cells; R_ROWS = res.rows; }

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, w); c.height = Math.max(1, h);
    return c;
  }

  // Draw a list of cells into a colored canvas and (optionally) a pale white ghost canvas.
  function paintCells(list, colored, ghost, cw, ch, fpx, gains) {
    var f = '700 ' + fpx.toFixed(2) + 'px ' + MONO;
    colored.font = f; colored.textAlign = 'center'; colored.textBaseline = 'middle';
    if (ghost) { ghost.font = f; ghost.textAlign = 'center'; ghost.textBaseline = 'middle'; }
    for (var i = 0; i < list.length; i++) {
      var cell = list[i];
      var x = (cell.c + 0.5) * cw;
      var y = (cell.r + 0.55) * ch;
      var rr = clamp(cell.R * gains[0] + gains[1], 0, 255) | 0;
      var gg = clamp(cell.G * gains[2] + gains[3], 0, 255) | 0;
      var bb = clamp(cell.B * gains[4] + gains[5], 0, 255) | 0;
      colored.fillStyle = 'rgb(' + rr + ',' + gg + ',' + bb + ')';
      colored.fillText(cell.ch, x, y);
      if (ghost) {
        ghost.fillStyle = 'rgba(226, 232, 246, ' + (0.20 + 0.45 * cell.val).toFixed(3) + ')';
        ghost.fillText(cell.ch, x, y);
      }
    }
  }

  var GAIN_FLOWER = [1.42, 14, 1.18, 10, 1.18, 10];
  var GAIN_PAPER = [1.06, 10, 1.05, 8, 1.04, 8];
  var GAIN_RING = [1.26, 22, 1.3, 24, 1.36, 28];

  function renderTulipCanvases() {
    var pw = Math.round(bouqW * DPR), ph = Math.round(bouqH * DPR);
    tFull = makeCanvas(pw, ph);
    tDust = makeCanvas(pw, ph);
    tTemp = makeCanvas(pw, ph);
    tTempCtx = tTemp.getContext('2d');
    tMask = makeCanvas(T_COLS, T_ROWS);
    tMaskCtx = tMask.getContext('2d');
    paintCells(tCells, tFull.getContext('2d'), tDust.getContext('2d'), (bouqW / T_COLS) * DPR, (bouqH / T_ROWS) * DPR, (bouqW / T_COLS) * 1.48 * DPR, GAIN_FLOWER);
  }

  function renderBoxCanvases() {
    var pw = Math.round(boxW * DPR), ph = Math.round(boxH * DPR);
    bLidCv = makeCanvas(pw, ph);
    bBodyCv = makeCanvas(pw, ph);
    var lid = [], body = [];
    for (var i = 0; i < bCells.length; i++) {
      if (bCells[i].r < bCutRow) lid.push(bCells[i]); else body.push(bCells[i]);
    }
    var cw = (boxW / B_COLS) * DPR, ch = (boxH / B_ROWS) * DPR, fpx = (boxW / B_COLS) * 1.48 * DPR;
    paintCells(body, bBodyCv.getContext('2d'), null, cw, ch, fpx, GAIN_PAPER);
    paintCells(lid, bLidCv.getContext('2d'), null, cw, ch, fpx, GAIN_PAPER);
  }

  function renderEnvCanvases() {
    var pw = Math.round(envW * DPR), ph = Math.round(envH * DPR);
    eFull = makeCanvas(pw, ph);
    paintCells(eCells, eFull.getContext('2d'), null, (envW / E_COLS) * DPR, (envH / E_ROWS) * DPR, (envW / E_COLS) * 1.48 * DPR, GAIN_PAPER);
  }

  function renderRingCanvases() {
    var rw = stampW * 0.80, rh = rw * (R_ROWS / R_COLS) * CELL_ASPECT;
    var pw = Math.round(rw * DPR), ph = Math.round(rh * DPR);
    rFull = makeCanvas(pw, ph);
    paintCells(rCells, rFull.getContext('2d'), null, (rw / R_COLS) * DPR, (rh / R_ROWS) * DPR, (rw / R_COLS) * 1.48 * DPR, GAIN_RING);
    rFull._cssW = rw; rFull._cssH = rh;
  }

  function layout() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    sky.width = Math.floor(W * DPR);
    sky.height = Math.floor(H * DPR);
    sky.style.width = W + 'px';
    sky.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    boxW = Math.min(W * 0.60, 280); boxH = boxW * (230 / 208);
    bouqW = W * 0.80; bouqH = bouqW * (350 / 260);
    envW = W * 0.37; envH = envW * (120 / 190);

    if (ringCv) {
      stampW = ringCv.clientWidth || 100;
      stampH = ringCv.clientHeight || 112;
      ringCv.width = Math.round(stampW * DPR);
      ringCv.height = Math.round(stampH * DPR);
      if (rctx) rctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    if (tulipReady && tCells.length) renderTulipCanvases();
    if (boxReady && bCells.length) renderBoxCanvases();
    if (envReady && eCells.length) renderEnvCanvases();
    if (ringReady && rCells.length) renderRingCanvases();
  }

  function drawStars(t, overall) {
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i];
      var x = st.x * W, y = st.y * H;
      var tw = 0.5 + 0.5 * Math.sin(st.phase + t * st.speed);
      var a = (0.16 + 0.68 * Math.pow(tw, 2.4)) * st.bright * overall;
      if (a < 0.015) continue;
      var col = st.warm ? '255, 228, 196' : '224, 232, 255';
      if (st.big) {
        var len = 4 + st.size * 3.6 * (0.5 + tw);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var g = ctx.createRadialGradient(x, y, 0, x, y, len * 1.1);
        g.addColorStop(0, 'rgba(' + col + ',' + (a * 0.32) + ')');
        g.addColorStop(1, 'rgba(' + col + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, len * 1.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(' + col + ',' + (a * 0.8) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - len, y); ctx.lineTo(x + len, y);
        ctx.moveTo(x, y - len); ctx.lineTo(x, y + len);
        ctx.stroke();

        ctx.fillStyle = 'rgba(' + col + ',' + Math.min(1, a * 1.15) + ')';
        ctx.beginPath();
        ctx.arc(x, y, st.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(' + col + ',' + a + ')';
        ctx.beginPath();
        ctx.arc(x, y, st.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Image data lives in small text parts (DATA / base64 / END), like marry-me.
  function loadParts(prefix, n, image, type) {
    var parts = [];
    for (var i = 0; i < n; i++) {
      parts.push(fetch('img/' + prefix + i + '.txt').then(function (r) {
        if (!r.ok) throw new Error('load');
        return r.text();
      }));
    }
    Promise.all(parts).then(function (texts) {
      var b64 = '';
      for (var i = 0; i < texts.length; i++) {
        var m = texts[i].match(/DATA\n([\s\S]*?)\nEND/);
        if (m) b64 += m[1].replace(/\s+/g, '');
      }
      image.src = 'data:image/' + type + ';base64,' + b64;
    }).catch(function () {});
  }
  loadParts('t', 5, tulipImg, 'jpeg');
  loadParts('b', 2, boxImg, 'jpeg');
  loadParts('e', 1, envImg, 'jpeg');
  loadParts('r', 4, ringImg, 'jpeg');
