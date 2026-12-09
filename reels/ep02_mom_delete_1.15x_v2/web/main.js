// ---------- compositor: shots -> transitions -> post FX -> HUD -> captions ----------
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const out = canvas.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const buf = mk(), bctx = buf.getContext('2d'), buf2 = mk(), b2ctx = buf2.getContext('2d');
const DUR = Math.max(SHOTS[SHOTS.length - 1].end, (typeof VO_DUR !== 'undefined' ? VO_DUR : 0) + .5);
const TOTAL_FRAMES = Math.round(DUR * FPS);
SHOTS[SHOTS.length - 1].end = DUR;

// ---- captions: 1-2 word chunks that pop in on the word ----
const CAPCFG = Object.assign({ y: 1250, size: 96, maxWords: 2, maxChars: 13, colors: {}, upper: [] }, typeof CAPTION_STYLE !== 'undefined' ? CAPTION_STYLE : {});
const CHUNKS = (() => {
  const ch = []; let cur = null;
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const brk = !cur || cur.words.length >= CAPCFG.maxWords || (cur.text + ' ' + w.w).length > CAPCFG.maxChars || /[.,?!]$/.test(prev ? prev.w : '') || (prev && prev.line !== w.line) || /\d/.test(w.w) && cur.words.length;
    if (brk) { cur = { words: [w], text: w.w, s: w.s, e: w.e }; ch.push(cur); } else { cur.words.push(w); cur.text += ' ' + w.w; cur.e = w.e; }
  });
  ch.forEach((c, i) => {
    const n = ch[i + 1]; c.e = n && n.s - c.e < .6 ? n.s : c.e + .3;
    const keys = c.words.map(w => _norm(w.w)); c.col = null;
    for (const k of keys) if (CAPCFG.colors[k]) c.col = CAPCFG.colors[k];
    c.show = c.words.map(w => {
      const clean = w.w.replace(/^['"‘“]+|['"’”]+$/g, '');
      return CAPCFG.upper.includes(_norm(clean)) ? clean.toUpperCase() : clean;
    }).join(' ');
  });
  return ch;
})();
function drawCaption(ctx, t, fx) {
  if (fx.capHide) return;
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return;
  const k = clamp((t - c.s) / .13), sc = .55 + .45 * backOut(k);
  const y = fx.capY ?? CAPCFG.y, size = CAPCFG.size;
  ctx.save(); SCREEN(ctx); ctx.translate(540, y); ctx.scale(sc, sc); ctx.rotate((1 - k) * -.06);
  ctx.font = `900 ${size}px "${FONT}"`; const tw = ctx.measureText(c.show).width; const fit = Math.min(1, 900 / tw); ctx.scale(fit, fit);
  text(ctx, c.show, 0, 10, size, 'rgba(15,8,25,.55)', 'rgba(15,8,25,.55)', size * .3, FONT, 900);   // drop shadow
  text(ctx, c.show, 0, 0, size, c.col || '#ffffff', '#140d1c', size * .24, FONT, 900);
  ctx.restore();
}

// ---- HUD counter (persistent, driven by HUD.track in shots.js) ----
function hudValue(t) { return HUD && HUD.track ? kf(t, HUD.track, easeOut) : 0; }
function drawHUD(ctx, t, fx) {
  if (typeof HUD === 'undefined' || !HUD || fx.hud === false) return;
  if (HUD.from !== undefined && t < HUD.from) return;
  const v = hudValue(t), dv = Math.abs(hudValue(t) - hudValue(t - .12));
  const pulse = clamp(dv > 0 ? .6 : 0) * (.6 + .4 * Math.sin(t * 40));
  ctx.save(); SCREEN(ctx); counterHUD(ctx, HUD.label || 'ROBUX', v, { pulse, spin: t * 3, col: v === 0 && t > (HUD.zeroRedAfter ?? 1e9) ? '#ff5a5a' : '#fff' }); ctx.restore();
}

