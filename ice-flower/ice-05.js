function drawSnowflake(g, x, y, r, rot, alpha) {
  if (alpha <= 0.01) return;
  g.save();
  g.translate(x, y); g.rotate(rot);
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = rgba(228, 244, 255, alpha);
  g.lineCap = 'round';
  g.lineWidth = Math.max(1.1, r * 0.125);
  var i, a, dx, dy, b, bx, by, br;
  g.beginPath();
  for (i = 0; i < 6; i++) {
    a = i * Math.PI / 3; dx = Math.cos(a); dy = Math.sin(a);
    g.moveTo(0, 0); g.lineTo(dx * r, dy * r);
    for (b = 0; b < 2; b++) {
      var f = b === 0 ? 0.44 : 0.74;
      br = r * (b === 0 ? 0.36 : 0.24);
      bx = dx * r * f; by = dy * r * f;
      g.moveTo(bx, by); g.lineTo(bx + Math.cos(a + 0.86) * br, by + Math.sin(a + 0.86) * br);
      g.moveTo(bx, by); g.lineTo(bx + Math.cos(a - 0.86) * br, by + Math.sin(a - 0.86) * br);
    }
  }
  g.stroke();
  g.fillStyle = rgba(240, 250, 255, alpha);
  g.beginPath(); g.arc(0, 0, Math.max(1, r * 0.13), 0, TAU); g.fill();
  g.restore();
}

/* ---------------- gem crystals ---------------- */
var gemOuter = [[0.10, -1.05], [0.42, -0.86], [0.50, -0.52], [0.66, -0.20], [0.56, 0.26], [0.30, 0.58], [-0.02, 1.00], [-0.30, 0.60], [-0.52, 0.22], [-0.60, -0.16], [-0.40, -0.58], [-0.20, -0.88]];
var gemInner = [[0.02, -0.50], [0.232, -0.348], [0.32, 0.02], [0.232, 0.388], [0.02, 0.54], [-0.192, 0.388], [-0.28, 0.02], [-0.192, -0.348]];
var gemPairs = [[7, 0], [0, 1], [1, 2], [1, 2], [2, 3], [3, 4], [4, 5], [4, 5], [5, 6], [6, 7], [7, 0], [7, 0]];
var gemTris = [];
(function () {
  for (var i = 0; i < gemOuter.length; i++) {
    var O = gemOuter[i], pa = gemInner[gemPairs[i][0]], pb = gemInner[gemPairs[i][1]];
    gemTris.push([O, pa, pb]);
    var O2 = gemOuter[(i + 1) % gemOuter.length];
    var shared = gemInner[gemPairs[i][1]];
    gemTris.push([O, O2, shared]);
  }
})();

function drawGem(g, s, rot, alpha, coreK) {
  if (alpha <= 0.004) return;
  g.save();
  g.globalAlpha = alpha;
  g.rotate(rot); g.scale(s * 0.98, s * 1.02);

  // cool halo
  g.save();
  g.globalCompositeOperation = 'lighter';
  var hg = g.createRadialGradient(0, 0, 0, 0, 0, 1.35);
  hg.addColorStop(0, 'rgba(110,170,250,0.24)');
  hg.addColorStop(0.5, 'rgba(80,140,225,0.10)');
  hg.addColorStop(1, 'rgba(60,110,200,0)');
  g.fillStyle = hg; g.beginPath(); g.arc(0, 0, 1.35, 0, TAU); g.fill();
  g.restore();

  var i, tri, cx, cy, ang, br;
  // facets
  for (i = 0; i < gemTris.length; i++) {
    tri = gemTris[i];
    cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3; cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
    ang = Math.atan2(cy, cx);
    br = clamp(0.55 - 0.42 * Math.sin(ang) - 0.22 * Math.cos(ang), 0, 1);
    g.beginPath(); g.moveTo(tri[0][0], tri[0][1]); g.lineTo(tri[1][0], tri[1][1]); g.lineTo(tri[2][0], tri[2][1]); g.closePath();
    g.fillStyle = rgba(150, 200, 250, 0.09 + 0.25 * br);
    g.fill();
  }

  // amber core
  if (coreK > 0) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    var ag = g.createRadialGradient(0, 0.04, 0, 0, 0.04, 0.62);
    ag.addColorStop(0, rgba(255, 190, 120, 0.42 * coreK));
    ag.addColorStop(0.5, rgba(250, 140, 70, 0.18 * coreK));
    ag.addColorStop(1, 'rgba(240,120,60,0)');
    g.fillStyle = ag; g.beginPath(); g.arc(0, 0.04, 0.62, 0, TAU); g.fill();
    g.restore();
    g.save();
    g.translate(0.02, 0.05); g.scale(0.175, 0.42);
    var cg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    cg.addColorStop(0, rgba(255, 212, 166, 0.86 * coreK));
    cg.addColorStop(0.42, rgba(238, 150, 90, 0.78 * coreK));
    cg.addColorStop(0.78, rgba(202, 106, 62, 0.32 * coreK));
    cg.addColorStop(1, 'rgba(200,96,50,0)');
    g.fillStyle = cg; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill();
    g.restore();
  }

  // wireframe: wide soft pass + crisp pass
  function edges(lw, col, a, grow) {
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = rgba(190, 226, 255, a);
    g.lineWidth = lw;
    g.beginPath();
    for (var k = 0; k < gemTris.length; k++) {
      var tr = gemTris[k];
      for (var e = 0; e < 3; e++) {
        var p0 = tr[e], p1 = tr[(e + 1) % 3];
        g.moveTo(p0[0] * grow, p0[1] * grow); g.lineTo(p1[0] * grow, p1[1] * grow);
      }
    }
    g.stroke();
  }
  edges(0.055, 'c', 0.16, 1);
  edges(0.017, 'c', 0.62, 1);
  edges(0.009, 'c', 0.80, 1);
  // bright outer silhouette
  g.strokeStyle = 'rgba(214,238,255,0.88)';
  g.lineWidth = 0.024; g.lineJoin = 'round';
  g.beginPath();
  for (i = 0; i < gemOuter.length; i++) {
    var O = gemOuter[i];
    if (i === 0) g.moveTo(O[0], O[1]); else g.lineTo(O[0], O[1]);
  }
  g.closePath(); g.stroke();
  g.restore();
}

