// shared helpers for lab demo reels: label bar + shot builder
const SHOTS = [], CUES = [], cue = (t, n, g = 1) => CUES.push([t, n, g]);
const CAPTION_STYLE = { y: 1250 }; const HUD = null;
function labelBar(ctx, title, sub, lt) {
  SCREEN(ctx); const k = easeOut(clamp(lt / .2));
  ctx.save(); ctx.translate(0, (1 - k) * -120); cpPanel(ctx, 40, 1660, 1000, sub ? 190 : 130, { r: 30 });
  text(ctx, title, 540, sub ? 1725 : 1727, 58, '#fff', INK, 0, TITLE, 400); if (sub) text(ctx, sub, 540, 1800, 32, UI.sub, INK, 0, UIF, 600); ctx.restore();
}
let _T = 0;
function demo(dur, title, sub, fn, tr = 'cut') { const s0 = _T; _T += dur; SHOTS.push({ start: s0, end: _T, tr, draw(ctx, lt, t) { const r = fn(ctx, lt, t) || {}; labelBar(ctx, title, sub, lt); r.capHide = true; return r; } }); }
// PROP INTERACTION DEMO — grip, press, pick up, drop, throw, hand-to-hand transfer, destroy, rebuild, duplicate, occlusion
const D = 2.0, FS = (x, y, u) => shotCam('fs', { x, y, u });
const sock = (c) => sockProp(c, 110, '#34D399', { rot: 0, stink: .6 });
demo(D, 'GRIP + HOLD', 'tablet sits in both hands, thumbs over the edge', (ctx, lt, t) => {
  const a = { id: 'p', look: CAST.pip, x: 540, y: 1470, s: 700, track: [[t - lt, 'gaming']], holdR: (c, u) => { upright(c); c.translate(-u * .15, 0); tabletProp(c, u * .5, u * .34, { side: 'back' }); } };
  stage(ctx, t, { set: 'pipRoom', cam: shotCam('ms', actorPos(Object.assign({ t }, a))), actors: [a], focus: { bg: 5 } }); });
demo(D, 'BUTTON PRESS', 'thumb jab drives the button state', (ctx, lt, t) => {
  const at = .6, a = { id: 'm', look: CAST.mom, x: 540, y: 1460, s: 700, track: [[t - lt, 'holdRemote'], [t - lt + .35, 'buttonPress', { at: .25, aR: -.2, eR: 1.5 }]] };
  a.holdR = (c, u) => { upright(c); deleteRemote(c, u * .3, { press: lt > at && lt < at + .25 ? 1 : 0, glow: lt > at ? Math.exp(-(lt - at) * 3) : 0, screen: lt > at ? 'DELETE' : 'READY' }); };
  stage(ctx, t, { set: 'kitchen', cam: punch(shotCam('mcu', actorPos(Object.assign({ t }, a)), { dy: 120 }), lt, at, .12), actors: [a], focus: { bg: 7 } }); if (lt > at) impactFlash(ctx, lt - at, '#FFE4E6', .35); });
demo(D, 'PICK UP', 'item on the floor → attached to the hand', (ctx, lt, t) => {
  const grab = .55, a = { id: 'p', look: CAST.pip, x: 540, y: 1470, s: 640, track: [[t - lt, 'idle'], [t - lt + .25, 'pickUp']] };
  if (lt > grab) a.holdR = (c, u) => { c.rotate(Math.PI); sock(c); };
  stage(ctx, t, { set: 'pipRoom', cam: shotCam('fs', { x: 540, y: 1470, u: 640 }), actors: [a], under: c => { if (lt <= grab) { contactShadow(c, 650, 1478, 60); c.save(); c.translate(650, 1440); c.rotate(1.3); sock(c); c.restore(); } } }); });
demo(D, 'DROP + BOUNCE', 'gravity, bounces, contact shadow', (ctx, lt, t) => {
  const rel = .45, a = { id: 'p', look: CAST.pip, x: 460, y: 1470, s: 640, track: [[t - lt, 'holdOut'], [t - lt + rel, 'drop', { at: 0 }]] };
  if (lt < rel) a.holdR = (c, u) => { upright(c); homework(c, u * .4, { n: 2 }); };
  const out = stage(ctx, t, { set: 'pipRoom', cam: shotCam('fs', { x: 540, y: 1470, u: 640 }), actors: [a], over: (c, o) => { if (lt < rel) return; const f = fallBounce(lt - rel, 1010, 1490, { spin: 3 }); contactShadow(c, 700, 1494, 120, 1490 - f.y); c.save(); c.translate(700, f.y); c.rotate(Math.min(.25, f.rot * .1)); homework(c, 256, { n: 2 }); c.restore(); if (f.landed) dust(c, 700, 1490, lt - rel - .35, .6); } });
  if (lt > rel + .35 && lt < rel + .5) { const [sx, sy] = shake(t, 8); } });
