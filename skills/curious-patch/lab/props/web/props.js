// ---------- props: small drawings placed by shots (centre-ish origin, scale s) ----------
function chalkboard(ctx, x, y, w, h, lines, lt) {
  rrect(ctx, x - 20, y - 20, w + 40, h + 40, 16); fillStroke(ctx, '#a0663e', 8);
  rrect(ctx, x, y, w, h, 8); fillStroke(ctx, '#2f6b4f', 6);
  lines.forEach(([str, t0, col], i) => {
    const k = clamp((lt - t0) / .35); if (k <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, 40 + (w - 40) * k, h); ctx.clip();
    text(ctx, str, x + 50, y + 90 + i * 120, 84, col || '#f4f4f0', INK, 0, TITLE, 400, 'left'); ctx.restore();
  });
}
function router(ctx, x, y, s = 1, lt = 0, lights = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const ax of [-90, 90]) { rrect(ctx, ax - 10, -230, 20, 180, 10); fillStroke(ctx, '#3a3a4a', 6); }
  rrect(ctx, -180, -70, 360, 120, 24); fillStroke(ctx, '#2c2f42', 7);
  for (let i = 0; i < 4; i++) { circle(ctx, -110 + i * 55, -10, 12); fillStroke(ctx, lights && (i + Math.floor(lt * 6)) % 3 ? '#4cff7a' : '#21402a', 3); }
  ctx.restore();
}
function plug(ctx, x, y, s = 1, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rrect(ctx, -40, -30, 80, 60, 12); fillStroke(ctx, '#f1f1f1', 6); line(ctx, -14, -30, -14, -60, 8, '#c9a64a'); line(ctx, 14, -30, 14, -60, 8, '#c9a64a');
  ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(0, 160, 140, 120, 160, 260); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#eee'; ctx.stroke();
  ctx.restore();
}
function chocolate(ctx, x, y, s = 1, bitten = 0, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -110, -150, 220, 300, 18); fillStroke(ctx, '#7a3f22', 7);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { rrect(ctx, -92 + i * 96, -132 + j * 70, 88, 60, 10); fillStroke(ctx, '#93502e', 4); }
  rrect(ctx, -120, -10, 240, 170, 14); fillStroke(ctx, '#d6335c', 7);
  text(ctx, "MOM'S", 0, 40, 44, '#fff', INK, 8, TITLE, 400); text(ctx, 'SECRET', 0, 100, 44, '#ffd23a', INK, 8, TITLE, 400);
  if (bitten > 0) { ctx.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 3; i++) { circle(ctx, -60 + i * 55, -158, 42 * bitten); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
}
function tablet(ctx, x, y, s, drawScreen, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -260, -180, 520, 360, 36); fillStroke(ctx, '#2a2d40', 8);
  rrect(ctx, -228, -150, 456, 300, 16); ctx.fillStyle = '#d8f0ff'; ctx.fill();
  ctx.save(); rrect(ctx, -228, -150, 456, 300, 16); ctx.clip(); if (drawScreen) drawScreen(); ctx.restore();
  ctx.restore();
}
function cushion(ctx, x, y, s, rot, col = '#9b7cf0') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rrect(ctx, -110 * s, -80 * s, 220 * s, 160 * s, 40 * s); fillStroke(ctx, col, 7); ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, -80 * s, -60 * s, 80 * s, 20 * s, 10 * s); ctx.fill(); ctx.restore(); }
function door(ctx, x, y, w, h, open = 0, col = '#c98a52') {
  rrect(ctx, x - 16, y - 16, w + 32, h + 16, 10); fillStroke(ctx, '#ffffff', 7);
  ctx.fillStyle = '#3a2a40'; ctx.fillRect(x, y, w, h);
  const dw = w * (1 - open * .85); rrect(ctx, x, y, dw, h, 6); fillStroke(ctx, col, 7);
  if (dw > 40) { circle(ctx, x + dw - 30, y + h * .55, 12); fillStroke(ctx, '#ffd23a', 4); }
}
function bulb(ctx, x, y, s, lt) {
  const k = pop(lt, 0, .3); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s);
  glow(ctx, 0, 0, 160, 'rgba(255,240,120,.7)');
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(ctx, Math.cos(a) * 95, Math.sin(a) * 95, Math.cos(a) * 130, Math.sin(a) * 130, 10, '#ffd23a'); }
  circle(ctx, 0, -10, 70); fillStroke(ctx, '#fff27a', 8); rrect(ctx, -32, 50, 64, 50, 10); fillStroke(ctx, '#b8bccb', 6);
  ctx.restore();
}
function stamp(ctx, x, y, str, lt, col = '#ff3b4e') {
  const k = lt < 0 ? 0 : 1 + (1 - easeOut(clamp(lt / .18))) * 1.4; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.18); ctx.scale(k, k); ctx.globalAlpha = clamp(lt / .1);
  ctx.font = `400 170px "${TITLE}"`; const w = ctx.measureText(str).width + 90;
  rrect(ctx, -w / 2, -110, w, 210, 30); ctx.lineWidth = 18; ctx.strokeStyle = col; ctx.stroke();
  text(ctx, str, 0, 12, 170, col, INK, 0, TITLE, 400); ctx.restore();
}

