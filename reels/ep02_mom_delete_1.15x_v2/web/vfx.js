// ======================================================================
//  CURIOUS PATCH V2 — STORY VFX (every effect = a story event; pure functions of time)
//  Call in world space (after applyCam) for things that live in the scene, or after SCREEN(ctx) for overlays.
//  reticle · pixelDissolve (delete) / pixelDissolve(..., {rebuild:true}) (undo) · shockwave · poof · comicBurst
//  impactFlash · alarmLight · spotlight · iceBlock · smear (motion blur) · duplicate · counterChip · stamp text
//  growth/shrink: pass scaleFx on an actor in stage(); freeze: iceBlock + actor {still:true}
//  Safety: no strobing. Flashes are single, <= .6 alpha, <= .15 s. Alarm light pulses at <= 1 Hz.
// ======================================================================
// red target lock: corner brackets close in, ring rotates, LOCK label
function reticle(ctx, x, y, r, lt, o = {}) {
  if (lt < 0) return; const k = easeOut(clamp(lt / .3)), rr = r * lerp(1.8, 1, k), col = o.col || '#FF2D55', a = o.alpha ?? 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  ctx.save(); ctx.rotate(lt * 1.4); ctx.setLineDash([r * .32, r * .2]); circle(ctx, 0, 0, rr * .78); ctx.lineWidth = r * .05; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); ctx.beginPath(); ctx.moveTo(rr, rr * .45); ctx.lineTo(rr, rr); ctx.lineTo(rr * .45, rr);
    ctx.lineWidth = r * .14; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = r * .08; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); }
  line(ctx, -rr * .25, 0, rr * .25, 0, r * .05, col); line(ctx, 0, -rr * .25, 0, rr * .25, r * .05, col);
  if (k >= 1 && o.label !== false) { const lk = pop(lt, .3, .2); ctx.save(); ctx.translate(0, -rr - r * .35); ctx.scale(lk, lk);
    rrect(ctx, -r * .7, -r * .2, r * 1.4, r * .4, r * .12); fillStroke(ctx, col, r * .04); text(ctx, o.label || 'LOCKED', 0, r * .01, r * .24, '#fff', INK, 0, UIF, 700); ctx.restore(); }
  ctx.restore();
}
// controlled pixel dissolve. draw(ctx) renders the object in the CURRENT transform; box = [x, y, w, h] in the same space.
// k 0 = intact, 1 = gone. o.rebuild = true plays it as a reconstruction (cells fly IN, blue tint), o.dir = sweep direction.
const _pd = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; })();
function pixelDissolve(ctx, k, draw, box, o = {}) {
  k = clamp(k); if (k <= 0 && !o.rebuild) { draw(ctx); return; } if (k >= 1 && !o.rebuild) return;
  if (o.rebuild && k >= 1) { draw(ctx); return; } if (o.rebuild && k <= 0) return;
  const pc = _pd.getContext('2d'); pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, W, H); pc.setTransform(ctx.getTransform()); draw(pc);
  // screen-space bounds of the box
  const M = ctx.getTransform(), pts = [[box[0], box[1]], [box[0] + box[2], box[1]], [box[0], box[1] + box[3]], [box[0] + box[2], box[1] + box[3]]].map(([x, y]) => [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f]);
  const x0 = Math.max(0, Math.min(...pts.map(p => p[0]))), x1 = Math.min(W, Math.max(...pts.map(p => p[0]))), y0 = Math.max(0, Math.min(...pts.map(p => p[1]))), y1 = Math.min(H, Math.max(...pts.map(p => p[1])));
  const cell = o.cell ?? Math.max(10, Math.round((x1 - x0) / 16)), tint = o.rebuild ? (o.tint || '#38BDF8') : (o.tint || '#FF2D55');
  const p = o.rebuild ? 1 - k : k;                        // p: 0 intact .. 1 gone
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let y = y0; y < y1; y += cell) for (let x = x0; x < x1; x += cell) {
    const nx = (x - x0) / Math.max(1, x1 - x0), ny = (y - y0) / Math.max(1, y1 - y0);
    const R = Math.sin((x * 12.9898 + y * 78.233) * .01) * 43758.5; const rnd = R - Math.floor(R);
    const thr = (o.dir === 'down' ? ny : o.dir === 'left' ? 1 - nx : 1 - ny) * .55 + rnd * .45;   // sweep + noise
    const life = (p * 1.35 - thr) / .35;
    if (life <= 0) { ctx.drawImage(_pd, x, y, cell, cell, x, y, cell, cell); continue; }
    if (life >= 1) continue;
    const fly = easeIn(life), sc = 1 - fly * .7, dy = -fly * cell * (3 + rnd * 4) * (o.rebuild ? -1 : 1), dx = (rnd - .5) * fly * cell * 3;
    ctx.globalAlpha = 1 - fly; ctx.drawImage(_pd, x, y, cell, cell, x + dx + cell * (1 - sc) / 2, y + dy + cell * (1 - sc) / 2, cell * sc, cell * sc);
    ctx.globalAlpha = (1 - fly) * .75; ctx.fillStyle = rnd > .5 ? tint : '#FFFFFF'; ctx.fillRect(x + dx + cell * (1 - sc) / 2, y + dy + cell * (1 - sc) / 2, cell * sc, cell * sc);
  }
  ctx.restore();
}
// expanding ring wave (undo = blue, delete blast = red); also pushes a soft light wash
function shockwave(ctx, x, y, lt, o = {}) {
  const d = o.d ?? .7; if (lt < 0 || lt > d) return; const k = easeOut(lt / d), R = (o.r ?? 1400) * k, col = o.col || '#38BDF8';
  ctx.save();
  const g = ctx.createRadialGradient(x, y, R * .7, x, y, R); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.85, col); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = (1 - k) * .85; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
  ctx.globalAlpha = (1 - k); circle(ctx, x, y, R * .96); ctx.lineWidth = 18 * (1 - k) + 3; ctx.strokeStyle = '#fff'; ctx.stroke();
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .2; line(ctx, x + Math.cos(a) * R * .8, y + Math.sin(a) * R * .8, x + Math.cos(a) * R * 1.02, y + Math.sin(a) * R * 1.02, 6 * (1 - k), '#fff'); }
  ctx.restore();
}
// smoke puff cloud (disappear / transform / landing)
function poof(ctx, x, y, lt, s = 1, o = {}) {
  const d = o.d ?? .7; if (lt < 0 || lt > d) return; const k = lt / d, R = rng(o.seed || 3), col = o.col || '#F8FAFC';
  ctx.save(); ctx.globalAlpha = 1 - easeIn(k);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + R(), dist = easeOut(k) * 110 * s * (.6 + R() * .6), r = (50 + R() * 40) * s * (.5 + easeOut(k) * .7);
    circle(ctx, x + Math.cos(a) * dist, y + Math.sin(a) * dist * .7 - k * 40 * s, r); fillStroke(ctx, col, 5 * s, 'rgba(100,116,139,.6)'); }
  ctx.restore();
}
// comic word burst ("ZAP!", "POOF!"), pops and tilts
function comicBurst(ctx, x, y, r, lt, word, o = {}) {
  const k = pop(lt, 0, .2); if (k <= 0 || lt > (o.d ?? .9)) return; const a = 1 - inv((o.d ?? .9) - .2, o.d ?? .9, lt);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(o.rot ?? -.12); ctx.scale(k, k);
  const pts = []; for (let i = 0; i < 24; i++) { const ang = i / 24 * TAU, rr = i % 2 ? r * .7 : r; pts.push([Math.cos(ang) * rr * 1.3, Math.sin(ang) * rr * .8]); }
  path(ctx, pts); fillStroke(ctx, o.fill || PAL.gold, r * .06);
  text(ctx, word, 0, r * .04, r * .52, o.col || '#fff', INK, r * .12, TITLE, 400);
  ctx.restore();
}
// single, soft impact flash (screen space)
function impactFlash(ctx, lt, col = '#FFFFFF', peak = .55) { if (lt < 0 || lt > .14) return; ctx.save(); SCREEN(ctx); ctx.globalAlpha = peak * (1 - lt / .14); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// rotating alarm lighting (red wash, 0.8 Hz, never strobes)
function alarmLight(ctx, lt, k = 1) {
  ctx.save(); SCREEN(ctx); const p = (Math.sin(lt * TAU * .8) + 1) / 2;
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .35 * k; ctx.fillStyle = '#FF6B6B'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = (.12 + p * .18) * k;
  const g = ctx.createRadialGradient(540 + Math.cos(lt * 4) * 400, 300, 50, 540, 300, 1300); g.addColorStop(0, '#FF2D55'); g.addColorStop(1, 'rgba(255,45,85,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
// spotlight: darken everything but a soft circle (screen-space coords)
function spotlight(ctx, x, y, r, k = 1, col = 'rgba(8,8,30,.72)') {
  if (k <= 0) return; ctx.save(); SCREEN(ctx); const g = ctx.createRadialGradient(x, y, r * .7, x, y, r * 1.25); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col);
  ctx.globalAlpha = k; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
// translucent ice block that grows over something (freeze); o.crack 0..1 shatters it
function iceBlock(ctx, x, y, w, h, k, o = {}) {
  if (k <= 0) return; const hh = h * easeOut(clamp(k)), crack = o.crack || 0;
  ctx.save(); ctx.globalAlpha = 1 - easeIn(crack);
  rrect(ctx, x - w / 2, y - hh, w, hh, 24); ctx.fillStyle = 'rgba(165,225,255,.55)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke();
  ctx.save(); rrect(ctx, x - w / 2, y - hh, w, hh, 24); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.45)'; path(ctx, [[x - w * .4, y - hh], [x - w * .25, y - hh], [x - w * .45, y], [x - w * .6, y]]); ctx.fill();
  if (crack > 0) { const R = rng(5); for (let i = 0; i < 7; i++) { ctx.beginPath(); let cx = x + (R() - .5) * w * .4, cy = y - hh * R(); ctx.moveTo(cx, cy); for (let j = 0; j < 4; j++) { cx += (R() - .5) * w * .3 * crack * 2; cy += (R() - .5) * hh * .3 * crack * 2; ctx.lineTo(cx, cy); } ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke(); } }
  ctx.restore(); ctx.restore();
}
// motion blur along a velocity: draws fn n times with falling alpha (use for fast props / whip arms)
function smear(ctx, fn, dx, dy, n = 6) { for (let i = n - 1; i >= 0; i--) { ctx.save(); ctx.globalAlpha = i === 0 ? 1 : .25 * (1 - i / n); ctx.translate(-dx * i / n, -dy * i / n); fn(ctx); ctx.restore(); } }
// object duplication: n copies fan out from the original (k 0..1)
function duplicate(ctx, fn, n, k, spread = 140, o = {}) {
  for (let i = n - 1; i >= 0; i--) { const a = (i - (n - 1) / 2) / Math.max(1, n - 1), kk = easeOut(clamp(k * 1.3 - i * .06));
    ctx.save(); ctx.translate(a * spread * kk * 2, -Math.abs(a) * spread * .3 * kk); ctx.rotate(a * .3 * kk); fn(ctx, i); ctx.restore(); }
}
// stamp text that slams onto the scene ("DELETED")
function slamText(ctx, x, y, str, lt, o = {}) {
  const k = lt < 0 ? 0 : lt < .12 ? lerp(2.2, .92, easeIn(lt / .12)) : lerp(.92, 1, easeOut(clamp((lt - .12) / .1))); if (k <= 0 || lt > (o.d ?? 1.2)) return;
  ctx.save(); ctx.globalAlpha = 1 - inv((o.d ?? 1.2) - .25, o.d ?? 1.2, lt); ctx.translate(x, y); ctx.rotate(o.rot ?? -.1); ctx.scale(k, k);
  const sz = o.size || 120; ctx.font = `400 ${sz}px "${TITLE}"`; const w = ctx.measureText(str).width + sz * .7;
  rrect(ctx, -w / 2, -sz * .62, w, sz * 1.24, sz * .2); fillStroke(ctx, o.fill || 'rgba(255,45,85,.12)', sz * .08, o.col || '#FF2D55');
  text(ctx, str, 0, sz * .04, sz, o.col || '#FF2D55', INK, sz * .1, TITLE, 400); ctx.restore();
}
// animated counter chip in screen space (e.g. screen time). value(lt) -> string
function counterChip(ctx, x, y, label, str, o = {}) {
  ctx.save(); ctx.translate(x, y); const k = o.k ?? 1; ctx.scale(k, k); ctx.font = `700 64px "${UIF}"`; const w = ctx.measureText(str).width + 80;
  cpPanel(ctx, -w / 2, -70, w, 140, { r: 28, stitchCol: o.danger ? 'rgba(255,45,85,.85)' : undefined });
  text(ctx, label, 0, -36, 24, o.danger ? '#FDA4AF' : UI.gold, INK, 0, UIF, 700); text(ctx, str, 0, 18, 64, o.danger ? '#FF6B81' : '#fff', INK, 0, UIF, 700);
  ctx.restore();
}
// contact shadow under a prop or a foot (darker and tighter as height -> 0)
function contactShadow(ctx, x, y, w, height = 0) { const k = clamp(1 - height / 400, .2, 1); ellipse(ctx, x, y, w * (1.2 - k * .4), w * .18 * (1.2 - k * .4)); ctx.fillStyle = `rgba(20,18,50,${.28 * k})`; ctx.fill(); }
// analytic drop with bounces: returns {y, rot, landed}. y0 above floorY; restitution e
function fallBounce(lt, y0, floorY, o = {}) {
  const g = o.g ?? 4200, e = o.e ?? .38, h0 = floorY - y0; if (lt <= 0) return { y: y0, rot: 0, landed: false };
  let tFall = Math.sqrt(2 * h0 / g); if (lt < tFall) return { y: y0 + .5 * g * lt * lt, rot: (o.spin ?? 6) * lt, landed: false };
  let tt = lt - tFall, v = g * tFall * e, rot = (o.spin ?? 6) * tFall;
  for (let i = 0; i < 4 && v > 60; i++) { const tb = 2 * v / g; if (tt < tb) return { y: floorY - (v * tt - .5 * g * tt * tt), rot: rot + (o.spin ?? 6) * .3 * tt, landed: true }; tt -= tb; v *= e; }
  return { y: floorY, rot, landed: true };
}
// time remap for speed ramps: returns warped local time (slow between a..b by factor f)
function ramp(lt, a, b, f = .3) { if (lt <= a) return lt; if (lt <= b) return a + (lt - a) * f; return a + (b - a) * f + (lt - b); }
