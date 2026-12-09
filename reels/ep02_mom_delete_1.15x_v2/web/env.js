// ======================================================================
//  CURIOUS PATCH WORLD — the house on Patch Lane + the in-game world "Patch Park"
//  Every set is two calls, so characters sit BETWEEN background and foreground (depth like the reference):
//    livingRoom(ctx, cam, t, o)   ...draw characters...   livingRoomFG(ctx, cam, t, o)
//  Shared options o:
//    mood: 'day' | 'evening' | 'night'      (windows, lamps; call moodGrade() after characters for the colour grade)
//    dof: px                                  blur the whole background (close-ups, phone shots)
//    bug: 'clock' | 'calendar' | 'poster' | 'cat' | 'sign' | 'socks'   the hidden mistake for the BUG HUNT
//    hollow: true                             hide h0llow somewhere in this set (series mystery cameo)
//  Locations (bible/03_WORLD.md): livingRoom, kitchen, pipRoom, backyard, patchPark, voidServer, hypeBurst
// ======================================================================
const DAY = { skyTop: '#59B4FF', skyBot: '#CDEBFF' }, NIGHT = { skyTop: '#141B45', skyBot: '#3A4A9A' }, EVE = { skyTop: '#F59E6B', skyBot: '#FFD9A8' };
const skyOf = m => m === 'night' ? NIGHT : m === 'evening' ? EVE : DAY;
// background group with optional depth-of-field blur
function bgGroup(ctx, o, fn) { if (o.dof) layer(ctx, { blur: o.dof }, fn); else fn(ctx); }
// colour grade over the whole frame (after characters, before UI): 'night' | 'evening' | 'sad' | 'warm'
function moodGrade(ctx, kind, k = 1) {
  if (!kind || kind === 'day' || k <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k;
  if (kind === 'night' || kind === 'sad') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = kind === 'sad' ? '#8C93C9' : '#7F88CF'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; const g = ctx.createRadialGradient(540, 820, 200, 540, 960, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,10,40,.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (kind === 'evening' || kind === 'warm') { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = '#FFB46B'; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}

// ---------- shared pieces ----------
function cloud(ctx, x, y, s, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.beginPath(); for (const [bx, by, br] of [[-.9, .15, .5], [-.3, -.25, .7], [.45, -.1, .62], [1.0, .2, .42]]) { ctx.moveTo(x + (bx + br) * s, y + by * s); ctx.arc(x + bx * s, y + by * s, br * s, 0, TAU); }
  ctx.rect(x - 1.3 * s, y + .1 * s, 2.7 * s, .52 * s);
  ctx.lineWidth = s * .07; ctx.strokeStyle = 'rgba(60,110,180,.28)'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.fillStyle = '#E3F1FF'; ctx.fillRect(x - 1.3 * s, y + .42 * s, 2.7 * s, .2 * s);
  ctx.restore();
}
function hills(ctx, x, y, w, col) {
  ctx.beginPath(); ctx.moveTo(x, y + 400);
  for (let i = 0; i <= 8; i++) ctx.quadraticCurveTo(x + w * (i - .5) / 8, y - 50 - (i % 2) * 40, x + w * i / 8, y);
  ctx.lineTo(x + w, y + 400); ctx.closePath(); fillStroke(ctx, col, 5, 'rgba(40,90,40,.4)');
}
function skyFill(ctx, x, y, w, h, m, t) {
  const S = skyOf(m), g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, S.skyTop); g.addColorStop(1, S.skyBot); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (m === 'night') { for (let i = 0; i < 16; i++) { const R = rng(i + 3); sparkle(ctx, x + R() * w, y + R() * h * .75, 4 + R() * 7, '#FFF7C2'); } circle(ctx, x + w * .78, y + h * .22, Math.min(w, h) * .1); ctx.fillStyle = '#FFF3C4'; ctx.fill(); }
  else { cloud(ctx, x + w * .3 + (t * 8) % (w * .8), y + h * .3, Math.min(w, h) * .16); hills(ctx, x - 20, y + h * .8, w + 40, m === 'evening' ? '#D6A06B' : '#86D27A'); }
}
function windowFrame(ctx, x, y, w, h, t, o = {}) {
  rrect(ctx, x - 20, y - 20, w + 40, h + 40, 16); fillStroke(ctx, o.frame || '#FFFFFF', 6);
  ctx.save(); rrect(ctx, x, y, w, h, 8); ctx.clip(); skyFill(ctx, x, y, w, h, o.mood, t); if (o.inside) o.inside(ctx, x, y, w, h); ctx.restore();
  rrect(ctx, x, y, w, h, 8); fillStroke(ctx, null, 6);
  line(ctx, x + w / 2, y, x + w / 2, y + h, 12, o.frame || '#FFFFFF'); line(ctx, x, y + h / 2, x + w, y + h / 2, 12, o.frame || '#FFFFFF');
  ctx.save(); ctx.globalAlpha = .35; path(ctx, [[x + w * .1, y + h * .1], [x + w * .25, y + h * .1], [x + w * .1, y + h * .3]]); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  rrect(ctx, x - 34, y + h + 10, w + 68, 26, 8); fillStroke(ctx, o.frame || '#FFFFFF', 5);            // sill
  if (o.curtain) for (const sx of [-1, 1]) {
    const cx = sx < 0 ? x - 60 : x + w + 60, sw = Math.sin(t * 1.2 + sx) * 6;
    ctx.beginPath(); ctx.moveTo(cx - 62, y - 50); ctx.lineTo(cx + 62, y - 50); ctx.quadraticCurveTo(cx + 34 * -sx + sw, y + h * .5, cx + 54, y + h + 80); ctx.lineTo(cx - 54, y + h + 80); ctx.quadraticCurveTo(cx - 34 * sx + sw, y + h * .5, cx - 62, y - 50);
    fillStroke(ctx, o.curtain, 6);
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.16)'; for (let k = 0; k < 3; k++) ctx.fillRect(cx - 50 + k * 38, y - 60, 12, h + 160); ctx.restore();
    rrect(ctx, cx - 68, y + h * .55, 136, 22, 11); fillStroke(ctx, PAL.mustard, 4);               // tie-back
  }
  if (o.curtain) { rrect(ctx, x - 150, y - 70, w + 300, 22, 11); fillStroke(ctx, '#C9A36A', 5); }
}
function wallClock(ctx, x, y, r, t, backwards = false) {
  circle(ctx, x, y, r); fillStroke(ctx, '#FFFFFF', 6); circle(ctx, x, y, r * .82); fillStroke(ctx, '#FFF8EC', 3);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, x + Math.cos(a) * r * .66, y + Math.sin(a) * r * .66, x + Math.cos(a) * r * .74, y + Math.sin(a) * r * .74, 3, '#8a8aa0'); }
  const a = (backwards ? -1 : 1) * t * .9 - 1.5; line(ctx, x, y, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, 5); line(ctx, x, y, x + Math.cos(a / 12 - .4) * r * .42, y + Math.sin(a / 12 - .4) * r * .42, 7);
  circle(ctx, x, y, r * .07); ctx.fillStyle = PAL.berry; ctx.fill();
}
function planks(ctx, y, col = PAL.wood, h = 1400) {
  ctx.fillStyle = col; ctx.fillRect(-700, y, W + 1400, h);
  const dk = shade(col, -.16), lt = shade(col, .08);
  for (let i = 0; i < 12; i++) { const yy = y + 28 + i * i * 13 + i * 10, R = rng(i + 11);
    line(ctx, -700, yy, W + 700, yy, 4, dk);
    for (let k = 0; k < 7; k++) { const xx = -300 + R() * 1700; line(ctx, xx, yy - (28 + i * 26) * .9, xx, yy, 3, dk); }
    ctx.fillStyle = lt; ctx.globalAlpha = .35; ctx.fillRect(-700, yy + 4, W + 1400, 5); ctx.globalAlpha = 1; }
  line(ctx, -700, y, W + 700, y, 7);
}
function stripeWall(ctx, base, stripe, x = -600, y = -700, w = W + 1200, h = 2000, step = 70) {
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h); ctx.fillStyle = stripe; for (let i = 0; i * step < w; i++) ctx.fillRect(x + i * step, y, step * .45, h);
}
function wainscot(ctx, y, h, col = '#FFFFFF') {
  ctx.fillStyle = col; ctx.fillRect(-700, y, W + 1400, h); line(ctx, -700, y, W + 700, y, 6);
  rrect(ctx, -700, y - 18, W + 1400, 22, 6); fillStroke(ctx, col, 5);
  for (let i = -4; i < 12; i++) { rrect(ctx, i * 170 + 22, y + 40, 126, h - 80, 10); fillStroke(ctx, shade(col, -.04), 4, 'rgba(20,18,36,.22)'); }
}
function picture(ctx, x, y, w, h, drawIn, frameCol = '#8A5632') {
  rrect(ctx, x + 8, y + 10, w, h, 8); ctx.fillStyle = 'rgba(20,18,36,.18)'; ctx.fill();
  rrect(ctx, x, y, w, h, 8); fillStroke(ctx, frameCol, 6);
  rrect(ctx, x + 14, y + 14, w - 28, h - 28, 4); fillStroke(ctx, '#FFF8EC', 4);
  ctx.save(); rrect(ctx, x + 14, y + 14, w - 28, h - 28, 4); ctx.clip(); if (drawIn) drawIn(x + w / 2, y + h - 14, w - 28, h - 28); ctx.restore();
}
function quilt(ctx, x, y, w, h, n = 4, seed = 1, rot = 0) {
  // Nana's patchwork: brand-colour squares with stitch lines
  const cols = [PAL.cobalt, PAL.gold, PAL.coral, PAL.mint, PAL.cream, PAL.terracotta, '#93C5FD', PAL.teal], R = rng(seed);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rrect(ctx, 0, 0, w, h, 14); ctx.save(); ctx.clip();
  const s = w / n; for (let j = 0; j * s < h; j++) for (let i = 0; i < n; i++) { ctx.fillStyle = cols[Math.floor(R() * cols.length)]; ctx.fillRect(i * s, j * s, s + 1, s + 1);
    if (R() > .6) star5(ctx, i * s + s / 2, j * s + s / 2, s * .16, 0, 'rgba(255,255,255,.5)', 0); }
  for (let i = 1; i < n; i++) stitch(ctx, () => { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); }, 'rgba(255,255,255,.75)', 3, [9, 7]);
  for (let j = 1; j * s < h; j++) stitch(ctx, () => { ctx.beginPath(); ctx.moveTo(0, j * s); ctx.lineTo(w, j * s); }, 'rgba(255,255,255,.75)', 3, [9, 7]);
  ctx.restore(); rrect(ctx, 0, 0, w, h, 14); fillStroke(ctx, null, 5); ctx.restore();
}
function plant(ctx, x, y, s = 1, pot = PAL.terracotta) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const leaves = [[-.9, -2.2], [-.3, -2.6], [.35, -2.45], [.95, -2.0], [-1.2, -1.5], [1.25, -1.45], [0, -1.9]];
  for (const [lx, ly] of leaves) { ctx.save(); ctx.rotate(lx * .35); ellipse(ctx, 0, ly * 70, 46, 82); fillStroke(ctx, lx > 0 ? '#2F9E5B' : '#3DB46A', 5); line(ctx, 0, ly * 70 - 70, 0, ly * 70 + 70, 3, 'rgba(255,255,255,.35)'); ctx.restore(); }
  path(ctx, [[-80, -90], [80, -90], [62, 40], [-62, 40]]); fillStroke(ctx, pot, 6); rrect(ctx, -92, -110, 184, 34, 10); fillStroke(ctx, shade(pot, -.1), 6);
  ctx.restore();
}
function floorLamp(ctx, x, y, t, on = true) {
  if (on) glow(ctx, x, y - 640, 380, 'rgba(255,210,120,.45)');
  line(ctx, x, y - 600, x, y, 14); line(ctx, x, y - 600, x, y, 7, '#C9A36A');
  ellipse(ctx, x, y, 80, 20); fillStroke(ctx, '#C9A36A', 5);
  path(ctx, [[x - 90, y - 600], [x + 90, y - 600], [x + 60, y - 760], [x - 60, y - 760]]); fillStroke(ctx, on ? '#FFE9B0' : '#F2E4C4', 6);
}
function sofa(ctx, x, y, s = 1, col = PAL.mustard, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const dk = shade(col, -.22);
  rrect(ctx, -470, -430, 940, 300, 60); fillStroke(ctx, dk, 7);
  for (let i = 0; i < 3; i++) { rrect(ctx, -430 + i * 290, -400, 280, 250, 44); fillStroke(ctx, col, 6); ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, -400 + i * 290, -380, 120, 22, 11); ctx.fill();
    for (let k = 0; k < 2; k++) { circle(ctx, -350 + i * 290 + k * 120, -280, 7); ctx.fillStyle = dk; ctx.fill(); } }
  rrect(ctx, -470, -190, 940, 150, 40); fillStroke(ctx, col, 7);
  for (let i = 1; i < 3; i++) line(ctx, -470 + i * 313, -180, -470 + i * 313, -60, 4, dk);
  for (const sx of [-1, 1]) { rrect(ctx, sx * 470 - 70, -290, 140, 260, 50); fillStroke(ctx, shade(col, -.08), 7); }
  for (const lx of [-430, 400]) { rrect(ctx, lx, -40, 30, 50, 8); fillStroke(ctx, PAL.woodD, 5); }
  if (o.quilt !== false) quilt(ctx, 250, -440, 250, 330, 3, 4, .12);                              // Nana's quilt over the arm
  if (o.pillows !== false) { ctx.save(); ctx.translate(-330, -250); ctx.rotate(-.15); rrect(ctx, -80, -80, 160, 150, 40); fillStroke(ctx, PAL.cobalt, 6); patchMark(ctx, 0, -5, 60, PAL.gold, .1); ctx.restore(); }
  ctx.restore();
}
function rugRound(ctx, x, y, rx, ry, col = PAL.terracotta) {
  ellipse(ctx, x, y, rx, ry); fillStroke(ctx, col, 6);
  ellipse(ctx, x, y, rx * .82, ry * .78); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,248,236,.7)'; ctx.setLineDash([24, 16]); ctx.stroke(); ctx.setLineDash([]);
  ellipse(ctx, x, y, rx * .55, ry * .5); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,248,236,.4)'; ctx.stroke();
}
function hollowCameo(ctx, x, y, s, t) { ctx.save(); ctx.globalAlpha = .9; drawAvatar(ctx, { x, y, s, look: CAST.hollow, t, shadow: false, breathe: false }); ctx.restore(); }

