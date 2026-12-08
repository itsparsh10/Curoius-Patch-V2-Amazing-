---
name: roblox
description: Makes a 3D Roblox-style animated reel (9:16) with studded plastic worlds, blocky outlined characters (CAST, POSES, EXPR), eye saccades, blinking, and live voiceover lip-sync in Three.js. Supports both quick 4-second world/character builds (like /minecraft) and full voiceover-timed multi-shot story reels (like the reference Roblox Shorts). Use when the user runs /roblox or asks for a Roblox-style 3D animation, Roblox "what if" story reel, or blocky Roblox world build.
---

# /roblox

```
┌──────────────────────┐
│    ☁      ☁     🪙1K │  studded Roblox sky, drifting clouds, Robux HUD
│      block by block  │  bold outlined Inter Tight captions
│    ╔══════════╗      │  starter Roblox house builds part by part
│    ║ ▣  🚪  ▣ ║      │  red plastic roof, glowing windows, obby tower
│    ╚══════════╝  🐕  │  3D CAST character + Noob / Dog with outlines
│  ░░░░░░░░░░░░░░░░░░  │  studded green baseplate & spawn plaza
└──────────────────────┘
```

Replaces `/minecraft`'s voxel style with a vibrant 3D **Roblox studded plastic world** and **full 3D conversions of the 15+ CAST characters, 13 POSES, 18 EXPR expressions, Noob, and Dog** with crisp dark outlines, blinking, eye saccades, and voiceover lip-sync.

## First use
This skill's folder is `<base directory of this skill>` (`skills/roblox`).
```bash
SKILL_DIR="<base directory of this skill>"
KIT=$(python3 -c 'import os,sys;print(os.path.realpath(os.path.join(sys.argv[1],"..","..","kit")))' "$SKILL_DIR")
[ -s "$KIT/vendor/gsap.min.js" ] && [ -d "$KIT/node_modules/three" ] || bash "$KIT/setup.sh" --voice
```
Needs `ffmpeg`, `Node.js 18+`, and `Python 3.9+` (`kit/.venv` + `kit/models` for voice/lip-sync).

---

## Mode 1 — Quick 4 s Roblox Build (mirrors `/minecraft`)
1. **Words.** Pick a short build line and a punchy payoff (`["block by block", "ROBLOX!"]`).
2. **Spec.** Write `<name>.roblox.json`:
```json
{
  "lines": ["block by block", "ROBLOX!"],
  "character": "hero_gamer",
  "partner": "noob",
  "dog": "crown",
  "pose": "asym_point_wave",
  "expr": "happy",
  "payoff_pose": "celebrate_arms_up",
  "payoff_expr": "star",
  "robux": 1000
}
```
- **`character` / `partner`**: any key from `CAST`: `hero`, `hero_gamer`, `mom`, `dad`, `sister`, `pip`, `baby`, `grandma`, `grandpa`, `friend_afro`, `friend_spiky`, `friend_blonde`, `friend_buns`, `friend_cool`, `teacher`, `noob`.
- **`dog`**: `true`, `false`, or `"crown"`.
- **`pose` / `payoff_pose`**: `idle_casual`, `hold_prop_center`, `hold_chips`, `crossed_arms`, `facepalm`, `back_view`, `asym_point_wave`, `hands_on_hips_scold`, `panic_run`, `celebrate_arms_up`, `walk_cycle`, `peek_door`, `sit`, `slump`.
- **`expr` / `payoff_expr`**: `happy`, `smile`, `laugh`, `smug`, `shock`, `panic`, `star`, `puppy`, `dizzy`, `creepy_smile`, `bloodshot`, `zombie`, `cry`, `sob`, `rage`, `angry`, `deadpan`, `sleep`.
- **`prop`**: optional `"chips"`, `"moon"`, or `"tablet"`.
- **`hold`** (optional): extra seconds at the end. **`out`** (optional): output `.mp4` path.
3. **Build.** Run `python3 "$SKILL_DIR/build.py" <spec.json>` (or `--snap 2.9` for a quick PNG check).
4. **Check** `<name>.roblox.sheet.jpg`: character, house, Robux HUD, and captions sit inside the red Instagram safe frame.

---

## Mode 2 — Full Voiceover-Driven Roblox Story Reel
Use this whenever the user provides a **voiceover file** (`.m4a`/`.mp3`/`.wav`) or a **"What if..." Roblox story script**.

1. **Copy the engine** into a new project folder (`<reel>`):
   ```bash
   cp -R "$SKILL_DIR/engine" <reel>
   ```
2. **Script & Voiceover.**
   - Write `<reel>/script.json` as a list of sentences (~2.5 words/sec, ~120–150 words for 50–58 s).
   - Either pass the user's voiceover file to `make.sh` or let Kokoro generate it:
     ```bash
     PY="$KIT/.venv/bin/python"
     # Option A (user audio): ffmpeg -y -i <take.m4a> -ac 1 -ar 44100 <reel>/audio/vo.wav
     # Option B (Kokoro TTS): (cd <reel> && "$PY" "$SKILL_DIR/../stick-figure/engine/tools/tts_kokoro.py" am_michael 1.15 && cp audio/vo_kokoro.wav audio/vo.wav)
     ```
3. **Timings & Captions.**
   ```bash
   (cd <reel> && "$PY" "$KIT/words.py" audio/vo.wav script.json && "$PY" "$SKILL_DIR/engine/captions.py" audio/vo.words.json)
   ```
   Paste the printed `CAPTIONS` and `DURATION` into `<reel>/src/shots.js`.
4. **Shots (`<reel>/src/shots.js`).**
   - Import `makeRobloxActor, updateRobloxActor, makeNoob, makeDog, updateDog` from `./roblox_rig.js` and `buildRobloxWorld, buildInteriorRoom, makeRobuxCoin` from `./roblox_world.js`.
   - Plan a shot cut every **2–3.5 s** on story beats (`DAY 1`, `DAY 3`, `DAY 5`, hook, twist, CTA).
   - Pass `talkAmp: amp` (the 3rd argument of `update(lt, t, amp)`) to whichever character is speaking for live RMS lip-sync.
   - Return `{ robux, day, impact }` from `update(lt, t, amp)` to drive the top-right Robux counter, `DAY` header, and comic impact pops.
5. **Stills Check.**
   ```bash
   (cd <reel> && NODE_PATH="$KIT/node_modules" node render.mjs stills 1.0,3.2,5.5,8.2 stills)
   ```
   Inspect `stills/*.png` before running the full render.
6. **Render Final Reel.**
   ```bash
   bash "$SKILL_DIR/engine/make.sh" <reel> [kokoro | path/to/vo.m4a]
   ```
   Outputs `<reel>/<name>.mp4` (1080×1920, 30 fps, `-14 LUFS` audio with ducked music + SFX) and `<reel>/<name>.sheet.jpg`.

## Taste
- Keep characters chunky, bright, and outlined (`#1A111E`). Never detach arms from shoulders or legs from hip sockets.
- Keep captions 1–3 words, bold uppercase/title hooks with gold/cyan/red keyword highlights, inside Instagram's safe area (`x: 100..980`, `y: 220..1500`).
- Every block, stud, character face, and chest garment is generated procedurally in code—no external copyrighted textures needed.
