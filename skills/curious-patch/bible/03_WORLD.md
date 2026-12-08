# 03 · World

Sheet: `sheets/out/03_world.jpg`. Code: `engine/web/env.js`.

The audience should learn **one house by heart**, the house on Patch Lane, plus **one game world**. Don't invent new rooms per episode. Dress the existing ones instead.

| set (bg / fg) | what's in it | default use |
|---|---|---|
| `livingRoom` / `livingRoomFG` | sage stripes, white wainscot, mustard sofa with **Nana's quilt** and a patch pillow, gallery wall (family photo, quilt frame, "home ♥"), wall clock, brass floor lamp, plant. FG: coffee-table edge + #1 DAD mug, monstera leaves | family scenes, the comedy button |
| `kitchen` / `kitchenFG` | cream walls, sage cabinets and tiles, fridge with **Mina's "MY FAMLY" drawing** and a to-do note, calendar, clock, cookie jar, fruit bowl. FG: mustard pendant lamp, island edge | Mom/Dad beats, the twist |
| `pipRoom` / `pipRoomFG` | cobalt-dusk walls, sloped ceiling, star decals, **fairy lights**, PATCH PARK poster, trophy shelf, quilt bed, gaming desk with the monitor showing Patch Park. FG: gaming chair, coral beanbag | phone/chat beats, the emotional night turn |
| `backyard` / `backyardFG` | fence, **P+M treehouse** with a tire swing, neighbours' roofs, Button's doghouse, garden bed, stepping stones, mowed stripes. FG: bushes and flowers | payoff and hug at evening |
| `patchPark` / `patchParkFG` | the in-game world: **stitched baseplate**, cube trees, PATCH SHOP / QUILT OBBY / BUG LAB, floating obby islands, **patch-shaped spawn pad**. FG: blocky bush, "→ OBBY" sign | Day titles, crowds, quests |
| `voidServer` | navy void, cyan pixel grid floor, floating broken blocks | bans, glitches, "alone", h0llow |
| `hypeBurst(ctx, t)` | brand sunburst with stitched rays | hype beats only (at most 2 per episode) |

Legacy names still work: `robloxWorld → patchPark`, `bedroom → pipRoom`, `sunburst → hypeBurst`.

## Set options
`mood: 'day'|'evening'|'night'` · `dof: px` (background blur for close-ups and phone shots) · `bug: 'clock'|'calendar'|'poster'|'cat'|'sign'|'socks'` · `hollow: true` · `fg: false` · `fgBlur: px` · living room: `sofaX, sofaY, sofaS, rug:false, sofa:false` · park: `horizon, buildings:false, plaza:false`.

## The depth rule (this is what makes the reference look expensive)
Every shot draws **BG → characters → FG → mood → UI**:
```js
livingRoom(ctx, c, t, o);  applyCam(ctx, c, 1);
drawAvatar(...);           // characters stand on the floor line (y ≈ 1330–1500 for wides)
livingRoomFG(ctx, c, t, o);
moodGrade(ctx, 'night', k); SCREEN(ctx); /* UI */
```
Parallax: wall .5, wainscot/furniture .72, floor 1.0, FG 1.3–1.35. FG layers are blurred 6–7 px with `layer()`.
Close-ups: `dof: 8–12` and no FG, so the face is the only sharp thing in frame.

## Mood
- `moodGrade(ctx, 'night')`: indigo multiply plus a dark vignette, for the sad turn (Act 4).
- `moodGrade(ctx, 'evening')`: soft-light gold, for the warm payoff (Act 5).
- A day set with `mood: 'night'` also switches the windows to stars and the moon, and turns the lamps on.

## Bug Hunt (one per episode, viewers comment it)
Pick one `bug` option, keep it visible in **at least 3 shots**, never point at it until the end card (`bugReveal`). Write it into `timeline.json → bug`. Pin a comment the next day naming it.
