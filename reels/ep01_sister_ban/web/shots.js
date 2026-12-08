// ======================================================================
//  EP01: "What If Your Little Sister Could BAN You From Roblox?"
//  14-beat edit timed directly to aligned voiceover words via at() + timeline.json.
//  Depth order: set(ctx, cam, t, o) -> applyCam(ctx, cam, 1) -> characters -> setFG -> moodGrade -> SCREEN + UI
// ======================================================================
const PIP = CAST.pip, MINA = CAST.mina, MOM = CAST.mom, DAD = CAST.dad, LEO = CAST.leo, HOLLOW = CAST.hollow;
const CAPTION_STYLE = {
  y: 1250, size: 96,
  colors: { banned: '#FB7185', admin: PAL.gold, everyone: '#FB7185', declined: '#FB7185', subscribes: '#4ADE80', alone: '#C4B5FD', mina: '#34D399', play: '#34D399', outside: '#4ADE80', bedtime: '#FDBA74' },
  upper: ['banned', 'admin', 'everyone', 'declined']
};
const HUD = null;
const CUES = []; const cue = (t, n, g = 1) => CUES.push([t, n, g]);
const SHOTS = [];
const talk = (t, a, b) => t >= a && t <= b ? ampAt(t) : 0;
const bust = (ctx, look, t, o) => {
  const s = (o.s ?? 2000) * .72;
  drawAvatar(ctx, Object.assign({}, o, { look, t, s, x: o.hx ?? 540, y: (o.hy ?? 700) + s * .865, shadow: false }));
};
const cam = (lt, z0, z1, d, ex = {}) => {
  const dr = drift(lt + (ex.seed || 0), ex.drift ?? 5);
  return { x: 540 + dr[0] + (ex.x || 0), y: 960 + dr[1] + (ex.y || 0), z: lerp(z0, z1, ease(clamp(lt / d))), r: ex.r || 0 };
};

// Custom Golden Dragon item icon for the Trade Window
function dragonItem(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  glow(ctx, 0, 0, s * .65, 'rgba(250,204,21,.45)');
  // wings
  for (const sx of [-1, 1]) {
    path(ctx, [[0, -s * .05], [sx * s * .46, -s * .35], [sx * s * .38, s * .08]]);
    fillStroke(ctx, '#F59E0B', 4);
  }
  // body + head
  cel(ctx, -s * .22, -s * .18, s * .44, s * .42, PAL.gold, { r: s * .12, lw: 4 });
  // horns
  for (const sx of [-1, 1]) { path(ctx, [[sx * s * .1, -s * .18], [sx * s * .22, -s * .42], [sx * s * .02, -s * .18]]); fillStroke(ctx, '#FFF8EC', 3); }
  // eyes
  for (const sx of [-1, 1]) { circle(ctx, sx * s * .1, -s * .02, s * .045); ctx.fillStyle = INK; ctx.fill(); }
  ctx.restore();
}
function unbanItem(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  patchMark(ctx, 0, 0, s * .75, PAL.mint, -.08, { starCol: PAL.gold, lw: 4 });
  ctx.restore();
}
function coinStackItem(ctx, x, y, s) { patchCoin(ctx, x, y, s * .38, 0); }

// 1 — HOOK (0.00 -> 3.70): Mina smirks & slams BAN PatchPlays
{ const s0 = 0.00, s1 = at('Not', 1) - 0.14;
  cue(at('Banned', 1), 'click', .9); cue(at('Banned', 1) + .05, 'glitch', .8);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.06, s1 - s0);
    pipRoom(ctx, c, t, { dof: 10, mood: 'evening' }); applyCam(ctx, c, 1);
    bust(ctx, MINA, t, { hy: 600, s: 1950, pose: 'idle', tilt: Math.sin(t * 2) * .025,
      face: { eyes: 'normal', mouth: 'smug', brows: 'one', look: [.25, 0], talk: talk(t, at('Banned', 1) - 0.06, at('Banned', 1) + 0.55) } });
    pipRoomFG(ctx, c, t, { fgBlur: 8 });
    SCREEN(ctx);
    const pAt = at('Banned', 1);
    const k = pop(lt, .05, .22);
    ctx.save(); ctx.translate(540, 1360); ctx.scale(k, k);
    uiBtn(ctx, -260, -58, 520, 116, 'BAN PatchPlays', UI.red, { size: 42, press: t >= pAt && t < pAt + .18 ? 1 : 0 });
    ctx.restore();
    const curK = clamp((t - 0.02) / (pAt - 0.02));
    cursor(ctx, 630 + (1 - easeOut(curK)) * 180, 1370 + (1 - easeOut(curK)) * 80, clamp((t - pAt) / .35));
    if (t >= pAt && t < pAt + .11) pixelGlitch(ctx, 1, Math.round(t * 30));
    return { shake: t >= pAt && t < pAt + .18 ? 12 : 0, capY: 1630 };
  } });
}

