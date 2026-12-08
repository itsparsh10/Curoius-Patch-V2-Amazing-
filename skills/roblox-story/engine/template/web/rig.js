// ---------- Roblox-style avatar: blocky parts, thick ink outline, cel shading, big cartoon face ----------
// drawAvatar(ctx, {x, y, s, look: CAST.kid, pose, face, ...})
//   x, y   = feet centre on screen (or in world space under the camera); s = full height in px
//   pose   = {aL, aR, lL, lR}  arm / leg swing in radians (0 = hanging, + = outward / forward)
//            or a preset name from POSES, or {..POSES.wave, aR: ...} to mix
//   face   = {eyes, mouth, brows, look:[x,y], blink, talk, tears, sweat, blush, anger}
//   extra  = bob (px), tilt (head tilt rad), lean (body rad), tag (name above head), hold (fn drawing a prop at the hands)
const SKIN = { light: '#f6d3b3', tan: '#e7b48c', brown: '#b9794f', dark: '#7a4a2e', noob: '#f5d33b' };
const CAST = {
  kid: { skin: SKIN.light, shirt: '#ee4a33', pants: '#ee4a33', shoes: '#ffffff', hair: 'kid', hairCol: '#8a5230', band: '#e8343a', logo: 'bolt' },
  mom: { skin: SKIN.light, shirt: '#a98ae0', shirt2: '#e9e0fb', pants: '#a98ae0', shoes: '#f6a6c8', hair: 'bun', hairCol: '#8a5230', curlers: '#f58bb7', pearls: true, lashes: true },
  dad: { skin: SKIN.tan, shirt: '#3f73d8', pants: '#d9c39a', shoes: '#ffffff', hair: 'dad', hairCol: '#5b3d2a', mustache: true, collar: true },
  friend: { skin: SKIN.brown, shirt: '#35c48a', pants: '#26314f', shoes: '#ffffff', hair: 'beanie', hairCol: '#f2c230' },
  girl: { skin: SKIN.light, shirt: '#ff8fc7', pants: '#ffffff', shoes: '#ff7ab8', hair: 'pigtails', hairCol: '#ff9fcf', logo: 'heart', lashes: true },
  noob: { skin: SKIN.noob, shirt: '#2d8cf0', pants: '#4fb83f', shoes: '#4fb83f', hair: 'none', armSkin: true },
  cool: { skin: SKIN.dark, shirt: '#2a2a3a', pants: '#3a4a7a', shoes: '#f04a4a', hair: 'spiky', hairCol: '#1d1720', shades: true },
};
const POSES = {
  idle: { aL: .08, aR: .08, lL: 0, lR: 0 },
  wave: { aL: .1, aR: 2.6, lL: 0, lR: 0 },
  armsUp: { aL: 2.5, aR: 2.5, lL: .08, lR: .08 },
  cheer: { aL: 2.2, aR: 2.9, lL: .1, lR: .05 },
  hips: { aL: .55, aR: .55, lL: .06, lR: .06, elbow: true },
  point: { aL: .1, aR: 1.55, lL: 0, lR: 0 },        // right arm straight out to the side
  pointFwd: { aL: .1, aR: -1.2, lL: 0, lR: 0 },     // right arm across the chest, toward camera
  crossed: { aL: -1.25, aR: -1.25, lL: .05, lR: .05 },
  hold: { aL: -.75, aR: -.75, lL: 0, lR: 0 },       // both hands in front of the belly
  shrug: { aL: 1.0, aR: 1.0, lL: 0, lR: 0 },
  panic: { aL: 2.9, aR: 2.4, lL: .3, lR: -.25 },
  sit: { aL: .15, aR: .15, lL: -1.45, lR: -1.45, sit: true },
};
function poseOf(p) { return typeof p === 'string' ? POSES[p] : Object.assign({}, POSES.idle, p || {}); }
function lerpPose(a, b, k) { a = poseOf(a); b = poseOf(b); const o = {}; for (const key of ['aL', 'aR', 'lL', 'lR']) o[key] = lerp(a[key] || 0, b[key] || 0, k); o.sit = k < .5 ? a.sit : b.sit; return o; }
// walk / run cycle
function walkPose(t, sp = 9, amp = .5) { const s = Math.sin(t * sp); return { aL: -s * amp * .9 + .05, aR: s * amp * .9 + .05, lL: s * amp, lR: -s * amp }; }
// natural blink: closed for 3 frames every ~3.3 s, offset per character
const autoBlink = (t, seed = 0) => { const p = (t + seed * 1.37) % 3.3; return p > 3.18 ? 1 : 0; };

