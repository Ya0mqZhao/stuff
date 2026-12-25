// tulip-box scene, part 3 of 3: petals, ring stamp, hints, input, loop and stage hook.
'use strict';

  // ---------- floating petals ----------
  function drawPetals(t) {
    if (pOpen <= 0.62) return;
    var pa = smooth(0.62, 1.0, pOpen) * (1 - 0.86 * pLetter);
    if (pa <= 0.01) return;
    var period = H * 0.72;
    for (var i = 0; i < 12; i++) {
      var h1 = hash2(i * 1.7 + 0.3, 3.1), h2 = hash2(i * 2.3 + 0.9, 7.7), h3 = hash2(i * 3.9 + 1.1, 1.3);
      var speed = 15 + h2 * 16;
      var yy = (t * speed + h3 * period) % period;
      var y = H * 0.24 + yy;
      var x = W * (0.16 + 0.68 * h1) + Math.sin(t * (0.5 + h3 * 0.8) + i * 1.9) * (12 + h1 * 16);
      var al = pa * Math.sin(Math.PI * yy / period) * 0.62;
      if (al <= 0.01) continue;
      var col = h2 < 0.3 ? '255,170,186' : (h2 < 0.55 ? '255,198,150' : (h2 < 0.78 ? '255,232,150' : '250,110,110'));
      var sz = 3.0 + h1 * 2.6;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * (0.8 + h3) + i * 2.1);
      ctx.globalAlpha = al;
      ctx.fillStyle = 'rgba(' + col + ', 0.9)';
      ctx.beginPath();
      ctx.ellipse(0, 0, sz * 1.5, sz * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // ---------- ring stamp on the letter ----------
  function drawRingStamp() {
    if (!rctx || !ringCv) return;
    rctx.clearRect(0, 0, stampW, stampH);
    var a = smooth(0.5, 0.95, pLetter);
    if (a <= 0.01 || !rFull) return;
    var rw = rFull._cssW, rh = rFull._cssH;
    var rx = (stampW - rw) / 2, ry = (stampH - rh) / 2;
    var gx = rx + rw * 0.492, gy = ry + rh * 0.162;
    var pulse = 0.82 + 0.18 * Math.sin(tGlobal * 2.1 + 0.6);

    rctx.save();
    rctx.globalCompositeOperation = 'lighter';
    var hg = rctx.createRadialGradient(gx, gy, rw * 0.04, gx, gy, rw * 0.72);
    hg.addColorStop(0, 'rgba(205,226,255,' + (0.34 * pulse * a).toFixed(3) + ')');
    hg.addColorStop(0.45, 'rgba(140,175,250,' + (0.12 * pulse * a).toFixed(3) + ')');
    hg.addColorStop(1, 'rgba(90,120,220,0)');
    rctx.fillStyle = hg;
    rctx.beginPath(); rctx.arc(gx, gy, rw * 0.72, 0, Math.PI * 2); rctx.fill();
    rctx.restore();

    rctx.globalAlpha = a;
    rctx.drawImage(rFull, rx, ry, rw, rh);
    rctx.globalAlpha = 1;

    var gl = [
      { fx: 0.492, fy: 0.160, s: 0.32, sp: 2.3, ph: 0.4, rot: 0.1, base: 0.38 },
      { fx: 0.385, fy: 0.112, s: 0.19, sp: 1.6, ph: 2.0, rot: -0.2, base: 0.18 },
      { fx: 0.600, fy: 0.142, s: 0.18, sp: 2.8, ph: 4.1, rot: 0.25, base: 0.16 }
    ];
    for (var i = 0; i < gl.length; i++) {
      var q = gl[i];
      var ww = 0.5 + 0.5 * Math.sin(tGlobal * q.sp + q.ph);
      var al = a * (q.base + (1 - q.base) * Math.pow(ww, 2.2));
      var sz = q.s * rw * (0.72 + 0.44 * ww);
      drawGlint(rctx, rx + q.fx * rw, ry + q.fy * rh, sz, al, q.rot);
    }
  }

  // ---------- DOM: hints, replay button, letter ----------
  function updateDom() {
    var lp = smooth(0, 1, pLetter);
    letterEl.style.opacity = lp.toFixed(3);
    letterEl.style.transform = 'translateX(-50%) translateY(' + ((1 - easeOut(lp)) * 46).toFixed(2) + 'px) scale(' + (0.94 + 0.06 * easeOut(lp)).toFixed(4) + ')';

    var txt = '', a = 0;
    if (state === 0) {
      txt = 'tap the box';
      a = (1 - smooth(0, 0.15, pOpen)) * smooth(0.5, 1.4, tGlobal);
    } else if (state === 1) {
      txt = 'tap the letter';
      a = smooth(0.86, 0.99, pOpen) * (1 - smooth(0.2, 0.5, pLetter));
    } else {
      txt = 'tap the letter to close';
      a = smooth(0.75, 0.98, pLetter) * 0.9;
    }
    if (txt !== hintText) { hintText = txt; hintEl.textContent = txt; }
    hintEl.style.opacity = (a * (0.74 + 0.26 * Math.sin(tGlobal * 3.2))).toFixed(3);
    replayEl.style.opacity = state >= 1 ? '0.88' : '0';
    replayEl.style.pointerEvents = state >= 1 ? 'auto' : 'none';
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    drawStars(tGlobal, 1 - 0.86 * pLetter);
    drawTulips(tGlobal);
    drawBox();
    drawEnv();
    drawPetals(tGlobal);

    var vg = ctx.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.30, W / 2, H * 0.46, Math.max(W, H) * 0.82);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.52)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    updateDom();
    drawRingStamp();
  }

  // ---------- input ----------
  function onPointerDown(e) {
    if (e.target && e.target.closest && e.target.closest('#replay')) return;
    var x = e.clientX, y = e.clientY;
    if (state === 0) {
      var b = boxRect(), pad = 30;
      if (x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad) state = 1;
    } else if (state === 1) {
      if (pOpen > 0.8) {
        var r = envRect(); pad = 24;
        if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) state = 2;
      }
    } else if (state === 2) {
      if (pLetter > 0.8) {
        var lr = letterEl.getBoundingClientRect();
        if (x >= lr.left - 10 && x <= lr.right + 14 && y >= lr.top - 10 && y <= lr.bottom + 30) state = 1;
      }
    }
  }
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  replayEl.addEventListener('click', function (e) { e.stopPropagation(); state = 0; });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') state = 0;
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); state = state < 2 ? state + 1 : 1; }
  });

  // ---------- loop, stage hook ----------
  function frame(now) {
    if (!lastNow) lastNow = now;
    var dt = clamp((now - lastNow) / 1000, 0, 0.05);
    lastNow = now;
    tGlobal += dt;
    var openSpeed = state >= 1 ? 1 / 1.7 : 1 / 1.0;
    var letterSpeed = state >= 2 ? 1 / 0.55 : 1 / 0.35;
    if (state >= 1) pOpen = Math.min(1, pOpen + dt * openSpeed); else pOpen = Math.max(0, pOpen - dt * openSpeed);
    if (state >= 2) pLetter = Math.min(1, pLetter + dt * letterSpeed); else pLetter = Math.max(0, pLetter - dt * letterSpeed);
    draw();
    frameCount++;
    requestAnimationFrame(frame);
  }

  // ?stage=0 closed box, ?stage=1 bouquet and letter, ?stage=2 open letter with the ring
  try {
    var q = new URLSearchParams(window.location.search);
    if (q.has('stage')) {
      var s = parseInt(q.get('stage'), 10);
      if (s >= 0 && s <= 2) {
        state = s;
        pOpen = s >= 1 ? 1 : 0;
        pLetter = s >= 2 ? 1 : 0;
      }
    }
  } catch (e) {}

  window.__tulipBox = {
    get stage() { return state; },
    get frame() { return frameCount; },
    snap: function (n) {
      state = clamp(n | 0, 0, 2);
      pOpen = state >= 1 ? 1 : 0;
      pLetter = state >= 2 ? 1 : 0;
      draw();
    }
  };

  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', function () { setTimeout(layout, 140); });
  tulipImg.onload = function () { buildTulips(); tulipReady = true; layout(); };
  boxImg.onload = function () { buildBox(); boxReady = true; layout(); };
  envImg.onload = function () { buildEnv(); envReady = true; layout(); };
  ringImg.onload = function () { buildRing(); ringReady = true; layout(); };
  layout();
  requestAnimationFrame(frame);
