import * as THREE from 'three';
import { makeRobloxActor, updateRobloxActor, makeNoob, makeDog, updateDog } from './roblox_rig.js';
import { buildRobloxWorld, buildInteriorRoom, makeRobuxCoin } from './roblox_world.js';

export const CAPTIONS = [
  [0.00, 'What if', 0.55, '#FFFFFF'],
  [0.55, 'every jump', 1.25, '#38BDF8'],
  [1.25, 'gave 1 Robux?', 2.30, '#FACC15'],
  [2.30, 'Day one:', 3.10, '#FACC15'],
  [3.10, 'jump non-stop!', 4.60, '#FFFFFF'],
  [4.60, 'Mom says', 5.45, '#FFFFFF'],
  [5.45, 'STOP JUMPING!', 7.00, '#FF5252'],
  [7.00, 'Now you', 7.80, '#FFFFFF'],
  [7.80, 'are RICH!', 9.50, '#FACC15'],
];

export const DURATION = 9.50;
export const FADES = [[4.45, 4.55, 4.62, 4.72]];

function makeCam(fov = 40) {
  return new THREE.PerspectiveCamera(fov, 720 / 1280, 0.2, 300);
}

// Shot 0: Hook on Roblox Spawn Plaza (0..2.3s)
function shotHook() {
  const scene = new THREE.Scene();
  const world = buildRobloxWorld(scene);
  const hero = makeRobloxActor('hero_gamer');
  hero.root.position.set(0, 0.40, 1.2);
  scene.add(hero.root);
  const noob = makeNoob();
  noob.root.position.set(-2.0, 0.24, -0.4);
  noob.root.rotation.y = 0.35;
  scene.add(noob.root);
  const coin = makeRobuxCoin(0.75);
  scene.add(coin);
  const camera = makeCam(38);
  return {
    scene, camera, sky: world.sky,
    update(lt, t, amp) {
      const jump = Math.abs(Math.sin(t * 7.5)) * 0.95;
      hero.root.position.y = 0.40 + jump;
      updateRobloxActor(hero, { pose: 'asym_point_wave', expr: 'shock', t, talkAmp: amp });
      updateRobloxActor(noob, { pose: 'idle_casual', expr: 'smile', t });
      coin.position.set(0, 3.0 + jump * 0.5, 1.2);
      coin.rotation.y = t * 5.0;
      camera.position.set(0.35 * Math.sin(lt * 1.4), 2.55, 10.0 - lt * 0.4);
      camera.lookAt(-0.25, 1.9, 0.8);
      return { robux: Math.floor(t * 14) };
    },
  };
}

// Shot 1: Day 1 Jump Grind (2.3..4.6s)
function shotGrind() {
  const scene = new THREE.Scene();
  const world = buildRobloxWorld(scene);
  const hero = makeRobloxActor('hero_gamer');
  hero.root.position.set(0, 0.40, 1.2);
  scene.add(hero.root);
  const dog = makeDog({ crown: true });
  dog.position.set(1.45, 0.24, 1.35);
  dog.rotation.y = -0.4;
  scene.add(dog);
  const camera = makeCam(42);
  return {
    scene, camera, sky: world.sky,
    update(lt, t, amp) {
      const jump = Math.abs(Math.sin(t * 11.5)) * 0.95;
      hero.root.position.y = 0.40 + jump;
      updateRobloxActor(hero, { pose: 'celebrate_arms_up', expr: 'laugh', t, talkAmp: amp });
      updateDog(dog, t);
      camera.position.set(-0.9 + lt * 0.75, 2.75, 10.2);
      camera.lookAt(0.15, 2.15, 1.0);
      return {
        robux: 32 + Math.floor(lt * 65),
        day: lt < 1.05 ? 'DAY 1' : '',
        impact: lt >= 1.05 ? 'BOING!' : '',
      };
    },
  };
}

// Shot 2: Mom Scolds in Living Room (4.6..7.0s)
function shotMom() {
  const scene = new THREE.Scene();
  const env = buildInteriorRoom(scene, { wallColor: '#FEF3C7', floorColor: '#93C5FD', accent: '#F48FB1', mode: 'living_room' });
  const mom = makeRobloxActor('mom');
  mom.root.position.set(-0.82, 0, 0.8);
  mom.root.rotation.y = 0.25;
  scene.add(mom.root);
  const hero = makeRobloxActor('hero_gamer');
  hero.root.position.set(0.82, 0, 0.8);
  hero.root.rotation.y = -0.25;
  scene.add(hero.root);
  const camera = makeCam(38);
  return {
    scene, camera, sky: env.sky,
    update(lt, t, amp) {
      updateRobloxActor(mom, { pose: 'hands_on_hips_scold', expr: 'angry', t, talkAmp: amp });
      updateRobloxActor(hero, { pose: 'facepalm', expr: 'panic', t });
      camera.position.set(0, 2.35, 10.4 - lt * 0.35);
      camera.lookAt(0, 1.75, 0.8);
      return { robux: 185 };
    },
  };
}

// Shot 3: Rich Finale (7.0..9.5s)
function shotRich() {
  const scene = new THREE.Scene();
  const world = buildRobloxWorld(scene);
  const hero = makeRobloxActor('hero_gamer');
  hero.root.position.set(0.25, 0.40, 1.2);
  scene.add(hero.root);
  const sister = makeRobloxActor('sister');
  sister.root.position.set(-1.35, 0.24, 0.75);
  sister.root.rotation.y = 0.28;
  scene.add(sister.root);
  const coins = Array.from({ length: 8 }, (_, i) => {
    const c = makeRobuxCoin(0.65);
    c.userData = { a: (i / 8) * Math.PI * 2 };
    scene.add(c);
    return c;
  });
  const camera = makeCam(40);
  return {
    scene, camera, sky: world.sky,
    update(lt, t, amp) {
      updateRobloxActor(hero, { pose: 'celebrate_arms_up', expr: 'star', t, talkAmp: amp });
      updateRobloxActor(sister, { pose: 'celebrate_arms_up', expr: 'happy', t });
      coins.forEach((c, i) => {
        const a = c.userData.a + t * 2.2;
        c.position.set(Math.cos(a) * 2.1, 2.2 + Math.sin(t * 4 + i) * 0.35, 1.0 + Math.sin(a) * 1.4);
        c.rotation.y = t * 5;
      });
      camera.position.set(0.45 * Math.sin(lt), 2.6, 10.2 - lt * 0.25);
      camera.lookAt(-0.2, 2.0, 0.9);
      return { robux: 100000, impact: 'RICH!' };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 2.3, build: shotHook },
  { start: 2.3, end: 4.6, build: shotGrind },
  { start: 4.6, end: 7.0, build: shotMom },
  { start: 7.0, end: 9.5, build: shotRich },
];