function drawLimb(ctx, px, py, w, h, ang, col, tipCol, tipFrac, lw, side, pivotIn = 0) {
  // pivotIn: the joint sits this far inside the limb's top, so a raised arm keeps touching the shoulder
  ctx.save(); ctx.translate(px, py + pivotIn); ctx.rotate(ang); ctx.translate(0, -pivotIn);
  const x = -w / 2;
  rrect(ctx, x, 0, w, h, w * .2); fillStroke(ctx, col, lw);
  if (tipCol) { ctx.save(); rrect(ctx, x, 0, w, h, w * .2); ctx.clip(); ctx.fillStyle = tipCol; ctx.fillRect(x - 2, h * (1 - tipFrac), w + 4, h); ctx.restore();
    line(ctx, x + lw * .3, h * (1 - tipFrac), x + w - lw * .3, h * (1 - tipFrac), lw * .55); rrect(ctx, x, 0, w, h, w * .2); fillStroke(ctx, null, lw); }
  // cel shade + gloss
  ctx.save(); rrect(ctx, x, 0, w, h, w * .2); ctx.clip();
  ctx.fillStyle = 'rgba(40,10,60,.13)'; ctx.fillRect(side > 0 ? x + w * .62 : x, 0, w * .38, h);
  ctx.fillStyle = 'rgba(255,255,255,.3)'; rrect(ctx, x + w * .16, h * .05, w * .16, h * .32, 99); ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawAvatar(ctx, o) {
  const L = o.look || CAST.kid, s = o.s || 600, u = s;           // 1 unit = full height
  const P = poseOf(o.pose), F = o.face || {};
  const lw = Math.max(3, s * .011);
  ctx.save();
  ctx.translate(o.x || 540, (o.y || 1500) + (o.bob || 0));
  if (o.flip) ctx.scale(-1, 1);
  if (o.lean) ctx.rotate(o.lean);
  const sitDrop = P.sit ? u * .2 : 0;
  // ground shadow
  if (o.shadow !== false) { ellipse(ctx, 0, 0, u * .32, u * .045); ctx.fillStyle = 'rgba(30,10,50,.18)'; ctx.fill(); }
  ctx.translate(0, sitDrop);
  const legW = u * .19, legH = u * .34, hipY = -u * .36;
  const tW = u * .42, tH = u * .33, tY = -u * .69;
  const armW = u * .175, armH = u * .33, shY = tY + u * .015;
  // legs (pants with a shoe tip)
  drawLimb(ctx, -u * .1, hipY, legW, legH, -(P.lL || 0), L.pants, L.shoes, .16, lw, -1);
  drawLimb(ctx, u * .1, hipY, legW, legH, (P.lR || 0) * (P.sit ? -1 : 1), L.pants, L.shoes, .16, lw, 1);
  // torso
  block(ctx, -tW / 2, tY, tW, tH, L.shirt, { r: u * .03, depth: u * .02, lw });
  if (L.shirt2) { ctx.save(); rrect(ctx, -tW / 2, tY, tW, tH, u * .03); ctx.clip(); ctx.fillStyle = L.shirt2; ctx.fillRect(-tW * .17, tY, tW * .34, tH); line(ctx, -tW * .17, tY, -tW * .17, tY + tH, lw * .6); line(ctx, tW * .17, tY, tW * .17, tY + tH, lw * .6); ctx.restore(); rrect(ctx, -tW / 2, tY, tW, tH, u * .03); fillStroke(ctx, null, lw); }
  if (L.collar) { path(ctx, [[-u * .07, tY], [0, tY + u * .06], [u * .07, tY]]); fillStroke(ctx, '#ffffff', lw * .7); circle(ctx, 0, tY + u * .1, u * .008); ctx.fillStyle = INK; ctx.fill(); circle(ctx, 0, tY + u * .14, u * .008); ctx.fill(); }
  if (L.pearls) for (let i = 0; i < 9; i++) { const a = Math.PI * (.15 + .7 * i / 8); circle(ctx, Math.cos(a) * u * .09, tY + u * .005 + Math.sin(a) * u * .055, u * .011); fillStroke(ctx, '#fffaf0', lw * .35); }
  if (L.logo === 'bolt') { const cx = u * .0, cy = tY + tH * .52; circle(ctx, cx, cy, u * .075); fillStroke(ctx, '#ffd23a', lw * .8);
    path(ctx, [[cx + u * .012, cy - u * .055], [cx - u * .03, cy + u * .008], [cx - u * .002, cy + u * .008], [cx - u * .014, cy + u * .055], [cx + u * .032, cy - u * .01], [cx + u * .004, cy - u * .01]]); fillStroke(ctx, '#ee4a33', lw * .5); }
  if (L.logo === 'heart') { heart(ctx, 0, tY + tH * .5, u * .065, '#ffffff'); }
  // arms
  const tipA = L.armSkin ? 1 : .34;
  drawLimb(ctx, -tW / 2 - armW / 2 + u * .015, shY, armW, armH, P.aL || 0, L.armSkin ? L.skin : L.shirt, L.armSkin ? null : L.skin, tipA, lw, -1, armW * .5);
  drawLimb(ctx, tW / 2 + armW / 2 - u * .015, shY, armW, armH, -(P.aR || 0), L.armSkin ? L.skin : L.shirt, L.armSkin ? null : L.skin, tipA, lw, 1, armW * .5);
  if (o.hold) { ctx.save(); ctx.translate(0, tY + tH * .75); o.hold(ctx, u); ctx.restore(); }
  // head
  ctx.save(); ctx.translate(0, tY); ctx.rotate(o.tilt || 0);
  drawHead(ctx, u, L, F, lw, o);
  ctx.restore();
  if (o.tag) { const ty = tY - u * (L.hair === 'bun' ? .52 : .45); nameTag(ctx, o.flip ? -0 : 0, ty, o.tag, u * .065); }
  ctx.restore();
}

function drawHead(ctx, u, L, F, lw, o) {
  const hw = u * .41, hh = u * .345, hx = -hw / 2, hy = -hh - u * .005;
  // hair behind (bun, pigtails, long sides)
  if (L.hair === 'bun') { circle(ctx, 0, hy - u * .02, u * .07); fillStroke(ctx, L.hairCol, lw); circle(ctx, -u * .02, hy - u * .04, u * .025); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill(); }
  if (L.hair === 'pigtails') for (const sx of [-1, 1]) { ellipse(ctx, sx * hw * .62, hy + hh * .4, u * .06, u * .09, sx * .3); fillStroke(ctx, L.hairCol, lw); }
  if (L.hair === 'bun') for (const sx of [-1, 1]) { rrect(ctx, sx > 0 ? hw / 2 - u * .03 : -hw / 2 - u * .04, hy + hh * .2, u * .07, hh * .7, u * .03); fillStroke(ctx, L.hairCol, lw); }
  block(ctx, hx, hy, hw, hh, L.skin, { r: u * .06, depth: u * .025, lw, gloss: false });
  // cheeks shading
  ctx.save(); rrect(ctx, hx, hy, hw, hh, u * .06); ctx.clip(); ctx.fillStyle = 'rgba(120,40,60,.08)'; ctx.fillRect(hx + hw * .82, hy, hw * .2, hh); ctx.restore();
  drawFace(ctx, u, hw, hh, hx, hy, L, F, lw, o);
  drawHair(ctx, u, hw, hh, hx, hy, L, lw);
}

function drawHair(ctx, u, hw, hh, hx, hy, L, lw) {
  const c = L.hairCol, dk = shade(c || '#000', -.25);
  if (L.hair === 'kid') { // floppy mop with a fringe, sits like a helmet
    ctx.beginPath(); ctx.moveTo(hx - u * .03, hy + hh * .55);
    ctx.quadraticCurveTo(hx - u * .045, hy - u * .06, 0, hy - u * .065); ctx.quadraticCurveTo(hx + hw + u * .06, hy - u * .06, hx + hw + u * .04, hy + hh * .55);
    ctx.lineTo(hx + hw + u * .005, hy + hh * .5);
    // fringe zigzag
    const n = 6; for (let i = n; i >= 0; i--) { const fx = hx + hw * i / n; ctx.lineTo(fx + hw / n * .5, hy + hh * (i % 2 ? .34 : .26)); ctx.lineTo(fx, hy + hh * .2); }
    ctx.lineTo(hx - u * .005, hy + hh * .5); ctx.closePath(); fillStroke(ctx, c, lw);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = lw * .9; ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(hx + hw * .18, hy - u * .02 + k * u * .025); ctx.bezierCurveTo(hx + hw * .4, hy - u * .04 + k * u * .025, hx + hw * .55, hy + k * u * .025, hx + hw * .8, hy - u * .03 + k * u * .025); ctx.stroke(); }
    ctx.restore();
  } else if (L.hair === 'bun') {
    ctx.beginPath(); ctx.moveTo(hx - u * .02, hy + hh * .45); ctx.quadraticCurveTo(hx - u * .02, hy - u * .045, 0, hy - u * .05); ctx.quadraticCurveTo(hx + hw + u * .03, hy - u * .045, hx + hw + u * .02, hy + hh * .45);
    ctx.quadraticCurveTo(hx + hw * .7, hy + hh * .05, 0, hy + hh * .12); ctx.quadraticCurveTo(hx + hw * .3, hy + hh * .05, hx - u * .02, hy + hh * .45); ctx.closePath(); fillStroke(ctx, c, lw);
    if (L.curlers) for (let i = 0; i < 3; i++) { rrect(ctx, hx + hw * (.18 + i * .25), hy - u * .045, u * .06, u * .035, u * .015); fillStroke(ctx, L.curlers, lw * .7); }
  } else if (L.hair === 'dad') {
    rrect(ctx, hx - u * .015, hy - u * .04, hw + u * .03, hh * .32, u * .05); fillStroke(ctx, c, lw);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = lw; line(ctx, hx + hw * .3, hy - u * .015, hx + hw * .7, hy - u * .02, lw, 'rgba(255,255,255,.25)'); ctx.restore();
    line(ctx, hx + hw * .45, hy - u * .03, hx + hw * .38, hy + hh * .2, lw * .7);
  } else if (L.hair === 'spiky') {
    const pts = [[hx - u * .02, hy + hh * .3]]; for (let i = 0; i <= 6; i++) pts.push([hx + hw * i / 6, hy - (i % 2 ? u * .02 : u * .09)]); pts.push([hx + hw + u * .02, hy + hh * .3], [hx + hw, hy + hh * .18], [hx, hy + hh * .18]);
    path(ctx, pts); fillStroke(ctx, c, lw);
  } else if (L.hair === 'beanie') {
    ctx.beginPath(); ctx.moveTo(hx - u * .02, hy + hh * .28); ctx.quadraticCurveTo(0, hy - u * .12, hx + hw + u * .02, hy + hh * .28); ctx.closePath(); fillStroke(ctx, c, lw);
    rrect(ctx, hx - u * .025, hy + hh * .14, hw + u * .05, hh * .17, u * .03); fillStroke(ctx, shade(c, -.12), lw);
  } else if (L.hair === 'pigtails') {
    ctx.beginPath(); ctx.moveTo(hx - u * .02, hy + hh * .4); ctx.quadraticCurveTo(hx - u * .02, hy - u * .05, 0, hy - u * .05); ctx.quadraticCurveTo(hx + hw + u * .02, hy - u * .05, hx + hw + u * .02, hy + hh * .4);
    ctx.quadraticCurveTo(0, hy + hh * .05, hx - u * .02, hy + hh * .4); ctx.closePath(); fillStroke(ctx, c, lw);
  }
  if (L.band) { ctx.save(); rrect(ctx, hx - u * .03, hy + hh * .02, hw + u * .06, hh * .12, u * .02); fillStroke(ctx, '#ffffff', lw * .8); ctx.clip(); ctx.fillStyle = L.band; ctx.fillRect(hx - u * .04, hy + hh * .045, hw + u * .1, hh * .035); ctx.restore(); }
}

