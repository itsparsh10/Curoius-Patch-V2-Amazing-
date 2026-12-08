// ---------- sets: flat cartoon rooms and a blocky Roblox outdoor world ----------
// every set takes (ctx, cam, t, o) and draws in layers with parallax via applyCam(ctx, cam, depth)
function wallpaper(ctx, x, y, w, h, base, dot, step = 120) {
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = dot;
  for (let j = 0, yy = y + step / 2; yy < y + h; yy += step, j++) for (let xx = x + (j % 2 ? step / 2 : 0); xx < x + w; xx += step) {
    path(ctx, [[xx, yy - 12], [xx + 8, yy], [xx, yy + 12], [xx - 8, yy]]); ctx.fill();
  }
}
function windowFrame(ctx, x, y, w, h, t, o = {}) {
  rrect(ctx, x - 22, y - 22, w + 44, h + 44, 18); fillStroke(ctx, o.frame || '#ffffff', 7);
  ctx.save(); rrect(ctx, x, y, w, h, 8); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (o.night) { g.addColorStop(0, '#1c2a6b'); g.addColorStop(1, '#3d4fa8'); } else { g.addColorStop(0, '#6cc6ff'); g.addColorStop(1, '#cdefff'); }
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (o.night) { for (let i = 0; i < 14; i++) { const R = rng(i + 3); star5(ctx, x + R() * w, y + R() * h * .7, 6 + R() * 6, 0, '#fff7c2', 0); } }
  else { cloud(ctx, x + w * .3 + (t * 8) % (w * .8), y + h * .3, 60); hills(ctx, x, y + h * .78, w, '#7fd36a'); }
  ctx.restore();
  rrect(ctx, x, y, w, h, 8); fillStroke(ctx, null, 7);
  line(ctx, x + w / 2, y, x + w / 2, y + h, 14, '#ffffff'); line(ctx, x, y + h / 2, x + w, y + h / 2, 14, '#ffffff');
  line(ctx, x + w / 2, y, x + w / 2, y + h, 3, INK);
  if (o.curtain) for (const sx of [-1, 1]) {
    const cx = sx < 0 ? x - 70 : x + w + 70;
    ctx.beginPath(); ctx.moveTo(cx - 70, y - 60); ctx.lineTo(cx + 70, y - 60); ctx.quadraticCurveTo(cx + 40 * -sx, y + h * .5, cx + 60, y + h + 90); ctx.lineTo(cx - 60, y + h + 90); ctx.quadraticCurveTo(cx - 40 * sx, y + h * .5, cx - 70, y - 60);
    fillStroke(ctx, o.curtain, 7);
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(cx - 40, y - 60, 22, h + 160); ctx.restore();
  }
}
function cloud(ctx, x, y, s, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.beginPath(); for (const [bx, by, br] of [[-.9, .15, .5], [-.3, -.25, .7], [.45, -.1, .62], [1.0, .2, .42]]) { ctx.moveTo(x + (bx + br) * s, y + by * s); ctx.arc(x + bx * s, y + by * s, br * s, 0, TAU); }
  ctx.rect(x - 1.3 * s, y + .1 * s, 2.7 * s, .52 * s);
  ctx.lineWidth = s * .08; ctx.strokeStyle = 'rgba(60,110,180,.35)'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.fillStyle = '#e1efff'; ctx.fillRect(x - 1.3 * s, y + .42 * s, 2.7 * s, .2 * s);
  ctx.restore();
}
function hills(ctx, x, y, w, col) {
  ctx.beginPath(); ctx.moveTo(x, y + 400);
  for (let i = 0; i <= 8; i++) ctx.quadraticCurveTo(x + w * (i - .5) / 8, y - 50 - (i % 2) * 40, x + w * i / 8, y);
  ctx.lineTo(x + w, y + 400); ctx.closePath(); fillStroke(ctx, col, 5, 'rgba(40,90,40,.5)');
}
function sofa(ctx, x, y, s = 1, col = '#7a5be6') {
  // centre-bottom at x, y; about 900*s wide
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const dk = shade(col, -.25);
  rrect(ctx, -470, -430, 940, 300, 60); fillStroke(ctx, dk, 8);                // back
  for (let i = 0; i < 3; i++) { rrect(ctx, -430 + i * 290, -400, 280, 250, 44); fillStroke(ctx, col, 7); ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, -400 + i * 290, -380, 120, 22, 11); ctx.fill(); }
  rrect(ctx, -470, -190, 940, 150, 40); fillStroke(ctx, col, 8);                 // seat
  for (let i = 1; i < 3; i++) line(ctx, -470 + i * 313, -180, -470 + i * 313, -60, 5, dk);
  for (const sx of [-1, 1]) { rrect(ctx, sx * 470 - 70, -290, 140, 260, 50); fillStroke(ctx, shade(col, -.1), 8); }
  rrect(ctx, -440, -40, 40, 40, 8); fillStroke(ctx, '#5b3a2a', 6); rrect(ctx, 400, -40, 40, 40, 8); fillStroke(ctx, '#5b3a2a', 6);
  ctx.restore();
}
function picture(ctx, x, y, w, h, drawIn) {
  rrect(ctx, x, y, w, h, 10); fillStroke(ctx, '#6b48c9', 8);
  rrect(ctx, x + 18, y + 18, w - 36, h - 36, 6); fillStroke(ctx, '#e8f4ff', 5);
  ctx.save(); rrect(ctx, x + 18, y + 18, w - 36, h - 36, 6); ctx.clip(); if (drawIn) drawIn(x + w / 2, y + h - 18); ctx.restore();
}
function wallClock(ctx, x, y, r, t) {
  circle(ctx, x, y, r); fillStroke(ctx, '#fff', 7); circle(ctx, x, y, r * .8); fillStroke(ctx, '#fff7e6', 3);
  const a = t * .4; line(ctx, x, y, x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, 6); line(ctx, x, y, x + Math.cos(a / 12 - 1) * r * .4, y + Math.sin(a / 12 - 1) * r * .4, 7);
}
function floorBoards(ctx, y, col = '#e8b47a') {
  ctx.fillStyle = col; ctx.fillRect(-600, y, W + 1200, H + 800);
  ctx.strokeStyle = shade(col, -.18); ctx.lineWidth = 5;
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(-600, y + 40 + i * i * 14); ctx.lineTo(W + 600, y + 40 + i * i * 14); ctx.stroke(); }
  line(ctx, -600, y, W + 600, y, 8);
}
function rug(ctx, x, y, rx, ry, col) { ellipse(ctx, x, y, rx, ry); fillStroke(ctx, col, 7); ellipse(ctx, x, y, rx * .78, ry * .72); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.setLineDash([22, 18]); ctx.stroke(); ctx.setLineDash([]); }

