function makeReflection(img, R, tint) {
  var S = img.width;
  var c = mk(S, S), g = c.getContext('2d');
  g.save();
  g.translate(0, S); g.scale(1, -1);
  g.drawImage(img, 0, 0);
  g.restore();
  // fade mask: opaque at flower centre (S/2), transparent farther down
  g.globalCompositeOperation = 'destination-in';
  var mg = g.createLinearGradient(0, S * 0.5 - R * 0.55, 0, S * 0.5 + R * 1.05);
  mg.addColorStop(0, 'rgba(0,0,0,0)');
  mg.addColorStop(0.40, 'rgba(0,0,0,0.96)');
  mg.addColorStop(0.70, 'rgba(0,0,0,0.58)');
  mg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = mg; g.fillRect(0, 0, S, S);
  // tint
  g.globalCompositeOperation = 'source-atop';
  var tg = g.createLinearGradient(0, S * 0.5, 0, S * 0.5 + R);
  tg.addColorStop(0, tint || 'rgba(96,190,225,0.30)');
  tg.addColorStop(1, 'rgba(70,130,200,0.05)');
  g.fillStyle = tg; g.fillRect(0, 0, S, S);
  return c;
}

var heroS = [], fieldS = [];
function buildSprites() {
  heroS = [];
  var opens = [0.28, 0.62, 1.0];
  for (var i = 0; i < opens.length; i++) {
    var S = 900, R = 405;
    var c = mk(S, S);
    drawFlowerInto(c.getContext('2d'), S, R, opens[i], 7, 1);
    heroS.push({ img: c, refl: makeReflection(c, R), R: R, S: S });
  }
  fieldS = [];
  for (var j = 0; j < 5; j++) {
    var S2 = 256, R2 = 96;
    var c2 = mk(S2, S2);
    drawFlowerInto(c2.getContext('2d'), S2, R2, 1, 21 + j * 7, 0);
    fieldS.push({ img: c2, refl: makeReflection(c2, R2, 'rgba(90,200,230,0.30)'), R: R2, S: S2 });
  }
}

// blend the bud -> half -> open sprites (sy = vertical squash for the tilted camera)
function drawHero(g, cx, cy, R, o, rot, alpha, sy) {
  if (alpha <= 0.004) return;
  var a = heroS[0], b = heroS[1], w = smooth(0, 0.54, o);
  if (o > 0.5) { a = heroS[1]; b = heroS[2]; w = smooth(0.5, 1.0, o); }
  var sizeF = 0.40 + 0.60 * o;
  sy = sy || 1;
  function put(spr, al) {
    if (al <= 0.004) return;
    var sc = (R / spr.R) * sizeF / (spr === heroS[0] ? 0.86 : 1);
    var dw = spr.S * sc;
    g.save();
    g.globalAlpha = alpha * al;
    g.translate(cx, cy); g.rotate(rot); g.scale(1, sy);
    g.drawImage(spr.img, -dw / 2, -dw / 2, dw, dw);
    g.restore();
  }
  put(a, 1 - w); put(b, w);
}

// ry = centre of the mirrored flower; sy = vertical squash of the reflection
function drawHeroReflection(g, cx, ry, R, alpha, t, spr, sy) {
  if (alpha <= 0.004) return;
  spr = spr || heroS[2];
  sy = sy || 1;
  var sc = R / spr.R, dw = spr.S * sc, dh = spr.S * sc * sy;
  var x0 = cx - dw / 2, yTop = ry - dh / 2;
  var bands = 16;
  g.save();
  for (var pass = 0; pass < 2; pass++) {
    g.globalCompositeOperation = pass === 0 ? 'source-over' : 'lighter';
    for (var i = 0; i < bands; i++) {
      var u = i / bands;
      var sy0 = spr.S * u, sh = spr.S / bands;
      var dx = x0 + Math.sin(t * 1.3 + i * 0.9) * (1.2 + 4.5 * u), dy = yTop + sy0 * sc * sy;
      g.globalAlpha = alpha * (pass === 0 ? 0.95 : 0.40);
      g.drawImage(spr.refl, 0, sy0, spr.S, sh, dx, dy, dw, sh * sc * sy);
    }
  }
  g.restore();
}

// warm core glow + filaments + cool halo, drawn additively each frame
function drawCoreGlow(g, x, y, R, k, t, sy) {
  if (k <= 0.004) return;
  g.save();
  if (sy && sy !== 1) { g.translate(x, y); g.scale(1, sy); g.translate(-x, -y); }
  g.globalCompositeOperation = 'lighter';
  var h = g.createRadialGradient(x, y, 0, x, y, R * 1.5);
  h.addColorStop(0, rgba(110, 170, 250, 0.15 * k));
  h.addColorStop(0.5, rgba(80, 140, 220, 0.06 * k));
  h.addColorStop(1, 'rgba(60,110,190,0)');
  g.fillStyle = h; g.beginPath(); g.arc(x, y, R * 1.5, 0, TAU); g.fill();

  var c = g.createRadialGradient(x, y, 0, x, y, R * 0.155);
  c.addColorStop(0, rgba(255, 230, 214, 0.62 * k));
  c.addColorStop(0.28, rgba(255, 184, 158, 0.40 * k));
  c.addColorStop(0.64, rgba(250, 140, 122, 0.14 * k));
  c.addColorStop(1, 'rgba(240,120,110,0)');
  g.fillStyle = c; g.beginPath(); g.arc(x, y, R * 0.155, 0, TAU); g.fill();

  // bright filaments in the core
  for (var i = 0; i < 13; i++) {
    var a = -Math.PI * 0.5 + (i - 6) * 0.30 + 0.08 * Math.sin(t * 2.1 + i);
    var len = R * (0.075 + 0.055 * Math.sin(t * 2.6 + i * 1.7) + 0.04 * Math.cos(i * 2.3));
    var wd = R * 0.010;
    var gx = x + Math.cos(a) * len, gy = y + Math.sin(a) * len * 0.92;
    g.fillStyle = rgba(255, 228, 214, 0.26 * k);
    g.beginPath();
    g.moveTo(x + Math.cos(a + 1.5) * wd, y + Math.sin(a + 1.5) * wd);
    g.lineTo(gx, gy);
    g.lineTo(x + Math.cos(a - 1.5) * wd, y + Math.sin(a - 1.5) * wd);
    g.closePath(); g.fill();
  }
  g.restore();
}

