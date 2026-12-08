// ======================================================================
//  CURIOUS PATCH — BRANDING KIT GENERATOR (Logos + Multi-Ratio Banners)
//  - Logos: 800x800 (circular safe zone inside r=340)
//  - Banners: 2560x1440 (TV full), 2560x423 (Desktop), 1546x423 (Mobile safe zone: x=507..2053, y=508..931)
//  - Color psychology: Cocomelon-inspired joyful, high-contrast kid/family palette
//    with Berry Red (#E11D48) reserved as the SUBSCRIBE eye-magnet.
//  - Glossy alive eyes (no star eyes), zero "DAILY WHAT IFS" text.
// ======================================================================
const cv = document.getElementById('c'), C = cv.getContext('2d');
const LOGOS = {}, BANNERS = {};

// Helper: joyful rainbow/cocomelon stitched sky backdrop for 2560x1440 banners
function joySky(ctx, w, h, cTop = '#38BDF8', cMid = '#93E4FF', cBot = '#E0F7FF') {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, cTop); g.addColorStop(.55, cMid); g.addColorStop(1, cBot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

// Helper: soft radiant sunburst rays centered behind the safe area
function softRays(ctx, cx, cy, r, n = 18, col = 'rgba(255,255,255,.16)') {
  ctx.save(); ctx.translate(cx, cy);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a, a + TAU / n / 2); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
  }
  ctx.restore();
}

// Helper: chunky 3D "CURIOUS PATCH" wordmark (Lilita One, warm gold + crisp white, navy-ink outline)
function brandWordmark(ctx, cx, cy, scale = 1, o = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  if (o.stacked) {
    // Two-line stacked lockup for tight spaces
    text(ctx, 'CURIOUS', 0, -40, 108, '#FFFFFF', INK, 22, TITLE, 400);
    text(ctx, 'CURIOUS', 0, -45, 108, '#FFFFFF', INK, 0, TITLE, 400);
    text(ctx, 'PATCH', 0, 58, 122, PAL.gold, INK, 24, TITLE, 400);
    text(ctx, 'PATCH', 0, 53, 122, PAL.gold, INK, 0, TITLE, 400);
  } else {
    // Single-line wide lockup
    ctx.font = `400 106px "${TITLE}"`;
    const w1 = ctx.measureText('CURIOUS ').width;
    const w2 = ctx.measureText('PATCH').width;
    const tot = w1 + w2;
    const x0 = -tot / 2;
    // Drop shadow
    text(ctx, 'CURIOUS', x0 + w1 / 2 + 4, 8, 106, 'rgba(20,18,36,.35)', 'rgba(20,18,36,.35)', 22, TITLE, 400);
    text(ctx, 'PATCH', x0 + w1 + w2 / 2 + 4, 8, 106, 'rgba(20,18,36,.35)', 'rgba(20,18,36,.35)', 22, TITLE, 400);
    // Main letters
    text(ctx, 'CURIOUS', x0 + w1 / 2, 0, 106, '#FFFFFF', INK, 22, TITLE, 400);
    text(ctx, 'PATCH', x0 + w1 + w2 / 2, 0, 106, PAL.gold, INK, 22, TITLE, 400);
  }
  ctx.restore();
}

// Helper: chunky Cocomelon-pop SUBSCRIBE pill (Berry Red magnet + stitched gold border + bell)
function bannerSubscribePill(ctx, cx, cy, scale = 1, label = 'SUBSCRIBE') {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  const w = 440, h = 100;
  // Soft glow behind CTA
  glow(ctx, 0, 0, 220, 'rgba(255,255,255,.45)');
  // Drop shadow
  rrect(ctx, -w / 2, -h / 2 + 12, w, h, h / 2); ctx.fillStyle = 'rgba(20,18,36,.35)'; ctx.fill();
  // 3D lip
  rrect(ctx, -w / 2, -h / 2 + 10, w, h, h / 2); fillStroke(ctx, '#9F1239', 6);
  // Main pill
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); fillStroke(ctx, '#E11D48', 6);
  // Inner gold stitch
  stitch(ctx, () => rrect(ctx, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, h / 2 - 8), 'rgba(250,204,21,.85)', 3.5, [12, 9]);
  // Gloss highlight
  rrect(ctx, -w / 2 + 30, -h / 2 + 12, w - 60, 18, 9); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill();
  // Play/Bell icon + text
  circle(ctx, -w / 2 + 56, 0, 28); fillStroke(ctx, PAL.gold, 4);
  path(ctx, [[-w / 2 + 48, -12], [-w / 2 + 70, 0], [-w / 2 + 48, 12]]); ctx.fillStyle = INK; ctx.fill();
  text(ctx, label, 24, 3, 44, '#FFFFFF', INK, 10, TITLE, 400);
  ctx.restore();
}

// Helper: decorative floating patchwork blocks & sparkles for TV/Desktop bleed
function bannerDecor(ctx, w, h) {
  // Bottom green grass / stitched hill band across full 2560 width (sits below y=880 so it frames the safe zone)
  ctx.fillStyle = '#4ADE80';
  ctx.beginPath(); ctx.moveTo(0, h);
  ctx.lineTo(0, 890);
  ctx.quadraticCurveTo(640, 840, 1280, 885);
  ctx.quadraticCurveTo(1920, 930, 2560, 875);
  ctx.lineTo(2560, h); ctx.closePath();
  fillStroke(ctx, '#22C55E', 6);
  // Stitched grass seam
  stitch(ctx, () => {
    ctx.beginPath(); ctx.moveTo(0, 905);
    ctx.quadraticCurveTo(640, 855, 1280, 900);
    ctx.quadraticCurveTo(1920, 945, 2560, 890);
  }, 'rgba(255,255,255,.55)', 5, [22, 16]);
  // Patchwork quilt blocks in upper/lower TV bleed areas (outside desktop 423px band)
  const blocks = [
    [160, 220, 110, PAL.gold, -.15], [2380, 240, 120, PAL.coral, .18],
    [420, 180, 85, PAL.mint, .2], [2120, 190, 90, PAL.grape, -.2],
    [220, 1180, 115, PAL.cobalt, .12], [2340, 1180, 115, PAL.gold, -.15],
  ];
  for (const [bx, by, bs, bcol, brot] of blocks) {
    patchMark(ctx, bx, by, bs, bcol, brot, { starCol: '#FFF8EC', lw: 5 });
  }
}

// ======================================================================
//  LOGOS (800x800, circular safe zone center r=340)
// ======================================================================

// LOGO V1: Pip Hero Badge (Cobalt + Sunny Gold gradient, Pip smiling with glossy eyes, gold star patch badge)
LOGOS['logo_v1_pip'] = {
  w: 800, h: 800, draw(ctx) {
    // Radiant warm sky-to-cobalt background
    const g = ctx.createRadialGradient(400, 360, 60, 400, 400, 440);
    g.addColorStop(0, '#FFF3B0'); g.addColorStop(.52, '#38BDF8'); g.addColorStop(1, '#2563EB');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 800, 800);
    softRays(ctx, 400, 400, 520, 16, 'rgba(255,255,255,.18)');
    // Stitched inner ring (fits inside YouTube circle crop)
    stitch(ctx, () => circle(ctx, 400, 400, 355), PAL.gold, 8, [24, 16]);
    // Pip big cheerful bust (glossy eyes, NO star eyes)
    drawAvatar(ctx, {
      x: 400, y: 1020, s: 930, look: CAST.pip, pose: 'wave',
      face: { eyes: 'normal', mouth: 'grin', blush: true, look: [0, 0] }, t: 1, shadow: false
    });
    // Signature gold star patch tucked cleanly at bottom-right of circle safe zone
    patchMark(ctx, 575, 595, 118, PAL.gold, .16, { starCol: PAL.cobalt, lw: 6 });
  }
};

// LOGO V2: Siblings Duo (Pip + Mina + Button on sunny mint-to-sky backdrop)
LOGOS['logo_v2_siblings'] = {
  w: 800, h: 800, draw(ctx) {
    const g = ctx.createRadialGradient(400, 380, 50, 400, 400, 440);
    g.addColorStop(0, '#FEF08A'); g.addColorStop(.55, '#34D399'); g.addColorStop(1, '#0EA5E9');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 800, 800);
    softRays(ctx, 400, 420, 520, 16, 'rgba(255,255,255,.2)');
    stitch(ctx, () => circle(ctx, 400, 400, 355), '#FFFFFF', 8, [22, 14]);
    // Pip left, Mina right
    drawAvatar(ctx, {
      x: 295, y: 845, s: 730, look: CAST.pip, pose: 'cheer',
      face: { eyes: 'normal', mouth: 'laugh', blush: true }, t: 1, shadow: false
    });
    drawAvatar(ctx, {
      x: 515, y: 845, s: 720, look: CAST.mina, pose: 'wave',
      face: { eyes: 'happy', mouth: 'grin', blush: true }, t: 1, shadow: false
    });
    // Button peeking bottom center
    drawDog(ctx, { x: 405, y: 715, s: 230, pose: 'sit', face: { eyes: 'happy', mouth: 'pant', ears: 'up' }, t: 1, shadow: false });
  }
};

