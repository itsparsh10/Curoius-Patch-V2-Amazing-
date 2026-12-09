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