// ======================================================================
//  1. LIVING ROOM — sage stripes, white wainscot, mustard sofa + Nana's quilt, gallery wall, brass lamp
// ======================================================================
function livingRoom(ctx, cam, t, o = {}) {
  const m = o.mood || 'day';
  bgGroup(ctx, o, c => {
    applyCam(c, cam, .5);
    stripeWall(c, PAL.sage, '#DCEAE3');
    rrect(c, -700, -40, W + 1400, 36, 4); fillStroke(c, '#FFFFFF', 5);                                // crown moulding
    windowFrame(c, 610, 240, 320, 380, t, { curtain: PAL.terracotta, mood: m, inside: o.hollow ? (cc, x, y, w, h) => hollowCameo(cc, x + w * .75, y + h + 30, 180, t) : null });
    // gallery wall: family photo, quilt square, "home" sign
    picture(c, 90, 210, 250, 230, (cx, by) => { c.save(); c.fillStyle = '#BFE3FF'; c.fillRect(cx - 120, by - 210, 240, 210); c.restore();
      drawAvatar(c, { x: cx - 50, y: by + 40, s: 230, look: CAST.pip, face: { eyes: 'happy', mouth: 'grin' }, shadow: false, t: 0, breathe: false });
      drawAvatar(c, { x: cx + 55, y: by + 40, s: 190, look: CAST.mina, face: { eyes: 'happy', mouth: 'laugh' }, shadow: false, t: 0, breathe: false, noScale: true }); });
    picture(c, 380, 260, 150, 150, (cx, by, w, h) => quilt(c, cx - w / 2, by - h, w, h, 3, 9), '#2563EB');
    rrect(c, 140, 490, 170, 64, 12); fillStroke(c, PAL.cream, 5); text(c, 'home ♥', 225, 523, 34, PAL.terracotta, INK, 0, TITLE, 400);
    wallClock(c, 455, 520, 58, t, o.bug === 'clock');
    applyCam(c, cam, .72);
    wainscot(c, 840, 300);
    floorLamp(c, 110, 1180, t, m !== 'day');
    plant(c, 975, 1150, .9);
    applyCam(c, cam, 1);
    planks(c, 1140);
    if (o.rug !== false) rugRound(c, 540, 1560, 610, 165);
    if (o.sofa !== false) sofa(c, o.sofaX ?? 540, o.sofaY ?? 1330, o.sofaS ?? 1, o.sofaCol);
    if (o.bug === 'socks') { c.save(); c.translate(820, 1640); c.rotate(.3); rrect(c, -30, -60, 60, 110, 20); fillStroke(c, '#FB7185', 5); c.restore(); c.save(); c.translate(900, 1650); c.rotate(-.2); rrect(c, -30, -60, 60, 110, 20); fillStroke(c, '#FB7185', 5); c.restore(); }
  });
}
function livingRoomFG(ctx, cam, t, o = {}) {
  if (o.fg === false) return;
  layer(ctx, { blur: o.fgBlur ?? 7 }, c => {
    applyCam(c, cam, 1.35);
    // coffee table edge + mug in the near foreground
    rrect(c, -200, 1790, 760, 300, 30); fillStroke(c, PAL.woodD, 8); rrect(c, -200, 1790, 760, 40, 20); fillStroke(c, shade(PAL.wood, .1), 6);
    mugProp(c, 340, 1760, 110);
    // monstera leaves from the right edge
    for (const [lx, ly, a] of [[1080, 1500, -.6], [1120, 1700, -.2]]) { c.save(); c.translate(lx, ly); c.rotate(a); ellipse(c, -90, 0, 170, 80); fillStroke(c, '#2F9E5B', 7); line(c, -250, 0, 60, 0, 4, 'rgba(255,255,255,.3)'); c.restore(); }
  });
}

