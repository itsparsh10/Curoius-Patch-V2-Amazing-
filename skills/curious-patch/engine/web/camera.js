// ======================================================================
//  CURIOUS PATCH V2 — CINEMATIC CAMERA + STAGE
//  shotCam(preset, subject, o) -> cam {x, y, z, r, pitch}
//    presets: ecu cu mcu ms fs two ots low high dutch insert establishing wide
//    subject = actorPos(actorOpts) (or {x, y, u}) ; two-shot takes o.b = second subject
//  camKeys(lt, [[t, cam], ...])   keyframed move (any field), eased
//  punch(cam, lt, t0, amt)        reaction punch-in that overshoots and settles
//  shakeCam(cam, t, t0, amp, d)   impact shake (screen-space, decays)
//  follow(cam, subjectAt(t), k)   tracking camera
//  handheld(cam, t, a)            subtle drift
//  stage(ctx, t, S)               draws set BG -> under props -> actors -> over props -> set FG -> mood, returns hand/head matrices
//  povDevice(...) / otsShoulder(...) screen-space helpers for device POV and over-the-shoulder shots
// ======================================================================
const PRESET = {
  ecu:  s => ({ x: s.x, y: s.y - s.u * .83, z: 3300 / s.u }),
  cu:   s => ({ x: s.x, y: s.y - s.u * .76, z: 2000 / s.u }),
  mcu:  s => ({ x: s.x, y: s.y - s.u * .7, z: 1650 / s.u }),
  ms:   s => ({ x: s.x, y: s.y - s.u * .64, z: 1380 / s.u }),
  fs:   s => ({ x: s.x, y: s.y - s.u * .52, z: 1150 / s.u }),
  wide: s => ({ x: s.x, y: s.y - s.u * .9, z: 720 / s.u }),
  low:  s => ({ x: s.x, y: s.y - s.u * .5, z: 1350 / s.u, pitch: -1 }),
  high: s => ({ x: s.x, y: s.y - s.u * .62, z: 1200 / s.u, pitch: 1 }),
  dutch: s => ({ x: s.x, y: s.y - s.u * .66, z: 1450 / s.u, r: .13 }),
  establishing: s => ({ x: 540, y: 960, z: .92 }),
};
function shotCam(preset, s, o = {}) {
  let c;
  if (preset === 'two') { const b = o.b; const span = Math.abs(s.x - b.x) + Math.max(s.u, b.u) * .62, um = Math.max(s.u, b.u);
    c = { x: (s.x + b.x) / 2, y: Math.max(s.y, b.y) - um * .62, z: Math.min(1080 * .92 / span, 1920 * .62 / um) }; }
  else if (preset === 'ots') { c = PRESET.ms(s); c.x += (o.side ?? -1) * s.u * .1; c.z *= .92; }
  else if (preset === 'insert') c = { x: s.x, y: s.y, z: 1080 * .62 / (o.size || 200) };
  else c = (PRESET[preset] || PRESET.ms)(s);
  c.r = (c.r || 0) * (o.dutchDir ?? 1) + (o.r || 0); c.z *= o.zoom ?? 1; c.x += o.dx || 0; c.y += o.dy || 0;
  c.pitch = o.pitch ?? c.pitch ?? 0;
  return c;
}
function camKeys(lt, keys, fn = ease) {
  if (lt <= keys[0][0]) return Object.assign({}, keys[0][1]);
  for (let i = 0; i < keys.length - 1; i++) { const [t0, a] = keys[i], [t1, b, f] = keys[i + 1];
    if (lt <= t1) { const k = (f || fn)(inv(t0, t1, lt)), o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = lerp(a[key] ?? (key === 'z' ? 1 : 0), b[key] ?? (key === 'z' ? 1 : 0), k); return o; } }
  return Object.assign({}, keys[keys.length - 1][1]);
}
const punch = (c, lt, t0, amt = .18) => Object.assign({}, c, { z: c.z * (1 + (lt < t0 ? 0 : amt * settle(lt - t0, 9, 11) / 1)) });
function shakeCam(c, t, t0, amp = 18, d = .35) { if (t < t0 || t > t0 + d) return c; const k = 1 - (t - t0) / d, [sx, sy] = shake(t, amp * k, 1.2); return Object.assign({}, c, { sx: (c.sx || 0) + sx, sy: (c.sy || 0) + sy }); }
const handheld = (c, t, a = 5) => Object.assign({}, c, { x: c.x + vnoise(t * .5, 11) * a / (c.z || 1), y: c.y + vnoise(t * .4, 12) * a * .7 / (c.z || 1), r: (c.r || 0) + vnoise(t * .3, 13) * .004 });
const follow = (c, s, k = 1) => Object.assign({}, c, { x: lerp(c.x, s.x, k) });

