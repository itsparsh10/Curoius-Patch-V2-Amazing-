// ======================================================================
//  THE EDIT: "What if every time Mom counted to three, you got 1,000 Robux?"
//  Every time comes from the voice (at('word', n) / LINE(i)), so a new take re-times itself.
// ======================================================================
const KID = CAST.kid, MOM = CAST.mom;
const CAPTION_STYLE = {
  y: 1250, size: 96,
  colors: { robux: '#ffd23a', three: '#5fd9ff', mom: '#ff7ac8', slow: '#5fd9ff', motion: '#5fd9ff', decimals: '#c58cff', golden: '#ffd23a', mansion: '#ffd23a',
    subscribes: '#ff4d5e', glitch: '#7cff4f', trash: '#ff4d5e', wifi: '#ff4d5e', zero: '#ff4d5e', secret: '#c58cff', chocolate: '#ffa45c', million: '#ffd23a', comment: '#7cff4f', half: '#5fd9ff', go: '#7cff4f' },
  upper: ['three', 'zero', 'million', 'no', 'glitch', 'golden'],
};
// Robux counter, top right
const HUD = { label: 'ROBUX', from: at('1,000') - .2, zeroRedAfter: at('zero') - .1, track: [
  [0, 0], [at('1,000'), 0], [at('1,000') + .7, 1000],
  [at('50,000'), 1000], [at('50,000') + 1.1, 50000],
  [at('golden') - .05, 50000], [at('golden') + .4, 5000],
  [at('glitch'), 5000], [at('counts') + .3, 75000],
  [at('zero') - .05, 75000], [at('zero') + .3, 0],
  [at('100'), 0], [at('robux', 4) + .2, 100000000],
] };
const CUES = [];  // [time, sfx, gain] -> tools/audio.py
const cue = (t, n, g = 1) => CUES.push([t, n, g]);
const SHOTS = [];
const talk = (t, a, b) => t >= a && t <= b ? ampAt(t) : 0;
// close-up helper: head centre at (hx, hy), s = full avatar height
const bust = (ctx, look, t, o) => { const s = (o.s ?? 2000) * .72;   // o.s is a framing size; .72 keeps the whole head in frame like the reference close-ups
  drawAvatar(ctx, Object.assign({}, o, { look, t, s, x: o.hx ?? 540, y: (o.hy ?? 700) + s * .865, shadow: false })); };
const cam = (lt, z0, z1, d, extra = {}) => { const dr = drift(lt + (extra.seed || 0), extra.drift ?? 6); return { x: 540 + dr[0] + (extra.x || 0), y: 960 + dr[1] + (extra.y || 0), z: lerp(z0, z1, ease(clamp(lt / d))), r: extra.r || 0 }; };