// ======================================================================
//  2. KITCHEN — cream walls, sage cabinets, butcher-block counter, Mina's fridge drawings, calendar
// ======================================================================
function kitchen(ctx, cam, t, o = {}) {
  const m = o.mood || 'day';
  bgGroup(ctx, o, c => {
    applyCam(c, cam, .5);
    c.fillStyle = PAL.cream; c.fillRect(-700, -700, W + 1400, 2000);
    // upper cabinets
    for (let i = 0; i < 2; i++) { const cx = 40 + i * 230; rrect(c, cx, 90, 210, 300, 14); fillStroke(c, '#8FB9A8', 6); rrect(c, cx + 18, 110, 174, 260, 10); fillStroke(c, null, 3, 'rgba(20,18,36,.25)'); circle(c, cx + (i ? 30 : 180), 340, 9); fillStroke(c, PAL.mustard, 3); }
    windowFrame(c, 560, 230, 300, 300, t, { mood: m, inside: o.hollow ? (cc, x, y, w, h) => hollowCameo(cc, x + w * .25, y + h + 40, 170, t) : null });
    for (let i = 0; i < 3; i++) { const px = 600 + i * 110; path(c, [[px - 34, 560], [px + 34, 560], [px + 26, 610], [px - 26, 610]]); fillStroke(c, PAL.terracotta, 4); ellipse(c, px, 540, 30, 30); fillStroke(c, '#3DB46A', 4); }
    // calendar (bug: shows FEB 30)
    rrect(c, 920, 260, 140, 170, 10); fillStroke(c, '#FFFFFF', 5); rrect(c, 920, 260, 140, 44, 10); fillStroke(c, PAL.berry, 5);
    text(c, 'FEB', 990, 283, 26, '#fff', INK, 0, UIF, 700); text(c, o.bug === 'calendar' ? '30' : '14', 990, 370, 70, INK, INK, 0, TITLE, 400);
    wallClock(c, 990, 520, 52, t, o.bug === 'clock');
    applyCam(c, cam, .75);
    // sage subway-tile backsplash
    c.fillStyle = '#DCEAE3'; c.fillRect(-700, 680, W + 1400, 330);
    c.strokeStyle = '#BFD7CB'; c.lineWidth = 3; for (let j = 0; j < 6; j++) { const yy = 680 + j * 55; c.beginPath(); c.moveTo(-700, yy); c.lineTo(W + 700, yy); c.stroke(); for (let i = -8; i < 16; i++) { const xx = i * 110 + (j % 2) * 55; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 55); c.stroke(); } }
    // fridge with Mina's drawings
    rrect(c, -40, 520, 330, 720, 30); fillStroke(c, '#F1F5F9', 7); line(c, -40, 780, 290, 780, 5); rrect(c, 250, 580, 18, 140, 8); fillStroke(c, '#94A3B8', 4); rrect(c, 250, 820, 18, 170, 8); fillStroke(c, '#94A3B8', 4);
    c.save(); c.translate(70, 640); c.rotate(-.06); rrect(c, -60, -70, 140, 120, 6); fillStroke(c, '#FFFFFF', 3);
      for (const [dx, col] of [[-25, PAL.cobalt], [5, PAL.mint], [35, PAL.coral]]) { circle(c, dx, -25, 13); c.lineWidth = 3; c.strokeStyle = col; c.stroke(); line(c, dx, -12, dx, 18, 3, col); }
      text(c, 'MY FAMLY', 10, 38, 18, PAL.berry, INK, 0, UIF, 700); circle(c, 10, -72, 9); c.fillStyle = PAL.berry; c.fill(); c.restore();
    c.save(); c.translate(120, 900); c.rotate(.05); rrect(c, -70, -60, 150, 130, 6); fillStroke(c, '#FEF3C7', 3); text(c, 'TO DO:', 5, -30, 20, INK, INK, 0, UIF, 700);
      ['milk', 'fix wifi', 'patch!'].forEach((s2, i) => text(c, '• ' + s2, -50, 5 + i * 26, 18, '#3A3550', INK, 0, UIF, 500, 'left')); c.restore();
    applyCam(c, cam, 1);
    c.fillStyle = '#F3E6D0'; c.fillRect(-700, 1180, W + 1400, 1400);
    c.strokeStyle = '#E2D2B6'; c.lineWidth = 4; for (let j = 0; j < 9; j++) { const yy = 1180 + j * j * 16 + j * 40; c.beginPath(); c.moveTo(-700, yy); c.lineTo(W + 700, yy); c.stroke(); }
    for (let i = -6; i < 14; i++) { c.beginPath(); c.moveTo(540 + i * 140, 1180); c.lineTo(540 + i * 420, 2600); c.stroke(); }
    line(c, -700, 1180, W + 700, 1180, 6);
    // counter (behind the characters on the right)
    rrect(c, 330, 1010, 900, 70, 14); fillStroke(c, '#D8A26B', 7); for (let i = 0; i < 6; i++) line(c, 360 + i * 140, 1018, 360 + i * 140, 1072, 3, 'rgba(120,70,30,.35)');
    rrect(c, 350, 1080, 860, 260, 10); fillStroke(c, '#8FB9A8', 7); for (let i = 0; i < 3; i++) { rrect(c, 375 + i * 280, 1100, 250, 210, 10); fillStroke(c, null, 3, 'rgba(20,18,36,.25)'); }
    // cookie jar + fruit bowl on the counter
    rrect(c, 820, 880, 130, 140, 30); fillStroke(c, 'rgba(230,245,255,.85)', 6); rrect(c, 835, 860, 100, 30, 10); fillStroke(c, PAL.terracotta, 5); for (let i = 0; i < 3; i++) { circle(c, 850 + i * 35, 975 - (i % 2) * 30, 22); fillStroke(c, '#D9A066', 3); }
    ellipse(c, 560, 1000, 110, 30); fillStroke(c, '#FFFFFF', 5); for (const [fx, col] of [[515, PAL.berry], [565, PAL.gold], [610, '#86C232']]) { circle(c, fx, 975, 32); fillStroke(c, col, 4); }
  });
}
function kitchenFG(ctx, cam, t, o = {}) {
  if (o.fg === false) return;
  layer(ctx, { blur: o.fgBlur ?? 7 }, c => {
    applyCam(c, cam, 1.3);
    // pendant lamp hanging into the top of frame
    line(c, 260, -300, 260, 60, 6); path(c, [[160, 160], [360, 160], [320, 50], [200, 50]]); fillStroke(c, PAL.mustard, 7); glow(c, 260, 200, 200, 'rgba(255,220,140,.5)');
    // island edge at the bottom
    rrect(c, -200, 1820, 1500, 400, 30); fillStroke(c, '#D8A26B', 8);
  });
}