demo(D, 'THROW + CATCH', 'arc in world space, hands open/close on timing', (ctx, lt, t) => {
  const t0 = .45, fly = .55, k = clamp((lt - t0) / fly);
  const L = { id: 'l', look: CAST.leo, x: 250, y: 1460, s: 600, track: [[t - lt, 'idle'], [t - lt + t0 - .3, 'throwIt', { dir: 1 }]], holdR: lt < t0 ? (c, u) => { circle(c, 0, u * .05, u * .06); fillStroke(c, PAL.berry, 5); } : null };
  const P2 = { id: 'p', look: CAST.pip, x: 830, y: 1470, s: 560, flip: true, track: [[t - lt, 'idle'], [t - lt + t0 + fly - .2, 'reach', { dir: 1 }]], holdR: k >= 1 ? (c, u) => { circle(c, 0, u * .05, u * .065); fillStroke(c, PAL.berry, 5); } : null, lookAt: [500, 900] };
  stage(ctx, t, { set: 'backyard', cam: shotCam('two', actorPos(Object.assign({ t }, L)), { b: actorPos(Object.assign({ t }, P2)) }), actors: [L, P2], over: (c, o) => { if (k > 0 && k < 1 && o.l && o.p) { const x = lerp(330, 740, k), y = lerp(1010, 1080, k) - Math.sin(k * Math.PI) * 300; smear(c, cc => { circle(cc, x, y, 38); fillStroke(cc, PAL.berry, 5); }, 40, -20, 5); } } }); });
demo(2.6, 'HAND-TO-HAND TRANSFER', 'Mom → Pip → Mina, the remote follows real hand matrices', (ctx, lt, t) => {
  const m = { id: 'm', look: CAST.mom, x: 230, y: 1450, s: 600, track: [[t - lt, 'holdOut']] }, p = { id: 'p', look: CAST.pip, x: 560, y: 1470, s: 520, flip: true, track: [[t - lt, 'reach', { dir: 1 }], [t - lt + 1.2, 'holdOut']] }, mi = { id: 'mi', look: CAST.mina, x: 860, y: 1470, s: 470, flip: true, track: [[t - lt, 'idle'], [t - lt + 1.3, 'reach', { dir: 1 }]] };
  const seg = [[.5, .9, 'm', 'p'], [1.5, 1.9, 'p', 'mi']], R = c => deleteRemote(c, 150, {});
  const owner = lt < .5 ? 'm' : lt < .9 ? null : lt < 1.5 ? 'p' : lt < 1.9 ? null : 'mi';
  for (const a of [m, p, mi]) if (a.id === owner) a.holdR = c => { upright(c); R(c); };
  stage(ctx, t, { set: 'livingRoom', cam: { x: 540, y: 1100, z: 1.15 }, actors: [m, p, mi], over: (c, o) => { for (const [a, b, f, to] of seg) if (lt >= a && lt < b && o[f].handR && o[to].handR) { const M = lerpMatrix(o[f].handR, o[to].handR, ease((lt - a) / (b - a)), 160); c.save(); c.setTransform(M); upright(c, Math.sin((lt - a) * 12) * .4); R(c); c.restore(); } } }); });
demo(2.0, 'DESTROY: pixel delete', 'red lock-on → cells peel away', (ctx, lt, t) => {
  stage(ctx, t, { set: 'pipRoom', cam: { x: 540, y: 1300, z: 1.6 }, actors: [], under: c => { const k = clamp((lt - .7) / .7); drawMess(c, PIP_MESS.slice(0, 6), t, id => k); }, over: c => { if (lt < 1.2) reticle(c, 540, 1600, 160, lt - .1, { label: 'DELETE?' }); } }); });
demo(2.0, 'REBUILD: undo', 'blue cells fly back in', (ctx, lt, t) => {
  stage(ctx, t, { set: 'pipRoom', cam: { x: 540, y: 1300, z: 1.6 }, actors: [], under: c => { const k = clamp((lt - .3) / .9); drawMess(c, PIP_MESS.slice(0, 6), t, id => ({ k, rebuild: true })); }, over: c => shockwave(c, 540, 1500, lt - .2, { r: 1200 }) }); });
demo(2.0, 'DUPLICATE', 'one homework → five', (ctx, lt, t) => {
  const a = { id: 'p', look: CAST.pip, x: 540, y: 1520, s: 600, track: [[t - lt, 'idle'], [t - lt + .5, 'recoil']] };
  stage(ctx, t, { set: 'classroom', cam: { x: 540, y: 1150, z: 1.2 }, actors: [a], over: c => { c.save(); c.translate(540, 700); duplicate(c, cc => homework(cc, 220, { n: 2 }), 5, clamp((lt - .3) / .5), 170); c.restore(); if (lt > .3) poof(c, 540, 900, lt - .3, .8); } }); });
demo(2.0, 'OCCLUSION', 'blanket + desk sit IN FRONT of the actor', (ctx, lt, t) => {
  const a = { id: 'p', look: CAST.pip, x: 540, y: 1700, s: 760, track: [[t - lt, 'gaming']], holdR: (c, u) => { upright(c); c.translate(-u * .15, 0); tabletProp(c, u * .5, u * .34, { side: 'back', glow: 1 }); } };
  const cam = { x: 540, y: 1200, z: 1.15 }; stage(ctx, t, { set: 'pipRoom', cam, opts: { mood: 'night' }, actors: [a], fg: false, over: c => blanketFG(c, cam, t, { y: 1560 }), mood: ['night', .75] }); });