// LOGO V3: Iconic Patch Emblem + Pip Peeking (Ultra-clean at tiny 48px mobile icon size!)
LOGOS['logo_v3_emblem'] = {
  w: 800, h: 800, draw(ctx) {
    const g = ctx.createLinearGradient(0, 0, 800, 800);
    g.addColorStop(0, '#2563EB'); g.addColorStop(.5, '#1D4ED8'); g.addColorStop(1, '#7C3AED');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 800, 800);
    softRays(ctx, 400, 400, 520, 14, 'rgba(250,204,21,.12)');
    // Big vibrant gold patch card in center
    ctx.save(); ctx.translate(400, 415); ctx.rotate(-.06);
    rrect(ctx, -260, -240, 520, 480, 90); fillStroke(ctx, PAL.gold, 14);
    stitch(ctx, () => rrect(ctx, -230, -210, 460, 420, 70), INK, 8, [26, 18]);
    ctx.restore();
    // Pip smiling inside the patch
    drawAvatar(ctx, {
      x: 400, y: 935, s: 850, look: CAST.pip, pose: 'idle',
      face: { eyes: 'sparkle', mouth: 'grin', blush: true }, t: 1, shadow: false
    });
    // Small berry-red heart/star accent badge
    star5(ctx, 590, 230, 52, .2, '#FFFFFF', 6);
  }
};

// ======================================================================
//  BANNERS (2560x1440; Mobile Safe Zone: x=507..2053, y=508..931)
// ======================================================================

// BANNER V1: THE FULL PATCH FAMILY + SUBSCRIBE (Cocomelon-warm ensemble in the center!)
BANNERS['banner_v1_family'] = {
  w: 2560, h: 1440, draw(ctx) {
    joySky(ctx, 2560, 1440, '#0EA5E9', '#7DD3FC', '#FEF9C3');
    softRays(ctx, 1280, 720, 1450, 20, 'rgba(255,255,255,.2)');
    cloud(ctx, 350, 340, 120); cloud(ctx, 2200, 320, 110);
    cloud(ctx, 760, 570, 55, .8); cloud(ctx, 1820, 560, 55, .8);
    bannerDecor(ctx, 2560, 1440);

    // Desktop left/right flanking family members (Leo + Nana on left, Mom + Dad on right) — visible on Desktop/TV
    drawAvatar(ctx, { x: 165, y: 918, s: 350, look: CAST.nana, pose: 'wave', face: { eyes: 'happy', mouth: 'smile', blush: true }, t: 1 });
    drawAvatar(ctx, { x: 355, y: 918, s: 365, look: CAST.leo, pose: 'cheer', face: { eyes: 'normal', mouth: 'grin' }, t: 1 });
    drawAvatar(ctx, { x: 2210, y: 918, s: 365, look: CAST.mom, pose: 'hips', face: { eyes: 'normal', mouth: 'smile', blush: true }, t: 1 });
    drawAvatar(ctx, {
      x: 2405, y: 918, s: 375, look: CAST.dad, pose: 'wave', face: { eyes: 'happy', mouth: 'laugh' }, t: 1,
      hold: (c, u) => mugProp(c, -u * .3, -u * .02, u * .12)
    });

    // MOBILE SAFE ZONE (x=507..2053, y=508..931): Pip, Mina, Button on the left-center + CURIOUS PATCH + SUBSCRIBE on right-center!
    // Soft warm glow behind hero group
    glow(ctx, 840, 740, 340, 'rgba(255,255,255,.55)');
    drawAvatar(ctx, {
      x: 740, y: 915, s: 375, look: CAST.pip, pose: 'cheer',
      face: { eyes: 'normal', mouth: 'grin', blush: true }, t: 1
    });
    drawAvatar(ctx, {
      x: 955, y: 915, s: 365, look: CAST.mina, pose: 'wave',
      face: { eyes: 'happy', mouth: 'laugh', blush: true }, t: 1
    });
    drawDog(ctx, { x: 1110, y: 915, s: 175, pose: 'beg', face: { eyes: 'happy', mouth: 'pant', ears: 'up' }, t: 1 });

    // Wordmark + Berry-Red SUBSCRIBE button cleanly inside x=1220..2010, y=540..895
    brandWordmark(ctx, 1615, 640, .86);
    bannerSubscribePill(ctx, 1615, 805, .94, 'SUBSCRIBE');
  }
};

// BANNER V2: CENTERED FAMILY ENSEMBLE + BRAND & SUBSCRIBE OVERLAY (Characters in the middle, UI flanking!)
BANNERS['banner_v2_center_family'] = {
  w: 2560, h: 1440, draw(ctx) {
    joySky(ctx, 2560, 1440, '#2563EB', '#60A5FA', '#DCFCE7');
    softRays(ctx, 1280, 720, 1450, 24, 'rgba(250,204,21,.16)');
    cloud(ctx, 320, 300, 110); cloud(ctx, 2240, 300, 110);
    bannerDecor(ctx, 2560, 1440);

    // Desktop outer wings: Patch Park buildings
    building(ctx, 60, 890, 260, 380, PAL.coral, ['PATCH SHOP', PAL.berry]);
    building(ctx, 2240, 890, 260, 380, PAL.grape, ['QUILT OBBY', PAL.cobalt]);

    // MOBILE SAFE ZONE (x=507..2053, y=508..931):
    // Left of center: CURIOUS PATCH stacked + SUBSCRIBE
    brandWordmark(ctx, 810, 650, .78, { stacked: true });
    bannerSubscribePill(ctx, 810, 830, .78, 'SUBSCRIBE');

    // Center-right of safe zone: The Core Family huddled together!
    glow(ctx, 1540, 750, 420, 'rgba(255,255,255,.5)');
    drawAvatar(ctx, { x: 1210, y: 912, s: 345, look: CAST.mom, pose: 'hips', face: { eyes: 'normal', mouth: 'smile', blush: true }, t: 1 });
    drawAvatar(ctx, { x: 1405, y: 912, s: 355, look: CAST.dad, pose: 'wave', face: { eyes: 'happy', mouth: 'grin' }, t: 1 });
    drawAvatar(ctx, { x: 1610, y: 915, s: 365, look: CAST.pip, pose: 'cheer', face: { eyes: 'normal', mouth: 'laugh', blush: true }, t: 1 });
    drawAvatar(ctx, { x: 1805, y: 915, s: 355, look: CAST.mina, pose: 'cheer', face: { eyes: 'happy', mouth: 'grin', blush: true }, t: 1 });
    drawDog(ctx, { x: 1960, y: 915, s: 165, pose: 'sit', face: { eyes: 'happy', mouth: 'pant', ears: 'up' }, t: 1 });
  }
};

// BANNER V3: SOLO PIP + PATCH PARK WORLD + SUBSCRIBE (Clean, ultra-legible, bold contrast!)
BANNERS['banner_v3_solo_pip'] = {
  w: 2560, h: 1440, draw(ctx) {
    joySky(ctx, 2560, 1440, '#1D4ED8', '#38BDF8', '#FEF3C7');
    softRays(ctx, 900, 720, 1500, 18, 'rgba(255,255,255,.18)');
    cloud(ctx, 420, 260, 100); cloud(ctx, 2120, 280, 105);
    bannerDecor(ctx, 2560, 1440);

    // Desktop left/right world props (cube trees + Patch Shop + h0llow tiny Easter egg far right!)
    cubeTree(ctx, 220, 895, .75, '#3DB46A');
    cubeTree(ctx, 390, 905, .55, '#4CC977');
    building(ctx, 2160, 895, 250, 350, PAL.mint, ['BUG LAB', PAL.forest]);
    drawAvatar(ctx, { x: 2450, y: 905, s: 250, look: CAST.hollow, pose: 'idle', t: 1 });

    // MOBILE SAFE ZONE: Big expressive Pip on left, huge CURIOUS PATCH + SUBSCRIBE on right
    glow(ctx, 810, 740, 320, 'rgba(250,204,21,.45)');
    patchMark(ctx, 620, 610, 92, PAL.gold, -.2, { lw: 5 });
    drawAvatar(ctx, {
      x: 830, y: 918, s: 385, look: CAST.pip, pose: 'point',
      face: { eyes: 'sparkle', mouth: 'grin', blush: true }, t: 1
    });

    brandWordmark(ctx, 1530, 635, .96);
    bannerSubscribePill(ctx, 1530, 805, .98, 'SUBSCRIBE');
  }
};