// ======================================================================
//  3. PIP'S ROOM — cobalt-dusk walls with star decals, sloped ceiling, fairy lights, gaming desk, quilt bed
// ======================================================================
function pipRoom(ctx, cam, t, o = {}) {
  const m = o.mood || 'day';
  bgGroup(ctx, o, c => {
    applyCam(c, cam, .5);
    c.fillStyle = '#5B7BD5'; c.fillRect(-700, -700, W + 1400, 2000);
    c.fillStyle = 'rgba(255,255,255,.06)'; for (let i = -6; i < 14; i++) c.fillRect(i * 140, -700, 70, 2000);
    path(c, [[-700, -700], [420, -700], [-700, 520]]); fillStroke(c, '#4766C0', 6);                     // sloped ceiling
    for (let i = 0; i < 9; i++) { const R = rng(i + 50); star5(c, 380 + R() * 650, 80 + R() * 500, 10 + R() * 14, R(), 'rgba(255,243,176,.85)', 0); }
    // fairy lights
    c.beginPath(); c.moveTo(-100, 120); c.quadraticCurveTo(540, 300, 1180, 90); c.lineWidth = 3; c.strokeStyle = '#1E293B'; c.stroke();
    for (let i = 0; i < 12; i++) { const k = i / 11, x = lerp(-100, 1180, k), y = (1 - k) * (1 - k) * 120 + 2 * (1 - k) * k * 300 + k * k * 90 + 18; const on = (Math.sin(t * 3 + i * 1.7) + 1) / 2;
      glow(c, x, y, 40, `rgba(255,214,120,${.25 + on * .4})`); circle(c, x, y, 11); fillStroke(c, ['#FDE68A', '#FCA5A5', '#A7F3D0'][i % 3], 3); }
    windowFrame(c, 640, 300, 280, 330, t, { curtain: PAL.gold, mood: m, inside: o.hollow ? (cc, x, y, w, h) => hollowCameo(cc, x + w * .7, y + h + 20, 150, t) : null });
    // game poster (bug: hung upside down)
    c.save(); c.translate(250, 400); if (o.bug === 'poster') c.rotate(Math.PI);
    rrect(c, -120, -150, 240, 300, 12); fillStroke(c, PAL.coral, 6); patchMark(c, 0, -50, 110, PAL.gold, -.1);
    text(c, 'PATCH', 0, 50, 54, '#fff', INK, 10, TITLE, 400); text(c, 'PARK', 0, 105, 54, PAL.gold, INK, 10, TITLE, 400); c.restore();
    // shelf with trophy and block toys
    rrect(c, 60, 640, 380, 22, 6); fillStroke(c, PAL.wood, 5);
    rrect(c, 90, 560, 60, 80, 10); fillStroke(c, PAL.gold, 5); rrect(c, 105, 530, 30, 30, 8); fillStroke(c, PAL.gold, 4);
    for (let i = 0; i < 3; i++) { cel(c, 200 + i * 70, 640 - 50 - (i % 2) * 20, 50, 50 + (i % 2) * 20, [PAL.mint, PAL.berry, PAL.cobalt][i], { r: 8, lw: 4 }); }
    applyCam(c, cam, 1);
    c.fillStyle = '#7FB59A'; c.fillRect(-700, 1120, W + 1400, 1500);                                   // sage carpet
    c.fillStyle = 'rgba(255,255,255,.06)'; for (let j = 0; j < 30; j++) { const R = rng(j + 300); c.fillRect(R() * W, 1130 + R() * 800, 60, 4); }
    line(c, -700, 1120, W + 700, 1120, 7);
    // bed with Nana's quilt (left)
    rrect(c, -300, 780, 90, 460, 20); fillStroke(c, PAL.woodD, 7);
    rrect(c, -260, 930, 640, 300, 30); fillStroke(c, PAL.woodD, 7); rrect(c, -230, 880, 260, 110, 40); fillStroke(c, '#FFFFFF', 6);
    quilt(c, -240, 950, 600, 230, 6, 21);
    // desk + monitor showing Patch Park (right)
    rrect(c, 640, 960, 520, 40, 10); fillStroke(c, PAL.wood, 7); rrect(c, 680, 1000, 30, 220, 8); fillStroke(c, PAL.woodD, 5); rrect(c, 1080, 1000, 30, 220, 8); fillStroke(c, PAL.woodD, 5);
    rrect(c, 690, 700, 360, 230, 18); fillStroke(c, '#1E293B', 7);
    c.save(); rrect(c, 705, 715, 330, 200, 10); c.clip(); skyFill(c, 705, 715, 330, 200, 'day', t); c.fillStyle = '#7CCB6A'; c.fillRect(705, 860, 330, 60);
      cel(c, 760, 800, 60, 60, PAL.coral, { r: 6, lw: 3 }); cel(c, 900, 780, 80, 80, PAL.cobalt, { r: 6, lw: 3 }); patchMark(c, 860, 880, 34, PAL.gold, 0, { lw: 2 }); c.restore();
    rrect(c, 850, 930, 40, 30, 4); fillStroke(c, '#1E293B', 5);
    rrect(c, 740, 935, 200, 26, 6); fillStroke(c, '#334155', 4); glow(c, 870, 815, 260, 'rgba(120,200,255,.22)');
    if (o.bug === 'socks') { c.save(); c.translate(520, 1500); rrect(c, -40, -70, 80, 130, 26); fillStroke(c, '#34D399', 5); c.restore(); }
  });
}
function pipRoomFG(ctx, cam, t, o = {}) {
  if (o.fg === false) return;
  layer(ctx, { blur: o.fgBlur ?? 7 }, c => {
    applyCam(c, cam, 1.3);
    // gaming chair back (right) + beanbag edge (left)
    rrect(c, 900, 1350, 340, 700, 120); fillStroke(c, '#1E293B', 9); rrect(c, 960, 1420, 220, 460, 90); fillStroke(c, PAL.cobalt, 6);
    ellipse(c, -60, 1900, 330, 230); fillStroke(c, PAL.coral, 9);
  });
}