// 2 — SETUP (3.70 -> 5.90): Pip glued to screen, waves Mina away
{ const s0 = at('Not', 1) - 0.14, s1 = at('Big', 1) - 0.10;
  cue(s0 + .15, 'pop', .7); cue(at('Not', 1), 'pop', .6);
  SHOTS.push({ start: s0, end: s1, tr: 'whip', draw(ctx, lt, t) {
    const c = cam(lt, 1.12, 1.16, s1 - s0, { y: -60 });
    pipRoom(ctx, c, t, {}); applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 700, y: 1450, s: 620, look: PIP, pose: 'phone',
      face: { eyes: 'tired', mouth: 'flat', brows: 'flat', look: [.75, .2] }, t });
    drawAvatar(ctx, { x: 270, y: 1380, s: 440, look: MINA,
      pose: lt < 0.9 ? 'wave' : 'shy',
      face: lt < 0.9 ? { eyes: 'happy', mouth: 'open' } : { eyes: 'sad', mouth: 'wavy', well: true }, t });
    pipRoomFG(ctx, c, t);
    SCREEN(ctx);
    chatLog(ctx, lt, [
      ['MinaStar', 'wanna play?', '#34D399', .1],
      ['PatchPlays', 'not now', '#60A5FA', .7]
    ], { w: 720, lines: 2, x: 180, y: 150 });
    return { capY: 1620 };
  } });
}

// 3 — THE RULE (5.90 -> 10.20): Glowing Admin button + Patch Notes v1.1
{ const s0 = at('Big', 1) - 0.10, s1 = at('Day', 1) - 0.12;
  cue(s0 + .1, 'glitch', .8); cue(at('Admin', 1), 'sparkle', .8);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.04, 1.12, s1 - s0);
    pipRoom(ctx, c, t, { dof: 9, mood: 'night', bug: 'poster' }); applyCam(ctx, c, 1);
    const star = t >= at('glowing', 1);
    drawAvatar(ctx, { x: 540, y: 2010, s: 900, look: MINA, pose: 'armsUp',
      bob: -Math.abs(Math.sin(t * 7)) * 18,
      face: { eyes: star ? 'star' : 'wide', mouth: 'laugh' }, t });
    sparkles(ctx, 540, 1170, 340, lt, 12, 7, PAL.gold);
    moodGrade(ctx, 'night', .55);
    SCREEN(ctx);
    patchNotes(ctx, lt - .15, [
      ['MinaStar is now ADMIN', 0, 'new'],
      ['Can ban: anyone', .6, 'new']
    ], { version: 'v1.1', x: 120, w: 840, y: 150 });
    if (lt < .11) pixelGlitch(ctx, 1, Math.round(t * 30));
    return { capY: 1680 };
  } });
}

// 4 — DAY 1 (10.20 -> 13.00): Patch Park + stitched DAY 1 card
{ const s0 = at('Day', 1) - 0.12, s1 = at('Account', 1) - 0.12;
  cue(s0, 'whoosh', .7); cue(s0 + .15, 'pop', .7);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.08, 1.02, s1 - s0);
    patchPark(ctx, c, t, {}); applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 540, y: 1500, s: 580, look: PIP, pose: walkPose(t), face: { eyes: 'normal', mouth: 'grin' }, t, tag: true });
    drawAvatar(ctx, { x: 240, y: 1290, s: 330, look: LEO, pose: 'wave', face: { eyes: 'happy', mouth: 'grin' }, t, tag: true });
    patchParkFG(ctx, c, t);
    dayTitle(ctx, 'DAY 1', lt, { y: 480 });
    if (lt < .36) stitchWipe(ctx, .5 + lt / .72);
    return { capY: 1620 };
  } });
}

