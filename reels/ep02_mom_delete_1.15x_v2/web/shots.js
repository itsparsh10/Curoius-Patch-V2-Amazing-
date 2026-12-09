// ======================================================================
//  EP02 — "What If Your MOM Had a Real-Life DELETE Button?"  (Curious Patch Engine V2)
//  11 Beats · 33 Visual Shots · Timed to ElevenLabs voiceover via at() / LINE()
//  Works natively at 1.0x and 1.15x via word-aligned timestamps.
// ======================================================================
const CAPTION_STYLE = {
  y: 1250, size: 96,
  colors: {
    delete: '#FB7185', deletes: '#FB7185', deleted: '#FB7185',
    undo: '#38BDF8',
    homework: '#FACC15', best: '#FACC15', spotless: '#FACC15', gone: '#FACC15', mountain: '#FACC15',
    socks: '#4ADE80', everything: '#4ADE80',
    mom: '#FDBA74',
    mina: '#34D399', bedtime: '#34D399',
    '18': '#FB7185', hours: '#FB7185', roblox: '#FACC15', tablet: '#7DD3FC', wait: '#FB7185', no: '#FB7185'
  },
  upper: ['delete', 'deleted', 'undo', '18', 'hours', 'homework', 'wait', 'no', 'best', 'spotless', 'mountain', 'not']
};
const HUD = null;
const CUES = []; const cue = (t, n, g = 1) => CUES.push([t, n, g]);
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw });
const talk = (t, a, b) => t >= a && t <= b ? ampAt(t) : 0;
const A = (w, n = 1) => at(w, n), E = (w, n = 1) => at(w, n, 'e');
const LINE_T = i => [LINE(i), LINE(i, 'e')];
const say = (t, i) => { const [a, b] = LINE_T(i); return talk(t, a - .03, b + .05); };
const mid = (a, b, f = .5) => a + (b - a) * f;

// Cast builders (floor in Pip's/Mina's room starts at y = 1120)
const pip = o => Object.assign({ id: 'pip', look: CAST.pip, x: 700, y: 1480, s: 600 }, o);
const mom = o => Object.assign({ id: 'mom', look: CAST.mom, x: 300, y: 1470, s: 680 }, o);
const mina = o => Object.assign({ id: 'mina', look: CAST.mina, x: 520, y: 1490, s: 560 }, o);
const dog = o => Object.assign({ id: 'dog', x: 860, y: 1560, s: 260, draw: (c, a) => drawDog(c, a) }, o);
const pos = (a, t) => actorPos(Object.assign({ t }, a));

// Prop wrappers in hand space
const remoteUp = st => (c, u) => { upright(c, st.rot || 0); deleteRemote(c, u * (st.k || .3), st); };
const remoteAim = st => (c, u) => { c.rotate(Math.PI); c.translate(0, -u * .05); deleteRemote(c, u * (st.k || .3), st); };
const tabletBack = (o = {}) => (c, u) => { upright(c); c.translate(-u * .15, 0); tabletProp(c, u * .5, u * .34, Object.assign({ side: 'back' }, o)); };

const HW = { x: 830, y: 960 }; // homework stack on Pip's desk

// Extra messy-room clutter (adds up to 16 distinct objects for Beat 3 transformation)
const EXTRA_MESS = [
  ...PIP_MESS,
  { id: 'sock3', kind: 'sock', x: 430, y: 1360, s: 110, rot: -.25, col: '#FACC15' },
  { id: 'book2', kind: 'book', x: 770, y: 1410, s: 130, rot: -.2, col: PAL.cobalt },
  { id: 'pizza2', kind: 'pizza', x: 250, y: 1410, s: 140, rot: -.18 },
  { id: 'cup2', kind: 'cup', x: 640, y: 1360, s: 85, col: '#FDE68A' }
];

// Key story timing anchors (derived strictly from voice words so 1.0x & 1.15x both stay locked)
const T_DEL_HW = A('delete');                         // Beat 1: homework delete
const T_SOCKS = A('gone');                            // Beat 2: dirty socks delete
const T_ROOM = A('spotless');                         // Beat 3: messy room sweep delete
const T_SCREEN = A('screen');                         // Beat 4: screen time reveal
const T_TAB_DEL = A('deleted');                       // Beat 5: tablet deleted
const T_GRAB = A('undo', 2) + 0.05;                   // Beat 6: Pip grabs remote from Mom
const T_UNDO = mid(A('undo', 2), A('everything'), .62); // Beat 6: Pip presses UNDO
const T_REBUILD = A('everything');                    // Beat 7: everything flies back
const T_HW_BACK = A('homework', 2) - 0.12;            // Beat 8: giant homework tower drops
const T_MINA_PICK = mid(A('homework', 3), A('can'), .82); // Beat 9: Mina enters & picks remote after "HOMEWORK!" finishes
const T_INTERCEPT = A('nice') - 0.08;                 // Beat 10: Mom intercepts remote
const T_SELF_DEL = A('delete', 3) - 0.05;             // Beat 10: Mom triggers SELF DELETE

// Global room mess state across the whole episode:
// - socks vanish left-to-right at T_SOCKS
// - room clutter vanishes in a left-to-right sweep at T_ROOM
// - everything rebuilds staggered at T_REBUILD (except socks rain down in Shot 21)
const messState = (t, id, x = 540) => {
  const reb = T_REBUILD + 0.12;
  if (id === 'sock1' || id === 'sock2' || id === 'sock3') {
    if (t < T_SOCKS - 0.05) return 0;
    if (t < reb) return clamp((t - (T_SOCKS - 0.05)) / 0.42);
    return 1; // socks come back via rain in Shot 21
  }
  const sweepDelay = clamp((x - 90) / 950) * 0.42;
  if (t < T_ROOM + sweepDelay) return 0;
  if (t < reb) return clamp((t - (T_ROOM + sweepDelay)) / 0.36);
  return { k: clamp((t - reb - (id.length % 4) * 0.05) / 0.48), rebuild: true };
};
const mess = t => c => drawMess(c, EXTRA_MESS, t, id => {
  const item = EXTRA_MESS.find(m => m.id === id);
  return messState(t, id, item ? item.x : 540);
});

