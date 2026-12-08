// ======================================================================
//  CURIOUS PATCH UI KIT — game UI that is ours (bible/04_UI_KIT.md)
//  Look: deep-navy panels with a gold STITCH inset, Lilita One headers, Fredoka body, chunky 3D buttons,
//        a LIGHT-theme phone (cream screen, cobalt case + patch sticker), never the competitor's dark trade phone.
//  All screen space: call SCREEN(ctx) first. Every element takes lt (time since it appeared) and animates itself.
// ======================================================================
const SCREEN = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const UI = { navy: 'rgba(27,31,59,.94)', cream: '#FFF8EC', gold: '#FACC15', green: '#22C55E', greenD: '#15803D', red: '#E11D48', redD: '#9F1239', sub: '#C7CBEA', muted: '#8A86A0' };
// ---------- base pieces ----------
function cpPanel(ctx, x, y, w, h, o = {}) {
  const r = o.r ?? 28, light = o.light;
  rrect(ctx, x + 6, y + 10, w, h, r); ctx.fillStyle = 'rgba(10,8,30,.28)'; ctx.fill();
  rrect(ctx, x, y, w, h, r); fillStroke(ctx, o.fill || (light ? UI.cream : UI.navy), o.lw ?? 5);
  if (o.stitch !== false) stitch(ctx, () => rrect(ctx, x + 11, y + 11, w - 22, h - 22, Math.max(4, r - 9)), o.stitchCol || (light ? 'rgba(37,99,235,.55)' : 'rgba(250,204,21,.75)'), 3.5, [14, 10]);
}
function panel(ctx, x, y, w, h, fill = UI.navy, r = 22, lw = 0) { rrect(ctx, x, y, w, h, r); fillStroke(ctx, fill, lw); }
function uiBtn(ctx, x, y, w, h, label, col = UI.green, o = {}) {
  const press = o.press || 0, lip = h * .14 * (1 - press);
  rrect(ctx, x, y + h * .14, w, h, h / 2); fillStroke(ctx, o.lipCol || shade(col, -.35), 5);
  rrect(ctx, x, y + h * .14 - lip, w, h, h / 2); fillStroke(ctx, col, 5);
  rrect(ctx, x + h * .3, y + h * .14 - lip + h * .12, w - h * .6, h * .18, h * .09); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  text(ctx, label, x + w / 2, y + h * .64 - lip, o.size || h * .42, o.txt || '#fff', INK, o.sw ?? 0, o.font || UIF, 700);
}
function ladybug(ctx, x, y, r) {
  ellipse(ctx, x, y - r * .78, r * .5, r * .38); ctx.fillStyle = INK; ctx.fill();
  circle(ctx, x, y, r); fillStroke(ctx, UI.red, r * .14); line(ctx, x, y - r, x, y + r, r * .12);
  for (const [dx, dy] of [[-.45, -.3], [.45, -.3], [-.4, .4], [.4, .4]]) { circle(ctx, x + dx * r, y + dy * r, r * .17); ctx.fillStyle = INK; ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ellipse(ctx, x - r * .45, y - r * .1, r * .14, r * .26, .4); ctx.fill();
}
function bandageIcon(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.5); rrect(ctx, -s, -s * .36, s * 2, s * .72, s * .36); fillStroke(ctx, '#F5C59A', s * .1);
  rrect(ctx, -s * .38, -s * .36, s * .76, s * .72, s * .1); fillStroke(ctx, '#FBE3CB', s * .08);
  for (const [dx, dy] of [[-.15, -.12], [.15, -.12], [-.15, .12], [.15, .12]]) { circle(ctx, dx * s, dy * s, s * .05); ctx.fillStyle = '#C08A5C'; ctx.fill(); } ctx.restore();
}
// ---------- HUD ----------
// small top-left counter chip: hudChip(ctx, 'FRIENDS', '0/3', {icon: 'heart'|'coin'|'bug'|'star'|fn})
function hudChip(ctx, label, value, o = {}) {
  const x = o.x ?? 40, y = o.y ?? 60, k = 1 + (o.pulse || 0) * .14;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = `700 46px "${UIF}"`; const w = Math.max(250, ctx.measureText(String(value)).width + 140);
  cpPanel(ctx, 0, 0, w, 110, { r: 24 });
  text(ctx, label, 100, 30, 22, UI.gold, INK, 0, UIF, 700, 'left');
  text(ctx, String(value), 100, 72, 46, o.col || '#fff', INK, 0, UIF, 700, 'left');
  const ic = o.icon || 'coin';
  if (ic === 'coin') patchCoin(ctx, 52, 55, 30, o.spin || 0); else if (ic === 'heart') heart(ctx, 52, 58, 26, '#FF4F7E', 4); else if (ic === 'bug') ladybug(ctx, 52, 58, 26); else if (ic === 'star') star5(ctx, 52, 55, 30, 0, UI.gold, 4); else if (typeof ic === 'function') ic(ctx, 52, 55);
  ctx.restore();
}
// legacy name: counterHUD (top-right) now renders the brand chip on the right
function counterHUD(ctx, label, value, o = {}) {
  const str = typeof value === 'string' ? value : fmt(value); ctx.font = `700 46px "${UIF}"`; const w = Math.max(250, ctx.measureText(str).width + 140);
  hudChip(ctx, label, str, Object.assign({}, o, { x: (o.x ?? 1040) - w, y: (o.y ?? 150) - 55 }));
}
function topIcons(ctx) { for (let i = 0; i < 2; i++) cpPanel(ctx, 40 + i * 92, 50, 76, 76, { r: 18, stitch: false }); for (let i = 0; i < 3; i++) { rrect(ctx, 58, 70 + i * 13, 40, 7, 4); ctx.fillStyle = '#fff'; ctx.fill(); } rrect(ctx, 150, 70, 40, 30, 8); ctx.fillStyle = '#fff'; ctx.fill(); path(ctx, [[158, 98], [158, 112], [172, 98]]); ctx.fill(); }