/* ---------------- cracked-lake voronoi web ---------------- */
function voronoiEdges(seeds) {
  var x0 = -320, y0 = -320, x1 = 1400, y1 = 2240, seen = {}, out = [];
  for (var i = 0; i < seeds.length; i++) {
    var si = seeds[i];
    var poly = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    for (var j = 0; j < seeds.length && poly.length; j++) {
      if (j === i) continue;
      var sj = seeds[j], nx = sj.x - si.x, ny = sj.y - si.y;
      var mx = (si.x + sj.x) * 0.5, my = (si.y + sj.y) * 0.5;
      var out2 = [];
      for (var k = 0; k < poly.length; k++) {
        var a = poly[k], b = poly[(k + 1) % poly.length];
        var da = (a[0] - mx) * nx + (a[1] - my) * ny, db = (b[0] - mx) * nx + (b[1] - my) * ny;
        if (da <= 1e-9) out2.push(a);
        if ((da < -1e-9 && db > 1e-9) || (da > 1e-9 && db < -1e-9)) {
          var u = da / (da - db);
          out2.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
        }
      }
      poly = out2;
    }
    for (var k2 = 0; k2 < poly.length; k2++) {
      var a2 = poly[k2], b2 = poly[(k2 + 1) % poly.length];
      var dx = b2[0] - a2[0], dy = b2[1] - a2[1];
      var dl = Math.hypot(dx, dy); if (dl < 6) continue;
      var key = Math.round((a2[0] + b2[0]) * 0.5) + ',' + Math.round((a2[1] + b2[1]) * 0.5) + ',' + Math.round(dl);
      if (seen[key]) continue; seen[key] = 1;
      out.push([a2[0], a2[1], b2[0], b2[1]]);
    }
  }
  return out;
}
function ringSeeds(R, cx, cy, r0, n) {
  var out = [];
  for (var i = 0; i < n; i++) {
    var a = i / n * TAU + (R() - 0.5) * 0.45;
    var r = r0 * (0.78 + R() * 0.44);
    out.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return out;
}
function randSeeds(R, n, x0, y0, x1, y1) {
  var out = [];
  for (var i = 0; i < n; i++) out.push({ x: x0 + R() * (x1 - x0), y: y0 + R() * (y1 - y0) });
  return out;
}
function buildCrackLayer(seeds, alphaFn, lw, col) {
  var edges = voronoiEdges(seeds);
  var c = mk(DW, DH), g = c.getContext('2d');
  g.lineCap = 'round';
  for (var i = 0; i < edges.length; i++) {
    var e = edges[i], n = 4;
    for (var s = 0; s < n; s++) {
      var t0 = s / n, t1 = (s + 1) / n;
      var x0 = e[0] + (e[2] - e[0]) * t0, y0 = e[1] + (e[3] - e[1]) * t0;
      var x1 = e[0] + (e[2] - e[0]) * t1, y1 = e[1] + (e[3] - e[1]) * t1;
      var a = alphaFn((x0 + x1) / 2, (y0 + y1) / 2);
      if (a <= 0.012) continue;
      g.strokeStyle = 'rgba(' + col + ',' + clamp(a, 0, 1).toFixed(3) + ')';
      g.lineWidth = lw;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
  }
  // blurred glow copy (half res)
  var gw = 360, gh = 640, gl = mk(gw, gh), gg = gl.getContext('2d');
  gg.imageSmoothingEnabled = true; gg.imageSmoothingQuality = 'high';
  if ('filter' in gg) gg.filter = 'blur(2.5px)';
  gg.drawImage(c, 0, 0, gw, gh);
  if ('filter' in gg) gg.filter = 'none';
  var glow = mk(DW, DH), gg2 = glow.getContext('2d');
  gg2.imageSmoothingEnabled = true; gg2.imageSmoothingQuality = 'high';
  gg2.drawImage(gl, 0, 0, DW, DH);
  gg2.globalCompositeOperation = 'lighter';
  gg2.globalAlpha = 1.6;
  gg2.drawImage(gl, 0, 0, DW, DH);
  return { crisp: c, glow: glow };
}
function drawCrackLayer(g, layer, alpha, t) {
  if (!layer || alpha <= 0.004) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  var pulse = 0.90 + 0.10 * Math.sin(t * 1.25);
  g.globalAlpha = clamp(alpha * 0.82 * pulse, 0, 1);
  g.drawImage(layer.glow, 0, 0, DW, DH);
  g.globalAlpha = clamp(alpha * 0.90, 0, 1);
  g.drawImage(layer.crisp, 0, 0, DW, DH);
  g.restore();
}

var crkClose, crkLake, crkGround, crkOver;

/* ---------------- mountains, shore, aurora ---------------- */
var MTN_BASE = 560, mtnLayer = null, shoreLayer = null;
