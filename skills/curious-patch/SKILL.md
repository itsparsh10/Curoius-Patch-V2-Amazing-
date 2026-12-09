---
name: curious-patch
description: Makes a 9:16 "What if..." Roblox-style story Short in the Curious Patch house style with Engine V2 - the locked cast (Pip, Mina, Mom, Dad, Leo, Nana, Button the dog, h0llow) on an articulated rig (elbows, hand shapes, arm IK, head turns, back view, eye targets, visemes) driven by a 45-action library; a cinematic camera (ECU/CU/MS/FS/two-shot/OTS/device POV/insert/low/high/dutch/tracking/punch-in/rack focus) through layered sets; physical props (hold, press, pick up, drop with bounce, hand-to-hand transfer, pixel delete/rebuild); story VFX; 12 locations; and the stitched UI kit, timed to your voiceover. Use when the user asks for a Curious Patch episode, a Roblox story reel in their own brand, or wants to change the cast, world, animation engine or design sheets.
---
# /curious-patch (Engine V2)

The brand layer on top of the `roblox-story` pipeline: same voice alignment, audio mix and parallel renderer, with a new rig, actions, camera, props, VFX, world and UI.

**Read these first (they are short):**
1. `bible/07_ENGINE_V2.md`: **how to animate.** Rig, actions, camera presets, `stage()`, props, VFX, V2 pacing rules and QA gates.
2. `bible/02_CAST.md`: who everyone is, chemistry rules.
3. `bible/01_BRAND.md`: palette, type, the competitor blacklist.
4. `bible/03_WORLD.md` + `sheets/out/11_world_v2.jpg`: locations, the depth rule, mood.
5. `bible/04_UI_KIT.md`: UI calls + spacing rules (intercut UI with faces and hands).
6. `bible/06_PRODUCTION.md`: folder layout, timeline schema, the 13 steps.
7. `bible/05_REFERENCE_GAP.md`: what the competitor does and why each rule exists.

**Look before you build.** Design sheets are in `sheets/out/` (00–06, 11). Motion demos are in `lab/{actions,camera,props,vfx}/*.mp4`. **`reels/ep02_mom_delete/web/shots.js` is the reference V2 episode**: 33 shots, each one a working pattern to copy (insert with thumb press, low-angle power shot, OTS, device POV, hand-to-hand transfer, falling props, pixel delete and rebuild).

## Make an episode
```bash
SKILL=skills/curious-patch; export NODE_PATH=kit/node_modules; PY=kit/.venv/bin/python
mkdir reels/<name> && cd reels/<name>                       # 1. folder
# 2. write script.json (exact words of your voiceover) + timeline.json beats and show the script to the user first
ffmpeg -y -i <take.mp3> -ac 1 -ar 44100 audio/vo.wav       # 3. convert your voiceover recording
$PY ../../skills/roblox-story/engine/tools/align.py audio/vo.wav    #    word timings -> web/words.js, web/amp.js
# 4. write web/shots.js (copy patterns from ep02); time everything with at('word', n)
bash ../../$SKILL/engine/tools/shotsheet.sh                 # 5. one still per shot -> <name>.shots.jpg (+ mobile sheet)
FROM=0 TO=5 bash ../../$SKILL/engine/tools/preview.sh first5.mp4   # 6. watch the opening muted
bash ../../$SKILL/engine/make.sh .                          # 7. align -> cues -> mix -> render -> mux -> <name>.mp4
```
You can also pass your recording directly to `make.sh . take.mp3` after writing `script.json` with the exact words. Long renders: run make.sh in the background (`nohup … &`) and poll the log. Segment scratch files go to `$TMPDIR`, not the iCloud folder.

## Hard rules
- Only the `CAST`, sets and UI in this skill. Never the blacklisted outfits or usernames (bible/01).
- Characters **act**. Every actor gets a `track` of actions, never a frozen pose. The speaker gets `talk`.
- 25–32 shots for ~38 s, cut every 0.8–1.6 s. A beat gets several angles. Something meaningful happens before 0.5 s.
- Every camera choice has a reason (bible/07 table). Every effect shows a story event. No strobing.
- Props live in hands (`holdR`), on the floor (`under`) or in flight (`over`), never floating.
- No UI or caption over eyes or mouth (`return { capY }`). No UI-only shot longer than 1.2 s.
- No mid-story subscribe, no forced day cards, h0llow or bug hunt.
- Everything depends only on `t`. No state between frames.
- Change the engine only in `engine/web/`, then re-render the sheets and lab demos and look at them, in motion as well as stills.
