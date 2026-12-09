// ======================================================================
//  CURIOUS PATCH RIG  —  the house cast, drawn in code (Canvas 2D)
//  API is the same as the old roblox-story rig, so any shots.js keeps working:
//    drawAvatar(ctx, {x, y, s, look: CAST.pip, pose, face, t, tag, tilt, lean, bob, flip, hold, seed})
//    drawDog(ctx, {x, y, s, look: CAST.button, pose: 'sit'|'stand'|'run'|'beg', face, t})
//  What is new vs the old rig (see bible/02_CAST.md):
//    - navy ink, cel "bevel" shading (rim light top-left, shade bottom-right) on every block
//    - clothing types: hoodie, sweater, flannel, overalls, cardigan, tee  (+ emblem, pocket, strings)
//    - pants details: knee patch, mismatched socks, sneakers with sole stripe
//    - hair: pip (cowlick swoop), puffs, sidepony, dadpart, curls, nanabun, hood  (+ the old ones for crowds)
//    - accessories: round glasses, star clip, scrunchie, hoop earrings, headphones, watch, freckles, beard
//    - eyes: glossy iris eyes with two highlights + lids, brows always on (they carry the acting)
// ======================================================================
const SKIN = { pip: '#F3C9A3', mom: '#EDBE97', dad: '#C98D62', leo: '#8A5733', nana: '#F1CFB2', light: '#f6d3b3', tan: '#e7b48c', brown: '#b9794f', dark: '#7a4a2e', noob: '#f5d33b', grey: '#9CA3AF' };
const CAST = {
  // ---- the family (locked; see bible/02_CAST.md before changing anything) ----
  pip:  { name: 'Pip',  tag: 'PatchPlays', skin: SKIN.pip, top: 'hoodie', shirt: '#2563EB', sleeve: '#2563EB', hood: '#1D4ED8', strings: '#FFFFFF', emblem: 'patchStar',
          pants: '#334155', kneePatch: '#FACC15', sockL: '#34D399', sockR: '#FB7185', shoes: '#FFFFFF', shoeAccent: '#2563EB',
          hair: 'pip', hairCol: '#3B2416', iris: '#C27A2C', freckles: true, eyeScale: 1.08 },
  mina: { name: 'Mina', tag: 'MinaStar', skin: SKIN.pip, top: 'overalls', shirt: '#FEF3C7', stripe: '#FACC15', sleeve: '#FEF3C7', bib: '#10B981',
          pants: '#10B981', sockL: '#FFFFFF', sockR: '#FFFFFF', shoes: '#FB7185', shoeAccent: '#FFFFFF',
          hair: 'puffs', hairCol: '#2B1A12', clip: '#FACC15', iris: '#B86B2A', freckles: true, lashes: true, eyeScale: 1.14, small: true },
  mom:  { name: 'Mom',  tag: 'MomBoss', skin: SKIN.mom, top: 'sweater', shirt: '#F97316', sleeve: '#F97316', collar: '#FFFFFF',
          pants: '#3F5A8A', shoes: '#FFF8EC', shoeAccent: '#F97316',
          hair: 'sidepony', hairCol: '#6B3419', scrunchie: '#14B8A6', glasses: '#D4A017', hoops: '#E8B923', iris: '#7A5A2A', lashes: true },
  dad:  { name: 'Dad',  tag: 'PixelDad', skin: SKIN.dad, top: 'flannel', shirt: '#15803D', check: '#0B4F27', sleeve: '#15803D', undershirt: '#FFF8EC',
          pants: '#A8956B', shoes: '#5B3A26', shoeAccent: '#FFF8EC',
          hair: 'dadpart', hairCol: '#2B1D14', temples: '#8C8C93', beard: true, watch: '#E2E8F0', iris: '#5A3A1E' },
  leo:  { name: 'Leo',  tag: 'LeoBlox', skin: SKIN.leo, top: 'hoodie', shirt: '#7C3AED', sleeve: '#374151', hood: '#5B21B6', strings: '#A3E635', emblem: 'bolt8',
          pants: '#374151', shoes: '#A3E635', shoeAccent: '#141224', sockL: '#FFFFFF', sockR: '#FFFFFF',
          hair: 'curls', hairCol: '#140E0B', headphones: '#141224', phonesAccent: '#A3E635', iris: '#3A2414' },
  nana: { name: 'Nana', tag: 'NanaKnits', skin: SKIN.nana, top: 'cardigan', shirt: '#0F766E', sleeve: '#0F766E', inner: '#FFF8EC', buttons: '#EAB308',
          pants: '#6B7280', shoes: '#7C2D12', shoeAccent: '#FFF8EC',
          hair: 'nanabun', hairCol: '#D6D3D1', needles: '#E11D48', glasses: '#9CA3AF', chain: true, iris: '#4A6A8A', lashes: true },
  hollow: { name: '???', tag: 'h0llow', skin: '#4B5563', top: 'hoodie', shirt: '#4B5563', sleeve: '#4B5563', hood: '#374151', strings: '#9CA3AF',
          pants: '#1F2937', shoes: '#111827', shoeAccent: '#6B7280', hair: 'hood', hairCol: '#374151', faceless: true },
  // ---- the dog ----
  button: { name: 'Button', body: '#F3E1C2', patch: '#C47F3A', collar: '#2563EB', tagCol: '#FACC15', nose: '#141224' },
  // ---- generic players for crowds (brand palette, never competitor outfits) ----
  noob:  { skin: SKIN.noob, top: 'tee', shirt: '#2d8cf0', pants: '#4fb83f', shoes: '#4fb83f', hair: 'none', armSkin: true },
  p1: { skin: SKIN.light, top: 'tee', shirt: '#E11D48', pants: '#1F2937', shoes: '#FFFFFF', hair: 'spiky', hairCol: '#F59E0B', iris: '#4a3020' },
  p2: { skin: SKIN.brown, top: 'hoodie', shirt: '#0EA5E9', sleeve: '#0EA5E9', hood: '#0284C7', strings: '#fff', pants: '#334155', shoes: '#F97316', hair: 'beanie', hairCol: '#F97316', iris: '#3a2414' },
  p3: { skin: SKIN.tan, top: 'tee', shirt: '#A3E635', pants: '#7C3AED', shoes: '#FFFFFF', hair: 'pigtails', hairCol: '#7C2D12', lashes: true, iris: '#5a3a1e' },
  p4: { skin: SKIN.dark, top: 'tee', shirt: '#F59E0B', pants: '#0F172A', shoes: '#E11D48', hair: 'spiky', hairCol: '#0F172A', shades: true },
};
const POSES = {
  idle: { aL: .08, aR: .08, lL: 0, lR: 0 },
  wave: { aL: .1, aR: 2.6, lL: 0, lR: 0 },
  armsUp: { aL: 2.5, aR: 2.5, lL: .08, lR: .08 },
  cheer: { aL: 2.2, aR: 2.9, lL: .1, lR: .05 },
  hips: { aL: .55, aR: .55, lL: .06, lR: .06 },
  point: { aL: .1, aR: 1.55, lL: 0, lR: 0 },
  pointFwd: { aL: .1, aR: -1.2, lL: 0, lR: 0 },
  crossed: { aL: -1.25, aR: -1.25, lL: .05, lR: .05 },
  hold: { aL: -.75, aR: -.75, lL: 0, lR: 0 },
  phone: { aL: -1.0, aR: -1.0, lL: 0, lR: 0 },
  hug: { aL: -1.45, aR: -1.45, lL: 0, lR: 0 },
  shrug: { aL: 1.0, aR: 1.0, lL: 0, lR: 0 },
  panic: { aL: 2.9, aR: 2.4, lL: .3, lR: -.25 },
  think: { aL: -1.1, aR: -2.55, lL: 0, lR: 0 },
  shy: { aL: -.55, aR: -.55, lL: .12, lR: -.12 },
  sit: { aL: .15, aR: .15, lL: -1.45, lR: -1.45, sit: true },
};
function poseOf(p) { return typeof p === 'string' ? POSES[p] : Object.assign({}, POSES.idle, p || {}); }
function lerpPose(a, b, k) { a = poseOf(a); b = poseOf(b); const o = {}; for (const key of ['aL', 'aR', 'lL', 'lR']) o[key] = lerp(a[key] || 0, b[key] || 0, k); o.sit = k < .5 ? a.sit : b.sit; return o; }
function walkPose(t, sp = 9, amp = .5) { const s = Math.sin(t * sp); return { aL: -s * amp * .9 + .05, aR: s * amp * .9 + .05, lL: s * amp, lR: -s * amp }; }
const autoBlink = (t, seed = 0) => { const p = (t + seed * 1.37) % 3.3; return p > 3.18 ? 1 : 0; };

// ---------- cel block: extruded side, top-light gradient, rim light top-left, shade bottom-right, ink outline ----------
function cel(ctx, x, y, w, h, col, o = {}) {
  const r = o.r ?? Math.min(w, h) * .16, d = o.depth ?? 0, lw = o.lw ?? 4;
  if (d > 0) { rrect(ctx, x + d, y - d * .55, w, h, r); fillStroke(ctx, shade(col, -.3), lw); }
  rrect(ctx, x, y, w, h, r);
  const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, shade(col, .1)); g.addColorStop(1, shade(col, -.08));
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); rrect(ctx, x, y, w, h, r); ctx.clip();
  if (o.pattern) o.pattern(ctx, x, y, w, h);
  const k = Math.min(w, h) * (o.shadeK ?? .14);
  // shade (bottom-right crescent)
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.roundRect(x - k, y - k * .7, w, h, r); ctx.fillStyle = o.shadeCol || 'rgba(20,18,60,.18)'; ctx.fill('evenodd');
  // rim light (top-left crescent)
  const kr = Math.max(2, lw * .9);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.roundRect(x + kr, y + kr, w, h, r); ctx.fillStyle = o.rimCol || 'rgba(255,255,255,.38)'; ctx.fill('evenodd');
  ctx.restore();
  rrect(ctx, x, y, w, h, r); fillStroke(ctx, null, lw);
}
// patterns (clipped to the front face)
const PATTERN = {
  flannel: (col, chk) => (ctx, x, y, w, h) => {
    ctx.fillStyle = chk; ctx.globalAlpha = .55; const s = w / 5;
    for (let i = -1; i < 7; i++) ctx.fillRect(x + i * s + s * .2, y, s * .34, h);
    ctx.globalAlpha = .35; for (let j = -1; j < 8; j++) ctx.fillRect(x, y + j * s + s * .2, w, s * .34);
    ctx.globalAlpha = .35; ctx.fillStyle = '#fff'; for (let i = -1; i < 7; i++) ctx.fillRect(x + i * s + s * .78, y, s * .05, h);
    ctx.globalAlpha = 1;
  },
  stripes: (a, b) => (ctx, x, y, w, h) => { const s = h / 7; for (let j = 0; j < 8; j++) { ctx.fillStyle = j % 2 ? b : a; ctx.fillRect(x, y + j * s, w, s); } },
  knit: col => (ctx, x, y, w, h) => {
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, w * .012); ctx.globalAlpha = .55; const s = w / 9;
    for (let j = 0; j < h / s + 1; j++) for (let i = 0; i < 10; i++) { const cx = x + i * s + s / 2, cy = y + j * s * .8; ctx.beginPath(); ctx.moveTo(cx - s * .3, cy); ctx.lineTo(cx, cy + s * .3); ctx.lineTo(cx + s * .3, cy); ctx.stroke(); }
    ctx.globalAlpha = 1;
  },
  rib: col => (ctx, x, y, w, h) => { ctx.fillStyle = col; const s = w / 14; for (let i = 0; i < 15; i++) ctx.fillRect(x + i * s, y, s * .35, h); },
};