// 5 — BAN #1 (13.00 -> 15.75): Giant ACCOUNT BANNED modal slams in
{ const s0 = at('Account', 1) - 0.12, s1 = at('check', 1) - 0.25;
  cue(s0 + .08, 'error', .9); cue(s0 + .12, 'crash', .85);
  SHOTS.push({ start: s0, end: s1, tr: 'whip', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.10, s1 - s0);
    patchPark(ctx, c, t, { dof: 8, mood: 'night' }); applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 540, y: 2080, s: 820, look: PIP, pose: 'panic', face: { eyes: 'wide', mouth: 'scream', sweat: true }, t });
    moodGrade(ctx, 'night', .45);
    SCREEN(ctx);
    ctx.save(); ctx.translate(540, 460); ctx.scale(.84, .84); ctx.translate(-540, -460);
    banScreen(ctx, lt, { who: 'PatchPlays', reason: 'Said "not now"', time: 'Ban ends: 9,999 days', y: 460, dim: false });
    ctx.restore();
    return { shake: lt < .35 ? 14 : 0, capY: 1800 };
  } });
}

// 6 — ESCALATE (15.75 -> 19.67): Cream Phone Friends List — Leo, Dad, Mom flip to BANNED
{ const s0 = at('check', 1) - 0.25, s1 = at('offer', 1) - 0.25;
  cue(at('Leo', 1), 'stamp', .7); cue(at('Dad', 1), 'stamp', .7); cue(at('Mom', 1), 'stamp', .85);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.03, s1 - s0);
    pipRoom(ctx, c, t, { dof: 8, bug: 'poster' });
    SCREEN(ctx);
    const bLeo = t >= at('Leo', 1), bDad = t >= at('Dad', 1), bMom = t >= at('Mom', 1);
    phoneFrame(ctx, lt, { app: 'Friends', tab: 'friends', y: 180, tilt: .02 }, (cc, sx, sy, sw) => {
      friendList(cc, lt, sx, sy, sw, [
        { look: LEO, name: 'LeoBlox', online: !bLeo, best: true, status: bLeo ? 'BANNED by MinaStar' : 'In game: Quilt Obby', statusCol: bLeo ? UI.red : UI.greenD },
        { look: DAD, name: 'PixelDad', online: !bDad, status: bDad ? 'BANNED by MinaStar' : 'Online · Patch Park', statusCol: bDad ? UI.red : UI.greenD },
        { look: MOM, name: 'MomBoss', online: !bMom, status: bMom ? 'BANNED by MinaStar' : 'Online · rank #1', statusCol: bMom ? UI.red : UI.greenD }
      ], { stagger: .08 });
    });
    return { capY: 1620 };
  } });
}

// 7 — TRADE (19.67 -> 24.04): Golden Dragon + 50,000 vs Unban -> DECLINED
{ const s0 = at('offer', 1) - 0.25, s1 = at('Everyone', 1) - 0.12;
  const decAt = at('Declined', 1);
  cue(s0 + .3, 'click', .6); cue(decAt, 'error', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'whip', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.04, s1 - s0);
    patchPark(ctx, c, t, { dof: 6 });
    SCREEN(ctx);
    tradeWindow(ctx, lt, {
      with: 'MinaStar', withLook: MINA,
      you: [{ label: 'Golden Dragon', draw: dragonItem }, { label: '50,000 Coins', draw: coinStackItem }],
      them: [{ label: 'Unban', draw: unbanItem }],
      value: -.82, y: 240
    });
    if (t >= decAt) stamp(ctx, 540, 820, 'DECLINED', t - decAt, UI.red);
    return { shake: t >= decAt && t < decAt + .22 ? 10 : 0, capY: 1580 };
  } });
}

