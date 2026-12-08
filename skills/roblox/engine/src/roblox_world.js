import * as THREE from 'three';
import { INK, makeRoundedBoxGeo, outlinedMesh, toonMat, lighten, darken } from './roblox_rig.js';

export const SKY_TOP = new THREE.Color(0x4a90f5);
export const SKY_HOR = new THREE.Color(0xbce0ff);

export function makeStudTex(colorHex = '#59b949', repeatX = 1, repeatY = 1, { studs = true, size = 64 } = {}) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, size, size);

  if (studs) {
    const step = size / 2;
    for (let gy = 0; gy < 2; gy++) for (let gx = 0; gx < 2; gx++) {
      const cx = (gx + 0.5) * step, cy = (gy + 0.5) * step, r = step * 0.28;
      // Stud base shadow
      ctx.fillStyle = darken(colorHex, 0.16);
      ctx.beginPath(); ctx.arc(cx, cy + 1.5, r, 0, Math.PI * 2); ctx.fill();
      // Stud top
      ctx.fillStyle = lighten(colorHex, 0.10);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      // Crisp rim
      ctx.strokeStyle = darken(colorHex, 0.22);
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  return tex;
}

export function makeSpawnDecalTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#334155'; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, 236, 236);
  // Classic tilted Roblox square icon
  ctx.save(); ctx.translate(128, 128); ctx.rotate(-0.24);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-62, -62, 124, 124);
  ctx.fillStyle = '#334155'; ctx.fillRect(-20, -20, 40, 40);
  ctx.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeRobuxCoin(scale = 1) {
  const g = new THREE.Group();
  const gold = toonMat('#FACC15'), rim = toonMat('#EAB308'), inner = toonMat('#FEF08A');
  const coin = outlinedMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 6), gold, 0.02);
  coin.rotation.x = Math.PI / 2;
  g.add(coin);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 6), rim);
  ring.rotation.x = Math.PI / 2; g.add(ring);
  const hole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.18), inner);
  hole.rotation.z = Math.PI / 4; g.add(hole);
  g.scale.setScalar(scale);
  return g;
}

export function addRobloxSkyAndLights(scene, { shadowSize = 18 } = {}) {
  scene.background = SKY_HOR.clone();
  scene.fog = new THREE.Fog(SKY_HOR.clone(), 45, 160);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(220, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: SKY_TOP }, hor: { value: SKY_HOR } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = normalize(vP).y; float k = smoothstep(-0.02, 0.58, h); gl_FragColor = vec4(mix(hor, top, pow(k, 0.75)), 1.0);\n#include <colorspace_fragment>\n}',
    })
  );
  sky.renderOrder = -10; scene.add(sky);

  const hemi = new THREE.HemisphereLight(0xf8fbff, 0x7da36b, 1.85);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff5e4, 1.35);
  sun.position.set(-16, 32, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -shadowSize, right: shadowSize, top: shadowSize, bottom: -shadowSize, near: 1, far: 100,
  });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.5;
  scene.add(sun, sun.target);

  // Drifting stylized clouds
  const clouds = new THREE.Group();
  const cMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  const cCoords = [
    [-14, 15, -24, 1.3], [12, 17, -28, 1.6], [0, 19, -36, 1.9],
    [-22, 14, -14, 1.1], [20, 16, -18, 1.2],
  ];
  for (const [cx, cy, cz, cs] of cCoords) {
    const cg = new THREE.Group();
    const a = new THREE.Mesh(makeRoundedBoxGeo(3.8, 1.2, 1.8, 0.45), cMat);
    const b = new THREE.Mesh(makeRoundedBoxGeo(2.2, 1.6, 1.6, 0.5), cMat);
    b.position.set(0.3, 0.55, 0);
    cg.add(a, b);
    cg.position.set(cx, cy, cz); cg.scale.setScalar(cs);
    clouds.add(cg);
  }
  scene.add(clouds);
  return { sky, clouds, sun, hemi };
}

export function makeRobloxTree(x, z, scale = 1.0) {
  const g = new THREE.Group();
  const trunkMat = toonMat('#8D5B34');
  const leafMat = toonMat('#4CC947', { map: makeStudTex('#4CC947', 2, 2) });
  const trunk = outlinedMesh(makeRoundedBoxGeo(0.85, 2.5, 0.85, 0.12), trunkMat, 0.03);
  trunk.position.y = 1.25; g.add(trunk);
  const c1 = outlinedMesh(makeRoundedBoxGeo(2.9, 2.2, 2.9, 0.35), leafMat, 0.035);
  c1.position.y = 3.1; g.add(c1);
  const c2 = outlinedMesh(makeRoundedBoxGeo(2.1, 1.4, 2.1, 0.32), leafMat, 0.035);
  c2.position.y = 4.4; g.add(c2);
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  return g;
}