// ---------- limbs: sleeve / pant + hand / sock + shoe, rotate around the joint ----------
// o: {col, tip, tipFrac, sock, cuff, detail(ctx,x,w,h)}
function limb(ctx, px, py, w, h, ang, o, lw, side, pivotIn = 0) {
  ctx.save(); ctx.translate(px, py + pivotIn); ctx.rotate(ang); ctx.translate(0, -pivotIn);
  const x = -w / 2, r = w * .22;
  cel(ctx, x, 0, w, h, o.col, { r, lw, shadeK: .22, pattern: o.pattern });
  if (o.detail) { ctx.save(); rrect(ctx, x, 0, w, h, r); ctx.clip(); o.detail(ctx, x, w, h); ctx.restore(); }
  if (o.tip) {
    const ty = h * (1 - o.tipFrac), sy = o.sock ? ty - h * .07 : ty;
    ctx.save(); rrect(ctx, x, 0, w, h, r); ctx.clip();
    if (o.sock) { ctx.fillStyle = o.sock; ctx.fillRect(x - 2, sy, w + 4, ty - sy + 1); }
    const g = ctx.createLinearGradient(0, ty, 0, h); g.addColorStop(0, shade(o.tip, .06)); g.addColorStop(1, shade(o.tip, -.1));
    ctx.fillStyle = g; ctx.fillRect(x - 2, ty, w + 4, h);
    if (o.sole) { ctx.fillStyle = o.sole; ctx.fillRect(x - 2, h - h * .045, w + 4, h); ctx.fillStyle = o.accent || 'rgba(0,0,0,.15)'; ctx.fillRect(x + w * .15, ty + (h - ty) * .32, w * .7, (h - ty) * .16); }
    ctx.fillStyle = 'rgba(20,18,60,.16)'; ctx.fillRect(side > 0 ? x + w * .7 : x, ty, w * .3, h);
    ctx.restore();
    line(ctx, x + lw * .3, ty, x + w - lw * .3, ty, lw * .55);
    if (o.sock) line(ctx, x + lw * .3, sy, x + w - lw * .3, sy, lw * .45);
    if (o.cuff) { ctx.save(); rrect(ctx, x - w * .04, ty - h * .07, w * 1.08, h * .075, w * .08); fillStroke(ctx, o.cuff, lw * .6); ctx.restore(); }
    if (o.watch) { rrect(ctx, x - w * .06, ty + h * .02, w * 1.12, h * .07, w * .1); fillStroke(ctx, '#3f3f46', lw * .55); rrect(ctx, x + w * .25, ty + h * .005, w * .5, h * .1, w * .1); fillStroke(ctx, o.watch, lw * .55); }
    rrect(ctx, x, 0, w, h, r); fillStroke(ctx, null, lw);
  }
  ctx.restore();
}
// a stitched patch (the brand mark): rounded square, dashed stitch, optional star
function patchMark(ctx, x, y, s, col = PAL.gold, rot = -.12, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rrect(ctx, -s / 2, -s / 2, s, s, s * .18); fillStroke(ctx, col, o.lw ?? Math.max(2, s * .07));
  ctx.save(); rrect(ctx, -s / 2, -s / 2, s, s, s * .18); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-s / 2, -s / 2, s, s * .3); ctx.restore();
  stitch(ctx, () => rrect(ctx, -s * .38, -s * .38, s * .76, s * .76, s * .12), o.stitchCol || 'rgba(20,18,36,.65)', Math.max(1.5, s * .045), [s * .1, s * .07]);
  if (o.star !== false) star5(ctx, 0, s * .02, s * .24, 0, o.starCol || PAL.cobalt, Math.max(1.5, s * .04));
  ctx.restore();
}