const hwState = t => {
  const d = T_DEL_HW + 0.15;
  if (t < d) return 0;
  if (t < T_REBUILD) return clamp((t - d) / 0.72);
  return 'back';
};
const deskHomework = (t, n = 3) => c => {
  const st = hwState(t);
  if (st === 'back') return;
  c.save(); c.translate(HW.x, HW.y);
  pixelDissolve(c, st, cc => homework(cc, 230, { n }), [-130, -260, 260, 270]);
  c.restore();
};

// Screen-space macro remote insert (forearm from bottom, thumb drives DELETE or UNDO)
function remoteInsert(ctx, lt, t, o) {
  const L = o.look || CAST.mom, press = o.pressAt != null ? clamp(1 - Math.abs(lt - o.pressAt) / 0.12) : 0;
  const sleeve = L.sleeve || L.shirt;
  ctx.save(); SCREEN(ctx);
  ctx.translate(560 + vnoise(t, 1) * 5, (o.y ?? 900) + vnoise(t * 0.8, 2) * 5);
  ctx.rotate((o.rot ?? -0.08) + vnoise(t * 0.5, 3) * 0.01);
  if (o.glowK && !(o.dissolve >= 1)) glow(ctx, 0, -80, 760, `rgba(${o.undo ? '56,189,248' : '255,45,85'},${0.45 * o.glowK})`);
  cel(ctx, -150, 380, 300, 1100, sleeve, { r: 60, lw: 10, shadeK: 0.2 });
  rrect(ctx, -160, 360, 320, 70, 20); fillStroke(ctx, shade(sleeve, -0.12), 8);
  cel(ctx, -210, 120, 420, 300, L.skin, { r: 90, lw: 10, shadeK: 0.16 });
  const drawRem = cc => deleteRemote(cc, 1000, { press: o.undo ? 0 : press, undo: o.undo ? press : 0, glow: o.glowK || 0, screen: o.screen });
  if (o.dissolve > 0) {
    if (o.dissolve < 1) pixelDissolve(ctx, o.dissolve, drawRem, [-260, -880, 540, 1300]);
  } else drawRem(ctx);
  for (let i = 0; i < 3; i++) { rrect(ctx, -235, 160 + i * 70, 90, 66, 30); fillStroke(ctx, L.skin, 8); }
  const ty = o.undo ? 270 : -80;
  const openT = o.dissolve ? easeOut(clamp((o.dissolve - 0.5) * 2)) : 0;
  const tp = o.pressAt != null
    ? (lt < o.pressAt ? lerp(-150, 0, easeIn(clamp((lt - o.pressAt + 0.32) / 0.32))) : lerp(0, -60, easeOut(clamp((lt - o.pressAt - 0.12) / 0.28))))
    : -150;
  ctx.save(); ctx.translate(175 + (ty < 0 ? -60 : -40) - openT * 65, ty + tp + openT * 80); ctx.rotate(-0.75 + openT * 0.45);
  rrect(ctx, -70, -150, 140, 330, 70); fillStroke(ctx, L.skin, 10);
  rrect(ctx, -44, -130, 88, 80, 30); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  ctx.restore();
  ctx.restore();
}

// Bedtime wall clock showing 9:00 PM
function bedtimeClock(ctx, x, y, r, label = '9:00 PM') {
  ctx.save(); ctx.translate(x, y);
  circle(ctx, 0, 0, r); fillStroke(ctx, '#FFFFFF', 7);
  circle(ctx, 0, 0, r * 0.84); fillStroke(ctx, '#FFF8EC', 3);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    line(ctx, Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66, Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74, 3, '#8a8aa0');
  }
  // Hour hand on 9 (left), minute hand on 12 (up)
  line(ctx, 0, 0, -r * 0.48, 0, 8, INK);
  line(ctx, 0, 0, 0, -r * 0.68, 5, PAL.berry);
  circle(ctx, 0, 0, r * 0.08); ctx.fillStyle = PAL.berry; ctx.fill();
  rrect(ctx, -r * 0.95, r + 48, r * 1.9, 54, 18); fillStroke(ctx, PAL.navy, 4);
  text(ctx, label, 0, r + 76, 30, '#C4B5FD', INK, 0, TITLE, 400);
  ctx.restore();
}

// ---------------- SOUND CUES (valid SFX names from audio.py) ----------------
cue(0.12, 'ding', 0.45);
cue(T_DEL_HW, 'click', 1.0); cue(T_DEL_HW + 0.04, 'glitch', 0.75);
cue(A('homework') - 0.05, 'sparkle', 0.75);
cue(A('watch'), 'whoosh', 0.55);
cue(A('dirty'), 'ding', 0.4);
cue(T_SOCKS - 0.04, 'click', 0.85); cue(T_SOCKS + 0.02, 'pop', 0.65); cue(T_SOCKS + 0.14, 'pop', 0.6); cue(T_SOCKS + 0.28, 'boing', 0.55);
cue(T_ROOM - 0.04, 'click', 0.9); cue(T_ROOM, 'glitch', 0.7); cue(T_ROOM + 0.25, 'sparkle', 0.8);
cue(A('mom'), 'boing', 0.6); cue(A('best'), 'sparkle', 0.7);
cue(T_SCREEN - 0.08, 'pop', 0.5); cue(A('18') - 0.05, 'error', 0.8); cue(A('18') + 0.1, 'impact', 0.6);
cue(A('wait', 2), 'error', 0.45);
cue(A('click') + 0.02, 'click', 1.0); cue(T_TAB_DEL - 0.05, 'glitch', 0.95); cue(T_TAB_DEL + 0.1, 'unplug', 0.6);
cue(T_GRAB, 'whoosh', 0.7); cue(T_GRAB + 0.12, 'pop', 0.6);
cue(T_UNDO - 0.02, 'click', 1.0); cue(T_UNDO + 0.03, 'whooshUp', 0.85);
cue(T_REBUILD + 0.1, 'sparkle', 0.8);
cue(A('tablet', 2), 'pop', 0.75);
cue(A('socks', 2) - 0.1, 'boing', 0.55); cue(A('socks', 2) + 0.1, 'boing', 0.55);
cue(T_HW_BACK + 0.35, 'impact', 1.0); cue(T_HW_BACK + 0.38, 'crash', 0.6); cue(A('not'), 'record', 0.55);
cue(T_MINA_PICK + 0.1, 'pop', 0.45); cue(A('bedtime') - 0.15, 'ding', 0.5);
cue(T_INTERCEPT + 0.08, 'whoosh', 0.65); cue(T_INTERCEPT + 0.18, 'pop', 0.55);
cue(T_SELF_DEL + 0.15, 'click', 1.0); cue(T_SELF_DEL + 0.22, 'glitch', 0.8); cue(T_SELF_DEL + 0.5, 'pop', 0.6);
cue(A('homework', 4) + 0.15, 'sad', 0.45);