// ---------- PATCH NOTES (replaces the generic Robux counter; changes every episode) ----------
// lines: [[text, t0, 'fix'|'new'|'bug'|'nerf']], o: {x, y, w, version, known, title}
function patchNotes(ctx, lt, lines, o = {}) {
  const k = pop(lt, 0, .3); if (k <= 0) return;
  const w = o.w ?? 600, x = o.x ?? (1040 - w), y = o.y ?? 70, rowH = o.rowH ?? 66, shown = lines.filter(l => lt >= l[1]);
  const h = 120 + Math.max(1, lines.length) * rowH + (o.known != null ? 70 : 10);
  ctx.save(); ctx.translate(x + w, y); ctx.scale(k, k); ctx.translate(-w, 0);
  cpPanel(ctx, 0, 0, w, h);
  bandageIcon(ctx, 62, 60, 32);
  text(ctx, o.title || 'PATCH NOTES', 108, 60, 44, '#fff', INK, 0, TITLE, 400, 'left');
  rrect(ctx, w - 140, 34, 108, 52, 26); fillStroke(ctx, UI.gold, 4); text(ctx, o.version || 'v1.0', w - 86, 61, 30, INK, INK, 0, UIF, 700);
  line(ctx, 30, 108, w - 30, 108, 3, 'rgba(255,255,255,.18)');
  lines.forEach(([str, t0, kind], i) => {
    const a = pop(lt, t0, .25); if (a <= 0) return; const ry = 150 + i * rowH;
    ctx.save(); ctx.translate(40, ry); ctx.scale(a, a);
    const col = { fix: UI.green, new: UI.gold, bug: UI.red, nerf: '#60A5FA' }[kind || 'fix'];
    rrect(ctx, 0, -22, 44, 44, 12); fillStroke(ctx, col, 4); text(ctx, { fix: '+', new: '★', bug: '!', nerf: '−' }[kind || 'fix'], 22, 1, 32, INK, INK, 0, UIF, 700);
    text(ctx, str, 64, 2, o.size || 32, '#fff', INK, 0, UIF, 600, 'left');
    const d = easeOut(inv(t0, t0 + .5, lt)); ctx.font = `600 ${o.size || 32}px "${UIF}"`; const tw = ctx.measureText(str).width;
    if (kind === 'nerf') line(ctx, 64, 2, 64 + tw * d, 2, 4, UI.red);
    ctx.restore();
  });
  if (o.known != null) {
    const ky = h - 52; rrect(ctx, 24, ky - 28, w - 48, 56, 16); ctx.fillStyle = 'rgba(225,29,72,.18)'; ctx.fill(); ladybug(ctx, 60, ky, 18);
    text(ctx, `Known bugs: ${o.known}`, 92, ky + 2, 30, '#FECDD3', INK, 0, UIF, 700, 'left');
  }
  ctx.restore();
  return h;
}
// ---------- QUEST TRACKER ----------
function questTracker(ctx, lt, title, item, n, total, o = {}) {
  const k = pop(lt, 0, .3); if (k <= 0) return; const x = o.x ?? 40, y = o.y ?? 60, w = o.w ?? 440;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  cpPanel(ctx, 0, 0, w, 150, { r: 24 });
  patchMark(ctx, 46, 44, 40, UI.gold, -.1, { lw: 3 }); text(ctx, title, 80, 44, 28, UI.gold, INK, 0, TITLE, 400, 'left');
  text(ctx, item, 34, 98, 32, '#fff', INK, 0, UIF, 600, 'left');
  text(ctx, `${n}/${total}`, w - 34, 98, 36, '#fff', INK, 0, UIF, 700, 'right');
  rrect(ctx, 30, 122, w - 60, 14, 7); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fill(); rrect(ctx, 30, 122, (w - 60) * clamp(n / total), 14, 7); ctx.fillStyle = UI.green; ctx.fill();
  ctx.restore();
}
// ---------- CHAT LOG (in-game chat, top-left). rows: [[name, msg, nameCol, t0]] ----------
function chatLog(ctx, lt, rows, o = {}) {
  const x = o.x ?? 30, y = o.y ?? 210, w = o.w ?? 700, n = o.lines ?? 5, rh = 62;
  const vis = rows.filter(r => lt >= r[3]).slice(-n); if (!vis.length && !o.always) return;
  const h = 44 + n * rh + 80;
  ctx.save(); rrect(ctx, x, y, w, h, 24); fillStroke(ctx, 'rgba(20,18,36,.88)', 4);
  vis.forEach(([nm, msg, col, t0], i) => { const a = clamp((lt - t0) / .15); ctx.globalAlpha = a; const ry = y + 48 + i * rh + (1 - a) * 20;
    ctx.font = `700 34px "${UIF}"`; const nw = ctx.measureText(nm + ':').width;
    text(ctx, nm + ':', x + 26, ry, 34, col || UI.gold, INK, 0, UIF, 700, 'left'); text(ctx, msg, x + 36 + nw, ry, 34, '#fff', INK, 0, UIF, 500, 'left'); });
  ctx.globalAlpha = 1;
  rrect(ctx, x + 16, y + h - 70, w - 32, 54, 16); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
  const typing = o.typing || ''; text(ctx, typing ? typing + (Math.floor(lt * 3) % 2 ? '|' : '') : 'Tap here to chat…', x + 36, y + h - 42, 28, typing ? '#fff' : 'rgba(255,255,255,.6)', INK, 0, UIF, 500, 'left');
  ctx.restore();
}
// ---------- PHONE (light theme, cobalt case, gold patch sticker) ----------
// phoneFrame(ctx, lt, {x, y, w, h, tilt, app: 'Friends'}, (ctx, sx, sy, sw, sh) => { ...screen... })
function phoneFrame(ctx, lt, o, drawScreen) {
  const k = o.noPop ? 1 : pop(lt, 0, .35); if (k <= 0) return; const w = o.w ?? 720, h = o.h ?? 1280, x = o.x ?? (540 - w / 2), y = o.y ?? 260;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(o.tilt ?? -.02); ctx.scale(k, k); ctx.translate(-w / 2, -h / 2);
  rrect(ctx, 14, 22, w, h, 84); ctx.fillStyle = 'rgba(10,8,30,.3)'; ctx.fill();
  rrect(ctx, 0, 0, w, h, 84); fillStroke(ctx, PAL.cobalt, 7); rrect(ctx, 8, 8, w - 16, h - 16, 78); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.stroke();
  const sx = 34, sy = 34, sw = w - 68, sh = h - 68;
  ctx.save(); rrect(ctx, sx, sy, sw, sh, 56); ctx.clip(); ctx.fillStyle = UI.cream; ctx.fillRect(sx, sy, sw, sh);
  // status bar
  text(ctx, o.time || '8:15', sx + 70, sy + 42, 28, INK, INK, 0, UIF, 700); rrect(ctx, sx + sw / 2 - 70, sy + 18, 140, 40, 20); ctx.fillStyle = INK; ctx.fill();
  wifiIcon(ctx, sx + sw - 120, sy + 52, 26, 3, INK); rrect(ctx, sx + sw - 84, sy + 28, 50, 26, 7); fillStroke(ctx, null, 3); rrect(ctx, sx + sw - 80, sy + 32, 34, 18, 4); ctx.fillStyle = UI.green; ctx.fill();
  if (o.app) { text(ctx, o.app, sx + sw / 2, sy + 130, 48, INK, INK, 0, TITLE, 400); line(ctx, sx + 30, sy + 178, sx + sw - 30, sy + 178, 3, 'rgba(20,18,36,.12)'); }
  if (drawScreen) drawScreen(ctx, sx, sy + (o.app ? 190 : 80), sw, sh - (o.app ? 190 : 80));
  // tab bar
  rrect(ctx, sx, sy + sh - 110, sw, 110, 0); ctx.fillStyle = '#FFFFFF'; ctx.fill(); line(ctx, sx, sy + sh - 110, sx + sw, sy + sh - 110, 3, 'rgba(20,18,36,.1)');
  ['home', 'friends', 'trade', 'chat'].forEach((ic, i) => { const cx = sx + sw * (i + .5) / 4, cy = sy + sh - 55, on = o.tab === ic; circle(ctx, cx, cy, 24); fillStroke(ctx, on ? PAL.cobalt : '#E5E7EB', 3); });
  ctx.restore();
  // case sticker (brand)
  patchMark(ctx, w - 30, 60, 82, PAL.gold, .25);
  ctx.restore();
}
// friends list inside a phone screen. friends: [{look, name, status, online, best, btn}]
function friendList(ctx, lt, sx, sy, sw, friends, o = {}) {
  text(ctx, `All friends (${friends.length})`, sx + 40, sy + 26, 32, UI.muted, INK, 0, UIF, 600, 'left');
  text(ctx, `● ${friends.filter(f => f.online).length} online`, sx + sw - 40, sy + 26, 32, UI.greenD, INK, 0, UIF, 700, 'right');
  friends.forEach((f, i) => {
    const a = pop(lt, (o.stagger ?? .12) * i, .25); if (a <= 0) return; const ry = sy + 70 + i * (f.best ? 190 : 150), rh = f.best ? 170 : 132;
    ctx.save(); ctx.translate(sx + sw / 2, ry + rh / 2); ctx.scale(a, a); ctx.translate(-(sx + sw / 2), -(ry + rh / 2));
    rrect(ctx, sx + 24, ry, sw - 48, rh, 28); fillStroke(ctx, f.best ? '#FEF3C7' : '#FFFFFF', 3, f.best ? PAL.mustard : 'rgba(20,18,36,.12)');
    if (f.best) { rrect(ctx, sx + 50, ry - 18, 220, 40, 20); fillStroke(ctx, PAL.mustard, 3); text(ctx, '★ BEST FRIEND', sx + 160, ry + 2, 24, INK, INK, 0, UIF, 700); }
    const ax = sx + 104, ay = ry + rh / 2; circle(ctx, ax, ay, 50); fillStroke(ctx, '#DBEAFE', 4);
    ctx.save(); circle(ctx, ax, ay, 47); ctx.clip(); if (f.look) drawAvatar(ctx, { x: ax, y: ay + 150, s: 220, look: f.look, face: f.face || { eyes: 'normal', mouth: 'smile' }, shadow: false, t: 0, breathe: false, noScale: true }); ctx.restore();
    circle(ctx, ax + 36, ay + 36, 13); fillStroke(ctx, f.online ? UI.green : '#9CA3AF', 4, '#fff');
    text(ctx, f.name, sx + 176, ay - 22, 42, INK, INK, 0, UIF, 700, 'left');
    text(ctx, f.status || (f.online ? 'Online' : 'Offline'), sx + 176, ay + 26, 33, f.statusCol || (f.online ? UI.greenD : UI.muted), INK, 0, UIF, 600, 'left');
    if (f.btn) uiBtn(ctx, sx + sw - 200, ay - 34, 150, 62, f.btn, f.btnCol || PAL.cobalt, { size: 28 });
    ctx.restore();
  });
}
// push notification sliding down from the top. o: {look, title, body, y, accent}
function notifyToast(ctx, lt, o = {}) {
  const k = easeOut(clamp(lt / .3)) * (1 - easeIn(inv(o.out ?? 9, (o.out ?? 9) + .3, lt))); if (k <= 0) return;
  const y = (o.y ?? 80) - (1 - k) * 260, x = 60, w = 960, h = 150;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.4);
  rrect(ctx, x + 6, y + 10, w, h, 36); ctx.fillStyle = 'rgba(10,8,30,.25)'; ctx.fill(); rrect(ctx, x, y, w, h, 36); fillStroke(ctx, '#FFFFFF', 4);
  rrect(ctx, x, y, 18, h, 9); ctx.fillStyle = o.accent || PAL.cobalt; ctx.fill();
  circle(ctx, x + 90, y + h / 2, 50); fillStroke(ctx, '#DBEAFE', 4); ctx.save(); circle(ctx, x + 90, y + h / 2, 47); ctx.clip(); if (o.look) drawAvatar(ctx, { x: x + 90, y: y + h / 2 + 150, s: 220, look: o.look, face: { eyes: 'happy', mouth: 'grin' }, shadow: false, t: 0, breathe: false, noScale: true }); ctx.restore();
  text(ctx, o.title || '', x + 170, y + 52, 34, INK, INK, 0, UIF, 700, 'left'); text(ctx, o.body || '', x + 170, y + 100, 28, '#4B5563', INK, 0, UIF, 500, 'left');
  text(ctx, o.when || 'now', x + w - 40, y + 50, 24, UI.muted, INK, 0, UIF, 500, 'right');
  ctx.restore();
}
// ---------- BAN SCREEN ----------
function banScreen(ctx, lt, o = {}) {
  const k = pop(lt, 0, .3); if (k <= 0) return; const shakeX = lt < .35 ? Math.sin(lt * 90) * 14 * (1 - lt / .35) : 0;
  ctx.save(); if (o.dim !== false) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(10,8,30,${.55 * clamp(lt / .2)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  ctx.translate(540 + shakeX, o.y ?? 820); ctx.scale(k, k);
  cpPanel(ctx, -440, -330, 880, 660, { stitchCol: 'rgba(225,29,72,.8)' });
  circle(ctx, 0, -210, 72); fillStroke(ctx, UI.red, 6); line(ctx, -32, -242, 32, -178, 16, '#fff'); line(ctx, 32, -242, -32, -178, 16, '#fff');
  text(ctx, o.title || 'ACCOUNT BANNED', 0, -88, 60, '#fff', INK, 0, TITLE, 400);
  text(ctx, o.who ? `@${o.who}` : '', 0, -28, 38, UI.sub, INK, 0, UIF, 600);
  rrect(ctx, -380, 10, 760, 150, 20); ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fill();
  text(ctx, 'Reason:', -350, 50, 34, UI.gold, INK, 0, UIF, 700, 'left'); text(ctx, o.reason || 'Being too awesome', -350, 112, 44, '#fff', INK, 0, UIF, 600, 'left');
  text(ctx, o.time || 'Ban ends in: 9,999 days', 0, 202, 36, '#FECDD3', INK, 0, UIF, 600);
  uiBtn(ctx, -170, 236, 340, 72, o.btn || 'Appeal', UI.red, { size: 32 });
  ctx.restore();
}
// ---------- SCREEN QUIZ (participation: viewers pick) ----------
// o: {q, options: [[label, pct]], pick: index, reveal: t, x, y}
function quizCard(ctx, lt, o) {
  const k = pop(lt, 0, .3); if (k <= 0) return; const n = o.options.length, h = 220 + n * 120;
  ctx.save(); ctx.translate(540, (o.y ?? 640) + h / 2); ctx.scale(k, k); ctx.translate(0, -h / 2);
  cpPanel(ctx, -470, 0, 940, h, { light: true });
  rrect(ctx, -150, -30, 300, 64, 32); fillStroke(ctx, PAL.cobalt, 5); text(ctx, o.tag || 'QUICK QUIZ', 0, 3, 30, '#fff', INK, 0, TITLE, 400);
  text(ctx, o.q, 0, 100, 44, INK, INK, 0, UIF, 700);
  const cols = [PAL.cobalt, PAL.coral, PAL.mint, PAL.grape], rev = lt >= (o.reveal ?? 1e9);
  o.options.forEach(([lab, pct], i) => {
    const a = pop(lt, .25 + i * .15, .25); if (a <= 0) return; const ry = 170 + i * 120;
    ctx.save(); ctx.translate(0, ry + 45); ctx.scale(a, a); ctx.translate(0, -(ry + 45));
    rrect(ctx, -420, ry, 840, 92, 26); fillStroke(ctx, '#FFFFFF', 4, i === o.pick && rev ? UI.greenD : 'rgba(20,18,36,.2)');
    if (rev) { const d = easeOut(inv(o.reveal, o.reveal + .6, lt)); rrect(ctx, -420, ry, 840 * pct / 100 * d, 92, 26); ctx.fillStyle = shade(cols[i % 4], .55); ctx.fill(); }
    rrect(ctx, -400, ry + 16, 60, 60, 18); fillStroke(ctx, cols[i % 4], 4); text(ctx, 'ABCD'[i], -370, ry + 47, 34, '#fff', INK, 0, TITLE, 400);
    text(ctx, lab, -320, ry + 48, 36, INK, INK, 0, UIF, 600, 'left');
    if (rev) text(ctx, Math.round(pct * easeOut(inv(o.reveal, o.reveal + .6, lt))) + '%', 390, ry + 48, 36, INK, INK, 0, UIF, 700, 'right');
    ctx.restore();
  });
  ctx.restore();
}
// ---------- TRADE WINDOW + TRADE BAR ----------
// o: {with: 'MinaStar', withLook, you: [{label, draw(ctx,cx,cy,s)}], them: [...], value: -1..1, accepted: t, y}
function tradeBar(ctx, x, y, w, v, lt) {
  rrect(ctx, x, y, w, 34, 17); ctx.fillStyle = '#E5E7EB'; ctx.fill();
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, UI.red); g.addColorStop(.5, UI.gold); g.addColorStop(1, UI.green); rrect(ctx, x + 4, y + 4, w - 8, 26, 13); ctx.fillStyle = g; ctx.fill();
  const px = x + w * (.5 + clamp(v, -1, 1) * .48); path(ctx, [[px - 20, y - 22], [px + 20, y - 22], [px, y + 6]]); fillStroke(ctx, '#fff', 4);
  text(ctx, 'LOSS', x, y + 64, 28, UI.red, INK, 0, UIF, 700, 'left'); text(ctx, 'FAIR', x + w / 2, y + 64, 28, '#A16207', INK, 0, UIF, 700); text(ctx, 'WIN', x + w, y + 64, 28, UI.greenD, INK, 0, UIF, 700, 'right');
}
function tradeWindow(ctx, lt, o) {
  const k = pop(lt, 0, .3); if (k <= 0) return; const y0 = o.y ?? 360, w = 940, h = 1000;
  ctx.save(); ctx.translate(540, y0 + h / 2); ctx.scale(k, k); ctx.translate(-540, -(y0 + h / 2));
  cpPanel(ctx, 70, y0, w, h, { light: true });
  rrect(ctx, 70, y0, w, 130, 28); fillStroke(ctx, PAL.cobalt, 5); ctx.fillStyle = PAL.cobalt; ctx.fillRect(75, y0 + 70, w - 10, 58);
  text(ctx, 'Trade with', 130, y0 + 66, 34, '#DBEAFE', INK, 0, UIF, 600, 'left'); text(ctx, o.with || 'MinaStar', 310, y0 + 66, 40, '#fff', INK, 0, UIF, 700, 'left');
  if (o.withLook) { circle(ctx, 930, y0 + 66, 46); fillStroke(ctx, '#DBEAFE', 4); ctx.save(); circle(ctx, 930, y0 + 66, 43); ctx.clip(); drawAvatar(ctx, { x: 930, y: y0 + 210, s: 210, look: o.withLook, face: { eyes: 'happy', mouth: 'grin' }, shadow: false, t: 0, breathe: false, noScale: true }); ctx.restore(); }
  for (const [side, items, cx] of [['YOUR OFFER', o.you || [], 305], ['THEIR OFFER', o.them || [], 775]]) {
    text(ctx, side, cx, y0 + 180, 32, UI.muted, INK, 0, UIF, 700);
    for (let i = 0; i < 4; i++) {
      const gx = cx - 200 + (i % 2) * 205, gy = y0 + 215 + Math.floor(i / 2) * 230; rrect(ctx, gx, gy, 190, 215, 22); fillStroke(ctx, '#FFFFFF', 3, 'rgba(20,18,36,.15)');
      const it = items[i]; if (!it) continue; const a = pop(lt, it.t0 ?? .2 + i * .1, .25); if (a <= 0) continue;
      ctx.save(); ctx.translate(gx + 95, gy + 95); ctx.scale(a, a); if (it.draw) it.draw(ctx, 0, -5, 120); ctx.restore();
      text(ctx, it.label, gx + 95, gy + 188, 30, INK, INK, 0, UIF, 700); }
  }
  line(ctx, 540, y0 + 170, 540, y0 + 680, 3, 'rgba(20,18,36,.12)');
  circle(ctx, 540, y0 + 440, 34); fillStroke(ctx, '#FFFFFF', 4); text(ctx, '⇄', 540, y0 + 442, 40, PAL.cobalt, INK, 0, UIF, 700);
  text(ctx, 'TRADE VALUE', 540, y0 + 730, 30, UI.muted, INK, 0, UIF, 700);
  tradeBar(ctx, 150, y0 + 760, 780, o.value ?? 0, lt);
  const acc = lt >= (o.accepted ?? 1e9);
  uiBtn(ctx, 150, y0 + 870, 360, 86, 'DECLINE', UI.red, { size: 34 });
  uiBtn(ctx, 570, y0 + 870, 360, 86, acc ? 'ACCEPTED ✓' : 'ACCEPT', UI.green, { size: 34, press: acc && lt < o.accepted + .12 ? 1 : 0 });
  ctx.restore();
}
// ---------- DAY CARD: a fabric patch that gets sewn on (stitches run around it) ----------
function dayTitle(ctx, label, lt, o = {}) {
  const k = pop(lt, 0, .35); if (k <= 0) return; const out = o.out ?? 1.3, fade = 1 - inv(out, out + .25, lt); if (fade <= 0) return;
  ctx.save(); SCREEN(ctx); ctx.globalAlpha = fade; ctx.translate(o.x ?? 540, o.y ?? 560); ctx.rotate(-.06); ctx.scale(k, k);
  const w = o.w ?? 600, h = 250, col = o.col || PAL.cobalt;
  rrect(ctx, -w / 2 + 12, -h / 2 + 16, w, h, 40); ctx.fillStyle = 'rgba(10,8,30,.3)'; ctx.fill();
  rrect(ctx, -w / 2, -h / 2, w, h, 40); fillStroke(ctx, col, 8);
  ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 40); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let i = -10; i < 10; i++) ctx.fillRect(i * 40, -h, 12, h * 2); ctx.restore();
  // stitches sew themselves on
  const d = easeOut(inv(.05, .55, lt)), per = 2 * (w - 40) + 2 * (h - 40);
  ctx.save(); rrect(ctx, -w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 26); ctx.setLineDash([22, 14]); ctx.lineWidth = 6; ctx.strokeStyle = PAL.gold;
  ctx.lineDashOffset = 0; ctx.save(); ctx.beginPath(); ctx.rect(-w, -h, w * 2, h * 2); ctx.clip(); ctx.restore(); ctx.stroke(); ctx.restore();
  if (d < 1) { ctx.save(); rrect(ctx, -w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 26); ctx.setLineDash([per * d, per]); ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.lineDashOffset = -per * d; ctx.stroke(); ctx.restore(); }
  text(ctx, label, 6, 16, 150, 'rgba(10,8,30,.35)', INK, 0, TITLE, 400);
  text(ctx, label, 0, 8, 150, '#FFFFFF', INK, 18, TITLE, 400);
  // the needle pulling thread across
  if (d < 1) { const nx = -w / 2 + (w) * d, ny = -h / 2 + 20; line(ctx, nx - 60, ny - 20, nx + 20, ny + 10, 7, '#E5E7EB'); circle(ctx, nx - 60, ny - 20, 6); fillStroke(ctx, '#fff', 3); }
  ctx.restore();
}
// ---------- SUBSCRIBE (in-world friendly): cream pill, patch icon, sews a patch on when clicked ----------
function subscribeButton(ctx, x, y, lt, tClick, o = {}) {
  const on = lt >= tClick, k = pop(lt, o.t0 ?? 0, .3); if (k <= 0) return;
  const press = lt > tClick - .08 && lt < tClick + .1 ? .9 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(k * press, k * press);
  rrect(ctx, -330, -72, 660, 160, 80); ctx.fillStyle = 'rgba(10,8,30,.25)'; ctx.fill();
  rrect(ctx, -330, -80, 660, 160, 80); fillStroke(ctx, UI.cream, 6);
  stitch(ctx, () => rrect(ctx, -316, -66, 632, 132, 66), 'rgba(37,99,235,.5)', 3.5, [14, 10]);
  patchMark(ctx, -248, 0, 82, PAL.gold, -.15);
  rrect(ctx, -180, -50, 360, 100, 50); fillStroke(ctx, on ? '#E5E7EB' : UI.red, 5);
  text(ctx, on ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 3, 40, on ? '#374151' : '#fff', INK, 0, UIF, 700);
  circle(ctx, 255, 0, 46); fillStroke(ctx, '#F1F2F6', 5); bell(ctx, 255, 0, 25, on ? Math.sin(lt * 30) * .3 * (1 - inv(tClick, tClick + .6, lt)) : 0);
  ctx.restore();
}
function bell(ctx, x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(-s, s * .6); ctx.quadraticCurveTo(-s * .8, -s, 0, -s); ctx.quadraticCurveTo(s * .8, -s, s, s * .6); ctx.closePath(); fillStroke(ctx, '#374151', 3); circle(ctx, 0, s * .8, s * .25); ctx.fill(); ctx.restore(); }
function cursor(ctx, x, y, click = 0) {
  if (click > 0 && click < 1) { circle(ctx, x, y, 30 + click * 70); ctx.lineWidth = 8 * (1 - click); ctx.strokeStyle = '#fff'; ctx.stroke(); }
  path(ctx, [[x, y], [x, y + 92], [x + 24, y + 70], [x + 42, y + 108], [x + 60, y + 100], [x + 42, y + 62], [x + 72, y + 60]]); fillStroke(ctx, '#ffffff', 7);
}
// ---------- COMMENTS (brand card; pinned by @CuriousPatch). rows: [[name, text, look]] ----------
function commentsSheet(ctx, rows, lt, o = {}) {
  const k = easeOut(clamp(lt / .35)); if (k <= 0) return; const y0 = (o.y ?? 150) + (1 - k) * 900, rh = o.rowH ?? 128, h = 130 + rows.length * rh + 90;
  ctx.save(); cpPanel(ctx, 70, y0, 940, h, { light: true });
  text(ctx, 'Comments', 120, y0 + 64, 42, INK, INK, 0, TITLE, 400, 'left'); text(ctx, o.count || '', 340, y0 + 66, 30, UI.muted, INK, 0, UIF, 600, 'left');
  text(ctx, '✕', 950, y0 + 64, 38, INK, INK, 0, UIF, 700);
  rows.forEach(([n, str, look], i) => {
    const ry = y0 + 118 + i * rh, a = pop(lt, .3 + i * .2, .25); if (a <= 0) return;
    ctx.save(); ctx.translate(540, ry + rh / 2); ctx.scale(a, a); ctx.translate(-540, -(ry + rh / 2));
    if (i === 0 && o.pinned !== false) { rrect(ctx, 95, ry, 890, rh - 10, 20); ctx.fillStyle = '#FEF3C7'; ctx.fill(); text(ctx, '📌 Pinned by @CuriousPatch', 250, ry + 22, 20, '#A16207', INK, 0, UIF, 700, 'left'); }
    circle(ctx, 165, ry + rh / 2, 44); fillStroke(ctx, '#DBEAFE', 4);
    ctx.save(); circle(ctx, 165, ry + rh / 2, 41); ctx.clip(); drawAvatar(ctx, { x: 165, y: ry + rh / 2 + 140, s: 200, look: look || CAST.pip, face: { eyes: 'happy', mouth: 'grin' }, shadow: false, t: 0, breathe: false, noScale: true }); ctx.restore();
    text(ctx, '@' + n, 230, ry + rh / 2 - 12, 26, UI.muted, INK, 0, UIF, 600, 'left');
    text(ctx, str, 230, ry + rh / 2 + 30, 40, INK, INK, 0, UIF, 700, 'left');
    heart(ctx, 930, ry + rh / 2 - 10, 20, '#FF4F7E', 3);
    ctx.restore();
  });
  rrect(ctx, 110, y0 + h - 76, 860, 56, 28); fillStroke(ctx, '#FFFFFF', 3, 'rgba(20,18,36,.15)'); text(ctx, 'Add a comment…', 150, y0 + h - 47, 26, UI.muted, INK, 0, UIF, 500, 'left');
  ctx.restore();
}
// ---------- BUG HUNT: end-card reveal of the hidden mistake ----------
// bugReveal(ctx, lt, {x, y, r, label}) draws a magnifier ring on the bug + a stamp
function bugReveal(ctx, lt, o) {
  const k = pop(lt, 0, .3); if (k <= 0) return; const r = (o.r ?? 120) * k;
  ctx.save(); ctx.fillStyle = `rgba(10,8,30,${.45 * clamp(lt / .3)})`; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(o.x, o.y, r, 0, TAU, true); ctx.fill('evenodd');
  circle(ctx, o.x, o.y, r); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = PAL.gold; ctx.stroke();
  line(ctx, o.x + r * .72, o.y + r * .72, o.x + r * 1.35, o.y + r * 1.35, 30, INK); line(ctx, o.x + r * .72, o.y + r * .72, o.x + r * 1.35, o.y + r * 1.35, 20, PAL.woodD);
  const b = pop(lt, .35, .3); if (b > 0) {
    ctx.translate(o.lx ?? 540, o.ly ?? (o.y > 960 ? o.y - r - 160 : o.y + r + 160)); ctx.scale(b, b); ctx.rotate(-.05);
    cpPanel(ctx, -300, -70, 600, 140, { fill: UI.red, stitchCol: 'rgba(255,255,255,.7)' }); ladybug(ctx, -230, 0, 34); text(ctx, o.label || 'BUG FOUND!', 30, 4, 52, '#fff', INK, 0, TITLE, 400);
  }
  ctx.restore();
}
// ---------- TRANSITIONS / FX overlays ----------
// stitchWipe(ctx, p): p 0 -> .5 a cobalt patch grows to cover the frame, .5 -> 1 it flies off. Use across a cut.
function stitchWipe(ctx, p, o = {}) {
  if (p <= 0 || p >= 1) return; const grow = p < .5 ? easeOut(p / .5) : 1, off = p < .5 ? 0 : easeIn((p - .5) / .5);
  const s = lerp(0, 2600, grow), col = o.col || PAL.cobalt;
  ctx.save(); SCREEN(ctx); ctx.translate(540 + off * 1600, 960 - off * 400); ctx.rotate(-.18 + off * .5);
  rrect(ctx, -s / 2, -s / 2, s, s, s * .1); fillStroke(ctx, col, 10);
  stitch(ctx, () => rrect(ctx, -s / 2 + 40, -s / 2 + 40, s - 80, s - 80, s * .08), PAL.gold, 10, [34, 22]);
  if (s > 300) star5(ctx, 0, 0, Math.min(220, s * .1), 0, PAL.gold, 10);
  ctx.restore();
}
// pixelGlitch: the signature "patch applied" glitch (use for 3 frames). amount 0..1, f = frame number
function pixelGlitch(ctx, amount, f) {
  if (amount <= 0) return; const R = rng(f * 13 + 5), cell = 54;
  ctx.save(); SCREEN(ctx);
  for (let y = 0; y < H; y += cell) for (let x = 0; x < W; x += cell) { if (R() > .22 * amount) continue; ctx.fillStyle = [PAL.cobalt, PAL.gold, '#22D3EE', '#FFFFFF', PAL.berry][Math.floor(R() * 5)]; ctx.globalAlpha = .55 + R() * .4; ctx.fillRect(x, y, cell - 4, cell - 4); }
  ctx.globalAlpha = .25 * amount; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (let x = 0; x < W; x += cell) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += cell) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}