// ======================================================================
//  4. BACKYARD — fence, treehouse, Button's doghouse, garden, tire swing, mowed stripes
// ======================================================================
function backyard(ctx, cam, t, o = {}) {
  const m = o.mood || 'day', S = skyOf(m);
  bgGroup(ctx, o, c => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, S.skyTop); g.addColorStop(.55, S.skyBot); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    applyCam(c, cam, .1); if (m === 'night') { for (let i = 0; i < 30; i++) { const R = rng(i + 9); sparkle(c, R() * W, R() * 800, 4 + R() * 8, '#FFF7C2'); } circle(c, 820, 260, 70); c.fillStyle = '#FFF3C4'; c.fill(); }
    else { cloud(c, 200 + t * 10, 260, 90); cloud(c, 820 + t * 6, 170, 70); }
    applyCam(c, cam, .3);
    hills(c, -500, 900, W + 1000, m === 'night' ? '#3B5B7A' : '#9BD98A');
    // neighbour roofs
    for (const [hx2, col] of [[-80, '#F4A261'], [260, '#93C5FD'], [760, '#FCA5A5']]) { rrect(c, hx2, 760, 260, 200, 10); fillStroke(c, '#FFF8EC', 5); path(c, [[hx2 - 20, 770], [hx2 + 130, 660], [hx2 + 280, 770]]); fillStroke(c, col, 5); rrect(c, hx2 + 100, 820, 60, 60, 6); fillStroke(c, m === 'night' ? '#FDE68A' : '#BFE3FF', 4); }
    applyCam(c, cam, .6);
    // fence
    c.fillStyle = '#E8C9A0'; for (let i = -6; i < 14; i++) { const fx = i * 95; path(c, [[fx, 1060], [fx, 860], [fx + 38, 830], [fx + 76, 860], [fx + 76, 1060]]); fillStroke(c, '#E8C9A0', 5); }
    rrect(c, -700, 900, W + 1400, 26, 6); fillStroke(c, '#D6B183', 5); rrect(c, -700, 1000, W + 1400, 26, 6); fillStroke(c, '#D6B183', 5);
    if (o.bug === 'cat' || o.cat) catOnFence(c, 780, 840, t, o.bug === 'cat');
    if (o.hollow) hollowCameo(c, 610, 1010, 190, t);
    // treehouse tree (left)
    rrect(c, 40, 520, 90, 560, 30); fillStroke(c, '#8A5632', 7);
    for (const [bx, by, br] of [[30, 420, 190], [-120, 520, 150], [190, 500, 150], [90, 300, 140]]) { circle(c, bx, by, br); fillStroke(c, m === 'night' ? '#2F6B4A' : '#3DB46A', 7); }
    rrect(c, -60, 600, 300, 170, 14); fillStroke(c, '#C97B4A', 7); path(c, [[-90, 610], [90, 500], [270, 610]]); fillStroke(c, PAL.cobalt, 7);
    rrect(c, 40, 650, 90, 90, 10); fillStroke(c, m === 'night' ? '#FDE68A' : '#BFE3FF', 5);
    line(c, 230, 520, 230, 450, 4); path(c, [[230, 450], [300, 470], [230, 490]]); fillStroke(c, PAL.gold, 4); text(c, 'P+M', 262, 470, 18, INK, INK, 0, UIF, 700);
    line(c, -130, 560, -130, 820, 4, '#5B3A26'); ellipse(c, -130, 860, 60, 44); c.lineWidth = 22; c.strokeStyle = '#1F2937'; c.stroke();
    for (const lx of [150, 200]) line(c, lx, 770, lx, 1040, 4, '#8A5632'); for (let k = 0; k < 6; k++) line(c, 150, 800 + k * 42, 200, 800 + k * 42, 4, '#8A5632');
    applyCam(c, cam, 1);
    // grass with mowed stripes
    c.fillStyle = m === 'night' ? '#3E7A55' : '#7CCB6A'; c.fillRect(-700, 1060, W + 1400, 1600);
    c.fillStyle = m === 'night' ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.12)'; for (let i = -6; i < 14; i++) { path(c, [[540 + i * 120, 1060], [540 + i * 120 + 60, 1060], [540 + i * 420 + 210, 2600], [540 + i * 420, 2600]]); c.fill(); }
    line(c, -700, 1060, W + 700, 1060, 6);
    // doghouse (right)
    rrect(c, 770, 1020, 300, 230, 12); fillStroke(c, PAL.terracotta, 7); path(c, [[740, 1030], [920, 890], [1100, 1030]]); fillStroke(c, PAL.navy2, 7);
    patchMark(c, 920, 975, 56, PAL.gold, .1, { lw: 3 }); rrect(c, 860, 1110, 120, 140, 60); fillStroke(c, '#3B2416', 6); rrect(c, 840, 1050, 160, 44, 10); fillStroke(c, PAL.cream, 4); text(c, 'BUTTON', 920, 1073, 26, PAL.terracotta, INK, 0, TITLE, 400);
    // stepping stones + garden bed
    for (let i = 0; i < 4; i++) { ellipse(c, 420 + i * 40, 1200 + i * 120, 80 + i * 14, 26 + i * 6); fillStroke(c, '#E5E7EB', 5); }
    rrect(c, -100, 1180, 360, 80, 16); fillStroke(c, PAL.woodD, 6); for (let i = 0; i < 6; i++) { const fx = -70 + i * 55; line(c, fx, 1185, fx, 1140, 4, '#2F9E5B'); circle(c, fx, 1130, 16); fillStroke(c, [PAL.berry, PAL.gold, PAL.coral][i % 3], 3); }
  });
}
function backyardFG(ctx, cam, t, o = {}) {
  if (o.fg === false) return;
  layer(ctx, { blur: o.fgBlur ?? 6 }, c => {
    applyCam(c, cam, 1.35);
    for (const [bx, by, r, col] of [[-60, 1880, 230, '#3DB46A'], [120, 1960, 180, '#2F9E5B'], [1100, 1900, 240, '#2F9E5B']]) { circle(c, bx, by, r); fillStroke(c, col, 8); }
    for (let i = 0; i < 5; i++) { circle(c, -20 + i * 50, 1720 + (i % 2) * 40, 22); fillStroke(c, [PAL.berry, PAL.gold][i % 2], 4); }
  });
}
function catOnFence(ctx, x, y, t, threeEars) {
  ctx.save(); ctx.translate(x, y);
  const ears = threeEars ? [-30, 0, 30] : [-26, 26];
  for (const ex of ears) { path(ctx, [[ex - 16, -40], [ex, -78], [ex + 16, -40]]); fillStroke(ctx, '#6B7280', 4); }
  cel(ctx, -48, -60, 96, 70, '#6B7280', { r: 22, lw: 4 }); cel(ctx, -40, 0, 80, 60, '#6B7280', { r: 18, lw: 4 });
  for (const sx of [-1, 1]) { ellipse(ctx, sx * 18, -30, 7, 9); ctx.fillStyle = '#A3E635'; ctx.fill(); line(ctx, sx * 18, -36, sx * 18, -24, 3, INK); }
  ctx.beginPath(); ctx.moveTo(40, 40); ctx.quadraticCurveTo(80 + Math.sin(t * 3) * 12, 30, 70, -10); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#6B7280'; ctx.stroke();
  ctx.restore();
}

