# Direction rules - Toon Engine V4 (ported from V5, 2026-11-26)

**V4 usage:** `src/direct.js` - spread `directed([...keys])` into a shot in an episode module; keys anchor to words with
`w: ['word', nth]` (or `w: [who, 'word', nth]`), `t:` absolute seconds, `d:` seconds offset; `pos`/`target` are three.js
coords (y up); `lens` (mm) or `fov` (deg); `ease: smooth|snap|linear|hold`; `arc: [x,y,z]` swings round a pivot.
Plain `cam: [{u,...}]` shots are unchanged. Check: `node tools/test_direct.mjs <episode>`; demo: `episodes/direct_demo`
(`node tools/render_episode.mjs direct_demo --stills 2.0,2.9,3.6,4.2 --scale 0.5`).
The V5 text below names V5 files (shots.js, camdyn.js, lint) - the RULES (D1-D15) apply as-is; the engine names don't.

---

# Direction rules: directing scenes by story beat

**Why:** cameras that follow rules alone (snaps, sizes, cut rates) measure like the reference but feel random.
The reference *directs* every moment: the camera goes where the feeling is. On 2026-11-17 the user described the first
directed scene in their own words (Danny feels Julie's stare). These rules generalise it. Every new scene is directed
**before** shots are written.

Engine: `web/src/direct.js` (beat-anchored camera paths), the `direct:` hook in `hero()` (beat acting, applied last),
`expr.alert` (spidey-sense lines) in `puppet.js`. Example: `stare_oner` in `web/src/ep_gf2/shots_gf2.js`.

## The direction pass (do this for every scene, before writing shots)

For each narration or dialogue beat, write one line:

```
beat | who FEELS what | from whose SIDE we watch | camera move | acting | sound
```

Example (Part 2, the dumpling):

```
"He reaches for one dumpling." | Danny: greedy, happy        | Danny's side   | close on the reach            | reach, smile
(end of the line)              | Danny: FEELS a stare        | Danny          | hold, tiny push               | freeze, eyes wide + flick, SPIDEY LINES
"Across the cafeteria,"        | Danny: fear                 | Danny 3/4 front, Julie tiny behind his shoulder | hold wide, low | peeks back over his shoulder
"Julie looks up."              | Julie: calm menace          | still Danny's side | leaves him, long-lens push across the room | Julie lifts her head
"Just looks."                  | (silence)                   | Danny's side   | slow creep on the long lens, music drops | blank stare, no idle motion
"Danny puts the dumpling back."| Danny: terror               | Danny          | slow pan back to his nervous 3/4 profile, Julie blurred behind | trembling, sweat, lowers it SLOWLY
"Like it's a bomb."            | comedy release              | -              | CUT (snap energy returns)     | arms up
```

## Rules

| ID | Rule |
|---|---|
| D1 | **Motivated camera.** Every move has a reason: someone feels, sees, or says something. If you can't name the reason, the move is a rule-based snap (`camdyn.js`), not direction. |
| D2 | **Watch from the side of the character who feels it.** A scared character gets the camera on their side: OTS, behind the shoulder, profile. The threat is seen *from* them. |
| D3 | **One continuous take beats three cuts** when a single feeling moves between characters (sense → look → reaction). A directed one-take may run up to **8.5 s** (lint L1 allows it for `directed()` shots); it must carry at least 3 beats. |
| D4 | **Distance is threat.** A watcher far away is filmed on a long lens (75–110 mm) through blurred crowd/foreground. Don't cut closer to the watcher; push the lens. |
| D5 | **Tempo follows emotion.** Tension = slow, smooth moves (`ease: 'smooth'`, 20–40 frames). Comedy and shock = snaps (`'snap'`, 8–12 frames) and cuts. Silence beats hold almost still (a `'linear'` creep). |
| D6 | **Show the feeling before the cause.** The character reacts (freeze, spidey lines, eyes flick) *before* we see what they react to. |
| D7 | **Comic signals are allowed and encouraged** for internal feelings: spidey-sense lines (`expr.alert`), sweat drop, shock eyes, blush hatching. They last about 0.3–0.8 s and fade. |
| D8 | **Camera below the eye line** for characters who look down (fringes hide the eyes when the camera is above). Check stills for hidden faces. |
| D9 | **Profiles are three-quarter** (about 40° off the face), not a true side view: painted heads read as the back of the head beyond about 60°. |
| D10 | **Sound follows direction:** music drops on silence beats, a sting on the reveal, and it comes back when the tension releases. Anchor these to words (`seg()` in the audio script), not to shot names. |
| D11 | **Anchor beats to words**, not frames: `{ w: ['narrator', 'looks', nth], d: offset }`, so a re-voiced line keeps its direction. |
| D12 | **Crowds support the scene:** the people around a key character fit who they are (Julie's table = her girl friends from the crowd sheet), not random variants. |
| D13 | **One camera per scene, no hard cuts inside it** (the reference, confirmed by the user 2026-11-17). Shots are waypoints; the camera swings between them on the speaker's word, orbiting the characters (`setScene` in `shots.js`). Cut only when the place or time changes. A directed one-take (`directed()`) is the hand-made version of the same idea. |
| D14 | **2D explainer inserts** for a narrator paragraph that explains a concept (Part 3 guilt-tripping, the user's call 2026-11-18). Draw it in the house explainer style (`explainer2d_kit`, copied into `web/src/explainer/`: purple world, glowing words built on the narration's words, pills, flat icons, the cast as flat 2D characters). It's a pure `render(ctx, tSec)` timed to absolute episode seconds from `plan.json`, hooked in `main.js` (`explainer = {a, b, lead, render}`) and mirrored by `EXPLAINER` in the timeline (post skips the 3D grade). Go in with a short dissolve that matches the 3D pose; come out with a whip cut. The 2D camera keeps the move, hold, snap language. Fonts are local (`web/fonts`). Preview: `LAB=explainer.html LABOUT=explainer node web/charshot.mjs <sec> ...` |
| D15 | **`directed()` key timing:** `F:` is an ABSOLUTE episode frame. Use `d:` for 'frames after the previous key' (the first key: after the shot start) or a word anchor `w:`. Using `F: 26` as a local frame silently freezes the camera on the last key (found in Part 4: the dolly-zoom and the orbit didn't move). |

## Checklist before rendering a directed scene

1. Write the beat table (above) in the shot file's comment.
2. Render 6–8 stills at the beats (`node web/capture.mjs --w 640 --list ...` with `TOON_STYLE=v2`) and check: faces readable (D8, D9), threat visible (D4), reaction before the cause (D6).
3. Run lint: directed shots show L1/L11 *warnings* by design; there must be no HARD violations.
4. Render the scene alone at 1080p on the RTX (`--frames a-b --out <scene>`) for the user's review.

---

# Scene director: automatic dialogue coverage (2026-11-26)

`src/cam/scene_director.js`, demo `src/tests/scene_dialogue.js`. You write beats (`say` / `react` / `act` / `establish` /
`pause`, with `who`, `text`, optional `emo`, `gesture`, `move`). The director picks every shot, face and gesture and prints
a SHOT PLAN with the reason for each choice. The rules come from the reference's dialogue scenes (shots #176-205):

| ID | Rule |
|---|---|
| S1 | Speaker owns the frame: every line is on the speaker's face (close-up or "dirty" over-the-shoulder single). No cut inside a line; a line over 3.4 s changes angle on the same speaker. |
| S2 | Narration follows its subject ("She studies your face" goes to her). `react` beats are that character's close-up. |
| S3 | Two-shot for shared beats: both act, laughter, silence, moving, scene opener, and ping-pong lines under 1 s. |
| S4 | 180-degree rule: A is screen-left and B screen-right for the whole scene. |
| S5 | Eyelines and staging: close-ups are ~35 degrees off the sightline. Talkers face each other but open ~50 degrees toward the camera (a pure profile reads as the back of the head). |
| S6 | No jump cuts: the same subject and framing on back-to-back beats is one continuous shot. Minimum shot 1.0 s (reactions 0.8 s). |
| S7 | Whips only at the scene's edges (place/time change), never inside dialogue. |
| S8 | Contextual acting: the face comes from the line's emotion (tag or inferred from the words), and the listener reacts in kind. Gestures must make physical sense: a wave only beyond 2.5 m (closer becomes a small hand raise). No hands over the face in close shots. |
| S9 | The camera stays inside the set's `bounds`. When blocked it swings round the subject on the same side of the line, then moves closer. |

---

# Reference study at 24 fps (2026-11-26): why the reference never feels stiff, and the rules we follow now

Measured on the user's reference ("What If Your Crush Could Feel Everything You Do", 610 s, 14,640 frames, 289 shots).
Camera motion was estimated per frame from background features (ORB + RANSAC); acting was read frame by frame.

**Editing**
- **E1:** Median shot 1.97 s, 28 cuts/min. Cut on narration phrases, so every new phrase gets a new picture.
- **E2:** Detail INSERTS carry the story beats:
  - a hand on the door handle (held about 1 s, the camera creeping in);
  - the clock, a phone screen, hands.
  - Any line that names an object or a hand action gets an insert.
- **E3:** Each new place opens on a movie-style establishing shot (house exterior, sunset stadium, bedroom from the doorway), then goes close.
- **E4:** Whips (fast swish + blur) only between locations or time jumps. Never inside a conversation.

**Camera**
- **C1:** Only 7% of shots are static. Every shot moves.
- **C2:** Pushes dominate: 174 push-ins vs 78 pull-outs, median 8% zoom per shot (about 4%/s).
- **C3:** Half the shots carry a slight roll (more than 1°), drifting during the shot.
- **C4:** Moves ACCELERATE into the cut (speed by thirds 1.13 / 0.97 / 1.68 px/frame). Never ease to a stop before a cut. The ease is `0.62u + 0.38u²` (refcam.js, hands_hook.js).
- **C5:** The "Ryan push": inside a scene, the camera dollies toward ONE character while they talk or react, isolating them.
- **C6:** Snap-zoom on a shock word ("your eyes snap OPEN"): 0.2 s push.
- **C7:** Slight handheld shake only on panic/breathing beats.

**Acting** (src/motion.js)
- **A1:** Gestures SNAP. Rest to hand-on-head took 4 frames (0.17 s) in the reference: a fast start, ease-out, slight settle. motion.js springs every joint (stiffness 26, damping 0.7), arriving in 3–4 frames. The old version blended over 0.5–1 s, which read as slow and stiff.
- **A2:** Holds are never frozen. The reference's per-frame change during a hold stays at 0.65–1.5 (vs 10–18 during a move). We layer breathing, weight shift, head drift and "busy hands" (a hand on the head keeps rubbing).
- **A3:** Faces carry the performance: expressions blink-swap and ease (face.js anim). Bodies hold readable poses with small life, not big loops.
- **A4:** Talking means head nods and tilts on the speech envelope (Motion.talk), and the listener reacts with small moves.
- **A5:** Breathing hard = faster, bigger chest motion (Motion.breath / breathRate).

**Props / physics**
- **P1:** The blanket is real cloth (fx/cloth.js): drapes, can be gripped (pinned to the fists) and pulled over the nose, and falls to the lap when the character sits up.
- **P2:** Hands go to real targets (ik.js `reach`): the lamp switch, shoulders in a massage, the mouth for eating.

First production use: src/episodes/hands_hook.js.

# Reference framing + speech acting spec (2026-11-28, s83) — MANDATORY for every non-hook scene
Measured from the user's reference (refcut/_framing_study.png, refcut/sheet0-2.png). Implemented in src/cam/framing.js
(single / ots / two / wide), src/motion.js (talk beats + listen nods), env/extras.js (background life), fx/spacing.js.

## Shot sizes (sizes computed from the character's head radius R; chibi heads are ~1 m wide)
- **Single (MCU)** - frame from just above the head (hats/hair may crop) to the upper chest; the head fills ~55-60% of the
  frame height. Speaker turned 3/4 to camera (camera ~38 deg off the speaker->listener axis, from the listener's side), on the
  third AWAY from the listener so they look across the frame (look room). Listener's shoulder/profile may sit soft at the
  frame edge. If the listener has huge hair (Mia), swing to ~58 deg so it leaves frame. Background DOF ~0.55.
- **Over-the-shoulder** - camera behind the listener's shoulder (1.0 m back, ~1.25 m to the side): listener's head big and
  very soft at one edge (~35-40% of frame), speaker head-to-chest, sharp, a touch off-centre. DOF 1.0. Never OTS over a
  listener whose hair would cover the speaker - use a single instead.
- **Two-shot (MS)** - both from the waist up, heads near the top, camera at chest height, ~15 deg cheat toward camera, partners
  1.3-1.5 m apart. Heads cheat: lookAt = lerp(other head, camera, ~0.3). DOF 0.3.
- **Wide / establishing** - full bodies + set, sharp. Every new location opens on one.
- Characters are never over-zoomed (no extreme face close-ups outside horror beats like the s83 hook). No camera inside
  hair/heads: check stills.
- Every shot moves slightly (push/slide/roll ~1-2 deg) and accelerates into the cut; cut to whoever speaks; rarely interrupt.

## Speech acting (subtle, never constant)
- Speaker: lip-sync + head nods/tilts on the speech envelope, a slight lean in, a small weight shift, and a hand BEAT every
  ~1.4-2.6 s (palm-up at the chest / hand to own chest / both hands open a little / a small point toward the listener),
  alternating hands, 0.5-1 s each. Motion.talk(level). Hands busy (phone, tray, chips, pot) -> m.handsFree = false.
- Listener: Motion.listen(0.6): an occasional double nod or a small head tilt every ~2-4 s; eyes on the speaker.
- Faces carry the emotion (spring face engine); bodies support it - never big looping gestures, never frozen.

## Space + life
- Strangers >= 1.7 m apart, conversation partners ~1.45 m, bench neighbours 1 m; walkers steer around people; crowds line
  the sides; few, spaced people like the reference. Stills sheets flag "TOO CLOSE" (fx/spacing.js).
- Background people always do something (talk in groups, scroll phones held properly via PhoneHold, lean, sit, react).

## Light
- Outdoors the key is the SUN at the sky's sun position (makeSky + sunLight), side-lit so shadows read; scenery without
  outlines (cleanEnv); warm, bright, real shadows. Interiors: motivated key (window/lamp), DOF on singles.

## Acting toolkit + automatic frame checker (2026-11-29) - MANDATORY for every new part
- `src/acting.js`: `Hands` (IK hands, `cut()` on every shot change), `spot.*` (hang / pocket / hip / knee / belly / chest /
  neckBack / headScratch / hairSide / wave), `both(ch, center, w)` for two-handed props, `side(ch,'L')` / `fwd(ch)` read from the
  RIG (chest +X = the character's LEFT on every rig), `setRoot` / `sitRoot` (root.position.y == rootY, always).
  Never type shoulder/elbow angles for a resting or holding hand; never work out left/right from world axes.
- Phones: `characters/phonehold.js` only (phone at chest height, clear of the big chibi head; two-thumb holds centred on the chest).
- `src/ik.js` refuses: hand/elbow/forearm inside the torso or head, a hand crossing the body's mid-plane (unless its target is across).
- `src/fx/pose_check.js` + `src/tests/check_episode.js`: run on every part BEFORE stills go out:
  `LOOK=ref node tools/snap.mjs src/tests/check_episode.js ../previews/CHECK.png 640 360 '{"ep":"<episode>","step":4}'`
  Flags IN_BODY, IN_HEAD, CROSSED, FLOATING (hand > 8 cm off its target), OVERLAP (characters), CAM_IN (camera inside a
  character), NO_FACE (speaker not facing camera). Episodes export `checkInfo(t) -> { speaker, hands }`. Ship only when CLEAN.