// living room: cream diamond wallpaper, teal wainscot, window + curtains, a framed avatar, purple sofa
function livingRoom(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .55);
  wallpaper(ctx, -500, -600, W + 1000, 1900, o.wall || '#fbe6bd', o.wallDot || '#f3d59e');
  windowFrame(ctx, 600, 250, 330, 380, t, { curtain: '#ff8a7a', night: o.night });
  picture(ctx, 120, 260, 230, 270, (cx, by) => drawAvatar(ctx, { x: cx, y: by + 80, s: 300, look: CAST.dad, pose: 'idle', face: { eyes: 'happy', mouth: 'grin' }, shadow: false }));
  wallClock(ctx, -60, 520, 70, t);
  applyCam(ctx, cam, .7);
  ctx.fillStyle = o.trim || '#61d1b8'; ctx.fillRect(-500, 820, W + 1000, 320); line(ctx, -500, 820, W + 500, 820, 8);
  for (let i = -3; i < 12; i++) { rrect(ctx, i * 170 + 20, 860, 130, 230, 14); fillStroke(ctx, null, 5, 'rgba(20,80,70,.35)'); }
  applyCam(ctx, cam, 1);
  floorBoards(ctx, 1140, o.floor || '#e8b47a');
  if (o.rug !== false) rug(ctx, 540, 1560, 600, 170, o.rugCol || '#ff9fc0');
  if (o.sofa !== false) sofa(ctx, o.sofaX ?? 540, o.sofaY ?? 1330, o.sofaS ?? 1, o.sofaCol);
}
// bedroom: blue walls, poster, bed, checker floor; o.mess (0..1) scatters toys
function bedroom(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .55);
  ctx.fillStyle = o.wall || '#5aa9ff'; ctx.fillRect(-500, -600, W + 1000, 1800);
  for (let i = -4; i < 14; i++) { ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(i * 140, -600, 70, 1800); }
  windowFrame(ctx, 620, 230, 300, 360, t, { curtain: '#ffd23a', night: o.night });
  rrect(ctx, 110, 250, 260, 330, 12); fillStroke(ctx, '#ff6b5e', 8);   // game poster
  text(ctx, 'OBBY', 240, 330, 64, '#ffd23a', INK, 12, TITLE, 400); text(ctx, 'KING', 240, 400, 64, '#fff', INK, 12, TITLE, 400);
  robuxCoin(ctx, 240, 500, 48);
  applyCam(ctx, cam, 1);
  // checker floor
  ctx.fillStyle = '#ff9c5a'; ctx.fillRect(-600, 1120, W + 1200, 1400);
  ctx.fillStyle = '#56c7b5'; for (let j = 0; j < 10; j++) for (let i = -6; i < 16; i++) if ((i + j) % 2) ctx.fillRect(i * 120, 1120 + j * 120, 120, 120);
  line(ctx, -600, 1120, W + 600, 1120, 8);
  // bed
  rrect(ctx, -260, 860, 560, 340, 30); fillStroke(ctx, '#7b4fd6', 8); rrect(ctx, -240, 900, 500, 120, 30); fillStroke(ctx, '#ffffff', 6); rrect(ctx, -280, 780, 80, 440, 20); fillStroke(ctx, '#a0663e', 8);
  const m = o.mess || 0;
  if (m > 0) {
    const R = rng(77), toys = ['#ff5a4e', '#ffd23a', '#3fbf6a', '#3f8cff', '#b46bff', '#ff8ac6'];
    for (let i = 0; i < 26 * m; i++) {
      const x = 80 + R() * 920, y = 1180 + R() * 600, s = 40 + R() * 50, r = (R() - .5) * 1.4;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); block(ctx, -s / 2, -s / 2, s, s, toys[i % toys.length], { depth: s * .15 }); ctx.restore();
    }
    // sock + pizza box
    ctx.save(); ctx.translate(860, 1300); ctx.rotate(.3); rrect(ctx, -90, -60, 180, 120, 10); fillStroke(ctx, '#f5d29a', 6); text(ctx, 'PIZZA', 0, 0, 34, '#d33', INK, 0, FONT, 900); ctx.restore();
  }
}
// kitchen: mint tiles, fridge, counter
function kitchen(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .55);
  ctx.fillStyle = '#c9f2e3'; ctx.fillRect(-500, -600, W + 1000, 1800);
  ctx.strokeStyle = '#a5e0cc'; ctx.lineWidth = 4; for (let i = -6; i < 16; i++) { ctx.beginPath(); ctx.moveTo(i * 100, -600); ctx.lineTo(i * 100, 1200); ctx.stroke(); } for (let j = -6; j < 13; j++) { ctx.beginPath(); ctx.moveTo(-500, j * 100); ctx.lineTo(W + 500, j * 100); ctx.stroke(); }
  // cabinets
  for (let i = 0; i < 4; i++) { rrect(ctx, 60 + i * 250, 140, 220, 280, 16); fillStroke(ctx, '#ffffff', 7); circle(ctx, 60 + i * 250 + (i % 2 ? 30 : 190), 300, 10); fillStroke(ctx, '#ffd23a', 4); }
  // fridge
  rrect(ctx, 760, 480, 300, 700, 30); fillStroke(ctx, '#eaf4ff', 8); line(ctx, 760, 760, 1060, 760, 6); rrect(ctx, 790, 560, 24, 140, 10); fillStroke(ctx, '#9fb3c8', 4); rrect(ctx, 790, 800, 24, 160, 10); fillStroke(ctx, '#9fb3c8', 4);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#ffb66b'; ctx.fillRect(-600, 1160, W + 1200, 1400); line(ctx, -600, 1160, W + 600, 1160, 8);
  rrect(ctx, -200, 1000, 820, 90, 16); fillStroke(ctx, '#ffffff', 8); rrect(ctx, -180, 1090, 780, 500, 10); fillStroke(ctx, '#ff8a6b', 8);
}

