// marry-me scene, part 6 of 6. Loaded in order by index.html; parts share one global scope.
'use strict';

  // facet brightness patterns (kite, star, girdle triangle) and shimmer phases
  var KITE_L = [0.97, 0.78, 0.92, 0.74, 0.96, 0.80, 0.90, 0.76];
  var STAR_L = [0.86, 0.98, 0.88, 0.96, 0.84, 0.99, 0.90, 0.95];
  var TRI_L = [0.70, 0.88, 0.74, 0.84, 0.78, 0.90, 0.72, 0.86];
  var F_PH = [0.3, 1.4, 2.5, 3.6, 4.7, 5.8, 0.9, 2.0];

  // ---------- drifting cross sparkles ----------
  var SPARKS = [];
  function buildSparks() {
    SPARKS = [];
    var rng = mulberry32(70331);
    var i, x, y, a, rad;
    for (i = 0; i < 48; i++) {
      if (i < 16) {
        // orbiting the ring
        a = rng() * TAU;
        rad = 235 + rng() * 210;
        x = RING.x + Math.cos(a) * rad;
        y = RING.y - 70 + Math.sin(a) * rad * 0.9;
      } else if (i < 34) {
        // hugging the roses
        var fl = ROSES[(i - 16) % ROSES.length];
        a = rng() * TAU;
        rad = fl.R * (0.92 + rng() * 0.45);
        x = fl.cx + Math.cos(a) * rad;
        y = fl.cy + Math.sin(a) * rad * 0.93;
      } else {
        // floating through the whole scene
        x = 70 + rng() * 860;
        y = (0.06 + rng() * 0.86) * M.H;
      }
      x = clamp(x, 22, 978);
      y = clamp(y, 30, M.H - 30);
      var cross = i % 3 !== 0;
      var life = 5.0 + rng() * 4.2;
      SPARKS.push({
        x: x, y: y, cross: cross,
        size: cross ? 3.2 + rng() * 5.4 : 0.9 + rng() * 1.2,
        life: life, off: rng() * life, ph: rng() * TAU,
        tw: 1.3 + rng() * 2.0, amp: 7 + rng() * 16, rise: 24 + rng() * 50,
        dx: -16 + rng() * 32,
        col: i % 4 === 0 ? [214, 230, 255] : (i % 5 === 0 ? [255, 214, 224] : [255, 240, 230])
      });
    }
  }

  function drawSparkles(t) {
    var c = ctx;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    for (var i = 0; i < SPARKS.length; i++) {
      var s = SPARKS[i];
      var l = ((t + s.off) % s.life) / s.life;
      var env = Math.pow(Math.max(0, Math.sin(Math.PI * l)), 0.62);
      var tw = 0.5 + 0.5 * Math.sin(t * s.tw + s.ph);
      var al = env * (0.30 + 0.70 * tw * tw);
      if (al <= 0.025) continue;
      var x = s.x + Math.sin(l * TAU + s.ph) * s.amp + l * s.dx;
      var y = s.y - l * s.rise + Math.sin(l * TAU * 1.4 + s.ph * 1.7) * s.amp * 0.42;
      var col = s.col;
      var gl = s.cross ? s.size * 3.5 : s.size * 4.2;
      var g = c.createRadialGradient(x, y, 0, x, y, gl);
      g.addColorStop(0, rgba3(col[0], col[1], col[2], 0.34 * al));
      g.addColorStop(0.45, rgba3(col[0], col[1], col[2], 0.10 * al));
      g.addColorStop(1, rgba3(col[0], col[1], col[2], 0));
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, gl, 0, TAU); c.fill();

      if (s.cross) {
        var len = s.size * (0.78 + 0.36 * tw);
        var len2 = len * 0.92;
        c.strokeStyle = rgba3(col[0], col[1], col[2], 0.88 * al);
        c.lineWidth = 1.05;
        c.beginPath();
        c.moveTo(x - len, y); c.lineTo(x + len, y);
        c.moveTo(x, y - len2); c.lineTo(x, y + len2);
        c.stroke();
        c.strokeStyle = rgba3(col[0], col[1], col[2], 0.26 * al);
        c.lineWidth = 0.9;
        var d = len * 0.34;
        c.beginPath();
        c.moveTo(x - d, y - d); c.lineTo(x + d, y + d);
        c.moveTo(x - d, y + d); c.lineTo(x + d, y - d);
        c.stroke();
        c.fillStyle = rgba3(255, 248, 238, 0.92 * al);
        c.beginPath(); c.arc(x, y, 1.15, 0, TAU); c.fill();
      } else {
        c.fillStyle = rgba3(col[0], col[1], col[2], 0.88 * al);
        c.beginPath(); c.arc(x, y, s.size, 0, TAU); c.fill();
      }
    }
    c.restore();
  }

  // ---------- transforms, layout, resize ----------
  function setArtTransform() {
    var d = M.dpr, s = M.s;
    ctx.setTransform(d * s, 0, 0, d * s, 0, 0);
  }
  function setPixelTransform() {
    var d = M.dpr;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function layout() {
    var H = M.H;
    var Hc = H * 0.47;
    var rem = H - Hc;
    RING.y = Hc + 52;
    for (var i = 0; i < ROSES.length; i++) {
      ROSES[i].cx = ROSES[i].fx * VW;
      ROSES[i].cy = Hc + rem * ROSES[i].fy;
    }
    buildStems();
    buildAtmosphere();
    buildSparks();
  }

  function measure() {
    var rr = reel.getBoundingClientRect();
    var w = Math.max(1, rr.width), h = Math.max(1, rr.height);
    var dpr = Math.min(window.devicePixelRatio || 1, 1.6) * qual;
    cv.width = Math.max(1, Math.round(w * dpr));
    cv.height = Math.max(1, Math.round(h * dpr));
    M.w = w; M.h = h; M.dpr = dpr;
    M.s = w / VW;
    M.H = h / w * VW;
    layout();

    // Scale the proposal text to fit the screen width, whatever serif font is used.
    var fs = clamp(w * 0.086, 24, 56);
    proposalEl.style.fontSize = fs.toFixed(2) + 'px';
    var tw = proposalEl.getBoundingClientRect().width;
    if (tw > w * 0.90) {
      fs = Math.max(18, fs * (w * 0.90) / tw);
      proposalEl.style.fontSize = fs.toFixed(2) + 'px';
    }
    proposalEl.style.top = (h * 0.155).toFixed(1) + 'px';

    // Resizing the backing store clears it, so repaint a paused preview.
    if (manualT !== null && typeof render === 'function') render(manualT);
  }

  // ---------- proposal text ----------
  function updateText(t, fade) {
    var tin = smooth(1.90, 3.70, t);
    var tout = 1 - smooth(13.45, 14.35, t);
    var op = tin * tout * fade;
    var y = (1 - easeOut(tin)) * 18 - (1 - tout) * 10;
    proposalEl.style.opacity = op.toFixed(3);
    proposalEl.style.transform = 'translate(-50%, -50%) translateY(' + y.toFixed(2) + 'px)';
  }

  // ---------- main loop ----------
  var startTime = performance.now();
  var frameCount = 0;
  var manualT = null;
  try {
    var params = new URLSearchParams(window.location.search);
    if (params.has('t')) {
      var qv = parseFloat(params.get('t'));
      if (isFinite(qv)) manualT = ((qv % LOOP) + LOOP) % LOOP;
    }
  } catch (e) { manualT = null; }

  function render(t) {
    var c = ctx;
    setPixelTransform();
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#000';
    c.fillRect(0, 0, M.w, M.h);

    var fade = smooth(0, 0.35, t) * (1 - smooth(14.45, 14.95, t));
    c.globalAlpha = fade;

    setArtTransform();
    drawBackdrop(t);
    drawHalos(t);

    drawStems(t);
    drawLeaves(t);
    for (var i = 0; i < ROSES.length; i++) drawRose(ROSES[i], t, fade);
    drawRing(t, fade);
    drawSparkles(t);

    setPixelTransform();
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    updateText(t, fade);
    frameCount++;
  }

  var lastFrameAt = 0, emaMs = 16, slowFrames = 0, lastQualAt = -9999;
  function tick(now) {
    if (manualT === null) {
      var t = (((now - startTime) / 1000) % LOOP + LOOP) % LOOP;
      var prev = lastFrameAt;
      render(t);
      lastFrameAt = now;
      // If a device struggles, trade a little sharpness for smooth motion.
      if (prev > 0 && now - lastQualAt > 450) {
        var dt = now - prev;
        if (dt < 400) emaMs = emaMs * 0.86 + dt * 0.14;
        slowFrames++;
        if (slowFrames >= 12) {
          if (emaMs > 27 && qual > 0.70) {
            qual = Math.max(0.70, qual * 0.82);
            measure();
            lastQualAt = now;
            emaMs = 18;
          }
          slowFrames = 0;
        }
      }
    }
    requestAnimationFrame(tick);
  }

  // small public hook, also handy for previews with ?t=5
  window.__marryMe = {
    get frame() { return frameCount; },
    get time() { return manualT !== null ? manualT : (((performance.now() - startTime) / 1000) % LOOP); },
    get quality() { return +qual.toFixed(2); },
    get dpr() { return +M.dpr.toFixed(2); },
    renderAt: function (t) { render(((t % LOOP) + LOOP) % LOOP); },
    stop: function () { manualT = typeof arguments[0] === 'number' ? arguments[0] : 0; render(manualT); }
  };

  measure();
  if (manualT !== null) render(manualT);
  else render(0);
  window.addEventListener('resize', measure);
  window.addEventListener('orientationchange', function () { setTimeout(measure, 120); });
  if (window.ResizeObserver) {
    try { new ResizeObserver(measure).observe(reel); } catch (e) {}
  }
  requestAnimationFrame(tick);
