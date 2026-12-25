function sceneB(g, t) {
  var k = smooth(5.25, 8.75, t);
  var hor = lerp(402, 655, k);
  var au = smooth(6.15, 8.75, t);
  var ms = lerp(1.16, 1.0, k);

  // sky
  var sky = g.createLinearGradient(0, 0, 0, hor + 40);
  sky.addColorStop(0, '#040b18');
  sky.addColorStop(0.5, '#0a1c33');
  sky.addColorStop(1, '#173450');
  g.fillStyle = sky; g.fillRect(0, 0, DW, hor + 60);
  // green cast from aurora
  if (au > 0.01) {
    var cast = g.createLinearGradient(0, 0, 0, hor);
    cast.addColorStop(0, rgba(34, 120, 110, 0.26 * au));
    cast.addColorStop(0.6, rgba(30, 120, 120, 0.20 * au));
    cast.addColorStop(1, rgba(30, 90, 110, 0.05 * au));
    g.save(); g.globalCompositeOperation = 'lighter';
    g.fillStyle = cast; g.fillRect(0, 0, DW, hor + 10);
    g.restore();
  }
  drawStars(g, starsB, t, 0.90, hor);
  // faint cloud haze in upper sky
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (var c = 0; c < 5; c++) {
    var cxp = 120 + c * 220, cyp = 60 + (c % 3) * 55;
    var cg = g.createRadialGradient(cxp, cyp, 0, cxp, cyp, 260);
    cg.addColorStop(0, rgba(70, 110, 160, 0.055)); cg.addColorStop(1, 'rgba(50,80,140,0)');
    g.fillStyle = cg; g.beginPath(); g.arc(cxp, cyp, 260, 0, TAU); g.fill();
  }
  g.restore();

  drawAurora(g, t, au, hor);

  // mountains
  g.save();
  g.translate(0, hor); g.scale(ms, ms);
  g.drawImage(mtnLayer, 0, -MTN_BASE, DW, mtnLayer.height);
  g.restore();

  // water band between horizon and the flower field
  var wB = 768;
  g.save();
  g.beginPath(); g.rect(0, hor, DW, wB - hor); g.clip();
  var wg = g.createLinearGradient(0, hor, 0, wB);
  wg.addColorStop(0, '#0d2238'); wg.addColorStop(0.5, '#0a1a2e'); wg.addColorStop(1, '#081524');
  g.fillStyle = wg; g.fillRect(0, hor, DW, wB - hor);
  // mountain reflection
  g.save();
  g.translate(0, hor); g.scale(ms, -0.50 * ms);
  g.globalAlpha = 0.55;
  g.drawImage(mtnLayer, 0, -MTN_BASE, DW, mtnLayer.height);
  g.restore();
  // aurora reflection shimmer
  if (au > 0.01) {
    g.save(); g.globalCompositeOperation = 'lighter';
    var rg = g.createLinearGradient(0, hor, 0, hor + 95);
    rg.addColorStop(0, rgba(60, 210, 160, 0.20 * au));
    rg.addColorStop(0.5, rgba(40, 150, 150, 0.08 * au));
    rg.addColorStop(1, 'rgba(30,110,140,0)');
    g.fillStyle = rg; g.fillRect(0, hor, DW, 95);
    for (var s = 0; s < 24; s++) {
      var sx = (s * 211.7 + 33) % DW;
      var sy = hor + 6 + (s * 47.1) % 62;
      var sa = (0.018 + 0.032 * Math.abs(Math.sin(t * 1.4 + s * 1.9))) * au;
      g.fillStyle = rgba(95, 215, 170, sa);
      g.fillRect(sx, sy, 16 + (s % 5) * 9, 1.3);
    }
    g.restore();
  }
  // ripple lines
  for (var r = 0; r < 14; r++) {
    var ry = hor + 12 + r * Math.max(4, (wB - hor - 10) / 14) * (0.6 + 0.05 * r);
    if (ry > wB) break;
    g.fillStyle = 'rgba(5,12,24,' + (0.10 + 0.025 * r).toFixed(3) + ')';
    g.fillRect(0, ry, DW, 3 + r * 0.25);
  }
  // dark lip of the near shore
  var lip = g.createLinearGradient(0, wB - 90, 0, wB);
  lip.addColorStop(0, 'rgba(6,14,26,0)'); lip.addColorStop(1, 'rgba(6,14,26,0.9)');
  g.fillStyle = lip; g.fillRect(0, wB - 90, DW, 90);
  g.restore();

  // shore trees + cabin
  var shoreY = hor + 24 - 200;
  g.drawImage(shoreLayer, 0, shoreY);
  var cwx = CABIN.x, cwy = shoreY + CABIN.y;
  g.save();
  g.globalCompositeOperation = 'lighter';
  var flick = 0.88 + 0.12 * Math.sin(t * 5.3) * Math.sin(t * 1.7);
  var cgl = g.createRadialGradient(cwx, cwy + 7, 0, cwx, cwy + 7, 62);
  cgl.addColorStop(0, rgba(255, 196, 110, 0.62 * flick));
  cgl.addColorStop(0.35, rgba(255, 160, 80, 0.26 * flick));
  cgl.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = cgl; g.beginPath(); g.arc(cwx, cwy + 7, 62, 0, TAU); g.fill();
  g.fillStyle = rgba(255, 216, 140, 0.95 * flick);
  g.fillRect(cwx - 7, cwy + 1, 14, 13);
  g.fillStyle = rgba(255, 240, 200, 0.9 * flick);
  g.fillRect(cwx - 3, cwy + 4, 7, 8);
  // warm streak reflected in the water
  var wrg = g.createLinearGradient(0, hor + 26, 0, hor + 110);
  wrg.addColorStop(0, rgba(255, 180, 90, 0.30 * flick));
  wrg.addColorStop(1, 'rgba(255,150,70,0)');
  g.fillStyle = wrg; g.fillRect(cwx - 6, hor + 26, 12, 86);
  g.restore();

  // field of ice flowers
  var i, f, spr, sc, S, size, rot;
  for (i = 0; i < fieldF.length; i++) {
    f = fieldF[i];
    spr = fieldS[f.v];
    size = f.size * (0.94 + 0.06 * Math.sin(t * 0.9 + f.ph));
    sc = size / spr.R; S = spr.S;
    rot = f.rot + 0.045 * Math.sin(t * 0.7 + f.ph);
    // reflection
    g.save();
    g.globalAlpha = f.ref;
    g.translate(f.x, f.y + size * 0.30);
    g.rotate(rot);
    g.scale(1, f.sq);
    g.drawImage(spr.refl, -S * sc / 2, -S * sc / 2, S * sc, S * sc);
    g.restore();
    // warm + cool core glow
    g.save();
    g.globalCompositeOperation = 'lighter';
    var fg = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, size * 1.05);
    fg.addColorStop(0, rgba(255, 200, 190, 0.13 + 0.08 * f.warm));
    fg.addColorStop(0.45, rgba(130, 185, 250, 0.07));
    fg.addColorStop(1, 'rgba(90,140,230,0)');
    g.fillStyle = fg; g.beginPath(); g.arc(f.x, f.y, size * 1.05, 0, TAU); g.fill();
    g.restore();
    // sprite, slightly squashed for the camera tilt
    g.save();
    g.translate(f.x, f.y); g.rotate(rot);
    g.scale(sc, sc * f.sq);
    g.drawImage(spr.img, -S / 2, -S / 2, S, S);
    g.restore();
  }
  // aerial haze over distant flowers
  var hz = g.createLinearGradient(0, 700, 0, 980);
  hz.addColorStop(0, 'rgba(18,48,70,0.42)');
  hz.addColorStop(1, 'rgba(14,34,56,0)');
  g.fillStyle = hz; g.fillRect(0, 695, DW, 290);

  // cracks + hero flower
  drawCrackLayer(g, crkLake, 1.0, t);
  var hR = 352 * (1 + 0.010 * Math.sin(t * 1.15));
  var hx = 490, hy = 1300, hsy = 0.64;
  // ambient glow under the hero
  g.save();
  g.globalCompositeOperation = 'lighter';
  var hg = g.createRadialGradient(hx, hy, 0, hx, hy, hR * 2.0);
  hg.addColorStop(0, rgba(110, 170, 255, 0.24));
  hg.addColorStop(0.5, rgba(80, 140, 230, 0.10));
  hg.addColorStop(1, 'rgba(60,110,200,0)');
  g.fillStyle = hg; g.beginPath(); g.arc(hx, hy, hR * 2.0, 0, TAU); g.fill();
  g.restore();
  var hyR = hy + hR * hsy * 0.97;
  var hsyR = hsy * 0.95;
  drawHeroReflection(g, hx, hyR, hR, 0.95, t, heroS[2], hsyR);
  // warm reflection core
  g.save();
  g.globalCompositeOperation = 'lighter';
  var wr2 = g.createRadialGradient(hx, hyR + hR * 0.06, 0, hx, hyR + hR * 0.06, hR * 0.46);
  wr2.addColorStop(0, 'rgba(255, 198, 176, 0.36)');
  wr2.addColorStop(0.5, 'rgba(180, 200, 250, 0.11)');
  wr2.addColorStop(1, 'rgba(120,160,240,0)');
  g.fillStyle = wr2; g.beginPath(); g.ellipse(hx, hyR + hR * 0.06, hR * 0.46, hR * 0.30, 0, 0, TAU); g.fill();
  g.restore();
  var hrot = -0.05 + 0.05 * Math.sin(t * 0.55);
  drawHero(g, hx, hy, hR, 1, hrot, 1, hsy);
  drawCoreGlow(g, hx, hy, hR, 1.0, t, hsy);

  // drifting snowflake stars
  for (i = 0; i < bFlakes.length; i++) {
    f = bFlakes[i];
    drawSnowflake(g, f.x + 10 * Math.sin(t * 0.5 + f.ph), f.y + 10 * Math.cos(t * 0.4 + f.ph), f.r * (0.92 + 0.08 * Math.sin(t * 1.2 + f.ph)), f.ph + t * 0.25 * f.dir, 0.82 + 0.18 * Math.sin(t * 1.5 + f.ph));
  }
  drawSnow(g, t, 0.62);
}

/* ---------------- scene C: overhead star-bloom ---------------- */