// ---- transitions ----
function renderShot(ctx, i, t) {
  const s = SHOTS[i];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); const fx = s.draw(ctx, t - s.start, t) || {}; ctx.restore();
  return fx;
}
function blitWhip(src, dx, blur) {
  const n = blur > 2 ? 9 : 1;
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < n; k++) { const off = n > 1 ? (k / (n - 1) - .5) * blur : 0; out.globalAlpha = 1 / (k + 1); const x = dx + off; out.drawImage(src, x, 0); if (x > 0) out.drawImage(src, x - W, 0); if (x < 0) out.drawImage(src, x + W, 0); }
  out.restore();
}
function blitZoom(src, z, blur) {
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  const n = blur > .01 ? 6 : 1;
  for (let k = 0; k < n; k++) { const zz = z * (1 + (n > 1 ? k / (n - 1) * blur : 0)); out.globalAlpha = 1 / (k + 1); out.drawImage(src, W / 2 - W * zz / 2, H / 2 - H * zz / 2, W * zz, H * zz); }
  out.restore();
}
function glitchFX(amount, f) {
  if (amount <= 0) return; const R = rng(f * 7 + 1);
  b2ctx.setTransform(1, 0, 0, 1, 0, 0); b2ctx.drawImage(canvas, 0, 0);
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 10 * amount; i++) { const y = R() * H, h = 20 + R() * 120, dx = (R() - .5) * 160 * amount; out.drawImage(buf2, 0, y, W, h, dx, y, W, h); }
  // chromatic split: a red-tinted ghost and a cyan-tinted ghost, screened on with offsets
  for (const [col, dx] of [['#ff1050', 22], ['#10e0ff', -22]]) {
    b2ctx.globalCompositeOperation = 'source-over'; b2ctx.drawImage(canvas, 0, 0);
    b2ctx.globalCompositeOperation = 'multiply'; b2ctx.fillStyle = col; b2ctx.fillRect(0, 0, W, H); b2ctx.globalCompositeOperation = 'source-over';
    out.globalCompositeOperation = 'screen'; out.globalAlpha = .5 * amount; out.drawImage(buf2, dx * amount, 0);
  }
  b2ctx.drawImage(canvas, 0, 0);
  out.globalCompositeOperation = 'source-over'; out.globalAlpha = .9 * amount;
  for (let i = 0; i < 5 * amount; i++) { out.fillStyle = ['#ff2a6d', '#05d9e8', '#fff', '#7cff4f'][i % 4]; out.fillRect(R() * W, R() * H, 40 + R() * 300, 6 + R() * 20); }
  out.restore();
}
const TR = { whip: .2, zoom: .16 };
function renderFrame(f) {
  const t = f / FPS;
  let i = SHOTS.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i], prev = SHOTS[i - 1];
  out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.fillStyle = '#000'; out.fillRect(0, 0, W, H);
  const fx = renderShot(bctx, i, t);
  const tr = s.tr || 'cut', ptr = prev ? (prev.tr || 'cut') : null, lt = t - s.start, rem = s.end - t;
  if (tr === 'whip' && i < SHOTS.length - 1 && rem < TR.whip) { const p = easeIn(1 - rem / TR.whip); blitWhip(buf, -p * 420, p * 260); }
  else if (ptr === 'whip' && lt < TR.whip) { const p = 1 - easeOut(lt / TR.whip); blitWhip(buf, p * 420, p * 260); }
  else if (tr === 'zoom' && i < SHOTS.length - 1 && rem < TR.zoom) { const p = easeIn(1 - rem / TR.zoom); blitZoom(buf, 1 + p * .45, p * .12); }
  else if (ptr === 'zoom' && lt < TR.zoom) { const p = 1 - easeOut(lt / TR.zoom); blitZoom(buf, 1 + p * .3, p * .1); }
  else if (lt < .14 && i > 0) { blitZoom(buf, 1 + (1 - easeOut(lt / .14)) * .06, 0); }   // every cut lands with a small punch-in
  else blitZoom(buf, 1, 0);
  // shake
  if (fx.shake) { const [sx, sy] = shake(t, fx.shake); b2ctx.setTransform(1, 0, 0, 1, 0, 0); b2ctx.drawImage(canvas, 0, 0); out.drawImage(buf2, sx, sy); }
  glitchFX(fx.glitch || 0, f);
  // white flash on 'flash' cuts and on request
  let fl = fx.flash || 0; if (ptr === 'flash' && lt < .2) fl = Math.max(fl, 1 - lt / .2);
  if (fl > 0) { out.save(); out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = clamp(fl); out.fillStyle = '#fff'; out.fillRect(0, 0, W, H); out.restore(); }
  // soft vignette
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  const g = out.createRadialGradient(540, 900, 650, 540, 960, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,5,40,.22)'); out.fillStyle = g; out.fillRect(0, 0, W, H);
  out.restore();
  if (fx.ui) { out.save(); fx.ui(out, lt, t); out.restore(); }
  drawHUD(out, t, fx);
  drawCaption(out, t, fx);
}
// sound cues for audio.py: explicit CUES from shots.js + a whoosh on every whip/zoom
function allCues() {
  const c = (typeof CUES !== 'undefined' ? CUES.slice() : []);
  SHOTS.forEach((s, i) => { if (i < SHOTS.length - 1 && (s.tr === 'whip' || s.tr === 'zoom')) c.push([s.end - .2, 'whoosh', .5]); });
  return c.sort((a, b) => a[0] - b[0]);
}
window.renderFrame = renderFrame; window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.SHOT_SPANS = SHOTS.map(s => [s.start, s.end]); window.allCues = allCues; window.CHUNKS = CHUNKS;
window.grab = (q = .93) => canvas.toDataURL('image/jpeg', q);
// live preview: index.html?t=12.3 shows one frame; no param plays it
(() => {
  if (navigator.webdriver) return;
  const q = new URLSearchParams(location.search);
  const go = () => {
    if (q.has('t')) { renderFrame(Math.round(+q.get('t') * FPS)); return; }
    const a = new Audio('../audio/vo.wav'); let t0 = null;
    const tick = now => { if (t0 === null) t0 = now; const t = (now - t0) / 1000; renderFrame(Math.min(TOTAL_FRAMES - 1, Math.round(t * FPS))); if (t < DUR) requestAnimationFrame(tick); };
    document.body.onclick = () => { a.play(); requestAnimationFrame(tick); };
    renderFrame(0);
  };
  document.fonts.ready.then(go);
})();