// ======================================================================
//  5. PATCH PARK — the in-game Roblox world: blocky cube trees, stitched baseplate, branded shops, patch spawn
// ======================================================================
function sky(ctx, top = '#4FA8FF', bot = '#CDEBFF') {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(.6, bot); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function cubeTree(ctx, x, y, s = 1, col = '#3DB46A') {
  cel(ctx, x - 20 * s, y - 130 * s, 40 * s, 140 * s, '#8A5632', { r: 6 * s, lw: 5 });
  cel(ctx, x - 100 * s, y - 300 * s, 200 * s, 180 * s, col, { r: 24 * s, lw: 6, depth: 22 * s });
  cel(ctx, x - 60 * s, y - 380 * s, 120 * s, 100 * s, shade(col, .1), { r: 20 * s, lw: 6, depth: 16 * s });
}
function building(ctx, x, y, w, h, col, sign, roof) {
  cel(ctx, x, y - h, w, h, col, { r: 14, depth: 26, lw: 6 });
  const cols = Math.max(2, Math.round(w / 110)), rows = Math.max(1, Math.round((h - 180) / 130));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const wx = x + w * (i + .5) / cols - 30, wy = y - h + 40 + j * 130; rrect(ctx, wx, wy, 60, 70, 10); fillStroke(ctx, '#D9F2FF', 5); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(wx + 10, wy + 10, 14, 30); }
  // striped awning + sign
  if (sign) { const ay = y - 190; ctx.save(); rrect(ctx, x - 14, ay - 16, w + 28, 60, 12); ctx.clip(); for (let i = 0; i * 50 < w + 40; i++) { ctx.fillStyle = i % 2 ? '#FFFFFF' : sign[1]; ctx.fillRect(x - 14 + i * 50, ay - 16, 50, 60); } ctx.restore(); rrect(ctx, x - 14, ay - 16, w + 28, 60, 12); fillStroke(ctx, null, 6);
    rrect(ctx, x + 18, ay - 110, w - 36, 84, 16); fillStroke(ctx, PAL.navy, 6); stitch(ctx, () => rrect(ctx, x + 28, ay - 100, w - 56, 64, 10), PAL.gold, 3, [10, 8]);
    text(ctx, sign[0], x + w / 2, ay - 66, 40, '#FFFFFF', INK, 0, TITLE, 400);
    rrect(ctx, x + w / 2 - 55, y - 130, 110, 130, 14); fillStroke(ctx, '#3B2416', 6); }
}
function baseplate(ctx, y, col = '#7ED36A') {
  ctx.fillStyle = col; ctx.fillRect(-900, y, W + 1800, H + 1400);
  ctx.fillStyle = shade(col, -.07);
  for (let j = 0; j < 14; j++) { const yy = y + 30 + j * j * 9 + j * 30, sz = 8 + j * 2.4; for (let i = -14; i < 26; i++) { ellipse(ctx, i * (60 + j * 8) + (j % 2) * 30, yy, sz, sz * .45); ctx.fill(); } }
  // stitched seams between plates (brand detail)
  for (let k = -3; k <= 4; k++) stitch(ctx, () => { ctx.beginPath(); ctx.moveTo(540 + k * 160, y); ctx.lineTo(540 + k * 700, y + 1600); }, 'rgba(255,255,255,.45)', 5, [18, 14]);
  for (const yy of [y + 160, y + 470]) stitch(ctx, () => { ctx.beginPath(); ctx.moveTo(-900, yy); ctx.lineTo(W + 900, yy); }, 'rgba(255,255,255,.4)', 5, [18, 14]);
  line(ctx, -900, y, W + 900, y, 6, 'rgba(30,90,30,.5)');
}
function patchPark(ctx, cam, t, o = {}) {
  const hz = o.horizon ?? 1050, m = o.mood || 'day', S = skyOf(m);
  bgGroup(ctx, o, c => {
    sky(c, o.skyTop || S.skyTop, o.skyBot || S.skyBot);
    applyCam(c, cam, .1); cloud(c, 200 + t * 10, 260, 90); cloud(c, 820 + t * 6, 160, 70);
    // floating obby islands in the far distance
    for (const [ix, iy, col] of [[180, 520, PAL.coral], [880, 430, PAL.grape], [560, 340, PAL.gold]]) { const by = iy + Math.sin(t * 1.2 + ix) * 8; cel(c, ix - 70, by, 140, 40, col, { r: 10, lw: 4, depth: 12 }); cel(c, ix - 50, by + 40, 100, 30, '#8A5632', { r: 8, lw: 4 }); }
    applyCam(c, cam, .3); hills(c, -400, hz - 60, W + 800, '#9BE38A');
    if (o.buildings !== false) {
      applyCam(c, cam, .55);
      const B = [[-300, 280, 520, PAL.coral, null], [10, 320, 640, '#4F8CFF', [o.bug === 'sign' ? 'PATHC SHOP' : 'PATCH SHOP', PAL.berry]], [360, 260, 420, PAL.gold, null], [650, 300, 700, PAL.grape, ['QUILT OBBY', PAL.cobalt]], [980, 290, 520, PAL.mint, ['BUG LAB', PAL.forest]], [1300, 260, 600, '#FB7185', null]];
      for (const [bx, bw, bh, bc, sg] of B) building(c, bx, hz, bw, bh, bc, sg);
      for (const tx of [-60, 340, 620, 960, 1280]) cubeTree(c, tx, hz + 30, .5, tx % 2 ? '#3DB46A' : '#4CC977');
      if (o.hollow) hollowCameo(c, 1010, hz + 40, 230, t);
    }
    applyCam(c, cam, 1);
    baseplate(c, hz, o.ground);
    if (o.plaza !== false) patchSpawn(c, 540, hz + 470, 1.3, t);
  });
}
function patchParkFG(ctx, cam, t, o = {}) {
  if (o.fg === false) return;
  layer(ctx, { blur: o.fgBlur ?? 6 }, c => {
    applyCam(c, cam, 1.35);
    cel(c, -160, 1660, 420, 330, '#3DB46A', { r: 40, lw: 8, depth: 30 });                                   // blocky bush, left
    rrect(c, 1000, 1350, 36, 600, 10); fillStroke(c, '#8A5632', 7); rrect(c, 840, 1300, 330, 130, 16); fillStroke(c, PAL.navy, 7); // signpost, right
    text(c, '→ OBBY', 1000, 1365, 48, PAL.gold, INK, 0, TITLE, 400);
  });
}
// spawn pad shaped like a stitched patch, glowing star
function patchSpawn(ctx, x, y, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * .38);
  rrect(ctx, -300, -300 + 40, 600, 600, 80); ctx.fillStyle = 'rgba(20,18,36,.25)'; ctx.fill();
  rrect(ctx, -300, -300, 600, 600, 80); fillStroke(ctx, '#E9EEF8', 12);
  rrect(ctx, -220, -220, 440, 440, 60); ctx.fillStyle = PAL.cobalt; ctx.fill();
  stitch(ctx, () => rrect(ctx, -260, -260, 520, 520, 70), PAL.gold, 14, [40, 26], -t * 60);
  star5(ctx, 0, 0, 150, 0, PAL.gold, 12);
  const k = (t * .8) % 1; rrect(ctx, -220 - k * 140, -220 - k * 140, 440 + k * 280, 440 + k * 280, 60 + k * 30); ctx.lineWidth = 14; ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.stroke();
  ctx.restore();
}
// kept for old shots: robloxWorld / bedroom / spawnPad map onto the brand versions
const robloxWorld = patchPark, bedroom = pipRoom;
function spawnPad(ctx, x, y, s = 1, t = 0) { patchSpawn(ctx, x, y, s * .9, t); }

