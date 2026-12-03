# Toon Engine v4: working rules for Claude

The person running this repo writes the **script** and does the **quality checks**. You do everything in between: plan the direction, cast, voice, direct the episode module, check stills, render, mix and verify. Work in the house style below without being asked. When in doubt, show stills and ask; don't guess on taste.

Setup is in `SETUP.md`. Every command runs from `engine/`.

## Series continuations (Part 2 of an existing video)
Before planning a continuation, read that series' bible and treat it as canon. Story, characters, running gags, open threads, cast code, sets, music and sound effects are all in it.
- **"What If You Felt Everything Your Crush Felt?" (2 AM Hands):** `episodes/Felt Everything Your Crush Felt (Hands)/scripts & plans/HANDS_SERIES_BIBLE.md`.
  - Cast: `addHands()` from `src/episodes/hands_cast.js`. Music: `assets/music/hands/`.
  - Episode ids: `hands2_hook`, `hands2_p1`, …
  - Copy set-up and staging from the matching Part 1 module, but follow today's rules (classic mode, lidded faces, quoted dialogue).
- One script file can feed every part: `new_episode.py ... --section N --prefix H` takes the Nth `---` section of the script.
- A NEW concept folder is git-ignored until you add a whitelist entry for it in `.gitignore`. Copy the Hands block there.

## Workflow (every episode part)
1. **Plan**: copy the script into `episodes/<Concept>/scripts & plans/` and write `<ep>_PLAN.md`. It covers the cast (from `docs/CHARACTERS.md`), the sets, and a shot list per line: camera, faces and blocking. Get the plan approved before building.
2. **Scaffold**: `python tools/new_episode.py "<Concept>" <ep> <script.md> [--section N --prefix H]`. Then edit `script.json`:
   - One paragraph per spoken line, with ids like `H01`.
   - Dialogue in "quotes", narration without.
   - Optional delivery tags like `[panicking]` at the start of `say`.
3. **Voice (Daniel only)**:
   - Run `python tools/tts_elevenlabs.py <ep>` (dry run) and **tell the user the credit cost**.
   - Run with `--go` only after they say OK.
   - Never print, log or commit an API key.
   - Then run `python tools/make_timing_js.py <ep> <module>`.
4. **Direct**: copy `src/episodes/s91_hook.js` to `src/episodes/<module>.js` and keep its structure:
   - `import '../classic.js'` first, or the globals block.
   - `TM` timing; `W(id, word)` / `S0` / `E0` to anchor beats to spoken words.
   - A `SHOTS` table, a set built on frame 0, `motion()` acting, cameras through `cam/framing.js` (`F.single`, `F.ots`, `F.two`), captions.
5. **Check before rendering**:
   - Still grid:
     ```
     node tools/snap.mjs src/tests/ep_at.js ../episodes/<Concept>/stills/<EP>_stills_v1.png 1280 720 '{"ep":"<module>","at":[["shotId",0.5],...]}'
     ```
     (`LOOK=ref` env for the ref look.)
   - Look at every frame for: cut-off heads, cameras inside heads or hair, floating hands, contact that doesn't touch, ring-eyed faces, walls blocking the shot.
   - Fix, re-snap, then show the user the stills.
6. **360p review render**:
   ```
   node tools/render_scene.mjs src/episodes/<module>.js out/<ep>_360p.mp4 --w 640 --h 360 --sec <TOTAL> --fps 24 --look ref
   ```
   - Mix with `python tools/mix_audio.py <ep>`.
   - Mux with `ffmpeg -i video -i mix.wav -c:v copy -c:a aac -shortest`.
7. **A/V sync check**: compare picture against voice at the start, the middle and the end. The captions must match the words on screen within 1 frame. Never call a cut ready on total duration alone.
8. **1080p final** only after the user approves the 360p cut: `--w 1920 --h 1080`. Save finals in `episodes/<Concept>/finals/`.

