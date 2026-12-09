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
// CAMERA PRESET DEMO — same living room, Mom + Pip; every preset with a reason
const MOM_A = (t0, act = 'idle', o) => ({ id: 'mom', look: CAST.mom, x: 330, y: 1440, s: 640, track: [[t0, act, o || {}]], lookAt: [760, 900] });
const PIP_A = (t0, act = 'idle', o) => ({ id: 'pip', look: CAST.pip, x: 760, y: 1470, s: 560, track: [[t0, act, o || {}]], lookAt: [330, 850] });
const remoteR = (cc, u) => { upright(cc); deleteRemote(cc, u * .3, {}); };
const subj = a => actorPos(Object.assign({ t: 0 }, a));
const D = 1.45;
const shot = (title, sub, f, tr) => demo(D, title, sub, f, tr);
shot('ESTABLISHING', 'where are we? slow push-in', (ctx, lt, t) => { const c = camKeys(lt, [[0, { x: 540, y: 960, z: .86 }], [D, { x: 540, y: 980, z: .95 }]]); stage(ctx, t, { set: 'livingRoom', cam: c, actors: [MOM_A(t - lt), PIP_A(t - lt, 'gaming')] }); });
shot('WIDE', 'the joke needs both bodies', (ctx, lt, t) => { const m = MOM_A(t - lt, 'scold'), p = PIP_A(t - lt, 'shrug'); stage(ctx, t, { set: 'livingRoom', cam: shotCam('two', subj(m), { b: subj(p), zoom: .82 }), actors: [m, p] }); });
shot('FULL BODY', 'action reads head to toe', (ctx, lt, t) => { const p = PIP_A(t - lt, 'jump'); p.x = 540; stage(ctx, t, { set: 'livingRoom', cam: shotCam('fs', subj(p)), actors: [p] }); });
shot('MEDIUM', 'gesture + face', (ctx, lt, t) => { const m = MOM_A(t - lt, 'talk'); m.x = 540; stage(ctx, t, { set: 'livingRoom', cam: handheld(shotCam('ms', subj(m)), t), actors: [m], focus: { bg: 4 } }); });
shot('MEDIUM CLOSE-UP', 'conversation', (ctx, lt, t) => { const p = PIP_A(t - lt, 'talk'); p.x = 540; stage(ctx, t, { set: 'livingRoom', cam: handheld(shotCam('mcu', subj(p)), t), actors: [p], focus: { bg: 6 } }); });
shot('CLOSE-UP', 'emotion', (ctx, lt, t) => { const p = PIP_A(t - lt, 'sad'); p.x = 540; stage(ctx, t, { set: 'livingRoom', cam: camKeys(lt, [[0, shotCam('cu', subj(p))], [D, shotCam('cu', subj(p), { zoom: 1.08 })]]), actors: [p], focus: { bg: 9 }, opts: { mood: 'evening' }, mood: ['evening', .6] }); });
shot('EXTREME CLOSE-UP', 'shock / fear', (ctx, lt, t) => { const p = PIP_A(t - lt, 'bigGasp'); p.x = 540; stage(ctx, t, { set: 'livingRoom', cam: shakeCam(shotCam('ecu', subj(p)), t, t - lt + .05, 14), actors: [p], focus: { bg: 12 } }); });
shot('TWO-SHOT', 'the relationship', (ctx, lt, t) => { const m = MOM_A(t - lt, 'smugArms'), p = PIP_A(t - lt, 'embarrassed'); stage(ctx, t, { set: 'livingRoom', cam: shotCam('two', subj(m), { b: subj(p) }), actors: [m, p], focus: { bg: 3 } }); });
shot('OVER THE SHOULDER', 'Mom, seen past Pip', (ctx, lt, t) => { const m = MOM_A(t - lt, 'scold'); m.x = 600; stage(ctx, t, { set: 'livingRoom', cam: shotCam('ots', subj(m), { side: -1 }), actors: [m], focus: { bg: 5 } }); otsShoulder(ctx, CAST.pip, t, { side: -1 }); });
shot('DEVICE POV', 'what Pip sees', (ctx, lt, t) => { livingRoom(ctx, { x: 540, y: 960, z: 1.2 }, t, { dof: 14 }); SCREEN(ctx); povDevice(ctx, lt, t, { look: CAST.pip, screen: (c, x, y, w, h) => gameScreen(c, x, y, w, h, t), thumb: Math.max(0, Math.sin(lt * 10)) }); });
shot('OBJECT INSERT', 'the prop changes the story', (ctx, lt, t) => { const m = MOM_A(t - lt, 'holdRemote', { at: [.05, -.55] }); m.x = 540; m.holdR = (cc, u) => { upright(cc); deleteRemote(cc, u * .32, { press: lt > .8 ? 1 : 0, glow: lt > .8 ? 1 : 0 }); }; m.face = { look: [0, .6] };
  const out = stage(ctx, t, { set: 'livingRoom', cam: shotCam('insert', { x: 540 + 0, y: 1440 - 640 * .5 }, { size: 300 }), actors: [m], focus: { bg: 12 } }); });
