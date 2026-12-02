> **Start with the repo-root `README.md`, `SETUP.md` and `CLAUDE.md`.** This file is the original engine overview (some early sections describe the first cast).

# Toon Engine v4

A 3D puppet engine that renders in the style of the reference ("What If the Nerd DATED the Head Cheerleader?"): simple 3D shapes, flat cel shading, ink outlines, hand-drawn 2D faces, and post-FX (colour fringing, vignette, grain).

## Run the interactive viewer
```
cd engine
node server.js
# open http://localhost:5173
```
Drag to orbit, scroll to zoom. The side panel switches character, expression, animation, pose, skeleton view and background.

## Render preview images / animation frames
```
node tools/render_previews.mjs          # all stills -> previews/raw
node tools/render_previews.mjs faces    # raw 2D face textures
node tools/render_previews.mjs anim     # animation frames (24 fps)
python tools/make_sheets.py             # labelled sheets -> previews/
```

## Using a character in code
```js
import { Studio } from './src/studio.js';
const studio = new Studio(document.body);
const nerd = studio.add('nerd', { x: -0.8 });
const girl = studio.add('cheerleader', { x: 0.8, pompoms: true });
nerd.setExpression('nervous');     // see EXPRESSIONS in src/face.js
girl.play('cheer');                // idle | talk | walk | wave | cheer | nervous
nerd.setPose('shy');               // see POSES in src/rig.js, or pass {joint:[x,y,z] degrees}
nerd.face.set({ eyes: 'wide', brows: 'worried', mouth: 'O', blush: 1 }); // mix layers freely
studio.loop();
```

## Files
| File | What |
|---|---|
| `src/toon.js` | Cel material, screen-space ink outline, hand-drawn line helpers |
| `src/face.js` | Layered 2D face system (eyes/brows/mouth/blush/extras, talk visemes) |
| `src/rig.js` | 18-joint rig, pose library, skeleton overlay |
| `src/parts.js` | Limb capsules, lathe bodies, thick hair sheets, pom-poms, sneakers |
| `src/characters/nerd.js` | MC: beanie (no hair), hoodie, trousers |
| `src/characters/cheerleader.js` | Head cheerleader: long red hair, bangs, ahoge, headband, uniform |
| `src/characters/bestie.js` | Bestie: blonde high ponytail + face strands (physics), side-swept bangs |
| `src/hairsim.js` | Fluid hair: verlet rope -> seamless tapered tube, inertia + breeze + colliders |
| `src/outfits/*.js` | Swappable outfits (`casual.js` blouse+skirt, `tee_shorts.js` tee+denim shorts, `wedding.js` storm-worn wedding dress + cloth veil + hair leaf) |
| `src/character.js` | Animation, blinking, lip-sync visemes, skeleton toggle |
| `src/studio.js` | Renderer, lights, backgrounds, post-FX, camera with Dutch roll |
| `src/direct.js` | **Direction engine** (from V5): shots directed by story beats - camera keys anchored to spoken words, smooth/snap/linear/hold eases, arcs round a pivot, lens or fov, focus. Rules: `DIRECTION_RULES.md`; test: `node tools/test_direct.mjs <ep>` |

Joints: root, hips, spine, chest, neck, head, shoulder/elbow/wrist _L/_R, hip/knee/ankle _L/_R. `_L` = character's left (+X); characters face +Z.

## Outfits
```js
studio.add('bestie');                 // tee + denim shorts (default)
studio.add('bestie_bride');           // storm-worn wedding dress + veil
studio.setOutfit('bestie', 'wedding'); // swap at runtime (keeps position/anim/expression)
studio.setBackground('storm');        // rain + lightning night
```

## Making an episode (narrated video)
```
episodes/<ep>/script.json            # lines: { id, p (paragraph), say, sub?, gap }  — say may contain [chuckles] / [whispers]
python tools/el_info.py                                 # ElevenLabs credits + models (key from env ELEVENLABS_API_KEY or the git-ignored elevenlabs_key.txt, never printed)
python tools/tts_elevenlabs.py ../episodes/<ep>         # dry run: cost estimate vs credits left
python tools/tts_elevenlabs.py ../episodes/<ep> --go    # eleven_v4_turbo, cached per paragraph -> narration.wav + timing.json (word-timed subs)
python tools/compose_music.py ../episodes/<ep>          # original pizzicato/piano cues (FluidSynth + GeneralUser GS)
python tools/sfx_mixkit.py search crying gasp           # find SFX;  ... get <id> <id>  -> assets/sfx/mixkit
python tools/mix_audio.py ../episodes/<ep>              # audio.json cue sheet -> audio/mix.wav (ducking, stems)
node tools/render_episode.mjs <ep> --stills 12,30 --scale 0.5   # quick test frames
node tools/render_parallel.mjs <ep> --workers 3                 # full 1080p24, parallel GPU workers + AMF encode, -14 LUFS
node tools/render_cast_sheet.mjs && python tools/make_cast_sheet.py   # character sheet -> previews/12_cast_sheet.png
```
Narration is ElevenLabs only, Daniel voice (`python tools/el_add_daniel.py` once per account).

### Reusable pieces
| File | What |
|---|---|
| `src/env/chapel.js` | Chapel/funeral hall: 3D pews, stage, coffin, easel portrait, lectern, pillars + painted 2D walls, stained glass, light shafts, flowers, candles, dust. `buildChapel(studio)`, `seatPos(side,row,k)` |
| `src/characters/person.js` | Parametric 3D people: builds (tall/lanky/big/elder/kid…), hair styles, outfits, faces, props; `CAST` presets (funeral + school cast) |
| `src/env/crowd3d.js` | `Crowd3D`: hundreds of baked, instanced 3D people (sit/stand), face atlas, glare waves, per-shot hiding for camera cheats |
| `src/env/people2d.js` | 2D crowd in the same art style. `Crowd` = hundreds of people in one draw call (head-turn glare waves), `Cutout` = hi-res animated side character (cry, sob, phone, talk, stare) |
| `src/fx/ghost.js` | `makeGhost(ch, {opacity})` slightly translucent ghost look |
| `src/director.js` | Frame-exact shot timeline, camera easing/handheld/shake, subtitles, lip sync from narration loudness |
| `src/studio.js` | Post FX: saturation, tint, frost, VHS rewind, flash, fade |