// ======================================================================
//  BEAT 01 — THE IMPOSSIBLE HOOK (0.00 -> "Watch")
// ======================================================================
// 01: Medium two-shot, slight low angle. Mom aims remote at desk homework; red targeting brackets lock on.
S(0, T_DEL_HW - 0.08, 'cut', (ctx, lt, t) => {
  const m = mom({ x: 240, y: 1470, track: [[0, 'aim', { dir: 1 }]], holdR: remoteAim({ glow: 0.7, screen: 'READY' }), face: { eyes: 'normal', mouth: 'smug', brows: 'one', look: [0.6, -0.1] } });
  const p = pip({ x: 485, y: 1480, track: [[0, 'doubleTake', { away: 0.4 }], [0.35, 'gasp']], talk: say(t, 0) });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: shotCam('two', pos(m, t), { b: pos(p, t), zoom: 0.84, dx: 110, pitch: -0.6 }),
    actors: [m, p],
    under: c => { mess(t)(c); deskHomework(t, 3)(c); },
    over: c => reticle(c, HW.x - 10, HW.y - 140, 95, lt - 0.05, { label: 'HOMEWORK' }),
    focus: { bg: 3 }
  });
  return { capY: 1600 };
});

// 02: Extreme close-up of Mom's thumb pressing DELETE; homework dissolves immediately in background.
S(T_DEL_HW - 0.08, A('homework') - 0.08, 'cut', (ctx, lt, t) => {
  pipRoom(ctx, { x: HW.x - 40, y: HW.y - 150, z: 1.8 }, t, { dof: 12 });
  applyCam(ctx, { x: HW.x - 40, y: HW.y - 150, z: 1.8 }, 1);
  deskHomework(t, 3)(ctx);
  SCREEN(ctx);
  const pa = 0.22;
  remoteInsert(ctx, lt, t, { look: CAST.mom, pressAt: pa, glowK: lt > pa ? 1 : 0.4, screen: lt > pa ? 'DELETE' : 'READY', y: 840 });
  if (lt > pa) impactFlash(ctx, lt - pa, '#FFE4E6', 0.45);
  return { capY: 1600, shake: lt > pa && lt < pa + 0.18 ? 12 : 0 };
});

// 03: Reaction CU of Pip — shocked eyes turn into golden stars as last homework particles vanish, punch 1.0->1.15.
S(A('homework') - 0.08, A('watch') - 0.08, 'cut', (ctx, lt, t) => {
  const star = lt > 0.35;
  const p = pip({
    x: 540,
    track: [[t - lt, 'recoil', { dir: -1 }], [t - lt + 0.32, 'cheer']],
    face: star ? { eyes: 'star', mouth: 'laugh', blush: true } : { eyes: 'wide', mouth: 'o', brows: 'up' },
    talk: say(t, 0)
  });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: punch(shotCam('cu', pos(p, t)), lt, 0.32, 0.15),
    actors: [p],
    under: deskHomework(t, 3),
    over: c => { if (star) sparkles(c, 540, 980, 340, lt - 0.35, 12, 5, PAL.gold); },
    focus: { bg: 9 }
  });
  return { capY: 1600 };
});

// ======================================================================
//  BEAT 02 — MOM DEMONSTRATES HER POWER ("Watch" -> "Messy")
// ======================================================================
// 04: Low-angle MCU of Mom spinning the remote confidently, raised eyebrow.
S(A('watch') - 0.08, A('dirty') - 0.08, 'cut', (ctx, lt, t) => {
  const spinRot = lt < 0.55 ? easeOut(lt / 0.55) * TAU : 0;
  const m = mom({
    x: 540,
    track: [[t - lt, 'holdOut']],
    holdR: remoteUp({ rot: spinRot, glow: 0.5, screen: 'READY' }),
    face: { eyes: 'normal', mouth: 'smug', brows: 'one', look: [0.25, 0] },
    talk: say(t, 1)
  });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: shotCam('low', pos(m, t), { zoom: 1.02, dy: -65 }),
    actors: [m],
    focus: { bg: 7 }
  });
  return { capY: 1600 };
});

// 05: Floor-level tracking shot of Button sniffing dirty socks; small red brackets lock onto socks.
S(A('dirty') - 0.08, T_SOCKS - 0.06, 'cut', (ctx, lt, t) => {
  const cam = camKeys(lt, [[0, { x: 460, y: 1460, z: 1.45, pitch: -1 }], [1.1, { x: 540, y: 1470, z: 1.58, pitch: -1 }]]);
  const d = dog({ x: 540 + lt * 35, y: 1640, s: 350, pose: 'stand', flip: true, face: { eyes: 'normal', mouth: 'pant', ears: 'down', look: [-0.4, 0.5] } });
  stage(ctx, t, {
    set: 'pipRoom', cam, actors: [d],
    under: c => drawMess(c, EXTRA_MESS.filter(m => ['sock1', 'sock2', 'sock3', 'toy2'].includes(m.id)), t, id => messState(t, id)),
    over: c => {
      reticle(c, 250, 1510, 88, lt - 0.08, { label: 'SOCKS' });
      reticle(c, 830, 1570, 88, lt - 0.22, { label: false });
    },
    focus: { bg: 6 }
  });
  return { capY: 1600 };
});

