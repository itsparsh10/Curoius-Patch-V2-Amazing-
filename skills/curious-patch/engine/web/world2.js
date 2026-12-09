// ======================================================================
//  CURIOUS PATCH V2 — WORLD EXPANSION + SET REGISTRY
//  New sets (bg / fg): minaRoom, classroom, bathroom, supermarket, playground, patchShop
//  Modular pieces: doorway(ctx, x, y, w, h, open, o), blanketFG(ctx, cam, t, o), deskFG(...)
//  All sets are registered in SETS so stage({set: 'name'}) works; legacy calls keep working.
// ======================================================================
// a door in a frame. open 0..1 swings the leaf toward the viewer (foreshortened). o.who(ctx) draws someone in the gap
function doorway(ctx, x, y, w, h, open = 0, o = {}) {
  rrect(ctx, x - 22, y - 22, w + 44, h + 22, 10); fillStroke(ctx, o.frame || '#FFFFFF', 6);
  ctx.save(); rrect(ctx, x, y, w, h, 4); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.beyond || '#FCEBD2'); g.addColorStop(1, shade(o.beyond || '#FCEBD2', -.15)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (o.light) glow(ctx, x + w / 2, y + h * .4, w * 1.2, 'rgba(255,230,160,.5)');
  if (o.who) o.who(ctx);
  ctx.restore();
  const lw2 = w * (1 - open * .85);
  path(ctx, [[x, y], [x + lw2, y + open * 20], [x + lw2, y + h - open * 20], [x, y + h]]); fillStroke(ctx, o.col || '#C97B4A', 6);
  if (lw2 > w * .3) { rrect(ctx, x + lw2 * .12, y + h * .1, lw2 * .76, h * .35, 8); fillStroke(ctx, null, 4, 'rgba(20,18,36,.25)'); rrect(ctx, x + lw2 * .12, y + h * .52, lw2 * .76, h * .38, 8); fillStroke(ctx, null, 4, 'rgba(20,18,36,.25)'); circle(ctx, x + lw2 * .86, y + h * .52, 12); fillStroke(ctx, PAL.gold, 4); }
}
// blanket over the bottom of the frame (character in bed, Pip under the covers). Draw AFTER the actor.
function blanketFG(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, 1);
  const y = o.y ?? 1500, wob = Math.sin(t * 1.6) * 6;
  ctx.beginPath(); ctx.moveTo(-400, y + 40); ctx.quadraticCurveTo(200, y - 60 + wob, 540, y - 10); ctx.quadraticCurveTo(880, y + 30 - wob, 1480, y - 30); ctx.lineTo(1480, 2600); ctx.lineTo(-400, 2600); ctx.closePath();
  ctx.save(); ctx.clip(); quilt(ctx, -400, y - 80, 1880, 1200, 7, 21); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-400, y + 40); ctx.quadraticCurveTo(200, y - 60 + wob, 540, y - 10); ctx.quadraticCurveTo(880, y + 30 - wob, 1480, y - 30); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
}
function shelfRow(ctx, x, y, w, items, col = PAL.wood) {
  rrect(ctx, x, y, w, 20, 5); fillStroke(ctx, col, 5);
  items.forEach((it, i) => { const ix = x + 20 + i * (w - 40) / Math.max(1, items.length - 1 || 1);
    if (it === 'plant') plant(ctx, ix, y, .35); else if (it === 'trophy') { rrect(ctx, ix - 22, y - 60, 44, 60, 8); fillStroke(ctx, PAL.gold, 4); }
    else if (it === 'books') for (let k = 0; k < 4; k++) { rrect(ctx, ix - 40 + k * 20, y - 70 + (k % 2) * 8, 18, 70 - (k % 2) * 8, 3); fillStroke(ctx, [PAL.cobalt, PAL.berry, PAL.mint, PAL.coral][k], 3); }
    else if (it === 'bunny') { ellipse(ctx, ix, y - 30, 26, 30); fillStroke(ctx, '#FFF8EC', 4); for (const sx of [-1, 1]) { ellipse(ctx, ix + sx * 10, y - 80, 8, 24, sx * .2); fillStroke(ctx, '#FFF8EC', 4); } }
    else cel(ctx, ix - 25, y - 50, 50, 50, it, { r: 8, lw: 4 }); });
}

