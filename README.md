# Toon Engine v4 (3D), by Nick

A browser-based 3D puppet engine for narrated "What if…" story videos. It uses chibi characters, cel shading, ink outlines and hand-drawn 2D faces. Episodes are JavaScript modules that direct the camera, the acting and the subtitles against word-timed voice audio. The engine renders them frame by frame through headless Chrome and ffmpeg.

**New here? Read [SETUP.md](SETUP.md) first.** Then open the folder in Claude Code. [CLAUDE.md](CLAUDE.md) holds the house style and the episode workflow, so Claude follows the same rules we do.

## What's where
| Path | What |
|---|---|
| `engine/src/` | Engine: `studio.js` (renderer, cast via `studio.add`), `motion.js` (acting), `ik.js`, `face.js` (expressions), `cam/framing.js` (shot helpers), `env/` (sets), `characters/`, `fx/` |
| `engine/src/episodes/` | One module per finished episode part (hooks, parts 1-10). **`s91_hook.js` is the cleanest template** |
| `engine/src/tests/` | Still sheets, cast sheets, `ep_at.js` (frame grids), `check_episode.js` (pose checker) |
| `engine/tools/` | Pipeline: TTS, timing, mixer, renderer, setup doctor |
| `engine/assets/` | Music, SFX (Mixkit sounds are downloaded on first use), baked set data |
| `episodes/<Concept>/<ep>/` | Per-episode data: `script.json`, `timing.json`, `audio.json`, `audio/` |
| `episodes/Stuck in an Elevator (s91)/` | Complete example: script, plan, voice, cast sheets, hook stills |
| `episodes/Felt Everything Your Crush Felt (Hands)/` | **Part 2 workspace** for the 2 AM Hands series: series bible, Part 1 script, look book, Part 1 timing/cues. Cast in `engine/src/episodes/hands_cast.js`, themes in `engine/assets/music/hands/` |
| `docs/` | Cast reference and the pipeline cheat sheet |

## The pipeline in one screen (run from `engine/`)
```
python tools/new_episode.py "My Concept" my_hook path/to/script.md   # scaffold (Daniel voice)
python tools/tts_elevenlabs.py my_hook            # dry run: cost vs credits
python tools/tts_elevenlabs.py my_hook --go       # voice + word timing
python tools/make_timing_js.py my_hook my_hook    # timing -> src/episodes/my_hook_timing.js
#   write src/episodes/my_hook.js (copy s91_hook.js), check stills, then:
node tools/render_scene.mjs src/episodes/my_hook.js out/my_hook_360p.mp4 --w 640 --h 360 --sec <TOTAL> --look ref
python tools/mix_audio.py my_hook                 # audio.json -> audio/mix.wav
```
See [docs/PIPELINE.md](docs/PIPELINE.md) for every step with checks.