// 8 — SUBSCRIBE (24.05 -> 26.70): In-world Subscribe sews glowing gold patch onto Pip
{ const s0 = at('Everyone', 1) - 0.12, s1 = at('Then', 1) - 0.12;
  const subAt = at('subscribes', 1);
  cue(subAt, 'click', .8); cue(subAt + .1, 'sparkle', .85);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.0, 1.06, s1 - s0);
    patchPark(ctx, c, t, { dof: 5 }); applyCam(ctx, c, 1);
    const clicked = t >= subAt;
    drawAvatar(ctx, { x: 540, y: 1980, s: 820, look: PIP, pose: 'cheer',
      face: { eyes: clicked ? 'star' : 'happy', mouth: 'laugh' }, t });
    patchParkFG(ctx, c, t);
    SCREEN(ctx);
    const clickLt = subAt - s0;
    subscribeButton(ctx, 540, 460, lt, clickLt);
    cursor(ctx, 610, 480, clamp((t - subAt) / .35));
    if (clicked) {
      const pk = pop(t, subAt, .25);
      ctx.save(); ctx.translate(615, 1470); ctx.scale(pk, pk);
      patchMark(ctx, 0, 0, 95, PAL.gold, -.15);
      ctx.restore();
      sparkles(ctx, 615, 1470, 130, t - subAt, 10, 4, PAL.gold);
    }
    return { capY: 1780 };
  } });
}

// 9 — VOID SERVER (26.70 -> 30.80): Pip alone in Void Server + silent h0llow cameo + HUD flicker 1 -> 2
{ const s0 = at('Then', 1) - 0.12, s1 = at('Wait', 1) - 0.10;
  const blinkAt = at('alone', 1) - 0.22;
  cue(blinkAt, 'glitch', .45);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.06, 1.00, s1 - s0);
    voidServer(ctx, c, t, {}); applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 450, y: 1450, s: 560, look: PIP, pose: 'sit',
      face: { eyes: 'sad', mouth: 'frown', well: true, look: [-.2, .3] }, t });
    // h0llow cameo: silent observer in the dark grid; blinks once at blinkAt
    const blinking = t >= blinkAt && t < blinkAt + .14;
    ctx.save(); if (blinking) ctx.globalAlpha = .35;
    drawAvatar(ctx, { x: 830, y: 1180, s: 320, look: HOLLOW, pose: 'idle', t, shadow: false });
    ctx.restore();
    SCREEN(ctx);
    const flick = t >= blinkAt - .05 && t <= blinkAt + .55;
    hudChip(ctx, 'PLAYERS', flick ? '2' : '1', { icon: 'heart', col: flick ? '#22D3EE' : '#FB7185' });
    return { capY: 1680 };
  } });
}

// 10 — EMOTIONAL TURN (30.80 -> 34.75): Pip crying, holding Mina's "ME + PIP" drawing
{ const s0 = at('Wait', 1) - 0.10, s1 = at('Wanna', 1) - 0.12;
  cue(at('drawing', 1), 'pop', .5);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.00, 1.08, s1 - s0);
    pipRoom(ctx, c, t, { mood: 'night', dof: 8 }); applyCam(ctx, c, 1);
    bust(ctx, PIP, t, { hy: 540, s: 1850, pose: 'hold',
      face: { eyes: 'sad', mouth: 'openSad', tears: clamp((lt - .6) / 1.4), well: true, look: [0, .6] } });
    moodGrade(ctx, 'night', .85);
    SCREEN(ctx);
    // Cream paper drawing cleanly at chest height (top edge y=1420, well below caption at y=1200)
    const pk = pop(lt, .4, .3);
    if (pk > 0) {
      ctx.save(); ctx.translate(540, 1610); ctx.rotate(-.04); ctx.scale(pk, pk);
      rrect(ctx, -260, -190, 520, 360, 14); fillStroke(ctx, UI.cream, 6);
      text(ctx, 'ME + PIP', 0, -130, 44, PAL.berry, INK, 0, TITLE, 400);
      for (const [dx, col] of [[-95, PAL.mint], [95, PAL.cobalt]]) {
        circle(ctx, dx, -25, 38); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke();
        line(ctx, dx, 13, dx, 108, 6, col);
      }
      heart(ctx, 0, -5, 30, '#FF4F7E', 4);
      ctx.restore();
    }
    return { capY: 1200 };
  } });
}

// 11 — SORRY (34.76 -> 35.59): Mina tight CU, shiny teary eyes, "Wanna play?"
{ const s0 = at('Wanna', 1) - 0.12, s1 = at('drop', 1) - 0.25;
  cue(s0 + .05, 'pop', .6);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.00, 1.06, s1 - s0);
    pipRoom(ctx, c, t, { mood: 'night', dof: 10 }); applyCam(ctx, c, 1);
    bust(ctx, MINA, t, { hy: 740, s: 1950, pose: 'idle',
      face: { eyes: 'sparkle', mouth: 'o', tears: .4, well: true, talk: talk(t, at('Wanna', 1) - 0.08, at('play', 1) + 0.38) } });
    moodGrade(ctx, 'night', .6);
    SCREEN(ctx);
    chatLog(ctx, lt, [['PatchPlays', "i'm sorry mina. wanna play?", '#60A5FA', 0]], { w: 860, lines: 1, x: 110, y: 160 });
    return { capY: 1640 };
  } });
}