// 06: Socks disintegrate around Button; Button jumps backward, tilts head, looks confused.
S(T_SOCKS - 0.06, A('messy') - 0.08, 'cut', (ctx, lt, t) => {
  const hop = pulse(lt, 0.08, 0.35) * -90;
  const d = dog({
    x: 560 + easeOut(clamp(lt / 0.35)) * 75, y: 1640, bob: hop, s: 370, pose: 'sit', flip: true,
    tilt: lt > 0.25 ? 0.30 : 0,
    face: { eyes: 'normal', mouth: 'o', ears: 'up', look: [-0.3, -0.2] }
  });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: shakeCam({ x: 560, y: 1440, z: 1.55, pitch: -1 }, t, T_SOCKS, 10, 0.25),
    actors: [d],
    under: c => drawMess(c, EXTRA_MESS.filter(m => ['sock1', 'sock2', 'sock3'].includes(m.id)), t, id => messState(t, id)),
    over: c => { if (lt > 0.2) exclaim(c, 740, 1210, lt - 0.2, '?', PAL.cobalt); },
    focus: { bg: 7 }
  });
  return { capY: 1600 };
});

// ======================================================================
//  BEAT 03 — THE SATISFYING TRANSFORMATION ("Messy" -> "But")
// ======================================================================
// 07: Wide establishing shot (0.90x) of ridiculously messy bedroom with clutter objects.
S(A('messy') - 0.08, T_ROOM - 0.10, 'cut', (ctx, lt, t) => {
  const m = mom({ x: 185, track: [[t - lt, 'aim', { dir: 1 }]], holdR: remoteAim({ glow: 0.4 }), face: { eyes: 'normal', mouth: 'smug', brows: 'one' } });
  const p = pip({ x: 740, track: [[t - lt, 'shrug']], face: { eyes: 'normal', mouth: 'wavy' } });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: camKeys(lt, [[0, { x: 540, y: 1120, z: 0.92 }], [1.0, { x: 540, y: 1140, z: 0.98 }]]),
    actors: [m, p],
    under: mess(t)
  });
  return { capY: 1660 };
});

// 08: Mom presses DELETE; sweeping red shockwave removes clutter left-to-right, clean sparkles.
S(T_ROOM - 0.10, A('mom') - 0.06, 'cut', (ctx, lt, t) => {
  const m = mom({ x: 185, track: [[t - lt, 'buttonPress', { at: 0.08, aR: 1.3, eR: 0.15 }]], holdR: remoteAim({ press: 1, glow: 1, screen: 'DELETE' }) });
  const p = pip({ x: 740, track: [[t - lt, 'recoil', { dir: 1 }], [t - lt + 0.35, 'cheer']] });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: shakeCam(camKeys(lt, [[0, { x: 540, y: 1140, z: 0.98 }], [1.1, { x: 560, y: 1150, z: 1.08 }]]), t, T_ROOM, 14),
    actors: [m, p],
    under: mess(t),
    over: c => {
      shockwave(c, 260, 1080, t - T_ROOM, { col: '#FF2D55', r: 1800, d: 0.75 });
      if (t > T_ROOM + 0.32) sparkles(c, 560, 1480, 520, t - T_ROOM - 0.32, 14, 9, PAL.gold);
    }
  });
  return { capY: 1660 };
});

// 09: Low-angle celebration: Pip crouches, jumps, raises hands, lands with shadow & gold particles.
S(A('mom') - 0.06, A('but') - 0.08, 'cut', (ctx, lt, t) => {
  const p = pip({
    x: 540,
    track: [[t - lt, 'jump', { h: 250 }], [t - lt + 0.95, 'victory']],
    face: { eyes: 'star', mouth: 'laugh', blush: true },
    talk: say(t, 4)
  });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: shotCam('low', pos(p, t), { zoom: 0.96, dy: -45 }),
    actors: [p],
    over: c => {
      sparkles(c, 540, 1020, 420, lt, 14, 6, PAL.gold);
      if (lt > 0.85) dust(c, 540, 1490, lt - 0.85, 0.75);
    },
    focus: { bg: 3 }
  });
  return { capY: 1620 };
});

// ======================================================================
//  BEAT 04 — MOM DISCOVERS THE TRUTH ("But" -> "WAIT," #2)
// ======================================================================
// 10: Over-the-shoulder from behind Mom, looking at Pip gaming on tablet.
S(A('but') - 0.08, T_SCREEN - 0.10, 'cut', (ctx, lt, t) => {
  const p = pip({ x: 640, track: [[t - lt, 'gaming']], holdR: tabletBack({ glow: 1 }), face: { eyes: 'normal', mouth: 'grin', look: [0, 0.6] } });
  stage(ctx, t, { set: 'pipRoom', cam: shotCam('ots', pos(p, t), { side: -1 }), actors: [p], focus: { bg: 5 } });
  otsShoulder(ctx, CAST.mom, t, { side: -1 });
  return { capY: 1260 };
});

// 11: Tablet POV — Screen-Time counter climbs rapidly and stops at 18 hours.
S(T_SCREEN - 0.10, A('18') - 0.06, 'cut', (ctx, lt, t) => {
  pipRoom(ctx, { x: 540, y: 960, z: 1.2 }, t, { dof: 14 });
  const h = lerp(2, 18, easeIn(clamp(lt / 0.78)));
  povDevice(ctx, lt, t, { look: CAST.mom, screen: (c, x, y, w, hh) => screenTimeScreen(c, x, y, w, hh, h, lt), y: 860 });
  return { capY: 1580 };
});