// crystal B is a small blurred smoky gem, baked once
var gemB = null;
function buildGemB() {
  var S = 560;
  gemB = mk(S, S);
  var g = gemB.getContext('2d');
  g.save();
  g.translate(S / 2, S / 2);
  g.filter = 'blur(6px)';
  drawGem(g, 168, 0.10, 0.92, 1);
  g.filter = 'blur(12px)';
  g.globalCompositeOperation = 'lighter';
  var sg = g.createRadialGradient(0, 0.1 * 190, 0, 0, 0.1 * 190, 200);
  sg.addColorStop(0, 'rgba(255,160,90,0.30)');
  sg.addColorStop(1, 'rgba(255,140,70,0)');
  g.fillStyle = sg; g.beginPath(); g.arc(0, 22, 220, 0, TAU); g.fill();
  g.restore();
}

/* ---------------- particle dust clusters ---------------- */
function makeDust(seed, n, cx, cy, rx, ry) {
  var R = mulberry32(seed), a = [];
  for (var i = 0; i < n; i++) {
    // gaussian-ish blob
    var u = (R() + R() + R() - 1.5) / 1.5, v = (R() + R() + R() - 1.5) / 1.5;
    a.push({
      x: cx + u * rx, y: cy + v * ry,
      s: 0.85 + Math.pow(R(), 3) * 2.3, b: 0.40 + 0.60 * Math.pow(R(), 1.2),
      ph: R() * TAU, sp: 0.6 + 2.0 * R(), warm: R() < 0.10
    });
  }
  return { pts: a, cx: cx, cy: cy, rx: rx, ry: ry };
}
function drawDust(g, cluster, t, alpha, glowK) {
  if (alpha <= 0.01) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  if (glowK) {
    var gr = g.createRadialGradient(cluster.cx, cluster.cy, 0, cluster.cx, cluster.cy, Math.max(cluster.rx, cluster.ry) * 0.9);
    gr.addColorStop(0, rgba(255, 160, 95, 0.20 * alpha * glowK));
    gr.addColorStop(0.45, rgba(130, 160, 230, 0.12 * alpha));
    gr.addColorStop(1, 'rgba(80,120,200,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(cluster.cx, cluster.cy, Math.max(cluster.rx, cluster.ry) * 0.9, 0, TAU); g.fill();
  }
  for (var i = 0; i < cluster.pts.length; i++) {
    var p = cluster.pts[i];
    var tw = 0.55 + 0.45 * Math.sin(p.ph + t * p.sp);
    var a = clamp(alpha * p.b * tw, 0, 1);
    if (p.warm) g.fillStyle = rgba(255, 205, 160, a);
    else g.fillStyle = rgba(205, 225, 255, a);
    g.fillRect(p.x, p.y, p.s, p.s);
  }
  g.restore();
}

/* ---------------- data: field flowers, bloom, flakes, dust ---------------- */
var fieldF = [];
function buildField() {
  fieldF = [];
  var R = mulberry32(31337);
  var guard = 0;
  while (fieldF.length < 66 && guard++ < 2000) {
    var u = Math.pow(R(), 1.22);
    var y = 714 + u * 470;
    var x = -40 + R() * 1160;
    if (Math.abs(x - 490) < 205 && y > 1075) continue;
    var size = lerp(22, 126, Math.pow(u, 0.90)) * (0.74 + 0.44 * R());
    fieldF.push({
      x: x, y: y, size: size, rot: (R() - 0.5) * 0.55, v: Math.floor(R() * 5),
      ph: R() * TAU, ref: 0.34 + 0.22 * R(), sq: 0.70 + 0.12 * R(), warm: R()
    });
  }
  fieldF.sort(function (a, b) { return a.y - b.y; });
}

var bloomP = [];