// REWIND end card overlay (VHS): scanlines, chroma offset text, timestamp
function rewindCard(ctx, lt, o = {}) {
  ctx.save(); SCREEN(ctx);
  ctx.fillStyle = 'rgba(20,18,60,.28)'; ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 6) { ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, y, W, 2); }
  const R = rng(Math.floor(lt * 20)); for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, R() * H, W, 6 + R() * 30); }
  const x = 70, y = 150;
  for (const [col, dx] of [['rgba(255,40,90,.8)', -5], ['rgba(40,220,255,.8)', 5], ['#FFFFFF', 0]]) {
    ctx.save(); ctx.translate(dx, 0);
    path(ctx, [[x + 40, y - 30], [x, y], [x + 40, y + 30]]); ctx.fillStyle = col; ctx.fill(); path(ctx, [[x + 90, y - 30], [x + 50, y], [x + 90, y + 30]]); ctx.fill();
    text(ctx, o.label || 'REWIND', x + 120, y + 4, 64, col, INK, 0, UIF, 700, 'left'); ctx.restore();
  }
  text(ctx, o.stamp || 'DAY 1 · 08:15', 1010, 1830, 34, '#FFFFFF', INK, 0, UIF, 600, 'right');
  ctx.restore();
}
// ---------- kept from the old kit (restyled): speech, dialogBox, countBadge, toast, modal, shopCard, playersList, wifiIcon ----------
function speech(ctx, x, y, str, k = 1, o = {}) {
  if (k <= 0) return; const size = o.size || 52; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = `700 ${size}px "${o.font || UIF}"`; const w = ctx.measureText(str).width + size * 1.1, h = size * 1.7;
  const tx = (o.tx ?? 0), ty = (o.ty ?? h * .9);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * .45); ctx.moveTo(tx - 24, h / 2 - 4); ctx.lineTo(tx, ty); ctx.lineTo(tx + 28, h / 2 - 4);
  fillStroke(ctx, o.fill || '#ffffff', 7); rrect(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, h * .42); ctx.fillStyle = o.fill || '#fff'; ctx.fill();
  text(ctx, str, 0, 3, size, o.col || INK, INK, 0, o.font || UIF, 700);
  ctx.restore();
}
function dialogBox(ctx, who, str, k = 1, o = {}) {
  if (k <= 0) return; const y = o.y ?? 1560;
  ctx.save(); ctx.globalAlpha = clamp(k); ctx.translate(0, (1 - easeOut(clamp(k))) * 60);
  cpPanel(ctx, 80, y, 920, 210, { r: 30 });
  if (o.look) { circle(ctx, 170, y + 105, 60); fillStroke(ctx, '#DBEAFE', 4); ctx.save(); circle(ctx, 170, y + 105, 57); ctx.clip(); drawAvatar(ctx, { x: 170, y: y + 290, s: 270, look: o.look, face: o.face || { eyes: 'normal', mouth: 'smile' }, shadow: false, t: 0, breathe: false, noScale: true }); ctx.restore(); }
  const tx = o.look ? 260 : 130;
  text(ctx, who, tx, y + 60, 32, UI.gold, INK, 0, TITLE, 400, 'left');
  text(ctx, str, tx, y + 130, 42, '#fff', INK, 0, UIF, 600, 'left');
  ctx.restore();
}
function countBadge(ctx, x, y, str, k, o = {}) {
  if (k <= 0) return; const col = o.col || PAL.berry, size = o.size || 230;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || -.05); ctx.scale(k, k);
  ctx.font = `400 ${size}px "${TITLE}"`; const w = Math.max(260, ctx.measureText(str).width + 110), h = size * 1.15;
  rrect(ctx, -w / 2 + 14, -h / 2 + 18, w, h, 50); ctx.fillStyle = 'rgba(10,8,30,.3)'; ctx.fill();
  rrect(ctx, -w / 2, -h / 2, w, h, 50); fillStroke(ctx, col, 12);
  stitch(ctx, () => rrect(ctx, -w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 34), 'rgba(255,255,255,.6)', 6, [20, 14]);
  text(ctx, str, 0, 14, size, '#fff', INK, 18, TITLE, 400);
  ctx.restore();
}
function toast(ctx, x, y, str, lt, col = '#5cff6a', size = 90) {
  if (lt < 0 || lt > 1.1) return; const k = pop(lt, 0, .25), a = 1 - inv(.75, 1.1, lt);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y - lt * 90); ctx.scale(k, k); text(ctx, str, 0, 0, size, col, INK, size * .18, FONT, 900); ctx.restore();
}
function modal(ctx, title, body, btn, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(540, o.y ?? 760); ctx.scale(k, k);
  cpPanel(ctx, -420, -200, 840, 400);
  text(ctx, title, 0, -120, 52, o.titleCol || '#fff', INK, 0, TITLE, 400);
  line(ctx, -360, -70, 360, -70, 3, 'rgba(255,255,255,.2)');
  text(ctx, body, 0, -5, 36, UI.sub, INK, 0, UIF, 600);
  uiBtn(ctx, -190, 60, 380, 86, btn, o.btnCol || PAL.cobalt, { size: 36 });
  ctx.restore();
}
function shopCard(ctx, x, y, k, title, price, drawIcon) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  cpPanel(ctx, -300, -230, 600, 460, { light: true });
  rrect(ctx, -260, -200, 520, 260, 22); ctx.fillStyle = '#FEF3C7'; ctx.fill(); if (drawIcon) drawIcon(0, -70);
  text(ctx, title, 0, 105, 44, INK, INK, 0, UIF, 700);
  uiBtn(ctx, -170, 135, 340, 72, '', UI.green); patchCoin(ctx, -100, 180, 24); text(ctx, price, 20, 180, 36, '#fff', INK, 0, UIF, 700);
  ctx.restore();
}
function playersList(ctx, names, o = {}) {
  const x = o.x ?? 690, y = o.y ?? 180, w = 350, rows = names.length;
  cpPanel(ctx, x, y, w, 90 + rows * 50, { r: 22 });
  text(ctx, 'Players', x + 30, y + 46, 32, '#fff', INK, 0, TITLE, 400, 'left');
  rrect(ctx, x + w - 110, y + 24, 84, 44, 22); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fill(); text(ctx, String(o.count ?? rows), x + w - 68, y + 47, 28, '#fff', INK, 0, UIF, 700);
  names.forEach((n, i) => text(ctx, n, x + 30, y + 106 + i * 50, 28, i === (o.hi ?? -1) ? UI.gold : '#DFE6FF', INK, 0, UIF, 600, 'left'));
}
function wifiIcon(ctx, x, y, s, bars, col = '#fff') {
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x, y, s * (.35 + i * .32), Math.PI * 1.25, Math.PI * 1.75); ctx.lineWidth = s * .16; ctx.lineCap = 'round'; ctx.strokeStyle = i < bars ? col : 'rgba(128,128,128,.35)'; ctx.stroke(); }
  circle(ctx, x, y, s * .1); ctx.fillStyle = bars > 0 ? col : 'rgba(128,128,128,.35)'; ctx.fill();
}