export function makeObbyTower(x = 0, z = -18, steps = 11) {
  const g = new THREE.Group();
  const cols = ['#EF4444', '#F59E0B', '#FACC15', '#4ADE80', '#38BDF8', '#A855F7', '#EC4899'];
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, steps * 1.45 + 2, 12), toonMat('#64748B'));
  pole.position.y = (steps * 1.45) * 0.5; g.add(pole);
  for (let i = 0; i < steps; i++) {
    const c = cols[i % cols.length];
    const plat = outlinedMesh(
      makeRoundedBoxGeo(2.4, 0.48, 1.6, 0.08),
      toonMat(c, { map: makeStudTex(c, 2, 1) }),
      0.025
    );
    const side = i % 2 === 0 ? -1.4 : 1.4;
    plat.position.set(side, 1.4 + i * 1.35, 0);
    g.add(plat);
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  star.position.set(0, steps * 1.35 + 1.8, 0);
  g.add(star);
  g.position.set(x, 0, z);
  return g;
}

export function buildRobloxWorld(scene, { includeObby = true, includeSpawn = true } = {}) {
  const env = addRobloxSkyAndLights(scene);

  // Studded baseplate ground
  const baseTex = makeStudTex('#59b949', 60, 60);
  const baseplate = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshLambertMaterial({ map: baseTex }));
  baseplate.rotation.x = -Math.PI / 2;
  baseplate.receiveShadow = true;
  scene.add(baseplate);

  // Stone plaza ring + Spawn pad
  let spawnPad = null;
  if (includeSpawn) {
    const plazaTex = makeStudTex('#E2E8F0', 6, 6);
    const plaza = outlinedMesh(new THREE.CylinderGeometry(5.6, 5.8, 0.24, 32), toonMat('#E2E8F0', { map: plazaTex }), 0.03);
    plaza.position.set(0, 0.12, 0.5);
    scene.add(plaza);

    const spawnMat = new THREE.MeshLambertMaterial({ map: makeSpawnDecalTex() });
    spawnPad = outlinedMesh(makeRoundedBoxGeo(2.5, 0.20, 2.5, 0.05), spawnMat, 0.025);
    spawnPad.position.set(0, 0.30, 1.2);
    scene.add(spawnPad);
  }

  // Signature blocky Roblox trees framing the shot
  const trees = [
    [-7.5, -4.5, 1.05], [7.8, -5.2, 1.1], [-11, -12, 1.2], [11.5, -13, 0.95], [-5.5, -16, 1.0],
  ];
  for (const [tx, tz, ts] of trees) scene.add(makeRobloxTree(tx, tz, ts));

  let obby = null;
  if (includeObby) {
    obby = makeObbyTower(6.2, -21, 10);
    scene.add(obby);
  }

  return { ...env, baseplate, spawnPad, obby };
}

// ---------------- Minecraft-style Part-by-Part Starter House Build ----------------
export function buildRobloxStarterHouse(scene, origin = new THREE.Vector3(0, 0.24, -4.4)) {
  const parts = [];
  const addPart = (geo, mat, pos, T, D = 0.24, h0 = 3.2) => {
    const om = outlinedMesh(geo, mat, 0.025);
    om.userData = { targetPos: pos.clone().add(origin), T, D, h0 };
    om.position.copy(om.userData.targetPos);
    scene.add(om);
    parts.push(om);
    return om;
  };

  const floorTex = makeStudTex('#CBD5E1', 6, 4);
  const wallTex = makeStudTex('#F8FAFC', 2, 2);
  const trimTex = makeStudTex('#38BDF8', 1, 2);
  const roofTex = makeStudTex('#EF4444', 6, 5);
  const doorTex = makeStudTex('#92400E', 1, 2);

  // 1. Foundation slab
  addPart(makeRoundedBoxGeo(6.4, 0.42, 4.6, 0.06), toonMat('#CBD5E1', { map: floorTex }), new THREE.Vector3(0, 0.21, 0), 0.25);

  // 2. Corner pillars + front/side walls
  const mWall = toonMat('#F8FAFC', { map: wallTex });
  const mTrim = toonMat('#38BDF8', { map: trimTex });
  const mGlass = new THREE.MeshLambertMaterial({ color: 0xbae6fd, emissive: 0xffc864, emissiveIntensity: 0 });
  const wallBlocks = [
    [[-2.8, 1.4, 1.8], [0.7, 2.4, 0.7], mTrim, 0.42],
    [[2.8, 1.4, 1.8], [0.7, 2.4, 0.7], mTrim, 0.50],
    [[-2.8, 1.4, -1.8], [0.7, 2.4, 0.7], mTrim, 0.58],
    [[2.8, 1.4, -1.8], [0.7, 2.4, 0.7], mTrim, 0.66],
    [[0, 1.4, -1.8], [5.0, 2.4, 0.55], mWall, 0.78],
    [[-2.8, 1.4, 0], [0.55, 2.4, 3.0], mWall, 0.90],
    [[2.8, 1.4, 0], [0.55, 2.4, 3.0], mWall, 1.00],
    [[-1.65, 1.4, 1.8], [1.7, 2.4, 0.55], mWall, 1.12],
    [[1.65, 1.4, 1.8], [1.7, 2.4, 0.55], mWall, 1.22],
    [[0, 2.25, 1.8], [1.6, 0.7, 0.55], mWall, 1.32],
    [[0, 1.05, 1.8], [1.1, 1.75, 0.35], toonMat('#92400E', { map: doorTex }), 1.42],
    [[-1.65, 1.45, 1.98], [0.95, 0.95, 0.24], mGlass, 1.52],
    [[1.65, 1.45, 1.98], [0.95, 0.95, 0.24], mGlass, 1.58],
  ];
  for (const [p, s, m, t] of wallBlocks) {
    addPart(makeRoundedBoxGeo(s[0], s[1], s[2], 0.05), m, new THREE.Vector3(...p), t);
  }

  // 3. Stepped Roblox red plastic roof
  const mRoof = toonMat('#EF4444', { map: roofTex });
  addPart(makeRoundedBoxGeo(6.9, 0.45, 5.1, 0.06), mRoof, new THREE.Vector3(0, 2.82, 0), 1.78);
  addPart(makeRoundedBoxGeo(5.6, 0.45, 3.9, 0.06), mRoof, new THREE.Vector3(0, 3.26, 0), 1.96);
  addPart(makeRoundedBoxGeo(4.0, 0.45, 2.5, 0.06), mRoof, new THREE.Vector3(0, 3.70, 0), 2.14);

  // 4. Final slam: Neon Robux Crest Sign on roof
  const T_SLAM = 2.65;
  const crest = addPart(makeRoundedBoxGeo(1.7, 0.95, 0.45, 0.08), toonMat('#FACC15'), new THREE.Vector3(0, 4.35, 0.4), T_SLAM, 0.22, 5.2);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  gem.position.z = 0.26; crest.add(gem);

  function update(t) {
    for (const p of parts) {
      const { targetPos, T, D, h0 } = p.userData;
      const u = t - (T - D);
      if (u < 0) { p.visible = false; continue; }
      p.visible = true;
      if (t < T) {
        const k = u / D;
        const yOff = h0 * (1 - k * k);
        const sc = 0.4 + 0.6 * k;
        p.position.set(targetPos.x, targetPos.y + yOff, targetPos.z);
        p.scale.set(sc, sc, sc);
      } else {
        const v = t - T;
        const sq = 0.24 * Math.exp(-v * 14) * Math.cos(v * 34);
        p.position.copy(targetPos);
        p.scale.set(1 + sq * 0.35, 1 - sq, 1 + sq * 0.35);
      }
    }
    const lit = t >= T_SLAM + 0.08 ? 1 : 0;
    mGlass.emissiveIntensity = lit * 0.9;
  }

  return { parts, update, T_SLAM };
}