// ======================================================================
//  V2 ARTICULATED RIG
//  pose: {aL, aR (shoulder swing), eL, eR (elbow bend, + = forearm folds toward the body/up),
//         lL, lR (hip swing), hL, hR (hand: 'fist'|'open'|'point'|'grip'|'thumb'|'flat')}
//  body: yaw (-1..1 three-quarter turn), headYaw, tilt (head roll), nod (head pitch -1..1), lean, squash (1 = rest),
//        bob, hairLag, lookAt [x, y] in the same space as x, y, back (true = seen from behind), still (no idle motion)
//  props: holdL / holdR (ctx, u) draw in HAND space (origin = palm centre, +y = along the forearm), drawn in front of the hand;
//         a 'grip' hand redraws its thumb over the prop. out = {} receives world matrices: out.handL, out.handR, out.head
// ======================================================================
function drawAvatar(ctx, o) {
  const L = o.look || CAST.pip, s0 = o.s || 600, u = s0 * (L.small && !o.noScale ? .86 : 1);
  const P = poseOf(o.pose), F = Object.assign({}, o.face || {});
  const lw = Math.max(3, u * .0115), t = o.t || 0, seed = o.seed ?? (L.name ? L.name.length * 1.7 : 0);
  const yaw = clamp(o.yaw || 0, -1, 1), hyaw = clamp(o.headYaw ?? yaw, -1, 1), still = o.still;
  ctx.save();
  ctx.translate(o.x ?? 540, (o.y ?? 1500) + (o.bob || 0));
  if (o.flip) ctx.scale(-1, 1);
  if (o.shadow !== false) { const sh = clamp(1 + (o.bob || 0) / (u * .6), .3, 1); ellipse(ctx, 0, -(o.bob || 0), u * .34 * sh, u * .05 * sh); ctx.fillStyle = `rgba(20,18,50,${.2 * sh})`; ctx.fill(); }
  // squash & stretch around the feet (volume kept)
  const sq = o.squash ?? 1; if (sq !== 1) ctx.scale(1 / Math.sqrt(sq), sq);
  if (o.lean) ctx.rotate(o.lean);
  const sitDrop = P.sit ? u * .2 : 0; ctx.translate(0, sitDrop);
  const breathe = still || o.breathe === false ? 0 : Math.sin(t * 2.4 + seed) * u * .004;
  const legW = u * .19, legH = u * .34, hipY = -u * .36;
  const tW = u * .42, tH = u * .33, tY = -u * .69;
  const armW = u * .175, armH = u * .33, shY = tY + u * .015;
  const ay = Math.abs(yaw), bodyK = 1 - .3 * ay;                 // torso foreshortening when turned
  // eye target -> look vector (in the avatar's own space)
  if (o.lookAt && !F.look) { const hx0 = (o.x ?? 540), hy0 = (o.y ?? 1500) + tY * sq - u * .17;
    let dx = (o.lookAt[0] - hx0) * (o.flip ? -1 : 1), dy = o.lookAt[1] - hy0; const m = Math.max(1, Math.hypot(dx, dy) * .7 + u * .15); F.look = [clamp(dx / m * 1.6, -1, 1), clamp(dy / m * 1.6, -1, 1)]; }
  if (!F.look && !still) F.look = [vnoise(t * .7, seed) * .25, vnoise(t * .55, seed + 3) * .12];   // micro saccades
  // ---- legs ----
  const shoe = { tip: L.shoes, tipFrac: .17, sole: shade(L.shoes, -.18), accent: L.shoeAccent };
  const legOff = yaw * u * .035;
  if (!o.back) {
    limb(ctx, -u * .1 * bodyK + legOff, hipY, legW, legH, -(P.lL || 0), Object.assign({ col: L.pants, sock: L.sockL }, shoe), lw, -1);
    limb(ctx, u * .1 * bodyK + legOff, hipY, legW, legH, (P.lR || 0) * (P.sit ? -1 : 1), Object.assign({ col: L.pants, sock: L.sockR,
      detail: L.kneePatch ? (c, x, w, h) => patchMark(c, 0, h * .42, w * .62, L.kneePatch, .18, { star: false }) : null }, shoe), lw, 1);
  } else {
    limb(ctx, -u * .1, hipY, legW, legH, -(P.lL || 0), Object.assign({ col: shade(L.pants, -.08), sock: L.sockL }, shoe), lw, -1);
    limb(ctx, u * .1, hipY, legW, legH, (P.lR || 0), Object.assign({ col: shade(L.pants, -.08), sock: L.sockR }, shoe), lw, 1);
  }
  ctx.save(); ctx.translate(0, breathe * .5);
  if (L.hair === 'sidepony' && !o.back) sidePony(ctx, u, tY, L, lw, t);
  // ---- arms (far arm behind the torso when turned) ----
  const sleeve = L.armSkin ? L.skin : (L.sleeve || L.shirt);
  const armSpec = side => ({ col: sleeve, skin: L.skin, armSkin: L.armSkin, cuff: L.top === 'sweater' || L.top === 'cardigan' || L.top === 'hoodie' ? shade(sleeve, -.12) : null,
    pattern: L.top === 'flannel' ? PATTERN.flannel(L.shirt, L.check) : L.top === 'overalls' ? PATTERN.stripes(L.shirt, L.stripe) : null, watch: side < 0 && L.watch ? L.watch : null });
  const shX = tW / 2 * bodyK + armW / 2 - u * .015;
  const drawArmSide = side => {
    let a = side < 0 ? (P.aL || 0) : -(P.aR || 0), e = side < 0 ? -(P.eL || 0) : (P.eR || 0), stretch = 1; const hand = side < 0 ? P.hL : P.hR;
    const ik = side < 0 ? P.ikL : P.ikR;
    let lift = 0, pin = 0;
    if (ik) { lift = clamp((-.6 - ik[1]) / .25) * u * .085 * (side < 0 ? (P.ikLw ?? 1) : (P.ikRw ?? 1)); pin = lift * .45; }
    const shYk = shY - lift;
    if (ik) { const r = solveArm(side, ik[0] + (-side * pin / u), ik[1], u, shX - pin, shYk + armW * .5, armH * .5 - armW * .5, armH * .365, ik[2] ?? 1), wgt = side < 0 ? (P.ikLw ?? 1) : (P.ikRw ?? 1);
      const ia = side < 0 ? r.a : -r.a, ie = side < 0 ? -r.e : r.e; a = lerp(a, ia, wgt); e = lerp(e, ie, wgt); stretch = lerp(1, r.k, wgt); }
    const far = (yaw > .15 && side < 0) || (yaw < -.15 && side > 0);
    const px = side * (shX - pin) + yaw * u * (far ? -.05 : .03);
    const spec = armSpec(side); if (far) spec.col = shade(spec.col, -.12);
    arm2(ctx, px, shYk, armW, armH, a, e, spec, lw, side, armW * .5, hand, side < 0 ? o.holdL : o.holdR, o.out, side < 0 ? 'handL' : 'handR', stretch);
  };
  const farSide = yaw > .15 ? -1 : yaw < -.15 ? 1 : 0;
  if (o.back) { drawArmSide(-1); drawArmSide(1); }
  else if (farSide) drawArmSide(farSide);
  // ---- torso ----
  ctx.save(); ctx.translate(yaw * u * .035, 0);
  if (ay > .05 && !o.back) { // side panel of the torso
    const sw = tW * .3 * ay, sx = yaw > 0 ? -tW / 2 * bodyK - sw + u * .012 : tW / 2 * bodyK - u * .012;
    rrect(ctx, sx, tY, sw, tH, u * .025); fillStroke(ctx, shade(L.shirt, -.22), lw);
  }
  ctx.scale(bodyK, 1);
  if (o.back) drawTorsoBack(ctx, u, tW, tH, tY, L, lw); else drawTorso(ctx, u, tW, tH, tY, L, lw);
  ctx.restore();
  const frontOf = side => { const ik = side < 0 ? P.ikL : P.ikR; return P.front === 'both' || P.front === (side < 0 ? 'L' : 'R') || (ik && ik[1] < -.66); };
  const late = [];
  if (!o.back) { const sides = farSide ? [-farSide] : [-1, 1]; for (const sd of sides) { if (frontOf(sd)) late.push(sd); else drawArmSide(sd); } }
  if (o.hold) { ctx.save(); ctx.translate(0, tY + tH * .75); o.hold(ctx, u); ctx.restore(); }
  if (L.headphones && !o.back) headphones(ctx, u, tY, L, lw);
  // ---- head ----
  const nod = o.nod || 0;
  ctx.save(); ctx.translate(hyaw * u * .015, tY + breathe + nod * u * .012); ctx.rotate(o.tilt || 0);
  if (o.out) o.out.head = ctx.getTransform();
  drawHead(ctx, u, L, F, lw, Object.assign({}, o, { _yaw: hyaw, _nod: nod, _hairLag: o.hairLag || 0 }));
  ctx.restore();
  for (const sd of late) drawArmSide(sd);
  ctx.restore();
  if (o.tag) nameTag(ctx, 0, tY - u * (L.hair === 'puffs' || L.hair === 'nanabun' || L.hair === 'pip' ? .55 : .47), o.tag === true ? L.tag : o.tag, u * .06, L.shirt);
  ctx.restore();
}
// two-bone IK for the arms. target [x, y] in body units (u), origin = feet, y negative = up.
// Returns {a, e, k} in this rig's convention (a = shoulder swing, e = elbow fold, k = cartoon stretch <= 1.45).
function solveArm(side, tx, ty, u, shX, pivY, L1, L2, elbowOut = 1) {
  const sx = side * shX, dx = tx * u - sx, dy = ty * u - pivY, d = Math.hypot(dx, dy) || 1;
  let k = 1, l1 = L1, l2 = L2; if (d > (L1 + L2) * .995) { k = Math.min(1.3, d / ((L1 + L2) * .995)); l1 *= k; l2 *= k; }
  const ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), al = Math.acos(ca) * elbowOut * -side;
  const base = Math.atan2(dy, dx), ua = base + al;                 // upper-arm direction (screen angle)
  const ex = sx + Math.cos(ua) * l1, ey = pivY + Math.sin(ua) * l1, fa = Math.atan2(ty * u - ey, tx * u - ex);
  const th = v => Math.atan2(-Math.cos(v), Math.sin(v));          // screen angle -> rig rotation (0 = hanging down)
  const wrap = v => Math.atan2(Math.sin(v), Math.cos(v)), t1 = th(ua), tf = th(fa);
  return side < 0 ? { a: t1, e: wrap(t1 - tf), k } : { a: -t1, e: wrap(tf - t1), k };
}
// two-segment arm. With elbow ~0 it is the classic one-piece Roblox arm; bent, it splits at the elbow with a round joint.
function arm2(ctx, px, py, w, h, ang, elbow, spec, lw, side, pivotIn, hand, holdFn, out, key, stretch = 1) {
  ctx.save(); ctx.translate(px, py + pivotIn); ctx.rotate(ang); ctx.translate(0, -pivotIn); if (stretch !== 1) { ctx.translate(0, pivotIn); ctx.scale(1 / Math.sqrt(stretch), stretch); ctx.translate(0, -pivotIn); }
  const x = -w / 2, r = w * .22, up = h * .5, handH = h * .3, bent = Math.abs(elbow) > .04;
  const sleeveLen = spec.armSkin ? 0 : h - handH;
  if (!bent) {
    cel(ctx, x, 0, w, spec.armSkin ? h : sleeveLen + r, spec.col, { r, lw, shadeK: .22, pattern: spec.pattern });
    if (spec.cuff) { rrect(ctx, x - w * .04, sleeveLen - h * .07, w * 1.08, h * .075, w * .08); fillStroke(ctx, spec.cuff, lw * .6); }
    ctx.translate(0, sleeveLen);
  } else {
    // upper arm
    cel(ctx, x, 0, w, up + w * .3, spec.col, { r, lw, shadeK: .22, pattern: spec.pattern });
    ctx.translate(0, up); ctx.rotate(elbow);
    circle(ctx, 0, 0, w * .5); fillStroke(ctx, shade(spec.col, -.06), lw);
    const fore = h - up - handH;
    cel(ctx, x, -w * .1, w, fore + w * .1 + r, spec.col, { r, lw, shadeK: .22, pattern: spec.pattern });
    if (spec.cuff && !spec.armSkin) { rrect(ctx, x - w * .04, fore - h * .07, w * 1.08, h * .075, w * .08); fillStroke(ctx, spec.cuff, lw * .6); }
    ctx.translate(0, spec.armSkin ? fore : fore);
  }
  // hand (origin moved to the wrist)
  drawHand(ctx, w, handH, spec.skin, lw, hand || 'fist', side, spec.watch);
  ctx.translate(0, handH * .55);
  if (out) out[key] = ctx.getTransform();
  if (holdFn) { ctx.save(); holdFn(ctx, w / .175); ctx.restore(); if (hand === 'grip') drawThumb(ctx, w, handH, spec.skin, lw, side); }
  ctx.restore();
}
function drawHand(ctx, w, h, skin, lw, kind, side, watch) {
  const x = -w / 2, r = w * .24;
  const g = (y0, hh) => { rrect(ctx, x, y0, w, hh, r); const gr = ctx.createLinearGradient(0, y0, 0, y0 + hh); gr.addColorStop(0, shade(skin, .05)); gr.addColorStop(1, shade(skin, -.12)); ctx.fillStyle = gr; ctx.fill();
    ctx.save(); rrect(ctx, x, y0, w, hh, r); ctx.clip(); ctx.fillStyle = 'rgba(20,18,60,.14)'; ctx.fillRect(side > 0 ? x + w * .7 : x, y0, w * .3, hh); ctx.restore(); rrect(ctx, x, y0, w, hh, r); fillStroke(ctx, null, lw); };
  if (kind === 'open' || kind === 'flat') { g(-r * .3, h * 1.08); for (let i = 1; i < 3; i++) line(ctx, x + w * i / 3, h * .62, x + w * i / 3, h * .98, lw * .5, 'rgba(20,18,36,.45)');
    if (kind === 'open') { ctx.save(); ctx.translate(-side * w * .52, h * .35); ctx.rotate(-side * .5); rrect(ctx, -w * .14, -h * .1, w * .28, h * .5, w * .14); fillStroke(ctx, skin, lw * .8); ctx.restore(); } }
  else if (kind === 'point') { g(-r * .3, h * .85); rrect(ctx, -w * .14 - side * w * .12, h * .6, w * .28, h * .75, w * .14); fillStroke(ctx, skin, lw * .8); }
  else if (kind === 'thumb') { g(-r * .3, h * .9); ctx.save(); ctx.translate(-side * w * .1, -h * .05); rrect(ctx, -w * .15, -h * .55, w * .3, h * .62, w * .15); fillStroke(ctx, skin, lw * .8); ctx.restore(); }
  else if (kind === 'grip') { g(-r * .3, h * .95); for (let i = 1; i < 3; i++) line(ctx, x + w * .08, h * (.3 + i * .2), x + w * .55, h * (.3 + i * .2), lw * .5, 'rgba(20,18,36,.4)'); }
  else { g(-r * .3, h * .95); line(ctx, x + w * .15, h * .45, x + w * .6, h * .45, lw * .45, 'rgba(20,18,36,.35)'); }
  if (watch) { rrect(ctx, x - w * .06, -h * .05, w * 1.12, h * .2, w * .1); fillStroke(ctx, '#3f3f46', lw * .55); rrect(ctx, x + w * .25, -h * .1, w * .5, h * .3, w * .1); fillStroke(ctx, watch, lw * .55); }
}
function drawThumb(ctx, w, h, skin, lw, side) { ctx.save(); ctx.translate(side * w * .3, -h * .25); ctx.rotate(side * .35); rrect(ctx, -w * .16, -h * .3, w * .32, h * .62, w * .16); fillStroke(ctx, skin, lw * .8); ctx.restore(); }
function drawTorsoBack(ctx, u, tW, tH, tY, L, lw) {
  cel(ctx, -tW / 2, tY, tW, tH, shade(L.shirt, -.06), { r: u * .035, depth: u * .018, lw, pattern: L.top === 'flannel' ? PATTERN.flannel(L.shirt, L.check) : null });
  if (L.top === 'hoodie') { rrect(ctx, -tW * .32, tY - u * .02, tW * .64, tH * .36, u * .06); fillStroke(ctx, L.hood || shade(L.shirt, -.15), lw * .8); }
  if (L.top === 'overalls') for (const sx of [-1, 1]) { path(ctx, [[sx * tW * .05, tY + tH * .6], [sx * tW * .38, tY], [sx * tW * .26, tY], [-sx * tW * .02, tY + tH * .5]]); fillStroke(ctx, L.bib, lw * .7); }
  if (L.top === 'sweater' || L.top === 'hoodie') { ctx.save(); rrect(ctx, -tW / 2, tY, tW, tH, u * .035); ctx.clip(); PATTERN.rib(shade(L.shirt, -.2))(ctx, -tW / 2, tY + tH * .86, tW, tH * .14); ctx.restore(); }
}
function drawTorso(ctx, u, tW, tH, tY, L, lw) {
  const x = -tW / 2, top = L.top || 'tee';
  const pat = top === 'flannel' ? PATTERN.flannel(L.shirt, L.check) : top === 'overalls' ? PATTERN.stripes(L.shirt, L.stripe) : top === 'cardigan' ? PATTERN.knit(shade(L.shirt, -.25)) : null;
  cel(ctx, x, tY, tW, tH, L.shirt, { r: u * .035, depth: u * .018, lw, pattern: pat });
  const clip = fn => { ctx.save(); rrect(ctx, x, tY, tW, tH, u * .035); ctx.clip(); fn(); ctx.restore(); };
  // neck shadow under the head (ambient occlusion)
  clip(() => { const g = ctx.createLinearGradient(0, tY, 0, tY + tH * .25); g.addColorStop(0, 'rgba(20,18,60,.35)'); g.addColorStop(1, 'rgba(20,18,60,0)'); ctx.fillStyle = g; ctx.fillRect(x, tY, tW, tH * .25); });
  if (top === 'hoodie') {
    clip(() => { PATTERN.rib(shade(L.shirt, -.18))(ctx, x, tY + tH * .86, tW, tH * .14); line(ctx, x, tY + tH * .86, x + tW, tY + tH * .86, lw * .5, shade(L.shirt, -.35)); });
    // kangaroo pocket
    path(ctx, [[-tW * .3, tY + tH * .86], [-tW * .24, tY + tH * .58], [tW * .24, tY + tH * .58], [tW * .3, tY + tH * .86]]); fillStroke(ctx, shade(L.shirt, -.07), lw * .6);
    line(ctx, 0, tY + tH * .05, 0, tY + tH * .58, lw * .5, shade(L.shirt, -.4));                    // zip
    rrect(ctx, -u * .009, tY + tH * .2, u * .018, u * .03, 3); fillStroke(ctx, '#E5E7EB', lw * .4);
    for (const sx of [-1, 1]) { line(ctx, sx * u * .045, tY + tH * .04, sx * u * .052, tY + tH * .4, lw * .55, L.strings); rrect(ctx, sx * u * .052 - u * .007, tY + tH * .38, u * .014, u * .03, 3); fillStroke(ctx, L.strings, lw * .35); }
    // hood rolled behind the neck
    rrect(ctx, -tW * .42, tY - u * .03, tW * .84, u * .07, u * .035); fillStroke(ctx, L.hood || shade(L.shirt, -.15), lw * .8);
    if (L.emblem === 'patchStar') patchMark(ctx, tW * .25, tY + tH * .3, u * .085, PAL.gold, -.15);
    if (L.emblem === 'bolt8') { circle(ctx, tW * .25, tY + tH * .3, u * .036); fillStroke(ctx, L.phonesAccent || '#A3E635', lw * .5); text(ctx, '8', tW * .25, tY + tH * .3 + u * .002, u * .045, INK, INK, 0, UIF, 700); }
  } else if (top === 'sweater') {
    clip(() => { PATTERN.rib(shade(L.shirt, -.18))(ctx, x, tY + tH * .85, tW, tH * .15); line(ctx, x, tY + tH * .85, x + tW, tY + tH * .85, lw * .5, shade(L.shirt, -.35)); });
    // white collar points poking out of a crew neck
    ellipse(ctx, 0, tY + u * .004, tW * .28, u * .035); fillStroke(ctx, shade(L.shirt, -.12), lw * .7);
    for (const sx of [-1, 1]) { path(ctx, [[sx * u * .005, tY + u * .02], [sx * u * .085, tY + u * .01], [sx * u * .05, tY + u * .07]]); fillStroke(ctx, L.collar, lw * .6); }
  } else if (top === 'flannel') {
    clip(() => { ctx.fillStyle = L.undershirt; path(ctx, [[-u * .06, tY], [0, tY + u * .1], [u * .06, tY]]); ctx.fill(); });
    line(ctx, 0, tY + u * .1, 0, tY + tH, lw * .5, 'rgba(10,30,15,.55)');
    for (let i = 0; i < 3; i++) { circle(ctx, u * .018, tY + u * .13 + i * u * .065, u * .009); fillStroke(ctx, '#F5F5F4', lw * .3); }
    for (const sx of [-1, 1]) { path(ctx, [[sx * u * .01, tY + u * .1], [sx * u * .075, tY - u * .005], [sx * u * .11, tY + u * .045]]); fillStroke(ctx, shade(L.shirt, -.2), lw * .6); }
    rrect(ctx, -tW * .4, tY + tH * .2, u * .075, u * .06, 4); fillStroke(ctx, null, lw * .45, 'rgba(10,30,15,.6)');   // chest pocket
  } else if (top === 'overalls') {
    const bx = -tW * .32, bw = tW * .64, by = tY + tH * .3;
    cel(ctx, bx, by, bw, tH * .72, L.bib, { r: u * .02, lw: lw * .8 });
    for (const sx of [-1, 1]) {
      path(ctx, [[sx * tW * .3, by + u * .01], [sx * tW * .4, tY - u * .005], [sx * tW * .27, tY - u * .005], [sx * tW * .18, by + u * .01]]); fillStroke(ctx, L.bib, lw * .7);
      circle(ctx, sx * tW * .22, by + u * .02, u * .014); fillStroke(ctx, PAL.gold, lw * .45);
    }
    rrect(ctx, -tW * .14, by + tH * .14, tW * .28, tH * .2, u * .01); fillStroke(ctx, shade(L.bib, -.08), lw * .5);
    star5(ctx, 0, by + tH * .24, u * .02, 0, PAL.gold, lw * .35);
  } else if (top === 'cardigan') {
    clip(() => { ctx.fillStyle = L.inner; ctx.fillRect(-tW * .14, tY, tW * .28, tH); });
    line(ctx, -tW * .14, tY, -tW * .14, tY + tH, lw * .6); line(ctx, tW * .14, tY, tW * .14, tY + tH, lw * .6);
    for (let i = 0; i < 3; i++) { circle(ctx, tW * .2, tY + tH * (.3 + i * .22), u * .013); fillStroke(ctx, L.buttons, lw * .45); }
    for (const sx of [-1, 1]) { rrect(ctx, sx > 0 ? tW * .22 : -tW * .42, tY + tH * .62, tW * .2, tH * .2, 6); fillStroke(ctx, shade(L.shirt, -.1), lw * .5); }
  }
  if (L.chain) { ctx.beginPath(); ctx.moveTo(-u * .1, tY - u * .02); ctx.quadraticCurveTo(0, tY + u * .12, u * .1, tY - u * .02); ctx.setLineDash([3, 4]); ctx.lineWidth = lw * .45; ctx.strokeStyle = '#C0A062'; ctx.stroke(); ctx.setLineDash([]); }
}
function headphones(ctx, u, tY, L, lw) {
  ctx.beginPath(); ctx.moveTo(-u * .2, tY + u * .03); ctx.quadraticCurveTo(0, tY + u * .13, u * .2, tY + u * .03); ctx.lineWidth = u * .028; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = u * .014; ctx.strokeStyle = '#4B5563'; ctx.stroke();
  for (const sx of [-1, 1]) { ellipse(ctx, sx * u * .2, tY + u * .035, u * .045, u * .055, sx * .3); fillStroke(ctx, L.headphones, lw); ellipse(ctx, sx * u * .2, tY + u * .035, u * .022, u * .03, sx * .3); ctx.fillStyle = L.phonesAccent; ctx.fill(); }
}
function sidePony(ctx, u, tY, L, lw, t) {
  // ponytail hangs over the viewer-left shoulder, drawn before the torso so it sits behind
  const hy = tY - u * .35, sw = Math.sin(t * 2.2) * u * .006;
  ctx.beginPath(); ctx.moveTo(-u * .2, hy + u * .12); ctx.quadraticCurveTo(-u * .34 + sw, hy + u * .3, -u * .27 + sw, tY + u * .2);
  ctx.quadraticCurveTo(-u * .22 + sw, tY + u * .26, -u * .19, tY + u * .17); ctx.quadraticCurveTo(-u * .22, hy + u * .3, -u * .15, hy + u * .16); ctx.closePath();
  fillStroke(ctx, L.hairCol, lw);
  ctx.save(); ctx.strokeStyle = shade(L.hairCol, -.3); ctx.lineWidth = lw * .5; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(-u * (.21 + k * .03), hy + u * .2); ctx.quadraticCurveTo(-u * (.28 + k * .02) + sw, hy + u * .33, -u * (.24 + k * .015) + sw, tY + u * .15); ctx.stroke(); } ctx.restore();
}