## House style (hard rules; each one came from rejected renders)
- **Classic mode**: `import '../classic.js'`. Old proportions; no sway, fidget, body emotes, auto react faces, auto-cuts, impact zooms or AO bake. Hitboxes stay off.
- **Framing**:
  - Chest-height camera. Speakers in 3/4 view; OTS shots with the listener soft at the frame edge. Don't over-zoom.
  - New location: an establishing wide first.
  - Shots run about 1.5–3 s, cut on phrases.
- **Dialogue**: the camera is on the **speaker's face** for their whole line, never the back of a head or a hair wall. No interruptions without a reason.
- **Heads never cut off.** If one character stands and one sits, use a two-shot that holds both heads. The only exception is a deliberate extreme close-up insert.
- **Chibi scale**: heads are huge (about 1 unit), so sets and spacing must be big. Keep characters about 2.5–3 apart in tight sets. Hide any wall the camera sits behind ("wild walls").
- **No head clipping**: in close or lean-in beats, keep head distance ≥ the sum of head radii + 0.16.
- **Hands**:
  - Hands touch real things (face, table, knee, wall, prop) through IK (`ik.js reach`, `acting.js`). Never type shoulder or elbow angles for resting arms, and never leave hands floating in the air.
  - Contact (wrist grab, hug) must truly touch.
  - **Held props**: solve the arm ONCE and lock it (`motion.lockArm`, `PhoneHold.freeze`). Per-frame IK makes the elbow shiver.
- **Faces**:
  - Expressive, and changing with the line.
  - **No ring-wide eyes** (shocked, stunned, surprised): at most one deliberate beat per episode.
  - For Nick, use the lidded set: `m_lid*`, including `m_lidDeadpan` (flat-line eyes), `m_lidShock`, `m_lidCringe`, `m_lidSmug`.
  - Flustered = dot eyes + blush.
- **Blocking**: narrate by action. Show the cause first (wave, then nod, then walk past, then the friend points). Interrupters arrive physically. Crowds part into free space. Nobody looks into the lens. Exits get a held beat first.
- **Background people** are never mannequins: they talk, eat or use phones (`env/extras.js`; table scenes use `Extras.diner`). No random walkers through dialogue.
- **Look**: no film grain; dust motes stay subtle (engine default); skin stays neutral white; warmth lives in the set and lights. Dutch angles only when the beat calls for one.
- **Content**: keep it PG-13. A suggestive premise is sold by sound and reaction, never shown.
- **Subtitles**: always burned in. Spoken dialogue always in “curly quotes”, narration without. This applies to hooks too.
- **Music**: low and sparse (about −22 dB under the voice): pizzicato, piano, celesta. Sound effects are subtle. Never speed up the hook.
- **Cast**: they are college students (Westbrook University), never high-school signage. The MC is **Nick**.

## Engine gotchas
- One-line edits: never put code after a `// comment` on the same line, because it gets silently commented out. Use `/* */` inside lines.
- `ch.root.position.y` must stay equal to `ch.rootY`, or props end up offset from the hands.
- Clear the IK warm-start cache on every cut.
- Chest-local +X is the character's LEFT. A character facing −z has their left on −x.
- Parallel `snap.mjs` runs need distinct `SNAP_PORT` values.
- `motion.lookAt` takes a `Vector3` or `[x, y, z]`. Bad targets are now ignored with a warning; they no longer make the character vanish.
- Several `new Extras()` in one episode is now safe: ids no longer collide.
- `studio.add('<name>')` with an unknown name throws an error listing all character names.
- An unknown expression name leaves the face unchanged and logs `face.set: unknown expression` once. Watch the `[page]` console output of snap/render for these warnings.

## Don'ts
- Don't change engine defaults or approved looks without asking. Make episode-local switches instead.
- Don't generate voice without stating the credit cost first.
- Don't commit keys, renders (`*.mp4`), `mix.wav`/stems, or other episodes' data. `.gitignore` handles this; keep it that way.
