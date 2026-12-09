// ======================================================================
//  EP02 — "What If Your MOM Had a Real-Life DELETE Button?"  (Curious Patch Engine V2)
//  33 shots / ~37.5 s. Every time comes from the voice: at('word', n). Narrative beats live in timeline.json.
//  Shot pattern: stage({set, cam, actors, under, over}) -> screen-space UI / VFX
// ======================================================================
const CAPTION_STYLE = { y: 1250, size: 96,
  colors: { delete: '#FB7185', deletes: '#FB7185', homework: '#60A5FA', socks: '#4ADE80', gone: '#FACC15', eighteen: '#FB7185', hours: '#FB7185', roblox: '#FACC15', undo: '#7DD3FC', mina: '#34D399', bedtime: '#C4B5FD', mom: '#FDBA74', tablet: '#7DD3FC', amazing: '#FACC15', disappears: '#FB7185' },
  upper: ['delete', 'gone', 'undo', 'eighteen', 'roblox'] };
const HUD = null;
const CUES = []; const cue = (t, n, g = 1) => CUES.push([t, n, g]);
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw });
const talk = (t, a, b) => t >= a && t <= b ? ampAt(t) : 0;
const A = (w, n = 1) => at(w, n), E = (w, n = 1) => at(w, n, 'e');
const LINE_T = i => [LINE(i), LINE(i, 'e')];
const say = (t, i) => { const [a, b] = LINE_T(i); return talk(t, a - .03, b + .05); };
// cast builders (feet positions in Pip's room: floor starts at y 1120)
const pip = o => Object.assign({ id: 'pip', look: CAST.pip, x: 700, y: 1480, s: 600 }, o);
const mom = o => Object.assign({ id: 'mom', look: CAST.mom, x: 300, y: 1470, s: 680 }, o);
const mina = o => Object.assign({ id: 'mina', look: CAST.mina, x: 520, y: 1490, s: 560 }, o);
const dog = o => Object.assign({ id: 'dog', x: 860, y: 1560, s: 260, draw: (c, a) => drawDog(c, a) }, o);
const pos = (a, t) => actorPos(Object.assign({ t }, a));
const remoteUp = st => (c, u) => { upright(c, st.rot || 0); deleteRemote(c, u * (st.k || .3), st); };
const remoteAim = st => (c, u) => { c.rotate(Math.PI); c.translate(0, -u * .05); deleteRemote(c, u * (st.k || .3), st); };
const tabletBack = (o = {}) => (c, u) => { upright(c); c.translate(-u * .15, 0); tabletProp(c, u * .5, u * .34, Object.assign({ side: 'back' }, o)); };
const HW = { x: 830, y: 960 };            // homework on Pip's desk (world)
// state of the room mess over the whole episode: deleted at "Gone!", rebuilt during "flying back"
const messState = (t, id) => {
  const del = A('gone') - .05, reb = A('everything') + .15;
  if (id === 'sock1' || id === 'sock2') { if (t < A('socks') - .1) return 0; if (t < reb) return clamp((t - (A('socks') - .1)) / .5); }
  if (t < del) return 0; if (t < reb) return clamp((t - del) / .45);
  if (id.startsWith('sock')) return t < A('socks', 2) ? 1 : 0;        // socks come back on their own beat (rain)
  return { k: clamp((t - reb - (id.length % 4) * .06) / .55), rebuild: true };
};
const mess = t => c => drawMess(c, PIP_MESS, t, id => messState(t, id));
const hwState = t => { const d = A('homework'), r = A('homework', 2); if (t < d) return 0; if (t < r) return clamp((t - d) / .5); return 'back'; };
const deskHomework = (t, n = 2) => c => { const st = hwState(t); if (st === 'back') return; c.save(); c.translate(HW.x, HW.y); pixelDissolve(c, st, cc => homework(cc, 230, { n }), [-130, -260, 260, 270]); c.restore(); };
// screen-space remote insert: a forearm from the bottom, the remote fills the frame, the thumb drives a button
function remoteInsert(ctx, lt, t, o) {
  const L = o.look || CAST.mom, press = o.pressAt != null ? clamp(1 - Math.abs(lt - o.pressAt) / .12) : 0, sleeve = L.sleeve || L.shirt;
  ctx.save(); SCREEN(ctx); ctx.translate(560 + vnoise(t, 1) * 6, (o.y ?? 900) + vnoise(t * .8, 2) * 6); ctx.rotate((o.rot ?? -.08) + vnoise(t * .5, 3) * .01);
  if (o.glowK) glow(ctx, 0, -80, 760, `rgba(${o.undo ? '56,189,248' : '255,45,85'},${.45 * o.glowK})`);
  cel(ctx, -150, 380, 300, 1100, sleeve, { r: 60, lw: 10, shadeK: .2 });                                       // forearm
  rrect(ctx, -160, 360, 320, 70, 20); fillStroke(ctx, shade(sleeve, -.12), 8);                                  // cuff
  cel(ctx, -210, 120, 420, 300, L.skin, { r: 90, lw: 10, shadeK: .16 });                                       // palm wrapped round the base
  deleteRemote(ctx, 1000, { press: o.undo ? 0 : press, undo: o.undo ? press : 0, glow: o.glowK || 0, screen: o.screen });
  for (let i = 0; i < 3; i++) { rrect(ctx, -235, 160 + i * 70, 90, 66, 30); fillStroke(ctx, L.skin, 8); }          // fingers round the side
  const ty = o.undo ? 270 : -80, tp = o.pressAt != null ? (lt < o.pressAt ? lerp(-150, 0, easeIn(clamp((lt - o.pressAt + .35) / .35))) : lerp(0, -60, easeOut(clamp((lt - o.pressAt - .12) / .3)))) : -150;
  ctx.save(); ctx.translate(175 + (ty < 0 ? -60 : -40), ty + tp); ctx.rotate(-.75); rrect(ctx, -70, -150, 140, 330, 70); fillStroke(ctx, L.skin, 10);
  rrect(ctx, -44, -130, 88, 80, 30); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill(); ctx.restore();       // thumb + nail
  ctx.restore();
}
// sound
cue(A('what') + .42, 'click', 1); cue(A('what') + .44, 'glitch', .55);
cue(A('homework') - .05, 'glitch', .7); cue(A('homework') + .1, 'stamp', .7);
cue(A('amazing'), 'sparkle', .6);
cue(A('deletes', 2) + .1, 'click', .7); cue(A('socks') - .1, 'glitch', .6); cue(A('socks') + .45, 'boing', .5);
cue(A('gone'), 'crash', .5); cue(A('gone') + .05, 'glitch', .8); cue(A('gone') + .3, 'sparkle', .7);
cue(A('screen') - .1, 'pop', .5); cue(A('eighteen'), 'error', .7); cue(A('eighteen') + .5, 'impact', .6);
cue(A('tap'), 'click', 1); cue(A('disappears') - .05, 'glitch', .9);
cue(A('mom', 2), 'slowmo', .3);
cue(A('grab') + .05, 'whoosh', .6); cue(A('undo') - .05, 'click', 1); cue(A('undo') + .05, 'whooshUp', .7);
cue(A('everything') + .1, 'sparkle', .8); cue(A('tablet', 2) + .1, 'pop', .7); cue(A('socks', 2) + .1, 'boing', .6); cue(A('socks', 2) + .3, 'boing', .5);
cue(A('even') + .72, 'impact', .9); cue(A('even') + .74, 'crash', .5);
cue(A('quietly'), 'pop', .3); cue(A('remote') + .1, 'click', .5);
cue(A('bedtime') - .1, 'ding', .45); cue(A('nice') - .1, 'whoosh', .5); cue(A('deletes', 3) + .3, 'click', 1); cue(A('button', 3) + .05, 'glitch', .8); cue(A('button', 3) + .25, 'crash', .4);

