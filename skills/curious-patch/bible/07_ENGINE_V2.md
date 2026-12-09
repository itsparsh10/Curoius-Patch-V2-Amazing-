# 07 · Engine V2: acting, camera, props, VFX

V2 changes how the characters move and how scenes are shot. The cast designs, palette, type and UI from bibles 01–04 stay exactly as they were. Every system below is a pure function of time (`t` = reel time, `lt` = time inside a shot), so any frame renders on its own, in parallel.

QA demos (rendered with this exact engine):

| demo | motion preview | stills |
|---|---|---|
| rig joints | — | `sheets/out/06_articulation.jpg` |
| action library (45 actions) | `lab/actions/actions.mp4` | `lab/actions/actions.sheet.jpg` |
| camera presets (19 shots) | `lab/camera/camera.mp4` | `lab/camera/camera.sheet.jpg` |
| prop interaction (10 demos) | `lab/props/props.mp4` | `lab/props/props.sheet.jpg` |
| story VFX (17 effects) | `lab/vfx/vfx.mp4` | `lab/vfx/vfx.sheet.jpg` |
| new locations | — | `sheets/out/11_world_v2.jpg` |

Rebuild a demo after an engine change: `cd lab/<name> && cat ../common/labkit.js body.js > web/shots.js && bash ../../engine/tools/preview.sh <name>.mp4`.

## File map (`engine/web/`, load order)
| file | what it adds |
|---|---|
| `lib.js` | `applyCam` with `pitch` (low/high angle parallax) and `sx/sy` shake, `vnoise`, `settle`, `pulse`, `layer()` (blur/tint groups) |
| `rig.js` | articulated rig: elbows, 6 hand shapes, arm IK, head yaw/nod/tilt, body yaw, back view, squash, eye targets, independent brows, eyelids, visemes, hair lag, hand matrices |
| `actions.js` | `ACT` library, `perform(track, t)` blending, `actor()`, `actorPos()` |
| `env.js` | the original 6 sets (unchanged API) |
| `camera.js` | `shotCam` presets, `camKeys`, `punch`, `shakeCam`, `handheld`, `follow`, `stage()`, `povDevice`, `otsShoulder`, `atMatrix`, `lerpMatrix`, set registry |
| `world2.js` | 6 new sets, `doorway`, `blanketFG`, `shelfRow`, registers all 12 sets |
| `props.js` | old props + `deleteRemote`, `homework`, `sockProp`, `tabletProp`, `gameScreen`, `screenTimeScreen`, `messItem`/`drawMess`/`PIP_MESS`, `upright()` |
| `ui.js` | unchanged brand UI kit |
| `fx.js` + `vfx.js` | particles + story VFX (`reticle`, `pixelDissolve`, `shockwave`, `poof`, `comicBurst`, `impactFlash`, `alarmLight`, `spotlight`, `iceBlock`, `smear`, `duplicate`, `slamText`, `counterChip`, `contactShadow`, `fallBounce`, `ramp`) |

Tools (`engine/tools/`): `make.sh` (full build), `preview.sh` (silent motion preview, no voice needed), `shotsheet.sh` (one numbered still per shot + mobile-size sheet), `snaps.sh` (one still per beat), `qa.js` (background orientation, foreground obstruction, and caption-to-shot continuity checks), `render.js` (stills / segments / cues / spans).

## 1. The rig
`drawAvatar(ctx, {look, x, y, s, t, pose, face, yaw, headYaw, tilt, nod, lean, squash, bob, back, flip, lookAt, holdL, holdR, out, still})`
- **pose** `{aL, aR}` shoulder swing (0 = hanging, + = outward) · `{eL, eR}` elbow fold (+ = forearm folds toward the body) · `{lL, lR}` legs · `{hL, hR}` hand: `fist open point grip thumb flat`.
- **IK**: `{ikR: [x, y, elbowDir]}` puts the right palm at a point in body units (origin = feet, y up is negative; face ≈ `[.06, -.78]`, chest ≈ `[.1, -.5]`, hip ≈ `[.25, -.38, -1]`). The shoulder lifts automatically for high targets. `ikRw` (0..1) blends IK with FK. `front: 'L'|'R'|'both'` draws that arm over the head (hands on the face).
- **head**: `headYaw` (-1..1) turns the face to three-quarter (side panel + ear + feature shift), `nod` pitches it, `tilt` rolls it. `yaw` turns the body (foreshortened torso, far arm behind). `back: true` draws the back (over-the-shoulder shots).
- **face** (on top of the V1 presets): `look:[x,y]` or `lookAt:[x,y]` (world target), `bL/bR` brow raise, `bAL/bAR` brow angle, `lid` (0..1 eyelid close), `wideK`, `talk` (aligned loudness → open / round / wide mouth shapes).
- **props in hand**: `holdR(ctx, u)` draws in hand space (origin = palm, +y = along the forearm). Call `upright(ctx)` inside it to keep a prop screen-aligned. A `grip` hand redraws the thumb over the prop. `out: {}` receives `handL`, `handR`, `head` canvas matrices for hand-offs.