// ---------------- Story Room Sets (for multi-shot reels) ----------------
export function buildInteriorRoom(scene, { wallColor = '#FEF3C7', floorColor = '#93C5FD', accent = '#3B82F6', mode = 'living_room' } = {}) {
  const env = addRobloxSkyAndLights(scene);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshLambertMaterial({ map: makeStudTex(floorColor, 12, 12) })
  );
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const backWall = outlinedMesh(makeRoundedBoxGeo(16, 9, 0.4, 0.04), toonMat(wallColor, { map: makeStudTex(wallColor, 8, 4, { studs: false }) }), 0.03);
  backWall.position.set(0, 4.5, -4.5); scene.add(backWall);

  // Window showing blue sky outside
  const winFrame = outlinedMesh(makeRoundedBoxGeo(3.2, 2.6, 0.25, 0.05), toonMat('#FFFFFF'), 0.02);
  winFrame.position.set(3.2, 4.2, -4.25); scene.add(winFrame);
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.1), new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));
  winGlass.position.set(3.2, 4.2, -4.11); scene.add(winGlass);

  if (mode === 'classroom') {
    const board = outlinedMesh(makeRoundedBoxGeo(5.6, 2.8, 0.2, 0.05), toonMat('#166534'), 0.025);
    board.position.set(-1.5, 4.2, -4.22); scene.add(board);
    const desk = outlinedMesh(makeRoundedBoxGeo(2.8, 1.1, 1.3, 0.06), toonMat('#D97706'), 0.025);
    desk.position.set(0, 0.55, 0.9); scene.add(desk);
  } else if (mode === 'market_stall') {
    const counter = outlinedMesh(makeRoundedBoxGeo(4.8, 1.4, 1.4, 0.06), toonMat('#D97706', { map: makeStudTex('#D97706', 4, 1) }), 0.025);
    counter.position.set(0, 0.7, 0.9); scene.add(counter);
    const awning = outlinedMesh(makeRoundedBoxGeo(5.4, 0.4, 2.0, 0.06), toonMat('#EC4899'), 0.025);
    awning.position.set(0, 3.6, 0.8); awning.rotation.x = 0.18; scene.add(awning);
  } else {
    // Cozy rug + couch prop
    const rug = outlinedMesh(new THREE.CylinderGeometry(2.6, 2.6, 0.06, 28), toonMat(accent), 0.02);
    rug.position.set(0, 0.03, 0.6); scene.add(rug);
    const poster = outlinedMesh(makeRoundedBoxGeo(1.6, 2.0, 0.12, 0.04), toonMat('#FACC15'), 0.02);
    poster.position.set(-3.2, 4.2, -4.25); scene.add(poster);
  }
  return env;
}