// ---------------- MINA'S ROOM: mint cloud wallpaper, star mobile, canopy bed, toy shelf, drawings ----------------
function minaRoom(ctx, cam, t, o = {}) {
  const m = o.mood || 'day';
  bgGroup(ctx, o, c => {
    applyCam(c, cam, .5);
    c.fillStyle = '#CFF3E4'; c.fillRect(-700, -700, W + 1400, 2000);
    for (let i = 0; i < 14; i++) { const R = rng(i + 90); cloud(c, -200 + R() * 1500, R() * 900, 26 + R() * 16, .75); }
    windowFrame(c, 640, 260, 280, 330, t, { curtain: '#FBCFE8', mood: m, frame: '#FFFFFF' });
    // drawings taped up (the MINA + PIP drawing lives here)
    c.save(); c.translate(250, 330); c.rotate(-.06); rrect(c, -120, -90, 240, 180, 6); fillStroke(c, '#FFFFFF', 4); text(c, 'MINA ♥ PIP', 0, -55, 28, PAL.berry, INK, 0, UIF, 700);
      for (const [dx, col] of [[-50, PAL.mint], [50, PAL.cobalt]]) { circle(c, dx, -5, 22); c.lineWidth = 5; c.strokeStyle = col; c.stroke(); line(c, dx, 17, dx, 70, 5, col); } c.restore();
    for (const [x, y, r] of [[130, 560, .1], [400, 520, -.12]]) { c.save(); c.translate(x, y); c.rotate(r); rrect(c, -60, -50, 120, 100, 6); fillStroke(c, '#FEF3C7', 3); star5(c, 0, 0, 26, 0, PAL.gold, 3); c.restore(); }
    // star mobile
    line(c, 540, -60, 540, 120, 3, '#94A3B8'); line(c, 440, 120, 640, 120, 4, '#94A3B8');
    for (let i = 0; i < 3; i++) { const x = 440 + i * 100, y = 170 + Math.sin(t * 1.5 + i) * 10; line(c, x, 120, x, y - 20, 2, '#94A3B8'); star5(c, x, y, 22, Math.sin(t + i) * .3, [PAL.gold, '#F9A8D4', '#7DD3FC'][i], 3); }
    applyCam(c, cam, .72);
    shelfRow(c, 60, 760, 420, [PAL.berry, 'bunny', PAL.gold, PAL.cobalt]);
    applyCam(c, cam, 1);
    c.fillStyle = '#F5E1C8'; c.fillRect(-700, 1120, W + 1400, 1500); line(c, -700, 1120, W + 700, 1120, 7);
    // canopy bed (right)
    path(c, [[700, 640], [1020, 640], [1120, 1100], [600, 1100]]); c.fillStyle = 'rgba(251,207,232,.6)'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    rrect(c, 620, 960, 500, 260, 30); fillStroke(c, '#FFFFFF', 7); quilt(c, 640, 990, 460, 200, 5, 33);
    rrect(c, 640, 900, 160, 80, 30); fillStroke(c, '#FFF8EC', 5);
    // rainbow rug
    for (let i = 0; i < 4; i++) { ellipse(c, 380, 1560, 460 - i * 80, 120 - i * 22); fillStroke(c, ['#FCA5A5', '#FDE68A', '#A7F3D0', '#BFDBFE'][i], 5); }
    // dollhouse (left)
    rrect(c, -40, 900, 300, 300, 10); fillStroke(c, '#FBCFE8', 6); path(c, [[-70, 910], [110, 780], [290, 910]]); fillStroke(c, PAL.berry, 6);
    for (const [wx, wy] of [[20, 960], [150, 960], [20, 1080], [150, 1080]]) { rrect(c, wx, wy, 80, 80, 6); fillStroke(c, '#BFE3FF', 4); }
  });
}
function minaRoomFG(ctx, cam, t, o = {}) {
  if (o.fg === false) return;
  layer(ctx, { blur: o.fgBlur ?? 6 }, c => { applyCam(c, cam, 1.3);
    ellipse(c, 1050, 1880, 260, 200); fillStroke(c, '#FBCFE8', 8);        // giant plush
    for (const sx of [-1, 1]) { ellipse(c, 1050 + sx * 120, 1640, 50, 110, sx * .3); fillStroke(c, '#FBCFE8', 8); }
    for (let i = 0; i < 8; i++) { circle(c, -40 + i * 26, 200 + i * 60, 18); fillStroke(c, ['#FCA5A5', '#FDE68A', '#A7F3D0', '#BFDBFE'][i % 4], 4); }   // bead curtain
  });
}
// ---------------- CLASSROOM ----------------
function classroom(ctx, cam, t, o = {}) {
  bgGroup(ctx, o, c => {
    applyCam(c, cam, .5);
    c.fillStyle = '#FFF3DC'; c.fillRect(-700, -700, W + 1400, 2000); c.fillStyle = '#F7E2BC'; c.fillRect(-700, 700, W + 1400, 600);
    // chalkboard
    rrect(c, 60, 180, 960, 470, 16); fillStroke(c, PAL.woodD, 8); rrect(c, 84, 204, 912, 422, 8); fillStroke(c, '#2F6B4F', 5);
    const lines = o.board || ['2 + 2 = 4', 'Homework: p. 47', '★ No phones! ★'];
    lines.forEach((s, i) => text(c, s, 130, 280 + i * 110, 66, '#F4F4F0', INK, 0, TITLE, 400, 'left'));
    wallClock(c, 900, 110, 58, t, o.bug === 'clock');
    rrect(c, -100, 220, 130, 400, 10); fillStroke(c, '#BFE3FF', 6);          // window strip
    applyCam(c, cam, .75);
    // back-row desks
    for (let i = 0; i < 4; i++) { const x = 40 + i * 270; rrect(c, x, 980, 220, 30, 6); fillStroke(c, PAL.wood, 5); line(c, x + 20, 1010, x + 20, 1110, 8, '#64748B'); line(c, x + 200, 1010, x + 200, 1110, 8, '#64748B'); }
    applyCam(c, cam, 1);
    c.fillStyle = '#D9C3A0'; c.fillRect(-700, 1110, W + 1400, 1500); c.strokeStyle = 'rgba(120,80,40,.2)'; c.lineWidth = 3;
    for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 120, 1110); c.lineTo(i * 120 - 200, 2600); c.stroke(); } line(c, -700, 1110, W + 700, 1110, 7);
    if (o.teacherDesk !== false) { rrect(c, 640, 1060, 420, 200, 10); fillStroke(c, PAL.woodD, 7); circle(c, 760, 1040, 28); fillStroke(c, PAL.berry, 4); line(c, 760, 1012, 766, 996, 4, '#3F6212'); }
  });
}
function classroomFG(ctx, cam, t, o = {}) {
  if (o.fg === false) return;
  layer(ctx, { blur: o.fgBlur ?? 6 }, c => { applyCam(c, cam, 1.3); rrect(c, -200, 1760, 900, 90, 14); fillStroke(c, PAL.wood, 8); rrect(c, 300, 1640, 80, 120, 12); fillStroke(c, '#F59E0B', 6); for (let i = 0; i < 3; i++) line(c, 320 + i * 20, 1640, 315 + i * 25, 1570, 10, [PAL.berry, PAL.cobalt, PAL.mint][i]); });
}
// ---------------- BATHROOM ----------------
function bathroom(ctx, cam, t, o = {}) {
  bgGroup(ctx, o, c => {
    applyCam(c, cam, .5);
    c.fillStyle = '#DDF4EE'; c.fillRect(-700, -700, W + 1400, 2000);
    c.strokeStyle = '#B8E0D6'; c.lineWidth = 4; for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 90, -700); c.lineTo(i * 90, 1200); c.stroke(); } for (let j = -8; j < 14; j++) { c.beginPath(); c.moveTo(-700, j * 90); c.lineTo(W + 700, j * 90); c.stroke(); }
    // mirror + light
    rrect(c, 330, 200, 420, 380, 60); fillStroke(c, '#FFFFFF', 8); rrect(c, 350, 220, 380, 340, 48); const g = c.createLinearGradient(350, 220, 730, 560); g.addColorStop(0, '#E0F2FE'); g.addColorStop(1, '#BAE6FD'); fillStroke(c, g, 4);
    c.save(); c.globalAlpha = .5; path(c, [[400, 250], [470, 250], [380, 400], [360, 380]]); c.fillStyle = '#fff'; c.fill(); c.restore();
    for (let i = 0; i < 4; i++) { circle(c, 400 + i * 95, 170, 18); fillStroke(c, '#FEF3C7', 4); }
    applyCam(c, cam, .75);
    // sink
    rrect(c, 360, 760, 360, 70, 30); fillStroke(c, '#FFFFFF', 7); path(c, [[420, 830], [660, 830], [610, 1000], [470, 1000]]); fillStroke(c, '#F1F5F9', 6);
    line(c, 540, 700, 540, 760, 14, '#94A3B8'); line(c, 540, 700, 590, 700, 12, '#94A3B8');
    rrect(c, 650, 700, 50, 60, 10); fillStroke(c, PAL.mint, 4); line(c, 665, 700, 660, 640, 6, PAL.cobalt); line(c, 685, 700, 692, 650, 6, PAL.berry);   // toothbrush cup
    // bathtub + curtain (right)
    rrect(c, 820, 900, 500, 260, 40); fillStroke(c, '#FFFFFF', 7);
    c.save(); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#FDE68A' : '#FFFFFF'; c.fillRect(800 + i * 50, 80, 50, 820); } c.restore(); rrect(c, 800, 60, 320, 30, 10); fillStroke(c, '#94A3B8', 5);
    // towel
    rrect(c, 60, 520, 200, 26, 10); fillStroke(c, '#94A3B8', 4); rrect(c, 80, 540, 160, 300, 14); fillStroke(c, PAL.coral, 5); stitch(c, () => rrect(c, 92, 790, 136, 30, 6), '#fff', 3, [10, 8]);
    applyCam(c, cam, 1);
    c.fillStyle = '#E8F1F5'; c.fillRect(-700, 1150, W + 1400, 1500);
    c.fillStyle = '#CFE0E8'; for (let j = 0; j < 10; j++) for (let i = -6; i < 16; i++) if ((i + j) % 2) c.fillRect(i * 120, 1150 + j * 120, 120, 120);
    line(c, -700, 1150, W + 700, 1150, 7);
    rrect(c, 100, 1300, 300, 120, 40); fillStroke(c, PAL.mint, 6);            // bath mat
  });
}
function bathroomFG(ctx, cam, t, o = {}) { if (o.fg === false) return; layer(ctx, { blur: o.fgBlur ?? 6 }, c => { applyCam(c, cam, 1.3); rrect(c, 900, 1500, 400, 600, 60); fillStroke(c, '#FFFFFF', 8); for (let i = 0; i < 4; i++) { circle(c, 980 + i * 60, 1480 - i * 30, 30 + i * 4); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); } }); }
// ---------------- SUPERMARKET ----------------
function supermarket(ctx, cam, t, o = {}) {
  bgGroup(ctx, o, c => {
    applyCam(c, cam, .45);
    c.fillStyle = '#F8FAFC'; c.fillRect(-700, -700, W + 1400, 2000);
    for (let i = 0; i < 6; i++) { rrect(c, -200 + i * 260, 60, 160, 30, 10); fillStroke(c, '#FEF9C3', 3); glow(c, -120 + i * 260, 90, 120, 'rgba(255,255,220,.4)'); }
    const signs = [['SNACKS', PAL.berry], ['CEREAL', PAL.cobalt], ['TOYS', PAL.mint]];
    signs.forEach(([s, col], i) => { rrect(c, 60 + i * 340, 150, 280, 80, 14); fillStroke(c, col, 5); text(c, s, 200 + i * 340, 192, 44, '#fff', INK, 0, TITLE, 400); });
    applyCam(c, cam, .72);
    for (let shelf = 0; shelf < 4; shelf++) { const y = 380 + shelf * 190; rrect(c, -200, y + 130, W + 400, 26, 4); fillStroke(c, '#CBD5E1', 5);
      for (let i = 0; i < 16; i++) { const R = rng(shelf * 40 + i), x = -180 + i * 95, h = 70 + R() * 50, col = [PAL.berry, PAL.gold, PAL.cobalt, PAL.mint, PAL.coral, PAL.grape][Math.floor(R() * 6)];
        cel(c, x, y + 130 - h, 80, h, col, { r: 8, lw: 4 }); rrect(c, x + 12, y + 130 - h * .7, 56, h * .3, 4); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
        if (i % 4 === 0) { rrect(c, x + 10, y + 132, 60, 20, 4); fillStroke(c, '#FEF08A', 2); text(c, '$' + (1 + (i % 7)) + '.99', x + 40, y + 143, 14, INK, INK, 0, UIF, 700); } } }
    applyCam(c, cam, 1);
    c.fillStyle = '#E2E8F0'; c.fillRect(-700, 1180, W + 1400, 1500); c.fillStyle = '#CBD5E1'; for (let j = 0; j < 10; j++) for (let i = -6; i < 16; i++) if ((i + j) % 2) c.fillRect(i * 110, 1180 + j * 110, 110, 110);
    line(c, -700, 1180, W + 700, 1180, 7);
  });
}
function supermarketFG(ctx, cam, t, o = {}) { if (o.fg === false) return; layer(ctx, { blur: o.fgBlur ?? 6 }, c => { applyCam(c, cam, 1.3);
  c.strokeStyle = '#64748B'; c.lineWidth = 10; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-100 + i * 70, 1600); c.lineTo(-60 + i * 70, 1950); c.stroke(); } rrect(c, -150, 1580, 560, 30, 10); fillStroke(c, '#94A3B8', 6); rrect(c, -150, 1900, 560, 24, 10); fillStroke(c, '#94A3B8', 6);
  cel(c, 0, 1480, 160, 120, PAL.gold, { r: 10, lw: 5 }); cel(c, 170, 1500, 120, 100, PAL.berry, { r: 10, lw: 5 }); }); }