// BANNER V4: COCOMELON PATCHWORK MULTI-COLOR (Playful multi-color pastel/vibrant quilt blocks + Pip, Mina, Leo & Button!)
BANNERS['banner_v4_patchwork'] = {
  w: 2560, h: 1440, draw(ctx) {
    // Vibrant multi-color stitched patchwork background
    const cols = ['#38BDF8', '#FACC15', '#34D399', '#FB7185', '#A78BFA', '#FB923C'];
    const bw = 2560 / 6, bh = 1440 / 3;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        ctx.fillStyle = cols[(c + r * 2) % cols.length];
        ctx.fillRect(c * bw, r * bh, bw + 2, bh + 2);
        ctx.fillStyle = 'rgba(255,255,255,.16)';
        ctx.fillRect(c * bw + 18, r * bh + 18, bw - 36, bh - 36);
      }
    }
    // Stitched seams across the patchwork
    for (let c = 1; c < 6; c++) stitch(ctx, () => { ctx.beginPath(); ctx.moveTo(c * bw, 0); ctx.lineTo(c * bw, 1440); }, 'rgba(255,255,255,.7)', 5, [20, 14]);
    for (let r = 1; r < 3; r++) stitch(ctx, () => { ctx.beginPath(); ctx.moveTo(0, r * bh); ctx.lineTo(2560, r * bh); }, 'rgba(255,255,255,.7)', 5, [20, 14]);

    // Center cream stitched hero card inside safe zone so text & faces pop with 100% clarity!
    cpPanel(ctx, 535, 522, 1490, 396, { light: true, r: 44, lw: 8, stitchCol: PAL.cobalt });

    // Left: Pip, Mina, Button
    drawAvatar(ctx, { x: 730, y: 902, s: 345, look: CAST.pip, pose: 'wave', face: { eyes: 'normal', mouth: 'grin', blush: true }, t: 1, shadow: false });
    drawAvatar(ctx, { x: 925, y: 902, s: 340, look: CAST.mina, pose: 'cheer', face: { eyes: 'happy', mouth: 'laugh', blush: true }, t: 1, shadow: false });
    drawDog(ctx, { x: 1080, y: 902, s: 160, pose: 'sit', face: { eyes: 'happy', mouth: 'pant', ears: 'up' }, t: 1, shadow: false });

    // Right: CURIOUS PATCH + SUBSCRIBE
    // Dark navy title pill backing for CURIOUS PATCH on cream card
    rrect(ctx, 1185, 558, 790, 140, 32); fillStroke(ctx, PAL.navy, 6);
    brandWordmark(ctx, 1580, 628, .78);
    bannerSubscribePill(ctx, 1580, 800, .92, 'SUBSCRIBE');
  }
};

// ======================================================================
//  PREVIEW SHEET (shows all 3 Logos in circle crop + all 4 Banners in TV, Desktop, Mobile crops!)
// ======================================================================
function drawPreviewSheet() {
  const W = 3200, H = 3100;
  cv.width = W; cv.height = H;
  C.setTransform(1, 0, 0, 1, 0, 0);
  C.fillStyle = '#F4EFE6'; C.fillRect(0, 0, W, H);

  // Header
  rrect(C, 30, 26, W - 60, 150, 30); fillStroke(C, PAL.navy, 0);
  stitch(C, () => rrect(C, 44, 40, W - 88, 122, 22), PAL.gold, 4, [18, 12]);
  patchMark(C, 120, 101, 84, PAL.gold, -.15);
  text(C, 'CURIOUS PATCH · BRANDING REFRESH', 190, 86, 58, '#fff', INK, 0, TITLE, 400, 'left');
  text(C, '3 Logo Options (800x800 circle-safe) + 4 Multi-Ratio Banners (2560x1440 TV / 2560x423 Desktop / 1546x423 Mobile)', 192, 138, 24, '#C7CBEA', INK, 0, UIF, 500, 'left');

  // Offscreen buffer for rendering logos & banners
  const off = document.createElement('canvas');
  const oc = off.getContext('2d');

  // ---- ROW 1: 3 LOGOS ----
  text(C, 'CHANNEL LOGOS (800x800 PNG · shown in YouTube circle crop + 96px mobile size)', 60, 230, 30, INK, INK, 0, TITLE, 400, 'left');
  const logoKeys = [
    ['logo_v1_pip', 'LOGO V1 · Pip Hero + Star Patch', 'Bright cobalt/gold radial, glossy eyes, signature patch'],
    ['logo_v2_siblings', 'LOGO V2 · Pip + Mina + Button', 'Mint-sky family trio, warm sibling energy'],
    ['logo_v3_emblem', 'LOGO V3 · Patch Emblem + Pip', 'High-contrast gold patch frame, pops at tiny sizes']
  ];
  logoKeys.forEach(([k, title, sub], i) => {
    off.width = 800; off.height = 800;
    oc.setTransform(1, 0, 0, 1, 0, 0);
    LOGOS[k].draw(oc);
    const cx = 360 + i * 980, cy = 470, r = 190;
    // Large circle preview
    C.save(); circle(C, cx, cy, r); C.clip(); C.drawImage(off, cx - r, cy - r, r * 2, r * 2); C.restore();
    circle(C, cx, cy, r); fillStroke(C, null, 6, INK);
    // Tiny mobile 96px preview next to it
    C.save(); circle(C, cx + 270, cy + 80, 48); C.clip(); C.drawImage(off, cx + 222, cy + 32, 96, 96); C.restore();
    circle(C, cx + 270, cy + 80, 48); fillStroke(C, null, 3, INK);
    text(C, 'mobile', cx + 270, cy + 148, 18, '#6B6478', INK, 0, UIF, 600);
    text(C, title, cx, cy + 230, 26, INK, INK, 0, UIF, 700);
    text(C, sub, cx, cy + 264, 20, '#6B6478', INK, 0, UIF, 500);
  });

  // ---- ROWS 2-5: 4 BANNERS (Full TV 2560x1440 + Safe-Zone Guide + Desktop + Mobile Crop!) ----
  const banKeys = [
    ['banner_v1_family', 'BANNER V1 · Full Patch Family + Subscribe', 'Pip, Mina & Button in safe zone; Nana, Leo, Mom, Dad on Desktop/TV'],
    ['banner_v2_center_family', 'BANNER V2 · Centered Family + Left Subscribe', 'Brand + Subscribe left, core family huddled right inside safe zone'],
    ['banner_v3_solo_pip', 'BANNER V3 · Solo Pip + Patch World + Subscribe', 'Cleanest mobile read: giant Pip + bold CURIOUS PATCH + SUBSCRIBE'],
    ['banner_v4_patchwork', 'BANNER V4 · Cocomelon Patchwork Multi-Color', 'Vibrant multi-color quilt tiles + crisp cream center card']
  ];
  banKeys.forEach(([k, title, sub], i) => {
    off.width = 2560; off.height = 1440;
    oc.setTransform(1, 0, 0, 1, 0, 0);
    BANNERS[k].draw(oc);
    const y = 820 + i * 560;
    text(C, title + '  —  ' + sub, 60, y - 24, 28, INK, INK, 0, TITLE, 400, 'left');

    // 1. TV Full (scaled 0.34 -> 870x490) with Safe-Zone dashed overlay
    const scTV = .34, x1 = 60;
    C.save(); rrect(C, x1, y, 2560 * scTV, 1440 * scTV, 16); C.clip();
    C.drawImage(off, x1, y, 2560 * scTV, 1440 * scTV);
    // Desktop band outline
    C.strokeStyle = 'rgba(255,255,255,.75)'; C.lineWidth = 2; C.strokeRect(x1, y + 508 * scTV, 2560 * scTV, 423 * scTV);
    // Mobile safe zone outline
    C.strokeStyle = PAL.gold; C.lineWidth = 3; C.strokeRect(x1 + 507 * scTV, y + 508 * scTV, 1546 * scTV, 423 * scTV);
    C.restore();
    rrect(C, x1, y, 2560 * scTV, 1440 * scTV, 16); fillStroke(C, null, 4, INK);
    text(C, 'TV FULL (2560x1440) · yellow box = mobile safe zone', x1 + 435, y + 514, 19, '#3A3550', INK, 0, UIF, 600);

    // 2. Desktop Crop (2560x423 scaled 0.48 -> 1229x203)
    const scD = .48, x2 = 980;
    C.save(); rrect(C, x2, y, 2560 * scD, 423 * scD, 14); C.clip();
    C.drawImage(off, 0, 508, 2560, 423, x2, y, 2560 * scD, 423 * scD);
    C.restore();
    rrect(C, x2, y, 2560 * scD, 423 * scD, 14); fillStroke(C, null, 4, INK);
    text(C, 'DESKTOP CROP (2560x423)', x2 + 614, y + 224, 19, '#3A3550', INK, 0, UIF, 600);

    // 3. Mobile Safe-Zone Crop (1546x423 scaled 0.56 -> 866x237)
    const scM = .56, x3 = 980, y3 = y + 252;
    C.save(); rrect(C, x3, y3, 1546 * scM, 423 * scM, 14); C.clip();
    C.drawImage(off, 507, 508, 1546, 423, x3, y3, 1546 * scM, 423 * scM);
    C.restore();
    rrect(C, x3, y3, 1546 * scM, 423 * scM, 14); fillStroke(C, null, 4, INK);
    text(C, 'MOBILE SAFE ZONE CROP (1546x423) — 100% readable on phones', x3 + 433, y3 + 260, 19, '#3A3550', INK, 0, UIF, 600);
  });
}