function drawHead(ctx, u, L, F, lw, o) {
  const hw = u * .41, hh = u * .345, hx = -hw / 2, hy = -hh - u * .005;
  const yaw = o._yaw || 0, ay = Math.abs(yaw);
  const hairBack = () => {
    if (L.hair === 'puffs') for (const sx of [-1, 1]) { const px = sx * hw * .42 - yaw * hw * .08, py = hy - u * .045; circle(ctx, px, py, u * .085); fillStroke(ctx, L.hairCol, lw); curlTex(ctx, px, py, u * .085, L.hairCol, lw); }
    if (L.hair === 'nanabun') { circle(ctx, -yaw * hw * .1, hy - u * .045, u * .075); fillStroke(ctx, L.hairCol, lw); curlTex(ctx, -yaw * hw * .1, hy - u * .045, u * .075, L.hairCol, lw);
      for (const a of [-.6, .5]) { ctx.save(); ctx.translate(-yaw * hw * .1, hy - u * .045); ctx.rotate(a); line(ctx, -u * .13, 0, u * .13, 0, lw * 1.6, INK); line(ctx, -u * .13, 0, u * .13, 0, lw * .9, L.needles); circle(ctx, u * .135, 0, u * .015); fillStroke(ctx, PAL.gold, lw * .4); ctx.restore(); } }
    if (L.hair === 'pigtails') for (const sx of [-1, 1]) { ellipse(ctx, sx * hw * .62, hy + hh * .4, u * .06, u * .09, sx * .3); fillStroke(ctx, L.hairCol, lw); }
    if (L.hair === 'hood') { rrect(ctx, hx - u * .05, hy - u * .06, hw + u * .1, hh + u * .09, u * .1); fillStroke(ctx, L.hairCol, lw); }
  };
  ctx.save(); ctx.translate(0, hy); ctx.rotate(-(o._hairLag || 0) * .12); ctx.translate(0, -hy); hairBack(); ctx.restore();
  if (o.back) { // back of the head: skin block + hair covering most of it
    cel(ctx, hx, hy, hw, hh, shade(L.skin, -.06), { r: u * .07, depth: u * .022, lw, shadeK: .1 });
    if (L.hair !== 'none' && L.hair !== 'hood') { rrect(ctx, hx - u * .025, hy - u * .05, hw + u * .05, hh * (L.hair === 'curls' || L.hair === 'dadpart' ? .62 : .85), u * .08); fillStroke(ctx, L.hairCol, lw);
      strands(ctx, [[hx + hw * .2, hy, hx + hw * .4, hy + hh * .3, hx + hw * .3, hy + hh * .6], [hx + hw * .7, hy, hx + hw * .6, hy + hh * .3, hx + hw * .72, hy + hh * .6]], shade(L.hairCol, -.3), lw * .5);
      if (L.hair === 'pip') { ctx.beginPath(); ctx.moveTo(hx + hw * .5, hy - u * .045); ctx.quadraticCurveTo(hx + hw * .5, hy - u * .13, hx + hw * .64, hy - u * .145); ctx.quadraticCurveTo(hx + hw * .58, hy - u * .09, hx + hw * .66, hy - u * .05); ctx.closePath(); fillStroke(ctx, L.hairCol, lw * .9); }
      if (L.hair === 'sidepony') { ellipse(ctx, hx + hw * .3, hy + hh * .55, u * .03, u * .04); fillStroke(ctx, L.scrunchie, lw * .8); } }
    if (L.hair === 'hood') hollowFace(ctx, u, hw, hh, hx, hy, o.t || 0);
    return;
  }
  // side panel visible on the trailing side when the head turns
  const fk = 1 - .26 * ay, fx = yaw * hw * .15;
  if (ay > .04) { const sw = hw * .34 * ay, sx = yaw > 0 ? fx - hw * fk / 2 - sw + u * .015 : fx + hw * fk / 2 - u * .015;
    rrect(ctx, sx, hy + u * .004, sw + u * .01, hh - u * .004, u * .05); fillStroke(ctx, shade(L.skin, -.18), lw);
    ctx.save(); rrect(ctx, sx, hy + u * .004, sw + u * .01, hh - u * .004, u * .05); ctx.clip(); ctx.fillStyle = shade(L.hairCol || L.skin, 0); if (L.hair !== 'none' && L.hair !== 'hood') ctx.fillRect(sx - 2, hy - 2, sw + u * .02, hh * (L.hair === 'curls' ? .35 : .5)); ctx.restore();
    // ear on the visible side
    const exx = yaw > 0 ? sx + sw * .45 : sx + sw * .55; ellipse(ctx, exx, hy + hh * .58, u * .02 * ay + u * .008, u * .035); fillStroke(ctx, shade(L.skin, -.08), lw * .7); }
  ctx.save(); ctx.translate(fx, 0); ctx.scale(fk, 1);
  cel(ctx, hx, hy, hw, hh, L.skin, { r: u * .07, depth: u * .022, lw, shadeK: .1, shadeCol: 'rgba(150,50,60,.13)', rimCol: 'rgba(255,250,235,.45)' });
  if (L.faceless) { hollowFace(ctx, u, hw, hh, hx, hy, o.t || 0); drawHair(ctx, u, hw, hh, hx, hy, L, lw); ctx.restore(); return; }
  // features move further than the block (parallax = roundness), nod moves them up/down
  ctx.save(); rrect(ctx, hx, hy, hw, hh, u * .07); ctx.clip();
  ctx.translate(yaw * hw * .16, (o._nod || 0) * hh * .08);
  drawFace(ctx, u, hw, hh, hx, hy, L, F, lw, o);
  ctx.restore();
  ctx.save(); ctx.translate(0, hy); ctx.rotate(-(o._hairLag || 0) * .08); ctx.translate(-yaw * hw * .03, -hy);
  drawHair(ctx, u, hw, hh, hx, hy, L, lw); ctx.restore();
  if (L.hoops) for (const sx of [-1, 1]) { if (sx * yaw > .3) continue; ctx.beginPath(); ctx.arc(sx * (hw / 2 + u * .004), hy + hh * .8, u * .018, 0, TAU); ctx.lineWidth = lw * .7; ctx.strokeStyle = L.hoops; ctx.stroke(); }
  ctx.restore();
}
function curlTex(ctx, x, y, r, col, lw) {
  ctx.save(); ctx.strokeStyle = shade(col, -.32); ctx.lineWidth = lw * .5; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + .4, d = r * (.35 + (i % 2) * .25); ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * .18, a, a + 2.4); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ellipse(ctx, x - r * .35, y - r * .4, r * .3, r * .15, -.6); ctx.fill(); ctx.restore();
}
function strands(ctx, pts, col, lw) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; for (const p of pts) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[2], p[3], p[4], p[5]); ctx.stroke(); } ctx.restore(); }