// ======================================================================
//  6. VOID SERVER — where bans, glitches and h0llow live: navy void, cyan pixel floor, broken blocks
// ======================================================================
function voidServer(ctx, cam, t, o = {}) {
  bgGroup(ctx, o, c => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createRadialGradient(540, 800, 100, 540, 900, 1300); g.addColorStop(0, '#2A2F6E'); g.addColorStop(1, '#070818'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    applyCam(c, cam, .2);
    for (let i = 0; i < 40; i++) { const R = rng(i + 700), s = 6 + R() * 14; c.globalAlpha = .3 + .5 * ((Math.sin(t * 2 + i) + 1) / 2); c.fillStyle = ['#22D3EE', '#E11D48', '#FACC15', '#fff'][i % 4]; c.fillRect(R() * W, R() * 1000, s, s); }
    c.globalAlpha = 1;
    applyCam(c, cam, .5);
    for (const [bx, by, bs, col] of [[160, 520, 120, PAL.cobalt], [860, 420, 90, PAL.berry], [700, 760, 70, PAL.gold], [260, 860, 60, PAL.mint]]) { c.save(); c.translate(bx, by + Math.sin(t * 1.4 + bx) * 14); c.rotate(t * .3 + bx); cel(c, -bs / 2, -bs / 2, bs, bs, col, { r: bs * .12, lw: 5 }); c.restore(); }
    applyCam(c, cam, 1);
    const hz = 1060; c.strokeStyle = 'rgba(34,211,238,.55)'; c.lineWidth = 3;
    for (let j = 0; j < 14; j++) { const yy = hz + j * j * 9 + j * 20; c.beginPath(); c.moveTo(-900, yy); c.lineTo(W + 900, yy); c.stroke(); }
    for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(540 + i * 60, hz); c.lineTo(540 + i * 380, 2600); c.stroke(); }
    const gl = c.createLinearGradient(0, hz - 60, 0, hz + 40); gl.addColorStop(0, 'rgba(34,211,238,0)'); gl.addColorStop(.6, 'rgba(34,211,238,.5)'); gl.addColorStop(1, 'rgba(34,211,238,0)'); c.fillStyle = gl; c.fillRect(-900, hz - 60, W + 1800, 100);
  });
}