// 12: Extreme CU of Mom — smile disappears, eyebrows lower, eyes narrow, warm tension lighting.
S(A('18') - 0.06, A('wait', 2) - 0.08, 'cut', (ctx, lt, t) => {
  const mad = lt > 0.25;
  const m = mom({
    x: 540,
    track: [[t - lt, 'recoil', { dir: -1 }], [t - lt + 0.24, 'hipsAngry']],
    face: mad ? { eyes: 'squint', mouth: 'teeth', anger: true, brows: 'angry' } : { eyes: 'wide', mouth: 'o', brows: 'up' },
    talk: say(t, 6)
  });
  stage(ctx, t, {
    set: 'pipRoom', opts: { mood: 'evening' },
    cam: punch(shotCam('cu', pos(m, t), { zoom: 1.15, dy: -85 }), lt, 0.05, 0.12),
    actors: [m], focus: { bg: 11 }, mood: ['sad', clamp(lt / 0.5) * 0.35]
  });
  SCREEN(ctx);
  if (mad) alarmLight(ctx, lt, 0.4);
  counterChip(ctx, 540, 170, 'SCREEN TIME', '18h 00m', { danger: true, k: pop(lt, 0.05) });
  return { capY: 1600 };
});

// ======================================================================
//  BEAT 05 — THE TABLET GETS DELETED ("WAIT," #2 -> "UNDO!")
// ======================================================================
// 13: MCU of Pip clutching tablet against chest; red reticle locks directly onto the tablet bounding box.
S(A('wait', 2) - 0.08, A('one') - 0.08, 'cut', (ctx, lt, t) => {
  const p = pip({
    x: 540,
    track: [[t - lt, 'holdPhone']],
    pose: { ikL: [-0.14, -0.44], ikR: [0.14, -0.44], hL: 'grip', hR: 'grip' },
    holdR: (c, u) => { upright(c); c.translate(-u * 0.14, 0.06 * u); tabletProp(c, u * 0.52, u * 0.35, { side: 'back', glow: 0.8 }); },
    face: { eyes: 'wide', mouth: 'scream', brows: 'up', sweat: true },
    talk: say(t, 7)
  });
  const pp = pos(p, t);
  stage(ctx, t, {
    set: 'pipRoom',
    cam: shotCam('mcu', pp, { dy: 30 }),
    actors: [p],
    over: c => reticle(c, pp.x, pp.chestY + 75, 112, lt - 0.08, { label: 'TABLET' }),
    focus: { bg: 7 }, mood: ['sad', 0.25]
  });
  return { capY: 1600 };
});

// 14: Extreme CU macro insert of Mom's thumb pressing DELETE.
S(A('one') - 0.08, A('tablet') - 0.06, 'cut', (ctx, lt, t) => {
  pipRoom(ctx, { x: 540, y: 900, z: 1.4 }, t, { dof: 18 }); moodGrade(ctx, 'sad', 0.3);
  const pa = A('click') - (A('one') - 0.08);
  remoteInsert(ctx, lt, t, { look: CAST.mom, pressAt: pa, glowK: lt > pa ? 1 : 0.3, screen: 'DELETE', y: 820, rot: 0.06 });
  if (lt > pa) impactFlash(ctx, lt - pa, '#FFE4E6', 0.45);
  return { capY: 1600, shake: lt > pa && lt < pa + 0.14 ? 10 : 0 };
});

// 15: Slight Dutch-angle reaction: tablet disintegrates directly from Pip's hands; Pip stares at empty palms in horror.
S(A('tablet') - 0.06, A('undo') - 0.08, 'cut', (ctx, lt, t) => {
  const k = clamp((t - T_TAB_DEL + 0.15) / 0.55);
  const p = pip({
    x: 560,
    track: [[t - lt, 'gaming'], [t - lt + 0.52, 'recoil', { dir: -1 }], [t - lt + 0.85, 'panic']],
    face: k >= 1 ? { eyes: 'wide', mouth: 'scream', brows: 'up', tears: 0.3, look: [0, 0.3] } : { eyes: 'wide', mouth: 'o' }
  });
  p.holdR = k < 1 ? (c, u) => {
    upright(c); c.translate(-u * 0.15, 0);
    pixelDissolve(c, k, cc => tabletProp(cc, u * 0.5, u * 0.34, { side: 'back' }), [-u * 0.27, -u * 0.36, u * 0.54, u * 0.38]);
  } : null;
  stage(ctx, t, {
    set: 'pipRoom',
    cam: shotCam('dutch', pos(p, t), { r: 0.04, dy: 40 }),
    actors: [p], focus: { bg: 6 }
  });
  if (k > 0.05 && k < 0.35) impactFlash(ctx, (k - 0.05) * 0.45, '#FF2D55', 0.35);
  return { capY: 1600 };
});

// ======================================================================
//  BEAT 06 — PIP FIGHTS BACK ("UNDO!" -> "comes")
// ======================================================================
// 16: Wide two-shot: Pip spots the remote, leans forward and lunges toward it.
S(A('undo') - 0.08, A('undo', 2) - 0.05, 'cut', (ctx, lt, t) => {
  const m = mom({ x: 280, track: [[t - lt, 'holdOut']], flip: true, holdR: remoteUp({}), face: { eyes: 'normal', mouth: 'smug', brows: 'one' } });
  const p = pip({ x: 800, flip: true, track: [[t - lt, 'reach', { dir: 1 }], [t - lt + 0.22, 'run', { dir: -1, speed: 340 }]], face: { eyes: 'angry', mouth: 'scream' }, talk: say(t, 9) });
  stage(ctx, t, { set: 'pipRoom', cam: shotCam('two', pos(m, t), { b: pos(p, t) }), actors: [m, p], focus: { bg: 4 } });
  return { capY: 1660 };
});