// ---------------- ACT 1 · HOOK ----------------
// 1 ECU: Mom's thumb slams DELETE (action inside 0.5 s)
S(0, A('mom') - .02, 'cut', (ctx, lt, t) => {
  pipRoom(ctx, { x: 540, y: 900, z: 1.4 }, t, { dof: 18, mood: 'evening' }); moodGrade(ctx, 'evening', .5);
  remoteInsert(ctx, lt, t, { look: CAST.mom, pressAt: .42, glowK: lt > .42 ? 1 : 0, screen: lt > .42 ? 'DELETE' : 'READY', y: 820 });
  if (lt > .42) impactFlash(ctx, lt - .42, '#FFE4E6', .4);
  return { capY: 1640, shake: lt > .42 && lt < .6 ? 14 : 0 };
});
// 2 LOW ANGLE: Mom aims it — power
S(A('mom') - .02, A('real-life') - .02, 'cut', (ctx, lt, t) => {
  const m = mom({ x: 540, y: 1470, track: [[t - lt, 'aim', { dir: -1 }]], face: { eyes: 'normal', mouth: 'smug', brows: 'one' }, holdR: remoteAim({ glow: 1, screen: 'DELETE' }) });
  stage(ctx, t, { set: 'pipRoom', opts: { mood: 'evening' }, cam: camKeys(lt, [[0, shotCam('low', pos(m, t), { zoom: 1.1 })], [1, shotCam('low', pos(m, t), { zoom: 1.2 })]]), actors: [m], focus: { bg: 4 }, mood: ['evening', .4] });
  return { capY: 1640 };
});
// 3 REVERSE: the red lock lands on Pip → gasp
S(A('real-life') - .02, A('first') - .05, 'cut', (ctx, lt, t) => {
  const p = pip({ x: 560, track: [[t - lt, 'gaming'], [t - lt + .45, 'bigGasp']], holdR: lt < .45 ? tabletBack() : null });
  stage(ctx, t, { set: 'pipRoom', cam: punch(shotCam('ms', pos(p, t)), lt, .45, .2), actors: [p], under: mess(t), over: c => reticle(c, 560, 1290, 120, lt - .05, { label: false }), focus: { bg: 4 } });
  return { capY: 1640 };
});
// ---------------- ACT 2 · THE FUN PART ----------------
// 4 INSERT: homework on the desk, lock-on
S(A('first') - .05, A('homework') - .12, 'cut', (ctx, lt, t) => {
  const cam = camKeys(lt, [[0, { x: HW.x - 40, y: HW.y - 150, z: 2.3 }], [.9, { x: HW.x - 40, y: HW.y - 160, z: 2.5 }]]);
  stage(ctx, t, { set: 'pipRoom', cam, actors: [], under: deskHomework(t, 3), over: c => reticle(c, HW.x, HW.y - 150, 120, lt - .15, { label: 'HOMEWORK' }), focus: { bg: 6 } });
  return { capY: 1500 };
});
// 5 the homework pixel-dissolves, DELETED stamp
S(A('homework') - .12, A('wait') - .05, 'cut', (ctx, lt, t) => {
  stage(ctx, t, { set: 'pipRoom', cam: shakeCam({ x: HW.x - 40, y: HW.y - 170, z: 2.5 }, t, A('homework'), 10), actors: [], under: deskHomework(t, 3), focus: { bg: 6 } });
  slamText(ctx, 540, 640, 'DELETED', t - A('homework') - .25, { size: 130 });
  return { capY: 1500 };
});
// 6 ECU Pip: "Wait..." double take
S(A('wait') - .05, A('this') - .05, 'cut', (ctx, lt, t) => {
  const p = pip({ x: 540, track: [[t - lt, 'doubleTake', { away: .5 }]], talk: say(t, 2) });
  stage(ctx, t, { set: 'pipRoom', cam: shotCam('cu', pos(p, t), { zoom: 1.1 }), actors: [p], focus: { bg: 10 } });
  return { capY: 1620 };
});
// 7 LOW: "this is amazing!" fist pump, star eyes
S(A('this') - .05, A('then') - .05, 'cut', (ctx, lt, t) => {
  const p = pip({ x: 540, track: [[t - lt, 'fistPump']], face: { eyes: 'star', mouth: 'laugh' }, talk: say(t, 2) });
  stage(ctx, t, { set: 'pipRoom', cam: shotCam('low', pos(p, t), { zoom: 1.05 }), actors: [p], under: mess(t), over: c => sparkles(c, 540, 1000, 380, lt, 12, 4), focus: { bg: 3 } });
  return { capY: 1660 };
});
// 8 FLOOR LEVEL: dirty socks + Button sniffing, lock-on
S(A('then') - .05, A('socks') + .55, 'cut', (ctx, lt, t) => {
  const cam = camKeys(lt, [[0, { x: 540, y: 1420, z: 1.5, pitch: -1 }], [1.6, { x: 560, y: 1440, z: 1.62, pitch: -1 }]]);
  const d = dog({ x: 560, y: 1660, s: 360, pose: 'stand', flip: true, face: { mouth: t > A('socks') + .2 ? 'o' : 'pant', ears: t > A('socks') + .2 ? 'up' : 'down', eyes: 'normal' }, tilt: t > A('socks') + .2 ? .25 : 0 });
  stage(ctx, t, { set: 'pipRoom', cam, actors: [d], under: c => drawMess(c, PIP_MESS.filter(m => ['sock1', 'sock2', 'toy2', 'paper1', 'ctrl'].includes(m.id)), t, id => messState(t, id)),
    over: c => { if (t < A('socks') + .1) { reticle(c, 250, 1520, 90, t - A('deletes', 2), { label: 'SOCK' }); reticle(c, 830, 1580, 90, t - A('deletes', 2) - .1, { label: false }); }
      if (t > A('socks') + .2) exclaim(c, 880, 1250, t - A('socks') - .2, '?', PAL.cobalt); }, focus: { bg: 6 } });
  return { capY: 1700 };
});
// 9 WIDE: the messy room (Mom at the edge with the remote)
S(A('socks') + .55, A('gone') - .08, 'cut', (ctx, lt, t) => {
  const m = mom({ x: 190, track: [[t - lt, 'aim', { dir: 1 }]], holdR: remoteAim({}), face: { eyes: 'normal', mouth: 'smug', brows: 'one' } });
  const p = pip({ x: 700, track: [[t - lt, 'shrug']], face: { eyes: 'normal', mouth: 'wavy' } });
  stage(ctx, t, { set: 'pipRoom', cam: camKeys(lt, [[0, { x: 560, y: 1150, z: 1.0 }], [1.2, { x: 560, y: 1160, z: 1.06 }]]), actors: [m, p], under: mess(t) });
});
// 10 WIDE: delete blast — the room goes spotless
S(A('gone') - .08, A('but') - .06, 'cut', (ctx, lt, t) => {
  const g = A('gone') - .05;
  const m = mom({ x: 190, track: [[t - lt, 'buttonPress', { at: .05, aR: 1.3, eR: .15 }]], holdR: remoteAim({ press: 1, glow: 1, screen: 'DELETE' }) });
  const p = pip({ x: 700, track: [[t - lt, 'recoil', { dir: 1 }], [t - lt + .5, 'cheer']] });
  stage(ctx, t, { set: 'pipRoom', cam: shakeCam({ x: 560, y: 1160, z: 1.06 }, t, g, 16), actors: [m, p], under: mess(t), over: c => { shockwave(c, 300, 1080, t - g, { col: '#FF2D55', r: 1700 }); if (t > g + .35) sparkles(c, 560, 1500, 520, t - g, 14, 9); } });
});
// ---------------- ACT 3 · COMPLICATION ----------------
// 11 OTS: over Mom's shoulder, Pip is gaming
S(A('but') - .06, A('screen') - .1, 'cut', (ctx, lt, t) => {
  const p = pip({ x: 640, track: [[t - lt, 'gaming']], holdR: tabletBack({ glow: 1 }), face: { eyes: 'normal', mouth: 'grin', look: [0, .6] } });
  stage(ctx, t, { set: 'pipRoom', cam: shotCam('ots', pos(p, t), { side: -1 }), actors: [p], focus: { bg: 5 } });
  otsShoulder(ctx, CAST.mom, t, { side: -1 });
  return { capY: 1250 };
});
// 12 DEVICE POV: the screen-time counter climbs
S(A('screen') - .1, A('eighteen') - .06, 'cut', (ctx, lt, t) => {
  pipRoom(ctx, { x: 540, y: 960, z: 1.2 }, t, { dof: 14 });
  const h = lerp(2, 18, easeIn(clamp(lt / .75)));
  povDevice(ctx, lt, t, { look: CAST.mom, screen: (c, x, y, w, hh) => screenTimeScreen(c, x, y, w, hh, h, lt), y: 860 });
  return { capY: 1560 };
});
// 13 CU Mom: "Eighteen hours?!"
S(A('eighteen') - .06, A('one') - .06, 'cut', (ctx, lt, t) => {
  const m = mom({ x: 540, track: [[t - lt, 'recoil', { dir: -1 }], [t - lt + .25, 'hipsAngry']], face: { eyes: lt < .3 ? 'wide' : 'angry', mouth: lt < .3 ? 'scream' : 'teeth', anger: lt > .3, brows: lt < .3 ? 'up' : 'angry' }, talk: say(t, 6) });
  stage(ctx, t, { set: 'pipRoom', cam: punch(shotCam('cu', pos(m, t)), lt, .02, .25), actors: [m], focus: { bg: 10 }, mood: ['sad', .25] });
  counterChip(ctx, 540, 240, 'SCREEN TIME', '18h 00m', { danger: true, k: pop(lt, .05) });
  return { capY: 1640 };
});
// 14 INSERT: one tap
S(A('one') - .06, A('your', 6) - .05, 'cut', (ctx, lt, t) => {
  pipRoom(ctx, { x: 540, y: 900, z: 1.4 }, t, { dof: 18 }); moodGrade(ctx, 'sad', .3);
  remoteInsert(ctx, lt, t, { look: CAST.mom, pressAt: A('tap') - (A('one') - .06), glowK: t > A('tap') ? 1 : 0, screen: 'DELETE', y: 820, rot: .06 });
  return { capY: 1640, shake: t > A('tap') && t < A('tap') + .15 ? 10 : 0 };
});
// 15 MS: the tablet dissolves out of Pip's hands
S(A('your', 6) - .05, A('mom', 2) - .08, 'cut', (ctx, lt, t) => {
  const k = clamp((t - A('disappears') + .05) / .6), p = pip({ x: 560, track: [[t - lt, 'gaming'], [A('disappears') + .55, 'gasp']] });
  p.holdR = k < 1 ? (c, u) => { upright(c); c.translate(-u * .15, 0); pixelDissolve(c, k, cc => tabletProp(cc, u * .5, u * .34, { side: 'back' }), [-u * .27, -u * .36, u * .54, u * .38]); } : null;
  if (k >= 1) p.face = { eyes: 'wide', mouth: 'o' };
  stage(ctx, t, { set: 'pipRoom', cam: shotCam('ms', pos(p, t), { dy: 40 }), actors: [p], over: c => { if (t < A('disappears')) reticle(c, 560, 1100, 150, lt, { label: 'TABLET' }); }, focus: { bg: 5 } });
  return { capY: 1640 };
});
// 16 ECU: "MOM!"
S(A('mom', 2) - .08, A('my') - .04, 'cut', (ctx, lt, t) => {
  const p = pip({ x: 540, track: [[t - lt, 'panic']], face: { eyes: 'wide', mouth: 'scream', brows: 'up', tears: .3 }, talk: say(t, 8) });
  stage(ctx, t, { set: 'pipRoom', cam: shakeCam(shotCam('ecu', pos(p, t)), t, t - lt, 16, .3), actors: [p], focus: { bg: 14 } });
  return { capY: 1640 };
});
// 17 DUTCH two-shot: "My Roblox!" — Pip reaches, Mom holds it away
S(A('my') - .04, A('you', 1) - .06, 'cut', (ctx, lt, t) => {
  const m = mom({ x: 300, track: [[t - lt, 'holdOut']], flip: true, holdR: remoteUp({}), face: { eyes: 'normal', mouth: 'smug', brows: 'one' } });
  const p = pip({ x: 760, flip: true, track: [[t - lt, 'reach', { dir: 1 }]], face: { eyes: 'sad', mouth: 'openSad', tears: .5 }, talk: say(t, 8) });
  stage(ctx, t, { set: 'pipRoom', cam: shotCam('two', pos(m, t), { b: pos(p, t) }), actors: [m, p], focus: { bg: 4 } });
  return { capY: 1660 };
});
// 18 TWO-SHOT: Pip grabs the remote (real hand-to-hand transfer)
S(A('you', 1) - .06, A('press') - .1, 'cut', (ctx, lt, t) => {
  const g = A('grab') + .02, f = .3, k = (t - g) / f;
  const m = mom({ x: 330, track: [[t - lt, 'holdOut'], [g + .2, 'recoil', { dir: -1 }]], face: k > 1 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'normal', mouth: 'smug' }, holdR: k < 0 ? remoteUp({}) : null });
  const p = pip({ x: 720, flip: true, track: [[t - lt, 'idle'], [g - .12, 'grab', { dir: 1 }], [g + .4, 'holdRemote']], holdR: k >= 1 ? remoteUp({}) : null, face: { eyes: 'angry', mouth: 'teeth' } });
  stage(ctx, t, { set: 'pipRoom', cam: punch(shotCam('two', pos(m, t), { b: pos(p, t), zoom: 1.08 }), lt, g - (t - lt), .1), actors: [m, p],
    over: (c, o) => { if (k >= 0 && k < 1 && o.mom.handR && o.pip.handR) { c.save(); c.setTransform(lerpMatrix(o.mom.handR, o.pip.handR, ease(k), 80)); upright(c, k * 6); deleteRemote(c, 680 * .3, {}); c.restore(); } }, focus: { bg: 4 } });
});
// 19 INSERT: Pip's thumb on UNDO
S(A('press') - .1, A('everything') - .05, 'cut', (ctx, lt, t) => {
  pipRoom(ctx, { x: 540, y: 900, z: 1.4 }, t, { dof: 18 });
  const pa = A('undo') - (A('press') - .1);
  remoteInsert(ctx, lt, t, { look: CAST.pip, undo: true, pressAt: pa, glowK: lt > pa ? 1 : 0, screen: 'UNDO', y: 800, rot: -.1 });
  if (lt > pa) impactFlash(ctx, lt - pa, '#E0F2FE', .4);
  return { capY: 1660 };
});
// ---------------- ACT 4 · CONSEQUENCES ----------------
// 20 WIDE: blue undo wave — everything flies back
S(A('everything') - .05, A('your', 7) - .05, 'cut', (ctx, lt, t) => {
  const r0 = A('everything') + .1;
  const p = pip({ x: 640, track: [[t - lt, 'buttonPress', { at: .05, aR: 1.2, eR: .2 }], [t - lt + .5, 'cheer']], holdR: remoteAim({ undo: 1, screen: 'UNDO', glow: 1 }) });
  stage(ctx, t, { set: 'pipRoom', cam: shakeCam({ x: 560, y: 1160, z: 1.04 }, t, r0, 12), actors: [p], under: mess(t), over: c => shockwave(c, 640, 1100, t - r0, { r: 1800, d: .8 }) });
});
// 21 MS: the tablet flies back into his hands
S(A('your', 7) - .05, A('your', 8) - .05, 'cut', (ctx, lt, t) => {
  const tb = A('tablet', 2), k = clamp((t - tb + .1) / .45);
  const p = pip({ x: 560, track: [[t - lt, 'reach', { dir: 1 }], [tb + .3, 'gaming']], face: k >= 1 ? { eyes: 'heart', mouth: 'grin', blush: true } : { eyes: 'wide', mouth: 'o' } });
  if (k >= 1) p.holdR = tabletBack({ glow: 1 });
  stage(ctx, t, { set: 'pipRoom', cam: shotCam('ms', pos(p, t)), actors: [p], over: c => { if (k > 0 && k < 1) { const x = lerp(1200, 620, easeOut(k)), y = lerp(1500, 1280, easeOut(k)); smear(c, cc => { cc.save(); cc.translate(x, y); cc.rotate((1 - k) * 4); tabletProp(cc, 260, 176, { side: 'back' }); cc.restore(); }, 90, 40, 6); } }, focus: { bg: 5 } });
  return { capY: 1660 };
});
// 22 socks rain down on Pip (falling physics), Button catches one
S(A('your', 8) - .05, A('even') - .05, 'cut', (ctx, lt, t) => {
  const s0 = A('socks', 2) - .15;
  const p = pip({ x: 520, track: [[t - lt, 'idle'], [s0 + .3, 'recoil', { dir: -1 }]], face: t > s0 + .3 ? { eyes: 'squint', mouth: 'wavy' } : { eyes: 'normal', mouth: 'smile', look: [0, -.8] } });
  const d = dog({ x: 840, y: 1560, s: 280, pose: t > s0 + .5 ? 'beg' : 'sit', face: { mouth: 'pant', eyes: t > s0 + .5 ? 'happy' : 'normal' } });
  stage(ctx, t, { set: 'pipRoom', cam: { x: 600, y: 1170, z: 1.25 }, actors: [p, d], over: c => {
    [[440, 0, '#34D399'], [610, .1, '#FB7185'], [520, .2, '#34D399'], [760, .14, '#FB7185'], [860, .26, '#34D399']].forEach(([x, dl, col], i) => {
      const f = fallBounce(t - s0 - dl, 400, i === 4 ? 1280 : 1520, { e: .32, spin: 7 }); if (t < s0 + dl) return;
      if (f.landed) contactShadow(c, x, (i === 4 ? 1280 : 1520) + 8, 50); c.save(); c.translate(x, f.y); c.rotate(f.rot); sockProp(c, 110, col, { stink: .6, t }); c.restore(); });
  } });
  return { capY: 1660 };
});
// 23 LOW ANGLE: a giant homework tower slams down
S(A('even') - .05, A('wait', 2) - .05, 'cut', (ctx, lt, t) => {
  const h0 = A('even') + .1, f = fallBounce(t - h0, 200, 1200, { e: .18, spin: 0 });
  const p = pip({ x: 360, y: 1520, track: [[t - lt, 'idle'], [h0 + .35, 'recoil', { dir: -1 }]], face: t > h0 + .35 ? { eyes: 'wide', mouth: 'scream' } : { eyes: 'normal', mouth: 'smile' } });
  stage(ctx, t, { set: 'pipRoom', cam: shakeCam({ x: 600, y: 1000, z: 1.0, pitch: -1 }, t, h0 + .3, 22), actors: [p], over: c => {
    if (t < h0) return; contactShadow(c, 760, 1210, 220, 1200 - f.y); c.save(); c.translate(760, f.y); homework(c, 360, { n: 9, title: 'ALL HW' }); c.restore();
    if (f.landed) { dust(c, 760, 1210, t - h0 - .3, 1.4); comicBurst(c, 820, 420, 160, t - h0 - .3, 'THUD!', { fill: PAL.cobalt }); } } });
});
// 24 CU: "Wait... not the homework!" facepalm
S(A('wait', 2) - .05, A('then', 3) - .08, 'cut', (ctx, lt, t) => {
  const p = pip({ x: 540, track: [[t - lt, 'doubleTake', { away: -.5 }], [A('not') - .05, 'facepalm']], talk: say(t, 11) });
  stage(ctx, t, { set: 'pipRoom', cam: camKeys(lt, [[0, shotCam('cu', pos(p, t))], [1.8, shotCam('cu', pos(p, t), { zoom: 1.12 })]]), actors: [p], focus: { bg: 10 } });
  return { capY: 1640 };
});
// ---------------- ACT 5 · TWIST ----------------
// 25 WIDE: Mina sneaks in; the remote lies on the bed
S(A('then', 3) - .08, A('picks') - .1, 'cut', (ctx, lt, t) => {
  const mi = mina({ x: 120, track: [[t - lt, 'sneak', { dir: 1 }]] });
  stage(ctx, t, { set: 'pipRoom', cam: { x: 420, y: 1180, z: 1.15 }, actors: [mi], under: c => { c.save(); c.translate(420, 1430); c.rotate(1.35); deleteRemote(c, 190, {}); c.restore(); contactShadow(c, 420, 1450, 70); } });
  return { capY: 1660 };
});
// 26 INSERT-ish: Mina picks it up
S(A('picks') - .1, A('can') - .06, 'cut', (ctx, lt, t) => {
  const g = A('remote') - .05, mi = mina({ x: 340, track: [[t - lt, 'pickUp', { dir: 1 }]], face: { eyes: 'normal', mouth: 'smug', look: [.6, .6] } });
  if (t > g) mi.holdR = remoteUp({ k: .36 });
  stage(ctx, t, { set: 'pipRoom', cam: { x: 420, y: 1300, z: 1.9 }, actors: [mi], under: c => { if (t <= g) { c.save(); c.translate(420, 1430); c.rotate(1.35); deleteRemote(c, 190, {}); c.restore(); contactShadow(c, 420, 1450, 70); } }, focus: { bg: 7 } });
  return { capY: 1660 };
});
// 27 CU Mina: "Can I delete bedtime?" — bedtime clock gets locked
S(A('can') - .06, A('mom', 3) - .1, 'cut', (ctx, lt, t) => {
  const mi = mina({ x: 540, track: [[t - lt, 'holdRemote', { at: [.16, -.46] }]], holdR: remoteUp({ k: .34 }), face: { eyes: 'sparkle', mouth: 'smile', blush: true, look: [.4, -.2] }, talk: say(t, 13), tilt: .08 });
  stage(ctx, t, { set: 'minaRoom', opts: { mood: 'night' }, cam: shotCam('mcu', pos(mi, t)), actors: [mi], focus: { bg: 8 }, mood: ['night', .35] });
  SCREEN(ctx); const k = pop(t, A('bedtime') - .1); if (k > 0) { ctx.save(); ctx.translate(820, 380); ctx.scale(k, k); wallClock(ctx, 0, 0, 90, 8); text(ctx, 'BEDTIME', 0, 130, 40, '#C4B5FD', INK, 9, TITLE, 400); ctx.restore(); reticle(ctx, 820, 380, 110, t - A('bedtime'), { label: false }); }
  return { capY: 1660 };
});
// 28 LOW: Mom smiles
S(A('mom', 3) - .1, A('nice') - .08, 'cut', (ctx, lt, t) => {
  const m = mom({ x: 540, track: [[t - lt, 'smugArms']], face: { eyes: 'happy', mouth: 'smug', brows: 'one' } });
  stage(ctx, t, { set: 'minaRoom', opts: { mood: 'night' }, cam: camKeys(lt, [[0, shotCam('low', pos(m, t), { zoom: .95, dy: -60 })], [1.3, shotCam('low', pos(m, t), { zoom: 1.05, dy: -60 })]]), actors: [m], focus: { bg: 6 }, mood: ['night', .3] });
  return { capY: 1660 };
});
// 29 TWO-SHOT: "Nice try." — Mom plucks the remote from Mina
S(A('nice') - .08, A('and', 2) - .05, 'cut', (ctx, lt, t) => {
  const g = A('nice') + .05, k = (t - g) / .3;
  const m = mom({ x: 330, track: [[t - lt, 'grab', { dir: 1 }], [g + .35, 'holdRemote']], holdR: k >= 1 ? remoteUp({}) : null, talk: say(t, 15), face: { eyes: 'happy', mouth: 'smug' } });
  const mi = mina({ x: 740, flip: true, track: [[t - lt, 'holdOut'], [g + .3, 'embarrassed']], holdR: k < 0 ? remoteUp({}) : null });
  stage(ctx, t, { set: 'minaRoom', opts: { mood: 'night' }, cam: shotCam('two', pos(m, t), { b: pos(mi, t) }), actors: [m, mi], mood: ['night', .3],
    over: (c, o) => { if (k >= 0 && k < 1 && o.mom.handR && o.mina.handR) { c.save(); c.setTransform(lerpMatrix(o.mina.handR, o.mom.handR, ease(k), 60)); upright(c); deleteRemote(c, 190, {}); c.restore(); } } });
  return { capY: 1660 };
});
// 30 INSERT: she turns the remote on itself — lock-on
S(A('and', 2) - .05, A('delete', 3) - .05, 'cut', (ctx, lt, t) => {
  minaRoom(ctx, { x: 540, y: 900, z: 1.4 }, t, { dof: 18, mood: 'night' }); moodGrade(ctx, 'night', .35);
  remoteInsert(ctx, lt, t, { look: CAST.mom, pressAt: 1.5, glowK: .5, screen: 'DELETE: ME?', y: 860, rot: .9 * easeOut(clamp(lt / .4)) - .1 });
  reticle(ctx, 560, 760, 300, lt - .2, { label: 'REMOTE' });
  return { capY: 1660 };
});
// 31 MS: the remote deletes itself out of her hand
S(A('delete', 3) - .05, A('button', 3) + .75, 'cut', (ctx, lt, t) => {
  const d0 = A('button', 3) - .05, k = clamp((t - d0) / .55);
  const m = mom({ x: 540, track: [[t - lt, 'buttonPress', { at: d0 - (t - lt), aR: -.3, eR: 1.4 }], [d0 + .6, 'smugArms']], face: { eyes: 'happy', mouth: 'smug', brows: 'one' } });
  if (k < 1) m.holdR = (c, u) => { upright(c); pixelDissolve(c, k, cc => deleteRemote(cc, u * .3, { press: t > d0 ? 1 : 0, glow: 1 }), [-u * .1, -u * .25, u * .2, u * .32]); };
  stage(ctx, t, { set: 'minaRoom', opts: { mood: 'night' }, cam: shotCam('ms', pos(m, t)), actors: [m], over: c => poof(c, 640, 1080, t - d0 - .45, .9), focus: { bg: 5 }, mood: ['night', .3] });
  return { capY: 1660 };
});
// 32 END BUTTON: Pip + Mina stare at empty hands; Mom smug; silent beat
S(A('button', 3) + .75, A('button', 3) + 2.15, 'cut', (ctx, lt, t) => {
  const m = mom({ x: 260, track: [[t - lt, 'smugArms']] }), p = pip({ x: 610, y: 1490, s: 560, track: [[t - lt, 'shrug']], face: { eyes: 'tired', mouth: 'flat', look: [0, .6] } }), mi = mina({ x: 880, y: 1500, s: 520, track: [[t - lt, 'sad']], face: { eyes: 'normal', mouth: 'wavy', look: [-.6, 0] } });
  stage(ctx, t, { set: 'minaRoom', opts: { mood: 'night' }, cam: camKeys(lt, [[0, { x: 560, y: 1150, z: 1.02 }], [1.4, { x: 560, y: 1150, z: 1.1 }]]), actors: [m, p, mi], mood: ['night', .3] });
  return { capHide: true };
});
// 33 REWIND → loops to frame 1
S(A('button', 3) + 2.15, A('button', 3) + 2.9, 'cut', (ctx, lt, t) => {
  pipRoom(ctx, { x: 540, y: 900, z: 1.4 }, t, { dof: 18, mood: 'evening' }); moodGrade(ctx, 'evening', .5);
  remoteInsert(ctx, .42 - lt * .5, t, { look: CAST.mom, pressAt: .42, screen: 'READY', y: 820 });
  rewindCard(ctx, lt, { label: 'REWIND', stamp: 'EP 2 · DELETE' });
  return { capHide: true };
});