function drawHair(ctx, u, hw, hh, hx, hy, L, lw) {
  const c = L.hairCol, dk = shade(c || '#000', -.35), hi = shade(c || '#000', .35);
  const R = hx + hw;
  if (L.hair === 'pip') {
    // messy swoop to the viewer-right, chunky locks, sideburns, + the signature cowlick tuft on the crown
    ctx.beginPath(); ctx.moveTo(hx - u * .028, hy + hh * .58);
    ctx.quadraticCurveTo(hx - u * .05, hy - u * .05, hx + hw * .35, hy - u * .06);
    ctx.quadraticCurveTo(R + u * .06, hy - u * .07, R + u * .035, hy + hh * .58);
    ctx.lineTo(R + u * .004, hy + hh * .5); ctx.lineTo(R - hw * .04, hy + hh * .3);
    // fringe: 4 chunky locks sweeping right
    const lk = [[.86, .34], [.68, .22], [.66, .36], [.46, .2], [.42, .33], [.22, .19], [.16, .3], [.05, .2]];
    for (const [fx, fy] of lk) ctx.lineTo(hx + hw * fx, hy + hh * fy);
    ctx.lineTo(hx - u * .002, hy + hh * .5); ctx.closePath(); fillStroke(ctx, c, lw);
    // cowlick tuft
    ctx.beginPath(); ctx.moveTo(hx + hw * .5, hy - u * .055); ctx.quadraticCurveTo(hx + hw * .5, hy - u * .14, hx + hw * .64, hy - u * .155); ctx.quadraticCurveTo(hx + hw * .58, hy - u * .1, hx + hw * .66, hy - u * .062); ctx.closePath(); fillStroke(ctx, c, lw * .9);
    ctx.beginPath(); ctx.moveTo(hx + hw * .6, hy - u * .06); ctx.quadraticCurveTo(hx + hw * .7, hy - u * .12, hx + hw * .8, hy - u * .115); ctx.quadraticCurveTo(hx + hw * .72, hy - u * .085, hx + hw * .74, hy - u * .058); ctx.closePath(); fillStroke(ctx, c, lw * .9);
    strands(ctx, [[hx + hw * .1, hy + hh * .05, hx + hw * .35, hy - u * .04, hx + hw * .62, hy + hh * .02], [hx + hw * .5, hy + hh * .1, hx + hw * .75, hy - u * .02, R + u * .01, hy + hh * .28]], dk, lw * .55);
    strands(ctx, [[hx + hw * .2, hy - u * .02, hx + hw * .4, hy - u * .05, hx + hw * .6, hy - u * .035]], hi, lw * .9);
  } else if (L.hair === 'puffs') {
    ctx.beginPath(); ctx.moveTo(hx - u * .02, hy + hh * .42); ctx.quadraticCurveTo(hx - u * .02, hy - u * .04, 0, hy - u * .045); ctx.quadraticCurveTo(R + u * .02, hy - u * .04, R + u * .02, hy + hh * .42);
    ctx.quadraticCurveTo(hx + hw * .78, hy + hh * .12, 0, hy + hh * .14); ctx.quadraticCurveTo(hx + hw * .22, hy + hh * .12, hx - u * .02, hy + hh * .42); ctx.closePath(); fillStroke(ctx, c, lw);
    line(ctx, 0, hy - u * .04, 0, hy + hh * .1, lw * .5, dk);                                          // centre part
    strands(ctx, [[hx + hw * .15, hy + hh * .05, hx + hw * .25, hy - u * .02, hx + hw * .42, hy - u * .025]], hi, lw * .8);
    star5(ctx, R - hw * .08, hy + hh * .08, u * .04, .2, L.clip, lw * .6);                          // star hairclip
  } else if (L.hair === 'sidepony') {
    ctx.beginPath(); ctx.moveTo(hx - u * .022, hy + hh * .55); ctx.quadraticCurveTo(hx - u * .03, hy - u * .05, hx + hw * .45, hy - u * .052); ctx.quadraticCurveTo(R + u * .035, hy - u * .045, R + u * .022, hy + hh * .45);
    ctx.quadraticCurveTo(R - hw * .1, hy + hh * .1, hx + hw * .35, hy + hh * .28); ctx.quadraticCurveTo(hx + hw * .12, hy + hh * .3, hx - u * .005, hy + hh * .55); ctx.closePath(); fillStroke(ctx, c, lw);
    strands(ctx, [[hx + hw * .1, hy + hh * .1, hx + hw * .45, hy - u * .03, R - hw * .08, hy + hh * .12]], dk, lw * .55);
    strands(ctx, [[hx + hw * .25, hy - u * .02, hx + hw * .45, hy - u * .045, hx + hw * .7, hy - u * .03]], hi, lw * .9);
    // scrunchie at the tie point on the left
    ellipse(ctx, hx - u * .015, hy + hh * .42, u * .03, u * .042, .3); fillStroke(ctx, L.scrunchie, lw * .8); ellipse(ctx, hx - u * .02, hy + hh * .4, u * .012, u * .02, .3); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  } else if (L.hair === 'dadpart') {
    ctx.beginPath(); ctx.moveTo(hx - u * .018, hy + hh * .36); ctx.quadraticCurveTo(hx - u * .02, hy - u * .04, hx + hw * .3, hy - u * .05);
    ctx.quadraticCurveTo(hx + hw * .5, hy - u * .085, R + u * .02, hy - u * .02); ctx.lineTo(R + u * .02, hy + hh * .3);
    ctx.quadraticCurveTo(R - hw * .2, hy + hh * .1, hx + hw * .32, hy + hh * .12); ctx.quadraticCurveTo(hx + hw * .1, hy + hh * .14, hx - u * .018, hy + hh * .36); ctx.closePath(); fillStroke(ctx, c, lw);
    line(ctx, hx + hw * .32, hy - u * .045, hx + hw * .3, hy + hh * .1, lw * .55, dk);                   // side part
    if (L.temples) for (const xx of [hx - u * .012, R + u * .002]) { rrect(ctx, xx, hy + hh * .2, u * .01, hh * .1, 3); ctx.fillStyle = L.temples; ctx.globalAlpha = .7; ctx.fill(); ctx.globalAlpha = 1; }
    strands(ctx, [[hx + hw * .45, hy - u * .04, hx + hw * .65, hy - u * .06, R - hw * .05, hy - u * .02]], hi, lw * .9);
  } else if (L.hair === 'curls') {
    rrect(ctx, hx - u * .012, hy + hh * .02, hw + u * .024, hh * .3, u * .04); ctx.fillStyle = c; ctx.globalAlpha = .18; ctx.fill(); ctx.globalAlpha = 1;  // faded sides
    const cs = [[.12, .02], [.3, -.07], [.5, -.1], [.7, -.07], [.88, .02], [.22, .1], [.42, .03], [.62, .03], [.8, .1]];
    ctx.save(); ctx.beginPath(); for (const [fx, fy] of cs) { ctx.moveTo(hx + hw * fx + u * .06, hy + hh * fy); ctx.arc(hx + hw * fx, hy + hh * fy, u * .06, 0, TAU); } fillStroke(ctx, c, lw); ctx.restore();
    ctx.save(); ctx.fillStyle = c; ctx.beginPath(); for (const [fx, fy] of cs) { ctx.moveTo(hx + hw * fx + u * .052, hy + hh * fy); ctx.arc(hx + hw * fx, hy + hh * fy, u * .052, 0, TAU); } ctx.fill(); ctx.restore();
    for (const [fx, fy] of cs.slice(0, 5)) { ctx.beginPath(); ctx.arc(hx + hw * fx, hy + hh * fy, u * .025, 3.6, 5.4); ctx.lineWidth = lw * .55; ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.stroke(); }
  } else if (L.hair === 'nanabun') {
    ctx.beginPath(); ctx.moveTo(hx - u * .02, hy + hh * .42); ctx.quadraticCurveTo(hx - u * .025, hy - u * .035, 0, hy - u * .04); ctx.quadraticCurveTo(R + u * .025, hy - u * .035, R + u * .02, hy + hh * .42);
    ctx.lineTo(R - hw * .02, hy + hh * .22);
    for (let i = 4; i >= 0; i--) { const fx = hx + hw * i / 4; ctx.quadraticCurveTo(fx + hw * .125, hy + hh * .3, fx, hy + hh * .18); }
    ctx.lineTo(hx - u * .02, hy + hh * .42); ctx.closePath(); fillStroke(ctx, c, lw);
    strands(ctx, [[hx + hw * .12, hy + hh * .02, hx + hw * .3, hy - u * .03, hx + hw * .5, hy - u * .02], [hx + hw * .5, hy - u * .02, hx + hw * .72, hy - u * .03, hx + hw * .88, hy + hh * .05]], shade(c, -.25), lw * .5);
    strands(ctx, [[hx + hw * .2, hy - u * .01, hx + hw * .35, hy - u * .03, hx + hw * .55, hy - u * .025]], '#fff', lw * .8);
  } else if (L.hair === 'hood') {
    ctx.save(); ctx.beginPath(); ctx.roundRect(hx - u * .05, hy - u * .06, hw + u * .1, hh + u * .09, u * .1); ctx.roundRect(hx + u * .015, hy + hh * .12, hw - u * .03, hh * .82, u * .06); ctx.fillStyle = L.hairCol; ctx.fill('evenodd');
    ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  }
  // ---- legacy styles, kept for background crowds ----
  else if (L.hair === 'spiky') {
    const pts = [[hx - u * .02, hy + hh * .3]]; for (let i = 0; i <= 6; i++) pts.push([hx + hw * i / 6, hy - (i % 2 ? u * .02 : u * .09)]); pts.push([R + u * .02, hy + hh * .3], [R, hy + hh * .18], [hx, hy + hh * .18]);
    path(ctx, pts); fillStroke(ctx, c, lw);
  } else if (L.hair === 'beanie') {
    ctx.beginPath(); ctx.moveTo(hx - u * .02, hy + hh * .28); ctx.quadraticCurveTo(0, hy - u * .12, R + u * .02, hy + hh * .28); ctx.closePath(); fillStroke(ctx, c, lw);
    rrect(ctx, hx - u * .025, hy + hh * .14, hw + u * .05, hh * .17, u * .03); fillStroke(ctx, shade(c, -.12), lw);
  } else if (L.hair === 'pigtails') {
    ctx.beginPath(); ctx.moveTo(hx - u * .02, hy + hh * .4); ctx.quadraticCurveTo(hx - u * .02, hy - u * .05, 0, hy - u * .05); ctx.quadraticCurveTo(R + u * .02, hy - u * .05, R + u * .02, hy + hh * .4);
    ctx.quadraticCurveTo(0, hy + hh * .05, hx - u * .02, hy + hh * .4); ctx.closePath(); fillStroke(ctx, c, lw);
  }
}

