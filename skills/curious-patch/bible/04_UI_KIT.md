# 04 · UI kit

Sheet: `sheets/out/04_ui_kit.jpg`. Code: `engine/web/ui.js`. All UI is screen space: call `SCREEN(ctx)` first. `lt` is the time since the element appeared, and every element animates itself from it.

Design language: **navy panel + gold stitch inset** (`cpPanel`), or the **light** version (cream + cobalt stitch) for phones, trades and quizzes. Buttons are chunky with a 3D lip (`uiBtn`).

| element | call | story job |
|---|---|---|
| Patch Notes | `patchNotes(ctx, lt, [[text, t0, 'new'|'fix'|'bug'|'nerf']], {version, known, x, y, w})` | states the rule (Act 1) and the change (Act 5). `nerf` draws a strike-through. `known: 1` = bug-hunt footer |
| HUD chip | `hudChip(ctx, label, value, {icon:'coin'|'heart'|'bug'|'star'})` | the one number that matters this episode ("FRIENDS ONLINE 0"). Legacy `counterHUD` maps to it |
| Quest tracker | `questTracker(ctx, lt, 'QUEST', item, n, total)` | the hero's goal, top-left |
| Chat log | `chatLog(ctx, lt, [[name, msg, col, t0]], {typing, lines, x, y, w})` | dialogue as game chat, the typing line shows hesitation |
| Phone | `phoneFrame(ctx, lt, {app, tab, x, y, tilt}, drawScreen)` | cream screen, cobalt case, gold patch sticker |
| Friends list | `friendList(ctx, lt, sx, sy, sw, [{look, name, status, online, best, btn}])` | loneliness / popularity beats |
| Notification | `notifyToast(ctx, lt, {look, title, body, accent, y})` | one line of story from off-screen, good for twists |
| Ban screen | `banScreen(ctx, lt, {who, reason, time, btn, y, dim})` | shakes in with a red stitch. Reason = the joke |
| Screen quiz | `quizCard(ctx, lt, {q, options:[[label,pct]], pick, reveal})` | participation, sets up the comment prompt |
| Trade window | `tradeWindow(ctx, lt, {with, withLook, you:[{label,draw}], them, value, accepted})` + `tradeBar` | the value bar *is* the joke (1 hug outweighs a sword) |
| Day card | `dayTitle(ctx, 'DAY 2', lt)` | a cobalt fabric patch whose stitches sew themselves on |
| Subscribe | `subscribeButton(ctx, x, y, lt, tClick)` + `cursor` | in-world: on click a patch gets sewn onto Pip (`patchMark`) |
| Comments | `commentsSheet(ctx, rows, lt, {count, y})` | pinned by @CuriousPatch, asks about the bug |
| Bug reveal | `bugReveal(ctx, lt, {x, y, r, label})` | end card: magnifier on the hidden bug |
| Stitch wipe | `stitchWipe(ctx, p)` | signature transition across a cut (p 0→1 over ~.4 s) |
| Pixel glitch | `pixelGlitch(ctx, 1, frame)` | "patch applied", exactly 3 frames, with the `glitch` sfx |
| Rewind | `rewindCard(ctx, lt, {stamp})` | final 0.4–1 s, loops to frame 1 |
| Also | `speech`, `dialogBox(who, str, k, {look})`, `countBadge`, `toast`, `modal`, `shopCard`, `playersList`, `patchMark`, `patchCoin`, `ladybug`, `uiBtn` | |

## Spacing & Readability rules (the QA gate checks these)
1. **No UI over eyes or mouth.** Panels go in the top 0–700 px or the bottom 1500+ px. Close-up faces sit at hy 600–760.
2. **Fixed Caption Safe-Band + Auto Quote Strip:** Captions stay in the lower-third band (`y` 1250–1780, never floating mid-frame). Stray `'` and `"` are stripped automatically by `main.js`.
3. **Strict Layer Z-Order:** Wall Decor (z=10) < Characters (z=40) < Foreground Blur (z=60) < Game UI & Chat Logs (z=80) < Captions (z=90) < Rewind Overlay (z=100).
4. **30px Minimum Mobile UI Font Rule:** Body text inside Patch Notes, Chat Log, Ban Screen, Friends, Trade Window, and Push Notifications must be at least 28–34px on 1080×1920 with high-contrast backing.
5. **Chest-Only Prop & Patch Zone:** Any animated patch, drawing, phone, or handheld prop must sit below `head_bottom + 25px` — never over a character's eyes or mouth.
6. Safe x range: 60–1020. Nothing important in the bottom 220 px (Shorts UI). At most 2 UI elements on screen at once. Numbers stay consistent across screens.
