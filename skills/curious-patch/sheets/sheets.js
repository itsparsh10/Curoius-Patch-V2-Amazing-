// ======================================================================
//  CURIOUS PATCH — design sheets (cast, acting, world, UI kit, sample frames, reference gap)
//  Rendered by render_sheets.js into sheets/out/*.jpg. Every drawing here uses the real engine
//  (engine/web/*.js), so what you see on a sheet is exactly what an episode renders.
// ======================================================================
const cv = document.getElementById('c'), C = cv.getContext('2d');
const SHEETS = {};
const BG = '#F4EFE6';
// render one 1080x1920 frame offscreen with the engine, then paste it scaled
const _fr = document.createElement('canvas'); _fr.width = W; _fr.height = H; const FR = _fr.getContext('2d');
function frame(x, y, sc, fn, label, o = {}) {
  FR.setTransform(1, 0, 0, 1, 0, 0); FR.globalAlpha = 1; FR.filter = 'none'; FR.fillStyle = '#000'; FR.fillRect(0, 0, W, H);
  FR.save(); fn(FR); FR.restore();
  if (o.vignette !== false) { FR.save(); FR.setTransform(1, 0, 0, 1, 0, 0); const g = FR.createRadialGradient(540, 900, 650, 540, 960, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,5,40,.22)'); FR.fillStyle = g; FR.fillRect(0, 0, W, H); FR.restore(); }
  C.save(); rrect(C, x, y, W * sc, H * sc, 18); C.clip(); C.drawImage(_fr, x, y, W * sc, H * sc); C.restore();
  rrect(C, x, y, W * sc, H * sc, 18); C.lineWidth = 4; C.strokeStyle = INK; C.stroke();
  if (label) { text(C, label, x + W * sc / 2, y + H * sc + 34, 26, INK, INK, 0, UIF, 700); }
  if (o.sub) text(C, o.sub, x + W * sc / 2, y + H * sc + 66, 19, '#6B6478', INK, 0, UIF, 500);
}
function header(title, sub, w) {
  C.fillStyle = BG; C.fillRect(0, 0, cv.width, cv.height);
  // fabric header band with stitch
  rrect(C, 30, 26, w - 60, 150, 30); fillStroke(C, PAL.navy, 0);
  stitch(C, () => rrect(C, 44, 40, w - 88, 122, 22), PAL.gold, 4, [18, 12]);
  patchMark(C, 120, 101, 84, PAL.gold, -.15);
  text(C, title, 190, 88, 62, '#fff', INK, 0, TITLE, 400, 'left');
  text(C, sub, 192, 140, 24, '#C7CBEA', INK, 0, UIF, 500, 'left');
  text(C, 'CURIOUS PATCH · design bible', w - 70, 100, 24, PAL.gold, INK, 0, UIF, 700, 'right');
}
function note(x, y, str, size = 22, col = '#3A3550', align = 'left', weight = 500) { text(C, str, x, y, size, col, INK, 0, UIF, weight, align); }
function swatch(x, y, col, label) { rrect(C, x, y, 34, 34, 8); fillStroke(C, col, 3); note(x + 44, y + 18, label, 17, '#3A3550'); }
function card(x, y, w, h, fill = '#FFFFFF') { rrect(C, x + 6, y + 8, w, h, 26); C.fillStyle = 'rgba(20,18,36,.08)'; C.fill(); rrect(C, x, y, w, h, 26); fillStroke(C, fill, 3, '#D9D2C3'); }
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

async function drawSheet(n) {
  const S = SHEETS[n]; cv.width = S.w; cv.height = S.h; C.setTransform(1, 0, 0, 1, 0, 0); await S.draw(C);
}

// ----------------------------------------------------------------------
// 01 — CAST LINEUP
// ----------------------------------------------------------------------
SHEETS['01_cast_lineup'] = { w: 3200, h: 1800, async draw(ctx) {
  header('MEET THE PATCH FAMILY', 'The locked cast. Every silhouette is different, nothing is borrowed from a competitor.', 3200);
  const cast = [
    ['pip', 'PIP', '@PatchPlays · 11 · the hero', 'Cobalt zip hoodie, gold star patch,\nknee patch + odd socks, cowlick tuft', 980, { eyes: 'normal', mouth: 'grin' }, { aL: .15, aR: 2.5 }],
    ['mina', 'MINA', '@MinaStar · 7 · little sister', 'Mint overalls, star clip, twin puffs,\ncopies everything Pip does', 980, { eyes: 'happy', mouth: 'laugh', blush: true }, 'cheer'],
    ['mom', 'MOM', '@MomBoss · secret #1 gamer', 'Coral sweater, white collar, gold\nround glasses, teal scrunchie pony', 980, { eyes: 'normal', mouth: 'smug', brows: 'one' }, 'hips'],
    ['dad', 'DAD', '@PixelDad · dad-joke engine', 'Forest flannel, stubble beard,\nwristwatch, "#1 DAD" mug', 1000, { eyes: 'normal', mouth: 'grin' }, { aL: -.75, aR: .12 }],
    ['leo', 'LEO', '@LeoBlox · best friend', 'Purple hoodie, charcoal sleeves,\nheadphones round the neck', 960, { eyes: 'normal', mouth: 'smile', look: [.3, 0] }, { aL: .1, aR: 1.3 }],
    ['nana', 'NANA', '@NanaKnits · sews every patch', 'Teal knit cardigan, silver bun\nwith knitting needles, glasses chain', 950, { eyes: 'happy', mouth: 'smile' }, 'idle'],
  ];
  const x0 = 235, dx = 390, fy = 1330;
  // floor band
  rrect(ctx, 60, fy - 40, 3080, 100, 40); ctx.fillStyle = '#E6DCC8'; ctx.fill();
  cast.forEach(([k, nm, sub, desc, s, face, pose], i) => {
    const x = x0 + i * dx, L = CAST[k];
    drawAvatar(ctx, { x, y: fy, s: s * .64, look: L, pose, face, t: .4 + i, hold: k === 'dad' ? (c, u) => mugProp(c, -u * .3, -u * .02, u * .12) : null });
    text(ctx, nm, x, fy + 130, 64, L.shirt === '#FEF3C7' ? L.bib : L.shirt, INK, 10, TITLE, 400);
    note(x, fy + 185, sub, 22, '#3A3550', 'center', 700);
    desc.split('\n').forEach((ln, j) => note(x, fy + 225 + j * 30, ln, 19, '#6B6478', 'center'));
    // swatches
    const cols = [L.shirt, L.bib || L.sleeve, L.pants, L.hairCol, L.skin, L.scrunchie || L.kneePatch || L.clip || L.strings || L.watch || L.needles].filter(Boolean).slice(0, 6);
    cols.forEach((c, j) => { rrect(ctx, x - 105 + j * 36, fy + 300, 30, 30, 7); fillStroke(ctx, c, 3); });
  });
  // dog + mystery
  const bx = x0 + 6 * dx + 10;
  drawDog(ctx, { x: bx, y: fy, s: 330, pose: 'sit', face: { mouth: 'pant' }, t: 1 });
  text(ctx, 'BUTTON', bx, fy + 130, 64, PAL.terracotta, INK, 10, TITLE, 400);
  note(bx, fy + 185, 'the family dog · steals things', 22, '#3A3550', 'center', 700);
  note(bx, fy + 225, 'Caramel eye patch + one dark ear,', 19, '#6B6478', 'center'); note(bx, fy + 255, 'cobalt collar with a patch tag', 19, '#6B6478', 'center');
  // hollow (series mystery) small, on the right
  ctx.save(); ctx.globalAlpha = .95;
  drawAvatar(ctx, { x: 2990, y: fy, s: 520, look: CAST.hollow, pose: 'idle', t: 2 });
  ctx.restore();
  text(ctx, 'h0llow', 2990, fy + 130, 64, '#4B5563', INK, 10, TITLE, 400);
  note(2990, fy + 185, '??? · series mystery', 22, '#3A3550', 'center', 700);
  note(2990, fy + 225, 'Hidden somewhere in every episode,', 19, '#6B6478', 'center'); note(2990, fy + 255, 'never explained (yet). Return hook.', 19, '#6B6478', 'center');
  // height guide
  for (let k = 0; k < 4; k++) { const y = fy - k * 220; ctx.save(); ctx.setLineDash([10, 14]); line(ctx, 80, y, 3120, y, 2, 'rgba(20,18,36,.12)'); ctx.restore(); }
  note(70, fy - 900, 'Height line-up · Pip and Mina stay at kid scale; Mina is 86% of Pip so they read as siblings in every two-shot.', 22, '#6B6478');
} };

// head-and-shoulders portrait inside a round-corner tile
function portrait(ctx, x, y, w, h, look, face, o = {}) {
  ctx.save(); rrect(ctx, x, y, w, h, 24); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.bg || '#E6F0EC'); g.addColorStop(1, shade(o.bg || '#E6F0EC', -.06)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const s = w * 1.75; drawAvatar(ctx, { x: x + w / 2, y: y + h * .5 + s * .9, s, look, face, pose: o.pose || 'idle', t: o.t ?? .5, shadow: false, tilt: o.tilt || 0, breathe: false, noScale: true });
  ctx.restore(); rrect(ctx, x, y, w, h, 24); fillStroke(ctx, null, 3, '#CFC6B4');
  if (o.label) note(x + w / 2, y + h + 26, o.label, 20, '#3A3550', 'center', 700);
}
const EXPR = [
  ['happy', { eyes: 'happy', mouth: 'grin', blush: true }],
  ['talking', { eyes: 'normal', mouth: 'open' }],
  ['shocked', { eyes: 'wide', mouth: 'scream', brows: 'up', sweat: true }],
  ['angry', { eyes: 'angry', mouth: 'teeth', anger: true }],
  ['crying', { eyes: 'sad', mouth: 'openSad', tears: 1, well: true }],
  ['smug', { eyes: 'normal', mouth: 'smug', brows: 'one', look: [.4, 0] }],
  ['star-eyed', { eyes: 'star', mouth: 'laugh' }],
  ['love / proud', { eyes: 'heart', mouth: 'smile', blush: true }],
  ['worried', { eyes: 'normal', mouth: 'wavy', brows: 'worried', sweat: true, look: [-.3, .2] }],
  ['tired', { eyes: 'tired', mouth: 'flat' }],
];
SHEETS['02_acting_sheet'] = { w: 3200, h: 2350, async draw(ctx) {
  header('ACTING SHEET', 'Faces do the acting. Brows are always on, eyes are glossy with two highlights, tears pool before they fall.', 3200);
  const rows = [['pip', '#DCE8FF'], ['mina', '#D9F5EA'], ['mom', '#FFE4D2'], ['dad', '#DDEFE2']];
  rows.forEach(([k, bg], r) => {
    const y = 240 + r * 420; text(ctx, CAST[k].name.toUpperCase(), 120, y + 170, 56, k === 'mina' ? PAL.mint : CAST[k].shirt, INK, 9, TITLE, 400);
    EXPR.forEach(([lab, f], i) => portrait(ctx, 240 + i * 288, y, 260, 330, CAST[k], f, { bg, label: lab, t: .3 + i * .7 }));
  });
  // chemistry strip
  const y = 1960; note(60, y - 20, 'Sibling + family chemistry: the poses that repeat every episode', 26, INK, 'left', 700);
  const strip = [
    ['Mina copies Pip', c => { drawAvatar(c, { x: 150, y: 330, s: 300, look: CAST.pip, pose: 'hips', face: { eyes: 'normal', mouth: 'smug', brows: 'one' }, t: 1 }); drawAvatar(c, { x: 300, y: 330, s: 300, look: CAST.mina, pose: 'hips', face: { eyes: 'normal', mouth: 'smug', brows: 'one' }, t: 2 }); }],
    ['Pip shields Mina', c => { drawAvatar(c, { x: 270, y: 330, s: 260, look: CAST.mina, pose: 'shy', face: { eyes: 'sad', mouth: 'wavy', well: true }, t: 1 }); drawAvatar(c, { x: 170, y: 330, s: 300, look: CAST.pip, pose: { aL: .1, aR: 1.5 }, face: { eyes: 'angry', mouth: 'flat' }, t: 1.4 }); }],
    ['The hug (Day-5 payoff)', c => { drawAvatar(c, { x: 260, y: 330, s: 260, look: CAST.mina, pose: 'hug', face: { eyes: 'happy', mouth: 'smile', tears: .5 }, t: 1, flip: true }); drawAvatar(c, { x: 175, y: 330, s: 300, look: CAST.pip, pose: 'hug', face: { eyes: 'closed', mouth: 'smile', tears: .6 }, t: 1 }); }],
    ['Mom: "one more minute"', c => { drawAvatar(c, { x: 225, y: 330, s: 300, look: CAST.mom, pose: 'think', face: { eyes: 'normal', mouth: 'smug', brows: 'one', look: [.4, 0] }, t: 1 }); }],
    ['Dad joke, nobody laughs', c => { drawAvatar(c, { x: 150, y: 330, s: 300, look: CAST.dad, pose: 'wave', face: { eyes: 'happy', mouth: 'laugh' }, t: 1 }); drawAvatar(c, { x: 310, y: 330, s: 260, look: CAST.leo, pose: 'crossed', face: { eyes: 'tired', mouth: 'flat' }, t: 1 }); }],
    ['Button steals the sock', c => { drawDog(c, { x: 230, y: 330, s: 240, pose: 'stand', face: { mouth: 'smile', ears: 'up' }, t: 1, hold: null }); c.save(); c.translate(318, 196); c.rotate(.5); rrect(c, -18, -10, 36, 70, 14); fillStroke(c, '#34D399', 4); c.restore(); }],
    ['h0llow, hidden', c => { c.fillStyle = '#2A2F5E'; c.fillRect(0, 0, 460, 360); drawAvatar(c, { x: 330, y: 330, s: 200, look: CAST.hollow, t: 1 }); drawAvatar(c, { x: 150, y: 330, s: 300, look: CAST.pip, pose: 'idle', face: { eyes: 'wide', mouth: 'o', look: [.6, 0] }, t: 1 }); }],
  ];
  strip.forEach(([lab, fn], i) => { const x = 60 + i * 445; ctx.save(); rrect(ctx, x, y, 420, 330, 24); ctx.clip(); ctx.fillStyle = '#EFE8DA'; ctx.fillRect(x, y, 420, 330); ctx.translate(x - 20, y + 45); ctx.scale(.9, .9); fn(ctx); ctx.restore(); rrect(ctx, x, y, 420, 330, 24); fillStroke(ctx, null, 3, '#CFC6B4'); note(x + 210, y + 360, lab, 21, '#3A3550', 'center', 700); });
} };

// ----------------------------------------------------------------------
// 03 — WORLD SHEET: the 4 house locations + Patch Park + Void Server, each with depth layers
// ----------------------------------------------------------------------
const camAt = (z = 1, x = 540, y = 960) => ({ x, y, z, r: 0 });
SHEETS['03_world'] = { w: 3200, h: 1780, async draw(ctx) {
  header('THE WORLD', 'One house the audience learns by heart (4 rooms) + one in-game world. Every set has BG / characters / blurred FG.', 3200);
  const sc = .37, fw = W * sc, gap = 60, y1 = 230;
  const sets = [
    ['LIVING ROOM', 'sage stripes · mustard sofa · Nana\'s quilt', c => { const k = camAt(1); livingRoom(c, k, 1, { sofaY: 1330 }); applyCam(c, k, 1);
      drawAvatar(c, { x: 360, y: 1330, s: 560, look: CAST.mom, pose: 'hips', face: { eyes: 'normal', mouth: 'smug', brows: 'one' }, t: 1 }); drawAvatar(c, { x: 700, y: 1400, s: 480, look: CAST.pip, pose: 'shrug', face: { eyes: 'wide', mouth: 'o' }, t: 1 }); livingRoomFG(c, k, 1); }],
    ['KITCHEN', 'cream + sage cabinets · Mina\'s fridge art', c => { const k = camAt(1); kitchen(c, k, 1, {}); applyCam(c, k, 1);
      drawAvatar(c, { x: 330, y: 1420, s: 600, look: CAST.dad, pose: { aL: -.75, aR: .1 }, face: { eyes: 'happy', mouth: 'grin' }, t: 1, hold: (cc, u) => mugProp(cc, -u * .3, -u * .02, u * .12) }); drawAvatar(c, { x: 720, y: 1460, s: 420, look: CAST.mina, pose: 'cheer', face: { eyes: 'happy', mouth: 'laugh' }, t: 1 }); kitchenFG(c, k, 1); }],
    ['PIP\'S ROOM', 'cobalt dusk · fairy lights · desk + quilt bed', c => { const k = camAt(1); pipRoom(c, k, 1, {}); applyCam(c, k, 1);
      drawAvatar(c, { x: 520, y: 1420, s: 600, look: CAST.pip, pose: 'phone', face: { eyes: 'normal', mouth: 'smile', look: [0, .5] }, t: 1 }); pipRoomFG(c, k, 1); }],
    ['BACKYARD', 'treehouse · fence · Button\'s doghouse', c => { const k = camAt(1); backyard(c, k, 1, {}); applyCam(c, k, 1);
      drawAvatar(c, { x: 420, y: 1480, s: 560, look: CAST.leo, pose: 'wave', face: { eyes: 'happy', mouth: 'grin' }, t: 1 }); drawDog(c, { x: 760, y: 1500, s: 300, pose: 'sit', face: { mouth: 'pant' }, t: 1 }); backyardFG(c, k, 1); }],
    ['PATCH PARK (in-game)', 'cube trees · stitched baseplate · patch spawn', c => { const k = camAt(1); patchPark(c, k, 1, {}); applyCam(c, k, 1);
      drawAvatar(c, { x: 540, y: 1500, s: 560, look: CAST.pip, pose: 'armsUp', face: { eyes: 'star', mouth: 'laugh' }, t: 1, tag: true }); drawAvatar(c, { x: 200, y: 1300, s: 340, look: CAST.p2, pose: walkPose(1), face: {}, t: 1, tag: 'TurboToast' }); drawAvatar(c, { x: 880, y: 1290, s: 330, look: CAST.noob, pose: 'wave', face: { mouth: 'grin' }, t: 1, tag: 'guest_2041' }); patchParkFG(c, k, 1); }],
    ['VOID SERVER', 'bans · glitches · where h0llow lives', c => { const k = camAt(1); voidServer(c, k, 1, {}); applyCam(c, k, 1);
      drawAvatar(c, { x: 420, y: 1450, s: 560, look: CAST.pip, pose: 'panic', face: { eyes: 'wide', mouth: 'scream', sweat: true }, t: 1 }); drawAvatar(c, { x: 800, y: 1250, s: 380, look: CAST.hollow, t: 1 }); }],
  ];
  sets.forEach(([lab, sub, fn], i) => frame(60 + i * (fw + gap) - (i ? 0 : 0), y1, sc, fn, lab, { sub }));
  // depth breakdown row
  const y2 = 1200, sc2 = .3, fw2 = W * sc2;
  note(60, y2 - 20, 'Depth layers (living room): every shot is BG → characters → blurred FG. This is what makes the reference look "expensive".', 26, INK, 'left', 700);
  const k = camAt(1);
  frame(60, y2 + 20, sc2, c => livingRoom(c, k, 1, {}), '1 · BACKGROUND', { sub: 'wall parallax .5, wainscot .72, floor 1.0' });
  frame(60 + (fw2 + 50), y2 + 20, sc2, c => { c.fillStyle = '#9E9E9E'; c.fillRect(0, 0, W, H); applyCam(c, k, 1); drawAvatar(c, { x: 540, y: 1400, s: 640, look: CAST.pip, pose: 'wave', face: { eyes: 'happy', mouth: 'grin' }, t: 1 }); }, '2 · CHARACTERS', { sub: 'feet on the floor line, ground shadow' });
  frame(60 + 2 * (fw2 + 50), y2 + 20, sc2, c => { c.fillStyle = '#9E9E9E'; c.fillRect(0, 0, W, H); livingRoomFG(c, k, 1); }, '3 · FOREGROUND (blur 7px)', { sub: 'table edge, mug, leaves at parallax 1.35' });
  frame(60 + 3 * (fw2 + 50), y2 + 20, sc2, c => { livingRoom(c, k, 1, {}); applyCam(c, k, 1); drawAvatar(c, { x: 540, y: 1400, s: 640, look: CAST.pip, pose: 'wave', face: { eyes: 'happy', mouth: 'grin' }, t: 1 }); livingRoomFG(c, k, 1); }, '= FINAL', { sub: 'depth with no 3D engine' });
  // mood variants
  const mx = 60 + 4 * (fw2 + 50) + 40;
  note(mx, y2 - 20, 'Mood: the same room carries the emotion', 26, INK, 'left', 700);
  frame(mx, y2 + 20, sc2, c => { pipRoom(c, k, 1, { mood: 'night' }); applyCam(c, k, 1); drawAvatar(c, { x: 540, y: 1420, s: 620, look: CAST.pip, pose: 'sit', face: { eyes: 'sad', mouth: 'frown', tears: .7, well: true }, t: 1 }); pipRoomFG(c, k, 1); moodGrade(c, 'night'); }, 'NIGHT · sad beat', { sub: 'moodGrade("night"), indigo shadows' });
  frame(mx + fw2 + 50, y2 + 20, sc2, c => { backyard(c, k, 1, { mood: 'evening' }); applyCam(c, k, 1); drawAvatar(c, { x: 420, y: 1500, s: 520, look: CAST.pip, pose: 'hug', face: { eyes: 'closed', mouth: 'smile' }, t: 1 }); drawAvatar(c, { x: 620, y: 1500, s: 460, look: CAST.mina, pose: 'hug', face: { eyes: 'happy', mouth: 'smile', tears: .4 }, t: 1, flip: true }); backyardFG(c, k, 1); moodGrade(c, 'evening'); }, 'EVENING · warm payoff', { sub: 'soft-light gold grade' });
  frame(mx + 2 * (fw2 + 50), y2 + 20, sc2, c => { livingRoom(c, k, 1, { dof: 9 }); applyCam(c, k, 1); drawAvatar(c, { x: 540, y: 700 + 1600 * .865, s: 1600, look: CAST.mina, pose: 'idle', face: { eyes: 'sparkle', mouth: 'o', blush: true }, t: 1, shadow: false }); }, 'CLOSE-UP · dof 9px', { sub: 'background blur for emotion shots' });
} };

// caption exactly as main.js draws it (Montserrat Black, navy outline, keyword colour)
function capSample(c, str, col = '#fff', y = 1250, size = 96) {
  c.save(); SCREEN(c); c.translate(540, y);
  text(c, str, 0, 10, size, 'rgba(15,8,25,.55)', 'rgba(15,8,25,.55)', size * .3, FONT, 900);
  text(c, str, 0, 0, size, col, '#141224', size * .24, FONT, 900); c.restore();
}
const K = camAt(1);
const bustAt = (c, look, hy, sz, face, pose = 'idle', o = {}) => { const s2 = sz * .72; drawAvatar(c, Object.assign({ x: 540, y: hy + s2 * .865, s: s2, look, face, pose, t: 1, shadow: false }, o)); };
const soft = (fn, o = {}) => c => { fn(c, Object.assign({ dof: 10, fg: false }, o)); };
const item = { sword: (c, x, y, s) => { c.save(); c.translate(x, y); c.rotate(-.7); rrect(c, -s * .08, -s * .5, s * .16, s * .75, 6); fillStroke(c, '#E5E7EB', 4); rrect(c, -s * .25, s * .22, s * .5, s * .1, 6); fillStroke(c, PAL.gold, 4); rrect(c, -s * .06, s * .3, s * .12, s * .22, 4); fillStroke(c, PAL.woodD, 4); c.restore(); },
  hug: (c, x, y, s) => heart(c, x, y, s * .4, '#FF4F7E', 5), coin: (c, x, y, s) => patchCoin(c, x, y, s * .4, 0), pet: (c, x, y, s) => drawDog(c, { x, y: y + s * .5, s: s * .9, pose: 'sit', t: 0, shadow: false }),
  drawing: (c, x, y, s) => { rrect(c, x - s * .4, y - s * .4, s * .8, s * .8, 6); fillStroke(c, '#fff', 4); for (const [dx, col] of [[-.18, PAL.cobalt], [.18, PAL.mint]]) { circle(c, x + dx * s, y - s * .1, s * .1); c.lineWidth = 3; c.strokeStyle = col; c.stroke(); line(c, x + dx * s, y, x + dx * s, y + s * .22, 3, col); } } };

SHEETS['04_ui_kit'] = { w: 3200, h: 3990, async draw(ctx) {
  header('CUSTOM UI KIT', 'Story-specific game UI that is ours: navy + gold stitch panels, cream phone, Lilita headers, Fredoka body.', 3200);
  const sc = .45, fw = W * sc, gx = 60, gap = (3200 - 120 - 6 * fw) / 5, rows = [240, 1230, 2220];
  const F = [
    ['PATCH NOTES', 'replaces the Robux counter', c => { livingRoom(c, K, 1, { dof: 10 }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1700, s: 760, look: CAST.pip, pose: 'shrug', face: { eyes: 'wide', mouth: 'o' }, t: 1 }); SCREEN(c);
      patchNotes(c, 3, [['Mom now counts to 3.5', 0, 'nerf'], ['Pip can pause any game', .2, 'new'], ['Fixed: sister crying', .4, 'fix']], { version: 'v1.3', known: 1, x: 120, w: 840, y: 160 }); }],
    ['QUEST + HUD CHIP', 'goal on screen, always top-left', c => { patchPark(c, K, 1, { dof: 8 }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1650, s: 720, look: CAST.pip, pose: 'point', face: { eyes: 'normal', mouth: 'grin' }, t: 1 }); SCREEN(c);
      questTracker(c, 3, 'QUEST', 'Find Mina\'s lost patch', 0, 1, { w: 640 }); hudChip(c, 'PATCH COINS', '1,250', { x: 680, y: 60, icon: 'coin' }); }],
    ['CHAT LOG', 'story told in chat lines', c => { pipRoom(c, K, 1, { dof: 8 }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1750, s: 820, look: CAST.pip, pose: 'phone', face: { eyes: 'normal', mouth: 'flat', look: [0, .5] }, t: 1 }); SCREEN(c);
      chatLog(c, 3, [['MinaStar', 'can I play with u?', '#34D399', 0], ['PatchPlays', 'not now', '#60A5FA', .3], ['MinaStar', 'ok :(', '#34D399', .6], ['LeoBlox', 'bro she just wants to play', '#C084FC', .9]], { w: 1000, x: 40, typing: 'fine. one game' }); }],
    ['PHONE · FRIENDS', 'light theme, cobalt case', c => { livingRoom(c, K, 1, { dof: 12 }); SCREEN(c);
      phoneFrame(c, 3, { app: 'Friends', tab: 'friends', y: 230 }, (cc, sx, sy, sw) => friendList(cc, 3, sx, sy, sw, [{ look: CAST.leo, name: 'LeoBlox', online: true, best: true, status: 'In game: Quilt Obby', btn: 'Join' }, { look: CAST.mina, name: 'MinaStar', online: false, status: 'Offline · 3 days', btn: 'Invite' }, { look: CAST.mom, name: 'MomBoss', online: true, status: 'Online · rank #1' }, { look: CAST.dad, name: 'PixelDad', online: false, status: 'Last seen 2019' }])); }],
    ['PUSH NOTIFICATION', 'drops in, one line of story', c => { kitchen(c, K, 1, { dof: 8 }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1720, s: 800, look: CAST.mom, pose: 'phone', face: { eyes: 'wide', mouth: 'o', brows: 'up', look: [0, .5] }, t: 1 }); SCREEN(c);
      notifyToast(c, 2, { look: CAST.mina, title: 'MinaStar sent a trade', body: 'Offer: 1 cookie for your account', accent: PAL.mint, y: 90 }); notifyToast(c, 2, { look: CAST.dad, title: 'PixelDad', body: 'why is the wifi named PIP NO', accent: PAL.forest, y: 270 }); }],
    ['BAN SCREEN', 'shakes in, red stitch', c => { patchPark(c, K, 1, { dof: 10 }); SCREEN(c); banScreen(c, 2, { who: 'PatchPlays', reason: 'Ignored your sister 47 times', time: 'Ban ends: when you say sorry' }); }],
    ['SCREEN QUIZ', 'viewers vote, % reveals', c => { backyard(c, K, 1, { dof: 10 }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 2050, s: 900, look: CAST.mina, pose: 'shy', face: { eyes: 'normal', mouth: 'wavy', look: [0, -.4] }, t: 1 }); SCREEN(c);
      quizCard(c, 3, { q: 'Should Pip say sorry?', options: [['Yes, right now', 78], ['Ban him longer', 17], ['Ask Button', 5]], pick: 0, reveal: 1, y: 200 }); }],
    ['TRADE WINDOW', 'trade bar = the joke', c => { pipRoom(c, K, 1, { dof: 12 }); SCREEN(c);
      tradeWindow(c, 3, { with: 'MinaStar', withLook: CAST.mina, you: [{ label: 'Legend Sword', draw: item.sword }, { label: '5,000 coins', draw: item.coin }], them: [{ label: '1 hug', draw: item.hug }], value: -.85, y: 300 }); }],
    ['DAY CARD', 'a patch sews itself on', c => { patchPark(c, K, 1, {}); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1500, s: 560, look: CAST.pip, pose: walkPose(1), face: { eyes: 'normal', mouth: 'smile' }, t: 1 }); patchParkFG(c, K, 1); dayTitle(c, 'DAY 2', .4, { y: 520 }); }],
    ['IN-WORLD SUBSCRIBE', 'click sews a patch on Pip', c => { livingRoom(c, K, 1, { dof: 8 }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1750, s: 840, look: CAST.pip, pose: 'cheer', face: { eyes: 'star', mouth: 'laugh' }, t: 1 }); SCREEN(c);
      subscribeButton(c, 540, 520, 1.2, .8); cursor(c, 600, 540, .4); patchMark(c, 700, 1240, 120, PAL.gold, .2); sparkles(c, 700, 1240, 140, .4, 8, 5); }],
    ['COMMENTS', 'pinned by @CuriousPatch', c => { backyard(c, K, 1, { dof: 10 }); applyCam(c, K, 1); drawAvatar(c, { x: 360, y: 1880, s: 700, look: CAST.pip, pose: 'idle', face: { eyes: 'happy', mouth: 'grin' }, t: 1 }); drawAvatar(c, { x: 720, y: 1880, s: 600, look: CAST.mina, pose: 'cheer', face: { eyes: 'happy', mouth: 'laugh' }, t: 1 }); SCREEN(c);
      commentsSheet(c, [['CuriousPatch', 'Did you find the bug? 🐞', CAST.pip], ['minecraftmoon', 'the clock goes backwards!!', CAST.p3], ['blox_kid09', 'Mina is the real admin', CAST.p2]], 3, { count: '1,204', y: 120 }); }],
    ['BUG HUNT REVEAL', 'every episode hides 1 bug', c => { livingRoom(c, K, 1, { bug: 'clock' }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1500, s: 560, look: CAST.dad, pose: 'shrug', face: { eyes: 'normal', mouth: 'wavy', brows: 'worried' }, t: 1 }); SCREEN(c);
      bugReveal(c, 1, { x: 455, y: 520, r: 110, label: 'CLOCK RUNS BACKWARD', lx: 540, ly: 1700 }); }],
    ['STITCH WIPE', 'signature transition', c => { livingRoom(c, K, 1, {}); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1500, s: 600, look: CAST.mina, pose: 'wave', face: { eyes: 'happy', mouth: 'grin' }, t: 1 }); stitchWipe(c, .09); }],
    ['PIXEL GLITCH', '"patch applied", 3 frames', c => { kitchen(c, K, 1, {}); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1480, s: 620, look: CAST.mom, pose: 'armsUp', face: { eyes: 'wide', mouth: 'scream' }, t: 1 }); pixelGlitch(c, 1, 7); }],
    ['REWIND END', 'loop back to frame 1', c => { livingRoom(c, K, 1, { dof: 4 }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1750, s: 840, look: CAST.mina, pose: 'hips', face: { eyes: 'normal', mouth: 'smug', brows: 'one' }, t: 1 }); rewindCard(c, .5, { stamp: 'DAY 1 · 08:15' }); }],
    ['DIALOG + CAPTION', 'NPC box + 1-2 word caption', c => { patchPark(c, K, 1, {}); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1520, s: 600, look: CAST.nana, pose: 'wave', face: { eyes: 'happy', mouth: 'open' }, t: 1, tag: true }); patchParkFG(c, K, 1); SCREEN(c);
      speech(c, 540, 470, 'I sewed a NEW one!', 1, { ty: 110 }); capSample(c, 'Nana', '#2DD4BF', 1320); dialogBox(c, 'NanaKnits', 'Bring me 3 patches, dear.', 1, { look: CAST.nana }); }],
  ];
  F.forEach(([lab, sub, fn], i) => { const r = Math.floor(i / 6), col = i % 6; frame(gx + col * (fw + gap), rows[r], sc, fn, lab, { sub }); });
  // palette + type row
  const y = 3270, x0 = 60;
  card(x0, y - 20, 3080, 700, '#FFFFFF');
  note(x0 + 40, y + 30, 'PALETTE (locked)', 30, INK, 'left', 700);
  const pal = [['ink #141224', PAL.ink], ['navy #1B1F3B', PAL.navy], ['cobalt #2563EB', PAL.cobalt], ['gold #FACC15', PAL.gold], ['mustard #EAB308', PAL.mustard], ['coral #F97316', PAL.coral], ['teal #14B8A6', PAL.teal], ['mint #10B981', PAL.mint], ['forest #15803D', PAL.forest], ['grape #7C3AED', PAL.grape], ['berry #E11D48', PAL.berry], ['sage #E6F0EC', PAL.sage], ['cream #FFF8EC', PAL.cream], ['wood #B7794A', PAL.wood], ['terracotta #E07A5F', PAL.terracotta]];
  pal.forEach(([l, c], i) => { const px = x0 + 40 + (i % 8) * 370, py = y + 80 + Math.floor(i / 8) * 90; rrect(ctx, px, py, 70, 70, 14); fillStroke(ctx, c, 3); note(px + 86, py + 36, l, 22, '#3A3550', 'left', 600); });
  note(x0 + 40, y + 300, 'TYPE', 30, INK, 'left', 700);
  text(ctx, 'DAY 3 · PATCH NOTES', x0 + 40, y + 380, 70, PAL.cobalt, INK, 0, TITLE, 400, 'left'); note(x0 + 40, y + 430, 'Lilita One — titles, day cards, panel headers (not the competitor\'s Luckiest Guy)', 22, '#6B6478');
  text(ctx, 'MinaStar sent a trade request', x0 + 1250, y + 380, 52, INK, INK, 0, UIF, 700, 'left'); note(x0 + 1250, y + 430, 'Fredoka — all UI body text, chat, usernames', 22, '#6B6478');
  ctx.save(); ctx.translate(x0 + 2500, y + 375); text(ctx, 'SORRY,', 0, 0, 80, PAL.gold, INK, 19, FONT, 900); ctx.restore(); note(x0 + 2500, y + 430, 'Montserrat Black — captions only', 22, '#6B6478', 'center');
  note(x0 + 40, y + 520, 'CAPTION COLOURS', 30, INK, 'left', 700);
  [['money / coins', PAL.gold], ['numbers', '#60A5FA'], ['danger / ban', '#FB7185'], ['wins / fixes', '#4ADE80'], ['Mina', '#34D399'], ['Mom', '#FDBA74'], ['secrets / h0llow', '#C4B5FD']].forEach(([l, c], i) => { const px = x0 + 40 + i * 430; text(ctx, l.split(' ')[0].toUpperCase(), px, y + 600, 46, c, INK, 11, FONT, 900, 'left'); note(px, y + 650, l, 20, '#6B6478'); });
} };