// ---------- faces ----------
function glossEye(ctx, x, y, rx, ry, look, iris, lw, lashes, sx) {
  const lx = x + look[0] * rx * .32, ly = y + look[1] * ry * .3;
  ellipse(ctx, lx, ly, rx, ry); ctx.fillStyle = INK; ctx.fill();
  ctx.save(); ellipse(ctx, lx, ly, rx, ry); ctx.clip();
  const g = ctx.createLinearGradient(0, ly - ry * .15, 0, ly + ry); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, iris || '#7A4A2A');
  ctx.fillStyle = g; ctx.fillRect(lx - rx, ly - ry, rx * 2, ry * 2);
  ctx.restore();
  ellipse(ctx, lx - rx * .3, ly - ry * .36, rx * .4, ry * .3, -.4); ctx.fillStyle = '#fff'; ctx.fill();
  circle(ctx, lx + rx * .36, ly + ry * .4, rx * .17); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill();
  // upper lid
  ctx.beginPath(); ctx.ellipse(x, y, rx * 1.06, ry * 1.04, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.lineWidth = lw * .9; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
  if (lashes) { line(ctx, x + sx * rx * .85, y - ry * .62, x + sx * rx * 1.35, y - ry * .95, lw * .65); line(ctx, x + sx * rx * .55, y - ry * .92, x + sx * rx * .85, y - ry * 1.3, lw * .55); }
}
function drawFace(ctx, u, hw, hh, hx, hy, L, F, lw, o) {
  const cx = hx + hw * .5, ey = hy + hh * .53, ex = hw * .21, er = u * .05 * (L.eyeScale || 1);
  const look = F.look || [0, 0], blink = F.blink ?? autoBlink(o.t || 0, o.seed || 0);
  const eyes = blink && !['happy', 'closed', 'star', 'dizzy', 'heart', 'robux'].includes(F.eyes) ? 'closed' : (F.eyes || 'normal');
  const browCol = shade(L.hairCol && L.hair !== 'hood' ? L.hairCol : '#3B2416', L.hair === 'nanabun' ? -.45 : -.1);
  // beard / stubble first so the mouth sits on top
  if (L.beard) { ctx.save(); rrect(ctx, hx, hy, hw, hh, u * .07); ctx.clip();
    const bc = shade(L.hairCol, .12);
    ctx.beginPath(); ctx.moveTo(hx, hy + hh * .62); ctx.quadraticCurveTo(hx + hw * .06, hy + hh * 1.02, cx, hy + hh * 1.0); ctx.quadraticCurveTo(hx + hw * .94, hy + hh * 1.02, hx + hw, hy + hh * .62);
    ctx.lineTo(hx + hw, hy + hh); ctx.lineTo(hx, hy + hh); ctx.closePath(); ctx.fillStyle = bc; ctx.globalAlpha = .28; ctx.fill(); ctx.globalAlpha = 1;   // stubble shadow
    ctx.beginPath(); ctx.moveTo(hx + hw * .02, hy + hh * .78); ctx.quadraticCurveTo(hx + hw * .2, hy + hh * 1.0, cx, hy + hh * .99); ctx.quadraticCurveTo(hx + hw * .8, hy + hh * 1.0, hx + hw * .98, hy + hh * .78);
    ctx.lineTo(hx + hw, hy + hh); ctx.lineTo(hx, hy + hh); ctx.closePath(); ctx.fillStyle = bc; ctx.globalAlpha = .85; ctx.fill(); ctx.globalAlpha = 1;      // jaw beard
    ctx.restore(); }
  // brows (always on; they do the acting)
  const brow = F.brows || (eyes === 'angry' ? 'angry' : eyes === 'sad' ? 'sad' : 'soft');
  if (L.brows !== false && brow !== 'none') for (const sx of [-1, 1]) {
    const bx = cx + sx * ex, by = ey - er * 1.85; let a = sx * .06 + (sx < 0 ? (F.bAL || 0) : (F.bAR || 0)) * sx, dy = -(sx < 0 ? (F.bL || 0) : (F.bR || 0)) * er * .6;
    if (brow === 'angry') a = -sx * .42, dy += er * .2; if (brow === 'sad' || brow === 'worried') a = sx * .38; if (brow === 'worried') dy -= er * .25;
    if (brow === 'up') dy -= er * .45; if (brow === 'one' && sx > 0) { dy -= er * .55; a = -.12; } if (brow === 'flat') a = 0;
    ctx.save(); ctx.translate(bx, by + dy); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-er * .95, er * .12); ctx.quadraticCurveTo(0, -er * .3, er * .95, er * .12);
    ctx.lineWidth = er * .36; ctx.strokeStyle = browCol; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  }
  // eyes
  for (const sx of [-1, 1]) {
    const x = cx + sx * ex, y = ey;
    if (['normal', 'angry', 'sad', 'side', 'tired', 'sparkle'].includes(eyes)) {
      const yk = 1 - (o._yaw || 0) * sx * .14;   // the far eye gets a little smaller when the head turns
      glossEye(ctx, x, y, er * .92 * yk, er * 1.18 * (F.wideK || 1), look, L.iris, lw, L.lashes, sx);
      if (F.lid) { ctx.save(); ctx.fillStyle = L.skin; ctx.fillRect(x - er * 1.5, y - er * 1.6, er * 3, er * (.4 + 2.1 * clamp(F.lid))); line(ctx, x - er * .95, y - er * 1.2 + er * 2.1 * clamp(F.lid), x + er * .95, y - er * 1.2 + er * 2.1 * clamp(F.lid), lw * .9); ctx.restore(); }
      if (eyes === 'sparkle') { sparkle(ctx, x - er * .2, y - er * .35, er * .45); circle(ctx, x + er * .35, y + er * .1, er * .14); ctx.fillStyle = '#fff'; ctx.fill(); }
      const lid = (h, rot) => { ctx.save(); ctx.fillStyle = L.skin; ctx.translate(x, y - er * h); ctx.rotate(rot); ctx.fillRect(-er * 1.5, -er * 1.4, er * 3, er * 1.4); ctx.restore(); };
      if (eyes === 'angry') lid(.55, -sx * .42);
      if (eyes === 'sad') lid(.6, sx * .38);
      if (eyes === 'tired') { lid(.05, 0); line(ctx, x - er * .95, y - er * .05, x + er * .95, y - er * .05, lw * .9); }
      if (F.well) { ctx.save(); ellipse(ctx, x, y + er * .85, er * .85, er * .32); ctx.fillStyle = 'rgba(140,210,255,.85)'; ctx.fill(); ctx.restore(); }
    } else if (eyes === 'wide') {
      const r = er * 1.4; circle(ctx, x, y, r); fillStroke(ctx, '#fff', lw * .8);
      circle(ctx, x + look[0] * r * .35, y + look[1] * r * .35, r * .42); ctx.fillStyle = INK; ctx.fill();
      circle(ctx, x + look[0] * r * .35 - r * .13, y + look[1] * r * .35 - r * .14, r * .13); ctx.fillStyle = '#fff'; ctx.fill();
    } else if (eyes === 'happy') { ctx.beginPath(); ctx.arc(x, y + er * .4, er * .85, Math.PI * 1.12, Math.PI * 1.88); ctx.lineWidth = lw * 1.35; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (eyes === 'closed') { ctx.beginPath(); ctx.arc(x, y - er * .25, er * .8, Math.PI * .15, Math.PI * .85); ctx.lineWidth = lw * 1.15; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (eyes === 'squint') { line(ctx, x - er * .9, y - sx * er * .25, x + er * .9, y + sx * er * .25, lw * 1.3); }
    else if (eyes === 'star') { star5(ctx, x, y, er * 1.5, (o.t || 0) * 1.5, PAL.gold, lw * .6); }
    else if (eyes === 'heart') { heart(ctx, x, y, er * 1.05 * (1 + Math.sin((o.t || 0) * 12) * .06), '#FF4F7E', lw * .6); }
    else if (eyes === 'dizzy') { ctx.save(); ctx.translate(x, y); ctx.rotate((o.t || 0) * 6); ctx.beginPath(); for (let a = 0; a < 12; a += .3) ctx.lineTo(Math.cos(a) * a * er * .1, Math.sin(a) * a * er * .1); ctx.lineWidth = lw * .7; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
    else if (eyes === 'robux') { robuxCoin(ctx, x, y, er * 1.3, 0); }
  }
  if (L.glasses) { ctx.save(); ctx.lineWidth = lw * .75; ctx.strokeStyle = L.glasses;
    for (const sx of [-1, 1]) { circle(ctx, cx + sx * ex, ey, er * 1.55); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + sx * ex, ey, er * 1.25, 3.6, 4.3); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = lw * .5; ctx.stroke(); ctx.strokeStyle = L.glasses; ctx.lineWidth = lw * .75; }
    ctx.beginPath(); ctx.moveTo(cx - ex + er * 1.55, ey - er * .2); ctx.quadraticCurveTo(cx, ey - er * .6, cx + ex - er * 1.55, ey - er * .2); ctx.stroke(); ctx.restore(); }
  if (L.shades) { rrect(ctx, cx - ex - er * 1.6, ey - er * 1.1, ex * 2 + er * 3.2, er * 2, er * .6); fillStroke(ctx, '#1b1b28', lw); }
  // blush + freckles
  for (const sx of [-1, 1]) { ellipse(ctx, cx + sx * ex * 1.5, ey + er * 1.65, er * .78, er * .38); ctx.fillStyle = `rgba(255,105,120,${F.blush ? .6 : .26})`; ctx.fill(); }
  if (L.freckles) for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { circle(ctx, cx + sx * (ex * 1.3 + (i - 1) * er * .45), ey + er * (1.5 + (i % 2) * .3), er * .09); ctx.fillStyle = 'rgba(150,70,40,.6)'; ctx.fill(); }
  // mouth
  const my = ey + er * 2.55, talk = clamp(F.talk || 0);
  let m = F.mouth || 'smile';
  // visemes: loudness from the aligned voice picks open / round / wide shapes (deterministic per time)
  let vis = null;
  if (talk > .15 && ['smile', 'smug', 'flat', 'frown', 'wavy', 'soft', 'open'].includes(m)) {
    const v = vnoise((o.t || 0) * 9, o.seed || 1);
    if (m === 'frown') m = 'openSad'; else if (v > .4) vis = 'round'; else if (v < -.45 && talk < .7) vis = 'wide'; else m = 'open'; }
  if (vis === 'round') m = 'o';
  if (vis === 'wide') m = 'teeth';
  const mw = er * 1.55;
  if (L.beard) { ctx.beginPath(); ctx.moveTo(cx - mw * 1.05, my - er * .55); ctx.quadraticCurveTo(cx - mw * .5, my - er * 1.25, cx, my - er * .95); ctx.quadraticCurveTo(cx + mw * .5, my - er * 1.25, cx + mw * 1.05, my - er * .55);
    ctx.quadraticCurveTo(cx, my - er * .8, cx - mw * 1.05, my - er * .55); ctx.fillStyle = shade(L.hairCol, .12); ctx.fill(); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (m === 'smile') { ctx.beginPath(); ctx.arc(cx, my - er * .9, mw, Math.PI * .22, Math.PI * .78); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (m === 'soft') { ctx.beginPath(); ctx.arc(cx, my - er * .5, mw * .55, Math.PI * .25, Math.PI * .75); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (m === 'smug') { ctx.beginPath(); ctx.moveTo(cx - mw * .8, my - er * .1); ctx.quadraticCurveTo(cx + mw * .2, my + er * .4, cx + mw, my - er * .6); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (m === 'flat') { line(ctx, cx - mw * .55, my, cx + mw * .55, my, lw * 1.1); }
  else if (m === 'frown') { ctx.beginPath(); ctx.arc(cx, my + er * 1.1, mw * .75, Math.PI * 1.2, Math.PI * 1.8); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (m === 'wavy') { ctx.beginPath(); for (let i = 0; i <= 16; i++) { const k = i / 16; ctx.lineTo(cx - mw + k * mw * 2, my + Math.sin(k * TAU * 2) * er * .25); } ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (m === 'teeth') { rrect(ctx, cx - mw * .9, my - er * .45, mw * 1.8, er * .9, er * .3); fillStroke(ctx, '#fff', lw); for (let i = 1; i < 5; i++) line(ctx, cx - mw * .9 + i * mw * .36, my - er * .45, cx - mw * .9 + i * mw * .36, my + er * .45, lw * .5); line(ctx, cx - mw * .9, my, cx + mw * .9, my, lw * .5); }
  else if (m === 'o' || m === 'scream') { const r = m === 'o' ? er * .5 + talk * er * .3 : er * .95 + talk * er * .25; ellipse(ctx, cx, my, r * .85, r * 1.15); fillStroke(ctx, '#5B1A2B', lw); ellipse(ctx, cx, my + r * .55, r * .5, r * .35); ctx.fillStyle = '#FF7A93'; ctx.fill(); }
  else {
    const open = m === 'grin' || m === 'laugh' ? 1 : m === 'tongue' ? .7 : .35 + talk * .65;
    const w2 = mw * (m === 'laugh' ? 1.25 : 1.05), dep = er * (.6 + open * 1.4);
    ctx.save(); ctx.translate(cx, my - er * .55); ctx.beginPath();
    if (m === 'openSad') { ctx.moveTo(-w2 * .8, dep); ctx.quadraticCurveTo(0, -dep * .3, w2 * .8, dep); ctx.quadraticCurveTo(0, dep * 1.15, -w2 * .8, dep); }
    else { ctx.moveTo(-w2, 0); ctx.quadraticCurveTo(0, er * .25, w2, 0); ctx.quadraticCurveTo(w2 * .9, dep * 1.3, 0, dep * 1.3); ctx.quadraticCurveTo(-w2 * .9, dep * 1.3, -w2, 0); }
    ctx.closePath(); fillStroke(ctx, '#5B1A2B', lw);
    ctx.save(); ctx.clip();
    if (m !== 'openSad') { ctx.fillStyle = '#fff'; ctx.fillRect(-w2, -er * .2, w2 * 2, er * .45); }
    ellipse(ctx, m === 'tongue' ? w2 * .3 : 0, dep * 1.25, w2 * .55, dep * .5); ctx.fillStyle = '#FF7A93'; ctx.fill();
    ctx.restore(); ctx.restore();
  }
  if (F.tears) for (const sx of [-1, 1]) { const tl = F.tears; ctx.save(); ctx.globalAlpha = .9;
    ctx.beginPath(); ctx.moveTo(cx + sx * ex - er * .3, ey + er * .7); ctx.quadraticCurveTo(cx + sx * (ex + er * .2), ey + er * (1 + 3.5 * tl), cx + sx * ex + er * .1, ey + er * (1 + 4 * tl)); ctx.lineWidth = er * .55; ctx.strokeStyle = '#7CC7FF'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = er * .18; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke(); ctx.restore(); }
  if (F.sweat) sweatDrop(ctx, hx + hw * .92, hy + hh * .3 + ((o.t || 0) * 30 % 20), u * .03);
  if (F.anger) angerMark(ctx, hx + hw * .9, hy + hh * .12, u * .045 * (1 + Math.sin((o.t || 0) * 18) * .1));
}
function hollowFace(ctx, u, hw, hh, hx, hy, t) {
  ctx.save(); rrect(ctx, hx, hy, hw, hh, u * .07); ctx.clip();
  const g = ctx.createLinearGradient(0, hy, 0, hy + hh); g.addColorStop(0, '#0B0D17'); g.addColorStop(1, '#262B3F'); ctx.fillStyle = g; ctx.fillRect(hx, hy, hw, hh);
  const R = rng(Math.floor(t * 12)); for (let i = 0; i < 14; i++) { ctx.fillStyle = ['#22D3EE', '#E11D48', '#FACC15', '#fff'][i % 4]; ctx.globalAlpha = .5; const s = u * .018; ctx.fillRect(hx + R() * hw, hy + R() * hh, s, s); }
  ctx.globalAlpha = 1; ctx.restore();
  for (const sx of [-1, 1]) { glow(ctx, sx * hw * .2, hy + hh * .52, u * .07, 'rgba(160,240,255,.7)'); ellipse(ctx, sx * hw * .2, hy + hh * .52, u * .022, u * .032); ctx.fillStyle = '#E0FBFF'; ctx.fill(); }
}

// ---------- Button the dog ----------
// look: CAST.button; pose: 'sit' | 'stand' | 'run' | 'beg'; face: {eyes, mouth:'pant'|'smile'|'o'|'frown', ears:'up'|'down'}
function drawDog(ctx, o) {
  const L = o.look || CAST.button, u = o.s || 300, t = o.t || 0, F = o.face || {}, lw = Math.max(3, u * .022);
  const pose = o.pose || 'sit';
  ctx.save(); ctx.translate(o.x ?? 540, (o.y ?? 1500) + (o.bob || 0)); if (o.flip) ctx.scale(-1, 1);
  if (o.shadow !== false) { ellipse(ctx, 0, 0, u * .55, u * .08); ctx.fillStyle = 'rgba(20,18,50,.2)'; ctx.fill(); }
  const run = pose === 'run' ? Math.sin(t * 16) : 0, wag = Math.sin(t * (F.wag ?? 14)) * .5;
  const sit = pose === 'sit' || pose === 'beg';
  // tail
  ctx.save(); ctx.translate(-u * .42, sit ? -u * .2 : -u * .5); ctx.rotate(-.9 + wag); rrect(ctx, -u * .04, -u * .26, u * .08, u * .28, u * .04); fillStroke(ctx, L.body, lw); ctx.restore();
  // back legs + body
  if (sit) { cel(ctx, -u * .48, -u * .28, u * .4, u * .28, L.body, { r: u * .12, lw }); cel(ctx, -u * .24, -u * .62, u * .42, u * .5, L.body, { r: u * .12, lw, depth: u * .02 }); }
  else {
    for (const [lx, ph] of [[-u * .38, 0], [-u * .2, Math.PI], [u * .14, Math.PI], [u * .3, 0]]) { ctx.save(); ctx.translate(lx, -u * .26); ctx.rotate(run * .45 * Math.cos(ph)); cel(ctx, -u * .055, 0, u * .11, u * .27, L.body, { r: u * .04, lw }); ctx.restore(); }
    cel(ctx, -u * .48, -u * .52, u * .86, u * .32, L.body, { r: u * .13, lw, depth: u * .02 });
    ellipse(ctx, -u * .16, -u * .42, u * .12, u * .07); ctx.fillStyle = L.patch; ctx.globalAlpha = .85; ctx.fill(); ctx.globalAlpha = 1;
  }
  if (sit) for (const sx of [-1, 1]) { const lift = pose === 'beg' ? -u * .14 : 0; cel(ctx, u * (sx < 0 ? -.13 : .03), -u * .3 + lift, u * .11, u * .3, L.body, { r: u * .045, lw }); }
  // head
  const hx = sit ? u * -.0 : u * .3, hy = sit ? -u * 1.02 : -u * .9, hw = u * .58, hh = u * .44, tilt = (o.tilt || 0) + Math.sin(t * 1.7) * .03;
  ctx.save(); ctx.translate(hx, hy + hh / 2); ctx.rotate(tilt); ctx.translate(0, -hh / 2);
  const earUp = F.ears === 'up';
  for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * hw * .46, hh * .08); ctx.rotate(sx * (earUp ? -.35 : .32) + Math.sin(t * 6 + sx) * .05);
    rrect(ctx, -u * .075, earUp ? -u * .2 : -u * .02, u * .15, u * .3, u * .07); fillStroke(ctx, sx > 0 ? L.patch : '#E9D2AC', lw); ctx.restore(); }
  cel(ctx, -hw / 2, 0, hw, hh, L.body, { r: u * .12, lw, depth: u * .018 });
  // the eye patch (the reason he is called Button)
  ctx.save(); rrect(ctx, -hw / 2, 0, hw, hh, u * .12); ctx.clip(); ellipse(ctx, hw * .22, hh * .36, u * .12, u * .11, .3); ctx.fillStyle = L.patch; ctx.fill(); ctx.restore();
  // snout
  cel(ctx, -u * .15, hh * .5, u * .3, u * .19, '#FFF6E6', { r: u * .08, lw });
  ellipse(ctx, 0, hh * .58, u * .045, u * .03); ctx.fillStyle = L.nose; ctx.fill(); circle(ctx, -u * .015, hh * .565, u * .009); ctx.fillStyle = '#fff'; ctx.fill();
  const mt = F.mouth || 'pant';
  if (mt === 'pant' || mt === 'smile') { ctx.beginPath(); ctx.moveTo(-u * .05, hh * .74); ctx.quadraticCurveTo(0, hh * .8, 0, hh * .66); ctx.quadraticCurveTo(0, hh * .8, u * .05, hh * .74); ctx.lineWidth = lw * .7; ctx.strokeStyle = INK; ctx.stroke();
    if (mt === 'pant') { rrect(ctx, -u * .025, hh * .77, u * .05, u * .06 + Math.sin(t * 10) * u * .008, u * .025); fillStroke(ctx, '#FF7A93', lw * .5); } }
  else if (mt === 'o') { ellipse(ctx, 0, hh * .72, u * .025, u * .03); fillStroke(ctx, '#5B1A2B', lw * .5); }
  else if (mt === 'frown') { ctx.beginPath(); ctx.arc(0, hh * .78, u * .04, 3.5, 5.9); ctx.lineWidth = lw * .7; ctx.strokeStyle = INK; ctx.stroke(); }
  const blink = autoBlink(t, 2.2), ey = hh * .36, eyes = blink ? 'closed' : (F.eyes || 'normal');
  for (const sx of [-1, 1]) { const x = sx * hw * .2;
    if (eyes === 'normal' || eyes === 'sad') { glossEye(ctx, x, ey, u * .042, u * .05, F.look || [0, 0], '#6B3A1E', lw * .8, false, sx);
      if (eyes === 'sad') { ctx.save(); ctx.fillStyle = sx > 0 ? L.patch : L.body; ctx.translate(x, ey - u * .035); ctx.rotate(sx * .4); ctx.fillRect(-u * .07, -u * .06, u * .14, u * .06); ctx.restore(); } }
    else if (eyes === 'happy') { ctx.beginPath(); ctx.arc(x, ey + u * .015, u * .035, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); }
    else if (eyes === 'closed') line(ctx, x - u * .03, ey, x + u * .03, ey, lw * .8);
    else if (eyes === 'heart') heart(ctx, x, ey, u * .04, '#FF4F7E', lw * .5); }
  ctx.restore();
  // collar + patch tag
  const cy = sit ? -u * .6 : -u * .5, cx2 = sit ? 0 : u * .3;
  rrect(ctx, cx2 - u * .2, cy - u * .03, u * .4, u * .06, u * .03); fillStroke(ctx, L.collar, lw * .7);
  patchMark(ctx, cx2, cy + u * .06, u * .08, L.tagCol, .1, { star: false, lw: lw * .5 });
  ctx.restore();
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
  const sx = Math.max(.12, Math.abs(Math.cos(spin)));
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
  const hex = k => { const pts = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; pts.push([Math.cos(a) * r * k, Math.sin(a) * r * k]); } return pts; };
  path(ctx, hex(1)); fillStroke(ctx, '#f6b81a', r * .12, '#7a4a05');
  path(ctx, hex(.72)); fillStroke(ctx, '#ffd84a', r * .08, '#c98a10');
  ctx.save(); path(ctx, hex(.36)); ctx.lineWidth = r * .12; ctx.strokeStyle = '#c98a10'; ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ellipse(ctx, -r * .35, -r * .45, r * .22, r * .1, -.6); ctx.fill();
  ctx.restore();
}
// brand coin: round, stitched rim, star centre (use for in-house currency "Patch Coins")
function patchCoin(ctx, x, y, r, spin = 0) {
  const sx = Math.max(.12, Math.abs(Math.cos(spin)));
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
  circle(ctx, 0, 0, r); fillStroke(ctx, '#F5B50A', r * .12, '#7a4a05');
  circle(ctx, 0, 0, r * .74); fillStroke(ctx, '#FFD84A', r * .06, '#c98a10');
  stitch(ctx, () => circle(ctx, 0, 0, r * .86), 'rgba(122,74,5,.7)', r * .06, [r * .16, r * .12]);
  star5(ctx, 0, r * .02, r * .38, 0, '#FFF3B0', r * .07);
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ellipse(ctx, -r * .35, -r * .45, r * .22, r * .1, -.6); ctx.fill();
  ctx.restore();
}
function nameTag(ctx, x, y, str, size, dot) {
  ctx.save(); ctx.font = `600 ${size}px "${UIF}"`; const w = ctx.measureText(str).width + size * (dot ? 1.5 : .9);
  rrect(ctx, x - w / 2, y - size * .62, w, size * 1.24, size * .62); ctx.fillStyle = 'rgba(20,18,36,.55)'; ctx.fill();
  if (dot) { circle(ctx, x - w / 2 + size * .55, y, size * .24); fillStroke(ctx, dot, size * .07, '#fff'); }
  text(ctx, str, x + (dot ? size * .3 : 0), y + size * .04, size, '#fff', INK, 0, UIF, 600);
  ctx.restore();
}