// Dad's mug (#1 DAD). x, y = mug centre, s = height
function mugProp(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -s * .5, -s * .6, s, s * 1.1, s * .12); fillStroke(ctx, '#FFF8EC', s * .07);
  ctx.beginPath(); ctx.arc(s * .55, -s * .05, s * .25, -1.3, 1.3); ctx.lineWidth = s * .12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * .06; ctx.strokeStyle = '#FFF8EC'; ctx.stroke();
  text(ctx, '#1', 0, -s * .2, s * .38, PAL.forest, INK, 0, TITLE, 400); text(ctx, 'DAD', 0, s * .18, s * .26, PAL.forest, INK, 0, UIF, 700);
  ctx.restore();
}

// ======================================================================
//  V2 PROPS — every prop draws centred on its grip point, so it works in hand space (holdR) and world space.
//  In hand space +y runs from the wrist to the fingertips. upright(ctx, rot) cancels the hand's rotation
//  when a prop must stay readable (a remote shown to camera, a tablet screen).
// ======================================================================
function upright(ctx, rot = 0) { const m = ctx.getTransform(), a = Math.atan2(m.b, m.a), flip = m.a * m.d - m.b * m.c < 0 ? -1 : 1; ctx.rotate(-a * flip + rot); }
// DELETE remote: navy body, big red DELETE (trash) button, blue UNDO, antenna with a gold patch tip
// o: {press 0..1 (red), undo 0..1 (blue press), glow 0..1, screen: 'DELETE'|'UNDO'|'', s = height}
function deleteRemote(ctx, s = 220, o = {}) {
  const w = s * .46, h = s, r = w * .32;
  ctx.save(); ctx.translate(0, -h * .1);
  line(ctx, w * .2, -h * .5, w * .32, -h * .74, s * .03, INK); line(ctx, w * .2, -h * .5, w * .32, -h * .74, s * .016, '#94A3B8');
  patchMark(ctx, w * .33, -h * .77, s * .09, PAL.gold, .2, { star: false, lw: s * .012 });
  if (o.glow) glow(ctx, 0, -h * .1, s * .9, `rgba(255,45,85,${.35 * o.glow})`);
  rrect(ctx, -w / 2 + s * .02, -h / 2 + s * .03, w, h, r); ctx.fillStyle = 'rgba(10,8,30,.3)'; ctx.fill();
  cel(ctx, -w / 2, -h / 2, w, h, '#232A52', { r, lw: Math.max(3, s * .022), shadeK: .2, rimCol: 'rgba(255,255,255,.3)' });
  stitch(ctx, () => rrect(ctx, -w / 2 + s * .03, -h / 2 + s * .03, w - s * .06, h - s * .06, r * .8), 'rgba(250,204,21,.7)', s * .01, [s * .035, s * .025]);
  // mini screen
  rrect(ctx, -w * .34, -h * .4, w * .68, h * .14, s * .02); fillStroke(ctx, '#0F172A', s * .012);
  text(ctx, o.screen ?? 'READY', 0, -h * .33, s * .045, o.screen === 'UNDO' ? '#7DD3FC' : '#FB7185', INK, 0, UIF, 700);
  // DELETE button
  const pr = clamp(o.press || 0), by = -h * .08 + pr * s * .012;
  circle(ctx, 0, -h * .08 + s * .02, w * .36); ctx.fillStyle = '#7F1D1D'; ctx.fill();
  circle(ctx, 0, by, w * .36); fillStroke(ctx, pr > .5 ? '#F43F5E' : '#E11D48', s * .02);
  ellipse(ctx, -w * .12, by - w * .14, w * .12, w * .06, -.4); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
  // trash icon
  ctx.save(); ctx.translate(0, by); const ti = w * .16; rrect(ctx, -ti * .7, -ti * .5, ti * 1.4, ti * 1.5, ti * .2); fillStroke(ctx, '#fff', s * .01); rrect(ctx, -ti * .9, -ti * .75, ti * 1.8, ti * .25, ti * .1); fillStroke(ctx, '#fff', s * .01);
  for (let i = -1; i <= 1; i++) line(ctx, i * ti * .35, -ti * .3, i * ti * .35, ti * .8, s * .008, '#E11D48'); ctx.restore();
  // UNDO button
  const up = clamp(o.undo || 0), uy = h * .27 + up * s * .01;
  rrect(ctx, -w * .3, h * .2 + s * .015, w * .6, h * .14, h * .07); ctx.fillStyle = '#0C4A6E'; ctx.fill();
  rrect(ctx, -w * .3, uy - h * .07, w * .6, h * .14, h * .07); fillStroke(ctx, up > .5 ? '#7DD3FC' : '#38BDF8', s * .016);
  ctx.beginPath(); ctx.arc(0, uy, h * .035, Math.PI * 1.1, Math.PI * 2.4); ctx.lineWidth = s * .014; ctx.strokeStyle = '#fff'; ctx.stroke();
  path(ctx, [[-h * .05, uy - h * .025], [-h * .03, uy + h * .005], [-h * .01, uy - h * .03]]); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
}
// homework: stack of n books + a worksheet on top. o.sheet: show the MATH sheet; s = width
function homework(ctx, s = 260, o = {}) {
  const n = o.n ?? 3, cols = [PAL.berry, PAL.cobalt, PAL.mint, PAL.coral, PAL.grape, PAL.gold], bh = s * .16;
  for (let i = 0; i < n; i++) { const yy = -i * bh, ww = s * (1 - (i % 3) * .05), off = ((i * 37) % 11 - 5) * s * .006;
    cel(ctx, -ww / 2 + off, yy - bh, ww, bh, cols[i % cols.length], { r: bh * .2, lw: Math.max(2, s * .014) });
    ctx.fillStyle = '#FFF8EC'; ctx.fillRect(-ww / 2 + off + ww * .06, yy - bh * .72, ww * .88, bh * .3); line(ctx, -ww / 2 + off + ww * .06, yy - bh * .72, ww / 2 + off - ww * .06, yy - bh * .72, Math.max(1.5, s * .006), 'rgba(20,18,36,.3)'); }
  if (o.sheet !== false) { ctx.save(); ctx.translate(0, -n * bh - s * .02); ctx.rotate(-.06);
    rrect(ctx, -s * .42, -s * .5, s * .84, s * .52, s * .02); fillStroke(ctx, '#FFFFFF', Math.max(2, s * .012));
    for (let k = 0; k < 4; k++) line(ctx, -s * .36, -s * .32 + k * s * .09, s * .36, -s * .32 + k * s * .09, Math.max(1, s * .005), 'rgba(37,99,235,.35)');
    text(ctx, o.title || 'MATH HW', -s * .36, -s * .42, s * .075, PAL.cobalt, INK, 0, UIF, 700, 'left'); text(ctx, '2 + 2 = ?', -s * .32, -s * .22, s * .07, INK, INK, 0, UIF, 600, 'left'); text(ctx, '7 × 8 = ?', -s * .32, -s * .13, s * .07, INK, INK, 0, UIF, 600, 'left');
    ctx.restore(); }
}
// one dirty sock with stink lines. o.stink 0..1
function sockProp(ctx, s = 120, col = '#34D399', o = {}) {
  ctx.save(); ctx.rotate(o.rot || 0);
  ctx.beginPath(); ctx.moveTo(-s * .18, -s * .5); ctx.lineTo(s * .18, -s * .5); ctx.lineTo(s * .2, s * .12); ctx.quadraticCurveTo(s * .22, s * .42, s * .5, s * .4); ctx.quadraticCurveTo(s * .62, s * .5, s * .5, s * .58); ctx.lineTo(-s * .05, s * .58); ctx.quadraticCurveTo(-s * .22, s * .55, -s * .2, s * .3); ctx.closePath();
  fillStroke(ctx, col, Math.max(2, s * .04));
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(-s * .3, -s * .5, s, s * .12); ctx.fillStyle = 'rgba(120,80,30,.35)'; ellipse(ctx, s * .3, s * .48, s * .18, s * .08); ctx.fill(); ctx.restore();
  ctx.restore();
  if (o.stink) { ctx.save(); ctx.globalAlpha = o.stink; for (let i = 0; i < 3; i++) { ctx.beginPath(); const x = -s * .1 + i * s * .14, ph = (o.t || 0) * 3 + i; ctx.moveTo(x, -s * .6); for (let k = 1; k <= 6; k++) ctx.lineTo(x + Math.sin(ph + k) * s * .06, -s * .6 - k * s * .07); ctx.lineWidth = s * .03; ctx.strokeStyle = '#84CC16'; ctx.lineCap = 'round'; ctx.stroke(); } ctx.restore(); }
}
// tablet held by its bottom edge. o.side 'back' shows the cobalt case (what other characters see), else the screen
function tabletProp(ctx, w = 300, h = 210, o = {}) {
  ctx.save(); ctx.translate(0, -h * .38);
  rrect(ctx, -w / 2 + w * .03, -h / 2 + w * .04, w, h, w * .08); ctx.fillStyle = 'rgba(10,8,30,.3)'; ctx.fill();
  if (o.side === 'back') { cel(ctx, -w / 2, -h / 2, w, h, o.case || '#2B3A55', { r: w * .08, lw: Math.max(3, w * .018) }); stitch(ctx, () => rrect(ctx, -w * .44, -h * .41, w * .88, h * .82, w * .05), 'rgba(250,204,21,.7)', Math.max(1.5, w * .012), [w * .04, w * .03]); circle(ctx, -w * .36, -h * .34, w * .035); fillStroke(ctx, '#0F172A', w * .008); patchMark(ctx, w * .1, 0, w * .26, PAL.gold, -.12); }
  else { rrect(ctx, -w / 2, -h / 2, w, h, w * .08); fillStroke(ctx, '#1E293B', Math.max(3, w * .018)); ctx.save(); rrect(ctx, -w * .44, -h * .41, w * .88, h * .82, w * .04); ctx.clip(); ctx.fillStyle = '#0F172A'; ctx.fillRect(-w / 2, -h / 2, w, h);
    (o.screen || gameScreen)(ctx, -w * .44, -h * .41, w * .88, h * .82, o.t || 0); ctx.restore(); }
  if (o.glow) glow(ctx, 0, 0, w, `rgba(125,211,252,${.3 * o.glow})`);
  ctx.restore();
}
// a tiny live Patch Park game for tablet / monitor screens
function gameScreen(ctx, x, y, w, h, t = 0, o = {}) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#59B4FF'); g.addColorStop(1, '#CDEBFF'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#7ED36A'; ctx.fillRect(x, y + h * .72, w, h * .28);
  for (let i = 0; i < 5; i++) { const bx = x + ((i * w * .3 - t * w * .25) % (w * 1.5) + w * 1.5) % (w * 1.5) - w * .2; cel(ctx, bx, y + h * (.55 - (i % 2) * .12), w * .14, h * .1, [PAL.coral, PAL.gold, PAL.grape][i % 3], { r: 3, lw: Math.max(1.5, w * .006) }); }
  const jy = Math.abs(Math.sin(t * 4)) * h * .2;
  drawAvatar(ctx, { x: x + w * .35, y: y + h * .74 - jy, s: h * .42, look: CAST.pip, t, pose: 'armsUp', face: { eyes: 'happy', mouth: 'grin' }, shadow: false, still: true, lw: 2 });
  if (o.hud !== false) { rrect(ctx, x + w * .04, y + h * .05, w * .3, h * .12, h * .04); ctx.fillStyle = 'rgba(27,31,59,.85)'; ctx.fill(); text(ctx, '★ 1,250', x + w * .19, y + h * .11, h * .07, PAL.gold, INK, 0, UIF, 700); }
}
// screen-time panel for a device screen: big counter
function screenTimeScreen(ctx, x, y, w, h, hours, lt = 0) {
  ctx.fillStyle = '#FFF8EC'; ctx.fillRect(x, y, w, h);
  text(ctx, 'Screen Time', x + w / 2, y + h * .14, h * .08, INK, INK, 0, TITLE, 400); text(ctx, 'today', x + w / 2, y + h * .23, h * .045, UI.muted, INK, 0, UIF, 600);
  const hh = Math.floor(hours), mm = Math.floor((hours - hh) * 60);
  text(ctx, `${hh}h ${String(mm).padStart(2, '0')}m`, x + w / 2, y + h * .43, h * .19, hours > 10 ? PAL.berry : INK, INK, 0, UIF, 700);
  for (let i = 0; i < 7; i++) { const bh = h * .3 * Math.min(1, (i === 6 ? hours / 18 : .2 + ((i * 37) % 10) / 25)); rrect(ctx, x + w * (.12 + i * .11), y + h * .9 - bh, w * .07, bh, w * .015); ctx.fillStyle = i === 6 ? PAL.berry : '#93C5FD'; ctx.fill(); }
  text(ctx, 'Patch Park ▸ 17h 52m', x + w / 2, y + h * .96, h * .045, PAL.berry, INK, 0, UIF, 700);
}
// bedroom clutter item. it = {kind, x, y, s, rot, col}
function messItem(ctx, it, t = 0) {
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot || 0); const s = it.s || 100, lw = Math.max(2.5, s * .04);
  switch (it.kind) {
    case 'sock': sockProp(ctx, s, it.col || '#34D399', { rot: 1.3, stink: it.stink ?? .8, t }); break;
    case 'pizza': cel(ctx, -s * .6, -s * .2, s * 1.2, s * .3, '#F5D29A', { r: s * .04, lw }); text(ctx, 'PIZZA', 0, -s * .05, s * .16, PAL.berry, INK, 0, TITLE, 400); break;
    case 'book': cel(ctx, -s * .45, -s * .14, s * .9, s * .22, it.col || PAL.cobalt, { r: s * .04, lw }); break;
    case 'cup': path(ctx, [[-s * .2, -s * .5], [s * .2, -s * .5], [s * .15, 0], [-s * .15, 0]]); fillStroke(ctx, it.col || '#F8FAFC', lw); ctx.fillStyle = '#92400E'; ellipse(ctx, 0, -s * .48, s * .18, s * .05); ctx.fill(); break;
    case 'toy': cel(ctx, -s * .25, -s * .5, s * .5, s * .5, it.col || PAL.berry, { r: s * .08, lw, depth: s * .06 }); break;
    case 'shirt': ctx.beginPath(); ctx.moveTo(-s * .5, -s * .2); ctx.lineTo(-s * .2, -s * .35); ctx.lineTo(s * .2, -s * .35); ctx.lineTo(s * .55, -s * .15); ctx.lineTo(s * .4, 0); ctx.lineTo(-s * .45, .02 * s); ctx.closePath(); fillStroke(ctx, it.col || PAL.coral, lw); break;
    case 'paper': circle(ctx, 0, -s * .2, s * .2); fillStroke(ctx, '#F1F5F9', lw); line(ctx, -s * .1, -s * .25, s * .08, -s * .15, lw * .5, 'rgba(20,18,36,.35)'); break;
    case 'controller': rrect(ctx, -s * .4, -s * .25, s * .8, s * .28, s * .12); fillStroke(ctx, '#334155', lw); circle(ctx, s * .2, -s * .12, s * .04); ctx.fillStyle = PAL.berry; ctx.fill(); break;
    case 'can': rrect(ctx, -s * .14, -s * .5, s * .28, s * .5, s * .05); fillStroke(ctx, it.col || PAL.mint, lw); break;
    case 'homework': homework(ctx, s * 1.6, { n: it.n ?? 2, sheet: it.sheet }); break;
  }
  ctx.restore();
}
// Pip's room mess, a fixed layout so every shot of the room shows the same pile
const PIP_MESS = [
  { id: 'sock1', kind: 'sock', x: 250, y: 1540, s: 120, rot: .3, col: '#34D399' }, { id: 'sock2', kind: 'sock', x: 830, y: 1600, s: 120, rot: -.5, col: '#FB7185' },
  { id: 'pizza', kind: 'pizza', x: 640, y: 1720, s: 170, rot: .15 }, { id: 'shirt', kind: 'shirt', x: 380, y: 1690, s: 160, rot: -.2 },
  { id: 'cup', kind: 'cup', x: 980, y: 1480, s: 90 }, { id: 'book1', kind: 'book', x: 150, y: 1690, s: 150, rot: .4, col: PAL.berry },
  { id: 'toy1', kind: 'toy', x: 960, y: 1760, s: 90, rot: .3, col: PAL.gold }, { id: 'toy2', kind: 'toy', x: 470, y: 1520, s: 70, rot: -.4, col: PAL.cobalt },
  { id: 'paper1', kind: 'paper', x: 720, y: 1520, s: 90 }, { id: 'paper2', kind: 'paper', x: 90, y: 1520, s: 80 }, { id: 'ctrl', kind: 'controller', x: 560, y: 1590, s: 120, rot: .2 },
  { id: 'can', kind: 'can', x: 1040, y: 1650, s: 90, col: PAL.mint },
];
// draw a mess list; vis(id) -> 0..1 dissolve amount (0 = present) or {k, rebuild}
function drawMess(ctx, list, t, vis = () => 0) {
  for (const it of list) { const v = vis(it.id); const st = typeof v === 'number' ? { k: v } : v; const s = it.s || 100;
    if (!st.rebuild && st.k >= 1) continue;
    contactShadow(ctx, it.x, it.y + 4, s * .5);
    if (!st.k || st.k <= 0) { messItem(ctx, it, t); continue; }
    pixelDissolve(ctx, st.k, c => messItem(c, it, t), [it.x - s * .8, it.y - s * 1.2, s * 1.6, s * 1.5], { rebuild: st.rebuild, cell: 12 }); }
}
