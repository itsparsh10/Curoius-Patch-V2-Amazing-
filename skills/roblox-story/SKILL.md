---
name: roblox-story
description: Makes a 9:16 "What if..." Roblox story Short (45 to 60 s) in the flat cartoon style of the big Roblox story channels - blocky Roblox avatars with thick ink outlines and huge expressive faces, cosy cartoon rooms and a bright Roblox outdoor world, DAY 1 / DAY 2 titles, a live Robux counter, game UI pop-ups (subscribe button, purchase card, disconnected modal, comments sheet), coin bursts, glitch, speed lines, punch-in cuts and whips, and bold 1-2 word captions with coloured keywords, all lip-synced and timed to the user's voiceover word by word. Use when the user runs /roblox-story or asks for a Roblox story reel, a "what if" Roblox Short, or wants a video like the Roblox reference Shorts, with or without their own voiceover.
---
# /roblox-story
```
┌──────────────────────┐
│ ☰ 💬       [R$ 75,000]│  Robux counter (rolls up / drops on story beats)
│      DAY 3           │  chunky yellow day title with a swoosh
│   ▄███▄   [SUBSCRIBE]│  game UI pops: subscribe, shop card, modal, comments
│   █◕ ◕█   ✦  ⬡ ⬡     │  big-face blocky avatars, coins, sparkles, glitch
│   █▀▀▀█  everyone    │  1-2 word captions, keyword colours, pop-in
│   ▓▓ ▓▓   who        │  rooms with sofa / bedroom / kitchen, Roblox town
└──────────────────────┘
```
The style is drawn in Canvas 2D, not 3D: that is what the reference channels use (flat vector, cel-shaded blocks, ink outlines). A worked example comes with it: `engine/template` is a finished 47 s reel, "What if every time Mom counted to three, you got 1,000 Robux?" (24 shots). Not affiliated with Roblox Corporation; every character, coin and UI element is drawn in code.

## First use
This skill's folder is the "Base directory" shown when it loads.
```bash
SKILL_DIR="<base directory of this skill>"; ENGINE="$SKILL_DIR/engine"
KIT=$(python3 -c 'import os,sys;print(os.path.realpath(os.path.join(sys.argv[1],"..","..","kit")))' "$SKILL_DIR")
[ -d "$KIT/node_modules/playwright" ] || bash "$KIT/setup.sh"
[ -x "$KIT/.venv/bin/python" ] && [ -d "$KIT/models" ] || bash "$KIT/setup.sh" --voice   # word timings, ~1 GB once
PY="$KIT/.venv/bin/python"; export NODE_PATH="$KIT/node_modules"
```
Needs ffmpeg, Node 18+, Python 3.9+.

## A reel is one folder
- `script.json`: the voiceover, one sentence per entry. Spell numbers the way they should show on screen (`"1,000"`, `"2.99!"`).
- `audio/vo.wav`: the voice (make.sh converts and trims whatever you give it).
- `web/shots.js`: **the edit.** `CAPTION_STYLE`, `HUD` (the Robux track), `CUES` (sound effects) and the `SHOTS` list.
- `web/words.js`, `web/amp.js`: written by `align.py` (word times, voice loudness per frame for lip sync). Don't edit.
- Engine libraries, copied in: `lib.js` (easing, `kf`, camera, `at()`), `rig.js` (avatars), `env.js` (sets), `props.js`, `ui.js` (game UI), `fx.js` (effects), `main.js` (transitions, glitch, HUD, captions).

