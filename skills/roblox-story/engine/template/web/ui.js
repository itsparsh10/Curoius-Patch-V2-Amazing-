// ---------- game UI overlays (all screen space: call after ctx.setTransform(1,0,0,1,0,0)) ----------
const SCREEN = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
function panel(ctx, x, y, w, h, fill = 'rgba(22,24,38,.82)', r = 22, lw = 0) { rrect(ctx, x, y, w, h, r); fillStroke(ctx, fill, lw); }
// top-right currency counter: label above, coin + number, pulses on change
function counterHUD(ctx, label, value, o = {}) {
  const x = o.x ?? 1010, y = o.y ?? 150, k = o.pulse || 0, s = 1 + k * .18;
  const str = typeof value === 'string' ? value : fmt(value);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = `900 58px "${FONT}"`; const w = Math.max(300, ctx.measureText(str).width + 150);
  panel(ctx, -w, -60, w, 120, o.fill || '#5b2a12', 30, 7); rrect(ctx, -w + 10, -50, w - 20, 100, 24); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,200,80,.6)'; ctx.stroke();
  text(ctx, label, -w / 2 + 34, -34, 24, '#ffcf6a', INK, 0, FONT, 900);
  if (o.icon !== false) robuxCoin(ctx, -w + 62, 8, 36, o.spin || 0);
  text(ctx, str, -w / 2 + 34, 14, 58, o.col || '#ffffff', INK, 10, FONT, 900);
  ctx.restore();
}
// Roblox-ish top-left menu + chat buttons
function topIcons(ctx) {
  for (let i = 0; i < 2; i++) { panel(ctx, 40 + i * 92, 50, 76, 76, 'rgba(30,34,50,.75)', 18); }
  for (let i = 0; i < 3; i++) rrect(ctx, 58, 70 + i * 13, 40, 7, 4), ctx.fillStyle = '#fff', ctx.fill();
  rrect(ctx, 150, 70, 40, 30, 8); ctx.fillStyle = '#fff'; ctx.fill(); path(ctx, [[158, 98], [158, 112], [172, 98]]); ctx.fill();
}
function playersList(ctx, names, o = {}) {
  const x = o.x ?? 690, y = o.y ?? 180, w = 350, rows = names.length;
  panel(ctx, x, y, w, 80 + rows * 50, 'rgba(22,24,38,.82)', 20);
  text(ctx, 'Players', x + 28, y + 40, 32, '#fff', INK, 0, FONT, 800, 'left');
  rrect(ctx, x + w - 110, y + 18, 90, 44, 22); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fill(); text(ctx, String(o.count ?? rows), x + w - 52, y + 41, 28, '#fff', INK, 0, FONT, 800);
  names.forEach((n, i) => text(ctx, n, x + 28, y + 100 + i * 50, 28, i === (o.hi ?? -1) ? '#ffd23a' : '#dfe6ff', INK, 0, FONT, 700, 'left'));
}
// white speech bubble; tail points to (tx, ty)
function speech(ctx, x, y, str, k = 1, o = {}) {
  if (k <= 0) return;
  const size = o.size || 54; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = `900 ${size}px "${o.font || FONT}"`; const w = ctx.measureText(str).width + size * 1.1, h = size * 1.7;
  const tx = (o.tx ?? 0), ty = (o.ty ?? h * .9);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * .4); ctx.moveTo(tx - 26, h / 2 - 4); ctx.lineTo(tx, ty); ctx.lineTo(tx + 30, h / 2 - 4);
  fillStroke(ctx, o.fill || '#ffffff', 8); rrect(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, h * .38); ctx.fillStyle = o.fill || '#fff'; ctx.fill();
  text(ctx, str, 0, 4, size, o.col || INK, INK, 0, o.font || FONT, 900);
  ctx.restore();
}
// Roblox-style NPC/chat dialog box near the bottom
function dialogBox(ctx, who, str, k = 1, o = {}) {
  if (k <= 0) return; const y = o.y ?? 1560;
  ctx.save(); ctx.globalAlpha = clamp(k); ctx.translate(0, (1 - easeOut(clamp(k))) * 60);
  panel(ctx, 90, y, 900, 200, 'rgba(22,24,38,.88)', 26);
  text(ctx, who, 130, y + 45, 30, '#ffd23a', INK, 0, FONT, 900, 'left');
  text(ctx, str, 130, y + 115, 46, '#fff', INK, 0, FONT, 800, 'left');
  ctx.restore();
}
// big count number in a badge (1, 2, 2.9 ...); k = pop-in scale
function countBadge(ctx, x, y, str, k, o = {}) {
  if (k <= 0) return; const col = o.col || '#ff4757';
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || -.05); ctx.scale(k, k);
  ctx.font = `400 ${o.size || 230}px "${TITLE}"`; const w = Math.max(260, ctx.measureText(str).width + 110), h = (o.size || 230) * 1.15;
  rrect(ctx, -w / 2 + 14, -h / 2 + 18, w, h, 50); ctx.fillStyle = 'rgba(20,10,30,.35)'; ctx.fill();
  rrect(ctx, -w / 2, -h / 2, w, h, 50); fillStroke(ctx, col, 12);
  rrect(ctx, -w / 2 + 22, -h / 2 + 16, w - 44, 26, 13); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  text(ctx, str, 0, 18, o.size || 230, '#fff', INK, 18, TITLE, 400);
  ctx.restore();
}
// DAY N title: yellow chunky letters, tilted, a swoosh underline that draws on
function dayTitle(ctx, label, lt, o = {}) {
  const k = pop(lt, 0, .35); if (k <= 0) return; const out = o.out ?? 1.3;
  const fade = 1 - inv(out, out + .25, lt); if (fade <= 0) return;
  ctx.save(); SCREEN(ctx); ctx.globalAlpha = fade; ctx.translate(o.x ?? 540, o.y ?? 560); ctx.rotate(-.08); ctx.scale(k, k);
  text(ctx, label, 10, 14, 220, 'rgba(20,10,30,.35)', INK, 0, TITLE, 400);
  text(ctx, label, 0, 0, 220, '#ffd23a', INK, 26, TITLE, 400);
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -140, 800, 120); ctx.clip(); text(ctx, label, 0, 0, 220, '#fff3a6', INK, 0, TITLE, 400); ctx.restore();
  const d = easeOut(inv(.12, .45, lt)); ctx.beginPath(); ctx.moveTo(-300, 115); ctx.quadraticCurveTo(0, 85, -300 + 620 * d, 120 - 20 * d);
  ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 20; ctx.strokeStyle = '#ffd23a'; ctx.stroke();
  ctx.restore();
}
function subscribeButton(ctx, x, y, lt, tClick, o = {}) {
  const on = lt >= tClick, k = pop(lt, o.t0 ?? 0, .3); if (k <= 0) return;
  const press = lt > tClick - .08 && lt < tClick + .1 ? .9 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(k * press, k * press);
  panel(ctx, -330, -80, 660, 160, '#ffffff', 80, 8);
  circle(ctx, -250, 0, 52); fillStroke(ctx, '#ff4f7e', 6); robuxCoin(ctx, -250, 0, 30);
  rrect(ctx, -170, -52, 340, 104, 52); fillStroke(ctx, on ? '#e3e6ee' : '#ff3040', 6);
  text(ctx, on ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 2, 40, on ? '#3a3a4a' : '#fff', INK, 0, FONT, 900);
  circle(ctx, 250, 0, 48); fillStroke(ctx, '#f1f2f6', 6); bell(ctx, 250, 0, 26, on ? Math.sin(lt * 30) * .3 * (1 - inv(tClick, tClick + .6, lt)) : 0);
  ctx.restore();
}
function bell(ctx, x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(-s, s * .6); ctx.quadraticCurveTo(-s * .8, -s, 0, -s); ctx.quadraticCurveTo(s * .8, -s, s, s * .6); ctx.closePath(); fillStroke(ctx, '#3a3a4a', 3); circle(ctx, 0, s * .8, s * .25); ctx.fill(); ctx.restore(); }
// pointer cursor; click = 0..1 ring
function cursor(ctx, x, y, click = 0) {
  if (click > 0 && click < 1) { circle(ctx, x, y, 30 + click * 70); ctx.lineWidth = 8 * (1 - click); ctx.strokeStyle = '#fff'; ctx.stroke(); }
  path(ctx, [[x, y], [x, y + 92], [x + 24, y + 70], [x + 42, y + 108], [x + 60, y + 100], [x + 42, y + 62], [x + 72, y + 60]]); fillStroke(ctx, '#ffffff', 7);
}
// comments sheet (pinned style). rows: [[name, text, avatarLook]]
function commentsSheet(ctx, rows, lt, o = {}) {
  const k = easeOut(clamp(lt / .35)); if (k <= 0) return; const y0 = (o.y ?? 260) + (1 - k) * 900;
  ctx.save(); panel(ctx, 80, y0, 920, 140 + rows.length * 150, '#ffffff', 34, 8);
  text(ctx, 'Comments', 130, y0 + 66, 40, INK, INK, 0, FONT, 900, 'left'); text(ctx, o.count || '48.2K', 385, y0 + 68, 32, '#8a8aa0', INK, 0, FONT, 700, 'left');
  text(ctx, '✕', 940, y0 + 66, 40, INK, INK, 0, FONT, 700);
  rows.forEach(([n, str, look], i) => {
    const ry = y0 + 130 + i * 150, a = pop(lt, .3 + i * .22, .25); if (a <= 0) return;
    ctx.save(); ctx.translate(540, ry + 60); ctx.scale(a, a); ctx.translate(-540, -(ry + 60));
    if (i === 0 && o.pinned !== false) { rrect(ctx, 105, ry, 870, 135, 20); ctx.fillStyle = '#fff4c7'; ctx.fill(); }
    circle(ctx, 175, ry + 66, 48); fillStroke(ctx, '#dfe9ff', 5);
    ctx.save(); circle(ctx, 175, ry + 66, 46); ctx.clip(); drawAvatar(ctx, { x: 175, y: ry + 210, s: 210, look: look || CAST.kid, face: { eyes: 'happy', mouth: 'grin' }, shadow: false, t: 0 }); ctx.restore();
    text(ctx, n, 250, ry + 38, 28, '#8a8aa0', INK, 0, FONT, 700, 'left');
    text(ctx, str, 250, ry + 88, 50, INK, INK, 0, FONT, 900, 'left');
    heart(ctx, 920, ry + 50, 22, '#ff4f7e', 3); text(ctx, ['121K', '6K', '3.7K', '2.5K'][i % 4], 920, ry + 100, 24, '#8a8aa0', INK, 0, FONT, 700);
    ctx.restore();
  });
  ctx.restore();
}
// Roblox-style modal: title + body + one button
function modal(ctx, title, body, btn, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(540, o.y ?? 760); ctx.scale(k, k);
  panel(ctx, -420, -200, 840, 400, 'rgba(32,35,52,.95)', 30, 7);
  text(ctx, title, 0, -120, 52, o.titleCol || '#fff', INK, 0, FONT, 900);
  line(ctx, -360, -70, 360, -70, 3, 'rgba(255,255,255,.2)');
  text(ctx, body, 0, -5, 38, '#cfd6ee', INK, 0, FONT, 700);
  rrect(ctx, -190, 70, 380, 90, 20); fillStroke(ctx, o.btnCol || '#ffffff', 5); text(ctx, btn, 0, 116, 40, '#20243a', INK, 0, FONT, 900);
  ctx.restore();
}
function wifiIcon(ctx, x, y, s, bars, col = '#fff') {
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x, y, s * (.35 + i * .32), Math.PI * 1.25, Math.PI * 1.75); ctx.lineWidth = s * .16; ctx.lineCap = 'round'; ctx.strokeStyle = i < bars ? col : 'rgba(255,255,255,.25)'; ctx.stroke(); }
  circle(ctx, x, y, s * .1); ctx.fillStyle = bars > 0 ? col : 'rgba(255,255,255,.25)'; ctx.fill();
}
// floating "+1,000" style toast
function toast(ctx, x, y, str, lt, col = '#5cff6a', size = 90) {
  if (lt < 0 || lt > 1.1) return; const k = pop(lt, 0, .25), a = 1 - inv(.75, 1.1, lt);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y - lt * 90); ctx.scale(k, k); text(ctx, str, 0, 0, size, col, INK, size * .18, FONT, 900); ctx.restore();
}
function shopCard(ctx, x, y, k, title, price, drawIcon) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  panel(ctx, -300, -230, 600, 460, '#ffffff', 34, 8);
  rrect(ctx, -260, -200, 520, 260, 22); ctx.fillStyle = '#fff1c4'; ctx.fill(); if (drawIcon) drawIcon(0, -70);
  text(ctx, title, 0, 105, 44, INK, INK, 0, FONT, 900);
  rrect(ctx, -170, 145, 340, 70, 35); fillStroke(ctx, '#3fcf5a', 5); robuxCoin(ctx, -100, 180, 24); text(ctx, price, 20, 182, 36, '#fff', INK, 7, FONT, 900);
  ctx.restore();
}