// ---------- set registry (bg + fg pairs) ----------
const SETS = {};
const regSet = (name, bg, fg) => SETS[name] = { bg, fg };
// ---------- stage ----------
// S: {set, opts, cam, actors:[actorOpts + {id, z}], under(ctx, t), over(ctx, outs, t), fg (default true), focus:{bg, fg, actors}, mood:[kind, k], noCam}
function stage(ctx, t, S) {
  const cam = S.cam || CAM0, set = SETS[S.set], F = S.focus || {}, opts = Object.assign({}, S.opts || {});
  if (F.bg != null) opts.dof = F.bg;
  if (set) set.bg(ctx, cam, t, opts); else if (S.bg) S.bg(ctx, cam, t);
  applyCam(ctx, cam, 1);
  if (S.under) { ctx.save(); S.under(ctx, t); ctx.restore(); }
  const outs = {};
  const list = (S.actors || []).slice().sort((a, b) => (a.z ?? a.y ?? 0) - (b.z ?? b.y ?? 0));
  const pitch = cam.pitch || 0;
  const drawActors = c => { applyCam(c, cam, 1); for (const a of list) { const out = {}; c.save();
    if (pitch) { const ax = a.x ?? 540, ay = a.y ?? 1500; c.translate(ax, ay); c.scale(1, 1 - pitch * .08); c.translate(-ax, -ay); }
    if (a.scaleFx) { const ax = a.x ?? 540, ay = a.y ?? 1500; c.translate(ax, ay); c.scale(a.scaleFx, a.scaleFx); c.translate(-ax, -ay); }
    (a.draw || actor)(c, Object.assign({ t, out }, a)); c.restore(); if (a.id) outs[a.id] = out; } };
  if (F.actors) layer(ctx, { blur: F.actors }, drawActors); else drawActors(ctx);
  applyCam(ctx, cam, 1);
  if (S.over) { ctx.save(); S.over(ctx, outs, t); ctx.restore(); }
  if (S.fg !== false && set && set.fg) set.fg(ctx, cam, t, Object.assign({}, opts, { fgBlur: F.fg ?? opts.fgBlur }));
  if (S.mood) moodGrade(ctx, S.mood[0], S.mood[1] ?? 1);
  SCREEN(ctx);
  return outs;
}
// draw a prop at a captured hand matrix (screen-space matrix from out.handR etc.)
function atMatrix(ctx, M, fn) { if (!M) return; ctx.save(); ctx.setTransform(M); fn(ctx); ctx.restore(); }
// interpolate two matrices (for hand-to-hand transfers) with an arc lift in screen px
function lerpMatrix(A, B, k, lift = 0) { return new DOMMatrix([lerp(A.a, B.a, k), lerp(A.b, B.b, k), lerp(A.c, B.c, k), lerp(A.d, B.d, k), lerp(A.e, B.e, k), lerp(A.f, B.f, k) - Math.sin(k * Math.PI) * lift]); }

// ---------- device POV: forearms come in from the bottom corners and grip the device ----------
// o: {look (sleeve colour), device: 'tablet'|'phone', w, h, y, tilt, screen(ctx, x, y, w, h), thumb: 0..1 (right thumb press)}
function povDevice(ctx, lt, t, o = {}) {
  const L = o.look || CAST.pip, w = o.w ?? 860, h = o.h ?? (o.device === 'phone' ? 1260 : 620), cx = 540 + vnoise(t * .6, 2) * 8, cy = (o.y ?? 900) + vnoise(t * .5, 3) * 8;
  ctx.save(); SCREEN(ctx); ctx.translate(cx, cy); ctx.rotate((o.tilt ?? -.03) + vnoise(t * .4, 4) * .01);
  // device body
  rrect(ctx, -w / 2 + 14, -h / 2 + 22, w, h, 60); ctx.fillStyle = 'rgba(10,8,30,.35)'; ctx.fill();
  rrect(ctx, -w / 2, -h / 2, w, h, 60); fillStroke(ctx, o.case || '#1E293B', 9);
  rrect(ctx, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 52); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.stroke();
  const sx = -w / 2 + 34, sy = -h / 2 + 34, sw = w - 68, sh = h - 68;
  ctx.save(); rrect(ctx, sx, sy, sw, sh, 34); ctx.clip(); ctx.fillStyle = '#0F172A'; ctx.fillRect(sx, sy, sw, sh); if (o.screen) o.screen(ctx, sx, sy, sw, sh);
  const gl = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh); gl.addColorStop(0, 'rgba(255,255,255,.16)'); gl.addColorStop(.4, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(sx, sy, sw, sh); ctx.restore();
  if (o.sticker !== false) patchMark(ctx, w / 2 - 40, -h / 2 + 40, 70, PAL.gold, .25);
  // forearms + hands gripping the sides
  const armW = 210, sleeve = L.sleeve || L.shirt;
  for (const side of [-1, 1]) { ctx.save(); ctx.translate(side * (w / 2 - 20), h * .18); ctx.rotate(side * -.42);
    const press = side > 0 ? (o.thumb || 0) : 0;
    cel(ctx, -armW / 2, 60, armW, 900, sleeve, { r: 40, lw: 8, shadeK: .2, pattern: L.top === 'flannel' ? PATTERN.flannel(L.shirt, L.check) : L.top === 'overalls' ? PATTERN.stripes(L.shirt, L.stripe) : null });
    if (L.top === 'hoodie' || L.top === 'sweater' || L.top === 'cardigan') { rrect(ctx, -armW / 2 - 8, 50, armW + 16, 46, 14); fillStroke(ctx, shade(sleeve, -.12), 6); }
    cel(ctx, -armW / 2, -120, armW, 190, L.skin, { r: 46, lw: 8, shadeK: .18 });
    // thumb over the bezel
    ctx.save(); ctx.translate(-side * 70, -120 + press * 22); ctx.rotate(side * .5); rrect(ctx, -34, -40, 68, 120, 34); fillStroke(ctx, L.skin, 7); ctx.restore();
    ctx.restore(); }
  ctx.restore();
}
// over-the-shoulder: the near character seen from behind, big, in a bottom corner (screen space)
function otsShoulder(ctx, look, t, o = {}) {
  const side = o.side ?? -1;
  layer(ctx, { blur: o.blur ?? 3 }, c => { SCREEN(c); drawAvatar(c, { x: side < 0 ? 120 : 960, y: o.y ?? 2950, s: o.s ?? 2050, look, back: true, t, shadow: false, still: true, tilt: side * .05, pose: o.pose || {} }); });
}
