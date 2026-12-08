// node render_sheets.js [name ...]   -> out/<name>.jpg   (NODE_PATH must point at kit/node_modules)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  let bad = false; p.on('pageerror', e => { console.log('[err]', e.message); bad = true; }); p.on('console', m => console.log('[page]', m.text()));
  await p.goto('file://' + path.join(__dirname, 'sheet.html'));
  await p.evaluate(async () => { for (const f of ['900 40px Montserrat', '400 40px "Lilita One"', '600 40px Fredoka', '700 40px Fredoka', '400 40px "Luckiest Guy"']) await document.fonts.load(f); });
  const names = process.argv.slice(2).length ? process.argv.slice(2) : await p.evaluate(() => Object.keys(SHEETS));
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  for (const n of names) {
    const d = await p.evaluate(async n => { await drawSheet(n); return document.getElementById('c').toDataURL('image/jpeg', .9); }, n);
    fs.writeFileSync(path.join(__dirname, 'out', n + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', n);
  }
  await b.close(); if (bad) process.exit(1);
})();