// ---------- faces ----------
function drawFace(ctx, u, hw, hh, hx, hy, L, F, lw, o) {
  const cx = hx + hw * .5, ey = hy + hh * (L.hair === 'kid' || L.band ? .52 : .48), ex = hw * .21, er = u * .05;
  const look = F.look || [0, 0], blink = F.blink ?? autoBlink(o.t || 0, o.seed || 0);
  const eyes = blink && !['happy', 'closed', 'star', 'dizzy'].includes(F.eyes) ? 'closed' : (F.eyes || 'normal');
  // brows
  const brow = F.brows || (eyes === 'angry' ? 'angry' : 'none');
  if (brow !== 'none') for (const sx of [-1, 1]) {
    const bx = cx + sx * ex, by = ey - er * 1.75; let a = 0, dy = 0;
    if (brow === 'angry') a = sx * .45; if (brow === 'sad') a = -sx * .4; if (brow === 'up') dy = -er * .4; if (brow === 'one' && sx > 0) { dy = -er * .5; a = -.15; }
    ctx.save(); ctx.translate(bx, by + dy); ctx.rotate(a); rrect(ctx, -er * 1.05, -er * .2, er * 2.1, er * .42, 99); ctx.fillStyle = L.mustache ? '#4a3020' : INK; ctx.fill(); ctx.restore();
  }
  // eyes
  for (const sx of [-1, 1]) {
    const x = cx + sx * ex, y = ey;
    if (eyes === 'normal' || eyes === 'wide' || eyes === 'angry' || eyes === 'side' || eyes === 'sad') {
      const r = eyes === 'wide' ? er * 1.45 : er;
      if (eyes === 'wide') { circle(ctx, x, y, r); fillStroke(ctx, '#fff', lw * .8); circle(ctx, x + look[0] * r * .35, y + look[1] * r * .35, r * .45); ctx.fillStyle = INK; ctx.fill(); }
      else { ellipse(ctx, x + look[0] * er * .3, y + look[1] * er * .3, r * .9, r * 1.12); ctx.fillStyle = INK; ctx.fill(); }
      circle(ctx, x + look[0] * er * .3 - r * .3, y - r * .38, r * .32); ctx.fillStyle = '#fff'; ctx.fill();
      circle(ctx, x + look[0] * er * .3 + r * .32, y + r * .3, r * .14); ctx.fillStyle = '#7fd3ff'; ctx.fill();
      if (eyes === 'angry') { ctx.save(); ctx.fillStyle = L.skin; ctx.translate(x, y - r * .9); ctx.rotate(sx * .45); ctx.fillRect(-r * 1.4, -r * 1.2, r * 2.8, r * 1.2); ctx.restore(); }
      if (eyes === 'sad') { ctx.save(); ctx.fillStyle = L.skin; ctx.translate(x, y - r * .95); ctx.rotate(-sx * .4); ctx.fillRect(-r * 1.4, -r * 1.2, r * 2.8, r * 1.1); ctx.restore(); }
      if (L.lashes) { line(ctx, x + sx * r * .7, y - r * .7, x + sx * r * 1.25, y - r * 1.05, lw * .6); }
    } else if (eyes === 'happy') { ctx.beginPath(); ctx.arc(x, y + er * .35, er * .85, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = lw * 1.3; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (eyes === 'closed') { line(ctx, x - er * .8, y + er * .2, x + er * .8, y + er * .2, lw * 1.1); }
    else if (eyes === 'squint') { line(ctx, x - er * .9, y, x + er * .9, y - sx * 0, lw * 1.3); line(ctx, x - er * .9, y - er * .5 * 1, x + er * .9, y - er * .1, lw * .9); }
    else if (eyes === 'star') { star5(ctx, x, y, er * 1.5, (o.t || 0) * 1.5, '#ffd23a', lw * .6); }
    else if (eyes === 'dizzy') { ctx.save(); ctx.translate(x, y); ctx.rotate((o.t || 0) * 6); ctx.beginPath(); for (let a = 0; a < 12; a += .3) ctx.lineTo(Math.cos(a) * a * er * .1, Math.sin(a) * a * er * .1); ctx.lineWidth = lw * .7; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
    else if (eyes === 'robux') { robuxCoin(ctx, x, y, er * 1.3, 0); }
  }
  if (L.shades) { rrect(ctx, cx - ex - er * 1.6, ey - er * 1.1, ex * 2 + er * 3.2, er * 2, er * .6); fillStroke(ctx, '#1b1b28', lw); }
  // blush
  if (F.blush || L.lashes) for (const sx of [-1, 1]) { ellipse(ctx, cx + sx * ex * 1.45, ey + er * 1.6, er * .8, er * .4); ctx.fillStyle = `rgba(255,110,140,${F.blush ? .55 : .25})`; ctx.fill(); }
  // mouth
  const my = ey + er * 2.6, talk = clamp(F.talk || 0);
  let m = F.mouth || 'smile';
  if (talk > .15 && ['smile', 'smug', 'flat', 'frown', 'wavy'].includes(m)) m = m === 'frown' ? 'openSad' : 'open';
  if (L.mustache) { ctx.save(); ctx.translate(cx, my - er * .9); ellipse(ctx, -er * .8, 0, er * 1.0, er * .38, .18); fillStroke(ctx, '#4a3020', lw * .5); ellipse(ctx, er * .8, 0, er * 1.0, er * .38, -.18); fillStroke(ctx, '#4a3020', lw * .5); ctx.restore(); }
  const mw = er * 1.6;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (m === 'smile') { ctx.beginPath(); ctx.arc(cx, my - er * .9, mw, Math.PI * .2, Math.PI * .8); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (m === 'smug') { ctx.beginPath(); ctx.moveTo(cx - mw * .8, my - er * .1); ctx.quadraticCurveTo(cx + mw * .2, my + er * .4, cx + mw, my - er * .6); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (m === 'flat') { line(ctx, cx - mw * .6, my, cx + mw * .6, my, lw * 1.1); }
  else if (m === 'frown') { ctx.beginPath(); ctx.arc(cx, my + er * 1.1, mw * .8, Math.PI * 1.2, Math.PI * 1.8); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (m === 'wavy') { ctx.beginPath(); for (let i = 0; i <= 16; i++) { const k = i / 16; ctx.lineTo(cx - mw + k * mw * 2, my + Math.sin(k * TAU * 2) * er * .25); } ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (m === 'zip') { line(ctx, cx - mw, my, cx + mw, my, lw * 1.1); for (let i = -3; i <= 3; i++) line(ctx, cx + i * mw * .28, my - er * .25, cx + i * mw * .28, my + er * .25, lw * .6); }
  else if (m === 'o' || m === 'scream') { const r = m === 'o' ? er * .55 + talk * er * .3 : er * .95 + talk * er * .25; ellipse(ctx, cx, my, r * .85, r * 1.15); fillStroke(ctx, '#3a1420', lw); ellipse(ctx, cx, my + r * .55, r * .5, r * .35); ctx.fillStyle = '#ff6b8a'; ctx.fill(); }
  else { // open / grin / laugh / openSad / tongue
    const open = m === 'grin' || m === 'laugh' ? 1 : m === 'tongue' ? .7 : .35 + talk * .65;
    const w2 = mw * (m === 'laugh' ? 1.25 : 1.05), dep = er * (.6 + open * 1.4);
    ctx.save(); ctx.translate(cx, my - er * .55);
    ctx.beginPath();
    if (m === 'openSad') { ctx.moveTo(-w2 * .8, dep); ctx.quadraticCurveTo(0, -dep * .3, w2 * .8, dep); ctx.quadraticCurveTo(0, dep * 1.15, -w2 * .8, dep); }
    else { ctx.moveTo(-w2, 0); ctx.quadraticCurveTo(0, er * .25, w2, 0); ctx.quadraticCurveTo(w2 * .9, dep * 1.3, 0, dep * 1.3); ctx.quadraticCurveTo(-w2 * .9, dep * 1.3, -w2, 0); }
    ctx.closePath(); fillStroke(ctx, '#3a1420', lw);
    ctx.save(); ctx.clip();
    if (m !== 'openSad') { ctx.fillStyle = '#fff'; ctx.fillRect(-w2, -er * .2, w2 * 2, er * .45); }
    ellipse(ctx, m === 'tongue' ? w2 * .3 : 0, dep * 1.25, w2 * .55, dep * .5); ctx.fillStyle = '#ff6b8a'; ctx.fill();
    ctx.restore(); ctx.restore();
  }
  // tears / sweat / anger mark
  if (F.tears) for (const sx of [-1, 1]) { const tl = F.tears; ctx.save(); ctx.globalAlpha = .9; rrect(ctx, cx + sx * ex - er * .35, ey + er * .5, er * .7, er * 4 * tl, er * .35); ctx.fillStyle = '#6fc8ff'; ctx.fill(); ctx.restore(); }
  if (F.sweat) sweatDrop(ctx, hx + hw * .92, hy + hh * .3 + ((o.t || 0) * 30 % 20), u * .03);
  if (F.anger) angerMark(ctx, hx + hw * .9, hy + hh * .12, u * .045 * (1 + Math.sin((o.t || 0) * 18) * .1));
}

// ---------- small shared art ----------
function star5(ctx, x, y, r, rot = 0, fill = '#ffe14d', lw) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? r * .47 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  path(ctx, pts); fillStroke(ctx, fill, lw ?? r * .16);
}
function heart(ctx, x, y, r, fill = '#ff4f7e', lw) {
  ctx.beginPath(); ctx.moveTo(x, y + r * .9);
  ctx.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .7, y - r * 1.2, x, y - r * .45);
  ctx.bezierCurveTo(x + r * .7, y - r * 1.2, x + r * 1.6, y - r * .1, x, y + r * .9); ctx.closePath();
  fillStroke(ctx, fill, lw ?? r * .16);
}
function sweatDrop(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * .75, y + s * .1, x, y + s * .6); ctx.quadraticCurveTo(x - s * .75, y + s * .1, x, y - s);
  fillStroke(ctx, '#8fd8ff', s * .16); circle(ctx, x - s * .15, y + s * .1, s * .15); ctx.fillStyle = '#fff'; ctx.fill();
}
function angerMark(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#e8203a'; ctx.lineWidth = s * .28; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(s * .25, -s * .9); ctx.quadraticCurveTo(s * .25, -s * .25, s * .9, -s * .25); ctx.stroke(); }
  ctx.restore();
}
function robuxCoin(ctx, x, y, r, spin = 0) {
  // hexagon coin, the Robux-style currency mark (drawn in code, generic hexagon)
  const sx = Math.max(.12, Math.abs(Math.cos(spin)));
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
  const hex = k => { const pts = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; pts.push([Math.cos(a) * r * k, Math.sin(a) * r * k]); } return pts; };
  path(ctx, hex(1)); fillStroke(ctx, '#f6b81a', r * .12, '#7a4a05');
  path(ctx, hex(.72)); fillStroke(ctx, '#ffd84a', r * .08, '#c98a10');
  ctx.save(); path(ctx, hex(.36)); ctx.lineWidth = r * .12; ctx.strokeStyle = '#c98a10'; ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ellipse(ctx, -r * .35, -r * .45, r * .22, r * .1, -.6); ctx.fill();
  ctx.restore();
}
function nameTag(ctx, x, y, str, size) {
  ctx.save(); ctx.font = `800 ${size}px "${FONT}"`; const w = ctx.measureText(str).width + size * .8;
  rrect(ctx, x - w / 2, y - size * .62, w, size * 1.24, size * .3); ctx.fillStyle = 'rgba(20,20,35,.35)'; ctx.fill();
  text(ctx, str, x, y + size * .04, size, '#fff', INK, size * .18);
  ctx.restore();
}