// 1 — hook: Mom counts, the "3" lands
{ const s0 = 0, s1 = at('you') - .05;
  cue(at('counted'), 'pop', .7); cue(at('to'), 'pop', .8); cue(at('three'), 'impact', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.12, 1.0, s1);
    livingRoom(ctx, c, t, { sofaY: 1500 });
    applyCam(ctx, c, 1);
    const up = clamp((t - at('counted') + .2) / .2);
    bust(ctx, MOM, t, { hy: 760, s: 2000, pose: lerpPose('idle', { aL: .1, aR: 2.75 }, easeOut(up)), tilt: Math.sin(t * 2) * .03,
      face: { eyes: t > at('three') ? 'squint' : 'normal', brows: 'one', mouth: 'smug', look: [-.2, 0] } });
    SCREEN(ctx);
    countBadge(ctx, 250, 470, '1', pop(t, at('counted')) * (t < at('to') ? 1 : 0), { col: '#3f8cff', size: 170 });
    countBadge(ctx, 820, 430, '2', pop(t, at('to')) * (t < at('three') ? 1 : 0), { col: '#ff9f1a', size: 170, rot: .06 });
    if (t >= at('three')) { impactStar(ctx, 540, 470, 330, t - at('three'), '#ffd23a'); countBadge(ctx, 540, 470, '3', pop(t, at('three')), { col: '#ff4757', size: 260 }); }
    return { shake: t > at('three') && t < at('three') + .25 ? 14 : 0 };
  } });
}
// 2 — +1,000 Robux on the sofa
{ const s0 = at('you') - .05, s1 = at('clean') - .08;
  cue(at('1,000'), 'coins', .9); cue(at('robux'), 'cash', .8);
  SHOTS.push({ start: s0, end: s1, tr: 'whip', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.1, s1 - s0);
    livingRoom(ctx, c, t, { sofaY: 1640, sofaS: 1.25 });
    applyCam(ctx, c, 1);
    const k = t > at('1,000');
    bust(ctx, KID, t, { hy: 820, s: 1900, pose: k ? { aL: 2.4 + Math.sin(t * 9) * .15, aR: 2.4 - Math.sin(t * 9) * .15 } : 'idle', bob: k ? -Math.abs(Math.sin(t * 7)) * 30 : 0,
      face: { eyes: k ? 'star' : 'wide', mouth: k ? 'laugh' : 'o', blush: k } });
    SCREEN(ctx);
    if (k) { coinRain(ctx, t - at('1,000'), 26, 5, 1300); toast(ctx, 540, 520, '+1,000', t - at('1,000'), '#5cff6a', 150); sparkles(ctx, 540, 650, 380, lt, 12, 3); }
  } });
}
// 3 — "Clean up! One, two!" messy bedroom
{ const s0 = at('clean') - .08, s1 = at('day') - .08;
  cue(at('clean'), 'boing', .6); cue(at('one'), 'pop', .8); cue(at('two'), 'pop', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'whip', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.12, s1 - s0, { y: 60 });
    bedroom(ctx, c, t, { mess: 1 });
    applyCam(ctx, c, 1);
    door(ctx, 700, 560, 300, 700, .9);
    drawAvatar(ctx, { x: 830, y: 1290, s: 760, look: MOM, t, pose: 'hips', tilt: -.04, face: { eyes: 'angry', mouth: 'frown', talk: talk(t, s0, s1), anger: 1 } });
    drawAvatar(ctx, { x: 300, y: 1560, s: 620, look: KID, t, pose: { aL: .4, aR: -.6, lL: 0, lR: 0 }, face: { eyes: 'wide', mouth: 'wavy', sweat: 1, look: [.8, -.2] } });
    SCREEN(ctx);
    speech(ctx, 760, 420, 'CLEAN UP!', pop(t, at('clean')), { size: 70, tx: 60, ty: 150, col: '#ff4757' });
    countBadge(ctx, 240, 640, '1', pop(t, at('one')) * (t < at('two') ? 1 : 0), { col: '#3f8cff', size: 190 });
    countBadge(ctx, 260, 640, '2', pop(t, at('two')), { col: '#ff9f1a', size: 190, rot: .07 });
  } });
}
// 4 — Day 1: slow motion
{ const s0 = at('day') - .08, s1 = at('two', 2) - .1;
  cue(at('day'), 'title', .8); cue(at('slow'), 'slowmo', .8);
  SHOTS.push({ start: s0, end: s1, tr: 'zoom', draw(ctx, lt, t) {
    const c = cam(lt, 1.05, 1.18, s1 - s0, { y: 80 });
    bedroom(ctx, c, t, { mess: .7 });
    applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 860, y: 1330, s: 640, look: MOM, t, pose: 'crossed', bob: Math.abs(Math.sin(t * 9)) * -6, face: { eyes: 'angry', mouth: 'flat', anger: 1, look: [-.8, .2] } });
    // the kid reaches for a block in very slow motion, with ghost trails
    const slow = Math.max(0, t - at('slow')) * .25, ph = clamp(slow / .6);
    for (let g = 3; g >= 0; g--) {
      const pp = clamp(ph - g * .05); ctx.save(); ctx.globalAlpha = g ? .18 : 1;
      drawAvatar(ctx, { x: 360 + pp * 60, y: 1600, s: 680, look: KID, t: g ? 0 : t, lean: pp * .25, pose: { aL: .2, aR: -.2 - pp * 1.0, lL: 0, lR: pp * .3 }, face: { eyes: 'closed', mouth: 'o' } });
      ctx.restore();
    }
    ctx.save(); ctx.translate(560 + ph * 40, 1560 - ph * 80); block(ctx, -40, -40, 80, 80, '#3f8cff'); ctx.restore();
    SCREEN(ctx);
    dayTitle(ctx, 'DAY 1', t - at('day'), { y: 520 });
    if (t > at('slow')) { const k = pop(t, at('slow')); ctx.save(); ctx.translate(250, 860); ctx.scale(k, k); rrect(ctx, -130, -60, 260, 120, 30); fillStroke(ctx, '#2a2d40', 7); text(ctx, '0.1x', 0, 4, 70, '#5fd9ff', INK, 0, FONT, 900); ctx.restore(); }
  } });
}
// 5 — "Two and a half!" Mom close-up
{ const s0 = at('two', 2) - .1, s1 = at('day', 2) - .08;
  cue(at('half'), 'impact', .8);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    sunburst(ctx, lt, '#ff8a5c', '#ff6a3d');
    const c = cam(lt, 1.0, 1.15, s1 - s0); applyCam(ctx, c, 1);
    bust(ctx, MOM, t, { hy: 820, s: 2300, pose: { aL: .1, aR: 2.8 }, face: { eyes: 'angry', mouth: 'open', talk: talk(t, s0, s1), anger: 1 } });
    SCREEN(ctx);
    countBadge(ctx, 540, 380, '2½', pop(t, at('half') - .1), { col: '#ff4757', size: 240, rot: Math.sin(t * 20) * .04 });
    return { shake: t > at('half') && t < at('half') + .2 ? 10 : 0 };
  } });
}
// 6 — Day 2: she invents new decimals
{ const s0 = at('day', 2) - .08, s1 = at('2.9!') - .08;
  cue(at('day', 2), 'title', .8); cue(at('decimals'), 'chalk', .8);
  SHOTS.push({ start: s0, end: s1, tr: 'whip', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.08, s1 - s0);
    livingRoom(ctx, c, t, { sofa: false, rugCol: '#9fe3ff' });
    applyCam(ctx, c, .7);
    chalkboard(ctx, 90, 640, 900, 470, [['2.5', at('she') - s0], ['2.75', at('invents') - s0, '#ffd23a'], ['2.875 ...', at('decimals') - s0, '#ff9fd0']], lt);
    applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 790, y: 1720, s: 800, look: MOM, t, pose: { aL: .1, aR: 2.0 + Math.sin(t * 4) * .1 }, face: { eyes: 'normal', brows: 'one', mouth: 'smug', look: [-.6, -.3] } });
    SCREEN(ctx); dayTitle(ctx, 'DAY 2', t - at('day', 2), { y: 430 });
  } });
}
// 7 — "2.9!"   8 — "2.99!"
for (const [n, word, nextS, col, sc] of [[1, '2.9!', '2.99!', '#ffb21a', 1.0], [2, '2.99!', '50,000', '#ff5a5a', 1.25]]) {
  const s0 = at(word) - .08, s1 = at(nextS) - .08; cue(at(word), 'impact', .8);
  SHOTS.push({ start: s0, end: s1, tr: n === 2 ? 'flash' : 'cut', draw(ctx, lt, t) {
    sunburst(ctx, lt, n === 1 ? '#ffcf3a' : '#ff6a5a', n === 1 ? '#ffb21a' : '#e8434a');
    speedLines(ctx, lt, 540, 800, { alpha: .5 });
    const c = cam(lt, sc, sc + .12, s1 - s0); applyCam(ctx, c, 1);
    bust(ctx, MOM, t, { hy: 900, s: 2200, pose: { aL: .1, aR: 2.8 }, tilt: n === 2 ? Math.sin(t * 30) * .02 : 0, face: { eyes: n === 2 ? 'wide' : 'angry', mouth: n === 2 ? 'scream' : 'open', talk: talk(t, s0, s1), anger: 1, sweat: n === 2 } });
    SCREEN(ctx);
    countBadge(ctx, 540, 390, word.replace('!', ''), pop(t, at(word)), { col, size: 250, rot: (n === 1 ? -.06 : .05) + Math.sin(t * 25) * .02 });
    return { shake: lt < .3 ? 12 : 3 };
  } });
}
// 9 — "50,000 Robux!"
{ const s0 = at('50,000') - .08, s1 = at('you', 3) - .08;
  cue(at('50,000'), 'coins', 1); cue(at('robux', 2), 'cash', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'whip', draw(ctx, lt, t) {
    sunburst(ctx, lt, '#ffd84a', '#ffbf1a');
    const c = cam(lt, 1.05, 1.0, .5); applyCam(ctx, c, 1);
    glow(ctx, 540, 900, 700);
    drawAvatar(ctx, { x: 540, y: 1720, s: 1150, look: KID, t, pose: { aL: 2.5 + Math.sin(t * 10) * .15, aR: 2.5 - Math.sin(t * 10) * .15, lL: .1, lR: .1 }, bob: -Math.abs(Math.sin(t * 7)) * 40,
      face: { eyes: 'star', mouth: 'laugh', talk: talk(t, s0, s1), blush: 1 } });
    SCREEN(ctx);
    coinBurst(ctx, 540, 1100, lt - .05, 30, 8, 1.1); coinRain(ctx, lt, 22, 11, 1200);
    toast(ctx, 540, 430, '+50,000', lt, '#5cff6a', 150);
  } });
}
// 10 — buy a golden Roblox mansion
{ const s0 = at('you', 3) - .08, s1 = at('day', 3) - .08, tClick = at('golden') - .05;
  cue(tClick, 'click', .9); cue(at('golden'), 'purchase', .9); cue(at('mansion'), 'sparkle', .8);
  SHOTS.push({ start: s0, end: s1, tr: 'zoom', draw(ctx, lt, t) {
    const c = cam(lt, 1.15, 1.0, s1 - s0, { y: -40 });
    robloxWorld(ctx, c, t, { buildings: true });
    applyCam(ctx, c, 1);
    const m = pop(t, at('golden'), .4);
    if (m > 0) { ctx.save(); ctx.translate(540, 1240); ctx.scale(m, m); goldMansion(ctx, 0, 0, .95, t, 1); ctx.restore(); }
    drawAvatar(ctx, { x: 540, y: 1700, s: 600, look: KID, t, tag: 'xXBaconBoyXx', pose: t > at('golden') ? { aL: 2.6, aR: 2.6 + Math.sin(t * 10) * .2, lL: .1, lR: .1 } : 'idle', bob: t > at('golden') ? -Math.abs(Math.sin(t * 7)) * 30 : 0,
      face: { eyes: t > at('golden') ? 'star' : 'normal', mouth: t > at('golden') ? 'laugh' : 'smile' } });
    SCREEN(ctx);
    const card = t < tClick + .25 ? pop(t, s0 + .05) : 1 - easeIn(clamp((t - tClick - .25) / .2));
    shopCard(ctx, 540, 720, card, 'Golden Mansion', '45,000', (x, y) => goldMansion(ctx, x, y + 110, .22, t, 0));
    if (t < tClick + .3) cursor(ctx, lerp(900, 600, easeOut(clamp((t - s0) / (tClick - s0)))), lerp(1250, 900, easeOut(clamp((t - s0) / (tClick - s0)))), clamp((t - tClick) / .3));
    if (t > at('golden')) { confetti(ctx, t - at('golden'), 50, 4); modal(ctx, 'PURCHASED!', 'Golden Mansion is yours', 'OK', pop(t, at('golden') + .15) * (t < at('mansion') + .4 ? 1 : 0), { y: 520, titleCol: '#ffd23a', btnCol: '#5cff6a' }); }
  } });
}
// 11 — Day 3: everyone who subscribes...
{ const s0 = at('day', 3) - .08, s1 = at('glitch') - .1, tClick = at('subscribes') + .25;
  cue(at('day', 3), 'title', .8); cue(tClick, 'click', 1); cue(tClick + .05, 'ding', .8);
  const crowd = [['kid', 'xXBaconBoyXx'], ['girl', 'UnicornQueen7'], ['friend', 'TurboTyler'], ['noob', 'Noob_1234'], ['cool', 'SkyRunner_08'], ['dad', 'CoolDad1975']];
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.1, s1 - s0, { y: 40 });
    robloxWorld(ctx, c, t, {});
    applyCam(ctx, c, 1);
    spawnPad(ctx, 540, 1480, 1.1, t);
    const R = rng(5);
    const SPOTS = [[200, 1330, 380], [540, 1300, 380], [880, 1330, 380], [300, 1720, 520], [780, 1720, 520], [1080, 1500, 440]];
    crowd.forEach(([k, n], i) => { const [x, y, s] = SPOTS[i];
      const jump = t > at('everyone') ? -Math.abs(Math.sin(t * 6 + i)) * 30 : 0;
      drawAvatar(ctx, { x, y, s, look: CAST[k], t, seed: i, tag: n, pose: t > at('everyone') ? (i % 2 ? 'wave' : 'cheer') : 'idle', bob: jump, face: { eyes: i % 3 === 0 ? 'happy' : 'normal', mouth: 'grin' } }); });
    SCREEN(ctx); topIcons(ctx);
    dayTitle(ctx, 'DAY 3', t - at('day', 3), { y: 460, out: 1.0 });
    subscribeButton(ctx, 540, 640, t, tClick, { t0: at('subscribes') - .1 });
    if (t > at('subscribes') - .1 && t < tClick + .4) cursor(ctx, lerp(950, 560, easeOut(clamp((t - at('subscribes')) / .25))), lerp(980, 650, easeOut(clamp((t - at('subscribes')) / .25))), clamp((t - tClick) / .3));
    return { hud: true };
  } });
}
// 12 — ...gets this GLITCH when Mom counts
{ const s0 = at('glitch') - .1, s1 = at('day', 4) - .08;
  cue(at('glitch'), 'glitch', 1); cue(at('counts'), 'coins', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'flash', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.12, s1 - s0);
    robloxWorld(ctx, c, t, { skyTop: '#7a3cff', skyBot: '#ff7ad1', ground: '#46d18a' });
    applyCam(ctx, c, 1);
    for (let i = 0; i < 3; i++) drawAvatar(ctx, { x: 200 + i * 340, y: 1650 + (i % 2) * 80, s: 650, look: [CAST.girl, KID, CAST.noob][i], t, seed: i, pose: 'armsUp', bob: -Math.abs(Math.sin(t * 8 + i)) * 50, face: { eyes: 'robux', mouth: 'laugh' } });
    SCREEN(ctx);
    coinRain(ctx, lt, 40, 21, 1500);
    speech(ctx, 540, 520, 'THREE!', pop(t, at('counts') - .1), { size: 90, col: '#ff4d5e' });
    const g = t < at('glitch') + .5 ? 1 : .25 + .25 * (Math.sin(t * 23) > .6 ? 1 : 0);
    return { glitch: g, hud: true };
  } });
}
// 13 — Day 4: Mom figures it out
{ const s0 = at('day', 4) - .08, s1 = at('you', 4) - .08;
  cue(at('day', 4), 'title', .8); cue(at('out'), 'ding', 1);
  SHOTS.push({ start: s0, end: s1, tr: 'zoom', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.35, s1 - s0, { y: -120 });
    livingRoom(ctx, c, t, { sofaY: 1700, sofaS: 1.3 });
    applyCam(ctx, c, 1);
    const got = t > at('out');
    bust(ctx, MOM, t, { hy: 860, s: 1700, pose: 'hold', face: { eyes: got ? 'wide' : 'squint', brows: got ? 'up' : 'angry', mouth: got ? 'o' : 'flat', look: [0, .6] },
      hold: (ctx2, u) => tablet(ctx2, 0, -u * .05, u * .0011, () => { counterHUD(ctx2, 'ROBUX', 75000, { x: 220, y: 0 }); }) });
    SCREEN(ctx);
    dayTitle(ctx, 'DAY 4', t - at('day', 4), { y: 430 });
    bulb(ctx, 820, 470, 1, t - at('out')); exclaim(ctx, 260, 520, t - at('out'));
  } });
}
// 14 — You trash the sofa
{ const s0 = at('you', 4) - .08, s1 = at('no') - .08;
  cue(at('trash'), 'boing', .9); cue(at('sofa'), 'crash', .8);
  SHOTS.push({ start: s0, end: s1, tr: 'whip', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.06, s1 - s0, { drift: 14 });
    livingRoom(ctx, c, t, { sofaY: 1480, sofaS: 1.05 });
    applyCam(ctx, c, 1);
    const R = rng(3);
    for (let i = 0; i < 4; i++) { const tt = Math.max(0, lt - .2 - i * .15); cushion(ctx, 300 + i * 160 + (R() - .5) * 400 * tt * 2, 1250 - 1200 * tt + 1600 * tt * tt, 1, tt * (5 + i), ['#9b7cf0', '#ff8ac6', '#5fd9ff', '#ffd23a'][i]); }
    const j = Math.abs(Math.sin(lt * 7.5));
    drawAvatar(ctx, { x: 540, y: 1250 - j * 260, s: 700, look: KID, t, pose: { aL: 2.6, aR: 2.2, lL: j * .4, lR: -j * .3 }, shadow: false, face: { eyes: 'happy', mouth: 'laugh' } });
    if (lt > .1) dust(ctx, 540, 1250, (lt * 7.5 / Math.PI % 1) * .9, .8);
  } });
}
// 15 — "No counting."
{ const s0 = at('no') - .08, s1 = at('goodbye') - .08;
  cue(at('counting'), 'stamp', 1);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.08, s1 - s0); livingRoom(ctx, c, t, { sofaY: 1700, sofaS: 1.3 }); applyCam(ctx, c, 1);
    bust(ctx, MOM, t, { hy: 800, s: 1800, pose: 'crossed', face: { eyes: 'angry', mouth: lt > .9 ? 'zip' : 'flat', talk: talk(t, s0, s1 - .1), anger: 1 } });
    SCREEN(ctx); stamp(ctx, 540, 520, 'NO 1-2-3', t - at('counting'));
  } });
}
// 16 — "Goodbye, Wi-Fi."
{ const s0 = at('goodbye') - .08, s1 = at('zero') - .08, tPull = at('wifi') - .05;
  cue(tPull, 'unplug', 1); cue(at('wifi') + .3, 'error', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.1, s1 - s0); livingRoom(ctx, c, t, { sofaY: 1750, sofaS: 1.3, night: true, wall: '#e9d3ff', wallDot: '#dcc0fb' }); applyCam(ctx, c, 1);
    const pulled = t > tPull, pk = easeOut(clamp((t - tPull) / .2));
    drawAvatar(ctx, { x: 330, y: 1900, s: 1050, look: MOM, t, pose: { aL: .1, aR: lerp(1.6, 2.5, pk) }, face: { eyes: 'squint', brows: 'one', mouth: 'smug', talk: talk(t, s0, s1), look: [.6, 0] } });
    router(ctx, 800, 1640, 1.2, t, !pulled); plug(ctx, lerp(790, 640, pk), lerp(1700, 1080, pk), 1.2, lerp(0, -.5, pk));
    if (pulled && t - tPull < .3) sparkles(ctx, 790, 1660, 130, t, 8, 6, '#ffe14d');
    SCREEN(ctx);
    const bars = pulled ? Math.max(0, 3 - Math.floor((t - tPull) * 9)) : 3, mk = pop(t, at('wifi') + .3);
    if (mk <= 0) { ctx.save(); rrect(ctx, 390, 330, 300, 280, 50); fillStroke(ctx, 'rgba(22,24,38,.88)', 7); wifiIcon(ctx, 540, 540, 170, bars, bars ? '#fff' : '#ff4d5e'); ctx.restore(); }
    modal(ctx, 'Disconnected', 'Lost connection to the game', 'Reconnect', mk, { y: 560, titleCol: '#ff6b6b' });
    return { shake: pulled && t - tPull < .2 ? 10 : 0 };
  } });
}
// 17 — "Zero Robux?"
{ const s0 = at('zero') - .08, s1 = at('hey') - .08;
  cue(at('zero'), 'sad', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.12, s1 - s0); bedroom(ctx, c, t, { night: true, wall: '#3a4a9a' }); applyCam(ctx, c, 1);
    bust(ctx, KID, t, { hy: 820, s: 2000, pose: 'idle', face: { eyes: 'sad', brows: 'sad', mouth: 'openSad', talk: talk(t, s0, s1), tears: clamp(lt / .6) } });
    SCREEN(ctx); ctx.fillStyle = 'rgba(30,20,80,.25)'; ctx.fillRect(0, 0, W, H);
    return { hud: true };
  } });
}
// 18 — "Hey Mom, I'm eating your secret chocolate."
{ const s0 = at('hey') - .08, s1 = at('one', 2) - .08;
  cue(at('eating'), 'crunch', .9); cue(at('chocolate'), 'crunch', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'whip', draw(ctx, lt, t) {
    const c = cam(lt, 1.05, 1.18, s1 - s0); kitchen(ctx, c, t); applyCam(ctx, c, 1);
    const bite = clamp((t - at('eating')) / .2) * .6 + clamp((t - at('chocolate')) / .2) * .4;
    drawAvatar(ctx, { x: 520, y: 1900, s: 1200, look: KID, t, pose: { aL: .1, aR: -1.05 }, tilt: .05,
      face: { eyes: 'normal', brows: 'one', mouth: 'smug', talk: talk(t, s0, s1), look: [.7, -.1] },
      hold: (ctx2, u) => chocolate(ctx2, u * .24, u * .02, u * .0011, bite, .25) });
    SCREEN(ctx);
    if (t > at('mom', 4)) { ctx.save(); ctx.globalAlpha = .9; speech(ctx, 300, 520, 'Hey Mom 😏', pop(t, at('mom', 4) - .1), { size: 58, tx: 100, ty: 130 }); ctx.restore(); }
  } });
}
// 19 — "One, two, two and a half, THREE."
{ const s0 = at('one', 2) - .08, s1 = at('three', 2) - .06;
  cue(at('one', 2), 'pop', .8); cue(at('two', 3), 'pop', .9); cue(at('half', 2), 'pop', 1);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    sunburst(ctx, lt, '#ff7a6a', '#ff5a4e');
    const c = cam(lt, 1.0, 1.25, s1 - s0); applyCam(ctx, c, 1);
    bust(ctx, MOM, t, { hy: 860, s: 2100, pose: { aL: .1, aR: 2.8 }, face: { eyes: 'angry', mouth: 'open', talk: talk(t, s0, s1), anger: 1 } });
    SCREEN(ctx);
    const steps = [['1', at('one', 2), '#3f8cff'], ['2', at('two', 3), '#ff9f1a'], ['2½', at('two', 4), '#b46bff']];
    steps.forEach(([str, t0, col], i) => { const nx = steps[i + 1] ? steps[i + 1][1] : 1e9; if (t >= t0 && t < nx) countBadge(ctx, 540, 400, str, pop(t, t0), { col, size: 240, rot: (i % 2 ? .06 : -.06) }); });
    return { shake: 3 + lt * 4 };
  } });
}
// 20 — THREE. impact
{ const s0 = at('three', 2) - .06, s1 = at('100') - .06;
  cue(at('three', 2), 'impact', 1); cue(at('three', 2) + .05, 'coins', 1);
  SHOTS.push({ start: s0, end: s1, tr: 'flash', draw(ctx, lt, t) {
    sunburst(ctx, lt * 3, '#ffd23a', '#ff9f1a'); speedLines(ctx, lt, 540, 800, { alpha: .8, col: '#fff' });
    SCREEN(ctx);
    impactStar(ctx, 540, 800, 520, lt, '#ff4757', 7);
    countBadge(ctx, 540, 800, '3', pop(lt, 0, .25) * (1 + Math.sin(lt * 30) * .02), { col: '#ff4757', size: 420 });
    return { shake: lt < .4 ? 22 : 6, flash: lt < .08 ? .8 : 0 };
  } });
}
// 21 — 100 million Robux
{ const s0 = at('100') - .06, s1 = at('comment') - .08;
  cue(at('100'), 'coins', 1); cue(at('million'), 'cash', 1); cue(at('robux', 4), 'sparkle', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'whip', draw(ctx, lt, t) {
    sunburst(ctx, lt, '#ffd84a', '#ffbf1a');
    const c = cam(lt, 1.15, 1.0, s1 - s0); applyCam(ctx, c, 1);
    // coin pile rising
    const R = rng(12), pile = lerp(1950, 1450, easeOut(clamp(lt / 1.8)));
    drawAvatar(ctx, { x: 540, y: pile + 120, s: 1000, look: KID, t, pose: { aL: 2.6 + Math.sin(t * 9) * .2, aR: 2.6 - Math.sin(t * 9) * .2 }, bob: Math.sin(t * 5) * 20, face: { eyes: 'star', mouth: 'laugh', talk: talk(t, s0, s1), blush: 1 }, shadow: false });
    for (let i = 0; i < 70; i++) { const x = R() * W, y = pile + R() * 520 - 60 + Math.sin(t * 3 + i) * 6; robuxCoin(ctx, x, y, 46 + R() * 20, i + t * (R() > .7 ? 3 : 0)); }
    SCREEN(ctx); coinRain(ctx, lt, 34, 31, 1400); confetti(ctx, lt, 40, 7);
    return { hud: true };
  } });
}
// 22 — "Comment three if Mom does this!"
{ const s0 = at('comment') - .08, s1 = at('wait') - .08;
  cue(at('comment'), 'whooshUp', .7); cue(at('three', 3), 'pop', .7); cue(at('mom', 5), 'pop', .7); cue(at('this', 2), 'pop', .7);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.05, s1 - s0); livingRoom(ctx, c, t, { sofaY: 1700 }); applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 560, y: 2350, s: 1500, look: KID, t, pose: { aL: .1, aR: 2.7 }, face: { eyes: 'happy', mouth: 'grin' } });
    SCREEN(ctx); ctx.fillStyle = 'rgba(20,10,40,.25)'; ctx.fillRect(0, 0, W, H);
    commentsSheet(ctx, [['@xXBaconBoyXx · pinned', '3 🔥', KID], ['@UnicornQueen7', 'THREE!! 😭', CAST.girl], ['@TurboTyler', 'my mom says 2.99', CAST.friend], ['@CoolDad1975', '3 3 3', CAST.dad]], lt, { y: 200 });
    return { hud: false, capY: 1500 };
  } });
}
// 23 — "Wait, I actually reached three."
{ const s0 = at('wait') - .08, s1 = at('gotta') - .08;
  cue(at('wait'), 'record', .9); cue(at('three', 4), 'impact', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'zoom', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.3, s1 - s0, { y: -80 }); livingRoom(ctx, c, t, { sofaY: 1700, sofaS: 1.3 }); applyCam(ctx, c, 1);
    const real = t > at('three', 4);
    bust(ctx, MOM, t, { hy: 860, s: 1900, pose: real ? { aL: 2.3, aR: 2.3 } : { aL: .1, aR: 2.2 }, face: { eyes: real ? 'wide' : 'normal', brows: 'up', mouth: real ? 'scream' : 'o', talk: talk(t, s0, s1), sweat: real } });
    SCREEN(ctx);
    exclaim(ctx, 250, 480, t - at('wait'), '?', '#5fd9ff'); if (real) exclaim(ctx, 830, 470, t - at('three', 4), '!', '#ff4d5e');
    return { shake: real && t - at('three', 4) < .25 ? 12 : 0 };
  } });
}
// 24 — "Gotta go!" kid runs off with the Robux
{ const s0 = at('gotta') - .08;
  cue(at('gotta'), 'whoosh', 1); cue(at('go'), 'doorSlam', .9);
  SHOTS.push({ start: s0, end: s0 + 1.2, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.0, 1); livingRoom(ctx, c, t, { sofaY: 1500 }); applyCam(ctx, c, 1);
    door(ctx, 860, 640, 260, 640, 1 - clamp((lt - .55) / .15));
    drawAvatar(ctx, { x: 300, y: 1620, s: 700, look: MOM, t, pose: { aL: 2.5, aR: 2.3 }, face: { eyes: 'wide', mouth: 'scream' } });
    const run = easeIn(clamp(lt / .6)), x = lerp(520, 1050, run);
    if (lt < .62) { streaks(ctx, x, 1600, lt, -1, 6); drawAvatar(ctx, { x, y: 1640, s: 640, look: KID, t, lean: .25, pose: walkPose(t, 22, .9), face: { eyes: 'happy', mouth: 'laugh' } });
      for (let i = 0; i < 6; i++) robuxCoin(ctx, x - 120 - i * 80, 1400 - Math.abs(Math.sin(lt * 10 + i)) * 80, 30, t * 6 + i); }
    dust(ctx, 980, 1640, lt - .5, 1.2);
    return { capY: 1100 };
  } });
}
