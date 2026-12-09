# 02 · Cast

All looks live in `engine/web/rig.js` → `CAST`. Don't edit a main-cast entry for one episode. Make a copy instead: `const PIP_SUIT = {...CAST.pip, shirt: '#111', emblem: null}`.
Sheet: `sheets/out/01_cast_lineup.jpg`, faces: `sheets/out/02_acting_sheet.jpg`.

| | Look (silhouette first) | Personality / want / flaw | Use in stories |
|---|---|---|---|
| **Pip** `CAST.pip` · @PatchPlays · 11 | cobalt zip hoodie, gold star patch on the chest, drawstrings, kangaroo pocket. Charcoal jeans with a gold **knee patch**, **odd socks** (mint/pink), white sneakers with a cobalt stripe. Messy swoop hair plus a **cowlick tuft**. Freckles, amber eyes. | Wants to be the best at the game. Flaw: tunes people out when he's playing. Soft spot: Mina. | The hero. Every episode he learns one thing, and Nana sews it on as a patch. |
| **Mina** `CAST.mina` · @MinaStar · 7 | mint overalls with a star pocket over a yellow-striped tee, **twin puffs**, gold star hairclip, pink velcro shoes, lashes, freckles. Drawn at 86% of Pip's height (`small: true`). | Copies everything Pip does. Wants Pip's attention. Is secretly better at the game than him. | The emotional key. The Day-5 turn is usually about her. |
| **Mom** `CAST.mom` · @MomBoss | coral sweater with **white collar points**, ribbed hem, **gold round glasses**, chestnut **side ponytail with a teal scrunchie**, small gold hoops, navy jeans. | Always "busy". Secretly the server's #1 player since 2016 (long-form backstory). Wants the family at the table. | Rule-giver, deadpan twist ("bedtime."). Can't be banned. |
| **Dad** `CAST.dad` · @PixelDad | forest-green **flannel** (check pattern) with an open collar over a cream tee, **jaw beard + moustache**, grey temples, wristwatch, khakis, brown shoes. Holds the **#1 DAD mug** (`mugProp`). | Dad-joke engine. Plays like a noob and is proud of it. | The comedy button, the "nobody laughs" beat. |
| **Leo** `CAST.leo` · @LeoBlox | purple hoodie with **charcoal sleeves**, lime drawstrings, "8" badge, **headphones round the neck** (lime cups), tight curls with faded sides, lime shoes. | Loyal hype-man, says what the audience is thinking ("bro she just wants to play"). | Best friend, chat voice, two-shots in Patch Park. |
| **Nana** `CAST.nana` · @NanaKnits | teal knit cardigan (knit texture) over cream, mustard buttons, **silver bun with two knitting needles**, grey glasses on a gold chain. | Sews every patch. Gentle and sharp. | Grandparent-memory stories, the "new patch" payoff. |
| **Button** `drawDog` · the dog | cream blocky dog, **caramel patch over one eye** + one caramel ear, cobalt collar with a gold patch tag, wagging tail. Poses: `sit stand run beg`. | Steals things, especially Pip's odd socks. | A background gag in every episode, and a bug-hunt helper. |
| **h0llow** `CAST.hollow` | grey hoodie with the hood up, a dark glitchy face with two glowing cyan eyes. | Unknown. Never speaks. | **Series mystery.** Hide them once per episode (`o.hollow: true` on any set). Never explain them in a Short. |

Background players: `CAST.p1..p4` and `CAST.noob`, all in brand colours.

## Chemistry rules (repeat these, viewers come back for them)
1. **Mina copies Pip's pose** one beat later (same pose name, `t + .3`).
2. **Pip steps in front of Mina** when someone else is mean to her, even if he was the one ignoring her.
3. **Day-5 hug.** Pip's eyes are closed, Mina is half-crying (`tears: .4`), Button begs beside them.
4. **Mom's one raised brow** (`brows: 'one'`, `mouth: 'smug'`) is her signature.
5. **Dad laughs at his own joke** (`eyes: 'happy', mouth: 'laugh'`) while Leo stares (`eyes: 'tired', mouth: 'flat'`).

## Faces (rig API)
eyes: `normal wide angry sad happy closed squint star heart dizzy sparkle tired` · mouth: `smile soft smug flat frown wavy teeth zip o scream open grin laugh tongue openSad` · brows: `soft angry sad worried up one flat none` · flags: `tears (0..1), well (tears pooling), sweat, blush, anger, look:[x,y], talk`.
Poses: `idle wave armsUp cheer hips point pointFwd crossed hold phone hug shrug panic think shy sit`, plus `walkPose(t)`, `lerpPose(a,b,k)` or raw `{aL,aR,lL,lR}`.
Acting rule: a face changes at least every 1.5 s, and the speaker gets `face.talk = talk(t, s0, s1)`.

## V2 acting
Poses and faces in this file still work. For movement, give every character a `track` of actions (`bible/07 §2`). Signature moves: Pip does `doubleTake`, `fistPump` and `facepalm`. Mom does `smugArms`, `aim` and `buttonPress` with one brow up. Mina does `sneak` and `holdRemote` with sparkle eyes. Dad does `shrug` and laughs at his own jokes. Button does `stand`, `beg` and the tilted-head '?'.
