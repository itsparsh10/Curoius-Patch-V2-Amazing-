// ======================================================================
//  V2 QA SHEETS: 06 articulation · 07 action library · 08 camera presets · 09 props · 10 vfx · 11 world v2
// ======================================================================
function tile(ctx, x, y, w, h, bg, fn, label, sub) {
  ctx.save(); rrect(ctx, x, y, w, h, 22); ctx.clip(); ctx.fillStyle = bg || '#EFE8DA'; ctx.fillRect(x, y, w, h); ctx.translate(x, y); fn(ctx, w, h); ctx.restore();
  rrect(ctx, x, y, w, h, 22); fillStroke(ctx, null, 3, '#CFC6B4');
  if (label) note(x + w / 2, y + h + 28, label, 22, INK, 'center', 700); if (sub) note(x + w / 2, y + h + 56, sub, 17, '#6B6478', 'center', 500);
}
SHEETS['06_articulation'] = { w: 3200, h: 2330, async draw(ctx) {
  header('V2 RIG · ARTICULATION TEST', 'Same locked designs, new joints: head yaw / nod / tilt, elbows, 6 hand shapes, torso turn, squash, back view, eye targets.', 3200);
  const tw = 360, th = 470, gx = 60, gy = 220, gap = 26;
  const row = (r, items) => items.forEach(([lab, sub, fn], i) => tile(ctx, gx + i * (tw + gap), gy + r * (th + 110), tw, th, '#EEF3F0', fn, lab, sub));
  const A = (c, o) => drawAvatar(c, Object.assign({ x: 180, y: 440, s: 380, look: CAST.pip, t: 1.3 }, o));
  row(0, [
    ['yaw -0.8', 'three-quarter left', c => A(c, { yaw: -.8, pose: P({}) })], ['yaw -0.4', '', c => A(c, { yaw: -.4 })], ['front', 'yaw 0', c => A(c, {})], ['yaw +0.4', '', c => A(c, { yaw: .4 })], ['yaw +0.8', 'three-quarter right', c => A(c, { yaw: .8 })],
    ['back view', 'back: true (OTS)', c => A(c, { back: true })], ['nod down', 'nod .8', c => A(c, { nod: .8, face: { eyes: 'sad', mouth: 'frown' } })], ['nod up + tilt', 'nod -.6, tilt .2', c => A(c, { nod: -.6, tilt: .2, face: { eyes: 'wide', mouth: 'o' } })],
  ]);
  row(1, [
    ['elbow 0', 'classic block arm', c => A(c, { pose: P({ aR: .9 }) })], ['elbow 1.2', 'forearm folds in', c => A(c, { pose: P({ aR: .4, eR: 1.2 }) })], ['IK: hand to face', 'ikR target', c => A(c, { pose: P({ ikR: [.06, -.78], hR: 'flat', front: 'R' }), face: { eyes: 'closed', mouth: 'wavy' }, nod: .3 })],
    ['IK: hands on hips', 'elbows out', c => A(c, { pose: P({ ikL: [-.25, -.38, -1], ikR: [.25, -.38, -1] }), face: { eyes: 'angry', mouth: 'flat' } })], ['IK: arms crossed', '', c => A(c, { pose: P({ aL: -.12, eL: 1.62, aR: -.12, eR: 1.5, front: 'L' }), face: { mouth: 'smug', brows: 'one' } })],
    ['IK: hold tablet', 'grip both hands', c => A(c, { pose: P({ ikL: [-.15, -.47], ikR: [.15, -.47], hL: 'grip', hR: 'grip' }), nod: .35, holdR: (cc, u) => { upright(cc); tabletProp(cc, u * .45, u * .32, { side: 'back' }); }, face: { look: [0, .6] } })],
    ['squash .85', 'landing', c => A(c, { squash: .85, pose: P({ aL: .6, aR: .6 }) })], ['stretch 1.12', 'take-off', c => A(c, { squash: 1.12, pose: P({ aL: 2.6, aR: 2.6, hL: 'open', hR: 'open' }) })],
  ]);
  const hands = ['fist', 'open', 'point', 'grip', 'thumb', 'flat'];
  row(2, [
    ...hands.map(h => [`hand: ${h}`, '', c => drawAvatar(c, { x: 110, y: 640, s: 640, look: CAST.pip, t: 1, pose: P({ aR: 1.45, eR: .1, hR: h }), shadow: false })]),
    ['eye target', 'lookAt → star', c => { star5(c, 320, 120, 30, 0, PAL.gold, 4); A(c, { lookAt: [320, 120], headYaw: .3, nod: -.3 }); }],
    ['brows L/R', 'independent bL/bR', c => A(c, { face: { bL: .9, bR: -.3, bAL: .3, mouth: 'smug' } })],
  ]);
  // other cast at 3/4
  const y3 = gy + 3 * (th + 110) - 20;
  note(60, y3, 'Whole cast at yaw ±0.5 and back view', 24, INK, 'left', 700);
  const cast = ['mina', 'mom', 'dad', 'leo', 'nana', 'hollow'];
  cast.forEach((k, i) => { const x = 60 + i * 515; tile(ctx, x, y3 + 20, 490, 330, '#EEF3F0', c => { drawAvatar(c, { x: 110, y: 310, s: 260, look: CAST[k], yaw: -.5, t: 1 }); drawAvatar(c, { x: 260, y: 310, s: 260, look: CAST[k], yaw: .5, t: 2, face: { mouth: 'grin' } }); drawAvatar(c, { x: 400, y: 310, s: 260, look: CAST[k], back: true, t: 3 }); }); });
} };
SHEETS['11_world_v2'] = { w: 3200, h: 1260, async draw(ctx) {
  header('WORLD V2 · NEW LOCATIONS', 'Six new modular sets, each with its own blurred foreground and mood support. All registered for stage({set}).', 3200);
  const sc = .27, fw = W * sc, gap = (3200 - 120 - 6 * fw) / 5, K = { x: 540, y: 960, z: 1 };
  const L = [['minaRoom', "MINA'S ROOM", 'cloud wallpaper · canopy bed · dollhouse', CAST.mina, 'cheer'], ['classroom', 'CLASSROOM', 'chalkboard · desks · teacher desk', CAST.pip, 'embarrassed'], ['bathroom', 'BATHROOM', 'mirror · sink · tub + curtain', CAST.dad, 'shrug'],
    ['supermarket', 'SUPERMARKET', 'aisles · price tags · cart FG', CAST.mom, 'point'], ['playground', 'SCHOOL PLAYGROUND', 'slide · swings · school', CAST.leo, 'wave'], ['patchShop', 'PATCH SHOP (in-game)', 'rare items on pedestals', CAST.pip, 'victory']];
  L.forEach(([set, lab, sub, look, act], i) => frame(60 + i * (fw + gap), 220, sc, c => { stage(c, 1, { set, cam: K, actors: [{ look, x: 540, y: 1480, s: 580, track: [[0, act, { dir: 1 }]] }] }); }, lab, { sub }));
} };
