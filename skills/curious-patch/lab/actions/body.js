// ACTION LIBRARY DEMO — every action, on the real cast, in a real set, full-body camera
const LIST = [
  ['idle', 'pip', 'breathing, weight shift, saccades'], ['talk', 'mom', 'nods + hand gestures (audio-driven)'], ['nod', 'dad', ''], ['headShake', 'mina', ''], ['lookAround', 'pip', ''],
  ['walk', 'pip', 'arms swing, elbows, bob', { dir: 1, speed: 180 }], ['run', 'leo', 'lean, pumping arms', { dir: -1, speed: 330 }], ['jump', 'mina', 'anticipation → air → squash'], ['fall', 'pip', 'flail → land → settle'], ['sit', 'nana', ''], ['stumble', 'dad', ''],
  ['holdPhone', 'pip', 'grip both hands'], ['tapPhone', 'mina', ''], ['gaming', 'pip', ''], ['aim', 'mom', 'remote at target', { dir: 1 }], ['buttonPress', 'mom', 'pull back → jab → settle'], ['pickUp', 'pip', ''], ['reach', 'mina', '', { dir: 1 }], ['grab', 'pip', '', { dir: 1 }], ['throwIt', 'leo', ''],
  ['doubleTake', 'pip', 'look away → snap back'], ['recoil', 'dad', ''], ['gasp', 'mom', 'hands to mouth (IK)'], ['bigGasp', 'pip', ''], ['cry', 'mina', 'hands to eyes, sobs'], ['embarrassed', 'pip', ''], ['sad', 'mina', ''], ['shrug', 'dad', ''], ['think', 'nana', ''], ['panic', 'pip', ''],
  ['point', 'mom', '', { dir: 1 }], ['pointAtViewer', 'leo', ''], ['scold', 'mom', 'finger wag + hand on hip'], ['hipsAngry', 'mom', ''], ['highFive', 'pip', ''], ['hug', 'mina', ''], ['wave', 'nana', ''], ['cheer', 'mina', ''], ['fistPump', 'pip', ''],
  ['facepalm', 'dad', ''], ['angryStomp', 'mina', ''], ['smugArms', 'mom', ''], ['sneak', 'pip', '', { dir: 1 }], ['victory', 'leo', ''], ['sleep', 'pip', ''],
];
const SETS_ROT = ['livingRoom', 'kitchen', 'pipRoom', 'minaRoom', 'backyard', 'classroom', 'patchPark'];
LIST.forEach(([name, who, sub, opts], i) => {
  const set = SETS_ROT[i % SETS_ROT.length];
  demo(1.5, name, sub || `${CAST[who].name} · ACT.${name}`, (ctx, lt, t) => {
    const a = { id: 'a', look: CAST[who], x: name === 'walk' || name === 'sneak' ? 360 : name === 'run' ? 760 : 540, y: 1460, s: 640, track: [[t - lt, name, opts || {}]] };
    const p = actorPos(Object.assign({ t }, a)), cam = shotCam('fs', { x: 540, y: 1460, u: 640 });
    stage(ctx, t, { set, cam: handheld(cam, t, 4), actors: [a], fg: true, opts: { sofaY: 1330 } });
  });
});
