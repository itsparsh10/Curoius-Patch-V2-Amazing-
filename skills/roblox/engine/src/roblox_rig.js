import * as THREE from 'three';

export const INK = '#1A111E';
const INK_HEX = 0x1a111e;

export const CAST = {
  hero: {
    skin: '#F5ECE4', hair: 'wavy_hero', hair_c: '#8B5A2B',
    top: '#F2543D', top2: '#D63B28', pants: '#F2543D', pants2: '#C93220',
    emblem: 'bolt', garment: 'onesie', shoes: '#E0E0E0', blush: true, headband: false,
  },
  hero_gamer: {
    skin: '#F5ECE4', hair: 'wavy_hero', hair_c: '#8B5A2B',
    top: '#F2543D', top2: '#D63B28', pants: '#F2543D', pants2: '#C93220',
    emblem: 'bolt', garment: 'onesie', shoes: '#E0E0E0', blush: true, headband: true,
  },
  mom: {
    skin: '#C89F7B', hair: 'bun_curlers', hair_c: '#5C3B24',
    top: '#B39DDB', top2: '#9575CD', pants: '#B39DDB', pants2: '#9575CD',
    garment: 'robe', pearls: true, slippers: 'bunny', shoes: '#F48FB1', blush: true,
  },
  dad: {
    skin: '#D4A882', hair: 'short_part', hair_c: '#4A3222',
    top: '#64B5F6', top2: '#42A5F5', pants: '#455A64', pants2: '#37474F',
    garment: 'collar', mustache: true, shoes: '#CFD8DC', blush: false,
  },
  sister: {
    skin: '#F5ECE4', hair: 'pigtails_unicorn', hair_c: '#F48FB1',
    top: '#FFFFFF', top2: '#ECEFF1', pants: '#F48FB1', pants2: '#EC407A',
    garment: 'rainbow_tee', shoes: '#F48FB1', blush: true,
  },
  pip: {
    skin: '#F5ECE4', hair: 'pigtails_unicorn', hair_c: '#F48FB1',
    top: '#FFFFFF', top2: '#ECEFF1', pants: '#F48FB1', pants2: '#EC407A',
    garment: 'rainbow_tee', shoes: '#F48FB1', blush: true,
  },
  baby: {
    skin: '#F5ECE4', hair: 'baby_curl', hair_c: '#8B5A2B',
    top: '#81D4FA', top2: '#4FC3F7', pants: '#81D4FA', pants2: '#4FC3F7',
    garment: 'bib', slippers: 'bunny', shoes: '#F48FB1', pacifier: true, blush: true, scale_mult: 0.58,
  },
  grandma: {
    skin: '#EFE0D0', hair: 'bun_gray', hair_c: '#BDBDBD',
    top: '#80CBC4', top2: '#4DB6AC', pants: '#546E7A', pants2: '#455A64',
    garment: 'cardigan', glasses: true, pearls: true, shoes: '#E0E0E0', blush: true,
  },
  grandpa: {
    skin: '#E6CEB8', hair: 'balding_gray', hair_c: '#BDBDBD',
    top: '#FFCC80', top2: '#FFB74D', pants: '#5D4037', pants2: '#4E342E',
    garment: 'vest', glasses: true, mustache: true, shoes: '#8D6E63',
  },
  friend_afro: {
    skin: '#7B4B2A', hair: 'afro', hair_c: '#1E1824',
    top: '#FF9800', top2: '#F57C00', pants: '#3949AB', pants2: '#283593',
    garment: 'hoodie', shoes: '#FFFFFF',
  },
  friend_spiky: {
    skin: '#F2DFCE', hair: 'spiky', hair_c: '#2D2235',
    top: '#E53935', top2: '#C62828', pants: '#37474F', pants2: '#263238',
    garment: 'hoodie', shoes: '#FFFFFF',
  },
  friend_blonde: {
    skin: '#F5ECE4', hair: 'pigtails', hair_c: '#FFD54F',
    top: '#F06292', top2: '#E91E63', pants: '#42A5F5', pants2: '#1E88E5',
    emblem: 'heart', garment: 'tee', shoes: '#FFFFFF', blush: true,
  },
  friend_buns: {
    skin: '#9C6B43', hair: 'twin_buns', hair_c: '#1E1824',
    top: '#FFEB3B', top2: '#FBC02D', pants: '#7E57C2', pants2: '#5E35B1',
    garment: 'tee', shoes: '#FFFFFF', blush: true,
  },
  friend_cool: {
    skin: '#C69468', hair: 'long_dark', hair_c: '#261C18',
    top: '#29B6F6', top2: '#0288D1', pants: '#263238', pants2: '#1C2428',
    garment: 'jacket_stripe', shoes: '#FFFFFF',
  },
  teacher: {
    skin: '#E8CEB0', hair: 'bun_gray', hair_c: '#4E342E',
    top: '#26A69A', top2: '#00897B', pants: '#37474F', pants2: '#263238',
    garment: 'cardigan', glasses: true, shoes: '#FFFFFF',
  },
  noob: {
    skin: '#FFD54F', hair: 'none', hair_c: '#FFD54F',
    top: '#2196F3', top2: '#1976D2', pants: '#8BC34A', pants2: '#689F38',
    garment: 'onesie', shoes: '#8BC34A',
  },
};

export function cast(name, overrides = {}) {
  return { ...(CAST[name] || CAST.hero), ...overrides, name };
}

export const POSES = {
  idle_casual:         { aL: 10,  aR: 10,  sway: true },
  hold_prop_center:    { aL: -28, aR: -28, hold_center: true },
  hold_chips:          { aL: -28, aR: -28, hold_center: true, chips: true },
  crossed_arms:        { aL: -40, aR: -40, crossed: true },
  facepalm:            { aL: 12,  aR: 145, facepalm: true },
  back_view:           { aL: 8,   aR: 8,   back_view: true },
  asym_point_wave:     { aL: 12,  aR: 132, asym: true },
  hands_on_hips_scold: { aL: 38,  aR: 38,  hands_on_hips: true },
  panic_run:           { aL: 45,  aR: -45, panic_run: true, lean: -16 },
  celebrate_arms_up:   { aL: 148, aR: 148, celebrate: true },
  walk_cycle:          { aL: 28,  aR: -28, walk_cycle: true },
  peek_door:           { aL: 14,  aR: 118, lean: 10 },
  idle:        { aL: 10,  aR: 10,  sway: true },
  hang:        { aL: 10,  aR: 10,  sway: true },
  hold_tablet: { aL: -28, aR: -28, hold_center: true },
  up:          { aL: 148, aR: 148, celebrate: true },
  cheer:       { aL: 148, aR: 148, celebrate: true },
  wave:        { aL: 12,  aR: 132, asym: true },
  point_right: { aL: 12,  aR: 92,  asym: true },
  point_left:  { aL: 92,  aR: 12,  asym: true },
  shrug:       { aL: 52,  aR: 52 },
  panic:       { aL: 118, aR: 118, sway: true },
  smug:        { aL: -40, aR: -40, crossed: true },
  slump:       { aL: 8,   aR: 8,   hy: 10 },
  sit:         { aL: 14,  aR: 14,  legs: false },
};