// 17: Tracking close-up: Pip grabs the remote from Mom's hand (physical hand-to-hand transfer).
S(A('undo', 2) - 0.05, T_UNDO - 0.18, 'cut', (ctx, lt, t) => {
  const g = T_GRAB, dur = 0.28, k = (t - g) / dur;
  const m = mom({
    x: 330,
    track: [[t - lt, 'holdOut'], [g + 0.16, 'recoil', { dir: -1 }]],
    face: k > 1 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'normal', mouth: 'smug' },
    holdR: k < 0 ? remoteUp({}) : null
  });
  const p = pip({
    x: 700, flip: true,
    track: [[t - lt, 'grab', { dir: 1 }], [g + 0.28, 'holdRemote']],
    holdR: k >= 1 ? remoteUp({ screen: 'UNDO' }) : null,
    face: { eyes: 'angry', mouth: 'teeth' },
    talk: say(t, 9)
  });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: punch(shotCam('two', pos(m, t), { b: pos(p, t), zoom: 1.12 }), lt, 0.12, 0.14),
    actors: [m, p],
    over: (c, o) => {
      if (k >= 0 && k < 1 && o.mom.handR && o.pip.handR) {
        c.save(); c.setTransform(lerpMatrix(o.mom.handR, o.pip.handR, ease(k), 80));
        upright(c, k * 4); deleteRemote(c, 680 * 0.3, { screen: 'UNDO' }); c.restore();
      }
    },
    focus: { bg: 5 }
  });
  return { capY: 1660 };
});

// 18: Device POV / macro insert: Pip presses glowing blue UNDO button; blue energy spreads outward.
S(T_UNDO - 0.18, A('everything') - 0.06, 'cut', (ctx, lt, t) => {
  pipRoom(ctx, { x: 540, y: 900, z: 1.4 }, t, { dof: 18 });
  const pa = T_UNDO - (T_UNDO - 0.18);
  remoteInsert(ctx, lt, t, { look: CAST.pip, undo: true, pressAt: pa, glowK: lt > pa ? 1 : 0.35, screen: 'UNDO', y: 800, rot: -0.1 });
  if (lt > pa) {
    shockwave(ctx, 560, 1020, lt - pa, { col: '#38BDF8', r: 1600, d: 0.55 });
    impactFlash(ctx, lt - pa, '#E0F2FE', 0.4);
  }
  return { capY: 1660 };
});

// ======================================================================
//  BEAT 07 — EVERYTHING COMES BACK ("Everything" -> "and")
// ======================================================================
// 19: Wide bedroom shot: blue undo wave travels across the room, rebuilding deleted clutter.
S(A('everything') - 0.06, A('your', 2) - 0.06, 'cut', (ctx, lt, t) => {
  const p = pip({ x: 640, track: [[t - lt, 'buttonPress', { at: 0.05, aR: 1.2, eR: 0.2 }], [t - lt + 0.42, 'cheer']], holdR: remoteAim({ undo: 1, screen: 'UNDO', glow: 1 }) });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: shakeCam({ x: 540, y: 1140, z: 0.98 }, t, T_REBUILD + 0.05, 10),
    actors: [p],
    under: mess(t),
    over: c => shockwave(c, 640, 1100, t - T_REBUILD, { col: '#38BDF8', r: 1850, d: 0.8 })
  });
  return { capY: 1660 };
});

// 20: Tablet flies into Pip's hands along a curved path; Pip catches it and celebrates.
S(A('your', 2) - 0.06, A('your', 3) - 0.06, 'cut', (ctx, lt, t) => {
  const k = clamp((lt - 0.04) / 0.28);
  const p = pip({
    x: 560,
    track: [[t - lt, 'reach', { dir: 1 }], [t - lt + 0.28, 'cheer']],
    face: k >= 1 ? { eyes: 'star', mouth: 'laugh', blush: true } : { eyes: 'wide', mouth: 'o' }
  });
  if (k >= 1) p.holdR = tabletBack({ glow: 1 });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: shotCam('ms', pos(p, t), { zoom: 0.94 }),
    actors: [p],
    over: c => {
      if (k > 0 && k < 1) {
        const kk = easeOut(k);
        const x = lerp(920, 610, kk), y = lerp(1440, 1250, kk) - Math.sin(k * Math.PI) * 140;
        smear(c, cc => { cc.save(); cc.translate(x, y); cc.rotate((1 - k) * 3.5); tabletProp(cc, 260, 176, { side: 'back' }); cc.restore(); }, 90, 40, 6);
      }
    },
    focus: { bg: 5 }
  });
  return { capY: 1600 };
});

// 21: Low-angle comedy shot: dirty socks rain down; Button dodges, catches one, and runs across!
S(A('your', 3) - 0.06, A('and') + 0.08, 'cut', (ctx, lt, t) => {
  const s0 = A('your', 3) - 0.1;
  const p = pip({ x: 460, track: [[t - lt, 'idle'], [t - lt + 0.25, 'recoil', { dir: -1 }]], face: { eyes: 'squint', mouth: 'wavy' } });
  const d = dog({
    x: 780 - easeIn(clamp((lt - 0.42) / 0.5)) * 280, y: 1560, s: 290,
    pose: lt > 0.42 ? 'run' : 'beg',
    flip: lt > 0.42,
    face: { mouth: 'pant', eyes: 'happy', ears: 'up' }
  });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: { x: 560, y: 1200, z: 1.24, pitch: -0.9 },
    actors: [p, d],
    over: c => {
      [[380, 0, '#34D399'], [560, 0.08, '#FB7185'], [490, 0.18, '#34D399'], [720, 0.12, '#FB7185'], [790, 0.22, '#34D399']].forEach(([x, dl, col], i) => {
        if (t < s0 + dl) return;
        const f = fallBounce(t - s0 - dl, 360, i === 4 ? 1270 : 1520, { e: 0.34, spin: 7 });
        if (f.landed) contactShadow(c, x, (i === 4 ? 1270 : 1520) + 8, 50);
        c.save(); c.translate(x, f.y); c.rotate(f.rot); sockProp(c, 110, col, { stink: 0.6, t }); c.restore();
      });
    }
  });
  return { capY: 1660 };
});

// ======================================================================
//  BEAT 08 — THE HOMEWORK DISASTER ("and" -> "Can")
// ======================================================================
// 22: Pip's POV / upward tilt: giant shadow grows across the floor as Pip looks upward in dread.
S(A('and') + 0.08, T_HW_BACK, 'cut', (ctx, lt, t) => {
  const k = easeIn(clamp(lt / 0.55));
  const p = pip({ x: 380, y: 1500, track: [[t - lt, 'idle']], nod: -0.45 * k, face: { eyes: 'wide', mouth: 'o', brows: 'up', look: [0, -0.95] } });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: camKeys(lt, [[0, shotCam('ms', pos(p, t), { dy: 60 })], [0.6, { x: 460, y: 1180, z: 1.15, pitch: -0.9 }]]),
    actors: [p],
    under: c => contactShadow(c, 740, 1520, lerp(70, 360, k), 0),
    focus: { bg: 4 }
  });
  return { capY: 1660 };
});