// 12 — PAYOFF (35.59 -> 37.96): Backyard evening golden hour hug + Button + Patch Notes v2.0
{ const s0 = at('drop', 1) - 0.25, s1 = at('Oh', 1) - 0.12;
  cue(s0 + .2, 'sparkle', .8);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.24, 1.16, s1 - s0, { y: 40 });
    backyard(ctx, c, t, { mood: 'evening' }); applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 450, y: 1500, s: 580, look: PIP, pose: 'hug', face: { eyes: 'closed', mouth: 'smile', tears: .25 }, t });
    drawAvatar(ctx, { x: 640, y: 1500, s: 500, look: MINA, pose: 'hug', face: { eyes: 'happy', mouth: 'smile', tears: .35 }, t, flip: true });
    drawDog(ctx, { x: 860, y: 1540, s: 260, pose: 'beg', face: { eyes: 'happy', mouth: 'pant' }, t });
    backyardFG(ctx, c, t);
    moodGrade(ctx, 'evening', .85);
    SCREEN(ctx);
    patchNotes(ctx, lt, [
      ['Ban removed', 0, 'fix'],
      ['Big brother upgraded', .25, 'new']
    ], { version: 'v2.0', known: 1, x: 140, w: 800, y: 120 });
    return { capY: 1700 };
  } });
}

// 13 — TWIST (38.00 -> 40.15): Mom in kitchen, smug eyebrow raised, Push Notification
{ const s0 = at('Oh', 1) - 0.12, s1 = at('Wait', 2) - 0.10;
  cue(s0 + .08, 'ding', .9); cue(at('Bedtime', 1), 'crash', .85);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const c = cam(lt, 1.00, 1.10, s1 - s0);
    kitchen(ctx, c, t, { dof: 6 }); applyCam(ctx, c, 1);
    drawAvatar(ctx, { x: 540, y: 1970, s: 860, look: MOM, pose: 'crossed',
      face: { eyes: 'tired', mouth: 'smug', brows: 'one', look: [.3, 0], talk: t < at('Bedtime', 1) - 0.25 ? talk(t, at('Oh', 1) - 0.05, at('too', 1) + 0.25) : 0 }, t });
    kitchenFG(ctx, c, t);
    SCREEN(ctx);
    notifyToast(ctx, lt, { look: MOM, title: 'MomBoss banned PatchPlays', body: 'Reason: Bedtime. Ends: 7 AM', accent: PAL.coral, y: 120 });
    return { capY: 1740 };
  } });
}

// 14 — LOOP (40.15 -> 41.20): Pip shocked "Wait—" -> snap << REWIND to Mina's 0:00 smirk (no captions/HUDs)
{ const s0 = at('Wait', 2) - 0.10, s1 = at('Wait', 2) + 0.96;
  cue(s0 + .55, 'rewind', .9);
  SHOTS.push({ start: s0, end: s1, tr: 'cut', draw(ctx, lt, t) {
    const rew = lt >= 0.55;
    if (!rew) {
      const c = cam(lt, 1.0, 1.08, 0.55);
      pipRoom(ctx, c, t, { dof: 6, bug: 'poster' }); applyCam(ctx, c, 1);
      bust(ctx, PIP, t, { hy: 680, s: 1900, pose: 'panic',
        face: { eyes: 'wide', mouth: 'scream', sweat: true, talk: talk(t, at('Wait', 2) - 0.04, at('Wait', 2) + 0.44) } });
      return { capY: 1620 };
    }
    const c = cam(0, 1.0, 1.02, .5);
    pipRoom(ctx, c, t, { dof: 10, mood: 'evening' }); applyCam(ctx, c, 1);
    bust(ctx, MINA, 0.5, { hy: 600, s: 1950, pose: 'idle', face: { eyes: 'normal', mouth: 'smug', brows: 'one', look: [.25, 0] } });
    rewindCard(ctx, lt - 0.55, { stamp: 'DAY 1 · 08:15' });
    return { capHide: true, hud: false };
  } });
}