export function lerpPose(p1, p2, k) {
  const d1 = { ...POSES.idle_casual, ...(typeof p1 === 'string' ? POSES[p1] || {} : p1) };
  const d2 = { ...POSES.idle_casual, ...(typeof p2 === 'string' ? POSES[p2] || {} : p2) };
  const out = { ...(k > 0.5 ? d2 : d1) };
  for (const key of ['aL', 'aR', 'lean', 'hy']) {
    const v1 = d1[key] ?? 0, v2 = d2[key] ?? 0;
    out[key] = v1 + (v2 - v1) * k;
  }
  return out;
}

export const EXPR = {
  happy:        { eyes: 'round',     brow: 'up',      mouth: 'grin',    blush: 1 },
  smile:        { eyes: 'round',     brow: 'neutral', mouth: 'smile',   blush: 1 },
  laugh:        { eyes: 'happy_arc', brow: 'up',      mouth: 'laugh',   blush: 1 },
  smug:         { eyes: 'half',      brow: 'angry',   mouth: 'smirk' },
  shock:        { eyes: 'wide',      brow: 'up',      mouth: 'o',       shock_lines: 1 },
  panic:        { eyes: 'wide',      brow: 'worry',   mouth: 'wavy',    sweat: 1 },
  star:         { eyes: 'star',      brow: 'up',      mouth: 'laugh',   blush: 1 },
  puppy:        { eyes: 'puppy',     brow: 'worry',   mouth: 'smile',   blush: 1 },
  dizzy:        { eyes: 'dizzy',     brow: 'worry',   mouth: 'wavy' },
  creepy_smile: { eyes: 'wide',      brow: 'neutral', mouth: 'smile',   blush: 1 },
  bloodshot:    { eyes: 'bloodshot', brow: 'angry',   mouth: 'gritted', bags: 1, sweat: 1, vein: 1 },
  zombie:       { eyes: 'sleepy',    brow: 'sad',     mouth: 'wavy',    bags: 1 },
  cry:          { eyes: 'puppy',     brow: 'sad',     mouth: 'wavy',    tears: 1 },
  sob:          { eyes: 'bloodshot', brow: 'sad',     mouth: 'gritted', tears: 2, sweat: 1 },
  rage:         { eyes: 'wide',      brow: 'angry',   mouth: 'shout',   vein: 1, steam: 1, red_face: 1 },
  angry:        { eyes: 'round',     brow: 'angry',   mouth: 'frown',   vein: 1 },
  deadpan:      { eyes: 'half',      brow: 'flat',    mouth: 'flat' },
  sleep:        { eyes: 'closed',    brow: 'neutral', mouth: 'sleep',   bubble: 1 },
};

// ---------------- Color helpers ----------------
function hexRgb(h) {
  const s = h.replace('#', '');
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
function rgbHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}
export function lighten(h, k = 0.15) {
  const [r, g, b] = hexRgb(h);
  return rgbHex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k);
}
export function darken(h, k = 0.15) {
  const [r, g, b] = hexRgb(h);
  return rgbHex(r * (1 - k), g * (1 - k), b * (1 - k));
}

// ---------------- Stylized 3D geometry & outline helpers ----------------
const outlineMat = new THREE.MeshBasicMaterial({ color: INK_HEX, side: THREE.BackSide });