// ----------------------------------------------------------------------
// 05 — SAMPLE FRAMES: a concept episode, storyboarded with the real engine
// "What if your little sister could BAN you from Roblox?"
// ----------------------------------------------------------------------
SHEETS['05_sample_frames'] = { w: 3200, h: 1990, async draw(ctx) {
  header('SAMPLE FRAMES · concept episode', '"What if your little sister could BAN you from Roblox?"  Hook → setup → escalation → emotional turn → payoff → twist + loop.', 3200);
  const sc = .385, fw = W * sc, gap = (3200 - 120 - 7 * fw) / 6, rows = [240, 1120];
  const PN = [['Mina got admin', 0, 'new']];
  const F = [
    ['0:00 HOOK', 'smirk + one word', c => { pipRoom(c, K, 1, { dof: 10, mood: 'evening' }); applyCam(c, K, 1); bustAt(c, CAST.mina, 640, 2000, { eyes: 'normal', mouth: 'smug', brows: 'one', look: [.3, 0] }); SCREEN(c); uiBtn(c, 290, 1330, 500, 110, 'BAN PatchPlays', UI.red, { size: 42 }); cursor(c, 640, 1380, .3); capSample(c, 'BANNED.', '#FB7185', 1620); }],
    ['0:02 SETUP', 'Pip ignores Mina', c => { pipRoom(c, K, 1, {}); applyCam(c, K, 1); drawAvatar(c, { x: 720, y: 1430, s: 600, look: CAST.pip, pose: 'phone', face: { eyes: 'normal', mouth: 'flat', look: [.6, .3] }, t: 1 }); drawAvatar(c, { x: 260, y: 1360, s: 420, look: CAST.mina, pose: 'shy', face: { eyes: 'sad', mouth: 'wavy', well: true }, t: 1 }); pipRoomFG(c, K, 1); SCREEN(c);
      chatLog(c, 3, [['MinaStar', 'can I play?', '#34D399', 0], ['PatchPlays', 'not now', '#60A5FA', .2]], { w: 640, lines: 2 }); capSample(c, 'not now', '#fff'); }],
    ['0:06 THE RULE', 'admin panel appears', c => { pipRoom(c, K, 1, { dof: 9, mood: 'night' }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 2120, s: 900, look: CAST.mina, pose: 'armsUp', face: { eyes: 'star', mouth: 'laugh' }, t: 1 }); moodGrade(c, 'night', .6); SCREEN(c);
      patchNotes(c, 3, [['MinaStar is now ADMIN', 0, 'new'], ['Can ban: anyone', .2, 'new']], { version: 'v1.0', x: 140, w: 800, y: 200 }); pixelGlitch(c, .5, 3); capSample(c, 'ADMIN', '#34D399', 1050); }],
    ['0:09 DAY 1', 'in-game, sewn day card', c => { patchPark(c, K, 1, {}); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 1500, s: 560, look: CAST.pip, pose: walkPose(1), face: { eyes: 'normal', mouth: 'grin' }, t: 1, tag: true }); drawAvatar(c, { x: 230, y: 1280, s: 320, look: CAST.leo, pose: 'wave', face: { eyes: 'happy', mouth: 'grin' }, t: 1, tag: true }); patchParkFG(c, K, 1); dayTitle(c, 'DAY 1', .5, { y: 520 }); capSample(c, 'one game', '#fff'); }],
    ['0:12 BAN #1', 'shake + red stitch', c => { patchPark(c, K, 1, { dof: 8 }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 2080, s: 820, look: CAST.pip, pose: 'panic', face: { eyes: 'wide', mouth: 'scream', sweat: true }, t: 1 }); SCREEN(c); c.save(); c.translate(540, 500); c.scale(.82, .82); c.translate(-540, -500); banScreen(c, 1, { who: 'PatchPlays', reason: 'Said "not now"', time: 'Ban ends in: 1 day', y: 500 }); c.restore(); capSample(c, 'BANNED', '#FB7185', 1820); }],
    ['0:16 ESCALATE', 'friends list empties', c => { livingRoom(c, K, 1, { dof: 12 }); SCREEN(c);
      phoneFrame(c, 3, { app: 'Friends', tab: 'friends', y: 200, tilt: .03 }, (cc, sx, sy, sw) => friendList(cc, 3, sx, sy, sw, [{ look: CAST.leo, name: 'LeoBlox', online: false, status: 'BANNED by MinaStar', statusCol: UI.red }, { look: CAST.dad, name: 'PixelDad', online: false, status: 'BANNED by MinaStar', statusCol: UI.red }, { look: CAST.mom, name: 'MomBoss', online: true, status: 'Cannot be banned (Mom)', statusCol: PAL.coral }])); capSample(c, 'EVERYONE', '#FB7185', 1560); }],
    ['0:20 TRADE', 'Pip tries to buy back', c => { pipRoom(c, K, 1, { dof: 12 }); SCREEN(c);
      tradeWindow(c, 3, { with: 'MinaStar', withLook: CAST.mina, you: [{ label: 'Legend Sword', draw: item.sword }, { label: '5,000 coins', draw: item.coin }, { label: 'Button?!', draw: item.pet }], them: [{ label: '1 hug', draw: item.hug }], value: .9, y: 260 }); capSample(c, 'DECLINED', '#FB7185', 1450); }],
    ['0:24 SUBSCRIBE', 'in-world, patch sews on', c => { patchPark(c, K, 1, { dof: 6 }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 2000, s: 820, look: CAST.pip, pose: 'cheer', face: { eyes: 'star', mouth: 'laugh' }, t: 1 }); SCREEN(c); subscribeButton(c, 540, 520, 1.2, .8); cursor(c, 620, 545, .5); capSample(c, 'subscribes', '#4ADE80', 1820); }],
    ['0:28 VOID', 'banned from everything', c => { voidServer(c, K, 1, {}); applyCam(c, K, 1); drawAvatar(c, { x: 480, y: 1450, s: 560, look: CAST.pip, pose: 'sit', face: { eyes: 'sad', mouth: 'frown', well: true }, t: 1 }); drawAvatar(c, { x: 860, y: 1180, s: 300, look: CAST.hollow, t: 1 }); SCREEN(c); hudChip(c, 'FRIENDS ONLINE', '0', { icon: 'heart', col: '#FB7185' }); capSample(c, 'alone', '#C4B5FD', 1700); }],
    ['0:31 TURN', 'Mina\'s drawing (the feeling)', c => { pipRoom(c, K, 1, { mood: 'night', dof: 8 }); applyCam(c, K, 1); bustAt(c, CAST.pip, 600, 1900, { eyes: 'sad', mouth: 'openSad', tears: .6, well: true, look: [0, .6] }, 'hold'); moodGrade(c, 'night');
      SCREEN(c); c.save(); c.translate(540, 1600); c.rotate(-.05); rrect(c, -260, -200, 520, 380, 12); fillStroke(c, '#fff', 6); text(c, 'ME + PIP', 0, -140, 44, PAL.berry, INK, 0, UIF, 700); for (const [dx, col] of [[-90, PAL.mint], [90, PAL.cobalt]]) { circle(c, dx, -30, 40); c.lineWidth = 6; c.strokeStyle = col; c.stroke(); line(c, dx, 10, dx, 110, 6, col); } heart(c, 0, 0, 30, '#FF4F7E', 4); c.restore(); capSample(c, 'she just', '#fff', 1250); }],
    ['0:35 SORRY', 'close-up, real words', c => { pipRoom(c, K, 1, { mood: 'night', dof: 10 }); applyCam(c, K, 1); bustAt(c, CAST.mina, 760, 2000, { eyes: 'sparkle', mouth: 'o', tears: .4, well: true }); moodGrade(c, 'night', .7); SCREEN(c);
      chatLog(c, 3, [['PatchPlays', 'im sorry mina. wanna play?', '#60A5FA', 0]], { w: 860, lines: 1, y: 180 }); capSample(c, 'wanna play?', '#34D399', 1640); }],
    ['0:39 PAYOFF', 'backyard hug, evening gold', c => { backyard(c, K, 1, { mood: 'evening' }); applyCam(c, K, 1); drawAvatar(c, { x: 450, y: 1500, s: 580, look: CAST.pip, pose: 'hug', face: { eyes: 'closed', mouth: 'smile', tears: .3 }, t: 1 }); drawAvatar(c, { x: 640, y: 1500, s: 500, look: CAST.mina, pose: 'hug', face: { eyes: 'happy', mouth: 'smile', tears: .4 }, t: 1, flip: true }); drawDog(c, { x: 860, y: 1540, s: 260, pose: 'beg', face: { eyes: 'happy', mouth: 'pant' }, t: 1 }); backyardFG(c, K, 1); moodGrade(c, 'evening');
      SCREEN(c); patchNotes(c, 3, [['Big brother v2.0', 0, 'new'], ['+ plays with Mina daily', .1, 'fix'], ['Ban removed', .2, 'fix']], { version: 'v2.0', known: 1, x: 140, w: 800, y: 120 }); }],
    ['0:44 TWIST', 'Mom has admin too', c => { kitchen(c, K, 1, { dof: 6 }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 2060, s: 860, look: CAST.mom, pose: 'phone', face: { eyes: 'normal', mouth: 'smug', brows: 'one', look: [.4, .3] }, t: 1 }); SCREEN(c);
      notifyToast(c, 2, { look: CAST.mom, title: 'MomBoss banned PatchPlays', body: 'Reason: bedtime. Ban ends: 7 AM', accent: PAL.coral, y: 130 }); capSample(c, 'bedtime.', '#FDBA74', 1830); }],
    ['0:46 LOOP', 'rewind to frame 1', c => { pipRoom(c, K, 1, { dof: 6, mood: 'evening' }); applyCam(c, K, 1); bustAt(c, CAST.mina, 700, 2000, { eyes: 'normal', mouth: 'smug', brows: 'one', look: [.3, 0] }); rewindCard(c, .5, { stamp: 'DAY 1 · 08:15' }); }],
  ];
  F.forEach(([lab, sub, fn], i) => { const r = Math.floor(i / 7), col = i % 7; frame(60 + col * (fw + gap), rows[r], sc, fn, lab, { sub }); });
} };

