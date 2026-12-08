// ======================================================================
//  EPISODE EDIT (template): "What if your little sister could BAN you from Roblox?"
//  This file is the only one you write per episode. Engine files are copied in by make.sh.
//  Until the voice is aligned, beats are timed from timeline.json via T('id').
//  After align.py has written words.js, switch every T() to at('word', n) / LINE(i).
//  Shot pattern (keep this order, it is what gives depth):
//     set(ctx, cam, t, o)  ->  applyCam(ctx, cam, 1)  ->  characters  ->  setFG(ctx, cam, t, o)  ->  moodGrade  ->  SCREEN(ctx) + UI
// ======================================================================
const TL = {"hook":[0,2],"setup":[2,6],"rule":[6,9],"day1":[9,12],"ban1":[12,16],"escalate":[16,20],"trade":[20,24],"subscribe":[24,28],"void":[28,31],"turn":[31,35],"sorry":[35,39],"payoff":[39,43],"twist":[43,45.5],"loop":[45.5,46.5]};
const T = (id, k = 0) => TL[id][k];
const PIP = CAST.pip, MINA = CAST.mina, MOM = CAST.mom, LEO = CAST.leo;
const CAPTION_STYLE = { y: 1250, size: 96, colors: { banned: '#FB7185', admin: '#34D399', mina: '#34D399', mom: '#FDBA74', coins: PAL.gold, sorry: '#4ADE80' }, upper: ['banned', 'admin', 'everyone'] };
const HUD = null;                                    // no generic currency counter: Patch Notes carry the "numbers" of the story
const CUES = []; const cue = (t, n, g = 1) => CUES.push([t, n, g]);
const SHOTS = [];
const talk = (t, a, b) => t >= a && t <= b ? ampAt(t) : 0;
const bust = (ctx, look, t, o) => { const s = (o.s ?? 2000) * .72; drawAvatar(ctx, Object.assign({}, o, { look, t, s, x: o.hx ?? 540, y: (o.hy ?? 700) + s * .865, shadow: false })); };
const cam = (lt, z0, z1, d, ex = {}) => { const dr = drift(lt + (ex.seed || 0), ex.drift ?? 6); return { x: 540 + dr[0] + (ex.x || 0), y: 960 + dr[1] + (ex.y || 0), z: lerp(z0, z1, ease(clamp(lt / d))), r: ex.r || 0 }; };

// 1 — HOOK: Mina's smirk + the BAN button (face fully visible, button under the chin)
{ const s0 = T('hook'), s1 = T('hook', 1); cue(s0 + .9, 'click', .8); cue(s0 + 1.0, 'stamp', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.08, 1.0, s1 - s0); pipRoom(ctx, c, t, { dof: 10, mood: 'evening' }); applyCam(ctx, c, 1);
    bust(ctx, MINA, t, { hy: 640, s: 2000, pose: 'idle', tilt: Math.sin(t * 2) * .03, face: { eyes: 'normal', mouth: 'smug', brows: 'one', look: [.3, 0] } });
    SCREEN(ctx); const k = pop(lt, .2); ctx.save(); ctx.translate(540, 1385); ctx.scale(k, k); uiBtn(ctx, -250, -55, 500, 110, 'BAN PatchPlays', UI.red, { size: 42, press: lt > .9 && lt < 1.05 ? 1 : 0 }); ctx.restore();
    cursor(ctx, 640 + (1 - easeOut(clamp(lt / .8))) * 200, 1400, clamp((lt - .9) / .4));
    return { shake: lt > 1 && lt < 1.2 ? 12 : 0, capY: 1620 };
  } });
}
// 2 — SETUP: Pip ignores Mina (wide, both in frame, chat tells the line)
{ const s0 = T('setup'), s1 = T('setup', 1); cue(s0 + .3, 'pop', .6); cue(s0 + 1.2, 'pop', .6);
  SHOTS.push({ start: s0, end: s1, tr: 'whip', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.06, s1 - s0); pipRoom(ctx, c, t, { bug: 'poster' }); applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 720, y: 1430, s: 600, look: PIP, pose: 'phone', face: { eyes: 'normal', mouth: 'flat', look: [.6, .3] }, t });
    drawAvatar(ctx, { x: 260, y: 1360, s: 420, look: MINA, pose: lt < 1.2 ? 'wave' : 'shy', face: lt < 1.2 ? { eyes: 'happy', mouth: 'open' } : { eyes: 'sad', mouth: 'wavy', well: true }, t });
    pipRoomFG(ctx, c, t); SCREEN(ctx);
    chatLog(ctx, lt, [['MinaStar', 'can I play with u?', '#34D399', .3], ['PatchPlays', 'not now', '#60A5FA', 1.2]], { w: 760, lines: 2, x: 160, y: 1560 });
  } });
}
// 3 — THE RULE: patch notes + pixel glitch (the "patch applied" signature, 3 frames)
{ const s0 = T('rule'), s1 = T('rule', 1); cue(s0, 'glitch', .8); cue(s0 + .5, 'sparkle', .7);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.12, 1.0, .5); pipRoom(ctx, c, t, { dof: 9, mood: 'night', bug: 'poster' }); applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 540, y: 2120, s: 900, look: MINA, pose: 'armsUp', bob: -Math.abs(Math.sin(t * 7)) * 20, face: { eyes: 'star', mouth: 'laugh' }, t });
    moodGrade(ctx, 'night', .6); SCREEN(ctx);
    patchNotes(ctx, lt - .2, [['MinaStar is now ADMIN', 0, 'new'], ['Can ban: anyone', .5, 'new']], { version: 'v1.0', x: 140, w: 800, y: 200 });
    pixelGlitch(ctx, lt < .1 ? 1 : 0, Math.round(t * 30));
    return { capY: 1050 };
  } });
}
// 4 — DAY 1 in Patch Park (h0llow hides behind the BUG LAB)
{ const s0 = T('day1'), s1 = T('day1', 1); cue(s0, 'title', .8);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.05, s1 - s0); patchPark(ctx, c, t, { hollow: true }); applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 540, y: 1500, s: 560, look: PIP, pose: walkPose(t), face: { eyes: 'normal', mouth: 'grin' }, t, tag: true });
    drawAvatar(ctx, { x: 230, y: 1280, s: 320, look: LEO, pose: 'wave', face: { eyes: 'happy', mouth: 'grin' }, t, tag: true });
    patchParkFG(ctx, c, t); dayTitle(ctx, 'DAY 1', lt, { y: 520 });
  } });
}
// ...continue one block per beat in timeline.json (ban1, escalate, trade, subscribe, void, turn, sorry, payoff, twist, loop).
// sheets/sheets.js → SHEETS['05_sample_frames'] has a working frame for every remaining beat to copy from.