// 23: Low-angle wide shot: enormous homework tower materializes and crashes beside Pip!
S(T_HW_BACK, A('not') - 0.06, 'cut', (ctx, lt, t) => {
  const h0 = T_HW_BACK + 0.04, f = fallBounce(t - h0, 140, 1480, { g: 11000, e: 0.16, spin: 0 });
  const p = pip({ x: 310, y: 1510, track: [[t - lt, 'idle'], [h0 + 0.38, 'recoil', { dir: -1 }]], face: t > h0 + 0.38 ? { eyes: 'wide', mouth: 'scream', sweat: true } : { eyes: 'wide', mouth: 'o' } });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: shakeCam({ x: 560, y: 1080, z: 0.96, pitch: -1 }, t, h0 + 0.49, 22),
    actors: [p],
    over: c => {
      if (t < h0) return;
      contactShadow(c, 760, 1495, 250, 1480 - f.y);
      c.save(); c.translate(760, f.y);
      pixelDissolve(c, clamp(lt / 0.22), cc => homework(cc, 380, { n: 10, title: 'ALL HW' }), [-220, -820, 440, 860], { rebuild: true });
      c.restore();
      if (f.landed) { dust(c, 760, 1495, t - h0 - 0.49, 1.5); comicBurst(c, 800, 480, 165, t - h0 - 0.49, 'THUD!', { fill: PAL.cobalt }); }
    }
  });
  return { capY: 1600 };
});

// 24: Extreme reaction CU: Pip screams, facepalms, and lowers his head in defeat.
S(A('not') - 0.06, T_MINA_PICK, 'cut', (ctx, lt, t) => {
  const p = pip({
    x: 540,
    track: [[t - lt, 'bigGasp'], [t - lt + 0.36, 'facepalm']],
    talk: say(t, 11)
  });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: punch(shotCam('cu', pos(p, t)), lt, 0.05, 0.15),
    actors: [p],
    focus: { bg: 10 }
  });
  return { capY: 1600 };
});

// ======================================================================
//  BEAT 09 — MINA DISCOVERS THE LOOPHOLE (T_MINA_PICK -> "Nice")
// ======================================================================
// 25: Close-up of the abandoned remote; Mina enters and picks it up.
S(T_MINA_PICK, A('delete', 2) + 0.02, 'cut', (ctx, lt, t) => {
  const grabAt = 0.24;
  const mi = mina({ x: 350, track: [[t - lt, 'pickUp', { dir: 1 }]], face: { eyes: 'normal', mouth: 'smug', look: [0.6, 0.6] } });
  if (lt > grabAt) mi.holdR = remoteUp({ k: 0.36 });
  stage(ctx, t, {
    set: 'pipRoom',
    cam: { x: 430, y: 1320, z: 1.85 },
    actors: [mi],
    under: c => {
      if (lt <= grabAt) {
        c.save(); c.translate(450, 1450); c.rotate(1.35); deleteRemote(c, 190, {}); c.restore();
        contactShadow(c, 450, 1470, 70);
      }
    },
    focus: { bg: 7 }
  });
  return { capY: 1600, capHide: t < A('can') };
});

// 26: Medium shot in Mina's room (night): Mina smiles mischievously, points remote toward bedtime clock.
S(A('delete', 2) + 0.02, A('bedtime') + 0.05, 'cut', (ctx, lt, t) => {
  const mi = mina({
    x: 390,
    track: [[t - lt, 'holdRemote', { at: [0.18, -0.48] }]],
    holdR: remoteUp({ k: 0.34, glow: 0.5 }),
    face: { eyes: 'sparkle', mouth: 'smile', blush: true, look: [0.5, -0.3] },
    talk: say(t, 12), tilt: 0.06
  });
  stage(ctx, t, {
    set: 'minaRoom', opts: { mood: 'night' },
    cam: shotCam('mcu', pos(mi, t), { zoom: 0.90, dx: 90, dy: -85 }),
    actors: [mi],
    under: c => bedtimeClock(c, 730, 960, 85, '9:00 PM'),
    over: c => sparkles(c, 390, 1020, 220, lt, 8, 4, PAL.gold),
    focus: { bg: 6 }, mood: ['night', 0.35]
  });
  return { capY: 1600 };
});

// 27: Over-the-shoulder POV from behind Mina: red brackets lock onto 9:00 PM bedtime clock; thumb approaches DELETE.
S(A('bedtime') + 0.05, T_INTERCEPT, 'cut', (ctx, lt, t) => {
  stage(ctx, t, {
    set: 'minaRoom', opts: { mood: 'night' },
    cam: { x: 640, y: 760, z: 1.15 },
    actors: [],
    over: c => {
      bedtimeClock(c, 740, 620, 115, '9:00 PM');
      reticle(c, 740, 620, 145, lt - 0.05, { label: 'BEDTIME' });
    },
    focus: { bg: 5 }, mood: ['night', 0.35]
  });
  otsShoulder(ctx, CAST.mina, t, { side: -1 });
  // Small remote held up on right edge with thumb approaching
  SCREEN(ctx);
  ctx.save(); ctx.translate(820, 1340); ctx.rotate(-0.22);
  deleteRemote(ctx, 420, { glow: 0.7, screen: 'DELETE' });
  ctx.restore();
  return { capY: 1660 };
});