## 2. Actions (`actions.js`)
Write what a character does as a **track** in reel time and let `perform()` blend each change over 0.16 s:
```js
const p = { id: 'pip', look: CAST.pip, x: 700, y: 1480, s: 600,
  track: [[t0, 'gaming'], [t0 + .45, 'bigGasp'], [t0 + 1.2, 'reach', { dir: 1 }]], talk: say(t, 8) };
```
| group | actions |
|---|---|
| idle / talk | `idle talk nod headShake lookAround breathe sleep` |
| physical | `walk run runInPlace jump fall sit stumble sneak` (walk/run/sneak move with `dx`, `{dir, speed, keep}`) |
| objects | `holdPhone tapPhone gaming holdOut holdRemote aim buttonPress pickUp drop reach grab throwIt` |
| reactions | `doubleTake recoil gasp bigGasp cry embarrassed sad shrug think panic` |
| family | `point pointAtViewer scold hipsAngry highFive hug wave cheer fistPump` |
| comedy | `facepalm angryStomp smugArms victory` |
Every action has anticipation and settle built in (`settle()`, `backOut`). Face fields in an action are defaults; the actor's own `face` overrides them. Add an action by adding a function to `ACT`. It must depend only on `(lt, o, t)`.

## 3. Camera + stage (`camera.js`)
```js
const outs = stage(ctx, t, { set: 'pipRoom', opts: { mood: 'night' },
  cam: punch(shotCam('ms', pos(p, t)), lt, .45, .2),     // preset framed on an actor
  actors: [p, m], under: c => drawMess(...), over: (c, outs) => reticle(...),
  focus: { bg: 6, actors: 0, fg: 0 }, mood: ['night', .4] });
```
Draw order: set BG (parallax .1–.75, `focus.bg` blur) → `under` (floor props) → actors (sorted by y) → `over` (props in front, hand-offs) → set FG (parallax 1.3, `focus.fg` blur) → mood grade → screen space.

| preset | use it for |
|---|---|
| `ecu` | fear, shock, the hook |
| `cu` | emotion, a single line |
| `mcu` | conversation |
| `ms` | gesture + face (the default) |
| `fs` | an action head to toe |
| `wide` / `establishing` | where we are, room-scale jokes |
| `two` (`{b: other}`) | a relationship, hand-offs |
| `ots` (`{side}`) + `otsShoulder()` | one character watching another |
| `insert` (`{size}`) | a prop that changes the story |
| `low` | power (Mom with the remote) |
| `high` | feeling small |
| `dutch` | something is wrong |
| `povDevice()` | what the character sees on a screen |
Modifiers: `camKeys(lt, [[0, camA], [d, camB]])` for a move, `punch()` for a reaction punch-in, `shakeCam()` for impacts, `handheld()` for drift, `follow()` for tracking. Rack focus: animate `focus.actors` / `focus.fg`. UI and captions stay in screen space.

## 4. Props
- Hold: `holdR: (c, u) => { upright(c); deleteRemote(c, u * .3, { press, undo, glow, screen }); }`
- Hand-to-hand: in `over(c, outs)`, `c.setTransform(lerpMatrix(outs.mom.handR, outs.pip.handR, ease(k), lift))` while neither actor holds it.
- Pick up / drop: draw the prop in `under` until the grab time, then in `holdR`. After release use `fallBounce(lt, y0, floorY, {e, spin})` + `contactShadow()`.
- Destroy / rebuild: `pixelDissolve(ctx, k, drawFn, box, {rebuild})`. Rooms: `drawMess(ctx, PIP_MESS, t, id => state)` where state is `k` or `{k, rebuild: true}`.
- Occlusion: anything drawn in `over` or the set FG sits in front of actors (`blanketFG`, desks, counters).

## 5. VFX rules
An effect must show a story event: lock-on before a delete, cells peel when something is deleted, a blue wave when something comes back, a dust cloud when something lands, smoke when something transforms. Flashes are single, ≤ 0.6 alpha, ≤ 0.15 s. `alarmLight` pulses at 0.8 Hz. Never strobe.

## 6. V2 production rules (these replace the V1 pacing rules where they differ)
- 35–42 s, at most 45 s. **10–14 beats, 25–32 shots**, typical shot 0.8–1.6 s. An emotional hold can run 2.5–3 s.
- Meaningful action inside 0.5 s. Premise readable by 2 s, with the sound off.
- A beat is not a shot: one beat gets 2–4 shots (wide → insert → reaction). A caption change is not a shot change.
- Interfaces are intercut with hands and faces. No UI-only composition longer than 1.2 s.
- Every episode adds **at least one story-specific prop** with its own behaviour (Ep 2: the delete remote).
- No mid-story subscribe segment. No day cards unless days matter. h0llow and the bug hunt are optional: use them only when they serve the story.
- Natural voice speed (no 1.15× masters). 1080×1920, 30 fps, −14 LUFS.
- QA gates, in order: articulation sheet → camera sheet → props demo → VFX demo → `FROM=0 TO=5 preview.sh` (first 5 s, watched muted) → `shotsheet.sh` (faces, hands, UI collisions, mobile sheet) → alignment printout → full `make.sh` → watch it at 1× → ship.