shot('LOW ANGLE', 'power: Mom with the remote', (ctx, lt, t) => { const m = MOM_A(t - lt, 'aim', { dir: 1 }); m.x = 540; m.holdR = remoteR; stage(ctx, t, { set: 'livingRoom', cam: shotCam('low', subj(m)), actors: [m] }); });
shot('HIGH ANGLE', 'Pip feels small', (ctx, lt, t) => { const p = PIP_A(t - lt, 'sad'); p.x = 540; stage(ctx, t, { set: 'livingRoom', cam: shotCam('high', subj(p)), actors: [p], mood: ['sad', .5] }); });
shot('DUTCH ANGLE', 'something is wrong', (ctx, lt, t) => { const p = PIP_A(t - lt, 'panic'); p.x = 540; stage(ctx, t, { set: 'livingRoom', cam: camKeys(lt, [[0, shotCam('dutch', subj(p))], [D, shotCam('dutch', subj(p), { zoom: 1.1, r: .05 })]]), actors: [p] }); });
shot('REACTION PUNCH-IN', 'the double take', (ctx, lt, t) => { const p = PIP_A(t - lt, 'doubleTake'); p.x = 540; stage(ctx, t, { set: 'livingRoom', cam: punch(shotCam('ms', subj(p)), lt, .32, .45), actors: [p], focus: { bg: 5 } }); });
shot('TRACKING', 'camera follows the walk', (ctx, lt, t) => { const p = { id: 'pip', look: CAST.pip, x: 180, y: 1470, s: 560, track: [[t - lt, 'walk', { speed: 420 }]] }; const s = subj(Object.assign({}, p, { t })); stage(ctx, t, { set: 'livingRoom', cam: follow(shotCam('fs', s), s), actors: [p] }); });
shot('RACK FOCUS', 'foreground → face', (ctx, lt, t) => { const p = PIP_A(t - lt, 'gasp'); p.x = 560; const k = smooth(clamp((lt - .4) / .5));
  stage(ctx, t, { set: 'livingRoom', cam: shotCam('mcu', subj(p)), actors: [p], focus: { bg: 10, actors: lerp(10, 0, k), fg: lerp(0, 12, k) }, over: c => { layer(c, { blur: lerp(0, 10, k) }, cc => { applyCam(cc, shotCam('mcu', subj(p)), 1); cc.translate(390, 1260); homework(cc, 300, { n: 4 }); }); } }); });
shot('WHIP PAN →', 'motion-blur transition', (ctx, lt, t) => { const m = MOM_A(t - lt, 'point', { dir: 1 }); stage(ctx, t, { set: 'kitchen', cam: shotCam('ms', subj(m)), actors: [m] }); }, 'whip');
shot('→ LANDS ON PIP', 'cut matches the point', (ctx, lt, t) => { const p = PIP_A(t - lt, 'recoil'); p.x = 540; stage(ctx, t, { set: 'pipRoom', cam: shakeCam(shotCam('ms', subj(p)), t, t - lt + .05, 12), actors: [p] }); });