// ======================================================================
//  BEAT 10 — MOM WINS (T_INTERCEPT -> "I" #2)
// ======================================================================
// 28: Fast hand-intercept shot: Mom takes the remote before Mina presses it.
S(T_INTERCEPT, A('she', 2) - 0.06, 'cut', (ctx, lt, t) => {
  const g = 0.22, k = (lt - g) / 0.26;
  const m = mom({
    x: 330,
    track: [[t - lt, 'grab', { dir: 1 }], [t - lt + g + 0.28, 'holdRemote']],
    holdR: k >= 1 ? remoteUp({}) : null,
    talk: say(t, 13),
    face: { eyes: 'happy', mouth: 'smug', brows: 'one' }
  });
  const mi = mina({
    x: 740, flip: true,
    track: [[t - lt, 'holdOut'], [t - lt + g + 0.24, 'embarrassed']],
    holdR: k < 0 ? remoteUp({}) : null
  });
  stage(ctx, t, {
    set: 'minaRoom', opts: { mood: 'night' },
    cam: shotCam('two', pos(m, t), { b: pos(mi, t) }),
    actors: [m, mi], mood: ['night', 0.3],
    over: (c, o) => {
      if (k >= 0 && k < 1 && o.mom.handR && o.mina.handR) {
        c.save(); c.setTransform(lerpMatrix(o.mina.handR, o.mom.handR, ease(k), 60));
        upright(c); deleteRemote(c, 190, {}); c.restore();
      }
    }
  });
  return { capY: 1660 };
});

// 29: Tight CU of Mom — half-lidded eyes, confident smirk; she enables SELF DELETE.
S(A('she', 2) - 0.06, T_SELF_DEL, 'cut', (ctx, lt, t) => {
  const m = mom({
    x: 540,
    track: [[t - lt, 'holdRemote', { at: [0.18, -0.5] }]],
    holdR: remoteUp({ k: 0.3, screen: 'SELF DEL', glow: 0.7 }),
    face: { eyes: 'normal', lid: 0.45, mouth: 'smug', brows: 'one', look: [0.2, 0.2] }
  });
  stage(ctx, t, {
    set: 'minaRoom', opts: { mood: 'night' },
    cam: punch(shotCam('cu', pos(m, t), { zoom: 0.86, dy: 160 }), lt, 0.05, 0.12),
    actors: [m], focus: { bg: 9 }, mood: ['night', 0.28]
  });
  return { capY: 1600 };
});

// 30: Macro insert: remote dissolves out of Mom's hand, leaving a tiny puff of smoke.
S(T_SELF_DEL, A('i', 2) - 0.08, 'cut', (ctx, lt, t) => {
  minaRoom(ctx, { x: 540, y: 900, z: 1.4 }, t, { dof: 18, mood: 'night' }); moodGrade(ctx, 'night', 0.3);
  const pa = 0.20, diss = clamp((lt - 0.24) / 0.42);
  remoteInsert(ctx, lt, t, { look: CAST.mom, pressAt: pa, glowK: lt > pa ? 1 : 0.4, screen: 'SELF DEL', y: 840, dissolve: diss });
  SCREEN(ctx);
  if (lt < 0.26) reticle(ctx, 560, 720, 270, lt - 0.02, { label: 'SELF DELETE' });
  if (diss >= 0.4) poof(ctx, 560, 760, (lt - 0.41) * 0.85, 1.45);
  return { capY: 1600 };
});

// ======================================================================
//  BEAT 11 — FINAL REACTION & ENDING ("I" #2 -> end, clean hold, NO outro/rewind)
// ======================================================================
// 31: Reaction two-shot: Mina looks at her empty hands (pouting), then turns toward Pip.
S(A('i', 2) - 0.08, A('stopped') - 0.06, 'cut', (ctx, lt, t) => {
  const mi = mina({
    x: 540,
    track: [[t - lt, 'sad']],
    headYaw: lt > 0.28 ? 0.55 * ease(clamp((lt - 0.28) / 0.22)) : 0,
    face: { eyes: 'normal', mouth: 'frown', look: lt > 0.28 ? [0.7, 0] : [0, 0.5] }
  });
  stage(ctx, t, {
    set: 'minaRoom', opts: { mood: 'night' },
    cam: shotCam('mcu', pos(mi, t)),
    actors: [mi],
    focus: { bg: 7 }, mood: ['night', 0.22]
  });
  return { capY: 1600 };
});

// 32: Cut to Pip sitting beside the gigantic homework tower, exhausted and defeated ("I should have stopped at the homework.")
S(A('stopped') - 0.06, VO_DUR + 0.35, 'cut', (ctx, lt, t) => {
  const m = mom({ x: 200, s: 640, track: [[t - lt, 'smugArms']], face: { eyes: 'happy', mouth: 'smug', brows: 'one' } });
  const mi = mina({ x: 365, s: 510, track: [[t - lt, 'hipsAngry']], face: { eyes: 'normal', mouth: 'frown' } });
  const p = pip({ x: 565, y: 1510, s: 560, track: [[t - lt, 'sit']], nod: 0.35, face: { eyes: 'tired', mouth: 'frown', look: [0, 0.5] }, talk: say(t, 15) });
  stage(ctx, t, {
    set: 'pipRoom', fg: false,
    cam: camKeys(lt, [[0, { x: 550, y: 1140, z: 0.96 }], [1.2, { x: 565, y: 1150, z: 1.04 }]]),
    actors: [m, mi, p],
    over: c => { c.save(); c.translate(840, 1500); homework(c, 340, { n: 10, title: 'ALL HW' }); c.restore(); }
  });
  return { capY: 1600 };
});

// 33: Unobstructed ending shot of the homework tower with defeated Pip visible alongside it — clean comedic hold.
S(VO_DUR + 0.35, VO_DUR + 1.25, 'cut', (ctx, lt, t) => {
  const p = pip({ x: 565, y: 1510, s: 560, track: [[t - lt, 'sit']], nod: 0.35, face: { eyes: 'tired', mouth: 'frown', look: [0, 0.5] } });
  stage(ctx, t, {
    set: 'pipRoom', fg: false,
    cam: camKeys(lt, [[0, { x: 715, y: 1290, z: 1.30 }], [0.9, { x: 725, y: 1280, z: 1.38 }]]),
    actors: [p],
    over: c => { c.save(); c.translate(840, 1500); homework(c, 340, { n: 10, title: 'ALL HW' }); c.restore(); },
    focus: { bg: 5 }
  });
  return { capHide: true };
});
