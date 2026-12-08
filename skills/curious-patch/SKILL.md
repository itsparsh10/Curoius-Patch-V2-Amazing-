---
name: curious-patch
description: Makes a 9:16 "What if..." Roblox-style story Short in the Curious Patch house style. Uses the locked cast (Pip, Mina, Mom, Dad, Leo, Nana, Button the dog, the mystery h0llow), the house on Patch Lane plus the in-game world Patch Park with blurred foreground depth, a custom stitched UI kit (Patch Notes, chat log, friends phone, ban screen, quiz, trade window, sewn day cards, bug hunt, stitch wipe, pixel glitch, rewind), and a 5-act emotional structure. Use when the user asks for a Curious Patch episode, a Roblox story reel in their own brand, or wants to change the cast, world or UI design sheets.
---
# /curious-patch

The brand layer on top of the `roblox-story` pipeline: same voice alignment, audio mix and parallel renderer, with a new rig, world and UI.

**Read these before you write anything (they are short):**
1. `bible/01_BRAND.md`: palette, type, the competitor blacklist
2. `bible/02_CAST.md`: who everyone is, chemistry rules, face/pose API
3. `bible/03_WORLD.md`: sets, the depth rule, mood, bug hunt
4. `bible/04_UI_KIT.md`: every UI call + spacing rules
5. `bible/06_PRODUCTION.md`: folder layout, timeline.json, the 13 steps, QA gate
6. `bible/05_REFERENCE_GAP.md`: what the competitor does and why each rule exists

**Look before you build:** `sheets/out/*.jpg` are rendered with this exact engine (00 reference gap · 01 cast · 02 acting · 03 world · 04 UI kit · 05 sample frames). `sheets/sheets.js → SHEETS['05_sample_frames']` contains a working draw function for every beat type. Copy from it.

## Make an episode
```bash
SKILL=skills/curious-patch; KIT=kit; export NODE_PATH="$KIT/node_modules"
cp -R $SKILL/episode_template reels/<name>          # 1. folder (must not exist)
# 2. write timeline.json (beats) + script.json (voiceover) and show them to the user first
cd reels/<name> && bash ../../$SKILL/engine/tools/snaps.sh    # 3. one still per beat -> <name>.snaps.jpg, fix overlaps here
bash ../../$SKILL/engine/make.sh . <voice.mp3 | kokoro>       # 4. align -> cues -> mix -> render -> mux -> <name>.mp4
```
Then switch `T('id')` timings in `web/shots.js` to `at('word', n)` once `web/words.js` exists, re-run snaps, check the QA gate in bible/06, and run make.sh again (`AUDIO_ONLY=1` for sound-only changes).

## Hard rules
- Only the `CAST`, sets and UI in this skill. Never the blacklisted outfits or usernames (bible/01).
- Every shot: set → `applyCam` → characters → `<set>FG` → `moodGrade` → `SCREEN` + UI.
- Something changes at least every 1.6 s. Close-ups for emotion, wides for jokes.
- No UI or caption over eyes or mouth (`return { capY }` to move captions).
- One emotional turn (Act 4, night grade), one Bug Hunt bug in 3+ shots, one h0llow cameo, end on `rewindCard`.
- Everything depends only on `t`. No state between frames.
- Change the engine in `engine/web/` only, then re-render the sheets (`cd sheets && node render_sheets.js`) and look at them.
