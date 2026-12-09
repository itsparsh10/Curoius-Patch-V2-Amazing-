# 06 · Production: one episode, start to finish

> **V2 overrides:** pacing (25–32 shots, 0.8–1.6 s each), the subscribe and day-card rules, and the QA gate order are in `bible/07_ENGINE_V2.md §6`. Where this file and bible 07 disagree, bible 07 wins. The reference V2 episode is `reels/ep02_mom_delete/` (timeline.json → web/shots.js).

## Episode folder (copy `episode_template/`)
```
<episode>/
  timeline.json        ← the plan: every beat with time, set, mood, shot, cast faces, UI, sfx, caption, snap time
  script.json          ← voiceover, one sentence per entry
  audio/vo.wav         ← the take (make.sh converts any mp3/m4a)
  web/shots.js         ← THE EDIT (the only code you write)
  web/words.js amp.js  ← written by align.py, never edit
  snaps/               ← one still per beat (snaps.sh)
  <episode>.snaps.jpg  ← beat contact sheet, the QA gate looks at this
  <episode>.mp4 / .sheet.jpg
```

## timeline.json
Write it **before** shots.js. V2 schema (see `reels/ep02_mom_delete/timeline.json`): `beats[]` = {id, act, t0, t1, shots[]} and `shots[]` = {n, t0, t1, camera, action, vfx, acting, vo, snap}. Plus top-level `story_prop` and `voices`. 10–14 beats, 25–32 shots for 35–42 s. The V1 per-beat form below still works with snaps.sh:
`{id, act (1–5), t0, t1, location, mood, shot: close-up|medium|wide|phone, cast: {who: "pose, face"}, ui: [...], sfx: [...], caption, snap}`.
Top level: `title, emotion, want_vs_risk, bug {where, what, label}, hollow {where, s}, patch_notes_version`.
Once the voice is aligned, set each beat's `t0` to the word that starts it and switch `T('id')` in shots.js to `at('word', n)`.

## The 13 steps
1. **Research (15 min):** 2–3 new competitor uploads plus your own comments, for relatable themes.
2. **Emotion first:** pick one feeling (ignored, sibling loyalty, regret, a busy parent).
3. **Want vs risk:** what Pip wants, and what he could lose emotionally.
4. **3 hooks:** write three 0–3 s openers and pick the one that makes a visual question (a face + one word + a UI element).
5. **Script, 125–140 words:** Hook (0–4) → Setup (4–12) → Escalation (12–28) → Emotional turn (28–38) → Resolution + twist + loop (38–46).
6. **Scene + UI list:** 4–5 sets from bible/03, 2–3 UI elements from bible/04, plus the bug and the h0llow spot.
7. **Acting sheet:** a face for every beat, changing at least every 1.5 s. The speaker gets `talk`.
8. **Camera + depth:** about 70% locked camera with FG depth. Zoom only on realisations. Close-ups for emotion, wides for jokes.
9. **Voice:** user-supplied voiceover recording (no speaker labels). Trim pauses over 0.13 s. `align.py` → words.js.
10. **Sound:** upbeat bed → soft piano on the turn → 1 s silence before the twist. A UI sound on every click.
11. **QA gate:** `bash engine/tools/snaps.sh`, then check `<episode>.snaps.jpg`:
    - [ ] no UI over eyes or mouth · captions in lower-third safe band (`capY`), no stray quotes
    - [ ] strict layer z-order (wall decor < chars < FG blur < UI/chat < captions < rewind)
    - [ ] 30px minimum mobile UI body font with high-contrast backing
    - [ ] chest-only prop & patch zone (animated patches/props below `head_bottom + 25px`)
    - [ ] pre-render character scale floor on wides/2-shots (heads near midpoint, <25% empty floor)
    - [ ] numbers and Patch Notes consistent from beat to beat
    - [ ] the bug is visible in 3+ beats · h0llow appears once
    - [ ] brand palette only, no blacklisted outfit or name (bible/01)
    - [ ] no beat longer than 1.6 s without a cut, punch-in or pop-up
12. **Packaging:** title under 65 characters, 1–2 emoji, cover = the hook frame or the emotional climax. Pin "Did you find the bug? 🐞".
13. **Post-mortem (14 h):** log Viewed %, APV, subs and top geography, then change one variable next time.

## Commands
```bash
SKILL=skills/curious-patch; export NODE_PATH=kit/node_modules
cp -R $SKILL/episode_template reels/<episode>        # new episode
cd reels/<episode> && bash ../../$SKILL/engine/tools/snaps.sh      # beat stills + sheet (no audio needed)
bash ../../$SKILL/engine/make.sh . ~/Downloads/take.mp3            # full build: align, mix, render, mux
python3 -m http.server   # then open /web/index.html?t=12.3 for one frame
```
Re-render the design sheets after changing the engine: `cd $SKILL/sheets && NODE_PATH=../../../kit/node_modules node render_sheets.js`.