window.LOGOS = LOGOS;
window.BANNERS = BANNERS;

// ======================================================================
//  FINAL POLISH: logo_final (1000x1000) & banner_final (2560x1440)
//  Cocomelon-level color pop, opposite-color halo, layered sunlit lawn
// ======================================================================

// Shared foreground for logo_final & logo_final_green (patch + Pip + sparkles)
function drawLogoFinalForeground(ctx) {
  // 2. Giant Sunshine Gold stitched patch (#FFF066 -> #FFB800) with 18px white sticker border
  ctx.save(); ctx.translate(500, 515); ctx.rotate(-.04);
  rrect(ctx, -335, -315 + 20, 670, 630, 128); ctx.fillStyle = 'rgba(20,40,10,.30)'; ctx.fill();
  rrect(ctx, -353, -333, 706, 666, 146); fillStroke(ctx, '#FFFFFF', 0);
  const pg = ctx.createLinearGradient(0, -315, 0, 315);
  pg.addColorStop(0, '#FFF066'); pg.addColorStop(1, '#FFB800');
  rrect(ctx, -335, -315, 670, 630, 128); fillStroke(ctx, pg, 14);
  ctx.save(); rrect(ctx, -335, -315, 670, 630, 128); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.36)'; rrect(ctx, -305, -300, 610, 118, 60); ctx.fill();
  ctx.restore();
  stitch(ctx, () => rrect(ctx, -300, -280, 600, 560, 100), INK, 9, [28, 18]);
  ctx.restore();

  // 3. +15% tighter chest-up Pip bust (no inner circle clip, zero grey pants, hands tucked inside r=450)
  drawAvatar(ctx, {
    x: 500, y: 1425, s: 1160, look: CAST.pip,
    pose: { aL: 2.68, aR: 2.68, lL: 0, lR: 0 },
    face: { eyes: 'sparkle', mouth: 'laugh', blush: true },
    t: 1, shadow: false
  });

  // 4. 4 crisp white 4-point sparkles cleanly around Pip's head/patch edges
  sparkle(ctx, 210, 175, 42, '#FFFFFF');
  sparkle(ctx, 790, 175, 44, '#FFFFFF');
  sparkle(ctx, 115, 385, 30, '#FFF8EC');
  sparkle(ctx, 885, 380, 32, '#FFF8EC');
}

// LOGO FINAL: 1000x1000, Circle-Safe, Cocomelon Primary Triad (Sunset Orange-Coral + Sunshine Gold + Cobalt Pip)
LOGOS['logo_final'] = {
  w: 1000, h: 1000, draw(ctx) {
    const bg = ctx.createRadialGradient(500, 500, 40, 500, 500, 620);
    bg.addColorStop(0, '#FF9E2C'); bg.addColorStop(.55, '#FF7A00'); bg.addColorStop(1, '#FF3D5A');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1000, 1000);

    ctx.save(); ctx.translate(500, 500);
    const nRays = 16;
    for (let i = 0; i < nRays; i++) {
      const a = (i / nRays) * TAU;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 760, a, a + TAU / nRays / 2); ctx.closePath();
      ctx.fillStyle = i % 2 ? 'rgba(255,77,90,.48)' : 'rgba(255,209,102,.22)';
      ctx.fill();
    }
    ctx.restore();

    glow(ctx, 500, 510, 470, 'rgba(255,209,102,.78)');
    drawLogoFinalForeground(ctx);
  }
};

// LOGO FINAL GREEN: 1000x1000, Patch-Park Green sunburst (#2EE66B & #16B84D) + sunlit #A7F3D0 glow
LOGOS['logo_final_green'] = {
  w: 1000, h: 1000, draw(ctx) {
    const bg = ctx.createRadialGradient(500, 500, 40, 500, 500, 620);
    bg.addColorStop(0, '#4ADE80'); bg.addColorStop(.55, '#2EE66B'); bg.addColorStop(1, '#16B84D');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1000, 1000);

    ctx.save(); ctx.translate(500, 500);
    const nRays = 16;
    for (let i = 0; i < nRays; i++) {
      const a = (i / nRays) * TAU;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 760, a, a + TAU / nRays / 2); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#16B84D' : '#2EE66B';
      ctx.globalAlpha = .72;
      ctx.fill();
    }
    ctx.restore();

    // Soft sunlit #A7F3D0 radial glow right behind the white border
    glow(ctx, 500, 510, 480, 'rgba(167,243,208,.85)');
    drawLogoFinalForeground(ctx);
  }
};

// Helper for clean sunburst background variants
function drawLogoSunburstVariant(ctx, cLight, cDark, glowRgba) {
  const bg = ctx.createRadialGradient(500, 500, 40, 500, 500, 620);
  bg.addColorStop(0, cLight); bg.addColorStop(.55, cLight); bg.addColorStop(1, cDark);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1000, 1000);

  ctx.save(); ctx.translate(500, 500);
  const nRays = 16;
  for (let i = 0; i < nRays; i++) {
    const a = (i / nRays) * TAU;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 760, a, a + TAU / nRays / 2); ctx.closePath();
    ctx.fillStyle = i % 2 ? cDark : cLight;
    ctx.globalAlpha = .72;
    ctx.fill();
  }
  ctx.restore();

  glow(ctx, 500, 510, 480, glowRgba);
  drawLogoFinalForeground(ctx);
}

LOGOS['logo_purple']    = { w: 1000, h: 1000, draw(ctx) { drawLogoSunburstVariant(ctx, '#9333EA', '#6D28D9', 'rgba(216,180,254,.85)'); } };
LOGOS['logo_berry']     = { w: 1000, h: 1000, draw(ctx) { drawLogoSunburstVariant(ctx, '#FF3B6B', '#E11D48', 'rgba(253,164,175,.85)'); } };
LOGOS['logo_navy']      = { w: 1000, h: 1000, draw(ctx) { drawLogoSunburstVariant(ctx, '#312E81', '#1E1B4B', 'rgba(99,102,241,.85)'); } };
LOGOS['logo_turquoise'] = { w: 1000, h: 1000, draw(ctx) { drawLogoSunburstVariant(ctx, '#06B6D4', '#0891B2', 'rgba(165,243,252,.85)'); } };
LOGOS['logo_skycyan']   = { w: 1000, h: 1000, draw(ctx) { drawLogoSunburstVariant(ctx, '#38BDF8', '#0284C7', 'rgba(186,230,253,.85)'); } };
LOGOS['logo_bubblegum'] = { w: 1000, h: 1000, draw(ctx) { drawLogoSunburstVariant(ctx, '#F472B6', '#EC4899', 'rgba(251,207,232,.85)'); } };
LOGOS['logo_mintteal']  = { w: 1000, h: 1000, draw(ctx) { drawLogoSunburstVariant(ctx, '#2DD4BF', '#0D9488', 'rgba(153,246,228,.85)'); } };
LOGOS['logo_mango']     = { w: 1000, h: 1000, draw(ctx) { drawLogoSunburstVariant(ctx, '#FBBF24', '#F59E0B', 'rgba(254,240,138,.85)'); } };

