// Permanent Engine V2 QA checks (run from a reel folder):
//   node <engine>/tools/qa.js
// Checks:
//   1. Background orientation (camera presets + no inverted/upside-down background text/assets)
//   2. Foreground obstruction (set FG layer must not occlude actors' heads or key props like homework)
//   3. Caption-to-shot continuity (sentence-ending captions must not bleed into the next shot unless capHide suppresses them)
const { chromium } = require('playwright');

(async () => {
  const gl = process.env.GL || 'angle';
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files', `--use-gl=${gl}`] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  let pageErr = null;
  page.on('pageerror', e => { pageErr = e.message; });
  await page.goto('file://' + process.cwd() + '/web/index.html');
  await page.evaluate(async () => {
    await document.fonts.load('900 40px Montserrat');
    await document.fonts.load('400 40px "Lilita One"');
    await document.fonts.load('600 40px Fredoka');
  });
  if (pageErr) { console.error('[QA FAIL] page error:', pageErr); await browser.close(); process.exit(1); }

  const report = await page.evaluate(() => {
    const issues = [];
    const spans = window.SHOT_SPANS || [];
    const chunks = window.CHUNKS || [];

    // 1. Camera preset sanity (every preset must preserve positive scale and bounded roll)
    const sampleSub = { x: 540, y: 1480, u: 600 };
    for (const p of ['ecu', 'cu', 'mcu', 'ms', 'fs', 'wide', 'low', 'high', 'dutch', 'establishing', 'ots', 'two']) {
      const c = shotCam(p, sampleSub, { b: { x: 760, y: 1480, u: 600 } });
      if (!(c.z > 0) || Math.abs(c.r || 0) >= Math.PI / 2) {
        issues.push({ check: 'CAM_PRESET', detail: `preset "${p}" invalid transform z=${c.z} r=${c.r}` });
      }
    }

    // Helper: screen-space box from current canvas transform
    const xfBox = (M, x, y, w, h) => {
      const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => [M.a * px + M.c * py + M.e, M.b * px + M.d * py + M.f]);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      return [Math.max(0, Math.min(...xs)), Math.max(0, Math.min(...ys)), Math.min(W, Math.max(...xs)), Math.min(H, Math.max(...ys))];
    };

    // Hook set BGs, text, homework, and stage to inspect orientation & FG obstruction per shot
    let inBg = false;
    const bgIssues = [], fgBoxes = [];
    const origText = window.text;
    window.text = function (ctx, str, ...rest) {
      if (inBg) {
        const m = ctx.getTransform();
        const det = m.a * m.d - m.b * m.c;
        const rot = Math.abs(Math.atan2(m.b, m.a));
        if (det <= 0 || rot > Math.PI * 0.65) {
          bgIssues.push({ str: String(str), det: +det.toFixed(2), rotDeg: Math.round(rot * 180 / Math.PI) });
        }
      }
      return origText.call(this, ctx, str, ...rest);
    };
    const origApplyCam = window.applyCam;
    window.applyCam = function (ctx, cam, p = 1) {
      if (cam && (!(cam.z > 0) || Math.abs(cam.r || 0) >= Math.PI / 2)) {
        bgIssues.push({ str: 'cam', det: cam.z, rotDeg: Math.round((cam.r || 0) * 180 / Math.PI) });
      }
      return origApplyCam.call(this, ctx, cam, p);
    };
    for (const k of Object.keys(SETS)) {
      const origBg = SETS[k].bg;
      SETS[k].bg = function (...args) { inBg = true; try { return origBg.apply(this, args); } finally { inBg = false; } };
    }
    for (const fnName of ['pipRoom', 'livingRoom', 'kitchen', 'backyard', 'patchPark', 'voidServer']) {
      if (typeof window[fnName] === 'function') {
        const origFn = window[fnName];
        window[fnName] = function (...args) { inBg = true; try { return origFn.apply(this, args); } finally { inBg = false; } };
      }
    }

    const origHomework = window.homework;
    let trackProps = false;
    window.homework = function (ctx, s = 260, o = {}) {
      if (trackProps) {
        const n = o.n ?? 3, bh = s * 0.16;
        fgBoxes.push({ label: 'homework', box: xfBox(ctx.getTransform(), -s * 0.55, -n * bh - s * 0.45, s * 1.1, n * bh + s * 0.5) });
      }
      return origHomework.call(this, ctx, s, o);
    };

    const fgCanvas = document.createElement('canvas'); fgCanvas.width = W; fgCanvas.height = H;
    const fgCtx = fgCanvas.getContext('2d');
    let lastFgInfo = null;
    const origStage = window.stage;
    window.stage = function (ctx, t, S) {
      lastFgInfo = null;
      const set = SETS[S.set];
      if (S.fg !== false && set && set.fg) {
        fgCtx.setTransform(1, 0, 0, 1, 0, 0); fgCtx.clearRect(0, 0, W, H);
        const opts = Object.assign({}, S.opts || {}, { fgBlur: (S.focus && S.focus.fg) ?? (S.opts && S.opts.fgBlur) });
        set.fg(fgCtx, S.cam || CAM0, t, opts);
        const actorBoxes = (S.actors || []).filter(a => a.look).map(a => {
          const ap = actorPos(Object.assign({ t }, a));
          const sx = 540 + (ap.x - (S.cam?.x ?? 540)) * (S.cam?.z ?? 1);
          const sy = 960 + (ap.y - (S.cam?.y ?? 960)) * (S.cam?.z ?? 1);
          const su = ap.u * (S.cam?.z ?? 1);
          return { label: a.id || 'actor', box: [Math.max(0, sx - su * 0.25), Math.max(0, sy - su * 0.92), Math.min(W, sx + su * 0.25), Math.min(H, sy - su * 0.35)] };
        });
        lastFgInfo = { actorBoxes };
      }
      return origStage.call(this, ctx, t, S);
    };

    const testCanvas = document.createElement('canvas'); testCanvas.width = W; testCanvas.height = H;
    const tctx = testCanvas.getContext('2d');

    spans.forEach(([s0, s1], idx) => {
      const tm = s0 + (s1 - s0) * 0.6;
      const s = SHOTS[idx];
      bgIssues.length = 0; fgBoxes.length = 0; trackProps = true; lastFgInfo = null;
      tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.clearRect(0, 0, W, H);
      s.draw(tctx, tm - s.start, tm);
      trackProps = false;

      if (bgIssues.length) {
        issues.push({ check: 'BG_ORIENTATION', shot: idx + 1, detail: bgIssues.slice(0, 3) });
      }
      if (lastFgInfo) {
        const targets = [...fgBoxes, ...lastFgInfo.actorBoxes];
        const img = fgCtx.getImageData(0, 0, W, H).data;
        for (const tgt of targets) {
          const [x0, y0, x1, y1] = tgt.box.map(Math.round);
          const bw = x1 - x0, bh = y1 - y0;
          if (bw < 20 || bh < 20) continue;
          let hit = 0, tot = 0;
          for (let y = y0; y < y1; y += 6) for (let x = x0; x < x1; x += 6) {
            tot++;
            if (img[(y * W + x) * 4 + 3] > 90) hit++;
          }
          const frac = hit / Math.max(1, tot);
          const thr = tgt.label === 'homework' ? 0.22 : 0.38;
          if (frac > thr) {
            issues.push({ check: 'FG_OBSTRUCTION', shot: idx + 1, target: tgt.label, coverage: +(frac * 100).toFixed(1) });
          }
        }
      }
    });

    // 3. Caption-to-shot continuity: sentence-ending chunk must not bleed into a shot that moves on to a later script line
    const words = typeof WORDS !== 'undefined' ? WORDS : [];
    for (const c of chunks) {
      const idx = spans.findIndex(([a, b]) => c.s >= a - 0.02 && c.s < b);
      if (idx < 0 || idx >= spans.length - 1) continue;
      const cut = spans[idx][1], nextEnd = spans[idx + 1][1];
      const lineId = c.words && c.words[0] ? c.words[0].line : null;
      const nextEntersLaterLine = lineId !== null && words.some(w => w.line > lineId && w.s >= cut && w.s < nextEnd);
      if (c.s < cut - 0.15 && c.e > cut + 0.25 && /[.?!]$/.test(c.text.trim()) && nextEntersLaterLine) {
        const nextShot = SHOTS[idx + 1];
        const tn = cut + 0.03;
        tctx.setTransform(1, 0, 0, 1, 0, 0);
        const fx = nextShot.draw(tctx, tn - nextShot.start, tn) || {};
        if (!fx.capHide) {
          issues.push({ check: 'CAPTION_SHOT_BLEED', shot: idx + 1, nextShot: idx + 2, caption: c.show, chunkEnd: +c.e.toFixed(2), cutAt: +cut.toFixed(2) });
        }
      }
    }

    return { shots: spans.length, issues };
  });

  await browser.close();
  console.log(`QA checked ${report.shots} shots: ${report.issues.length} issue(s)`);
  for (const it of report.issues) console.log(' -', JSON.stringify(it));
  if (report.issues.length) process.exit(1);
})();