// ======================================================================
//  7. HYPE BURST — brand version of the sunburst: stitched rays in cobalt / gold, quilt corners
// ======================================================================
function hypeBurst(ctx, t, c1 = PAL.gold, c2 = '#FDE68A', cx = 540, cy = 880, n = 16) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
  ctx.translate(cx, cy); ctx.rotate(t * .22);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2400, a, a + TAU / n / 2); ctx.closePath(); ctx.fillStyle = c2; ctx.fill();
    stitch(ctx, () => { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 160, Math.sin(a) * 160); ctx.lineTo(Math.cos(a) * 2400, Math.sin(a) * 2400); }, 'rgba(255,255,255,.55)', 5, [22, 16]); }
  ctx.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createRadialGradient(cx, cy, 120, cx, cy, 1200); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(20,18,60,.18)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
const sunburst = (ctx, t, c1, c2, cx, cy, n) => hypeBurst(ctx, t, c1 || PAL.gold, c2 || '#FDE68A', cx, cy, n);
function sparkle(ctx, x, y, r, col = '#fff') {
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .08); ctx.strokeStyle = 'rgba(234,179,8,.8)'; ctx.stroke();
}
function goldMansion(ctx, x, y, s = 1, t = 0, glw = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glw > 0) { const g = ctx.createRadialGradient(0, -400, 50, 0, -400, 900); g.addColorStop(0, `rgba(255,240,150,${.6 * glw})`); g.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = g; ctx.fillRect(-900, -1300, 1800, 1400); }
  cel(ctx, -480, -560, 960, 560, '#FFC93A', { r: 20, depth: 40, lw: 8 }); cel(ctx, -220, -880, 440, 340, '#FFD65A', { r: 18, depth: 30, lw: 8 });
  path(ctx, [[-560, -560], [0, -720], [560, -560]]); fillStroke(ctx, '#FF9F1A', 9); path(ctx, [[-270, -880], [0, -1060], [270, -880]]); fillStroke(ctx, '#FF9F1A', 9);
  for (let i = 0; i < 6; i++) { rrect(ctx, -440 + i * 168, -540, 44, 540, 14); fillStroke(ctx, '#FFF1B3', 6); }
  rrect(ctx, -90, -300, 180, 300, 90); fillStroke(ctx, '#A0662A', 8); patchCoin(ctx, 0, -760, 70, t * 2);
  ctx.restore();
}
