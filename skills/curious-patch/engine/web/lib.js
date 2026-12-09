// ---------- core helpers (time, easing, camera, drawing primitives) ----------
const W = 1080, H = 1920, FPS = 30;
// Curious Patch brand: deep navy-ink outlines (never pure black), Lilita One titles, Fredoka UI, Montserrat Black captions
const INK = '#141224';
const FONT = 'Montserrat', TITLE = 'Lilita One', UIF = 'Fredoka';
// the locked brand palette (bible/01_BRAND.md). Use these names, not raw hex, in shots.
const PAL = {
  ink: '#141224', navy: '#1B1F3B', navy2: '#262B52', cream: '#FFF8EC', sage: '#E6F0EC', sageD: '#B9D3C7',
  cobalt: '#2563EB', cobaltD: '#1D4ED8', mustard: '#EAB308', gold: '#FACC15', coral: '#F97316', coralL: '#FDBA74',
  teal: '#14B8A6', forest: '#15803D', mint: '#10B981', grape: '#7C3AED', berry: '#E11D48', sky: '#7CC7FF',
  wood: '#B7794A', woodD: '#8A5632', terracotta: '#E07A5F', white: '#FFFFFF', night: '#2A2F5E',
};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => clamp((v - a) / (b - a));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeIn = t => t * t * t;
const backOut = t => { const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const elastic = t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1;
const TAU = Math.PI * 2;
// keyframes: kf(t, [[t0, v0], [t1, v1, easeFn?], ...]); v may be a number or an array
function kf(t, keys, fn = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const e = (keys[i + 1][2] || fn)(inv(t0, t1, t));
      return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], e)) : lerp(v0, v1, e);
    }
  }
  return keys[keys.length - 1][1];
}
// pop-in scale: 0 before t0, overshoot, settle to 1
const pop = (t, t0, d = .28) => t < t0 ? 0 : backOut(clamp((t - t0) / d));
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
function shake(t, amp, freq = 1, seed = 0) {
  return [amp * (Math.sin(t * 43.1 * freq + seed) * .6 + Math.sin(t * 27.3 * freq + 1.3 + seed) * .4),
          amp * (Math.sin(t * 37.7 * freq + 2.1 + seed) * .6 + Math.sin(t * 21.9 * freq + .4 + seed) * .4)];
}
const drift = (t, a = 6) => [Math.sin(t * .7) * a, Math.sin(t * .53 + 1) * a * .7];   // slow handheld float
// ---------- word timing lookups (shots are timed against the voice, not hard-coded seconds) ----------
const _norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');
// at('three') = start of the first "three"; at('three', 3) = third one; at('three', 1, 'e') = its end
function at(word, n = 1, which = 's') {
  const k = _norm(word); let c = 0;
  for (const w of WORDS) if (_norm(w.w) === k && ++c === n) return w[which];
  throw new Error(`word not in script: ${word} #${n}`);
}
const LINE = (i, which = 's') => { const ws = WORDS.filter(w => w.line === i); return which === 's' ? ws[0].s : ws[ws.length - 1].e; };
const ampAt = t => { const i = Math.round(t * FPS); return AMP[clamp(i, 0, AMP.length - 1)] || 0; };
// ---------- camera: cam = {x, y, z, r}; p = parallax depth (0 = fixed sky, 1 = subject plane) ----------
function applyCam(ctx, cam, p = 1) {
  // V2: cam.pitch (-1 low angle .. +1 high angle) shifts far layers vertically; cam.sx/sy = screen-space shake
  const z = 1 + ((cam.z || 1) - 1) * p, py = (cam.pitch || 0) * 320 * (1 - Math.min(1, p));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(W / 2 + (cam.sx || 0), H / 2 + (cam.sy || 0)); ctx.rotate((cam.r || 0) * Math.min(1, p)); ctx.scale(z, z);
  ctx.translate(-(W / 2 + ((cam.x ?? 540) - 540) * p), -(H / 2 + ((cam.y ?? 960) - 960) * p) + py);
}
const CAM0 = { x: 540, y: 960, z: 1, r: 0 };
// ---------- primitives ----------
function path(ctx, pts, close = true) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); }
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
function fillStroke(ctx, fill, lw = 6, stroke = INK) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(.01, r), 0, TAU); }
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, TAU); }
function line(ctx, x1, y1, x2, y2, lw, col = INK) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); }
// colour helpers
function hex2rgb(h) { if (h.startsWith('rgb')) return h.match(/[\d.]+/g).slice(0, 3).map(Number); h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function shade(h, k) { // k < 0 darker, k > 0 lighter
  const [r, g, b] = hex2rgb(h); const f = c => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
// a cartoon block: extruded side (up-right), front face with soft top-light gradient, ink outline, gloss streak
function block(ctx, x, y, w, h, col, o = {}) {
  const r = o.r ?? Math.min(w, h) * .14, d = o.depth ?? Math.min(w, h) * .12, lw = o.lw ?? Math.max(3, Math.min(w, h) * .055);
  if (d > 0) { rrect(ctx, x + d, y - d * .55, w, h, r); fillStroke(ctx, shade(col, -.28), lw); }
  rrect(ctx, x, y, w, h, r);
  const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, shade(col, .08)); g.addColorStop(1, shade(col, -.1));
  fillStroke(ctx, g, lw);
  if (o.gloss !== false) {
    ctx.save(); rrect(ctx, x, y, w, h, r); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.28)'; rrect(ctx, x + w * .1, y + h * .06, w * .5, Math.max(4, Math.min(w, h) * .07), 99); ctx.fill();
    ctx.fillStyle = 'rgba(40,10,60,.10)'; ctx.fillRect(x + w * .8, y, w * .2, h);
    ctx.restore();
  }
}
function text(ctx, str, x, y, size, fill = '#fff', stroke = INK, sw = 0, font = FONT, weight = 800, align = 'center') {
  ctx.font = `${weight} ${size}px "${font}"`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (sw) { ctx.lineWidth = sw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
  ctx.fillStyle = fill; ctx.fillText(str, x, y);
}
const fmt = n => Math.round(n).toLocaleString('en-US');
// deterministic count-up between two times
const countUp = (t, t0, t1, a, b) => lerp(a, b, easeOut(inv(t0, t1, t)));

// ---------- depth layers: draw a group into an offscreen buffer, then composite it with blur / tint ----------
// layer(ctx, {blur: 6, alpha: 1, tint: 'rgba(..)'}, () => { ...draw with applyCam as usual... })
const _layers = [];
let _layerDepth = 0;
function layer(ctx, o, fn) {
  const d = _layerDepth++;
  if (!_layers[d]) { const c = document.createElement('canvas'); c.width = W; c.height = H; _layers[d] = c; }
  const L = _layers[d], lc = L.getContext('2d');
  lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalAlpha = 1; lc.filter = 'none'; lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, W, H);
  lc.save(); fn(lc); lc.restore();
  if (o.tint) { lc.save(); lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-atop'; lc.fillStyle = o.tint; lc.fillRect(0, 0, W, H); lc.restore(); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = o.alpha ?? 1;
  if (o.blur) ctx.filter = `blur(${o.blur}px)`;
  ctx.drawImage(L, 0, 0); ctx.restore();
  _layerDepth--;
}
// dashed "stitch" line, the brand's signature mark (panels, patches, day cards)
function stitch(ctx, drawPath, col = PAL.gold, lw = 5, dash = [16, 11], off = 0) {
  ctx.save(); drawPath(); ctx.setLineDash(dash); ctx.lineDashOffset = off; ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
}

// ---------- V2 helpers ----------
const deg = r => r * 180 / Math.PI;
const applyM = (ctx, m) => ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
const smooth = t => t * t * (3 - 2 * t);
// deterministic 1D value noise (smooth), for idle micro-motion
function vnoise(x, seed = 0) { const i = Math.floor(x), f = x - i, h = n => { const v = Math.sin((n + seed * 57.3) * 127.1) * 43758.5453; return v - Math.floor(v); }; return lerp(h(i), h(i + 1), smooth(f)) * 2 - 1; }
// spring-like settle: overshoot then rest (for anticipation / recoil)
const settle = (t, k = 7, f = 9) => t <= 0 ? 0 : 1 - Math.exp(-k * t) * Math.cos(f * t);
const pulse = (t, t0, d) => t < t0 || t > t0 + d ? 0 : Math.sin((t - t0) / d * Math.PI);
