# 05 · Reference gap: what the competitor does, what we did, what we do now

Sheet: `sheets/out/00_reference_gap.jpg`. Contact sheets of all 13 reference videos (every 2 s): `analysis/reference_sheets/ref_01..13.jpg`, plus our old reel as `ours.jpg`.
Don't re-watch the videos. These sheets and this file hold everything that matters from them.

## How the reference is built (observed in the frames)
- **Characters:** blocky Roblox bodies, thick dark outline, gentle top-light gradients, a light strip on the top edge of arms, hair with strand lines. The face carries the acting: big eyes with a highlight, wide mouths, a sweat drop or anger mark.
- **Depth:** a big foreground prop (stall counter, basket, bell, scroll), the character mid-ground, a busy saturated background. Phone shots blur the background.
- **World:** pastel shop fronts with awnings, cube trees, path tiles, a grey spawn plaza, a green studded baseplate.
- **UI:** dark-navy rounded panels with yellow headers (QUEST · Apples 0/10, SKIPS odometer), a dark trade phone with a red/green value meter, a light comments sheet, a friends list, admin terminals, live chat.
- **Edit:** a new shot every ~1–1.4 s. DAY 1–5. In-world subscribe (+10 apples in the basket). The Day-5 emotional turn (sister reads every word, the empty banquet table). Comments docked at the top with the characters visible below. A 3-second comedy button. A VHS « REWIND.

## Where our old reel (mom-counts-to-three) was too close or weak
1. Hero = their hero (red shirt, bolt, headband). Mom = their mom (lavender, pearls, curlers).
2. One generic Robux counter for every episode, with broken math (5,000 → 58,198 → 75,000 → 0).
3. Flat rooms with no foreground, a clashing orange/teal checker floor, sunbursts.
4. UI on faces (comments card over the hero at 0:35, "Hey Mom" on the headband at 0:30).
5. Shots held for 3+ s in the middle. No emotional turn. No rewind loop.

## What we do now (rule → where it lives)
| gap | rule | engine |
|---|---|---|
| look-alike cast | new cast, silhouettes that read in a thumbnail | `CAST` in rig.js, bible/02 |
| flat shading | cel bevel: rim light top-left, shade bottom-right, neck occlusion, navy ink | `cel()` in rig.js |
| no depth | BG → chars → blurred FG on every set, dof on close-ups | `<set>FG`, `layer()`, `o.dof` |
| generic counter | Patch Notes + one HUD chip per episode | `patchNotes`, `hudChip` |
| no story UI | chat, friends, notify, ban, quiz, trade | ui.js |
| competitor titles | sewn-on fabric day card, Lilita One | `dayTitle` |
| no feeling | Act-4 night grade + tears.well + music drop, Act-5 evening gold | `moodGrade`, faces |
| slow middle | cut, punch-in or pop-up at least every 1.6 s | shot list, QA gate |
| UI on faces | spacing rules, `capY` | bible/04 |
| no reason to return | Bug Hunt + h0llow cameo + pinned comment | `o.bug`, `o.hollow`, `bugReveal` |