// Helper: shared logo_final backdrop (Electric Cyan sunburst + glossy Sunshine Gold stitched patch + sparkles)
function drawLogoFinalBase(ctx, face, pose = 'idle', o = {}) {
  const g = ctx.createRadialGradient(500, 480, 60, 500, 500, 560);
  g.addColorStop(0, '#4EEBFF'); g.addColorStop(.55, '#00D4FF'); g.addColorStop(1, '#008CFF');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1000, 1000);
  softRays(ctx, 500, 500, 680, 16, 'rgba(255,255,255,.22)');

  glow(ctx, 500, 505, 450, 'rgba(255,255,255,.6)');
  ctx.save(); ctx.translate(500, 505); ctx.rotate(-.05);
  rrect(ctx, -345, -325 + 18, 690, 650, 128); ctx.fillStyle = 'rgba(20,18,36,.32)'; ctx.fill();
  rrect(ctx, -358, -338, 716, 676, 140); fillStroke(ctx, '#FFFFFF', 0);
  const pg = ctx.createLinearGradient(0, -325, 0, 325);
  pg.addColorStop(0, '#FFF066'); pg.addColorStop(1, '#FFB800');
  rrect(ctx, -340, -320, 680, 640, 124); fillStroke(ctx, pg, 14);
  ctx.save(); rrect(ctx, -340, -320, 680, 640, 124); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.34)'; rrect(ctx, -310, -305, 620, 120, 60); ctx.fill();
  ctx.restore();
  stitch(ctx, () => rrect(ctx, -306, -286, 612, 572, 98), INK, 9, [28, 18]);
  ctx.restore();

  ctx.save();
  circle(ctx, 500, 500, 445); ctx.clip();
  drawAvatar(ctx, { x: 500, y: 1215, s: 1090, look: CAST.pip, pose, face, tilt: o.tilt || 0, t: 1, shadow: false });
  ctx.restore();

  sparkle(ctx, 215, 285, 44, '#FFFFFF');
  sparkle(ctx, 785, 265, 50, '#FFFFFF');
  sparkle(ctx, 810, 420, 30, '#FFF3B0');
}

LOGOS['logo_emo_1_shocked'] = {
  w: 1000, h: 1000, draw(ctx) {
    drawLogoFinalBase(ctx, { eyes: 'wide', mouth: 'scream', brows: 'up', sweat: true }, 'panic');
  }
};
LOGOS['logo_emo_2_hyped'] = {
  w: 1000, h: 1000, draw(ctx) {
    drawLogoFinalBase(ctx, { eyes: 'sparkle', mouth: 'laugh', blush: true }, 'cheer');
  }
};
LOGOS['logo_emo_3_mischief'] = {
  w: 1000, h: 1000, draw(ctx) {
    drawLogoFinalBase(ctx, { eyes: 'normal', mouth: 'smug', brows: 'one', look: [.35, 0] }, 'think');
  }
};
LOGOS['logo_emo_4_curious'] = {
  w: 1000, h: 1000, draw(ctx) {
    drawLogoFinalBase(ctx, { eyes: 'wide', mouth: 'o', brows: 'one', look: [-.3, -.15] }, 'point', { tilt: .07 });
  }
};
LOGOS['logo_emo_5_starry_cheer'] = {
  w: 1000, h: 1000, draw(ctx) {
    drawLogoFinalBase(ctx, { eyes: 'star', mouth: 'laugh', blush: true }, 'armsUp');
  }
};

