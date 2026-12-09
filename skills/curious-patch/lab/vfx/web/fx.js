// ---------- effects: coins, sparkles, bursts, speed lines, confetti, dust ----------
// all deterministic in t so any frame can be rendered on its own
function coinBurst(ctx, x, y, lt, n = 24, seed = 1, power = 1) {
  if (lt < 0) return; const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (R() - .5) * 2.6, v = (900 + R() * 900) * power, g = 2600, tt = lt * (.9 + R() * .2);
    const px = x + Math.cos(a) * v * tt, py = y + Math.sin(a) * v * tt + g * tt * tt / 2;
    if (py > H + 200) continue; robuxCoin(ctx, px, py, 34 + R() * 26, tt * (8 + R() * 6) + R() * 6);
  }
}
function coinRain(ctx, lt, n = 30, seed = 2, speed = 1100, size = 1) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = R() * W, y0 = -200 - R() * 1600, r = (30 + R() * 30) * size;
    const y = y0 + lt * speed * (.8 + R() * .4); if (y < -100 || y > H + 100) continue;
    robuxCoin(ctx, x + Math.sin(lt * 3 + i) * 20, y, r, lt * 7 + i);
  }
}
function sparkles(ctx, x, y, rad, lt, n = 10, seed = 3, col = '#fff') {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d = rad * (.4 + R() * .7), ph = (lt * (1.2 + R()) + R()) % 1, s = Math.sin(ph * Math.PI) * (16 + R() * 26);
    if (s > 1) sparkle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, s, i % 3 ? col : '#ffe14d');
  }
}
// comic impact star behind something
function impactStar(ctx, x, y, r, lt, fill = '#ffd23a', seed = 5) {
  const k = pop(lt, 0, .22); if (k <= 0) return; const R = rng(seed), n = 12, pts = [];
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + lt * .4; const rr = (i % 2 ? r * .62 : r * (.88 + R() * .3)) * k; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  path(ctx, pts); fillStroke(ctx, fill, r * .05);
}
// anime speed lines toward a centre (screen space)
function speedLines(ctx, lt, cx = 540, cy = 900, o = {}) {
  const R = rng(Math.floor(lt * 15) + (o.seed || 0)); ctx.save(); SCREEN(ctx); ctx.globalAlpha = o.alpha ?? .7;
  ctx.fillStyle = o.col || '#ffffff';
  for (let i = 0; i < (o.n || 46); i++) {
    const a = R() * TAU, r0 = (o.inner || 520) + R() * 200, r1 = 1500, wd = .008 + R() * .018;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a - wd) * r1, cy + Math.sin(a - wd) * r1); ctx.lineTo(cx + Math.cos(a + wd) * r1, cy + Math.sin(a + wd) * r1); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function confetti(ctx, lt, n = 60, seed = 9) {
  const R = rng(seed), cols = ['#ff4f7e', '#ffd23a', '#3fbf6a', '#3f8cff', '#b46bff', '#ffffff'];
  for (let i = 0; i < n; i++) {
    const x = R() * W + Math.sin(lt * 2 + i) * 40, y = -100 + (lt * (500 + R() * 500) + R() * 1900) % (H + 200), r = lt * (3 + R() * 5);
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(1, Math.cos(r * 1.3)); ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-14, -8, 28, 16); ctx.restore();
  }
}
function dust(ctx, x, y, lt, s = 1, seed = 4) {
  if (lt < 0 || lt > .9) return; const R = rng(seed), a = 1 - lt / .9;
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 7; i++) { const dx = (R() - .5) * 2, r = (40 + R() * 40) * s * (.6 + lt); circle(ctx, x + dx * 200 * s * (.3 + lt), y - R() * 60 * s - lt * 80 * s, r); fillStroke(ctx, '#f4efe6', 5); }
  ctx.restore();
}
// motion streaks (horizontal) behind a running character
function streaks(ctx, x, y, lt, dir = -1, n = 6, len = 260) {
  ctx.save(); for (let i = 0; i < n; i++) { const yy = y - 80 - i * 70, off = ((lt * 900 + i * 97) % 200); line(ctx, x + dir * (60 + off), yy, x + dir * (60 + off + len), yy, 10, 'rgba(255,255,255,.85)'); } ctx.restore();
}
// "!" or "?" pop above a head
function exclaim(ctx, x, y, lt, ch = '!', col = '#ffd23a') {
  const k = pop(lt, 0, .22); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(Math.sin(lt * 10) * .08);
  rrect(ctx, -60, -80, 120, 160, 40); fillStroke(ctx, '#ffffff', 8); text(ctx, ch, 0, 8, 120, col, INK, 14, TITLE, 400); ctx.restore();
}
// glow halo
function glow(ctx, x, y, r, col = 'rgba(255,230,120,.6)') { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