// ----------------------------------------------------------------------
// 00 — REFERENCE GAP: competitor vs our old reel vs Curious Patch, per problem
// ----------------------------------------------------------------------
SHEETS['00_reference_gap'] = { w: 3200, h: 2800, async draw(ctx) {
  header('WHAT THEY DO · WHAT WE DID · WHAT WE DO NOW', 'Left to right: hero, mom, room depth, game UI. Top: competitor. Middle: our old reel (too close). Bottom: the new Curious Patch look.', 3200);
  const A = n => loadImg('../analysis/frames/' + n + '.jpg');
  const cols = [
    ['HERO', ['ref_npc_hero', 'old_hero'], 'Red shirt + bolt + headband = their hero.\nOurs was 95% the same.', 'Pip: cobalt hoodie, gold star patch, cowlick,\nknee patch + odd socks. Readable in a thumbnail.',
      c => { livingRoom(c, K, 1, { dof: 9 }); applyCam(c, K, 1); bustAt(c, CAST.pip, 720, 2000, { eyes: 'star', mouth: 'laugh', blush: true }, { aL: 2.3, aR: 2.5 }); SCREEN(c); capSample(c, '1,000 Coins?', PAL.gold, 1560); }],
    ['MOM', ['ref_trade_mom', 'old_mom'], 'Lavender cardigan, pearls, curlers bun.\nOur mom copied all three.', 'Coral sweater, white collar, gold round\nglasses, teal scrunchie side pony.',
      c => { kitchen(c, K, 1, { dof: 9 }); applyCam(c, K, 1); bustAt(c, CAST.mom, 720, 2000, { eyes: 'angry', mouth: 'flat', anger: true }, 'crossed'); SCREEN(c); countBadge(c, 820, 330, '2½', 1, { col: PAL.coral, size: 150, rot: .08 }); capSample(c, 'one...', '#FDBA74', 1560); }],
    ['DEPTH', ['ref_npc_depth', 'old_room'], 'Foreground stall + basket, mid character,\nbusy background. We had flat walls only.', 'Every set = BG (parallax) + character +\nblurred FG (table, mug, leaves).',
      c => { livingRoom(c, K, 1, {}); applyCam(c, K, 1); drawAvatar(c, { x: 380, y: 1430, s: 560, look: CAST.pip, pose: 'point', face: { eyes: 'normal', mouth: 'grin' }, t: 1 }); drawAvatar(c, { x: 720, y: 1400, s: 470, look: CAST.mina, pose: 'cheer', face: { eyes: 'happy', mouth: 'laugh' }, t: 1, flip: true }); drawDog(c, { x: 900, y: 1560, s: 220, pose: 'sit', t: 1 }); livingRoomFG(c, K, 1); }],
    ['GAME UI', ['ref_trade_phone', 'old_ui'], 'Story told through native-looking UI.\nOurs: one Robux counter, UI on faces.', 'Patch Notes, chat, friends, ban, quiz,\ntrade. Never over eyes or mouth.',
      c => { pipRoom(c, K, 1, { dof: 10 }); applyCam(c, K, 1); drawAvatar(c, { x: 540, y: 2080, s: 820, look: CAST.pip, pose: 'phone', face: { eyes: 'wide', mouth: 'o', look: [0, -.5] }, t: 1 }); SCREEN(c);
        patchNotes(c, 3, [['Sister can ban you', 0, 'new'], ['Mom immune to bans', .1, 'fix'], ['Pip: patience −90%', .2, 'nerf']], { version: 'v1.0', x: 120, w: 840, y: 150, known: 1 }); capSample(c, 'BANNED', '#FB7185', 1830); }],
  ];
  const sc = .3, fw = W * sc, fh = H * sc, cw = 760, x0 = 140, y0 = 300;
  const rowsLab = ['COMPETITOR', 'OUR OLD REEL', 'CURIOUS PATCH'], rowCol = ['#6B6478', PAL.berry, PAL.forest];
  for (let r = 0; r < 3; r++) { ctx.save(); ctx.translate(70, y0 + r * (fh + 110) + fh / 2); ctx.rotate(-Math.PI / 2); text(ctx, rowsLab[r], 0, 0, 34, rowCol[r], INK, 0, TITLE, 400); ctx.restore(); }
  for (let i = 0; i < cols.length; i++) {
    const [lab, imgs, bad, good, fn] = cols[i], x = x0 + i * cw;
    text(ctx, lab, x + cw / 2 - 40, 225, 46, INK, INK, 0, TITLE, 400);
    for (let r = 0; r < 2; r++) { const im = await A(imgs[r]); const y = y0 + r * (fh + 110); if (im) { ctx.save(); rrect(ctx, x, y, fw, fh, 18); ctx.clip(); ctx.drawImage(im, x, y, fw, fh); ctx.restore(); } rrect(ctx, x, y, fw, fh, 18); fillStroke(ctx, null, r ? 6 : 3, r ? PAL.berry : INK);
      if (r === 1) { ctx.save(); ctx.translate(x + fw / 2, y + fh - 46); ctx.rotate(-.06); rrect(ctx, -90, -26, 180, 52, 14); fillStroke(ctx, PAL.berry, 4); text(ctx, 'TOO CLOSE', 0, 2, 26, '#fff', INK, 0, UIF, 700); ctx.restore(); } }
    frame(x, y0 + 2 * (fh + 110), sc, fn);
    rrect(ctx, x + 2 * 0, y0 + 2 * (fh + 110), fw, fh, 18); fillStroke(ctx, null, 6, PAL.forest);
    // notes to the right of the frames
    const nx = x + fw + 24;
    bad.split('\n').forEach((l, k) => note(nx, y0 + (fh + 110) + 40 + k * 30, l, 19, '#7A2236', 'left', 600));
    good.split('\n').forEach((l, k) => note(nx, y0 + 2 * (fh + 110) + 40 + k * 30, l, 19, '#14532D', 'left', 600));
  }
  // the five-point gap summary
  const sy = y0 + 3 * (fh + 110) - 40;
  card(60, sy, 3080, 2800 - sy - 40, '#FFFFFF');
  note(100, sy + 50, 'WHAT THE REFERENCE DOES THAT WE WERE MISSING (and the engine rule that fixes it)', 28, INK, 'left', 700);
  [['1. Emotion under the joke', 'Day-5 turn: sibling warmth or loneliness → moodGrade("night") + tears.well + soft piano'],
   ['2. Game-native storytelling UI', 'patchNotes / chatLog / friendList / banScreen / quizCard / tradeWindow drive the plot'],
   ['3. Foreground depth', 'every set has <set>FG(): blurred table, leaves, chair; dof blur on close-ups'],
   ['4. Cut every 1.0–1.4 s', 'shot list rule: no hold over 1.6 s without a cut, punch-in, pop-up or counter change'],
   ['5. Clean UI ↔ face spacing', 'faces stay out of y 1150–1350 caption band; panels never over eyes/mouth (QA gate)']].forEach(([a, b], k) => {
    const yy = sy + 110 + k * 56; note(100, yy, a, 24, PAL.cobalt, 'left', 700); note(640, yy, b, 22, '#3A3550', 'left', 500); });
} };