## Steps
1. **Script.** If the user gives a voiceover, transcribe it first (`"$PY" "$KIT/words.py" <file>`) and use those exact words as `script.json`. Otherwise write one: a "What if..." hook with a reward or rule, `Day 1 / Day 2 / Day 3 / Day 4` escalation, a twist where the rule backfires, one "everyone who subscribes gets..." beat, a "Comment X if..." line, and a 1-2 line punchline that loops back to the hook. About 2.2 words a second: 100 to 130 words for 45 to 58 s. Short sentences; characters' lines are their own sentences. Show it to the user before animating.
2. **Folder.** `cp -R "$ENGINE/template" <reel>` (`<reel>` must not exist), then replace `script.json`.
3. **Voice + timings.** `cd <reel>`, convert the take (`ffmpeg -y -i <take> -ac 1 -ar 44100 audio/vo.wav`), then `"$PY" "$ENGINE/tools/align.py"`. It prints every word with its time. Free voice instead: `bash "$ENGINE/make.sh" <reel> kokoro` once.
4. **Shots.** Rewrite `web/shots.js`. Keep the header blocks and replace the shots:
   - Time everything with `at('word', n)` (start of the n-th occurrence) and `LINE(i)`, never raw seconds, so a re-recorded take re-times itself. A word with a typo in `at()` throws an error with the word in it.
   - One shot per sentence or beat, mostly 1 to 3 s, cutting about 0.08 s before the first word. Hook in action on frame 1.
   - `SHOTS.push({start, end, tr, draw(ctx, lt, t)})`: `lt` is time in the shot, `t` is reel time. `tr` is the transition out: `'cut'` (every cut lands with a small punch-in), `'whip'`, `'zoom'` or `'flash'`. `draw` may return `{shake, glitch, flash, hud: false, capY, capHide, ui}`.
   - Pattern of a shot: `const c = cam(lt, zoomFrom, zoomTo, dur)`, draw a set (`livingRoom`, `bedroom`, `kitchen`, `robloxWorld`, `sunburst`), `applyCam(ctx, c, 1)`, draw characters, then `SCREEN(ctx)` and the UI on top.
   - Characters: `drawAvatar(ctx, {x, y, s, look: CAST.kid, t, pose, face, tag, hold})` (x, y = feet; s = full height) or `bust(ctx, look, t, {hy, s, pose, face})` for a close-up with the head centred at `hy`. Casts: `kid, mom, dad, friend, girl, noob, cool` (add your own: skin, shirt, shirt2, pants, shoes, hair `kid|bun|dad|spiky|beanie|pigtails|none`, hairCol, band, logo `bolt|heart`, mustache, pearls, lashes, shades). Poses: `idle wave armsUp cheer hips point pointFwd crossed hold shrug panic sit`, `walkPose(t)`, or `{aL, aR, lL, lR}` in radians; `lerpPose(a, b, k)`. Faces: eyes `normal wide angry sad happy closed squint star dizzy robux`, mouth `smile smug flat frown wavy zip o scream open grin laugh tongue openSad`, brows `angry sad up one`, plus `tears, sweat, blush, anger, look:[x,y]`. They blink on their own.
   - Lip sync: whoever is speaking gets `face: {talk: talk(t, s0, s1)}`. The narrator's lines get no talk.
   - UI and effects: `dayTitle`, `countBadge`, `speech`, `dialogBox`, `subscribeButton`+`cursor`, `shopCard`, `modal`, `commentsSheet`, `playersList`, `topIcons`, `toast`, `stamp`, `exclaim`, `bulb`; `coinBurst`, `coinRain`, `sparkles`, `confetti`, `impactStar`, `speedLines`, `dust`, `streaks`, `glow`. Props: `chalkboard`, `router`, `plug`, `chocolate`, `tablet`, `cushion`, `door`, `goldMansion`, `spawnPad`, `sofa`.
   - `HUD.track` is a list of `[time, value]`; the counter rolls between them and pulses while it changes. `HUD.label` renames it (`'FOLLOWERS'`, `'BURGERS'`).
   - `CAPTION_STYLE.colors` maps a word to its caption colour; `upper` lists words shown in capitals. Keep 3 to 5 colours: gold for money, cyan for numbers, red for danger, green for wins, pink for Mom, purple for secrets.
   - Sound: `cue(time, name, gain)`. Names: `pop impact coins cash whoosh whooshUp boing title slowmo chalk click purchase sparkle ding glitch crash stamp unplug error sad crunch record doorSlam`. Whips and zooms get a whoosh automatically. Add new sounds as `s_<name>()` in `tools/audio.py`.
   - Everything must depend only on `t` (no state between frames): shots render in parallel from any frame.
   - Keep faces and key UI out of the caption band (y 1150 to 1350) unless the reference does it on purpose, and inside x 60..1020.
5. **Stills.** From the reel: `node "$ENGINE/tools/render.js" stills 1.0,4.2,9.5,...` writes `stills/`. Tile them (`ffmpeg -pattern_type glob -i 'stills/s_*.jpg' -vf scale=360:-1,tile=6x2 -frames:v 1 sheet.jpg`) and look at one still per shot. Fix overlaps before a full render.
6. **Build.** `bash "$ENGINE/make.sh" <reel>` (keeps `audio/vo.wav`; pass a file to replace it). It aligns words, exports cues, mixes music + SFX under the voice, renders shots in parallel (`WORKERS=6`), and writes `<reel>/<name>.mp4` (1080x1920, 30 fps, -14 LUFS) and `<name>.sheet.jpg`. About 2 to 4 minutes for 50 s. `AUDIO_ONLY=1` remixes sound only; `MUSIC=0.15` sets the music level.
7. **Hand over** the mp4 path.

Live preview: `python3 -m http.server` in the reel, open `/web/index.html` and click to play with the voice, or `/web/index.html?t=12.3` for one frame.

## Style (from the reference channels)
- Every 1-3 s something changes: a cut, a punch-in, a pop-up, a counter roll. Never hold a static frame.
- Close-ups dominate: a head fills a third of the frame, the face does the acting (star eyes for money, tears for loss, anger mark + squint for Mom). Wide shots are for places (the Roblox town, the crowd, the mansion).
- Rooms are warm and flat (cream wallpaper, teal wainscot, purple sofa); the game world is saturated blue sky, block buildings, green baseplate. Hype beats go on a rotating sunburst.
- Captions: Montserrat Black, white with a thick dark outline and shadow, 1-2 words, punctuation kept, keywords coloured, pop-in with overshoot.
- Numbers are characters: count badges, the Robux counter, toasts like `+50,000`.
- The ending loops: the last line pays off the hook and the reel cuts on the action.