// ---------------- SCHOOL PLAYGROUND ----------------
function playground(ctx, cam, t, o = {}) {
  const m = o.mood || 'day', S = skyOf(m);
  bgGroup(ctx, o, c => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, S.skyTop); g.addColorStop(.55, S.skyBot); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    applyCam(c, cam, .1); cloud(c, 220 + t * 8, 240, 90); cloud(c, 860 + t * 5, 160, 70);
    applyCam(c, cam, .35);
    // school building
    rrect(c, -160, 520, 1400, 500, 10); fillStroke(c, '#F4A261', 7); rrect(c, 380, 380, 320, 180, 10); fillStroke(c, '#F4A261', 7); wallClock(c, 540, 460, 55, t);
    for (let i = 0; i < 8; i++) { rrect(c, -100 + i * 170, 600, 110, 130, 8); fillStroke(c, '#BFE3FF', 5); rrect(c, -100 + i * 170, 800, 110, 130, 8); fillStroke(c, '#BFE3FF', 5); }
    rrect(c, 460, 820, 160, 200, 8); fillStroke(c, '#8A5632', 6); text(c, 'PATCH LANE SCHOOL', 540, 560, 40, '#fff', INK, 9, TITLE, 400);
    applyCam(c, cam, .65);
    // slide + swings
    path(c, [[60, 1080], [120, 760], [180, 760], [360, 1080], [300, 1080], [150, 820]]); fillStroke(c, PAL.berry, 6); line(c, 120, 760, 120, 1080, 10, '#64748B');
    line(c, 640, 760, 1000, 760, 12, '#64748B'); line(c, 640, 760, 600, 1080, 10, '#64748B'); line(c, 1000, 760, 1040, 1080, 10, '#64748B');
    for (const sx of [730, 900]) { const sw = Math.sin(t * 2 + sx) * .15; c.save(); c.translate(sx, 760); c.rotate(sw); line(c, -30, 0, -30, 220, 4, INK); line(c, 30, 0, 30, 220, 4, INK); rrect(c, -45, 220, 90, 20, 6); fillStroke(c, PAL.gold, 4); c.restore(); }
    applyCam(c, cam, 1);
    c.fillStyle = m === 'night' ? '#3E7A55' : '#7CCB6A'; c.fillRect(-700, 1080, W + 1400, 1600); line(c, -700, 1080, W + 700, 1080, 6);
    ellipse(c, 300, 1350, 260, 70); fillStroke(c, '#F5D29A', 6);              // sandbox
    for (let i = 0; i < 4; i++) { const x = 600 + i * 120; c.save(); c.translate(x, 1300); line(c, 0, 0, 0, 50, 5); text(c, '★', 0, -12, 30, PAL.gold, INK, 0, UIF, 700); c.restore(); }   // hopscotch flags
  });
}
function playgroundFG(ctx, cam, t, o = {}) { if (o.fg === false) return; layer(ctx, { blur: o.fgBlur ?? 6 }, c => { applyCam(c, cam, 1.35);
  for (let i = -2; i < 14; i++) { rrect(c, i * 100, 1720, 26, 260, 6); fillStroke(c, '#94A3B8', 5); } rrect(c, -300, 1760, 1700, 22, 6); fillStroke(c, '#94A3B8', 5);
  circle(c, 1060, 1900, 240); fillStroke(c, '#2F9E5B', 8); }); }