function drawBannerFinalBackdrop(ctx) {
  joySky(ctx, 2560, 1440, '#0088FF', '#00C2FF', '#A5F3FC');
  softRays(ctx, 1320, 720, 1600, 22, 'rgba(255,255,255,.16)');

  glow(ctx, 1620, 740, 560, 'rgba(255,243,161,.85)');
  glow(ctx, 840, 720, 440, 'rgba(255,243,161,.45)');

  cloud(ctx, 300, 280, 115); cloud(ctx, 2260, 270, 110);
  cloud(ctx, 1180, 240, 85, .85);

  const lg = ctx.createLinearGradient(0, 880, 0, 1440);
  lg.addColorStop(0, '#34EB71'); lg.addColorStop(1, '#14B84A');
  ctx.beginPath(); ctx.moveTo(0, 1440); ctx.lineTo(0, 895);
  ctx.quadraticCurveTo(640, 855, 1280, 890);
  ctx.quadraticCurveTo(1920, 925, 2560, 880);
  ctx.lineTo(2560, 1440); ctx.closePath();
  ctx.save(); ctx.clip();
  ctx.fillStyle = lg; ctx.fillRect(0, 840, 2560, 620);
  ctx.fillStyle = 'rgba(255,255,255,.13)';
  for (let i = -4; i < 18; i++) {
    path(ctx, [[i * 180, 840], [i * 180 + 90, 840], [i * 180 - 150, 1440], [i * 180 - 240, 1440]]);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(20,140,60,.16)';
  for (let j = 0; j < 5; j++) {
    const yy = 940 + j * 95, sz = 18 + j * 5;
    for (let i = 0; i < 22; i++) { ellipse(ctx, i * 130 + (j % 2) * 65, yy, sz, sz * .42); ctx.fill(); }
  }
  for (const [fx, fy, fc] of [[180, 1020, '#FFE135'], [420, 1160, '#FF3B5C'], [720, 1040, '#FFFFFF'], [1340, 1090, '#FFE135'], [1880, 1030, '#FF3B5C'], [2160, 1140, '#FFFFFF'], [2410, 1010, '#FFE135']]) {
    circle(ctx, fx, fy, 12); fillStroke(ctx, fc, 3);
    circle(ctx, fx, fy, 4); ctx.fillStyle = '#FFB800'; ctx.fill();
  }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(0, 895); ctx.quadraticCurveTo(640, 855, 1280, 890); ctx.quadraticCurveTo(1920, 925, 2560, 880);
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  stitch(ctx, () => {
    ctx.beginPath(); ctx.moveTo(0, 912); ctx.quadraticCurveTo(640, 872, 1280, 907); ctx.quadraticCurveTo(1920, 942, 2560, 897);
  }, 'rgba(255,255,255,.65)', 5, [22, 16]);

  const floatPatches = [
    [140, 220, 95, PAL.gold, -.18], [410, 175, 80, '#FF3B5C', .22],
    [2140, 185, 85, PAL.mint, -.15], [2410, 230, 100, PAL.coral, .18],
    [280, 1210, 110, PAL.mint, .14], [920, 1240, 95, PAL.gold, -.16],
    [1640, 1230, 95, '#FF3B5C', .15], [2290, 1190, 110, PAL.coral, -.18],
  ];
  for (const [px, py, ps, pcol, prot] of floatPatches) {
    patchMark(ctx, px, py, ps, pcol, prot, { starCol: '#FFF8EC', lw: 5 });
  }
  for (const [sx, sy, sr] of [[600, 560, 22], [1110, 560, 26], [1980, 560, 24], [1480, 535, 20], [390, 620, 24], [2130, 610, 24]]) {
    sparkle(ctx, sx, sy, sr, '#FFFFFF');
  }
}

function drawBannerFinalCenterGroup(ctx) {
  ctx.save(); ctx.translate(825, 618);
  text(ctx, 'CURIOUS', 6, -34, 108, 'rgba(20,18,36,.38)', 'rgba(20,18,36,.38)', 22, TITLE, 400);
  text(ctx, 'CURIOUS', 0, -40, 108, '#FFFFFF', INK, 22, TITLE, 400);
  const gPatch = ctx.createLinearGradient(0, 10, 0, 105);
  gPatch.addColorStop(0, '#FFE135'); gPatch.addColorStop(1, '#FFA800');
  text(ctx, 'PATCH', 6, 62, 126, 'rgba(20,18,36,.38)', 'rgba(20,18,36,.38)', 24, TITLE, 400);
  text(ctx, 'PATCH', 0, 56, 126, gPatch, INK, 24, TITLE, 400);
  ctx.restore();

  text(ctx, 'NEW ROBLOX STORIES EVERY WEEK!', 825, 748, 25, '#FFFFFF', INK, 6, UIF, 700);

  ctx.save(); ctx.translate(825, 845); ctx.scale(.86, .86);
  const sw = 440, sh = 96;
  glow(ctx, 0, 0, 210, 'rgba(255,255,255,.45)');
  rrect(ctx, -sw / 2, -sh / 2 + 12, sw, sh, sh / 2); ctx.fillStyle = 'rgba(20,18,36,.35)'; ctx.fill();
  rrect(ctx, -sw / 2, -sh / 2 + 10, sw, sh, sh / 2); fillStroke(ctx, '#B91C3C', 6);
  rrect(ctx, -sw / 2, -sh / 2, sw, sh, sh / 2); fillStroke(ctx, '#FF3B5C', 6);
  stitch(ctx, () => rrect(ctx, -sw / 2 + 10, -sh / 2 + 10, sw - 20, sh - 20, sh / 2 - 8), 'rgba(255,225,53,.9)', 3.5, [12, 9]);
  rrect(ctx, -sw / 2 + 30, -sh / 2 + 12, sw - 60, 18, 9); ctx.fillStyle = 'rgba(255,255,255,.32)'; ctx.fill();
  circle(ctx, -sw / 2 + 56, 0, 28); fillStroke(ctx, '#FFE135', 4);
  path(ctx, [[-sw / 2 + 48, -12], [-sw / 2 + 70, 0], [-sw / 2 + 48, 12]]); ctx.fillStyle = INK; ctx.fill();
  text(ctx, 'SUBSCRIBE', 24, 3, 46, '#FFFFFF', INK, 10, TITLE, 400);
  ctx.restore();

  drawAvatar(ctx, { x: 1235, y: 908, s: 345, look: CAST.mom, pose: 'hips', face: { eyes: 'normal', mouth: 'smile', blush: true }, t: 1 });
  drawAvatar(ctx, { x: 1425, y: 908, s: 355, look: CAST.dad, pose: 'wave', face: { eyes: 'happy', mouth: 'grin' }, t: 1 });
  drawAvatar(ctx, { x: 1625, y: 912, s: 370, look: CAST.pip, pose: 'cheer', face: { eyes: 'normal', mouth: 'laugh', blush: true }, t: 1 });
  drawAvatar(ctx, { x: 1815, y: 912, s: 355, look: CAST.mina, pose: 'cheer', face: { eyes: 'happy', mouth: 'grin', blush: true }, t: 1 });
  drawDog(ctx, { x: 1965, y: 912, s: 165, pose: 'sit', face: { eyes: 'happy', mouth: 'pant', ears: 'up' }, t: 1 });
}

// BANNER FINAL: 2560x1440, Mobile Safe Zone 1546x423 (x:507..2053, y:508..931)
BANNERS['banner_final'] = {
  w: 2560, h: 1440, draw(ctx) {
    drawBannerFinalBackdrop(ctx);
    building(ctx, 50, 895, 270, 390, PAL.coral, ['PATCH SHOP', PAL.berry]);
    drawAvatar(ctx, { x: 2480, y: 890, s: 255, look: CAST.hollow, pose: 'idle', t: 1, shadow: false });
    building(ctx, 2200, 890, 270, 390, PAL.grape, ['QUILT OBBY', PAL.cobalt]);
    drawBannerFinalCenterGroup(ctx);
  }
};

// BANNER FINAL V5: Surgical crop fix (0.90 scale +28px down center, PATCH SHOP +150px right, QUILT OBBY + h0llow -160px left)
BANNERS['banner_final_v5'] = {
  w: 2560, h: 1440, draw(ctx) {
    drawBannerFinalBackdrop(ctx);

    // Left wing: PATCH SHOP moved +215px right (x=265) and scaled 0.90 so full sign sits cleanly inside 2100px desktop crop
    ctx.save(); ctx.translate(265, 895); ctx.scale(.9, .9);
    building(ctx, 0, 0, 270, 390, PAL.coral, ['PATCH SHOP', PAL.berry]);
    ctx.restore();

    // Right wing: QUILT OBBY + peeking h0llow moved to x=2020 and scaled 0.90 so both QUILT OBBY & h0llow's glowing eyes are 100% inside 2100px desktop crop
    ctx.save(); ctx.translate(2020, 890); ctx.scale(.9, .9);
    drawAvatar(ctx, { x: 255, y: 0, s: 255, look: CAST.hollow, pose: 'idle', t: 1, shadow: false });
    building(ctx, 0, 0, 270, 390, PAL.grape, ['QUILT OBBY', PAL.cobalt]);
    ctx.restore();

    // Center safe-zone group: scaled 0.90 around (1280, 720) and shifted +28px down for clean sky margin above CURIOUS & Pip's cowlick
    ctx.save();
    ctx.translate(1280, 720 + 28);
    ctx.scale(.90, .90);
    ctx.translate(-1280, -720);
    drawBannerFinalCenterGroup(ctx);
    ctx.restore();
  }
};

function drawFinalSheetWithLogo(logoKey = 'logo_final', headTitle = 'CURIOUS PATCH · FINAL BRANDING KIT', headSub = 'logo_final.png (1000x1000) + banner_final.png (2560x1440) — Cocomelon color pop & safe-zone verified') {
  const W = 2800, H = 1750;
  cv.width = W; cv.height = H;
  C.setTransform(1, 0, 0, 1, 0, 0);
  C.fillStyle = '#F4EFE6'; C.fillRect(0, 0, W, H);

  rrect(C, 30, 26, W - 60, 140, 30); fillStroke(C, PAL.navy, 0);
  stitch(C, () => rrect(C, 44, 40, W - 88, 112, 22), PAL.gold, 4, [18, 12]);
  patchMark(C, 115, 96, 80, PAL.gold, -.15);
  text(C, headTitle, 185, 82, 54, '#fff', INK, 0, TITLE, 400, 'left');
  text(C, headSub, 187, 130, 24, '#C7CBEA', INK, 0, UIF, 500, 'left');

  const off = document.createElement('canvas');
  const oc = off.getContext('2d');

  off.width = 1000; off.height = 1000;
  oc.setTransform(1, 0, 0, 1, 0, 0);
  LOGOS[logoKey].draw(oc);
  text(C, 'FINAL LOGO (1000x1000 PNG)', 340, 220, 30, INK, INK, 0, TITLE, 400);
  C.save(); circle(C, 340, 490, 230); C.clip(); C.drawImage(off, 110, 260, 460, 460); C.restore();
  circle(C, 340, 490, 230); fillStroke(C, null, 7, INK);
  rrect(C, 630, 340, 160, 170, 20); fillStroke(C, '#FFFFFF', 3, '#D1D5DB');
  C.save(); circle(C, 710, 415, 48); C.clip(); C.drawImage(off, 662, 367, 96, 96); C.restore();
  circle(C, 710, 415, 48); fillStroke(C, null, 2, INK);
  text(C, '10% Light', 710, 485, 18, INK, INK, 0, UIF, 600);

  rrect(C, 630, 530, 160, 170, 20); fillStroke(C, '#0F0F0F', 3, '#374151');
  C.save(); circle(C, 710, 605, 48); C.clip(); C.drawImage(off, 662, 557, 96, 96); C.restore();
  circle(C, 710, 605, 48); fillStroke(C, null, 2, '#FFFFFF');
  text(C, '10% Dark', 710, 675, 18, '#FFFFFF', INK, 0, UIF, 600);

  off.width = 2560; off.height = 1440;
  oc.setTransform(1, 0, 0, 1, 0, 0);
  BANNERS['banner_final'].draw(oc);

  text(C, 'FINAL BANNER — TV FULL (2560x1440) · yellow = mobile safe zone', 900, 220, 30, INK, INK, 0, TITLE, 400, 'left');
  const scTV = .42, bx = 900, by = 255;
  C.save(); rrect(C, bx, by, 2560 * scTV, 1440 * scTV, 18); C.clip();
  C.drawImage(off, bx, by, 2560 * scTV, 1440 * scTV);
  C.strokeStyle = 'rgba(255,255,255,.8)'; C.lineWidth = 2; C.strokeRect(bx, by + 508 * scTV, 2560 * scTV, 423 * scTV);
  C.strokeStyle = PAL.gold; C.lineWidth = 3; C.strokeRect(bx + 507 * scTV, by + 508 * scTV, 1546 * scTV, 423 * scTV);
  C.restore();
  rrect(C, bx, by, 2560 * scTV, 1440 * scTV, 18); fillStroke(C, null, 5, INK);

  text(C, 'DESKTOP CROP (2560x423)', 60, 945, 28, INK, INK, 0, TITLE, 400, 'left');
  const scD = .58;
  C.save(); rrect(C, 60, 980, 2560 * scD, 423 * scD, 16); C.clip();
  C.drawImage(off, 0, 508, 2560, 423, 60, 980, 2560 * scD, 423 * scD);
  C.restore();
  rrect(C, 60, 980, 2560 * scD, 423 * scD, 16); fillStroke(C, null, 5, INK);

  text(C, 'MOBILE SAFE ZONE CROP (1546x423)', 1620, 945, 28, INK, INK, 0, TITLE, 400, 'left');
  const scM = .72;
  C.save(); rrect(C, 1620, 980, 1546 * scM, 423 * scM, 16); C.clip();
  C.drawImage(off, 507, 508, 1546, 423, 1620, 980, 1546 * scM, 423 * scM);
  C.restore();
  rrect(C, 1620, 980, 1546 * scM, 423 * scM, 16); fillStroke(C, null, 5, INK);
}

window.drawAsset = (kind, name) => {
  const A = kind === 'logo' ? LOGOS[name] : BANNERS[name];
  cv.width = A.w; cv.height = A.h;
  C.setTransform(1, 0, 0, 1, 0, 0);
  A.draw(C);
};
window.drawPreviewSheet = drawPreviewSheet;
window.drawFinalSheet = () => drawFinalSheetWithLogo('logo_final', 'CURIOUS PATCH · FINAL BRANDING KIT', 'logo_final.png (1000x1000) + banner_final.png (2560x1440) — Cocomelon color pop & safe-zone verified');
window.drawFinalGreenSheet = () => drawFinalSheetWithLogo('logo_final_green', 'CURIOUS PATCH · FINAL BRANDING KIT (V2 GREEN)', 'logo_final_green.png (1000x1000) + banner_final.png (2560x1440) — Patch-Park Green sunburst + 10% Light/Dark check');
window.drawLogo36px = () => {
  const off = document.createElement('canvas'); off.width = 1000; off.height = 1000;
  LOGOS['logo_final'].draw(off.getContext('2d'));
  cv.width = 36; cv.height = 36;
  C.setTransform(1, 0, 0, 1, 0, 0);
  C.clearRect(0, 0, 36, 36);
  C.save(); circle(C, 18, 18, 18); C.clip();
  C.drawImage(off, 0, 0, 36, 36);
  C.restore();
};

function drawLogoEmotionsSheet() {
  const W = 2800, H = 980;
  cv.width = W; cv.height = H;
  C.setTransform(1, 0, 0, 1, 0, 0);
  C.fillStyle = '#F4EFE6'; C.fillRect(0, 0, W, H);

  rrect(C, 30, 26, W - 60, 140, 30); fillStroke(C, PAL.navy, 0);
  stitch(C, () => rrect(C, 44, 40, W - 88, 112, 22), PAL.gold, 4, [18, 12]);
  patchMark(C, 115, 96, 80, PAL.gold, -.15);
  text(C, 'CURIOUS PATCH · VIRAL LOGO EMOTIONS (1000x1000 PNG)', 185, 82, 50, '#fff', INK, 0, TITLE, 400, 'left');
  text(C, 'Same iconic cyan + sunshine gold patch identity, 5 distinct high-CTR Pip expressions + 10% Light/Dark checks', 187, 130, 23, '#C7CBEA', INK, 0, UIF, 500, 'left');

  const off = document.createElement('canvas'); off.width = 1000; off.height = 1000;
  const oc = off.getContext('2d');
  const items = [
    ['logo_emo_1_shocked', '1 · VIRAL SHOCK', 'Wide eyes + scream + hands up'],
    ['logo_emo_2_hyped', '2 · GLOSSY JOY', 'Sparkle eyes + laugh (no stars)'],
    ['logo_emo_3_mischief', '3 · SLY SMIRK', 'Raised brow + knowing smirk'],
    ['logo_emo_4_curious', '4 · CURIOUS?!', 'Head tilt + wide O-face'],
    ['logo_emo_5_starry_cheer', '5 · STARRY HYPE', 'Star eyes + arms up cheer'],
  ];
  items.forEach(([k, title, sub], i) => {
    oc.setTransform(1, 0, 0, 1, 0, 0);
    LOGOS[k].draw(oc);
    const cx = 290 + i * 555, cy = 430, r = 200;
    C.save(); circle(C, cx, cy, r); C.clip(); C.drawImage(off, cx - r, cy - r, r * 2, r * 2); C.restore();
    circle(C, cx, cy, r); fillStroke(C, null, 6, INK);
    text(C, title, cx, cy + 245, 26, INK, INK, 0, TITLE, 400);
    text(C, sub, cx, cy + 280, 19, '#6B6478', INK, 0, UIF, 600);

    // 10% Light & Dark checks below
    for (const [dx, bg, brd, tc, lb] of [[-65, '#FFFFFF', '#D1D5DB', INK, 'Light'], [65, '#0F0F0F', '#374151', '#FFFFFF', 'Dark']]) {
      rrect(C, cx + dx - 52, cy + 315, 104, 125, 16); fillStroke(C, bg, 3, brd);
      C.save(); circle(C, cx + dx, cy + 365, 36); C.clip(); C.drawImage(off, cx + dx - 36, cy + 329, 72, 72); C.restore();
      circle(C, cx + dx, cy + 365, 36); fillStroke(C, null, 2, tc === '#FFFFFF' ? '#FFFFFF' : INK);
      text(C, lb, cx + dx, cy + 418, 16, tc, INK, 0, UIF, 600);
    }
  });
}
window.drawLogoEmotionsSheet = drawLogoEmotionsSheet;

function drawLogoBgVariantsSheet() {
  const W = 2400, H = 1650;
  cv.width = W; cv.height = H;
  C.setTransform(1, 0, 0, 1, 0, 0);
  C.fillStyle = '#F4EFE6'; C.fillRect(0, 0, W, H);

  rrect(C, 30, 26, W - 60, 130, 30); fillStroke(C, PAL.navy, 0);
  stitch(C, () => rrect(C, 44, 40, W - 88, 102, 22), PAL.gold, 4, [18, 12]);
  patchMark(C, 110, 91, 76, PAL.gold, -.15);
  text(C, 'CURIOUS PATCH · LOGO BACKGROUND VARIANTS', 175, 78, 48, '#fff', INK, 0, TITLE, 400, 'left');
  text(C, 'banner_final.png paired with Purple, Berry, and Navy sunburst logos + 10% Light/Dark checks', 177, 122, 22, '#C7CBEA', INK, 0, UIF, 500, 'left');

  const off = document.createElement('canvas');
  const oc = off.getContext('2d');

  // Top: banner_final Desktop Crop (2560x423 -> 2280x377)
  off.width = 2560; off.height = 1440;
  oc.setTransform(1, 0, 0, 1, 0, 0);
  BANNERS['banner_final'].draw(oc);
  const bw = 2280, bh = Math.round(423 * (2280 / 2560));
  C.save(); rrect(C, 60, 185, bw, bh, 20); C.clip();
  C.drawImage(off, 0, 508, 2560, 423, 60, 185, bw, bh);
  C.restore();
  rrect(C, 60, 185, bw, bh, 20); fillStroke(C, null, 5, INK);

  // Bottom: 3 Logo Variants directly below banner_final
  off.width = 1000; off.height = 1000;
  const variants = [
    ['logo_purple', '1 · PURPLE SUNBURST', '#9333EA / #6D28D9 · #D8B4FE glow'],
    ['logo_berry',  '2 · BERRY SUNBURST',  '#FF3B6B / #E11D48 · #FDA4AF glow'],
    ['logo_navy',   '3 · NAVY SUNBURST',   '#312E81 / #1E1B4B · #6366F1 glow'],
  ];
  variants.forEach(([k, title, sub], i) => {
    oc.setTransform(1, 0, 0, 1, 0, 0);
    LOGOS[k].draw(oc);
    const cx = 420 + i * 780, cy = 910, r = 240;
    C.save(); circle(C, cx, cy, r); C.clip(); C.drawImage(off, cx - r, cy - r, r * 2, r * 2); C.restore();
    circle(C, cx, cy, r); fillStroke(C, null, 7, INK);
    text(C, title, cx, cy + 285, 30, INK, INK, 0, TITLE, 400);
    text(C, sub, cx, cy + 322, 20, '#6B6478', INK, 0, UIF, 600);

    for (const [dx, bg, brd, tc, lb] of [[-80, '#FFFFFF', '#D1D5DB', INK, '10% Light'], [80, '#0F0F0F', '#374151', '#FFFFFF', '10% Dark']]) {
      rrect(C, cx + dx - 65, cy + 360, 130, 150, 18); fillStroke(C, bg, 3, brd);
      C.save(); circle(C, cx + dx, cy + 418, 44); C.clip(); C.drawImage(off, cx + dx - 44, cy + 374, 88, 88); C.restore();
      circle(C, cx + dx, cy + 418, 44); fillStroke(C, null, 2, tc === '#FFFFFF' ? '#FFFFFF' : INK);
      text(C, lb, cx + dx, cy + 482, 17, tc, INK, 0, UIF, 600);
    }
  });
}
window.drawLogoBgVariantsSheet = drawLogoBgVariantsSheet;

function drawLogoBgVariantsBatch2Sheet() {
  const W = 2800, H = 1650;
  cv.width = W; cv.height = H;
  C.setTransform(1, 0, 0, 1, 0, 0);
  C.fillStyle = '#F4EFE6'; C.fillRect(0, 0, W, H);

  rrect(C, 30, 26, W - 60, 130, 30); fillStroke(C, PAL.navy, 0);
  stitch(C, () => rrect(C, 44, 40, W - 88, 102, 22), PAL.gold, 4, [18, 12]);
  patchMark(C, 110, 91, 76, PAL.gold, -.15);
  text(C, 'CURIOUS PATCH · 5 NEW LOGO BACKGROUND VARIANTS', 175, 78, 48, '#fff', INK, 0, TITLE, 400, 'left');
  text(C, 'banner_final.png paired with Turquoise, Sky Cyan, Bubblegum, Mint-Teal, and Mango + 10% Dark Mode previews', 177, 122, 22, '#C7CBEA', INK, 0, UIF, 500, 'left');

  const off = document.createElement('canvas');
  const oc = off.getContext('2d');

  // Top: banner_final Desktop Crop (2560x423 -> 2680x443)
  off.width = 2560; off.height = 1440;
  oc.setTransform(1, 0, 0, 1, 0, 0);
  BANNERS['banner_final'].draw(oc);
  const bw = 2680, bh = Math.round(423 * (2680 / 2560));
  C.save(); rrect(C, 60, 185, bw, bh, 20); C.clip();
  C.drawImage(off, 0, 508, 2560, 423, 60, 185, bw, bh);
  C.restore();
  rrect(C, 60, 185, bw, bh, 20); fillStroke(C, null, 5, INK);

  // Bottom: 5 Logo Variants directly below banner_final
  off.width = 1000; off.height = 1000;
  const variants = [
    ['logo_turquoise', '1 · TURQUOISE', '#06B6D4 / #0891B2'],
    ['logo_skycyan',   '2 · SKY CYAN',  '#38BDF8 / #0284C7'],
    ['logo_bubblegum', '3 · BUBBLEGUM', '#F472B6 / #EC4899'],
    ['logo_mintteal',  '4 · MINT-TEAL', '#2DD4BF / #0D9488'],
    ['logo_mango',     '5 · MANGO',     '#FBBF24 / #F59E0B'],
  ];
  variants.forEach(([k, title, sub], i) => {
    oc.setTransform(1, 0, 0, 1, 0, 0);
    LOGOS[k].draw(oc);
    const cx = 310 + i * 545, cy = 925, r = 210;
    C.save(); circle(C, cx, cy, r); C.clip(); C.drawImage(off, cx - r, cy - r, r * 2, r * 2); C.restore();
    circle(C, cx, cy, r); fillStroke(C, null, 7, INK);
    text(C, title, cx, cy + 255, 28, INK, INK, 0, TITLE, 400);
    text(C, sub, cx, cy + 292, 19, '#6B6478', INK, 0, UIF, 600);

    // 10% Dark Mode circle preview + Light Mode check
    for (const [dx, bg, brd, tc, lb] of [[-70, '#0F0F0F', '#374151', '#FFFFFF', '10% Dark'], [70, '#FFFFFF', '#D1D5DB', INK, '10% Light']]) {
      rrect(C, cx + dx - 58, cy + 330, 116, 138, 16); fillStroke(C, bg, 3, brd);
      C.save(); circle(C, cx + dx, cy + 382, 40); C.clip(); C.drawImage(off, cx + dx - 40, cy + 342, 80, 80); C.restore();
      circle(C, cx + dx, cy + 382, 40); fillStroke(C, null, 2, tc === '#FFFFFF' ? '#FFFFFF' : INK);
      text(C, lb, cx + dx, cy + 442, 16, tc, INK, 0, UIF, 600);
    }
  });
}
window.drawLogoBgVariantsBatch2Sheet = drawLogoBgVariantsBatch2Sheet;

function drawBannerV5VerifySheet() {
  const W = 2400, H = 1350;
  cv.width = W; cv.height = H;
  C.setTransform(1, 0, 0, 1, 0, 0);
  C.fillStyle = '#F4EFE6'; C.fillRect(0, 0, W, H);

  rrect(C, 30, 26, W - 60, 130, 30); fillStroke(C, PAL.navy, 0);
  stitch(C, () => rrect(C, 44, 40, W - 88, 102, 22), PAL.gold, 4, [18, 12]);
  patchMark(C, 110, 91, 76, PAL.gold, -.15);
  text(C, 'CURIOUS PATCH · BANNER V5 CROP VERIFICATION', 175, 78, 48, '#fff', INK, 0, TITLE, 400, 'left');
  text(C, '2560x1440 TV Full + 2100x423 YouTube Desktop View + 1546x423 Mobile Safe Zone', 177, 122, 22, '#C7CBEA', INK, 0, UIF, 500, 'left');

  const off = document.createElement('canvas'); off.width = 2560; off.height = 1440;
  const oc = off.getContext('2d');
  BANNERS['banner_final_v5'].draw(oc);

  // 1. Desktop 2100px YouTube View (x: 230..2330, y: 508..931) — exact view from user's screenshot!
  text(C, 'YOUTUBE DESKTOP VISIBLE CROP (~2100x423) — PATCH SHOP, QUILT OBBY & h0llow all visible, clean top sky margin', 60, 195, 26, INK, INK, 0, TITLE, 400, 'left');
  const scYT = 2280 / 2100, hYT = Math.round(423 * scYT);
  C.save(); rrect(C, 60, 225, 2280, hYT, 18); C.clip();
  C.drawImage(off, 230, 508, 2100, 423, 60, 225, 2280, hYT);
  C.restore();
  rrect(C, 60, 225, 2280, hYT, 18); fillStroke(C, null, 5, INK);

  // 2. Full Desktop 2560x423 (left) & Mobile Safe Zone 1546x423 (right)
  const y2 = 225 + hYT + 60;
  text(C, 'FULL DESKTOP (2560x423)', 60, y2, 24, INK, INK, 0, TITLE, 400, 'left');
  const scD = 1220 / 2560;
  C.save(); rrect(C, 60, y2 + 28, 1220, Math.round(423 * scD), 14); C.clip();
  C.drawImage(off, 0, 508, 2560, 423, 60, y2 + 28, 1220, Math.round(423 * scD));
  C.restore();
  rrect(C, 60, y2 + 28, 1220, Math.round(423 * scD), 14); fillStroke(C, null, 4, INK);

  text(C, 'MOBILE SAFE ZONE (1546x423)', 1340, y2, 24, INK, INK, 0, TITLE, 400, 'left');
  const scM = 1000 / 1546;
  C.save(); rrect(C, 1340, y2 + 28, 1000, Math.round(423 * scM), 14); C.clip();
  C.drawImage(off, 507, 508, 1546, 423, 1340, y2 + 28, 1000, Math.round(423 * scM));
  C.restore();
  rrect(C, 1340, y2 + 28, 1000, Math.round(423 * scM), 14); fillStroke(C, null, 4, INK);

  // 3. TV Full 2560x1440
  const y3 = y2 + 315;
  text(C, 'TV FULL (2560x1440)', 60, y3, 24, INK, INK, 0, TITLE, 400, 'left');
  const scTV = 540 / 2560;
  C.save(); rrect(C, 60, y3 + 28, 540, Math.round(1440 * scTV), 14); C.clip();
  C.drawImage(off, 60, y3 + 28, 540, Math.round(1440 * scTV));
  C.restore();
  rrect(C, 60, y3 + 28, 540, Math.round(1440 * scTV), 14); fillStroke(C, null, 4, INK);
}
window.drawBannerV5VerifySheet = drawBannerV5VerifySheet;
