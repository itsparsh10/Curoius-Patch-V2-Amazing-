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
