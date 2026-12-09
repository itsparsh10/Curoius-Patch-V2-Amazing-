// Run from a reel folder (Playwright comes from kit/node_modules via NODE_PATH):
//   node render.js stills 1.5,3.2        -> stills/s_1.50.jpg ...
//   node render.js segments 0,4,8        -> seg/shot_00.mp4 ... (one file per shot index)
//   node render.js cues                  -> audio/cues.json (sound cues for audio.py)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
(async () => {
  const mode = process.argv[2];
  const gl = process.env.GL || 'angle';
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files', `--use-gl=${gl}`] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  let failed = false;
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => { console.log('[err]', e.message); failed = true; });
  await page.goto('file://' + process.cwd() + '/web/index.html');
  await page.evaluate(async () => { await document.fonts.load('900 40px Montserrat'); await document.fonts.load('800 40px Montserrat'); await document.fonts.load('400 40px "Luckiest Guy"'); await document.fonts.load('400 40px "Lilita One"'); await document.fonts.load('600 40px Fredoka'); await document.fonts.load('700 40px Fredoka'); });
  if (failed) { await browser.close(); process.exit(1); }
  const total = await page.evaluate(() => window.TOTAL_FRAMES);
  if (mode === 'cues') {
    const c = await page.evaluate(() => ({ cues: allCues(), dur: DUR, shots: SHOT_SPANS.length }));
    fs.writeFileSync('audio/cues.json', JSON.stringify(c));
    console.log(c.cues.length, 'cues, duration', c.dur.toFixed(2));
  } else if (mode === 'spans') {
    const sp = await page.evaluate(() => window.SHOT_SPANS); fs.writeFileSync('audio/spans.json', JSON.stringify(sp)); console.log(sp.length, 'shots');
  } else if (mode === 'stills') {
    const times = process.argv[3].split(',').map(Number);
    fs.mkdirSync('stills', { recursive: true });
    for (const t of times) {
      const d = await page.evaluate(f => { renderFrame(f); return grab(.9); }, Math.round(t * 30));
      fs.writeFileSync(`stills/s_${t.toFixed(2)}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
    }
  } else if (mode === 'segments') {
    const ids = process.argv[3].split(',').map(Number);
    const spans = await page.evaluate(() => window.SHOT_SPANS);
    fs.mkdirSync('seg', { recursive: true });
    for (const id of ids) {
      const f0 = Math.round(spans[id][0] * 30), f1 = id === spans.length - 1 ? total : Math.round(spans[id][1] * 30);
      const tmp = `seg/shot_${String(id).padStart(2, '0')}.part.mp4`, fin = tmp.replace('.part', '');
      const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '30', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = f0; f < f1; f++) {
        const d = await page.evaluate(f => { renderFrame(f); return grab(.95); }, f);
        if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      }
      ff.stdin.end(); const code = await new Promise(r => ff.on('close', r));
      if (code === 0) fs.renameSync(tmp, fin); else console.log('ffmpeg failed', id);
      console.log('done shot', id, f1 - f0, 'frames');
    }
  }
  await browser.close();
  if (failed) process.exit(1);
})();
