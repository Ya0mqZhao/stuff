// marry-me scene, part 1 of 2: helpers, stars, character-art sampling, layout and canvases.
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

  var COLS = 100;
  var CELL_ASPECT = 1.14;
  var DURATION = 13;
  var RAMP = " .,:;i!~+*=x#%@&";
  var RING_COLS = 42;
  var MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

  var bouquet = new Image();
  var ring = new Image();
  var bouquetReady = false, ringReady = false;
  var cells = [], ringCells = [];
  var ROWS = 130, RING_ROWS = 50;

  var sky = document.getElementById('sky');
  var ctx = sky.getContext('2d');
  var proposalEl = document.getElementById('proposal');
  var W = 0, H = 0, DPR = 1;
  var cellW = 10, cellH = 12, gridX = 0, gridY = 0, gridW = 0, gridH = 0, fontPx = 11;
  var ringW = 0, ringH = 0;

  var fullCanvas = null, dustCanvas = null, tempCanvas = null, maskCanvas = null, mctx = null;
  var ringCanvas = null, ringDust = null;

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

  function buildCells() {
    var res = sampleImage(bouquet, COLS, 0.9, 2.3, 0.95);
    cells = res.cells;
    ROWS = res.rows;
  }
  function buildRingCells() {
    var res = sampleImage(ring, RING_COLS, 0, 0, 0);
    ringCells = res.cells;
    RING_ROWS = res.rows;
  }

  // Draw one set of cells into a colored canvas and a pale white starlight ghost canvas.
  function paintCells(list, cwPx, chPx, fpx, colored, ghost, gainR, gainG, gainB) {
    var fontStr = '700 ' + fpx.toFixed(2) + 'px ' + MONO;
    colored.font = fontStr; colored.textAlign = 'center'; colored.textBaseline = 'middle';
    ghost.font = fontStr; ghost.textAlign = 'center'; ghost.textBaseline = 'middle';
    for (var i = 0; i < list.length; i++) {
      var cell = list[i];
      var x = (cell.c + 0.5) * cwPx;
      var y = (cell.r + 0.55) * chPx;
      var rr = clamp(cell.R * gainR[0] + gainR[1], 0, 255) | 0;
      var gg = clamp(cell.G * gainG[0] + gainG[1], 0, 255) | 0;
      var bb = clamp(cell.B * gainB[0] + gainB[1], 0, 255) | 0;
      colored.fillStyle = 'rgb(' + rr + ',' + gg + ',' + bb + ')';
      colored.fillText(cell.ch, x, y);
      var da = (0.20 + 0.45 * cell.val).toFixed(3);
      ghost.fillStyle = 'rgba(226, 232, 246, ' + da + ')';
      ghost.fillText(cell.ch, x, y);
    }
  }

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, w); c.height = Math.max(1, h);
    return c;
  }

  function renderBouquetCanvases() {
    var pw = Math.max(1, Math.round(gridW * DPR));
    var ph = Math.max(1, Math.round(gridH * DPR));
    fullCanvas = makeCanvas(pw, ph);
    dustCanvas = makeCanvas(pw, ph);
    tempCanvas = makeCanvas(pw, ph);
    tempCanvas._ctx = tempCanvas.getContext('2d');
    maskCanvas = makeCanvas(COLS, ROWS);
    mctx = maskCanvas.getContext('2d');
    var cwPx = (gridW / COLS) * DPR;
    var chPx = (gridH / ROWS) * DPR;
    paintCells(cells, cwPx, chPx, fontPx * DPR,
      fullCanvas.getContext('2d'), dustCanvas.getContext('2d'), [1.42, 14], [1.18, 10], [1.18, 10]);
  }

  function renderRingCanvases() {
    var pw = Math.max(1, Math.round(ringW * DPR));
    var ph = Math.max(1, Math.round(ringH * DPR));
    ringCanvas = makeCanvas(pw, ph);
    ringDust = makeCanvas(pw, ph);
    var cwPx = (ringW / RING_COLS) * DPR;
    var chPx = (ringH / RING_ROWS) * DPR;
    paintCells(ringCells, cwPx, chPx, fontPx * DPR,
      ringCanvas.getContext('2d'), ringDust.getContext('2d'), [1.26, 22], [1.3, 24], [1.36, 28]);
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

    var topPad = Math.max(108, H * 0.138);
    var bottomPad = Math.max(16, H * 0.03);
    var availW = W * 0.96;
    var availH = Math.max(180, H - topPad - bottomPad);
    cellW = Math.min(availW / COLS, availH / (ROWS * CELL_ASPECT));
    cellH = cellW * CELL_ASPECT;
    fontPx = cellW * 1.48;
    gridW = cellW * COLS;
    gridH = cellH * ROWS;
    gridX = (W - gridW) / 2;
    gridY = topPad + Math.max(0, (availH - gridH) * 0.42);
    ringW = RING_COLS * cellW;
    ringH = RING_ROWS * cellH;

    // Scale the proposal text to fit the screen width, whatever serif font is used.
    var fs = clamp(W * 0.086, 24, 56);
    proposalEl.style.fontSize = fs.toFixed(2) + 'px';
    var tw = proposalEl.getBoundingClientRect().width;
    if (tw > W * 0.90) {
      fs = Math.max(18, fs * (W * 0.90) / tw);
      proposalEl.style.fontSize = fs.toFixed(2) + 'px';
    }
    proposalEl.style.top = (H * 0.086).toFixed(1) + 'px';

    if (bouquetReady && cells.length) renderBouquetCanvases();
    if (ringReady && ringCells.length) renderRingCanvases();
    if (manualT !== null) render(manualT);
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

  // Image data lives in small text parts (DATA / base64 / END), like rose-day.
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
  loadParts('p', 6, bouquet, 'jpeg');
  loadParts('r', 4, ring, 'jpeg');
