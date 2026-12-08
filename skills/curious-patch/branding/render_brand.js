const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  let bad = false;
  p.on('pageerror', e => { console.log('[err]', e.message); bad = true; });
  p.on('console', m => console.log('[page]', m.text()));
  await p.goto('file://' + path.join(__dirname, 'brand.html'));
  await p.evaluate(async () => {
    for (const f of ['900 40px Montserrat', '400 40px "Lilita One"', '600 40px Fredoka', '700 40px Fredoka']) {
      await document.fonts.load(f);
    }
  });

  const outDir = path.join(__dirname, 'out');
  fs.mkdirSync(outDir, { recursive: true });

  const logos = await p.evaluate(() => Object.keys(LOGOS));
  for (const k of logos) {
    const d = await p.evaluate(k => { drawAsset('logo', k); return document.getElementById('c').toDataURL('image/png'); }, k);
    fs.writeFileSync(path.join(outDir, k + '.png'), Buffer.from(d.split(',')[1], 'base64'));
    console.log('wrote', k + '.png');
  }

  const banners = await p.evaluate(() => Object.keys(BANNERS));
  for (const k of banners) {
    const d = await p.evaluate(k => { drawAsset('banner', k); return document.getElementById('c').toDataURL('image/png'); }, k);
    fs.writeFileSync(path.join(outDir, k + '.png'), Buffer.from(d.split(',')[1], 'base64'));
    console.log('wrote', k + '.png');
  }

  const sheetData = await p.evaluate(() => { drawPreviewSheet(); return document.getElementById('c').toDataURL('image/jpeg', .92); });
  fs.writeFileSync(path.join(outDir, 'branding_preview_sheet.jpg'), Buffer.from(sheetData.split(',')[1], 'base64'));
  console.log('wrote branding_preview_sheet.jpg');

  const finalSheetData = await p.evaluate(() => { drawFinalSheet(); return document.getElementById('c').toDataURL('image/jpeg', .94); });
  fs.writeFileSync(path.join(outDir, 'final_branding_sheet.jpg'), Buffer.from(finalSheetData.split(',')[1], 'base64'));
  console.log('wrote final_branding_sheet.jpg');

  const finalGreenSheetData = await p.evaluate(() => { drawFinalGreenSheet(); return document.getElementById('c').toDataURL('image/jpeg', .94); });
  fs.writeFileSync(path.join(outDir, 'final_branding_sheet_v2_green.jpg'), Buffer.from(finalGreenSheetData.split(',')[1], 'base64'));
  console.log('wrote final_branding_sheet_v2_green.jpg');

  const emoSheetData = await p.evaluate(() => { drawLogoEmotionsSheet(); return document.getElementById('c').toDataURL('image/jpeg', .94); });
  fs.writeFileSync(path.join(outDir, 'logo_emotions_sheet.jpg'), Buffer.from(emoSheetData.split(',')[1], 'base64'));
  console.log('wrote logo_emotions_sheet.jpg');

  const p36 = await p.evaluate(() => { drawLogo36px(); return document.getElementById('c').toDataURL('image/png'); });
  fs.writeFileSync(path.join(outDir, 'logo_preview_36px.png'), Buffer.from(p36.split(',')[1], 'base64'));
  console.log('wrote logo_preview_36px.png');

  const bgVarSheetData = await p.evaluate(() => { drawLogoBgVariantsSheet(); return document.getElementById('c').toDataURL('image/jpeg', .94); });
  fs.writeFileSync(path.join(outDir, 'logo_bg_variants_sheet.jpg'), Buffer.from(bgVarSheetData.split(',')[1], 'base64'));
  console.log('wrote logo_bg_variants_sheet.jpg');

  const bgVar2SheetData = await p.evaluate(() => { drawLogoBgVariantsBatch2Sheet(); return document.getElementById('c').toDataURL('image/jpeg', .94); });
  fs.writeFileSync(path.join(outDir, 'logo_bg_variants_batch2_sheet.jpg'), Buffer.from(bgVar2SheetData.split(',')[1], 'base64'));
  console.log('wrote logo_bg_variants_batch2_sheet.jpg');

  const v5SheetData = await p.evaluate(() => { drawBannerV5VerifySheet(); return document.getElementById('c').toDataURL('image/jpeg', .94); });
  fs.writeFileSync(path.join(outDir, 'banner_v5_verify_sheet.jpg'), Buffer.from(v5SheetData.split(',')[1], 'base64'));
  console.log('wrote banner_v5_verify_sheet.jpg');

  await b.close();
  if (bad) process.exit(1);
})();
