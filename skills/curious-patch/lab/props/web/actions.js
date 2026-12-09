// ======================================================================
//  CURIOUS PATCH V2 — ACTION LIBRARY
//  An action is a pure function of time: ACT[name](lt, o, t) -> perf
//    perf = {pose:{aL,aR,eL,eR,lL,lR,hL,hR,sit}, yaw, headYaw, tilt, nod, lean, squash, bob, dx, dy, face:{...}}
//  lt = seconds since the action started, t = reel time (for lip sync / noise), o = options for the action
//  Use a TRACK (list of [startTime, 'action', opts]) and perform() blends neighbouring actions over BLEND seconds,
//  so a character can walk → stop → double-take → point without any hand-written keyframes.
//    actor(ctx, {look, x, y, s, t, track: [[0,'idle'], [1.2,'doubleTake'], [1.8,'point',{dir:1}]], face, holdR, out})
// ======================================================================
const BLEND = .16;
const REST = { aL: .08, aR: .08, eL: .08, eR: .08, lL: 0, lR: 0 };
const P = (o) => Object.assign({}, REST, o);
const ph = (lt, a, b) => clamp((lt - a) / (b - a));            // phase 0..1 inside [a, b]
const ACT = {
  // ---------------- talking & idle ----------------
  idle: (lt, o, t) => ({ pose: P({ aL: .08 + vnoise(t * .6, 1) * .04, aR: .08 + vnoise(t * .6, 2) * .04 }), lean: vnoise(t * .35, 4) * .018, tilt: vnoise(t * .5, 5) * .035, headYaw: (o.yaw || 0) + vnoise(t * .3, 6) * .08, yaw: o.yaw || 0, dx: vnoise(t * .25, 7) * 4 }),
  talk: (lt, o, t) => { const a = ampAt(t), g = vnoise(t * 1.6, 9);
    return { pose: P({ aL: .12, aR: .25 + Math.max(0, g) * .5, eR: .5 + Math.max(0, g) * 1.1, hR: g > .3 ? 'open' : 'fist' }), nod: a * .5 + vnoise(t * 3, 3) * .2, tilt: vnoise(t * .8, 2) * .06, headYaw: (o.yaw || 0) + vnoise(t * .6, 4) * .15, yaw: o.yaw || 0, face: { talk: a } }; },
  nod: (lt, o) => ({ nod: Math.sin(lt * 13) * .7 * Math.exp(-lt * 2.5), pose: P({}) }),
  headShake: (lt, o) => ({ headYaw: Math.sin(lt * 15) * .55 * Math.exp(-lt * 1.8), pose: P({}) }),
  lookAround: (lt, o) => ({ headYaw: Math.sin(lt * 2.4) * .7, nod: -.15, pose: P({}), face: { look: [Math.sin(lt * 2.4) * .8, -.1] } }),
  breathe: (lt, o, t) => ({ pose: P({}), squash: 1 + Math.sin(t * 2.4) * .006 }),
  // ---------------- physical ----------------
  walk: (lt, o) => { const sp = o.speed ?? 260, f = o.f ?? 8.5, s = Math.sin(lt * f), dir = o.dir ?? 1;
    return { pose: P({ aL: -s * .45 + .08, aR: s * .45 + .08, eL: .35 + Math.max(0, -s) * .3, eR: .35 + Math.max(0, s) * .3, lL: s * .5, lR: -s * .5 }), bob: -Math.abs(Math.cos(lt * f)) * 14, dx: dir * sp * lt, yaw: dir * (o.turn ?? .55), lean: dir * .04, tilt: Math.sin(lt * f) * .03 }; },
  run: (lt, o) => { const sp = o.speed ?? 620, f = 15, s = Math.sin(lt * f), dir = o.dir ?? 1;
    return { pose: P({ aL: -s * .9, aR: s * .9, eL: 1.5, eR: 1.5, lL: s * .85, lR: -s * .85 }), bob: -Math.abs(Math.cos(lt * f)) * 34, dx: dir * sp * lt, yaw: dir * .65, lean: dir * .16, squash: 1 + Math.cos(lt * f * 2) * .03 }; },
  runInPlace: (lt, o) => { const r = ACT.run(lt, o); r.dx = 0; r.yaw = 0; r.lean = 0; return r; },
  jump: (lt, o) => { const h = o.h ?? 260, a = ph(lt, 0, .16), air = ph(lt, .16, .66), land = ph(lt, .66, .95);
    const bob = air > 0 && air < 1 ? -Math.sin(air * Math.PI) * h : 0;
    const squash = lt < .16 ? 1 - a * .16 : air < 1 ? 1 + .12 * Math.sin(air * Math.PI * .5) * (1 - air) : 1 - .14 * Math.sin(land * Math.PI);
    const up = air > 0 && air < 1 ? 2.6 : lt < .16 ? -.3 * a : .3 * (1 - land);
    return { pose: P({ aL: up, aR: up, eL: .3, eR: .3, lL: air > 0 && air < 1 ? .35 : 0, lR: air > 0 && air < 1 ? -.2 : 0, hL: 'open', hR: 'open' }), bob, squash, nod: lt < .16 ? .3 : -.2 }; },
  fall: (lt, o) => { const dir = o.dir ?? 1, k = easeIn(ph(lt, 0, .38)), sett = settle(Math.max(0, lt - .38), 9, 14);
    return { pose: P({ aL: 2.4 - k * 1.2 + Math.sin(lt * 25) * .3 * (1 - k), aR: 2.2 - k * 1.2 + Math.cos(lt * 25) * .3 * (1 - k), lL: .3, lR: -.2, hL: 'open', hR: 'open' }), lean: dir * lerp(0, 1.45, k) + dir * (lt > .38 ? (1 - sett) * .08 : 0), bob: k * 30, face: { eyes: 'dizzy', mouth: 'scream' } }; },
  sit: (lt, o) => { const k = ease(ph(lt, 0, .35)); return { pose: lerpPose(P({}), P({ lL: -1.45, lR: -1.45, aL: .15, aR: .15, eL: .5, eR: .5, sit: true }), k), squash: 1 - pulse(lt, .25, .2) * .05 }; },
  stumble: (lt, o) => { const dir = o.dir ?? 1, w = Math.sin(lt * 9) * Math.exp(-lt * 2);
    return { pose: P({ aL: 2.2 + w, aR: 1.6 - w, lL: .4 * w, lR: -.4 * w, hL: 'open', hR: 'open' }), lean: dir * (.25 + w * .2), dx: dir * 140 * easeOut(ph(lt, 0, .8)), bob: Math.abs(w) * -20, face: { eyes: 'wide', mouth: 'o' } }; },
  // ---------------- object interactions ----------------
  holdPhone: (lt, o, t) => ({ pose: P({ ikL: [-.15, -.47], ikR: [.15, -.47], hL: 'grip', hR: 'grip' }), nod: .35, tilt: vnoise(t * .6, 2) * .04, face: { look: [0, .7] } }),
  tapPhone: (lt, o, t) => { const tap = Math.max(0, Math.sin(lt * 11)); return { pose: P({ ikL: [-.15, -.47], ikR: [.05 + tap * .02, -.5 - tap * .03], hL: 'grip', hR: 'point' }), nod: .35, face: { look: [0, .7] } }; },
  gaming: (lt, o, t) => { const k = vnoise(t * 6, 1); return { pose: P({ ikL: [-.15 + k * .02, -.47 + k * .02], ikR: [.15 + k * .02, -.47 - k * .02], hL: 'grip', hR: 'grip' }), nod: .3, lean: k * .03, tilt: k * .05, bob: Math.abs(vnoise(t * 8, 3)) * -4, face: { look: [k * .3, .65] } }; },
  holdOut: (lt, o) => { const k = backOut(ph(lt, 0, .3)); return { pose: P({ aL: .1, aR: lerp(.1, -1.25, k), eR: lerp(.1, .25, k), hR: 'grip' }), lean: .04 * k }; },
  holdRemote: (lt, o) => ({ pose: P({ aL: .1, ikR: o.at || [.06, -.52], hR: 'grip' }), face: o.face }),
  // aim the remote at the viewer-right (dir 1) or left, thumb ready
  aim: (lt, o) => { const k = backOut(ph(lt, 0, .25)), dir = o.dir ?? 1; return { pose: P({ aL: .15, aR: dir > 0 ? lerp(-.5, 1.35, k) : lerp(-.5, -1.3, k), eR: lerp(1.6, .15, k), hR: 'grip' }), lean: -.03 * dir, headYaw: .25 * dir, tilt: -.05 * dir }; },
  // press: anticipation (pull back) -> jab -> settle; press moment = o.at (default .22)
  buttonPress: (lt, o) => { const at = o.at ?? .22, pre = ph(lt, 0, at), post = Math.max(0, lt - at);
    const jab = lt < at ? -.25 * easeOut(pre) : settle(post, 10, 16) * .0 + .12 * Math.exp(-post * 8);
    return { pose: P({ aL: .12, aR: (o.aR ?? 1.3) + jab, eR: (o.eR ?? .15) - jab * .8, hR: 'grip' }), lean: lt < at ? -.04 * pre : .05 * Math.exp(-post * 6), nod: lt < at ? -.15 : .25 * Math.exp(-post * 5), squash: lt < at ? 1 - .03 * pre : 1 + .03 * Math.exp(-post * 8) }; },
  pickUp: (lt, o) => { const down = ease(ph(lt, 0, .3)), up = ease(ph(lt, .45, .8)), k = down * (1 - up);
    return { pose: P({ aL: .1 + k * .3, aR: lerp(.1, -.6, k) + up * -.45, eR: lerp(.1, .2, k) + up * 1.4, lL: -k * .5, lR: k * .2, hR: 'grip' }), lean: k * .28 * (o.dir ?? 1), bob: k * 34, squash: 1 - k * .08, nod: k * .45 }; },
  drop: (lt, o) => { const k = ph(lt, 0, .15); return { pose: P({ aL: .1, aR: -1.0, eR: .3, hR: lt < (o.at ?? .2) ? 'grip' : 'open' }), lean: .03 }; },
  reach: (lt, o) => { const k = backOut(ph(lt, 0, .3)), dir = o.dir ?? 1;
    return { pose: P({ aL: .1, aR: lerp(.1, dir > 0 ? 1.45 : -1.35, k), eR: .1, hR: 'open' }), lean: dir * .14 * k, dx: dir * 30 * k, headYaw: dir * .3, face: { look: [dir * .9, 0] } }; },
  grab: (lt, o) => { const out = ease(ph(lt, 0, .15)), back = ease(ph(lt, .2, .45)), dir = o.dir ?? 1, k = out * (1 - back);
    return { pose: P({ aL: .1, aR: lerp(-.55, dir > 0 ? 1.5 : -1.4, k), eR: lerp(1.6, .1, k), hR: lt > .18 ? 'grip' : 'open' }), lean: dir * .2 * k, dx: dir * 40 * k, squash: 1 - pulse(lt, .14, .12) * .05 }; },
  throwIt: (lt, o) => { const wind = ease(ph(lt, 0, .2)), fling = backOut(ph(lt, .2, .36)), dir = o.dir ?? 1;
    return { pose: P({ aL: .3, aR: lerp(lerp(.1, -1.0, wind), 2.6, fling), eR: lerp(1.2, .1, fling), hR: lt > .3 ? 'open' : 'grip' }), lean: dir * lerp(-.1, .15, fling), headYaw: dir * .2 }; },
  // ---------------- emotional reactions ----------------
  doubleTake: (lt, o) => { const away = lt < .32, snap = ph(lt, .32, .42), s2 = Math.max(0, lt - .42);
    return { pose: P({ aL: away ? .1 : .5 * Math.exp(-s2 * 3), aR: away ? .1 : .5 * Math.exp(-s2 * 3), hL: 'open', hR: 'open' }), headYaw: away ? (o.away ?? -.6) * ease(ph(lt, 0, .12)) : lerp(o.away ?? -.6, 0, easeOut(snap)), bob: away ? 0 : -50 * Math.exp(-s2 * 6) * Math.sin(Math.min(1, s2 * 6) * Math.PI), squash: away ? 1 : 1 + .08 * Math.exp(-s2 * 7), nod: away ? .05 : -.3 * Math.exp(-s2 * 3),
      face: away ? { eyes: 'normal', mouth: 'smile' } : { eyes: 'wide', mouth: 'o', brows: 'up' } }; },
  recoil: (lt, o) => { const k = settle(lt, 8, 13), dir = o.dir ?? -1;
    return { pose: P({ aL: 1.0 * (1 - lt * .5), aR: 1.0 * (1 - lt * .5), eL: 1.4, eR: 1.4, hL: 'open', hR: 'open', lL: -.1, lR: .15 }), lean: dir * .28 * (1 - k * .6), dx: dir * 70 * easeOut(ph(lt, 0, .2)), squash: 1 - .1 * Math.exp(-lt * 9), face: { eyes: 'wide', mouth: 'scream', brows: 'up' } }; },
  gasp: (lt, o) => { const k = backOut(ph(lt, 0, .2));
    return { pose: P({ ikL: [-.09, -.72], ikR: [.09, -.72], ikLw: k, ikRw: k, hL: 'flat', hR: 'flat', front: 'both' }), bob: -26 * Math.exp(-lt * 7) * Math.sin(Math.min(1, lt * 7) * Math.PI), squash: 1 + .06 * Math.exp(-lt * 8), nod: -.25, face: { eyes: 'wide', mouth: 'o', brows: 'up' } }; },
  cry: (lt, o, t) => { const sob = Math.abs(Math.sin(t * 9)) * .5;
    return { pose: P({ ikL: [-.11, -.76 + sob * .02], ikR: [.11, -.76 + sob * .02], hL: 'fist', hR: 'fist', front: 'both' }), nod: .3 + sob * .15, bob: -sob * 8, squash: 1 - sob * .02, tilt: Math.sin(t * 2) * .04, face: { eyes: 'sad', mouth: 'openSad', tears: clamp(lt), well: true } }; },
  embarrassed: (lt, o, t) => ({ pose: P({ ikL: [-.02, -.45], ikR: [.24, -.98], hR: 'flat', hL: 'fist', lL: .1, lR: -.1, front: 'R' }), tilt: .14, nod: .2, headYaw: -.15, bob: Math.sin(t * 4) * 3, face: { eyes: 'happy', mouth: 'wavy', blush: true, sweat: true } }),
  sad: (lt, o, t) => ({ pose: P({ aL: -.1, aR: -.1, eL: .3, eR: .3 }), nod: .45, lean: .02, tilt: -.06, face: { eyes: 'sad', mouth: 'frown', well: true, look: [0, .5] } }),
  shrug: (lt, o) => { const k = backOut(ph(lt, 0, .25)); return { pose: P({ aL: .55 * k, aR: .55 * k, eL: -1.2 * k, eR: -1.2 * k, hL: 'open', hR: 'open' }), bob: -10 * k, tilt: .12 * k, face: { eyes: 'normal', mouth: 'wavy', brows: 'up' } }; },
  think: (lt, o, t) => ({ pose: P({ ikL: [.08, -.48], ikR: [.06, -.69], hR: 'thumb', hL: 'fist', front: 'R' }), tilt: .1, headYaw: .15, face: { look: [.5, -.5], mouth: 'flat', brows: 'one' } }),
  panic: (lt, o, t) => { const s = Math.sin(lt * 18); return { pose: P({ aL: 2.6 + s * .35, aR: 2.6 - s * .35, eL: .3, eR: .3, lL: s * .3, lR: -s * .3, hL: 'open', hR: 'open' }), bob: -Math.abs(s) * 20, tilt: s * .08, face: { eyes: 'wide', mouth: 'scream', sweat: true } }; },
  // ---------------- family interactions ----------------
  point: (lt, o) => { const k = backOut(ph(lt, .06, .28)), pre = ph(lt, 0, .06), dir = o.dir ?? 1;
    return { pose: P({ aL: .12, aR: dir > 0 ? lerp(-.3 * pre, o.up ? 2.0 : 1.5, k) : lerp(-.2, -1.35, k), eR: 0, hR: 'point' }), lean: dir * .07 * k, headYaw: dir * .3 * k, dx: dir * 12 * k, face: { look: [dir * .8, 0] } }; },
  pointAtViewer: (lt, o) => { const k = backOut(ph(lt, 0, .25)); return { pose: P({ aL: .12, aR: lerp(.1, -.85, k), eR: lerp(.1, -.1, k), hR: 'point' }), lean: .08 * k, squash: 1 + .02 * k }; },
  scold: (lt, o, t) => { const wag = Math.sin(lt * 14) * .22, dir = o.dir ?? 1;
    return { pose: P({ ikL: [-.25, -.38, -1], hL: 'fist', aR: 2.45 + wag * .3, eR: .55 + wag, hR: 'point' }), lean: dir * .09, nod: .1 + wag * .2, headYaw: dir * .15, face: { eyes: 'angry', mouth: 'teeth', talk: ampAt(t), anger: true } }; },
  hipsAngry: (lt, o, t) => ({ pose: P({ ikL: [-.25, -.38, -1], ikR: [.25, -.38, -1] }), lean: Math.sin(t * 2) * .02, tilt: .06, face: { eyes: 'angry', mouth: 'flat' } }),
  highFive: (lt, o) => { const up = backOut(ph(lt, 0, .2)), hit = o.at ?? .3, s = Math.max(0, lt - hit);
    return { pose: P({ aL: .1, aR: lerp(.1, 2.75, up) - (lt > hit ? .18 * Math.exp(-s * 10) : 0), eR: .2, hR: 'open' }), lean: (o.dir ?? 1) * .1 * up, squash: lt > hit ? 1 - .05 * Math.exp(-s * 10) : 1, face: { eyes: 'happy', mouth: 'grin' } }; },
  hug: (lt, o) => { const k = ease(ph(lt, 0, .3)); return { pose: P({ ikL: [.16, -.5], ikR: [-.16, -.52], ikLw: k, ikRw: k, hL: 'open', hR: 'open' }), lean: (o.dir ?? 1) * .08 * k, squash: 1 - .03 * Math.sin(lt * 3) * k, face: { eyes: 'closed', mouth: 'smile' } }; },
  wave: (lt, o) => { const k = backOut(ph(lt, 0, .2)); return { pose: P({ aL: .1, aR: 2.5 * k, eR: Math.sin(lt * 11) * .6 * k, hR: 'open' }), tilt: .08 * Math.sin(lt * 5), face: { eyes: 'happy', mouth: 'grin' } }; },
  cheer: (lt, o) => { const b = Math.abs(Math.sin(lt * 8)); return { pose: P({ aL: 2.4 + b * .3, aR: 2.4 + b * .3, eL: .2, eR: .2, hL: 'fist', hR: 'fist' }), bob: -b * 40, squash: 1 + (b - .5) * .06, face: { eyes: 'happy', mouth: 'laugh' } }; },
  fistPump: (lt, o) => { const b = Math.max(0, Math.sin(lt * 10)); return { pose: P({ aL: .15, aR: 2.2 + b * .5, eR: 1.6 - b * 1.2, hR: 'fist', lR: -.1 }), bob: -b * 22, lean: -.04, face: { eyes: 'happy', mouth: 'laugh' } }; },
  // ---------------- comedy ----------------
  facepalm: (lt, o) => { const k = backOut(ph(lt, 0, .22)), hit = Math.max(0, lt - .22);
    return { pose: P({ aL: .1, ikR: [.06, -.78], ikRw: k, hR: 'flat', front: 'R' }), nod: .35 * k + .12 * Math.exp(-hit * 8), tilt: -.12 * k, squash: 1 - .03 * Math.exp(-hit * 8), face: { eyes: 'closed', mouth: 'wavy' } }; },
  bigGasp: (lt, o) => { const r = ACT.gasp(lt, o); r.squash = 1 + .14 * Math.exp(-lt * 6); r.bob = -60 * Math.exp(-lt * 5) * Math.sin(Math.min(1, lt * 5) * Math.PI); r.face = { eyes: 'wide', mouth: 'scream', brows: 'up' }; return r; },
  angryStomp: (lt, o) => { const cyc = (lt * 3.2) % 1, side = Math.floor(lt * 3.2) % 2, lift = Math.sin(Math.min(1, cyc / .6) * Math.PI) * (cyc < .6 ? 1 : 0);
    return { pose: P({ aL: -.2, aR: -.2, eL: .5, eR: .5, hL: 'fist', hR: 'fist', lL: side ? 0 : -lift * .7, lR: side ? lift * .7 : 0 }), bob: -lift * 30, squash: cyc > .6 && cyc < .75 ? .92 : 1, lean: .05, face: { eyes: 'angry', mouth: 'teeth', anger: true } }; },
  smugArms: (lt, o, t) => ({ pose: P({ aL: -.12, eL: 1.62, aR: -.12, eR: 1.5, front: 'L' }), tilt: -.08, headYaw: .12, lean: -.03 + Math.sin(t * 1.6) * .01, face: { eyes: 'normal', mouth: 'smug', brows: 'one', look: [.3, 0] } }),
  sneak: (lt, o) => { const s = Math.sin(lt * 6), dir = o.dir ?? 1; return { pose: P({ aL: -.6, aR: -.6, eL: 1.8, eR: 1.8, lL: s * .3, lR: -s * .3, hL: 'open', hR: 'open' }), dx: dir * 90 * lt, bob: 30 - Math.abs(s) * 10, lean: dir * .1, yaw: dir * .5, squash: .9, face: { eyes: 'normal', mouth: 'smug', look: [dir * .6, 0] } }; },
  victory: (lt, o) => ({ pose: P({ aL: 2.6, aR: .9, eR: -1.6, hL: 'fist' }), bob: -Math.abs(Math.sin(lt * 6)) * 14, face: { eyes: 'happy', mouth: 'laugh' } }),
  sleep: (lt, o, t) => ({ pose: P({ aL: .05, aR: .05 }), nod: .5 + Math.sin(t * 1.2) * .1, tilt: .2, squash: 1 + Math.sin(t * 1.2) * .01, face: { eyes: 'closed', mouth: 'o' } }),
};
// ---------- blending ----------
const NUM = ['yaw', 'headYaw', 'tilt', 'nod', 'lean', 'bob', 'dx', 'dy'];
function lerpPerf(a, b, k) {
  const o = { pose: {}, face: k < .5 ? a.face : b.face };
  for (const key of ['aL', 'aR', 'eL', 'eR', 'lL', 'lR']) o.pose[key] = lerp(a.pose?.[key] ?? REST[key], b.pose?.[key] ?? REST[key], k);
  o.pose.hL = k < .5 ? a.pose?.hL : b.pose?.hL; o.pose.hR = k < .5 ? a.pose?.hR : b.pose?.hR; o.pose.sit = k < .5 ? a.pose?.sit : b.pose?.sit; o.pose.front = k < .5 ? a.pose?.front : b.pose?.front;
  for (const sd of ['L', 'R']) { const A = a.pose?.['ik' + sd], B = b.pose?.['ik' + sd], wa = A ? (a.pose['ik' + sd + 'w'] ?? 1) : 0, wb = B ? (b.pose['ik' + sd + 'w'] ?? 1) : 0;
    if (A || B) { o.pose['ik' + sd] = A && B ? [lerp(A[0], B[0], k), lerp(A[1], B[1], k), k < .5 ? A[2] : B[2]] : (A || B); o.pose['ik' + sd + 'w'] = lerp(wa, wb, k); } }
  for (const key of NUM) o[key] = lerp(a[key] || 0, b[key] || 0, k);
  o.squash = lerp(a.squash ?? 1, b.squash ?? 1, k);
  return o;
}
function evalAct(e, t) { const f = ACT[e[1]]; if (!f) throw new Error('unknown action: ' + e[1]); const r = f(Math.max(0, t - e[0]), e[2] || {}, t); r.pose = r.pose || P({}); return r; }
// track: [[t0, name, opts], ...] in reel time. Displacement (dx) of finished moves is carried forward ('carry').
function perform(track, t) {
  if (!track || !track.length) return evalAct([0, 'idle'], t);
  let i = 0; for (let k = 0; k < track.length; k++) if (t >= track[k][0]) i = k;
  let carry = 0; for (let k = 0; k < i; k++) { const e = track[k], n = track[k + 1]; if (e[2] && e[2].keep) carry += evalAct(e, n[0]).dx || 0; }
  const cur = evalAct(track[i], t); cur.dx = (cur.dx || 0) + carry;
  const st = track[i][0];
  if (i > 0 && t - st < BLEND) { const prev = evalAct(track[i - 1], t); prev.dx = (prev.dx || 0) + carry - (track[i - 1][2]?.keep ? evalAct(track[i - 1], st).dx : 0); return lerpPerf(prev, cur, smooth((t - st) / BLEND)); }
  return cur;
}
// draw an actor from a track; secondary motion (hair lag) comes from the velocity of head roll + lean
function actor(ctx, o) {
  const t = o.t || 0, pf = o.perf || perform(o.track || (o.act ? [[o.act0 ?? 0, o.act, o.opts]] : null), t);
  const pv = o.perf ? pf : perform(o.track || (o.act ? [[o.act0 ?? 0, o.act, o.opts]] : null), t - .07);
  const face = Object.assign({}, pf.face || {}, o.face || {});
  if (o.talk) face.talk = o.talk;
  const lag = ((pf.tilt || 0) - (pv.tilt || 0) + (pf.lean || 0) - (pv.lean || 0)) * 6 + ((pf.bob || 0) - (pv.bob || 0)) * .004;
  const sc = o.scale ?? 1;
  return drawAvatar(ctx, Object.assign({}, o, {
    x: (o.x ?? 540) + (pf.dx || 0) * sc, y: (o.y ?? 1500) + (pf.dy || 0), s: (o.s || 600) * sc,
    pose: Object.assign({}, pf.pose, o.pose || {}), yaw: o.yaw ?? pf.yaw, headYaw: o.headYaw ?? pf.headYaw, tilt: (o.tilt || 0) + (pf.tilt || 0), nod: (o.nod || 0) + (pf.nod || 0),
    lean: (o.lean || 0) + (pf.lean || 0), squash: (o.squash ?? 1) * (pf.squash ?? 1), bob: (o.bob || 0) + (pf.bob || 0), hairLag: clamp(lag, -1.5, 1.5), face }));
}
// where an actor stands right now (for cameras / eye targets): head centre + feet
function actorPos(o) { const pf = perform(o.track || (o.act ? [[o.act0 ?? 0, o.act, o.opts]] : null), o.t || 0), L = o.look || CAST.pip, u = (o.s || 600) * (o.scale ?? 1) * (L.small ? .86 : 1);
  const x = (o.x ?? 540) + (pf.dx || 0) * (o.scale ?? 1), y = (o.y ?? 1500) + (pf.bob || 0);
  return { x, y, u, headY: y - u * .86, eyeY: y - u * .85, chestY: y - u * .55 }; }