// ---------- Roblox outdoor world ----------
function sky(ctx, top = '#3e9bff', bot = '#bfe6ff') {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(.6, bot); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function building(ctx, x, y, w, h, col, seed = 1, sign) {
  block(ctx, x, y - h, w, h, col, { r: 14, depth: 26 });
  const cols = Math.max(2, Math.round(w / 110)), rows = Math.max(2, Math.round(h / 130));
  for (let j = 0; j < rows - (sign ? 1 : 0); j++) for (let i = 0; i < cols; i++) {
    const wx = x + w * (i + .5) / cols - 30, wy = y - h + 50 + j * (h - 80) / rows;
    rrect(ctx, wx, wy, 60, 66, 10); fillStroke(ctx, '#d9f2ff', 5); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(wx + 10, wy + 10, 14, 30);
  }
  if (sign) { rrect(ctx, x + 20, y - 150, w - 40, 90, 16); fillStroke(ctx, sign[1], 6); text(ctx, sign[0], x + w / 2, y - 105, 46, '#fff', INK, 10, TITLE, 400); }
}
function tree(ctx, x, y, s = 1) {
  rrect(ctx, x - 18 * s, y - 120 * s, 36 * s, 130 * s, 8 * s); fillStroke(ctx, '#9a5e34', 5);
  circle(ctx, x, y - 170 * s, 95 * s); fillStroke(ctx, '#44c463', 6); circle(ctx, x - 30 * s, y - 205 * s, 30 * s); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill();
}
function baseplate(ctx, y, col = '#5fd45a') {
  ctx.fillStyle = col; ctx.fillRect(-800, y, W + 1600, H + 1200);
  ctx.fillStyle = shade(col, -.08);
  for (let j = 0; j < 14; j++) { const yy = y + 30 + j * j * 9 + j * 30, sz = 8 + j * 2.4; for (let i = -14; i < 26; i++) { ellipse(ctx, i * (60 + j * 8) + (j % 2) * 30, yy, sz, sz * .45); ctx.fill(); } }
  line(ctx, -800, y, W + 800, y, 6, 'rgba(30,90,30,.6)');
}
// o.buildings (true), o.ground colour, o.horizon y, o.plaza (grey spawn plaza)
function robloxWorld(ctx, cam, t, o = {}) {
  const hz = o.horizon ?? 1050;
  sky(ctx, o.skyTop, o.skyBot);
  applyCam(ctx, cam, .1); cloud(ctx, 200 + t * 10, 260, 90); cloud(ctx, 820 + t * 6, 160, 70); cloud(ctx, 640 + t * 8, 470, 55, .9);
  applyCam(ctx, cam, .3); hills(ctx, -400, hz - 60, W + 800, '#8ee07a');
  if (o.buildings !== false) {
    applyCam(ctx, cam, .55);
    const B = [[-260, 260, 520, '#ff7a59'], [20, 300, 680, '#4f8cff', ['SHOP', '#ff4f7e']], [340, 260, 430, '#ffd23a'], [620, 280, 760, '#a77bff'], [920, 300, 520, '#46c9a8', ['OBBY', '#3f6fff']], [1210, 260, 600, '#ff8ac6']];
    for (const [bx, bw, bh, bc, sg] of B) building(ctx, bx, hz, bw, bh, bc, bx, sg);
    for (let i = 0; i < 7; i++) tree(ctx, -200 + i * 230, hz + 20, .8);
  }
  applyCam(ctx, cam, 1);
  baseplate(ctx, hz, o.ground);
  if (o.plaza !== false) { ellipse(ctx, 540, hz + 520, 700, 230); fillStroke(ctx, '#e9e4d8', 7); ellipse(ctx, 540, hz + 520, 560, 175); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.stroke(); }
}
function spawnPad(ctx, x, y, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  path(ctx, [[-260, 0], [260, 0], [300, 70], [-300, 70]]); fillStroke(ctx, '#c9cfe0', 7);
  ellipse(ctx, 0, 0, 260, 70); fillStroke(ctx, '#eef1f8', 7);
  ellipse(ctx, 0, 0, 170, 45); ctx.fillStyle = '#3f8cff'; ctx.fill();
  const k = (t * .8) % 1; ellipse(ctx, 0, 0, 170 + k * 120, 45 + k * 32); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.stroke();
  ctx.restore();
}
function goldMansion(ctx, x, y, s = 1, t = 0, glow = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow > 0) { const g = ctx.createRadialGradient(0, -400, 50, 0, -400, 900); g.addColorStop(0, `rgba(255,240,150,${.6 * glow})`); g.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = g; ctx.fillRect(-900, -1300, 1800, 1400); }
  block(ctx, -480, -560, 960, 560, '#ffc93a', { r: 20, depth: 40 });
  block(ctx, -220, -880, 440, 340, '#ffd65a', { r: 18, depth: 30 });
  path(ctx, [[-560, -560], [0, -720], [560, -560]]); fillStroke(ctx, '#ff9f1a', 9);
  path(ctx, [[-270, -880], [0, -1060], [270, -880]]); fillStroke(ctx, '#ff9f1a', 9);
  for (let i = 0; i < 6; i++) { rrect(ctx, -440 + i * 168, -540, 44, 540, 14); fillStroke(ctx, '#fff1b3', 6); }
  for (const wx of [-330, 230]) { rrect(ctx, wx, -440, 120, 150, 14); fillStroke(ctx, '#bfefff', 7); }
  rrect(ctx, -90, -300, 180, 300, 90); fillStroke(ctx, '#a0662a', 8); circle(ctx, 50, -150, 12); fillStroke(ctx, '#ffe066', 4);
  robuxCoin(ctx, 0, -760, 70, t * 2);
  // sparkle glints
  for (let i = 0; i < 6; i++) { const R = rng(i + 40), ph = (t * 1.4 + R()) % 1; const sz = Math.sin(ph * Math.PI) * 34; if (sz > 2) sparkle(ctx, -450 + R() * 900, -900 + R() * 850, sz); }
  ctx.restore();
}
// radial sunburst background for hype moments
function sunburst(ctx, t, c1 = '#ffcf3a', c2 = '#ffb21a', cx = 540, cy = 900, n = 18) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
  ctx.translate(cx, cy); ctx.rotate(t * .25); ctx.fillStyle = c2;
  for (let i = 0; i < n; i++) { const a = i / n * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2400, a, a + TAU / n / 2); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createRadialGradient(cx, cy, 100, cx, cy, 1200); g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(0,0,0,.15)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function sparkle(ctx, x, y, r, col = '#fff') {
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .08); ctx.strokeStyle = 'rgba(255,190,40,.8)'; ctx.stroke();
}