// ---------------- PATCH SHOP (in-game store interior) ----------------
function patchShop(ctx, cam, t, o = {}) {
  bgGroup(ctx, o, c => {
    applyCam(c, cam, .5);
    const g = c.createLinearGradient(0, -700, 0, 1300); g.addColorStop(0, '#312E81'); g.addColorStop(1, '#4C1D95'); c.fillStyle = g; c.fillRect(-700, -700, W + 1400, 2000);
    for (let i = 0; i < 26; i++) { const R = rng(i + 200); sparkle(c, R() * W, R() * 900, 4 + R() * 7, '#FDE68A'); }
    rrect(c, 190, 120, 700, 150, 30); fillStroke(c, PAL.navy, 7); stitch(c, () => rrect(c, 205, 135, 670, 120, 22), PAL.gold, 4, [14, 10]);
    patchCoin(c, 280, 195, 46, t * 2); text(c, 'PATCH SHOP', 580, 198, 80, '#fff', INK, 0, TITLE, 400);
    applyCam(c, cam, .72);
    // item pedestals with glowing rare items
    const items = [['HAT', PAL.berry], ['WINGS', '#7DD3FC'], ['DRAGON', PAL.gold], ['SWORD', '#E5E7EB']];
    items.forEach(([n, col], i) => { const x = 140 + i * 260, y = 820 + Math.sin(t * 2 + i) * 10;
      glow(c, x, y - 110, 170, 'rgba(250,204,21,.35)'); path(c, [[x - 80, 900], [x + 80, 900], [x + 60, 1000], [x - 60, 1000]]); fillStroke(c, '#E2E8F0', 5);
      ellipse(c, x, 900, 80, 20); fillStroke(c, '#F8FAFC', 5);
      cel(c, x - 50, y - 160, 100, 100, col, { r: 20, lw: 5, depth: 10 }); text(c, n, x, 1050, 30, '#fff', INK, 6, TITLE, 400);
      rrect(c, x - 60, 1070, 120, 40, 20); fillStroke(c, PAL.green || '#22C55E', 4); text(c, (i + 1) * 250 + '', x + 10, 1091, 24, '#fff', INK, 0, UIF, 700); patchCoin(c, x - 34, 1090, 14); });
    applyCam(c, cam, 1);
    c.fillStyle = '#1E1B4B'; c.fillRect(-700, 1160, W + 1400, 1500);
    c.strokeStyle = 'rgba(250,204,21,.35)'; c.lineWidth = 3; for (let j = 0; j < 12; j++) { const yy = 1160 + j * j * 10 + j * 22; c.beginPath(); c.moveTo(-700, yy); c.lineTo(W + 700, yy); c.stroke(); }
    for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(540 + i * 80, 1160); c.lineTo(540 + i * 380, 2600); c.stroke(); }
    line(c, -700, 1160, W + 700, 1160, 7, PAL.gold);
  });
}
function patchShopFG(ctx, cam, t, o = {}) { if (o.fg === false) return; layer(ctx, { blur: o.fgBlur ?? 5 }, c => { applyCam(c, cam, 1.3); rrect(c, -200, 1740, 1500, 400, 30); fillStroke(c, PAL.navy, 9); stitch(c, () => rrect(c, -180, 1760, 1460, 360, 24), PAL.gold, 6, [20, 14]); }); }

// ---------------- registry ----------------
regSet('livingRoom', livingRoom, livingRoomFG); regSet('kitchen', kitchen, kitchenFG); regSet('pipRoom', pipRoom, pipRoomFG); regSet('backyard', backyard, backyardFG);
regSet('patchPark', patchPark, patchParkFG); regSet('voidServer', voidServer, null); regSet('minaRoom', minaRoom, minaRoomFG); regSet('classroom', classroom, classroomFG);
regSet('bathroom', bathroom, bathroomFG); regSet('supermarket', supermarket, supermarketFG); regSet('playground', playground, playgroundFG); regSet('patchShop', patchShop, patchShopFG);