export function makeRoundedBoxGeo(w, h, d, r = 0.04, seg = 2) {
  const geo = new THREE.BoxGeometry(w, h, d, seg * 2 + 1, seg * 2 + 1, seg * 2 + 1);
  if (r <= 0) return geo;
  const pos = geo.attributes.position;
  const hw = w * 0.5 - r, hh = h * 0.5 - r, hd = d * 0.5 - r;
  const v = new THREE.Vector3(), cl = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    cl.set(
      Math.max(-hw, Math.min(hw, v.x)),
      Math.max(-hh, Math.min(hh, v.y)),
      Math.max(-hd, Math.min(hd, v.z))
    );
    n.subVectors(v, cl);
    if (n.lengthSq() > 1e-8) {
      n.normalize().multiplyScalar(r);
      v.copy(cl).add(n);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function toonMat(color, { map = null, roughness = 0.65, emissive = 0x000000, emissiveIntensity = 0 } = {}) {
  return new THREE.MeshLambertMaterial({ color, map, emissive, emissiveIntensity });
}

export function outlinedMesh(geo, mat, outlinePad = 0.024, { cast = true, receive = true } = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast; m.receiveShadow = receive;
  g.add(m);
  if (outlinePad > 0) {
    const o = new THREE.Mesh(geo, outlineMat);
    const bb = new THREE.Box3().setFromBufferAttribute(geo.attributes.position);
    const sz = new THREE.Vector3(); bb.getSize(sz);
    o.scale.set(
      (sz.x + outlinePad * 2) / Math.max(0.01, sz.x),
      (sz.y + outlinePad * 2) / Math.max(0.01, sz.y),
      (sz.z + outlinePad * 2) / Math.max(0.01, sz.z)
    );
    g.add(o);
  }
  g.userData.mesh = m;
  return g;
}

// ---------------- 2D-to-3D Texture Painters (Face & Torso) ----------------
function autoEyeSaccade(t, baseLook) {
  if (Math.abs(baseLook[0]) > 0.05 || Math.abs(baseLook[1]) > 0.05) return baseLook;
  const step = Math.floor(t / 1.15);
  const pts = [[0, 0], [0.38, -0.05], [0, 0], [-0.36, -0.05], [0.18, -0.22]];
  const p0 = pts[step % pts.length], p1 = pts[(step + 1) % pts.length];
  const k = Math.min(1.0, ((t % 1.15) / 1.15) / 0.12);
  return [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k];
}

function drawArc(ctx, cx, cy, rx, ry, a0Deg, a1Deg, lw, color) {
  ctx.beginPath();
  for (let i = 0; i <= 18; i++) {
    const a = (a0Deg + (a1Deg - a0Deg) * (i / 18)) * Math.PI / 180;
    const px = cx + rx * Math.cos(a), py = cy + ry * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
}

function drawFaceCanvas(ctx, W, H, sp, E, t, blink, look, talkAmp) {
  const skin = E.red_face ? '#FF6B5A' : sp.skin;
  // Subtle top-to-bottom cartoon shading just like the 2.5D rig
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, lighten(skin, 0.08));
  g.addColorStop(1, darken(skin, 0.08));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const cx0 = W * 0.5, cy0 = H * 0.52;
  const S = W / 240; // map user's ~214x192 coordinate space cleanly into canvas
  const ex = 48 * S, ey = cy0 - 6 * S;
  const kind = E.eyes || 'round';
  const lkRaw = autoEyeSaccade(t, look);
  const lk = [
    Math.max(-1, Math.min(1, lkRaw[0])) * 8.5 * S,
    Math.max(-1, Math.min(1, lkRaw[1])) * 6.5 * S,
  ];

  // Eyebrows
  const bk = E.brow || 'neutral';
  const by = cy0 - 46 * S - talkAmp * 5.0 * S;
  const bmap = {
    neutral: [0, 0, 0], angry: [15, -5, 4], sad: [-14, 5, -2],
    up: [-3, -6, -12], flat: [0, 0, 6], worry: [-12, 6, -6],
  };
  const [inn, out, dy] = bmap[bk] || [0, 0, 0];
  ctx.strokeStyle = INK; ctx.lineWidth = 11 * S; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx0 + sd * ex + sd * 24 * S, by + (dy + out) * S);
    ctx.lineTo(cx0 + sd * ex - sd * 24 * S, by + (dy + inn) * S);
    ctx.stroke();
  }

  // Eyes
  for (const sd of [-1, 1]) {
    const cx = cx0 + sd * ex;
    if (blink > 0.5 && ['round', 'wide', 'half', 'sleepy', 'puppy'].includes(kind)) {
      drawArc(ctx, cx, ey + 4 * S, 22 * S, 10 * S, 10, 170, 7 * S, INK);
      continue;
    }
    if (kind === 'puppy') {
      ctx.fillStyle = '#241638'; ctx.strokeStyle = INK; ctx.lineWidth = 4 * S;
      ctx.beginPath(); ctx.ellipse(cx, ey, 25 * S, 27 * S, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3B2560';
      ctx.beginPath(); ctx.ellipse(cx + lk[0] * 0.4, ey + lk[1] * 0.4, 19 * S, 21 * S, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(cx + 7 * S, ey - 8 * S, 8.5 * S, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx - 7 * S, ey + 8 * S, 4.5 * S, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'dizzy') {
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 4 * S;
      ctx.beginPath(); ctx.arc(cx, ey, 23 * S, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const ang = (t * 420) % 360;
      drawArc(ctx, cx, ey, 15 * S, 15 * S, ang, ang + 250, 5 * S, INK);
      drawArc(ctx, cx, ey, 7.5 * S, 7.5 * S, ang + 90, ang + 330, 4 * S, INK);
    } else if (['round', 'wide', 'half', 'sleepy', 'wink'].includes(kind)) {
      if (kind === 'wink' && sd === -1) {
        drawArc(ctx, cx, ey + 6 * S, 22 * S, 14 * S, 195, 345, 8 * S, INK);
        continue;
      }
      const big = kind === 'wide' ? 1.12 : 1.0;
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 4.2 * S;
      ctx.beginPath(); ctx.ellipse(cx, ey, 22 * big * S, 25 * big * S, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const pr = kind === 'wide' ? 7.5 * S : 12.5 * S;
      const px = cx + lk[0], py = ey + lk[1] + (kind === 'sleepy' ? 4 * S : 0);
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(px, py, pr, pr * 1.06, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(px + pr * 0.34, py - pr * 0.36, Math.max(3, pr * 0.36), 0, Math.PI * 2); ctx.fill();
      if (kind === 'half' || kind === 'sleepy') {
        ctx.fillStyle = skin;
        ctx.fillRect(cx - 27 * S, ey - 28 * S, 54 * S, 28 * S);
        ctx.strokeStyle = INK; ctx.lineWidth = 6.5 * S;
        ctx.beginPath(); ctx.moveTo(cx - 24 * S, ey); ctx.lineTo(cx + 24 * S, ey); ctx.stroke();
      }
    } else if (kind === 'star') {
      ctx.fillStyle = '#FFD600'; ctx.strokeStyle = INK; ctx.lineWidth = 4 * S;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = (i % 2 === 0 ? 25 : 11.5) * S;
        const a = i * Math.PI / 5 - Math.PI / 2;
        const px = cx + r * Math.cos(a), py = ey + r * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (kind === 'bloodshot') {
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 4 * S;
      ctx.beginPath(); ctx.ellipse(cx, ey, 24 * S, 27 * S, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#E53935'; ctx.lineWidth = 2.5 * S;
      for (const va of [-30, 18, 68, 140, 210, 260]) {
        const rad = va * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(cx + 22 * S * Math.cos(rad), ey + 22 * S * Math.sin(rad));
        ctx.lineTo(cx + 12 * S * Math.cos(rad), ey + 12 * S * Math.sin(rad));
        ctx.stroke();
      }
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(cx + lk[0] * 0.5, ey + lk[1] * 0.5, 8 * S, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(cx + lk[0] * 0.5 + 2 * S, ey + lk[1] * 0.5 - 3 * S, 2.5 * S, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'happy_arc') {
      drawArc(ctx, cx, ey + 10 * S, 26 * S, 20 * S, 200, 340, 8.5 * S, INK);
    } else if (kind === 'closed') {
      drawArc(ctx, cx, ey - 2 * S, 24 * S, 15 * S, 20, 160, 8.5 * S, INK);
    }
  }

  // Bags, blush, mustache
  if (E.bags) {
    for (const sd of [-1, 1]) drawArc(ctx, cx0 + sd * ex, ey + 34 * S, 26 * S, 9 * S, 15, 165, 6 * S, '#9575CD');
  }
  if (E.blush || sp.blush) {
    ctx.fillStyle = 'rgba(244, 143, 177, 0.58)';
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx0 + sd * 74 * S, cy0 + 32 * S, 17 * S, 9.5 * S, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (sp.mustache) {
    ctx.fillStyle = '#3E2723'; ctx.strokeStyle = INK; ctx.lineWidth = 4 * S;
    ctx.beginPath(); ctx.roundRect(cx0 - 36 * S, cy0 + 18 * S, 72 * S, 18 * S, 6 * S); ctx.fill(); ctx.stroke();
  }

  // Mouth + live lip-sync
  const my = cy0 + 52 * S;
  const mk = E.mouth || 'smile';
  if (talkAmp > 0.14 && mk !== 'sleep') {
    const oh = (14 + Math.min(34, talkAmp * 46)) * S;
    const ow = (34 + Math.min(22, talkAmp * 24)) * S;
    ctx.fillStyle = '#5A1730'; ctx.strokeStyle = INK; ctx.lineWidth = 5 * S;
    ctx.beginPath();
    ctx.moveTo(cx0 - ow, my - 10 * S);
    ctx.lineTo(cx0 + ow, my - 10 * S);
    ctx.quadraticCurveTo(cx0 + ow * 0.85, my + oh, cx0, my + oh);
    ctx.quadraticCurveTo(cx0 - ow * 0.85, my + oh, cx0 - ow, my - 10 * S);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx0 - ow * 0.65, my - 7 * S, ow * 1.3, 10 * S);
    if (oh > 22 * S) {
      ctx.fillStyle = '#FF80AB';
      ctx.beginPath(); ctx.ellipse(cx0, my + oh * 0.66, ow * 0.45, 8.5 * S, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (mk === 'shout' || mk === 'laugh' || mk === 'grin') {
    const w = (mk === 'laugh' ? 52 : 46) * S;
    const h = (mk === 'grin' ? 30 : 40) * S;
    ctx.fillStyle = '#5A1730'; ctx.strokeStyle = INK; ctx.lineWidth = 5 * S;
    ctx.beginPath();
    ctx.moveTo(cx0 - w, my - 14 * S); ctx.lineTo(cx0 + w, my - 14 * S);
    ctx.quadraticCurveTo(cx0 + w * 0.85, my + h, cx0, my + h);
    ctx.quadraticCurveTo(cx0 - w * 0.85, my + h, cx0 - w, my - 14 * S);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx0 - w * 0.72, my - 10 * S, w * 1.44, 13 * S);
    ctx.fillStyle = '#FF80AB';
    ctx.beginPath(); ctx.ellipse(cx0, my + h * 0.66, 22 * S, 10 * S, 0, 0, Math.PI * 2); ctx.fill();
  } else if (mk === 'smile') {
    drawArc(ctx, cx0, my - 16 * S, 38 * S, 28 * S, 25, 155, 7.5 * S, INK);
  } else if (mk === 'wavy') {
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5 * S; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const px = cx0 + (-40 + i * 10) * S, py = my + 4 * S + (i % 2 ? 7 : -7) * S;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (mk === 'gritted') {
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5 * S;
    ctx.beginPath(); ctx.roundRect(cx0 - 42 * S, my - 10 * S, 84 * S, 32 * S, 10 * S); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 3.5 * S;
    for (const gx of [-26, -9, 9, 26]) {
      ctx.beginPath(); ctx.moveTo(cx0 + gx * S, my - 10 * S); ctx.lineTo(cx0 + gx * S, my + 22 * S); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(cx0 - 42 * S, my + 6 * S); ctx.lineTo(cx0 + 42 * S, my + 6 * S); ctx.stroke();
  } else if (mk === 'o') {
    ctx.fillStyle = '#4A0F26'; ctx.strokeStyle = INK; ctx.lineWidth = 5 * S;
    ctx.beginPath(); ctx.ellipse(cx0, my + 6 * S, 19 * S, 24 * S, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (mk === 'smirk') {
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5 * S; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx0 - 28 * S, my + 8 * S); ctx.lineTo(cx0 + 10 * S, my + 6 * S); ctx.lineTo(cx0 + 36 * S, my - 6 * S);
    ctx.stroke();
  } else if (mk === 'frown') {
    drawArc(ctx, cx0, my + 24 * S, 34 * S, 22 * S, 205, 335, 7.5 * S, INK);
  } else if (mk === 'flat') {
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5 * S; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx0 - 30 * S, my + 4 * S); ctx.lineTo(cx0 + 30 * S, my + 4 * S); ctx.stroke();
  }

  // Sweat, tears, vein, shock lines, pacifier
  if (sp.pacifier) {
    ctx.fillStyle = '#80DEEA'; ctx.strokeStyle = INK; ctx.lineWidth = 4 * S;
    ctx.beginPath(); ctx.ellipse(cx0, my + 4 * S, 18 * S, 15 * S, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#26C6DA';
    ctx.beginPath(); ctx.arc(cx0, my + 4 * S, 8 * S, 0, Math.PI * 2); ctx.fill();
  }
  if (E.sweat) {
    ctx.fillStyle = '#4FC3F7'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5 * S;
    ctx.beginPath();
    ctx.moveTo(cx0 + 88 * S, cy0 - 60 * S);
    ctx.quadraticCurveTo(cx0 + 104 * S, cy0 - 28 * S, cx0 + 88 * S, cy0 - 18 * S);
    ctx.quadraticCurveTo(cx0 + 72 * S, cy0 - 28 * S, cx0 + 88 * S, cy0 - 60 * S);
    ctx.fill(); ctx.stroke();
  }
  if (E.tears) {
    for (const sd of [-1, 1]) {
      ctx.fillStyle = '#4FC3F7';
      ctx.beginPath();
      ctx.roundRect(cx0 + sd * 52 * S - 9 * S, ey + 24 * S, 18 * S, (E.tears > 1 ? 82 : 52) * S, 8 * S);
      ctx.fill();
    }
  }
  if (E.vein) {
    ctx.strokeStyle = '#E53935'; ctx.lineWidth = 6 * S; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx0 + 60 * S, cy0 - 78 * S); ctx.lineTo(cx0 + 86 * S, cy0 - 68 * S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx0 + 78 * S, cy0 - 90 * S); ctx.lineTo(cx0 + 70 * S, cy0 - 58 * S); ctx.stroke();
  }
}

function drawTorsoCanvas(sp, hideBolt = false) {
  const W = 256, H = 256;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const top = sp.top, top2 = sp.top2 || darken(top, 0.15);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, lighten(top, 0.06));
  g.addColorStop(1, top2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const gar = sp.garment;
  if (gar === 'robe') {
    ctx.fillStyle = '#F3EFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(192, 0); ctx.lineTo(128, 120); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = darken(top, 0.35); ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(128, 120); ctx.lineTo(128, 256); ctx.stroke();
    ctx.fillStyle = top2; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(0, 168, W, 24); ctx.strokeRect(0, 168, W, 24);
  } else if (gar === 'rainbow_tee') {
    const cols = ['#FF5252', '#FF9800', '#FFEB3B', '#66BB6A', '#42A5F5', '#AB47BC'];
    cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, 56 + i * 24, W, 23); });
  } else if (gar === 'collar') {
    ctx.fillStyle = '#E3F2FD'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(76, 0); ctx.lineTo(180, 0); ctx.lineTo(128, 54); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (gar === 'cardigan') {
    ctx.fillStyle = '#FFF8E1'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(86, 0, 84, H); ctx.strokeRect(86, 0, 84, H);
  } else if (gar === 'jacket_stripe') {
    ctx.fillStyle = '#FFFFFF';
    for (const sy of [72, 128, 184]) ctx.fillRect(0, sy, W, 22);
  } else if (gar === 'bib') {
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(128, 62, 68, 54, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (sp.pearls) {
    ctx.fillStyle = '#FFFDF7'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    for (let i = 0; i < 9; i++) {
      const a = (18 + i * 18) * Math.PI / 180;
      ctx.beginPath(); ctx.arc(128 + Math.cos(a) * 68, 12 + Math.sin(a) * 44, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  if (sp.emblem === 'bolt' && !hideBolt) {
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round';
    ctx.beginPath();
    const pts = [[142, 54], [94, 134], [126, 132], [108, 206], [170, 114], [134, 116], [160, 54]];
    pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (sp.emblem === 'heart') {
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 168); ctx.bezierCurveTo(72, 128, 86, 86, 128, 114); ctx.bezierCurveTo(170, 86, 184, 128, 128, 168);
    ctx.fill(); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------- 3D Hair & Prop Builders ----------------
function buildHairGroup(sp) {
  const grp = new THREE.Group();
  const hs = sp.hair || 'none';
  if (hs === 'none') return grp;
  const hc = sp.hair_c || '#5C3B24';
  const mat = toonMat(hc);

  // Head dimensions: w=1.06, h=0.96, d=0.96 (center at 0)
  const addPart = (geo, pos, rot = [0, 0, 0], m = mat, pad = 0.022) => {
    const om = outlinedMesh(geo, m, pad);
    om.position.set(...pos); om.rotation.set(...rot);
    grp.add(om); return om;
  };

  if (hs === 'wavy_hero') {
    addPart(makeRoundedBoxGeo(1.14, 0.36, 1.06, 0.09), [0, 0.42, -0.02]);
    addPart(makeRoundedBoxGeo(1.12, 0.72, 0.36, 0.08), [0, 0.08, -0.38]);
    for (const sd of [-1, 1]) addPart(makeRoundedBoxGeo(0.22, 0.48, 0.56, 0.06), [sd * 0.54, 0.14, -0.08]);
    // Front wavy bangs sitting above the forehead/headband
    for (let i = -3; i <= 3; i++) {
      addPart(makeRoundedBoxGeo(0.18, 0.18 + (Math.abs(i) % 2) * 0.04, 0.16, 0.05), [i * 0.145, 0.34, 0.47], [0.1, 0, (i % 2 ? 0.12 : -0.12)], mat, 0.015);
    }
    if (sp.headband) {
      const hb = outlinedMesh(makeRoundedBoxGeo(1.13, 0.11, 1.07, 0.03), toonMat('#E53935'), 0.016);
      hb.position.set(0, 0.22, 0.04); grp.add(hb);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.038, 1.09), toonMat('#FFFFFF'));
      stripe.position.set(0, 0.22, 0.04); grp.add(stripe);
    }
  } else if (hs === 'bun_curlers') {
    addPart(makeRoundedBoxGeo(1.12, 0.34, 1.04, 0.09), [0, 0.42, -0.02]);
    addPart(makeRoundedBoxGeo(1.10, 0.74, 0.36, 0.08), [0, 0.08, -0.38]);
    addPart(new THREE.SphereGeometry(0.25, 16, 12), [0, 0.68, -0.08], [0, 0, 0], mat);
    for (const sd of [-1, 1]) {
      addPart(new THREE.SphereGeometry(0.14, 12, 10), [sd * 0.56, -0.02, -0.02]);
      addPart(new THREE.SphereGeometry(0.12, 12, 10), [sd * 0.54, -0.18, -0.04]);
    }
    const curlerMat = toonMat('#EC407A');
    for (const [cx, cy, rz] of [[-0.28, 0.46, 0.25], [0, 0.52, 0], [0.28, 0.46, -0.25]]) {
      addPart(new THREE.CylinderGeometry(0.085, 0.085, 0.22, 12), [cx, cy, 0.38], [0, 0, Math.PI / 2 + rz], curlerMat, 0.015);
    }
  } else if (hs === 'pigtails_unicorn') {
    addPart(makeRoundedBoxGeo(1.12, 0.34, 1.04, 0.09), [0, 0.42, -0.02]);
    addPart(makeRoundedBoxGeo(1.10, 0.68, 0.36, 0.08), [0, 0.06, -0.38]);
    addPart(new THREE.ConeGeometry(0.11, 0.44, 12), [0, 0.72, 0.16], [0.22, 0, 0], toonMat('#FFF3E0'), 0.018);
    const tieMat = toonMat('#80DEEA');
    for (const sd of [-1, 1]) {
      addPart(new THREE.SphereGeometry(0.10, 12, 10), [sd * 0.58, 0.28, -0.04], [0, 0, 0], tieMat, 0.015);
      addPart(makeRoundedBoxGeo(0.26, 0.64, 0.28, 0.09), [sd * 0.72, 0.02, -0.04], [0, 0, sd * -0.18]);
    }
  } else if (hs === 'short_part') {
    addPart(makeRoundedBoxGeo(1.12, 0.30, 1.02, 0.08), [0, 0.42, -0.02]);
    addPart(makeRoundedBoxGeo(1.08, 0.62, 0.30, 0.07), [0, 0.10, -0.39]);
    for (const sd of [-1, 1]) addPart(makeRoundedBoxGeo(0.16, 0.34, 0.44, 0.05), [sd * 0.52, 0.18, -0.06]);
  } else if (hs === 'afro') {
    addPart(new THREE.SphereGeometry(0.76, 18, 14), [0, 0.34, -0.06], [0, 0, 0], mat, 0.028);
  } else if (hs === 'spiky') {
    addPart(makeRoundedBoxGeo(1.10, 0.30, 1.02, 0.08), [0, 0.42, -0.02]);
    addPart(makeRoundedBoxGeo(1.08, 0.64, 0.32, 0.07), [0, 0.10, -0.38]);
    for (const sx of [-0.36, -0.18, 0, 0.18, 0.36]) {
      addPart(new THREE.ConeGeometry(0.14, 0.36, 6), [sx, 0.66, 0.06], [0.12, 0, -sx * 0.35], mat, 0.018);
    }
  } else if (hs === 'pigtails') {
    addPart(makeRoundedBoxGeo(1.12, 0.34, 1.04, 0.09), [0, 0.42, -0.02]);
    addPart(makeRoundedBoxGeo(1.10, 0.68, 0.36, 0.08), [0, 0.08, -0.38]);
    for (const sd of [-1, 1]) addPart(makeRoundedBoxGeo(0.26, 0.62, 0.28, 0.09), [sd * 0.70, 0.02, -0.04], [0, 0, sd * -0.16]);
  } else if (hs === 'twin_buns') {
    addPart(makeRoundedBoxGeo(1.10, 0.32, 1.02, 0.08), [0, 0.42, -0.02]);
    addPart(makeRoundedBoxGeo(1.08, 0.64, 0.34, 0.07), [0, 0.08, -0.38]);
    for (const sd of [-1, 1]) addPart(new THREE.SphereGeometry(0.24, 14, 10), [sd * 0.48, 0.64, -0.04]);
  } else if (hs === 'bun_gray') {
    addPart(makeRoundedBoxGeo(1.10, 0.32, 1.02, 0.08), [0, 0.42, -0.02]);
    addPart(makeRoundedBoxGeo(1.08, 0.68, 0.36, 0.08), [0, 0.08, -0.38]);
    addPart(new THREE.SphereGeometry(0.24, 14, 10), [0, 0.68, -0.12]);
  } else if (hs === 'balding_gray') {
    addPart(makeRoundedBoxGeo(1.08, 0.36, 0.32, 0.07), [0, 0.02, -0.38]);
    for (const sd of [-1, 1]) addPart(makeRoundedBoxGeo(0.16, 0.34, 0.50, 0.05), [sd * 0.52, 0.04, -0.12]);
  } else if (hs === 'baby_curl') {
    addPart(new THREE.TorusGeometry(0.13, 0.05, 8, 16, Math.PI * 1.45), [0, 0.56, 0.06], [0, 0, 0.4], mat, 0.015);
  } else if (hs === 'long_dark' || hs === 'bob') {
    const hl = hs === 'long_dark' ? 0.92 : 0.68;
    addPart(makeRoundedBoxGeo(1.12, 0.32, 1.04, 0.08), [0, 0.42, -0.02]);
    addPart(makeRoundedBoxGeo(1.12, hl, 0.36, 0.08), [0, 0.24 - hl * 0.38, -0.38]);
    for (const sd of [-1, 1]) addPart(makeRoundedBoxGeo(0.18, hl * 0.85, 0.42, 0.06), [sd * 0.54, 0.12 - hl * 0.25, -0.06]);
  }
  return grp;
}

function buildPropsMap(skinMat) {
  const props = {};
  // Chips bag
  const chips = new THREE.Group();
  chips.add(outlinedMesh(makeRoundedBoxGeo(0.56, 0.74, 0.24, 0.06), toonMat('#EF4444'), 0.02));
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.25), toonMat('#FACC15'));
  band.position.y = 0.06; chips.add(band);
  props.chips = chips;

  // Cratered Moon Orb
  const moon = new THREE.Group();
  moon.add(outlinedMesh(new THREE.SphereGeometry(0.36, 20, 16), toonMat('#E2E8F0'), 0.022));
  const cMat = toonMat('#94A3B8');
  for (const [mx, my, mz, r] of [[-0.14, 0.10, 0.30, 0.08], [0.14, -0.08, 0.31, 0.07], [0.02, 0.16, 0.29, 0.06]]) {
    const cr = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cMat);
    cr.position.set(mx, my, mz); cr.scale.set(1, 1, 0.4); moon.add(cr);
  }
  props.moon = moon;

  // Roblox Tablet
  const tablet = new THREE.Group();
  tablet.add(outlinedMesh(makeRoundedBoxGeo(0.62, 0.44, 0.06, 0.025), toonMat('#1E293B'), 0.018));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.34), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  scr.position.z = 0.032; tablet.add(scr);
  props.tablet = tablet;

  Object.values(props).forEach((p) => { p.visible = false; p.position.set(0, 0.56, 0.48); });
  return props;
}

// ---------------- Full 3D Roblox Actor Rig ----------------
export function makeRobloxActor(name = 'hero_gamer', overrides = {}) {
  const sp = cast(name, overrides);
  const scaleMult = sp.scale_mult ?? 1.0;

  const root = new THREE.Group();
  root.scale.setScalar(scaleMult);
  const body = new THREE.Group();
  root.add(body);

  // Pelvis anchor (y=0.92 above ground)
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.92;
  body.add(pelvis);

  // Contact shadow disc
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 24),
    new THREE.MeshBasicMaterial({ color: 0x141020, transparent: true, opacity: 0.24, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012;
  root.add(shadow);

  // Torso (blocky 0.94 x 0.94 x 0.50 with chest canvas on +Z face)
  const torso = new THREE.Group();
  torso.position.y = 0.48;
  pelvis.add(torso);
  const torsoMat = toonMat(sp.top);
  const chestTex = drawTorsoCanvas(sp, false);
  const chestHideTex = drawTorsoCanvas(sp, true);
  const chestMat = new THREE.MeshLambertMaterial({ map: chestTex });
  const torsoMats = [torsoMat, torsoMat, torsoMat, torsoMat, chestMat, torsoMat];
  const torsoGeo = makeRoundedBoxGeo(0.94, 0.94, 0.50, 0.055);
  const torsoMesh = outlinedMesh(torsoGeo, torsoMats, 0.024);
  torso.add(torsoMesh);

  // Head + animated canvas face
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.49;
  torso.add(headPivot);

  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 256; faceCanvas.height = 256;
  const faceCtx = faceCanvas.getContext('2d');
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  const skinMat = toonMat(sp.skin);
  const faceMat = new THREE.MeshLambertMaterial({ map: faceTex });
  const headMats = [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat];

  const headGeo = makeRoundedBoxGeo(1.06, 0.96, 0.96, 0.14, 3);
  const headMesh = outlinedMesh(headGeo, headMats, 0.026);
  headMesh.position.y = 0.52;
  headPivot.add(headMesh);

  const hairGrp = buildHairGroup(sp);
  hairGrp.position.y = 0.52;
  headPivot.add(hairGrp);

  if (sp.glasses) {
    const glMat = toonMat('#455A64');
    for (const sd of [-1, 1]) {
      const rim = outlinedMesh(new THREE.TorusGeometry(0.18, 0.025, 8, 20), glMat, 0.01);
      rim.position.set(sd * 0.21, 0.54, 0.50); headPivot.add(rim);
    }
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.03), glMat);
    br.position.set(0, 0.55, 0.50); headPivot.add(br);
  }

  // Shoulders & Arms (attached at shoulder sockets ±0.66, 0.34)
  const armMat = toonMat(sp.top);
  const handMat = toonMat(sp.skin);
  const arms = {};
  for (const [k, sd] of [['L', -1], ['R', 1]]) {
    const sh = new THREE.Group();
    sh.position.set(sd * 0.66, 0.34, 0);
    torso.add(sh);
    const armGeo = makeRoundedBoxGeo(0.34, 0.84, 0.36, 0.045);
    const armM = outlinedMesh(armGeo, armMat, 0.022);
    armM.position.y = -0.34;
    sh.add(armM);
    if (['tee', 'rainbow_tee', 'robe', 'labcoat', 'collar'].includes(sp.garment)) {
      const handM = outlinedMesh(makeRoundedBoxGeo(0.32, 0.22, 0.34, 0.045), handMat, 0.018);
      handM.position.y = -0.76;
      sh.add(handM);
    }
    arms[k] = sh;
  }

  // Hips & Legs (attached at hip sockets ±0.24, -0.02)
  const legMat = toonMat(sp.pants);
  const shoeMat = toonMat(sp.shoes || '#FFFFFF');
  const legs = {};
  for (const [k, sd] of [['L', -1], ['R', 1]]) {
    const hip = new THREE.Group();
    hip.position.set(sd * 0.24, -0.02, 0);
    pelvis.add(hip);
    const legM = outlinedMesh(makeRoundedBoxGeo(0.42, 0.80, 0.44, 0.045), legMat, 0.022);
    legM.position.y = -0.40;
    hip.add(legM);
    const shoeH = sp.slippers === 'bunny' ? 0.20 : 0.14;
    const shoeM = outlinedMesh(makeRoundedBoxGeo(0.43, shoeH, 0.48, 0.04), shoeMat, 0.018);
    shoeM.position.set(0, -0.82 + shoeH * 0.5, 0.02);
    hip.add(shoeM);
    legs[k] = hip;
  }

  // Center-held props attached to torso
  const props = buildPropsMap(skinMat);
  Object.values(props).forEach((p) => torso.add(p));

  const actor = {
    root, body, pelvis, torso, headPivot, arms, legs, props,
    sp, chestMat, chestTex, chestHideTex, faceCanvas, faceCtx, faceTex,
    lastFaceSig: '',
  };
  updateRobloxActor(actor, { pose: 'idle_casual', expr: 'happy', t: 0 });
  return actor;
}

export function updateRobloxActor(actor, {
  pose = 'idle_casual', expr = 'happy', t = 0, look = [0, 0],
  lean = 0, talkAmp = 0, prop = null, headTilt = 0, yaw = 0,
} = {}) {
  const P = { ...POSES.idle_casual, ...(typeof pose === 'string' ? POSES[pose] || {} : pose) };
  if (prop) P.prop = prop;
  const E = typeof expr === 'string' ? (EXPR[expr] || EXPR.happy) : expr;

  // Hide chest bolt when holding center prop (matches user's draw_actor)
  const wantHide = Boolean(P.hold_center || prop);
  const targetTex = wantHide ? actor.chestHideTex : actor.chestTex;
  if (actor.chestMat.map !== targetTex) {
    actor.chestMat.map = targetTex;
    actor.chestMat.needsUpdate = true;
  }

  // Breathing + talk bounce
  const bob = Math.sin(t * 4.5) * 0.028 + talkAmp * 0.045;
  const breathY = 1.0 + Math.sin(t * 4.5) * 0.015 + talkAmp * 0.022;
  const breathX = 1.0 - Math.sin(t * 4.5) * 0.010;
  actor.body.position.y = bob;
  actor.body.scale.set(breathX, breathY, breathX);

  const waddle = P.walk_cycle ? Math.sin(t * 11.0) * 0.08 : 0;
  const totalLean = ((lean + (P.lean || 0)) * Math.PI / 180) * 0.7;
  actor.body.rotation.x = P.panic_run ? 0.24 : 0;
  actor.body.rotation.z = totalLean * 0.3 + waddle;
  actor.body.rotation.y = P.back_view ? Math.PI + yaw : yaw;

  // Legs
  actor.legs.L.visible = actor.legs.R.visible = P.legs !== false;
  if (P.legs !== false) {
    let swing = 0;
    if (P.panic_run) swing = Math.sin(t * 20.0) * 0.58;
    else if (P.walk_cycle) swing = Math.sin(t * 10.0) * 0.36;
    actor.legs.L.rotation.x = swing;
    actor.legs.R.rotation.x = -swing;
  }

  // Head tilt + slump offset
  actor.headPivot.position.y = 0.49 - (P.hy || 0) * 0.005;
  actor.headPivot.rotation.z = (headTilt * Math.PI / 180) + Math.sin(t * 3.1) * 0.035 + talkAmp * 0.05 * Math.sin(t * 14.0);

  // Arms
  const { L, R } = actor.arms;
  L.rotation.set(0, 0, 0); R.rotation.set(0, 0, 0);
  L.position.set(-0.66, 0.34, 0); R.position.set(0.66, 0.34, 0);
  if (P.crossed) {
    L.rotation.set(-0.68, 0.55, 0.42);
    R.rotation.set(-0.74, -0.55, -0.42);
  } else if (P.facepalm) {
    L.rotation.set(0, 0, -0.18);
    R.rotation.set(-2.25, 0.42, 0.46);
  } else if (P.hands_on_hips) {
    L.rotation.set(-0.15, 0, -0.62);
    R.rotation.set(-0.15, 0, 0.62);
  } else if (P.hold_center) {
    L.rotation.set(-0.95, 0.32, 0.34);
    R.rotation.set(-0.95, -0.32, -0.34);
  } else {
    let aL = P.aL ?? 10, aR = P.aR ?? 10;
    if (P.panic_run) {
      const sw = Math.sin(t * 22.0) * 52.0;
      aL = 24 + sw; aR = 24 - sw;
    } else if (P.walk_cycle) {
      const sw = Math.sin(t * 11.0) * 30.0;
      aL = 12 + sw; aR = 12 - sw;
    } else if (P.celebrate || P.celebrate_arms_up) {
      aL = 145 + Math.sin(t * 10.0) * 6.5;
      aR = 145 + Math.sin(t * 10.0 + 1.2) * 6.5;
    } else {
      if (P.sway) {
        aL += Math.sin(t * 4.2) * 4.5;
        aR += Math.sin(t * 4.2 + 1.1) * 4.5;
      }
      if (P.asym) aR += Math.sin(t * 8.5) * 9.0;
    }
    const rL = aL * Math.PI / 180, rR = aR * Math.PI / 180;
    // Angles > 80 raise forward/up cheerfully like 2.5D arms-up
    if (aL > 45) { L.rotation.z = -rL; L.rotation.x = -0.18; } else { L.rotation.z = -rL * 0.6; L.rotation.x = (aL - 10) * 0.015; }
    if (aR > 45) { R.rotation.z = rR; R.rotation.x = -0.18; } else { R.rotation.z = rR * 0.6; R.rotation.x = (aR - 10) * 0.015; }
  }

  // Props visibility
  const activeProp = P.chips ? 'chips' : P.prop;
  for (const [k, m] of Object.entries(actor.props)) m.visible = (k === activeProp);

  // Face repaint (quantized at ~30fps for crisp animation without redundant canvas work)
  const qt = Math.round(t * 30) / 30;
  const blink = ((qt + 0.7) % 2.9) < 0.11 ? 1.0 : 0.0;
  const qTalk = Math.round(talkAmp * 16) / 16;
  const sig = `${E.eyes}|${E.brow}|${E.mouth}|${E.red_face || 0}|${E.tears || 0}|${E.sweat || 0}|${E.vein || 0}|${blink}|${qTalk}|${Math.floor(qt / 1.15)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
  if (sig !== actor.lastFaceSig) {
    actor.lastFaceSig = sig;
    drawFaceCanvas(actor.faceCtx, actor.faceCanvas.width, actor.faceCanvas.height, actor.sp, E, qt, blink, look, talkAmp);
    actor.faceTex.needsUpdate = true;
  }
}

export function makeNoob(opts = {}) {
  return makeRobloxActor('noob', opts);
}

// ---------------- 3D Blocky Dog (from draw_dog) ----------------
export function makeDog({ crown = false } = {}) {
  const root = new THREE.Group();
  const fur = toonMat('#D4944B'), belly = toonMat('#F5C282'), earMat = toonMat('#8C4E1E');
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.48, 20),
    new THREE.MeshBasicMaterial({ color: 0x141020, transparent: true, opacity: 0.25, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.01; root.add(shadow);

  const body = outlinedMesh(makeRoundedBoxGeo(0.68, 0.50, 0.88, 0.12), fur, 0.02);
  body.position.set(0, 0.40, 0); root.add(body);
  for (const sd of [-1, 1]) for (const fz of [-0.26, 0.28]) {
    const paw = outlinedMesh(makeRoundedBoxGeo(0.20, 0.24, 0.22, 0.06), belly, 0.016);
    paw.position.set(sd * 0.20, 0.12, fz); root.add(paw);
  }
  const tail = new THREE.Group();
  tail.position.set(0, 0.48, -0.44);
  const tailMesh = outlinedMesh(makeRoundedBoxGeo(0.14, 0.36, 0.14, 0.05), toonMat('#B26A2E'), 0.015);
  tailMesh.position.y = 0.16; tailMesh.rotation.x = -0.35; tail.add(tailMesh); root.add(tail);

  const head = new THREE.Group();
  head.position.set(0, 0.86, 0.28);
  head.add(outlinedMesh(makeRoundedBoxGeo(0.66, 0.58, 0.58, 0.14), fur, 0.02));
  const snout = outlinedMesh(makeRoundedBoxGeo(0.28, 0.20, 0.18, 0.07), belly, 0.015);
  snout.position.set(0, -0.08, 0.30); head.add(snout);
  const nose = new THREE.Mesh(makeRoundedBoxGeo(0.12, 0.08, 0.06, 0.02), toonMat(INK));
  nose.position.set(0, -0.01, 0.40); head.add(nose);
  for (const sd of [-1, 1]) {
    const ear = outlinedMesh(makeRoundedBoxGeo(0.16, 0.34, 0.18, 0.05), earMat, 0.015);
    ear.position.set(sd * 0.34, 0.04, 0); ear.rotation.z = sd * 0.2; head.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), toonMat(INK));
    eye.position.set(sd * 0.15, 0.08, 0.28); head.add(eye);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    gl.position.set(sd * 0.15 - 0.02, 0.10, 0.33); head.add(gl);
  }
  if (crown) {
    const crMat = toonMat('#FACC15');
    const cr = outlinedMesh(new THREE.CylinderGeometry(0.22, 0.18, 0.18, 6), crMat, 0.015);
    cr.position.set(0, 0.38, 0); head.add(cr);
  }
  root.add(head);
  root.userData.tail = tail;
  root.userData.head = head;
  return root;
}

export function updateDog(dog, t = 0) {
  dog.userData.tail.rotation.z = Math.sin(t * 14) * 0.45;
  dog.userData.head.rotation.z = Math.sin(t * 3.5) * 0.06;
}
